# PolarSphere — Implementation Gap Analysis

**Project:** PolarSphere (Integrated Polar Science Outreach, Knowledge Repository, and Media Dissemination Portal)  
**Baseline State:** Greenfield — zero application code exists (only planning documents and design tokens exist in `PolarSphere_Blueprint_Simple.md`, `TECH.md`, `USER_FLOW.md`, `SECURITY.md`, and `design-system/polarsphere/`).  
**Target Stack:** Django + Django REST Framework (DRF) + MySQL + Django Templates + Bootstrap 5 + Vanilla JavaScript + Chart.js + Leaflet.js  
**Note on Spec Alignment:** Existing blueprint drafts (`PolarSphere_Blueprint_Simple.md`, `TECH.md`) reference Next.js/React and GSAP; this analysis maps all functional, design, and security requirements onto the target **Django templates + Bootstrap 5 + vanilla JS** monolith with DRF JSON endpoints for interactive charts, maps, polls, and async UI actions.

---

## 1. Implementation Gap Matrix

**Status Legend:** `Not Started` (0% implemented — greenfield codebase)  
**Priority Legend:** `P0` (Critical/Core MVP), `P1` (High/Essential Experience), `P2` (Enhancement)

| # | Feature | Module | Status | Priority | Complexity | Dependencies | Phase |
|---|---|---|---|---|---|---|---|
| 1 | Django project scaffold, split settings, and MySQL DB wiring | `infrastructure` | Not Started | P0 | Low | Python venv, MySQL server, `.env` | Phase 1 |
| 2 | Obscured Django Admin URL and staff-only admin configuration | `infrastructure` | Not Started | P0 | Low | Django project scaffold | Phase 1 |
| 3 | Design tokens (`tokens.css`), Bootstrap 5 overrides, and `base.html` | `infrastructure` | Not Started | P0 | Medium | `design-system/polarsphere/tokens.css` | Phase 1 |
| 4 | Security middleware & headers (CSRF, CSP, HSTS, XFrame, Nosniff, open-redirect validation) | `infrastructure` | Not Started | P0 | Medium | Django project scaffold | Phase 1 |
| 5 | Dark mode toggle (CSS variable theme switch + persisted preference) | `infrastructure` | Not Started | P2 | Low | Design tokens, `base.html` | Phase 1 |
| 6 | Accessibility controls (font-size toggle, focus rings, skip links, `prefers-reduced-motion`) | `infrastructure` | Not Started | P1 | Low | `base.html`, `base.css`, `main.js` | Phase 1 |
| 7 | Reusable UI states (loading skeletons, empty-state prompts, error recovery banners) | `infrastructure` | Not Started | P1 | Low | `base.html`, `components.css` | Phase 1 |
| 8 | Structured security/audit logging and `ADMINS` error email alerts | `infrastructure` | Not Started | P1 | Low | Django logging, SMTP config | Phase 4 |
| 9 | Email/password registration with institution, country, role, and interests | `accounts` | Not Started | P0 | Medium | User & `Profile` models, password validators | Phase 1 |
| 10 | Email/password login with "Remember me" session expiry toggle | `accounts` | Not Started | P0 | Low | Registration, session cookie config | Phase 1 |
| 11 | Google OAuth login (`django-allauth`) with verified-email enforcement | `accounts` | Not Started | P0 | Medium | `django-allauth`, Google OAuth credentials | Phase 1 |
| 12 | Post-Google OAuth onboarding view to select user role and interests | `accounts` | Not Started | P1 | Low | Google OAuth login, `Profile` model | Phase 1 |
| 13 | Brute-force login rate limiting (IP + account) and generic auth error messages | `accounts` | Not Started | P0 | Medium | Login view, Django cache or DB log | Phase 1 |
| 14 | Forgot-password and single-use expiring email reset workflow | `accounts` | Not Started | P0 | Low | Django auth views, SMTP email | Phase 1 |
| 15 | Verified-email gate required before community posting/voting | `accounts` | Not Started | P1 | Low | `django-allauth` / email verification, Community | Phase 4 |
| 16 | User profile view and edit form (name, institution, country, role, interests) | `accounts` | Not Started | P0 | Low | `Profile` model | Phase 1 |
| 17 | Profile field privacy/visibility toggles (user chooses what is public) | `accounts` | Not Started | P1 | Low | `Profile` model, profile edit form | Phase 1 |
| 18 | Profile picture upload with Pillow re-encoding and EXIF stripping | `accounts` | Not Started | P1 | Medium | Pillow, shared upload validator | Phase 1 |
| 19 | Account deletion flow with password/confirmation and personal data removal | `accounts` | Not Started | P1 | Low | Authentication, Profile view | Phase 1 |
| 20 | `/api/me/` DRF endpoint returning logged-in user and profile metadata | `accounts` | Not Started | P1 | Low | DRF setup, `Profile` serializer | Phase 1 |
| 21 | Role-based User Dashboard (7 card blocks dynamically ordered by user role) | `accounts` | Not Started | P0 | Medium | Profile, Research, Events, Climate, Community | Phase 1 |
| 22 | Sticky navigation bar (transparent over hero, solid `#102A43` on scroll, auth menu) | `core` | Not Started | P0 | Low | `base.html`, `main.js` | Phase 1 |
| 23 | Full-screen landing hero with background video, poster, and dual primary CTAs | `core` | Not Started | P0 | Low | `home.html`, static media assets | Phase 1 |
| 24 | "Start here" 5 audience routing cards (Student, Researcher, Educator, Policy, Curious) | `core` | Not Started | P1 | Low | `home.html` | Phase 1 |
| 25 | Animated live statistics counters (DB totals: papers, scientists, events, climate points) | `core` | Not Started | P1 | Low | Research, Events, Climate models, `landing.js` | Phase 1 |
| 26 | Testimonials auto-scrolling carousel (admin-managed `Testimonial` model) | `core` | Not Started | P2 | Low | `Testimonial` model, `landing.js` | Phase 1 |
| 27 | Newsletter subscription widget (opt-in `Subscriber` DB record + unsubscribe token) | `core` | Not Started | P1 | Low | `Subscriber` model, SMTP email | Phase 1 |
| 28 | About page detailing PolarSphere mission, audience, and data sources | `core` | Not Started | P2 | Low | `base.html` | Phase 1 |
| 29 | Privacy Policy and Cookie Notice pages linked in site footer | `core` | Not Started | P1 | Low | `base.html` | Phase 1 |
| 30 | Landing Research Spotlight cards featuring curated papers | `core` | Not Started | P1 | Low | `research.Paper` model | Phase 2 |
| 31 | Landing Upcoming Events banner with countdown timer and register CTA | `core` | Not Started | P1 | Low | `events.Event` model, `events.js` | Phase 2 |
| 32 | Landing Expedition Stories magazine block (lead story + secondary story grid) | `core` | Not Started | P1 | Low | `media_center.Story` model | Phase 2 |
| 33 | Global Explore search (`/explore` and `/api/search/`) across papers, events, stories, threads | `core` | Not Started | P0 | Medium | Research, Events, Media, Community models | Phase 2 |
| 34 | Landing Live Climate Intelligence (4 API-backed mini widgets + Chart.js sparklines) | `core` | Not Started | P1 | Medium | `/api/climate/summary/`, Chart.js | Phase 3 |
| 35 | Landing interactive Global Polar Map preview linking to full Observatory | `core` | Not Started | P1 | Medium | `/api/stations/`, Leaflet.js | Phase 3 |
| 36 | Research `Category` and `Paper` models (abstract, plain summary, reading level, `chart_data`) | `research` | Not Started | P0 | Low | MySQL | Phase 2 |
| 37 | Research Hub catalog with keyword, author, category, and year filters | `research` | Not Started | P0 | Medium | `Paper` model, `/api/papers/` | Phase 2 |
| 38 | Card view / List view toggle and responsive collapsible desktop/mobile filter sidebar | `research` | Not Started | P1 | Low | Research Hub template, `research.js` | Phase 2 |
| 39 | Research Paper detail page with 4 tabs (Overview, Keywords & Details, Charts, Related) | `research` | Not Started | P0 | Medium | `Paper` model, Bootstrap tabs | Phase 2 |
| 40 | Paper-level Chart.js visualizations rendered from structured `chart_data` JSON | `research` | Not Started | P1 | Medium | Paper detail page, Chart.js | Phase 2 |
| 41 | Controlled PDF download endpoint with download counter and safe headers | `research` | Not Started | P0 | Medium | `Paper` model, upload/download security | Phase 2 |
| 42 | Bookmark / Save paper toggle (auth-gated) synced with Dashboard and Profile | `research` | Not Started | P0 | Low | `Bookmark` model, Authentication | Phase 2 |
| 43 | "Cite this paper" modal with formatted citation and copy-to-clipboard button | `research` | Not Started | P2 | Low | Paper detail page, `research.js` | Phase 2 |
| 44 | Paper share action (Web Share / copy canonical link) | `research` | Not Started | P2 | Low | Paper detail page, `research.js` | Phase 2 |
| 45 | Admin research paper CRUD with PDF extension/MIME/size validation | `research` | Not Started | P0 | Low | `Paper` model, upload validators | Phase 2 |
| 46 | Climate database models (`SeaIceReading`, `TemperatureReading`, `DataSourceLog`) | `climate` | Not Started | P0 | Low | MySQL | Phase 3 |
| 47 | NSIDC API/data ingestion service for Arctic & Antarctic sea ice extent | `climate` | Not Started | P0 | Medium | Climate models, `requests`, data validator | Phase 3 |
| 48 | NOAA Climate ingestion service for global/polar temperature anomalies | `climate` | Not Started | P0 | Medium | Climate models, `requests`, data validator | Phase 3 |
| 49 | NASA EarthData API client (token-authenticated satellite imagery & ice-sheet data) | `climate` | Not Started | P1 | High | Climate models, `NASA_EARTHDATA_TOKEN` | Phase 3 |
| 50 | Copernicus Climate (CDS) API client (reanalysis & atmospheric datasets) | `climate` | Not Started | P1 | High | Climate models, `COPERNICUS_CDS_KEY` | Phase 3 |
| 51 | `refresh_climate_data` daily management command, Django cache, and stale-data fallback | `climate` | Not Started | P0 | Medium | All 4 climate ingestion clients | Phase 3 |
| 52 | DRF Climate endpoints (`/api/climate/sea-ice/`, `/temperature/`, `/compare/`, `/summary/`) | `climate` | Not Started | P0 | Medium | Climate models, DRF | Phase 3 |
| 53 | Sea Ice Trend (line) and Ice Coverage Change (filled area) Chart.js visualizations | `climate` | Not Started | P0 | Medium | Climate API, Chart.js | Phase 3 |
| 54 | Temperature Variation (bar) and Arctic vs Antarctic (grouped bar) Chart.js charts | `climate` | Not Started | P0 | Medium | Climate API, Chart.js | Phase 3 |
| 55 | Seasonal Pattern (radar) and Ice Share (doughnut) Chart.js charts | `climate` | Not Started | P1 | Medium | Climate API, Chart.js | Phase 3 |
| 56 | Temperature vs Ice (scatter) and Monthly Compare (stacked bar) Chart.js charts | `climate` | Not Started | P1 | Medium | Climate API, Chart.js | Phase 3 |
| 57 | Climate Indicators stat cards (latest metrics with directional change arrows) | `climate` | Not Started | P1 | Low | `/api/climate/summary/` | Phase 3 |
| 58 | Interactive dashboard controls (Arctic/Antarctic, date range, chart type, 2-year compare, legend) | `climate` | Not Started | P0 | Medium | Climate charts, `climate.js` | Phase 3 |
| 59 | Chart PNG image export, CSV data download, and source/units/last-updated attribution | `climate` | Not Started | P1 | Low | Climate charts, `climate.js` | Phase 3 |
| 60 | Observatory models (`Station`, `Route`, `Zone`) and DRF geospatial endpoints | `observatory` | Not Started | P0 | Medium | MySQL, DRF | Phase 3 |
| 61 | Leaflet.js full-width map with 3 base maps (Standard, Satellite, Plain Light) | `observatory` | Not Started | P0 | Medium | Leaflet.js, CSP tile allowlist | Phase 3 |
| 62 | 6 toggleable map layers (Research, Weather, Expeditions+routes, Wildlife polygons, Monitoring circles, Sea ice) | `observatory` | Not Started | P0 | High | Observatory APIs, `observatory.js` | Phase 3 |
| 63 | Rich marker popups (photo, activities, climate info, mini temperature chart, related papers/events) | `observatory` | Not Started | P1 | Medium | Observatory API, Chart.js, Research/Events | Phase 3 |
| 64 | Left sidebar station list with type filter, name search, and click-to-zoom | `observatory` | Not Started | P0 | Medium | Observatory API, `observatory.js` | Phase 3 |
| 65 | Guided "Take a tour" `flyTo` sequence stepping through 3–4 polar locations with captions | `observatory` | Not Started | P1 | Medium | Leaflet.js, `observatory.js` | Phase 3 |
| 66 | Admin management for stations, expedition routes, wildlife/ice zones, and links | `observatory` | Not Started | P1 | Low | Observatory models | Phase 3 |
| 67 | `Event` and `Registration` models with attendance and recording fields | `events` | Not Started | P0 | Low | MySQL, User model | Phase 2 |
| 68 | Events Portal with Upcoming, Past & Recordings, and My Events tabs | `events` | Not Started | P0 | Medium | `Event` model, `/api/events/` | Phase 2 |
| 69 | Monthly calendar-style list view and banner card view layout toggle | `events` | Not Started | P1 | Low | Events Portal, `events.js` | Phase 2 |
| 70 | Event detail page (speaker, date, venue, agenda) with live JS countdown timer | `events` | Not Started | P0 | Low | `Event` model, `events.js` | Phase 2 |
| 71 | Event registration workflow (auth redirect return) and confirmation email | `events` | Not Started | P0 | Medium | `Registration` model, SMTP email | Phase 2 |
| 72 | `.ics` "Add to calendar" download and time-gated webinar join link | `events` | Not Started | P1 | Low | Event detail view | Phase 2 |
| 73 | Admin attendance marking unlocking downloadable/printable completion certificate & recording playback | `events` | Not Started | P1 | Medium | `Registration` model, Event detail | Phase 2 |
| 74 | Discussion forum (`Thread`, `Comment`) with sort by newest or most replies | `community` | Not Started | P0 | Medium | `Thread`/`Comment` models | Phase 4 |
| 75 | Auth-gated thread/reply creation, hourly post rate limiting, and first-post guidelines | `community` | Not Started | P0 | Medium | Verified-email gate, rate limiter | Phase 4 |
| 76 | Content `Report` button on posts/comments + admin moderation queue (hide/delete) | `community` | Not Started | P0 | Low | `Report` model, Django Admin | Phase 4 |
| 77 | Ask a Scientist submission form, moderator approval workflow, and expert answer display | `community` | Not Started | P0 | Medium | `Question` model, Authentication | Phase 4 |
| 78 | Community Polls (`Poll`, `Choice`, `Vote`) with DB unique one-vote-per-user constraint | `community` | Not Started | P0 | Medium | Poll models, `/api/polls/<id>/vote/` | Phase 4 |
| 79 | Live Chart.js bar/doughnut poll results chart updating immediately after voting | `community` | Not Started | P1 | Low | `/api/polls/<id>/results/`, Chart.js | Phase 4 |
| 80 | Media Center Photo Gallery (4 categories, masonry grid, filter buttons, keyboard lightbox) | `media_center` | Not Started | P0 | Medium | `Photo` model, upload validators | Phase 2 |
| 81 | Media Center Video Gallery (3 categories, thumbnail grid, video player with captions) | `media_center` | Not Started | P0 | Medium | `Video` model, upload validators | Phase 2 |
| 82 | Expedition Stories (magazine grid + multi-day Day 1..N timeline layout) | `media_center` | Not Started | P0 | Medium | `Story` model | Phase 2 |
| 83 | Learning topics grouped by topic & level (Beginner/Intermediate/Advanced) with images & chart | `learning` | Not Started | P0 | Medium | `Topic` model, Chart.js | Phase 4 |
| 84 | End-of-topic MCQ quiz with instant scoring, answer review, and logged-in attempt history | `learning` | Not Started | P0 | Medium | `Quiz`, `QuizQuestion`, `Attempt` models | Phase 4 |
| 85 | Downloadable educator resources (presentations, worksheets, infographics) | `learning` | Not Started | P1 | Low | `Resource` model, controlled download | Phase 4 |

