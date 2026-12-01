# PolarSphere Proactive Security Audit (`SECURITY_AUDIT.md`)

**Audit Type:** Proactive Greenfield Architecture & Configuration Security Audit  
**Target Stack:** Python, Django, Django REST Framework (DRF), MySQL, Django Templates, Bootstrap 5, Vanilla JavaScript  
**Baseline Reference:** `SECURITY.md` (covers PBKDF2 hashing, session cookie flags, Google OAuth, role matrix, core Django middleware, CSRF, XSS, SQLi, file uploads, and API security)  
**Scope:** Pre-implementation security baseline across `polarsphere` settings, `accounts`, `core`, `research`, `climate`, `observatory`, `events`, `community`, `media_center`, `learning`, frontend templates/JS, MySQL database, and deployment configuration.

---

## Executive Summary

PolarSphere is a greenfield polar science outreach, knowledge repository, climate intelligence, and community engagement platform. While `SECURITY.md` establishes strong foundational security intentions (Django ORM usage, `CsrfViewMiddleware`, template auto-escaping, PBKDF2 hashing, session cookie flags, Google OAuth verified-email checks, and basic file upload limits), no application code has been written yet. Conducting this proactive audit prior to Phase 1 implementation identifies **25 concrete security risks and architectural gaps**—including **2 Critical**, **13 High**, **8 Medium**, **1 Low**, and **1 Informational** findings—so they are engineered out from the first commit rather than retrofitted after schema migrations or production deployment.

---

### Finding SEC-001: Insecure or Hardcoded `SECRET_KEY` Management
- **Severity:** HIGH
- **Category:** Secrets Management & Cryptographic Configuration
- **Affected Component:** `polarsphere/settings.py`, `.env`, deployment environment
- **Description:** Django uses `SECRET_KEY` for cryptographic signing of sessions, CSRF tokens, password reset tokens, and signed cookies. In greenfield templates and local setups (e.g., placeholder values like `change-me` or default generated keys committed to version control), a weak, predictable, or leaked `SECRET_KEY` compromises all cryptographic guarantees across the platform.
- **Impact:** An attacker who obtains or guesses `SECRET_KEY` can forge session cookies to impersonate any user (including admins), bypass CSRF protections, generate valid password reset tokens, and tamper with signed messages.
- **Current Status:** `SECURITY.md` states `SECRET_KEY` must live in `.env` and not in Git, but there is no runtime validation enforcing minimum entropy, absence of default placeholders, or key rotation strategy.
- **Recommendation:**
  - Load `SECRET_KEY` strictly from environment variables via `os.environ["SECRET_KEY"]` in production with no hardcoded fallback.
  - Enforce a startup assertion in `settings/production.py` verifying `len(SECRET_KEY) >= 50` and at least 5 unique characters, rejecting placeholder strings such as `change-me` or `django-insecure-`.
  - Generate keys using `django.core.management.utils.get_random_secret_key()` or `secrets.token_urlsafe(64)`.
  - Configure `SECRET_KEY_FALLBACKS` during scheduled key rotations so active user sessions are not abruptly invalidated.
- **Verification:**
  - Confirm `django-insecure-` and fallback defaults do not appear in any `settings/*.py` file (`grep -rn "SECRET_KEY" backend/`).
  - Verify application startup fails with `ImproperlyConfigured` when `SECRET_KEY` is unset or shorter than 50 characters under production settings.

---

### Finding SEC-002: `DEBUG = True` Exposure Risk in Production Environments
- **Severity:** CRITICAL
- **Category:** Security Misconfiguration & Information Disclosure
- **Affected Component:** `polarsphere/settings.py`, WSGI/ASGI entrypoint, `.env`
- **Description:** Enabling `DEBUG = True` in a deployed Django environment causes unhandled exceptions to render detailed stack traces, local variable values, SQL queries, installed apps, and sanitized—or inadvertently unsanitized—environment settings directly in HTTP responses. Greenfield projects frequently ship with a single `settings.py` defaulting `DEBUG = True` or parsing truthy strings improperly (e.g., `DEBUG = os.getenv("DEBUG", True)` where `"False"` evaluates truthy in Python).
- **Impact:** Attackers can intentionally trigger 404/500 errors (for example via malformed API payloads or invalid URLs) to harvest internal file paths, database schema details, `SECRET_KEY` fragments, NASA/Copernicus API tokens, and Google OAuth credentials, accelerating full system compromise.
- **Current Status:** `SECURITY.md` mandates `DEBUG = False` in production, and the checklist includes `python manage.py check --deploy`, but settings splitting and strict boolean parsing are not yet defined.
- **Recommendation:**
  - Split settings into `settings/base.py`, `settings/local.py`, and `settings/production.py`, with `DEBUG = False` hardcoded in `settings/production.py`.
  - If environment-driven, parse strictly (`os.environ.get("DJANGO_DEBUG", "false").lower() == "true"`) and default to `False`.
  - Set `ALLOWED_HOSTS` explicitly from a comma-separated allowlist (never `["*"]`).
  - Configure custom `400.html`, `403.html`, `404.html`, and `500.html` Django templates and DRF custom exception handling so internal tracebacks never reach clients.
- **Verification:**
  - Run `DJANGO_SETTINGS_MODULE=polarsphere.settings.production python manage.py check --deploy` and confirm zero `security.W018` (`DEBUG` set to `True`) warnings.
  - Trigger a deliberate unhandled exception and nonexistent route in staging and verify a generic 500/404 page or JSON error is returned without stack traces.

---

### Finding SEC-003: Missing Custom User Model (`AUTH_USER_MODEL`) Prior to Initial Migration
- **Severity:** CRITICAL
- **Category:** Identity Architecture & Data Modeling
- **Affected Component:** `accounts/models.py`, `polarsphere/settings.py`, initial database migrations
- **Description:** Django's official security and architectural guidance strongly recommends defining a custom user model (`AbstractUser` or `AbstractBaseUser`) before running `makemigrations` or `migrate` for the first time. PolarSphere requires email-based login (rather than username-first login), user roles (Researcher, Student, Educator, Policymaker, Public, Moderator, Admin), institution, country, and interests. Using Django's default `auth.User` creates an immutable foreign-key dependency graph across `django_admin_log`, `django-allauth`, `research`, `events`, and `community` tables, making later migration to an email-first custom user model error-prone and hazardous.
- **Impact:** Changing `AUTH_USER_MODEL` mid-project requires destructive database schema surgery or risky manual migration rewriting in MySQL, risking orphaned foreign keys, broken OAuth account linkages, authentication bypass bugs during transitions, and inconsistent email uniqueness constraints.
- **Current Status:** `SECURITY.md` specifies email login and user profile attributes (`role`, `institution`, `country`, `interests`) but does not specify a custom `AUTH_USER_MODEL` before the initial migration.
- **Recommendation:**
  - Create `accounts.User` subclassing `AbstractUser` (or `AbstractBaseUser` + `PermissionsMixin`) in Phase 1 before executing any database migrations.
  - Configure `USERNAME_FIELD = "email"`, enforce `email = models.EmailField(unique=True)`, remove or decouple mandatory `username`, and set `AUTH_USER_MODEL = "accounts.User"` in `settings/base.py`.
  - Use `django.contrib.auth.get_user_model()` and `settings.AUTH_USER_MODEL` consistently across all foreign keys in `research`, `events`, `community`, and `learning`.
  - Keep authorization roles strictly separate from self-selected persona types (`researcher`, `student`, `educator`, `policymaker`, `public`) so users cannot escalate into `moderator` or `admin` privileges via profile updates.
- **Verification:**
  - Confirm `AUTH_USER_MODEL = "accounts.User"` is present in `settings/base.py` prior to `0001_initial.py`.
  - Inspect `accounts/migrations/0001_initial.py` and verify `email` has a unique constraint in MySQL (`SHOW INDEX FROM accounts_user;`).

---

