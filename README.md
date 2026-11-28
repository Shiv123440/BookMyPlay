# BookMyPlay — Running the MVP Application

## Quick Start Instructions

The application is fully implemented as a mobile-first full-stack Next.js application with a persistent relational SQLite database (`better-sqlite3`), secure password hashing (`bcryptjs`), and local persistent image storage.

### 1. Start Application Server
```bash
cd bookmyplay
npm run start -- -p 3000
```
Open your browser to: **[http://localhost:3000](http://localhost:3000)**

*(For local hot-reloading development: `npm run dev`)*

---

## 2. Pre-Seeded Demonstration Accounts

For quick pitch demonstrations, the login screen provides 1-click **Auto Fill** buttons for:

| Role | Name | Phone | Password | Destination |
| :--- | :--- | :--- | :--- | :--- |
| **Turf Owner** | Vikram Singh (Skyline Arena) | `9876500001` | `Password123!` | `/owner` |
| **Player** | Rahul Sharma | `9876500002` | `Password123!` | `/player` |
| **Coach** | Coach Rajesh Nair | `9876500003` | `Password123!` | `/coach` |

---

## 3. End-to-End Demonstration Walkthrough

1. **Open on Mobile or DevTools Mobile Mode** (`390x844` or `360x740`).
2. **Owner Flow:**
   - Tap **Auto Fill** for Turf Owner and click **Sign In**.
   - Inspect the Owner Dashboard metrics: *My Turfs*, *Pending Requests*, *Confirmed Slots*.
   - Tap **+ Add New Turf**, fill details (e.g. ₹800/hr, 06:00 to 23:00), upload a photo, and click **Publish Turf Listing**.
3. **Player Flow:**
   - Log out or open a separate incognito tab.
   - Tap **Auto Fill** for Player and click **Sign In**.
   - Notice the top 3 service pills (*Rent Gear* [Soon], *Book Court* [Active], *Assemble* [Soon]).
   - Browse the newly created turf in the feed and tap **Select Slot**.
   - Choose a date and pick an open 1-hour slot (e.g. 18:00 - 19:00).
   - Tap **Request Booking Slot**. You are redirected to **My Bookings** with status `⏳ Pending Approval`.
4. **Acceptance & Double-Booking Lock:**
   - Return to the Turf Owner session and open **Booking Requests**.
   - Tap **Accept** on the pending request.
   - Switch back to the Player session to see the confirmed status: `✓ Confirmed Slot`.
   - Revisit the turf's slot picker to verify the 18:00 - 19:00 slot is now permanently locked (`Booked`) for all players!
