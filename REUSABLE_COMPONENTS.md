# Reusable Components & Shared Modules

To avoid duplicating logic or redesigning BPSC PrepZone unnecessarily, the Bihar Daroga Academy reuses the following modules:

## UI & Shell Components
- `src/components/Layout.tsx` — Extended cleanly with an **Exam Switcher** (`BPSC` ↔ `Bihar Daroga`) and context-aware sidebar navigation while keeping all existing BPSC links.
- `src/components/Badge.tsx`, `src/components/ErrorBoundary.tsx`, `src/components/ProtectedRoute.tsx` — Reused directly for Daroga pages and AI Classroom Admin tab.
- `src/components/SyllabusDisclaimer.tsx` — Pattern adapted for separating official BPSSC SI syllabus headings from supplementary preparation modules.

## Data & Logic Utilities
- `src/utils/format.ts` — Reused for Daroga `computeMockScore()` (`-0.2` negative marking, `2` marks/correct!), `computeOverallStats()`, `buildDailySeries()`, `buildWeeklySeries()`, `formatClock()`, `formatDuration()`, `toLocalDateKey()`, and `safePercent()`.
- `src/services/api.ts` — Shared Axios client (`withCredentials: true`) used by the new interactive Gemini AI Teacher endpoint (`/api/ai/teacher`) and AI Classroom admin endpoints (`/api/ai/lessons`).
- `src/context/AuthContext.tsx` — Single shared student/admin authentication session across both `BPSC` and `BIHAR_DAROGA`.
- `src/context/AppContext.tsx` — Theme (`light`/`dark`) and language (`en`/`hi`) preferences shared across both exams.

## New Isolated Daroga Modules (Zero BPSC Regression Risk)
- `src/types/daroga.ts` — Clean types for `ExamId`, Daroga syllabus, MCQs, PYQs, mocks, AI video lessons, and PST/PET physical tracking.
- `src/context/DarogaContext.tsx` — Isolated state persistence under `pz_daroga_state_v1` (completely separate from `pz_user_state_v1`).
- `src/data/daroga/*` — Official-verified BPSSC SI exam pattern, PST/PET standards, structured syllabus, original bilingual MCQs, PYQ metadata, mock templates, and AI lesson catalog.
- `src/pages/daroga/*` — Dashboard, Syllabus, MCQ Practice, PYQs, Mock Tests, Physical Prep, AI Classroom (+ Interactive Gemini AI Teacher), and Analytics.
