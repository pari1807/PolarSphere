# PolarSphere — Architecture Recommendations

**Project:** PolarSphere — Integrated Polar Science Outreach, Knowledge Repository, and Media Dissemination Portal  
**Project Stage:** Greenfield Django Monolith + DRF API  
**Stack:** Python 3.12 · Django 5.x · Django REST Framework · MySQL 8.0 · Django Templates · Bootstrap 5 · Vanilla ES6 JS · Chart.js · Leaflet.js · AOS  
**Scale:** 10 Django Apps · 27 Domain Tables · 24 REST Endpoints · 4 External Climate APIs

---

## 1. Project Directory Structure

PolarSphere is structured as a modular Django monolith under `apps/` with a split configuration package under `config/`, server-rendered templates in `templates/`, self-hosted frontend assets in `static/`, and a dedicated service layer for external climate APIs.

```text
polarsphere/
├── manage.py
├── pyproject.toml
├── pytest.ini
├── .env.example
├── .gitignore
├── requirements/
│   ├── base.txt
│   ├── dev.txt
│   └── prod.txt
├── config/
│   ├── __init__.py
│   ├── asgi.py
│   ├── wsgi.py
│   ├── urls.py                          # Template routes, allauth, custom admin URL, error handlers
│   ├── api_urls.py                      # Central /api/v1/ DRF router + custom API views
│   └── settings/
│       ├── __init__.py
│       ├── base.py
│       ├── dev.py
│       ├── prod.py
│       └── test.py
├── apps/
│   ├── __init__.py
│   ├── core/                            # App 1: Landing, About, Explore search, News, Testimonials, Newsletter
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── context_processors.py
│   │   ├── forms.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── templatetags/
│   │   │   ├── __init__.py
│   │   │   └── polar_tags.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── accounts/                        # App 2: Custom User, Roles, Interests, Allauth adapters, Profile
│   │   ├── __init__.py
│   │   ├── adapters.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── forms.py
│   │   ├── managers.py
│   │   ├── models.py
│   │   ├── permissions.py
│   │   ├── signals.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── dashboard/                       # App 3: Role-personalized User Dashboard & Activity Aggregation
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── services.py                  # Role-based widget ordering & recommendation queries
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── research/                        # App 4: Research Hub (Categories, Papers, Bookmarks, Citations, PDFs)
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── filters.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── viewsets.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── climate/                         # App 5: Climate Dashboard, Readings, External API Ingestion
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── management/
│   │   │   └── commands/
│   │   │       └── refresh_climate_data.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── base.py                  # BaseClimateClient (timeouts, retries, logging)
│   │   │   ├── nsidc.py
│   │   │   ├── noaa.py
│   │   │   ├── nasa.py
│   │   │   ├── copernicus.py
│   │   │   ├── validators.py
│   │   │   └── sync.py                  # Fetch -> Validate -> Persist -> Cache orchestrator
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── observatory/                     # App 6: Global Polar Map (Stations, Expedition Routes, Zones)
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── viewsets.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── events/                          # App 7: Events, Registrations, Attendance, Certificates, ICS
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── forms.py
│   │   ├── models.py
│   │   ├── services.py                  # ICS generation, confirmation email, certificate verification
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── viewsets.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── community/                       # App 8: Forum Threads, Comments, Ask a Scientist, Polls, Reports
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── forms.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── viewsets.py
│   │   ├── migrations/
│   │   └── tests/
│   ├── media_center/                    # App 9: Photos, Videos, Multi-day Expedition Stories
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── viewsets.py
│   │   ├── migrations/
│   │   └── tests/
│   └── learning/                        # App 10: Learning Topics, Quizzes, Attempts, Educator Resources
│       ├── __init__.py
│       ├── admin.py
│       ├── apps.py
│       ├── forms.py
│       ├── models.py
│       ├── urls.py
│       ├── views.py
│       ├── api/
│       │   ├── __init__.py
│       │   ├── serializers.py
│       │   ├── urls.py
│       │   └── viewsets.py
│       ├── migrations/
│       └── tests/
├── templates/
│   ├── base.html
│   ├── layouts/
│   │   ├── base_auth.html
│   │   ├── base_dashboard.html
│   │   └── base_with_sidebar.html
│   ├── includes/
│   │   ├── _navbar.html
│   │   ├── _footer.html
│   │   ├── _messages.html
│   │   ├── _pagination.html
│   │   ├── _empty_state.html
│   │   ├── _chart_card.html
│   │   ├── _paper_card.html
│   │   ├── _event_card.html
│   │   └── _story_card.html
│   ├── errors/
│   │   ├── 400.html
│   │   ├── 403.html
│   │   ├── 404.html
│   │   └── 500.html
│   ├── account/                         # django-allauth overrides (login, signup, password_reset)
│   ├── socialaccount/                   # Google OAuth overrides
│   ├── core/
│   ├── accounts/
│   ├── dashboard/
│   ├── research/
│   ├── climate/
│   ├── observatory/
│   ├── events/
│   ├── community/
│   ├── media_center/
│   └── learning/
├── static/
│   ├── css/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── components.css
│   │   └── pages/
│   │       ├── landing.css
│   │       ├── observatory.css
│   │       └── media_center.css
│   ├── js/
│   │   ├── core/
│   │   │   ├── api.js
│   │   │   ├── ui.js
│   │   │   └── aos-init.js
│   │   ├── components/
│   │   │   ├── charts.js
│   │   │   └── map.js
│   │   └── pages/
│   │       ├── landing.js
│   │       ├── climate_dashboard.js
│   │       ├── observatory.js
│   │       ├── community_polls.js
│   │       ├── events.js
│   │       ├── media_lightbox.js
│   │       └── learning_quiz.js
│   ├── vendor/
│   │   ├── bootstrap/
│   │   ├── chartjs/
│   │   ├── leaflet/
│   │   └── aos/
│   └── img/
├── media/                               # Gitignored user & admin uploads
├── logs/                                # Gitignored application & security logs
└── tests/                               # Cross-app integration & E2E tests
    ├── conftest.py
    └── test_smoke_flows.py
```

---

## 2. Settings Architecture

### 2.1 Environment Split (`config/settings/`)

| Module | Purpose | Key Overrides |
|---|---|---|
| `base.py` | Shared defaults across all environments | `INSTALLED_APPS`, `MIDDLEWARE`, `AUTH_USER_MODEL`, MySQL `utf8mb4` base config, DRF defaults, `django-allauth`, logging structure, template dirs |
| `dev.py` | Local developer workstation | `DEBUG = True`, `ALLOWED_HOSTS = ["127.0.0.1", "localhost"]`, `console.EmailBackend`, `LocMemCache`, `SESSION_COOKIE_SECURE = False`, `CSRF_COOKIE_SECURE = False`, optional `django-debug-toolbar` |
| `prod.py` | Production deployment behind Nginx/HTTPS | `DEBUG = False`, strict `ALLOWED_HOSTS`, `CONN_MAX_AGE = 60`, `RedisCache`, `ManifestStaticFilesStorage`, HTTPS/HSTS/secure cookies, SMTP email, obfuscated `ADMIN_URL` |
| `test.py` | Fast, isolated automated test runs | `MD5PasswordHasher`, `LocMemCache`, `locmem.EmailBackend`, eager in-memory storage, silenced non-error logs |

