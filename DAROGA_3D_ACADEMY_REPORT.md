# Bihar Daroga Academy + 3D AI Teaching System — Implementation Report

**Branch:** `feat/daroga-3d-academy` (backup created at `backup/pre-3d-daroga` → `main` @ `6e8a3c4`)  
**Production Deployment:** **Not deployed to production** (per your instruction — preview/review first before any production push).  
**BPSC PrepZone Preservation:** Zero existing BPSC routes, questions (601), scoring logic, or authentication flows were altered or deleted.

---

## 1. Files Created
- **Frontend:**
  - `src/pages/daroga/DarogaBookmarksPage.tsx` — Isolated Daroga Bookmarks & Incorrect Question Revision Queue.
- **Blender 5.3.1 3D AI Animation Factory (`ai-class-factory/`):**
  - `ai-class-factory/blender/textures.py` — High-res Pillow texture engine (`Nirmala.ttc` Unicode Hindi/English smartboards, India–Bihar–Champaran map, Tinkathia `3/20` diagram, timeline monolith cards).
  - `ai-class-factory/blender/audio_sync.py` — Real per-frame RMS loudness lip-sync envelope extractor via FFmpeg raw PCM (`narration-hi/en.mp3` → `lipsync_env.json`).
  - `ai-class-factory/blender/champaran_3d_script.py` — Complete 6-scene Blender 5.3.1 generator: Virtual Classroom + articulated **"Acharya AI"** 3D teacher (audio-driven lip-sync, pointer gestures, breathing), 3D India→Bihar→Champaran relief map + animated Lucknow→Champaran journey arc, 1917 Champaran indigo village + Tinkathia `3/20` field strip, animated farmers + colonial planter factory bungalow, respectful 3D Mahatma Gandhi figure + 4 rising 1916–1918 timeline pillars, and exam recap.
  - `ai-class-factory/blender/subject_3d_library.py` — Reusable subject-specific 3D clips (`geography`, `physics`, `chemistry`, `biology`, `mathematics`, `reasoning`).
  - `ai-class-factory/blender/assemble_3d_lesson.py` — FFmpeg retime/mux pipeline stitching the 6 rendered 3D H.264 scenes with Hindi & English Edge TTS audio + Whisper subtitles (`mov_text`, `+faststart`).
  - `ai-class-factory/render_champaran_3d.py` — Standalone CPU-friendly runner producing `video-hi-3d-720p/480p.mp4`, `video-en-3d-720p/480p.mp4`, thumbnails, and `manifest-3d.json`.

## 2. Files Modified
- `src/types/daroga.ts` — Added `DarogaLessonScene`, `LessonProgressEntry`, bilingual 3D/480p/720p/subtitle/PDF URLs, source/verification metadata, and `lessonProgress` map.
- `src/context/DarogaContext.tsx` — Added `saveLessonProgress()` for persistent **Resume from Last Position** without auto-marking lessons completed on open.
- `src/App.tsx` — Added `/daroga/physical-preparation` alias and `/daroga/bookmarks` route (preserving every existing BPSC & Daroga route).
- `src/components/Layout.tsx` — Added `Bookmarks & Revision` to the Daroga sidebar.
- `src/data/daroga/lessons.ts` — Wired bilingual media paths via `VITE_MEDIA_BASE_URL` (Cloudflare R2 prod) or dev-only `/__daroga_media__/` preview, with 6 scene chapters and verification metadata.
- `src/pages/daroga/DarogaClassroomPage.tsx` — Upgraded to full Classroom Video Player (play/pause, speed `0.75x–2x`, volume, fullscreen, HI/EN switch, `720p`/`480p` quality switch, subtitles toggle, resume from last position, 3D scene chapter jump buttons, HI/EN detailed + revision PDF downloads, related MCQs link, explicit Mark Completed, Prev/Next lesson, context-aware AI Teacher).
- `src/pages/daroga/DarogaDashboardPage.tsx` — Added live **Recommended Next Lesson**, **Recently Watched Classes**, and **Revision Reminders** cards (100% real state, zero hardcoded demo stats).
- `src/pages/AdminDashboardPage.tsx` — Added **AI 3D Lessons** tab wired to existing `GET /api/ai/lessons` + `PATCH /api/ai/lessons/:id/approve` RBAC routes and CLI generation commands.
- `vite.config.ts` — Added dev-only (`apply: 'serve'`) `darogaLocalMediaPlugin` serving `ai-class-factory/exports/BIHAR_DAROGA/` at `/__daroga_media__/` with path-traversal protection and HTTP `206` MP4 byte-range streaming (zero media bloat in `dist/`).
- `ai-class-factory/blender/render_manager.py`, `ai-class-factory/blender/scene_generator.py`, `ai-class-factory/app.py` — Integrated `--blender-3d-lesson` & `--subject-3d` and Blender 5.3.1 compatibility (`media_type='VIDEO'` / PNG-sequence-to-FFmpeg).
- `ai-class-factory/.env.example` — Documented `VITE_MEDIA_BASE_URL`.

