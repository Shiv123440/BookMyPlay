# BookMyPlay — Sequential Development Plan

> **Notice:** Application development has **not** started. This document defines the approved step-by-step implementation phases to be executed once the technical stack and architecture are formally approved.

---

## 1. Implementation Roadmap Overview

The development process is structured into **10 sequential phases**. Each phase contains clear objectives, discrete tasks, dependencies, deliverables, and completion criteria.

```mermaid
flowchart LR
    P1[Phase 1: Foundation] --> P2[Phase 2: Auth & Roles]
    P2 --> P3[Phase 3: Shared UI]
    P3 --> P4[Phase 4: Turf Mgmt]
    P4 --> P5[Phase 5: Image Storage]
    P5 --> P6[Phase 6: Player Discovery]
    P6 --> P7[Phase 7: Slot Booking]
    P7 --> P8[Phase 8: Owner Approvals]
    P8 --> P9[Phase 9: Mobile QA]
    P9 --> P10[Phase 10: Deployment]
```

---

## 2. Phase-by-Phase Execution Plan

### Phase 1: Project Setup & Foundational Architecture
- **Objective:** Initialize the project repository with approved frameworks, linting, database connection, and baseline styling.
- **Tasks:**
  1. Initialize Next.js 14+ (App Router) with TypeScript and Tailwind CSS.
  2. Configure `tsconfig.json`, `tailwind.config.ts`, and project directory structure (`components/`, `lib/`, `types/`, `server/`).
  3. Set up PostgreSQL database schema and migrations via ORM (Prisma/Drizzle).
  4. Implement database connection pooling and environment variable validation.
- **Dependencies:** Approved technology stack.
- **Deliverables:** Working local development environment with passing build scripts and healthy database ping.
- **Completion Criteria:** `npm run dev` and `npm run build` execute without errors; database tables initialized.

### Phase 2: Authentication & Role-Based Registration
- **Objective:** Enable secure phone + password registration and login for Player, Turf Owner, and Coach.
- **Tasks:**
  1. Build registration API routes and server actions with Zod validation.
  2. Implement password hashing using Argon2id/bcrypt.
  3. Implement secure HTTP-only session cookie management.
  4. Create Edge Middleware to enforce route access per role (`/player`, `/owner`, `/coach`).
  5. Build clean, mobile-first Auth UI (`/login` and `/register`) with role toggle pills.
- **Dependencies:** Phase 1 database schema.
- **Deliverables:** Functional authentication pipeline supporting all 3 roles.
- **Completion Criteria:** Users can register as Player, Owner, or Coach and be redirected to their role's dashboard.

### Phase 3: Shared UI Components & Role-Based Dashboards
- **Objective:** Establish the design system, navigation bars, and initial dashboard layouts adhering strictly to `docs/UI_UX_DESIGN_RULES.md`.
- **Tasks:**
  1. Implement shared UI primitives adhering to WCAG 2.2 AA and Fitts's Law (44–48px hit areas): Button, Card, Input, Badge, Modal, Toast notification.
  2. Enforce Anti-AI-Slop rules (no decorative arrows, no glowing hero blobs, no fake stats/badges).
  3. Build Player Dashboard layout with top 3 service pills (*Rent Equipment*, *Book Court*, *Assemble Players*) and bottom navigation bar.
  4. Build Coach placeholder dashboard ("Coaching services launching soon").
  5. Build Owner Dashboard header, metrics cards, and navigation.
- **Dependencies:** Phase 2 authentication and design tokens.
- **Deliverables:** Responsive shell layouts for all three user roles.
- **Completion Criteria:** Dashboards adapt cleanly to 360px mobile viewports; navigation functions without broken links; initial UI audit checklist passes.

### Phase 4: Turf Owner Onboarding & Facility Management
- **Objective:** Allow turf owners to create, edit, and manage multiple turf listings.
- **Tasks:**
  1. Implement backend CRUD endpoints for turfs (`POST /api/turfs`, `PATCH /api/turfs/:id`).
  2. Enforce owner-specific authorization checks.
  3. Build "Add New Turf" multi-step or streamlined form (Name, Address, City, Sports tags, Hourly Rate, Hours).
  4. Implement "My Turfs" listing view with active/inactive status toggle.
- **Dependencies:** Phase 1 & 2.
- **Deliverables:** Functional turf creation and editing interface.
- **Completion Criteria:** Turf owner can create a turf listing and see it stored in the database.

