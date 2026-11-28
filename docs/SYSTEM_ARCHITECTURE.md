# BookMyPlay — System Architecture Specification

---

## 1. High-Level Architectural Diagram

BookMyPlay is designed as a **modular monolithic web application** leveraging a modern full-stack framework with a managed relational database and cloud object storage.

```mermaid
graph TD
    subgraph ClientLayer["Client Layer (Mobile / Desktop Web)"]
        Browser["Mobile/Desktop Browser"]
        PWA["Responsive Viewport (360px+)"]
    end

    subgraph AppServer["Application & API Server (Next.js App Router / Vercel)"]
        EdgeRouter["Next.js Edge Middleware (Session & RBAC Guard)"]
        UIComponents["React Server & Client Components"]
        APIRoutes["Server Actions & API Route Handlers"]
        ZodValidator["Zod Schema Validation Layer"]
        AuthModule["Auth & Session Management"]
        BookingEngine["Booking & Concurrency Engine"]
    end

    subgraph DataLayer["Persistence & Storage Layer (Supabase)"]
        PostgresDB[("PostgreSQL 15+ (Relational Database)")]
        StorageBuckets["Object Storage (Turf Photos CDN)"]
        Pooler["pgBouncer Connection Pooler"]
    end

    Browser --> EdgeRouter
    EdgeRouter --> UIComponents
    UIComponents --> APIRoutes
    APIRoutes --> ZodValidator
    ZodValidator --> AuthModule
    ZodValidator --> BookingEngine
    AuthModule --> Pooler
    BookingEngine --> Pooler
    Pooler --> PostgresDB
    UIComponents -.Direct Upload/Read.-> StorageBuckets
```

---

## 2. Technology Stack Evaluation & Recommendation

### 2.1 Recommended Stack

| Component | Technology | Primary Rationale |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14+ (App Router)** | Unifies React frontend and server API endpoints in a single TypeScript codebase, eliminating CORS complexity, duplicate types, and separate deployment repositories. |
| **Language** | **TypeScript** | End-to-end type safety spanning database schemas, API contracts, and UI components. |
| **Styling** | **Tailwind CSS** | Rapid mobile-first responsive utility styling with zero runtime bundle overhead. |
| **Database** | **PostgreSQL (via Supabase)** | Relational rigor required for atomic locking, foreign key integrity, and ACID transactions during booking requests. |
| **ORM / Query Layer**| **Prisma OR Drizzle ORM** | Type-safe query building and automated database migrations. (Drizzle recommended for low overhead). |
| **Object Storage** | **Supabase Storage** | S3-compatible, managed media bucket with public CDN delivery for turf facility photographs. |
| **Deployment** | **Vercel** | Native zero-configuration hosting for Next.js with global CDN edge routing and preview builds. |

### 2.2 Alternative Stacks Considered

| Stack | Advantages | Why Not Selected for MVP |
| :--- | :--- | :--- |
| **MERN (MongoDB, Express, React, Node)** | Familiar to many developers; flexible schema. | MongoDB lacks native multi-document relational constraints out-of-the-box, increasing risk of double-booking slot anomalies. Managing two repositories (Express backend + Vite React frontend) slows MVP iteration. |
| **Python / Django + React** | Built-in admin panel and robust ORM. | Requires dual-server deployment (Python WSGI + Node/Vite), higher hosting costs, slower startup latency on free/starter tiers. |
| **Firebase (Firestore + React)** | Fast real-time listeners, serverless. | NoSQL Firestore makes strict date-slot queries and concurrency locks complex and prone to edge-case race conditions. Vendor lock-in. |

---

## 3. Frontend Architecture