### 2.2 Core `base.py` Conventions

- **Paths:** `BASE_DIR = Path(__file__).resolve().parent.parent.parent`; insert `apps/` into `sys.path` or reference apps explicitly as `apps.core`, `apps.accounts`, etc.
- **Database (MySQL 8.0):**
  ```python
  DATABASES = {
      "default": {
          "ENGINE": "django.db.backends.mysql",
          "NAME": os.environ["DB_NAME"],
          "USER": os.environ["DB_USER"],
          "PASSWORD": os.environ["DB_PASSWORD"],
          "HOST": os.environ.get("DB_HOST", "127.0.0.1"),
          "PORT": os.environ.get("DB_PORT", "3306"),
          "OPTIONS": {
              "charset": "utf8mb4",
              "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
          },
      }
  }
  ```
- **Security Headers (`prod.py`):**
  - `SECURE_SSL_REDIRECT = True`
  - `SECURE_HSTS_SECONDS = 31536000`
  - `SECURE_HSTS_INCLUDE_SUBDOMAINS = True`
  - `SECURE_CONTENT_TYPE_NOSNIFF = True`
  - `SECURE_REFERRER_POLICY = "same-origin"`
  - `X_FRAME_OPTIONS = "DENY"`
  - `SESSION_COOKIE_HTTPONLY = True`, `SESSION_COOKIE_SECURE = True`, `SESSION_COOKIE_SAMESITE = "Lax"`
  - `CSRF_COOKIE_SECURE = True`, `CSRF_COOKIE_SAMESITE = "Lax"`
- **Upload Constraints:**
  - `FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024` (5 MB)
  - `DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024` (10 MB)
  - Per-model file validators enforce 25 MB max for research PDFs and 5 MB max for images.

### 2.3 Environment Variables (`.env.example`)

Secrets and environment-specific settings are loaded via `python-dotenv` in `manage.py` / `wsgi.py` and never committed to Git.

| Variable | Required | Default / Example | Description |
|---|---|---|---|
| `DJANGO_SETTINGS_MODULE` | Yes | `config.settings.dev` | Active settings module |
| `SECRET_KEY` | Yes | *(50+ char random)* | Django cryptographic signing key |
| `DEBUG` | Prod: `0` | `1` (dev) / `0` (prod) | Toggles debug mode |
| `ALLOWED_HOSTS` | Prod: Yes | `127.0.0.1,localhost` | Comma-separated hostnames |
| `ADMIN_URL` | Prod: Yes | `polar-ops-portal/` | Non-default admin URL prefix |
| `DB_NAME` | Yes | `polarsphere` | MySQL schema name |
| `DB_USER` | Yes | `polar_app` | Least-privilege MySQL user |
| `DB_PASSWORD` | Yes | *(secret)* | MySQL password |
| `DB_HOST` | Yes | `127.0.0.1` | MySQL host |
| `DB_PORT` | No | `3306` | MySQL port |
| `REDIS_URL` | Prod: Yes | `redis://127.0.0.1:6379/1` | Cache & throttle backend |
| `GOOGLE_CLIENT_ID` | OAuth | *(secret)* | Google OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth | *(secret)* | Google OAuth2 secret |
| `NASA_EARTHDATA_TOKEN` | Climate API | *(secret)* | Bearer token for NASA EarthData |
| `COPERNICUS_CDS_KEY` | Climate API | *(secret)* | API key for Copernicus CDS |
| `NOAA_API_TOKEN` | Optional | *(secret)* | Optional NOAA CDO token |
| `EMAIL_HOST` | Prod: Yes | `smtp.example.org` | Outbound SMTP host |
| `EMAIL_PORT` | Prod: Yes | `587` | Outbound SMTP port |
| `EMAIL_HOST_USER` | Prod: Yes | *(secret)* | SMTP username |
| `EMAIL_HOST_PASSWORD` | Prod: Yes | *(secret)* | SMTP password |
| `DEFAULT_FROM_EMAIL` | Yes | `noreply@polarsphere.org` | Sender address |

---

## 3. Database Design

PolarSphere uses **27 domain tables** across 10 Django apps (plus standard Django/allauth auth/session/socialaccount tables and implicit M2M join tables). All tables use MySQL `InnoDB` with `utf8mb4` encoding, explicit `db_index=True` on filter columns, and database-level `UniqueConstraint`s for user actions.

### 3.1 App-by-App Model Specification

#### App 1: `accounts` (1 Domain Table)
- **`User`** *(extends `AbstractUser`, `username = None`, `USERNAME_FIELD = "email"`)*
  - `id`: `BigAutoField` (PK)
  - `email`: `EmailField(unique=True)`
  - `full_name`: `CharField(max_length=150)`
  - `role`: `CharField(max_length=20, choices=["researcher", "student", "educator", "policymaker", "public"])`, default `"public"`, indexed
  - `institution`: `CharField(max_length=200, blank=True)`
  - `country`: `CharField(max_length=100, blank=True)`
  - `bio`: `TextField(blank=True)`
  - `avatar`: `ImageField(upload_to="avatars/", blank=True, null=True)`
  - `interests`: `ManyToManyField("research.Category", blank=True, related_name="interested_users")`
  - `is_profile_public`: `BooleanField(default=False)`
  - `newsletter_opt_in`: `BooleanField(default=False)`
  - `onboarding_completed`: `BooleanField(default=False)`
  - `created_at`, `updated_at`: `DateTimeField`

#### App 2: `dashboard` (1 Domain Table)
- **`DashboardPreference`**
  - `id`: `BigAutoField` (PK)
  - `user`: `OneToOneField("accounts.User", on_delete=CASCADE, related_name="dashboard_pref")`
  - `card_order`: `JSONField(default=list)` *(overrides role-based default widget order if customized)*
  - `default_hemisphere`: `CharField(max_length=10, choices=["north", "south"], default="north")`
  - `updated_at`: `DateTimeField(auto_now=True)`

#### App 3: `core` (3 Domain Tables)
- **`Subscriber`**
  - `id`: `BigAutoField` (PK)
  - `email`: `EmailField(unique=True)`
  - `is_active`: `BooleanField(default=True, db_index=True)`
  - `unsubscribe_token`: `UUIDField(default=uuid.uuid4, unique=True)`
  - `subscribed_at`: `DateTimeField(auto_now_add=True)`