### Phase 5: Image Storage & Media Uploads
- **Objective:** Provide secure multi-photo upload and gallery management for turf facilities.
- **Tasks:**
  1. Configure Supabase Storage bucket `turf-media` with public CDN reads.
  2. Implement client-side image compression and file validation (JPEG/PNG/WebP, max 5MB).
  3. Build interactive photo upload UI: preview grid, remove photo button, and "Set as Cover" selector.
  4. Persist image records in `turf_images` table with `is_cover` flag.
- **Dependencies:** Phase 4 turf listings.
- **Deliverables:** Functional image upload pipeline with persistent CDN links.
- **Completion Criteria:** Turf owners can upload at least 2 real photos, designate a cover photo, and see them render in the preview.

### Phase 6: Player Turf Discovery & Details View
- **Objective:** Enable players to discover published turfs and inspect details on mobile.
- **Tasks:**
  1. Implement `GET /api/turfs` query fetching active listings with cover photos.
  2. Build "Book Court" discovery card feed with sport badges, city filter, and hourly rates in INR.
  3. Implement Turf Details page (`/player/turfs/:id`) with photo gallery, amenities list, operating hours, and location.
- **Dependencies:** Phase 4 & 5.
- **Deliverables:** Fast, responsive turf discovery and details views.
- **Completion Criteria:** Newly published turfs immediately appear in the player's "Book Court" feed.

### Phase 7: Availability & Booking Request Creation
- **Objective:** Calculate 1-hour slots and enable players to submit reservation requests.
- **Tasks:**
  1. Implement 1-hour slot generation logic based on turf opening/closing hours.
  2. Implement `GET /api/turfs/:id/availability?date=YYYY-MM-DD` checking accepted bookings and owner blocks.
  3. Build mobile date selector and interactive slot picker.
  4. Implement `POST /api/bookings` with rate snapshotting and conflict validation.
  5. Build Player "My Bookings" page displaying status badges.
- **Dependencies:** Phase 6 turf details.
- **Deliverables:** End-to-end booking reservation submission workflow.
- **Completion Criteria:** Player can select a slot, submit a request, and see it in `PENDING` status.

### Phase 8: Owner Approval & Rejection Workflows
- **Objective:** Give turf owners complete autonomy to accept or decline incoming requests with atomic double-booking prevention.
- **Tasks:**
  1. Build Owner "Booking Requests" management screen showing player details and slot timing.
  2. Implement `PATCH /api/owner/bookings/:id/accept` inside an atomic transaction with double-booking prevention index.
  3. Implement automatic rejection of conflicting pending requests upon acceptance of one request.
  4. Implement `PATCH /api/owner/bookings/:id/reject` with optional reason notes.
  5. Implement manual slot blocking UI for owners (`POST /api/turfs/:id/availability-blocks`).
- **Dependencies:** Phase 7 booking submissions.
- **Deliverables:** Robust booking management and slot blocking interface.
- **Completion Criteria:** Accepted bookings lock the slot and reject competing requests; player sees `ACCEPTED` status.

### Phase 9: Mobile Responsiveness, Testing & Bug Fixes
- **Objective:** Rigorous end-to-end quality assurance and mandatory UI quality audits across real mobile viewports.
- **Tasks:**
  1. Execute all test scenarios in `docs/TESTING_PLAN.md`.
  2. Execute the complete 9-point UI quality acceptance checklist from `docs/UI_UX_DESIGN_RULES.md` §8 across representative viewports (360px, 390px, 768px, 1440px).
  3. Verify touch target sizes (44–48px) and thumb-zone reachability on mobile touch devices.
  4. Validate concurrent request handling and transaction rollback under simulated race conditions.
  5. Fix UI edge cases, text truncation, missing skeletons, and keyboard focus rings.
- **Dependencies:** Phases 1–8.
- **Deliverables:** Hardened, bug-free, fully audited MVP release candidate.
- **Completion Criteria:** Zero critical console errors; 100% pass on the Section 8 UI audit checklist; clean mobile rendering across iOS Safari and Android Chrome.

### Phase 10: Deployment & Pitch Preparation
- **Objective:** Deploy production build on Vercel + Supabase and prepare demonstration seed data.
- **Tasks:**
  1. Configure production environment variables on Vercel.
  2. Run production database migrations on Supabase Mumbai (`ap-south-1`).
  3. Seed realistic demonstration turf listings (Football & Cricket arena in Raipur) with high-res licensed photographs.
  4. Perform complete 20-step demonstration dry run on actual smartphones.
- **Dependencies:** Phase 9.
- **Deliverables:** Live, pitch-ready HTTPS web application.
- **Completion Criteria:** Successful execution of the 20-step pitch script in under 5 minutes on mobile.
