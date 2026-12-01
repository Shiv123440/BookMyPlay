# UI/UX Design Rulebook

Reusable frontend instructions for Antigravity and other coding agents. Apply to new interfaces, modifications and reviews. Project-specific requirements override aesthetic defaults; accessibility, security and truthful feedback are mandatory. Do not add features merely to demonstrate a design technique.

## 1. Core UX principles

- Jakob's law: use familiar navigation, forms and booking conventions; do not copy another brand.
- Fitts's law and bigger hit areas: make important controls easy to reach; aim for 44–48 CSS px touch targets with adequate separation.
- Hick's law: limit competing choices; give each screen one clear primary action.
- Miller's law: group information into meaningful chunks rather than treating seven items as a hard limit.
- Doherty threshold: acknowledge input immediately; aim for feedback within 400 ms, not necessarily completion. Show honest loading states for slower operations.
- Postel's law: accept reasonable input formatting (spaces in phone numbers, for example), normalize it, but validate strictly at security boundaries.
- Aesthetic-usability effect: polish supports perceived usability but never substitutes for working features.
- Proximity, similarity, common region and uniform connectedness: group related content using alignment, spacing and consistent styling; use containers only where meaningful.
- Prägnanz and Occam's razor: favor simple, recognizable structures and the least complex effective solution.
- Von Restorff effect: distinguish the primary action; reserve strong accents for meaningful states.
- Zeigarnik effect and goal-gradient effect: preserve unfinished work and show genuine progress for longer tasks; never manipulate users into completing optional steps.
- Tesler's law: move unavoidable complexity into reliable system logic rather than burdening users.
- Serial position effect: place important actions where users expect them, especially at the beginning or end of a workflow.
- Progressive disclosure: reveal advanced options when relevant; do not hide required information.
- Recognition over recall: visible labels, understandable navigation, preserved selections.
- Pareto principle: prioritize the workflows that deliver the most user value.
- Parkinson's law: remove unnecessary steps and time demands; do not impose artificial deadlines.
- Paradox of the active user: design for people who start immediately rather than reading manuals.
- Cognitive load: concise copy, predictable behavior and limited simultaneous decisions.
- Default effect: choose safe, reversible defaults; never preselect consent or paid extras.
- Peak-end rule: end workflows with clear, truthful confirmation and useful next steps.

## 2. Anti-AI-slop rules

Avoid habitual decorative patterns: arrows on every button, dots between every phrase, eyebrow labels above every heading, default cream backgrounds, arbitrary italic headline words, sparkle icons, wrapping everything in cards, filler words such as “quiet” or “real,” numbered sections without a purpose, pulsing green dots, blurry hero glows, automatic Instrument Serif typography, colored left borders, repetitive three-icon feature cards and pills above headlines. These are not absolute bans on useful design patterns; use them only with a clear functional or brand reason.

Never invent statistics, reviews, verification, availability, customer counts or performance claims. Clearly label demo data. Do not show a success state until the operation succeeds. Avoid generic marketing copy, oversized hero sections, excessive gradients, heavy shadows, excessive rounding and unnecessary decorative animations. Build a product interface, not a template landing page. Prefer actual content, flat sections, restrained borders and natural information density.

## 3. Layout and visual craft

- Use a consistent spacing scale (suggested 4, 8, 12, 16, 24, 32, 48 px). Group related items more tightly than unrelated items; give headings more space above than below. A small text line height can guide local gaps, not dictate all spacing.
- Left-align long text; align text and icons on a sensible baseline. Right-align comparable numeric columns; use tabular numerals for prices and times.
- Use sentence case, descriptive action labels and persistent form labels rather than placeholder-only labels.
- Provide comfortable horizontal button padding; size buttons for content and touch targets, not a rigid text-to-button ratio. Make primary landing actions prominent only where appropriate.
- Keep destructive actions separate from Save; confirm irreversible operations. Empty states should explain the next useful action.
- Concentric radius: inner radius approximately outer radius minus inset, clamped at zero. Use restrained radius tokens.
- Alpha borders: subtle translucent borders can work across surfaces, but maintain sufficient contrast for controls.
- OKLCH palettes: use perceptually consistent color tokens where supported, with fallbacks; keep a coherent hue family per semantic color. OKLCH gradients are optional, not a default.
- Tinted neutral grays and tinted text on colored surfaces are optional; preserve contrast. Match icon stroke weight to typography and use one icon family.
- Layer shadows sparingly for real elevation; dark mode, if requested, should use surface depth and muted colors rather than harsh glows.
- Masked edges can indicate scrollable content; never obscure required information. Multiply blending may remove white product-image backgrounds on suitable surfaces; never apply blindly to turf photos or logos.
- Use dynamic viewport units (dvh/svh) with fallbacks where appropriate; account for mobile browser chrome, safe areas and keyboard. Avoid horizontal overflow.
- Use consistent imagery, aspect ratios, cropping and lighting. A cohesive editorial visual motif can help marketing pages, but the screenshot's coastline, orange route and split-hook treatment are example-specific, not global rules.