- **`NewsItem`**
  - `id`: `BigAutoField` (PK)
  - `title`: `CharField(max_length=220)`
  - `slug`: `SlugField(unique=True)`
  - `summary`: `TextField()`
  - `source_url`: `URLField(blank=True)`
  - `image`: `ImageField(upload_to="news/", blank=True, null=True)`
  - `is_published`: `BooleanField(default=True, db_index=True)`
  - `published_at`: `DateTimeField(db_index=True)`
- **`Testimonial`**
  - `id`: `BigAutoField` (PK)
  - `author_name`: `CharField(max_length=120)`
  - `author_title`: `CharField(max_length=180)`
  - `quote`: `TextField()`
  - `display_order`: `PositiveSmallIntegerField(default=0, db_index=True)`
  - `is_active`: `BooleanField(default=True)`

#### App 4: `research` (3 Domain Tables)
- **`Category`**
  - `id`: `BigAutoField` (PK)
  - `name`: `CharField(max_length=100, unique=True)` *(Climate Change, Ocean Science, Polar Wildlife, Glaciology, Expeditions, Marine Ecosystems)*
  - `slug`: `SlugField(unique=True)`
  - `description`: `TextField(blank=True)`
- **`Paper`**
  - `id`: `BigAutoField` (PK)
  - `title`: `CharField(max_length=300)`
  - `slug`: `SlugField(unique=True)`
  - `authors`: `CharField(max_length=500)`
  - `published_year`: `PositiveSmallIntegerField(db_index=True)`
  - `category`: `ForeignKey("research.Category", on_delete=PROTECT, related_name="papers")`
  - `reading_level`: `CharField(max_length=20, choices=["beginner", "intermediate", "expert"], db_index=True)`
  - `abstract`: `TextField()`
  - `plain_summary`: `TextField()`
  - `keywords`: `CharField(max_length=400, blank=True)`
  - `citation_text`: `TextField()`
  - `pdf_file`: `FileField(upload_to="research/pdfs/")`
  - `chart_data`: `JSONField(default=dict, blank=True)` *(optional embedded dataset for paper's Charts tab)*
  - `download_count`: `PositiveIntegerField(default=0)`
  - `is_featured`: `BooleanField(default=False, db_index=True)`
  - `created_at`: `DateTimeField(auto_now_add=True)`
- **`Bookmark`**
  - `id`: `BigAutoField` (PK)
  - `user`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="bookmarks")`
  - `paper`: `ForeignKey("research.Paper", on_delete=CASCADE, related_name="bookmarks")`
  - `created_at`: `DateTimeField(auto_now_add=True)`
  - *Constraint:* `UniqueConstraint(fields=["user", "paper"], name="uniq_user_paper_bookmark")`

#### App 5: `climate` (3 Domain Tables)
- **`SeaIceReading`**
  - `id`: `BigAutoField` (PK)
  - `hemisphere`: `CharField(max_length=10, choices=["north", "south"])`
  - `reading_date`: `DateField()`
  - `extent_million_sq_km`: `DecimalField(max_digits=6, decimal_places=3)`
  - `source`: `CharField(max_length=40, default="NSIDC")`
  - `created_at`: `DateTimeField(auto_now_add=True)`
  - *Constraint & Index:* `UniqueConstraint(fields=["hemisphere", "reading_date", "source"])`; composite index `(hemisphere, reading_date)`
- **`TemperatureReading`**
  - `id`: `BigAutoField` (PK)
  - `region`: `CharField(max_length=30, choices=["global", "arctic", "antarctic"], default="arctic")`
  - `reading_date`: `DateField()`
  - `anomaly_celsius`: `DecimalField(max_digits=5, decimal_places=3)`
  - `source`: `CharField(max_length=40, default="NOAA")`
  - `created_at`: `DateTimeField(auto_now_add=True)`
  - *Constraint & Index:* `UniqueConstraint(fields=["region", "reading_date", "source"])`; composite index `(region, reading_date)`
- **`DataSourceLog`**
  - `id`: `BigAutoField` (PK)
  - `provider`: `CharField(max_length=30, choices=["nsidc", "noaa", "nasa", "copernicus"], db_index=True)`
  - `status`: `CharField(max_length=20, choices=["success", "failed", "partial"])`
  - `records_processed`: `PositiveIntegerField(default=0)`
  - `payload_metadata`: `JSONField(default=dict, blank=True)` *(e.g. latest NASA satellite image URL & date)*
  - `error_message`: `TextField(blank=True)`
  - `fetched_at`: `DateTimeField(auto_now_add=True, db_index=True)`

#### App 6: `observatory` (3 Domain Tables)
- **`Station`**
  - `id`: `BigAutoField` (PK)
  - `name`: `CharField(max_length=160, db_index=True)`
  - `slug`: `SlugField(unique=True)`
  - `station_type`: `CharField(max_length=20, choices=["research", "weather", "monitoring"], db_index=True)`
  - `hemisphere`: `CharField(max_length=10, choices=["arctic", "antarctic"])`
  - `country`: `CharField(max_length=100, blank=True)`
  - `latitude`: `DecimalField(max_digits=8, decimal_places=5)`
  - `longitude`: `DecimalField(max_digits=8, decimal_places=5)`
  - `description`: `TextField()`
  - `activities`: `TextField(blank=True)`
  - `climate_summary`: `JSONField(default=dict, blank=True)` *(mini popup chart series)*
  - `photo`: `ImageField(upload_to="observatory/stations/", blank=True, null=True)`
  - `related_papers`: `ManyToManyField("research.Paper", blank=True, related_name="stations")`
  - `is_tour_stop`: `BooleanField(default=False)`
  - `tour_order`: `PositiveSmallIntegerField(default=0)`
- **`ExpeditionRoute`**
  - `id`: `BigAutoField` (PK)
  - `name`: `CharField(max_length=180)`
  - `slug`: `SlugField(unique=True)`
  - `year`: `PositiveSmallIntegerField(db_index=True)`
  - `description`: `TextField()`
  - `geojson_path`: `JSONField()` *(GeoJSON LineString coordinates)*
  - `color_hex`: `CharField(max_length=7, default="#27AB83")`
- **`PolarZone`**
  - `id`: `BigAutoField` (PK)
  - `name`: `CharField(max_length=160)`
  - `zone_type`: `CharField(max_length=20, choices=["wildlife", "sea_ice"], db_index=True)`
  - `description`: `TextField()`
  - `geojson_polygon`: `JSONField()` *(GeoJSON Polygon/MultiPolygon)*

#### App 7: `events` (2 Domain Tables)
- **`Event`**
  - `id`: `BigAutoField` (PK)
  - `title`: `CharField(max_length=220)`
  - `slug`: `SlugField(unique=True)`
  - `speaker`: `CharField(max_length=160)`
  - `event_type`: `CharField(max_length=20, choices=["webinar", "conference", "workshop", "expedition_brief"])`
  - `start_at`: `DateTimeField(db_index=True)`
  - `end_at`: `DateTimeField()`
  - `venue`: `CharField(max_length=220)`
  - `agenda`: `TextField()`
  - `banner_image`: `ImageField(upload_to="events/banners/", blank=True, null=True)`
  - `webinar_url`: `URLField(blank=True)`
  - `recording_url`: `URLField(blank=True)`
  - `capacity`: `PositiveIntegerField(default=200)`
  - `related_stations`: `ManyToManyField("observatory.Station", blank=True, related_name="events")`
- **`Registration`**
  - `id`: `BigAutoField` (PK)
  - `event`: `ForeignKey("events.Event", on_delete=CASCADE, related_name="registrations")`
  - `user`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="event_registrations")`
  - `attended`: `BooleanField(default=False)`
  - `certificate_code`: `UUIDField(default=uuid.uuid4, unique=True)`
  - `registered_at`: `DateTimeField(auto_now_add=True)`
  - *Constraint:* `UniqueConstraint(fields=["event", "user"], name="uniq_event_user_registration")`

