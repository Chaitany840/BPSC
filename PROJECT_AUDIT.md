# BPSC PrepZone — Existing Project Audit

**Audit Date:** 2027-01-01  
**Branch:** `feat/bihar-daroga-academy` (branched safely from `main` @ `780e12e`)  
**Production URL (untouched):** https://bpsc-eta.vercel.app  
**Repository:** https://github.com/Chaitany840/BPSC

## 1. Repository & Stack Summary
- **Frontend:** React 19.1, Vite 6.3, TypeScript 5.8, Tailwind CSS v4.1, React Router v7.5 (`BrowserRouter`), Recharts 2.15, Lucide React, Axios, React Hook Form, Zod 3.24.
- **Mobile:** Capacitor `9.2.1` (`com.bpscprepzone.app` / `BPSC PrepZone`), Android CI via `.github/workflows/android-apk.yml` publishing direct APK releases to GitHub Releases (`android-latest`).
- **Existing Backend (`server/`):** Node.js ESM, Express `5.1`, Mongoose `8.24` (MongoDB Atlas URI expected in `server/.env`), JWT (`HS256` + `tokenVersion` revocation), `bcryptjs` (12 rounds), `helmet`, `cors`, `express-rate-limit`, `multer`, `csv-parse`, `zod`.
- **Supabase Status:** **Not present** in the existing repository. An additive, non-destructive PostgreSQL + RLS migration (`supabase/migrations/001_multi_exam_daroga.sql`) is provided so the project can optionally adopt Supabase without breaking the existing Express + MongoDB backend or browser-local mode.
- **Deployment:** Vercel static SPA (`vercel.json` with SPA rewrites + strict CSP & security headers).

## 2. Verified Local AI Video Toolchain (Windows 11)
| Tool | Status | Detected Location / Version |
|---|---|---|
| Python | **INSTALLED** | `Python 3.11.9` (`C:\Users\chait\AppData\Local\Programs\Python\Python311\python.exe`) |
| FFmpeg / FFprobe | **INSTALLED** | `ffmpeg 9.0.2-full_build` (WinGet Gyan build) |
| OpenAI Whisper | **INSTALLED** | `whisper.exe` (`Python311\Scripts\whisper.exe`) |
| Edge TTS | **INSTALLED** | `edge-tts.exe` (`Python311\Scripts\edge-tts.exe`) |
| Blender | **INSTALLED** | `Blender 5.3` (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` — auto-detected by `ai-class-factory/blender/render_manager.py`) |

## 3. Existing BPSC Data Integrity (Must Preserve)
- **Subjects:** 12 (`25 sections`, `63 chapters`, `411 unique topics` — 100% topic coverage)
- **Question Bank:** **601 bilingual (EN + HI Devanagari) MCQs**, zero duplicates, zero fabricated official PYQs (`original`: 408, `model`: 193, `verified_pyq`: 0).
- **PYQ Metadata:** 68th–71st BPSC Prelims verified pattern metadata (`src/data/pyqs.ts`).
- **Tests:** `npm test` — 16/16 passing (`src/__tests__/core.test.ts` & `components.test.tsx`).
- **Security Audit Score:** `78 / 100` (`SECURITY_AUDIT_REPORT.md`).

## 4. Compatibility Decisions
1. **No destructive migration:** All existing BPSC routes (`/`, `/subjects/*`, `/practice`, `/pyqs`, `/mock-tests/*`, `/analytics`, `/bookmarks`, `/revision`, `/daily-practice`, `/recommendations`, `/current-affairs`, `/profile`, `/history`, `/roadmap`, `/admin`, `/login`, `/register`, `/forgot-password`) remain intact.
2. **Exam isolation:** Added `examId: 'BPSC' | 'BIHAR_DAROGA'` separation across frontend storage (`pz_user_state_v1` vs `pz_daroga_state_v1`), routes (`/bpsc/*` & `/daroga/*`), backend AI teacher endpoint (`/api/ai/teacher`), Mongoose models, and Supabase RLS schema.
3. **Database neutrality:** Existing Express/MongoDB backend is preserved; additive MongoDB fields (`examId`) + additive Supabase SQL migration (`supabase/migrations/001_multi_exam_daroga.sql`) are both delivered.
4. **Hardware profile:** `ai-class-factory` defaults to CPU-only execution, Whisper `tiny`/`base`, 720p H.264/AAC MP4 output, sequential processing, and automatic temp-file cleanup for Intel Core i5-1235U / 8 GB RAM laptops.
