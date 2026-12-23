# TEC Website — CLAUDE.md

## What This Is
React/Vite static website for Trent Education Centre. Deployed on S3/CloudFront.
Public-facing: marketing pages, 9 form types, chatbot widget, error reporting, admin dashboard.

## Stack
- **Framework**: React 18 + Vite
- **Router**: React Router v6
- **Auth (admin)**: Keycloak PKCE (`tec-website` client in `tec` realm)
- **Backend API**: TEC Management FastAPI at `/api/v1` (replaces AWS Lambda functions)

## Branch for FastAPI migration
`feature/fastapi-migration` — replaces all Lambda URLs + Cognito with FastAPI + Keycloak.

## Security Architecture (feature/fastapi-migration branch)
- **Website service calls** (form submit, chat, error report, S3 upload, email send): authenticated via Keycloak `website_public` role (ROPC service account `website.service`). `api.js` obtains a Bearer token on first call and caches/refreshes it automatically. Additionally protected by CORS origin allowlist + IP rate limiting + optional reCAPTCHA v3.
- **Admin calls** (list/update/delete submissions, chat analytics): moved to VLE frontend (tec-cms) — no admin UI remains on this site
- reCAPTCHA enabled by setting `VITE_RECAPTCHA_SITE_KEY` (frontend) and `RECAPTCHA_ENABLED=true` + `RECAPTCHA_SECRET_KEY` (backend)

## Key Files
- `src/utils/api.js` — central API client (public calls, reCAPTCHA helper) — no X-API-Key, no admin calls
- `src/config/forms.js` — form registry, all API calls, email builders (no more Lambda URLs)
- `src/utils/errorReporter.js` — JS error reporter → FastAPI `/website/errors`
- `src/components/ChatWidget/ChatWidget.jsx` — chatbot → FastAPI `/website/chat`

> Admin/form management has moved entirely to the VLE frontend (`tec-cms` at `website_admin` role).

## Production URLs
- Website: `https://trenteducation.ac.uk` (Amplify — branch `main`)
- API: `https://api.trenteducation.ac.uk/api/v1`
- Keycloak: `https://auth.trenteducation.ac.uk`

**Amplify environment variables (set in Amplify Console, NOT in git):**
```
VITE_API_URL=https://api.trenteducation.ac.uk/api/v1
VITE_KC_URL=https://auth.trenteducation.ac.uk
VITE_KC_REALM=tec
VITE_KC_CLIENT_ID=tec-website
VITE_KC_SVC_USERNAME=website.service
VITE_KC_SVC_PASSWORD=Website@TEC2024!
VITE_S3_WEBSITE_BUCKET=tec-form-uploads
VITE_AWS_REGION=eu-west-2
```

## Local Development Environment Variables
```
VITE_API_URL=http://localhost:8000/api/v1
VITE_KC_URL=http://localhost:8080
VITE_KC_REALM=tec
VITE_KC_CLIENT_ID=tec-website
VITE_KC_SVC_USERNAME=website.service      # KC service account username
VITE_KC_SVC_PASSWORD=Website@TEC2024!    # KC service account password
VITE_RECAPTCHA_SITE_KEY=                  # reCAPTCHA v3 site key (leave blank for dev)
VITE_S3_WEBSITE_BUCKET=tec-form-uploads
VITE_AWS_REGION=eu-west-2
```

## Keycloak Client — tec-website (IMPORTANT after domain changes)

The `tec-website` Keycloak client must have `trenteducation.ac.uk` in its **Web Origins** and **Valid Redirect URIs**, otherwise the browser at `trenteducation.ac.uk` cannot obtain a token from Keycloak (CORS block). This causes form submissions to silently fail — the form shows "Enquiry Received!" but nothing is saved to the database.

**Fix:** Keycloak Admin → `tec` realm → Clients → `tec-website` → Settings:
- **Web origins**: `https://trenteducation.ac.uk`, `https://www.trenteducation.ac.uk`
- **Valid redirect URIs**: `https://trenteducation.ac.uk/*`, `https://www.trenteducation.ac.uk/*`

After any domain change, always update Keycloak client origins — the `allowed-origins` claim in the JWT shows what is currently configured.

## Application Form — added fields (src/pages/forms/ApplicationFormPage.jsx)
Three optional fields added to match the student record model:
- **Marital Status** (select, optional) — in Personal Information section
- **Preferred Contact Method** (select, optional) — in Personal Information section
- **Education History** (textarea, optional) — in Background section

Keys in the submitted payload: `maritalStatus`, `preferredContact`, `education` — matches `FORM_FIELD_MAP["application"]` in the backend and the `columnMap` in VLE WebsiteForms.

