# Graph Report - PolarSphere  (2026-12-04)

## Corpus Check
- 217 files · ~136,548 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 2)

## Summary
- 1020 nodes · 2528 edges · 58 communities (38 shown, 20 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 275 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- React Admin UI & Globe
- Admin Control Center API
- Climate Admin & Telemetry
- Legacy Frontend JS Utilities
- Learning Academy Admin & Quizzes
- HS256 JWT & Verification
- Frontend React Dependencies
- Django Database Migrations
- User Auth & Profile API
- Climate Data Lab API
- Polar Observatory Geoportal
- Community Discussion Models
- Django App Configurations
- Research Hub & Library API
- Community Engagement API
- External Climate API Clients
- Core Landing & Media Serving
- Core Context & Integration Tests
- Country Climate Outlook Engine
- Dataset & Resource Catalogs
- Custom User Model & Admin
- Build & CLI Entrypoints
- Core News & Subscriber Models
- Scientific Events API
- Community Admin Registrations
- Project Audit & Gap Matrix
- Security Audit & Remediation
- Data Lab Scientific Parser
- PolarSphere Design System Spec
- Architecture & Stack Docs
- Community Membership Serializer
- Membership & Registration Records
- Platform Stack & Capabilities
- Public SVG Icon Sprite
- Cache Invalidation Signals
- Research Admin Registrations
- Oxlint Configuration Rules
- Hero Layered Stack Visual
- Climate Feed Verification Docs
- Nested Thread Comment Serializer
- QA Testing & Build Report
- Events Admin Registrations
- Vercel SPA Rewrite Config
- Favicon SVG Asset
- React Logo SVG Asset
- Vite Logo SVG Asset

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 39 edges
2. `react` - 38 edges
3. `Paper` - 37 edges
4. `App()` - 37 edges
5. `Event` - 34 edges
6. `api` - 29 edges
7. `User` - 25 edges
8. `react-router-dom` - 25 edges
9. `Registration` - 23 edges
10. `SeaIceReading` - 22 edges

## Surprising Connections (you probably didn't know these)
- `Decoupled React 19 SPA + Django 6.1 DRF Transition` --semantically_similar_to--> `React 19 + Vite SPA Frontend`  [INFERRED] [semantically similar]
  backend/docs/FINAL_IMPLEMENTATION_REPORT.md → README.md
- `Frontend SPA HTML Entrypoint (/src/main.jsx)` --conceptually_related_to--> `React 19 + Vite SPA Frontend`  [INFERRED]
  frontend/index.html → README.md
- `Decoupled React 19 SPA + Django 6.1 DRF Transition` --semantically_similar_to--> `Django 6.1 + DRF Backend API`  [INFERRED] [semantically similar]
  backend/docs/FINAL_IMPLEMENTATION_REPORT.md → README.md
- `API Verification & Climate Data Integration Report` --conceptually_related_to--> `External Climate Providers (NASA, NOAA, NSIDC, Copernicus)`  [INFERRED]
  backend/docs/API_VERIFICATION_REPORT.md → README.md
- `React + Vite Frontend Template README` --conceptually_related_to--> `React 19 + Vite SPA Frontend`  [INFERRED]
  frontend/README.md → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **PolarSphere Production Architecture Data Flow** — readme_react_vite_spa, readme_django_drf_backend, readme_neon_postgresql, readme_external_climate_providers [EXTRACTED 1.00]
- **Security Governance & Remediation Lifecycle** — backend_docs_security_doc, backend_docs_security_audit_doc, backend_docs_security_remediation_doc, readme_rbac_argon2_security [INFERRED 0.95]
- **Climate Analytics & Telemetry Verification Pipeline** — backend_requirements_scientific_libs, readme_climate_data_lab, readme_country_climate_outlook, backend_docs_api_verification_report_doc [INFERRED 0.95]

## Communities (58 total, 20 thin omitted)

### Community 0 - "React Admin UI & Globe"
Cohesion: 0.05
Nodes (80): ADMIN_NAV, AdminLayout(), createProceduralEarthTexture(), EarthMissionGlobe(), latLonToVector3(), AdminAnalytics(), AdminClimateDatasets(), EMPTY_DS (+72 more)

### Community 1 - "Admin Control Center API"
Cohesion: 0.07
Nodes (52): CommunityMembershipSerializer, Meta, admin_analytics(), admin_climate_dataset_detail(), admin_climate_datasets(), admin_communities_list_create(), admin_community_detail(), admin_community_members() (+44 more)

### Community 2 - "Climate Admin & Telemetry"
Cohesion: 0.08
Nodes (34): ClimateDatasetAdmin, DataSourceLogAdmin, SavedClimateAnalysisAdmin, SeaIceReadingAdmin, TemperatureReadingAdmin, UserClimateUploadAdmin, api_climate_overview(), api_climate_refresh() (+26 more)

### Community 3 - "Legacy Frontend JS Utilities"
Cohesion: 0.07
Nodes (36): getCsrfToken(), initNewsletterForm(), initStatCounters(), Route: event_detail, Route: paper_detail, Chart.js v4.4.7, css/polarsphere.css, Route: explore (+28 more)

### Community 4 - "Learning Academy Admin & Quizzes"
Cohesion: 0.10
Nodes (29): AttemptAdmin, QuizAdmin, QuizQuestionInline, TopicAdmin, api_quiz_questions(), api_submit_quiz(), api_topic_detail(), api_topics() (+21 more)

### Community 5 - "HS256 JWT & Verification"
Cohesion: 0.07
Nodes (10): _b64url_decode(), _b64url_encode(), issue_auth_token(), _jwt_secret(), SignedSessionTokenAuthentication, verify_auth_token(), verify_jwt_claims(), PolarSpherePortalTests (+2 more)

### Community 6 - "Frontend React Dependencies"
Cohesion: 0.06
Nodes (39): dependencies, axios@^1.21.1, framer-motion@^14.14.0, leaflet@^1.9.4, lucide-react@^1.83.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0 (+31 more)

### Community 7 - "Django Database Migrations"
Cohesion: 0.06
Nodes (17): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+9 more)

