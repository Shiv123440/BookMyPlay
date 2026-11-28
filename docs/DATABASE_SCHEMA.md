# BookMyPlay — Database Schema & Data Modeling

---

## 1. Entity Relationship Diagram (ERD)

The following relational schema supports the MVP workflow while remaining forward-compatible with future marketplace expansion:

```mermaid
erDiagram
    users ||--o| player_profiles : "has"
    users ||--o| owner_profiles : "has"
    users ||--o| coach_profiles : "has"
    
    owner_profiles ||--o{ turfs : "owns"
    turfs ||--o{ turf_images : "contains"
    turfs ||--o{ turf_availability_blocks : "has manual blocks"
    turfs ||--o{ bookings : "receives"
    player_profiles ||--o{ bookings : "creates"

    users {
        uuid id PK
        varchar phone UK "10 digits unique"
        varchar password_hash "Argon2id/bcrypt"
        varchar role "PLAYER | OWNER | COACH | ADMIN"
        boolean is_active "default true"
        timestamp created_at
        timestamp updated_at
    }

    player_profiles {
        uuid id PK
        uuid user_id FK,UK
        varchar full_name
        varchar city "optional"
        timestamp created_at
        timestamp updated_at
    }

    owner_profiles {
        uuid id PK
        uuid user_id FK,UK
        varchar full_name
        varchar business_name "optional"
        timestamp created_at
        timestamp updated_at
    }

    coach_profiles {
        uuid id PK
        uuid user_id FK,UK
        varchar full_name
        varchar primary_sport "optional"
        timestamp created_at
        timestamp updated_at
    }

    turfs {
        uuid id PK
        uuid owner_id FK
        varchar name "Venue name"
        text description "optional"
        text address "Physical address"
        varchar city "City/Locality"
        text[] sports "Array: Football, Cricket, etc."
        integer hourly_rate_inr "Hourly price in Rupees"
        time opening_time "e.g. 06:00:00"
        time closing_time "e.g. 23:00:00"
        integer slot_duration_minutes "default 60"
        text[] amenities "Parking, Lights, Water"
        varchar turf_size "e.g. 5v5, 7v7, 120x80 ft"
        boolean is_active "Listing visibility toggle"
        timestamp created_at
        timestamp updated_at
    }

    turf_images {
        uuid id PK
        uuid turf_id FK
        text image_url "Storage public URL"
        boolean is_cover "true for primary thumbnail"
        integer display_order "Ordering sequence"
        timestamp created_at
    }

    turf_availability_blocks {
        uuid id PK
        uuid turf_id FK
        date block_date "Target date"
        time start_time "Block start"
        time end_time "Block end"
        text reason "Maintenance, Rain, Offline Walk-in"
        timestamp created_at
    }

    bookings {
        uuid id PK
        uuid turf_id FK
        uuid player_id FK
        date booking_date "Date of play"
        time start_time "Start time"
        time end_time "End time"
        integer duration_hours "default 1"
        integer hourly_rate_inr "Rate snapshotted at request time"
        integer total_amount_inr "Total calculated amount"
        varchar status "PENDING | ACCEPTED | REJECTED | CANCELLED | COMPLETED"
        text rejection_reason "optional notes from owner"
        timestamp created_at
        timestamp updated_at
    }
```

---

## 2. Table Specifications & Data Dictionaries

