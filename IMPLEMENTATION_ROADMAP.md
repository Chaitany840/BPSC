# Multi-Exam Implementation Roadmap

| Phase | Scope | Status |
|---|---|---|
| **Phase 1** | Repository audit, toolchain check (`Python 3.11.9`, `FFmpeg 9.0.2`, `Whisper`, `Edge TTS`, `Blender 5.3`), branch `feat/bihar-daroga-academy`, 6 docs, Supabase SQL + RLS migration | **COMPLETED** |
| **Phase 2** | Dual-exam cards (`ExamSwitchCards`), Sidebar Exam Switcher, `/bpsc/*` aliases, `/daroga/*` routes (all existing BPSC routes preserved) | **COMPLETED** |
| **Phase 3** | Verified BPSSC SI syllabus (9 subjects, 19 topics — official vs supplementary), Daroga Dashboard (`pz_daroga_state_v1` isolated storage) | **COMPLETED** |
| **Phase 4** | 40 original bilingual Daroga MCQs (`DAR-001`–`DAR-040`), PYQ metadata (2021–2025, zero fabricated PYQs), Mock Test engine (`+2 / -0.2`) | **COMPLETED** |
| **Phase 5** | Modular `ai-class-factory/` (17 Python files, verified `--check-env`), Daroga AI Classroom UI, server `/api/ai/teacher` + `/api/ai/lessons` + `Lesson` model | **COMPLETED (live Gemini/R2 upload awaiting credentials)** |
| **Phase 6** | Physical Prep module (`/daroga/physical` — verified PST/PET + personal trial tracker) & Daroga Analytics (`/daroga/analytics`) | **COMPLETED** |
| **Phase 7** | Admin lesson creation/approval backend APIs (`POST /api/ai/lessons`, `PATCH /api/ai/lessons/:id/approve`) ready; full Admin UI Studio panel can be expanded next | **BACKEND READY / UI EXPANSION PENDING** |
| **Phase 8** | `typecheck` (0 errors), `vite build` (pass), `node --check` (27/27), `py_compile` (17/17), Daroga bank audit (0 errors), BPSC regression tests (16/16 passed) | **COMPLETED** |
| **Phase 9** | Push feature branch `feat/bihar-daroga-academy` for preview review — **awaiting explicit user approval before merging to `main` / production** | **AWAITING APPROVAL** |