### Community 8 - "User Auth & Profile API"
Cohesion: 0.10
Nodes (14): api_csrf(), api_login(), api_logout(), api_me(), api_register(), api_update_profile(), api_user_dashboard(), _serialize_auth_user() (+6 more)

### Community 9 - "Climate Data Lab API"
Cohesion: 0.14
Nodes (24): api_climate_dataset_detail(), api_climate_datasets(), api_lab_analyses(), api_lab_analyze(), api_lab_dataset_detail(), api_lab_datasets(), api_lab_load_sample(), api_lab_upload() (+16 more)

### Community 10 - "Polar Observatory Geoportal"
Cohesion: 0.13
Nodes (19): RouteAdmin, StationAdmin, ZoneAdmin, api_routes(), api_stations_geojson(), api_stations_list(), api_zones(), Route (+11 more)

### Community 11 - "Community Discussion Models"
Cohesion: 0.13
Nodes (19): Choice, Comment, Meta, Poll, Question, Meta, Report, Thread (+11 more)

### Community 12 - "Django App Configurations"
Cohesion: 0.07
Nodes (9): AccountsConfig, ClimateConfig, CommunityConfig, CoreConfig, EventsConfig, LearningConfig, MediaCenterConfig, ObservatoryConfig (+1 more)

### Community 13 - "Research Hub & Library API"
Cohesion: 0.15
Nodes (17): api_categories(), api_paper_detail(), api_papers(), api_research_resource_categories(), api_research_resource_detail(), api_research_resources(), api_toggle_bookmark(), Bookmark (+9 more)

### Community 14 - "Community Engagement API"
Cohesion: 0.17
Nodes (18): api_ask_question(), api_communities(), api_create_comment(), api_create_thread(), api_join_community(), api_polls(), api_questions(), api_thread_detail() (+10 more)

### Community 15 - "External Climate API Clients"
Cohesion: 0.13
Nodes (5): check_cds_service_status(), get_cds_auth(), get_nasa_headers(), search_polar_granules(), get_nsidc_summary()

### Community 16 - "Core Landing & Media Serving"
Cohesion: 0.14
Nodes (11): api_health_ping(), api_public_landing(), api_public_news(), explore_view(), landing_view(), react_app_view(), Event, Meta (+3 more)

### Community 17 - "Core Context & Integration Tests"
Cohesion: 0.16
Nodes (10): admin_api(), global_context(), Category, Meta, Paper, Meta, download_paper_pdf(), paper_detail_view() (+2 more)

