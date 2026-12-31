# Existing Feature Inventory — BPSC PrepZone

Every existing feature listed below MUST remain operational after adding Bihar Daroga Academy.

## Phase 1 (Core Practice Platform)
- Dashboard (`/`) with KPIs, streak, daily target, QOTD, daily/weekly Recharts performance graphs, weak topics, subject progress, continue practice, demo/reset controls.
- 12-Subject Syllabus Explorer (`/subjects`, `/subjects/:subjectId`, `/subjects/:subjectId/:sectionId/:chapterId/:topicId`) — 411 unique topics, all populated.
- Bilingual MCQ Practice Engine (`/practice`) supporting Instant & Exam modes, difficulty filters (`beginner`, `intermediate`, `advanced`), session sizes (`10, 20, 30, 50, 100, All`), Fisher-Yates shuffle, Mark for Review, Clear Response, Report Question, palette, and 4-option bilingual explanations.
- Current Affairs (`/current-affairs`), Practice History (`/history`), Phase Roadmap (`/roadmap`).
- Light/Dark mode and English/Hindi Devanagari toggle persisted in `localStorage`.

## Phase 2 (PYQs, Mock Tests & Analytics)
- PYQ Explorer (`/pyqs`) with verified metadata for 68th–71st BPSC Prelims & strict zero-fabricated-PYQ policy.
- Mock Test Engine (`/mock-tests`, `/mock-tests/take`, `/mock-tests/result/:resultId`) with Mini / Subject / Full / Advanced modes, countdown timer, auto-submit, `sessionStorage` draft recovery, negative marking (`0`, `-0.25`, `-1/3`), and trend comparison.
- Performance Analytics (`/analytics`), Bookmarks & Custom Lists (`/bookmarks`), Flashcard Revision Mode (`/revision`), Daily Practice & 10-Q Daily Challenge (`/daily-practice`).

## Phase 3 (Backend, Auth, Admin & AI)
- Express 5 + MongoDB Atlas backend (`server/`) with 13 Mongoose models, JWT (`HS256` + `tokenVersion` revocation), `bcrypt`, `helmet`, `cors`, rate limiting, Zod validation, NoSQL/prototype sanitization, CSV bulk upload, and rule-based AI recommendation engine.
- Auth & Profile UI (`/login`, `/register`, `/forgot-password`, `/profile`) with graceful offline fallback.
- Protected Admin Dashboard (`/admin` gated by `AdminRoute` + backend `requireAdmin`).
- AI Recommendations (`/recommendations`).

## Mobile & Deployment
- Capacitor `9.2.1` Android/iOS wrapper (`com.bpscprepzone.app` / `BPSC PrepZone`).
- Automated GitHub Actions APK build + GitHub Releases (`android-latest`).
- Vercel production deployment (`https://bpsc-eta.vercel.app`) with CSP + HTTP security headers.