## Chatbot Lead Capture (src/components/ChatWidget/ChatWidget.jsx)
The chat widget now captures visitor contact details so TEC can follow up on enquiries.
- On first open, a **"How can we reach you?"** card asks for **Full name** (required), **Email** (required, validated), **Phone** (optional) and **Course interest** (optional), with **Start chat** and **Skip** buttons.
- On submit it POSTs to `/website/chat/lead` via `saveChatLead()` in `src/utils/api.js` (CORS + rate limit + reCAPTCHA action `chat_lead`), then shows a personalised confirmation message and reveals the normal chat/suggestions.
- The choice is remembered in `localStorage` (`tec_chat_lead`) so returning visitors aren't re-asked; **Skip** is also remembered. Saving never blocks chatting (failures are swallowed).
- Leads are viewable in the CMS (`vle-frontend`) under **Chatbot Leads** (`GET /website/chat/leads`, auto-purged after 30 days for GDPR). Backend sends an email notification to the admissions inbox (`digitaladmissions@trenteducation.ac.uk`) on each new lead.

## Form Type → FastAPI Slug Mapping
| Form name | FastAPI slug |
|---|---|
| Enquiry Form | enquiry |
| Application Form | application |
| Enrolment Form | enrolment |
| International Application | international-application |
| Job Application | job-application |
| New Starter Form | new-starter |
| Partnerships & Collaborations | partnerships |
| English & IELTS Application | english-ielts |
| Complaint Form | complaint |
| Functional Skills Exam-Only Registration | exam-only-registration |
| Exam Only Registration Form | exam-registration |

## Strategic Plan page (src/pages/about/StrategicPlanPage.jsx) — updated to V04 (25 Mar 2026)
Narrative sections (Purpose, Aim, Mission, Vision, Values, Holistic Approach, Future Plans,
Strategic Priorities) now match the current Strategic Plan PDF
(`public/assets/documents/policies/strategic-plan.pdf`, V04):
- Purpose adds "including English language skills"; Mission adds "and international communities".
- Future Plans renamed to **Future Plans (2024-2026)** with new content (ATHE L5, Pearson HND,
  OfS application, English Language Study Centre, Ascentis ESOL, British Council IELTS/ASIC/
  Accreditation, IELTS/EAP from 2027).
- Strategic Priorities now **5** (added #5: develop quality/international recognition of English
  language courses).
The **Strategic Objectives tables** (photo-1…4), **Appendix ratio table** (photo-5) and
**References** section were removed from the page — per request, those belong in the PDF, not on a
webpage. The full detail remains in the downloadable Strategic Plan PDF (linked from the Policies
page). Unused CSS (`.sp-tables-section`, `.sp-table-img`) left in StrategicPlanPage.css.

`public/assets/documents/policies/internal-verification.pdf` replaced with the updated Internal
Verification & Quality Assurance Policy.

## Home hero responsiveness (src/pages/home/HomePage.css)
All hero slides are full pre-designed banner images (`heroSlides` in HomePage.jsx, all
`imageOnly`), sharing a ~2.665:1 ratio (2500×938 / 1700×638 / 1900×713). The hero previously
forced `height: 600px` on desktop (min-width:769px) while `.hero-full-img` used
`object-fit: cover` — at ~1280–1366px laptops the image was scaled up to cover 600px and the
left/right edges (headings like "Learn English with Confidence", "Apply Now" button) were
cropped. Fix: keep `aspect-ratio: 2500/938` on the `.hero` at every width (removed the fixed-height
desktop override) so the frame matches the banner ratio and `cover` fills it with no cropping —
fully responsive on all laptop/desktop widths. If future banners use a different ratio, update the
`.hero` aspect-ratio to match (or they will crop).