### Finding SEC-004: Legacy Password Hashing (PBKDF2) Instead of Memory-Hard Argon2id
- **Severity:** MEDIUM
- **Category:** Cryptography & Credential Storage
- **Affected Component:** `polarsphere/settings.py` (`PASSWORD_HASHERS`), `accounts` authentication
- **Description:** `SECURITY.md` relies on Django's default `PBKDF2PasswordHasher`. While PBKDF2-SHA256 is compliant with legacy standards, it is not memory-hard and can be brute-forced substantially faster on modern GPUs and ASICs compared to Argon2id, the OWASP-recommended primary password hashing algorithm.
- **Impact:** If the MySQL `accounts_user` table is exposed via a backup leak or secondary vulnerability, attackers with GPU clusters can crack weak or moderately complex user passwords significantly faster under PBKDF2 than under memory-hard Argon2id.
- **Current Status:** `SECURITY.md` specifies Django's default PBKDF2 hasher without Argon2id configured.
- **Recommendation:**
  - Install `argon2-cffi` (`django[argon2]`) in `requirements.txt`.
  - Configure `PASSWORD_HASHERS` in `settings/base.py` with `Argon2PasswordHasher` first, retaining PBKDF2 hashers below it for seamless verification if any accounts exist:
    ```python
    PASSWORD_HASHERS = [
        "django.contrib.auth.hashers.Argon2PasswordHasher",
        "django.contrib.auth.hashers.PBKDF2PasswordHasher",
        "django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher",
    ]
    ```
  - Retain all four Django `AUTH_PASSWORD_VALIDATORS` (`UserAttributeSimilarityValidator`, `MinimumLengthValidator` with `min_length=10` or `12`, `CommonPasswordValidator`, `NumericPasswordValidator`).
- **Verification:**
  - Create a test user via registration or `createsuperuser` and verify the stored `password` column in MySQL begins with `argon2$argon2id$`.

---

### Finding SEC-005: Missing Brute-Force and Login Rate Limiting Enforcement
- **Severity:** HIGH
- **Category:** Authentication & Abuse Prevention
- **Affected Component:** Login views (`/accounts/login/`), password reset endpoints, `django-allauth` views, cache backend
- **Description:** `SECURITY.md` mentions adding "a simple limit on failed logins per account and IP" using a custom check. Ad-hoc custom database counters are frequently susceptible to race conditions, IP spoofing via untrusted `X-Forwarded-For` headers, and missing coverage on password reset, registration, and OAuth endpoints.
- **Impact:** Without robust, atomic rate limiting across all credential endpoints, attackers can execute credential stuffing, distributed password spraying, email enumeration via timing/reset floods, and SMS/email relay abuse.
- **Current Status:** `SECURITY.md` describes brute-force protection conceptually, with no chosen library (`django-axes` or `django-ratelimit`), proxy header trust model, or cache backend defined.
- **Recommendation:**
  - Integrate `django-axes` (or `django-ratelimit` backed by Redis/Memcached atomic increments) on login, admin login, and password-reset endpoints.
  - Configure `AXES_FAILURE_LIMIT = 5`, `AXES_COOLOFF_TIME = timedelta(minutes=15)`, `AXES_LOCKOUT_PARAMETERS = [["username", "ip_address"]]`, and `AXES_RESET_ON_SUCCESS = True`.
  - Explicitly define trusted reverse-proxy headers (`AXES_IPWARE_META_PRECEDENCE_ORDER`) matching the Nginx deployment topology so attackers cannot spoof `X-Forwarded-For` to bypass lockouts or lock out legitimate users.
  - Ensure login and password reset responses return identical HTTP status codes, messages, and comparable response times regardless of whether an email exists.
- **Verification:**
  - Submit 6 consecutive failed login attempts from a test IP/account and verify the 6th attempt returns HTTP `429` or `403` lockout response and creates an audit log entry.
  - Verify spoofed `X-Forwarded-For` headers from untrusted clients do not reset the lockout counter.

---

### Finding SEC-006: Absence of Explicit Session Timeout and Inactivity Expiration
- **Severity:** MEDIUM
- **Category:** Session Management
- **Affected Component:** `polarsphere/settings.py`, Django session middleware, login views
- **Description:** `SECURITY.md` configures `SESSION_COOKIE_HTTPONLY`, `SESSION_COOKIE_SECURE`, `SESSION_COOKIE_SAMESITE = "Lax"`, and notes "Remember me sets a longer session; otherwise the session ends when the browser closes." However, relying solely on `SESSION_EXPIRE_AT_BROWSER_CLOSE = True` does not enforce a server-side idle timeout (browsers often restore session cookies across restarts), and `SESSION_COOKIE_AGE` defaults to 2 weeks (1,209,600 seconds) if not overridden.
- **Impact:** On shared lab, university, library, or classroom computers (common for PolarSphere's student, researcher, and educator personas), unattended or browser-restored sessions remain valid on the server for up to 14 days, enabling session hijacking.
- **Current Status:** `SECURITY.md` defines cookie flags and browser-close behavior, but lacks explicit `SESSION_COOKIE_AGE`, sliding inactivity expiration, and session regeneration controls.
- **Recommendation:**
  - Set `SESSION_COOKIE_AGE = 3600` (1 hour) or `7200` (2 hours) for standard authenticated sessions, with `SESSION_SAVE_EVERY_REQUEST = True` (or lightweight custom middleware updating an `last_activity` timestamp every 60 seconds to avoid excessive DB writes) to enforce idle expiration.
  - Restrict "Remember me" maximum lifetime to `1209600` (14 days) for standard users and disallow persistent "Remember me" sessions for `is_staff` / `is_superuser` / Moderator accounts.
  - Call `request.session.cycle_key()` upon authentication and privilege changes, and `django.contrib.auth.logout(request)` on sign-out to flush server-side session records.
  - Schedule `python manage.py clearsessions` via daily cron to purge expired MySQL `django_session` rows.
- **Verification:**
  - Inspect `django_session.expire_date` in MySQL after login with and without "Remember me" and confirm expected TTLs.
  - Replay a session cookie after the inactivity timeout has elapsed and verify the server rejects it with `401`/`302` to login.

---

### Finding SEC-007: Missing Content Security Policy (CSP) Implementation
- **Severity:** HIGH
- **Category:** Client-Side Defense-in-Depth & HTTP Headers
- **Affected Component:** Django middleware (`django-csp`), Nginx configuration, Django templates, Bootstrap 5 / Chart.js / Leaflet / vanilla JS
- **Description:** `SECURITY.md` recommends a Content Security Policy allowing only the site itself and required tile/image/font sources, but does not specify a Django implementation mechanism (`django-csp`), nonce-based script handling, or strict directives (`default-src`, `script-src`, `object-src`, `base-uri`, `frame-ancestors`). In a Django templates + Bootstrap 5 + vanilla JS architecture, developers frequently embed inline `<script>` blocks (e.g., passing chart JSON or initializing Bootstrap tooltips), which tempts teams to add `'unsafe-inline'` to `script-src`, effectively neutralizing CSP's XSS protection.
- **Impact:** Without a strict, nonce-based CSP, any stored or reflected XSS vulnerability in community posts, research metadata, or map popups can execute arbitrary inline or third-party JavaScript, exfiltrate CSRF tokens/data, and perform authenticated actions on behalf of users.
- **Current Status:** Mentioned at a high level in `SECURITY.md` without directives, library selection, or inline-script elimination rules.
- **Recommendation:**
  - Install and configure `django-csp` (`CSPMiddleware`) in `MIDDLEWARE`.
  - Enforce a strict baseline policy without `'unsafe-inline'` or `'unsafe-eval'` in `script-src`:
    - `default-src 'self'`
    - `script-src 'self' 'nonce-<random>'` (or strictly self-hosted static bundles via Django `staticfiles`)
    - `style-src 'self'` (avoiding inline `style=""` attributes; use Bootstrap 5 utility classes)
    - `img-src 'self' data: https://*.tile.openstreetmap.org https://server.arcgisonline.com` (restricted explicitly to used map tile and media hosts)
    - `object-src 'none'`
    - `base-uri 'self'`
    - `form-action 'self'`
    - `frame-ancestors 'none'`
  - Pass structured server data to vanilla JS safely using Django's `{{ data|json_script:"element-id" }}` template tag and read it via `JSON.parse(document.getElementById("element-id").textContent)` rather than inline `<script>` variable interpolation.
  - Deploy initially with `Content-Security-Policy-Report-Only` and a `report-uri` / `report-to` endpoint during staging, then switch to enforcing mode before launch.
- **Verification:**
  - Inspect HTTP response headers via `curl -I` on HTML pages and confirm `Content-Security-Policy` is present and contains no `'unsafe-inline'` or `'unsafe-eval'` in `script-src`.
  - Verify browser DevTools Console reports zero CSP violations across Climate Dashboard, Global Polar Map, Community Hub, and Media Center.

---

### Finding SEC-008: Insufficient File Upload MIME Type, Magic-Byte, and Content Validation
- **Severity:** HIGH
- **Category:** File Upload Security
- **Affected Component:** `research` (PDFs), `media_center` (photos, videos), `learning` (PPTX/PDF resources), `accounts` (profile avatars)
- **Description:** `SECURITY.md` notes checking "both the file extension and the real content type" and re-saving profile pictures with Pillow. Relying on Django's `UploadedFile.content_type` (which comes from the client's `Content-Type` multipart header) or file extension alone is trivially bypassed. Furthermore, uploading SVG images (even as staff), malicious PDFs with embedded JavaScript/actions, polyglot files, or oversized image decompression bombs (`Image.MAX_IMAGE_PIXELS`) poses severe risks if not validated at the binary level.
- **Impact:** Attackers (or compromised/malicious accounts) could upload disguised HTML/SVG payloads leading to stored XSS, malicious executables, malformed images triggering memory exhaustion DoS in Pillow workers, or oversized files exhausting disk storage.
- **Current Status:** `SECURITY.md` outlines intended upload types, size limits, random filenames, and Pillow re-encoding for avatars, but lacks magic-byte inspection (`python-magic`), SVG prohibition, decompression bomb limits, and streaming size enforcement.
- **Recommendation:**
  - Validate file signatures (magic bytes) server-side using `python-magic` (`libmagic`) against an explicit allowlist of MIME types and extensions (e.g., `.pdf` -> `application/pdf`, `.jpg`/`.jpeg` -> `image/jpeg`, `.png` -> `image/png`, `.webp` -> `image/webp`, `.mp4` -> `video/mp4`, `.pptx` -> `application/vnd.openxmlformats-officedocument.presentationml.presentation`).
  - Explicitly block `.svg`, `.html`, `.htm`, `.js`, and archive/executable formats from user and standard media uploaders.
  - Enforce upload size limits both at Nginx (`client_max_body_size`) and in Django validators before reading entire files into memory.
  - Configure `Image.MAX_IMAGE_PIXELS` (e.g., `25_000_000`), verify images with `Image.verify()`, and re-encode all uploaded images (not just avatars) through Pillow to strip EXIF/GPS metadata and embedded payloads.
  - Generate UUID-based storage paths (`uuid.uuid4().hex + ext`) and never construct filesystem paths from `uploaded_file.name`.
