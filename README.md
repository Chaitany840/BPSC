# BPSC PrepZone

**Complete Bihar Public Service Commission (BPSC) Examination Preparation Platform**

BPSC PrepZone is a full-stack, bilingual (English & Hindi Devanagari), responsive EdTech web platform delivered cleanly across **all three phases**:

- **Phase 1 — Core Practice Platform**: 12-subject syllabus (`25 sections, 63 chapters, 411 topics`), **250 bilingual MCQs**, Instant & Exam Practice Engine, Dashboard with Recharts, Current Affairs (separate from Static GK), Light/Dark mode, and EN/HI switcher.
- **Phase 2 — PYQs, Mock Tests & Analytics**: Verified 68th–71st BPSC Prelims metadata & pattern simulations (zero fabricated PYQs), 4-mode timed Mock Test Engine with negative marking & auto-submit, Mock Results breakdown & comparison, Daily/Weekly/Monthly Analytics, Bookmarks, Custom Revision Lists, Flashcard Revision Mode, and Daily Practice System with Daily Challenge.
- **Phase 3 — Backend, Authentication, Admin & AI**: Node.js + Express.js + MongoDB Atlas (Mongoose, 12 collections + QuestionReports), JWT auth with `bcryptjs` & HTTP-only cookies, Register/Login/Logout/Forgot Password/Profile, protected Admin Dashboard (Questions CRUD, CSV bulk upload with downloadable template, Mock Tests, Users & role control, Reported Issues review), and a Rule-Based **AI Recommendation Engine** (LLM-ready adapter architecture; zero paid API required).

---

## Quick Start

### 1. Frontend (Works immediately in Local Mode or connected to API)
```bash
npm install
cp .env.example .env
npm run dev
```
Build & typecheck:
```bash
npm run typecheck
npm run build
```

### 2. Backend API (Phase 3 — Node.js + Express + MongoDB Atlas)
```bash
cd server
npm install
cp .env.example .env   # Add your MONGODB_URI and strong JWT_SECRET
npm run seed           # Seeds admin & student accounts, PYQ metadata, starter mock
npm run dev            # Runs at http://localhost:5000
```

### Security Notes
- Never commit `.env` or real MongoDB Atlas / JWT secrets.
- Auth tokens are issued via `httpOnly` cookies (`SameSite=Lax` in dev, `Secure` + `SameSite=None` in production) with `helmet`, CORS credentials restriction, and rate-limiting on `/api/auth`.
- Admin routes (`/api/admin/*`) and UI (`/admin`) are strictly protected for `role === 'admin'`.

## Content Integrity Policy
- No authored question is ever fabricated or labelled as an official BPSC PYQ.
- Current Affairs is maintained strictly separate from Static GK with explicit dates and source references.
- Aspirants are reminded to verify topic coverage against the applicable official BPSC notification and syllabus.
