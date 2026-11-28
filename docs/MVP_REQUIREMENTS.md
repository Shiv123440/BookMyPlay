# BookMyPlay — MVP Requirements & Scope Specification

---

## 1. MVP Purpose & Scope Boundary

The objective of the BookMyPlay Minimum Viable Product (MVP) is to build a focused, functional, and reliable full-stack web application tailored for **live demonstration and commercial pitching to real turf owners**.

The MVP establishes the operational loop between **Turf Owners** (who list venues, manage prices, and approve/reject bookings) and **Players** (who discover venues and submit reservation requests).

---

## 2. In-Scope vs. Out-of-Scope Matrix

| Category | In-Scope (MVP) | Out-of-Scope (Deferred to Post-MVP) |
| :--- | :--- | :--- |
| **Authentication** | Phone number + password authentication with role selection (`PLAYER`, `OWNER`, `COACH`). Secure password hashing, HTTP-only session cookies. | Real SMS OTP integration (mock/simulated OTP permitted for dev), Google/Social OAuth, Forgot password via SMS. |
| **User Roles** | Player, Turf/Equipment Owner, Coach. Distinct onboarding and dashboards for each. | Multi-role switching on a single account, administrative superuser panel. |
| **Turf Management** | Create turf listing (name, sports, address, city, hours, hourly rate, amenities, size). Edit turf, toggle active status. | Dynamic pricing, weekend surcharges, peak-hour rate rules, turf floor plans/court layout visualizers. |
| **Turf Media** | Multi-photo upload, image preview, removal, primary cover photo selection, persistent storage. | Video tours, 360-degree panoramas, automated image watermarking. |
| **Availability** | Hourly operating hours, 1-hour slot generation, manual slot blocking by owner. | Half-hour / custom slot durations, recurring automated maintenance blocks, automated holiday schedules. |
| **Booking Flow** | Player selects date & slot, submits booking request. Owner accepts or rejects. Status tracking (`PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED`). | Payment gateway (Razorpay/UPI), upfront deposits, cancellation fee deductions, instant auto-confirmations. |
| **Concurrency** | Atomic prevention of overlapping accepted bookings. Graceful resolution of conflicting pending requests. | Automated waiting list queue, real-time bid auctions for peak slots. |
| **Player Panel** | Top service navigation (Swiggy-inspired: *Rent Equipment*, *Book Court*, *Assemble Players*), Court discovery, turf details, booking history. | Full equipment rental checkout, player matchmaking, in-app messaging/chat, team creation, peer training booking. |
| **Coach Panel** | Registration, login, basic profile view, minimal placeholder dashboard ("Coming Soon"). | Coaching packages, student progress tracking, batch scheduling, paid session booking. |

---

## 3. Functional Requirements by User Role

### 3.1 Authentication & Registration

- **REQ-AUTH-01 (Role Selection):** On initial entry, the landing screen must present a clean, unbloated view with BookMyPlay branding, login/register tabs, and clear role selection buttons:
  - *Player*
  - *Turf / Equipment Owner*
  - *Coach*
- **REQ-AUTH-02 (Player Registration):** Required fields: Full Name, Phone Number (10 digits), Password (min 6 characters).
- **REQ-AUTH-03 (Owner Registration):** Required fields: Full Name, Phone Number, Password. Upon registration, owner is directed to create their first turf listing.
- **REQ-AUTH-04 (Coach Registration):** Required fields: Full Name, Phone Number, Password, and optional Primary Sport. Directed to minimal dashboard.
- **REQ-AUTH-05 (Authentication & Sessions):** Users authenticate via Phone Number + Password. Sessions persist across browser reloads via secure HTTP-only cookies until explicit logout or expiration.
- **REQ-AUTH-06 (Verification Boundaries):** The system must not show fake or misleading "Verified" badges. Phone number verification will use an explicit development mock OTP until commercial SMS providers are integrated.

### 3.2 Player Panel

- **REQ-PLY-01 (Top-Level Service Navigation):** The player home screen must prominently feature three top-level service options (Swiggy-inspired simplicity):
  1. **Book Court** *(Active)*
  2. **Rent Equipment** *(Minimal placeholder / Coming Soon)*
  3. **Assemble Players** *(Minimal placeholder / Coming Soon)*
- **REQ-PLY-02 (Turf Discovery):** The "Book Court" view displays an unbloated card list of active turfs showing:
  - Cover photo
  - Turf Name & City/Area
  - Supported sports tags (e.g., Football, Cricket, Badminton)
  - Hourly rate in INR (e.g., `₹800 / hour`)
- **REQ-PLY-03 (Turf Detail View):** Displays full photo carousel/grid, full address, description, opening/closing hours, available amenities (e.g., Floodlights, Parking, Changing Room), and date picker.
- **REQ-PLY-04 (Slot Selection & Request Submission):**
  - Displays generated 1-hour slots for the selected date.
  - Slots already accepted or blocked by the owner must be visually disabled and unclickable.
  - Player selects an available slot and submits a booking reservation request.
  - Booking amount is calculated as `Duration (hours) * Current Hourly Rate`.
- **REQ-PLY-05 (Price Snapshot):** When a request is created, the hourly rate and total price are snapshotted in the booking record to guarantee price integrity even if the owner changes rates later.
- **REQ-PLY-06 (Booking History & Status Tracking):** Players have a dedicated "My Bookings" screen displaying past and upcoming requests with their real-time status:
  - `PENDING` (Waiting for owner approval)
  - `ACCEPTED` (Confirmed reservation)
  - `REJECTED` (Declined by owner)
  - `CANCELLED` (Withdrawn by player prior to acceptance)
  - `COMPLETED` (Slot time has elapsed)

