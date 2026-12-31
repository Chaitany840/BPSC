# BPSC PrepZone — Complete Security Audit Report

> **Audit Date:** 2026-12-31  
> **Scope:** Full-stack codebase (`src/`, `server/`, `android/`, `ios/`, `.github/workflows/`, `vercel.json`, `capacitor.config.ts`, `package.json`, `server/package.json`, git history, and live public Vercel response headers).  
> **Methodology:** Safe, non-destructive source-code review, static pattern scanning, `npm audit`, git-history secret scanning, backend syntax validation, and isolated security unit tests.  
> **Disclosure:** No application can be declared "100% secure." This report explicitly distinguishes checks **PASSED**, **FIXED**, **FAILED / OPEN**, and **NOT PERFORMED**.

---

## 1. Project Architecture Summary

| Layer | Technology & Details |
|---|---|
| **Frontend (Web)** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, React Router v7 (`BrowserRouter`), Recharts, Axios, Zod |
| **Mobile Wrapper** | Capacitor `9.2.1` (`com.bpscprepzone.app` / `BPSC PrepZone`), Android (`minSdk 26`, `compileSdk/targetSdk 37`, AGP `9.4.1`, Gradle `9.8.2`), iOS scaffold (requires macOS/Xcode) |
| **Backend API (`server/`)** | Node.js ESM, Express `5.1`, Mongoose `8.24.15` (`mongodb` `6.20.0`), JWT (`jsonwebtoken` `9.0.2`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `multer`, `csv-parse`, `zod` |
| **Database** | MongoDB Atlas (configured via `MONGODB_URI` in `server/.env`; **not yet deployed/connected**) |
| **Hosting & CI/CD** | Vercel (`https://bpsc-eta.vercel.app`, static SPA + security headers), GitHub (`Chaitany840/BPSC`), GitHub Actions (`.github/workflows/android-apk.yml` → GitHub Release `android-latest`) |
| **Payments / Storage** | None (no payment gateways, no S3/cloud object storage) |
| **Total Files Inventoried** | **239 files** (excluding `node_modules/`, `dist/`, `.git/`, copied `assets/public/`) |

---

## 2. Security Score & Calculation (`78 / 100`)

| Category | Deduction | Reason |
|---|---:|---|
| Base Score | 100 | — |
| Dependency CVEs (Major Bumps Pending) | **-10** | `mongodb`/`mongoose` (Critical), `zod` (High), `csv-parse` (Moderate), and deprecated `multer` `1.4.5-lts.2` require planned major upgrades + live DB integration testing |
| Dynamic / External Tools Not Run | **-6** | `OWASP ZAP`, `Semgrep`, `Gitleaks`, `Trivy`, and `MobSF` are not installed locally; backend API is not live against MongoDB Atlas |
| Android Play Store Release Readiness | **-4** | Debug-signed APK only (no release keystore / `.aab` yet); no Play Integrity API / root-detection integration |
| CI/CD & Production Auth Gaps | **-2** | SMTP email delivery for password reset pending; GitHub Actions pinned by tag (`@v4`/`@v2`) rather than commit SHA; `sameSite: 'none'` cross-origin cookie CSRF defense recommends `Origin` header check / same-site domain |
| **Final Security Score** | **`78 / 100`** | **Hardened source & configs; manual review required before full multi-user / Play Store release** |

---

## 3. Vulnerabilities Discovered, Severity Breakdown & Fixes

**Totals:** 2 Critical · 4 High · 5 Medium · 5 Low *(16 findings: 12 Fixed/Mitigated in code, 4 Open/Pending manual action)*

| ID | Severity | Vulnerability & Location | Risk | Fix / Remediation | Status |
|---|---|---|---|---|---|
| **DEP-01** | **Critical** | `mongodb` `6.20.0` / `mongoose` `8.24.15` (`server/package.json`) | SRV validation redirect & timeout cross-user reply exposure (per `npm audit`) | Upgrade `mongoose` to `^9.14.2` (breaking major — test against staging MongoDB Atlas) | **OPEN (Manual Upgrade)** |
| **AUTH-01** | **High** | Missing server-side JWT revocation (`server/src/middleware/auth.js:43`, `authRoutes.js:100,152`) | Stolen Bearer/cookie JWTs stayed valid 7 days even after logout or password reset | Added `tokenVersion` on `User`, embedded `tv` claim in JWT, verified `tv` in `requireAuth`/`optionalAuth`, incremented on `/logout` & `/reset-password` | **FIXED & TESTED** |
| **INJ-01** | **High** | NoSQL operator injection vector in `GET /api/sections|chapters|topics` (`server/src/routes/syllabusRoutes.js:20-45`) | Express 5 read-only `req.query` bypassed `sanitizeInputs`; `?subjectSlug[$ne]=x` passed objects into Mongoose `find()` | Coerced all `req.query` params through strict `asSafeString()` (string-only, trimmed, max 100 chars) | **FIXED** |
| **API-01** | **High** | Score tampering in `POST /api/results` (`server/src/routes/practiceRoutes.js:206-229`) | Client supplied `correct`/`incorrect`/`unattempted` counts and untyped `z.any()` breakdowns | Enforced sum check `correct+incorrect+unattempted === totalQuestions`, typed Zod schemas for breakdowns, and recomputed scores from authoritative DB `Question.correctOption` when questions exist in MongoDB | **FIXED** |
| **DEP-02** | **High** | `zod` `3.25.76` (root & `server/package.json`) | Memory exhaustion on oversized constrained collections (per `npm audit`) | Added explicit `.max()` caps across validation schemas; upgrade `zod` to `^4.6.7` (breaking major) | **MITIGATED (Upgrade Open)** |
| **CFG-01** | **High** | Hardcoded default seed passwords (`server/src/seeds/seed.js:11-14`) | Fallback `ChangeMe@Admin123` / `ChangeMe@Student123` usable if env vars omitted | Added fatal startup guard in `NODE_ENV === 'production'` rejecting placeholders or passwords `< 12` chars | **FIXED** |
| **AND-01** | **Medium** | Android backup & cleartext defaults (`android/app/src/main/AndroidManifest.xml:5`) | `android:allowBackup="true"` exposes WebView `localStorage`; no explicit cleartext block | Set `android:allowBackup="false"`, `android:usesCleartextTraffic="false"`, added `network_security_config.xml` (`cleartextTrafficPermitted="false"`) | **FIXED** |
| **XSS-01** | **Medium** | Unsafe URL protocols accepted in `officialPortalUrl` (`server/src/routes/adminRoutes.js:338`) | `z.string().url()` accepts `javascript:` / `data:` URIs | Added protocol refinement allowing only `https:` or `http:` | **FIXED & TESTED** |
| **INJ-02** | **Medium** | Prototype pollution & recursion depth gap (`server/src/middleware/sanitize.js:10`) | Did not block `__proto__`, `constructor`, `prototype` or deeply nested JSON | Added `BLOCKED_KEYS` set + `MAX_DEPTH = 12` guard | **FIXED & TESTED** |
| **DEP-03** | **Medium** | `csv-parse` `5.6.0` prototype replacement (`server/src/routes/adminRoutes.js:181`) | Prototype replacement reachable via CSV `columns` path | Added explicit `ALLOWED_CSV_COLS` allowlist, blocked `__proto__`/`constructor`/`prototype`, capped `to: 1000` rows, added `.max()` field lengths; upgrade to `^7.0.3` recommended | **MITIGATED (Upgrade Open)** |
| **HDR-01** | **Medium** | Missing HTTP security headers on Vercel (`vercel.json`) | Missing `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` | Added all 5 security headers + strict CSP (allows `'self'`, Google Fonts, HTTPS APIs, `frame-ancestors 'none'`) | **FIXED** |
| **AUTH-02** | **Medium** | JWT algorithm pinning & secret strength (`server/src/middleware/auth.js:18,43,62`) | `jwt.verify()` omitted `algorithms: ['HS256']`; `signAuthToken` allowed 16-char secret in dev | Pinned `algorithm`/`algorithms: ['HS256']` and enforced 32-char minimum `JWT_SECRET` | **FIXED & TESTED** |
| **INFO-01** | **Low** | Production error/404 leakage (`server/src/middleware/errorHandler.js:1,19`) | Returned raw `err.message` on `5xx` and reflected `req.originalUrl` on `404` | Returns static `'Route not found.'` on 404 and generic `'Internal server error'` on `5xx` in production; added `413` handlers | **FIXED & TESTED** |
| **AUTH-03** | **Low** | User enumeration message mismatch & weak auth rate limits (`authRoutes.js:133`, `index.js:38`) | `/forgot-password` returned different text for existing vs missing emails; `60/15m` limit on login | Unified identical response message; added `strictAuthLimiter` (`15/15m`) on `/login`, `/register`, `/forgot-password`, `/reset-password`; added `trust proxy`, `no-store`, `512kb` JSON cap, wildcard CORS block | **FIXED** |
| **AND-02** | **Low** | Overbroad `FileProvider` path (`android/app/src/main/res/xml/file_paths.xml`) | `<external-path path="." />` exposed broader root than needed | Narrowed to app-private `<files-path>` and `<cache-path>` | **FIXED** |
| **FE-01** | **Low** | Minor frontend hygiene (`PYQPage.tsx:188`, `ErrorBoundary.tsx:17`, `Info.plist:8`) | `rel="noreferrer"` without `noopener`; component stack logged in prod; iOS display name still `bpsc-prepzone` | Updated to `rel="noopener noreferrer"`, gated `console.error` behind `import.meta.env.DEV`, updated iOS `CFBundleDisplayName` to `BPSC PrepZone` | **FIXED** |

---

## 4. Security Checklist by Audit Phase

| Phase / Check | Status | Notes |
|---|---|---|
| **P1: Full architecture & file inventory** | **PASS** | 239 source/config files mapped |
| **P2: NoSQL / Prototype Pollution / XSS / CSRF / JWT / Headers** | **PASS** *(after fixes)* | Cross-origin `sameSite: 'none'` CSRF note remains when deploying API on separate domain |
| **P3: Auth (`bcrypt` 12 rounds, JWT revocation, RBAC, rate limits)** | **PASS** *(after fixes)* | Password reset SMTP integration pending for production |
| **P4: DB credentials, parameterization, error masking** | **PASS** *(code)* / **MANUAL** *(live Atlas)* | No live MongoDB Atlas URI configured yet |
| **P5: Frontend secrets, XSS sinks, `localStorage`, console logs** | **PASS** | Zero `dangerouslySetInnerHTML`/`innerHTML`/`eval`; zero API secrets or auth tokens in `localStorage` |
| **P6: Android Manifest, Cleartext, Backup, FileProvider, ProGuard** | **PASS** *(debug)* / **OPEN** *(release)* | `minifyEnabled true`, `allowBackup="false"`, `usesCleartextTraffic="false"`. Play Store requires signed `.aab` keystore & optional Play Integrity API |
| **P7: `npm audit` (Frontend & Backend)** | **OPEN (Major bumps)** | Root: 1 High (`zod`). Server: 2 Critical (`mongodb`/`mongoose`), 1 High (`zod`), 1 Moderate (`csv-parse`). `multer` `1.4.5-lts.2` also deprecated (upgrade to `2.x`) |
| **P8: `.env`, `.gitignore`, git history secret scan** | **PASS** | Zero `.env`, `.jks`, `.keystore`, or real API keys committed in git history (only `.env.example` templates) |
| **P9: Automated tests & external scanners** | **PARTIAL** | Passed: `node --check` (25/25 backend files), `security_verify.mjs` (4/4), `npm run typecheck`, `npm run build`, `npm test` (16/16). **Not performed:** `OWASP ZAP`, `Semgrep`, `Gitleaks`, `Trivy`, `MobSF` (not installed locally) |

---

## 5. Verification Tests Performed After Fixes

1. **`node --check` on all backend files:** `BACKEND_SYNTAX_OK=25` (exit 0)
2. **Security Unit Verification (`security_verify.mjs`):**
   - `sanitizeInputs` strips `$ne`, `a.b`, `$gt`, `__proto__`, `constructor`, `prototype` without polluting `Object.prototype` → **PASS**
   - `errorHandler` hides `5xx` internal error messages & stack traces in production; `notFoundHandler` returns static `'Route not found.'` → **PASS**
   - `signAuthToken` rejects `< 32`-char secret, signs `HS256`, embeds `tv` claim, omits `email` → **PASS**
   - `officialPortalUrl` validator accepts `https://bpsc.bihar.gov.in` and rejects `javascript:` / `data:` → **PASS**
3. **`npm run typecheck` (`tsc --noEmit`):** **0 errors**
4. **`npm run build` (`tsc -b && vite build`):** **PASS** (12.16s; note `questions-expansion` chunk advisory warning remains)
5. **Live Vercel HTTPS Check (`https://bpsc-eta.vercel.app/`):** Verified `Strict-Transport-Security` active; new headers/CSP in `vercel.json` will take effect upon pushing to `main`

---

## 6. Recommended Production Configurations (Manual Follow-Up)

1. **Upgrade backend & root dependencies on a staging branch** (with live MongoDB Atlas tests):
   - `npm install zod@latest` (update any v3→v4 schema API changes)
   - `npm --prefix server install mongoose@latest csv-parse@latest multer@latest zod@latest`
2. **Configure `server/.env` securely on your API host (Render/Railway):**
   - Generate a 64-byte random `JWT_SECRET` (`node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`)
   - Set exact `CLIENT_ORIGIN=https://bpsc-eta.vercel.app` (never `*`)
   - Restrict MongoDB Atlas IP Allowlist and create a least-privilege DB user (`readWrite` on `bpsc_prepzone` only)
   - Wire an SMTP provider (e.g., Resend/Brevo) for `/api/auth/forgot-password`
3. **Android Google Play Store publishing checklist:**
   - Generate an upload keystore (`keytool -genkey ...`), store securely outside git, and configure `signingConfigs.release` in `android/app/build.gradle`
   - Build a signed `.aab` (`./gradlew bundleRelease`) instead of debug APK
   - Consider Google Play Integrity API if adding high-stakes paid/proctored mock exams
4. **CI/CD Supply Chain:** Pin GitHub Actions (`actions/checkout`, `setup-node`, `setup-java`, `upload-artifact`, `action-gh-release`) to verified full commit SHAs and run `semgrep` / `gitleaks` / `trivy` in CI.

---

## 7. Final Release Decision

**Decision: `MANUAL REVIEW REQUIRED`**

- **Static Web App (`https://bpsc-eta.vercel.app`):** Hardened with strict security headers, CSP, HSTS, zero secrets, and zero XSS sinks — suitable for public static study use after pushing the updated `vercel.json`.
- **Full-Stack Backend (`server/`) & Google Play Store Android Release:** **Do not launch to production multi-user traffic or Play Store** until the pending major dependency upgrades (`mongoose`/`mongodb`, `zod`, `csv-parse`, `multer`), live MongoDB Atlas + SMTP verification, external scanners (`OWASP ZAP` / `Semgrep` / `MobSF`), and release `.aab` keystore signing are completed.
