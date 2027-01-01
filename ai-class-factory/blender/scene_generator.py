"""Generates lightweight Blender Python script for selected 3D educational intro/object scenes."""
from pathlib import Path


def write_intro_scene_script(title: str, out_script: Path, out_mp4: Path) -> Path:
    safe_title = title.replace('"', '\\"').replace("\n", " ")[:48]
    safe_out = str(out_mp4.resolve()).replace("\\", "/")
    code = f'''
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [i.identifier for i in scene.render.bl_rna.properties['render'].fixed_type.properties['engine'].enum_items] else 'BLENDER_EEVEE'
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 72  # 3-second lightweight CPU-friendly bumper

bpy.ops.object.text_add(location=(-2.8, 0, 0))
txt = bpy.context.object
txt.data.body = "{safe_title}"
txt.data.extrude = 0.08
txt.rotation_euler = (1.5708, 0, 0)

bpy.ops.object.light_add(type='SUN', location=(4, -4, 6))
bpy.ops.object.camera_add(location=(0, -7.5, 0.5), rotation=(1.52, 0, 0))
scene.camera = bpy.context.object

scene.render.image_settings.media_type = 'VIDEO'
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.filepath = "{safe_out}"
bpy.ops.render.render(animation=True)
'''
    out_script.parent.mkdir(parents=True, exist_ok=True)
    out_script.write_text(code, encoding="utf-8")
    return out_script