#### App 8: `community` (6 Domain Tables)

- **`Thread`**
  - `id`: `BigAutoField` (PK)
  - `author`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="threads")`
  - `title`: `CharField(max_length=240)`
  - `slug`: `SlugField(unique=True)`
  - `body`: `TextField()`
  - `category`: `ForeignKey("research.Category", on_delete=SET_NULL, null=True, blank=True)`
  - `is_hidden`: `BooleanField(default=False, db_index=True)`
  - `reply_count`: `PositiveIntegerField(default=0, db_index=True)`
  - `created_at`: `DateTimeField(auto_now_add=True, db_index=True)`
- **`Comment`**
  - `id`: `BigAutoField` (PK)
  - `thread`: `ForeignKey("community.Thread", on_delete=CASCADE, related_name="comments")`
  - `author`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="comments")`
  - `parent`: `ForeignKey("self", on_delete=CASCADE, null=True, blank=True, related_name="replies")`
  - `body`: `TextField()`
  - `is_hidden`: `BooleanField(default=False)`
  - `created_at`: `DateTimeField(auto_now_add=True)`
- **`ScientistQuestion`**
  - `id`: `BigAutoField` (PK)
  - `asked_by`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="asked_questions")`
  - `question_text`: `TextField()`
  - `answer_text`: `TextField(blank=True)`
  - `answered_by`: `ForeignKey("accounts.User", on_delete=SET_NULL, null=True, blank=True, related_name="answered_questions")`
  - `status`: `CharField(max_length=20, choices=["pending", "approved", "answered", "rejected"], default="pending", db_index=True)`
  - `created_at`, `answered_at`: `DateTimeField`
- **`Poll`** *(stores `options` as JSON list of `{"id": 1, "label": "..."}` or paired with `PollVote`)*
  - `id`: `BigAutoField` (PK)
  - `question`: `CharField(max_length=255)`
  - `options`: `JSONField()` *(list of option dicts `[{"key": "ice", "label": "Sea ice loss"}, ...]`)*
  - `is_active`: `BooleanField(default=True, db_index=True)`
  - `closes_at`: `DateTimeField(null=True, blank=True)`
  - `created_at`: `DateTimeField(auto_now_add=True)`
- **`PollVote`**
  - `id`: `BigAutoField` (PK)
  - `poll`: `ForeignKey("community.Poll", on_delete=CASCADE, related_name="votes")`
  - `user`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="poll_votes")`
  - `selected_option`: `CharField(max_length=50)`
  - `voted_at`: `DateTimeField(auto_now_add=True)`
  - *Constraint:* `UniqueConstraint(fields=["poll", "user"], name="uniq_poll_user_vote")`
