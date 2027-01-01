"""Cinematic v2 Blender 5.3.1 generator for Champaran Satyagraha (1917).
Combines:
  - True Procedural PBR Material Library (pbr_materials.py)
  - Real Humanoid Armature Rigging + Facial Shape Keys + Lip-Sync (rigged_characters.py)
  - AgX Color Management + 3-Point Cinematic Lighting + DOF Cameras (cinematic_rig.py)
  - Detailed Historical Village, Botanical Indigo Beds, Colonial Planter Bungalow, Gandhi Figure
  - Writes qc_scene_meta.json proving rigs, shape keys, PBR materials, lights & camera animation
"""
from pathlib import Path
from typing import Dict, List
from blender.pbr_materials import PBR_MATERIALS_BLENDER_CODE
from blender.rigged_characters import RIGGED_CHARACTERS_BLENDER_CODE
from blender.cinematic_rig import CINEMATIC_RIG_BLENDER_CODE
from blender.visual_config import VisualQualitySettings


def write_champaran_cinematic_script(
    out_script: Path,
    render_dir: Path,
    assets: Dict[str, str],
    lipsync_json: str,
    settings: VisualQualitySettings,
    frames_per_scene: int = 48,
    selected_scenes: List[int] | None = None,
) -> Path:
    rdir = str(render_dir.resolve()).replace("\\", "/")
    ls_path = str(Path(lipsync_json).resolve()).replace("\\", "/")
    norm_assets = {k: str(Path(v).resolve()).replace("\\", "/") for k, v in assets.items()}
    res_x, res_y = settings.resolution()
    samples = settings.eevee_samples()
    effects_dict = {
        "ambient_occlusion": settings.effects.ambient_occlusion,
        "soft_shadows": settings.effects.soft_shadows,
        "depth_of_field": settings.effects.depth_of_field,
        "motion_blur": settings.effects.motion_blur,
        "volumetric_lighting": settings.effects.volumetric_lighting,
        "reflections": settings.effects.reflections,
        "bloom_glow": settings.effects.bloom_glow,
        "color_grading": settings.effects.color_grading,
        "film_grain": settings.effects.film_grain,
        "lip_sync": settings.effects.lip_sync,
    }
    scene_list = selected_scenes if selected_scenes else [1, 2, 3, 4, 5, 6]

    code = f'''
import bpy
import json
import math
import os
import shutil
from mathutils import Vector

RENDER_DIR = "{rdir}"
ASSETS = {norm_assets!r}
LIPSYNC_PATH = "{ls_path}"
FRAMES = {frames_per_scene}
FPS = {settings.fps}
RES_X = {res_x}
RES_Y = {res_y}
SAMPLES = {samples}
ENGINE = "{settings.render_engine}"
TEX_Q = "{settings.texture_quality}"
CHAR_Q = "{settings.character_quality}"
RIG_Q = "{settings.rigging_quality}"
LIGHT_PRESET = "{settings.lighting_preset}"
ENV_Q = "{settings.environment_quality}"
CAM_STYLE = "{settings.camera_style}"
EFFECTS = {effects_dict!r}
SELECTED_SCENES = {scene_list!r}
USE_AO = bool(EFFECTS.get("ambient_occlusion", True))

try:
    LIPSYNC = json.load(open(LIPSYNC_PATH, "r", encoding="utf-8")).get("values", [0.4])
except Exception:
    LIPSYNC = [0.2, 0.7, 0.4, 0.9, 0.3]

if not EFFECTS.get("lip_sync", True):
    LIPSYNC = [0.15]

QC_SCENES = {{}}

def aim_object(obj, target_xyz):
    direction = Vector(target_xyz) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

{PBR_MATERIALS_BLENDER_CODE}
{RIGGED_CHARACTERS_BLENDER_CODE}
{CINEMATIC_RIG_BLENDER_CODE}

def make_img_mat(name, img_path, emit_strength=0.52):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(img_path, check_existing=True)
    if bsdf:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.55
        if "Emission Strength" in bsdf.inputs:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m


def add_img_plane(name, loc, w, h, img_path, rot=(math.pi / 2, 0, 0), emit=0.52):
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc, rotation=rot)
    p = bpy.context.object
    p.name = name
    p.scale = (w, h, 1.0)
    p.data.materials.append(make_img_mat(name + "_mat", img_path, emit_strength=emit))
    return p


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = FRAMES
    apply_render_settings(scene, ENGINE, RES_X, RES_Y, FPS, SAMPLES, EFFECTS)
    return scene


def record_qc_and_render(scene, idx, mid_frame=None):
    armatures = [o.name for o in bpy.data.objects if o.type == 'ARMATURE']
    bone_count = sum(len(o.data.bones) for o in bpy.data.objects if o.type == 'ARMATURE')
    shape_keys = sum(len(m.shape_keys.key_blocks) for m in bpy.data.meshes if m.shape_keys)
    lights = [o.name for o in bpy.data.objects if o.type == 'LIGHT']
    pbr_mats = sum(1 for m in bpy.data.materials if m.node_tree and any(n.type == 'BSDF_PRINCIPLED' for n in m.node_tree.nodes))
    cam_keys = 0
    if scene.camera and scene.camera.animation_data and scene.camera.animation_data.action:
        cam_keys = 1

    QC_SCENES[f"scene_{{idx:02d}}"] = {{
        "armatures": armatures,
        "total_bones": bone_count,
        "shape_keys": shape_keys,
        "lights": lights,
        "pbr_materials": pbr_mats,
        "camera_animated": bool(cam_keys),
        "engine": scene.render.engine,
        "view_transform": scene.view_settings.view_transform,
        "resolution": [RES_X, RES_Y],
        "fps": FPS,
    }}

    seq_dir = f"{{RENDER_DIR}}/seq_{{idx:02d}}"
    os.makedirs(seq_dir, exist_ok=True)
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = f"{{seq_dir}}/frame_"
    # Frame-level resume: skip already-rendered frames cleanly on low-RAM laptops!
    if hasattr(scene.render, "use_overwrite"):
        scene.render.use_overwrite = False
    if hasattr(scene.render, "use_placeholder"):
        scene.render.use_placeholder = False
    bpy.ops.render.render(animation=True)
    mf = mid_frame or (FRAMES // 2)
    src_mid = f"{{seq_dir}}/frame_{{mf:04d}}.png"
    dst_mid = f"{{RENDER_DIR}}/preview_scene_{{idx:02d}}.png"
    if os.path.exists(src_mid):
        shutil.copyfile(src_mid, dst_mid)


# ----------------- SCENE 1 & 6: PREMIUM 3D CLASSROOM -----------------
def build_classroom_scene(idx, board_img, cam_start, cam_end, lip_offset=0):
    scene = clear_scene()
    apply_lighting_preset(scene, "studio" if LIGHT_PRESET == "historical_sunset" else LIGHT_PRESET, outdoor=False, volumetric=EFFECTS.get("volumetric_lighting", False))

    m_floor = pbr_preset("wood_walnut", "fl", TEX_Q, USE_AO)
    m_wall = pbr_preset("classroom_wall", "cw", TEX_Q, USE_AO)
    m_accent = pbr_preset("accent_wall", "aw", TEX_Q, USE_AO)
    m_brass = pbr_preset("brass", "br", TEX_Q, USE_AO)
    m_teak = pbr_preset("wood_teak", "tk", TEX_Q, USE_AO)
    m_glow = build_pbr_mat("LedGlow", (0.98, 0.78, 0.36, 1), emit=3.0 if EFFECTS.get("bloom_glow", True) else 1.1, tex_quality="basic")

    # Floor & paneled classroom walls
    _make_sculpt_box("Floor", (0, 0, -0.05), (16, 12, 0.1), m_floor, subdiv=0, bevel=0.0)
    _make_sculpt_box("BackWall", (0, 2.55, 2.8), (16, 0.25, 5.8), m_wall, subdiv=0, bevel=0.0)
    _make_sculpt_box("Baseboard", (0, 2.38, 0.10), (16, 0.08, 0.20), m_floor, subdiv=0, bevel=0.01)
    _make_sculpt_box("AccentPanel", (1.25, 2.38, 2.15), (5.8, 0.12, 3.55), m_accent, subdiv=0, bevel=0.02)
    # Recessed LED accent strips framing smartboard
    _make_sculpt_box("LedTop", (1.25, 2.30, 3.88), (5.5, 0.04, 0.04), m_glow, subdiv=0, bevel=0.0)
    _make_sculpt_box("LedBot", (1.25, 2.30, 0.42), (5.5, 0.04, 0.04), m_glow, subdiv=0, bevel=0.0)

    # Smartboard with beveled brass frame & real Unicode texture
    _make_sculpt_box("BoardFrame", (1.25, 2.28, 2.15), (5.38, 0.08, 3.12), m_brass, subdiv=0, bevel=0.02)
    add_img_plane("Smartboard", (1.25, 2.22, 2.15), 5.18, 2.92, board_img, emit=0.72)

    # Detailed wooden lecturer podium with brass trim, paper notes & rotating globe
    _make_sculpt_box("PodiumBody", (-3.15, 0.35, 0.55), (0.86, 0.56, 1.1), m_floor, subdiv=0, bevel=0.02)
    _make_sculpt_box("PodiumTop", (-3.15, 0.32, 1.14), (0.98, 0.66, 0.07), m_brass, subdiv=0, bevel=0.015)
    _make_sculpt_box("Notes", (-3.02, 0.26, 1.19), (0.34, 0.24, 0.02), pbr_preset("paper", "p1", TEX_Q, False), subdiv=0, bevel=0.0)
    _make_sculpt_cyl("GlobeBase", (-3.32, 0.36, 1.24), 0.11, 0.07, 0.14, m_brass)
    globe = _make_sculpt_sphere("Globe", (-3.32, 0.36, 1.50), 0.22, pbr_preset("water", "gl", TEX_Q, False))
    globe.keyframe_insert("rotation_euler", frame=1)
    globe.rotation_euler = (0.22, 0, math.pi * 2)
    globe.keyframe_insert("rotation_euler", frame=FRAMES)

    # Framed wooden bookshelf with distinct PBR-colored books in front of backing
    _make_sculpt_box("ShelfBack", (4.7, 2.02, 1.38), (1.50, 0.22, 2.76), m_teak, subdiv=0, bevel=0.02)
    for sgn in (-1, 1):
        _make_sculpt_box(f"ShelfSide_{{sgn}}", (4.7 + sgn*0.72, 1.88, 1.38), (0.06, 0.42, 2.76), m_floor, subdiv=0, bevel=0.01)
    book_presets = ("cotton_rust", "cotton_indigo", "cotton_saffron", "cotton_olive", "cotton_navy")
    for r_idx, z in enumerate((0.68, 1.38, 2.08)):
        _make_sculpt_box(f"ShelfPlank_{{r_idx}}", (4.7, 1.86, z - 0.19), (1.42, 0.38, 0.045), m_brass, subdiv=0, bevel=0.008)
        for c_idx, bp in enumerate(book_presets):
            _make_sculpt_box(f"Bk_{{r_idx}}_{{c_idx}}", (4.18 + c_idx * 0.25, 1.76, z), (0.17, 0.24, 0.35 + (c_idx % 2) * 0.05), pbr_preset(bp, f"b{{r_idx}}{{c_idx}}", TEX_Q, USE_AO), subdiv=0, bevel=0.012)

    # Rigged Acharya AI Teacher (real Armature + Shape Keys + Lip-Sync!)
    arm, face_keys = build_rigged_character(
        "AcharyaAI", role="teacher", origin=(-2.05, 0.32, 0.0),
        rig_quality=RIG_Q, char_quality=CHAR_Q, tex_quality=TEX_Q, use_ao=USE_AO,
    )
    animate_teacher_skeletal(arm, face_keys, FRAMES, FPS, LIPSYNC, lip_offset=lip_offset)

    setup_cinematic_camera(scene, CAM_STYLE, cam_start, cam_end, (0.05, 1.35, 1.62), (0.35, 1.65, 1.74), FRAMES, lens=34, use_dof=EFFECTS.get("depth_of_field", True), fstop=4.0)
    record_qc_and_render(scene, idx)


# ----------------- SCENE 2: 3D RELIEF MAP FLYOVER -----------------
def build_scene_02_map():
    scene = clear_scene()
    apply_lighting_preset(scene, "dramatic", outdoor=False, volumetric=EFFECTS.get("volumetric_lighting", False))

    m_stone = pbr_preset("stone", "ms", TEX_Q, USE_AO)
    m_brass = pbr_preset("brass", "mb", TEX_Q, USE_AO)
    m_red = build_pbr_mat("PinRed", (0.95, 0.20, 0.20, 1), emit=3.6, tex_quality="basic")
    m_gold = build_pbr_mat("PinGold", (1.0, 0.74, 0.20, 1), emit=3.2, tex_quality="basic")
    m_violet = build_pbr_mat("PinViolet", (0.62, 0.32, 0.98, 1), emit=3.0, tex_quality="basic")

    _make_sculpt_box("MapPlinth", (0, 0, -0.26), (6.8, 6.8, 0.5), m_stone, subdiv=0, bevel=0.05)
    _make_sculpt_box("MapTrim", (0, 0, -0.02), (6.46, 6.46, 0.08), m_brass, subdiv=0, bevel=0.02)
    add_img_plane("IndiaMap", (0, 0, 0.03), 6.2, 6.2, ASSETS["map_img"], rot=(0, 0, 0), emit=0.72)

    def px_to_w(px, py):
        return ((px / 1024.0 - 0.5) * 6.2, (0.5 - py / 1024.0) * 6.2)

    lx, ly = px_to_w(490, 348)
    cx, cy = px_to_w(608, 342)
    px, py = px_to_w(650, 388)

    for nm, x, y, mat, h in [("Lucknow", lx, ly, m_violet, 0.58), ("Champaran", cx, cy, m_red, 0.96), ("Patna", px, py, m_gold, 0.50)]:
        _make_sculpt_cyl(nm + "Stem", (x, y, h / 2), 0.028, 0.042, h, mat)
        head = _make_sculpt_sphere(nm + "Head", (x, y, h + 0.08), 0.12 if nm == "Champaran" else 0.075, mat)
        if nm == "Champaran":
            head.scale = (1.0, 1.0, 1.0)
            head.keyframe_insert("scale", frame=1)
            head.scale = (1.55, 1.55, 1.55)
            head.keyframe_insert("scale", frame=FRAMES // 2)
            head.scale = (1.0, 1.0, 1.0)
            head.keyframe_insert("scale", frame=FRAMES)

    # Local glowing beacon point light over Champaran
    bpy.ops.object.light_add(type='POINT', location=(cx, cy, 1.4))
    pl = bpy.context.object
    pl.data.energy = 85.0
    pl.data.color = (1.0, 0.55, 0.35)

    orb = _make_sculpt_sphere("JourneyOrb", (lx, ly, 0.35), 0.10, m_gold)
    for f in range(1, FRAMES + 1, 4):
        u = (f - 1) / max(1, FRAMES - 1)
        orb.location = (lx + (cx - lx) * u, ly + (cy - ly) * u, 0.25 + 0.85 * math.sin(u * math.pi))
        orb.keyframe_insert("location", frame=f)

    setup_cinematic_camera(scene, CAM_STYLE, (-2.2, -6.1, 4.8), (0.95, -3.15, 2.65), (0.0, 0.35, 0.15), (cx, cy, 0.35), FRAMES, lens=36, use_dof=EFFECTS.get("depth_of_field", True), fstop=4.0)
    record_qc_and_render(scene, 2)


# ----------------- VILLAGE HELPERS (DETAILED PBR RECONSTRUCTION) -----------------
def add_detailed_hut(loc, rot_z=0.0):
    m_mud = pbr_preset("mud_plaster", "ht", TEX_Q, USE_AO)
    m_thatch = pbr_preset("thatch", "th", TEX_Q, USE_AO)
    m_wood = pbr_preset("wood_walnut", "hw", TEX_Q, USE_AO)
    m_pot = pbr_preset("terracotta", "hp", TEX_Q, USE_AO)
    m_plinth = pbr_preset("brick_aged", "hb", TEX_Q, USE_AO)

    root = bpy.data.objects.new("HutRoot", None)
    bpy.context.collection.objects.link(root)
    root.location = loc
    root.rotation_euler = (0, 0, rot_z)

    for ob in (
        _make_sculpt_box("Plinth", (loc[0], loc[1], 0.10), (2.45, 2.05, 0.22), m_plinth, subdiv=0, bevel=0.02),
        _make_sculpt_box("Wall", (loc[0], loc[1], 0.98), (2.15, 1.72, 1.62), m_mud, subdiv=0, bevel=0.03),
        _make_sculpt_cyl("Roof", (loc[0], loc[1], 2.24), 1.98, 0.18, 1.18, m_thatch, segs=4, rot=(0, 0, math.pi / 4)),
        _make_sculpt_box("DoorFrame", (loc[0], loc[1]-0.87, 0.68), (0.68, 0.08, 1.18), m_wood, subdiv=0, bevel=0.01),
        _make_sculpt_box("Door", (loc[0], loc[1]-0.89, 0.65), (0.54, 0.06, 1.08), pbr_preset("wood_teak", "dr", TEX_Q, USE_AO), subdiv=0, bevel=0.008),
        _make_sculpt_sphere("ClayPot1", (loc[0]+0.92, loc[1]-0.82, 0.26), 0.17, m_pot, scale=(1.0, 1.0, 0.88)),
        _make_sculpt_sphere("ClayPot2", (loc[0]+0.66, loc[1]-0.90, 0.19), 0.12, m_pot, scale=(1.0, 1.0, 0.92)),
    ):
        ob.matrix_world = ob.matrix_world.copy()
        ob.parent = root


def add_neem_tree(loc, scale=1.0):
    m_bark = pbr_preset("bark", "tr", TEX_Q, USE_AO)
    m_leaf = pbr_preset("leaves", "lf", TEX_Q, USE_AO)
    _make_sculpt_cyl("Trunk", (loc[0], loc[1], 0.98 * scale), 0.15 * scale, 0.09 * scale, 2.0 * scale, m_bark, segs=16)
    for dx, dy, dz, rr in ((0, 0, 2.25, 0.78), (0.45, -0.15, 1.95, 0.56), (-0.42, 0.22, 2.05, 0.54), (0.15, 0.38, 2.45, 0.48)):
        _make_sculpt_sphere("LeafCl", (loc[0]+dx*scale, loc[1]+dy*scale, dz*scale), rr*scale, m_leaf, scale=(1.12, 1.0, 0.82), segs=14, rings=10)


def add_indigo_plant(loc, is_indigo=True):
    m_stem = pbr_preset("bark", "st", TEX_Q, False)
    m_leaf = pbr_preset("indigo_leaf" if is_indigo else "grass", "ip", TEX_Q, USE_AO)
    _make_sculpt_cyl("Stem", (loc[0], loc[1], 0.22), 0.025, 0.015, 0.42, m_stem, segs=6)
    for ang, z, rad in ((0.2, 0.32, 0.19), (2.1, 0.42, 0.16), (4.2, 0.36, 0.18)):
        _make_sculpt_sphere("Frond", (loc[0]+math.cos(ang)*0.11, loc[1]+math.sin(ang)*0.11, z), rad, m_leaf, scale=(1.2, 0.75, 0.55), segs=6, rings=4)


# ----------------- SCENE 3: 1917 CHAMPARAN VILLAGE & TINKATHIA -----------------
def build_scene_03_indigo_village():
    scene = clear_scene()
    apply_lighting_preset(scene, "historical_sunset" if LIGHT_PRESET != "natural_daylight" else "natural_daylight", outdoor=True, volumetric=EFFECTS.get("volumetric_lighting", False))

    m_soil = pbr_preset("soil", "s3", TEX_Q, USE_AO)
    m_road = pbr_preset("dirt_road", "r3", TEX_Q, USE_AO)
    m_fence = pbr_preset("wood_teak", "f3", TEX_Q, USE_AO)
    m_glow = build_pbr_mat("StripGlow", (0.45, 0.42, 1.0, 1), emit=2.2 if EFFECTS.get("bloom_glow", True) else 0.9, tex_quality="basic")

    _make_sculpt_box("Ground", (0, 0, -0.08), (30, 24, 0.16), m_soil, subdiv=0, bevel=0.0)
    _make_sculpt_box("DirtRoad", (0, -1.6, 0.02), (24, 1.65, 0.04), m_road, subdiv=0, bevel=0.01)

    # Rustic wooden fence along road edge
    for fx in range(-6, 7, 2):
        _make_sculpt_cyl(f"FP_{{fx}}", (fx, -2.55, 0.35), 0.045, 0.04, 0.72, m_fence, segs=8)
    _make_sculpt_box("FenceRail", (0, -2.55, 0.52), (12.4, 0.05, 0.06), m_fence, subdiv=0, bevel=0.0)

    # Detailed village huts & layered neem trees
    add_detailed_hut((-4.4, 2.3, 0), rot_z=0.14)
    add_detailed_hut((-1.0, 3.0, 0), rot_z=-0.06)
    add_detailed_hut((4.1, 2.6, 0), rot_z=-0.18)
    add_neem_tree((-6.8, 1.4, 0), 1.15)
    add_neem_tree((1.7, 3.8, 0), 1.0)
    add_neem_tree((6.6, 1.7, 0), 1.18)

    # Wooden bullock-cart wheel prop resting by village hut
    bpy.ops.mesh.primitive_torus_add(major_radius=0.52, minor_radius=0.055, location=(-2.65, 1.15, 0.52), rotation=(math.pi/2, 0, 0.35))
    wh = bpy.context.object
    wh.data.materials.append(pbr_preset("wood_walnut", "wh", TEX_Q, USE_AO))

    # Botanical Indigo Crop Rows (3/20 Tinkathia) vs regular crops
    row_lim = 8 if ENV_Q in ("detailed", "cinematic") else 5
    for r in range(5):
        is_indigo = r < 2
        y = -3.4 - r * 0.78
        for c in range(row_lim):
            x = -4.2 + c * 1.15
            add_indigo_plant((x, y, 0), is_indigo=is_indigo)
    _make_sculpt_box("TinkathiaStrip", (0.0, -3.78, 0.05), (9.8, 1.78, 0.03), m_glow, subdiv=0, bevel=0.0)

    # Framed floating Tinkathia 3/20 visual diagram
    _make_sculpt_box("TinkFrame", (1.25, 0.78, 2.60), (3.76, 0.06, 1.94), pbr_preset("brass", "tf", TEX_Q, False), subdiv=0, bevel=0.02)
    add_img_plane("TinkathiaBoard", (1.25, 0.74, 2.60), 3.60, 1.80, ASSETS["tinkathia_img"], emit=0.68)

    setup_cinematic_camera(scene, CAM_STYLE, (-6.2, -9.8, 3.65), (3.6, -7.8, 2.45), (-0.8, -1.5, 0.9), (0.8, -0.4, 1.45), FRAMES, lens=32, use_dof=EFFECTS.get("depth_of_field", True), fstop=4.5)
    record_qc_and_render(scene, 3)


# ----------------- SCENE 4: RIGGED FARMERS & COLONIAL BUNGALOW -----------------
def build_scene_04_farmers_planter():
    scene = clear_scene()
    apply_lighting_preset(scene, "historical_sunset" if LIGHT_PRESET != "natural_daylight" else "natural_daylight", outdoor=True, volumetric=EFFECTS.get("volumetric_lighting", False))

    _make_sculpt_box("Ground4", (0, 0, -0.08), (30, 24, 0.16), pbr_preset("soil", "s4", TEX_Q, USE_AO), subdiv=0, bevel=0.0)
    for r in range(3):
        for c in range(8):
            add_indigo_plant((-5.2 + c * 1.0, -2.6 - r * 0.88, 0), is_indigo=True)

    # Colonial Indigo Planter Bungalow with brick plinth, fluted pillars, windows, tile roof & tall smoked chimney
    m_brick = pbr_preset("brick_aged", "pb", TEX_Q, USE_AO)
    m_plaster = pbr_preset("historical_plaster", "pp", TEX_Q, USE_AO)
    m_tile = pbr_preset("terracotta", "pt", TEX_Q, USE_AO)
    m_wood = pbr_preset("wood_walnut", "pw", TEX_Q, USE_AO)

    _make_sculpt_box("Plinth", (3.8, 1.8, 0.30), (4.8, 3.6, 0.60), m_brick, subdiv=0, bevel=0.03)
    _make_sculpt_box("Bungalow", (3.8, 2.0, 1.56), (4.1, 2.55, 1.92), m_plaster, subdiv=0, bevel=0.03)
    _make_sculpt_cyl("BungRoof", (3.8, 2.0, 3.06), 3.3, 0.42, 1.18, m_tile, segs=4, rot=(0, 0, math.pi / 4))
    for px in (2.25, 3.25, 4.25, 5.25):
        _make_sculpt_cyl(f"Col_{{px}}", (px, 0.50, 1.40), 0.11, 0.12, 1.82, m_plaster, segs=18)
    for wx in (2.8, 4.8):
        _make_sculpt_box(f"Win_{{wx}}", (wx, 0.72, 1.60), (0.62, 0.08, 0.82), m_wood, subdiv=0, bevel=0.01)
    _make_sculpt_cyl("Chimney", (6.0, 2.9, 2.4), 0.28, 0.20, 4.4, m_brick, segs=16)

    # 3 Fully Rigged Farmers with real skeletal working animations (low-RAM Intel-safe shared materials!)
    for i, (fx, fy, outfit) in enumerate(((-3.7, -1.8, "cotton_saffron"), (-2.2, -2.0, "cotton_indigo"), (-0.7, -1.4, "cotton_rust"))):
        fa, _ = build_rigged_character(
            f"Farmer_{{i+1}}", role="farmer", origin=(fx, fy, 0.0),
            rig_quality="basic_armature", char_quality="basic", tex_quality="standard_pbr", use_ao=False, outfit_preset=outfit,
        )
        animate_farmer_work_skeletal(fa, FRAMES, FPS, (fx, fy, 0.0), phase_off=i * 1.4)

    add_neem_tree((-6.2, 2.8, 0), 1.1)
    setup_cinematic_camera(scene, CAM_STYLE, (-5.8, -7.8, 2.75), (1.3, -6.9, 2.55), (-1.4, -0.8, 1.05), (2.5, 1.5, 1.55), FRAMES, lens=34, use_dof=EFFECTS.get("depth_of_field", True), fstop=4.0)
    record_qc_and_render(scene, 4)


# ----------------- SCENE 5: RIGGED MAHATMA GANDHI & 1916-1918 TIMELINE -----------------
def build_scene_05_gandhi_timeline():
    scene = clear_scene()
    apply_lighting_preset(scene, "historical_sunset" if LIGHT_PRESET != "natural_daylight" else "natural_daylight", outdoor=True, volumetric=EFFECTS.get("volumetric_lighting", False))

    _make_sculpt_box("Ground5", (0, 0, -0.08), (30, 22, 0.16), pbr_preset("soil", "s5", TEX_Q, USE_AO), subdiv=0, bevel=0.0)
    _make_sculpt_box("Path5", (-1.5, -1.6, 0.02), (16, 1.9, 0.04), pbr_preset("dirt_road", "r5", TEX_Q, USE_AO), subdiv=0, bevel=0.01)

    # Respectful rigged 3D Mahatma Gandhi figure performing calm skeletal walk cycle with wooden staff
    g_arm, g_keys = build_rigged_character(
        "MahatmaGandhi", role="gandhi", origin=(-4.6, -1.6, 0.0),
        rig_quality=RIG_Q, char_quality=CHAR_Q, tex_quality=TEX_Q, use_ao=USE_AO,
    )
    animate_walk_skeletal(g_arm, g_keys, FRAMES, FPS, (-4.6, -1.6, 0.0), (-1.6, -1.6, 0.0), yaw=-math.pi / 2)

    # Attentive rigged villagers waiting along path
    for i, (sx, sy, yaw, outf) in enumerate(((-0.2, -2.55, 1.25, "cotton_saffron"), (0.35, -0.95, 1.85, "cotton_olive"))):
        sa, _ = build_rigged_character(
            f"Villager_{{i+1}}", role="farmer", origin=(sx, sy, 0.0),
            rig_quality="basic_armature", char_quality=CHAR_Q, tex_quality=TEX_Q, use_ao=USE_AO, outfit_preset=outf,
        )
        sa.rotation_euler = (0, 0, yaw)

    # 4 Beveled Brass-Framed 3D Timeline Monoliths rising in sequence
    m_brass = pbr_preset("brass", "tlb", TEX_Q, USE_AO)
    cards = [
        (-2.85, ASSETS["t_1916"], 0.06),
        (-0.55, ASSETS["t_apr17"], 0.24),
        (1.75, ASSETS["t_jun17"], 0.42),
        (4.05, ASSETS["t_1918"], 0.60),
    ]
    for i, (cx, img_p, frac) in enumerate(cards):
        fs = max(1, int(FRAMES * frac))
        fe = min(FRAMES, fs + max(4, int(FRAMES * 0.16)))
        fr = _make_sculpt_box(f"TLFr_{{i}}", (cx, 1.92, -1.6), (2.06, 0.09, 2.58), m_brass, subdiv=0, bevel=0.02)
        pl = add_img_plane(f"TL_{{i}}", (cx, 1.86, -1.6), 1.95, 2.45, img_p, emit=0.72)
        for obj, zy in ((fr, 1.92), (pl, 1.86)):
            obj.location = (cx, zy, -1.6)
            obj.keyframe_insert("location", frame=fs)
            obj.location = (cx, zy, 1.78)
            obj.keyframe_insert("location", frame=fe)

    add_neem_tree((-6.4, 2.5, 0), 1.15)
    add_neem_tree((6.6, 2.2, 0), 1.18)
    setup_cinematic_camera(scene, CAM_STYLE, (-5.4, -8.2, 2.25), (1.1, -7.8, 2.45), (-1.4, 0.0, 1.35), (0.85, 1.35, 1.65), FRAMES, lens=34, use_dof=EFFECTS.get("depth_of_field", True), fstop=4.0)
    record_qc_and_render(scene, 5, mid_frame=max(1, int(FRAMES * 0.9)))


# ---- Execute selected scenes ----
if 1 in SELECTED_SCENES:
    build_classroom_scene(1, ASSETS["board_intro"], (-1.85, -6.0, 2.02), (-0.45, -5.0, 1.90), lip_offset=0)
if 2 in SELECTED_SCENES:
    build_scene_02_map()
if 3 in SELECTED_SCENES:
    build_scene_03_indigo_village()
if 4 in SELECTED_SCENES:
    build_scene_04_farmers_planter()
if 5 in SELECTED_SCENES:
    build_scene_05_gandhi_timeline()
if 6 in SELECTED_SCENES:
    build_classroom_scene(6, ASSETS["board_recap"], (0.35, -5.6, 1.96), (-1.15, -4.95, 1.94), lip_offset=45)

with open(f"{{RENDER_DIR}}/qc_scene_meta.json", "w", encoding="utf-8") as qf:
    json.dump(QC_SCENES, qf, indent=2)
print("BLENDER_CHAMPARAN_CINEMATIC_V2_DONE")
'''
    out_script.parent.mkdir(parents=True, exist_ok=True)
    out_script.write_text(code, encoding="utf-8")
    return out_script
