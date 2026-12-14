# Afalagi MVP Plan — Strong, Deployable Foundation

This document outlines the phased MVP roadmap for **Afalagi**, structured to fix existing foundation gaps first so the app can be deployed early, and then layer in core missing-person, family-reunification, and community-sighting features cleanly.

---

## Current Baseline (Verified in Repo)

- **Stack**: Next.js `16.5.1` (App Router + Turbopack), React `19.3.1`, TypeScript `7.0.2`, Tailwind CSS `4.3.5`, Prisma `7.10.1` (`@prisma/adapter-pg` + PostgreSQL), Better Auth `1.7.30`, Zod `4.6.7`, React Hook Form `7.93.0`.
- **Database Schema (`prisma/schema.prisma`)**: Expanded with `User`, `Session`, `Account`, `Verification`, `Family`, `MissingPerson`, `FamilyContact`, `PersonPhoto`, `Sighting`, `CaseUpdate`, and indexed lookups.
- **Working Today**:
  - Public landing page (`src/app/page.tsx`, `Hero.tsx`, `Features.tsx`, `Footer.tsx`)
  - Auth UI & API (`src/app/(auth)/login`, `src/app/(auth)/register`, `src/app/api/auth/[...all]/route.ts`)
  - Create/edit form UI (`src/components/forms/MissingPersonForm.tsx`) and `POST`/`PUT` endpoints (`src/app/api/missing-persons/route.ts`, `src/app/api/missing-persons/[id]/route.ts`)
- **Critical Gaps Blocking Production Launch**:
  1. `src/app/(private)/page.tsx` collides with `/` instead of serving `/dashboard` (where `LoginForm.tsx` and `SocialSignin.tsx` already redirect).
  2. No server-side auth guard on `(private)` routes.
  3. `src/app/(private)/missings/edit/[id]/page.tsx` uses `(params: { id: string })` instead of Next.js 16's `{ params }: { params: Promise<{ id: string }> }` and lacks ownership/soft-delete checks.
  4. API routes lack Zod validation, `GET`/`DELETE` handlers, ownership checks (`reporterId === session.user.id`), and `CaseUpdate` audit logging.
  5. `src/app/layout.tsx` still has placeholder `"Create Next App"` metadata and lacks the global `<Toaster />` (currently only mounted in `(auth)/layout.tsx`).
  6. Database migrations in `prisma/migrations/` are behind `prisma/schema.prisma` (only the initial `User` table exists in `20251016145742_init`).

---

## Phase 0 — Database, Environment & Immediate Deployability

**Goal:** Make the repository cleanly deployable to production (e.g., Vercel + Neon/Supabase/Railway PostgreSQL) with a working database and zero runtime routing bugs.

- [x] **Provision Managed PostgreSQL & Env Vars**
  - Configure `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_BASE_URL`, and OAuth credentials (`GOOGLE_*`, `GITHUB_*`) in local `.env` and deployment environment (local PostgreSQL `afalagi` configured in `.env`; add production values in hosting provider when deploying).
  - Ensure `prisma/migrations` is synchronized with `prisma/schema.prisma` (`20251016145742_init` and `20261214221258_afalagi_foundation` applied locally; run `prisma migrate deploy` in CI/CD).
- [x] **Health Check & Build Scripts**
  - Add `GET /api/health` (`src/app/api/health/route.ts`) verifying app + `SELECT 1` database connectivity for deployment readiness probes.
  - Add `"postinstall": "prisma generate"`, `"build": "prisma generate && next build --turbopack"`, and `"db:migrate": "prisma migrate deploy"` scripts in `package.json`.
- [x] **Root Metadata, Navigation Shell & Global Toaster**
  - Update `src/app/layout.tsx` metadata (`title`, `description`, OpenGraph tags for Afalagi) and mount `<Toaster />` globally (removed duplicate from `src/app/(auth)/layout.tsx`).
  - Build a shared responsive top navigation bar (`src/components/layout/Navbar.tsx`) linking `/`, `/missings`, `/missings/new`, `/dashboard`, and auth state (Login / Sign Up / Sign Out).

**Exit Criteria:** App deploys live on production URL, `/api/health` returns `200`, and Better Auth email/password + OAuth sign-in works against PostgreSQL.

---

## Phase 1 — Security, Route Architecture & API Hardening

**Goal:** Lock down authentication, authorization, and data validation before opening case creation to users.