## 4. Typography

- Use a readable sans-serif by default; project branding may override. Regular body weight, restrained heading weights, tight but readable heading line height and comfortable body line height.
- Use fluid type with clamp where helpful, with sensible bounds; support zoom and text resizing.
- Reserve bold width for tabs or labels whose weight changes, avoiding layout shift (e.g. grid overlay or hidden sizing copy that is excluded from accessibility).
- Text-box trim is optional progressive enhancement; provide fallback and avoid clipping glyphs.
- Set underline offset for readable links; use proper superscript spacing and semantic markup where applicable.
- Small caps for acronyms and curly quotes are optional editorial refinements; do not alter code, identifiers or user input.
- Middle truncation for long identifiers only when both ends matter; expose the full value. Use automatic hyphenation only with appropriate language settings and long prose.
- Clamp card titles to two lines when necessary for alignment; expose full titles on detail pages. Never truncate critical prices, statuses, dates or instructions.

## 5. Motion and interaction

Default to restrained CSS transitions. Do not introduce an animation library solely for decorative motion. Respect prefers-reduced-motion; all tasks must work without animation.

Suggested timings: press 80–120 ms, hover 120–180 ms, dropdown 150–250 ms, tabs 150–200 ms, modal 180–250 ms. Exits can be about 20% shorter. These are defaults, not rigid requirements.

- Press feedback: optionally scale to 0.97 while pressed; do not tween direct manipulation while held. Avoid moving hit targets.
- Entrances ease out; movement ease-in-out; popovers may start at 0.95–0.97 scale and originate from their trigger. Exit toward trigger when natural.
- Prefer transform and opacity over animating left/top; smooth auto-height only where useful and supported, with a fallback.
- Directional slides should reflect navigation direction. Overlap old/new states or crossfade when helpful; subtle blurred icon swaps are optional. Keep accessible names stable and correct.
- Stagger short lists by about 30 ms only if it does not delay access; avoid long cascading animations. Reuse shared layout identity for genuine object continuity when the framework supports it.
- Success may use one subtle pulse after confirmed success. Errors require clear inline text; a small shake is optional, never the sole indicator.
- Tooltips may skip repeated delay within a related group; keyboard and touch users must have access to equivalent information.
- Theme changes should be immediate if theme switching exists; do not build dark mode solely for this rule.
- Animation principles from the references: staging (focus), anticipation, pose-to-pose planning, follow-through, slow-in/slow-out, snappy timing, secondary action and overall appeal can guide purposeful motion. Squash/stretch, exaggerated feedback, arcs, solid 3D drawing, 12% knob stretch, velocity springs, rubber banding and mask reveals are optional specialist techniques. Do not force them into routine forms or booking screens. Avoid everyday UI bounce and custom scroll physics unless justified.

## 6. Accessibility and performance (additional engineering safeguards)

- Target WCAG 2.2 AA: normal text contrast 4.5:1, large text 3:1, meaningful UI boundaries and indicators 3:1 where required. Never rely on color alone.
- Use semantic HTML, keyboard navigation, visible focus, accessible names, associated labels, error descriptions and appropriate live status announcements. Manage modal focus and restore it on close.
- Support mobile widths from 320 px, zoom and responsive desktop layouts; test at 360, 390, 768 and 1440 px. Avoid fixed-height text containers that clip content.
- Optimize images, reserve image dimensions to avoid layout shifts, lazy-load below-fold images and avoid excessive JavaScript. Show loading, empty, error and success states. Prevent duplicate submissions without trapping users.
- Do not sacrifice authorization, validation, privacy or truthful status for visual simplicity.

## 7. BookMyPlay project application

This section is project-specific; ignore it for unrelated projects. Follow the approved MVP requirements and architecture documents.

