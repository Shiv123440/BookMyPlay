# BookMyPlay — UI/UX Guidelines & Design System

> **Mandatory Reference:** All frontend development, interface modifications, and code reviews must strictly adhere to the [`docs/UI_UX_DESIGN_RULES.md`](./UI_UX_DESIGN_RULES.md) rulebook. That document defines mandatory UX laws, anti-AI-slop standards, motion constraints, accessibility requirements, and the post-change UI acceptance checklist. In the event of any ambiguity, essential rules (accessibility, security, truthful status, usability) always take precedence over optional decorative techniques.

---

## 1. Design Philosophy

BookMyPlay is designed as a **practical, utilitarian consumer application** rather than a flashy, gradient-heavy marketing showcase. 

### Core Tenets & UX Laws:
- **Jakob's & Hick's Laws:** Rely on familiar mobile navigation, forms, and booking conventions without copying another brand. Limit competing choices; every screen must have exactly **one clear primary action**.
- **Fitts's Law & Touch Ergonomics:** Built primarily for smartphone screens (320px–430px wide up to 1440px desktop). Primary interactive controls must have touch targets of **44–48 CSS px** with adequate physical separation.
- **Doherty Threshold & Truthful Feedback:** Acknowledge user input immediately (feedback within **400 ms**). Never display a success state until the backend confirms the operation. Use honest loading skeletons for slower queries.
- **Postel's Law:** Accept tolerant user input formatting (e.g. spaces or hyphens in phone numbers, `+91`), normalize it seamlessly on blur, but validate strictly at security boundaries.
- **Zero Decorative AI Slop:** No arrows on every button, no pulsing green dots, no blurry hero glows, no wrapping every element in redundant cards, no fake reviews, no fake ratings, no fake availability numbers, and no decorative animations added merely to showcase technique.
- **Familiar Service Partitioning:** Inspired by Swiggy's clear top-level service switching, the Player dashboard immediately clarifies BookMyPlay's three pillars (*Rent Equipment* [placeholder], *Book Court* [active], *Assemble Players* [placeholder]) without cognitive clutter.
- **High Information Density with Breathable Whitespace:** Group related content using proximity, alignment, and subtle borders (`border border-slate-200`) rather than nested heavy containers.

---

## 2. Color Palette & Theming (Proposed)

The proposed palette combines neutral stone/slate tones with a focused athletic emerald green accent:

| Role | Token Name | Hex Code | Purpose |
| :--- | :--- | :--- | :--- |
| **Primary Accent** | `emerald-600` | `#059669` | Primary CTA buttons, active state indicators, highlighted badges |
| **Primary Hover** | `emerald-700` | `#047857` | Button hover and active press states |
| **Accent Light** | `emerald-50` | `#ECFDF5` | Selected slot pills, active nav item backgrounds |
| **Background Main** | `slate-50` | `#F8FAFC` | Page background, mobile viewport backdrop |
| **Surface Card** | `white` | `#FFFFFF` | Turf cards, modal dialogs, navigation bars, form containers |
| **Text Primary** | `slate-900` | `#0F172A` | Primary headings, turf names, prices |
| **Text Secondary** | `slate-600` | `#475569` | Addresses, metadata, body text, form labels |
| **Text Muted** | `slate-400` | `#94A3B8` | Placeholders, inactive icons, helper hints |
| **Border Subtle** | `slate-200` | `#E2E8F0` | Card borders, dividers, input outlines |
| **Status Pending** | `amber-500` / `amber-50` | `#F59E0B` / `#FFFBEB` | `PENDING` booking badges & alert banners |
| **Status Success** | `emerald-600` / `emerald-50`| `#059669` / `#ECFDF5` | `ACCEPTED` booking badges & confirmations |
| **Status Danger** | `rose-600` / `rose-50` | `#E11D48` / `#FFF1F2` | `REJECTED`, `CANCELLED`, or destructive actions |

---

## 3. Typography & Text Handling

