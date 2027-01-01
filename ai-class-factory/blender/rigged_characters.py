"""Real Blender 5.3.1 Humanoid Armature Rigging + Facial Shape Keys + Reusable Skeletal Actions.
No primitive-empty character hacks: uses real bpy.data.armatures, EditBones, PoseBones,
optional finger bones & IK targets, Subdivision-smoothed sculpted meshes, and real Shape Keys.
"""

RIGGED_CHARACTERS_BLENDER_CODE = '''
def _parent_to_bone(obj, arm_obj, bone_name):
    obj.parent = arm_obj
    obj.parent_type = 'BONE'
    obj.parent_bone = bone_name
    # Compensate Blender's bone-tail parenting offset so local coords sit cleanly at bone origin
    b = arm_obj.data.bones[bone_name]
    obj.matrix_parent_inverse = (arm_obj.matrix_world @ b.matrix_local).inverted()
    # Keep visual placement in bone space using exact world->bone delta
    obj.location = (0.0, 0.0, 0.0)


def _attach_mesh_world(mesh_obj, arm_obj, bone_name):
    """Parents mesh cleanly to an actual armature PoseBone while preserving its world transform."""
    mw = mesh_obj.matrix_world.copy()
    mesh_obj.parent = arm_obj
    mesh_obj.parent_type = 'BONE'
    mesh_obj.parent_bone = bone_name
    mesh_obj.matrix_world = mw


def _add_subsurf(obj, levels=1):
    if levels <= 0:
        return
    try:
        mod = obj.modifiers.new("Subsurf", 'SUBSURF')
        mod.levels = levels
        mod.render_levels = levels
    except Exception:
        pass


def _make_sculpt_box(name, loc, scale, mat, subdiv=1, bevel=0.06, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        try:
            bm = o.modifiers.new("Bevel", 'BEVEL')
            bm.width = bevel
            bm.segments = 2
        except Exception:
            pass
    _add_subsurf(o, subdiv)
    o.data.materials.append(mat)
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass
    return o


def _make_sculpt_cyl(name, loc, r1, r2, depth, mat, segs=20, subdiv=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=segs, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    _add_subsurf(o, subdiv)
    o.data.materials.append(mat)
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass
    return o


def _make_sculpt_sphere(name, loc, r, mat, scale=(1, 1, 1), segs=14, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass
    return o


def create_humanoid_armature(name, origin=(0, 0, 0), rig_quality="full_facial"):
    """Builds a real Blender skeletal Armature with full humanoid bones (+ optional fingers & IK)."""
    arm_data = bpy.data.armatures.new(name + "_ArmatureData")
    arm_obj = bpy.data.objects.new(name, arm_data)
    bpy.context.collection.objects.link(arm_obj)
    arm_obj.location = origin
    arm_obj.show_in_front = False

    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def bone(bname, head, tail, parent=None, connect=False):
        b = eb.new(bname)
        b.head = head
        b.tail = tail
        if parent:
            b.parent = eb[parent]
            b.use_connect = connect
        return b

    bone("Root", (0, 0, 0), (0, 0, 0.25))
    bone("Hips", (0, 0, 0.96), (0, 0, 1.12), "Root")
    bone("Spine", (0, 0, 1.12), (0, 0, 1.32), "Hips", True)
    bone("Chest", (0, 0, 1.32), (0, 0, 1.54), "Spine", True)
    bone("Neck", (0, 0, 1.54), (0, 0, 1.66), "Chest", True)
    bone("Head", (0, 0, 1.66), (0, 0, 1.98), "Neck", True)

    for side, sgn in (("L", -1.0), ("R", 1.0)):
        bone(f"Shoulder_{side}", (sgn * 0.08, 0, 1.49), (sgn * 0.24, 0, 1.48), "Chest")
        bone(f"UpperArm_{side}", (sgn * 0.24, 0, 1.48), (sgn * 0.28, 0, 1.16), f"Shoulder_{side}", True)
        bone(f"Forearm_{side}", (sgn * 0.28, 0, 1.16), (sgn * 0.30, -0.02, 0.88), f"UpperArm_{side}", True)
        bone(f"Hand_{side}", (sgn * 0.30, -0.02, 0.88), (sgn * 0.31, -0.03, 0.76), f"Forearm_{side}", True)
        if rig_quality in ("full_facial", "advanced_ik"):
            bone(f"Thumb_{side}", (sgn * 0.27, -0.05, 0.84), (sgn * 0.25, -0.09, 0.79), f"Hand_{side}")
            bone(f"Index_{side}", (sgn * 0.29, -0.04, 0.77), (sgn * 0.29, -0.05, 0.69), f"Hand_{side}")
            bone(f"Mid_{side}", (sgn * 0.32, -0.03, 0.77), (sgn * 0.32, -0.04, 0.68), f"Hand_{side}")
        bone(f"Thigh_{side}", (sgn * 0.11, 0, 0.96), (sgn * 0.12, 0, 0.52), "Hips")
        bone(f"Shin_{side}", (sgn * 0.12, 0, 0.52), (sgn * 0.12, 0, 0.10), f"Thigh_{side}", True)
        bone(f"Foot_{side}", (sgn * 0.12, 0, 0.10), (sgn * 0.12, -0.20, 0.04), f"Shin_{side}", True)

    if rig_quality == "advanced_ik":
        for side, sgn in (("L", -1.0), ("R", 1.0)):
            bone(f"HandIK_{side}", (sgn * 0.34, -0.28, 1.18), (sgn * 0.34, -0.36, 1.18), "Root")

    bpy.ops.object.mode_set(mode='OBJECT')

    # Switch PoseBones to XYZ Euler for clean procedural animation curves
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = 'XYZ'

    if rig_quality == "advanced_ik":
        for side in ("L", "R"):
            c = arm_obj.pose.bones[f"Forearm_{side}"].constraints.new('IK')
            c.target = arm_obj
            c.subtarget = f"HandIK_{side}"
            c.chain_count = 2
            c.influence = 0.0  # Ready for IK blending during pointing shots

    return arm_obj


def _build_facial_shape_keys(mouth_obj, brow_l, brow_r, lid_l, lid_r):
    """Adds real Blender Shape Keys (Basis, JawOpen, Smile) on the mouth mesh & Blink/Brow keys."""
    sk_basis = mouth_obj.shape_key_add(name="Basis", from_mix=False)
    sk_open = mouth_obj.shape_key_add(name="JawOpen", from_mix=False)
    sk_smile = mouth_obj.shape_key_add(name="Smile", from_mix=False)
    for i, v in enumerate(sk_basis.data):
        x, y, z = v.co.x, v.co.y, v.co.z
        # Stretch vertically for JawOpen
        sk_open.data[i].co = (x * 0.92, y, z * 2.55 - (0.012 if z < 0 else 0.0))
        # Raise outer corners for Smile
        sk_smile.data[i].co = (x * 1.24, y - 0.004, z + (abs(x) * 0.24))

    for lid in (lid_l, lid_r):
        lb = lid.shape_key_add(name="Basis", from_mix=False)
        lk = lid.shape_key_add(name="Blink", from_mix=False)
        for i, v in enumerate(lb.data):
            lk.data[i].co = (v.co.x, v.co.y, v.co.z - 0.036)

    for br in (brow_l, brow_r):
        bb = br.shape_key_add(name="Basis", from_mix=False)
        bk = br.shape_key_add(name="BrowRaise", from_mix=False)
        for i, v in enumerate(bb.data):
            bk.data[i].co = (v.co.x, v.co.y, v.co.z + 0.022)

    return {"mouth": mouth_obj, "lid_l": lid_l, "lid_r": lid_r, "brow_l": brow_l, "brow_r": brow_r}


def build_rigged_character(
    name,
    role="teacher",  # teacher | gandhi | farmer
    origin=(0, 0, 0),
    rig_quality="full_facial",
    char_quality="detailed",
    tex_quality="detailed_pbr",
    use_ao=True,
    outfit_preset="cotton_indigo",
):
    """Builds a full anatomically proportioned rigged humanoid character with real Shape Keys."""
    subdiv = 0 if char_quality in ("basic", "standard", "detailed") else 1
    arm = create_humanoid_armature(name, origin=origin, rig_quality=rig_quality)

    ox, oy, oz = origin
    is_teacher = role == "teacher"
    is_gandhi = role == "gandhi"

    # Share PBR materials across characters to avoid overflowing Intel integrated GPU shader memory (igc64.dll)!
    m_skin = pbr_preset("skin" if is_teacher else "skin_warm", "SHARED", tex_quality, use_ao)
    m_hair = pbr_preset("hair", "SHARED", tex_quality, use_ao)
    m_cream = pbr_preset("cotton_cream", "SHARED", tex_quality, use_ao)
    m_jacket = pbr_preset("cotton_navy" if is_teacher else (outfit_preset if role == "farmer" else "cotton_cream"), "SHARED", tex_quality, use_ao)
    m_saffron = pbr_preset("cotton_saffron", "SHARED", tex_quality, use_ao)
    m_pant = build_pbr_mat("PBR_pant_SHARED_T", (0.09, 0.11, 0.16, 1), (0.05, 0.06, 0.10, 1), rough=0.86, bump_kind="wave", scale=28.0, bump_strength=0.10, tex_quality=tex_quality, use_ao=use_ao) if is_teacher else pbr_preset("cotton_cream", "SHARED", tex_quality, use_ao)
    m_shoe = pbr_preset("shoes_leather", "SHARED", tex_quality, use_ao)
    m_eye = pbr_preset("glass_eye", "SHARED", tex_quality, False)
    m_iris = pbr_preset("iris", "SHARED", tex_quality, False)
    m_mouth = pbr_preset("mouth_inner", "SHARED", tex_quality, False)
    m_brass = pbr_preset("brass", "SHARED", tex_quality, use_ao)
    m_frame = pbr_preset("metal_dark", "SHARED", tex_quality, use_ao)
    m_wood = pbr_preset("wood_walnut", "SHARED", tex_quality, use_ao)

    # Legs / Dhoti / Feet bound to Thigh/Shin/Foot bones
    if is_teacher:
        for side, sgn in (("L", -1.0), ("R", 1.0)):
            _attach_mesh_world(_make_sculpt_cyl(f"{name}_Thigh_{side}", (ox+sgn*0.11, oy, oz+0.74), 0.088, 0.105, 0.44, m_pant, subdiv=0), arm, f"Thigh_{side}")
            _attach_mesh_world(_make_sculpt_cyl(f"{name}_Shin_{side}", (ox+sgn*0.12, oy, oz+0.31), 0.068, 0.086, 0.42, m_pant, subdiv=0), arm, f"Shin_{side}")
            _attach_mesh_world(_make_sculpt_box(f"{name}_Shoe_{side}", (ox+sgn*0.12, oy-0.075, oz+0.055), (0.13, 0.25, 0.095), m_shoe, subdiv=subdiv, bevel=0.03), arm, f"Foot_{side}")
    else:
        # Draped traditional dhoti folds over thighs & shins
        _attach_mesh_world(_make_sculpt_cyl(f"{name}_DhotiTop", (ox, oy, oz+0.74), 0.20, 0.18, 0.46, m_cream, segs=22), arm, "Hips")
        for side, sgn in (("L", -1.0), ("R", 1.0)):
            _attach_mesh_world(_make_sculpt_cyl(f"{name}_Dhoti_{side}", (ox+sgn*0.10, oy, oz+0.34), 0.095, 0.115, 0.44, m_cream, segs=18), arm, f"Shin_{side}")
            _attach_mesh_world(_make_sculpt_box(f"{name}_Sandal_{side}", (ox+sgn*0.11, oy-0.07, oz+0.045), (0.12, 0.23, 0.065), m_shoe, subdiv=subdiv, bevel=0.02), arm, f"Foot_{side}")

    # Sculpted Hips, Spine, Chest, Jacket Lapels / Shawl
    _attach_mesh_world(_make_sculpt_box(f"{name}_Pelvis", (ox, oy, oz+1.00), (0.39, 0.24, 0.21), m_pant if is_teacher else m_cream, subdiv=subdiv, bevel=0.05), arm, "Hips")
    _attach_mesh_world(_make_sculpt_box(f"{name}_TorsoMid", (ox, oy, oz+1.22), (0.39, 0.24, 0.28), m_jacket, subdiv=subdiv, bevel=0.055), arm, "Spine")
    _attach_mesh_world(_make_sculpt_box(f"{name}_Chest", (ox, oy, oz+1.43), (0.48, 0.26, 0.27), m_jacket, subdiv=subdiv, bevel=0.06), arm, "Chest")

    if is_teacher:
        # Tailored Nehru jacket front, inner cream kurta, collar, brass buttons & saffron pocket square
        _attach_mesh_world(_make_sculpt_box(f"{name}_KurtaStrip", (ox, oy-0.122, oz+1.31), (0.13, 0.032, 0.42), m_cream, subdiv=0, bevel=0.01), arm, "Chest")
        _attach_mesh_world(_make_sculpt_cyl(f"{name}_Collar", (ox, oy, oz+1.56), 0.108, 0.116, 0.06, m_jacket, segs=20), arm, "Chest")
        _attach_mesh_world(_make_sculpt_box(f"{name}_PocketSq", (ox+0.135, oy-0.134, oz+1.44), (0.068, 0.015, 0.048), m_saffron, subdiv=0, bevel=0.004), arm, "Chest")
        for bz in (1.26, 1.35, 1.44):
            _attach_mesh_world(_make_sculpt_sphere(f"{name}_Btn_{bz}", (ox, oy-0.142, oz+bz), 0.014, m_brass, segs=12, rings=8), arm, "Chest")
    elif is_gandhi:
        # Respectful draped white shawl across chest and shoulder
        _attach_mesh_world(_make_sculpt_box(f"{name}_Shawl", (ox-0.02, oy-0.02, oz+1.43), (0.48, 0.27, 0.22), m_cream, subdiv=subdiv, bevel=0.05, rot=(0.06, 0.18, 0.08)), arm, "Chest")

    # Neck & sculpted Head
    _attach_mesh_world(_make_sculpt_cyl(f"{name}_Neck", (ox, oy, oz+1.60), 0.068, 0.075, 0.15, m_skin, segs=18), arm, "Neck")
    _attach_mesh_world(_make_sculpt_sphere(f"{name}_Cranium", (ox, oy, oz+1.82), 0.165, m_skin, scale=(0.88, 0.94, 1.09)), arm, "Head")
    _attach_mesh_world(_make_sculpt_sphere(f"{name}_Jaw", (ox, oy-0.028, oz+1.725), 0.115, m_skin, scale=(0.94, 0.88, 0.78)), arm, "Head")
    # Ears & sculpted nose bridge
    for sgn, sd in ((-1.0, "L"), (1.0, "R")):
        _attach_mesh_world(_make_sculpt_sphere(f"{name}_Ear_{sd}", (ox+sgn*0.145, oy+0.01, oz+1.80), 0.036, m_skin, scale=(0.45, 0.78, 1.15), segs=12, rings=8), arm, "Head")
    _attach_mesh_world(_make_sculpt_box(f"{name}_Nose", (ox, oy-0.162, oz+1.79), (0.032, 0.048, 0.068), m_skin, subdiv=1, bevel=0.012), arm, "Head")

    # Layered sculpted hair (teacher & farmers) vs serene bald crown (Gandhi)
    if not is_gandhi:
        _attach_mesh_world(_make_sculpt_sphere(f"{name}_HairTop", (ox, oy+0.018, oz+1.90), 0.164, m_hair, scale=(0.93, 0.99, 0.78)), arm, "Head")
        _attach_mesh_world(_make_sculpt_box(f"{name}_HairBack", (ox, oy+0.095, oz+1.81), (0.24, 0.12, 0.18), m_hair, subdiv=subdiv, bevel=0.04), arm, "Head")

    # Glossy eyes, iris, blinking eyelids, eyebrows
    lid_l = lid_r = brow_l = brow_r = None
    for sgn, sd in ((-1.0, "L"), (1.0, "R")):
        ex = ox + sgn * 0.056
        _attach_mesh_world(_make_sculpt_sphere(f"{name}_EyeW_{sd}", (ex, oy-0.136, oz+1.835), 0.025, m_eye, segs=14, rings=10), arm, "Head")
        _attach_mesh_world(_make_sculpt_sphere(f"{name}_Iris_{sd}", (ex, oy-0.158, oz+1.835), 0.012, m_iris, segs=12, rings=8), arm, "Head")
        lid = _make_sculpt_box(f"{name}_Lid_{sd}", (ex, oy-0.145, oz+1.860), (0.054, 0.024, 0.016), m_skin, subdiv=0, bevel=0.004)
        _attach_mesh_world(lid, arm, "Head")
        brow = _make_sculpt_box(f"{name}_Brow_{sd}", (ex, oy-0.152, oz+1.878), (0.062, 0.018, 0.014), m_hair, subdiv=0, bevel=0.004, rot=(0, sgn*0.06, 0))
        _attach_mesh_world(brow, arm, "Head")
        if sd == "L":
            lid_l, brow_l = lid, brow
        else:
            lid_r, brow_r = lid, brow

    # Spectacles (Teacher square dark frame / Gandhi thin round brass wire)
    if is_teacher or is_gandhi:
        spec_m = m_brass if is_gandhi else m_frame
        for sgn, sd in ((-1.0, "L"), (1.0, "R")):
            bpy.ops.mesh.primitive_torus_add(
                major_radius=0.036, minor_radius=0.0045 if is_gandhi else 0.006,
                location=(ox+sgn*0.056, oy-0.168, oz+1.835), rotation=(math.pi/2, 0, 0)
            )
            ring = bpy.context.object
            ring.name = f"{name}_Spec_{sd}"
            ring.data.materials.append(spec_m)
            _attach_mesh_world(ring, arm, "Head")
        _attach_mesh_world(_make_sculpt_box(f"{name}_SpecBr", (ox, oy-0.169, oz+1.838), (0.042, 0.006, 0.007), spec_m, subdiv=0, bevel=0.001), arm, "Head")

    # Mouth mesh with real Shape Keys
    mouth = _make_sculpt_box(f"{name}_Mouth", (ox, oy-0.146, oz+1.725), (0.068, 0.022, 0.016), m_mouth, subdiv=1, bevel=0.005)
    _attach_mesh_world(mouth, arm, "Head")
    face_keys = _build_facial_shape_keys(mouth, brow_l, brow_r, lid_l, lid_r)

    # Articulated Arms, Hands & Finger geometry (with rounded shoulder caps so zero seam gap!)
    for side, sgn in (("L", -1.0), ("R", 1.0)):
        sleeve_m = m_jacket if (is_teacher or role == "farmer") else m_cream
        _attach_mesh_world(_make_sculpt_sphere(f"{name}_ShCap_{side}", (ox+sgn*0.245, oy, oz+1.47), 0.072, sleeve_m, segs=16, rings=10), arm, f"UpperArm_{side}")
        _attach_mesh_world(_make_sculpt_cyl(f"{name}_UA_{side}", (ox+sgn*0.255, oy, oz+1.31), 0.062, 0.072, 0.35, sleeve_m, subdiv=0), arm, f"UpperArm_{side}")
        _attach_mesh_world(_make_sculpt_cyl(f"{name}_FA_{side}", (ox+sgn*0.29, oy-0.01, oz+1.02), 0.046, 0.054, 0.30, m_skin if is_gandhi else sleeve_m, subdiv=0), arm, f"Forearm_{side}")
        _attach_mesh_world(_make_sculpt_box(f"{name}_Palm_{side}", (ox+sgn*0.305, oy-0.025, oz+0.82), (0.066, 0.032, 0.088), m_skin, subdiv=subdiv, bevel=0.012), arm, f"Hand_{side}")
        if rig_quality in ("full_facial", "advanced_ik"):
            for fn, fx_off in (("Thumb", -0.036*sgn), ("Index", -0.014*sgn), ("Mid", 0.014*sgn)):
                _attach_mesh_world(_make_sculpt_cyl(f"{name}_{fn}_{side}", (ox+sgn*0.305+fx_off, oy-0.03, oz+0.755), 0.010, 0.012, 0.065, m_skin, segs=10), arm, f"{fn}_{side}")

    # Teaching pointer for Acharya AI; wooden walking staff for Mahatma Gandhi
    if is_teacher:
        ptr = _make_sculpt_cyl(f"{name}_Pointer", (ox+0.44, oy-0.24, oz+0.82), 0.010, 0.015, 0.68, m_wood, rot=(1.05, 0.0, -0.52), segs=12)
        _attach_mesh_world(ptr, arm, "Hand_R")
    if is_gandhi:
        staff = _make_sculpt_cyl(f"{name}_Staff", (ox+0.36, oy-0.14, oz+0.72), 0.017, 0.022, 1.46, m_wood, rot=(0.05, 0.0, 0.0), segs=12)
        _attach_mesh_world(staff, arm, "Hand_R")

    return arm, face_keys


def animate_teacher_skeletal(arm, face_keys, frames, fps, lipsync_vals, lip_offset=0):
    """Drives real skeletal PoseBone rotations & Shape Keys from the audio loudness envelope."""
    pb = arm.pose.bones
    step = 2
    for f in range(1, frames + 1, step):
        t = (f - 1) / fps
        amp = lipsync_vals[(f + lip_offset) % len(lipsync_vals)]

        # Real facial shape keys: lip-sync JawOpen + subtle Smile + occasional Blinks & BrowRaise
        mouth_sk = face_keys["mouth"].data.shape_keys.key_blocks
        mouth_sk["JawOpen"].value = min(1.0, amp * 1.15)
        mouth_sk["JawOpen"].keyframe_insert("value", frame=f)
        mouth_sk["Smile"].value = 0.25 + 0.18 * math.sin(t * 0.9)
        mouth_sk["Smile"].keyframe_insert("value", frame=f)

        blink_val = 1.0 if ((f % 36) in (18, 19)) else 0.0
        for lk in ("lid_l", "lid_r"):
            sk = face_keys[lk].data.shape_keys.key_blocks["Blink"]
            sk.value = blink_val
            sk.keyframe_insert("value", frame=f)
        for bk in ("brow_l", "brow_r"):
            sk = face_keys[bk].data.shape_keys.key_blocks["BrowRaise"]
            sk.value = min(1.0, 0.35 * amp + 0.15 * max(0.0, math.sin(t * 1.4)))
            sk.keyframe_insert("value", frame=f)

        # Real skeletal bone hierarchy animation
        pb["Spine"].rotation_euler = (0.03 * math.sin(t * 2.0), 0.0, 0.04 * math.sin(t * 1.1))
        pb["Spine"].keyframe_insert("rotation_euler", frame=f)
        pb["Chest"].rotation_euler = (0.025 * math.cos(t * 2.0), 0.0, 0.05 * math.sin(t * 1.1))
        pb["Chest"].keyframe_insert("rotation_euler", frame=f)
        pb["Head"].rotation_euler = (0.06 * math.sin(t * 2.7), 0.03 * math.sin(t * 1.3), 0.18 * math.sin(t * 1.05))
        pb["Head"].keyframe_insert("rotation_euler", frame=f)

        # Right arm gestures/points toward the smartboard
        pb["UpperArm_R"].rotation_euler = (-0.65 - 0.18 * math.sin(t * 1.9), 0.0, -0.22 + 0.14 * math.cos(t * 1.3))
        pb["UpperArm_R"].keyframe_insert("rotation_euler", frame=f)
        pb["Forearm_R"].rotation_euler = (-0.42 - 0.16 * math.sin(t * 2.6), 0.0, 0.0)
        pb["Forearm_R"].keyframe_insert("rotation_euler", frame=f)

        # Left arm explains expressively
        pb["UpperArm_L"].rotation_euler = (-0.38 - 0.22 * math.sin(t * 2.3 + 0.8), 0.0, 0.16 + 0.10 * math.sin(t * 1.5))
        pb["UpperArm_L"].keyframe_insert("rotation_euler", frame=f)
        pb["Forearm_L"].rotation_euler = (-0.52 - 0.20 * math.cos(t * 2.3), 0.0, 0.0)
        pb["Forearm_L"].keyframe_insert("rotation_euler", frame=f)


def animate_walk_skeletal(arm, face_keys, frames, fps, start_xyz, end_xyz, yaw=-math.pi/2):
    """Real humanoid walk cycle using hip bob + opposite arm/leg bone swing."""
    pb = arm.pose.bones
    arm.rotation_euler = (0, 0, yaw)
    for f in range(1, frames + 1, 2):
        u = (f - 1) / max(1, frames - 1)
        t = (f - 1) / fps
        phase = t * 5.2
        x = start_xyz[0] + (end_xyz[0] - start_xyz[0]) * u
        y = start_xyz[1] + (end_xyz[1] - start_xyz[1]) * u
        arm.location = (x, y, start_xyz[2] + 0.025 * abs(math.sin(phase)))
        arm.keyframe_insert("location", frame=f)

        swing = 0.36 * math.sin(phase)
        pb["Thigh_L"].rotation_euler = (swing, 0, 0)
        pb["Thigh_R"].rotation_euler = (-swing, 0, 0)
        pb["Shin_L"].rotation_euler = (max(0.0, -swing * 0.65), 0, 0)
        pb["Shin_R"].rotation_euler = (max(0.0, swing * 0.65), 0, 0)
        pb["UpperArm_L"].rotation_euler = (-swing * 0.7, 0, 0.08)
        pb["UpperArm_R"].rotation_euler = (-0.18 + swing * 0.25, 0, -0.06)
        pb["Spine"].rotation_euler = (0.04, 0, 0.05 * math.sin(phase))
        for bn in ("Thigh_L", "Thigh_R", "Shin_L", "Shin_R", "UpperArm_L", "UpperArm_R", "Spine"):
            pb[bn].keyframe_insert("rotation_euler", frame=f)

        if face_keys:
            sk = face_keys["mouth"].data.shape_keys.key_blocks["Smile"]
            sk.value = 0.28
            sk.keyframe_insert("value", frame=f)


def animate_farmer_work_skeletal(arm, frames, fps, base_xyz, phase_off=0.0):
    """Realistic bending/tending skeletal cycle for farmers working indigo rows."""
    pb = arm.pose.bones
    arm.location = base_xyz
    arm.rotation_euler = (0, 0, -1.15)
    for f in range(1, frames + 1, 3):
        t = (f - 1) / fps
        bend = 0.22 + 0.22 * math.sin(t * 2.1 + phase_off)
        pb["Spine"].rotation_euler = (bend, 0, 0.08 * math.sin(t * 1.4 + phase_off))
        pb["Head"].rotation_euler = (-bend * 0.35, 0, 0.12 * math.sin(t * 1.2 + phase_off))
        pb["UpperArm_L"].rotation_euler = (-0.65 - bend * 0.5, 0, 0.12)
        pb["UpperArm_R"].rotation_euler = (-0.75 - bend * 0.4, 0, -0.10)
        pb["Forearm_L"].rotation_euler = (-0.45, 0, 0)
        pb["Forearm_R"].rotation_euler = (-0.40 - 0.18 * math.cos(t * 3.0 + phase_off), 0, 0)
        for bn in ("Spine", "Head", "UpperArm_L", "UpperArm_R", "Forearm_L", "Forearm_R"):
            pb[bn].keyframe_insert("rotation_euler", frame=f)
'''