- **Verification:**
  - Attempt to upload an `.html` or `.svg` file renamed to `.png` or `.pdf` with a spoofed `Content-Type: image/png` header and verify the validator rejects it with `400 Bad Request`.
  - Upload a JPEG containing EXIF GPS tags and confirm the saved image file contains stripped metadata.

---

### Finding SEC-009: Missing Django REST Framework (DRF) API Rate Limiting and Throttling
- **Severity:** HIGH
- **Category:** API Security & Availability
- **Affected Component:** `polarsphere/settings.py` (`REST_FRAMEWORK`), `climate`, `research`, `observatory`, `core` search endpoints
- **Description:** `SECURITY.md` specifies DRF permissions (`IsAuthenticatedOrReadOnly`) and limited page sizes, but does not configure DRF's `DEFAULT_THROTTLE_CLASSES` or `DEFAULT_THROTTLE_RATES`. Endpoints such as `/api/search/?q=`, `/api/climate/...`, `/api/polls/<id>/vote/`, and `/api/events/<id>/register/` perform database queries or trigger cached/external climate lookups.
- **Impact:** Without per-IP and per-user API throttling, unauthenticated or authenticated attackers can scrape the entire research repository, exhaust MySQL connections via expensive search queries (`icontains` scans), spam community/poll endpoints, or induce denial of service across the application.
- **Current Status:** `SECURITY.md` does not define DRF throttling classes or per-endpoint burst/sustained rate quotas.
- **Recommendation:**
  - Configure global DRF throttling in `settings/base.py`:
    ```python
    REST_FRAMEWORK = {
        "DEFAULT_THROTTLE_CLASSES": [
            "rest_framework.throttling.AnonRateThrottle",
            "rest_framework.throttling.UserRateThrottle",
            "rest_framework.throttling.ScopedRateThrottle",
        ],
        "DEFAULT_THROTTLE_RATES": {
            "anon": "60/minute",
            "user": "200/minute",
            "search": "30/minute",
            "write_burst": "15/minute",
        },
        "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
        "PAGE_SIZE": 20,
    }
    ```
  - Apply stricter `ScopedRateThrottle` limits (`search`, `write_burst`) to `/api/search/`, `/api/polls/<id>/vote/`, discussion creation, and report submission endpoints.
  - Enforce a hard upper bound on `max_page_size` (e.g., `100`) in a custom pagination class so clients cannot pass `?page_size=100000`.
- **Verification:**
  - Send 65 rapid `GET` requests to `/api/papers/` as an anonymous user and verify HTTP `429 Too Many Requests` with a `Retry-After` header is returned after the 60th request.

---

### Finding SEC-010: Insecure Direct Object Reference (IDOR) Risks in User-Owned and Role-Gated Resources
- **Severity:** HIGH
- **Category:** Broken Access Control (Authorization)
- **Affected Component:** `accounts` (profiles), `research` (bookmarks), `events` (registrations, certificates), `community` (threads, comments, reports), DRF ViewSets/APIViews
- **Description:** PolarSphere exposes object-level actions for bookmarks, event registrations, attendance certificates, user profiles (with privacy visibility toggles), community posts/comments, and moderation reports. If Django views or DRF ViewSets look up objects solely by primary key (`pk` or `id`) from URL parameters (e.g., `Bookmark.objects.get(pk=pk)` or `Profile.objects.get(pk=pk)`) without scoping the queryset to `request.user` or checking DRF object-level permissions (`has_object_permission`), users can access or modify records belonging to other accounts.
- **Impact:** Any authenticated user—or unauthenticated visitor if `IsAuthenticated` is omitted—could view private researcher profiles, download another user's event certificate, delete other users' bookmarks, or edit/delete other community members' posts and comments.
- **Current Status:** `SECURITY.md` states the rule ("Always filter by `request.user` in the query"), but no object-level DRF permission classes (`IsOwnerOrReadOnly`), scoped `get_queryset()` patterns, or private-profile field serializers are yet enforced in code.
- **Recommendation:**
  - Implement a reusable DRF object permission class `IsOwnerOrModerator` and enforce `self.check_object_permissions(request, obj)` in all `APIView` and `ModelViewSet` detail methods.
  - Scope user-private querysets directly in `get_queryset()` (e.g., `Bookmark.objects.filter(user=self.request.user)`, `Registration.objects.filter(user=self.request.user)`).
  - For public profile views, respect the user's `visibility` setting at the serializer/queryset layer so private fields (`email`, `institution`, saved items) are never serialized for other users.
  - Verify event certificate downloads check both `registration.user == request.user` and `registration.attended is True`.
- **Verification:**
  - Write automated pytest/Django test cases creating two users (User A and User B) and asserting that User B receives `403 Forbidden` or `404 Not Found` when attempting `GET`/`PATCH`/`DELETE` on User A's bookmarks, registrations, certificates, private profile, and community posts.

---

