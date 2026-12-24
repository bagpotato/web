import bpy, sys, os
bpy.ops.wm.read_homefile(use_empty=True)
import importlib
print([k for k in bpy.context.preferences.addons.keys()])
if 'bl_ext.user_default.mpfb' not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
h = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=1.0,
  macro_detail_dict={"gender":0.75,"age":0.5,"muscle":0.55,"weight":0.42,"height":0.55,"proportions":0.6,"cupsize":0.5,"firmness":0.5,"race":{"asian":0.33,"caucasian":0.33,"african":0.33}})
rig = HumanService.add_builtin_rig(h, "default")
print(h.name, len(h.data.vertices), h.dimensions, [m.type for m in h.modifiers])
for b in rig.data.bones:
    if any(s in b.name.lower() for s in ('finger','wrist','metacarpal','lowerarm','upperarm')) and b.name.endswith('R'): print(b.name, [round(v,3) for v in (rig.matrix_world@b.head_local)], [round(v,3) for v in (rig.matrix_world@b.tail_local)])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'base.blend'))