### 3.3 Turf / Equipment Owner Panel

- **REQ-OWN-01 (Owner Dashboard Overview):** Displays a minimal, distraction-free summary:
  - Total Listed Turfs count
  - Pending Booking Requests count
  - Upcoming Confirmed Bookings count
  - Quick action: "Add New Turf"
- **REQ-OWN-02 (Turf Creation & Editing):**
  - Required fields: Turf Name, Address, City, Supported Sports (multi-select/tags), Hourly Booking Rate (INR), Opening Time (HH:MM), Closing Time (HH:MM).
  - Optional fields: Description, Contact Number, Amenities list, Turf Dimensions/Size.
  - Active/Inactive toggle to pause public visibility without deleting data.
  - Supports multiple turf listings under one owner account.
- **REQ-OWN-03 (Turf Photo Management):**
  - Ability to upload multiple images (JPEG, PNG, WebP; max 5MB each).
  - Preview uploaded images before saving.
  - Delete individual images.
  - Assign one photo as the primary cover photo for search cards.
  - At least one photograph is required to publish/activate a listing.
- **REQ-OWN-04 (Pricing Management):**
  - Simple hourly rate in Indian Rupees (`INR`).
  - Updates apply immediately to future booking requests without altering existing pending/accepted reservations.
- **REQ-OWN-05 (Availability & Slot Blocking):**
  - Displays a daily calendar of 1-hour slots based on operating hours.
  - Owner can manually toggle any open slot to "Blocked" (for maintenance, rain, private offline coaching, or offline walk-ins).
  - Blocked slots immediately reflect as unavailable on the player discovery side.
- **REQ-OWN-06 (Booking Request Review & Action):**
  - Incoming requests list displays: Player Name, Player Phone, Date, Time Slot, Duration, and Total Amount.
  - Owner actions: **Accept** or **Reject**.
  - Accepting a request changes status to `ACCEPTED` and locks that slot.
  - Rejecting a request changes status to `REJECTED` and frees the slot (unless manually blocked).
- **REQ-OWN-07 (Conflict Resolution on Acceptance):**
  - If multiple players submit pending requests for the exact same slot, accepting one request must atomically transition all other overlapping pending requests to `REJECTED` (with an automated reason: "Slot booked by another player") to prevent conflicting double bookings.

### 3.4 Coach Panel

- **REQ-CCH-01 (Coach Onboarding):** Lightweight registration with Full Name, Phone, Password, and Primary Sport.
- **REQ-CCH-02 (Coach Placeholder Dashboard):** Clean interface with profile information and a clear message: *"Professional coaching services and academy listings are launching soon in Phase 2."*

---

## 4. Non-Functional Requirements

| Metric | Target | Rationale |
| :--- | :--- | :--- |
| **Mobile Responsiveness** | Flawless rendering from 360px viewport width | Pitch demonstrations will be conducted primarily on smartphones. |
| **Performance** | First Contentful Paint < 1.8s; Page navigation < 500ms | Turf owners will lose confidence if the app feels sluggish. |
| **Data Integrity** | Strict ACID transactional isolation on booking acceptance | Prevents race-condition double bookings under concurrent requests. |
| **Timezone Precision** | Standardized `Asia/Kolkata` (IST / UTC+05:30) | Avoids midnight rollover bugs and offset discrepancies on mobile clients. |
| **Monetary Precision** | Integers (paise) or Numeric(10,2) | Prevents IEEE 754 floating-point rounding errors during rate calculation. |
| **Security** | Zero plain-text passwords; parameterized queries; RBAC | Protects user confidentiality and prevents unauthorized profile manipulation. |

---

## 5. Acceptance Criteria & 20-Step Demonstration Script

The MVP is complete and ready for turf owner pitching when all 20 steps of the following scenario execute successfully:

1. Open BookMyPlay on a mobile smartphone browser.
2. Select **Turf / Equipment Owner** role.
3. Register using Full Name, Phone Number, and Password.
4. Auto-redirect to the Owner Dashboard.
5. Click **Add New Turf**.
6. Enter turf details (e.g., "Skyline Arena", Football & Cricket, Raipur, ₹900/hr, 06:00 to 23:00).
7. Upload at least 2 real turf photographs; designate one as Cover Photo.
8. Submit and publish the turf listing.
9. Verify listing appears in "My Turfs" as active.
10. Log out or open a separate incognito/mobile session.
11. Select **Player** role and register as a new player.
12. Land on Player Dashboard and observe the top navigation (**Book Court** active).
13. View the newly created "Skyline Arena" card in the discovery feed.
14. Tap the card to open Turf Details; verify photos, amenities, and hourly rate.
15. Select tomorrow's date and choose an available 18:00 - 19:00 slot.
16. Submit the booking request.
17. Open "My Bookings" and verify the request is listed with status `PENDING`.
18. Switch back to the Turf Owner session and open "Booking Requests".
19. Inspect the incoming request from the player and tap **Accept**.
20. Switch back to the Player session and verify the status has dynamically updated to `ACCEPTED`, and verify that the 18:00 - 19:00 slot is now blocked for all other players.
