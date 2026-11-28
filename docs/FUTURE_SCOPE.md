# BookMyPlay — Future Scope & Long-Term Roadmap

> **Notice:** The capabilities detailed below are explicitly **out-of-scope for the initial MVP**. They represent planned architectural enhancements for Phase 2, Phase 3, and beyond, after successful market validation with turf owners.

---

## 1. Post-MVP Feature Matrix by Phase

```mermaid
timeline
    title BookMyPlay Post-MVP Roadmap
    Phase 2 : Online Payments (Razorpay/UPI) : Provider Payouts & Commission : Equipment Rental Marketplace : Paid Peer Training (Learn Together) : Professional Coach Bookings
    Phase 3 : Assemble Players (Matchmaking) : Split Venue Expenses : In-App Real-Time Chat : Ratings & Reviews System : Push Notifications
    Phase 4 : Tournament Management : Automated Tiered Badges : Native Mobile Apps (React Native) : Dynamic Peak-Hour Pricing : Multi-Role Accounts
```

---

## 2. Core Expansion Modules

### 2.1 Online Payments & Financial Architecture
- **Payment Gateway Integration:** Integration of **Razorpay** supporting UPI (Google Pay, PhonePe, Paytm), debit/credit cards, and net banking.
- **Platform Commission Automation:** Configurable commission deductions (e.g., 5% to 10%) on court reservations, coaching sessions, and equipment rentals.
- **Provider Payouts (Razorpay Route / Escrow):** Automated settlement of earnings directly into turf owners' and coaches' bank accounts after deduction of platform fees and processing charges.
- **Cancellation & Refund Policies:** Automated refund calculation based on owner-configured cancellation windows (e.g., full refund if cancelled > 12 hours prior).

### 2.2 Equipment Rental Marketplace ("Rent Equipment")
- **Equipment Inventory Catalog:** Enable facility owners and independent sports gear providers to list racquets, bats, protective kits, balls, and shoes.
- **Rental Workflows:** Rent equipment either as an add-on during court reservation or as a standalone rental.
- **Security Deposits & Condition Tracking:** Pre-authorized security deposits held during rental duration to cover equipment damage or loss.

### 2.3 Community Matchmaking ("Assemble Players")
- **Public & Private Match Creation:** Players can post match openings (e.g., *"Need 3 more players for 5v5 Football tomorrow at Skyline Turf"*).
- **Skill-Based Discovery:** Filter open games by sport, skill tier (Beginner, Intermediate, Advanced), and geographic proximity.
- **Automated Expense Splitting:** When joining a match, the platform automatically divides the court booking cost equally among registered participants via individual UPI payments.

### 2.4 Peer-to-Peer Skill Monetization ("Learn Together")
- **Student Athlete Micro-Earnings:** Talented student and amateur athletes (district/state level) can enable a paid training profile, set an hourly coaching fee, and accept beginner students.
- **Clear Categorization:** Explicit separation from certified professional coaches to preserve credential authenticity while expanding affordable grassroots sports coaching.

### 2.5 Professional Coach Panel Expansion
- **Academy & Batch Management:** Coaches can publish multi-week training camps, recurring monthly academy subscriptions, and group session slots.
- **Student Performance Tracking:** Record attendance, track skill drills, and issue progress notes to enrolled students.

### 2.6 Trust, Safety & Verification
- **Verified Achievement Badges:** Document upload pipeline (certificates, federation memberships) verified by platform administrators.
- **Business Ownership Verification:** Verification of municipal business licenses and utility bills for turf owners to grant "Verified Facility" trust badges.
- **Aadhaar / Government ID KYC:** Identity validation for coaches and trainers engaging in in-person sessions with minors.

### 2.7 Social, Engagement & Tournaments
- **In-App Messaging:** Real-time match coordination chat and coach-student communication powered by WebSockets.
- **Tournament Organization:** End-to-end tournament brackets, registration fees, fixture scheduling, and live score updates.
- **Ratings & Reviews:** Verified reviews tied to completed bookings, establishing social proof for turfs and trainers.

### 2.8 Unified Multi-Role Account Model
- Seamless role switching within a single authenticated profile (e.g., a user acts as a Player on weekdays, a Coach on Saturday mornings, and owns a Badminton Court).

### 2.9 Native Mobile Applications
- Production of dedicated iOS and Android native apps built on **React Native / Expo** utilizing the shared Next.js REST API backend.
