# Universal Master Prompt Integration Report — Bihar Daroga Academy AI Video Factory

**Date:** January 2, 2027
**Branch:** `feat/daroga-3d-academy` (Vercel production `main` @ `6e8a3c4` remains **untouched** pending approval)
**Source Methodology:** `Universal_Master_Prompt_AI_Educational_Motion_Graphics.pdf` (12-step / 7-phase educational video workflow)

---

## 1. Existing Systems Reused (Preserved Without Breaking Changes)

- **BPSC PrepZone core platform:** All 12 subjects, 601 bilingual MCQs, routes, authentication, scoring, and production deployment remain untouched.
- **Bihar Daroga Academy (`/daroga/classroom`):** Existing 48/48 lesson catalog (`src/data/daroga/lessons.ts`), custom video player, bookmarks, dashboard insights, and dev byte-range streaming proxy (`/__daroga_media__/`) preserved.
- **Existing AI Class Factory assets:** Reused Champaran Satyagraha (1917) Edge TTS narration (`narration-hi.mp3`, `narration-en.mp3`), OpenAI Whisper subtitles (`subtitles-hi/en.srt`, `.vtt`), Unicode PDFs (`notes-hi/en.pdf`, `revision-hi/en.pdf`), and Blender 5.3.1 3D outputs (`video-hi/en-3d-720p.mp4`).
- **Existing Admin panel:** Mounted the new workspace directly inside the `AI 3D Lessons` tab of `AdminDashboardPage.tsx` above `VisualQualityPanel.tsx`.

---

## 2. Installed Motion Graphics Toolchain

Installed into **Anaconda Python (`C:\Users\chait\anaconda3\python.exe`)**:
- `manim 0.22.1` (used for real vector animated historical timeline in Scene 8)
- `svgwrite 1.4.3`
- `cairosvg 2.9.1` (rasterizes layered SVG scenes to RGBA planes for 2.5D parallax)

Already present and reused:
- `FFmpeg 9.0.2` / `ffprobe`
- `Blender 5.3.1`
- `OpenCV (cv2)`, `Pillow`, `NumPy`, `SciPy`, `Edge TTS`, `OpenAI Whisper`

> **Environment Note:** On this machine, PowerShell defaults to Anaconda Python (which has `manim`, `svgwrite`, and `cairosvg`), whereas the restricted sandbox resolves `python` to Python 3.11.9 without those packages. Run `universal_factory/pipeline.py` with `C:\Users\chait\anaconda3\python.exe`.

---

## 3. New & Modified Files

### New Backend/Production Pipeline (`ai-class-factory/universal_factory/`)
| File | Purpose |
| --- | --- |
| `__init__.py` | Package entry point |
| `spec.py` | Step 1 `ProductionSpec`, Step 6 `DesignSystem`, all 8 `VISUAL_STYLES`, subject→style auto-recommendation, and honest `check_external_i2v_status()` |
| `stages.py` | Step 2 verified research (`established_fact` vs `artistic_reconstructions`), Step 3 A–G bilingual script (HI & EN), Step 4 editable 10-scene storyboard (`storyboard_universal.json`), and Champaran practice MCQs (`mcqs_champaran.json`) |
| `manim_scenes.py` | Real **Manim 0.22.1** animated chronological timeline (`DEC 1916 → APR 1917 → JUN 1917 → 1918`) with `tempfile.mkdtemp` Windows MAX_PATH workaround |
| `motion_graphics_25d.py` | Layered SVG + CairoSVG + OpenCV multi-plane 2.5D parallax renderer, atmospheric dust motes, Unicode Devanagari/English Pillow typography, and vector-drawn emerald check badges (no missing glyphs) |
| `audio_mixer.py` | Synthesizes original royalty-free D-minor/A ambient documentary chord bed (`numpy`) and mixes cleanly under Edge TTS narration with FFmpeg `amix` + `mov_text` subtitles |
| `qc_universal.py` | Automated brightness/contrast frame inspection, `ffprobe` codec/resolution/FPS/audio/subtitle checks, deliverable checklist, `qc_report_universal.json`, and `ATTRIBUTION_AND_APPROACH.md` |
| `pipeline.py` | 7-phase CLI orchestrator (`--style`, `--aspect`, `--quality`, `--lang`, `--fps`, `--preview`, `--stage`, `--reuse-scenes`, `--kling-status`, `--no-ambient`) |

### Frontend Admin UI
| File | Change |
| --- | --- |
| `src/components/admin/VideoProductionWorkspace.tsx` | New **AI Video Production Workspace** (Step 1 config form, 8 visual styles with auto-default, 15-step workflow tracker, independent regenerate CLI buttons, honest Kling AI status badge, local dev preview player for `video-hi/en-doc-720p.mp4`) |
| `src/pages/AdminDashboardPage.tsx` | Imported and mounted `<VideoProductionWorkspace />` inside the `lessons` tab above `<VisualQualityPanel />` (2-line change) |

---

