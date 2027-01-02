import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clapperboard, Copy, Film, RefreshCw, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'pz_universal_studio_v1';

interface StudioConfig {
  exam: 'BIHAR_DAROGA' | 'BPSC';
  subject: string;
  chapter: string;
  topic: string;
  targetAudience: string;
  educationLevel: string;
  durationSec: number;
  aspectRatio: '16:9' | '9:16' | '1:1';
  language: 'both' | 'hi' | 'en';
  narrationType: 'voiceover' | 'text_only' | 'both';
  visualStyle: string;
  quality: '480p' | '720p' | '1080p';
  fps: 24 | 30;
  selectedScene: number;
}

const DEFAULT_CFG: StudioConfig = {
  exam: 'BIHAR_DAROGA',
  subject: 'History',
  chapter: 'Freedom Struggle',
  topic: 'Champaran Satyagraha (1917)',
  targetAudience: 'Competitive examination aspirants',
  educationLevel: 'beginner_to_intermediate',
  durationSec: 180,
  aspectRatio: '16:9',
  language: 'both',
  narrationType: 'voiceover',
  visualStyle: 'cinematic_historical_documentary',
  quality: '720p',
  fps: 24,
  selectedScene: 1,
};

const VISUAL_STYLES: [string, string][] = [
  ['editorial_collage', 'Editorial Collage Motion Graphics (Higgsfield Style)'],
  ['cinematic_historical_documentary', 'Cinematic Historical Documentary (2.5D Default for History)'],
  ['semi_realistic_2_5d', 'Semi-Realistic 2.5D Animation'],
  ['painterly_historical', 'Painterly Historical Animation'],
  ['premium_3d', 'Premium 3D Animation (Blender)'],
  ['3d_explainer', '3D Educational Explainer'],
  ['2d_motion_graphics', '2D Motion Graphics (Manim + SVG)'],
  ['animated_maps_timelines', 'Animated Maps & Timelines'],
  ['whiteboard', 'Whiteboard Animation'],
];

const WORKFLOW_STEPS = [
  '1. Select topic',
  '2. Generate script (A–G)',
  '3. Review & edit script',
  '4. Generate storyboard',
  '5. Approve storyboard',
  '6. Generate visual assets',
  '7. Preview scenes',
  '8. Generate narration',
  '9. Render animations',
  '10. Compose final video',
  '11. Generate subtitles',
  '12. Generate PDF notes',
  '13. Run QC inspection',
  '14. Approve / reject',
  '15. Publish to classroom',
];

const CHAMPARAN_DOC_MEDIA =
  '/__daroga_media__/INDIAN_NATIONAL_MOVEMENT/FREEDOM_STRUGGLE/CHAMPARAN_SATYAGRAHA_1917';

const selCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1B33] focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white';