---

## 2. Backend Checklist

### Project Root (`polarsphere/`)
- [ ] `manage.py`
- [ ] `requirements.txt`
- [ ] `.env` (local only, gitignored)
- [ ] `.env.example`
- [ ] `.gitignore`
- [ ] `README.md`

### Project Configuration Package (`polarsphere/`)
- [ ] `polarsphere/__init__.py`
- [ ] `polarsphere/settings/__init__.py`
- [ ] `polarsphere/settings/base.py` (installed apps, templates, static/media, DRF defaults, allauth, password validators, logging, CSP)
- [ ] `polarsphere/settings/dev.py` (`DEBUG=True`, console/local email fallback, dev hosts)
- [ ] `polarsphere/settings/prod.py` (`DEBUG=False`, SSL redirect, HSTS, secure cookies, SMTP, `ADMINS`)
- [ ] `polarsphere/urls.py` (all app template routes, `/api/` routes, obscured `ADMIN_URL`, allauth URLs, dev media serving)
- [ ] `polarsphere/wsgi.py`
- [ ] `polarsphere/asgi.py`
- [ ] `polarsphere/permissions.py` (shared DRF permissions: `IsOwnerOrReadOnly`, `IsVerifiedUser`, `IsModeratorOrReadOnly`)
- [ ] `polarsphere/validators.py` (extension + MIME/magic-byte check, per-type size limits, UUID filename generator, safe `next` redirect validator)