Clean, cross-platform sans-serif font stack: `Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.

| Scale | Tailwind Class | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `text-2xl` | 24px / 32px | Bold (700) | Turf detail titles, major dashboard headers |
| **H1** | `text-xl` | 20px / 28px | SemiBold (600) | Screen titles, owner metric numbers |
| **H2** | `text-lg` | 18px / 26px | SemiBold (600) | Section titles, turf card headings |
| **Body** | `text-base` | 16px / 24px | Regular (400) | Primary copy, input values, button text |
| **Body Small** | `text-sm` | 14px / 20px | Regular / Medium | Card addresses, secondary metadata, captions |
| **Micro** | `text-xs` | 12px / 16px | Medium (500) | Status badges, sports tags, date stamps |

### Text Formatting & Truncation Rules:
- **Tabular Numerals:** Always use tabular figures (`tabular-nums`) for currency amounts (`₹900`), time slots (`18:00 - 19:00`), and numeric metrics to avoid horizontal layout jitter.
- **Title Truncation:** Clamp turf card titles to a maximum of 2 lines with ellipsis (`line-clamp-2`); expose the full unabbreviated title on the Turf Details page.
- **Zero Truncation on Critical Data:** NEVER truncate monetary amounts, booking statuses, dates, times, or error messages.
- **Labeling:** Use sentence case and persistent form labels rather than placeholder-only inputs.

---

## 4. Spacing, Elevation & Shapes

- **Consistent Spacing Scale:** Strictly follow the 4px-based increment scale: `4, 8, 12, 16, 24, 32, 48 px` (`p-1` through `p-12`). Group related items more tightly than unrelated items; give headings more space above than below.
- **Concentric Radius:** Maintain concentric visual balance: inner container radius $\approx$ outer radius minus padding/inset (clamped at zero).
  - Badges & pills: `rounded-full` (capsule style).
  - Form inputs & buttons: `rounded-lg` (8px).
  - Cards & modal dialogs: `rounded-xl` (12px).
- **Elevation / Shadows:**
  - Avoid heavy, diffuse drop shadows and colored glows.
  - Rely on subtle borders (`border border-slate-200`) paired with minimal elevation: `shadow-sm` (`0 1px 2px 0 rgb(0 0 0 / 0.05)`).
- **Viewport Ergonomics:**
  - Use dynamic viewport units (`dvh` / `svh`) with standard `vh` fallbacks.
  - Account for mobile browser chrome, notch safe-areas, and virtual keyboard expansion without horizontal scroll overflow.

---

## 5. Navigation & Layout Structures

### 5.1 Player Layout
- **Top Header:** Brand logo (`BookMyPlay`), user profile icon, and notification/logout link.
- **Top Service Toggle Bar (Sticky beneath header):**
  - Three distinct horizontal tab pills:
    1. `Rent Equipment` (Disabled/Tag: "Soon")
    2. `Book Court` (Active/Highlighted with emerald background)
    3. `Assemble Players` (Disabled/Tag: "Soon")
- **Bottom Navigation Bar (Fixed on mobile):**
  - Three icon-driven tabs:
    - `Discover` (Search/Turfs list)
    - `My Bookings` (Badge with pending count)
    - `Profile` (Basic user info & logout)

### 5.2 Turf Owner Layout
- **Top Header:** Business branding, quick switch between turfs (if multiple), and Profile button.
- **Owner Navigation Bar:**
  - `Overview` (Metrics & summary)
  - `My Turfs` (List & Add Turf CTA)
  - `Requests` (Incoming booking requests with unread counter)
  - `Calendar` (Slot availability & blocking)

---

## 6. Low-Fidelity Text Wireframes

### Wireframe 1: Landing & Role Authentication Screen (`/login`)
```
+------------------------------------------+
|               BookMyPlay                 |
|        Play. Connect. Learn. Earn.       |
+------------------------------------------+
|                                          |
|  [ Login ]               [ Register ]    |
|                                          |
|  Select Your Role:                       |
|  +------------------------------------+  |
|  | (•) Player                         |  |
|  | ( ) Turf / Equipment Owner         |  |
|  | ( ) Coach                          |  |
|  +------------------------------------+  |
|                                          |
|  Phone Number                            |
|  [ +91 | 9876543210                  ]   |
|                                          |
|  Password                                |
|  [ **********                        ]   |
|                                          |
|  +------------------------------------+  |
|  |         [ Continue / Login ]       |  |
|  +------------------------------------+  |
|                                          |
+------------------------------------------+
```

### Wireframe 2: Player Dashboard — "Book Court" (`/player/book-court`)
```
+------------------------------------------+
| BookMyPlay (Raipur)             [Profile]|
+------------------------------------------+
|  [Rent Equip]  [Book Court*]  [Assemble] |
+------------------------------------------+
| Available Turfs Near You (12)            |
|                                          |
| +--------------------------------------+ |
| | [ Cover Photo: Football & Cricket ]  | |
| | Skyline Sports Arena                 | |
| | VIP Road, Raipur                     | |
| | [Football] [Cricket]                 | |
| | ₹900 / hr               [Check Slots]| |
| +--------------------------------------+ |
|                                          |
| +--------------------------------------+ |
| | [ Cover Photo: Badminton Courts ]    | |
| | Smash Point Badminton Club           | |
| | Shankar Nagar, Raipur                | |
| | [Badminton]                          | |
| | ₹400 / hr               [Check Slots]| |
| +--------------------------------------+ |
|                                          |
+------------------------------------------+
| [Discover*]    [My Bookings (1)] [Profile|
+------------------------------------------+
```

### Wireframe 3: Turf Details & Slot Reservation Screen (`/player/turfs/:id`)
```
+------------------------------------------+
| [< Back]  Skyline Sports Arena    [Share]|
+------------------------------------------+
| [ Photo 1/4 Carousel: Floodlight Turf  ] |
+------------------------------------------+
| Skyline Sports Arena                     |
| Sector 4, VIP Road, Raipur               |
| Rate: ₹900 per hour                      |
| Hours: 06:00 AM - 11:00 PM               |
| Amenities: [Parking] [Lights] [Water]    |
+------------------------------------------+
| Select Date:                             |
| [< Today >] [Tomorrow*] [Sat 30] [Sun 01]|
+------------------------------------------+
| Available Slots:                         |
| [06:00-07:00] [07:00-08:00] [08:00-09:00]|
| [09:00-10:00] [17:00-18:00] [18:00-19:00*|
| [19:00-20:00 (Booked)] [20:00-21:00]     |
+------------------------------------------+
| Selected: Tomorrow, 18:00 - 19:00 (1 hr) |
| Total Payable at Venue: ₹900             |
| +--------------------------------------+ |
| |     [ Request Booking Slot ]         | |
| +--------------------------------------+ |
+------------------------------------------+
```

### Wireframe 4: Turf Owner Dashboard (`/owner/dashboard`)
```
+------------------------------------------+
| Owner Hub — Skyline Arena       [Logout] |
+------------------------------------------+
| Overview                                 |
| +-------------------+ +----------------+ |
| | Listed Turfs: 1   | | Pending: 3     | |
| +-------------------+ +----------------+ |
| | Upcoming Accepted: 5                 | |
| +--------------------------------------+ |
|                                          |
| Booking Requests:                        |
| +--------------------------------------+ |
| | Rahul Sharma (98231xxxxx)            | |
| | Date: Tomorrow, 18:00 - 19:00        | |
| | Turf: Main Football Court            | |
| | Amount: ₹900                         | |
| |                                      | |
| |    [ Reject ]        [ Accept* ]     | |
| +--------------------------------------+ |
|                                          |
| +--------------------------------------+ |
| | Aman Verma (91234xxxxx)              | |
| | Date: Sat 30 Nov, 20:00 - 21:00      | |
| | Amount: ₹900                         | |
| |                                      | |
| |    [ Reject ]        [ Accept* ]     | |
| +--------------------------------------+ |
|                                          |
+------------------------------------------+
| [Overview*] [My Turfs] [Calendar] [Acct] |
+------------------------------------------+
```

---

## 7. UI State Handling Specifications

### 7.1 Loading States
- Skeleton loader placeholders (`animate-pulse bg-slate-200`) mimicking card dimensions rather than generic spinning wheels.
- Buttons display an inline subtle spinner with label changing to "Saving..." or "Booking..." with `disabled` attribute to prevent double submission.

### 7.2 Empty States
- **No Turfs Listed:** *"You have not listed any turfs yet. Add your facility to start receiving player bookings."* + Green `[+ Add Your First Turf]` CTA.
- **No Bookings Yet (Player):** *"You haven't requested any court bookings yet. Explore nearby turfs and reserve your first game!"* + `[Discover Courts]` CTA.
- **No Pending Requests (Owner):** *"All caught up! No pending booking requests at this moment."*

### 7.3 Error States
- Inline field errors beneath inputs (`text-xs text-rose-600 font-medium`).
- Form-level alert banner on conflict: *"This time slot was just booked by another player. Please select another slot."*

### 7.4 Success States
- Toast notification (`bg-emerald-600 text-white rounded-lg p-3 shadow-md`) appearing at top/bottom for 3 seconds.
- Confirmation screen upon booking request submission with clear explanation: *"Your booking request has been sent to the turf owner. You will see their response in My Bookings."*

---

## 8. Motion & Interaction Standards

All motion must comply with [`docs/UI_UX_DESIGN_RULES.md`](./UI_UX_DESIGN_RULES.md) §5.
- **Restrained Defaults:** Default to minimal, fast CSS transitions. Do not install or import an animation library solely for decorative motion.
- **Timing Standards:**
  - Press feedback: `80–120ms` (optional subtle scale to 0.97 while pressed; do not move hit targets).
  - Hover states: `120–180ms`.
  - Tab / dropdown transitions: `150–200ms`.
  - Modal entrances: `180–250ms` (exits 20% faster).
- **Reduced Motion:** Always wrap animated transitions in `@media (prefers-reduced-motion: reduce)` fallbacks. Every user flow must function completely with zero animations.
- **No Unnecessary Flair:** No playful bounces, no rubber banding, no physics springs, and no 3D deformations in routine booking forms.

---

## 9. Accessibility & Usability Safeguards

- **WCAG 2.2 AA Compliance:**
  - Normal text contrast $\ge 4.5:1$ against surface background.
  - Large text ($\ge 18\text{pt}$ / $24\text{px}$) contrast $\ge 3:1$.
  - Essential UI boundaries and interactive states contrast $\ge 3:1$.
  - Never convey status (Pending, Accepted, Rejected) with color alone; always pair with explicit text labels.
- **Keyboard Navigation & Visible Focus:** All inputs, slot buttons, and action pills must show a visible focus ring (`ring-2 ring-emerald-600 ring-offset-2`).
- **Semantic HTML & Screen Readers:** Use `<main>`, `<nav>`, `<header>`, `<button>`, `<fieldset>`, and `<form>` elements. Ensure dynamic status changes are announced with appropriate ARIA live regions.
- **Touch Target Integrity:** Every clickable card, tab, slot pill, and button must measure at least **44–48 CSS px** in dimension with adequate spacing.

---

## 10. Mandatory Post-Change UI Quality Audit Checklist

In accordance with [`docs/UI_UX_DESIGN_RULES.md`](./UI_UX_DESIGN_RULES.md) §8, coding agents and developers must execute this 9-point audit after every significant frontend modification:

- [ ] **1. Action & Navigation Obvious:** Primary action and navigation are unmistakable; copy is concise and truthful.
- [ ] **2. Responsive Without Overflow:** Layout works smoothly from 320px/360px up to 1440px desktop without horizontal scroll or clipped content.
- [ ] **3. Visual Consistency:** Typography, spacing, colors, radii, and icon weights match established tokens.
- [ ] **4. Accessible Forms:** All inputs have persistent labels, validation, keyboard support, and clear feedback.
- [ ] **5. All States Handled:** Loading skeletons, empty states, error banners, success toasts, and disabled states are properly implemented.
- [ ] **6. Zero AI Slop:** No generic decorative patterns, fake metrics, unverified badges, or unnecessary card wrapping.
- [ ] **7. Restrained Motion:** Motion is fast, purposeful, and fully compatible with `prefers-reduced-motion`.
- [ ] **8. Truthful State Feedback:** Frontend status reflects genuine backend state; zero premature fake success states.
- [ ] **9. Viewport Inspection:** Screens verified at representative sizes (360px, 390px, 768px, 1440px) with untested items reported honestly.
