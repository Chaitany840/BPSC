"""12 Distinct, Reusable Subject-Specific Blender 5.3.1 3D Animated Environments.
All use our verified PBR Material Library, AgX 3-point lighting, shadow-free Fill/Rim lights
(8 GB RAM / Intel Iris Xe safe), animated Bezier cameras, and optional rigged Acharya AI teacher.
"""
from pathlib import Path
from blender.pbr_materials import PBR_MATERIALS_BLENDER_CODE
from blender.cinematic_rig import CINEMATIC_RIG_BLENDER_CODE

# Maps every one of the 24 DAROGA_COMPLETE_SYLLABUS subjects -> one of 12 rich 3D environments
SUBJECT_TO_DOMAIN = {
    "ancient-history": "history_ancient",
    "bihar-history": "history_ancient",
    "indian-history": "history_ancient",
    "medieval-history": "history_medieval",
    "modern-history": "history_modern",
    "indian-national-movement": "history_modern",
    "indian-geography": "geography",
    "bihar-geography": "geography",
    "general-studies": "geography",
    "indian-polity": "polity",
    "indian-economy": "economy",
    "bihar-economy": "economy",
    "physics": "physics",
    "general-science": "physics",
    "chemistry": "chemistry",
    "biology": "biology",
    "mathematics": "mathematics",
    "logical-reasoning": "reasoning",
    "mental-ability": "reasoning",
    "general-hindi": "hindi_gk_ca",
    "general-knowledge": "hindi_gk_ca",
    "bihar-gk": "history_ancient",
    "bihar-culture": "history_medieval",
    "current-affairs": "hindi_gk_ca",
}

ALL_DOMAINS = [
    "history_ancient",
    "history_medieval",
    "history_modern",
    "geography",
    "polity",
    "economy",
    "physics",
    "chemistry",
    "biology",
    "mathematics",
    "reasoning",
    "hindi_gk_ca",
]