- **`ContentReport`**
  - `id`: `BigAutoField` (PK)
  - `reporter`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="submitted_reports")`
  - `target_type`: `CharField(max_length=20, choices=["thread", "comment"])`
  - `target_id`: `PositiveBigIntegerField()`
  - `reason`: `CharField(max_length=240)`
  - `status`: `CharField(max_length=20, choices=["open", "reviewed", "dismissed"], default="open", db_index=True)`
  - `reviewed_by`: `ForeignKey("accounts.User", on_delete=SET_NULL, null=True, blank=True, related_name="reviewed_reports")`
  - `created_at`: `DateTimeField(auto_now_add=True)`

#### App 9: `media_center` (2 Domain Tables)
- **`MediaItem`**
  - `id`: `BigAutoField` (PK)
  - `title`: `CharField(max_length=200)`
  - `media_type`: `CharField(max_length=10, choices=["photo", "video"], db_index=True)`
  - `category`: `CharField(max_length=30, choices=["expeditions", "wildlife", "stations", "climate_missions", "interviews", "webinars", "documentaries"], db_index=True)`
  - `file`: `FileField(upload_to="media_center/files/", blank=True, null=True)`
  - `thumbnail`: `ImageField(upload_to="media_center/thumbs/")`
  - `video_embed_url`: `URLField(blank=True)`
  - `caption`: `TextField(blank=True)`
  - `captured_at`: `DateField(null=True, blank=True)`
  - `created_at`: `DateTimeField(auto_now_add=True)`
- **`ExpeditionStory`**
  - `id`: `BigAutoField` (PK)
  - `title`: `CharField(max_length=240)`
  - `slug`: `SlugField(unique=True)`
  - `subtitle`: `CharField(max_length=300, blank=True)`
  - `cover_image`: `ImageField(upload_to="media_center/stories/")`
  - `body`: `TextField()`
  - `timeline_entries`: `JSONField(default=list, blank=True)` *(multi-day timeline: `[{"day": 1, "title": "...", "summary": "..."}]`)*
  - `is_lead_story`: `BooleanField(default=False, db_index=True)`
  - `published_at`: `DateTimeField(db_index=True)`

#### App 10: `learning` (3 Domain Tables)
- **`LearningTopic`**
  - `id`: `BigAutoField` (PK)
  - `title`: `CharField(max_length=220)`
  - `slug`: `SlugField(unique=True)`
  - `level`: `CharField(max_length=20, choices=["beginner", "intermediate", "advanced"], db_index=True)`
  - `content`: `TextField()`
  - `hero_image`: `ImageField(upload_to="learning/images/", blank=True, null=True)`
  - `chart_data`: `JSONField(default=dict, blank=True)`
  - `educator_resource_file`: `FileField(upload_to="learning/resources/", blank=True, null=True)`
  - `educator_resource_label`: `CharField(max_length=120, blank=True)`
  - `display_order`: `PositiveSmallIntegerField(default=0)`
- **`QuizQuestion`**
  - `id`: `BigAutoField` (PK)
  - `topic`: `ForeignKey("learning.LearningTopic", on_delete=CASCADE, related_name="questions")`
  - `prompt`: `TextField()`
  - `choices`: `JSONField()` *(list of 4 choice strings)*
  - `correct_index`: `PositiveSmallIntegerField()`
  - `explanation`: `TextField(blank=True)`
  - `order`: `PositiveSmallIntegerField(default=0)`
- **`QuizAttempt`**
  - `id`: `BigAutoField` (PK)
  - `topic`: `ForeignKey("learning.LearningTopic", on_delete=CASCADE, related_name="attempts")`
  - `user`: `ForeignKey("accounts.User", on_delete=CASCADE, related_name="quiz_attempts")`
  - `score`: `PositiveSmallIntegerField()`
  - `total_questions`: `PositiveSmallIntegerField()`
  - `submitted_at`: `DateTimeField(auto_now_add=True)`

**Table Count Summary:** `accounts` (1) + `dashboard` (1) + `core` (3) + `research` (3) + `climate` (3) + `observatory` (3) + `events` (2) + `community` (6) + `media_center` (2) + `learning` (3) = **27 domain tables** (plus Django/allauth internal tables and implicit M2M join tables).

---

## 4. API Architecture

### 4.1 DRF Configuration (`config/settings/base.py`)

- **Default Authentication:** `SessionAuthentication` only (same-origin Django session cookie + CSRF header `X-CSRFToken`; no redundant JWT layer).
- **Default Permission:** `rest_framework.permissions.IsAuthenticatedOrReadOnly`.
- **Default Renderer:** `JSONRenderer` in `prod.py` (enable `BrowsableAPIRenderer` only in `dev.py`).
- **Default Pagination:** `StandardResultsPagination` (`page_size = 12`, `page_size_query_param = "page_size"`, `max_page_size = 50`).
- **Default Throttling:** `AnonRateThrottle` (`60/min`), `UserRateThrottle` (`180/min`), plus `ScopedRateThrottle` for sensitive writes (`newsletter`: `5/hour`, `vote`: `30/hour`, `report`: `10/hour`, `ask_scientist`: `10/day`).

### 4.2 Custom Permission Classes (`apps/accounts/permissions.py`)

| Permission Class | Behavior |
|---|---|
| `IsOwnerOrReadOnly` | Allows `SAFE_METHODS`; restricts `PUT`/`PATCH`/`DELETE` to `obj.user == request.user` or `obj.author == request.user` |
| `IsModeratorOrAdmin` | Requires `request.user.is_staff` or membership in Django `Group("Moderators")` |
| `IsVerifiedEmailForWrite` | Allows `SAFE_METHODS`; write operations require `EmailAddress.verified=True` (via allauth) |

### 4.3 Endpoint Registry (`/api/v1/`)

Central routing lives in `config/api_urls.py`, mounting DRF `DefaultRouter` viewsets and explicit `APIView` endpoints from each app's `api/urls.py`.

| # | Endpoint | View / ViewSet | Methods | Permissions | Purpose |
|---|---|---|---|---|---|
| 1 | `/api/v1/auth/me/` | `MeAPIView` | `GET`, `PATCH` | `IsAuthenticated` | Current user profile, role, interests |
| 2 | `/api/v1/dashboard/summary/` | `DashboardSummaryAPIView` | `GET` | `IsAuthenticated` | Role-ordered widget payload & user stat counts |
| 3 | `/api/v1/core/stats/` | `LandingStatsAPIView` | `GET` | `AllowAny` | Cached paper, scientist, event, reading counters |
| 4 | `/api/v1/core/newsletter/` | `NewsletterSubscribeAPIView` | `POST` | `AllowAny` (throttled) | Email subscription with validation |
| 5 | `/api/v1/search/` | `GlobalSearchAPIView` | `GET` | `AllowAny` | Cross-model Explore search (`?q=&type=`) |
| 6 | `/api/v1/research/papers/` | `PaperViewSet` | `GET` | `AllowAny` | Filterable list (`?category=&year=&level=&q=`) & detail |
| 7 | `/api/v1/research/papers/{slug}/bookmark/` | `BookmarkToggleAPIView` | `POST`, `DELETE` | `IsAuthenticated` | Idempotent bookmark toggle |
| 8 | `/api/v1/climate/sea-ice/` | `SeaIceSeriesAPIView` | `GET` | `AllowAny` | Sea ice time series (`?hemisphere=&from=&to=`) |
| 9 | `/api/v1/climate/temperature/` | `TemperatureSeriesAPIView` | `GET` | `AllowAny` | Temperature anomaly series (`?region=&from=&to=`) |
| 10 | `/api/v1/climate/compare/` | `ClimateCompareAPIView` | `GET` | `AllowAny` | Overlay two years (`?hemisphere=&year_a=&year_b=`) |
| 11 | `/api/v1/climate/summary/` | `ClimateSummaryAPIView` | `GET` | `AllowAny` | Latest metrics, NASA imagery meta, source & `last_updated` |
| 12 | `/api/v1/observatory/stations/` | `StationViewSet` | `GET` | `AllowAny` | Filterable stations (`?type=&hemisphere=&q=`) |
| 13 | `/api/v1/observatory/routes/` | `RouteViewSet` | `GET` | `AllowAny` | Expedition route GeoJSON payloads |
| 14 | `/api/v1/observatory/zones/` | `ZoneViewSet` | `GET` | `AllowAny` | Wildlife & sea ice zone GeoJSON polygons |
| 15 | `/api/v1/events/` | `EventViewSet` | `GET` | `AllowAny` | Upcoming/past events (`?status=upcoming\|past`) |
| 16 | `/api/v1/events/{slug}/register/` | `EventRegisterAPIView` | `POST`, `DELETE` | `IsAuthenticated` | Register/cancel with capacity check |
| 17 | `/api/v1/community/threads/` | `ThreadViewSet` | `GET`, `POST`, `PATCH`, `DELETE` | `IsOwnerOrReadOnly` + `IsVerifiedEmailForWrite` | Forum threads (`?sort=newest\|replies`) |
| 18 | `/api/v1/community/threads/{id}/comments/` | `CommentViewSet` | `GET`, `POST`, `DELETE` | `IsOwnerOrReadOnly` + `IsVerifiedEmailForWrite` | Nested replies on a thread |
| 19 | `/api/v1/community/questions/` | `ScientistQuestionViewSet` | `GET`, `POST` | `IsAuthenticatedOrReadOnly` | Submit question; view approved/answered |
| 20 | `/api/v1/community/polls/{id}/results/` | `PollResultsAPIView` | `GET` | `AllowAny` | Aggregated vote counts per option |
| 21 | `/api/v1/community/polls/{id}/vote/` | `PollVoteAPIView` | `POST` | `IsAuthenticated` | Atomic single vote (`IntegrityError` guarded) |
| 22 | `/api/v1/community/reports/` | `ReportCreateAPIView` | `POST` | `IsAuthenticated` | Flag thread/comment for moderation |
| 23 | `/api/v1/media/items/` | `MediaItemViewSet` | `GET` | `AllowAny` | Photos & videos (`?type=&category=`) |
| 24 | `/api/v1/learning/topics/{slug}/quiz-submit/` | `QuizSubmitAPIView` | `POST` | `IsAuthenticated` | Server-side grading & `QuizAttempt` persistence |

---

## 5. Template Architecture

### 5.1 Inheritance Hierarchy

```text
templates/base.html
├── layouts/base_auth.html           # Centered card shell for Login, Signup, Onboarding, Password Reset
├── layouts/base_dashboard.html      # Role-aware dashboard header + Bootstrap 12-col widget grid
├── layouts/base_with_sidebar.html   # Collapsible mobile filter sidebar + main grid (Research, Observatory, Community)
└── [App feature templates extending base.html or a layout]
```

**`templates/base.html` Blocks:**
- `{% block title %}` — page title suffixed with `| PolarSphere`
- `{% block meta_description %}`
- `{% block extra_css %}` — page-specific CSS (e.g., Leaflet CSS only on Observatory & Landing)
- `{% block body_class %}` — e.g., `page-landing` for transparent navbar state
- `{% block content %}` — primary `<main id="main-content">` container
- `{% block extra_js %}` — page-specific ES6 module scripts (`<script type="module" src="...">`)

### 5.2 Reusable Includes (`templates/includes/`)

| Partial | Purpose | Key Context Inputs |
|---|---|---|
| `_navbar.html` | Sticky 64px navigation bar, transparent on hero scroll, mobile offcanvas, auth menu | `request.user`, `active_nav` |
| `_footer.html` | Quick links, categories, newsletter signup form, privacy/cookie links, latitude-line divider | `newsletter_form` |
| `_messages.html` | Renders `django.contrib.messages` as accessible Bootstrap 5 alerts/toasts | `messages` |
| `_pagination.html` | Accessible pagination preserving active filter query parameters | `page_obj`, `request.GET` |
| `_empty_state.html` | Consistent empty-list feedback with icon, message, and next-step CTA | `title`, `message`, `cta_url`, `cta_label` |
| `_chart_card.html` | Standardized Chart.js wrapper: `<canvas>`, source, units, `last_updated`, "What this shows", PNG/CSV buttons | `chart_id`, `title`, `source`, `units`, `last_updated`, `caption` |
| `_paper_card.html` | Research Hub & Dashboard paper card with reading-level badge and bookmark button | `paper`, `bookmarked_ids` |
| `_event_card.html` | Event card with banner, date, countdown hook (`data-countdown`), registration state | `event`, `registered_ids` |
| `_story_card.html` | Expedition story card for Landing magazine layout and Media Center | `story` |

### 5.3 Context Processors & Template Tags

- **Context Processor (`apps.core.context_processors.global_ui_context`):** Injects `RESEARCH_CATEGORIES`, `SITE_NAME`, and `USER_ROLE` safely without extra queries on anonymous hits (cached 15 min).
- **Template Tag Library (`apps.core.templatetags.polar_tags`):**
  - `{% querystring_replace request page=2 %}` — updates pagination/filter params without dropping existing filters.
  - `{{ paper.reading_level|level_badge_class }}` — maps `beginner` / `intermediate` / `expert` to design-system badge classes.
  - `{% is_active_nav request 'research' %}` — returns `active` and `aria-current="page"`.

---

## 6. Static Files Architecture

### 6.1 Directory & Loading Strategy

All vendor libraries are **self-hosted** in `static/vendor/` rather than loaded from public CDNs. This guarantees strict Content Security Policy compliance (`script-src 'self'`), offline local development reliability, and version pinning.

- **`static/css/tokens.css`:** Exact CSS custom properties from `design-system/polarsphere/tokens.css` (Primary Navy `#102A43`, Ocean Teal `#168C91`, Ice Blue `#B9E6F2`, Background `#F5F8FA`, Surface `#FFFFFF`, Text `#243B53`, Inter + JetBrains Mono scales, 4px spacing tokens, neutral shadow depths).
- **`static/css/base.css`:** Typography rules (`font-feature-settings: 'tnum'` on numeric figures), `.latitude-divider` motif, `[data-theme="dark"]` surface/hairline overrides, `@media (prefers-reduced-motion: reduce)` resets, and skip-to-content accessibility link.
- **`static/css/components.css`:** Customizations over Bootstrap 5 defaults matching `MASTER.md` (`btn-primary` in Ocean Teal, `btn-secondary` outline, `.card-featured` 3px teal left border, `.navbar-transparent` / `.navbar-scrolled`, `.chart-container`).
- **`static/css/pages/*.css`:** Isolated rules loaded only by their respective templates (`landing.css`, `observatory.css` full-height split map, `media_center.css` masonry & timeline).

