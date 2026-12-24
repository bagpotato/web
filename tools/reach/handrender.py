import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hand, pawrender; from hand import *; from pawrender import material
argv=sys.argv[sys.argv.index('--')+1:]; mode=argv[0]; W,H=map(int,argv[1].split('x')); SC=float(argv[2]); CX,CZ=map(float,argv[3].split(',')); ROLL=float(argv[4]); F=int(argv[5]); only=[int(v) for v in argv[6].split(',')] if len(argv)>6 else range(F)
A={'wrist':(24,0),2:(8,20,12),3:(16,26,18),4:(20,30,20),5:(22,30,20),1:(4,8,10,-22)}
B_={'wrist':(4,0),2:(-17,-3,-4),3:(4,18,12),4:(12,26,16),5:(16,28,16),1:(2,4,8,-14)}
for i in only:
    t=i/(F-1); p={k:tuple(a+(b-a)*t for a,b in zip(A[k],B_[k])) for k in A}
    # the palm lags behind the reaching finger
    o=build(p); c,l=scene((W,H),SC); s=bpy.context.scene; s.cycles.samples=32; s.view_settings.view_transform='Raw'; s.world.node_tree.nodes['Background'].inputs[1].default_value=0; s.cycles.max_bounces=0
    aim(c,l,(0,0,0),ROLL)
    r3=Matrix.Rotation(math.radians(ROLL),3,'X'); up=r3@Vector((0,0,1)); right=up.cross(r3@Vector((0,1,0))); pawrender.AXES[:]=[tuple(right),tuple(up)]
    o.data.materials.append(material('skin',1.))
    # frame it from the wrist, which stays still while the hand opens
    m=c.matrix_world; right=m.col[0].to_3d(); up=m.col[1].to_3d(); w=hand.WRIST
    c.location=m.col[2].to_3d()*10+right*(w.dot(right)+CX)+up*(w.dot(up)+CZ)
    s.render.filepath=f'{D}/{mode}{i}.png'; bpy.ops.render.render(write_still=True)