- Mobile-first, not mobile-only: root layout must span 100% viewport width (`min-h-[100dvh] w-full`) with zero artificial white side margins on desktop and zero `overflow-x: hidden` band-aids on `body`.
- Horizontal overflow prevention:
  - Enforce `box-sizing: border-box` globally and avoid `100vw` on inner containers (use `w-full` / `100%`).
  - Apply `min-w-0` (`min-width: 0`) to flex and grid children so long content or decorative layers never expand grid tracks.
  - Wrap decorative glows, blurs, and `preserveAspectRatio="xMidYMid slice"` SVGs inside a dedicated `pointer-events-none absolute inset-0 overflow-hidden` container so they never push `documentElement.scrollWidth` past `clientWidth`.
  - Verify `document.documentElement.scrollWidth <= document.documentElement.clientWidth` AND zero DOM elements exceed viewport bounds (`rect.right <= clientWidth`) at `360`, `390`, `768`, `1024`, `1366`, `1440`, and `1920` px.
- Responsive breakpoints:
  - Mobile (`< 768px`): edge-to-edge vertical flow, 20–24px horizontal padding, safe-area insets, natural keyboard scrolling.
  - Tablet (`768px–1023px`): portrait vertical layout with centered readable form (`max-w-[440px]`), or split layout when space allows.
  - Desktop (`1024px–1439px`) and Large Desktop (`1440px+`): full-viewport 50–58% / 42–50% split-screen on authentication (`AuthShell`), and `max-w-6xl` adaptive multi-column grids (`lg:grid-cols-3`) on dashboards.
- Authentication visual identity: clean turf photography (`AuthHero`) free of text overlays, `#17221B` dark forest-green content surface, `#1D2B22` inputs (`#405047` borders), `#B6F45C` lime CTA (`#102B20` text), and official transparent horizontal `BrandLogo` above `"Your next game awaits."`.
- First screen: login/register and Player, Turf / Equipment Owner, Coach role choices. Basic registration: name, phone, password. Do not imply phone or business ownership is verified without evidence.
- Player top navigation: Rent Equipment, Book Court, Assemble Players, inspired by familiar consumer service navigation. Book Court is the functional priority; other services remain clearly labeled placeholders.
- Turf cards: actual photo, name, location, sport, hourly INR rate and clear details action. No fabricated ratings or availability. Keep photo cropping natural.
- Booking: date, slot, duration, price, request action and clear Pending/Accepted/Rejected status. Pending is not confirmed. Show backend errors and slot conflicts honestly.
- Owner: My Turfs, Booking Requests, Availability and Profile. Make Add turf easy to find. Use a simple form with photo preview, rate and operating hours. Avoid analytics dashboards unless needed.
- Booking requests: player, turf, date/time, amount and separated Accept/Reject actions. Prevent repeated submissions and show success only after backend confirmation. Backend must enforce ownership and prevent overlapping accepted bookings.
- Coach: minimal registration/profile/dashboard; no unapproved coaching features.
- Sample listings must be labeled. No payments, matchmaking or advanced verification unless scope changes.

## 8. Agent workflow and acceptance checklist

Before coding, read project requirements and existing components. Reuse established tokens and components. Do not introduce new dependencies, change brand direction or expand scope without justification. For every frontend task, verify:

- [ ] Primary action and navigation are obvious; copy is concise and truthful.
- [ ] Layout works on mobile and desktop without overflow or clipped content.
- [ ] Typography, spacing, colors, radii and icon weights are consistent.
- [ ] Forms have labels, validation, keyboard support and clear feedback.
- [ ] Loading, empty, error, success and disabled states are handled.
- [ ] No generic decorative patterns, fake metrics or misleading badges.
- [ ] Motion is purposeful, fast and reduced-motion compatible.
- [ ] Actual backend behavior matches displayed state; no fake success.
- [ ] Inspect rendered screens at representative viewport sizes when browser tooling is available; report untested items honestly.

When reviewing, fix usability and accessibility problems before aesthetic refinements. Report meaningful decisions and limitations. Do not claim checks were performed if they were not.

## Source and interpretation notes

Adapted from the supplied screenshots covering UX and animation principles, niche design and typography hacks, design laws, AI design slop indicators, practical design tips and animation techniques. Unrevealed numbered entries (UX item 20 and slop items 18–20) were not inferred. The Strava-style visual example was treated as campaign-specific inspiration. Accessibility thresholds, responsive test sizes, security safeguards and concrete BookMyPlay applications are additional recommendations, not claims transcribed from the screenshots. Numeric styling values are proposed defaults.
