import bpy, math, random, os
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=0.2
scene.cycles.use_denoising=False
scene.cycles.device='CPU'
scene.cycles.max_bounces=1
scene.cycles.diffuse_bounces=1
scene.cycles.glossy_bounces=1
scene.cycles.transparent_max_bounces=2
scene.render.resolution_x=540;scene.render.resolution_y=960;scene.render.resolution_percentage=100
scene.render.fps=30;scene.frame_start=1;scene.frame_end=60
scene.render.filepath=os.path.expanduser('~/workspace/cinematic-studio-phase-c/outputs/blender-frames/frame-')
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='Filmic';scene.view_settings.look='Medium High Contrast'
world=bpy.data.worlds.new('World');scene.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(0.015,0.035,0.08,1)
world.node_tree.nodes['Background'].inputs[1].default_value=0.7

def mat(name,color,rough=0.8,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
 return m
stone=mat('stone',(0.45,0.34,0.22),0.95);dark=mat('dark',(0.16,0.12,0.09),1);gold=mat('gold',(0.85,0.55,0.16),0.35,0.65);sand=mat('sand',(0.55,0.42,0.27),1)
def box(name,loc,scale,material,rot=(0,0,0)):
 bpy.ops.mesh.primitive_cube_add(location=loc,rotation=rot);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material);return o
def cyl(name,loc,radius,depth,material,vertices=24):
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=depth,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(material);return o
box('ground',(0,0,-0.25),(40,40,0.5),sand)
# stepped temple architecture
for i in range(5):
 s=10-i*1.35;box(f'tier{i}',(0,2,0.65+i*1.25),(s,s*0.78,1.3),stone if i%2==0 else dark)
box('shrine',(0,2,7.6),(3.2,2.6,2.2),stone);box('roof',(0,2,8.95),(4.0,3.2,0.45),gold)
for x in (-6.5,-4.3,4.3,6.5):
 cyl('column',(x,-2.6,2.6),0.42,5.2,stone);box('capital',(x,-2.6,5.45),(1.25,1.25,0.5),gold)
for i in range(9):box(f'step{i}',(0,-5.8+i*0.62,0.28+i*0.31),(3.4,0.75,0.55),dark)
for x in (-9,9):
 cyl('tower',(x,3,3.2),1.15,6.4,dark);bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=1.55,radius2=0,depth=1.8,location=(x,3,7.3));bpy.context.object.data.materials.append(gold)
# dust particles: small emissive spheres animated upward
dustmat=bpy.data.materials.new('dust');dustmat.use_nodes=True
em=dustmat.node_tree.nodes.new('ShaderNodeEmission');em.inputs['Color'].default_value=(1,0.72,0.35,1);em.inputs['Strength'].default_value=2.2
dustmat.node_tree.links.new(em.outputs[0],dustmat.node_tree.nodes['Material Output'].inputs[0])
for i in range(90):
 x=random.uniform(-9,9);y=random.uniform(-7,6);z=random.uniform(0.3,8)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(0.025,0.07),location=(x,y,z));o=bpy.context.object;o.data.materials.append(dustmat)
 o.keyframe_insert('location',frame=1);o.location.z+=random.uniform(0.8,2.2);o.location.x+=random.uniform(-0.5,0.5);o.keyframe_insert('location',frame=60)
# lights
def light(name,typ,loc,energy,color,rot=(0,0,0)):
 d=bpy.data.lights.new(name,typ);d.energy=energy;d.color=color;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;return o
light('sun','SUN',(-8,-8,14),4.5,(1,0.72,0.45),(math.radians(48),0,math.radians(-35)))
light('fill','AREA',(8,-10,7),650,(0.45,0.65,1),(math.radians(65),0,math.radians(25)))
light('shrine-glow','POINT',(0,-0.5,7.6),180,(1,0.55,0.18))
# camera with depth of field and dolly/orbit
camdata=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',camdata);scene.collection.objects.link(cam);scene.camera=cam
camdata.lens=42;camdata.dof.use_dof=True;camdata.dof.focus_distance=24;camdata.dof.aperture_fstop=2.8
target=bpy.data.objects.new('Target',None);scene.collection.objects.link(target);target.location=(0,1,4.2)
con=cam.constraints.new('TRACK_TO');con.target=target;con.track_axis='TRACK_NEGATIVE_Z';con.up_axis='UP_Y'
cam.location=(-11,-24,7);cam.keyframe_insert('location',frame=1)
cam.location=(0,-19,9);cam.keyframe_insert('location',frame=75)
cam.location=(10,-22,11);cam.keyframe_insert('location',frame=60)
# compositor: glare + vignette-ish color balance
scene.use_nodes=True;nt=scene.node_tree;nt.nodes.clear()
rl=nt.nodes.new('CompositorNodeRLayers');gl=nt.nodes.new('CompositorNodeGlare');gl.glare_type='FOG_GLOW';gl.quality='HIGH';gl.threshold=0.75;gl.size=7
cb=nt.nodes.new('CompositorNodeColorBalance');cb.lift=(0.98,1.0,1.08);cb.gamma=(1.02,1.0,0.96);cb.gain=(1.08,1.02,0.92)
out=nt.nodes.new('CompositorNodeComposite')
nt.links.new(rl.outputs['Image'],gl.inputs['Image']);nt.links.new(gl.outputs['Image'],cb.inputs['Image']);nt.links.new(cb.outputs['Image'],out.inputs['Image'])
os.makedirs(os.path.dirname(scene.render.filepath),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.expanduser('~/workspace/cinematic-studio-phase-c/blender-test.blend'))
f=os.environ.get('BLENDER_TEST_FRAME')
if f:
 scene.frame_set(int(f));bpy.ops.render.render(write_still=True)
else:
 bpy.ops.render.render(animation=True)
print('BLENDER_RENDER_DONE')