### App 1: `core/`
- [ ] `core/__init__.py`
- [ ] `core/apps.py`
- [ ] `core/models.py` (`Subscriber`, `NewsItem`, `Testimonial`)
- [ ] `core/admin.py` (manage testimonials, news items, newsletter subscribers + CSV export)
- [ ] `core/forms.py` (`NewsletterSubscribeForm`)
- [ ] `core/serializers.py` (`GlobalSearchResultSerializer`, `NewsItemSerializer`, `TestimonialSerializer`)
- [ ] `core/views.py` (landing page, Explore search page, About, Privacy Policy, Cookie Notice, newsletter subscribe/unsubscribe)
- [ ] `core/api_views.py` (`/api/search/?q=` across Research, Events, Stories, Threads; `/api/newsletter/subscribe/`)
- [ ] `core/urls.py`
- [ ] `core/api_urls.py`
- [ ] `core/context_processors.py` (site-wide stats/navigation flags, dark mode / font-size session state)
- [ ] `core/search.py` (unified ORM `Q` search helper across 4 modules)
- [ ] `core/migrations/__init__.py`
- [ ] `core/tests.py`

### App 2: `accounts/`
- [ ] `accounts/__init__.py`
- [ ] `accounts/apps.py`
- [ ] `accounts/models.py` (`Profile` with user FK, `institution`, `country`, `role`, `interests`, `visibility` JSON/flags, `avatar`, `newsletter_opt_in`)
- [ ] `accounts/admin.py`
- [ ] `accounts/forms.py` (`RegisterForm`, `LoginForm`, `ProfileEditForm`, `RoleOnboardingForm`, `AccountDeleteForm`)
- [ ] `accounts/serializers.py` (`UserProfileSerializer`)
- [ ] `accounts/views.py` (register, login, logout, Google onboarding, role-ordered dashboard, profile view/edit, account deletion)
- [ ] `accounts/api_views.py` (`/api/me/`)
- [ ] `accounts/urls.py`
- [ ] `accounts/api_urls.py`
- [ ] `accounts/adapters.py` (`django-allauth` custom adapter enforcing verified Google email & onboarding redirect)
- [ ] `accounts/signals.py` (auto-create `Profile` on user creation)
- [ ] `accounts/rate_limit.py` (login brute-force limiter per IP & email)
- [ ] `accounts/utils.py` (Pillow avatar sanitization & resizing)
- [ ] `accounts/migrations/__init__.py`
- [ ] `accounts/tests.py`