### Community 18 - "Country Climate Outlook Engine"
Cohesion: 0.19
Nodes (10): _ascii_safe(), generate_country_report_pdf(), _body(), _section_title(), get_country_historical(), get_country_meta(), get_country_polar_connections(), get_country_projections() (+2 more)

### Community 19 - "Dataset & Resource Catalogs"
Cohesion: 0.16
Nodes (7): ClimateDataset, Meta, ResearchResource, Meta, _fetch_crossref_abstract(), seed_climate_datasets(), seed_research_library()

### Community 20 - "Custom User Model & Admin"
Cohesion: 0.20
Nodes (6): UserAdmin, User, dashboard_view(), login_view(), profile_view(), register_view()

### Community 22 - "Core News & Subscriber Models"
Cohesion: 0.21
Nodes (8): NewsItemAdmin, SubscriberAdmin, TestimonialAdmin, NewsItem, Meta, Subscriber, Testimonial, Meta

### Community 23 - "Scientific Events API"
Cohesion: 0.23
Nodes (7): api_event_detail(), api_events(), api_register_event(), EventDetailSerializer, Meta, EventListSerializer, Meta

### Community 25 - "Community Admin Registrations"
Cohesion: 0.31
Nodes (9): ChoiceInline, CommentAdmin, CommunityAdmin, CommunityMembershipAdmin, PollAdmin, QuestionAdmin, ReportAdmin, ThreadAdmin (+1 more)

### Community 26 - "Project Audit & Gap Matrix"
Cohesion: 0.22
Nodes (8): Implementation Gap Analysis (85 Features / 4 Phases), Implementation Gap Analysis Matrix, 5 Target Audiences & Role-Based Dashboard, PolarSphere Blueprint (Simple Version), Project Audit (Pre-Implementation Evaluation), PolarSphere Technical Guide, PolarSphere User Flow Specification, Public Browsing vs Account-Gated Write Actions Flow

### Community 27 - "Security Audit & Remediation"
Cohesion: 0.20
Nodes (10): Argon2id Hashing & Brute-Force Rate Limiting (SEC-004, SEC-005), CSP, XSS, IDOR, SSRF & SQLi Safeguards (SEC-007 to SEC-019), Proactive Security Audit (25 Findings), Core Security Findings (SEC-001 SECRET_KEY, SEC-002 DEBUG, SEC-003 AUTH_USER_MODEL), PolarSphere Security Plan, Protected Assets, Web Threat Defenses & Community Safety, Custom Email-First User & Privacy-Default Profile Implementation, Security Remediation & Implementation Plan (+2 more)

### Community 29 - "Data Lab Scientific Parser"
Cohesion: 0.33
Nodes (3): _detect_column_role(), parse_climate_dataframe(), run_climate_analysis()

