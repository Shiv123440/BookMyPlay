# BookMyPlay — Comprehensive Quality Assurance & Testing Plan

---

## 1. Testing Strategy Overview

The testing strategy ensures the BookMyPlay MVP is rock-solid for live turf owner pitches, with strict verification of:
1. **Authentication & Role Boundaries:** Preventing unauthorized cross-role data leaks.
2. **Booking Concurrency & State Integrity:** Ensuring two players can never simultaneously book the same slot.
3. **Mobile Usability & Touch Ergonomics:** Guaranteeing smooth performance on smartphone browsers (iOS Safari, Android Chrome).
4. **Data Persistence:** Confirming zero reliance on ephemeral client-only mock states.

---

## 2. Test Suites & Verification Matrix

### 2.1 Authentication & Registration Tests (TC-AUTH)

| Test ID | Test Case Description | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **TC-AUTH-01** | Register Player with valid 10-digit phone and 6+ char password. | HTTP 201 Created; session cookie issued; redirects to `/player/book-court`. | Profile stored in DB; cookie present. |
| **TC-AUTH-02** | Register with invalid phone number (e.g., `12345` or letters). | Form shows inline validation error; submission blocked. | No network request or HTTP 422. |
| **TC-AUTH-03** | Register using an already existing phone number. | HTTP 409 Conflict with message "Phone number already registered". | Clear user error displayed. |
| **TC-AUTH-04** | Login with incorrect password. | HTTP 401 Unauthorized with message "Invalid phone or password". | Session not created. |
| **TC-AUTH-05** | Direct navigation to `/owner/dashboard` without active session. | Intercepted by middleware; redirected to `/login`. | Protected page inaccessible. |
| **TC-AUTH-06** | Authenticated Player attempts to access `/owner/dashboard`. | Intercepted by middleware; HTTP 403 Forbidden or redirected. | Strict role isolation enforced. |

### 2.2 Turf Management Tests (TC-TRF)

| Test ID | Test Case Description | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **TC-TRF-01** | Create turf with valid data and at least 1 photo. | HTTP 201 Created; turf appears in "My Turfs" list. | Turf row in DB with owner foreign key. |
| **TC-TRF-02** | Create turf with missing name or rate $\le 0$. | Form validation blocks submit; highlights invalid fields. | No database entry created. |
| **TC-TRF-03** | Upload photo exceeding 5MB or non-image format (`.pdf`). | Client-side and server-side validation reject file with clear warning. | File not uploaded to storage. |
| **TC-TRF-04** | Update hourly rate from ₹800 to ₹1000. | Success toast displayed; new rate appears on public discovery cards. | Rate updated in DB. |
| **TC-TRF-05** | Owner A attempts to edit or delete Turf owned by Owner B. | Server responds with HTTP 403 Forbidden. | Cross-tenant mutation blocked. |

### 2.3 Availability & Manual Blocking Tests (TC-AVL)

| Test ID | Test Case Description | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **TC-AVL-01** | Owner sets hours 06:00 to 22:00. | System calculates exactly 16 one-hour slots for the day. | Slots generated accurately. |
| **TC-AVL-02** | Owner manually blocks 18:00 - 19:00 slot for maintenance. | Slot visually changes to "Blocked"; Player sees slot as "Unavailable". | Record saved in `turf_availability_blocks`. |
| **TC-AVL-03** | Owner unblocks previously blocked slot. | Slot returns to "Available" for players. | Block row deleted from DB. |

### 2.4 Booking Lifecycle & Concurrency Tests (TC-BKG)

| Test ID | Test Case Description | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **TC-BKG-01** | Player submits booking request for open slot. | Booking created with status `PENDING`; snapshotted rate preserved. | Appears in Player's "My Bookings" and Owner's "Requests". |
| **TC-BKG-02** | Turf Owner accepts booking request. | Booking transitions to `ACCEPTED`; slot becomes unavailable to all players. | Status updated in DB; slot locked. |
| **TC-BKG-03** | Turf Owner rejects booking request. | Booking transitions to `REJECTED`; slot remains open for others. | Player sees rejected badge; slot free. |
| **TC-BKG-04** | **Concurrency Test:** Player 1 and Player 2 both submit `PENDING` requests for same slot. Owner accepts Player 1. | Player 1's request becomes `ACCEPTED`. Player 2's request is atomically transitioned to `REJECTED` ("Slot booked"). | Zero double bookings; DB partial unique index satisfied. |
| **TC-BKG-05** | Player cancels their `PENDING` request before owner acts. | Booking transitions to `CANCELLED`. | Request disappears from owner's actionable queue. |

### 2.5 Mobile Responsiveness, Ergonomics & Design Audit Tests (TC-MOB)

| Test ID | Test Case Description | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **TC-MOB-01** | Render Player & Owner dashboards at 360px viewport (e.g. Galaxy S8). | Zero horizontal scrolling; text does not overflow cards. | Responsive layout passes. |
| **TC-MOB-02** | Touch target validation on slot buttons and action CTAs. | All interactive elements are at least 44–48 CSS px. | Passes Chrome Lighthouse accessibility audit $\ge 90$. |
| **TC-MOB-03** | Photo carousel swipe interaction on mobile touch screens. | Smooth touch swipe left/right across turf facility images. | Fluid gesture response. |
| **TC-MOB-04** | Mandatory UI Quality Audit ([`docs/UI_UX_DESIGN_RULES.md`](./UI_UX_DESIGN_RULES.md) §8). | 9-point acceptance checklist verified (truthful copy, responsive layouts, no AI slop, WCAG 2.2 AA contrast, truthful feedback). | 100% checklist verification. |

---

## 3. End-to-End Live Pitch Demonstration Script

This 20-step protocol serves as the definitive gate check before presenting BookMyPlay to turf owners:

```
[ ] 01. Open Chrome/Safari on a mobile device and navigate to BookMyPlay.
[ ] 02. Tap "Register", select "Turf / Equipment Owner" role.
[ ] 03. Enter: Name "Vikram Singh", Phone "9876500001", Password "OwnerPass123!".
[ ] 04. Verify auto-redirect to Owner Dashboard.
[ ] 05. Tap "Add New Turf".
[ ] 06. Fill details: "Raipur Super Turf", VIP Road, Football/Cricket, ₹900/hr, 06:00 to 23:00.
[ ] 07. Upload 2 sample turf photos; set the primary image as Cover.
[ ] 08. Tap "Publish Turf Listing" and observe success toast.
[ ] 09. Verify "Raipur Super Turf" is listed under "My Turfs" as Active.
[ ] 10. Open an Incognito / secondary browser window.
[ ] 11. Register as a Player: Name "Rahul Sharma", Phone "9876500002", Password "PlayerPass123!".
[ ] 12. Observe Player Dashboard with top 3 service pills ("Book Court" active).
[ ] 13. See "Raipur Super Turf" card prominently in the discovery feed.
[ ] 14. Tap card to open Turf Details; inspect photo gallery, address, and amenities.
[ ] 15. Select tomorrow's date and pick the 18:00 - 19:00 slot.
[ ] 16. Tap "Submit Booking Request" and verify redirect to "My Bookings" with "PENDING" badge.
[ ] 17. Return to the Owner window and tap "Booking Requests".
[ ] 18. Inspect Rahul Sharma's incoming request for tomorrow 18:00 - 19:00 (₹900).
[ ] 19. Tap "Accept".
[ ] 20. Refresh Player window: Verify status changed to "ACCEPTED", and verify the 18:00 - 19:00 slot is now blocked for any new booking attempts.
```