## Navbar tagline strip + Admission submenu (src/components/Navbar.jsx + Navbar.css)
- Added a slim **tagline/info strip** (`.navbar-tagline`) directly below the menu bar, separated by
  a gold hairline border. Left: tagline text ("Empowering futures — English, Further & Higher
  Education in Nottingham"); right: two text links — **Enquire about a course** (→ /enquiry-form)
  and **Apply for a course** (→ /application-form). On ≤680px the tagline text hides and the links
  centre. (This replaced an earlier button-based version the user didn't want — `.navbar-desktop`
  remains the original absolutely-centred overlay.)
- Added **Enquire** (→ /enquiry-form) above **Apply** in the Admission dropdown (and mobile).

## "Enquire Now" buttons beside "Apply Now" (course pages)
Added an **Enquire Now** button (→ /enquiry-form) next to every course **Apply Now** button
(Apply Now stays → /apply). Styling matches each page's existing button; on dark backgrounds the
Enquire button is a white outline, on light backgrounds a green outline. Pages updated:
- src/pages/IELTSPage.jsx
- src/pages/TrentLanguageHubPage.jsx
- src/pages/about/StudentLifePage.jsx
- src/pages/about/MissionValuesPage.jsx
- src/pages/courses/higher-education/HigherEducationPage.jsx (per course card)
- src/pages/courses/further-education/FurtherEducationPage.jsx (per course card)
- src/pages/courses/further-education/NCFEMathsL1Page.jsx

HomePage hero "Apply Now" lives in a split-slide code path that no longer
renders (all hero slides are imageOnly banner images), so nothing visible to pair there.

## Functional Skills Exam-Only Registration (src/pages/forms/ExamOnlyRegistrationPage.jsx)
Public form for external/private Functional Skills (English & Maths, Entry 1 – Level 2)
exam-only candidates, built from the "Exam Only Registration" Word form. Route
**`/exam-only-registration`**; registered in `src/config/forms.js` as
`'Functional Skills Exam-Only Registration'` → slug `exam-only-registration`,
notifyEmail `admissions@trenteducation.ac.uk`. Uses the standard
`saveSubmissionToDB` + `sendEmailNotification` + `sendConfirmationEmail` pipeline.
- Sections **A–E only** (Candidate info, Exam requirements, Access arrangements, Supporting
  documents, Declarations). Section **F (internal use)** from the Word doc is deliberately
  **omitted** — it belongs to the exams office in the CMS, not the public form.
- Three supporting-document uploads (ID, proof of address, photo) are **optional at this stage**
  (exams office confirms/collects before booking). Stored as `proofOfIdUrl`, `proofOfAddressUrl`,
  `photoUrl` (keys end in `Url` so the CMS renders them as document links).
- Structured payload keys mapped to backend columns: `fullName, dob, email, mobile, uln, subject,
  englishLevel, mathsLevel, examLocation, firstAttempt, preferredDate`. Everything else is stored
  in the `data` JSON blob with human-readable labels.
- Submission is explicitly an **enquiry** — the form copy and success screen both state booking is
  not confirmed until TEC confirms in writing.

## Course start-date dropdown — dynamic month/year (src/utils/startDates.js)
The "When would you like to start study?" / "When would you like to start?" intake
dropdowns were hardcoded to fixed years (Application: 2026 only; International: 2025–2026),
so they went stale and showed past months. New shared helper `buildStartMonths(extraYears=1)`
generates a **"Month Year"** list from the **current month** through **December of next year**
(e.g. Dec 2026 → Dec 2027), so the dropdown auto-updates and never goes stale. Bump `extraYears`
to extend the horizon.
- `src/pages/forms/ApplicationFormPage.jsx` — `START_DATES = buildStartMonths()`
- `src/pages/forms/InternationalApplicationFormPage.jsx` — `START_MONTHS = buildStartMonths()`
Both remain single combined "Month Year" `<select>` controls, so the stored value format
(e.g. `"December 2026"`) and backend columnMap are unchanged.
Note: the Enrolment form's **Planned Start/End Date** fields are free-text specific-date fields
(e.g. "25 Feb 2026"), a different concept, and were intentionally left as-is.

## News & Events — live Instagram feed (src/pages/about/NewsEventsPage.jsx)
The page shows a grid of cards built from a hardcoded `news` array (curated history +
internal article links). It now **also pulls TEC's live Instagram feed** and prepends any
**new** posts at the top, in the same card format, so the page updates automatically as TEC posts.
- Feed source: **Behold.so** JSON feed (free). Instagram cannot be scraped directly, so a feed/API
  is required; Behold is client-side (CORS-friendly) so no backend is needed.
- Set the feed URL via env var **`VITE_BEHOLD_FEED_URL`** (Amplify console + local `.env`), e.g.
  `VITE_BEHOLD_FEED_URL=https://feeds.behold.so/<FEED_ID>`. While blank, the curated `news` array
  is shown unchanged (safe fallback). Can also be pasted into `BEHOLD_FEED_URL` in the file.
- Logic: fetch feed → `mapBeholdPost()` normalises each post to the card shape
  (IMAGE/VIDEO/CAROUSEL_ALBUM → image/video/carousel; caption → title+desc; timestamp → date;
  permalink → "View post" badge). Posts already present in the curated `news` array (matched by
  `permalinkKey()` on the Instagram permalink) are skipped to avoid duplicates; the rest are merged
  on top. Any fetch error keeps the curated fallback. Location badge is now conditional (live posts
  have no location).
- Behold setup: create a free account at behold.so, connect TEC's Instagram (Business/Creator
  account linked to the TEC Facebook Page), create a JSON feed, copy its feed URL into the env var.

