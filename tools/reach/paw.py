import bpy, os, math, numpy as np
from mathutils import Vector, Matrix
D=os.path.dirname(os.path.abspath(__file__))
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def cap(p,a,b,r1,r2):
    a=np.array(a);b=np.array(b);d=b-a;q=p-a;h=np.clip((q@d)/(d@d),0,1)
    return np.linalg.norm(q-h[...,None]*d,axis=-1)-(r1+(r2-r1)*h)
def ell(p,c,r,R=None):
    q=p-np.array(c)
    if R is not None: q=q@R
    r=np.array(r); k=np.linalg.norm(q/r,axis=-1); return k*(k-1)/np.maximum(np.linalg.norm(q/(r*r),axis=-1),1e-6)
# Toe k (0..3) as joints: knuckle, middle joint, tip. `s` 0 = relaxed, 1 = stretched and spread.
def toe(k,s):
    y=(-.5,-.18,.18,.5)[k]; inner=k in(1,2); lead=(.0,.05,.12,.02)[k]*s
    fan=y*(.10+.78*s)
    x0=-.02 if inner else -.2
    ln=.56 if inner else .5
    droop=(1-s)*.34
    a=np.array((x0,y*.86,.10 if inner else .03))
    b=a+np.array((ln*.52+lead*.5, fan*.45, .15-.12*droop))
    c=a+np.array((ln*(1.02+.10*s)+lead, fan, -.05-droop*.62))
    return a,b,c
def fields(p,s,wrist):
    # the leg: elbow far left, a slim wrist, then the paw
    e,m,w=(-5.6,0,-.95),(-3.0,.0,-.3),(-1.35,0,.0)
    d=cap(p,m,w,.52,.39); d=smin(d,cap(p,e,m,.84,.54),.35)
    d=smin(d,cap(p,(-1.45,0,-.02),(-.5,0,.0),.37,.39),.25)
    d=smin(d,ell(p,(-.42,0,.0),(.56,.62,.38)),.3)
    toes=np.full(d.shape,9.)
    for k in range(4):
        a,b,c=toe(k,s)
        t=smin(cap(p,a,b,.23,.225),cap(p,b,c,.225,.205),.10)
        t=smin(t,ell(p,c+np.array((-.03,0,-.01)),(.25,.215,.20)),.08)
        toes=smin(toes,t,.02)
    d=smin(d,toes,.10)
    d=smin(d,cap(p,(-1.15,-.36,-.10),(-.88,-.50,-.17),.12,.10),.08)  # dewclaw
    pads=np.full(d.shape,9.)
    for k in range(4):
        a,b,c=toe(k,s); pads=np.minimum(pads,ell(p,c+np.array((-.05,0,-.165)),(.165,.135,.08)))
    mp=ell(p,(-.16,0,-.27),(.22,.2,.12)); mp=smin(mp,ell(p,(-.36,.2,-.27),(.17,.15,.11)),.08); mp=smin(mp,ell(p,(-.36,-.2,-.27),(.17,.15,.11)),.08)
    pads=np.minimum(pads,mp); pads=np.minimum(pads,ell(p,(-1.38,.14,-.36),(.13,.11,.12)))
    claws=np.full(d.shape,9.)
    for k in range(4):
        a,b,c=toe(k,s); q=c+np.array((.17,0,.03)); out=.13+.09*s
        claws=np.minimum(claws,smin(cap(p,q,q+np.array((out*.7,0,-.015)),.062,.045),cap(p,q+np.array((out*.7,0,-.015)),q+np.array((out*1.35,0,-.085)),.045,.010),.03))
    return d,pads,claws
def build(s=.5,wrist=0.,vox=.03):
    import openvdb
    lo=np.array((-5.2,-1.25,-2.0)); hi=np.array((1.35,1.25,.95)); n=np.ceil((hi-lo)/vox).astype(int)
    g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*vox for i in range(3)],indexing='ij'),-1).astype(np.float32)
    obs=[]
    for name,f in zip(('fur','pads','claws'),fields(g,s,wrist)):
        G=openvdb.FloatGrid(4*vox); G.copyFromArray(np.clip(f,-4*vox,4*vox).astype(np.float32),tolerance=0); 
        pts,tri,quad=G.convertToPolygons(0.,0.)
        me=bpy.data.meshes.new(name); me.from_pydata((pts*vox+lo).tolist(),[],[t.tolist() for t in tri]+[q.tolist() for q in quad]); me.update()
        o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
        for q in me.polygons: q.use_smooth=True
        v=max(me.vertices,key=lambda v:v.co.z); print(name,'top normal z',round(v.normal.z,2))
        obs.append(o)
    return obs