### 6.2 Vanilla JS Architecture

- **No bundler required:** Clean ES6 modules (`<script type="module">`) in development; Django `ManifestStaticFilesStorage` (`collectstatic`) generates content-hashed filenames in `staticfiles/` for long-lived HTTP caching in production.
- **Core Modules (`static/js/core/`):**
  - `api.js`: Shared `apiFetch(url, options)` helper that reads `csrftoken` from cookies, sets `X-CSRFToken` on non-GET requests, enforces `credentials: "same-origin"`, and throws structured `ApiError` objects.
  - `ui.js`: Navbar scroll listener (`navbar-scrolled`), dark mode toggle (`data-theme` persisted in `localStorage` with `prefers-color-scheme` fallback), font-size accessibility stepper, and Bootstrap toast announcer.
  - `aos-init.js`: Initializes AOS once on `DOMContentLoaded` with reduced-motion safeguard.
- **Data Passing from Django Templates to JS:** Never interpolate raw strings into inline `<script>` tags. Always serialize structured payloads via Django's `{{ data|json_script:"element-id" }}` filter and parse via `JSON.parse(document.getElementById("element-id").textContent)` to eliminate XSS vectors.

---

## 7. Auth Architecture

### 7.1 Custom User Model & Personalization vs. Authorization

- **Single `accounts.User` model** configured via `AUTH_USER_MODEL = "accounts.User"`, authenticating by `email` rather than `username`.
- **Separation of Concerns:**
  - `User.role` (`researcher`, `student`, `educator`, `policymaker`, `public`) controls **UX personalization only** (dashboard card priority, recommended research query).
  - **Access privileges** strictly use Django's `is_staff`, `is_superuser`, and `Group("Moderators")`. A user selecting `researcher` at signup gains zero moderation or admin privileges.

### 7.2 `django-allauth` & Google OAuth Flow

