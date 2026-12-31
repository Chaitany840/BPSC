# Database Migration Plan (Non-Destructive)

## 1. Current State Inspection
- Existing repository uses **MongoDB Atlas + Mongoose (`server/`)** for cloud mode and **`localStorage` (`pz_user_state_v1`)** for offline/static Vercel mode.
- **No Supabase project** is currently wired in `.env` or `package.json`.

## 2. Additive Multi-Exam Strategy (Zero Destructive Changes)
Both backends remain cleanly supported without resetting or overwriting any existing BPSC records:

### Option A — Existing MongoDB Atlas (`server/`) [Active Backend]
- All existing BPSC documents default implicitly to `examId: 'BPSC'`.
- Add optional indexed `examId: { type: String, enum: ['BPSC', 'BIHAR_DAROGA'], default: 'BPSC', index: true }` on future shared content queries (non-breaking additive field).
- Add new backend endpoints:
  - `POST /api/ai/teacher` — Context-isolated Gemini AI Teacher (strict `examId` + rate limiter + input validation + graceful rule-based fallback when `GEMINI_API_KEY` is absent).
  - `GET /api/ai/lessons` & `POST /api/ai/lessons` (admin-only) — AI Classroom lesson metadata & publication approval gate (`status: 'draft' | 'awaiting_approval' | 'published'`).
- Add new Mongoose model: `server/src/models/Lesson.js` (`examId`, `status`, `videoUrl480p`, `videoUrl720p`, `thumbnailUrl`, `subtitleVttUrl`, `subtitleSrtUrl`, `notesPdfUrl`, `scriptJson`, `approvedBy`).

### Option B — Supabase PostgreSQL (`supabase/migrations/001_multi_exam_daroga.sql`) [Ready to Apply]
An idempotent, additive SQL migration creating all 18 required tables with foreign keys, exam-isolation constraints, indexes, and strict **Row Level Security (RLS)**:
`exams`, `profiles`, `subjects`, `chapters`, `topics`, `lessons`, `lesson_resources`, `questions`, `question_options`, `pyqs`, `mock_tests`, `mock_test_questions`, `test_attempts`, `student_answers`, `bookmarks`, `study_progress`, `ai_sessions`, `announcements`.

## 3. Rollback & Safety Rules
- Never run `DROP TABLE`, `TRUNCATE`, or `db.dropDatabase()`.
- Apply migrations in a staging project before production.
- Back up existing MongoDB collections before adding any production index.
- All student-owned tables enforce `auth.uid() = user_id` under RLS; admins verified via `profiles.role = 'admin'`.