DOMAIN_SCENE_CODE = {
    "history_ancient": """
apply_lighting_preset(scene, "historical_sunset", outdoor=True)
m_stone = pbr_preset("stone", "ha", TEX_Q, False)
m_brick = pbr_preset("brick_aged", "ha", TEX_Q, False)
m_brass = pbr_preset("brass", "ha", TEX_Q, False)
m_soil = pbr_preset("soil", "ha", TEX_Q, False)
box("Ground", (0, 0, -0.1), (26, 26, 0.2), m_soil)
box("Plinth", (0, 0, 0.22), (8.2, 6.2, 0.44), m_brick)
# Ashokan Pillar & Capital inspired monument
cyl("PillarBase", (0, 0, 0.65), 0.72, 0.85, 0.48, m_stone, segs=24)
cyl("PillarShaft", (0, 0, 2.35), 0.34, 0.46, 3.1, m_stone, segs=24)
cyl("CapitalBell", (0, 0, 4.02), 0.48, 0.32, 0.34, m_brass, segs=20)
sph("CapitalFinial", (0, 0, 4.42), 0.32, m_brass, segs=18, rings=12)
# Nalanda-style monastery brick arches flanking monument
for sgn in (-1, 1):
    box(f"Wall_{sgn}", (sgn*3.2, 1.4, 1.5), (1.8, 0.7, 2.4), m_brick)
    cyl(f"Col_{sgn}", (sgn*2.4, 0.3, 1.45), 0.22, 0.26, 2.2, m_stone, segs=16)
    box(f"Cap_{sgn}", (sgn*2.4, 0.3, 2.65), (0.65, 0.65, 0.2), m_brass)
setup_cinematic_camera(scene, "cinematic", (-6.2, -7.8, 2.4), (5.8, -7.2, 3.2), (0, 0.3, 2.1), (0, 0.3, 2.3), FRAMES, lens=34, use_dof=False)
""",
    "history_medieval": """
apply_lighting_preset(scene, "historical_sunset", outdoor=True)
m_red = pbr_preset("brick_aged", "hm", TEX_Q, False)
m_marble = pbr_preset("historical_plaster", "hm", TEX_Q, False)
m_brass = pbr_preset("brass", "hm", TEX_Q, False)
m_water = pbr_preset("water", "hm", TEX_Q, False)
box("Courtyard", (0, 0, -0.08), (26, 26, 0.16), m_red)
box("ReflectPool", (0, -2.5, 0.03), (2.2, 5.2, 0.05), m_water)
box("Base", (0, 1.2, 0.35), (6.6, 5.2, 0.7), m_marble)
box("Facade", (0, 1.5, 1.85), (4.6, 3.4, 2.35), m_red)
box("ArchRecess", (0, -0.18, 1.55), (1.8, 0.28, 1.9), pbr_preset("wood_walnut", "hm", TEX_Q, False))
sph("MainDome", (0, 1.5, 3.55), 1.48, m_marble, scale=(1.0, 1.0, 0.92), segs=24, rings=16)
cyl("DomeNeck", (0, 1.5, 3.12), 1.42, 1.46, 0.4, m_marble, segs=24)
cyl("Finial", (0, 1.5, 5.15), 0.04, 0.08, 0.55, m_brass, segs=12)
for sx, sy in ((-2.7, -0.8), (2.7, -0.8), (-2.7, 3.1), (2.7, 3.1)):
    cyl(f"Min_{sx}_{sy}", (sx, sy, 2.1), 0.20, 0.26, 3.6, m_marble, segs=16)
    sph(f"MCap_{sx}_{sy}", (sx, sy, 4.02), 0.28, m_brass, segs=12, rings=8)
setup_cinematic_camera(scene, "cinematic", (-6.0, -8.2, 2.4), (5.6, -7.8, 3.0), (0, 1.2, 2.1), (0, 1.2, 2.3), FRAMES, lens=32, use_dof=False)
""",
    "history_modern": """
apply_lighting_preset(scene, "dramatic", outdoor=False)
m_stone = pbr_preset("stone", "hmod", TEX_Q, False)
m_brass = pbr_preset("brass", "hmod", TEX_Q, False)
m_plaster = pbr_preset("historical_plaster", "hmod", TEX_Q, False)
m_saff = pbr_preset("cotton_saffron", "hmod", TEX_Q, False)
box("Floor", (0, 0, -0.1), (20, 16, 0.2), m_stone)
# Monumental Freedom Movement Timeline Colonnade
for i, x in enumerate((-3.8, -1.9, 0.0, 1.9, 3.8)):
    box(f"St_{i}", (x, 0.8, 0.2), (1.1, 1.1, 0.4), m_brass)
    col = cyl(f"P_{i}", (x, 0.8, -1.2), 0.28, 0.34, 2.6 + i*0.25, m_plaster, segs=18)
    col.location = (x, 0.8, -1.2)
    col.keyframe_insert("location", frame=1)
    col.location = (x, 0.8, 1.6 + i*0.12)
    col.keyframe_insert("location", frame=min(FRAMES, 4 + i*4))
    orb = sph(f"Fl_{i}", (x, 0.8, 3.1 + i*0.25), 0.22, m_saff, segs=14, rings=10)
    orb.keyframe_insert("scale", frame=1)
    orb.scale = (1.35, 1.35, 1.35)
    orb.keyframe_insert("scale", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-6.2, -7.8, 2.6), (5.5, -7.0, 2.9), (0, 0.8, 1.7), (0, 0.8, 2.0), FRAMES, lens=32, use_dof=False)
""",
    "geography": """
apply_lighting_preset(scene, "natural_daylight", outdoor=False)
m_water = pbr_preset("water", "geo", TEX_Q, False)
m_grass = pbr_preset("grass", "geo", TEX_Q, False)
m_stone = pbr_preset("stone", "geo", TEX_Q, False)
m_brass = pbr_preset("brass", "geo", TEX_Q, False)
# Rotating 3D Earth Globe with orbiting latitude/longitude brass rings + snow peak silhouette
globe = sph("Earth", (0, 0, 1.9), 1.45, m_water, segs=24, rings=16)
globe.keyframe_insert("rotation_euler", frame=1)
globe.rotation_euler = (0.28, 0.0, 6.283)
globe.keyframe_insert("rotation_euler", frame=FRAMES)
for i, rot in enumerate(((1.15, 0.2, 0), (1.57, 0.55, 0.3))):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.85 + i*0.28, minor_radius=0.045, location=(0, 0, 1.9), rotation=rot)
    ring = bpy.context.object
    ring.data.materials.append(m_brass)
    ring.keyframe_insert("rotation_euler", frame=1)
    ring.rotation_euler = (rot[0], rot[1], rot[2] + 3.14)
    ring.keyframe_insert("rotation_euler", frame=FRAMES)
# Flanking stylized Himalayan mountain ridge base
box("Base", (0, 0, -0.05), (14, 10, 0.1), m_grass)
for mx, my, mh, mr in ((-3.5, 2.2, 2.2, 1.4), (-2.2, 2.6, 2.8, 1.6), (3.4, 2.3, 2.0, 1.3)):
    cyl(f"Peak_{mx}", (mx, my, mh/2), mr, 0.12, mh, m_stone, segs=7)
setup_cinematic_camera(scene, "cinematic", (-4.8, -7.2, 2.6), (4.6, -6.4, 3.0), (0, 0, 1.9), (0, 0, 2.0), FRAMES, lens=35, use_dof=False)
""",
    "polity": """
apply_lighting_preset(scene, "studio", outdoor=False)
m_marble = pbr_preset("historical_plaster", "pol", TEX_Q, False)
m_brass = pbr_preset("brass", "pol", TEX_Q, False)
m_navy = pbr_preset("cotton_navy", "pol", TEX_Q, False)
m_saff = pbr_preset("cotton_saffron", "pol", TEX_Q, False)
box("Floor", (0, 0, -0.1), (18, 14, 0.2), m_marble)
box("Step1", (0, 0, 0.15), (7.6, 5.2, 0.3), m_marble)
box("Step2", (0, 0, 0.42), (6.4, 4.2, 0.26), m_navy)
# Three Pillars of Democracy supporting golden constitutional lintel & dome
for i, x in enumerate((-2.1, 0.0, 2.1)):
    cyl(f"BranchCol_{i}", (x, 0.5, 1.95), 0.36, 0.42, 2.8, m_marble, segs=20)
    box(f"Cap_{i}", (x, 0.5, 3.45), (1.05, 1.05, 0.22), m_brass)
box("Lintel", (0, 0.5, 3.78), (5.8, 1.4, 0.42), m_marble)
sph("RotundaDome", (0, 0.5, 4.18), 1.55, m_brass, scale=(1.0, 1.0, 0.65), segs=24, rings=14)
# Glowing Constitution book pedestal
box("Pedestal", (0, -1.0, 1.02), (0.95, 0.72, 1.0), m_navy)
book = box("ConstitutionBook", (0, -1.0, 1.66), (0.78, 0.56, 0.16), m_saff)
book.keyframe_insert("rotation_euler", frame=1)
book.rotation_euler = (0.28, 0.0, 0.8)
book.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-5.4, -7.8, 2.6), (5.2, -7.4, 3.2), (0, 0.2, 2.2), (0, 0.2, 2.4), FRAMES, lens=32, use_dof=False)
""",
    "economy": """
apply_lighting_preset(scene, "studio", outdoor=False)
m_stone = pbr_preset("stone", "ec", TEX_Q, False)
m_brass = pbr_preset("brass", "ec", TEX_Q, False)
m_green = build_pbr_mat("EcGreen", (0.14, 0.68, 0.42, 1), rough=0.32, metal=0.25, tex_quality="basic")
m_blue = build_pbr_mat("EcBlue", (0.20, 0.45, 0.88, 1), rough=0.32, metal=0.25, tex_quality="basic")
m_saff = pbr_preset("cotton_saffron", "ec", TEX_Q, False)
box("Stage", (0, 0, -0.1), (14, 10, 0.2), m_stone)
box("GridBase", (0, 0, 0.08), (8.2, 3.2, 0.16), pbr_preset("cotton_navy", "ec", TEX_Q, False))
bars = [(-2.6, 1.6, m_blue), (-1.3, 2.2, m_saff), (0.0, 2.8, m_green), (1.3, 3.3, m_blue), (2.6, 3.9, m_green)]
for i, (bx, target_h, mat) in enumerate(bars):
    b = box(f"Bar_{i}", (bx, 0, 0.25), (0.85, 0.85, 0.2), mat)
    b.scale = (0.85, 0.85, 0.2)
    b.keyframe_insert("scale", frame=1)
    b.keyframe_insert("location", frame=1)
    b.scale = (0.85, 0.85, target_h)
    b.location = (bx, 0, 0.16 + target_h / 2)
    b.keyframe_insert("scale", frame=FRAMES)
    b.keyframe_insert("location", frame=FRAMES)
# Rotating brass coins
for ci, cx in enumerate((-3.3, 3.3)):
    coin = cyl(f"Coin_{ci}", (cx, -0.8, 1.2 + ci*0.3), 0.55, 0.55, 0.12, m_brass, rot=(1.57, 0, 0), segs=24)
    coin.keyframe_insert("rotation_euler", frame=1)
    coin.rotation_euler = (1.57, 0, 6.283)
    coin.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-5.2, -7.8, 2.8), (5.0, -7.2, 3.3), (0, 0, 1.9), (0, 0, 2.2), FRAMES, lens=34, use_dof=False)
""",
    "physics": """
apply_lighting_preset(scene, "dramatic", outdoor=False)
m_wood = pbr_preset("wood_walnut", "ph", TEX_Q, False)
m_brass = pbr_preset("brass", "ph", TEX_Q, False)
m_cyan = build_pbr_mat("PhCyan", (0.18, 0.82, 0.96, 1), emit=2.6, tex_quality="basic")
m_saff = build_pbr_mat("PhSaff", (0.98, 0.62, 0.16, 1), emit=2.4, tex_quality="basic")
box("Floor", (0, 0, -0.1), (16, 12, 0.2), pbr_preset("stone", "ph", TEX_Q, False))
# Brass Pendulum Rig swinging smoothly
box("TopBeam", (-2.0, 0, 4.1), (2.2, 0.24, 0.24), m_wood)
for sx in (-3.0, -1.0):
    cyl(f"Leg_{sx}", (sx, 0, 2.0), 0.10, 0.12, 4.1, m_wood, segs=12)
piv = bpy.data.objects.new("PendPiv", None)
bpy.context.collection.objects.link(piv)
piv.location = (-2.0, 0, 4.0)
rod = cyl("Rod", (-2.0, 0, 2.4), 0.035, 0.035, 3.0, m_brass, segs=10)
bob = sph("Bob", (-2.0, 0, 0.95), 0.36, m_saff, segs=18, rings=12)
for ob in (rod, bob):
    mw = ob.matrix_world.copy(); ob.parent = piv; ob.matrix_world = mw
for f in range(1, FRAMES + 1, 3):
    t = (f - 1) / max(1, FRAMES - 1)
    piv.rotation_euler = (0, 0.58 * math.sin(t * math.pi * 2), 0)
    piv.keyframe_insert("rotation_euler", frame=f)
# Orbital planetary gravity model
sun = sph("SunCore", (2.2, 0, 2.2), 0.62, m_saff, segs=20, rings=14)
bpy.ops.mesh.primitive_torus_add(major_radius=1.65, minor_radius=0.04, location=(2.2, 0, 2.2), rotation=(1.2, 0.25, 0))
ring = bpy.context.object; ring.data.materials.append(m_cyan)
pl = sph("Planet", (2.2 + 1.65, 0, 2.2), 0.24, m_cyan, segs=14, rings=10)
mw = pl.matrix_world.copy(); pl.parent = ring; pl.matrix_world = mw
ring.keyframe_insert("rotation_euler", frame=1)
ring.rotation_euler = (1.2, 0.25, 6.283)
ring.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-5.0, -8.2, 2.6), (4.8, -7.8, 3.0), (0, 0, 2.1), (0.3, 0, 2.2), FRAMES, lens=34, use_dof=False)
""",
    "chemistry": """
apply_lighting_preset(scene, "dramatic", outdoor=False)
m_nuc = build_pbr_mat("ChNuc", (0.96, 0.34, 0.16, 1), emit=2.4, tex_quality="basic")
m_el = build_pbr_mat("ChEl", (0.18, 0.90, 0.96, 1), emit=3.2, tex_quality="basic")
m_ring = pbr_preset("brass", "ch", TEX_Q, False)
box("LabFloor", (0, 0, -0.1), (16, 12, 0.2), pbr_preset("stone", "ch", TEX_Q, False))
sph("Nucleus", (0, 0, 2.25), 0.56, m_nuc, segs=20, rings=14)
for i, rot in enumerate(((0.35, 0, 0), (1.1, 0.65, 0.2), (-0.85, 0.95, 0.4))):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.45 + i*0.46, minor_radius=0.038, location=(0, 0, 2.25), rotation=rot)
    ring = bpy.context.object; ring.data.materials.append(m_ring)
    el = sph(f"El_{i}", (1.45 + i*0.46, 0, 2.25), 0.16, m_el, segs=12, rings=8)
    mw = el.matrix_world.copy(); el.parent = ring; el.matrix_world = mw
    ring.keyframe_insert("rotation_euler", frame=1)
    ring.rotation_euler = (rot[0], rot[1] + 6.283, rot[2] + 3.14)
    ring.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-4.8, -7.2, 2.6), (4.8, -6.8, 3.0), (0, 0, 2.2), (0, 0, 2.25), FRAMES, lens=34, use_dof=False)
""",
    "biology": """
apply_lighting_preset(scene, "studio", outdoor=False)
m_a = build_pbr_mat("BioA", (0.16, 0.72, 0.96, 1), emit=1.6, tex_quality="basic")
m_b = build_pbr_mat("BioB", (0.96, 0.42, 0.24, 1), emit=1.6, tex_quality="basic")
m_rung = pbr_preset("brass", "bio", TEX_Q, False)
box("BioFloor", (0, 0, -0.1), (16, 12, 0.2), pbr_preset("cotton_navy", "bio", TEX_Q, False))
piv = bpy.data.objects.new("DNAHelix", None)
bpy.context.collection.objects.link(piv)
piv.location = (0, 0, 2.4)
for i in range(14):
    z = (i - 6.5) * 0.29
    ang = i * 0.56
    x1, y1 = math.cos(ang)*0.95, math.sin(ang)*0.95
    x2, y2 = -x1, -y1
    b1 = sph(f"N1_{i}", (x1, y1, 2.4 + z), 0.16, m_a, segs=10, rings=8)
    b2 = sph(f"N2_{i}", (x2, y2, 2.4 + z), 0.16, m_b, segs=10, rings=8)
    rg = cyl(f"Rg_{i}", (0, 0, 2.4 + z), 0.045, 0.045, 1.85, m_rung, rot=(0, 1.5708, ang), segs=8)
    for ob in (b1, b2, rg):
        mw = ob.matrix_world.copy(); ob.parent = piv; ob.matrix_world = mw
piv.keyframe_insert("rotation_euler", frame=1)
piv.rotation_euler = (0.18, 0.0, 6.283)
piv.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-4.8, -7.2, 2.4), (4.6, -6.6, 2.8), (0, 0, 2.4), (0, 0, 2.4), FRAMES, lens=34, use_dof=False)
""",
    "mathematics": """
apply_lighting_preset(scene, "studio", outdoor=False)
m_stone = pbr_preset("stone", "mt", TEX_Q, False)
m_saff = pbr_preset("cotton_saffron", "mt", TEX_Q, False)
m_indigo = pbr_preset("cotton_indigo", "mt", TEX_Q, False)
m_brass = pbr_preset("brass", "mt", TEX_Q, False)
m_green = build_pbr_mat("MtGreen", (0.18, 0.68, 0.44, 1), rough=0.35, metal=0.15, tex_quality="basic")
box("MathFloor", (0, 0, -0.1), (16, 12, 0.2), m_stone)
solids = [
    cyl("Cone", (-2.6, 0, 1.45), 0.72, 0.04, 1.75, m_saff, segs=24),
    cyl("Cylinder", (-0.85, 0, 1.38), 0.62, 0.62, 1.65, m_green, segs=24),
    sph("Sphere", (0.95, 0, 1.38), 0.72, m_indigo, segs=22, rings=14),
    box("Cube", (2.65, 0, 1.32), (1.18, 1.18, 1.18), m_brass),
]
for i, o in enumerate(solids):
    o.keyframe_insert("rotation_euler", frame=1)
    o.rotation_euler = (0.35, 0.25, 6.283 if i % 2 == 0 else -6.283)
    o.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-5.2, -7.8, 2.5), (5.0, -7.4, 3.0), (0, 0, 1.4), (0, 0, 1.4), FRAMES, lens=34, use_dof=False)
""",
    "reasoning": """
apply_lighting_preset(scene, "dramatic", outdoor=False)
m_brass = pbr_preset("brass", "rs", TEX_Q, False)
m_indigo = pbr_preset("cotton_indigo", "rs", TEX_Q, False)
m_saff = pbr_preset("cotton_saffron", "rs", TEX_Q, False)
box("Floor", (0, 0, -0.1), (16, 12, 0.2), pbr_preset("stone", "rs", TEX_Q, False))
# Interlocking rotating spatial logic cube matrix
for xi, x in enumerate((-1.8, 0.0, 1.8)):
    for zi, z in enumerate((1.1, 2.6)):
        mat = m_brass if (xi + zi) % 2 == 0 else (m_indigo if xi == 1 else m_saff)
        c = box(f"LogCube_{xi}_{zi}", (x, 0, z), (0.95, 0.95, 0.95), mat)
        c.keyframe_insert("rotation_euler", frame=1)
        c.rotation_euler = (1.57 if xi % 2 == 0 else 0, 1.57, 3.14 * (1 if zi == 0 else -1))
        c.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-5.0, -7.6, 2.3), (4.8, -7.2, 2.9), (0, 0, 1.85), (0, 0, 1.85), FRAMES, lens=34, use_dof=False)
""",
    "hindi_gk_ca": """
apply_lighting_preset(scene, "educational_classroom", outdoor=False)
m_wood = pbr_preset("wood_walnut", "hi", TEX_Q, False)
m_teak = pbr_preset("wood_teak", "hi", TEX_Q, False)
m_brass = pbr_preset("brass", "hi", TEX_Q, False)
m_wall = pbr_preset("classroom_wall", "hi", TEX_Q, False)
m_accent = pbr_preset("accent_wall", "hi", TEX_Q, False)
box("Floor", (0, 0, -0.1), (16, 12, 0.2), m_wood)
box("BackWall", (0, 2.6, 2.8), (16, 0.25, 5.8), m_wall)
box("Accent", (0, 2.4, 2.2), (8.2, 0.14, 3.4), m_accent)
# Classic Study Desk + Stacked Literary/GK Books + Rotating Brass Globe
box("DeskTop", (0, 0.2, 1.05), (4.6, 1.6, 0.14), m_teak)
for sx in (-2.0, 2.0):
    box(f"DLeg_{sx}", (sx, 0.2, 0.5), (0.24, 1.3, 1.0), m_wood)
for bi, (bx, col) in enumerate(((-1.35, "cotton_rust"), (-0.75, "cotton_indigo"), (-0.15, "cotton_saffron"), (0.45, "cotton_olive"))):
    box(f"Book_{bi}", (bx, 0.25, 1.25 + bi*0.04), (0.48, 0.68, 0.24 + (bi%2)*0.08), pbr_preset(col, f"bk{bi}", TEX_Q, False))
cyl("GStand", (1.35, 0.2, 1.22), 0.16, 0.10, 0.22, m_brass)
g = sph("Globe", (1.35, 0.2, 1.68), 0.38, pbr_preset("water", "hi", TEX_Q, False), segs=22, rings=14)
g.keyframe_insert("rotation_euler", frame=1)
g.rotation_euler = (0.22, 0, 6.283)
g.keyframe_insert("rotation_euler", frame=FRAMES)
setup_cinematic_camera(scene, "cinematic", (-4.8, -6.8, 2.3), (4.6, -6.2, 2.7), (0, 0.3, 1.6), (0, 0.3, 1.6), FRAMES, lens=34, use_dof=False)
""",
}


