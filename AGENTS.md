# AGENTS.md — Persistent Instructions for AI Coding Agents

**Project Name:** BookMyPlay  
**Tagline:** Play. Connect. Learn. Earn.  
**Repository Working Scope:** MVP Documentation & Implementation Architecture  

---

## 1. Prime Directives for All AI Agents

1. **Strictly Abide by Instructions:**
   - Never begin implementation, install dependencies, run migrations, write application source code, or deploy services unless explicitly instructed by the user.
   - At this documentation phase, **only create and maintain project documentation files**.
   - **MANDATORY FOR FRONTEND WORK:** When frontend development is authorized, agents must read and adhere to [`docs/UI_UX_DESIGN_RULES.md`](./docs/UI_UX_DESIGN_RULES.md) before writing, modifying, or reviewing any user interface or frontend code. Every significant frontend change requires completing the UI Quality Audit checklist in Section 8 of that document.

2. **Respect the Current MVP Boundaries:**
   - The immediate MVP goal is to build a functional, mobile-friendly full-stack web application designed specifically to **demonstrate and pitch to real turf owners**.
   - **Primary MVP functional loop:** Turf Owner onboarding $\rightarrow$ Facility listing with photos & pricing $\rightarrow$ Availability management $\rightarrow$ Player discovers turf $\rightarrow$ Player submits booking request $\rightarrow$ Turf Owner accepts or rejects request $\rightarrow$ Player sees updated status.
   - **Do NOT introduce out-of-scope features** (payments, wallets, peer-to-peer training, matchmaking chat, equipment rental transactions, complex coach bookings, tournament systems).
   - Non-MVP features must be represented only via minimal placeholders or "Coming Soon" sections.

3. **No Assumptions on Architecture Without Confirmation:**
   - The technology stack, database schema, UI color scheme, and deployment pipelines proposed in `docs/` are recommendations awaiting user sign-off.
   - Do not finalize decisions independently if ambiguity exists; document trade-offs and request clarification.

4. **Preserve Workspace Hygiene:**
   - Do not alter or overwrite unrelated existing directories or files located in the parent workspace.
   - Keep the codebase modular, clean, and maintainable.

---

## 2. Core Architectural & Technical Standards

When implementation is approved, agents must strictly follow these rules:

### A. Full-Stack Authenticity (No Mock-Only Shortcuts)
- This is **not** a clickable prototype or frontend-only mockup with fake in-memory state.
- Data must persist across application restarts in a real relational database (PostgreSQL proposed).
- Business logic (pricing calculations, conflict detection, authorization checks) must execute and be validated on the backend.

### B. Mobile-First & Pragmatic UI/UX
- **Mandatory Design Rulebook:** All frontend work must strictly comply with [`docs/UI_UX_DESIGN_RULES.md`](./docs/UI_UX_DESIGN_RULES.md).
- **Core UX Priority:** Prioritize **functionality, accessibility (WCAG 2.2 AA), performance, and simplicity** over decorative appearance.
- **Rule Hierarchy:** Treat essential rules (Fitts's law 44–48px hit areas, Hick's law single primary action, Doherty threshold <400ms feedback, truthful status) as **mandatory**. Treat stylistic enhancements (OKLCH gradients, micro-staggers, 3D squash/stretch) as **strictly optional and context-dependent**.
- **No Demonstrative Featuritis:** Never introduce unnecessary animations, components, or visual flair simply to demonstrate a design technique.
- **Anti-AI-Slop Directives:** Ban habitual decorative patterns (arrows on every button, pulsing green dots, blurry hero glows, excessive card wrapping, arbitrary italic words). Never fabricate ratings, availability, or verification badges. Never show a success state before backend confirmation.
- **Player Dashboard Inspiration:** Adopt the top-level convenience of apps like Swiggy (prominent top service options: *Rent Equipment* [placeholder], *Book Court* [active], *Assemble Players* [placeholder]).
- **Responsive Standard:** Flawless rendering from 320px/360px up to 1440px desktop screens.

