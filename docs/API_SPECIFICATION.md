# BookMyPlay — RESTful API Specification

---

## 1. Global Conventions & Standards

- **Base URL:** `/api`
- **Content-Type:** `application/json` (except multipart image uploads)
- **Authentication:** HTTP-only secure cookie named `bmp_session` containing a cryptographically signed JWT or session token.
- **Error Format:** Standardized JSON error response across all endpoints:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Invalid input provided.",
      "details": { "phone": "Phone must be a valid 10-digit number" }
    }
  }
  ```
- **Success Format:**
  ```json
  {
    "success": true,
    "data": { ... }
  }
  ```

---

## 2. Authentication & Account Endpoints

### 2.1 `POST /api/auth/register`
- **Purpose:** Register a new user and corresponding profile.
- **Auth:** Public.
- **Request Body:**
  ```json
  {
    "phone": "9876543210",
    "password": "Password123!",
    "role": "PLAYER", // "PLAYER" | "OWNER" | "COACH"
    "fullName": "Aman Sharma",
    "primarySport": "Badminton" // Optional, Coach only
  }
  ```
- **Validation Rules:**
  - `phone`: exactly 10 numeric digits.
  - `password`: minimum 6 characters.
  - `role`: must be `PLAYER`, `OWNER`, or `COACH`.
  - `fullName`: string 2–100 characters.
- **Responses:**
  - `201 Created`: Sets `bmp_session` cookie; returns `{ user: { id, phone, role, fullName } }`.
  - `409 Conflict`: Phone number already registered.
  - `422 Unprocessable Entity`: Validation failure.

### 2.2 `POST /api/auth/login`
- **Purpose:** Authenticate an existing user via phone and password.
- **Auth:** Public.
- **Request Body:**
  ```json
  {
    "phone": "9876543210",
    "password": "Password123!"
  }
  ```
- **Responses:**
  - `200 OK`: Sets `bmp_session` cookie; returns user profile and assigned role.
  - `401 Unauthorized`: Invalid phone number or incorrect password.

### 2.3 `POST /api/auth/logout`
- **Purpose:** Invalidate session and clear the HTTP-only cookie.
- **Auth:** Authenticated (`PLAYER`, `OWNER`, `COACH`).
- **Responses:**
  - `200 OK`: Clears cookie.

### 2.4 `GET /api/auth/me`
- **Purpose:** Retrieve the currently authenticated user's profile and active role.
- **Auth:** Authenticated.
- **Responses:**
  - `200 OK`: `{ user: { id, phone, role, profile: { id, fullName, ... } } }`.
  - `401 Unauthorized`: Not authenticated.

---

## 3. Turf Management Endpoints (Owner & Discovery)

### 3.1 `GET /api/turfs`
- **Purpose:** Browse active turfs for player discovery with optional filtering.
- **Auth:** Public / Optional.
- **Query Parameters:**
  - `city` (string, default: `Raipur`)
  - `sport` (string, e.g., `Football`)
- **Response:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "uuid",
          "name": "Skyline Sports Arena",
          "address": "VIP Road, Raipur",
          "city": "Raipur",
          "sports": ["Football", "Cricket"],
          "hourlyRateInr": 900,
          "openingTime": "06:00:00",
          "closingTime": "23:00:00",
          "coverImageUrl": "https://storage.../cover.webp",
          "amenities": ["Parking", "Floodlights"]
        }
      ]
    }
    ```

### 3.2 `GET /api/turfs/:id`
- **Purpose:** Retrieve full details for a specific turf including all photos.
- **Auth:** Public.
- **Response:**
  - `200 OK`: Returns complete turf entity with `images` array sorted by `displayOrder`.
  - `404 Not Found`: Turf does not exist.

### 3.3 `POST /api/turfs`
- **Purpose:** Create a new turf listing.
- **Auth:** Authenticated (`OWNER` only).
- **Request Body:**
  ```json
  {
    "name": "Skyline Sports Arena",
    "description": "Premium 7-a-side artificial turf with tournament-grade LED lights.",
    "address": "Plot 14, VIP Road",
    "city": "Raipur",
    "sports": ["Football", "Cricket"],
    "hourlyRateInr": 900,
    "openingTime": "06:00:00",
    "closingTime": "23:00:00",
    "amenities": ["Parking", "Floodlights", "Changing Room"],
    "turfSize": "7-a-side",
    "images": [
      { "imageUrl": "https://storage.../1.webp", "isCover": true, "displayOrder": 0 },
      { "imageUrl": "https://storage.../2.webp", "isCover": false, "displayOrder": 1 }
    ]
  }
  ```
- **Responses:**
  - `201 Created`: Returns created turf.
  - `403 Forbidden`: User is not an owner.
  - `422 Unprocessable Entity`: Missing fields or `hourlyRateInr <= 0`.