### App 3: `research/`
- [ ] `research/__init__.py`
- [ ] `research/apps.py`
- [ ] `research/models.py` (`Category`, `Paper` [with `plain_summary`, `reading_level`, `chart_data`, `pdf_file`, `download_count`, `is_featured`], `Bookmark`)
- [ ] `research/admin.py`
- [ ] `research/forms.py`
- [ ] `research/serializers.py` (`CategorySerializer`, `PaperListSerializer`, `PaperDetailSerializer`, `BookmarkSerializer`)
- [ ] `research/views.py` (Research Hub list with filters, Paper detail 4-tab view, controlled PDF download view, bookmark toggle)
- [ ] `research/api_views.py` (`/api/papers/?category=&year=&q=`, `/api/papers/<id>/bookmark/`)
- [ ] `research/urls.py`
- [ ] `research/api_urls.py`
- [ ] `research/utils.py` (APA/BibTeX citation string formatter, safe `FileResponse` PDF streamer)
- [ ] `research/migrations/__init__.py`
- [ ] `research/tests.py`

### App 4: `climate/`
- [ ] `climate/__init__.py`
- [ ] `climate/apps.py`
- [ ] `climate/models.py` (`SeaIceReading`, `TemperatureReading`, `DataSourceLog`)
- [ ] `climate/admin.py`
- [ ] `climate/serializers.py` (`SeaIceReadingSerializer`, `TemperatureReadingSerializer`, `ClimateSummarySerializer`)
- [ ] `climate/views.py` (Climate Dashboard template view)
- [ ] `climate/api_views.py` (`/api/climate/sea-ice/`, `/api/climate/temperature/`, `/api/climate/compare/`, `/api/climate/summary/`)
- [ ] `climate/urls.py`
- [ ] `climate/api_urls.py`
- [ ] `climate/services/__init__.py`
- [ ] `climate/services/nsidc.py` (NSIDC sea ice client + parser + validation)
- [ ] `climate/services/noaa.py` (NOAA temperature anomaly client + parser + validation)
- [ ] `climate/services/nasa_earthdata.py` (NASA EarthData token-authenticated client)
- [ ] `climate/services/copernicus.py` (Copernicus CDS reanalysis client)
- [ ] `climate/services/aggregator.py` (orchestration, Django cache layer, DB persistence, stale-data fallback)
- [ ] `climate/management/__init__.py`
- [ ] `climate/management/commands/__init__.py`
- [ ] `climate/management/commands/refresh_climate_data.py`
- [ ] `climate/migrations/__init__.py`
- [ ] `climate/tests.py`

### App 5: `observatory/`
- [ ] `observatory/__init__.py`
- [ ] `observatory/apps.py`
- [ ] `observatory/models.py` (`Station`, `Route`, `Zone` with links to related papers/events and local climate JSON)
- [ ] `observatory/admin.py`
- [ ] `observatory/serializers.py` (`StationSerializer`, `RouteSerializer`, `ZoneSerializer`)
- [ ] `observatory/views.py` (Global Polar Observatory map template view)
- [ ] `observatory/api_views.py` (`/api/stations/?type=`, `/api/routes/`, `/api/zones/`)
- [ ] `observatory/urls.py`
- [ ] `observatory/api_urls.py`
- [ ] `observatory/management/commands/seed_observatory.py` (optional initial station/route/zone seed data)
- [ ] `observatory/migrations/__init__.py`
- [ ] `observatory/tests.py`

