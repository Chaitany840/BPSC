import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Eye, Layers, RotateCcw, Sliders } from 'lucide-react';

export interface RenderEffectsConfig {
  ambient_occlusion: boolean;
  soft_shadows: boolean;
  depth_of_field: boolean;
  motion_blur: boolean;
  volumetric_lighting: boolean;
  reflections: boolean;
  bloom_glow: boolean;
  color_grading: boolean;
  film_grain: boolean;
  background_audio: boolean;
  scene_transitions: boolean;
  lip_sync: boolean;
}

export interface VisualQualityConfig {
  preset_id: string;
  character_style: string;
  character_quality: string;
  rigging_quality: string;
  texture_quality: string;
  lighting_preset: string;
  environment_quality: string;
  camera_style: string;
  animation_quality: string;
  render_quality: string;
  custom_width: number;
  custom_height: number;
  fps: number;
  render_engine: string;
  language: 'hi' | 'en';
  low_memory_mode: boolean;
  effects: RenderEffectsConfig;
}

const STORAGE_KEY = 'pz_3d_render_settings_v1';

const PRESETS: Record<string, { label: string; desc: string; config: VisualQualityConfig }> = {
  educational_standard: {
    label: 'Educational Standard',
    desc: 'Detailed stylized characters, standard PBR, clean lighting, smooth animations, 720p.',
    config: {
      preset_id: 'educational_standard',
      character_style: 'stylized_3d',
      character_quality: 'detailed',
      rigging_quality: 'full_humanoid',
      texture_quality: 'standard_pbr',
      lighting_preset: 'educational_classroom',
      environment_quality: 'standard',
      camera_style: 'dynamic',
      animation_quality: 'smooth',
      render_quality: '720p',
      custom_width: 1280,
      custom_height: 720,
      fps: 24,
      render_engine: 'eevee',
      language: 'hi',
      low_memory_mode: true,
      effects: {
        ambient_occlusion: true,
        soft_shadows: true,
        depth_of_field: false,
        motion_blur: false,
        volumetric_lighting: false,
        reflections: false,
        bloom_glow: false,
        color_grading: true,
        film_grain: false,
        background_audio: false,
        scene_transitions: true,
        lip_sync: true,
      },
    },
  },
  cinematic_history: {
    label: 'Cinematic History',
    desc: 'Detailed historical environments, PBR materials, historical sunset lighting, dynamic camera, facial rig.',
    config: {
      preset_id: 'cinematic_history',
      character_style: 'semi_realistic',
      character_quality: 'detailed',
      rigging_quality: 'full_facial',
      texture_quality: 'detailed_pbr',
      lighting_preset: 'historical_sunset',
      environment_quality: 'detailed',
      camera_style: 'cinematic',
      animation_quality: 'detailed_gestures',
      render_quality: '720p',
      custom_width: 1280,
      custom_height: 720,
      fps: 24,
      render_engine: 'eevee',
      language: 'hi',
      low_memory_mode: true,
      effects: {
        ambient_occlusion: true,
        soft_shadows: true,
        depth_of_field: true,
        motion_blur: false,
        volumetric_lighting: false,
        reflections: true,
        bloom_glow: true,
        color_grading: true,
        film_grain: false,
        background_audio: false,
        scene_transitions: true,
        lip_sync: true,
      },
    },
  },
  premium_3d_classroom: {
    label: 'Premium 3D Classroom',
    desc: 'High-detail teacher, IK/FK + facial rig, studio lighting, high-res PBR textures.',
    config: {
      preset_id: 'premium_3d_classroom',
      character_style: 'semi_realistic',
      character_quality: 'high_detail',
      rigging_quality: 'advanced_ik',
      texture_quality: 'high_res_pbr',
      lighting_preset: 'studio',
      environment_quality: 'detailed',
      camera_style: 'dynamic',
      animation_quality: 'advanced_cinematic',
      render_quality: '720p',
      custom_width: 1280,
      custom_height: 720,
      fps: 24,
      render_engine: 'eevee',
      language: 'hi',
      low_memory_mode: true,
      effects: {
        ambient_occlusion: true,
        soft_shadows: true,
        depth_of_field: true,
        motion_blur: false,
        volumetric_lighting: false,
        reflections: true,
        bloom_glow: true,
        color_grading: true,
        film_grain: false,
        background_audio: false,
        scene_transitions: true,
        lip_sync: true,
      },
    },
  },
  performance_mode: {
    label: 'Performance Mode',
    desc: 'Optimized low-poly, fast Eevee, simple lighting, 480p for rapid 8 GB RAM previews.',
    config: {
      preset_id: 'performance_mode',
      character_style: 'low_poly',
      character_quality: 'basic',
      rigging_quality: 'basic_armature',
      texture_quality: 'basic',
      lighting_preset: 'natural_daylight',
      environment_quality: 'simple',
      camera_style: 'static',
      animation_quality: 'basic',
      render_quality: '480p',
      custom_width: 854,
      custom_height: 480,
      fps: 24,
      render_engine: 'eevee',
      language: 'hi',
      low_memory_mode: true,
      effects: {
        ambient_occlusion: false,
        soft_shadows: true,
        depth_of_field: false,
        motion_blur: false,
        volumetric_lighting: false,
        reflections: false,
        bloom_glow: false,
        color_grading: false,
        film_grain: false,
        background_audio: false,
        scene_transitions: true,
        lip_sync: true,
      },
    },
  },
  documentary_mode: {
    label: 'Documentary Mode',
    desc: 'Historically detailed environments, natural daylight, documentary camera & subtle film grain.',
    config: {
      preset_id: 'documentary_mode',
      character_style: 'semi_realistic',
      character_quality: 'detailed',
      rigging_quality: 'full_facial',
      texture_quality: 'detailed_pbr',
      lighting_preset: 'natural_daylight',
      environment_quality: 'cinematic',
      camera_style: 'documentary',
      animation_quality: 'detailed_gestures',
      render_quality: '720p',
      custom_width: 1280,
      custom_height: 720,
      fps: 24,
      render_engine: 'eevee',
      language: 'hi',
      low_memory_mode: true,
      effects: {
        ambient_occlusion: true,
        soft_shadows: true,
        depth_of_field: true,
        motion_blur: false,
        volumetric_lighting: false,
        reflections: true,
        bloom_glow: false,
        color_grading: true,
        film_grain: true,
        background_audio: false,
        scene_transitions: true,
        lip_sync: true,
      },
    },
  },
};