1. **Email Signup:** Collects `full_name`, `email`, `password`, `institution`, `country`, `role`, and `interests` in one form; hashes passwords via Django PBKDF2 (`PASSWORD_HASHERS`) with standard length/common/numeric/similarity validators.
2. **Google OAuth (`allauth.socialaccount.providers.google`):**
   - `SOCIALACCOUNT_EMAIL_AUTHENTICATION = True` and `SOCIALACCOUNT_STORE_TOKENS = False`.
   - Rejects unverified Google email assertions.
   - `PolarSphereSocialAccountAdapter.save_user()` populates `full_name` from Google claims and leaves `onboarding_completed = False`.
   - Middleware or `PolarSphereAccountAdapter.get_login_redirect_url()` intercepts users with `onboarding_completed = False` and redirects to `/accounts/onboarding/` to select `role` and `interests`, then returns to the validated `next` URL.
3. **Session & Redirect Safety:**
   - Remember-me checkbox calls `request.session.set_expiry(1209600)` (14 days) when checked or `0` (expire on browser close) when unchecked.
   - All `next` redirects are validated with `django.utils.http.url_has_allowed_host_and_scheme(next_url, allowed_hosts={request.get_host()}, require_https=request.is_secure())`.
4. **Brute-Force Protection:**
   - Failed login signal (`user_login_failed`) increments a cache counter keyed by `auth:fail:{ip_hash}:{email_hash}` with a 15-minute TTL. After 5 consecutive failures, login returns a generic `"Invalid email or password, or too many attempts. Please try again later."` without enumerating accounts.

---

## 8. Caching Strategy

PolarSphere uses **Redis** (`django.core.cache.backends.redis.RedisCache`) in production and `LocMemCache` in development/testing, paired with MySQL persistence as the durable source of truth.

| Cache Tier | Key Pattern | TTL | Invalidation Strategy |
|---|---|---|---|
| **Climate API Summary** | `climate:summary:v1` | 6 hours | Explicitly refreshed by `ClimateSyncService` after `refresh_climate_data` |
| **Climate Chart Series** | `climate:sea_ice:{hemi}:{from}:{to}` & `climate:temp:{region}:{from}:{to}` | 6 hours | Versioned key bump (`climate:version`) on sync completion |
| **Observatory GeoJSON** | `observatory:layers:v1` | 30 min | Signal on `Station`, `ExpeditionRoute`, `PolarZone` `post_save`/`post_delete` |
| **Landing Page Counters & Spotlight** | `core:landing_stats:v1` | 15 min | Signal on `Paper`, `Event`, `User` changes or natural TTL expiry |
| **Template Fragments** | `{% cache 900 footer_cats %}` | 15 min | Keyed by `Category` update timestamp |
| **Rate-Limit & Login Throttles** | `auth:fail:*`, DRF `throttle_*` | 1–15 min | Sliding/fixed TTL expiration |
| **Static Files (HTTP)** | Hashed filenames (`app.a3f9c1.css`) | 1 year | `ManifestStaticFilesStorage` hash change on deploy (`Cache-Control: immutable`) |

**Cache Stampede Prevention:** Heavy climate and GeoJSON queries use `cache.get_or_set` or warm the cache directly during the scheduled `refresh_climate_data` run so visitor traffic hits pre-warmed keys.

---

## 9. External API Service Layer

All 4 external climate APIs (**NSIDC**, **NOAA Climate**, **NASA EarthData**, **Copernicus CDS**) are accessed exclusively on the server inside `apps/climate/services/`. **Browser JS never contacts external data APIs directly and never receives API credentials.**

### 9.1 Fetch–Validate–Cache–Serve Pattern

```text
[Scheduled Cron / Admin Sync]
        │
        ▼
1. FETCH      BaseClimateClient (timeout=(5s, 15s), exponential backoff retries on 429/5xx)
        │
        ▼
2. VALIDATE   validators.py (schema check, finite float check, ISO date parse, physical bounds)
        │     ├─ Invalid payload ─► Log error in DataSourceLog; abort upsert; keep prior good data
        │     └─ Valid payload
        ▼
3. PERSIST    Atomic MySQL bulk upsert (SeaIceReading / TemperatureReading) + DataSourceLog(status="success")
   & CACHE    Warm Redis keys (climate:summary:v1, series keys)
        │
        ▼
4. SERVE      DRF endpoints read Redis -> fallback to MySQL -> ALWAYS return source, units, last_updated, is_stale
```

### 9.2 Provider Responsibilities

| Provider | Client Module | Auth | Data Retrieved | Validation Bounds |
|---|---|---|---|---|
| **NSIDC** | `services/nsidc.py` | None | Arctic & Antarctic daily/monthly sea ice extent CSV/JSON | `0.0 <= extent <= 30.0` million km², valid date `>= 1978-01-01` |
| **NOAA Climate** | `services/noaa.py` | Optional token | Global & polar temperature anomaly series | `-10.0 <= anomaly_celsius <= 10.0` °C, finite float |
| **NASA EarthData** | `services/nasa.py` | Bearer token (`NASA_EARTHDATA_TOKEN`) | Latest polar satellite imagery metadata & granule timestamps | Valid HTTPS URL, ISO-8601 capture timestamp |
| **Copernicus CDS** | `services/copernicus.py` | API key (`COPERNICUS_CDS_KEY`) | Reanalysis atmospheric & polar surface metrics | Finite numeric values, valid bounding coordinates |

### 9.3 Refresh & Resilience

- **Management Command:** `python manage.py refresh_climate_data --provider all` runs on a system cron schedule (e.g., every 6 hours for NSIDC/NASA, daily for NOAA/Copernicus).
- **Stale-While-Error Guarantee:** If an upstream API fails, `DataSourceLog` records `status="failed"` and the diagnostic message, while existing MySQL rows remain untouched. Views append `is_stale=True` when `last_updated` exceeds 48 hours so users see real historical data with a clear `"Last updated: <date>"` notice instead of broken charts.

---

## 10. Frontend Component Patterns

### 10.1 Bootstrap 5 Patterns

- **Grid & Containers:** 12-column Bootstrap grid constrained to `max-width: 1200px` with `24px–32px` page padding. Card rows use `row g-4` with `h-100 d-flex flex-column` for uniform heights.
- **Responsive Disclosure:** Desktop left filter sidebars (`col-lg-3`) collapse into a `data-bs-toggle="offcanvas"` drawer below `992px` (`lg` breakpoint) on the Research Hub and Observatory.
- **Interactive Tabs & Modals:** Research Detail (`Overview`, `Details`, `Charts`, `Related`) and Climate Dashboard (`Sea Ice`, `Temperature`, `Compare`, `Indicators`) use Bootstrap `nav-tabs` synchronized with `window.location.hash` for shareable tab URLs. Media Center uses a single shared Bootstrap modal for the photo lightbox (keyboard `ArrowLeft`/`ArrowRight` navigation) and video player.

### 10.2 Chart.js (`static/js/components/charts.js`)