### App 6: `events/`
- [ ] `events/__init__.py`
- [ ] `events/apps.py`
- [ ] `events/models.py` (`Event` [title, speaker, date, venue, agenda, webinar_url, recording_url, banner], `Registration` [user, event, attended, certificate_code])
- [ ] `events/admin.py` (bulk mark attendance action, add recording link)
- [ ] `events/forms.py`
- [ ] `events/serializers.py` (`EventSerializer`, `RegistrationSerializer`)
- [ ] `events/views.py` (Events list with tabs, Event detail, register/unregister, `.ics` download, certificate view)
- [ ] `events/api_views.py` (`/api/events/`, `/api/events/<id>/register/`)
- [ ] `events/urls.py`
- [ ] `events/api_urls.py`
- [ ] `events/utils.py` (`.ics` calendar file builder, confirmation email dispatcher)
- [ ] `events/migrations/__init__.py`
- [ ] `events/tests.py`

### App 7: `community/`
- [ ] `community/__init__.py`
- [ ] `community/apps.py`
- [ ] `community/models.py` (`Thread`, `Comment`, `Question`, `Poll`, `Choice`, `Vote` [unique `(user, poll)`], `Report`)
- [ ] `community/admin.py` (moderation queue for `Report`, approve/answer `Question`, manage `Poll`/`Choice`)
- [ ] `community/forms.py` (`ThreadForm`, `CommentForm`, `QuestionForm`, `ReportForm`)
- [ ] `community/serializers.py` (`ThreadSerializer`, `CommentSerializer`, `QuestionSerializer`, `PollResultSerializer`)
- [ ] `community/views.py` (Community Hub, thread detail & replies, Ask a Scientist, poll view, report submission)
- [ ] `community/api_views.py` (`/api/polls/<id>/results/`, `/api/polls/<id>/vote/`, `/api/community/report/`)
- [ ] `community/urls.py`
- [ ] `community/api_urls.py`
- [ ] `community/throttles.py` (hourly post limit per user)
- [ ] `community/migrations/__init__.py`
- [ ] `community/tests.py`

### App 8: `media_center/`
- [ ] `media_center/__init__.py`
- [ ] `media_center/apps.py`
- [ ] `media_center/models.py` (`Photo`, `Video` [with caption/subtitle file], `Story` [with multi-day timeline JSON/child entries])
- [ ] `media_center/admin.py`
- [ ] `media_center/serializers.py` (`PhotoSerializer`, `VideoSerializer`, `StorySerializer`)
- [ ] `media_center/views.py` (Media Center hub, Photo gallery, Video gallery, Story list, Story detail timeline)
- [ ] `media_center/api_views.py` (`/api/media/photos/`, `/api/media/videos/`, `/api/media/stories/`)
- [ ] `media_center/urls.py`
- [ ] `media_center/api_urls.py`
- [ ] `media_center/migrations/__init__.py`
- [ ] `media_center/tests.py`

### App 9: `learning/`
- [ ] `learning/__init__.py`
- [ ] `learning/apps.py`
- [ ] `learning/models.py` (`Topic` [level, content, image, chart_data], `Quiz`, `QuizQuestion`, `Attempt`, `EducatorResource`)
- [ ] `learning/admin.py`
- [ ] `learning/forms.py` (`QuizSubmissionForm`)
- [ ] `learning/serializers.py` (`TopicSerializer`, `QuizSerializer`, `AttemptSerializer`)
- [ ] `learning/views.py` (Learning hub, Topic detail + quiz form, quiz results view, Educator resources download view)
- [ ] `learning/api_views.py` (`/api/learning/topics/`, `/api/learning/quizzes/<id>/submit/`)
- [ ] `learning/urls.py`
- [ ] `learning/api_urls.py`
- [ ] `learning/services.py` (quiz scoring logic, correct-answer feedback, next-topic recommender)
- [ ] `learning/migrations/__init__.py`
- [ ] `learning/tests.py`

---

## 3. Frontend Checklist

### Django Templates (`templates/`)
- [ ] `templates/base.html` (Bootstrap 5 CSS/JS, Inter & JetBrains Mono fonts, Lucide icons, skip-to-content, message alerts)
- [ ] `templates/403.html`, `templates/404.html`, `templates/500.html`
- [ ] **Shared Partials (`templates/includes/`):**
  - [ ] `_navbar.html` (sticky top nav, transparent/scrolled states, Search/Explore, auth buttons, Dashboard/Profile menu)
  - [ ] `_footer.html` (quick links, categories, social links, Privacy Policy, Cookie Notice, newsletter form)
  - [ ] `_pagination.html`
  - [ ] `_empty_state.html`
  - [ ] `_loading_skeleton.html`
  - [ ] `_chart_attribution.html` (source, units, last updated, "What this shows" note)
  - [ ] `_breadcrumbs.html`
- [ ] **Core (`templates/core/`):**
  - [ ] `home.html` (hero video, Start Here cards, live counters, 4 climate widgets, map preview, research spotlight, upcoming events, expedition stories, testimonials, newsletter)
  - [ ] `explore.html` (grouped search results: Research, Events, Stories, Discussions)
  - [ ] `about.html`
  - [ ] `privacy.html`
  - [ ] `cookies.html`
- [ ] **Accounts (`templates/accounts/`):**
  - [ ] `login.html` (email/password, remember me, Google OAuth button, forgot password link)
  - [ ] `register.html` (full name, email, password, institution, country, role, interests, Google OAuth)
  - [ ] `onboarding_role.html` (role & interests selection for first-time Google OAuth users)
  - [ ] `dashboard.html` (7 Bootstrap grid card blocks with role-based ordering)
  - [ ] `profile.html` (saved bookmarks, my registrations, my posts, privacy display)
  - [ ] `profile_edit.html` (edit details, visibility toggles, avatar upload, newsletter toggle)
  - [ ] `delete_account.html`
  - [ ] `password_reset.html`, `password_reset_done.html`, `password_reset_confirm.html`, `password_reset_complete.html`
