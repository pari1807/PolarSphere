# PolarSphere — AI Codebase Context & Graphify Knowledge Bundle

Give this file (or `callout-flow.html`) to any AI model so it understands the full-stack codebase, callout flows, APIs, models, and Graphify module graph.

## 1. Graphify Knowledge Graph Summary
- **Total Nodes:** 1020 (extracted AST code symbols + semantic doc/template/image concepts)
- **Total Edges:** 2528
- **Communities:** 58 labeled functional clusters
- **Top God Nodes (highest degree):** `admin_api_views.py` (92 edges, `backend/core/admin_api_views.py`), `App.jsx` (74 edges, `frontend/src/App.jsx`), `verify_migration_counts.py` (55 edges, `backend/verify_migration_counts.py`), `lab_outlook_api.py` (45 edges, `backend/climate/lab_outlook_api.py`), `client.js` (41 edges, `frontend/src/api/client.js`), `lucide-react` (39 edges, `frontend/package.json`), `core/views.py` (39 edges, `backend/core/views.py`), `react` (38 edges, `frontend/package.json`), `Paper` (37 edges, `backend/research/models.py`), `App()` (37 edges, `frontend/src/App.jsx`)

## 2. Architecture & End-to-End Callout Flows
```text
Browser (React 19 + Vite SPA on Vercel / localhost:5173)
  ├── [01 Public] Landing.jsx -> GET /api/climate/overview/, GET /api/public/landing/ -> Cache + ORM
  ├── [02 Auth]   ProtectedRoute -> AuthPromptModal -> Login/Register -> POST /api/auth/login/
  │                -> accounts/authentication.py (HS256 JWT + Session) -> client.js Bearer + CSRF
  ├── [03 Member] Research / Datasets / Data Lab / Outlook / Observatory / Events / Community / Media / Learning
  │                -> IsAuthenticated DRF APIs -> climate/services/* & django ORM
  └── [04 Admin]  AdminRoute (/admin/*) -> AdminLayout + EarthMissionGlobe -> IsAdminStaff (/api/admin-panel/*)
                   -> core/signals.py cache invalidation -> Live reflection across portal
Backend (Django 6.1 + DRF + Gunicorn on Render / 127.0.0.1:8000)
  └── Neon PostgreSQL (prod SSL psycopg3 + keepalives + fail-fast guard) / backend/db.sqlite3 (local)
```

### Flow 01: Public Visitor Homepage & Telemetry Ticker (Anonymous Visitors & Members)
- **Frontend UI** (`frontend/src/pages/Landing.jsx`): Renders hero, vital-sign cryosphere cards, Arctic vs Antarctic explorer, and spotlight panels on route / (no auth gate).
- **API Client** (`frontend/src/api/client.js`): Fires parallel GET /api/climate/overview/ & /api/public/landing/ (?refresh=1 on Refresh button).
- **Backend Views** (`backend/climate/api_views.py & backend/core/views.py`): Returns AllowAny payloads cached in LocMemCache (120s/60s); invalidated automatically by Django signals on model updates.
- **Database** (`SeaIceReading, TemperatureReading, Paper, Event, Community, Station, NewsItem`): Annotated SQL queries against Neon PostgreSQL (prod) or backend/db.sqlite3 (local).

### Flow 02: Auth-Gated Navigation, HS256 JWT & Safe Redirects (Visitors -> Authenticated Members)
- **Route Guard** (`frontend/src/components/auth/ProtectedRoute.jsx`): Blocks unauthenticated mount of member routes; opens AuthPromptModal ('Unlock the PolarSphere experience') preserving requested path.
- **Redirect Guard** (`frontend/src/utils/authRedirect.js`): sanitizeRedirectPath() blocks open redirects, auth loops (/login, /register), and non-staff /admin redirects.
- **Token & Session** (`backend/accounts/authentication.py & api_views.py`): api_login / api_register issue HS256 JWT (sub, username, role, is_staff, exp) + Django SessionAuthentication + rotated CSRF token.
- **0ms Refresh** (`frontend/src/context/AuthContext.jsx & client.js`): Decodes valid unexpired JWT synchronously on page refresh (0ms hydration) and attaches Authorization: Bearer <token>; reconciles /api/auth/me/ cleanly.

### Flow 03: Polar Research Library & Knowledge Hub (Authenticated Members (Students, Researchers, Policymakers))
- **Frontend Pages** (`ResearchLibrary.jsx, ResearchHub.jsx, ResearchDetail.jsx`): Filter 7 external peer-reviewed polar papers (/research-library) and internal portal papers (/research) with bookmarks & PDF downloads.
- **Protected APIs** (`backend/research/api_views.py`): All endpoints enforce [IsAuthenticated]; increments view_count atomically with F() and toggles per-user Bookmark.
- **URL Resolution** (`frontend/src/api/client.js (resolveBackendUrl)`): Resolves relative /media/ paper covers and PDFs against VITE_API_BASE_URL for cross-origin Vercel -> Render rendering.
- **Models** (`backend/research/models.py`): Category, Paper, Bookmark (unique user+paper), ResearchResource (external DOI/PDF metadata).

