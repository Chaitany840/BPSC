"""Embedded Blender 5.3.1 Procedural PBR Material Library (Principled BSDF + Noise/Brick/Voronoi/AO/Bump).
Returns Python source code injected directly into generated Blender scripts so every preset uses
real surface micro-variation, normal bumps, roughness maps, and AO crevice shading.
"""

PBR_MATERIALS_BLENDER_CODE = '''
def build_pbr_mat(name, base_col, dark_col=None, rough=0.55, metal=0.0, ior=1.45,
                  bump_kind="noise", scale=12.0, bump_strength=0.18, emit=0.0, coat=0.0,
                  tex_quality="detailed_pbr", use_ao=True):
    """Creates a true node-based Principled BSDF PBR material scaled by texture_quality."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (260, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["IOR"].default_value = ior
    bsdf.inputs["Roughness"].default_value = rough
    if "Coat Weight" in bsdf.inputs and coat > 0:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emit > 0 and "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = base_col
        bsdf.inputs["Emission Strength"].default_value = emit

    if tex_quality == "basic" or bump_kind == "none":
        bsdf.inputs["Base Color"].default_value = base_col
        return m

    coord = nt.nodes.new("ShaderNodeTexCoord")
    coord.location = (-780, 0)
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.location = (-580, 0)
    mapping.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])

    detail = 2.0 if tex_quality == "standard_pbr" else (5.0 if tex_quality == "detailed_pbr" else 8.0)

    if bump_kind == "brick":
        tex = nt.nodes.new("ShaderNodeTexBrick")
        tex.location = (-320, 120)
        tex.inputs["Scale"].default_value = 1.6
        tex.inputs["Mortar Size"].default_value = 0.025
        tex.inputs["Color1"].default_value = base_col
        tex.inputs["Color2"].default_value = dark_col or (base_col[0]*0.78, base_col[1]*0.72, base_col[2]*0.68, 1.0)
        tex.inputs["Mortar"].default_value = (0.68, 0.64, 0.56, 1.0)
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        col_out = tex.outputs["Color"]
        h_out = tex.outputs["Fac"]
    elif bump_kind == "voronoi":
        tex = nt.nodes.new("ShaderNodeTexVoronoi")
        tex.location = (-320, 120)
        tex.inputs["Scale"].default_value = 2.4
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = 'RGBA'
        mix.location = (-80, 160)
        mix.inputs[6].default_value = dark_col or (base_col[0]*0.75, base_col[1]*0.75, base_col[2]*0.75, 1.0)
        mix.inputs[7].default_value = base_col
        nt.links.new(tex.outputs["Distance"], mix.inputs[0])
        col_out = mix.outputs[2]
        h_out = tex.outputs["Distance"]
    elif bump_kind == "wave":
        tex = nt.nodes.new("ShaderNodeTexWave")
        tex.location = (-320, 120)
        tex.wave_type = 'BANDS'
        tex.inputs["Scale"].default_value = 2.2
        tex.inputs["Distortion"].default_value = 4.5
        tex.inputs["Detail"].default_value = detail
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = 'RGBA'
        mix.location = (-80, 160)
        mix.inputs[6].default_value = dark_col or (base_col[0]*0.68, base_col[1]*0.64, base_col[2]*0.58, 1.0)
        mix.inputs[7].default_value = base_col
        nt.links.new(tex.outputs["Fac"], mix.inputs[0])
        col_out = mix.outputs[2]
        h_out = tex.outputs["Fac"]
    else:
        tex = nt.nodes.new("ShaderNodeTexNoise")
        tex.location = (-320, 120)
        tex.inputs["Scale"].default_value = 2.0
        tex.inputs["Detail"].default_value = detail
        tex.inputs["Roughness"].default_value = 0.62
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = 'RGBA'
        mix.location = (-80, 160)
        mix.inputs[6].default_value = dark_col or (base_col[0]*0.78, base_col[1]*0.76, base_col[2]*0.74, 1.0)
        mix.inputs[7].default_value = base_col
        nt.links.new(tex.outputs["Fac"], mix.inputs[0])
        col_out = mix.outputs[2]
        h_out = tex.outputs["Fac"]

    # Crevice darkening with real Ambient Occlusion node (samples=1 for fast crash-free CPU Eevee!)
    if use_ao and tex_quality == "high_res_pbr":
        ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
        ao.samples = 1
        ao.inputs["Distance"].default_value = 0.45
        ao.location = (-80, 340)
        ao_mix = nt.nodes.new("ShaderNodeMix")
        ao_mix.data_type = 'RGBA'
        ao_mix.blend_type = 'MULTIPLY'
        ao_mix.inputs[0].default_value = 0.42
        ao_mix.location = (90, 220)
        nt.links.new(col_out, ao_mix.inputs[6])
        nt.links.new(ao.outputs["Color"], ao_mix.inputs[7])
        nt.links.new(ao_mix.outputs[2], bsdf.inputs["Base Color"])
    else:
        nt.links.new(col_out, bsdf.inputs["Base Color"])

    # Roughness variation from noise map
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.location = (40, -60)
    mr.inputs["To Min"].default_value = max(0.05, rough - 0.14)
    mr.inputs["To Max"].default_value = min(0.98, rough + 0.14)
    nt.links.new(h_out, mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])

    # Real Bump -> Normal map
    if bump_strength > 0:
        bump = nt.nodes.new("ShaderNodeBump")
        bump.location = (40, -240)
        bump.inputs["Strength"].default_value = bump_strength * (0.6 if tex_quality == "standard_pbr" else 1.0)
        bump.inputs["Distance"].default_value = 0.04
        nt.links.new(h_out, bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    return m


def pbr_preset(preset_name, name_suffix="", tex_quality="detailed_pbr", use_ao=True):
    nm = f"PBR_{preset_name}_{name_suffix}"
    table = {
        "skin":               dict(base_col=(0.74, 0.51, 0.36, 1), dark_col=(0.60, 0.38, 0.25, 1), rough=0.58, bump_kind="noise", scale=26.0, bump_strength=0.05, ior=1.40),
        "skin_warm":          dict(base_col=(0.68, 0.45, 0.31, 1), dark_col=(0.54, 0.33, 0.21, 1), rough=0.60, bump_kind="noise", scale=26.0, bump_strength=0.05, ior=1.40),
        "hair":               dict(base_col=(0.06, 0.045, 0.035, 1), dark_col=(0.02, 0.015, 0.01, 1), rough=0.52, bump_kind="wave", scale=24.0, bump_strength=0.22),
        "cotton_navy":        dict(base_col=(0.12, 0.19, 0.39, 1), dark_col=(0.07, 0.12, 0.26, 1), rough=0.82, bump_kind="wave", scale=32.0, bump_strength=0.14),
        "cotton_cream":       dict(base_col=(0.93, 0.90, 0.83, 1), dark_col=(0.78, 0.74, 0.66, 1), rough=0.86, bump_kind="wave", scale=30.0, bump_strength=0.12),
        "cotton_saffron":     dict(base_col=(0.90, 0.42, 0.09, 1), dark_col=(0.68, 0.29, 0.05, 1), rough=0.78, bump_kind="wave", scale=28.0, bump_strength=0.12),
        "cotton_indigo":      dict(base_col=(0.18, 0.28, 0.56, 1), dark_col=(0.10, 0.17, 0.38, 1), rough=0.84, bump_kind="wave", scale=28.0, bump_strength=0.13),
        "cotton_rust":        dict(base_col=(0.68, 0.26, 0.20, 1), dark_col=(0.48, 0.16, 0.12, 1), rough=0.84, bump_kind="wave", scale=28.0, bump_strength=0.13),
        "cotton_olive":       dict(base_col=(0.34, 0.46, 0.26, 1), dark_col=(0.22, 0.31, 0.16, 1), rough=0.84, bump_kind="wave", scale=28.0, bump_strength=0.13),
        "silk_gold":          dict(base_col=(0.86, 0.62, 0.16, 1), dark_col=(0.64, 0.42, 0.08, 1), rough=0.34, metal=0.25, bump_kind="wave", scale=22.0, bump_strength=0.06, coat=0.25),
        "wood_walnut":        dict(base_col=(0.34, 0.20, 0.11, 1), dark_col=(0.19, 0.10, 0.05, 1), rough=0.46, bump_kind="wave", scale=6.0, bump_strength=0.22, coat=0.18),
        "wood_teak":          dict(base_col=(0.46, 0.30, 0.17, 1), dark_col=(0.28, 0.17, 0.09, 1), rough=0.52, bump_kind="wave", scale=5.0, bump_strength=0.24, coat=0.12),
        "stone":              dict(base_col=(0.56, 0.54, 0.50, 1), dark_col=(0.36, 0.34, 0.31, 1), rough=0.84, bump_kind="voronoi", scale=8.0, bump_strength=0.35),
        "brick_aged":         dict(base_col=(0.56, 0.25, 0.16, 1), dark_col=(0.36, 0.14, 0.09, 1), rough=0.88, bump_kind="brick", scale=4.2, bump_strength=0.38),
        "mud_plaster":        dict(base_col=(0.74, 0.58, 0.39, 1), dark_col=(0.54, 0.40, 0.25, 1), rough=0.92, bump_kind="noise", scale=8.0, bump_strength=0.32),
        "thatch":             dict(base_col=(0.64, 0.47, 0.21, 1), dark_col=(0.40, 0.28, 0.11, 1), rough=0.94, bump_kind="wave", scale=18.0, bump_strength=0.45),
        "metal_dark":         dict(base_col=(0.10, 0.11, 0.14, 1), dark_col=(0.04, 0.05, 0.07, 1), rough=0.28, metal=0.88, bump_kind="noise", scale=18.0, bump_strength=0.06),
        "brass":              dict(base_col=(0.86, 0.64, 0.22, 1), dark_col=(0.62, 0.43, 0.11, 1), rough=0.26, metal=0.92, bump_kind="noise", scale=14.0, bump_strength=0.06),
        "soil":               dict(base_col=(0.46, 0.34, 0.20, 1), dark_col=(0.28, 0.19, 0.11, 1), rough=0.95, bump_kind="voronoi", scale=5.5, bump_strength=0.42),
        "dirt_road":          dict(base_col=(0.60, 0.46, 0.28, 1), dark_col=(0.42, 0.31, 0.18, 1), rough=0.94, bump_kind="noise", scale=4.5, bump_strength=0.30),
        "grass":              dict(base_col=(0.22, 0.42, 0.16, 1), dark_col=(0.12, 0.26, 0.09, 1), rough=0.88, bump_kind="noise", scale=14.0, bump_strength=0.32),
        "leaves":             dict(base_col=(0.16, 0.38, 0.14, 1), dark_col=(0.08, 0.22, 0.07, 1), rough=0.72, bump_kind="voronoi", scale=16.0, bump_strength=0.26),
        "indigo_leaf":        dict(base_col=(0.16, 0.22, 0.56, 1), dark_col=(0.08, 0.11, 0.34, 1), rough=0.68, bump_kind="voronoi", scale=18.0, bump_strength=0.26),
        "bark":               dict(base_col=(0.28, 0.18, 0.10, 1), dark_col=(0.15, 0.09, 0.05, 1), rough=0.94, bump_kind="wave", scale=12.0, bump_strength=0.42),
        "historical_plaster": dict(base_col=(0.90, 0.86, 0.79, 1), dark_col=(0.70, 0.65, 0.57, 1), rough=0.84, bump_kind="noise", scale=6.5, bump_strength=0.22),
        "terracotta":         dict(base_col=(0.66, 0.28, 0.16, 1), dark_col=(0.46, 0.18, 0.10, 1), rough=0.78, bump_kind="noise", scale=14.0, bump_strength=0.22),
        "classroom_wall":     dict(base_col=(0.88, 0.90, 0.94, 1), dark_col=(0.78, 0.81, 0.87, 1), rough=0.84, bump_kind="noise", scale=10.0, bump_strength=0.06),
        "accent_wall":        dict(base_col=(0.11, 0.14, 0.30, 1), dark_col=(0.07, 0.09, 0.21, 1), rough=0.72, bump_kind="wave", scale=8.0, bump_strength=0.10),
        "glass_eye":          dict(base_col=(0.96, 0.96, 0.98, 1), rough=0.06, ior=1.52, bump_kind="none", coat=0.9),
        "iris":               dict(base_col=(0.14, 0.09, 0.06, 1), rough=0.10, ior=1.50, bump_kind="none", coat=0.8),
        "mouth_inner":        dict(base_col=(0.42, 0.12, 0.12, 1), rough=0.45, bump_kind="none"),
        "paper":              dict(base_col=(0.95, 0.93, 0.86, 1), dark_col=(0.88, 0.84, 0.76, 1), rough=0.88, bump_kind="noise", scale=28.0, bump_strength=0.05),
        "shoes_leather":      dict(base_col=(0.14, 0.09, 0.06, 1), dark_col=(0.07, 0.04, 0.03, 1), rough=0.34, bump_kind="noise", scale=18.0, bump_strength=0.08, coat=0.2),
        "water":              dict(base_col=(0.12, 0.34, 0.56, 1), rough=0.06, ior=1.33, bump_kind="wave", scale=10.0, bump_strength=0.10, coat=0.9),
    }
    kw = dict(table.get(preset_name, table["stone"]))
    kw["tex_quality"] = tex_quality
    kw["use_ao"] = use_ao
    return build_pbr_mat(nm, **kw)
'''