- [ ] **Research (`templates/research/`):**
  - [ ] `paper_list.html` (collapsible filter sidebar, card/list toggle, search bar)
  - [ ] `paper_detail.html` (4 tabs: Overview, Keywords & Details, Charts, Related; PDF download, bookmark, cite, share)
  - [ ] `partials/_paper_card.html`
  - [ ] `partials/_paper_row.html`
  - [ ] `partials/_cite_modal.html`
- [ ] **Climate (`templates/climate/`):**
  - [ ] `dashboard.html` (left control panel, 4 tabs: Sea Ice / Temperature / Compare / Indicators, 8 Chart.js canvases + stat cards, PNG/CSV export)
- [ ] **Observatory (`templates/observatory/`):**
  - [ ] `map.html` (left 280px collapsible panel with layer toggles, station search, type filter, station list, "Take a tour" button; full-height Leaflet map)
  - [ ] `partials/_station_popup.html`
- [ ] **Events (`templates/events/`):**
  - [ ] `event_list.html` (Upcoming / Past & Recordings / My Events tabs, card view & monthly calendar-list view)
  - [ ] `event_detail.html` (speaker, agenda, countdown timer, register button, `.ics` download, webinar link, certificate link, recording embed)
  - [ ] `certificate.html` (printable completion certificate view)
  - [ ] `emails/registration_confirmation.html`
- [ ] **Community (`templates/community/`):**
  - [ ] `hub.html` (Discussions list, Ask a Scientist feed, Active Polls sidebar/tab)
  - [ ] `thread_detail.html` (thread body, nested comments/replies, report modal, first-post guidelines)
  - [ ] `thread_form.html`
  - [ ] `ask_scientist.html` (submit question form + answered Q&A list)
  - [ ] `poll_detail.html` (vote form + Chart.js live results canvas)
- [ ] **Media Center (`templates/media_center/`):**
  - [ ] `index.html` (overview of Photos, Videos, Expedition Stories)
  - [ ] `photo_gallery.html` (category filters, masonry grid, lightbox modal)
  - [ ] `video_gallery.html` (Interviews/Webinars/Documentaries filters, video player modal with captions)
  - [ ] `story_list.html` (magazine layout)
  - [ ] `story_detail.html` (article + multi-day Day 1..N expedition timeline)
- [ ] **Learning (`templates/learning/`):**
  - [ ] `topic_list.html` (grouped by topic & Beginner/Intermediate/Advanced level)
  - [ ] `topic_detail.html` (lesson content, images, Chart.js chart, MCQ quiz form, next-topic link)
  - [ ] `quiz_result.html` (immediate score, correct/incorrect review)
  - [ ] `resources.html` (educator presentations, worksheets, infographics download grid)

### CSS Files (`static/css/`)
- [ ] `static/css/tokens.css` (ported from `design-system/polarsphere/tokens.css`)
- [ ] `static/css/base.css` (Bootstrap 5 custom overrides, Inter + JetBrains Mono typography, `tnum`, latitude-line divider motif, focus rings, font-size scaling classes)
- [ ] `static/css/components.css` (`.btn-primary`/`.btn-secondary`/`.btn-ghost`, `.card`/`.card-featured`, `.navbar-transparent`/`.navbar-scrolled`, skeletons, tabs, badges)
- [ ] `static/css/dark-mode.css` (dark-theme custom property overrides)
- [ ] `static/css/pages/landing.css` (full-screen hero video overlay, magazine grid, carousel)
- [ ] `static/css/pages/research.css` (card/list toggle layouts, collapsible sidebar)
- [ ] `static/css/pages/climate.css` (dashboard layout, chart container ratios, control button groups)
- [ ] `static/css/pages/observatory.css` (280px left panel, full-height Leaflet map, custom station popups, tour caption card)
- [ ] `static/css/pages/events.css` (calendar-style monthly list, countdown display, printable certificate styles)
- [ ] `static/css/pages/community.css` (thread nesting, poll bars, report modal)
- [ ] `static/css/pages/media_center.css` (CSS columns/grid masonry, lightbox overlay, vertical expedition timeline)
- [ ] `static/css/pages/learning.css` (level badges, quiz option cards)
- [ ] `static/css/pages/dashboard.css` (stat tiles, role-ordered card grid)

### Vanilla JavaScript Files (`static/js/`)
- [ ] `static/js/main.js` (CSRF token reader for `fetch()`, navbar scroll transition, dark mode toggle, font-size accessibility switcher, toast/alert dismissal, Lucide icon hydration, `prefers-reduced-motion` utility)
- [ ] `static/js/landing.js` (animated DB counters via `IntersectionObserver`, 4 Chart.js landing sparklines/bars, Leaflet mini map preview, testimonials carousel, AJAX newsletter form)
- [ ] `static/js/explore.js` (client-side category tab filtering & instant query handling)
- [ ] `static/js/research.js` (card/list layout toggle, filter state sync, AJAX bookmark toggle, citation copy-to-clipboard, share button, paper detail Chart.js renderer)
- [ ] `static/js/climate.js` (Chart.js setup for all 8 chart types + indicator cards, Arctic/Antarctic toggle, date range & chart-type switcher, 2-year Compare overlay, legend filtering, PNG canvas export, CSV export, stale-API banner)
- [ ] `static/js/observatory.js` (Leaflet.js map init, 3 tile providers, 6 toggleable GeoJSON/marker layers, custom popup renderer with Chart.js mini temperature chart, sidebar search/type filter/click-to-zoom, guided "Take a tour" `flyTo` sequence)
- [ ] `static/js/events.js` (live countdown interval timers, calendar-list vs card view toggle, tab state, AJAX registration feedback)
- [ ] `static/js/community.js` (discussion sort switcher, AJAX poll vote submission + Chart.js bar/doughnut re-render, report modal form handler, first-post guidelines banner)
- [ ] `static/js/media_center.js` (category filter buttons, accessible photo lightbox with keyboard Left/Right/Esc, video modal player lifecycle, timeline scroll progress)
- [ ] `static/js/learning.js` (topic level filter, client-side MCQ quiz completeness check, score display)
- [ ] `static/js/dashboard.js` (mini Arctic sea ice Chart.js chart, interactive card actions)
- [ ] `static/vendor/` (self-hosted Bootstrap 5, Chart.js, Leaflet.js, and Lucide assets to satisfy strict CSP)

