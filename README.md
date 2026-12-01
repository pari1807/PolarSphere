# PolarSphere — Integrated Polar Science Outreach, Climate Intelligence & Research Repository

PolarSphere is a full-stack scientific outreach, research dissemination, and climate analytics web application focused on Earth's cryosphere (Arctic and Antarctic systems). It unites live satellite telemetry, peer-reviewed research repositories, an interactive Climate Data Lab for multi-format scientific datasets, Country Climate Outlooks connecting polar drivers to regional impacts, polar station mapping, scientific communities, educational modules, and an isolated 3D Administrator Mission Control portal.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Complete Feature Documentation](#3-complete-feature-documentation)
4. [User & System Flow Diagrams](#4-user--system-flow-diagrams)
5. [Database Schema & Entity-Relationship (ER) Diagrams](#5-database-schema--entity-relationship-er-diagrams)
6. [Complete REST API Documentation](#6-complete-rest-api-documentation)
7. [Technology Stack](#7-technology-stack)
8. [Directory Structure](#8-directory-structure)
9. [Local Development Setup](#9-local-development-setup)
10. [Neon PostgreSQL Setup & SQLite Migration Workflow](#10-neon-postgresql-setup--sqlite-migration-workflow)
11. [Backup, Restore & Verification Procedures](#11-backup-restore--verification-procedures)
12. [Media & File Storage Architecture](#12-media--file-storage-architecture)
13. [Production Deployment (Render & Vercel)](#13-production-deployment-render--vercel)
14. [Security Model, Known Limitations & Roadmap](#14-security-model-known-limitations--roadmap)

---

## 1. Project Overview

### What Problem PolarSphere Solves
Polar climate science data is traditionally fragmented across specialized repositories (NSIDC sea-ice indices, NASA Earthdata/GISTEMP, Copernicus CDS ERA5/C3S, NOAA climate archives, and academic journals). Students, policymakers, educators, and interdisciplinary researchers often lack a unified platform where live cryosphere indicators, curated literature, downloadable global datasets, self-service CSV/XLSX/NetCDF analysis tools, and local climate outlooks can be explored together.

### Objectives & Target Audience
- **Polar Researchers & Climate Analysts:** Upload CSV/XLSX/NetCDF datasets to inspect metadata, aggregate time series, compute anomalies and linear trends, export figures/results, and collaborate in communities.
- **Students & Educators:** Access beginner-to-expert research summaries, interactive learning modules with mastery quizzes, and curated open-access journals.
- **Policymakers & Citizens:** Understand how Arctic amplification and Antarctic ice-sheet mass loss connect to regional temperatures, sea-level rise, monsoon shifts, and extreme weather via downloadable national climate outlook PDF briefs.
- **Platform Administrators:** Operate a dedicated Mission Control workspace to manage users, publications, climate datasets, communities, events, media bulletins, and service health without altering the public portal.

### Deployment Target Architecture

| Layer | Technology | Hosting |
|---|---|---|
| Frontend SPA | React 19 + Vite + Tailwind CSS + Three.js + Recharts + Leaflet | Vercel |
| Backend REST API | Python + Django 6.1 + Django REST Framework + Gunicorn | Render |
| Production Database | PostgreSQL (via `django.db.backends.postgresql` + `psycopg` 3) | Neon |
| Local Database | SQLite (`backend/db.sqlite3`) | Local filesystem |
| Database Access | Django ORM (Backend only — React never connects directly to DB) | Render / Local |
| Media & Uploads | `FileSystemStorage` locally; configurable persistent storage in prod | Configurable |

---

## 2. System Architecture

All browser traffic communicates exclusively with Django REST endpoints over HTTPS (`VITE_API_BASE_URL`) using session cookies and explicit CSRF validation. PostgreSQL credentials and climate provider keys (`NASA_EARTHDATA_TOKEN`, `COPERNICUS_CDS_KEY`) remain strictly server-side on Django.

```mermaid
flowchart TB
    subgraph Browser["Client Browser (Vercel CDN / Localhost:5173)"]
        UI["React 19 + Vite SPA"]
        Router["React Router v7 + ProtectedRoute / AdminRoute"]
        APIClient["Centralized Axios Client (api/client.js + CSRF)"]
    end

    subgraph Backend["Django 6.1 Application Server (Render / 127.0.0.1:8000)"]
        Middleware["Security + WhiteNoise + CORS + Session + CSRF"]
        DRF["Django REST Framework APIs"]
        Perms["Auth & RBAC Guards (IsAuthenticated / IsAdminStaff)"]
        LabSvc["Data Lab Service (pandas, numpy, scipy, xarray, netCDF4)"]
        OutlookSvc["Country Outlook Service (ERA5 / C3S / CMIP6 / fpdf2)"]
        ExtSvc["Climate Provider Services (NASA / NOAA / NSIDC / CDS)"]
        ORM["Django ORM"]
    end

    subgraph Storage["Data & External Providers"]
        PG[("Neon PostgreSQL (Production) / SQLite (Local)")]
        Media[("Media Storage (PDFs, Images, Protected Lab Uploads)")]
        ExtAPIs["NASA CMR & GISTEMP / NOAA / NSIDC / Copernicus ERA5 & CDS"]
    end

    UI --> Router --> APIClient
    APIClient -- "HTTPS JSON + Cookies + X-CSRFToken" --> Middleware
    Middleware --> DRF --> Perms
    Perms --> LabSvc
    Perms --> OutlookSvc
    Perms --> ExtSvc
    LabSvc --> ORM
    DRF --> ORM
    ORM -- "SSL psycopg3 (DATABASE_URL)" --> PG
    LabSvc --> Media
    DRF --> Media
    ExtSvc --> ExtAPIs
    OutlookSvc --> ExtAPIs
```

---

## 3. Complete Feature Documentation

### A. Public & Member Portal (`frontend/src/pages/`)

| Feature & Route | Status | Role | Interaction & Implementation |
|---|---|---|---|
| **Public Homepage** (`/`) | Fully Implemented | Visitor & Member | Live telemetry ticker, global/polar KPI cards, dual-pole Arctic vs Antarctic explorer, latest research/events/communities spotlights. React: [`Landing.jsx`](frontend/src/pages/Landing.jsx). API: `GET /api/climate/overview/`, `GET /api/public/landing/`. Models: `SeaIceReading`, `TemperatureReading`, `Paper`, `Event`, `Community`, `Station`, `NewsItem`. |
| **Auth Gate & Redirects** (`/login`, `/register`) | Fully Implemented | Visitor | Visitors browsing `/` see all navigation tabs; clicking a protected feature displays `AuthPromptModal` ("Unlock the PolarSphere experience") preserving intended route via `sanitizeRedirectPath`. API: `/api/auth/csrf/`, `/api/auth/login/`, `/api/auth/register/`, `/api/auth/me/`. Model: `accounts.User`. |
| **Polar Research Library** (`/research-library`) | Fully Implemented (Auth-gated) | Member | Curated external polar science publications (7 seeded real papers from Nature, Springer, JMSJ, etc.) filterable by region, topic, and keyword, with verified DOI/PDF links. React: [`ResearchLibrary.jsx`](frontend/src/pages/ResearchLibrary.jsx). API: `GET /api/research-resources/`. Model: `research.ResearchResource`. |
| **Knowledge Hub Papers** (`/research`, `/research/:id`) | Fully Implemented (Auth-gated) | Member | Browse internal portal papers by category/reading level/search, increment views, download manuscript PDFs, and bookmark papers. React: [`ResearchHub.jsx`](frontend/src/pages/ResearchHub.jsx), [`ResearchDetail.jsx`](frontend/src/pages/ResearchDetail.jsx). API: `/api/research/papers/`, `/bookmark/`. Models: `Paper`, `Category`, `Bookmark`. |
| **Climate Data Library** (`/climate-data-library`) | Fully Implemented (Auth-gated) | Member | Searchable catalog of 7 authentic global/polar datasets (NSIDC v4, NASA GISTEMP v4, NASA MERRA-2, Copernicus ERA5, Copernicus C3S SEAS5, NASA CMIP6 NEX-GDDP, HadCRUT5) categorized by Observation, Reanalysis, Seasonal Forecast, and Projection. React: [`ClimateDataLibrary.jsx`](frontend/src/pages/ClimateDataLibrary.jsx). API: `/api/climate-datasets/`. Model: `ClimateDataset`. |
| **Climate Data Lab** (`/climate-data-lab`) | Fully Implemented (Auth-gated) | Member | Private workspace to upload CSV, XLSX, or NetCDF (`.nc`) up to 25 MB or import NSIDC/NASA samples. Parses headers cleanly, configures aggregation, anomalies, unit conversions, Recharts line/bar/area/scatter charts, linear trends, and persists `SavedClimateAnalysis` snapshots. React: [`ClimateDataLab.jsx`](frontend/src/pages/ClimateDataLab.jsx). API: `/api/climate-lab/*`. Models: `UserClimateUpload`, `SavedClimateAnalysis`. |
| **Country Climate Outlook & Polar Signals** (`/country-climate-outlook`) | Partially External-API Dependent (Auth-gated) | Member | National & sub-regional climate synthesis for 33 nations across Historical Reanalysis (ERA5/Open-Meteo), Seasonal Forecast (C3S/ECMWF SEAS5), Long-Term Projections (CMIP6 scenarios SSP1-2.6/SSP2-4.5/SSP5-8.5), Polar Connections linked to `ResearchResource`, Leaflet map, and `fpdf2` PDF reports. Direct CDS live downloads depend on configured `COPERNICUS_CDS_KEY`. React: [`CountryClimateOutlook.jsx`](frontend/src/pages/CountryClimateOutlook.jsx). API: `/api/climate-outlook/*`. Service: `country_outlook_service.py`. |
| **Climate Intelligence Dashboard** (`/climate`) | Fully Implemented (Auth-gated) | Member | Interactive Arctic/Antarctic sea-ice extent charts, global/polar temperature anomaly series (NASA GISTEMP v4), and live data-source status logs. React: [`ClimateDashboard.jsx`](frontend/src/pages/ClimateDashboard.jsx). API: `/api/climate/*`. Models: `SeaIceReading`, `TemperatureReading`, `DataSourceLog`. |
| **Polar Observatory Map** (`/observatory`) | Fully Implemented (Auth-gated) | Member | Leaflet interactive geoportal plotting Arctic/Antarctic stations, expedition routes, and protected zones via GeoJSON. React: [`Observatory.jsx`](frontend/src/pages/Observatory.jsx). API: `/api/observatory/*`. Models: `Station`, `Route`, `Zone`. |
| **Communities, Forum, Q&A & Polls** (`/community`) | Fully Implemented (Auth-gated) | Member | Join open or approval-gated polar communities, create discussion threads, comment, submit Scientist Q&A questions, and vote in active polls. React: [`Community.jsx`](frontend/src/pages/Community.jsx). API: `/api/community/*`. Models: `Community`, `CommunityMembership`, `Thread`, `Comment`, `Question`, `Poll`, `Choice`, `Vote`, `Report`. |
| **Scientific Events** (`/events`, `/events/:id`) | Fully Implemented (Auth-gated) | Member | View webinars/symposia/workshops, check capacity & deadlines, and register for attendance. React: [`Events.jsx`](frontend/src/pages/Events.jsx), [`EventDetail.jsx`](frontend/src/pages/EventDetail.jsx). API: `/api/events/*`. Models: `Event`, `Registration`. |
| **Media & Learning Academy** (`/media`, `/learning`, `/learning/:id`) | Fully Implemented (Auth-gated) | Member | Field photos, documentary videos, multi-day expedition journals, educational topics, and auto-graded quizzes (`Attempt`). React: [`MediaCenter.jsx`](frontend/src/pages/MediaCenter.jsx), [`LearningHub.jsx`](frontend/src/pages/LearningHub.jsx), [`TopicDetail.jsx`](frontend/src/pages/TopicDetail.jsx). API: `/api/media/*`, `/api/learning/*`. Models: `Photo`, `Video`, `Story`, `StoryDay`, `Topic`, `Quiz`, `QuizQuestion`, `Attempt`. |
| **User Dashboard & Profile** (`/dashboard`, `/profile`) | Fully Implemented (Auth-gated) | Member | Displays saved paper bookmarks, registered events, community memberships, latest portal bulletins, and editable user profile (`role`, `institution`, `country`, `bio`, `newsletter_subscribed`). React: [`Dashboard.jsx`](frontend/src/pages/Dashboard.jsx), [`Profile.jsx`](frontend/src/pages/Profile.jsx). API: `/api/auth/dashboard/`, `/api/auth/profile/`. |

### B. Separate Administrator Control Center (`frontend/src/admin/`)

Completely isolated from the public site layout (`AdminLayout` + `AdminRoute`), requiring both React staff checks and server-side `IsAdminStaff` (`is_staff` or `is_superuser`) validation on `/api/admin-panel/*`:

- **Mission Control Overview (`/admin/dashboard`):** Real-time 3D interactive WebGL Earth globe (`three.js` in `MissionControlGlobe.jsx`) with atmospheric shader glow, polar caps, orbital satellite paths, live observation markers, platform metrics, and recent registrations.
- **Research & Library Management (`/admin/research`, `/admin/research-library`):** Create/edit/archive `Paper` entries (PDF + cover uploads) and verify/manage `ResearchResource` catalog records (`verify` timestamp action).
- **Climate Dataset Management (`/admin/climate-datasets`):** Curate `ClimateDataset` entries displayed in the user Climate Data Library.
- **Community & Moderation (`/admin/communities`):** Create/publish communities, approve/reject `CommunityMembership` requests, moderate `Report` queue, and answer/approve Scientist Q&A (`Question`).
- **Event Management (`/admin/events`):** Schedule/publish/cancel events, manage capacities/meeting links, and inspect `Registration` attendee rosters.
- **User Management (`/admin/users`):** Toggle active status, inspect roles, and manage staff permissions cleanly.
- **Content Management (`/admin/content`):** Publish `NewsItem` announcements/bulletins, learning `Topic` modules, `Video` lectures, `Photo` gallery uploads, and `Story` expedition journals.
- **Analytics & System Health (`/admin/analytics`, `/admin/health`):** Registration growth metrics, category breakdowns, DB connectivity check, media directory status, and live external climate service probes (NASA CMR, GISTEMP, Copernicus CDS, NSIDC).

---

## 4. User & System Flow Diagrams

### A. Visitor Authentication-Gated Flow
```mermaid
flowchart TD
    A[Visitor Opens PolarSphere /] --> B[Public Landing Dashboard Renders]
    B --> C[Explore Vital Signs, Polar Contrasts & Spotlights]
    C --> D[Click Protected Feature Tab or Card]
    D --> E{Authenticated Session?}
    E -->|Yes| F[Render Requested Feature Page]
    E -->|No| G["ProtectedRoute Blocks Mount -> Show AuthPromptModal"]
    G --> H{Visitor Choice}
    H -->|Maybe Later / Close| B
    H -->|Sign In| I["/login with state.from = intendedPath"]
    H -->|Create Account| J["/register with state.from = intendedPath"]
    I --> K[Validate Credentials + Session Cookie]
    J --> K
    K --> L["sanitizeRedirectPath(intendedPath, user)"]
    L -->|Staff Admin & Admin Path| M["/admin/dashboard"]
    L -->|Valid Feature Route| F
```

### B. Registered User Workflow
```mermaid
flowchart LR
    A[Register / Sign In] --> B[User Dashboard /dashboard]
    B --> C[Browse Research Library & Save Bookmarks]
    B --> D[Browse Climate Data Library]
    B --> E[Climate Data Lab]
    E --> F[Upload CSV/XLSX/NetCDF or Load NSIDC/NASA Sample]
    F --> G[Configure Chart, Trend & Anomaly -> Save Analysis]
    B --> H[Country Climate Outlook]
    B --> I[Join Communities & Ask Scientist Q&A]
    B --> J[Register for Scientific Events]
    G & I & J --> K[Sign Out -> Session Cleared & Protected Routes Locked]
```

### C. Climate Data Lab Processing Flow
```mermaid
flowchart TD
    A[Open /climate-data-lab] --> B{Data Source}
    B -->|Upload Local File| C["POST /api/climate-lab/upload/ (<=25 MB CSV/XLSX/NC)"]
    B -->|Load Sample| D["POST /api/climate-lab/load-sample/ (NSIDC/NASA GISTEMP)"]
    C & D --> E[Django Formats & File Validation]
    E --> F["parse_climate_dataframe (pandas / xarray / netCDF4)"]
    F --> G["Save UserClimateUpload + Column Roles & Date Range"]
    G --> H[Select Chart Type, X/Y Variables, Aggregation & Anomaly Baseline]
    H --> I["POST /api/climate-lab/datasets/<id>/analyze/"]
    I --> J["run_climate_analysis -> Mean, Min/Max, Linear Slope/Trend"]
    J --> K[Render Interactive Recharts Graph + Summary Cards]
    K --> L[Export Processed CSV]
    K --> M["POST /api/climate-lab/analyses/ -> Save SavedClimateAnalysis"]
```

### D. Country Climate Outlook Flow
```mermaid
flowchart TD
    A["Open /country-climate-outlook"] --> B["Select Country or Sub-Region (33 Countries)"]
    B --> C["GET /api/climate-outlook/<iso3>/historical/ (Observations & ERA5 Reanalysis)"]
    B --> D["GET /api/climate-outlook/<iso3>/seasonal/ (C3S / ECMWF SEAS5 Probabilistic Forecast)"]
    B --> E["GET /api/climate-outlook/<iso3>/projections/?scenario=ssp585&period=2050s (CMIP6 Long-Term Projections)"]
    B --> F["GET /api/climate-outlook/<iso3>/polar-connections/ (Link to ResearchResource Records)"]
    C & D & E & F --> G[Render Interactive Maps, Recharts Projections & Data Source Badges]
    G --> H["Download Printable fpdf2 PDF Report (/api/climate-outlook/<iso3>/report/)"]
```

### E. Administrator Mission Control Flow
```mermaid
flowchart TD
    A["Navigate to /admin/login"] --> B["Submit Admin Credentials (POST /api/auth/login/)"]
    B --> C{"AdminRoute & Backend IsAdminStaff Verification"}
    C -->|Non-Staff User| D["403 Restricted Access Denied"]
    C -->|Staff / Superuser| E["/admin/dashboard (3D WebGL Mission Control)"]
    E --> F[Manage Users & Active Permissions]
    E --> G[Publish Papers & Verify Research Library]
    E --> H[Curate Climate Datasets]
    E --> I[Approve Communities / Memberships / Moderation]
    E --> J[Create Events & View Registrations]
    E --> K[Publish News, Media Photos/Videos & Learning Topics]
    F & G & H & I & J & K --> L[(Persist via Django ORM to DB)]
    L --> M[Immediately Reflected Across Member Portal]
```

### F. Production Deployment & Communication Flow
```mermaid
flowchart LR
    Git[GitHub Repository] -->|frontend/| Vercel["Vercel CDN (React SPA)"]
    Git -->|backend/| Render["Render Web Service (Gunicorn + Django)"]
    Render -->|SSL DATABASE_URL| Neon[(Neon PostgreSQL)]
    Render -->|Persistent Disk / Object Store| Media[(Media Files)]
    Vercel -- "HTTPS CORS + CSRF + Session Cookie" --> Render
    Render -- "Server-side API Keys" --> Ext[NASA / NOAA / NSIDC / Copernicus CDS]
```

---

## 5. Database Schema & Entity-Relationship (ER) Diagrams

### Schema Group 1: Users, Research Repositories & Climate Data Lab
```mermaid
erDiagram
    User {
        bigint id PK
        string username UK
        string email
        string role
        string institution
        string country
        json interests
        image profile_image
        bool is_staff
        bool is_superuser
    }
    Category {
        bigint id PK
        string name
        slug slug UK
        string icon_name
    }
    Paper {
        bigint id PK
        string title
        slug slug UK
        bigint category_id FK
        string authors
        int year
        string reading_level
        string status
        file pdf_file
        image cover_image
    }
    Bookmark {
        bigint id PK
        bigint user_id FK
        bigint paper_id FK
        datetime created_at
    }
    ResearchResource {
        bigint id PK
        string title
        slug slug UK
        string publisher
        int year
        string region
        json topics
        url article_url
        url pdf_url
        string status
    }
    ClimateDataset {
        bigint id PK
        string title
        slug slug UK
        string provider
        string dataset_type
        json variables_available
        url official_url
        bool is_active
    }
    UserClimateUpload {
        bigint id PK
        bigint user_id FK
        string title
        file file
        string file_format
        bigint file_size_bytes
        int row_count
        json columns_metadata
    }
    SavedClimateAnalysis {
        bigint id PK
        bigint user_id FK
        bigint upload_id FK
        string title
        string chart_type
        json config
        json summary_stats
    }

    Category ||--o{ Paper : categorizes
    User ||--o{ Bookmark : saves
    Paper ||--o{ Bookmark : bookmarked_in
    User ||--o{ UserClimateUpload : uploads
    User ||--o{ SavedClimateAnalysis : owns
    UserClimateUpload ||--o{ SavedClimateAnalysis : generates
```

### Schema Group 2: Telemetry, Communities, Events, Learning, Observatory & Content
```mermaid
erDiagram
    User {
        bigint id PK
        string username UK
    }
    Community {
        bigint id PK
        string name
        slug slug UK
        string membership_policy
        bool is_published
        bigint created_by_id FK
    }
    CommunityMembership {
        bigint id PK
        bigint community_id FK
        bigint user_id FK
        string role
        string status
    }
    Thread {
        bigint id PK
        string title
        slug slug UK
        bigint community_id FK
        bigint author_id FK
        bool is_pinned
        bool is_locked
    }
    Comment {
        bigint id PK
        bigint thread_id FK
        bigint author_id FK
        bigint parent_id FK
        text content
    }
    Question {
        bigint id PK
        bigint user_id FK
        bigint answered_by_id FK
        bool is_approved
    }
    Poll {
        bigint id PK
        string question
        bool is_active
    }
    Choice {
        bigint id PK
        bigint poll_id FK
        string choice_text
        int votes_count
    }
    Vote {
        bigint id PK
        bigint user_id FK
        bigint poll_id FK
        bigint choice_id FK
    }
    Event {
        bigint id PK
        string title
        slug slug UK
        string event_type
        datetime start_time
        string status
    }
    Registration {
        bigint id PK
        bigint event_id FK
        bigint user_id FK
        bool attended
    }
    Topic {
        bigint id PK
        string title
        slug slug UK
        string level
        bool is_published
    }
    Quiz {
        bigint id PK
        bigint topic_id FK
        int passing_score_percent
    }
    QuizQuestion {
        bigint id PK
        bigint quiz_id FK
        string correct_option
    }
    Attempt {
        bigint id PK
        bigint user_id FK
        bigint quiz_id FK
        float score_percent
        bool passed
    }
    Story {
        bigint id PK
        string title
        slug slug UK
    }
    StoryDay {
        bigint id PK
        bigint story_id FK
        int day_number
    }

    User ||--o{ Community : creates
    Community ||--o{ CommunityMembership : has
    User ||--o{ CommunityMembership : joins
    Community ||--o{ Thread : hosts
    User ||--o{ Thread : authors
    Thread ||--o{ Comment : contains
    Comment ||--o{ Comment : replies_to
    User ||--o{ Question : asks
    Poll ||--o{ Choice : offers
    Poll ||--o{ Vote : receives
    Choice ||--o{ Vote : selected_in
    User ||--o{ Vote : casts
    Event ||--o{ Registration : accepts
    User ||--o{ Registration : registers
    Topic ||--|| Quiz : includes
    Quiz ||--o{ QuizQuestion : asks
    Quiz ||--o{ Attempt : tracked_by
    User ||--o{ Attempt : takes
    Story ||--o{ StoryDay : chronicles
```

Additional standalone tables: `climate.SeaIceReading`, `climate.TemperatureReading`, `climate.DataSourceLog`, `observatory.Station`, `observatory.Route`, `observatory.Zone`, `media_center.Photo`, `media_center.Video`, `core.NewsItem`, `core.Subscriber`, `core.Testimonial`, and `community.Report`.

---

## 6. Complete REST API Documentation

All endpoints are served under `/api/` from [`backend/polarsphere/urls.py`](backend/polarsphere/urls.py).

### Authentication, Health & Public Homepage
| Endpoint | Method | Auth | App / Purpose |
|---|---|---|---|
| `/api/health/` | `GET` | Public | `core.views.api_health_ping` — Service health probe |
| `/api/public/landing/` | `GET` | Public | `core.views.api_public_landing` — Summary counts + homepage spotlight items |
| `/api/climate/overview/` | `GET` | Public | `climate.api_views.api_climate_overview` — Latest Arctic/Antarctic ice & temperature hero metrics |
| `/api/news/` | `GET` | Public | `core.views.api_public_news` — Published announcements/bulletins |
| `/api/auth/csrf/` | `GET` | Public | `accounts.api_views.api_csrf` — Sets CSRF cookie & returns `{"csrfToken": ...}` |
| `/api/auth/register/` | `POST` | Public | `accounts.api_views.api_register` — Registers user + establishes session |
| `/api/auth/login/` | `POST` | Public | `accounts.api_views.api_login` — Authenticates username/email + password |
| `/api/auth/logout/` | `POST` | Authenticated | `accounts.api_views.api_logout` — Destroys Django session |
| `/api/auth/me/` | `GET` | Public | `accounts.api_views.api_me` — Returns current session status + user profile |
| `/api/auth/profile/` | `PATCH` | Authenticated | `accounts.api_views.api_update_profile` — Updates user profile fields |
| `/api/auth/dashboard/` | `GET` | Authenticated | `accounts.api_views.api_user_dashboard` — User bookmarks, event registrations, memberships, news |

### Research & Polar Research Library
| Endpoint | Method | Auth | App / Purpose |
|---|---|---|---|
| `/api/research/categories/` | `GET` | Authenticated | `research` — List paper categories |
| `/api/research/papers/` | `GET` | Authenticated | `research` — Filterable published papers (`category`, `level`, `search`, `featured`) |
| `/api/research/papers/<id>/` | `GET` | Authenticated | `research` — Paper detail + view count increment |
| `/api/research/papers/<id>/bookmark/` | `POST` | Authenticated | `research` — Toggle user bookmark |
| `/api/research-resources/` | `GET` | Authenticated | `research` — External Polar Research Library (`region`, `topic`, `search`) |
| `/api/research-resources/categories/` | `GET` | Authenticated | `research` — Library topic tags |
| `/api/research-resources/<id>/` | `GET` | Authenticated | `research` — Individual external resource details |

### Climate Telemetry, Dataset Library, Data Lab & Country Outlook
| Endpoint | Method | Auth | App / Purpose |
|---|---|---|---|
| `/api/climate/sea-ice/` | `GET` | Authenticated | `climate` — Sea ice time series (`hemisphere`, `limit`) |
| `/api/climate/temperature/` | `GET` | Authenticated | `climate` — Zonal temperature anomalies (`region=global\|arctic\|antarctic`) |
| `/api/climate/sources/` | `GET` | Authenticated | `climate` — External climate feed status logs |
| `/api/climate-datasets/` | `GET` | Authenticated | `climate` — Searchable global/polar dataset library (`type`, `search`) |
| `/api/climate-datasets/<id>/` | `GET` | Authenticated | `climate` — Dataset metadata detail |
| `/api/climate-lab/upload/` | `POST` | Authenticated | `climate` — Multipart upload (`.csv`, `.xlsx`, `.nc`, max 25 MB) |
| `/api/climate-lab/load-sample/` | `POST` | Authenticated | `climate` — Import NSIDC/NASA sample directly into user workspace |
| `/api/climate-lab/datasets/` | `GET` | Authenticated | `climate` — List current user's uploaded datasets |
| `/api/climate-lab/datasets/<id>/` | `GET`, `DELETE` | Owner | `climate` — Preview rows or delete upload & file |
| `/api/climate-lab/datasets/<id>/analyze/` | `POST` | Owner | `climate` — Aggregate, compute anomaly/trend & return chart series |
| `/api/climate-lab/analyses/` | `GET`, `POST` | Authenticated | `climate` — List or save `SavedClimateAnalysis` snapshots |
| `/api/climate-outlook/countries/` | `GET` | Authenticated | `climate` — List 33 supported countries & sub-regions |
| `/api/climate-outlook/<code>/historical/` | `GET` | Authenticated | `climate` — Historical observations / ERA5 baseline (`?lat=&lon=`) |
| `/api/climate-outlook/<code>/seasonal/` | `GET` | Authenticated | `climate` — Seasonal outlook probabilities (`?lat=&lon=`) |
| `/api/climate-outlook/<code>/projections/` | `GET` | Authenticated | `climate` — CMIP6 projections (`?scenario=&period=`) |
| `/api/climate-outlook/<code>/polar-connections/` | `GET` | Authenticated | `climate` — Polar teleconnections linked to `ResearchResource` |
| `/api/climate-outlook/<code>/report/` | `GET`, `POST` | Authenticated | `climate` — Download `fpdf2` synthesized PDF brief |

### Observatory, Events, Communities, Media & Learning
| Endpoint | Method | Auth | App / Purpose |
|---|---|---|---|
| `/api/observatory/stations/geojson/` | `GET` | Authenticated | `observatory` — GeoJSON FeatureCollection of polar stations |
| `/api/observatory/stations/`, `routes/`, `zones/` | `GET` | Authenticated | `observatory` — Stations list, expedition routes & protected zones |
| `/api/events/`, `/api/events/<id>/` | `GET` | Authenticated | `events` — Published events list & detail |
| `/api/events/<id>/register/` | `POST` | Authenticated | `events` — Event registration enforcing deadline/capacity |
| `/api/community/communities/` | `GET` | Authenticated | `community` — List published scientific communities |
| `/api/community/communities/<id>/join/` | `POST` | Authenticated | `community` — Join open or request approval-required community |
| `/api/community/threads/`, `<id>/`, `create/`, `comment/` | `GET`, `POST` | Authenticated | `community` — Discussion forum threads & nested replies |
| `/api/community/questions/`, `ask/` | `GET`, `POST` | Authenticated | `community` — Approved Scientist Q&A and submissions |
| `/api/community/polls/`, `<id>/vote/` | `GET`, `POST` | Authenticated | `community` — Community polls & voting |
| `/api/media/photos/`, `videos/`, `stories/`, `stories/<id>/` | `GET` | Authenticated | `media_center` — Field photography, videos & expedition timelines |
| `/api/learning/topics/`, `<id>/`, `<id>/quiz/`, `<id>/quiz/submit/` | `GET`, `POST` | Authenticated | `learning` — Educational topics & graded quizzes |

### Protected Private Lab Media & Admin APIs
| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/media/climate_lab/<path>` | `GET` | File Owner / Staff | Serves uploaded Data Lab files only to owning user or staff |
| `/api/admin-panel/overview/` | `GET` | `IsAdminStaff` | Dashboard counts, growth series & telemetry summary |
| `/api/admin-panel/users/`, `<id>/` | `GET`, `PATCH` | `IsAdminStaff` | Manage accounts, active status, staff role |
| `/api/admin-panel/papers/`, `<id>/` | `GET`, `POST`, `PATCH`, `DELETE` | `IsAdminStaff` | Full Paper CRUD with PDF/cover upload |
| `/api/admin-panel/research-resources/`, `<id>/`, `<id>/verify/` | `GET`, `POST`, `PATCH`, `DELETE` | `IsAdminStaff` | Manage & timestamp-verify Research Library resources |
| `/api/admin-panel/climate-datasets/`, `<id>/` | `GET`, `POST`, `PATCH`, `DELETE` | `IsAdminStaff` | Manage Climate Dataset catalog |
| `/api/admin-panel/communities/`, `<id>/`, `members/`, `memberships/<id>/` | `GET`, `POST`, `PATCH`, `DELETE` | `IsAdminStaff` | Community CRUD & membership approvals |
| `/api/admin-panel/moderation/`, `reports/<id>/`, `questions/<id>/` | `GET`, `PATCH` | `IsAdminStaff` | Moderation queue & Scientist Q&A responses |
| `/api/admin-panel/events/`, `<id>/`, `<id>/registrations/` | `GET`, `POST`, `PATCH`, `DELETE` | `IsAdminStaff` | Event CRUD & registration rosters |
| `/api/admin-panel/content/<type>/`, `<id>/` | `GET`, `POST`, `PATCH`, `DELETE` | `IsAdminStaff` | Manage `news`, `topics`, `videos`, `photos`, `stories` |
| `/api/admin-panel/analytics/`, `health/` | `GET` | `IsAdminStaff` | DB/provider probes & portal analytics |

---

## 7. Technology Stack

| Layer | Libraries / Services | Origin |
|---|---|---|
| Frontend UI & Build | React `19.3`, Vite `8.4`, `@tailwindcss/vite` `4.3`, React Router `7.18` | `frontend/package.json` |
| Data Viz, 3D & Maps | `three`, `recharts`, `leaflet`, `react-leaflet`, `framer-motion`, `lucide-react` | `frontend/package.json` |
| HTTP Client | `axios` with automatic CSRF & 401/403 session interceptor | `frontend/src/api/client.js` |
| Backend Core | Django `6.1.3`, `djangorestframework`, `django-cors-headers`, `argon2-cffi` | `backend/requirements.txt` |
| PostgreSQL & Server | `psycopg[binary]` (`psycopg3`), `dj-database-url`, `whitenoise`, `gunicorn`, `python-dotenv` | `backend/requirements.txt` |
| Scientific & PDF | `pandas`, `numpy`, `scipy`, `openpyxl`, `xarray`, `netCDF4`, `fpdf2`, `cdsapi`, `Pillow`, `requests` | `backend/requirements.txt` |

---

## 8. Directory Structure

```text
PolarSphere/
├── backend/
│   ├── accounts/              # Custom User model (Argon2id), CSRF/Auth & Dashboard APIs
│   ├── climate/               # Telemetry, Dataset Library, Data Lab & Country Outlook + services/
│   ├── community/             # Communities, Memberships, Forum, Scientist Q&A, Polls
│   ├── core/                  # Public Landing/Health, Protected Lab Media & Admin Control APIs
│   ├── events/                # Scientific Events & Registrations
│   ├── learning/              # Educational Topics & Graded Quizzes
│   ├── media_center/          # Photography, Videos & Expedition Stories
│   ├── observatory/           # Polar Stations, Expedition Routes & Zones
│   ├── research/              # Research Hub Papers, Bookmarks & External Research Library
│   ├── polarsphere/           # settings.py, urls.py, wsgi.py, asgi.py
│   ├── docs/                  # Internal implementation & security audit notes
│   ├── media/                 # Uploaded research PDFs, images & climate_lab files
│   ├── static/ & staticfiles/ # Django static assets & WhiteNoise collection output
│   ├── templates/             # Legacy fallback & Django admin templates
│   ├── build.sh               # Render build script
│   ├── manage.py
│   ├── Procfile               # gunicorn polarsphere.wsgi:application
│   ├── requirements.txt
│   ├── verify_migration_counts.py
│   ├── .env                   # Private backend environment variables (gitignored)
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── admin/             # Isolated Admin Mission Control pages & 3D WebGL Globe
│   │   ├── api/               # Centralized Axios client (VITE_API_BASE_URL + CSRF)
│   │   ├── components/        # Layout, Navbar, Footer, ProtectedRoute, AuthPromptModal, AdminRoute
│   │   ├── context/           # AuthContext
│   │   ├── pages/             # Public landing + member scientific modules
│   │   ├── utils/             # authRedirect.js open-redirect/loop validator
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env                   # Local VITE_API_BASE_URL (gitignored)
│   ├── .env.example
│   ├── vercel.json            # SPA deep-link rewrite rules
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 9. Local Development Setup

### Prerequisites
- Python `3.12+` (tested locally on Python `3.14.7`) and `pip`
- Node.js `20+` and `npm`

### Option A: Standard Two-Server Local Development (Recommended)
1. **Backend (`backend/`):**
   ```powershell
   cd backend
   pip install -r requirements.txt
   copy .env.example .env   # Skip if backend/.env already exists with your keys
   python manage.py check
   python manage.py migrate
   python manage.py runserver 127.0.0.1:8000
   ```
   - API health: `http://127.0.0.1:8000/api/health/`
   - Django admin: `http://127.0.0.1:8000/admin/`

2. **Frontend (`frontend/`):**
   ```powershell
   cd frontend
   npm install
   copy .env.example .env   # Ensure VITE_API_BASE_URL=http://127.0.0.1:8000
   npm run dev
   ```
   - Portal: `http://localhost:5173/`
   - Admin Control Center: `http://localhost:5173/admin/dashboard`

### Option B: Single Django Server Mode (Pre-built SPA)
Running `npm run build` in `frontend/` compiles `frontend/dist/`. Running `python manage.py runserver 127.0.0.1:8000` in `backend/` then serves both the React SPA and API at `http://127.0.0.1:8000/`.

---

## 10. Neon PostgreSQL Setup & SQLite Migration Workflow

> **Important:** Production database fallback to SQLite is disabled when `DEBUG=False` or `DJANGO_ENV=production`. Setting an invalid or missing `DATABASE_URL` raises `ImproperlyConfigured` immediately.

### Step 1 — Create Neon PostgreSQL Project
1. Create a free/pro project in [Neon](https://neon.tech/) (e.g. database `polarsphere`).
2. Copy the pooled or direct PostgreSQL connection string:
   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@YOUR-NEON-HOST.neon.tech/polarsphere?sslmode=require
   ```

### Step 2 — Safe SQLite-to-PostgreSQL Migration Procedure
**Never delete `backend/db.sqlite3` before PostgreSQL verification passes.** Perform these steps from `backend/`:

1. **Back up SQLite & record baseline counts:**
   ```powershell
   mkdir backups -Force
   copy db.sqlite3 backups\db.sqlite3.pre_pg_migration.bak
   python manage.py showmigrations
   python verify_migration_counts.py --export backups\sqlite_counts.json
   ```
2. **Export SQLite data safely** (excluding auto-regenerated `contenttypes` and `auth.permission` rows so target migrations do not clash):
   ```powershell
   python -Xutf8 manage.py dumpdata --natural-foreign --natural-primary --exclude contenttypes --exclude auth.permission --indent 2 -o backups\polarsphere_sqlite_dump.json
   ```
3. **Switch shell `DATABASE_URL` temporarily to Neon and create schema via Django migrations:**
   ```powershell
   $env:DATABASE_URL="postgresql://USER:PASSWORD@YOUR-NEON-HOST.neon.tech/polarsphere?sslmode=require"
   python manage.py migrate
   ```
4. **Load SQLite records into Neon PostgreSQL** (preserving primary keys, user/admin password hashes, foreign keys, and relationships):
   ```powershell
   python manage.py loaddata backups\polarsphere_sqlite_dump.json
   ```
5. **Compare record counts & relationship integrity:**
   ```powershell
   python verify_migration_counts.py --compare backups\sqlite_counts.json
   ```
6. **Reset PostgreSQL primary key sequences** (`sqlsequencereset`) if needed after manual fixture loads.
7. **Transfer uploaded files (`backend/media/`) separately:** PostgreSQL stores database rows (`FileField` paths) only—not the binary files themselves. Upload/sync `backend/media/` contents to your persistent disk or cloud bucket.

---

## 11. Backup, Restore & Verification Procedures

- **SQLite Backup (Local):** Copy `backend/db.sqlite3` when no write transaction is active (e.g. `copy backend\db.sqlite3 backend\backups\db.sqlite3.$(Get-Date -Format yyyyMMdd).bak`), or use SQLite's online `.backup` command.
- **PostgreSQL Backup (Neon):**
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --no-owner --no-acl -f polarsphere_neon_backup.dump
  ```
- **PostgreSQL Restore:**
  ```bash
  pg_restore --dbname="$DATABASE_URL" --clean --if-exists --no-owner --no-acl polarsphere_neon_backup.dump
  ```
- **Schema + Record Count Verification:** Run `python verify_migration_counts.py --compare backups\sqlite_counts.json` against Neon and verify `/api/health/`, `/admin/`, user login, research bookmarks, and Data Lab uploads.
- **Database Records vs Uploaded Media:** Database backups capture relational tables (`accounts.User`, `Paper`, `UserClimateUpload`, etc.). File uploads (`backend/media/`) must be backed up independently (disk snapshots or S3 bucket versioning).

---

## 12. Media & File Storage Architecture

| Upload Type | Model Field | Upload Subdirectory | Access Control |
|---|---|---|---|
| Climate Data Lab Datasets | `UserClimateUpload.file` | `media/climate_lab/%Y/%m/` | **Private** — served via `serve_protected_lab_media` checking user ownership or staff status (`401`/`403` for unauthorized access) |
| Research Manuscripts & Covers | `Paper.pdf_file`, `Paper.cover_image` | `media/research_papers/`, `media/research_covers/` | Public to authenticated readers / admin uploaders |
| Profiles, Events, Communities, Media | `profile_image`, `banner_image`, `cover_image`, `image` | `media/profiles/`, `events/`, `communities/`, `media_center/` | Standard `STORAGES['default']` |

**Production Recommendation:** Render's standard container filesystem is ephemeral across deploys. Mount a **Render Persistent Disk** at `MEDIA_ROOT` (e.g. `/var/data/polarsphere/media`) OR configure `MEDIA_STORAGE_BACKEND` to a cloud object storage backend (e.g. Cloudflare R2 / AWS S3 via `django-storages`) and sync `backend/media/`.

---

## 13. Production Deployment (Render & Vercel)

### A. Backend on Render (`backend/`)
- **Root Directory:** `backend`
- **Runtime:** Python 3
- **Build Command:** `./build.sh` *(or `pip install -r requirements.txt && python manage.py collectstatic --noinput`)*
- **Start Command:** `gunicorn polarsphere.wsgi:application`
- **Manual Migration Command (Run deliberately via Render Shell after backing up):** `python manage.py migrate`

| Render Environment Variable | Example Value |
|---|---|
| `DJANGO_ENV` | `production` |
| `DEBUG` | `False` |
| `SECRET_KEY` | Strong 50+ char cryptographic key |
| `DATABASE_URL` | `postgresql://USER:PASS@NEON-HOST/polarsphere?sslmode=require` |
| `ALLOWED_HOSTS` | `your-polarsphere-backend.onrender.com` |
| `CORS_ALLOWED_ORIGINS` | `https://your-polarsphere-frontend.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | `https://your-polarsphere-frontend.vercel.app` |
| `NASA_EARTHDATA_TOKEN` | Server-side NASA token (from `backend/.env`) |
| `COPERNICUS_CDS_KEY` | Server-side CDS key (from `backend/.env`) |

### B. Frontend on Vercel (`frontend/`)
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** [`frontend/vercel.json`](frontend/vercel.json) rewrites all deep links (`/research-library`, `/climate-data-lab`, `/country-climate-outlook`, `/admin/dashboard`, etc.) to `/index.html`.

| Vercel Environment Variable | Example Value |
|---|---|
| `VITE_API_BASE_URL` | `https://your-polarsphere-backend.onrender.com` |

---

## 14. Security Model, Known Limitations & Roadmap

### Security Controls Enforced
- **Secrets Isolation:** `.env` and `.env.*` (except `*.example`) are gitignored; React bundles only receive `VITE_API_BASE_URL` and never DB URLs or provider tokens.
- **Explicit CORS & CSRF:** `CORS_ALLOW_ALL_ORIGINS = False`; cross-origin cookies enforce `Secure` + `SameSite=None` in HTTPS production and `HttpOnly` session cookies.
- **Server-Side RBAC:** All member modules require `IsAuthenticated`; private Data Lab uploads enforce user ownership; all `/api/admin-panel/*` routes require `IsAdminStaff`.
- **Open-Redirect Protection:** `sanitizeRedirectPath()` rejects protocol URLs, double slashes, backslashes, auth loops (`/login`, `/register`), and non-staff `/admin` redirects.
- **Passwords:** Argon2id primary hasher with PBKDF2 fallback.

### Known Limitations & Future Improvements
- **Repository Hygiene Note:** `db.sqlite3` was tracked in early Git commits prior to reorganization (`git ls-files` still lists root `db.sqlite3`). Stop tracking any leftover SQLite index entry (`git rm --cached db.sqlite3`) and verify git history contains no secrets before publishing publicly.
- **Live Copernicus CDS API:** Country Climate Outlook real-time gridded CDS downloads require valid active Copernicus CDS credentials (`COPERNICUS_CDS_KEY`); otherwise ERA5/Open-Meteo baseline series are used.
- **Cloud Object Storage:** Default `STORAGES['default']` uses `FileSystemStorage`; for multi-instance Render autoscaling, wire `django-storages` with S3/R2.
