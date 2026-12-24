import bpy, os, math, sys
from mathutils import Vector, Matrix
D=os.path.dirname(os.path.abspath(__file__))
def V(b,rig,end='head'): return rig.matrix_world@getattr(b,end)
def turn(rig,name,axis,deg):
    pb=rig.pose.bones[name]; h=pb.head.copy()
    pb.matrix=Matrix.Translation(h)@Matrix.Rotation(math.radians(deg),4,axis)@Matrix.Translation(-h)@pb.matrix
    bpy.context.view_layer.update()
def build(pose):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(D,'base.blend'))
    h=bpy.data.objects['Human']; rig=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    P=rig.pose.bones
    d=lambda n:(P[n].tail-P[n].head).normalized()
    # hand frame: forward = wrist->middle knuckle, side = pinky->index
    fwd=(P['finger3-1.R'].head-P['wrist.R'].head).normalized()
    side=(P['finger2-1.R'].head-P['finger5-1.R'].head).normalized()
    # flexion axes: common axis across the knuckles, sign so positive bends to the palm
    ax={}
    for f in (2,3,4,5):
        c=d(f'finger{f}-1.R').cross(d(f'finger{f}-3.R'))
        ax[f]=c.normalized()
        print(f,'rest bend',round(math.degrees(d(f'finger{f}-1.R').angle(d(f'finger{f}-3.R'))),1),'axis.side',round(ax[f].dot(side),2))
    s=sum((ax[f] for f in ax),Vector()).normalized()
    SIDE=side.copy()
    # wrist: line up hand with forearm, then bend
    arm=d('lowerarm02.R'); 
    q=fwd.rotation_difference(arm); ang=math.degrees(q.angle)
    print('wrist off',ang)
    w=pose.get('wrist',(0,0))
    turn(rig,'wrist.R',s,w[0])
    up=(P['wrist.R'].tail-P['wrist.R'].head).normalized().cross(s); turn(rig,'wrist.R',up,w[1])
    for f in (2,3,4,5):
        a=pose[f]
        for k in (1,2,3):
            n=f'finger{f}-{k}.R'
            x=(P[n].matrix.to_3x3()@rig.data.bones[n].matrix_local.to_3x3().inverted()@ax[f]).normalized()
            turn(rig,n,x,a[k-1])
        if len(a)>3:
            n=f'finger{f}-1.R'; pal=(P['finger3-1.R'].head-P['wrist.R'].head).cross(P['finger2-1.R'].head-P['finger5-1.R'].head).normalized(); turn(rig,n,pal,a[3])
    t=pose[1]
    for k in (1,2,3):
        n=f'finger1-{k}.R'
        c=ax[2] ; c=(d('finger1-1.R').cross(d('finger1-3.R'))).normalized()
        turn(rig,n,c,t[k-1])
    if len(t)>3:
        pal=(P['finger3-1.R'].head-P['wrist.R'].head).normalized(); turn(rig,'finger1-1.R',pal,t[3])
    # frame of the finished arm
    global WRIST
    tip=P['wrist.R'].head.copy(); arm=(P['wrist.R'].head-P['lowerarm01.R'].head).normalized(); WRIST=Vector((0,0,0))
    side=SIDE.copy(); side=(side-arm*side.dot(arm)).normalized(); back=arm.cross(side)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(h.evaluated_get(dg)); me.transform(h.matrix_world)
    o=bpy.data.objects.new('hand',me)
    for x in list(bpy.data.objects):
        if x is not o: bpy.data.objects.remove(x)
    bpy.context.scene.collection.objects.link(o)
    # new frame: +x along the arm away from the tip (screen right), +z = index side/back mix, y = away from the viewer
    M=Matrix((-arm,side,back)).to_4x4()   # rows: x' = -arm, y'=index side , z'=back of the hand
    o.data.transform(M@Matrix.Translation(-tip))
    # keep the right arm only
    import bmesh
    bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.x<-3 or v.co.x>2.6 or abs(v.co.y)>1.8 or abs(v.co.z)>2],context='VERTS')
    # biggest island
    seen=set(); best=[]
    for v in bm.verts:
        if v in seen: continue
        st=[v]; isl=[]; seen.add(v)
        while st:
            a=st.pop(); isl.append(a)
            for e in a.link_edges:
                b=e.other_vert(a)
                if b not in seen: seen.add(b); st.append(b)
        if len(isl)>len(best): best=isl
    keep=set(best); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in keep],context='VERTS')
    bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth=True
    o.data.materials.clear(); o.vertex_groups.clear()
    m=o.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=2
    print('verts',len(o.data.vertices),[round(v,2) for v in o.dimensions])
    return o
def scene(res,scale):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=False
    s.render.resolution_x,s.render.resolution_y=res; s.render.film_transparent=True
    c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); c.data.type='ORTHO'; c.data.ortho_scale=scale; s.camera=c
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.12
    l=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); s.collection.objects.link(l); l.data.energy=3.5; l.data.angle=.1
    return c,l
def aim(c,l,centre,roll):
    # look at the hand turned by `roll` degrees around the arm: 0 = index side to the viewer with the back up
    r=Matrix.Rotation(math.radians(roll),3,'X')
    toward=r@Vector((0,1,0)); up=r@Vector((0,0,1)); right=up.cross(toward)
    c.matrix_world=Matrix.Translation(Vector(centre)+toward*10)@Matrix((right,up,toward)).transposed().to_4x4()
    dirl=(right*-.35+up*.75+toward*.6).normalized(); l.rotation_euler=dirl.to_track_quat('Z','Y').to_euler()