---

## 4. Integration Gaps

### External Climate & Satellite APIs
- **NSIDC (Sea Ice Index):** No API key required. Gap: build `climate/services/nsidc.py` to fetch Arctic/Antarctic extent data with strict request timeouts, validate numeric/date schemas, normalize units (million km²), and persist to `SeaIceReading`.
- **NOAA Climate:** No API key required. Gap: build `climate/services/noaa.py` to fetch global/polar temperature anomaly series, validate responses, and persist to `TemperatureReading`.
- **NASA EarthData:** Requires `NASA_EARTHDATA_TOKEN` in `.env` (server-side only). Gap: build `climate/services/nasa_earthdata.py` to authenticate via bearer token, fetch satellite imagery metadata / ice-sheet datasets, and handle token expiration or rate-limit errors.
- **Copernicus Climate Data Store (CDS):** Requires `COPERNICUS_CDS_KEY` in `.env` (server-side only). Gap: build `climate/services/copernicus.py` to query reanalysis/atmospheric endpoints, handle asynchronous CDS job queuing/polling without blocking web requests, and store processed summaries.
- **Caching, Scheduling & Resilience:** No daily refresh or cache layer exists. Gap: implement `python manage.py refresh_climate_data` (run via daily cron/Task Scheduler), Django cache keys with TTL, `DataSourceLog` tracking (`source`, `last_updated`, `status`), and graceful fallback serving the last saved MySQL records with a visible "last updated" badge whenever an upstream API is unreachable.

### Authentication & Google OAuth
- **Google OAuth (`django-allauth`):** No OAuth app or social provider configuration exists. Gap: configure `allauth` + `allauth.socialaccount.providers.google`, store `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`, register exact callback URIs in Google Cloud Console, enforce verified email (`SOCIALACCOUNT_EMAIL_AUTHENTICATION`), and intercept first-time social logins to collect mandatory `role` and `interests`.
- **Session & Brute-Force Controls:** Gap: configure `SESSION_COOKIE_HTTPONLY`, `SESSION_COOKIE_SECURE`, `SESSION_COOKIE_SAMESITE="Lax"`, "Remember me" expiry toggle, same-origin `next` URL validation, and IP/account failed-login rate limiting.

