# PolarSphere — Project Audit

**Audit Date:** 2026-11-27  
**Project Status:** Greenfield (No application code written; 4 core specification documents analyzed)  
**Documents Analyzed:**
- `PolarSphere_Blueprint_Simple.md` (431 lines, 20 sections)
- `SECURITY.md` (215 lines, 13 sections)
- `TECH.md` (321 lines, 16 sections)
- `USER_FLOW.md` (363 lines, 17 sections)

---

## 1. Executive Summary

**PolarSphere** (*Integrated Polar Science Outreach, Knowledge Repository and Media Dissemination Portal*) is a greenfield web platform designed to centralize polar science research, real-time climate intelligence, interactive polar geospatial data, scientific events, community engagement, expedition storytelling, and introductory climate education.

### Current State
- **Codebase:** Zero backend or frontend source code exists. All four analyzed files are planning and specification markdown documents. *(Note: A `design-system/polarsphere/` folder with design tokens also exists in the workspace, outside the four audited docs.)*
- **Target Audiences:** Five public/registered user personas (**Researchers**, **Students**, **Educators**, **Policymakers**, **General Public**) plus two operational tiers (**Moderators** and **Admins**).
- **Functional Scope:** ~62 distinct features across **10 Django modules** (`polarsphere` project config + 9 domain apps), **24 domain database tables** (plus Django's built-in auth/session tables), **14+ REST API endpoints**, **4 external scientific APIs** (NASA EarthData, NSIDC, NOAA Climate, Copernicus Climate), and **13+ user-facing pages**.

### Key Architectural Direction
Although the four specification documents were updated to describe a decoupled **Next.js (React) + GSAP** frontend proxying to a **Django + DRF + MySQL** backend, the **user directive overrides the frontend stack** to **Django Templates + Bootstrap 5 + Vanilla JavaScript + Chart.js + Leaflet.js**. This simplifies deployment, eliminates the Node.js/Next.js proxy layer, keeps all rendering and authentication natively within Django's same-origin session/CSRF model, and preserves 100% of the planned backend data model, APIs, external integrations, and security controls.

---

## 2. Documentation Completeness Analysis

| Document | Scope & Purpose | Strengths | Gaps & Ambiguities | Completeness Rating |
|---|---|---|---|---|
| `PolarSphere_Blueprint_Simple.md` | Full product vision, 5 audiences, 12+ page specs, design tokens, 4-phase roadmap, explicit non-goals | Clear functional requirements, role-based personalization rules, explicit chart/map layer breakdowns, color palette (`#102A43`, `#168C91`, `#F5F8FA`, `#243B53`, `#B9E6F2`), accessibility goals, clear exclusions list | Written for Next.js + GSAP; lacks exact model schemas, API request/response contracts, citation format rules (APA/BibTeX), and certificate output format (HTML vs PDF) | **8.5 / 10** (Strong functional spec) |
| `TECH.md` | Architecture, 10-app Django layout, 24 DB tables, 12+ DRF endpoints, routes, external APIs, env vars, deployment, test checklist | Concrete module boundaries, exact DRF query parameter examples, `.env` template, deployment steps, explicit external API key requirements | Assumes Next.js proxy (`frontend/` + `backend/`, `react-chartjs-2`, `react-leaflet`, `@gsap/react`); lacks column-level field types/constraints, exact external API URLs, and contradicts `Blueprint` §19 by requiring a daily cron job (`refresh_climate_data`) | **7.5 / 10** (Good blueprint, needs schema & stack alignment) |
| `SECURITY.md` | 13-section security plan covering auth, RBAC, web threats, uploads, secrets, MySQL, external APIs, community safety, privacy, ops | Strong coverage of OWASP basics, Django defaults, Pillow image re-encoding, random upload naming, API fallback, unique DB vote constraints, privacy/account deletion, deployment/maintenance checklists | Section 4a & parts of §12 target Next.js (`next.config.js`, `NEXT_PUBLIC_`); missing numeric thresholds (failed login lockout count, posts/hour limit, max video upload size); requires verified email before posting without defining the verification flow | **8.0 / 10** (Solid posture, needs concrete thresholds & Django-template alignment) |
| `USER_FLOW.md` | End-to-end journeys for 5 user types + Admin/Moderator, per-feature flows, UX/empty-state rules | Covers anonymous vs authenticated boundaries, `next` redirect behavior, empty states, error messaging, and all 12+ functional modules | Section 17 assumes GSAP motion; does not distinguish Moderator UI from Django Admin; omits email-verification step in §2 signup despite `SECURITY.md` §9 requiring it | **8.5 / 10** (Thorough UX flows) |

---

## 3. Stack Decision: Blueprint vs User Directive

Per user mandate, the **User Directive governs all frontend implementation**, superseding the Next.js/React/GSAP portions of `PolarSphere_Blueprint_Simple.md`, `TECH.md`, and `SECURITY.md` (§4a).

| Layer | Blueprint / `TECH.md` Specification | User Directive (Mandated Stack) | Implementation Impact |
|---|---|---|---|
| **Templating / Rendering** | Next.js (React) App Router (`frontend/app/`), mixed SSR & client routes | **Django Templates (DTL)** served directly by Django views | Eliminates `frontend/` Node.js project, `npm` build pipeline, and SSR/CSR split complexity. |
| **CSS & UI Components** | Bootstrap 5 + `react-bootstrap` via `npm` | **Bootstrap 5** (CSS & JS bundle via static assets) + custom CSS | Standard Bootstrap 5 grid, tabs, accordions, modals, and CSS-only dark mode (`data-bs-theme` / CSS variables). |
| **Client Interactivity** | React state & hooks | **Vanilla JavaScript (ES6+)** using Fetch API | Interactive filters, live search, poll voting, citations, lightbox, and chart controls communicate with DRF JSON endpoints or Django views. |
| **Charts** | `chart.js` + `react-chartjs-2` | **Chart.js (Vanilla JS)** | Direct `<canvas>` initialization and dynamic updates/exports (`toDataURL` PNG + client CSV builder). |
| **Maps** | `leaflet` + `react-leaflet` (dynamic import, SSR off) | **Leaflet.js (Vanilla JS)** | Direct `L.map()` setup without SSR workarounds; native Leaflet layer controls, GeoJSON/polygons, and `flyTo()` tours. |
| **Animations** | GSAP (`gsap`, `@gsap/react`, ScrollTrigger) | **Not mandated** (Vanilla JS + CSS transitions) | Use lightweight CSS transitions/IntersectionObserver in vanilla JS respecting `prefers-reduced-motion`; avoids React/GSAP coupling. |
| **Backend & API** | Python, Django, Django REST Framework | **Unchanged** (Python, Django, DRF) | Django serves both HTML templates and `/api/*` JSON endpoints for dynamic widgets, charts, maps, and search. |
| **Database & Storage** | MySQL + Django Media Storage | **Unchanged** (MySQL + Django Media Storage) | `mysqlclient`, Pillow for image sanitization, non-executable `media/` directory. |
| **Auth & Security Boundary** | Django Auth + `django-allauth` behind Next.js `/api` & `/accounts` proxy | **Unchanged Auth on Single Django Origin** | Eliminates Next.js proxy and `next.config.js` header duplication; Django handles CSRF (`{% csrf_token %}`), `HttpOnly` session cookies, CSP, and redirects natively. |

---

## 4. Feature Inventory

The following **62 features** represent the complete functional and operational scope synthesized from all four documents.

| # | Feature | Module (Django App) | Priority | Phase | Complexity |
|---|---|---|---|---|---|
| 1 | Sticky responsive navbar (transparent-to-dark on scroll, auth-aware links) | `core` | P0 | Phase 1 | Low |
| 2 | CSS dark mode toggle & accessibility font-size controls | `core` | P2 | Phase 1 | Low |
| 3 | Full-screen hero section (background video/poster, headline, dual CTAs) | `core` | P0 | Phase 1 | Low |
| 4 | "Start here" 5 audience routing cards (Student, Researcher, Educator, Policy, Curious) | `core` | P0 | Phase 1 | Low |
| 5 | Live database-backed statistics counters (papers, scientists, events, data points) | `core` | P1 | Phase 1 | Low |
| 6 | Landing live climate intelligence (4 API-backed mini widgets with source & date) | `core` / `climate` | P1 | Phase 3 | Medium |
| 7 | Landing global map preview linking to full Observatory | `core` / `observatory` | P1 | Phase 3 | Low |
| 8 | Landing research spotlight cards & upcoming events preview with countdown | `core` | P1 | Phase 2 | Low |
| 9 | Landing expedition stories magazine preview & 5-item testimonials carousel | `core` | P2 | Phase 2 | Low |
| 10 | Newsletter email subscription with explicit opt-in & unsubscribe link | `core` | P1 | Phase 1 | Low |
| 11 | Global Explore cross-table search (Research, Events, Stories, Discussions) | `core` | P0 | Phase 2 | Medium |
| 12 | Static About, Privacy Policy, and Cookie Notice pages | `core` | P0 | Phase 1 | Low |
| 13 | Email/password registration (Name, Email, Password, Institution, Country, Role, Interests) | `accounts` | P0 | Phase 1 | Medium |
| 14 | Email/password login ("Remember me" session toggle, generic auth errors) | `accounts` | P0 | Phase 1 | Low |
| 15 | Google OAuth login via `django-allauth` (verified email only + first-time Role/Interests step) | `accounts` | P0 | Phase 1 | Medium |
| 16 | Forgot-password single-use expiring reset link & Django password validators | `accounts` | P0 | Phase 1 | Low |
| 17 | Login brute-force rate limiting (per account & IP) + security event logging | `accounts` | P0 | Phase 1 | Medium |
| 18 | Personalized User Dashboard (`Welcome, [Name]`, 7 card widgets, empty-state prompts) | `accounts` | P0 | Phase 1 | Medium |
| 19 | Role-based Dashboard card ordering (5 role presets: Researcher, Student, Educator, Policymaker, Public) | `accounts` | P1 | Phase 1 | Low |
| 20 | User Profile view & editor (personal info, role, interests, public/private visibility toggle) | `accounts` | P0 | Phase 1 | Medium |
| 21 | Profile activity hub (my registrations, my bookmarks, my posts, newsletter toggle) | `accounts` | P1 | Phase 2 | Low |
| 22 | Account self-deletion with confirmation & personal data removal | `accounts` | P1 | Phase 1 | Medium |
| 23 | Research Hub catalog with keyword, author, category (6 categories), and year filters | `research` | P0 | Phase 2 | Medium |
| 24 | Research Hub card/list view toggle & mobile-collapsible filter sidebar | `research` | P1 | Phase 2 | Low |
| 25 | Research detail page with 4 tabs (Overview + plain summary, Keywords/Details, Charts, Related) | `research` | P0 | Phase 2 | Medium |
| 26 | Reading level tagging (Beginner, Intermediate, Expert) | `research` | P2 | Phase 2 | Low |
| 27 | Controlled PDF download view with download counter tracking | `research` | P0 | Phase 2 | Medium |
| 28 | Paper bookmarking to dashboard (auth-gated with `next` redirect) | `research` | P0 | Phase 2 | Low |
| 29 | "Cite this paper" ready-to-copy citation modal & share action | `research` | P2 | Phase 2 | Low |
| 30 | Paper-specific Chart.js visualization from `chart_data` | `research` | P1 | Phase 2 | Medium |
| 31 | External climate API fetcher service & daily `refresh_climate_data` management command | `climate` | P0 | Phase 3 | High |
| 32 | Climate DB persistence, Django caching, data validation & stale-data outage fallback | `climate` | P0 | Phase 3 | High |
| 33 | Climate Dashboard 4-tab layout (Sea ice, Temperature, Compare, Indicators) + trust metadata | `climate` | P0 | Phase 3 | Medium |
| 34 | Sea ice trend (Line) & Ice coverage change (Area) charts with Arctic/Antarctic & date controls | `climate` | P0 | Phase 3 | Medium |
| 35 | Temperature variation (Bar) & Arctic vs Antarctic (Grouped bar) charts | `climate` | P1 | Phase 3 | Medium |
| 36 | Seasonal pattern (Radar) & Ice share by region (Doughnut) charts | `climate` | P1 | Phase 3 | Medium |
| 37 | Temperature vs ice (Scatter) & Monthly compare (Stacked bar: current vs average) charts | `climate` | P1 | Phase 3 | Medium |
| 38 | Interactive Year-vs-Year Compare overlay, chart-type switcher (line/bar/area) & legend toggle | `climate` | P1 | Phase 3 | Medium |
| 39 | Climate indicator KPI stat cards + Export chart as PNG & data as CSV | `climate` | P1 | Phase 3 | Medium |
| 40 | Leaflet.js Global Polar Observatory with 3 base maps (Standard, Satellite, Light) | `observatory` | P0 | Phase 3 | Medium |
| 41 | 6 toggleable map layers (Research stations, Weather stations, Expeditions+routes, Wildlife polygons, Climate circles, Sea ice outline) | `observatory` | P0 | Phase 3 | High |
| 42 | Map left-side station directory (search by name, filter by type, click-to-zoom) | `observatory` | P1 | Phase 3 | Medium |
| 43 | Rich marker popups (photo, description, activities, climate info, mini Chart.js chart, related links) | `observatory` | P1 | Phase 3 | Medium |
| 44 | Guided "Take a tour" walkthrough (3–4 stops with `flyTo` & caption cards) | `observatory` | P2 | Phase 3 | Medium |
| 45 | Events portal with 3 tabs (Upcoming, Past & recordings, My events) & calendar/card views | `events` | P0 | Phase 2 | Medium |
| 46 | Event detail page (speaker, date, venue, agenda, live countdown, webinar link near start) | `events` | P0 | Phase 2 | Medium |
| 47 | Auth-gated event registration + Django confirmation email + "Add to calendar" (`.ics`) download | `events` | P0 | Phase 2 | Medium |
| 48 | Past event video recording link display | `events` | P1 | Phase 2 | Low |
| 49 | Admin attendance marking & unlockable completion certificate page/download | `events` | P1 | Phase 2 | Medium |
| 50 | Discussion forum (threads, nested comments/replies, sort by newest/most replies) | `community` | P0 | Phase 4 | Medium |
| 51 | Ask a Scientist Q&A (user submit -> moderator approval -> expert answer display) | `community` | P1 | Phase 4 | Medium |
| 52 | Community Polls (auth-gated voting, DB-enforced 1 vote/user, instant Chart.js bar/doughnut results) | `community` | P0 | Phase 4 | Medium |
| 53 | Post/comment Report button & moderation review queue (hide/delete flagged content) | `community` | P0 | Phase 4 | Medium |
| 54 | Community anti-spam controls (hourly post rate limit, verified email gate, first-post guidelines, HTML escaping) | `community` | P0 | Phase 4 | Medium |
| 55 | Photo Gallery (4 category filters, masonry grid, next/prev lightbox viewer) | `media_center` | P1 | Phase 2 | Medium |
| 56 | Video Gallery (3 category filters: Interviews/Webinars/Documentaries, player with captions) | `media_center` | P1 | Phase 2 | Medium |
| 57 | Expedition Stories magazine grid & multi-day Expedition Timeline view (Day 1 -> Day 2 -> Day 3) | `media_center` | P1 | Phase 2 | Medium |
| 58 | Learning pages grouped by topic & level (Beginner/Intermediate/Advanced) with images & charts | `learning` | P1 | Phase 4 | Medium |
| 59 | End-of-topic multiple-choice Quiz (instant score, answer review, saved attempts for logged-in users) | `learning` | P1 | Phase 4 | Medium |
| 60 | Educator downloadable resources (presentations, worksheets, infographics) & next-topic suggestion | `learning` | P1 | Phase 4 | Low |
| 61 | Hardened Django Admin Portal (obscured URL, staff-only, audit logging for admin/auth/permission errors) | `polarsphere` | P0 | Phase 1 | Medium |
| 62 | File upload security pipeline (extension + MIME check, size caps, random filenames, Pillow re-save, non-executable media) | `polarsphere` | P0 | Phase 1 | Medium |

---

## 5. Database Schema Summary

`TECH.md` specifies **1 project configuration package (`polarsphere`) and 9 domain Django apps** (10 modules total), containing **24 named domain tables** plus Django's built-in authentication/session tables on **MySQL**.

| # | Django Module / App | Tables | Key Fields & Relationships *(Inferred details marked `[Inferred]`)* | Constraints & Notes |
|---|---|---|---|---|
| 1 | `polarsphere` | *(Built-in)* `auth_user`, `django_session`, `allauth` tables | Standard Django `User` (email, password hash, `is_staff`, `is_active`), `django-allauth` social account tokens | PBKDF2 hashing; obscured admin URL; MySQL least-privilege user |
| 2 | `accounts` | `Profile` | `user` (1:1 `User`), `institution`, `country`, `role` (Researcher/Student/Educator/Policymaker/Public), `interests` (M2M or JSON categories), `visibility` (public/private), `[Inferred: avatar, email_verified, newsletter_opt_in]` | Profile pictures re-encoded via Pillow; supports cascade/anonymized account deletion |
| 3 | `core` | `Subscriber`, `NewsItem`, `Testimonial` | `Subscriber` (`email`, `opt_in_at`, `[Inferred: is_active, unsubscribe_token]`); `NewsItem` (`title`, `summary`, `published_at`, `[Inferred: url/body]`); `Testimonial` (`author_name`, `role_title`, `quote`, `[Inferred: avatar, order]`) | `Subscriber.email` unique; landing stats derived via ORM counts across apps |
| 4 | `research` | `Category`, `Paper`, `Bookmark` | `Category` (`name`, `slug`); `Paper` (`title`, `authors`, `year`, `category` FK, `abstract`, `plain_summary`, `keywords`, `reading_level`, `pdf_file`, `chart_data` JSON, `download_count`, `is_featured`); `Bookmark` (`user` FK, `paper` FK, `created_at`) | `Bookmark` unique on `(user, paper)`; PDFs max 25 MB served via counting view |
| 5 | `climate` | `SeaIceReading`, `TemperatureReading`, `DataSourceLog` | `SeaIceReading` (`hemisphere`, `date`, `extent`, `area`, `source`); `TemperatureReading` (`region`, `year`/`date`, `anomaly`, `source`); `DataSourceLog` (`source_name`, `last_updated`, `status`, `[Inferred: error_message]`) | Populated by `refresh_climate_data`; `[Inferred]` unique on `(hemisphere, date, source)` to prevent duplicate ingestion |
| 6 | `observatory` | `Station`, `Route`, `Zone` | `Station` (`name`, `station_type`, `latitude`, `longitude`, `description`, `photo`, `activities`, `climate_info`, `[Inferred: mini_chart_data, related_papers, related_events]`); `Route` (`name`, `coordinates` JSON/GeoJSON, `description`); `Zone` (`name`, `zone_type`, `polygon_coords` JSON/GeoJSON) | Supports 6 Leaflet layers (stations, weather, expedition routes, wildlife zones, climate points, sea ice outline) |
| 7 | `events` | `Event`, `Registration` | `Event` (`title`, `speaker`, `date`, `venue`, `agenda`, `banner`, `webinar_url`, `recording_url`); `Registration` (`user` FK, `event` FK, `registered_at`, `attended` bool, `[Inferred: certificate_issued_at]`) | `Registration` unique on `(user, event)`; certificate unlocks when `attended=True` |
| 8 | `community` | `Thread`, `Comment`, `Question`, `Poll`, `Choice`, `Vote`, `Report` | `Thread` (`author` FK, `title`, `body`, `created_at`, `is_hidden`); `Comment` (`thread` FK, `author` FK, `parent` self-FK, `body`, `created_at`, `is_hidden`); `Question` (`author` FK, `question_text`, `answer_text`, `answered_by`, `is_approved`); `Poll` (`question`, `is_active`); `Choice` (`poll` FK, `text`); `Vote` (`poll` FK, `choice` FK, `user` FK); `Report` (`reporter` FK, `content_type`/`target`, `reason`, `status`) | **Unique DB constraint on `Vote(poll, user)`**; all user text escaped; rate-limited creation |
| 9 | `media_center` | `Photo`, `Video`, `Story` | `Photo` (`title`, `image`, `category`, `caption`); `Video` (`title`, `video_file`/`url`, `category`, `thumbnail`, `captions_file`); `Story` (`title`, `body`, `cover_image`, `is_timeline`, `timeline_days` JSON or related entries) | Admin/staff uploads only; 4 photo categories, 3 video categories; random filenames |
| 10 | `learning` | `Topic`, `Quiz`, `QuizQuestion`, `Attempt` | `Topic` (`title`, `level`, `content`, `image`, `chart_data`, `[Inferred: resource_files]`); `Quiz` (`topic` FK, `title`); `QuizQuestion` (`quiz` FK, `prompt`, `options` JSON, `correct_option`); `Attempt` (`user` FK, `quiz` FK, `score`, `completed_at`) | Quizzes playable by visitors, but `Attempt` score persistence requires login |

*Summary Count:* **10 Django modules** (`polarsphere` + 9 domain apps), **24 explicitly named domain tables** + built-in auth/allauth tables (~27+ total tables in MySQL).

---

## 6. API Endpoints Inventory

Even with Django Templates rendering primary HTML pages, **Django REST Framework (DRF)** remains essential for interactive Chart.js filtering, Leaflet.js map layers, live search, poll voting, and bookmarking via vanilla JS `fetch()`.

### Endpoints Explicitly Defined in `TECH.md` (§8)

| # | Method | Endpoint | Purpose | Auth / Permissions | Consuming Page / Feature |
|---|---|---|---|---|---|
| 1 | `GET` | `/api/climate/sea-ice/?hemisphere=north&from=2000&to=2024` | Returns Arctic/Antarctic sea ice extent time series | Public (Read-Only) | Climate Dashboard, Landing sparklines |
| 2 | `GET` | `/api/climate/temperature/` | Returns temperature anomaly time series | Public (Read-Only) | Climate Dashboard, Landing bar chart |
| 3 | `GET` | `/api/climate/compare/?a=2012&b=2024` | Returns two selected years side-by-side | Public (Read-Only) | Climate Dashboard compare mode |
| 4 | `GET` | `/api/climate/summary/` | Returns latest climate values, units & update timestamps | Public (Read-Only) | Landing widgets & Indicators tab |
| 5 | `GET` | `/api/stations/?type=research` | Returns station list & coordinates filtered by type | Public (Read-Only) | Global Polar Map markers & side list |
| 6 | `GET` | `/api/routes/` | Returns expedition routes and coordinates | Public (Read-Only) | Global Polar Map expedition layer |
| 7 | `GET` | `/api/zones/` | Returns wildlife zones and sea ice outline polygons | Public (Read-Only) | Global Polar Map zone/ice layers |
| 8 | `GET` | `/api/papers/?category=&year=&q=` | Returns filtered research papers list | Public (Read-Only) | Research Hub dynamic filtering |
| 9 | `GET` | `/api/search/?q=` | Searches across papers, events, stories, discussions | Public (Read-Only) | Explore search page |
| 10 | `GET` | `/api/events/` | Returns events listing | Public (Read-Only) | Events Portal |
| 11 | `POST` | `/api/events/<id>/register/` | Registers authenticated user for an event | Authenticated + CSRF | Event Detail & Events Portal |
| 12 | `GET` | `/api/polls/<id>/results/` | Returns current poll option counts/percentages | Public (Read-Only) | Community Hub Chart.js poll chart |
| 13 | `POST` | `/api/polls/<id>/vote/` | Casts a user's single vote in a poll | Authenticated + CSRF | Community Hub voting |
| 14 | `GET` | `/api/me/` | Returns current logged-in user & profile metadata | Authenticated | Vanilla JS personalization / status checks |

### Additional Endpoints / Views Implied by `USER_FLOW.md` & `SECURITY.md` *(Derived)*

| # | Method | Endpoint / Route | Purpose | Auth / Permissions |
|---|---|---|---|---|
| 15 | `POST` | `/api/papers/<id>/bookmark/` | Toggle bookmark for a research paper | Authenticated + CSRF |
| 16 | `GET` | `/research/<id>/download/` | Controlled PDF download view that increments `download_count` | Public (per `USER_FLOW.md` §5) |
| 17 | `POST` | `/api/community/reports/` | Submit content moderation report on thread/comment | Authenticated + CSRF |
| 18 | `POST` | `/api/newsletter/subscribe/` | Subscribe email with opt-in confirmation | Public + CSRF + Rate limit |

*DRF Security Rules (`SECURITY.md` §3 & §8):* Default permission `IsAuthenticatedOrReadOnly`, paginated list responses, strict `fields` allowlists on serializers (no `__all__`), and `request.user` ownership filtering on all mutations.

---

## 7. External API Integration Requirements

All external API integrations must run **exclusively server-side in Django** using `requests` with explicit timeouts, validation, Django caching, and MySQL fallback storage (`SECURITY.md` §8, `TECH.md` §10).

| Provider | Data Used in PolarSphere | Auth / Key Required | Env Variable | Caching & Persistence Strategy | Fallback Behavior |
|---|---|---|---|---|---|
| **NSIDC** (National Snow & Ice Data Center) | Arctic & Antarctic sea ice extent & seasonal ice data | No | None | Daily cron (`refresh_climate_data`) persists to `SeaIceReading`; cached via Django cache | Serve last saved `SeaIceReading` rows with `DataSourceLog.last_updated` badge |
| **NOAA Climate** | Global & polar temperature anomalies, historical climate records | No | None | Daily cron persists to `TemperatureReading`; cached via Django cache | Serve last saved `TemperatureReading` rows with "last updated" notice |
| **NASA EarthData** | Satellite imagery (landing satellite widget) & ice-sheet datasets | Yes (Bearer/Token) | `NASA_EARTHDATA_TOKEN` | Server-side fetch with timeout; store image/metadata & log in `DataSourceLog` | Display most recent cached satellite image & capture date |
| **Copernicus Climate (CDS)** | Atmospheric & climate reanalysis datasets | Yes (API Key) | `COPERNICUS_CDS_KEY` | Daily/scheduled ingestion into local MySQL tables; server-only key | Display last persisted dataset; never expose errors or keys to browser |

**Mandatory Engineering Controls:**
1. Validate all external numbers and dates before persisting or passing to Chart.js.
2. Never expose `NASA_EARTHDATA_TOKEN` or `COPERNICUS_CDS_KEY` in templates, static JS, or error traces.
3. Every chart and widget must display **Source**, **Units**, **Last Updated timestamp**, and a plain-language **"What this shows"** caption.

---

## 8. Frontend Page Inventory

Adapted to **Django Templates + Bootstrap 5 + Vanilla JS + Chart.js + Leaflet.js**:

| # | URL Route | Page Name | Django App | Key UI Components & Interactive Elements | JS Libraries |
|---|---|---|---|---|---|
| 1 | `/` | Landing Page | `core` | Sticky navbar, full-screen video hero, 5 "Start here" cards, DB stat counters, 4 live climate widgets, map preview, research spotlight, events countdown, expedition stories, testimonials carousel, newsletter form | Vanilla JS, Chart.js (mini), Leaflet (preview) |
| 2 | `/explore/` | Explore Search | `core` | Search bar, grouped results tabs/sections (Research, Events, Stories, Discussions), empty-state prompt | Vanilla JS |
| 3 | `/research/` | Research Hub | `research` | Collapsible filter sidebar (6 categories, year, author), keyword search, Card/List view toggle, reading level badges | Vanilla JS |
| 4 | `/research/<id>/` | Paper Detail | `research` | 4 Bootstrap tabs (Overview, Keywords/Details, Charts, Related), PDF download button, Bookmark toggle, "Cite this paper" modal, Share button | Vanilla JS, Chart.js |
| 5 | `/climate/` | Climate Dashboard | `climate` | Left control panel (Arctic/Antarctic, date range, chart type switcher, Year Compare toggle), 4 tabs, 9 chart/KPI views, PNG & CSV export buttons, trust metadata footer | Vanilla JS, Chart.js |
| 6 | `/map/` | Global Polar Observatory | `observatory` | Full-height Leaflet map, 3 base layers, 6 toggleable overlay layers, left station list + search + type filter, rich popups with mini chart, "Take a tour" guided walkthrough | Vanilla JS, Leaflet.js, Chart.js |
| 7 | `/events/` | Events & Outreach Portal | `events` | Tabs (Upcoming, Past & recordings, My events), Monthly calendar list / Card view toggle, countdown timers | Vanilla JS |
| 8 | `/events/<id>/` | Event Detail | `events` | Speaker/venue/agenda details, live countdown, Register button, `.ics` calendar download, webinar join link, recording player, certificate download | Vanilla JS |
| 9 | `/community/` & `/community/<id>/` | Community Hub | `community` | Tabs/sections for Discussions (newest/most replies sort, nested replies, Report modal), Ask a Scientist Q&A form & answered list, Polls with instant live Chart.js results | Vanilla JS, Chart.js |
| 10 | `/media-center/` & `/media-center/story/<id>/` | Media Center | `media_center` | Photo masonry grid + category filters + lightbox (prev/next), Video grid + captioned player, Expedition stories magazine grid & vertical Day 1–N timeline | Vanilla JS |
| 11 | `/learning/` & `/learning/<id>/` | Learning Center | `learning` | Level/topic directory (Beginner–Advanced), article with images & Chart.js visual, interactive MC quiz with instant scoring, educator resource downloads | Vanilla JS, Chart.js |
| 12 | `/dashboard/` | User Dashboard | `accounts` | Auth-protected Bootstrap grid of 7 cards (Stat tiles, Recommended research, Events, News, Saved content, Community activity, Mini climate chart) reordered by user `role` | Vanilla JS, Chart.js |
| 13 | `/login/`, `/register/`, `/profile/`, `/password-reset/` | Auth & Profile | `accounts` | Email login ("Remember me"), Google OAuth button, Registration (with role & interests), Profile editor, visibility controls, activity lists, Delete account confirmation | Vanilla JS |
| 14 | `/about/`, `/privacy/`, `/cookies/` | Informational & Legal | `core` | Static Bootstrap-styled content pages | None |

---

## 9. Auth & Authorization Requirements

### Authentication (`SECURITY.md` §2, `USER_FLOW.md` §2)
- **Credential Storage:** Django built-in `PBKDF2` password hashing with default validators (min length 8, common password, numeric-only, user-attribute similarity).
- **Login Channels:** Email + password and **Google OAuth** (`django-allauth`, accepting **verified Google emails only**; first-time OAuth users routed to pick `role` and `interests`).
- **Session Hardening:**
  - `SESSION_COOKIE_HTTPONLY = True`
  - `SESSION_COOKIE_SECURE = True` (production HTTPS)
  - `SESSION_COOKIE_SAMESITE = "Lax"`
  - "Remember me" extends session expiry; unchecked expires on browser close.
- **Password Recovery:** Django single-use, time-limited email reset tokens.
- **Brute-Force Defense:** Failed-login throttling per account and per IP (via Django cache or DB), plus uniform error messages (*"email or password is incorrect"*) to prevent account enumeration.
- **Open Redirect Protection:** Strict same-origin validation on all `?next=` login redirect parameters.

### Authorization Matrix (`SECURITY.md` §3 & §9)

| Tier | Permissions & Boundaries |
|---|---|
| **Visitor (Anonymous)** | Read-only access to landing page, Research Hub & PDF downloads, Climate Dashboard, Observatory Map, Media Center, public Events list, Learning articles, and Explore search. Redirected to `/login/?next=...` on any write action. |
| **Registered User** | Visitor permissions + Bookmark papers, Register for events & earn certificates, Take & save quizzes, Post threads/comments, Vote once per poll, Submit Ask a Scientist questions, Report content, Edit/delete **own** profile/bookmarks/posts/registrations (`request.user` filtered). *Verified email required before posting (`SECURITY.md` §9).* |
| **Moderator** | Registered User permissions + Review reported content, Hide/delete abusive posts & comments, Approve & answer Ask a Scientist questions. |
| **Admin (Staff / Superuser)** | Full CRUD across all 10 modules via obscured Django Admin URL (not `/admin/`), upload papers/media/stations/events, mark event attendance, create polls/quizzes, manage users & audit logs. |

---

## 10. Risks & Concerns

1. **Documentation-to-Stack Drift:** All four docs reference Next.js (`frontend/`), `next.config.js`, `react-chartjs-2`, `react-leaflet`, and GSAP (`@gsap/react`). Developers could inadvertently scaffold React/Next.js components or copy Next.js proxy assumptions unless `TECH.md` and `SECURITY.md` §4a are formally superseded by a Django-template implementation guide.
2. **External API Complexity & Latency (Especially Copernicus CDS & NASA EarthData):** Copernicus Climate Data Store (CDS) requests typically operate via asynchronous queued jobs rather than instantaneous JSON REST responses, and NASA EarthData requires bearer/URS token redirects. A simple synchronous `requests.get()` inside `refresh_climate_data` may fail or time out without provider-specific adapters.
3. **Internal Specification Contradiction on Scheduled Jobs:** `PolarSphere_Blueprint_Simple.md` §19 explicitly excludes *"Background task systems and scheduled jobs"*, whereas `TECH.md` §10 & §14 and `SECURITY.md` §8 rely on a daily cron job (`python manage.py refresh_climate_data`). Confirming cron acceptance is mandatory for live climate widgets.
4. **Missing Concrete Data Contracts:** `TECH.md` lists table names and high-level endpoint paths without column data types, `Paper.chart_data` JSON structure, `Route`/`Zone` GeoJSON schemas, or exact response payloads for the 9 Climate Dashboard chart types.
5. **Email Verification Gap:** `SECURITY.md` §9 requires *"a verified email before posting"* in Community, yet `USER_FLOW.md` §2 routes email signups straight from registration to the Dashboard without an email verification step.
6. **Moderator Workflow Ambiguity:** `USER_FLOW.md` §15 groups Admin and Moderator actions under the private Django Admin URL, while `SECURITY.md` §3 separates Moderator capabilities from full Admin privileges. Defining whether Moderators use a restricted Django Admin group or a dedicated in-app moderation page is needed.
7. **Large Media Hosting & Video Captions:** Allowing MP4 video uploads and 25 MB PDFs directly on the Django app server (`media/`) poses disk space, bandwidth, and HTTP range-request (video seeking) issues in production unless backed by Nginx `X-Accel-Redirect` or object storage.
8. **Undefined Security Thresholds:** `SECURITY.md` leaves exact values unspecified for login rate limits (attempts/window), community post rate limits (posts/hour), and maximum video upload size.
9. **Empty `design-system` Alignment Check:** The workspace already contains `design-system/polarsphere/` (`MASTER.md`, `tokens.css`, `tokens.json`) outside the 4 audited docs; token values must be verified against `Blueprint` §17 (`#102A43`, `#168C91`, `#F5F8FA`, `#243B53`, `#B9E6F2`) before styling begins.

---

## 11. Recommended Build Phases

Aligned with `Blueprint` §18 and `TECH.md` §15, adjusted for the **Django Templates + Bootstrap 5 + Vanilla JS** stack:

### Phase 0: Foundation & Security Baseline
- Initialize `polarsphere` Django project + 9 app skeletons, MySQL database configuration, `.env` loading (`python-dotenv`), and `.gitignore`.
- Configure base `base.html` template with Bootstrap 5, custom CSS tokens (including dark mode toggle), accessibility font controls, and sticky navbar/footer.
- Enable Django security baseline: obscured admin URL, CSRF, `HttpOnly`/`Secure`/`SameSite` cookies, CSP/security headers, logging config, and upload validation utilities (MIME/extension check + Pillow re-encoding + random filenames).

### Phase 1: Core Landing, Authentication & Personalized Dashboard
- Implement `accounts` (`Profile`, email auth, password validators, reset flow, Google OAuth via `django-allauth`, brute-force throttling, delete account).
- Build role-based **User Dashboard** (7 cards, 5 role-ordering presets) and **User Profile** page.
- Build **Landing Page** (video hero, "Start here" cards, DB stats counters, newsletter opt-in, static About/Privacy/Cookie pages).

### Phase 2: Knowledge, Events & Media Dissemination
- Build **Research Hub** (`Category`, `Paper`, `Bookmark`, filters, card/list toggle, 4-tab Paper Detail with Chart.js `chart_data`, controlled PDF download counter, citation modal).
- Build **Explore** unified search across Research, Events, Stories (and Discussions stubbed/wired in Phase 4).
- Build **Events & Outreach Portal** (Upcoming/Past/My events tabs, calendar/card views, countdowns, auth-gated registration + email confirmation + `.ics` download, admin attendance & certificate unlock).
- Build **Media Center** (Photo masonry + lightbox, Video player + captions, Expedition magazine grid & Day 1–N timeline).
- Wire landing page spotlights (Research spotlight, Events preview, Stories, Testimonials).

### Phase 3: Live Climate Intelligence & Global Polar Observatory
- Build `climate` ingestion pipeline (`SeaIceReading`, `TemperatureReading`, `DataSourceLog`), adapters for **NSIDC**, **NOAA**, **NASA EarthData**, and **Copernicus**, Django caching, stale-data fallback, and `refresh_climate_data` management command.
- Build **Climate Dashboard** with all 9 Chart.js visualizations/KPIs, Arctic/Antarctic/date/compare/chart-type controls, PNG/CSV exports, and trust footers.
- Wire Landing Page live climate widgets (4 mini API widgets) & Dashboard mini chart.
- Build **Global Polar Observatory** (`Station`, `Route`, `Zone`, Leaflet.js 3 base maps, 6 layers, left directory panel, rich popups with mini Chart.js, and guided "Take a tour" `flyTo` sequence) + Landing Map preview.

### Phase 4: Community Engagement, Learning & Production Hardening
- Build **Community Hub** (`Thread`, `Comment`, `Question`, `Poll`, `Choice`, `Vote`, `Report` with DB-unique voting, live Chart.js poll results, Ask a Scientist approval flow, rate limiting, and moderation queue).
- Build **Learning Section** (`Topic`, `Quiz`, `QuizQuestion`, `Attempt` with level filters, instant quiz grading, educator resource downloads, and next-topic suggestions).
- Update **Explore** search to include live `Thread` results.
- Execute full QA & security verification (`python manage.py check --deploy`, unauthenticated API rejection tests, API outage fallback tests, mobile responsiveness, accessibility & `prefers-reduced-motion` checks, backup/restore drill).

---

## 12. Open Questions

1. **Email Verification Enforcement:** Should email registration send a verification link that blocks Community posting until confirmed (`SECURITY.md` §9), or allow immediate access upon signup (`USER_FLOW.md` §2)?
2. **Moderator Workspace:** Will Moderators review flagged posts and Ask a Scientist questions inside a restricted **Django Admin** staff group, or via a custom **frontend moderation dashboard** template?
3. **Copernicus CDS & NASA EarthData Ingestion:** Given Copernicus CDS's asynchronous request/download model and EarthData's token authentication, should `refresh_climate_data` run as an external OS cron job with retry/polling logic, and which exact dataset IDs/variables are targeted?
4. **Certificate Delivery Format:** Should the unlocked event completion certificate be a printable/styled HTML template (`window.print()`) or a server-generated downloadable PDF (requiring a library like `WeasyPrint` or `ReportLab`)?
5. **Citation Formats:** Which citation styles should the "Cite this paper" button generate (e.g., APA, MLA, Chicago, BibTeX)?
6. **Video Storage & Size Limits:** What is the exact maximum upload size for admin videos, and will production serve MP4s directly via Nginx/Django `media/` or allow external embeds (e.g., YouTube/Vimeo) to avoid server bandwidth bottlenecks?
7. **Exact Rate-Limit & Upload Thresholds:** What concrete thresholds should be enforced for failed login lockouts (e.g., 5 attempts / 15 min), community post limits (e.g., 5 posts / hour), and image/resource max sizes?
8. **Animations Without GSAP:** Since GSAP was tied to the Next.js rewrite in `Blueprint`/`TECH.md`, should vanilla JS + CSS transitions replace all animations, or is standalone GSAP via static JS still desired?
9. **Design System Reconciliation:** Should `design-system/polarsphere/tokens.css` (already present in the workspace) serve as the single source of truth over any differing values in `PolarSphere_Blueprint_Simple.md` §17?
10. **Production Hosting Environment:** Will deployment use a single Linux VPS (Nginx + Gunicorn + MySQL + cron) as outlined in `TECH.md` §14, or managed cloud services (managed MySQL, S3-compatible media storage)?
