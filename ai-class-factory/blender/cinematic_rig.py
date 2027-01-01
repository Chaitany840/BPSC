"""Cinematic Lighting, AgX Color Management, Eevee/Cycles Engine & Multi-Shot Camera Rig code for Blender 5.3.1."""

CINEMATIC_RIG_BLENDER_CODE = '''
def apply_render_settings(scene, engine_name, res_x, res_y, fps, samples, effects):
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.fps = fps

    if engine_name == "cycles":
        scene.render.engine = 'CYCLES'
        scene.cycles.device = 'CPU'
        scene.cycles.samples = max(6, samples)
        scene.cycles.use_adaptive_sampling = True
        scene.cycles.adaptive_threshold = 0.10
        scene.cycles.use_denoising = False
        scene.cycles.max_bounces = 2
        scene.cycles.diffuse_bounces = 1
        scene.cycles.glossy_bounces = 1
        scene.cycles.transmission_bounces = 0
        scene.cycles.transparent_max_bounces = 2
        if hasattr(scene.cycles, 'use_auto_tile'):
            scene.cycles.use_auto_tile = False
    else:
        scene.render.engine = 'BLENDER_EEVEE'
        if hasattr(scene.eevee, 'taa_render_samples'):
            scene.eevee.taa_render_samples = samples
        if hasattr(scene.eevee, 'use_shadows'):
            scene.eevee.use_shadows = bool(effects.get("soft_shadows", True))
        if hasattr(scene.eevee, 'shadow_resolution_scale'):
            scene.eevee.shadow_resolution_scale = 0.5
        if hasattr(scene.eevee, 'shadow_pool_size'):
            try:
                scene.eevee.shadow_pool_size = '64'
            except Exception:
                pass
        if hasattr(scene.eevee, 'shadow_ray_count'):
            scene.eevee.shadow_ray_count = 1
        if hasattr(scene.eevee, 'shadow_step_count'):
            scene.eevee.shadow_step_count = 2
        if hasattr(scene.eevee, 'use_raytracing'):
            scene.eevee.use_raytracing = False
        if hasattr(scene.eevee, 'use_volumetric_shadows'):
            scene.eevee.use_volumetric_shadows = False
    scene.render.use_persistent_data = False
    scene.render.use_motion_blur = bool(effects.get("motion_blur", False))

    # Color management: safely try AgX -> Filmic -> Standard
    if effects.get("color_grading", True):
        for vt in ("AgX", "Filmic", "Standard"):
            try:
                scene.view_settings.view_transform = vt
                break
            except Exception:
                continue
        for lk in ("AgX - Medium High Contrast", "Medium High Contrast", "None"):
            try:
                scene.view_settings.look = lk
                break
            except Exception:
                continue
        scene.view_settings.exposure = 0.05
    else:
        try:
            scene.view_settings.view_transform = "Standard"
        except Exception:
            pass
        scene.view_settings.exposure = 0.0


def apply_lighting_preset(scene, preset, outdoor=False, volumetric=False):
    w = bpy.data.worlds.new("CinematicWorld")
    scene.world = w
    nt = w.node_tree
    bg = nt.nodes.get("Background")

    palettes = {
        "studio":               ((0.06, 0.09, 0.16, 1), (0.14, 0.19, 0.32, 1), 0.75, 220, (1.0, 0.96, 0.90), 95, (0.72, 0.84, 1.0), 160, (1.0, 0.80, 0.52)),
        "cinematic":            ((0.08, 0.11, 0.19, 1), (0.28, 0.36, 0.52, 1), 0.65, 260, (1.0, 0.92, 0.80), 85, (0.64, 0.78, 1.0), 210, (1.0, 0.74, 0.42)),
        "natural_daylight":     ((0.52, 0.66, 0.84, 1), (0.20, 0.42, 0.76, 1), 0.95, 200, (1.0, 0.96, 0.88), 110, (0.76, 0.86, 1.0), 140, (1.0, 0.92, 0.78)),
        "historical_sunset":    ((0.88, 0.52, 0.28, 1), (0.24, 0.30, 0.54, 1), 0.82, 290, (1.0, 0.78, 0.48), 90, (0.58, 0.68, 0.96), 240, (1.0, 0.68, 0.34)),
        "dramatic":             ((0.05, 0.06, 0.11, 1), (0.16, 0.18, 0.28, 1), 0.45, 320, (1.0, 0.88, 0.68), 55, (0.52, 0.68, 1.0), 260, (0.98, 0.58, 0.26)),
        "educational_classroom":((0.12, 0.16, 0.26, 1), (0.22, 0.28, 0.42, 1), 0.88, 210, (1.0, 0.96, 0.90), 120, (0.80, 0.88, 1.0), 130, (1.0, 0.88, 0.70)),
    }
    low_c, high_c, bg_s, key_e, key_c, fill_e, fill_c, rim_e, rim_c = palettes.get(preset, palettes["cinematic"])
    # Solid world color avoids Blender 5.3.1 Intel GPU crash in CaptureView::render_world/LookdevModule
    if bg:
        blend_c = (
            low_c[0] * 0.55 + high_c[0] * 0.45,
            low_c[1] * 0.55 + high_c[1] * 0.45,
            low_c[2] * 0.55 + high_c[2] * 0.45,
            1.0,
        )
        bg.inputs[0].default_value = blend_c
        bg.inputs[1].default_value = bg_s

    if outdoor:
        bpy.ops.object.light_add(type='SUN', location=(7, -6, 9), rotation=(1.02 if preset == "historical_sunset" else 0.78, 0.18, -0.68))
        sun = bpy.context.object
        sun.name = "KeySun"
        sun.data.energy = 4.2 if preset in ("historical_sunset", "natural_daylight") else 3.4
        sun.data.color = key_c
        sun.data.angle = 0.045  # Soft natural shadows!
    else:
        bpy.ops.object.light_add(type='AREA', location=(3.6, -4.4, 4.3))
        key = bpy.context.object
        key.name = "KeyLight"
        key.data.energy = key_e
        key.data.size = 3.2
        key.data.color = key_c
        aim_object(key, (-0.4, 0.8, 1.6))

    # Cool soft fill light (Three-Point Lighting #2 — shadow-free like real studio bounce!)
    bpy.ops.object.light_add(type='AREA', location=(-5.2, -3.8, 3.6))
    fill = bpy.context.object
    fill.name = "FillLight"
    fill.data.energy = fill_e
    fill.data.size = 4.8
    fill.data.color = fill_c
    fill.data.use_shadow = False
    aim_object(fill, (0.0, 0.4, 1.4))

    # Golden Rim / Backlight separating character silhouettes (Three-Point Lighting #3 — shadow-free!)
    bpy.ops.object.light_add(type='SPOT', location=(-2.4, 3.4, 4.1))
    rim = bpy.context.object
    rim.name = "RimLight"
    rim.data.energy = rim_e * 2.2
    rim.data.color = rim_c
    rim.data.spot_size = 1.05
    rim.data.spot_blend = 0.45
    rim.data.use_shadow = False
    aim_object(rim, (-1.6, 0.3, 1.5))

    if volumetric:
        bpy.ops.mesh.primitive_cube_add(size=18, location=(0, 0, 4))
        vol = bpy.context.object
        vol.name = "AtmosHaze"
        vm = bpy.data.materials.new("HazeMat")
        vnt = vm.node_tree
        vnt.nodes.clear()
        vo = vnt.nodes.new("ShaderNodeOutputMaterial")
        vs = vnt.nodes.new("ShaderNodeVolumePrincipled")
        vs.inputs["Density"].default_value = 0.008
        vs.inputs["Color"].default_value = (0.95, 0.88, 0.76, 1.0)
        vnt.links.new(vs.outputs["Volume"], vo.inputs["Volume"])
        vol.data.materials.append(vm)


def setup_cinematic_camera(scene, cam_style, p_start, p_end, t_start, t_end, frames, lens=35, use_dof=True, fstop=2.8):
    bpy.ops.object.camera_add(location=p_start)
    cam = bpy.context.object
    cam.name = "CinematicCam"
    cam.data.lens = lens
    scene.camera = cam

    if use_dof:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.focus_distance = (Vector(t_start) - Vector(p_start)).length

    if cam_style == "static":
        cam.location = p_start
        aim_object(cam, t_start)
        cam.keyframe_insert("location", frame=1)
        cam.keyframe_insert("rotation_euler", frame=1)
        cam.keyframe_insert("location", frame=frames)
        cam.keyframe_insert("rotation_euler", frame=frames)
    elif cam_style in ("cinematic", "documentary"):
        # Multi-point subtle curved dolly/arc with breathing sway
        mid_f = frames // 2
        mid_p = (
            (p_start[0] + p_end[0]) * 0.5,
            (p_start[1] + p_end[1]) * 0.5 - (0.35 if cam_style == "cinematic" else 0.12),
            (p_start[2] + p_end[2]) * 0.5 + 0.16,
        )
        mid_t = (
            (t_start[0] + t_end[0]) * 0.5,
            (t_start[1] + t_end[1]) * 0.5,
            (t_start[2] + t_end[2]) * 0.5,
        )
        for fr, loc, tgt in ((1, p_start, t_start), (mid_f, mid_p, mid_t), (frames, p_end, t_end)):
            cam.location = loc
            aim_object(cam, tgt)
            cam.keyframe_insert("location", frame=fr)
            cam.keyframe_insert("rotation_euler", frame=fr)
            if use_dof:
                cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length
                cam.data.dof.keyframe_insert("focus_distance", frame=fr)
    else:
        # Dynamic educational smooth dolly/pan
        cam.location = p_start
        aim_object(cam, t_start)
        cam.keyframe_insert("location", frame=1)
        cam.keyframe_insert("rotation_euler", frame=1)
        cam.location = p_end
        aim_object(cam, t_end)
        cam.keyframe_insert("location", frame=frames)
        cam.keyframe_insert("rotation_euler", frame=frames)

    return cam
'''
