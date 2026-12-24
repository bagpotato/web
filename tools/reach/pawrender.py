import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math,numpy as np; bpy.ops.wm.read_homefile(use_empty=True)
import paw; from hand import scene,D
from mathutils import Vector,Matrix
argv=sys.argv[sys.argv.index('--')+1:]; mode=argv[0]
AXES=[(1,0,0),(0,0,1)]
def material(kind,albedo):
    """Writes nx, ny (camera space) and albedo x occlusion as plain numbers."""
    m=bpy.data.materials.new(kind+str(albedo)); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=lambda x:t.nodes.new(x); L=t.links.new
    out=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); L(em.outputs[0],out.inputs[0])
    if kind=='fur': nrm=None; a=N('ShaderNodeAttribute'); a.attribute_name='alb'; alb=a.outputs['Fac']
    else: src=N('ShaderNodeNewGeometry'); nrm=src.outputs['Normal']; alb=None
    if kind!='fur':
        outs=[]
        for ax in AXES: q=N('ShaderNodeVectorMath'); q.operation='DOT_PRODUCT'; q.inputs[1].default_value=ax; L(nrm,q.inputs[0]); outs.append(q.outputs['Value'])
    else:
        outs=[]
        for nm in ('nx','ny'): q=N('ShaderNodeAttribute'); q.attribute_name=nm; outs.append(q.outputs['Fac'])
    com=N('ShaderNodeCombineColor')
    for i in (0,1):
        q=N('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=.5; q.inputs[2].default_value=.5; L(outs[i],q.inputs[0]); L(q.outputs[0],com.inputs[i])
    ao=N('ShaderNodeAmbientOcclusion'); ao.samples=8; ao.inputs['Distance'].default_value=.45
    q=N('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=albedo; L(ao.outputs['AO'],q.inputs[0]) if kind!='fur' else setattr(q.inputs[0],'default_value',1)
    if alb: L(alb,q.inputs[1])
    L(q.outputs[0],com.inputs[2]); L(com.outputs[0],em.inputs[0]); return m
if __name__=='__main__':
    _r=Matrix.Rotation(math.radians(float(argv[4])),3,'X'); AXES[:]=[(1,0,0),tuple(_r@Vector((0,0,1)))]
    obs=paw.build(paw.BASE,0,.03); fo=obs[0]; pts,nn,root=paw.fur(fo); alb=paw.stripes(root)*paw.shade(root,nn)
    rest=[np.array([v.co[:] for v in o.data.vertices]) for o in obs]
    n,K,_=pts.shape
    hc=bpy.data.hair_curves.new('fur'); hc.add_curves([K]*n); ho=bpy.data.objects.new('furry',hc); bpy.context.scene.collection.objects.link(ho)
    hc.attributes.new('radius','FLOAT','POINT') if 'radius' not in hc.attributes else None
    hc.attributes['radius'].data.foreach_set('value',np.tile((.011,.010,.007,.002),n).astype('f'))
    hc.attributes.new('nx','FLOAT','CURVE'); hc.attributes.new('ny','FLOAT','CURVE'); hc.attributes.new('alb','FLOAT','CURVE'); hc.attributes['alb'].data.foreach_set('value',alb.astype('f'))
    hc.materials.append(material('fur',1)); 
    for o,v in zip(obs,(.55,.17,.95)): o.data.materials.append(material('skin',v))
    W,H=map(int,argv[1].split('x')); SC=float(argv[2]); CX,CZ=map(float,argv[3].split(',')); ROLL=float(argv[4])
    c,l=scene((W,H),SC); s=bpy.context.scene; s.cycles.samples=32; s.view_settings.view_transform='Raw'; s.world.node_tree.nodes['Background'].inputs[1].default_value=0; s.cycles.max_bounces=0
    r=Matrix.Rotation(math.radians(ROLL),3,'X'); toward=r@Vector((0,-1,0)); up=r@Vector((0,0,1)); right=up.cross(toward)*1; right=Vector((1,0,0))
    c.matrix_world=Matrix.Translation(Vector((CX,0,0))+up*CZ+toward*10)@Matrix((right,up,toward)).transposed().to_4x4()
    F=int(argv[5]); only=[int(v) for v in argv[6].split(',')] if len(argv)>6 else range(F)
    for i in only:
        t=i/(F-1); sp=.0+1.0*t; flop=28*(1-t)+3*t
        for o,R in zip(obs,rest):
            q,_=paw.carry(R,sp,flop); o.data.vertices.foreach_set('co',q.ravel().astype('f')); o.data.update()
        q,_=paw.carry(pts.reshape(-1,3),sp,flop); hc.attributes['position'].data.foreach_set('vector',q.ravel().astype('f'))
        _,v=paw.carry(root,sp,flop,nn); v/=np.linalg.norm(v,axis=1,keepdims=True); hc.attributes['nx'].data.foreach_set('value',(v@np.array(right)).astype('f')); hc.attributes['ny'].data.foreach_set('value',(v@np.array(up)).astype('f')); hc.update_tag()
        s.render.filepath=f'{D}/{mode}{i}.png'; bpy.ops.render.render(write_still=True)