- **Central Factory (`createPolarChart(canvasEl, config)`):** Applies `MASTER.md` palette (`#168C91` primary series, `#B9E6F2` secondary fill/series, `#102A43` comparison series, `#D9E2EC` grid lines) and `JetBrains Mono` tick fonts globally via `Chart.defaults`.
- **Supported Modes:** `line`, filled `area` (`fill: true`), `bar`, grouped `bar`, stacked `bar`, `radar`, `doughnut`, and `scatter`, plus Community live poll results (`bar`/`doughnut`).
- **Lifecycle & Controls:** Stores chart instances in a `WeakMap` keyed by `<canvas>` so switching chart types (`line` ↔ `bar` ↔ `area`), hemisphere, or compare years calls `chart.destroy()` cleanly before re-rendering.
- **Built-in Exports:**
  - **Download PNG:** Uses `chartInstance.toBase64Image("image/png", 1.0)` with a solid `#FFFFFF` background plugin so exported charts are never transparent.
  - **Download CSV:** Generates an RFC-4180 CSV Blob client-side from the active dataset including source and unit headers.

### 10.3 Leaflet.js (`static/js/components/map.js`)

- **Initialization:** Renders inside `#polar-observatory-map` with a `280px` left-side control panel on desktop (collapsible offcanvas on mobile).
- **Base Maps (3):** Dark Ocean (CartoDB Dark Matter — default for polar contrast), Standard (OpenStreetMap), and Satellite (Esri World Imagery).
- **Overlays (6 `L.LayerGroup` instances):**
  1. Research Stations (Teal circle markers, Navy border)
  2. Weather Stations (Amber `#F0B429` markers)
  3. Expeditions (Green markers + `L.polyline` routes)
  4. Wildlife Zones (Shaded `L.polygon` layers)
  5. Climate Monitoring Points (`L.circleMarker` scaled by measurement)
  6. Sea Ice Extent (Translucent Ice Blue `#B9E6F2` outline polygon)
- **Station List & Popups:** Typing in the side-panel search box or toggling type checkboxes filters both the list and map markers simultaneously. Clicking a station calls `map.flyTo([lat, lng], 6, { duration: 1.2 })`, opens its popup (photo, activities, climate summary, mini `<canvas>` Chart.js sparkline, links to related papers/events), and attaches a single `popupopen` hook to instantiate the mini chart.
- **Guided Tour:** Clicking **"Take a tour"** steps sequentially through `is_tour_stop=True` stations ordered by `tour_order`, flying the map and updating an accessible live caption card with `Next` / `Finish` controls.

### 10.4 AOS (`static/js/core/aos-init.js`)

- **Configuration:**
  ```javascript
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  AOS.init({
    duration: 450,
    easing: "ease-out",
    once: true,
    offset: 48,
    disable: prefersReducedMotion,
  });
  ```
- **Usage Guardrails:**
  - Animate only `opacity` and `transform` (`data-aos="fade-up"`).
  - Maximum one entrance per section (`data-aos-delay="0"`, `60`, `120` ms stagger on card rows).
  - Never apply AOS to above-the-fold hero headings (instant LCP), interactive forms, modals, or Leaflet map containers.

---

## 11. Error Handling

### 11.1 Django Template & HTTP Errors

- Custom handlers wired in `config/urls.py` (`handler400`, `handler403`, `handler404`, `handler500`) render branded templates in `templates/errors/` extending `base.html` with clear recovery actions (link to Home, Explore search, or Login).
- `DEBUG = False` in production ensures stack traces, SQL queries, and settings never leak to clients.

### 11.2 DRF Uniform JSON Exception Handler

`apps/core/exceptions.py` defines `polar_exception_handler(exc, context)` registered via `REST_FRAMEWORK["EXCEPTION_HANDLER"]`:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Your request could not be processed.",
    "details": {
      "email": ["Enter a valid email address."]
    }
  }
}
```

- Maps Django `Http404`, `PermissionDenied`, `ValidationError`, and `IntegrityError` (e.g., duplicate vote/registration race condition -> `409 Conflict`) into the same envelope.
- Unhandled `500` errors return a generic `"An unexpected server error occurred."` JSON payload while logging the full traceback internally.

### 11.3 Structured Logging (`config/settings/base.py`)

- Separate loggers: `django.request`, `django.security`, `polarsphere.climate`, and `polarsphere.community`.
- Production outputs rotating log files in `logs/` (`TimedRotatingFileHandler` or `RotatingFileHandler`, 10 MB × 5 backups) plus `AdminEmailHandler` for `ERROR` level events.
- Log filters scrub `Authorization` headers, cookies, passwords, and API keys before writing.

### 11.4 Frontend Graceful Degradation

- `apiFetch` catches network errors, `401` (prompts login redirect preserving `next`), `429` (displays rate-limit notice), and `5xx` (renders non-blocking alert inside the chart/widget container while preserving any cached state).

---

## 12. Testing Architecture

### 12.1 Tooling & Configuration (`pytest.ini`)

- **Runner:** `pytest` + `pytest-django`
- **Test Data:** `factory_boy` model factories per app (deterministic, avoiding fragile JSON fixtures)
- **External API Mocking:** `responses` (intercepts `requests` calls to NSIDC, NOAA, NASA, Copernicus — zero live network calls in CI)
- **Coverage:** `pytest-cov` targeting **≥ 80%** line coverage across `apps/`

### 12.2 Test Pyramid & Coverage Scope

| Layer | Location | What It Verifies |
|---|---|---|
| **Unit Tests** | `apps/*/tests/test_models.py`, `test_validators.py` | Custom `UserManager`, `Bookmark` / `Registration` / `PollVote` unique constraints, climate physical-bounds validators, citation formatting, file size/extension validators |
| **Service Tests** | `apps/climate/tests/test_services.py`, `apps/dashboard/tests/test_services.py` | Fetch–validate–cache–serve cycle across all 4 providers: valid sync, HTTP 500/timeout preserving existing DB rows (`is_stale=True`), invalid/NaN rejection, role-based dashboard ordering |
| **API Tests** | `apps/*/tests/test_api.py` | All 18+ DRF endpoints: anonymous read-only vs `401`/`403` on writes, `IsOwnerOrReadOnly` cross-user edit denial, `IsModeratorOrAdmin` gates, atomic single-vote enforcement, pagination, search/filter query params, throttling |
| **Template & Auth Flow Tests** | `apps/*/tests/test_views.py`, `tests/test_smoke_flows.py` | Email signup & login, Google OAuth onboarding redirect, open-redirect prevention on `?next=`, CSRF enforcement, brute-force lockout counter, custom `404`/`403` rendering, JSON script payload escaping |

### 12.3 Pre-Merge & Pre-Deploy Verification Commands

```bash
# 1. Run full test suite with coverage gate
pytest --cov=apps --cov-report=term-missing --cov-fail-under=80

# 2. Verify no unapplied or missing migrations
python manage.py makemigrations --check --dry-run

# 3. Validate production deployment security settings
DJANGO_SETTINGS_MODULE=config.settings.prod python manage.py check --deploy
```