### 2.1 `users` Table
Stores core credentials and top-level role categorization.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `phone`: `VARCHAR(15) UNIQUE NOT NULL` — Sanitized 10-digit Indian mobile number (e.g., `9876543210`).
- `password_hash`: `VARCHAR(255) NOT NULL` — Cryptographic hash.
- `role`: `VARCHAR(20) NOT NULL CHECK (role IN ('PLAYER', 'OWNER', 'COACH', 'ADMIN'))`
- `is_active`: `BOOLEAN NOT NULL DEFAULT true`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.2 `player_profiles` Table
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `full_name`: `VARCHAR(100) NOT NULL`
- `city`: `VARCHAR(50) DEFAULT 'Raipur'`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.3 `owner_profiles` Table
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `full_name`: `VARCHAR(100) NOT NULL`
- `business_name`: `VARCHAR(150)` (Optional trading name)
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.4 `coach_profiles` Table
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `full_name`: `VARCHAR(100) NOT NULL`
- `primary_sport`: `VARCHAR(50)`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.5 `turfs` Table
Maintains facility listings managed by owners.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `owner_id`: `UUID NOT NULL REFERENCES owner_profiles(id) ON DELETE CASCADE`
- `name`: `VARCHAR(150) NOT NULL`
- `description`: `TEXT`
- `address`: `TEXT NOT NULL`
- `city`: `VARCHAR(50) NOT NULL DEFAULT 'Raipur'`
- `sports`: `TEXT[] NOT NULL DEFAULT '{}'` (e.g. `ARRAY['Football', 'Cricket']`)
- `hourly_rate_inr`: `INTEGER NOT NULL CHECK (hourly_rate_inr > 0)` — Hourly rate in whole Rupees.
- `opening_time`: `TIME NOT NULL DEFAULT '06:00:00'`
- `closing_time`: `TIME NOT NULL DEFAULT '23:00:00'`
- `slot_duration_minutes`: `INTEGER NOT NULL DEFAULT 60`
- `amenities`: `TEXT[] DEFAULT '{}'` (e.g. `ARRAY['Floodlights', 'Changing Room', 'Parking']`)
- `turf_size`: `VARCHAR(50)` (e.g. `7-a-side`)
- `is_active`: `BOOLEAN NOT NULL DEFAULT true`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.6 `turf_images` Table
Maintains photo gallery for each turf.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `turf_id`: `UUID NOT NULL REFERENCES turfs(id) ON DELETE CASCADE`
- `image_url`: `TEXT NOT NULL`
- `is_cover`: `BOOLEAN NOT NULL DEFAULT false`
- `display_order`: `INTEGER NOT NULL DEFAULT 0`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.7 `turf_availability_blocks` Table
Allows owners to manually mark slots as unavailable.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `turf_id`: `UUID NOT NULL REFERENCES turfs(id) ON DELETE CASCADE`
- `block_date`: `DATE NOT NULL`
- `start_time`: `TIME NOT NULL`
- `end_time`: `TIME NOT NULL`
- `reason`: `TEXT DEFAULT 'Maintenance'`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 2.8 `bookings` Table
Core transactional entity managing reservation requests.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `turf_id`: `UUID NOT NULL REFERENCES turfs(id) ON DELETE RESTRICT`
- `player_id`: `UUID NOT NULL REFERENCES player_profiles(id) ON DELETE CASCADE`
- `booking_date`: `DATE NOT NULL`
- `start_time`: `TIME NOT NULL`
- `end_time`: `TIME NOT NULL`
- `duration_hours`: `INTEGER NOT NULL DEFAULT 1`
- `hourly_rate_inr`: `INTEGER NOT NULL` (Snapshotted rate at time of request)
- `total_amount_inr`: `INTEGER NOT NULL` (`duration_hours * hourly_rate_inr`)
- `status`: `VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'))`
- `rejection_reason`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

---

## 3. Database Indexes for High-Traffic Queries

To guarantee instant page renders on mobile:
```sql
-- Fast turf search by city & active status
CREATE INDEX idx_turfs_city_active ON turfs(city, is_active);

-- Fast lookup of owner's turfs
CREATE INDEX idx_turfs_owner_id ON turfs(owner_id);

-- Fast retrieval of player's booking history
CREATE INDEX idx_bookings_player_id ON bookings(player_id, created_at DESC);

-- Fast retrieval of incoming requests for owner's turfs
CREATE INDEX idx_bookings_turf_date ON bookings(turf_id, booking_date, status);

-- Fast lookup of manual owner availability blocks
CREATE INDEX idx_blocks_turf_date ON turf_availability_blocks(turf_id, block_date);
```

---

## 4. Double-Booking Prevention Strategy

### 4.1 The Challenge
Two players may view the same `18:00 - 19:00` slot simultaneously while it is in the `PENDING` state and both submit requests. 

### 4.2 The Solution
1. **Multiple Pending Allowed:** Multiple players *can* submit requests for the same slot. This accommodates the owner's discretion to choose which request to accept.
2. **Exclusive Acceptance Guarantee:** 
   - A PostgreSQL Partial Unique Index is applied to prevent two `ACCEPTED` bookings for the exact same turf, date, and start time:
   ```sql
   CREATE UNIQUE INDEX idx_unique_accepted_slot 
   ON bookings (turf_id, booking_date, start_time) 
   WHERE status = 'ACCEPTED';
   ```
   - When an owner accepts a booking, the operation executes inside an atomic transaction:
   ```sql
   BEGIN;
   -- 1. Lock the selected booking row
   SELECT * FROM bookings WHERE id = :target_id FOR UPDATE;

   -- 2. Transition target booking to ACCEPTED
   UPDATE bookings 
   SET status = 'ACCEPTED', updated_at = NOW() 
   WHERE id = :target_id;

   -- 3. Automatically reject all conflicting PENDING requests for that slot
   UPDATE bookings 
   SET status = 'REJECTED', 
       rejection_reason = 'Slot booked by another player', 
       updated_at = NOW()
   WHERE turf_id = :turf_id 
     AND booking_date = :booking_date 
     AND start_time = :start_time 
     AND id != :target_id 
     AND status = 'PENDING';

   COMMIT;
   ```
   If any race condition attempts a concurrent acceptance, the unique partial index violently rejects the second commit, preventing any possibility of a double booking.

---

## 5. Forward-Compatible Migration Roadmap

When extending beyond the MVP:
- **Online Payments:** Add a `payments` table referencing `booking_id` with `razorpay_order_id`, `payment_status`, and `platform_commission_amount`.
- **Equipment Rentals:** Add `equipment_items` (owned by `owner_profiles`) and `equipment_rentals` linked to `bookings`.
- **Matchmaking (Assemble Players):** Add `matches`, `match_participants`, and `expense_splits` referencing `turfs`.
- **Reviews & Ratings:** Add `turf_reviews` (rating 1-5, comment) linked to `player_id` and `turf_id` with a constraint requiring an `ACCEPTED` booking.