### Email Services
- **SMTP Backend:** No email transport is configured. Gap: configure Django SMTP settings (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`) in `.env` and `prod.py` (with console backend in `dev.py`).
- **Transactional Emails Missing:**
  1. Password reset single-use expiring token emails (`accounts`).
  2. Email verification emails required before community posting (`accounts`/`community`).
  3. Event registration confirmation emails (`events`).
  4. Newsletter opt-in confirmation & tokenized one-click unsubscribe links (`core`).
  5. Server error notification emails to `ADMINS` (`polarsphere`).

### File Uploads, Processing & Media Serving
- **Upload Validation Pipeline:** No upload validation exists. Gap: enforce allowlists by both extension and real MIME/magic bytes (`PDF`, `JPG`, `PNG`, `WEBP`, `MP4`, `PPTX`), enforce size caps (PDF 25 MB, images 5 MB, admin-configured video limits), and rename uploaded files to random UUIDs to prevent path traversal or overwrites.
- **Image Sanitization:** Gap: re-encode user profile avatars through Pillow on upload to strip EXIF/metadata and reject malformed/corrupted files.
- **Controlled Downloads & Static Execution Lock:** Gap: serve research PDFs and educator resources through authenticated/counted Django download views (`FileResponse` with `X-Content-Type-Options: nosniff`), and configure Nginx/production web server so `media/` serves static bytes only with script execution disabled.

---

## 5. Infrastructure Checklist

### Python Virtual Environment & Dependencies
- [ ] Create isolated virtual environment (`python -m venv venv`) and document Windows (`venv\Scripts\activate`) & Unix activation
- [ ] Create `requirements.txt` with pinned versions:
  - Core: `Django`, `djangorestframework`, `mysqlclient`, `python-dotenv`
  - Auth & Security: `django-allauth`, `django-csp`
  - Media & Files: `Pillow`, `python-magic` (or `python-magic-bin` on Windows)
  - External APIs: `requests`, `cdsapi` (for Copernicus CDS)
  - Production Serving: `gunicorn`, `whitenoise`

### MySQL Database
- [ ] Provision MySQL 8.x server bound to `127.0.0.1` / private network only (no public internet exposure)
- [ ] Create `polarsphere` database using `utf8mb4` / `utf8mb4_unicode_ci`
- [ ] Create dedicated least-privilege MySQL user (`polar_user`) with strong password and permissions restricted to `polarsphere.*` (no `root` usage)
- [ ] Run initial `python manage.py makemigrations` and `python manage.py migrate`
- [ ] Configure automated daily `mysqldump` backups and schedule quarterly restore verification drills

### Environment Configuration (`.env` & `.env.example`)
- [ ] Create committed `.env.example` with blank placeholders and untracked `.env` with real values:
  ```dotenv
  SECRET_KEY=
  DEBUG=1
  ALLOWED_HOSTS=127.0.0.1,localhost
  ADMIN_URL=polar-control-panel/
  DB_NAME=polarsphere
  DB_USER=polar_user
  DB_PASSWORD=
  DB_HOST=127.0.0.1
  DB_PORT=3306
  EMAIL_HOST=
  EMAIL_PORT=587
  EMAIL_USE_TLS=1
  EMAIL_HOST_USER=
  EMAIL_HOST_PASSWORD=
  DEFAULT_FROM_EMAIL=noreply@polarsphere.org
  GOOGLE_CLIENT_ID=
  GOOGLE_CLIENT_SECRET=
  NASA_EARTHDATA_TOKEN=
  COPERNICUS_CDS_KEY=
  ```

### Git Hygiene (`.gitignore`)
- [ ] Create `.gitignore` excluding:
  - `.env` and `.env.*` (except `.env.example`)
  - `venv/`, `.venv/`, `env/`
  - `__pycache__/`, `*.py[cod]`, `*.egg-info/`
  - `db.sqlite3`
  - `media/` (user/admin uploaded files)
  - `staticfiles/` (collected static output)
  - `logs/`, `*.log`
  - `.vscode/`, `.idea/`, `.DS_Store`, `Thumbs.db`

### Deployment, Security & Operations
- [ ] Configure Nginx reverse proxy + Gunicorn WSGI worker pool
- [ ] Disable script execution in `/media/` Nginx location block
- [ ] Enable HTTPS/TLS, `SECURE_SSL_REDIRECT=True`, `SECURE_HSTS_SECONDS`, `SESSION_COOKIE_SECURE=True`, `CSRF_COOKIE_SECURE=True`
- [ ] Configure Content Security Policy allowing `'self'`, Google Fonts, and map tile origins (OSM/Esri/Carto)
- [ ] Schedule daily cron / OS task: `python manage.py refresh_climate_data`
- [ ] Pass `python manage.py check --deploy` with zero unresolved warnings

---

## 6. Phase Plan

### Phase 1 — Foundation, Auth, Design System & Core Shell
**Goal:** Establish the Django + MySQL + Bootstrap 5 foundation, security posture, authentication, landing experience, and role-personalized dashboard.
- **Deliverables:**
  - Project scaffold (`polarsphere`, split settings, `.env`, `.gitignore`, `requirements.txt`, MySQL `utf8mb4` connection, obscured admin URL).
  - Security baseline (CSP, CSRF, HSTS/cookie flags, open-redirect validation, upload validator utilities).
  - Design system integration (`tokens.css`, `base.css`, `components.css`, `dark-mode.css`, `base.html`, sticky navbar, footer, accessibility & empty/loading/error states).
  - `accounts` app: email registration (with role & interests), login + remember me + brute-force limiter, Google OAuth (`django-allauth`) + role onboarding, password reset, profile view/edit/privacy/avatar sanitization, account deletion, `/api/me/`, and role-ordered User Dashboard.
  - `core` app: full-screen hero video landing page, 5 "Start here" cards, animated DB stat counters, testimonials carousel, newsletter opt-in/unsubscribe, About, Privacy Policy, and Cookie Notice pages.

### Phase 2 — Knowledge Repository, Global Search, Events & Media Center
**Goal:** Deliver the core content discovery, outreach, and scientific storytelling modules.
- **Deliverables:**
  - `research` app: `Category`, `Paper`, `Bookmark` models; Research Hub filter sidebar & card/list toggle; 4-tab Paper Detail page (including paper-level Chart.js charts); controlled PDF downloads with counter; bookmarks; citation modal & share action; `/api/papers/`.
  - `core` Explore search: `/explore` and `/api/search/` querying across Research, Events, Stories, and Discussions.
  - `events` app: `Event` & `Registration` models; Upcoming / Past / My Events tabs; card & monthly calendar-list views; live JS countdown; auth-gated registration + confirmation email; `.ics` download; time-gated webinar link; admin attendance marking + completion certificate & recording playback.
  - `media_center` app: `Photo` gallery (4 categories, masonry grid, keyboard lightbox), `Video` gallery (3 categories, captioned player), `Story` magazine grid + multi-day Day 1..N expedition timeline, plus Landing Page sections (Research Spotlight, Upcoming Events banner, Expedition Stories block).

### Phase 3 — Climate Intelligence & Global Polar Observatory
**Goal:** Connect external scientific data providers and deliver the interactive Chart.js and Leaflet.js experiences.
- **Deliverables:**
  - `climate` app: `SeaIceReading`, `TemperatureReading`, `DataSourceLog` models; NSIDC, NOAA, NASA EarthData, and Copernicus CDS ingestion services; `refresh_climate_data` management command; caching & stale-data fallback.
  - Climate DRF APIs (`/api/climate/sea-ice/`, `/temperature/`, `/compare/`, `/summary/`).
  - Climate Dashboard: all 8 Chart.js chart types + indicator stat cards, Arctic/Antarctic toggle, date range, chart-type switcher, 2-year compare overlay, legend toggle, PNG & CSV exports, and source/units/last-updated attribution.
  - `observatory` app: `Station`, `Route`, `Zone` models & DRF endpoints; Leaflet.js map with 3 base maps, 6 toggleable overlay layers, rich popups with mini Chart.js temperature charts & related content links, left sidebar search/filter/click-to-zoom, and guided "Take a tour" `flyTo` sequence.
  - Landing Page live integrations: 4 live climate intelligence mini widgets + interactive polar map preview.

### Phase 4 — Community Hub, Learning Center & Production Hardening
**Goal:** Enable user-generated collaboration, moderated Q&A, interactive learning, and full security/operational readiness.
- **Deliverables:**
  - `community` app: `Thread` & `Comment` forum with newest/most-replies sorting, verified-email gate, hourly post rate limiting, first-post guidelines; `Report` submission + admin moderation queue; Ask a Scientist submission, moderator approval & expert answers; `Poll`, `Choice`, `Vote` with DB unique constraint and live Chart.js results updates.
  - `learning` app: `Topic` pages by topic & level (with images & Chart.js), end-of-topic MCQ `Quiz` with instant grading & logged-in `Attempt` history, next-topic suggestions, and downloadable `EducatorResource` files.
  - Production hardening: structured security logging + `ADMINS` alerts, full security & accessibility audit (WCAG AA contrast, keyboard navigation, `prefers-reduced-motion`), `python manage.py check --deploy`, API outage fallback testing, Nginx + Gunicorn + daily cron & MySQL backup verification.