### Flow 04: Climate Data Lab & Country Climate Outlook (Authenticated Researchers & Analysts)
- **Upload / Samples** (`ClimateDataLab.jsx -> lab_outlook_api.py`): Multipart CSV/XLSX/NetCDF (.nc <=25MB) or 1-click NSIDC/NASA GISTEMP sample import scoped strictly to request.user.
- **Scientific Engine** (`backend/climate/services/data_lab_service.py`): pandas, numpy, scipy, xarray, netCDF4 parse multi-header NSIDC/GISTEMP formats, compute trends/anomalies & persist SavedClimateAnalysis.
- **Country Outlook** (`CountryClimateOutlook.jsx -> country_outlook_service.py`): 33 nations across ERA5 reanalysis, C3S SEAS5 seasonal forecasts, CMIP6 projections, ResearchResource teleconnections & fpdf2 PDF export.
- **Private Media Guard** (`backend/core/views.py (serve_protected_lab_media)`): Gated route on /media/climate_lab/* verifying cookie session or Bearer JWT ownership before serving user upload files.

### Flow 05: Isolated Admin Mission Control & Cache Sync (Staff / Superuser Administrators Only)
- **Admin Guards** (`AdminRoute.jsx & backend/core/admin_api_views.py (IsAdminStaff)`): Dual client + server clearance check rejecting ordinary users with 403; isolated under /admin/* & /api/admin-panel/*.
- **3D Mission Globe** (`frontend/src/admin/components/EarthMissionGlobe.jsx`): three.js WebGL rotating Earth with polar caps, orbital satellite paths, atmosphere shader, and live Station markers.
- **Analytics & Users** (`AdminAnalytics.jsx & admin_analytics()`): Tracks Total Users, Logged-In Users (24h & Window), Active Sessions, Login Activity Trends, Recent Logins, and Role Distribution.
- **Live Propagation** (`backend/core/signals.py`): post_save / post_delete receivers invalidate public_landing_payload and climate_overview_payload so admin edits update user pages instantly.

### Flow 06: Vercel + Render + Neon PostgreSQL Deployment (DevOps / Production Infrastructure)
- **Frontend CDN** (`frontend/ (vercel.json, vite.config.js)`): React 19 + Vite bundle hosted on Vercel with SPA fallback rewrites and VITE_API_BASE_URL=https://polarsphere.onrender.com.
- **Backend Service** (`backend/ (build.sh, Procfile, settings.py)`): Gunicorn WSGI + WhiteNoise static serving + explicit normalized CORS/CSRF origins + automatic Render hostname/HTTPS cookies.
- **Neon PostgreSQL** (`backend/polarsphere/settings.py & verify_migration_counts.py`): django.db.backends.postgresql (psycopg3) with sslmode=require, TCP keepalives, pooler cursor config, and fail-fast ImproperlyConfigured guard in prod.
- **External Providers** (`backend/climate/services/*.py`): Server-side only integrations for NASA CMR/GISTEMP, NOAA, NSIDC, and Copernicus CDS (keys stored strictly in Render/backend env).

## 3. Cross-Community Graph Bridges (Top Connections)
- `Community Discussion Models` <-> `Community Engagement API` (29 edges)
- `Admin Control Center API` <-> `Community Discussion Models` (22 edges)
- `React Admin UI & Globe` <-> `Frontend React Dependencies` (16 edges)
- `Research Hub & Library API` <-> `Core Context & Integration Tests` (16 edges)
- `Climate Data Lab API` <-> `Country Climate Outlook Engine` (14 edges)
- `Core Landing & Media Serving` <-> `Core Context & Integration Tests` (12 edges)
- `Climate Admin & Telemetry` <-> `Climate Data Lab API` (11 edges)
- `Climate Data Lab API` <-> `Data Lab Scientific Parser` (10 edges)
- `Admin Control Center API` <-> `Core Landing & Media Serving` (10 edges)
- `Core Landing & Media Serving` <-> `Scientific Events API` (10 edges)
- `Admin Control Center API` <-> `Climate Admin & Telemetry` (9 edges)
- `Admin Control Center API` <-> `Learning Academy Admin & Quizzes` (9 edges)
- `Community Discussion Models` <-> `Community Admin Registrations` (9 edges)
- `Admin Control Center API` <-> `Dataset & Resource Catalogs` (9 edges)
- `Admin Control Center API` <-> `Membership & Registration Records` (9 edges)

## 4. All 58 Graphify Labeled Communities
- **C0 — React Admin UI & Globe** (126 nodes): Top: App.jsx(74), client.js(41), lucide-react(39), react(38), App()(37), api(29), react-router-dom(25), useAuth()(21) | Files: `frontend/package.json, frontend/src/App.jsx, frontend/src/admin/AdminLayout.jsx, frontend/src/admin/components/EarthMissionGlobe.jsx, frontend/src/admin/pages/AdminAnalytics.jsx`
- **C1 — Admin Control Center API** (74 nodes): Top: admin_api_views.py(92), api_view(24), permission_classes(24), Story(21), media_center/api_views.py(17), Photo(14), admin_content_manage()(14), Video(13) | Files: `backend/community/serializers.py, backend/core/admin_api_views.py, backend/media_center/admin.py, backend/media_center/api_views.py, backend/media_center/models.py`
- **C2 — Climate Admin & Telemetry** (57 nodes): Top: climate/api_views.py(23), SeaIceReading(22), TemperatureReading(22), DataSourceLog(21), climate/models.py(21), climate/serializers.py(18), climate/admin.py(14), noaa_service.py(12) | Files: `backend/climate/admin.py, backend/climate/api_views.py, backend/climate/models.py, backend/climate/serializers.py, backend/climate/services/noaa_service.py`
- **C3 — Legacy Frontend JS Utilities** (57 nodes): Top: base.html(22), includes/navbar.html(15), landing.html(14), includes/footer.html(10), research/detail.html(9), accounts/dashboard.html(8), events/detail.html(7), Route: events_list(6) | Files: `backend/static/js/polarsphere.js, backend/templates/about.html, backend/templates/accounts/dashboard.html, backend/templates/accounts/login.html, backend/templates/accounts/register.html`
- **C4 — Learning Academy Admin & Quizzes** (43 nodes): Top: learning/api_views.py(20), Topic(18), seed_database()(15), learning/serializers.py(14), Quiz(13), learning/models.py(13), QuizQuestion(12), learning/admin.py(10) | Files: `backend/learning/admin.py, backend/learning/api_views.py, backend/learning/models.py, backend/learning/serializers.py, backend/learning/views.py`
- **C5 — HS256 JWT & Verification** (41 nodes): Top: PolarSpherePortalTests(20), authentication.py(17), issue_auth_token()(11), verify_jwt_claims()(10), verify_auth_token()(6), json(5), SignedSessionTokenAuthentication(4), serve_protected_lab_media()(4) | Files: `backend/accounts/authentication.py, backend/core/tests.py, backend/core/views.py, backend/verify_migration_counts.py`
- **C6 — Frontend React Dependencies** (41 nodes): Top: package.json(24), dependencies(13), devDependencies(6), scripts(5), three(4), vite.config.js(3), axios(3), react-dom(3) | Files: `frontend/package.json, frontend/vite.config.js`
- **C7 — Django Database Migrations** (39 nodes): Top: django_db(28), django_db_models_deletion(7), accounts/migrations/0001_initial.py(5), 0002_climatedataset_userclimateupload_and_more.py(4), community/migrations/0001_initial.py(4), 0002_community_thread_community_communitymembership.py(4), events/migrations/0001_initial.py(4), learning/migrations/0001_initial.py(4) | Files: `backend/accounts/migrations/0001_initial.py, backend/climate/migrations/0001_initial.py, backend/climate/migrations/0002_climatedataset_userclimateupload_and_more.py, backend/community/migrations/0001_initial.py, backend/community/migrations/0002_community_thread_community_communitymembership.py`
- **C8 — User Auth & Profile API** (36 nodes): Top: accounts/api_views.py(30), admin_api.py(17), rest_framework(16), api_user_dashboard()(12), rest_framework_decorators(12), rest_framework_response(12), rest_framework_permissions(11), UserProfileSerializer(9) | Files: `backend/accounts/admin_api.py, backend/accounts/api_views.py, backend/accounts/serializers.py`
- **C9 — Climate Data Lab API** (34 nodes): Top: lab_outlook_api.py(45), UserClimateUpload(17), api_view(14), permission_classes(14), ClimateDatasetSerializer(9), api_lab_upload()(9), UserClimateUploadSerializer(8), api_lab_dataset_detail()(8) | Files: `backend/climate/lab_outlook_api.py, backend/climate/models.py, backend/climate/serializers.py, backend/climate/services/data_lab_service.py`
- **C10 — Polar Observatory Geoportal** (33 nodes): Top: Station(21), observatory/api_views.py(16), observatory/models.py(14), Route(11), Zone(11), observatory/serializers.py(11), observatory/views.py(9), observatory/admin.py(8) | Files: `backend/observatory/admin.py, backend/observatory/api_views.py, backend/observatory/models.py, backend/observatory/serializers.py, backend/observatory/views.py`
- **C11 — Community Discussion Models** (31 nodes): Top: verify_migration_counts.py(55), community/serializers.py(22), Thread(21), community/models.py(21), Question(19), Poll(14), community/views.py(14), Choice(13) | Files: `backend/community/models.py, backend/community/serializers.py, backend/community/views.py, backend/core/admin_api_views.py, backend/verify_migration_counts.py`
- **C12 — Django App Configurations** (29 nodes): Top: django_apps(10), CoreConfig(3), AccountsConfig(2), ClimateConfig(2), CommunityConfig(2), EventsConfig(2), LearningConfig(2), MediaCenterConfig(2) | Files: `backend/accounts/apps.py, backend/climate/apps.py, backend/community/apps.py, backend/core/apps.py, backend/events/apps.py`
- **C13 — Research Hub & Library API** (26 nodes): Top: research/api_views.py(23), Bookmark(17), research/serializers.py(12), ResearchResourceSerializer(10), PaperListSerializer(9), PaperDetailSerializer(8), api_view(7), permission_classes(7) | Files: `backend/research/api_views.py, backend/research/models.py, backend/research/serializers.py`
- **C14 — Community Engagement API** (24 nodes): Top: community/api_views.py(32), api_view(10), permission_classes(10), PollSerializer(9), QuestionSerializer(8), ThreadListSerializer(8), api_vote_poll()(7), ThreadDetailSerializer(6) | Files: `backend/community/api_views.py, backend/community/serializers.py`
- **C15 — External Climate API Clients** (23 nodes): Top: os(17), services/__init__.py(8), django_core_cache(8), copernicus_service.py(7), nasa_service.py(7), check_cds_service_status()(5), search_polar_granules()(5), nsidc_service.py(5) | Files: `backend/climate/services/__init__.py, backend/climate/services/copernicus_service.py, backend/climate/services/nasa_service.py, backend/climate/services/nsidc_service.py, backend/polarsphere/asgi.py`
- **C16 — Core Landing & Media Serving** (22 nodes): Top: core/views.py(39), Event(34), events/views.py(10), api_public_landing()(9), django_shortcuts(9), explore_view()(5), django_contrib_auth_decorators(5), api_public_news()(4) | Files: `backend/core/views.py, backend/events/models.py, backend/events/views.py`
- **C17 — Core Context & Integration Tests** (21 nodes): Top: Paper(37), Category(22), research/models.py(20), core/tests.py(15), research/views.py(13), admin_api()(8), context_processors.py(8), global_context()(4) | Files: `backend/accounts/admin_api.py, backend/core/context_processors.py, backend/core/tests.py, backend/research/models.py, backend/research/views.py`
- **C18 — Country Climate Outlook Engine** (21 nodes): Top: country_outlook_service.py(19), requests(17), generate_country_report_pdf()(12), get_country_polar_connections()(10), get_country_historical()(9), get_country_projections()(8), get_country_seasonal()(8), numpy(8) | Files: `backend/climate/services/country_outlook_service.py`
- **C19 — Dataset & Resource Catalogs** (16 nodes): Top: ResearchResource(19), ClimateDataset(16), seed_scientific_libraries.py(13), django_utils(5), _fetch_crossref_abstract()(4), datetime(4), seed_research_library()(3), django(3) | Files: `backend/climate/models.py, backend/research/models.py, backend/seed_scientific_libraries.py`
- **C20 — Custom User Model & Admin** (15 nodes): Top: User(25), accounts/views.py(16), django_contrib(14), accounts/models.py(10), dashboard_view()(4), accounts/admin.py(4), profile_view()(3), UserAdmin(2) | Files: `backend/accounts/admin.py, backend/accounts/models.py, backend/accounts/views.py`
- **C21 — Build & CLI Entrypoints** (15 nodes): Top: settings.py(9), manage.py(5), sys(3), main()(2), build.sh script(2), _normalize_host()(1), _normalize_origin()(1), build.sh(1) | Files: `backend/build.sh, backend/manage.py, backend/polarsphere/settings.py`
- **C22 — Core News & Subscriber Models** (15 nodes): Top: seed_data.py(36), NewsItem(15), core/models.py(10), core/admin.py(8), Testimonial(6), Subscriber(5), register(3), NewsItemAdmin(2) | Files: `backend/core/admin.py, backend/core/models.py, backend/seed_data.py`
- **C23 — Scientific Events API** (15 nodes): Top: events/models.py(17), events/api_views.py(15), django_conf(14), EventListSerializer(9), EventDetailSerializer(8), events/serializers.py(8), api_event_detail()(5), api_events()(5) | Files: `backend/events/api_views.py, backend/events/models.py, backend/events/serializers.py`
- **C24 — Backend App Packages** (13 nodes): Top: urls.py(34), django_urls(2), django_views_static(2), accounts/__init__.py(1), climate/__init__.py(1), community/__init__.py(1), core/__init__.py(1), events/__init__.py(1) | Files: `backend/accounts/__init__.py, backend/climate/__init__.py, backend/community/__init__.py, backend/core/__init__.py, backend/events/__init__.py`
- **C25 — Community Admin Registrations** (11 nodes): Top: community/admin.py(20), register(8), ChoiceInline(2), CommentAdmin(2), CommunityAdmin(2), CommunityMembershipAdmin(2), PollAdmin(2), QuestionAdmin(2) | Files: `backend/community/admin.py`
- **C26 — Project Audit & Gap Matrix** (11 nodes): Top: PolarSphere Blueprint (Simple Version)(5), Project Audit (Pre-Implementation Evaluation)(5), Implementation Gap Analysis (85 Features / 4 Phases)(4), PolarSphere Technical Guide(3), PolarSphere User Flow Specification(3), 5 Target Audiences & Role-Based Dashboard(1), Public Browsing vs Account-Gated Write Actions Flow(1), Implementation Gap Analysis Matrix(1) | Files: `backend/docs/GAP_ANALYSIS.md, backend/docs/IMPLEMENTATION_GAP_ANALYSIS.md, backend/docs/PROJECT_AUDIT.md, backend/docs/PolarSphere_Blueprint_Simple.md, backend/docs/TECH.md`
- **C27 — Security Audit & Remediation** (10 nodes): Top: Proactive Security Audit (25 Findings)(5), PolarSphere Security Plan(4), Security Remediation & Implementation Plan(3), Custom Email-First User & Privacy-Default Profile Implementation(2), Argon2id Hashing & Brute-Force Rate Limiting (SEC-004, SEC-005)(1), CSP, XSS, IDOR, SSRF & SQLi Safeguards (SEC-007 to SEC-019)(1), Core Security Findings (SEC-001 SECRET_KEY, SEC-002 DEBUG, SEC-003 AUTH_USER_MODEL)(1), Protected Assets, Web Threat Defenses & Community Safety(1) | Files: `backend/docs/SECURITY.md, backend/docs/SECURITY_AUDIT.md, backend/docs/SECURITY_REMEDIATION.md, backend/docs/SECURITY_REMEDIATION_PLAN.md`
- **C28 — App Test Stubs** (9 nodes): Top: django_test(9), accounts/tests.py(1), climate/tests.py(1), community/tests.py(1), events/tests.py(1), learning/tests.py(1), media_center/tests.py(1), observatory/tests.py(1) | Files: `backend/accounts/tests.py, backend/climate/tests.py, backend/community/tests.py, backend/events/tests.py, backend/learning/tests.py`
- **C29 — Data Lab Scientific Parser** (9 nodes): Top: data_lab_service.py(12), parse_climate_dataframe()(10), run_climate_analysis()(6), pandas(4), _detect_column_role()(2), xarray(2), Climate Data Lab Service Parses CSV (including multi-header NSIDC & NASA…(1), Executes variable selection, date filtering, aggregation, unit conversion,…(1) | Files: `backend/climate/services/data_lab_service.py`
- **C30 — PolarSphere Design System Spec** (9 nodes): Top: PolarSphere Design System Master Specification(6), Architecture Recommendations (Django Monolith + 10 Apps)(4), Chart & Polar Map Design Standards(1), Polar Color Palette (#102A43 Navy, #168C91 Teal, #B9E6F2 Ice Blue)(1), Typography Scale (Inter & JetBrains Mono tnum)(1), 27-Table Relational Domain Schema(1), Arch Recommendations Specification(1), Unslop Design Direction & Anti-Patterns(1) | Files: `backend/design-system/polarsphere/MASTER.md, backend/docs/ARCHITECTURE_RECOMMENDATIONS.md, backend/docs/ARCH_RECOMMENDATIONS.md`
- **C31 — Architecture & Stack Docs** (9 nodes): Top: Django 6.1 + DRF Backend API(7), React 19 + Vite SPA Frontend(5), Decoupled React 19 SPA + Django 6.1 DRF Transition(3), External Climate Providers (NASA, NOAA, NSIDC, Copernicus)(2), Session/CSRF, RBAC & Argon2id Security Controls(2), Final Implementation & Engineering Execution Report v2.0(2), 15 Implemented React SPA Pages(1), Neon PostgreSQL Production Database(1) | Files: `README.md, backend/docs/FINAL_IMPLEMENTATION_REPORT.md, frontend/README.md`
- **C32 — Community Membership Serializer** (8 nodes): Top: Community(20), CommunitySerializer(11), Meta(1), Meta(1), .__str__()(1), .get_members_count()(1), .get_membership_status()(1), .get_pending_requests_count()(1) | Files: `backend/community/models.py, backend/community/serializers.py`
- **C33 — Membership & Registration Records** (7 nodes): Top: Registration(23), CommunityMembership(16), collect_snapshot()(8), Meta(1), Meta(1), .__str__()(1), .__str__()(1) | Files: `backend/community/models.py, backend/events/models.py, backend/verify_migration_counts.py`
- **C34 — Platform Stack & Capabilities** (7 nodes): Top: PolarSphere Platform(5), Scientific & PDF Libraries (pandas, numpy, scipy, xarray, netCDF4, fpdf2, cdsapi)(3), Climate Data Lab (CSV/XLSX/NetCDF Analysis)(3), Country Climate Outlook & Polar Signals(2), Backend Python Requirements (Django 6.1.3, DRF 3.18.3, psycopg3)(2), 3D WebGL Admin Mission Control(1), Protected Lab Media Access Control(1) | Files: `README.md, backend/requirements.txt`
- **C35 — Public SVG Icon Sprite** (7 nodes): Top: Frontend Public SVG Icon Sprite (icons.svg)(6), SVG Symbol: bluesky-icon (viewBox 0 0 16 17)(1), SVG Symbol: discord-icon (viewBox 0 0 20 19)(1), SVG Symbol: documentation-icon (viewBox 0 0 21 20)(1), SVG Symbol: github-icon (viewBox 0 0 19 19)(1), SVG Symbol: social-icon (viewBox 0 0 20 20)(1), SVG Symbol: x-icon (viewBox 0 0 19 19)(1) | Files: `frontend/public/icons.svg`
- **C36 — Cache Invalidation Signals** (6 nodes): Top: signals.py(19), invalidate_climate_overview_cache()(2), invalidate_public_landing_cache()(2), receiver(2), django_db_models_signals(1), django_dispatch(1) | Files: `backend/core/signals.py`
- **C37 — Research Admin Registrations** (6 nodes): Top: research/admin.py(10), register(4), BookmarkAdmin(2), CategoryAdmin(2), PaperAdmin(2), ResearchResourceAdmin(2) | Files: `backend/research/admin.py`
- **C38 — Oxlint Configuration Rules** (6 nodes): Top: .oxlintrc.json(3), rules(3), plugins(1), react/only-export-components(1), react/rules-of-hooks(1), $schema(1) | Files: `frontend/.oxlintrc.json`
- **C39 — Hero Layered Stack Visual** (6 nodes): Top: Hero Isometric Stacked Layers Graphic (wireframe top plate, dashed vertical connectors, purple-violet textured 3D beveled bottom plate)(5), Vertical Grey Dashed Alignment Lines Connecting Stacked Layers(1), Isometric Two-Layer Exploded Stack Layout(1), Bottom Isometric Rounded-Square Slab with Glossy Grain-Textured Purple Bevel(1), Minimalist Monochrome Wireframe with Purple-Violet Grain-Textured 3D Accent Theme(1), Top Isometric Rounded-Square Wireframe Slab(1) | Files: `frontend/src/assets/hero.png`
- **C40 — Climate Feed Verification Docs** (5 nodes): Top: API Verification & Climate Data Integration Report(5), Copernicus CDS Service Integration(1), NASA Earthdata CMR Service (MOD10A1)(1), NOAA NCEI Temperature Anomaly Service(1), NSIDC Sea Ice Index Service(1) | Files: `backend/docs/API_VERIFICATION_REPORT.md`
- **C41 — Nested Thread Comment Serializer** (4 nodes): Top: CommentSerializer(5), .get_comments()(2), Meta(1), .get_replies()(1) | Files: `backend/community/serializers.py`
- **C42 — QA Testing & Build Report** (4 nodes): Top: Frontend SPA HTML Entrypoint (/src/main.jsx)(2), Frontend Vite Production Build Verification (2,897 Modules)(2), Automated Testing & QA Report(2), Django Backend Test Suite (7 Tests Passed)(1) | Files: `backend/docs/TESTING_REPORT.md, frontend/index.html`
- **C43 — Events Admin Registrations** (4 nodes): Top: events/admin.py(6), EventAdmin(2), RegistrationAdmin(2), register(2) | Files: `backend/events/admin.py`
- **C44 — Vercel SPA Rewrite Config** (2 nodes): Top: vercel.json(1), rewrites(1) | Files: `frontend/vercel.json`
- **C45 — Accounts Migrations Package** (1 nodes): Top: accounts/migrations/__init__.py(0) | Files: `backend/accounts/migrations/__init__.py`
- **C46 — Climate Migrations Package** (1 nodes): Top: climate/migrations/__init__.py(0) | Files: `backend/climate/migrations/__init__.py`
- **C47 — Community Migrations Package** (1 nodes): Top: community/migrations/__init__.py(0) | Files: `backend/community/migrations/__init__.py`
- **C48 — Core Migrations Package** (1 nodes): Top: core/migrations/__init__.py(0) | Files: `backend/core/migrations/__init__.py`
- **C49 — Events Migrations Package** (1 nodes): Top: events/migrations/__init__.py(0) | Files: `backend/events/migrations/__init__.py`
- **C50 — Learning Migrations Package** (1 nodes): Top: learning/migrations/__init__.py(0) | Files: `backend/learning/migrations/__init__.py`
- **C51 — Media Migrations Package** (1 nodes): Top: media_center/migrations/__init__.py(0) | Files: `backend/media_center/migrations/__init__.py`
- **C52 — Observatory Migrations Package** (1 nodes): Top: observatory/migrations/__init__.py(0) | Files: `backend/observatory/migrations/__init__.py`
- **C53 — Project Config Package** (1 nodes): Top: polarsphere/__init__.py(0) | Files: `backend/polarsphere/__init__.py`
- **C54 — Research Migrations Package** (1 nodes): Top: research/migrations/__init__.py(0) | Files: `backend/research/migrations/__init__.py`
- **C55 — Favicon SVG Asset** (1 nodes): Top: Frontend Favicon SVG (48x46 purple/cyan glowing lightning bolt icon)(0) | Files: `frontend/public/favicon.svg`
- **C56 — React Logo SVG Asset** (1 nodes): Top: React Logo SVG Asset (react.svg)(0) | Files: `frontend/src/assets/react.svg`
- **C57 — Vite Logo SVG Asset** (1 nodes): Top: Vite Logo SVG (vite.svg)(0) | Files: `frontend/src/assets/vite.svg`

## 5. Complete Source File -> Symbol Map (AST & Semantic)
- `README.md`: 3D WebGL Admin Mission Control, Climate Data Lab (CSV/XLSX/NetCDF Analysis), Country Climate Outlook & Polar Signals, Django 6.1 + DRF Backend API, External Climate Providers (NASA, NOAA, NSIDC, Copernicus), Neon PostgreSQL Production Database, PolarSphere Platform, Protected Lab Media Access Control, React 19 + Vite SPA Frontend, Session/CSRF, RBAC & Argon2id Security Controls
- `backend/accounts/__init__.py`: accounts/__init__.py
- `backend/accounts/admin.py`: UserAdmin, accounts/admin.py
- `backend/accounts/admin_api.py`: admin_api(), admin_api.py
- `backend/accounts/api_views.py`: Issues and returns a CSRF token for separate-origin React dev & production…, Returns live database-backed activity and latest published updates for the user…, _serialize_auth_user(), accounts/api_views.py, api_csrf(), api_login(), api_logout(), api_me(), api_register(), api_update_profile(), api_user_dashboard()
- `backend/accounts/apps.py`: AccountsConfig, accounts/apps.py
- `backend/accounts/authentication.py`: .authenticate(), Authenticates Bearer HS256 JWT tokens ahead of Django SessionAuthentication so…, Issues a standard HS256 JWT bound to the authenticated user and…, SignedSessionTokenAuthentication, Validates an HS256 JWT (or legacy TimestampSigner token) and returns the active…, Verifies HS256 JWT signature and expiration; returns claims dict or None., _b64url_decode(), _b64url_encode(), _jwt_secret(), authentication.py, issue_auth_token(), verify_auth_token(), verify_jwt_claims()
- `backend/accounts/migrations/0001_initial.py`: Migration, accounts/migrations/0001_initial.py
- `backend/accounts/migrations/__init__.py`: accounts/migrations/__init__.py
- `backend/accounts/models.py`: .__str__(), User, accounts/models.py
- `backend/accounts/serializers.py`: .create(), .get_bookmarks_count(), .get_registrations_count(), .validate(), .validate_email(), .validate_username(), LoginSerializer, Meta, RegisterSerializer, UserProfileSerializer, UserPublicSerializer, accounts/serializers.py
- `backend/accounts/tests.py`: accounts/tests.py
- `backend/accounts/views.py`: accounts/views.py, dashboard_view(), login_view(), logout_view(), profile_view(), register_view()
- `backend/build.sh`: build.sh, build.sh script
- `backend/climate/__init__.py`: climate/__init__.py
- `backend/climate/admin.py`: ClimateDatasetAdmin, DataSourceLogAdmin, SavedClimateAnalysisAdmin, SeaIceReadingAdmin, TemperatureReadingAdmin, UserClimateUploadAdmin, climate/admin.py
- `backend/climate/api_views.py`: Forces a fresh live sync from NASA GISTEMP and refreshes cached telemetry., Summary stats for climate dashboard hero cards (cached briefly to eliminate…, _build_climate_overview(), _ensure_temperature_readings(), api_climate_overview(), api_climate_refresh(), api_data_sources(), api_sea_ice(), api_temperature(), climate/api_views.py
- `backend/climate/apps.py`: ClimateConfig, climate/apps.py
- `backend/climate/lab_outlook_api.py`: API Views for: - Module 2: Global Climate Dataset Library (/api/climate-…, _detect_format(), api_climate_dataset_detail(), api_climate_datasets(), api_lab_analyses(), api_lab_analyze(), api_lab_dataset_detail(), api_lab_datasets(), api_lab_load_sample(), api_lab_upload(), api_outlook_countries(), api_outlook_historical(), api_outlook_polar_connections(), api_outlook_projections(), api_outlook_report(), api_outlook_seasonal(), lab_outlook_api.py
- `backend/climate/migrations/0001_initial.py`: Migration, climate/migrations/0001_initial.py
- `backend/climate/migrations/0002_climatedataset_userclimateupload_and_more.py`: 0002_climatedataset_userclimateupload_and_more.py, Migration
- `backend/climate/migrations/__init__.py`: climate/migrations/__init__.py
- `backend/climate/models.py`: .__str__(), Catalogue of authentic global & polar climate datasets., ClimateDataset, DataSourceLog, Meta, Private user-uploaded climate dataset in Climate Data Lab., Saved chart & statistical analysis configuration in Climate Data Lab., SavedClimateAnalysis, SeaIceReading, TemperatureReading, UserClimateUpload, climate/models.py
- `backend/climate/serializers.py`: ClimateDatasetSerializer, ClimateOverviewSerializer, DataSourceLogSerializer, Meta, SavedClimateAnalysisSerializer, SeaIceReadingSerializer, Summary stats for the climate dashboard hero cards., TemperatureReadingSerializer, UserClimateUploadSerializer, climate/serializers.py
- `backend/climate/services/__init__.py`: services/__init__.py
- `backend/climate/services/copernicus_service.py`: Copernicus Climate Data Store (CDS) Service Interacts with ECMWF / Copernicus…, Verify Copernicus CDS API reachability and authentication readiness., check_cds_service_status(), copernicus_service.py, get_cds_auth()
- `backend/climate/services/country_outlook_service.py`: Computes probabilistic seasonal climate outlook using Copernicus C3S / ECMWF…, Constructs country-tailored scientific Polar Climate Connections backed by real…, Country Climate Outlook & Polar Connections Service Retrieves genuine: -…, Fetches historical Copernicus ERA5 reanalysis (2000-2024 + 1991-2020 baseline…, Generates a complete downloadable scientific PDF report via fpdf2., Retrieves authentic CMIP6 0.25° (NASA NEX-GDDP-CMIP6 spatial scale) multi-model…, _ascii_safe(), _body(), _pick_papers(), _safe_mean(), _section_title(), country_outlook_service.py, generate_country_report_pdf(), get_country_historical(), get_country_meta(), get_country_polar_connections(), get_country_projections(), get_country_seasonal()
- `backend/climate/services/data_lab_service.py`: Climate Data Lab Service Parses CSV (including multi-header NSIDC & NASA…, Executes variable selection, date filtering, aggregation, unit conversion,…, Robust scientific parser handling: - NSIDC Sea Ice Index v4 CSVs (two header…, _detect_column_role(), data_lab_service.py, get_dataset_preview(), parse_climate_dataframe(), run_climate_analysis()
- `backend/climate/services/nasa_service.py`: NASA Earthdata API Service Interacts with NASA Common Metadata Repository (CMR)…, Query NASA CMR for polar cryosphere satellite collections/granules. Results are…, get_nasa_headers(), nasa_service.py, search_polar_granules()
- `backend/climate/services/noaa_service.py`: Fetches authentic annual surface temperature anomalies from NASA GISS GISTEMP…, Fetches global temperature anomaly time series from NOAA Climate at a Glance,…, NOAA & NASA GISS Climate Temperature Anomaly Service Queries surface…, Populates or updates TemperatureReading records from NASA GISS GISTEMP v4 using…, fetch_nasa_gistemp_temperature_anomalies(), fetch_noaa_global_temperature_anomalies(), noaa_service.py, sync_temperature_readings_to_db()
- `backend/climate/services/nsidc_service.py`: National Snow and Ice Data Center (NSIDC) Service Fetches official daily and…, Returns latest NSIDC validated Cryospheric indices., get_nsidc_summary(), nsidc_service.py
- `backend/climate/tests.py`: climate/tests.py
- `backend/climate/views.py`: api_sea_ice_data(), climate/views.py, climate_dashboard_view()
- `backend/community/__init__.py`: community/__init__.py
- `backend/community/admin.py`: ChoiceInline, CommentAdmin, CommunityAdmin, CommunityMembershipAdmin, PollAdmin, QuestionAdmin, ReportAdmin, ThreadAdmin, VoteAdmin, community/admin.py
- `backend/community/api_views.py`: api_ask_question(), api_communities(), api_create_comment(), api_create_thread(), api_join_community(), api_polls(), api_questions(), api_thread_detail(), api_threads(), api_vote_poll(), community/api_views.py
- `backend/community/apps.py`: CommunityConfig, community/apps.py
- `backend/community/migrations/0001_initial.py`: Migration, community/migrations/0001_initial.py
- `backend/community/migrations/0002_community_thread_community_communitymembership.py`: 0002_community_thread_community_communitymembership.py, Migration
- `backend/community/migrations/__init__.py`: community/migrations/__init__.py
- `backend/community/models.py`: .__str__(), Choice, Comment, Community, CommunityMembership, Meta, Poll, Question, Report, Thread, Vote, community/models.py
- `backend/community/serializers.py`: .get_comments(), .get_comments_count(), .get_has_voted(), .get_members_count(), .get_membership_status(), .get_pending_requests_count(), .get_percentage(), .get_replies(), .get_total_votes(), ChoiceSerializer, CommentSerializer, CommunityMembershipSerializer, CommunitySerializer, Meta, PollSerializer, QuestionSerializer, ReportSerializer, ThreadDetailSerializer, ThreadListSerializer, community/serializers.py
- `backend/community/tests.py`: community/tests.py
- `backend/community/views.py`: ask_question_view(), community/views.py, community_hub_view(), vote_poll_view()
- `backend/core/__init__.py`: core/__init__.py
- `backend/core/admin.py`: NewsItemAdmin, SubscriberAdmin, TestimonialAdmin, core/admin.py
- `backend/core/admin_api_views.py`: .has_permission(), IsAdminStaff, Restricts access strictly to authenticated Django staff or superuser accounts., _probe_http(), _unique_slug(), admin_analytics(), admin_api_views.py, admin_climate_dataset_detail(), admin_climate_datasets(), admin_communities_list_create(), admin_community_detail(), admin_community_members(), admin_content_item(), admin_content_manage(), admin_event_detail(), admin_event_registrations(), admin_events_list_create(), admin_membership_update(), admin_moderation_queue(), admin_overview() (+10 more)
- `backend/core/apps.py`: .ready(), CoreConfig, core/apps.py
- `backend/core/context_processors.py`: context_processors.py, global_context()
- `backend/core/migrations/0001_initial.py`: Migration, core/migrations/0001_initial.py
- `backend/core/migrations/0002_newsitem_is_announcement_newsitem_is_featured_and_more.py`: 0002_newsitem_is_announcement_newsitem_is_featured_and_more.py, Migration
- `backend/core/migrations/__init__.py`: core/migrations/__init__.py
- `backend/core/models.py`: .__str__(), Meta, NewsItem, Subscriber, Testimonial, core/models.py
- `backend/core/signals.py`: invalidate_climate_overview_cache(), invalidate_public_landing_cache(), signals.py
- `backend/core/tests.py`: .setUp(), .test_api_register_authenticated_access_and_logout(), .test_bearer_token_persists_session_without_cookies(), .test_climate_dashboard_loads(), .test_landing_page_loads(), .test_observatory_map_loads(), .test_paper_detail_loads(), .test_private_lab_media_protected(), .test_protected_apis_reject_anonymous_visitors(), .test_public_endpoints_accessible_anonymously(), .test_research_hub_loads(), .test_staff_admin_can_access_admin_panel_api(), .test_stations_geojson_api(), .test_user_authentication_flow(), PolarSpherePortalTests, core/tests.py
- `backend/core/views.py`: Enforces authentication & ownership on private uploaded Climate Data Lab files., Public read-only summary data for the unauthenticated PolarSphere homepage., Serves the compiled React SPA index.html when co-located, or API status if…, about_view(), api_health_ping(), api_public_landing(), api_public_news(), core/views.py, explore_view(), landing_view(), react_app_view(), serve_protected_lab_media()
- `backend/design-system/polarsphere/MASTER.md`: Chart & Polar Map Design Standards, Polar Color Palette (#102A43 Navy, #168C91 Teal, #B9E6F2 Ice Blue), PolarSphere Design System Master Specification, Typography Scale (Inter & JetBrains Mono tnum), Unslop Design Direction & Anti-Patterns
- `backend/docs/API_VERIFICATION_REPORT.md`: API Verification & Climate Data Integration Report, Copernicus CDS Service Integration, NASA Earthdata CMR Service (MOD10A1), NOAA NCEI Temperature Anomaly Service, NSIDC Sea Ice Index Service
- `backend/docs/ARCHITECTURE_RECOMMENDATIONS.md`: 27-Table Relational Domain Schema, Architecture Recommendations (Django Monolith + 10 Apps), Self-Hosted Static Vendor Assets Strategy
- `backend/docs/ARCH_RECOMMENDATIONS.md`: Arch Recommendations Specification
- `backend/docs/FINAL_IMPLEMENTATION_REPORT.md`: 15 Implemented React SPA Pages, Decoupled React 19 SPA + Django 6.1 DRF Transition, Final Implementation & Engineering Execution Report v2.0
- `backend/docs/GAP_ANALYSIS.md`: Implementation Gap Analysis (85 Features / 4 Phases)
- `backend/docs/IMPLEMENTATION_GAP_ANALYSIS.md`: Implementation Gap Analysis Matrix
- `backend/docs/PROJECT_AUDIT.md`: Django Templates vs Next.js Stack Directive, Project Audit (Pre-Implementation Evaluation)
- `backend/docs/PolarSphere_Blueprint_Simple.md`: 5 Target Audiences & Role-Based Dashboard, Explicit Scope Exclusions (No AI Assistant / Elasticsearch), PolarSphere Blueprint (Simple Version)
- `backend/docs/SECURITY.md`: File Upload Validation & Pillow Sanitization, PolarSphere Security Plan, Protected Assets, Web Threat Defenses & Community Safety
- `backend/docs/SECURITY_AUDIT.md`: Argon2id Hashing & Brute-Force Rate Limiting (SEC-004, SEC-005), CSP, XSS, IDOR, SSRF & SQLi Safeguards (SEC-007 to SEC-019), Core Security Findings (SEC-001 SECRET_KEY, SEC-002 DEBUG, SEC-003 AUTH_USER_MODEL), Proactive Security Audit (25 Findings)
- `backend/docs/SECURITY_REMEDIATION.md`: Custom Email-First User & Privacy-Default Profile Implementation, Security Remediation & Implementation Plan
- `backend/docs/SECURITY_REMEDIATION_PLAN.md`: Security Remediation Plan Copy
- `backend/docs/TECH.md`: PolarSphere Technical Guide, Same-Origin Proxy Architecture
- `backend/docs/TESTING_REPORT.md`: Automated Testing & QA Report, Django Backend Test Suite (7 Tests Passed), Frontend Vite Production Build Verification (2,897 Modules)
- `backend/docs/USER_FLOW.md`: PolarSphere User Flow Specification, Public Browsing vs Account-Gated Write Actions Flow
- `backend/events/__init__.py`: events/__init__.py
- `backend/events/admin.py`: EventAdmin, RegistrationAdmin, events/admin.py
- `backend/events/api_views.py`: api_event_detail(), api_events(), api_register_event(), events/api_views.py
- `backend/events/apps.py`: EventsConfig, events/apps.py
- `backend/events/migrations/0001_initial.py`: Migration, events/migrations/0001_initial.py
- `backend/events/migrations/0002_event_max_participants_event_meeting_url_and_more.py`: 0002_event_max_participants_event_meeting_url_and_more.py, Migration
- `backend/events/migrations/__init__.py`: events/migrations/__init__.py
- `backend/events/models.py`: .__str__(), Event, Meta, Registration, events/models.py
- `backend/events/serializers.py`: .get_is_registered(), .get_registrations_count(), EventDetailSerializer, EventListSerializer, Meta, events/serializers.py
- `backend/events/tests.py`: events/tests.py
- `backend/events/views.py`: event_detail_view(), events/views.py, events_list_view(), register_for_event()
- `backend/learning/__init__.py`: learning/__init__.py
- `backend/learning/admin.py`: AttemptAdmin, QuizAdmin, QuizQuestionInline, TopicAdmin, learning/admin.py
- `backend/learning/api_views.py`: api_quiz_questions(), api_submit_quiz(), api_topic_detail(), api_topics(), learning/api_views.py
- `backend/learning/apps.py`: LearningConfig, learning/apps.py
- `backend/learning/migrations/0001_initial.py`: Migration, learning/migrations/0001_initial.py
- `backend/learning/migrations/0002_topic_is_featured_topic_is_published.py`: 0002_topic_is_featured_topic_is_published.py, Migration
- `backend/learning/migrations/__init__.py`: learning/migrations/__init__.py
- `backend/learning/models.py`: .__str__(), Attempt, Meta, Quiz, QuizQuestion, Topic, learning/models.py
- `backend/learning/serializers.py`: .get_has_quiz(), .get_questions_count(), AttemptSerializer, Meta, QuizQuestionResultSerializer, QuizQuestionSerializer, QuizSerializer, TopicDetailSerializer, TopicListSerializer, learning/serializers.py
- `backend/learning/tests.py`: learning/tests.py
- `backend/learning/views.py`: learning/views.py, learning_hub_view(), topic_detail_view()
- `backend/manage.py`: Django's command-line utility for administrative tasks., Run administrative tasks., main(), manage.py
- `backend/media_center/__init__.py`: media_center/__init__.py
- `backend/media_center/admin.py`: PhotoAdmin, StoryAdmin, StoryDayInline, VideoAdmin, media_center/admin.py
- `backend/media_center/api_views.py`: api_photos(), api_stories(), api_story_detail(), api_videos(), media_center/api_views.py
- `backend/media_center/apps.py`: MediaCenterConfig, media_center/apps.py
- `backend/media_center/migrations/0001_initial.py`: Migration, media_center/migrations/0001_initial.py
- `backend/media_center/migrations/0002_photo_is_featured_photo_is_published_and_more.py`: 0002_photo_is_featured_photo_is_published_and_more.py, Migration
- `backend/media_center/migrations/__init__.py`: media_center/migrations/__init__.py
- `backend/media_center/models.py`: .__str__(), Meta, Photo, Story, StoryDay, Video, media_center/models.py
- `backend/media_center/serializers.py`: .get_days_count(), Meta, PhotoSerializer, StoryDaySerializer, StoryDetailSerializer, StoryListSerializer, VideoSerializer, media_center/serializers.py
- `backend/media_center/tests.py`: media_center/tests.py
- `backend/media_center/views.py`: media_center/views.py, media_center_view(), story_detail_view()
- `backend/observatory/__init__.py`: observatory/__init__.py
- `backend/observatory/admin.py`: RouteAdmin, StationAdmin, ZoneAdmin, observatory/admin.py
- `backend/observatory/api_views.py`: api_routes(), api_stations_geojson(), api_stations_list(), api_zones(), observatory/api_views.py
- `backend/observatory/apps.py`: ObservatoryConfig, observatory/apps.py
- `backend/observatory/migrations/0001_initial.py`: Migration, observatory/migrations/0001_initial.py
- `backend/observatory/migrations/__init__.py`: observatory/migrations/__init__.py
- `backend/observatory/models.py`: .__str__(), Route, Station, Zone, observatory/models.py
- `backend/observatory/serializers.py`: .to_representation(), Meta, Outputs stations in GeoJSON FeatureCollection format., RouteSerializer, StationGeoJSONSerializer, StationSerializer, ZoneSerializer, observatory/serializers.py
- `backend/observatory/tests.py`: observatory/tests.py
- `backend/observatory/views.py`: api_stations_geojson(), observatory/views.py, observatory_map_view()
- `backend/polarsphere/__init__.py`: polarsphere/__init__.py
- `backend/polarsphere/asgi.py`: ASGI config for polarsphere project. It exposes the ASGI callable as a module-…, asgi.py
- `backend/polarsphere/settings.py`: _normalize_host(), _normalize_origin(), settings.py
- `backend/polarsphere/urls.py`: urls.py
- `backend/polarsphere/wsgi.py`: WSGI config for polarsphere project. It exposes the WSGI callable as a module-…, wsgi.py
- `backend/requirements.txt`: Backend Python Requirements (Django 6.1.3, DRF 3.18.3, psycopg3), Scientific & PDF Libraries (pandas, numpy, scipy, xarray, netCDF4, fpdf2, cdsapi)
- `backend/research/__init__.py`: research/__init__.py
- `backend/research/admin.py`: BookmarkAdmin, CategoryAdmin, PaperAdmin, ResearchResourceAdmin, research/admin.py
- `backend/research/api_views.py`: api_categories(), api_paper_detail(), api_papers(), api_research_resource_categories(), api_research_resource_detail(), api_research_resources(), api_toggle_bookmark(), research/api_views.py
- `backend/research/apps.py`: ResearchConfig, research/apps.py
- `backend/research/migrations/0001_initial.py`: Migration, research/migrations/0001_initial.py
- `backend/research/migrations/0002_paper_cover_image_paper_publication_date_and_more.py`: 0002_paper_cover_image_paper_publication_date_and_more.py, Migration
- `backend/research/migrations/0003_researchresource.py`: 0003_researchresource.py, Migration
- `backend/research/migrations/__init__.py`: research/migrations/__init__.py
- `backend/research/models.py`: .__str__(), .get_keywords_list(), Bookmark, Category, Curated external scientific publications for the Polar Research Library., Meta, Paper, ResearchResource, research/models.py
- `backend/research/serializers.py`: .get_is_bookmarked(), .get_keywords_list(), .get_papers_count(), CategorySerializer, Meta, PaperDetailSerializer, PaperListSerializer, ResearchResourceSerializer, research/serializers.py
- `backend/research/tests.py`: research/tests.py
- `backend/research/views.py`: download_paper_pdf(), paper_detail_view(), research/views.py, research_hub_view(), toggle_bookmark_view()
- `backend/seed_data.py`: seed_data.py, seed_database()
- `backend/seed_scientific_libraries.py`: _fetch_crossref_abstract(), seed_climate_datasets(), seed_research_library(), seed_scientific_libraries.py
- `backend/static/js/polarsphere.js`: getCsrfToken(), initCopyCitation(), initNewsletterForm(), initStatCounters(), polarsphere.js, updateCounter()
- `backend/templates/about.html`: about.html
- `backend/templates/accounts/dashboard.html`: Route: event_detail, Route: paper_detail, accounts/dashboard.html
- `backend/templates/accounts/login.html`: accounts/login.html
- `backend/templates/accounts/register.html`: accounts/register.html
- `backend/templates/base.html`: Chart.js v4.4.7, Route: explore, base.html, css/polarsphere.css, css/tokens.css
- `backend/templates/climate/dashboard.html`: Polar Telemetry Partners (NSIDC, NASA EarthData, NOAA, Copernicus), climate/dashboard.html, mainClimateChart (Sea Ice Time Series)
- `backend/templates/community/hub.html`: Route: ask_question, Route: vote_poll, community/hub.html
- `backend/templates/events/detail.html`: Route: register_event, events/detail.html
- `backend/templates/events/list.html`: events/list.html
- `backend/templates/explore.html`: explore.html
- `backend/templates/includes/footer.html`: Route: about, includes/footer.html
- `backend/templates/includes/navbar.html`: Route: /admin/, Route: climate_dashboard, Route: community_hub, Route: events_list, Route: landing, Route: learning_hub, Route: login, Route: logout, Route: media_center, Route: observatory_map, Route: profile, Route: register, Route: research_hub, Route: user_dashboard, includes/navbar.html
- `backend/templates/landing.html`: Landing Mini Telemetry Charts (miniArcticChart, miniAntarcticChart, miniTempChart), Route: story_detail, landing.html
- `backend/templates/learning/hub.html`: Route: topic_detail, learning/hub.html
- `backend/templates/media_center/hub.html`: media_center/hub.html
- `backend/templates/observatory/map.html`: /api/stations/geojson/, Leaflet.js v1.9.4 Map Module, observatory/map.html
- `backend/templates/research/detail.html`: Route: download_paper_pdf, Route: toggle_bookmark, research/detail.html
- `backend/templates/research/hub.html`: research/hub.html
- `backend/verify_migration_counts.py`: SQLite -> Neon PostgreSQL Migration Count & Relationship Verification Script.…, collect_snapshot(), main(), verify_migration_counts.py
- `frontend/.oxlintrc.json`: $schema, .oxlintrc.json, plugins, react/only-export-components, react/rules-of-hooks, rules
- `frontend/README.md`: React + Vite Frontend Template README
- `frontend/index.html`: Frontend SPA HTML Entrypoint (/src/main.jsx)
- `frontend/package.json`: @tailwindcss/vite, @tailwindcss/vite@^4.3.5, @types/react, @types/react-dom, @types/react-dom@^19.3.0, @types/react@^19.3.0, @vitejs/plugin-react, @vitejs/plugin-react@^6.3.0, axios, axios@^1.21.1, build, dependencies, dev, devDependencies, framer-motion, framer-motion@^14.14.0, leaflet, leaflet@^1.9.4, lint, lucide-react (+26 more)
- `frontend/public/favicon.svg`: Frontend Favicon SVG (48x46 purple/cyan glowing lightning bolt icon)
- `frontend/public/icons.svg`: Frontend Public SVG Icon Sprite (icons.svg), SVG Symbol: bluesky-icon (viewBox 0 0 16 17), SVG Symbol: discord-icon (viewBox 0 0 20 19), SVG Symbol: documentation-icon (viewBox 0 0 21 20), SVG Symbol: github-icon (viewBox 0 0 19 19), SVG Symbol: social-icon (viewBox 0 0 20 20), SVG Symbol: x-icon (viewBox 0 0 19 19)
- `frontend/src/App.jsx`: App(), App.jsx
- `frontend/src/admin/AdminLayout.jsx`: ADMIN_NAV, AdminLayout(), AdminLayout.jsx
- `frontend/src/admin/components/EarthMissionGlobe.jsx`: EarthMissionGlobe(), EarthMissionGlobe.jsx, createProceduralEarthTexture(), latLonToVector3()
- `frontend/src/admin/pages/AdminAnalytics.jsx`: AdminAnalytics(), AdminAnalytics.jsx
- `frontend/src/admin/pages/AdminClimateDatasets.jsx`: AdminClimateDatasets(), AdminClimateDatasets.jsx, EMPTY_DS
- `frontend/src/admin/pages/AdminCommunities.jsx`: AdminCommunities(), AdminCommunities.jsx, EMPTY_COMM
- `frontend/src/admin/pages/AdminContent.jsx`: AdminContent(), AdminContent.jsx, TABS
- `frontend/src/admin/pages/AdminDashboard.jsx`: AdminDashboard(), AdminDashboard.jsx
- `frontend/src/admin/pages/AdminEvents.jsx`: AdminEvents(), AdminEvents.jsx, EMPTY_EVENT
- `frontend/src/admin/pages/AdminHealth.jsx`: AdminHealth(), AdminHealth.jsx, StatusBadge()
- `frontend/src/admin/pages/AdminLogin.jsx`: AdminLogin(), AdminLogin.jsx
- `frontend/src/admin/pages/AdminResearch.jsx`: AdminResearch(), AdminResearch.jsx, EMPTY_FORM
- `frontend/src/admin/pages/AdminResearchLibrary.jsx`: AdminResearchLibrary(), AdminResearchLibrary.jsx, EMPTY_FORM
- `frontend/src/admin/pages/AdminUsers.jsx`: AdminUsers(), AdminUsers.jsx
- `frontend/src/api/client.js`: API_BASE_URL, API_ORIGIN, api, clearAuthToken(), client.js, decodeJwtUser(), getAuthToken(), getCachedAuthUser(), readCookie(), resolveApiUrl(), resolveBackendUrl(), setAuthToken(), setUnauthorizedHandler()
- `frontend/src/assets/hero.png`: Bottom Isometric Rounded-Square Slab with Glossy Grain-Textured Purple Bevel, Hero Isometric Stacked Layers Graphic (wireframe top plate, dashed vertical connectors, purple-violet textured 3D beveled bottom plate), Isometric Two-Layer Exploded Stack Layout, Minimalist Monochrome Wireframe with Purple-Violet Grain-Textured 3D Accent Theme, Top Isometric Rounded-Square Wireframe Slab, Vertical Grey Dashed Alignment Lines Connecting Stacked Layers
- `frontend/src/assets/react.svg`: React Logo SVG Asset (react.svg)
- `frontend/src/assets/vite.svg`: Vite Logo SVG (vite.svg)
- `frontend/src/components/GlacialHero3D.jsx`: GlacialHero3D(), GlacialHero3D.jsx, supportsWebGL()
- `frontend/src/components/auth/AdminRoute.jsx`: AdminRoute(), AdminRoute.jsx
- `frontend/src/components/auth/AuthPromptModal.jsx`: AuthPromptModal(), AuthPromptModal.jsx
- `frontend/src/components/auth/ProtectedRoute.jsx`: ProtectedRoute(), ProtectedRoute.jsx
- `frontend/src/components/layout/Footer.jsx`: Footer(), Footer.jsx
- `frontend/src/components/layout/Layout.jsx`: Layout(), Layout.jsx
- `frontend/src/components/layout/Navbar.jsx`: NAV_ITEMS, Navbar(), Navbar.jsx
- `frontend/src/context/AuthContext.jsx`: AuthContext, AuthContext.jsx, AuthProvider(), useAuth()
- `frontend/src/main.jsx`: main.jsx
- `frontend/src/pages/ClimateDashboard.jsx`: ClimateDashboard(), ClimateDashboard.jsx
- `frontend/src/pages/ClimateDataLab.jsx`: COLORS, ClimateDataLab(), ClimateDataLab.jsx
- `frontend/src/pages/ClimateDataLibrary.jsx`: ClimateDataLibrary(), ClimateDataLibrary.jsx, TYPE_TABS
- `frontend/src/pages/Community.jsx`: Community(), Community.jsx
- `frontend/src/pages/CountryClimateOutlook.jsx`: CountryClimateOutlook(), CountryClimateOutlook.jsx, FlyToCountry()
- `frontend/src/pages/Dashboard.jsx`: Dashboard(), Dashboard.jsx
- `frontend/src/pages/EventDetail.jsx`: EventDetail(), EventDetail.jsx
- `frontend/src/pages/Events.jsx`: Events(), Events.jsx
- `frontend/src/pages/Landing.jsx`: Landing(), Landing.jsx
- `frontend/src/pages/LearningHub.jsx`: LearningHub(), LearningHub.jsx
- `frontend/src/pages/Login.jsx`: Login(), Login.jsx
- `frontend/src/pages/MediaCenter.jsx`: MediaCenter(), MediaCenter.jsx
- `frontend/src/pages/Observatory.jsx`: MapController(), Observatory(), Observatory.jsx, createStationIcon()
- `frontend/src/pages/Profile.jsx`: Profile(), Profile.jsx
- `frontend/src/pages/Register.jsx`: Register(), Register.jsx
- `frontend/src/pages/ResearchDetail.jsx`: ResearchDetail(), ResearchDetail.jsx
- `frontend/src/pages/ResearchHub.jsx`: ResearchHub(), ResearchHub.jsx
- `frontend/src/pages/ResearchLibrary.jsx`: ResearchLibrary(), ResearchLibrary.jsx, TOPIC_FILTERS
- `frontend/src/pages/TopicDetail.jsx`: TopicDetail(), TopicDetail.jsx
- `frontend/src/utils/authRedirect.js`: AUTH_EXCLUDED_PATHS, authRedirect.js, sanitizeRedirectPath()
- `frontend/vercel.json`: rewrites, vercel.json
- `frontend/vite.config.js`: vite.config.js