## CPD Qualifications — Approved CPD Provider (CPDP1048)
TEC is an Approved CPD Provider with CPD Qualifications™ (Provider No. **CPDP1048**).
Added per the provider's logo-use guide, which requires the mark to appear on an
**About/Accreditation page only** (NOT global header/footer or course/activity pages), with the
provider number shown and a link to the official directory profile.
- Logo assets: `public/assets/badges/cpd-qualifications.png` (original wide, navy on white) and
  `public/assets/badges/cpd-qualifications-badge.png` (square-padded version for the cover-fit grid
  cards — the wide original gets cropped by `.ap-img-card-img { object-fit: cover }`).
- `src/pages/approvals/AccreditationsPage.jsx` — full detail card (compliant wording, provider
  number, scope note that individual courses need separate CPD accreditation) linking to
  `https://www.cpdqualifications.com/providers/trent-education-centre`.
- `src/pages/approvals/ApprovalsPage.jsx` — CPD badge added to the Accreditations grid
  (uses the square `-badge.png`).
Compliance note: do NOT add this mark to the global footer/navbar or to individual course pages —
only individual activities that gain separate CPD accreditation may carry it, with their own artwork.

## Site-wide announcement bar (src/components/AnnouncementBar.jsx)
Slim, dismissible, **date-gated** strip rendered above the navbar on every page (mounted in
`AppLayout` in `src/App.jsx`, before `<Navbar />`). Used for the festive closure / Season's
Greetings notice. TEC green→gold gradient with gold hairline border.
- **Date gate**: shows only between `SHOW_FROM` and `SHOW_UNTIL` (currently 23 Dec 2026 → 4 Jan
  2027), then hides itself automatically — no manual removal needed.
- **Dismissible**: once closed, remembered in `localStorage` under `STORAGE_KEY`
  (`tec_announcement_festive_2026`) so returning visitors aren't re-shown.
- Navbar is `position: sticky; top: 0`, so the bar sits in normal flow and scrolls away while the
  navbar sticks — standard announcement-bar behaviour.
- **Style**: gold bar (distinct from the dark-green navbar below), dark-green text, with a gold
  "Festive Closure" pill chip. The message is an **auto-scrolling marquee** (CSS `@keyframes
  tec-marquee`, track duplicated for a seamless loop; edge fade via mask). Pauses on hover,
  disabled under `prefers-reduced-motion` (centres a single copy), and a visually-hidden
  `.announcement-bar__sr` span carries the text for screen readers (the marquee copies are
  `aria-hidden`).
- **To reuse next year / change the message**: edit `SHOW_FROM`, `SHOW_UNTIL`, the message text,
  and **bump the version in `STORAGE_KEY`** (e.g. `...festive_2027`) so the new notice re-appears
  for everyone who dismissed the old one.

## Festive home-page banner (src/components/HolidayBanner.jsx)
A decorative Christmas banner that appears as the **first slide of the home-page hero carousel**
during the festive window (`HolidayBanner` imported in `src/pages/home/HomePage.jsx`). The hero
`slides` array is built dynamically: `holidayActive() ? [{ festive: true }, ...heroSlides] :
heroSlides`, so the festive slide is prepended only in-window and the carousel returns to its normal
6 slides afterward (dots/timer/prev/next all use `slides.length`). The festive slide renders
`<HolidayBanner variant="hero" gated={false} />` inside a `hero-slide hero-slide--festive` wrapper;
`variant="hero"` (`.holiday-banner--hero`) makes it fill the carousel frame with no outer borders.
`holidayActive()` is an exported helper sharing the same window as the top `AnnouncementBar`
(23 Dec 2026 → 4 Jan 2027). `HolidayBanner` also still works standalone (`variant="section"`,
`gated` default true, returns `null` outside the window) if we ever want it as its own section.
- Deep-green radial gradient with gold top/bottom borders; glowing twinkling gold **star**,
  "Trent Education Centre" eyebrow, gold-gradient **"Season's Greetings"** (Cormorant Garamond),
  closure dates (bold), and an italic good-wishes line.
- Decorative gold **holly/berry pine sprigs** in all four corners (SVG, mirrored per corner) and a
  **falling-snow** layer (26 CSS-animated `❆` flakes with varied size/speed/delay).
- Honors `prefers-reduced-motion` (snow + star animation disabled). To reuse next year, update
  `SHOW_FROM` / `SHOW_UNTIL` and the text.

## Careers page (src/pages/about/CareersPage.jsx)
- **Office Admin Manager** reactivated: moved from Previous Vacancies → **Current Vacancies**
  (status `open`, applyLink `/job-application?job=Office%20Admin%20Manager`), positioned in the
  middle of the open list (after Marketing Executive) rather than at the top.
- Open job listings now show **Apply Here → OR → Enquire Now** (Enquire Now → `/enquiry-form`),
  matching the OR pattern used on course pages. CSS `.job-or` (grey) and `.job-enquire`
  (gold outline) in `src/pages/CoursePage.css`.