export const VideoProductionWorkspace: React.FC = () => {
  const [cfg, setCfg] = useState<StudioConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_CFG, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_CFG;
  });
  const [copiedCmd, setCopiedCmd] = useState<string>('');
  const [previewLang, setPreviewLang] = useState<'hi' | 'en'>('hi');
  const [previewEdition, setPreviewEdition] = useState<'editorial' | 'doc'>('editorial');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  }, [cfg]);

  const setField = <K extends keyof StudioConfig>(k: K, v: StudioConfig[K]) => {
    setCfg((prev) => {
      const next = { ...prev, [k]: v };
      if (k === 'subject' && typeof v === 'string') {
        const s = v.toLowerCase();
        if (s.includes('history')) next.visualStyle = 'cinematic_historical_documentary';
        else if (s.includes('math') || s.includes('econom') || s.includes('polity')) next.visualStyle = '2d_motion_graphics';
        else if (s.includes('geo')) next.visualStyle = 'animated_maps_timelines';
        else if (s.includes('science') || s.includes('phys') || s.includes('chem') || s.includes('bio')) next.visualStyle = '3d_explainer';
      }
      return next;
    });
  };

  const baseCmd = `C:\\Users\\chait\\anaconda3\\python.exe ai-class-factory/universal_factory/pipeline.py --style ${cfg.visualStyle} --aspect ${cfg.aspectRatio} --quality ${cfg.quality} --lang ${cfg.language} --fps ${cfg.fps}`;

  const copy = (cmd: string, key: string) => {
    navigator.clipboard?.writeText(cmd).then(() => {
      setCopiedCmd(key);
      setTimeout(() => setCopiedCmd(''), 1500);
    });
  };

  return (
    <div className="pz-card space-y-5 border-violet-200 p-5 dark:border-violet-900/60">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
            <Clapperboard className="h-3 w-3" /> Universal Master Prompt Studio (12-Stage Workflow)
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-[#0F2547] dark:text-white">
            AI Video Production Workspace
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Layered 2.5D Historical Documentary (SVG + CairoSVG + OpenCV) + Manim 0.22.1 + Edge TTS + Whisper + FFmpeg + Blender 5.3.1
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
          Free Local Editorial Collage Active (₹0 Credits) • Higgsfield CLI v1.2.5 Optional
        </span>
      </div>

      {/* Step 1 Input Form */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Examination</span>
          <select value={cfg.exam} onChange={(e) => setField('exam', e.target.value as 'BIHAR_DAROGA' | 'BPSC')} className={selCls}>
            <option value="BIHAR_DAROGA">BIHAR_DAROGA</option>
            <option value="BPSC">BPSC</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Subject</span>
          <select value={cfg.subject} onChange={(e) => setField('subject', e.target.value)} className={selCls}>
            <option>History</option>
            <option>Bihar History</option>
            <option>Geography</option>
            <option>Indian Polity</option>
            <option>Indian Economy</option>
            <option>General Science</option>
            <option>Mathematics</option>
            <option>Reasoning</option>
            <option>General Hindi</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Chapter</span>
          <input value={cfg.chapter} onChange={(e) => setField('chapter', e.target.value)} className={selCls} />
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Topic</span>
          <input value={cfg.topic} onChange={(e) => setField('topic', e.target.value)} className={selCls} />
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Target Audience</span>
          <select value={cfg.targetAudience} onChange={(e) => setField('targetAudience', e.target.value)} className={selCls}>
            <option>Competitive examination aspirants</option>
            <option>School students</option>
            <option>College students</option>
            <option>General audience</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Education Level</span>
          <select value={cfg.educationLevel} onChange={(e) => setField('educationLevel', e.target.value)} className={selCls}>
            <option value="beginner_to_intermediate">Beginner to Intermediate</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Aspect Ratio</span>
          <select value={cfg.aspectRatio} onChange={(e) => setField('aspectRatio', e.target.value as '16:9' | '9:16' | '1:1')} className={selCls}>
            <option value="16:9">16:9 Landscape</option>
            <option value="9:16">9:16 Vertical</option>
            <option value="1:1">1:1 Square</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Rendering Quality</span>
          <select value={cfg.quality} onChange={(e) => setField('quality', e.target.value as '480p' | '720p' | '1080p')} className={selCls}>
            <option value="480p">480p Preview</option>
            <option value="720p">720p Standard (Default)</option>
            <option value="1080p">1080p Full HD</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 sm:col-span-2">
          <span>Visual Style Engine</span>
          <select value={cfg.visualStyle} onChange={(e) => setField('visualStyle', e.target.value)} className={selCls}>
            {VISUAL_STYLES.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Language</span>
          <select value={cfg.language} onChange={(e) => setField('language', e.target.value as 'both' | 'hi' | 'en')} className={selCls}>
            <option value="both">Hindi + English</option>
            <option value="hi">Hindi (Devanagari)</option>
            <option value="en">English</option>
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>Narration Type</span>
          <select value={cfg.narrationType} onChange={(e) => setField('narrationType', e.target.value as 'voiceover' | 'text_only' | 'both')} className={selCls}>
            <option value="voiceover">Voiceover (Edge TTS)</option>
            <option value="text_only">Text Only</option>
            <option value="both">Both Voiceover & Text</option>
          </select>
        </label>
      </div>

      {/* 15-Stage Workflow Progress Tracker */}
      <div className="space-y-2">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          15-Step Universal Production Workflow (Champaran 1917 Milestone)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {WORKFLOW_STEPS.map((st, idx) => (
            <span
              key={st}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                idx < 13
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
              }`}
            >
              {idx < 13 ? <CheckCircle2 className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
              {st}
            </span>
          ))}
        </div>
      </div>

      {/* Independent Regenerate Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          ['script', 'Regenerate Script', `${baseCmd} --stage script`],
          ['storyboard', 'Regenerate Storyboard', `${baseCmd} --stage storyboard`],
          [`scene:${cfg.selectedScene}`, `Regenerate Scene ${cfg.selectedScene}`, `${baseCmd} --stage scene:${cfg.selectedScene}`],
          ['preview', 'Render Short Preview', `${baseCmd} --preview`],
          ['video', 'Render Full Documentary', baseCmd],
        ].map(([key, label, cmd]) => (
          <button
            key={key}
            type="button"
            onClick={() => copy(cmd, key)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-[11px] font-bold text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200"
          >
            {copiedCmd === key ? <Check className="h-3 w-3 text-emerald-600" /> : <RefreshCw className="h-3 w-3" />}
            {copiedCmd === key ? 'Command Copied!' : label}
          </button>
        ))}
        <select
          value={cfg.selectedScene}
          onChange={(e) => setField('selectedScene', Number(e.target.value))}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>Scene {n}</option>
          ))}
        </select>
      </div>

      {/* Main CLI command box */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-3 font-mono text-[11px] text-emerald-300">
        <span className="break-all">{baseCmd}</span>
        <button
          type="button"
          onClick={() => copy(baseCmd, 'main')}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/20"
        >
          {copiedCmd === 'main' ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
          {copiedCmd === 'main' ? 'Copied' : 'Copy'}
        </button>
      </div>

      {/* Local Dev Documentary Preview */}
      {import.meta.env.DEV && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F2547] dark:text-white">
              <Film className="h-4 w-4 text-violet-600" />
              {previewEdition === 'editorial'
                ? 'Champaran Editorial Collage Preview (FREE Local Paper Style)'
                : 'Champaran Documentary Preview (2.5D + Manim)'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {([
                ['editorial', 'Editorial Collage (Free)'],
                ['doc', '2.5D Documentary'],
              ] as const).map(([ed, label]) => (
                <button
                  key={ed}
                  type="button"
                  onClick={() => setPreviewEdition(ed)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    previewEdition === ed ? 'bg-[#C84B31] text-white' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
              {(['hi', 'en'] as const).map((lg) => (
                <button
                  key={lg}
                  type="button"
                  onClick={() => setPreviewLang(lg)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    previewLang === lg ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lg === 'hi' ? 'Hindi' : 'English'}
                </button>
              ))}
            </div>
          </div>
          <video
            key={`${previewEdition}-${previewLang}`}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full rounded-xl bg-black"
          >
            <source src={`${CHAMPARAN_DOC_MEDIA}/video-${previewLang}-${previewEdition}-720p.mp4`} type="video/mp4" />
            <track kind="subtitles" src={`${CHAMPARAN_DOC_MEDIA}/subtitles-${previewLang}.vtt`} srcLang={previewLang} label={previewLang === 'hi' ? 'Hindi' : 'English'} default />
          </video>
        </div>
      )}
    </div>
  );
};
