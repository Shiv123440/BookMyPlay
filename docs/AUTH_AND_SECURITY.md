# BookMyPlay — Authentication & Security Architecture

---

## 1. Authentication Philosophy & Identity Model

BookMyPlay uses **phone-number-based account identification** paired with **password-based authentication** for the MVP.

In consumer sports marketplaces in India, mobile phone numbers serve as the most natural, ubiquitous identifier. However, the system enforces a strict distinction between **Account Creation**, **Phone Verification**, and **Business Ownership Verification**:
- Registering a phone number does *not* automatically prove the user owns that number.
- Uploading photographs of a cricket turf does *not* prove legal ownership of the commercial facility.
- Therefore, the MVP **never displays misleading "Verified" badges**. Verification is treated as a rigorous multi-tier pipeline to be introduced in subsequent phases.

---

## 2. Authentication Workflows

### 2.1 Registration & Session Creation
```mermaid
sequenceDiagram
    autonumber
    actor User as User (Player/Owner/Coach)
    participant Client as Web Browser
    participant API as Next.js API / Action
    participant DB as PostgreSQL Database

    User->>Client: Enters Phone (10 digits), Password, Role, Name
    Client->>API: POST /api/auth/register
    API->>API: Validate formats via Zod (Phone regex ^[6-9]\d{9}$)
    API->>DB: Check if phone already exists
    alt Phone exists
        DB-->>API: Duplicate phone found
        API-->>Client: 409 Conflict ("Phone already registered")
    else Phone is new
        API->>API: Hash password with Argon2id or bcrypt (salt rounds >= 12)
        API->>DB: INSERT into users & profile tables
        DB-->>API: User record created
        API->>API: Generate cryptographically signed JWT session token
        API-->>Client: Set-Cookie: bmp_session=...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800
        Client-->>User: Redirect to Role Dashboard
    end
```

### 2.2 Phone Verification Strategy (Dev Mock vs. Production Roadmap)
- **Production Requirement:** Delivery of a 6-digit One-Time Password (OTP) via SMS gateway (e.g., Twilio, MSG91, or Fast2SMS).
- **MVP Development Mock:** To avoid ongoing SMS gateway costs and complex regulatory sender ID approvals during local development and preliminary pitching, an **explicit development mock OTP** is utilized:
  - When OTP verification is enabled in development (`NODE_ENV === 'development'`), entering `123456` or reading the OTP directly from the server console is supported.
  - The UI will explicitly display a label: *"Development Mock Verification Active"*.

---

## 3. Password Security & Storage

- **Hashing Algorithm:** **Argon2id** (recommended) or **bcrypt** with a minimum work factor of 12.
- **Never Plaintext:** Passwords must never be logged, printed in server traces, or stored unhashed.
- **Complexity Requirements:** Minimum 6 characters (recommended 8+ with at least one letter and one number for production).

---

## 4. Session Management & Cookie Security

Sessions are stored in an encrypted/signed JSON Web Token (JWT) in a browser cookie:
- **`HttpOnly` Flag:** Prevents malicious client-side JavaScript or Cross-Site Scripting (XSS) from reading the token.
- **`Secure` Flag:** Ensures cookies are transmitted solely over HTTPS in production.
- **`SameSite=Lax`:** Defends against Cross-Site Request Forgery (CSRF) during cross-origin navigations.
- **Expiration:** 7 days rolling expiration.

---

## 5. Role-Based Access Control (RBAC) Enforcement

### 5.1 Middleware Security Guard
Every request to protected paths is intercepted by Next.js Edge Middleware:
- `/player/*` $\rightarrow$ verified token with `role === 'PLAYER'`.
- `/owner/*` $\rightarrow$ verified token with `role === 'OWNER'`.
- `/coach/*` $\rightarrow$ verified token with `role === 'COACH'`.

### 5.2 Row-Level & Ownership Security
Authentication alone is insufficient; **resource ownership** is strictly verified in the database query layer:
- **Turf Mutation Rule:** When an owner updates a turf or blocks a slot, the query includes:
  ```sql
  WHERE id = :turf_id AND owner_id = :authenticated_owner_id;
  ```
  If zero rows are modified, the server rejects the request with `403 Forbidden`.
- **Booking Acceptance Rule:** An owner can only accept/reject bookings for turfs they own:
  ```sql
  SELECT b.id FROM bookings b 
  JOIN turfs t ON b.turf_id = t.id 
  WHERE b.id = :booking_id AND t.owner_id = :authenticated_owner_id;
  ```

---

## 6. File & Media Upload Security

Turf owners upload photographs to showcase their facilities. To prevent security vulnerabilities:
1. **MIME Type Whitelisting:** Enforce server-side validation strictly accepting `image/jpeg`, `image/png`, and `image/webp`. Reject executable, SVG, or archive files.
2. **File Size Limit:** Hard limit of `5 MB` per image.
3. **Randomized File Names:** Files are renamed to random UUIDs upon upload (e.g., `a7f9c2d1-4e8b-4c2a-9f1e-8d2b3c4a5e6f.webp`) to prevent directory traversal or remote code execution.
4. **Sandboxed CDN Storage:** Media is hosted on isolated object storage (Supabase Storage) without script execution capabilities.

---

## 7. Input Validation & Injection Prevention

- **Zod Schema Enforcement:** All API payloads are parsed through strict Zod schemas with `.strip()` to discard unexpected properties.
- **SQL Injection Defense:** All database queries utilize parameterized prepared statements via the ORM/query builder. Raw unescaped string concatenation in SQL queries is prohibited.
- **Rate Limiting:** IP and phone-based rate limiting on `/api/auth/*` routes (e.g., max 5 login attempts per minute per IP) to mitigate brute-force attacks.

---

## 8. Future Verification & Trust Roadmap (Post-MVP)

To be deployed during marketplace expansion:
- **Phone Ownership:** Real-world SMS OTP verification with telecom DLT registration in India.
- **Government ID Verification:** Aadhaar-based KYC / DigiLocker integration for coaches and turf owners.
- **Turf Business Verification:** Verification of municipal trade licenses, electricity bills, or GST registration certificates before receiving a "Verified Business" checkmark.
- **Coach Credential Auditing:** Manual administrative review of NIS, AFC, or national federation coaching certifications.