### Finding SEC-011: Cross-Site Scripting (XSS) via Unsafe Template Filters and Vanilla JS DOM Sinks
- **Severity:** HIGH
- **Category:** Injection & Client-Side Security (XSS)
- **Affected Component:** Django templates (`templates/**/*.html`), `static/js/**/*.js`, `community`, `research`, `observatory` (Leaflet popups), `media_center` (stories)
- **Description:** Although Django templates auto-escape `{{ variable }}` outputs by default, PolarSphere uses Bootstrap 5 + vanilla JS to render interactive elements such as Leaflet marker popups, dynamic search results (`/explore`), Chart.js tooltips, community comments, and admin-authored expedition stories/plain-language summaries. Common pitfalls include using `|safe` or `{% autoescape off %}` on rich-text fields, interpolating user data into `element.innerHTML` / `insertAdjacentHTML()` in vanilla JS, or rendering unvalidated `href="{{ url }}"` attributes (allowing `javascript:` URIs).
- **Impact:** Stored or DOM-based XSS allows attackers to execute arbitrary JavaScript in victims' browsers—stealing CSRF tokens, hijacking actions (posting spam, changing profile/email settings, deleting accounts), or attacking admin/moderator sessions when reviewing reported community content.
- **Current Status:** `SECURITY.md` forbids `|safe` on user text and notes escaping text in JS, but provides no HTML sanitization library for admin rich text, no safe DOM construction standard for vanilla JS, and no URL scheme validation rule.
- **Recommendation:**
  - Strictly prohibit `|safe` and `mark_safe()` on any user-supplied content (forum threads, comments, Ask a Scientist questions, profile fields).
  - For admin-authored rich content (expedition stories, paper summaries), sanitize HTML on save and before rendering using `nh3` (fast Rust-based Python HTML sanitizer replacing deprecated `bleach`) with a minimal allowlist of tags (`p`, `strong`, `em`, `ul`, `ol`, `li`, `a`, `h2`, `h3`, `blockquote`) and protocols (`https`, `mailto`).
  - In vanilla JS (search results, Leaflet popups, poll updates), construct DOM nodes exclusively with `document.createElement()` and `element.textContent` (never `innerHTML` or template literals containing API data).
  - Validate all user/admin-submitted URLs (e.g., external paper links, webinar links, media URLs) so only `http://` and `https://` schemes are accepted and rendered in `href` attributes.
- **Verification:**
  - Run `grep -rn "|safe\|autoescape off\|mark_safe\|innerHTML\|outerHTML\|insertAdjacentHTML" backend/` in CI and require explicit security review approval for any match.
  - Submit XSS payloads (`<img src=x onerror=alert(1)>`, `javascript:alert(1)`) into community posts, search queries, and profile fields, and verify literal escaped rendering with zero script execution.

---

### Finding SEC-012: Unvalidated Open Redirects in Login, Logout, and OAuth `next` Parameters
- **Severity:** MEDIUM
- **Category:** Input Validation & Phishing Protection
- **Affected Component:** `accounts` login/logout views, `django-allauth` callbacks, frontend redirect links (`/login?next=...`)
- **Description:** PolarSphere's user flows redirect unauthenticated users to login with a `?next=` parameter (e.g., when clicking Bookmark, Register for Event, or Vote) and return them afterward. If the application redirects directly to `request.GET.get("next")` or `request.POST.get("next")` without validating the target host and scheme, attackers can craft URLs like `/accounts/login/?next=https://evil-phishing.example` or `//evil-phishing.example`.
- **Impact:** Attackers can abuse PolarSphere's trusted domain in phishing campaigns to silently redirect authenticated researchers, policymakers, or students to credential-harvesting clones immediately after login.
- **Current Status:** `SECURITY.md` states "Validate any `next` URL after login is on the same site," but does not specify Django's `url_has_allowed_host_and_scheme` helper or `django-allauth` redirect adapter enforcement.
- **Recommendation:**
  - Use Django's built-in `django.utils.http.url_has_allowed_host_and_scheme(next_url, allowed_hosts={request.get_host()}, require_https=request.is_secure())` before executing any redirect; fall back to `resolve_url(settings.LOGIN_REDIRECT_URL)` if validation fails.
  - Reject protocol-relative URLs (`//...`) and control characters (`\r`, `\n`, `\t`).
  - Configure `LOGIN_REDIRECT_URL`, `LOGOUT_REDIRECT_URL`, and `django-allauth` `ACCOUNT_ADAPTER` / `is_safe_url` consistently.
- **Verification:**
  - Test `/accounts/login/?next=https://example.com`, `?next=//example.com`, and `?next=/\example.com` after valid login and verify the browser redirects strictly to the default `/dashboard/` route rather than any external host.

---