- [x] **Fix Route Structure & Auth Guards**
  - Move `src/app/(private)/page.tsx` to `src/app/(private)/dashboard/page.tsx` (resolving the `/` route conflict and matching `/dashboard` redirects in `LoginForm.tsx` and `SocialSignin.tsx`).
  - Add `src/app/(private)/layout.tsx` checking `auth.api.getSession({ headers: await headers() })` and redirecting unauthenticated visitors to `/login`.
  - Fix `src/app/(private)/missings/edit/[id]/page.tsx` to await `params` (`Promise<{ id: string }>`), filter `deletedAt: null`, and enforce `reporterId === session.user.id` (or `MODERATOR`/`ADMIN` role).
- [x] **Harden Missing Persons API (`/api/missing-persons` & `/api/missing-persons/[id]`)**
  - Enforce server-side Zod validation on `POST` and `PUT` (reject malformed dates, negative rewards, invalid enums).
  - Read record `id` from `context.params` in `/api/missing-persons/[id]/route.ts` (not `data.id` in the body).
  - Verify ownership (`existing.reporterId === session.user.id`) or moderator/admin role before `PUT` and `DELETE`.
  - Implement `DELETE /api/missing-persons/[id]` as a soft delete (`deletedAt = new Date()`) and record status transitions in `CaseUpdate`.
  - Implement `GET /api/missing-persons` (paginated, filterable by `q`, `status`, `caseType`, `gender`, `lastSeenRegion`, `lastSeenCity`, excluding `deletedAt != null`).
  - Implement `GET /api/missing-persons/[id]` returning public case details + primary/gallery photos + consented `FamilyContact` records (`consentToPublish: true`) + verified sightings.
- [x] **Configure `next.config.ts` & Input Sanitization**
  - Set `turbopack.root` if needed and configure `images.remotePatterns` for uploaded/external photos.

**Exit Criteria:** All private pages and write APIs enforce session + ownership checks; invalid payloads return structured `400` errors; `GET`/`POST`/`PUT`/`DELETE` API routes pass integration checks.

---

## Phase 2 — Core Missing Persons & Family Data Workflows (MVP Core)

**Goal:** Deliver the complete end-to-end user journey for reporting, searching, viewing, and managing lost people and family records.

- [x] **Public Missing & Found Directory (`/missings`)**
  - Replace the placeholder in `src/app/(private)/missings/page.tsx` and expose a public searchable directory (`src/app/missings/page.tsx` + `src/components/missings/MissingDirectory.tsx`) while keeping `/missings/new` and `/missings/edit/[id]` private.
  - Support search by name/aliases, `caseType` (`MISSING` vs `FOUND_PERSON`), status (`ACTIVE`, `FOUND`, `REUNITED`), region/city, and vulnerable-person priority badge.
  - Use cursor or offset pagination leveraging the `MissingPerson` composite indexes.
- [x] **Public Case Detail Page (`/missings/[id]`)**
  - Display person details, photo gallery (`PersonPhoto`), last-seen timeline/location, case number (`caseNumber`), status badge, consented family contact info (`FamilyContact` where `consentToPublish: true`), and verified sightings (`src/app/missings/[id]/page.tsx`).
  - Add shareable OpenGraph metadata per case (`generateMetadata`) and share/copy link button (`ShareCaseButton.tsx`).
- [x] **Upgrade Create/Edit Case Form (`MissingPersonForm.tsx`)**
  - Support `caseType` (`MISSING` / `FOUND_PERSON`), `estimatedAge` (when `dob` is unknown), `aliases`, structured location (`lastSeenRegion`, `lastSeenCity`, `lastSeenCountry`, `lastSeenPlace`), `isVulnerable`, and optional `FamilyContact` entry (name, relationship, phone, `consentToPublish`) created/updated atomically in a Prisma transaction (`prisma.$transaction`).
- [x] **Photo Upload Pipeline**
  - Added validated image upload storage (`src/lib/storage.ts`, `POST /api/uploads`, `GET /api/uploads/[filename]`) for `PersonPhoto` + `photoUrl` with magic-byte, MIME (`JPEG`/`PNG`/`WebP`), and 4 MB size limits, wired via Axios progress tracking in `MissingPersonForm.tsx`.
- [x] **User Dashboard (`/dashboard`)**
  - Show the signed-in user's reported cases, associated `Family` groups, recent sightings on their cases, and quick actions (View, Edit, Mark Found/Reunited/Closed via `PATCH /api/missing-persons/[id]`, Archive/Delete) in `src/app/(private)/dashboard/page.tsx` and `src/components/dashboard/DashboardClient.tsx`.

**Exit Criteria:** Users can register/log in, submit a full missing/found case with a photo and family contact, search/filter public cases, view case details, and update or resolve their own cases.