## 3. Existing Components Reused
- `Layout`, `AuthProvider`, `AppProvider`, `DarogaProvider`, `AdminRoute`, `ErrorBoundary`, `AdminDashboardPage`, `api` Axios client, `safePercent`, and existing Champaran Edge TTS audio, Whisper subtitles, and verified Unicode PDFs (`notes-hi/en.pdf`, `revision-hi/en.pdf`).

## 4. Database Migrations & Environment Variables
- **No new destructive DB migration required:** Existing `supabase/migrations/001_multi_exam_daroga.sql` (18 RLS tables) and MongoDB `Lesson` model already isolate `BPSC` vs `BIHAR_DAROGA`.
- **New Optional Frontend Env Var (Root `.env` for production R2 playback):**
  - `VITE_MEDIA_BASE_URL` — Public Cloudflare R2 HTTPS base URL pointing at uploaded `BIHAR_DAROGA/` assets.
- **Existing Backend/Factory Env Vars (never committed):** `GEMINI_API_KEY`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

## 5. Verification & Rendered Demo Artifacts
- **`npx tsc --noEmit`:** PASS (`0` errors)
- **`npm test` (Vitest):** PASS (`2/2` files, `16/16` tests — BPSC + UI behavior intact)
- **`npm run build` (`tsc -b && vite build`):** PASS (`0` errors, lean lazy-loaded chunks, zero videos/PDFs bundled into `dist/`)
- **Blender 5.3.1 Real 3D Render (`Champaran Satyagraha 1917`):**
  - `video-hi-3d-720p.mp4` (`10.42 MB`, `189.4s`, H.264/AAC + `mov_text` subtitles) + `video-hi-3d-480p.mp4`
  - `video-en-3d-720p.mp4` (`6.75 MB`, `121.2s`, H.264/AAC + `mov_text` subtitles) + `video-en-3d-480p.mp4`
  - `thumbnail-hi-3d.jpg`, `thumbnail-en-3d.jpg`, `manifest-3d.json`, and 6 `preview_scene_0X.png` keyframes inspected visually.
  - Visual QA fixes applied after inspecting all 6 keyframes: smooth shading on spheres/cylinders, fixed bookshelf books depth, shifted Acharya AI clear of smartboard text, replaced missing arrow glyph `→` with `>` on India map, and scaled timeline pillar rise keyframes proportionally to `FRAMES` so all 4 pillars (`1916`, `APR 1917`, `JUN 1917`, `1918`) animate cleanly in sequence.
  - Existing verified PDFs preserved: `notes-hi.pdf`, `notes-en.pdf`, `revision-hi.pdf`, `revision-en.pdf`.

## 6. Remaining Limitations / Manual Steps
1. **Cloudflare R2 Upload:** Configure R2 credentials in `ai-class-factory/.env`, approve reviewed lessons, upload media, and set `VITE_MEDIA_BASE_URL` for live cloud playback on Vercel.
2. **Production Database / Backend:** Connect MongoDB Atlas or Supabase credentials (`server/.env`) to persist live multi-user progress, AI Teacher Gemini responses, and DB-backed admin approvals across devices.
3. **3D Fidelity Scaling:** Rendered CPU-friendly stylized low-poly Eevee (`BLENDER_EEVEE`) tuned for Intel i5-1235U / 8 GB RAM (no GPU required). Higher frame counts (`--frames 96 --samples 12 --force-rerender`) can be run anytime if desired.
4. **Security Cleanup:** Rotate the Gemini API key shared earlier in chat via Google AI Studio.