const EFFECT_LABELS: [keyof RenderEffectsConfig, string][] = [
  ['ambient_occlusion', 'Ambient Occlusion (PBR Crevices)'],
  ['soft_shadows', 'Soft Shadows'],
  ['depth_of_field', 'Depth of Field (DOF)'],
  ['motion_blur', 'Motion Blur (Heavy on CPU)'],
  ['volumetric_lighting', 'Volumetric Lighting (Heavy)'],
  ['reflections', 'Raytraced Reflections'],
  ['bloom_glow', 'Bloom / Emissive Glow'],
  ['color_grading', 'AgX Color Grading'],
  ['film_grain', 'Film Grain (FFmpeg Post)'],
  ['background_audio', 'Background Environment Audio'],
  ['scene_transitions', 'Scene Transition Effects'],
  ['lip_sync', 'Audio RMS Lip Synchronization'],
];

const CHAMPARAN_MEDIA = '/__daroga_media__/INDIAN_NATIONAL_MOVEMENT/FREEDOM_STRUGGLE/CHAMPARAN_SATYAGRAHA_1917';

const selCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1B33] focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white';

export const VisualQualityPanel: React.FC = () => {
  const [cfg, setCfg] = useState<VisualQualityConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...PRESETS.cinematic_history.config, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return PRESETS.cinematic_history.config;
  });
  const [previewScene, setPreviewScene] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore quota errors
    }
  }, [cfg]);

  const applyPreset = (id: string) => {
    setCfg({ ...PRESETS[id].config, language: cfg.language });
  };

  const setField = <K extends keyof VisualQualityConfig>(k: K, v: VisualQualityConfig[K]) => {
    setCfg((prev) => ({ ...prev, [k]: v }));
  };

  const toggleEffect = (k: keyof RenderEffectsConfig) => {
    setCfg((prev) => ({ ...prev, effects: { ...prev.effects, [k]: !prev.effects[k] } }));
  };

  const downloadSettingsJson = () => {
    const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'render_settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const cliCmd = `python ai-class-factory/app.py --blender-3d-lesson --preset ${cfg.preset_id} --settings-json render_settings.json`;
  const sceneCmd = `python ai-class-factory/render_champaran_3d.py --scene ${previewScene} --settings-json render_settings.json --force-rerender`;

  const copyCli = () => {
    navigator.clipboard?.writeText(cliCmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="space-y-5">
      {/* Header + One-Click Presets */}
      <div className="pz-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              <Sliders className="h-3.5 w-3.5" /> 3D Visual Quality & Rendering Settings
            </div>
            <h3 className="mt-1 text-base font-extrabold text-[#0F2547] dark:text-white">
              Blender 5.3.1 Production Controls (Saved per Job)
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadSettingsJson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-700"
            >
              <Download className="h-3.5 w-3.5" /> Export render_settings.json
            </button>
            <button
              type="button"
              onClick={() => applyPreset('cinematic_history')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-violet-400 dark:border-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
            </button>
          </div>
        </div>

        {/* 5 One-Click Presets */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(PRESETS).map(([id, p]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className={`rounded-xl border p-3 text-left transition ${
                cfg.preset_id === id
                  ? 'border-violet-600 bg-violet-50 ring-1 ring-violet-500 dark:bg-violet-950/40'
                  : 'border-slate-200 bg-white hover:border-violet-300 dark:border-slate-800 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F2547] dark:text-white">
                <Layers className="h-3.5 w-3.5 text-violet-600" /> {p.label}
              </div>
              <p className="mt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400">{p.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Sections A–K: Dropdowns & Controls */}
      <div className="pz-card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>A. Character Style</span>
          <select value={cfg.character_style} onChange={(e) => setField('character_style', e.target.value)} className={selCls}>
            <option value="realistic_3d">Realistic 3D</option>
            <option value="stylized_3d">High-Quality Stylized 3D</option>
            <option value="cartoon_3d">Cartoon Educational 3D</option>
            <option value="semi_realistic">Semi-Realistic Cinematic 3D</option>
            <option value="low_poly">Low-Poly Educational 3D</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>B. Character Quality</span>
          <select value={cfg.character_quality} onChange={(e) => setField('character_quality', e.target.value)} className={selCls}>
            <option value="basic">Basic</option>
            <option value="standard">Standard</option>
            <option value="detailed">Detailed</option>
            <option value="high_detail">High Detail</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>C. Rigging Quality (Armature)</span>
          <select value={cfg.rigging_quality} onChange={(e) => setField('rigging_quality', e.target.value)} className={selCls}>
            <option value="basic_armature">Basic Armature</option>
            <option value="full_humanoid">Full Humanoid Rig</option>
            <option value="full_facial">Full Rig + Facial Shape Keys</option>
            <option value="advanced_ik">Advanced IK/FK + Fingers + Facial</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>D. Texture Quality (PBR)</span>
          <select value={cfg.texture_quality} onChange={(e) => setField('texture_quality', e.target.value)} className={selCls}>
            <option value="basic">Basic Materials</option>
            <option value="standard_pbr">Standard PBR</option>
            <option value="detailed_pbr">Detailed PBR (AO + Bump)</option>
            <option value="high_res_pbr">High-Resolution PBR</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>E. Lighting Preset</span>
          <select value={cfg.lighting_preset} onChange={(e) => setField('lighting_preset', e.target.value)} className={selCls}>
            <option value="studio">Studio Lighting (3-Point)</option>
            <option value="cinematic">Cinematic Lighting</option>
            <option value="natural_daylight">Natural Daylight</option>
            <option value="historical_sunset">Historical Sunset</option>
            <option value="dramatic">Dramatic Lighting</option>
            <option value="educational_classroom">Educational Classroom Lighting</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>F. Environment Quality</span>
          <select value={cfg.environment_quality} onChange={(e) => setField('environment_quality', e.target.value)} className={selCls}>
            <option value="simple">Simple</option>
            <option value="standard">Standard</option>
            <option value="detailed">Detailed</option>
            <option value="cinematic">Cinematic</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>G. Camera Style</span>
          <select value={cfg.camera_style} onChange={(e) => setField('camera_style', e.target.value)} className={selCls}>
            <option value="static">Static Educational Camera</option>
            <option value="dynamic">Dynamic Educational Camera</option>
            <option value="cinematic">Cinematic Camera (Curved Dolly)</option>
            <option value="documentary">Documentary Camera</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>H. Animation Quality</span>
          <select value={cfg.animation_quality} onChange={(e) => setField('animation_quality', e.target.value)} className={selCls}>
            <option value="basic">Basic Movements</option>
            <option value="smooth">Smooth Character Animation</option>
            <option value="detailed_gestures">Detailed Character Gestures</option>
            <option value="advanced_cinematic">Advanced Cinematic Animation</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>I. Render Quality</span>
          <select value={cfg.render_quality} onChange={(e) => setField('render_quality', e.target.value)} className={selCls}>
            <option value="480p">Preview (480p)</option>
            <option value="720p">Standard (720p — i5 Recommended)</option>
            <option value="1080p">High (1080p)</option>
            <option value="custom">Custom Resolution</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>J. Frame Rate</span>
          <select value={cfg.fps} onChange={(e) => setField('fps', Number(e.target.value))} className={selCls}>
            <option value={24}>24 FPS (Cinematic)</option>
            <option value={25}>25 FPS (PAL)</option>
            <option value={30}>30 FPS (Smooth)</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>K. Render Engine</span>
          <select value={cfg.render_engine} onChange={(e) => setField('render_engine', e.target.value)} className={selCls}>
            <option value="eevee">BLENDER_EEVEE (Fast CPU Default)</option>
            <option value="cycles">CYCLES (CPU Raytraced — Slow)</option>
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Primary Narration Language</span>
          <select value={cfg.language} onChange={(e) => setField('language', e.target.value as 'hi' | 'en')} className={selCls}>
            <option value="hi">Hindi (Devanagari)</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>

      {/* Section L: Additional Effects Checkboxes + CLI */}
      <div className="pz-card space-y-4 p-5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          L. Additional Visual & Rendering Effects
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {EFFECT_LABELS.map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-violet-300 dark:border-slate-800 dark:text-slate-200"
            >
              <input
                type="checkbox"
                checked={cfg.effects[key]}
                onChange={() => toggleEffect(key)}
                className="h-3.5 w-3.5 accent-violet-600"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-3 font-mono text-[11px] text-emerald-300">
          <span className="break-all">{cliCmd}</span>
          <button
            type="button"
            onClick={copyCli}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/20"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Visual Comparison: Before (Basic v1) vs After (Cinematic v2) */}
      {import.meta.env.DEV && (
        <div className="pz-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              <Eye className="h-4 w-4" /> Local Scene Preview & Before/After Comparison (Dev Preview)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPreviewScene(n)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    previewScene === n ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  Scene {n}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                Before: Basic v1 Geometry
              </div>
              <img
                src={`${CHAMPARAN_MEDIA}/_v1_compare/preview_scene_0${previewScene}.png`}
                alt={`Scene ${previewScene} basic v1`}
                className="aspect-video w-full bg-slate-950 object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-violet-300 dark:border-violet-800">
              <div className="bg-violet-50 px-3 py-1.5 text-[11px] font-bold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                After: Cinematic v2 (Armature Rig + PBR + AgX 3-Point)
              </div>
              <img
                src={`${CHAMPARAN_MEDIA}/_3d_cinematic_v2/3d_scenes/preview_scene_0${previewScene}.png`}
                alt={`Scene ${previewScene} cinematic v2`}
                className="aspect-video w-full bg-slate-950 object-cover"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-100 px-3 py-2 font-mono text-[10px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
            Re-render Scene {previewScene} only: {sceneCmd}
          </div>
        </div>
      )}
    </div>
  );
};