---

## Phase 3 — Community Sightings, Family Reunification & Moderation

**Goal:** Enable two-way community assistance and protect data quality/privacy before scaling traffic.

- [x] **Sighting / Tip Submission (`POST /api/missing-persons/[id]/sightings`)**
  - Allow logged-in or anonymous community members (with basic rate limiting via `src/lib/rate-limit.ts`) to submit a sighting (`location`, `city`, `region`, `seenAt`, `description`, optional contact/photo).
  - Notify the case reporter via an in-app `/dashboard` alert while keeping tipster contact info private to the case owner/moderators (`ReportSightingForm.tsx` + `GET /api/missing-persons/[id]/sightings`).
- [x] **Family Grouping Workflows (`/families`)**
  - Allow users/NGOs to create a `Family` profile (`familyName`, `originRegion`, `primaryPhone`, `contacts`) and link/unlink multiple `MissingPerson` records (`familyId`) via `/api/families`, `/api/families/[id]`, and `src/app/(private)/families/page.tsx`.
- [x] **Case Status Lifecycle & Audit Trail**
  - Add status-change endpoint (`PATCH /api/missing-persons/[id]/status`) enforcing valid transitions (`src/lib/case-lifecycle.ts`) and automatically inserting a `CaseUpdate` entry with `foundAt` / `closedAt` timestamps.
- [x] **Moderation & Verification Queue (`/admin` for `MODERATOR` / `ADMIN` / `AUTHORITY`)**
  - Review `PENDING_REVIEW` or flagged cases, toggle `isVerified` (`verifiedById`), and verify/dismiss `Sighting` leads (`PENDING -> VERIFIED | FALSE_LEAD`) via `/api/admin/queue`, `/api/admin/cases/[id]`, `/api/admin/sightings/[id]`, and `src/app/(private)/admin/page.tsx`.

**Exit Criteria:** Community tips flow safely to families/reporters, multi-member families are tracked cleanly, and moderators can verify cases and sightings.

---

## Phase 4 — Reliability, Testing & Production Operations

**Goal:** Ensure long-term stability, observability, and performance under real traffic.

- [x] **Automated Tests & CI**
  - Set up GitHub Actions CI (`.github/workflows/ci.yml`) running `prisma validate`, `prisma generate`, `npm run typecheck`, `npm test`, and `npm run build`.
  - Added Vitest unit & route-handler tests (`tests/validation-schemas.test.ts`, `tests/case-lifecycle.test.ts`, `tests/rate-limit.test.ts`, `tests/api-auth-ownership.test.ts`) for schemas, lifecycle transitions, rate limiting, auth, ownership checks, and case CRUD.
- [x] **Abuse Protection & Observability**
  - Added rate limiting (`src/lib/rate-limit.ts`) across auth (`POST /api/auth/[...all]`), case creation (`POST /api/missing-persons`), photo uploads (`POST /api/uploads`), and anonymous sighting submissions (`POST /api/missing-persons/[id]/sightings`).
  - Added structured JSON error logging (`src/lib/logger.ts`), route/global error boundaries (`src/app/error.tsx`, `src/app/global-error.tsx`), `SENTRY_DSN` env placeholder, and PostgreSQL backup script (`scripts/backup-db.sh`).
- [x] **Printable Missing Poster & Localization Prep**
  - Added a print-friendly poster view (`/missings/[id]/poster`, `src/app/missings/[id]/poster/page.tsx`) with locally generated QR code linking back to the live case.
  - Added English + Amharic (`en` / `am`) i18n scaffolding (`src/lib/i18n/dictionaries.ts`, `LanguageProvider.tsx`, `LanguageSwitcher.tsx`) wired into `Navbar.tsx` and `Hero.tsx`.

---

## Recommended Immediate Build Order (First Sprint to Live MVP)

1. **Phase 0**: Connect PostgreSQL + run initial Prisma migration + add `/api/health` + fix `layout.tsx` metadata & `<Toaster />`.
2. **Phase 1**: Move `(private)/page.tsx` to `(private)/dashboard/page.tsx`, add `(private)/layout.tsx` auth guard, fix `edit/[id]/page.tsx` `params`, and harden `/api/missing-persons` (`GET`, `POST`, `PUT`, `DELETE` + Zod + ownership).
3. **Phase 2**: Implement `/missings` public search directory, `/missings/[id]` case detail page, `/dashboard` management view, and photo upload + `FamilyContact` transaction on submission.
4. **Deploy to Production** once Phases 0–2 are verified, then iterate into Phases 3–4 based on real user feedback.
