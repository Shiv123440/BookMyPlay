# BookMyPlay — User Flows & Interaction Workflows

---

## 1. Global User Journeys Overview

The BookMyPlay MVP is structured around three primary user roles:
- **Player:** Discover courts, view slot availability, submit booking requests, track reservation status.
- **Turf / Equipment Owner:** Onboard venues, upload photographs, set pricing/hours, block slots, accept/reject booking requests.
- **Coach:** Register profile, access placeholder dashboard for Phase 2 expansion.

---

## 2. Authentication & Onboarding Flows

### 2.1 Landing & Role-Based Entry
```mermaid
flowchart TD
    Start([User visits BookMyPlay]) --> CheckSession{Active Session Cookie?}
    CheckSession -- Yes --> RedirectRole[Redirect to Role Dashboard]
    CheckSession -- No --> AuthScreen[Landing / Auth Screen]

    AuthScreen --> TabSelect{Select Action}
    TabSelect -- Register --> RoleSelect[Select Role: Player / Owner / Coach]
    TabSelect -- Login --> LoginForm[Phone + Password Form]

    RoleSelect --> RegForm[Fill Role-Specific Form]
    RegForm --> SubmitReg[Submit Registration]
    SubmitReg --> CreateSession[Issue HTTP-only Session Cookie]
    CreateSession --> RedirectRole

    LoginForm --> VerifyCreds{Valid Phone & Password?}
    VerifyCreds -- No --> ShowErr[Show Invalid Credentials Error]
    VerifyCreds -- Yes --> CreateSession
```

### 2.2 Role-Specific Onboarding Details
- **Player Registration:**
  - Input: Full Name, Phone (10 digits), Password ($\ge 6$ chars).
  - Post-Action: Direct redirect to `Player Dashboard` (`/player/book-court`).
- **Owner Registration:**
  - Input: Full Name, Phone (10 digits), Password ($\ge 6$ chars).
  - Post-Action: Direct prompt: *"Welcome! Let's list your first turf to start receiving bookings."* $\rightarrow$ redirects to `Add Turf` (`/owner/turfs/new`).
- **Coach Registration:**
  - Input: Full Name, Phone (10 digits), Password, Primary Sport.
  - Post-Action: Direct redirect to `Coach Dashboard` (`/coach/dashboard`).

---

## 3. Turf Management Flows (Owner Panel)

### 3.1 Turf Creation & Photo Upload Flow
```mermaid
sequenceDiagram
    autonumber
    actor Owner as Turf Owner
    participant Web as Web Frontend (Mobile/Desktop)
    participant API as Backend API
    participant Storage as Media Storage (Supabase)
    participant DB as PostgreSQL Database

    Owner->>Web: Clicks "Add New Turf"
    Web->>Owner: Displays Turf Details Form
    Owner->>Web: Fills Name, Address, City, Sports, Rate, Hours
    Owner->>Web: Selects photos from device
    Web->>Storage: Direct/Presigned upload of images (max 5MB)
    Storage-->>Web: Returns public image URLs
    Owner->>Web: Re-orders & selects Primary Cover Photo
    Owner->>Web: Clicks "Publish Turf Listing"
    Web->>API: POST /api/turfs (payload + image URLs)
    API->>API: Validate hours, rate > 0, required fields
    API->>DB: INSERT into turfs & turf_images
    DB-->>API: Confirmed creation
    API-->>Web: HTTP 201 Created
    Web->>Owner: Redirects to "My Turfs" with Success Toast
```

### 3.2 Pricing & Operating Hours Update Flow
- Owner opens `My Turfs` $\rightarrow$ selects turf $\rightarrow$ clicks `Edit Details`.
- Owner changes `hourly_rate_inr` (e.g., ₹800 to ₹1000) or updates `opening_time` / `closing_time`.
- Upon submit, backend validates inputs and commits the update.
- **Integrity Rule:** Previously created pending or accepted bookings retain their original snapshotted rate (`hourly_rate_inr`).

### 3.3 Availability & Manual Slot Blocking Flow
```mermaid
flowchart TD
    Owner[Turf Owner] --> OpenCalendar[Open Availability Calendar]
    OpenCalendar --> SelectDate[Select Date]
    SelectDate --> FetchSlots[Fetch 1-Hour Generated Slots]
    FetchSlots --> DisplayStatus{Slot Status}

    DisplayStatus -- Available --> BlockBtn[Click 'Block Slot']
    DisplayStatus -- Blocked --> UnblockBtn[Click 'Unblock Slot']
    DisplayStatus -- Accepted Booking --> ViewBooking[View Confirmed Booking Info]

    BlockBtn --> APIBlock[POST /api/turfs/:id/availability-blocks]
    APIBlock --> DBCommit[Record block in database]
    DBCommit --> UpdateUI[Slot turns Grey / Blocked]

    UnblockBtn --> APIUnblock[DELETE /api/turfs/:id/availability-blocks/:blockId]
    APIUnblock --> DBDelete[Remove block record]
    DBDelete --> UpdateUI2[Slot turns Green / Available]
```