### 3.1 Component Organization & Rendering Strategy
- **Server Components (RSC):** Utilized for initial data fetching (e.g., loading turf listings on `/player/book-court`, loading owner's listings on `/owner/turfs`). Eliminates client-side loading waterfalls and delivers instant HTML to mobile browsers.
- **Client Components (`'use client'`):** Utilized strictly for interactive UI elements:
  - Role selection tab switcher
  - Dynamic date-picker and slot selection pills
  - Image upload with client-side thumbnail preview
  - Modal confirmations and status badge updates
- **State Management:**
  - Lightweight approach avoiding Redux/Zustand bloat for the MVP.
  - URL Query Parameters (`?date=2026-11-29&sport=football`) act as the single source of truth for filters and dates, enabling easy sharing and back-button functionality.
  - Server Action state and React 19 `useActionState` / `useOptimistic` for instantaneous UI feedback.

---

## 4. Backend & API Architecture

### 4.1 Request Pipeline
Every mutating API request follows a strict, predictable pipeline:

```mermaid
flowchart LR
    Req[Incoming HTTP Request] --> M1[Middleware: Extract Session Cookie]
    M1 --> M2[RBAC Guard: Verify Role]
    M2 --> M3[Zod Validation: Validate Payload]
    M3 --> M4[Business Logic: Concurrency / Rates]
    M4 --> M5[DB Transaction: Atomic Commit]
    M5 --> Res[HTTP Response 200/201]
```

1. **Authentication Guard:** Reads the secure HTTP-only session cookie. If missing or expired, halts with `401 Unauthorized`.
2. **Role Guard:** Verifies the user's role against route permissions (e.g., only `OWNER` can call `/api/owner/*`). If mismatched, halts with `403 Forbidden`.
3. **Zod Schema Validation:** Parses and sanitizes input data (stripping extra fields, verifying phone formats, checking time validity). If invalid, returns `422 Unprocessable Entity` with exact field errors.
4. **Transaction Boundary:** Wraps slot conflict checks and booking status transitions inside a PostgreSQL `SERIALIZABLE` or `READ COMMITTED` transaction with `SELECT ... FOR UPDATE` row locks to guarantee zero double bookings.

---

## 5. Storage Architecture (Turf Photographs)

- **Bucket Configuration:** Supabase Storage bucket `turf-media` configured for public reads and authenticated uploads.
- **File Validation:**
  - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`.
  - Max file size: `5 MB` per file.
  - Client-side compression recommended prior to upload to optimize mobile data consumption.
- **Key Hierarchy:**  
  `turf-media/{owner_id}/{turf_id}/{uuid}.webp`
- **Database Link:** Only the resulting public URL or relative storage path is saved in the `turf_images` database table, together with `is_cover` boolean and `display_order`.

---

## 6. Role-Based Access Control (RBAC) Matrix

| Resource / Endpoint | Unauthenticated | Player | Turf Owner | Coach |
| :--- | :---: | :---: | :---: | :---: |
| View Active Turfs & Slots | Yes | Yes | Yes | Yes |
| View Turf Details | Yes | Yes | Yes | Yes |
| Submit Booking Request | No | **Yes** | No | No |
| View "My Bookings" | No | **Yes (Own only)** | No | No |
| Cancel Booking Request | No | **Yes (Own pending)** | No | No |
| Create / Edit Turf Listing | No | No | **Yes (Own only)** | No |
| Upload Turf Photos | No | No | **Yes (Own only)** | No |
| Manage Availability & Blocks| No | No | **Yes (Own only)** | No |
| Accept / Reject Bookings | No | No | **Yes (Own only)** | No |
| Access Coach Dashboard | No | No | No | **Yes** |

---

## 7. Deployment & Environment Strategy

- **Development:** Local Next.js dev server connected to a cloud Supabase staging database or local Docker PostgreSQL instance.
- **Production:** Vercel Edge Network serving Next.js, with production Supabase PostgreSQL and Storage located in the `ap-south-1` (Mumbai) region for minimal latency to users in India.
- **Environment Secrets:**
  - `DATABASE_URL`: Connection string with connection pooling (`pgbouncer=true`).
  - `DIRECT_URL`: Non-pooled direct database URL for running migrations.
  - `SESSION_SECRET`: 32+ byte cryptographic secret for signing session cookies.
  - `SUPABASE_URL` & `SUPABASE_ANON_KEY`: Client-facing storage config.
  - `SUPABASE_SERVICE_ROLE_KEY`: Strictly server-side secret for storage management.

---

## 8. Architectural Decisions Awaiting User Approval

Before code execution starts, the user must explicitly approve:
1. **Next.js 14+ (App Router) + Supabase (PostgreSQL + Storage)** as the definitive MVP stack.
2. **Phone Number + Password** as the primary authentication mechanism with development mock OTP.
3. **1-Hour Standard Slot Interval** for the initial MVP availability system.
4. **Vercel + Supabase Mumbai (`ap-south-1`)** as the deployment target.