### Community 30 - "PolarSphere Design System Spec"
Cohesion: 0.22
Nodes (7): Chart & Polar Map Design Standards, Polar Color Palette (#102A43 Navy, #168C91 Teal, #B9E6F2 Ice Blue), PolarSphere Design System Master Specification, Typography Scale (Inter & JetBrains Mono tnum), Arch Recommendations Specification, 27-Table Relational Domain Schema, Architecture Recommendations (Django Monolith + 10 Apps)

### Community 31 - "Architecture & Stack Docs"
Cohesion: 0.25
Nodes (9): 15 Implemented React SPA Pages, Final Implementation & Engineering Execution Report v2.0, Decoupled React 19 SPA + Django 6.1 DRF Transition, React + Vite Frontend Template README, Django 6.1 + DRF Backend API, External Climate Providers (NASA, NOAA, NSIDC, Copernicus), Neon PostgreSQL Production Database, Session/CSRF, RBAC & Argon2id Security Controls (+1 more)

### Community 32 - "Community Membership Serializer"
Cohesion: 0.25
Nodes (4): Community, Meta, CommunitySerializer, Meta

### Community 33 - "Membership & Registration Records"
Cohesion: 0.29
Nodes (5): CommunityMembership, Meta, Registration, Meta, collect_snapshot()

### Community 34 - "Platform Stack & Capabilities"
Cohesion: 0.33
Nodes (6): Backend Python Requirements (Django 6.1.3, DRF 3.18.3, psycopg3), Scientific & PDF Libraries (pandas, numpy, scipy, xarray, netCDF4, fpdf2, cdsapi), 3D WebGL Admin Mission Control, Climate Data Lab (CSV/XLSX/NetCDF Analysis), Country Climate Outlook & Polar Signals, PolarSphere Platform

### Community 35 - "Public SVG Icon Sprite"
Cohesion: 0.29
Nodes (7): SVG Symbol: bluesky-icon (viewBox 0 0 16 17), SVG Symbol: discord-icon (viewBox 0 0 20 19), SVG Symbol: documentation-icon (viewBox 0 0 21 20), SVG Symbol: github-icon (viewBox 0 0 19 19), SVG Symbol: social-icon (viewBox 0 0 20 20), Frontend Public SVG Icon Sprite (icons.svg), SVG Symbol: x-icon (viewBox 0 0 19 19)

### Community 37 - "Research Admin Registrations"
Cohesion: 0.53
Nodes (4): BookmarkAdmin, CategoryAdmin, PaperAdmin, ResearchResourceAdmin

### Community 38 - "Oxlint Configuration Rules"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 39 - "Hero Layered Stack Visual"
Cohesion: 0.33
Nodes (6): Vertical Grey Dashed Alignment Lines Connecting Stacked Layers, Isometric Two-Layer Exploded Stack Layout, Bottom Isometric Rounded-Square Slab with Glossy Grain-Textured Purple Bevel, Minimalist Monochrome Wireframe with Purple-Violet Grain-Textured 3D Accent Theme, Hero Isometric Stacked Layers Graphic (wireframe top plate, dashed vertical connectors, purple-violet textured 3D beveled bottom plate), Top Isometric Rounded-Square Wireframe Slab

### Community 40 - "Climate Feed Verification Docs"
Cohesion: 0.40
Nodes (5): Copernicus CDS Service Integration, API Verification & Climate Data Integration Report, NASA Earthdata CMR Service (MOD10A1), NOAA NCEI Temperature Anomaly Service, NSIDC Sea Ice Index Service

### Community 42 - "QA Testing & Build Report"
Cohesion: 0.50
Nodes (4): Django Backend Test Suite (7 Tests Passed), Automated Testing & QA Report, Frontend Vite Production Build Verification (2,897 Modules), Frontend SPA HTML Entrypoint (/src/main.jsx)

## Knowledge Gaps
- **42 isolated node(s):** `Neon PostgreSQL Production Database`, `3D WebGL Admin Mission Control`, `Polar Color Palette (#102A43 Navy, #168C91 Teal, #B9E6F2 Ice Blue)`, `Typography Scale (Inter & JetBrains Mono tnum)`, `Chart & Polar Map Design Standards` (+37 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 356 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Paper` connect `Core Context & Integration Tests` to `Admin Control Center API`, `Climate Admin & Telemetry`, `Cache Invalidation Signals`, `HS256 JWT & Verification`, `Research Admin Registrations`, `Learning Academy Admin & Quizzes`, `User Auth & Profile API`, `Community Discussion Models`, `Research Hub & Library API`, `Core Landing & Media Serving`, `Core News & Subscriber Models`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `Paper` (e.g. with `admin_api()` and `api_user_dashboard()`) actually correct?**
  _`Paper` has 20 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Neon PostgreSQL Production Database`, `3D WebGL Admin Mission Control`, `Polar Color Palette (#102A43 Navy, #168C91 Teal, #B9E6F2 Ice Blue)` to the rest of the system?**
  _42 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `React Admin UI & Globe` be split into smaller, more focused modules?**
  _Cohesion score 0.05447619047619048 - nodes in this community are weakly interconnected._
- **Why does `PolarSpherePortalTests` connect `HS256 JWT & Verification` to `Core Context & Integration Tests`, `Polar Observatory Geoportal`, `Custom User Model & Admin`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Are the 18 inferred relationships involving `Event` (e.g. with `admin_api()` and `api_user_dashboard()`) actually correct?**
  _`Event` has 18 INFERRED edges - model-reasoned connections that need verification._
- **Should `Admin Control Center API` be split into smaller, more focused modules?**
  _Cohesion score 0.07034431691965938 - nodes in this community are weakly interconnected._