## 4. Optional External API Keys

| Key | Status | Notes |
| --- | --- | --- |
| `KLING_API_KEY` | **Not configured** | Honestly reported as `not_configured`. Local 2.5D SVG/CairoSVG/OpenCV + Manim + Blender engine is active, and manual artwork imports are supported under `ai-class-factory/assets/documentary_layers/`. |
| `GEMINI_API_KEY` | Optional (existing) | Stored only in gitignored `ai-class-factory/.env`. Rotate any key previously pasted in chat before production launch. |
| `R2_*` | Optional (existing) | Used only when publishing approved assets to Cloudflare R2 via `upload_approved_to_r2.py`. |

---

## 5. Champaran Satyagraha (1917) — Verified Milestone Outputs & QC

Output directory: `ai-class-factory/exports/BIHAR_DAROGA/INDIAN_NATIONAL_MOVEMENT/FREEDOM_STRUGGLE/CHAMPARAN_SATYAGRAHA_1917/`

### Final Rendered Videos (`qc_report_universal.json`)
| Deliverable | Resolution | Codec / FPS | Duration | Audio | Subtitles | Size |
| --- | --- | --- | --- | --- | --- | --- |
| `video-hi-doc-720p.mp4` | `1280×720` | `h264` / `24/1` | `189.4 s` | ✅ (Narration + Ambient) | ✅ (`mov_text`) | `5.47 MB` |
| `video-en-doc-720p.mp4` | `1280×720` | `h264` / `24/1` | `121.2 s` | ✅ (Narration + Ambient) | ✅ (`mov_text`) | `3.99 MB` |

*(Original slide-deck editions `video-hi/en-720p.mp4` and Blender 5.3.1 3D editions `video-hi/en-3d-720p.mp4` are preserved alongside the new documentary editions.)*

### Automated & Visual QC Summary
- **Overall Result:** `passed: true`, `scenes_inspected: 19`, `issues: []` (`0` issues)
- **Deliverables Checked:** `15 / 15` present (`universal_spec.json`, `research_verified.json`, `script_universal_hi.json`, `script_universal_en.json`, `storyboard_universal.json`, `mcqs_champaran.json`, `notes-hi.pdf`, `notes-en.pdf`, `revision-hi.pdf`, `revision-en.pdf`, `subtitles-hi.srt`, `subtitles-en.srt`, `subtitles-hi.vtt`, `subtitles-en.vtt`, `ATTRIBUTION_AND_APPROACH.md`)
- **Visual Fix Verified:** During frame inspection, Scene 10 showed `□` missing-glyph boxes for `✔` in `Nirmala.ttc`. Replaced with vector-drawn emerald check badges (`draw.ellipse` + `draw.line`) in `motion_graphics_25d.py`, added `--reuse-scenes` to `pipeline.py`, re-rendered Scene 10 (`hi` & `en`), visually confirmed `scene_10_hi.png` and `scene_10_en.png` are clean, and re-muxed both final documentary MP4s (`1m10s`).
- **Scene 9 Verified:** Visually inspected `scene_09_hi.png` — crisp Devanagari text, zero missing glyphs.

---

## 6. Known Limitations & Honest Notes

- **Cloud Image-to-Video (Kling AI):** Not connected (`KLING_API_KEY` not configured). No external calls are simulated.
- **Scale-out:** Currently the full 10-scene Universal Documentary pipeline is built and verified on the flagship **Champaran Satyagraha (1917)** lesson. Extending `stages.py` / `motion_graphics_25d.py` to auto-drive all 48 topics via Gemini storyboards is the natural next step.
- **Frontend Playback:** Documentary MP4 previews inside `/admin` (`VideoProductionWorkspace.tsx`) stream via Vite's dev-only `/__daroga_media__/` plugin (`import.meta.env.DEV`). For live production streaming on Vercel, upload approved MP4/PDF/VTT assets to Cloudflare R2.
- **Minor visual quirk (non-blocking):** In Scene 10, the top orange accent bar layer shifts slightly relative to the rounded border box due to multi-plane parallax offset (no text overlap or legibility impact).
- **Production Deployment:** Changes are on `feat/daroga-3d-academy` only; `main` and `https://bpsc-eta.vercel.app` have not been modified.

---

## 7. Local Preview & CLI Commands

```powershell
# Preview in Admin UI (AI 3D Lessons tab)
npm run dev
# Open http://localhost:5173/admin -> "AI 3D Lessons"

# Check external I2V provider status honestly
C:\Users\chait\anaconda3\python.exe ai-class-factory/universal_factory/pipeline.py --kling-status

# Re-render a single scene and re-mux fast using cached clips
C:\Users\chait\anaconda3\python.exe ai-class-factory/universal_factory/pipeline.py --stage scene:10 --lang both --quality 720p --fps 24
C:\Users\chait\anaconda3\python.exe ai-class-factory/universal_factory/pipeline.py --reuse-scenes --lang both --quality 720p --fps 24
```