# ---- posing: the mesh and its fur are made once at s=.5 and carried by the toes
BASE=.5
def carry(P,s,flop,vec=None):
    """Moves points P (N,3) from the base pose to spread `s` and wrist flop (degrees). `vec` are directions to turn with them."""
    P=np.asarray(P,float); segs=[]; dist=[]
    for k in range(4):
        A=[np.array(v) for v in toe(k,BASE)]; B=[np.array(v) for v in toe(k,s)]
        for i in (0,1):
            segs.append((A[i],A[i+1],B[i],B[i+1])); dist.append(cap(P,A[i],A[i+1],.22,.21))
    dist.append(np.minimum(cap(P,(-6,0,-1),(-1.0,0,0),.5,.4),ell(P,(-.5,0,0),(.5,.55,.33))))
    W=np.exp(-np.clip(np.stack(dist,1),-.1,3)/.045); W/=W.sum(1,keepdims=True)
    out=P*W[:,-1:]; v2=None if vec is None else vec*W[:,-1:]
    for j,(a,b,c,d) in enumerate(segs):
        q=Vector(b-a).rotation_difference(Vector(d-c)); R=np.array(q.to_matrix()); st=np.linalg.norm(d-c)/np.linalg.norm(b-a)
        u=(b-a)/np.linalg.norm(b-a); L=P-a; al=L@u; L=L+np.outer(al*(st-1),u)
        out+=W[:,j:j+1]*(L@R.T+c)
        if vec is not None: v2+=W[:,j:j+1]*(vec@R.T)
    t=np.clip((P[:,0]+1.75)/.8,0,1); t=t*t*(3-2*t); a=np.radians(flop)*t; piv=np.array((-1.3,0,-.02)); q=out-piv
    g=np.clip((P[:,0]+1.5)/.9,0,1); q=q*(1+.27*g*g*(3-2*g))[:,None]
    f=lambda q:np.stack((q[:,0]*np.cos(a)+q[:,2]*np.sin(a),q[:,1],-q[:,0]*np.sin(a)+q[:,2]*np.cos(a)),1)
    return f(q)+piv,(None if vec is None else f(v2))
def fur(o,n=70000,seed=3):
    r=np.random.default_rng(seed); me=o.data; me.calc_loop_triangles()
    co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    no=np.empty(len(me.vertices)*3); me.vertices.foreach_get('normal',no); no=no.reshape(-1,3)
    tr=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',tr); tr=tr.reshape(-1,3)
    a,b,c=co[tr[:,0]],co[tr[:,1]],co[tr[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)
    f=r.choice(len(tr),n,p=ar/ar.sum()); u,v=r.random(n),r.random(n); m=u+v>1; u[m],v[m]=1-u[m],1-v[m]
    w=np.stack((1-u-v,u,v),1)[...,None]; P=(co[tr[f]]*w).sum(1); N=(no[tr[f]]*w).sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True)
    x=P[:,0]; ln=np.interp(x,(-5,-3,-1.6,-.8,-.1,.9),(.42,.36,.24,.17,.12,.07))*(.7+.6*r.random(n))
    ln*=np.where((N[:,2]<-.2)&(x<-1.4),1.35,1)
    # tufts: neighbours lean together
    cell=np.floor(P/np.array((.16,.11,.11))).astype(int); h=(cell@np.array((73856093,19349663,83492791)))%9973
    tuft=np.random.default_rng(1).normal(size=(9973,3))[h]
    g=np.array((1.,0,-.12)); T=g-N*(N@g)[:,None]; T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-6
    d=T*.93+N*.33+tuft*.13+r.normal(size=(n,3))*.07; d/=np.linalg.norm(d,axis=1,keepdims=True)
    K=4; t=np.linspace(0,1,K); pts=P[:,None]+d[:,None]*(ln[:,None]*t)[...,None]-N[:,None]*(ln[:,None]*.22*t*t)[...,None]
    nn=N+tuft*.085+r.normal(size=(n,3))*.02; nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    return pts,nn,P
def stripes(P):
    """1 on pale fur, low on a tabby stripe. White sock on the paw."""
    x=P[:,0]+.10*np.sin(P[:,1]*5+1)+.12*np.sin(P[:,2]*4); s=np.sin(x*7.4+.7*np.sin(x*1.7)+.9)
    b=np.clip((s-.15)/.35,0,1)*np.clip((-.62-x)/.25,0,1)*np.clip((P[:,2]+.75)/.5,.25,1)
    return 1-.70*b

def shade(P,N):
    """How open the skin is around each root: 1 in the open, low between the toes."""
    q=P[:,None]+N[:,None]*np.array((.12,.3))[None,:,None]; f=fields(q,BASE,0)[0]
    return np.clip(np.minimum(f[:,0]/.12,.2+.8*f[:,1]/.3),.1,1)