### C. Security & Authorization
- **Phone Number Identification:** Phone number acts as the primary account identifier, paired with secure password hashing (Argon2id or bcrypt).
- **Backend-Enforced RBAC:** Every mutation and query must verify the authenticated user's session and role (`PLAYER`, `OWNER`, `COACH`, `ADMIN`).
- **Data Isolation:** Turf owners must never view, edit, or manage turfs, slots, or bookings belonging to other owners.
- **Double-Booking Prevention:** The database and booking transaction layer must atomically prevent overlapping accepted bookings for the same court slot.
- **Environment Secrets:** Never expose API keys, database credentials, or storage service secrets to client bundles.

### D. Timezone & Currency Consistency
- **Timezone:** Standardize all user-facing schedules, availability slots, and booking timestamps on `Asia/Kolkata` (IST, UTC+05:30).
- **Currency:** All rates and booking totals must be represented in Indian Rupees (`INR` / `₹`). Store amounts in integer minor units (paise) or precise decimals to prevent floating-point discrepancies.

---

## 3. Project Documentation Index

Before proposing changes, creating components, or implementing endpoints, read the relevant specification file:

| Document | Purpose |
| :--- | :--- |
| [`README.md`](./README.md) | Project summary, status, proposed stack, and navigation |
| [`docs/PROJECT_CONTEXT.md`](./docs/PROJECT_CONTEXT.md) | Grand vision, problem statement, user roles, ecosystem synergy |
| [`docs/MVP_REQUIREMENTS.md`](./docs/MVP_REQUIREMENTS.md) | Strict in-scope vs. out-of-scope boundaries, acceptance criteria |
| [`docs/USER_FLOWS.md`](./docs/USER_FLOWS.md) | Step-by-step user journeys and Mermaid sequence diagrams |
| [`docs/UI_UX_DESIGN_RULES.md`](./docs/UI_UX_DESIGN_RULES.md) | **Mandatory** UX laws, anti-AI-slop rules, motion standards, and UI audit checklist |
| [`docs/UI_UX_GUIDELINES.md`](./docs/UI_UX_GUIDELINES.md) | Mobile-first design system, typography, components, wireframes |
| [`docs/SYSTEM_ARCHITECTURE.md`](./docs/SYSTEM_ARCHITECTURE.md) | Proposed stack, component topology, RBAC, deployment model |
| [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md) | Relational ERD, table definitions, constraints, concurrency rules |
| [`docs/API_SPECIFICATION.md`](./docs/API_SPECIFICATION.md) | RESTful API routes, payloads, status codes, error handling |
| [`docs/AUTH_AND_SECURITY.md`](./docs/AUTH_AND_SECURITY.md) | Auth workflow, phone verification roadmap, RBAC matrix, file security |
| [`docs/DEVELOPMENT_PLAN.md`](./docs/DEVELOPMENT_PLAN.md) | 10-phase sequential execution roadmap and completion gates |
| [`docs/TESTING_PLAN.md`](./docs/TESTING_PLAN.md) | Test suites, concurrency testing, and pitch demonstration script |
| [`docs/FUTURE_SCOPE.md`](./docs/FUTURE_SCOPE.md) | Post-MVP roadmap: Payments, P2P training, Matchmaking, Gear rental |

---

## 4. Change Control & Modification Protocol

1. **Check Scope First:** Compare any requested change against `docs/MVP_REQUIREMENTS.md`. If a requested feature belongs in `docs/FUTURE_SCOPE.md`, alert the user and seek explicit confirmation before proceeding.
2. **Read Design Rules First:** Read [`docs/UI_UX_DESIGN_RULES.md`](./docs/UI_UX_DESIGN_RULES.md) before writing or touching any frontend code.
3. **Mandatory UI Quality Audit:** Perform and document a UI quality audit using the Section 8 acceptance checklist from `docs/UI_UX_DESIGN_RULES.md` after every significant frontend change. Fix usability and accessibility issues before aesthetic refinements.
4. **Atomic & Documented Changes:** When modifying schemas, APIs, or user flows, update the corresponding documentation files in `docs/` simultaneously.
5. **Seek Approval:** For architectural changes (e.g., introducing new external third-party services, altering core database tables, switching frameworks), formulate a clear proposal with pros/cons and obtain user confirmation before writing code.