### 3.4 `PATCH /api/turfs/:id`
- **Purpose:** Update pricing, operating hours, amenities, or listing active status.
- **Auth:** Authenticated (`OWNER` of the specific turf only).
- **Request Body:** Partial update fields (`hourlyRateInr`, `isActive`, `openingTime`, etc.).
- **Responses:**
  - `200 OK`: Returns updated turf.
  - `403 Forbidden`: Attempting to edit a turf owned by someone else.

---

## 4. Availability & Slot Endpoints

### 4.1 `GET /api/turfs/:id/availability`
- **Purpose:** Retrieve 1-hour slot status for a specific turf and target date.
- **Auth:** Public.
- **Query Parameters:** `date=YYYY-MM-DD`
- **Response:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "data": {
        "turfId": "uuid",
        "date": "2026-11-29",
        "slots": [
          { "startTime": "06:00:00", "endTime": "07:00:00", "status": "AVAILABLE" },
          { "startTime": "18:00:00", "endTime": "19:00:00", "status": "BLOCKED", "reason": "Maintenance" },
          { "startTime": "19:00:00", "endTime": "20:00:00", "status": "ACCEPTED" }
        ]
      }
    }
    ```

### 4.2 `POST /api/turfs/:id/availability-blocks`
- **Purpose:** Owner manually blocks a specific slot.
- **Auth:** Authenticated (`OWNER` only).
- **Request Body:**
  ```json
  {
    "blockDate": "2026-11-29",
    "startTime": "18:00:00",
    "endTime": "19:00:00",
    "reason": "Pitch maintenance"
  }
  ```
- **Responses:**
  - `201 Created`: Block saved.
  - `403 Forbidden`: Not owner of turf.

### 4.3 `DELETE /api/turfs/:id/availability-blocks/:blockId`
- **Purpose:** Owner unblocks a previously blocked slot.
- **Auth:** Authenticated (`OWNER` only).

---

## 5. Booking Endpoints (Player & Owner Lifecycle)

### 5.1 `POST /api/bookings`
- **Purpose:** Player submits a booking reservation request.
- **Auth:** Authenticated (`PLAYER` only).
- **Request Body:**
  ```json
  {
    "turfId": "uuid",
    "bookingDate": "2026-11-29",
    "startTime": "18:00:00",
    "endTime": "19:00:00"
  }
  ```
- **Responses:**
  - `201 Created`: Request created with `status: "PENDING"`, snapshotted `hourlyRateInr` and `totalAmountInr`.
  - `409 Conflict`: Slot is already `ACCEPTED` by another player or `BLOCKED` by the owner.
  - `403 Forbidden`: Owner or Coach attempting to book as player.

### 5.2 `GET /api/player/bookings`
- **Purpose:** Retrieve booking history and live statuses for the authenticated player.
- **Auth:** Authenticated (`PLAYER` only).
- **Response:**
  - `200 OK`: Array of bookings ordered by `created_at DESC` including turf name, date, slot, amount, and current status.

### 5.3 `GET /api/owner/bookings`
- **Purpose:** Retrieve all incoming booking requests across all turfs belonging to the owner.
- **Auth:** Authenticated (`OWNER` only).
- **Query Parameters:** `status=PENDING` (optional filter).
- **Response:**
  - `200 OK`: Array of requests with player's full name, phone number, turf name, slot, and amount.

### 5.4 `PATCH /api/owner/bookings/:id/accept`
- **Purpose:** Turf owner accepts a pending booking request.
- **Auth:** Authenticated (`OWNER` owning the associated turf).
- **Business Logic:**
  - Atomically locks slot.
  - Transitions target booking status to `ACCEPTED`.
  - Auto-transitions any other pending requests for the same turf/date/time to `REJECTED`.
- **Responses:**
  - `200 OK`: `{ "success": true, "message": "Booking accepted and slot locked." }`.
  - `409 Conflict`: Slot was already confirmed for another booking.

### 5.5 `PATCH /api/owner/bookings/:id/reject`
- **Purpose:** Turf owner declines a pending booking request.
- **Auth:** Authenticated (`OWNER` owning the associated turf).
- **Request Body:** Optional `{ "reason": "Court closed for private tournament" }`.
- **Responses:**
  - `200 OK`: Booking status transitioned to `REJECTED`.

### 5.6 `PATCH /api/player/bookings/:id/cancel`
- **Purpose:** Player cancels their pending booking request before owner acts.
- **Auth:** Authenticated (`PLAYER` owning the booking).
- **Responses:**
  - `200 OK`: Booking transitioned to `CANCELLED`.
  - `400 Bad Request`: Cannot cancel an already `ACCEPTED` or `REJECTED` booking.