---

## 4. Player Discovery & Booking Flow

### 4.1 Discovery & Slot Selection
```mermaid
flowchart TD
    Player[Player on Mobile] --> NavChoice{Top Service Navigation}
    NavChoice -- Rent Equipment --> EquipPlaceholder[Placeholder: Coming in Phase 2]
    NavChoice -- Assemble Players --> PlayerPlaceholder[Placeholder: Coming in Phase 3]
    NavChoice -- Book Court --> CourtFeed[Active Turf Feed]

    CourtFeed --> FilterCity[Browse active turfs with cover photos & rates]
    FilterCity --> TapCard[Tap Turf Card]
    TapCard --> DetailView[Turf Detail Page: Photos, Amenities, Location]
    DetailView --> SelectDate[Choose Target Date]
    SelectDate --> LoadSlots[Load 1-Hour Slots for Target Date]

    LoadSlots --> SlotCheck{Slot Status}
    SlotCheck -- Accepted / Blocked --> DisabledSlot[Slot disabled: 'Unavailable']
    SlotCheck -- Available --> SelectSlot[Tap Slot to Highlight]

    SelectSlot --> Summary[Show Booking Summary: Duration, Rate, Total Amount ₹]
    Summary --> SubmitReq[Click 'Submit Booking Request']
```

### 4.2 Booking Request Submission & Lifecycle
```mermaid
sequenceDiagram
    autonumber
    actor Player as Player
    participant Web as Web Frontend
    actor Owner as Turf Owner
    participant API as Backend API
    participant DB as PostgreSQL Database

    Player->>Web: Taps "Submit Booking Request"
    Web->>API: POST /api/bookings (turf_id, date, start_time, end_time)
    API->>DB: Check if slot already ACCEPTED or BLOCKED
    alt Slot is already booked/blocked
        DB-->>API: Conflict found
        API-->>Web: HTTP 409 Conflict ("Slot no longer available")
        Web-->>Player: Shows error toast & refreshes slots
    else Slot is free
        API->>DB: INSERT into bookings (status='PENDING', price snapshotted)
        DB-->>API: Created booking record
        API-->>Web: HTTP 201 Created
        Web-->>Player: Shows "Request Sent to Owner!" & navigates to My Bookings
    end

    Note over Player,Owner: Owner receives request in their Dashboard

    Owner->>API: GET /api/owner/bookings (Pending requests)
    API-->>Owner: Displays: Player Name, Phone, Slot, Amount ₹

    alt Owner Accepts Booking
        Owner->>API: PATCH /api/owner/bookings/:id/accept
        API->>DB: BEGIN TRANSACTION (SERIALIZABLE)
        API->>DB: Update target booking status = 'ACCEPTED'
        API->>DB: Update all OTHER pending bookings for this exact slot = 'REJECTED'
        API->>DB: COMMIT TRANSACTION
        API-->>Owner: Success confirmation
    else Owner Rejects Booking
        Owner->>API: PATCH /api/owner/bookings/:id/reject
        API->>DB: Update target booking status = 'REJECTED'
        API-->>Owner: Request declined
    end

    Player->>API: GET /api/player/bookings
    API-->>Player: Returns updated status: ACCEPTED or REJECTED
```

---

## 5. Booking Status State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Player submits booking request
    PENDING --> ACCEPTED: Owner approves request (Slot Locked)
    PENDING --> REJECTED: Owner declines request
    PENDING --> REJECTED: Auto-rejected when another request for same slot is accepted
    PENDING --> CANCELLED: Player withdraws request before owner action
    ACCEPTED --> COMPLETED: Slot end time passes
    REJECTED --> [*]
    CANCELLED --> [*]
    COMPLETED --> [*]
```

### State Definitions & Permissions:
1. `PENDING`: Waiting for turf owner review. Player may cancel. Slot remains open for other players to submit concurrent requests.
2. `ACCEPTED`: Confirmed reservation. Slot is immediately locked for all other players and marked unavailable on the calendar.
3. `REJECTED`: Declined by owner or automatically rejected due to another accepted reservation on the same slot.
4. `CANCELLED`: Withdrawn by the player prior to owner decision.
5. `COMPLETED`: Informational terminal state when the booked date and time has passed.