### Finding SEC-013: Missing Production HTTP Security Headers and HSTS Configuration
- **Severity:** HIGH
- **Category:** Transport & Browser Security Headers
- **Affected Component:** `polarsphere/settings.py`, Django `SecurityMiddleware`, `XFrameOptionsMiddleware`, Nginx reverse proxy
- **Description:** In a Django-rendered application, HTTP security headers protect users against protocol downgrade attacks, clickjacking, MIME-sniffing, referrer leakage of reset tokens, and cross-origin data leaks. `SECURITY.md` mentions `SECURE_SSL_REDIRECT`, `SECURE_HSTS_SECONDS`, `SECURE_CONTENT_TYPE_NOSNIFF`, `SECURE_REFERRER_POLICY`, and `XFrameOptionsMiddleware`, yet key production parameters (`SECURE_HSTS_INCLUDE_SUBDOMAINS`, `SECURE_HSTS_PRELOAD`, `SECURE_PROXY_SSL_HEADER`, `X_FRAME_OPTIONS = "DENY"`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`) remain unspecified. Additionally, running behind Nginx without `SECURE_PROXY_SSL_HEADER` can cause infinite redirect loops when `SECURE_SSL_REDIRECT = True`.
- **Impact:** Missing or misconfigured headers leave users vulnerable to SSL-stripping on public Wi-Fi, clickjacking overlays on state-changing buttons (such as deleting accounts or voting), referrer leakage of sensitive query parameters, and cross-origin window access.
- **Current Status:** Partially documented in `SECURITY.md`, missing concrete values for production `SecurityMiddleware` settings and reverse-proxy SSL termination alignment.
- **Recommendation:**
  - Enable `django.middleware.security.SecurityMiddleware` as the first middleware and `XFrameOptionsMiddleware` in `settings/base.py`.
  - Configure in `settings/production.py`:
    - `SECURE_SSL_REDIRECT = True`
    - `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")` (with Nginx explicitly overwriting `X-Forwarded-Proto` so clients cannot spoof it)
    - `SECURE_HSTS_SECONDS = 31536000` (start with `300` during rollout, then raise to 1 year)
    - `SECURE_HSTS_INCLUDE_SUBDOMAINS = True`
    - `SECURE_HSTS_PRELOAD = True`
    - `SECURE_CONTENT_TYPE_NOSNIFF = True`
    - `SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"` (or `"same-origin"`)
    - `SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"`
    - `X_FRAME_OPTIONS = "DENY"`
  - Add a `Permissions-Policy` header at Nginx or via middleware (e.g., `geolocation=(), microphone=(), camera=(), payment=()`).
- **Verification:**
  - Execute `python manage.py check --deploy` and confirm zero security header warnings (`W004`, `W005`, `W008`, `W012`, `W016`, `W019`).
  - Inspect live HTTPS responses with `curl -I` and verify all security headers are emitted once (without duplicate conflicting headers between Nginx and Django).

---

### Finding SEC-014: Google OAuth Account Linking and State Validation Risks
- **Severity:** HIGH
- **Category:** Authentication & Federated Identity (OAuth 2.0)
- **Affected Component:** `accounts`, `django-allauth` socialaccount configuration, `.env`
- **Description:** PolarSphere supports Google OAuth login alongside email/password registration. If `django-allauth` is configured with `SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT = True` without verifying email ownership, or if `SOCIALACCOUNT_LOGIN_ON_GET = True` is enabled, attackers can perform Login CSRF or pre-hijack/take over existing accounts. Similarly, failing to enforce PKCE (`OAUTH_PKCE_ENABLED`) and strict `email_verified` verification weakens OAuth flows.
- **Impact:** An attacker could force a victim's browser to authenticate into an attacker-controlled Google session (Login CSRF) or merge an unverified external account with an existing PolarSphere researcher/moderator account.
- **Current Status:** `SECURITY.md` notes storing Google client ID/secret in `.env`, registering exact redirect URIs, and accepting verified emails only, but omits `django-allauth` anti-CSRF (`POST`-only login initiation) and account-linking protections.
- **Recommendation:**
  - Use `django-allauth` with `SOCIALACCOUNT_LOGIN_ON_GET = False` (requiring a CSRF-protected `POST` request to initiate Google OAuth).
  - Set `SOCIALACCOUNT_EMAIL_VERIFICATION = "mandatory"` and `SOCIALACCOUNT_ADAPTER` / Google provider settings with `"VERIFIED_EMAIL": True` and `"OAUTH_PKCE_ENABLED": True`.
  - Allow automatic email connection (`SOCIALACCOUNT_EMAIL_AUTHENTICATION = True`) **only** when the provider guarantees `verified_email=True` (Google) and disable it for any future unverified providers; require password re-authentication before unlinking or changing primary email.
  - Register exact production HTTPS callback URLs in Google Cloud Console and never include wildcard or `http://` production redirect URIs.
- **Verification:**
  - Confirm `GET /accounts/google/login/` renders a confirmation form (or rejects direct GET redirect) when `SOCIALACCOUNT_LOGIN_ON_GET = False`.
  - Test OAuth callback tampering (modified `state` parameter) and verify `django-allauth` rejects the request with a state mismatch error.

---

### Finding SEC-015: Exposed Default Django Admin Portal (`/admin/`) and Missing Admin Hardening
- **Severity:** MEDIUM
- **Category:** Access Control & Administrative Interface
- **Affected Component:** `polarsphere/urls.py`, `django.contrib.admin`, staff/moderator accounts
- **Description:** The Django admin portal controls all site content—research papers, climate datasets, stations, events, user accounts, roles, and moderation reports. Leaving it at `/admin/` exposes it to automated scanners and credential stuffing. Furthermore, staff users only having password authentication (without MFA or IP/rate restrictions) creates a high-value single point of failure.
- **Impact:** Compromise of a single staff or superuser password grants full read/write control over PolarSphere's database, uploaded media, and user accounts.
- **Current Status:** `SECURITY.md` states the admin site should use a hard-to-guess URL (not `/admin/`), staff accounts only, and strong passwords, but does not include MFA, session isolation, or admin honeypot/audit logging.
- **Recommendation:**
  - Mount `admin.site.urls` at an environment-configured, non-guessable path (e.g., `os.environ["DJANGO_ADMIN_URL"]`) and remove `/admin/` from `urls.py` (optionally placing `django-admin-honeypot` or returning `404` at `/admin/`).
  - Require Multi-Factor Authentication (TOTP via `django-allauth` MFA or `django-otp`) for all `is_staff` and `is_superuser` accounts before granting access to the admin portal.
  - Restrict admin login rates strictly via `django-axes` and optionally limit admin path access at Nginx to trusted institutional/VPN IP ranges if operationally feasible.
- **Verification:**
  - Request `/admin/` and verify HTTP `404`.
  - Attempt to access the configured admin URL with a `is_staff=True` account lacking MFA enrollment and verify access is blocked until MFA setup is completed.

---

### Finding SEC-016: Mass Assignment / Over-Posting in DRF Serializers and Django Forms
- **Severity:** HIGH
- **Category:** API Security & Data Integrity
- **Affected Component:** `accounts/serializers.py`, `community/serializers.py`, `events/forms.py`, `research/serializers.py`
- **Description:** Using `fields = "__all__"` or `exclude = (...)` in Django `ModelForm`s or DRF `ModelSerializer`s exposes internal or privileged fields (such as `is_staff`, `is_superuser`, `is_active`, `role`, `is_approved`, `attended`, `certificate_issued`, `user`, or `download_count`) to client-supplied POST/PATCH payloads.
- **Impact:** Attackers can submit extra JSON keys or form parameters during registration, profile update, event registration, or Ask a Scientist submission to escalate privileges, self-approve answers, unlock unearned event certificates, or overwrite record ownership.
- **Current Status:** `SECURITY.md` warns against `__all__` in forms/serializers, but no explicit `fields` / `read_only_fields` contracts or server-side ownership assignment patterns are established yet.
- **Recommendation:**
  - Explicitly define `fields = [...]` on every `ModelForm` and `ModelSerializer`; forbid `fields = "__all__"` across the codebase.
  - Mark server-controlled fields (`id`, `user`, `created_at`, `is_approved`, `attended`, `download_count`) in `read_only_fields` and assign `user=request.user` inside `perform_create()` or form `save(commit=False)` rather than accepting `user` from request input.
  - Maintain strict separation between `Profile.persona` (`researcher`, `student`, etc.) and authorization flags (`is_staff`, `groups`, `is_moderator`), never exposing authorization fields in any public or profile serializer.
- **Verification:**
  - Send a `PATCH /api/me/` payload containing `{"is_staff": true, "is_superuser": true, "role": "admin"}` and verify these fields are ignored/rejected and remain unchanged in MySQL.

---

### Finding SEC-017: Server-Side Request Forgery (SSRF) and Unvalidated External Climate API Ingestion
- **Severity:** HIGH
- **Category:** Server-Side Request Forgery & Third-Party Integration
- **Affected Component:** `climate` module (NASA EarthData, NSIDC, NOAA, Copernicus integrations), management commands, URL preview/media fields
- **Description:** PolarSphere integrates with external scientific APIs (NASA EarthData, NSIDC, NOAA Climate, Copernicus Climate) using `requests` and also stores external media/recording links. If any server-side fetch accepts user-influenced parameters (e.g., bounding boxes, date strings, dataset IDs, or webhook/media URLs) without strict validation and URL construction against hardcoded base hosts, attackers could manipulate requests (path traversal/query injection in upstream API URLs or SSRF to `169.254.169.254` cloud metadata / internal services). Additionally, parsing unvalidated JSON/CSV responses from external sources without schema validation can corrupt stored climate series or trigger Chart.js rendering errors.
- **Impact:** SSRF can leak cloud instance credentials, internal MySQL/Redis endpoints, or NASA/Copernicus API tokens (if redirected to attacker servers via `allow_redirects=True`). Unvalidated external payloads can poison database records or cause application crashes.
- **Current Status:** `SECURITY.md` requires server-only calls, timeouts, caching, and numeric/date validation, but omits redirect restrictions, parameter allowlisting, and SSRF protections.
- **Recommendation:**
  - Hardcode exact HTTPS base URLs (`https://...`) for NASA, NSIDC, NOAA, and Copernicus clients; validate all query parameters (hemisphere, year, month, dataset ID) against strict allowlists/regexes before building requests.
  - Disable automatic HTTP redirects (`allow_redirects=False`) on authenticated requests carrying `NASA_EARTHDATA_TOKEN` or `COPERNICUS_CDS_KEY` so authorization headers are never leaked across redirects.
  - Enforce `timeout=(5, 15)` (connect, read) and response size caps on every `requests` call, and validate returned data types (finite floats/ints, valid ISO dates, expected units) with Pydantic or DRF serializers before persisting to `SeaIceReading` / `TemperatureReading`.
  - Never perform server-side HTTP fetches on user-submitted URLs (e.g., webinar or story links).
- **Verification:**
  - Inspect all `requests.get` / `requests.post` calls to confirm explicit timeouts, `allow_redirects=False` on credentialed calls, and no user-supplied URLs passed directly as targets.
  - Unit-test climate ingestion parsers with malformed, NaN/Infinity, and oversized mock payloads to confirm safe rejection without overwriting cached data.

---

### Finding SEC-018: MySQL Transport Encryption, Least-Privilege Account, and Charset Configuration Gaps
- **Severity:** MEDIUM
- **Category:** Database Security
- **Affected Component:** `polarsphere/settings.py` (`DATABASES`), MySQL server configuration
- **Description:** `SECURITY.md` specifies a non-root MySQL user, strong password, and network restriction to the application server, but does not address MySQL TLS transport encryption (`ssl-mode`), SQL strict mode (`STRICT_TRANS_TABLES`), or `utf8mb4` character set enforcement. Without `STRICT_TRANS_TABLES`, MySQL silently truncates oversized strings or coerces invalid values instead of raising errors, potentially causing silent data corruption or constraint bypasses.
- **Impact:** Unencrypted database connections expose credentials and PII (emails, institutions, session keys) on shared or cloud networks; non-strict SQL modes can allow truncation attacks (e.g., truncating emails or role strings to match existing values).
- **Current Status:** `SECURITY.md` covers basic MySQL user isolation and firewalling, omitting Django `OPTIONS` for strict mode, TLS, and charset.
- **Recommendation:**
  - Configure `DATABASES["default"]["OPTIONS"]` in `settings/base.py` and `production.py`:
    ```python
    "OPTIONS": {
        "charset": "utf8mb4",
        "init_command": "SET sql_mode='STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION'",
        "ssl": {"ca": "/path/to/mysql-ca.pem"} if not DEBUG else {},
    }
    ```
  - Grant the MySQL `polar_user` account only `SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES` (or separate migration user vs. runtime DML-only user `SELECT, INSERT, UPDATE, DELETE`) restricted to the `polarsphere` schema and application host IP (`'polar_user'@'10.0.x.x'`).
  - Disable `LOCAL INFILE` (`local_infile=0`) on the MySQL server and client to prevent arbitrary file read vectors if SQL injection ever occurs.
- **Verification:**
  - Run `SHOW VARIABLES LIKE 'sql_mode';`, `SHOW STATUS LIKE 'Ssl_cipher';`, and `SHOW GRANTS FOR 'polar_user'@'<app_host>';` in MySQL to verify strict mode, active TLS cipher, and least-privilege grants.

---

### Finding SEC-019: SQL Injection Risks in Dynamic Search (`Explore`), Filtering, and Ordering
- **Severity:** HIGH
- **Category:** Injection (SQLi)
- **Affected Component:** `core` (`/api/search/?q=`), `research` filters, `observatory` station search, `climate` queries
- **Description:** PolarSphere provides multi-table search across research, events, stories, and discussions, plus dynamic sorting and filtering (year, category, author, hemisphere, station type). While `SECURITY.md` says "Use the Django ORM only; no string-built SQL," subtle SQLi vectors still occur in Django via `.extra()`, `RawSQL()`, unsanitized `order_by(request.GET.get("sort"))` (which allows column/relation inference or DoS via expensive joins), or `%` string formatting in `.raw()`.
- **Impact:** Any raw SQL string interpolation enables full database compromise (exfiltrating MySQL `accounts_user` hashes, session keys, or altering research/poll data). Unvalidated `order_by` parameters allow error-based information disclosure and heavy join DoS.
- **Current Status:** `SECURITY.md` mandates Django ORM usage, but lacks explicit bans on `.extra()`/`RawSQL` and an allowlist pattern for user-supplied sort/filter keys.
- **Recommendation:**
  - Prohibit `.extra()`, `RawSQL()`, and string-formatted `.raw()` across all apps; if parameterized raw SQL is ever unavoidable, enforce bind parameters (`params=[...]`).
  - Map all user-controlled sort parameters (`?sort=newest`, `?sort=replies`) through a strict Python dictionary allowlist (e.g., `SORT_MAP = {"newest": "-created_at", "most_replies": "-reply_count"}`) before passing to `.order_by()`.
  - Limit search query length (`max_length=100`) and paginate results cleanly using DRF/Django `Paginator`.
- **Verification:**
  - Run static analysis (`bandit -r backend/`) and grep checks for `.raw(`, `.extra(`, `RawSQL`, and `cursor.execute` in CI.
  - Test `/api/search/?q=' OR 1=1--` and `/api/papers/?sort=__password` and verify safe literal escaping / rejection with `400 Bad Request`.

---

### Finding SEC-020: CSRF Vulnerabilities in Vanilla JS `fetch()` Endpoints and Cookie Configuration
- **Severity:** MEDIUM
- **Category:** Session & Request Integrity (CSRF)
- **Affected Component:** `static/js/**/*.js`, Django `CsrfViewMiddleware`, `polarsphere/settings.py`, Bootstrap 5 forms & modals
- **Description:** PolarSphere uses Django templates alongside vanilla JavaScript `fetch()` calls for interactive features (bookmarking papers, voting in polls, registering for events, submitting reports, deleting accounts). If developers disable CSRF via `@csrf_exempt` on DRF `APIView`s to avoid handling CSRF tokens in vanilla JS, or configure `CSRF_COOKIE_HTTPONLY = True` (which prevents vanilla JS from reading the `csrftoken` cookie if not embedded in DOM/headers), AJAX requests either break or tempt insecure workarounds.
- **Impact:** Any state-changing view exempted from CSRF allows malicious third-party websites to silently force authenticated PolarSphere users to cast poll votes, submit forum posts, register for events, or modify profile settings.
- **Current Status:** `SECURITY.md` requires `CsrfViewMiddleware`, `{% csrf_token %}` in POST forms, and `CSRF_COOKIE_SECURE = True`, but does not standardize vanilla JS CSRF token extraction or ban `@csrf_exempt`.
- **Recommendation:**
  - Keep `CsrfViewMiddleware` enabled globally and prohibit `@csrf_exempt` on all session-authenticated endpoints (including all DRF views using `SessionAuthentication`).
  - Keep `CSRF_COOKIE_HTTPONLY = False` (Django default) or render a `<meta name="csrf-token" content="{{ csrf_token }}">` tag in `base.html`, and attach `X-CSRFToken` via a single shared vanilla JS `apiFetch()` wrapper for all `POST`, `PUT`, `PATCH`, and `DELETE` requests (with `credentials: "same-origin"`).
  - Set `CSRF_COOKIE_SAMESITE = "Lax"`, `CSRF_COOKIE_SECURE = True` (in production), and `CSRF_TRUSTED_ORIGINS = ["https://<domain>"]`.
- **Verification:**
  - Execute a `POST` request to `/api/polls/1/vote/` and `/api/events/1/register/` with a valid session cookie but without `X-CSRFToken` and verify Django returns `403 Forbidden (CSRF verification failed)`.

---

### Finding SEC-021: Unsafe Media Serving, Path Traversal, and Missing Download Hardening
- **Severity:** HIGH
- **Category:** File Handling & Media Delivery
- **Affected Component:** `media/` storage, Nginx media location block, `research` PDF download view, `learning` resource downloads
- **Description:** `SECURITY.md` notes that the web server must serve `media/` as static files only and that controlled PDFs should be served through a Django view to count downloads. If Nginx serves `/media/` without disabling script execution or forcing safe `Content-Type` / `Content-Disposition` headers, or if a Django download view builds file paths using user input (`os.path.join(MEDIA_ROOT, filename)`) or serves files via Python in production without `X-Accel-Redirect`, attackers risk path traversal, MIME-sniffing XSS, or Gunicorn worker exhaustion.
- **Impact:** Path traversal could expose `/etc/passwd`, `.env`, or `settings.py`; missing `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment` on user/uploaded documents can execute active HTML/JS in the browser's origin; serving large videos/PDFs directly through Django blocks Gunicorn workers causing DoS.
- **Current Status:** `SECURITY.md` mentions non-executable media and Django download views for counting, but lacks `X-Accel-Redirect`, path canonicalization, and Nginx `Content-Disposition` hardening.
- **Recommendation:**
  - Store uploaded files via Django `FileField` using `FileSystemStorage` (which blocks path traversal) and serve protected/counted PDFs through a Django view that resolves the `Paper` model by ID, increments the download count atomically (`F("download_count") + 1`), and delegates file streaming to Nginx using `X-Accel-Redirect` (with `internal;` on the Nginx location).
  - Configure Nginx on `/media/` and protected download locations with:
    - `add_header X-Content-Type-Options "nosniff" always;`
    - `Content-Disposition: attachment; filename="<sanitized_filename>"` for downloadable documents (`PDF`, `PPTX`, `CSV`).
    - Explicit disablement of any CGI/PHP/script handlers in `/media/`.
  - Never pass raw query string filenames into `open()` or `FileResponse()`.
- **Verification:**
  - Verify `Paper` download view returns `X-Accel-Redirect` (in production behind Nginx) and sets `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.
  - Attempt path traversal payloads (`../../.env`) on any media/download URL and verify `404` / rejection.

---

### Finding SEC-022: Business Logic Race Conditions in Poll Voting, Event Registration, and Reporting
- **Severity:** MEDIUM
- **Category:** Business Logic & Concurrency
- **Affected Component:** `community` (`Vote`, `Report`), `events` (`Registration`), `research` (`Bookmark`, `download_count`)
- **Description:** PolarSphere enforces "one vote per user per poll" and tracks event registrations and download counters. If uniqueness or capacity checks are implemented only in Python (`if not Vote.objects.filter(poll=poll, user=user).exists(): Vote.objects.create(...)`), concurrent requests sent within milliseconds (e.g., double-clicks or automated `curl`/async scripts) will bypass the application check before either transaction commits.
- **Impact:** Users can cast duplicate votes to skew scientific/community polls, create duplicate event registrations/certificates, or trigger `IntegrityError` 500 responses when database constraints fire unexpectedly.
- **Current Status:** `SECURITY.md` mentions a database unique constraint for votes, but does not address `transaction.atomic()`, `select_for_update()` for event capacity, atomic `F()` counters, or graceful handling of `IntegrityError`.
- **Recommendation:**
  - Enforce database-level `models.UniqueConstraint` in `Meta.constraints` on `Vote(fields=["poll", "user"])`, `Registration(fields=["event", "user"])`, `Bookmark(fields=["paper", "user"])`, and `Report(fields=["content_type", "object_id", "reporter"])`.
  - Wrap vote and registration mutations in `with transaction.atomic():`, handle `IntegrityError` explicitly to return HTTP `409 Conflict` (or `400`), and use `select_for_update()` on the `Event` row if maximum attendee capacity limits exist.
  - Require verified email accounts (`is_email_verified=True` via `django-allauth`) before permitting posting, commenting, voting, or submitting Ask a Scientist questions.
- **Verification:**
  - Run a concurrent stress test sending 10 parallel `POST /api/polls/<id>/vote/` requests with the same authenticated user session and verify exactly 1 `Vote` row exists in MySQL and subsequent requests return `409`/`400` cleanly (no `500` errors).

---

### Finding SEC-023: Sensitive Data Exposure in Logs, URLs, and Analytics/Email Flows
- **Severity:** MEDIUM
- **Category:** Privacy, Logging & Monitoring
- **Affected Component:** `polarsphere/settings.py` (`LOGGING`), `accounts` (password reset, profile), `core` (newsletter)
- **Description:** `SECURITY.md` requires logging failed logins, password resets, admin actions, and permission errors while keeping PII out of URLs and log files. Without explicit Django `LOGGING` configuration, `sensitive_variables` / `sensitive_post_parameters` decorators, and structured log redaction, sensitive fields (`password`, `token`, `NASA_EARTHDATA_TOKEN`, `email`, `sessionid`) can leak into application logs, Nginx access logs (via query params), or admin error emails.
- **Impact:** Exposure of logs or admin error emails compromises user PII, session identifiers, password reset tokens, and third-party API credentials, violating user privacy expectations and GDPR-aligned deletion commitments.
- **Current Status:** `SECURITY.md` lists high-level logging and privacy principles, including a "delete my account" feature, but provides no Django `LOGGING` schema, `@sensitive_post_parameters` usage, or account-deletion cascade/anonymization specification.
- **Recommendation:**
  - Decorate authentication, registration, password reset, and API-client views with `@sensitive_post_parameters()` and `@sensitive_variables("password", "token", "secret", "api_key")`.
  - Define a structured Django `LOGGING` configuration writing security events (`axes`, `django.security`, `polarsphere.audit`) to protected, rotated files (`0640` permissions) or centralized log storage with PII/header redaction filters.
  - Never pass email addresses, tokens, or personal fields in `GET` query strings (use `POST` bodies for newsletter signups and account actions; rely on Django's standard base64 `uidb64`/`token` reset URLs with `Referrer-Policy: no-referrer` on the reset page).
  - Implement a transaction-safe "Delete My Account" flow requiring current password re-entry (or recent OAuth re-auth) that removes personal profile data, revokes sessions, unsubscribes newsletters, and either deletes or anonymizes authored community contributions.
- **Verification:**
  - Trigger failed logins, password resets, and a test error; inspect generated logs and error emails to verify zero plaintext passwords, session cookies, email tokens, or API keys appear.

---

### Finding SEC-024: Supply-Chain Risks from Unpinned Dependencies and Missing Subresource Integrity (SRI)
- **Severity:** LOW
- **Category:** Software Supply Chain & Frontend Asset Integrity
- **Affected Component:** `requirements.txt`, `base.html` (Bootstrap 5, Chart.js, Leaflet, icons/fonts), `static/`
- **Description:** Greenfield Django + Bootstrap 5 + vanilla JS projects frequently list unpinned packages in `requirements.txt` (e.g., `Django`, `djangorestframework`, `Pillow`) and load Bootstrap 5, Chart.js, or Leaflet from public CDNs without `integrity="sha384-..."` (SRI) hashes. Unpinned Python packages risk breaking or vulnerable versions during builds, while unverified CDN scripts risk supply-chain compromises (Magecart-style script injection).
- **Impact:** A compromised CDN or malicious upstream package update can inject arbitrary JavaScript into every PolarSphere page or introduce known CVEs into backend image/API parsing libraries.
- **Current Status:** `TECH.md` and `SECURITY.md` list package names without version pinning or SRI/self-hosting requirements for Bootstrap 5 and vanilla JS libraries in a Django-template stack.
- **Recommendation:**
  - Pin exact package versions and cryptographic hashes in `requirements.txt` (using `pip-compile --generate-hashes` or `uv` lockfiles) and run `pip-audit` regularly in CI.
  - Self-host Bootstrap 5, Chart.js, and Leaflet static bundles inside Django's `static/vendor/` directory (served via `ManifestStaticFilesStorage` / WhiteNoise / Nginx), eliminating third-party JS CDN dependencies and keeping CSP `script-src 'self'` clean.
  - If any external CDN stylesheet or font is retained, include `integrity="sha384-..."` and `crossorigin="anonymous"` attributes.
- **Verification:**
  - Inspect `requirements.txt` for pinned versions (`==`) and run `pip-audit -r requirements.txt` with zero unresolved high/critical CVEs.
  - Inspect rendered HTML templates to verify all `<script>` tags load strictly from `/static/...` or include valid SRI `integrity` attributes.

---

### Finding SEC-025: Missing Automated Security Verification Pipeline (`check --deploy`, SAST, Secret Scanning)
- **Severity:** INFORMATIONAL
- **Category:** DevSecOps & Continuous Security Assurance
- **Affected Component:** Repository `.gitignore`, pre-commit hooks, CI/CD workflow
- **Description:** While `SECURITY.md` includes a manual deployment checklist and maintenance cadence, greenfield repositories often commit `.env` files, `db.sqlite3`, or weak secrets early in development before CI guardrails exist, and manual checklist items are easily skipped under release pressure.
- **Impact:** Accidental credential commits in Git history remain recoverable even after subsequent deletion commits, and regressions in permissions, CSRF, or security settings can reach production undetected.
- **Current Status:** `.gitignore` and deployment checks are described in prose in `SECURITY.md`, with no automated enforcement specified.
- **Recommendation:**
  - Commit a strict `.gitignore` (`.env`, `.env.*`, `*.sqlite3`, `media/`, `__pycache__/`, `*.pem`, `*.key`) and an `.env.example` containing dummy placeholders only before the first code commit.
  - Configure pre-commit and CI checks running:
    - `gitleaks` or `detect-secrets` (secret scanning)
    - `bandit -r backend/` (Python SAST)
    - `pip-audit` (dependency vulnerability scan)
    - `DJANGO_SETTINGS_MODULE=polarsphere.settings.production python manage.py check --deploy --fail-level WARNING`
    - Automated pytest security suite (auth, IDOR, CSRF, XSS, upload MIME, throttling tests).
- **Verification:**
  - Confirm CI pipeline executes all security checks on every pull request and blocks merge on any warning or test failure.

---

## Findings Summary Table

| ID | Title | Severity | Category | Affected Component | Recommended Phase |
|---|---|---|---|---|---|
| **SEC-001** | Insecure or Hardcoded `SECRET_KEY` Management | **HIGH** | Secrets Management | `settings.py`, `.env` | Phase 1 |
| **SEC-002** | `DEBUG = True` Exposure Risk in Production | **CRITICAL** | Misconfiguration | `settings.py`, WSGI/ASGI | Phase 1 |
| **SEC-003** | Missing Custom User Model Prior to Initial Migration | **CRITICAL** | Identity Architecture | `accounts/models.py`, `settings.py` | Phase 1 |
| **SEC-004** | PBKDF2 Password Hashing Instead of Argon2id | **MEDIUM** | Cryptography | `settings.py`, `accounts` | Phase 1 |
| **SEC-005** | Missing Brute-Force & Login Rate Limiting | **HIGH** | Authentication | Login, reset, `django-axes` | Phase 1 |
| **SEC-006** | Absence of Explicit Session Timeout & Idle Expiration | **MEDIUM** | Session Management | `settings.py`, sessions | Phase 1 |
| **SEC-007** | Missing Content Security Policy (CSP) | **HIGH** | Client-Side Security | Middleware, templates, JS | Phase 1 |
| **SEC-008** | Insufficient File Upload MIME & Magic-Byte Validation | **HIGH** | File Upload Security | `research`, `media_center`, `accounts` | Phase 2 |
| **SEC-009** | Missing DRF API Rate Limiting & Throttling | **HIGH** | API Security | `REST_FRAMEWORK`, APIs | Phase 1–2 |
| **SEC-010** | IDOR Risks in User-Owned & Role-Gated Resources | **HIGH** | Access Control | `accounts`, `research`, `events`, `community` | Phase 1–4 |
| **SEC-011** | XSS via Unsafe Template Filters & Vanilla JS DOM Sinks | **HIGH** | Injection (XSS) | Templates, vanilla JS, `community` | Phase 1–4 |
| **SEC-012** | Unvalidated Open Redirects in `next` Parameters | **MEDIUM** | Input Validation | Login/OAuth redirect views | Phase 1 |
| **SEC-013** | Missing Production HTTP Security Headers & HSTS | **HIGH** | Security Headers | `SecurityMiddleware`, Nginx | Phase 1 |
| **SEC-014** | Google OAuth Account Linking & State Validation Risks | **HIGH** | OAuth 2.0 / Identity | `accounts`, `django-allauth` | Phase 1 |
| **SEC-015** | Exposed `/admin/` Path & Missing Admin MFA | **MEDIUM** | Admin Security | `urls.py`, `django.contrib.admin` | Phase 1 |
| **SEC-016** | Mass Assignment via DRF Serializers & ModelForms | **HIGH** | API / Data Integrity | Serializers, `ModelForm`s | Phase 1–4 |
| **SEC-017** | SSRF & Unvalidated External Climate API Ingestion | **HIGH** | SSRF / External APIs | `climate` integration | Phase 3 |
| **SEC-018** | MySQL TLS, Least-Privilege User & Strict Mode Gaps | **MEDIUM** | Database Security | `DATABASES`, MySQL | Phase 1 |
| **SEC-019** | SQL Injection Risks in Dynamic Search & Ordering | **HIGH** | Injection (SQLi) | `core` search, filters | Phase 2 |
| **SEC-020** | CSRF Gaps in Vanilla JS `fetch()` & Cookie Config | **MEDIUM** | Request Integrity | `static/js`, `CsrfViewMiddleware` | Phase 1–4 |
| **SEC-021** | Unsafe Media Serving, Path Traversal & Download Headers | **HIGH** | File Delivery | `media/`, Nginx, download views | Phase 2 |
| **SEC-022** | Race Conditions in Poll Voting & Event Registration | **MEDIUM** | Business Logic | `community`, `events`, `research` | Phase 2–4 |
| **SEC-023** | Sensitive Data Exposure in Logs, URLs & Account Deletion | **MEDIUM** | Privacy & Logging | `LOGGING`, `accounts`, `core` | Phase 1 |
| **SEC-024** | Unpinned Dependencies & Missing Asset Integrity (SRI) | **LOW** | Supply Chain | `requirements.txt`, `static/vendor` | Phase 1 |
| **SEC-025** | Missing Automated Security Checks & Secret Scanning | **INFORMATIONAL** | DevSecOps | `.gitignore`, CI/CD | Phase 1 |

**Severity Breakdown:** 2 Critical · 13 High · 8 Medium · 1 Low · 1 Informational (**Total: 25**)

---

## Priority Recommendations

### 1. Immediate Pre-Commit & Phase 1 Foundation (Must Complete Before First Migration)
1. **Lock Down Critical Architecture & Secrets (`SEC-001`, `SEC-002`, `SEC-003`, `SEC-025`):** Define `accounts.User` (`AUTH_USER_MODEL`) with unique `email` before running `makemigrations`; split `settings/` into `base`, `local`, and `production` with `DEBUG = False` enforced in production; require high-entropy `SECRET_KEY` from environment variables; commit `.gitignore` and enable CI secret scanning (`gitleaks`) and `check --deploy`.
2. **Harden Authentication & Sessions (`SEC-004`, `SEC-005`, `SEC-006`, `SEC-012`, `SEC-014`, `SEC-015`):** Enable `Argon2PasswordHasher`, configure `django-axes` on login/admin/reset endpoints, enforce explicit `SESSION_COOKIE_AGE` and idle expiration, validate `next` redirects with `url_has_allowed_host_and_scheme()`, enforce `POST`-only OAuth initiation with PKCE and verified emails, move `/admin/` to a secret URL, and require MFA for staff accounts.
3. **Configure MySQL & Transport Security (`SEC-013`, `SEC-018`):** Enforce `STRICT_TRANS_TABLES`, `utf8mb4`, MySQL TLS, and least-privilege DB credentials; enable `SecurityMiddleware`, HSTS, `X_FRAME_OPTIONS = "DENY"`, `Referrer-Policy`, and proxy SSL header alignment.

### 2. Core Application & API Guardrails (Phase 1–2 Implementation)
4. **Eliminate XSS, CSRF & CSP Gaps (`SEC-007`, `SEC-011`, `SEC-020`, `SEC-024`):** Self-host Bootstrap 5, Chart.js, and Leaflet under `/static/vendor/`; deploy `django-csp` without `'unsafe-inline'` in `script-src`; use `json_script` and `textContent` (never `innerHTML` or `|safe` on user data); sanitize admin HTML with `nh3`; standardize a single vanilla JS `apiFetch()` helper sending `X-CSRFToken`.
5. **Enforce Authorization, API & Query Safety (`SEC-009`, `SEC-010`, `SEC-016`, `SEC-019`):** Configure DRF `DEFAULT_THROTTLE_CLASSES`, strict pagination limits, explicit serializer `fields` (no `__all__`), `IsOwnerOrModerator` object permissions, `request.user`-scoped querysets, and allowlisted `.order_by()` mappings.
6. **Secure File Uploads & Downloads (`SEC-008`, `SEC-021`):** Validate uploads via `python-magic` MIME/magic bytes, block SVG/HTML, re-encode images with Pillow, store with UUID filenames, and serve protected PDFs via `X-Accel-Redirect` with `nosniff` and `Content-Disposition: attachment`.

### 3. Feature-Specific & Operational Hardening (Phase 3–4 & Pre-Launch)
7. **Protect External APIs & Business Logic (`SEC-017`, `SEC-022`, `SEC-023`):** Lock external NASA/NSIDC/NOAA/Copernicus requests to hardcoded HTTPS hosts with `allow_redirects=False` and strict response validation; enforce DB `UniqueConstraint`s and `transaction.atomic()` on votes, bookmarks, and event registrations; configure structured PII-redacted `LOGGING`, `@sensitive_post_parameters()`, and verified account deletion before public launch.
