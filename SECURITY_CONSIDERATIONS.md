# Security Considerations — Multi-Exam & AI Classroom

## 1. Exam Data Isolation
- Enforce `examId` (`BPSC` | `BIHAR_DAROGA`) on every database query, API route, AI prompt context, and browser storage key (`pz_user_state_v1` vs `pz_daroga_state_v1`).
- Never mix BPSC and Daroga syllabus/question context inside the Gemini AI Teacher endpoint (`/api/ai/teacher`).

## 2. Secret & API Key Protection
- **Never** expose `GEMINI_API_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MONGODB_URI`, or `JWT_SECRET` in frontend `VITE_*` variables or client bundles.
- Gemini calls happen exclusively server-side in `server/src/routes/aiRoutes.js` or locally inside `ai-class-factory/` reading environment variables.
- Cloudflare R2 uploads run strictly from Python admin tooling or authorized backend signed URLs — never from unauthenticated clients.

## 3. AI Content Safety & Editorial Gate
- No AI-generated script, video, or MCQ auto-publishes directly to students.
- Lessons follow explicit state machine: `pending` → `generating_*` → `awaiting_approval` → `published` (or `failed`).
- Uncertain historical/numerical facts are flagged for admin verification.
- Zero fabricated official PYQs (`verified_pyq` reserved only for verified paper imports).

## 4. Supabase RLS & Express RBAC
- Supabase RLS migration (`supabase/migrations/001_multi_exam_daroga.sql`) guarantees:
  - Students read only their own `profiles`, `test_attempts`, `student_answers`, `bookmarks`, `study_progress`, and `ai_sessions`.
  - Students **cannot** modify `role`, official `questions`, `correct_option`, `lessons`, or publish status.
  - Public visitors read only `is_published = true` content.
- Express routes keep `requireAuth`, `requireAdmin`, `HS256` JWT pinning, `tokenVersion` revocation, strict rate limits, and Zod input validation.

## 5. Media & Video Security
- `ai-class-factory` validates FFmpeg inputs/outputs, restricts output paths to configured `exports/`, cleans temporary files after encoding, and refuses to upload broken/zero-byte videos.
- Frontend video player supports HTTPS R2 URLs and safely renders VTT/SRT captions using native HTML5 `<track>` (never `dangerouslySetInnerHTML`).
