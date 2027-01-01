"""Blender 5.3.1 generator for the complete 6-scene 3D animated Champaran Satyagraha (1917) lesson.
Includes:
  Scene 1: 3D Virtual Classroom + Articulated AI Teacher ("Acharya AI") with audio-driven lip-sync
  Scene 2: 3D Relief Map (India -> Bihar -> Champaran) + Lucknow->Champaran animated route arc
  Scene 3: 1917 Champaran Village + Lush Indigo Fields + Glowing 3/20 Tinkathia Grid
  Scene 4: Animated Indigo Farmers & Colonial Planter Factory Bungalow
  Scene 5: Respectful 3D Mahatma Gandhi Figure + Animated 1916-1918 Timeline Pillars
  Scene 6: 3D Virtual Classroom Exam Recap & Key Takeaways
"""
from pathlib import Path
from typing import Dict


def write_champaran_3d_blender_script(
    out_script: Path,
    render_dir: Path,
    assets: Dict[str, str],
    lipsync_json: str,
    frames_per_scene: int = 80,
    fps: int = 16,
    width: int = 1280,
    height: int = 720,
    samples: int = 8,
) -> Path:
    rdir = str(render_dir.resolve()).replace("\\", "/")
    ls_path = str(Path(lipsync_json).resolve()).replace("\\", "/")
    norm_assets = {k: str(Path(v).resolve()).replace("\\", "/") for k, v in assets.items()}

    code = f'''
import bpy
import json
import math
from mathutils import Vector

RENDER_DIR = "{rdir}"
ASSETS = {norm_assets!r}
LIPSYNC_PATH = "{ls_path}"
FRAMES = {frames_per_scene}
FPS = {fps}
RES_X = {width}
RES_Y = {height}
SAMPLES = {samples}

try:
    LIPSYNC = json.load(open(LIPSYNC_PATH, "r", encoding="utf-8")).get("values", [0.4])
except Exception:
    LIPSYNC = [0.2, 0.7, 0.4, 0.9, 0.3]


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    if hasattr(scene.eevee, 'taa_render_samples'):
        scene.eevee.taa_render_samples = SAMPLES
    scene.render.resolution_x = RES_X
    scene.render.resolution_y = RES_Y
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = FRAMES
    scene.view_settings.view_transform = 'Standard'
    return scene


def set_world(scene, color=(0.08, 0.12, 0.22, 1.0), strength=0.9):
    w = bpy.data.worlds.new("World")
    scene.world = w
    bg = w.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = color
        bg.inputs[1].default_value = strength


def make_mat(name, color=(0.8, 0.8, 0.8, 1.0), rough=0.55, metal=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metal
        if emit > 0 and "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = color
            bsdf.inputs["Emission Strength"].default_value = emit
    return m


def make_img_mat(name, img_path, emit_strength=0.45):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(img_path, check_existing=True)
    tex.image = img
    if bsdf:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.65
        if "Emission Strength" in bsdf.inputs:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m


def add_box(name, loc, scale, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def add_cyl(name, loc, r, depth, mat, rot=(0, 0, 0), segs=18, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass
    if parent:
        o.parent = parent
    return o


def add_sphere(name, loc, r, mat, scale=(1, 1, 1), segs=20, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=12, radius=r, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(mat)
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass
    if parent:
        o.parent = parent
    return o


def add_cone(name, loc, r1, r2, depth, mat, segs=12, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=segs, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def add_img_plane(name, loc, w, h, img_path, rot=(math.pi / 2, 0, 0), emit=0.55):
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc, rotation=rot)
    p = bpy.context.object
    p.name = name
    p.scale = (w, h, 1.0)
    p.data.materials.append(make_img_mat(name + "_mat", img_path, emit_strength=emit))
    return p


def aim_object(obj, target_xyz):
    direction = Vector(target_xyz) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def setup_camera_pan(scene, p_start, p_end, target_start, target_end, lens=35):
    bpy.ops.object.camera_add(location=p_start)
    cam = bpy.context.object
    cam.data.lens = lens
    scene.camera = cam
    cam.location = p_start
    aim_object(cam, target_start)
    cam.keyframe_insert("location", frame=1)
    cam.keyframe_insert("rotation_euler", frame=1)
    cam.location = p_end
    aim_object(cam, target_end)
    cam.keyframe_insert("location", frame=FRAMES)
    cam.keyframe_insert("rotation_euler", frame=FRAMES)
    return cam


def add_sun_and_fill(energy=3.0, color=(1.0, 0.94, 0.85), rot=(0.85, 0.25, -0.6)):
    bpy.ops.object.light_add(type='SUN', location=(6, -6, 10), rotation=rot)
    sun = bpy.context.object
    sun.data.energy = energy
    sun.data.color = color
    bpy.ops.object.light_add(type='AREA', location=(-5, -4, 5))
    fill = bpy.context.object
    fill.data.energy = 120.0
    fill.data.size = 5.0
    fill.data.color = (0.72, 0.82, 1.0)
    aim_object(fill, (0, 0, 1.2))


def render_scene(scene, idx, mid_frame=None):
    import os
    import shutil
    seq_dir = f"{{RENDER_DIR}}/seq_{{idx:02d}}"
    os.makedirs(seq_dir, exist_ok=True)
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = f"{{seq_dir}}/frame_"
    bpy.ops.render.render(animation=True)
    mf = mid_frame or (FRAMES // 2)
    src_mid = f"{{seq_dir}}/frame_{{mf:04d}}.png"
    dst_mid = f"{{RENDER_DIR}}/preview_scene_{{idx:02d}}.png"
    if os.path.exists(src_mid):
        shutil.copyfile(src_mid, dst_mid)


def build_teacher_rig(origin=(0, 0, 0), lip_offset=0):
    root = bpy.data.objects.new("AcharyaAI_Root", None)
    bpy.context.collection.objects.link(root)
    root.location = origin

    m_skin = make_mat("T_Skin", (0.78, 0.56, 0.40, 1.0), rough=0.65)
    m_hair = make_mat("T_Hair", (0.08, 0.06, 0.05, 1.0), rough=0.75)
    m_jacket = make_mat("T_Jacket", (0.14, 0.22, 0.45, 1.0), rough=0.7)
    m_kurta = make_mat("T_Kurta", (0.95, 0.93, 0.88, 1.0), rough=0.75)
    m_saffron = make_mat("T_Saffron", (0.92, 0.44, 0.09, 1.0), rough=0.55)
    m_pant = make_mat("T_Pant", (0.12, 0.14, 0.20, 1.0), rough=0.75)
    m_eye = make_mat("T_Eye", (0.05, 0.05, 0.07, 1.0), rough=0.2)
    m_mouth = make_mat("T_Mouth", (0.48, 0.14, 0.14, 1.0), rough=0.5)
    m_frame = make_mat("T_SpecFrame", (0.08, 0.08, 0.10, 1.0), metal=0.6, rough=0.3)
    m_wood = make_mat("T_Pointer", (0.55, 0.32, 0.14, 1.0), rough=0.55)

    # Legs & shoes
    add_cyl("LegL", (-0.16, 0, 0.48), 0.10, 0.96, m_pant, parent=root)
    add_cyl("LegR", (0.16, 0, 0.48), 0.10, 0.96, m_pant, parent=root)
    add_box("ShoeL", (-0.16, -0.07, 0.06), (0.18, 0.30, 0.12), m_hair, parent=root)
    add_box("ShoeR", (0.16, -0.07, 0.06), (0.18, 0.30, 0.12), m_hair, parent=root)

    # Torso pivot (for gentle breathing sway)
    torso_piv = bpy.data.objects.new("TorsoPivot", None)
    bpy.context.collection.objects.link(torso_piv)
    torso_piv.location = (0, 0, 0.95)
    torso_piv.parent = root

    add_box("Jacket", (0, 0, 0.38), (0.56, 0.32, 0.72), m_jacket, parent=torso_piv)
    add_box("KurtaFront", (0, -0.14, 0.34), (0.20, 0.07, 0.68), m_kurta, parent=torso_piv)
    add_box("PocketSq", (0.17, -0.165, 0.56), (0.09, 0.02, 0.07), m_saffron, parent=torso_piv)
    add_cyl("Neck", (0, 0, 0.78), 0.09, 0.14, m_skin, parent=torso_piv)

    # Head pivot
    head_piv = bpy.data.objects.new("HeadPivot", None)
    bpy.context.collection.objects.link(head_piv)
    head_piv.location = (0, 0, 0.86)
    head_piv.parent = torso_piv

    add_sphere("Head", (0, 0, 0.22), 0.23, m_skin, scale=(0.92, 0.96, 1.08), parent=head_piv)
    add_sphere("HairCap", (0, 0.03, 0.31), 0.225, m_hair, scale=(0.95, 0.98, 0.85), parent=head_piv)
    # Glasses & eyes
    add_sphere("EyeL", (-0.075, -0.205, 0.24), 0.024, m_eye, parent=head_piv)
    add_sphere("EyeR", (0.075, -0.205, 0.24), 0.024, m_eye, parent=head_piv)
    add_box("SpecL", (-0.075, -0.22, 0.24), (0.095, 0.015, 0.06), m_frame, parent=head_piv)
    add_box("SpecR", (0.075, -0.22, 0.24), (0.095, 0.015, 0.06), m_frame, parent=head_piv)
    add_box("SpecBridge", (0, -0.22, 0.245), (0.06, 0.015, 0.015), m_frame, parent=head_piv)

    # Lip-sync mouth plate
    mouth = add_box("Mouth", (0, -0.215, 0.125), (0.085, 0.025, 0.022), m_mouth, parent=head_piv)

    # Articulated right arm (holds pointer toward smartboard)
    arm_r = bpy.data.objects.new("ArmRPivot", None)
    bpy.context.collection.objects.link(arm_r)
    arm_r.location = (0.35, 0, 0.64)
    arm_r.parent = torso_piv
    add_cyl("UpperArmR", (0, 0, -0.24), 0.072, 0.48, m_jacket, parent=arm_r)
    add_sphere("HandR", (0, 0, -0.50), 0.072, m_skin, parent=arm_r)
    add_cyl("Pointer", (0.14, -0.22, -0.52), 0.018, 0.72, m_wood, rot=(1.1, 0.0, -0.55), parent=arm_r)

    # Articulated left arm (gestures toward students)
    arm_l = bpy.data.objects.new("ArmLPivot", None)
    bpy.context.collection.objects.link(arm_l)
    arm_l.location = (-0.35, 0, 0.64)
    arm_l.parent = torso_piv
    add_cyl("UpperArmL", (0, 0, -0.24), 0.072, 0.48, m_jacket, parent=arm_l)
    add_sphere("HandL", (0, 0, -0.50), 0.072, m_skin, parent=arm_l)

    # Animate breathing, gestures, subtle head nod & real audio-driven lip-sync
    step = 4
    for f in range(1, FRAMES + 1, step):
        t = (f - 1) / FPS
        amp = LIPSYNC[(f + lip_offset) % len(LIPSYNC)]
        mouth.scale = (0.085, 0.025, 0.018 + 0.055 * amp)
        mouth.keyframe_insert("scale", frame=f)

        torso_piv.location = (0, 0, 0.95 + 0.015 * math.sin(t * 2.4))
        torso_piv.keyframe_insert("location", frame=f)

        head_piv.rotation_euler = (0.05 * math.sin(t * 3.1), 0.0, 0.14 * math.sin(t * 1.1))
        head_piv.keyframe_insert("rotation_euler", frame=f)

        arm_r.rotation_euler = (-0.75 - 0.25 * math.sin(t * 2.0), 0.0, -0.35 + 0.15 * math.cos(t * 1.5))
        arm_r.keyframe_insert("rotation_euler", frame=f)

        arm_l.rotation_euler = (-0.45 - 0.28 * math.sin(t * 2.4 + 1.0), 0.0, 0.18 + 0.10 * math.sin(t * 1.7))
        arm_l.keyframe_insert("rotation_euler", frame=f)

    return root


def build_classroom_scene(idx, board_img, cam_start, cam_end, lip_offset=0):
    scene = clear_scene()
    set_world(scene, (0.10, 0.14, 0.24, 1.0), 0.95)
    add_sun_and_fill(energy=2.8)

    m_floor = make_mat("WoodFloor", (0.42, 0.28, 0.16, 1.0), rough=0.45)
    m_wall = make_mat("Wall", (0.90, 0.92, 0.96, 1.0), rough=0.85)
    m_accent = make_mat("AccentWall", (0.14, 0.16, 0.34, 1.0), rough=0.7)
    m_wood = make_mat("PodiumWood", (0.36, 0.21, 0.11, 1.0), rough=0.5)
    m_gold = make_mat("GoldTrim", (0.92, 0.65, 0.18, 1.0), metal=0.7, rough=0.3)

    add_box("Floor", (0, 0, -0.05), (14, 10, 0.1), m_floor)
    add_box("BackWall", (0, 2.5, 2.6), (14, 0.2, 5.4), m_wall)
    add_box("AccentPanel", (1.20, 2.38, 2.15), (5.8, 0.12, 3.6), m_accent)

    # Smartboard displaying real Pillow Unicode lesson texture
    add_box("BoardFrame", (1.20, 2.28, 2.15), (5.35, 0.08, 3.10), m_gold)
    add_img_plane("Smartboard", (1.20, 2.22, 2.15), 5.15, 2.90, board_img, emit=0.78)

    # Wooden podium beside teacher
    add_box("PodiumBase", (-2.65, 0.25, 0.55), (0.85, 0.55, 1.1), m_wood)
    add_box("PodiumTop", (-2.65, 0.22, 1.13), (0.95, 0.65, 0.08), m_gold)
    # Decorative 3D globe on podium
    add_cyl("GlobeStand", (-2.65, 0.25, 1.24), 0.12, 0.14, m_gold)
    globe = add_sphere("Globe", (-2.65, 0.25, 1.50), 0.22, make_mat("GlobeBlue", (0.14, 0.45, 0.85, 1.0), rough=0.35))
    globe.keyframe_insert("rotation_euler", frame=1)
    globe.rotation_euler = (0.2, 0, math.pi * 2)
    globe.keyframe_insert("rotation_euler", frame=FRAMES)

    # Bookshelf prop on far right (books placed cleanly in front of shelf backing)
    add_box("Shelf", (4.5, 1.98, 1.35), (1.35, 0.34, 2.7), m_wood)
    for r_idx, z in enumerate((0.68, 1.38, 2.08)):
        add_box(f"ShelfPlank_{{r_idx}}", (4.5, 1.78, z - 0.19), (1.35, 0.32, 0.05), m_gold)
        for c_idx, col in enumerate(((0.85, 0.25, 0.25, 1), (0.2, 0.55, 0.85, 1), (0.95, 0.65, 0.15, 1), (0.2, 0.72, 0.45, 1))):
            add_box(f"Bk_{{r_idx}}_{{c_idx}}", (4.12 + c_idx * 0.25, 1.72, z), (0.17, 0.22, 0.34), make_mat(f"BkM_{{r_idx}}_{{c_idx}}", col))

    # Build Acharya AI Teacher slightly left-of-center so smartboard text stays 100% clear
    build_teacher_rig(origin=(-2.05, 0.40, 0.0), lip_offset=lip_offset)
    setup_camera_pan(scene, cam_start, cam_end, (0.25, 1.3, 1.75), (0.45, 1.6, 1.88), lens=32)
    render_scene(scene, idx)


def build_scene_02_map():
    scene = clear_scene()
    set_world(scene, (0.04, 0.07, 0.16, 1.0), 1.0)
    add_sun_and_fill(energy=3.2)

    # Elevated tabletop map stage
    m_table = make_mat("MapBase", (0.10, 0.15, 0.28, 1.0), rough=0.4)
    m_gold = make_mat("PinGold", (0.98, 0.72, 0.18, 1.0), emit=2.2)
    m_red = make_mat("PinRed", (0.95, 0.22, 0.22, 1.0), emit=2.8)
    m_violet = make_mat("PinViolet", (0.58, 0.30, 0.96, 1.0), emit=2.0)

    add_box("StagePlinth", (0, 0, -0.22), (6.6, 6.6, 0.42), m_table)
    add_img_plane("IndiaMap", (0, 0, 0.01), 6.2, 6.2, ASSETS["map_img"], rot=(0, 0, 0), emit=0.72)

    # Map pixel->world conversion (6.2 units wide, centered)
    def px_to_w(px, py):
        return ((px / 1024.0 - 0.5) * 6.2, (0.5 - py / 1024.0) * 6.2)

    lx, ly = px_to_w(490, 348)
    cx, cy = px_to_w(608, 342)
    px, py = px_to_w(650, 388)

    # 3D city beacon pins
    for nm, x, y, mat, h in [("Lucknow", lx, ly, m_violet, 0.55), ("Champaran", cx, cy, m_red, 0.95), ("Patna", px, py, m_gold, 0.48)]:
        add_cyl(nm + "Stem", (x, y, h / 2), 0.04, h, mat)
        head = add_sphere(nm + "Head", (x, y, h + 0.08), 0.12 if nm == "Champaran" else 0.08, mat)
        if nm == "Champaran":
            head.scale = (1.0, 1.0, 1.0)
            head.keyframe_insert("scale", frame=1)
            head.scale = (1.6, 1.6, 1.6)
            head.keyframe_insert("scale", frame=FRAMES // 2)
            head.scale = (1.0, 1.0, 1.0)
            head.keyframe_insert("scale", frame=FRAMES)

    # Animated glowing journey marker flying from Lucknow (1916) -> Champaran (1917)
    traveler = add_sphere("JourneyOrb", (lx, ly, 0.35), 0.11, m_gold)
    for f in range(1, FRAMES + 1, 8):
        u = (f - 1) / max(1, FRAMES - 1)
        tx = lx + (cx - lx) * u
        ty = ly + (cy - ly) * u
        tz = 0.28 + 0.85 * math.sin(u * math.pi)
        traveler.location = (tx, ty, tz)
        traveler.keyframe_insert("location", frame=f)

    setup_camera_pan(scene, (-1.8, -5.8, 4.6), (0.85, -3.2, 2.75), (0.0, 0.4, 0.15), (cx, cy, 0.4), lens=36)
    render_scene(scene, 2)


def add_hut(loc, rot_z=0.0):
    root = bpy.data.objects.new("Hut", None)
    bpy.context.collection.objects.link(root)
    root.location = loc
    root.rotation_euler = (0, 0, rot_z)
    m_mud = make_mat("MudWall", (0.76, 0.62, 0.44, 1.0), rough=0.92)
    m_thatch = make_mat("Thatch", (0.64, 0.47, 0.22, 1.0), rough=0.95)
    m_door = make_mat("WoodDoor", (0.28, 0.16, 0.08, 1.0), rough=0.8)
    add_box("Walls", (0, 0, 0.85), (2.1, 1.7, 1.7), m_mud, parent=root)
    add_cone("Roof", (0, 0, 2.15), 1.85, 0.15, 1.15, m_thatch, segs=4, rot=(0, 0, math.pi / 4), parent=root)
    add_box("Door", (0, -0.87, 0.52), (0.55, 0.08, 1.02), m_door, parent=root)


def add_tree(loc, scale=1.0):
    m_trunk = make_mat("Trunk", (0.34, 0.22, 0.12, 1.0), rough=0.9)
    m_leaf = make_mat("Leaves", (0.18, 0.42, 0.16, 1.0), rough=0.85)
    add_cyl("Tr", (loc[0], loc[1], 0.9 * scale), 0.12 * scale, 1.8 * scale, m_trunk)
    add_sphere("Can1", (loc[0], loc[1], 2.1 * scale), 0.78 * scale, m_leaf, scale=(1.1, 1.0, 0.82))
    add_sphere("Can2", (loc[0] + 0.4 * scale, loc[1] - 0.1 * scale, 1.85 * scale), 0.52 * scale, m_leaf)


def build_person(name, loc, dhoti_col, kurta_col, skin_col=(0.66, 0.44, 0.30, 1.0), has_staff=False, has_specs=False):
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    root.location = loc
    m_skin = make_mat(name + "_Sk", skin_col, rough=0.7)
    m_dhoti = make_mat(name + "_Dh", dhoti_col, rough=0.85)
    m_kurta = make_mat(name + "_Ku", kurta_col, rough=0.82)
    add_cyl(name + "_Legs", (0, 0, 0.42), 0.17, 0.84, m_dhoti, parent=root)
    add_cyl(name + "_Torso", (0, 0, 1.06), 0.19, 0.58, m_kurta, parent=root)
    add_sphere(name + "_Head", (0, 0, 1.54), 0.16, m_skin, scale=(0.95, 0.95, 1.05), parent=root)
    add_cyl(name + "_ArmL", (-0.23, 0, 1.02), 0.052, 0.45, m_skin, rot=(0.25, 0, 0.15), parent=root)
    add_cyl(name + "_ArmR", (0.23, -0.05, 1.04), 0.052, 0.45, m_skin, rot=(-0.45, 0, -0.15), parent=root)
    if has_specs:
        m_spec = make_mat("G_Spec", (0.08, 0.08, 0.08, 1.0), metal=0.6, rough=0.3)
        add_box("GSpecL", (-0.05, -0.148, 1.56), (0.065, 0.012, 0.045), m_spec, parent=root)
        add_box("GSpecR", (0.05, -0.148, 1.56), (0.065, 0.012, 0.045), m_spec, parent=root)
    if has_staff:
        add_cyl("WalkingStaff", (0.31, -0.14, 0.72), 0.022, 1.48, make_mat("StaffW", (0.42, 0.25, 0.11, 1.0)), rot=(0.08, 0.04, 0), parent=root)
    return root


def build_scene_03_indigo_village():
    scene = clear_scene()
    set_world(scene, (0.58, 0.72, 0.88, 1.0), 0.85)  # Warm golden-day rural sky
    add_sun_and_fill(energy=3.8, color=(1.0, 0.90, 0.72), rot=(0.95, 0.15, -0.7))

    m_ground = make_mat("Soil", (0.52, 0.40, 0.24, 1.0), rough=0.95)
    m_road = make_mat("DirtRoad", (0.64, 0.50, 0.31, 1.0), rough=0.95)
    m_indigo = make_mat("IndigoCrop", (0.19, 0.18, 0.62, 1.0), rough=0.78)
    m_food = make_mat("FoodCrop", (0.28, 0.55, 0.20, 1.0), rough=0.82)
    m_glow = make_mat("StripGlow", (0.45, 0.42, 1.0, 1.0), emit=1.6)

    add_box("Ground", (0, 0, -0.05), (26, 22, 0.1), m_ground)
    add_box("Road", (0, -1.6, 0.01), (22, 1.6, 0.04), m_road)

    # Village thatched huts & trees
    add_hut((-4.2, 2.2, 0), rot_z=0.18)
    add_hut((-1.1, 3.0, 0), rot_z=-0.08)
    add_hut((3.8, 2.5, 0), rot_z=-0.22)
    add_tree((-6.4, 1.2, 0), 1.1)
    add_tree((1.6, 3.6, 0), 0.95)
    add_tree((6.0, 1.5, 0), 1.15)

    # Rows of Indigo (3 strips = Tinkathia 3/20!) vs regular green crops
    for r in range(6):
        is_indigo = r < 2
        mat = m_indigo if is_indigo else m_food
        y = -3.4 - r * 0.78
        for c in range(10):
            x = -4.5 + c * 1.0
            add_sphere(f"Crop_{{r}}_{{c}}", (x, y, 0.28), 0.28, mat, scale=(1.1, 0.8, 0.85))
    # Highlight border around forced indigo strip
    add_box("TinkathiaBorder", (0.0, -3.78, 0.05), (10.4, 1.85, 0.04), m_glow)

    # Floating Tinkathia 3/20 visual diagram billboard
    add_img_plane("TinkathiaBoard", (1.2, 0.75, 2.55), 3.6, 1.8, ASSETS["tinkathia_img"], emit=0.72)

    setup_camera_pan(scene, (-6.2, -9.8, 3.8), (3.8, -7.8, 2.5), (-0.8, -1.6, 0.9), (0.8, -0.5, 1.5), lens=32)
    render_scene(scene, 3)


def build_scene_04_farmers_planter():
    scene = clear_scene()
    set_world(scene, (0.62, 0.72, 0.82, 1.0), 0.8)
    add_sun_and_fill(energy=3.6, color=(1.0, 0.89, 0.72))

    add_box("Ground", (0, 0, -0.05), (26, 22, 0.1), make_mat("Soil4", (0.50, 0.39, 0.24, 1.0)))
    m_indigo = make_mat("Indigo4", (0.20, 0.19, 0.65, 1.0), rough=0.8)
    for r in range(3):
        for c in range(9):
            add_sphere(f"I4_{{r}}_{{c}}", (-5.2 + c * 0.9, -2.5 - r * 0.9, 0.26), 0.27, m_indigo)

    # Colonial Planter Bungalow & Indigo Chimney on raised plinth (right side)
    m_white = make_mat("ColonialWhite", (0.93, 0.91, 0.86, 1.0), rough=0.75)
    m_roof = make_mat("TileRed", (0.58, 0.22, 0.16, 1.0), rough=0.82)
    m_brick = make_mat("Brick", (0.52, 0.24, 0.18, 1.0), rough=0.9)
    add_box("Plinth", (3.8, 1.8, 0.28), (4.6, 3.4, 0.56), m_brick)
    add_box("Bungalow", (3.8, 2.0, 1.48), (4.0, 2.5, 1.9), m_white)
    add_cone("BungRoof", (3.8, 2.0, 2.95), 3.1, 0.35, 1.1, m_roof, segs=4, rot=(0, 0, math.pi / 4))
    for px in (2.3, 3.3, 4.3, 5.3):
        add_cyl(f"Col_{{px}}", (px, 0.55, 1.35), 0.11, 1.75, m_white)
    add_cyl("FactoryChimney", (5.9, 2.9, 2.3), 0.24, 4.2, m_brick)

    # Animated Farmers tending indigo fields & walking toward the bungalow
    farmers = [
        build_person("Farmer1", (-3.8, -1.8, 0), (0.92, 0.90, 0.82, 1), (0.85, 0.45, 0.20, 1)),
        build_person("Farmer2", (-2.2, -2.1, 0), (0.90, 0.88, 0.78, 1), (0.25, 0.52, 0.72, 1)),
        build_person("Farmer3", (-0.8, -1.5, 0), (0.92, 0.90, 0.82, 1), (0.72, 0.32, 0.28, 1)),
    ]
    for i, fm in enumerate(farmers):
        x0 = fm.location.x
        for f in range(1, FRAMES + 1, 10):
            u = (f - 1) / max(1, FRAMES - 1)
            fm.location = (x0 + u * 1.1, fm.location.y + math.sin(u * 6 + i) * 0.08, 0)
            fm.rotation_euler = (0.18 * math.sin(u * math.pi * 2 + i), 0, -1.2)
            fm.keyframe_insert("location", frame=f)
            fm.keyframe_insert("rotation_euler", frame=f)

    setup_camera_pan(scene, (-5.5, -7.8, 2.8), (1.2, -6.8, 2.6), (-0.8, -0.5, 1.1), (2.2, 1.4, 1.45), lens=32)
    render_scene(scene, 4)


def build_scene_05_gandhi_timeline():
    scene = clear_scene()
    set_world(scene, (0.52, 0.62, 0.82, 1.0), 0.9)  # Hopeful golden-hour light
    add_sun_and_fill(energy=3.8, color=(1.0, 0.90, 0.72))

    add_box("Ground", (0, 0, -0.05), (26, 20, 0.1), make_mat("G5", (0.48, 0.40, 0.28, 1.0)))
    add_box("Path", (-2.2, -1.6, 0.01), (12, 1.8, 0.04), make_mat("Path5", (0.68, 0.56, 0.38, 1.0)))

    # Respectful stylized 3D Mahatma Gandhi figure walking calmly along the Champaran road
    gandhi = build_person(
        "MahatmaGandhi",
        (-4.6, -1.6, 0),
        dhoti_col=(0.97, 0.96, 0.94, 1.0),
        kurta_col=(0.95, 0.94, 0.90, 1.0),
        skin_col=(0.72, 0.50, 0.34, 1.0),
        has_staff=True,
        has_specs=True,
    )
    gandhi.rotation_euler = (0, 0, -math.pi / 2)
    gandhi.keyframe_insert("location", frame=1)
    gandhi.location = (-1.6, -1.6, 0)
    gandhi.keyframe_insert("location", frame=FRAMES)

    # Attentive farmers standing in welcome
    build_person("Supporter1", (-0.4, -2.5, 0), (0.92, 0.90, 0.82, 1), (0.90, 0.52, 0.18, 1)).rotation_euler = (0, 0, 1.2)
    build_person("Supporter2", (0.2, -1.0, 0), (0.90, 0.88, 0.80, 1), (0.20, 0.46, 0.72, 1)).rotation_euler = (0, 0, 1.8)

    # 4 Animated Rising 3D Timeline Monoliths (scaled proportionally to FRAMES so all 4 always rise!)
    cards = [
        (-2.8, ASSETS["t_1916"], 0.08),
        (-0.5, ASSETS["t_apr17"], 0.26),
        (1.8, ASSETS["t_jun17"], 0.44),
        (4.1, ASSETS["t_1918"], 0.62),
    ]
    for i, (cx, img_p, frac) in enumerate(cards):
        f_start = max(1, int(FRAMES * frac))
        f_end = min(FRAMES, f_start + max(4, int(FRAMES * 0.18)))
        pl = add_img_plane(f"TL_{{i}}", (cx, 1.85, -1.6), 1.95, 2.45, img_p, emit=0.78)
        pl.location = (cx, 1.85, -1.6)
        pl.keyframe_insert("location", frame=f_start)
        pl.location = (cx, 1.85, 1.75)
        pl.keyframe_insert("location", frame=f_end)

    add_tree((-6.0, 2.5, 0), 1.1)
    add_tree((6.4, 2.2, 0), 1.15)
    setup_camera_pan(scene, (-5.2, -7.8, 2.2), (1.0, -7.5, 2.4), (-1.2, 0.2, 1.45), (0.8, 1.2, 1.65), lens=32)
    render_scene(scene, 5, mid_frame=max(1, int(FRAMES * 0.9)))


# ---- Execute all 6 scenes sequentially ----
build_classroom_scene(1, ASSETS["board_intro"], (-1.8, -5.8, 2.05), (-0.4, -4.9, 1.95), lip_offset=0)
build_scene_02_map()
build_scene_03_indigo_village()
build_scene_04_farmers_planter()
build_scene_05_gandhi_timeline()
build_classroom_scene(6, ASSETS["board_recap"], (0.3, -5.4, 1.95), (-1.2, -4.8, 1.98), lip_offset=45)
print("BLENDER_CHAMPARAN_3D_DONE")
'''
    out_script.parent.mkdir(parents=True, exist_ok=True)
    out_script.write_text(code, encoding="utf-8")
    return out_script