def write_domain_3d_script(domain: str, out_script: Path, render_dir: Path, frames: int = 24, fps: int = 12, engine: str = "cycles", samples: int = 6, res_x: int = 960, res_y: int = 540) -> Path:
    rdir = str(render_dir.resolve()).replace("\\", "/")
    scene_body = DOMAIN_SCENE_CODE[domain]
    code = f'''
import bpy
import math
import os
import shutil
from mathutils import Vector

RENDER_DIR = "{rdir}"
DOMAIN = "{domain}"
FRAMES = {frames}
FPS = {fps}
TEX_Q = "standard_pbr"
USE_AO = False

def aim_object(obj, target_xyz):
    direction = Vector(target_xyz) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

{PBR_MATERIALS_BLENDER_CODE}
{CINEMATIC_RIG_BLENDER_CODE}

def box(name, loc, scale, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale; o.data.materials.append(mat)
    return o

def cyl(name, loc, r1, r2, depth, mat, segs=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=segs, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.data.materials.append(mat)
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    return o

def sph(name, loc, r, mat, scale=(1, 1, 1), segs=16, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale; o.data.materials.append(mat)
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    return o

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = FRAMES
apply_render_settings(scene, "{engine}", {res_x}, {res_y}, FPS, {samples}, {{"soft_shadows": True, "color_grading": True, "motion_blur": False, "volumetric_lighting": False}})
{scene_body}
seq_dir = f"{{RENDER_DIR}}/seq_{{DOMAIN}}"
os.makedirs(seq_dir, exist_ok=True)
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = f"{{seq_dir}}/frame_"
scene.render.use_overwrite = False
bpy.ops.render.render(animation=True)
mid = f"{{seq_dir}}/frame_{{max(1, FRAMES//2):04d}}.png"
if os.path.exists(mid):
    shutil.copyfile(mid, f"{{RENDER_DIR}}/preview_{{DOMAIN}}.png")
print(f"DOMAIN_3D_DONE:{{DOMAIN}}")
'''
    out_script.parent.mkdir(parents=True, exist_ok=True)
    out_script.write_text(code, encoding="utf-8")
    return out_script
