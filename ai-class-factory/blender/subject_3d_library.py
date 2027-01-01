"""Reusable subject-specific Blender 5.3.1 3D animation generators (Geography, Physics, Chemistry, Biology, Math, Reasoning)."""
from pathlib import Path


SUBJECT_3D_TEMPLATES = {
    "geography": "3D Rotating Earth Relief & Mountain Ridges",
    "physics": "3D Oscillating Wave & Pendulum Motion",
    "chemistry": "3D Bohr Atomic Orbital Model",
    "biology": "3D Rotating DNA Double Helix",
    "mathematics": "3D Mensuration Solids (Cone, Cylinder, Sphere, Cube)",
    "reasoning": "3D Spatial Cube Rotation Puzzle",
}


def write_subject_3d_script(domain: str, title: str, out_script: Path, out_mp4: Path, frames: int = 96, fps: int = 16) -> Path:
    d = domain.lower().strip()
    safe_title = title.replace('"', '\\"').replace("\n", " ")[:48]
    safe_out = str(out_mp4.resolve()).replace("\\", "/")

    if d == "chemistry":
        body = """
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.55, location=(0, 0, 0))
nuc = bpy.context.object
nuc.data.materials.append(make_mat('Nucleus', (0.95, 0.35, 0.15, 1), metal=0.2, rough=0.35))
for i, rot in enumerate([(0, 0, 0), (1.05, 0.4, 0), (-0.8, 0.9, 0.3)]):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.6 + i*0.45, minor_radius=0.03, rotation=rot)
    ring = bpy.context.object
    ring.data.materials.append(make_mat(f'Ring{i}', (0.35, 0.65, 1.0, 1), emit=1.5))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.14)
    el = bpy.context.object
    el.data.materials.append(make_mat(f'El{i}', (0.2, 0.95, 0.9, 1), emit=3.0))
    el.parent = ring
    ring.rotation_euler = rot
    ring.keyframe_insert('rotation_euler', frame=1)
    ring.rotation_euler = (rot[0], rot[1] + 6.283, rot[2] + 3.14)
    ring.keyframe_insert('rotation_euler', frame=frames)
"""
    elif d == "biology":
        body = """
import math
parent = bpy.data.objects.new('Helix', None)
bpy.context.collection.objects.link(parent)
for i in range(18):
    z = (i - 8.5) * 0.24
    ang = i * 0.55
    x1, y1 = math.cos(ang)*0.85, math.sin(ang)*0.85
    x2, y2 = -x1, -y1
    for px, py, col in [(x1, y1, (0.2, 0.75, 1.0, 1)), (x2, y2, (0.98, 0.45, 0.25, 1))]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.14, location=(px, py, z))
        b = bpy.context.object
        b.data.materials.append(make_mat(f'B{i}', col, rough=0.3))
        b.parent = parent
    bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=1.7, location=(0, 0, z), rotation=(0, 1.5708, ang))
    rung = bpy.context.object
    rung.data.materials.append(make_mat(f'R{i}', (0.95, 0.85, 0.25, 1), rough=0.4))
    rung.parent = parent
parent.rotation_euler = (0.15, 0, 0)
parent.keyframe_insert('rotation_euler', frame=1)
parent.rotation_euler = (0.15, 0, 6.283)
parent.keyframe_insert('rotation_euler', frame=frames)
"""
    elif d == "mathematics":
        body = """
shapes = [
    ('cone', (-2.0, 0, 0), (0.95, 0.55, 0.15, 1)),
    ('cylinder', (-0.65, 0, 0), (0.25, 0.75, 0.55, 1)),
    ('sphere', (0.75, 0, 0), (0.45, 0.42, 0.98, 1)),
    ('cube', (2.1, 0, 0), (0.92, 0.28, 0.52, 1)),
]
for kind, loc, col in shapes:
    if kind == 'cone': bpy.ops.mesh.primitive_cone_add(radius1=0.55, depth=1.25, location=loc)
    elif kind == 'cylinder': bpy.ops.mesh.primitive_cylinder_add(radius=0.48, depth=1.2, location=loc)
    elif kind == 'sphere': bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.52, location=loc)
    else: bpy.ops.mesh.primitive_cube_add(size=0.9, location=loc)
    o = bpy.context.object
    o.data.materials.append(make_mat(kind, col, rough=0.35))
    o.rotation_euler = (0.2, 0, 0)
    o.keyframe_insert('rotation_euler', frame=1)
    o.rotation_euler = (0.2, 0, 6.283)
    o.keyframe_insert('rotation_euler', frame=frames)
"""
    else:
        # Geography / Physics / Reasoning clean rotating 3D relief/model
        body = """
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1.35, location=(0, 0, 0))
globe = bpy.context.object
globe.data.materials.append(make_mat('Globe', (0.14, 0.42, 0.82, 1), rough=0.45))
globe.keyframe_insert('rotation_euler', frame=1)
globe.rotation_euler = (0.3, 0, 6.283)
globe.keyframe_insert('rotation_euler', frame=frames)
bpy.ops.mesh.primitive_torus_add(major_radius=1.85, minor_radius=0.04, rotation=(1.2, 0.2, 0))
orb = bpy.context.object
orb.data.materials.append(make_mat('Orb', (0.98, 0.65, 0.15, 1), emit=2.0))
"""

    code = f"""
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 8
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.fps = {fps}
scene.frame_start = 1
frames = {frames}
scene.frame_end = frames

def make_mat(name, color, rough=0.5, metal=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    if bsdf:
        bsdf.inputs['Base Color'].default_value = color
        bsdf.inputs['Roughness'].default_value = rough
        bsdf.inputs['Metallic'].default_value = metal
        if emit > 0 and 'Emission Strength' in bsdf.inputs:
            bsdf.inputs['Emission Color'].default_value = color
            bsdf.inputs['Emission Strength'].default_value = emit
    return m

world = bpy.data.worlds.new('W')
scene.world = world
bg = world.node_tree.nodes.get('Background')
if bg:
    bg.inputs[0].default_value = (0.04, 0.06, 0.13, 1.0)
    bg.inputs[1].default_value = 1.0

bpy.ops.object.light_add(type='SUN', location=(4, -4, 6))
bpy.context.object.data.energy = 3.0
bpy.ops.object.camera_add(location=(0, -6.5, 1.6), rotation=(1.35, 0, 0))
scene.camera = bpy.context.object

bpy.ops.object.text_add(location=(-2.2, 0, -2.0))
t = bpy.context.object
t.data.body = "{safe_title}"
t.data.size = 0.35
t.rotation_euler = (1.5708, 0, 0)
t.data.materials.append(make_mat('TitleM', (1, 0.9, 0.65, 1), emit=1.2))
{body}
scene.render.image_settings.media_type = 'VIDEO'
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.filepath = "{safe_out}"
bpy.ops.render.render(animation=True)
"""
    out_script.parent.mkdir(parents=True, exist_ok=True)
    out_script.write_text(code, encoding="utf-8")
    return out_script
