# PolarSphere Security Remediation & Implementation Plan

**Project:** PolarSphere — Integrated Polar Science Outreach, Knowledge Repository & Media Dissemination Portal  
**Architecture:** Greenfield Django 5.x + Django REST Framework (Backend API & Admin) · MySQL · Next.js (React + GSAP) Same-Origin Proxy  
**Status:** Pre-Development Security Baseline & Phased Implementation Guide

---

## Table of Contents

1. [Pre-Development Security Baseline (Before Any Code)](#1-pre-development-security-baseline-before-any-code)
2. [Phase 1: Core Auth, Accounts, Admin & Proxy Security](#2-phase-1-core-auth-accounts-admin--proxy-security)
3. [Phase 2–3: Uploads, API Throttling, Validation, IDOR & External APIs](#3-phase-23-uploads-api-throttling-validation-idor--external-apis)
4. [Phase 4: Community Safety, Anti-Manipulation & Privacy](#4-phase-4-community-safety-anti-manipulation--privacy)
5. [Production Deployment Checklist (55+ Items)](#5-production-deployment-checklist-55-items)
6. [`manage.py check --deploy` Verification Guide](#6-managepy-check---deploy-verification-guide)
7. [Ongoing Maintenance & Incident Response Schedule](#7-ongoing-maintenance--incident-response-schedule)

---

## 1. Pre-Development Security Baseline (Before Any Code)

> **Critical Rule:** Configure `.gitignore`, `.env.example`, the custom `User` model (`AUTH_USER_MODEL`), and hardened Django settings **before** running the first `python manage.py makemigrations` or `migrate`. Changing `AUTH_USER_MODEL` after initial migrations causes severe foreign-key migration conflicts.

### 1.1 Environment Variable Templates

#### `backend/.env.example` (Commit this template; never commit `.env`)

```ini
# ==============================================================================
# PolarSphere Django Backend Environment Template
# Copy to backend/.env and fill with unique, high-entropy secrets.
# ==============================================================================

# --- Core Django ---
# Generate with: python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
SECRET_KEY=replace-with-50plus-char-cryptographic-random-key
DEBUG=False
DJANGO_ENV=production

# Comma-separated hostnames (no schemes, no trailing slashes)
ALLOWED_HOSTS=polarsphere.org,www.polarsphere.org,api.polarsphere.org
# Comma-separated origins with scheme (used for CSRF verification)
CSRF_TRUSTED_ORIGINS=https://polarsphere.org,https://www.polarsphere.org

# Hard-to-guess admin path (no leading or trailing slash)
# Example generator: python -c "import secrets; print('ops-' + secrets.token_urlsafe(12))"
ADMIN_URL_PATH=ops-portal-change-this-slug

# --- Database (MySQL 8+) ---
DB_NAME=polarsphere_db
DB_USER=polarsphere_app
DB_PASSWORD=replace-with-strong-unique-db-password
DB_HOST=127.0.0.1
DB_PORT=3306
DB_SSL_CA=/etc/ssl/certs/mysql-ca.pem

# --- Cache / Throttling (Redis recommended in prod; LocMem fallback in local dev) ---
REDIS_URL=redis://127.0.0.1:6379/1

# --- Google OAuth2 (django-allauth) ---
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# --- External Polar Science APIs (Server-side ONLY) ---
NASA_EARTHDATA_TOKEN=
COPERNICUS_CDS_KEY=
COPERNICUS_CDS_URL=https://cds.climate.copernicus.eu/api

# --- Email (SMTP with TLS) ---
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.example.org
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=noreply@polarsphere.org
EMAIL_HOST_PASSWORD=replace-with-smtp-password
DEFAULT_FROM_EMAIL=PolarSphere <noreply@polarsphere.org>

# --- Monitoring & Logging ---
# Format: Name:email,Name2:email2
ADMINS=Security Team:security@polarsphere.org
DJANGO_LOG_LEVEL=INFO
```

#### `frontend/.env.local.example`

```ini
# Server-side only (NOT prefixed with NEXT_PUBLIC_)
BACKEND_URL=http://127.0.0.1:8000

# Public variables ONLY (never place API keys or secrets here)
NEXT_PUBLIC_SITE_URL=https://polarsphere.org
```

---

### 1.2 `.gitignore`

Place at the repository root (`polarsphere/.gitignore`):

```gitignore
# Environment & Secrets
.env
.env.*
!.env.example
!.env.local.example
*.pem
*.key
*.crt

# Python / Django
__pycache__/
*.py[cod]
*$py.class
*.so
venv/
.venv/
env/
db.sqlite3
db.sqlite3-journal
staticfiles/
media/
logs/
*.log

# Next.js / Node
node_modules/
.next/
out/
.vercel/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDE / OS
.vscode/
.idea/
.DS_Store
Thumbs.db
```

---

### 1.3 Custom User Model & Profile (`accounts/models.py`)

Create `accounts` first, define a custom email-first `User` model (`AUTH_USER_MODEL = "accounts.User"`), and keep profile fields isolated with privacy defaults.

```python
# backend/accounts/managers.py
from django.contrib.auth.base_user import BaseUserManager


class UserManager(BaseUserManager):
    """Custom manager using normalized email as the unique login identifier."""

    use_in_migrations = True

    def _create_user(self, email: str, password: str | None, **extra_fields):
        if not email:
            raise ValueError("An email address is required.")
        normalized_email = self.normalize_email(email).lower()
        user = self.model(email=normalized_email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_user(self, email: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email: str, password: str, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("is_email_verified", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self._create_user(email, password, **extra_fields)
```

```python
# backend/accounts/models.py
import uuid
from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils import timezone

from .managers import UserManager


def avatar_upload_path(instance, filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower()
    return f"avatars/{instance.user.public_id}/{uuid.uuid4().hex}.{ext}"


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom PolarSphere User model.
    Uses email for authentication and exposes an opaque public_id (UUID) for external APIs.
    """

    public_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True, db_index=True)
    email = models.EmailField(unique=True, max_length=254)
    full_name = models.CharField(max_length=150)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_moderator = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)

    date_joined = models.DateTimeField(default=timezone.now)
    deleted_at = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        db_table = "accounts_user"
        ordering = ["-date_joined"]

    def __str__(self) -> str:
        # Never leak raw email in generic string representations or admin logs if avoidable
        return f"User<{self.public_id}>"


class Profile(models.Model):
    """User preferences, role personalization, and privacy-by-default visibility controls."""

    class Role(models.TextChoices):
        RESEARCHER = "researcher", "Researcher"
        STUDENT = "student", "Student"
        EDUCATOR = "educator", "Educator"
        POLICYMAKER = "policymaker", "Policymaker / Analyst"
        PUBLIC = "public", "General Public"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    institution = models.CharField(max_length=200, blank=True)
    country = models.CharField(max_length=100, blank=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.PUBLIC)
    interests = models.JSONField(default=list, blank=True)
    avatar = models.ImageField(
        upload_to=avatar_upload_path,
        blank=True,
        null=True,
        validators=[FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"])],
    )

    # Privacy-by-default settings
    is_profile_public = models.BooleanField(default=False)
    show_institution = models.BooleanField(default=False)
    show_country = models.BooleanField(default=False)

    # Explicit newsletter opt-in
    newsletter_opt_in = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "accounts_profile"

    def __str__(self) -> str:
        return f"Profile<{self.user.public_id}>"
```

```python
# backend/accounts/signals.py
from django.conf import settings
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Profile


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def ensure_user_profile(sender, instance, created: bool, **kwargs):
    if created:
        Profile.objects.get_or_create(user=instance)
```

```python
# backend/accounts/apps.py
from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "accounts"

    def ready(self):
        import accounts.signals  # noqa: F401
```

---

### 1.4 Core Security Settings (`polarsphere/settings/base.py` & `prod.py`)

Split settings into `base.py`, `dev.py`, and `prod.py` (or drive strict production flags from `DEBUG`) so insecure development defaults can never silently reach production.

```python
# backend/polarsphere/settings/base.py
import os
from pathlib import Path
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


def get_env(name: str, default: str | None = None, required: bool = False) -> str:
    value = os.environ.get(name, default)
    if required and (value is None or value.strip() == ""):
        raise ImproperlyConfigured(f"Missing required environment variable: {name}")
    return value or ""


def get_bool(name: str, default: bool = False) -> bool:
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def get_csv(name: str, default: str = "") -> list[str]:
    raw = os.environ.get(name, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


# ------------------------------------------------------------------------------
# Core Security & Hosts
# ------------------------------------------------------------------------------
DEBUG = get_bool("DEBUG", default=False)
SECRET_KEY = get_env("SECRET_KEY", required=True)
if not DEBUG and (len(SECRET_KEY) < 50 or SECRET_KEY.startswith("replace-with")):
    raise ImproperlyConfigured("SECRET_KEY must be >= 50 chars and unique in production.")

ALLOWED_HOSTS = get_csv("ALLOWED_HOSTS")
if not DEBUG and not ALLOWED_HOSTS:
    raise ImproperlyConfigured("ALLOWED_HOSTS cannot be empty when DEBUG=False.")

CSRF_TRUSTED_ORIGINS = get_csv("CSRF_TRUSTED_ORIGINS")
ADMIN_URL_PATH = get_env("ADMIN_URL_PATH", default="admin" if DEBUG else "", required=not DEBUG).strip("/")

# ------------------------------------------------------------------------------
# Applications & Custom User
# ------------------------------------------------------------------------------
AUTH_USER_MODEL = "accounts.User"

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.sites",
    # Third-party
    "rest_framework",
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    # PolarSphere apps
    "core",
    "accounts",
    "research",
    "climate",
    "observatory",
    "events",
    "community",
    "media_center",
    "learning",
]

SITE_ID = 1

# ------------------------------------------------------------------------------
# Middleware (Order is security-critical)
# ------------------------------------------------------------------------------
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "allauth.account.middleware.AccountMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "polarsphere.urls"
WSGI_APPLICATION = "polarsphere.wsgi.application"

# ------------------------------------------------------------------------------
# Password Hashing & Validators
# ------------------------------------------------------------------------------
# Requires `argon2-cffi` in requirements.txt; PBKDF2 remains as supported verifier/fallback.
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.Argon2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher",
]

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
        "OPTIONS": {"user_attributes": ("email", "full_name"), "max_similarity": 0.7},
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {"min_length": 10},
    },
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# Password reset tokens expire after 1 hour (default is 3 days)
PASSWORD_RESET_TIMEOUT = 3600

# ------------------------------------------------------------------------------
# Sessions, Cookies & CSRF
# ------------------------------------------------------------------------------
SESSION_ENGINE = "django.contrib.sessions.backends.db"
SESSION_COOKIE_NAME = "__Host-ps_sessionid" if not DEBUG else "ps_sessionid"
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_AGE = 60 * 60 * 24 * 14  # 14 days when "Remember me" is checked
SESSION_EXPIRE_AT_BROWSER_CLOSE = True  # Default unless Remember Me overrides via set_expiry()
SESSION_SAVE_EVERY_REQUEST = False

CSRF_COOKIE_NAME = "csrftoken"
CSRF_COOKIE_HTTPONLY = False  # Next.js client reads csrftoken cookie to set X-CSRFToken header
CSRF_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SAMESITE = "Lax"
CSRF_USE_SESSIONS = False

# ------------------------------------------------------------------------------
# HTTPS, HSTS & Browser Security Headers
# ------------------------------------------------------------------------------
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = not DEBUG
SECURE_HSTS_SECONDS = 31536000 if not DEBUG else 0  # 1 year
SECURE_HSTS_INCLUDE_SUBDOMAINS = not DEBUG
SECURE_HSTS_PRELOAD = not DEBUG

SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

# ------------------------------------------------------------------------------
# Database (MySQL with strict mode & UTF-8)
# ------------------------------------------------------------------------------
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",
        "NAME": get_env("DB_NAME", required=True),
        "USER": get_env("DB_USER", required=True),
        "PASSWORD": get_env("DB_PASSWORD", required=not DEBUG),
        "HOST": get_env("DB_HOST", default="127.0.0.1"),
        "PORT": get_env("DB_PORT", default="3306"),
        "CONN_MAX_AGE": 60,
        "OPTIONS": {
            "charset": "utf8mb4",
            "init_command": "SET sql_mode='STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION'",
        },
    }
}

# ------------------------------------------------------------------------------
# Cache (Used for rate limiting and external climate API responses)
# ------------------------------------------------------------------------------
if get_env("REDIS_URL"):
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.redis.RedisCache",
            "LOCATION": get_env("REDIS_URL"),
        }
    }
else:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "polarsphere-local",
        }
    }

# ------------------------------------------------------------------------------
# Media & Upload Limits
# ------------------------------------------------------------------------------
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

# Reject request bodies larger than 30 MB before buffering
DATA_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024   # 5 MB for JSON/form payloads
FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024   # Stream larger uploads to disk
```

---

## 2. Phase 1: Core Auth, Accounts, Admin & Proxy Security

### 2.1 Login Rate Limiting & Enumeration-Safe Auth (`accounts/views.py`)

Protects against credential stuffing and brute-force attacks using dual IP + email cache buckets, constant generic error messages, session fixation rotation, and strict `next` URL validation.

```python
# backend/accounts/throttles.py
import hashlib
import logging
from django.core.cache import cache

logger = logging.getLogger("polarsphere.security")

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_WINDOW_SECONDS = 900  # 15 minutes


def _key(prefix: str, raw: str) -> str:
    digest = hashlib.sha256(raw.encode("utf-8")).hexdigest()[:32]
    return f"auth:{prefix}:{digest}"


def get_client_ip(request) -> str:
    # Only trust X-Forwarded-For when behind Nginx/reverse proxy configured to overwrite it
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    if xff:
        return xff.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "unknown")


def is_login_locked(ip: str, email: str) -> bool:
    ip_count = cache.get(_key("ip", ip), 0)
    acct_count = cache.get(_key("acct", email.lower().strip()), 0)
    return ip_count >= MAX_FAILED_ATTEMPTS * 3 or acct_count >= MAX_FAILED_ATTEMPTS


def record_failed_login(ip: str, email: str) -> None:
    ip_k = _key("ip", ip)
    acct_k = _key("acct", email.lower().strip())

    for k in (ip_k, acct_k):
        added = cache.add(k, 1, timeout=LOCKOUT_WINDOW_SECONDS)
        if not added:
            try:
                cache.incr(k)
            except ValueError:
                cache.set(k, 1, timeout=LOCKOUT_WINDOW_SECONDS)

    logger.warning("Failed login attempt from ip=%s", ip)


def clear_login_failures(ip: str, email: str) -> None:
    cache.delete_many([_key("ip", ip), _key("acct", email.lower().strip())])
```

```python
# backend/accounts/views.py
import logging
from django.contrib.auth import authenticate, login, logout
from django.utils.http import url_has_allowed_host_and_scheme
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import LoginSerializer, MeSerializer, RegisterSerializer
from .throttles import (
    clear_login_failures,
    get_client_ip,
    is_login_locked,
    record_failed_login,
)

security_logger = logging.getLogger("polarsphere.security")


def get_safe_redirect_url(request, candidate: str | None, fallback: str = "/dashboard") -> str:
    if candidate and url_has_allowed_host_and_scheme(
        url=candidate,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    ):
        return candidate
    return fallback


class LoginAPIView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # Avoid CSRF double-handling issues? Keep SessionAuth OFF here or enforce CsrfViewMiddleware

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].lower().strip()
        password = serializer.validated_data["password"]
        remember_me = serializer.validated_data.get("remember_me", False)
        ip = get_client_ip(request)

        if is_login_locked(ip, email):
            return Response(
                {"detail": "Too many failed login attempts. Please try again in 15 minutes."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        user = authenticate(request, username=email, password=password)
        if user is None or not user.is_active:
            record_failed_login(ip, email)
            # Identical error message for nonexistent email, wrong password, or disabled user
            return Response(
                {"detail": "Email or password is incorrect."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        clear_login_failures(ip, email)
        login(request, user)
        # Rotate session key explicitly on privilege/auth boundary
        request.session.cycle_key()
        request.session.set_expiry(60 * 60 * 24 * 14 if remember_me else 0)

        next_url = get_safe_redirect_url(request, request.data.get("next"))
        return Response(
            {"user": MeSerializer(user).data, "next": next_url},
            status=status.HTTP_200_OK,
        )


class LogoutAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        security_logger.info("User logout public_id=%s", request.user.public_id)
        logout(request)
        return Response({"detail": "Logged out."}, status=status.HTTP_200_OK)
```

> **Note:** Even when `authentication_classes = []` is set on `LoginAPIView` to prevent DRF from running `SessionAuthentication` twice, Django's `CsrfViewMiddleware` still runs globally unless `@csrf_exempt` is applied—keep `CsrfViewMiddleware` active so login itself is protected against Login-CSRF attacks.

---

### 2.2 Google OAuth2 Configuration (`django-allauth`)

Add to `backend/polarsphere/settings/base.py`:

```python
# backend/polarsphere/settings/base.py (append OAuth / allauth block)
AUTHENTICATION_BACKENDS = [
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
]

# Email-only allauth settings matching Custom User Model (no username field)
ACCOUNT_USER_MODEL_USERNAME_FIELD = None
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_USERNAME_REQUIRED = False
ACCOUNT_AUTHENTICATION_METHOD = "email"
ACCOUNT_EMAIL_VERIFICATION = "mandatory"
ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION = False
ACCOUNT_LOGOUT_ON_POST = True
ACCOUNT_RATE_LIMITS = {
    "login_failed": "5/5m",
}

# Google OAuth2 strict verification
SOCIALACCOUNT_EMAIL_AUTHENTICATION = True
SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT = False  # Prevents pre-hijacking unverified accounts
SOCIALACCOUNT_ADAPTER = "accounts.adapters.PolarSphereSocialAdapter"
SOCIALACCOUNT_LOGIN_ON_GET = False  # Requires POST to initiate OAuth (prevents Login-CSRF)

SOCIALACCOUNT_PROVIDERS = {
    "google": {
        "APP": {
            "client_id": get_env("GOOGLE_CLIENT_ID"),
            "secret": get_env("GOOGLE_CLIENT_SECRET"),
            "key": "",
        },
        "SCOPE": ["profile", "email"],
        "AUTH_PARAMS": {
            "access_type": "online",
            "prompt": "select_account",
        },
        "VERIFIED_EMAIL": True,
    }
}

LOGIN_REDIRECT_URL = "/dashboard"
LOGOUT_REDIRECT_URL = "/"
```

Enforce verified Google emails and populate `full_name` safely in a custom adapter:

```python
# backend/accounts/adapters.py
from allauth.exceptions import ImmediateHttpResponse
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from django.http import JsonResponse


class PolarSphereSocialAdapter(DefaultSocialAccountAdapter):
    """Rejects Google logins whose email is not verified by Google."""

    def pre_social_login(self, request, sociallogin):
        extra = sociallogin.account.extra_data or {}
        if not extra.get("email_verified", False):
            raise ImmediateHttpResponse(
                JsonResponse(
                    {"detail": "A verified Google email address is required."},
                    status=403,
                )
            )

    def populate_user(self, request, sociallogin, data):
        user = super().populate_user(request, sociallogin, data)
        user.full_name = (
            data.get("name")
            or f"{data.get('given_name', '')} {data.get('family_name', '')}".strip()
            or "PolarSphere Member"
        )
        user.is_email_verified = True
        return user
```

**Google Cloud Console Checklist:**
- Register **only** exact Authorized Redirect URIs: `https://polarsphere.org/accounts/google/login/callback/` (and `http://localhost:3000/accounts/google/login/callback/` in dev only).
- Never use wildcard redirect URIs.

---

### 2.3 Hardened Admin URL & Staff Enforcement (`polarsphere/urls.py` & `polarsphere/admin.py`)

```python
# backend/polarsphere/admin.py
from django.contrib import admin
from django.contrib.admin import AdminSite


class PolarSphereAdminSite(AdminSite):
    site_header = "PolarSphere Administration"
    site_title = "PolarSphere Admin"
    index_title = "Operations & Content Moderation"

    def has_permission(self, request):
        return (
            request.user.is_active
            and request.user.is_staff
            and getattr(request.user, "is_email_verified", False)
        )
```

```python
# backend/polarsphere/urls.py
from django.conf import settings
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    # Hard-to-guess admin path injected from environment variable (never /admin/ in prod)
    path(f"{settings.ADMIN_URL_PATH}/", admin.site.urls),
    path("accounts/", include("allauth.urls")),
    path("api/auth/", include("accounts.urls")),
    path("api/core/", include("core.urls")),
    path("api/research/", include("research.urls")),
    path("api/climate/", include("climate.urls")),
    path("api/observatory/", include("observatory.urls")),
    path("api/events/", include("events.urls")),
    path("api/community/", include("community.urls")),
    path("api/media-center/", include("media_center.urls")),
    path("api/learning/", include("learning.urls")),
]
```

> Also block or rate-limit `/admin/` in Nginx with a `404` response so automated scanners hitting `/admin/` or `/wp-admin/` never reach Django.

---

### 2.4 DRF Default & Custom Permission Classes (`core/permissions.py`)

Add global defaults to `backend/polarsphere/settings/base.py`:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
    "DEFAULT_PAGINATION_CLASS": "core.pagination.StandardResultsPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_RENDERER_CLASSES": (
        ["rest_framework.renderers.JSONRenderer"]
        if not DEBUG
        else [
            "rest_framework.renderers.JSONRenderer",
            "rest_framework.renderers.BrowsableAPIRenderer",
        ]
    ),
}
```

```python
# backend/core/permissions.py
from rest_framework import permissions


class IsVerifiedUser(permissions.BasePermission):
    """Requires authentication AND a verified email address for state-changing actions."""

    message = "Please verify your email address before performing this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.is_email_verified
        )


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Object-level permission: read-only for all, write only for the owning user."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        owner = getattr(obj, "user", None) or getattr(obj, "author", None)
        return owner == request.user


class IsOwnerOnly(permissions.BasePermission):
    """Strict private resource check (bookmarks, profile edits, registrations, certificates)."""

    def has_object_permission(self, request, view, obj):
        owner = getattr(obj, "user", None) or obj
        return bool(request.user and request.user.is_authenticated and owner == request.user)


class IsModeratorOrAdmin(permissions.BasePermission):
    """Allows moderation actions (hiding posts, answering Ask a Scientist, resolving reports)."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.is_superuser or request.user.is_moderator)
        )


class IsStaffOrReadOnly(permissions.BasePermission):
    """Public read-only; only approved staff/admins can mutate repository/observatory/media items."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
```

---

### 2.5 CSRF in AJAX & Next.js Same-Origin Proxy

#### Django CSRF Bootstrap Endpoint (`accounts/urls.py` & `accounts/views.py`)

```python
# backend/accounts/views.py (CSRF helper)
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf_cookie_view(request):
    """Sets the csrftoken cookie for the Next.js SPA on initial load."""
    return Response({"csrfToken": get_token(request)})
```

#### Next.js Proxy & Security Headers (`frontend/next.config.js`)

```javascript
// frontend/next.config.js
const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

const ContentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'", // Tighten with nonces if feasible; avoid 'unsafe-eval' in prod
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://server.arcgisonline.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
      { source: "/accounts/:path*", destination: `${BACKEND_URL}/accounts/:path*` },
      { source: "/media/:path*", destination: `${BACKEND_URL}/media/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: ContentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

#### Frontend Fetch Wrapper (`frontend/lib/api.ts`)

```typescript
// frontend/lib/api.ts
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[2]) : null;
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (MUTATING_METHODS.has(method)) {
    let csrfToken = getCookie("csrftoken");
    if (!csrfToken) {
      await fetch("/api/auth/csrf/", { credentials: "include" });
      csrfToken = getCookie("csrftoken");
    }
    if (csrfToken) {
      headers.set("X-CSRFToken", csrfToken);
    }
  }

  const response = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    throw new Error(errorPayload.detail || `Request failed (${response.status})`);
  }
  return response.status === 204 ? (null as T) : response.json();
}
```

---

## 3. Phase 2–3: Uploads, API Throttling, Validation, IDOR & External APIs

### 3.1 File Upload Validation & Sanitization (`core/validators.py` & `research/views.py`)

Validates extension, byte size, magic-byte file signature (`python-magic`), re-encodes user images with Pillow (stripping EXIF metadata and polyglot payloads), stores under random UUID names, and serves controlled PDFs with `Content-Disposition: attachment`.

```python
# backend/core/validators.py
import io
import os
import uuid
import magic
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import InMemoryUploadedFile
from PIL import Image, ImageOps, UnidentifiedImageError

ALLOWED_UPLOAD_SPECS = {
    "pdf": {
        "extensions": {".pdf"},
        "mimes": {"application/pdf"},
        "max_bytes": 25 * 1024 * 1024,  # 25 MB
    },
    "image": {
        "extensions": {".jpg", ".jpeg", ".png", ".webp"},
        "mimes": {"image/jpeg", "image/png", "image/webp"},
        "max_bytes": 5 * 1024 * 1024,   # 5 MB
    },
    "video": {
        "extensions": {".mp4", ".webm"},
        "mimes": {"video/mp4", "video/webm"},
        "max_bytes": 150 * 1024 * 1024,  # 150 MB (admin-only)
    },
    "presentation": {
        "extensions": {".pptx"},
        "mimes": {
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "application/zip",  # Some libmagic builds identify OOXML containers as application/zip
        },
        "max_bytes": 30 * 1024 * 1024,  # 30 MB (admin-only)
    },
}


def validate_uploaded_file(uploaded_file, category: str) -> None:
    spec = ALLOWED_UPLOAD_SPECS[category]
    ext = os.path.splitext(uploaded_file.name or "")[1].lower()
    if ext not in spec["extensions"]:
        raise ValidationError(f"Unsupported file extension '{ext}'.")

    if uploaded_file.size > spec["max_bytes"]:
        max_mb = spec["max_bytes"] // (1024 * 1024)
        raise ValidationError(f"File exceeds the {max_mb} MB limit.")

    head = uploaded_file.read(4096)
    uploaded_file.seek(0)
    detected_mime = magic.from_buffer(head, mime=True)
    if detected_mime not in spec["mimes"]:
        raise ValidationError(f"Invalid file content type ({detected_mime}).")

    if category == "pdf" and not head.startswith(b"%PDF-"):
        raise ValidationError("Invalid PDF header.")


def sanitize_uploaded_image(uploaded_file, max_size=(1024, 1024)) -> InMemoryUploadedFile:
    """
    Verifies image integrity, strips all EXIF/ICC/comment metadata,
    resizes safely, and re-encodes as WebP under a random UUID filename.
    """
    validate_uploaded_file(uploaded_file, "image")
    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img.verify()

        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img = ImageOps.exif_transpose(img)
            img = img.convert("RGB")
            img.thumbnail(max_size, Image.Resampling.LANCZOS)

            output = io.BytesIO()
            img.save(output, format="WEBP", quality=85, method=6)
            output.seek(0)
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValidationError("Uploaded file is not a valid image.") from exc

    return InMemoryUploadedFile(
        file=output,
        field_name=getattr(uploaded_file, "field_name", "image"),
        name=f"{uuid.uuid4().hex}.webp",
        content_type="image/webp",
        size=output.getbuffer().nbytes,
        charset=None,
    )
```

#### Controlled PDF Download View (`research/views.py`)

```python
# backend/research/views.py
import os
from django.db.models import F
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from core.throttling import DownloadRateThrottle
from .models import Paper


class PaperDownloadView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [DownloadRateThrottle]

    def get(self, request, paper_id: int):
        paper = get_object_or_404(Paper, pk=paper_id, is_published=True)
        if not paper.pdf_file or not os.path.exists(paper.pdf_file.path):
            raise Http404("PDF not found.")

        Paper.objects.filter(pk=paper.pk).update(download_count=F("download_count") + 1)

        safe_name = f"{slugify(paper.title)[:80] or 'paper'}.pdf"
        response = FileResponse(
            open(paper.pdf_file.path, "rb"),
            content_type="application/pdf",
            as_attachment=True,
            filename=safe_name,
        )
        response["X-Content-Type-Options"] = "nosniff"
        response["Cache-Control"] = "private, max-age=3600"
        return response
```

#### Nginx Non-Executable Media Configuration (`/etc/nginx/sites-available/polarsphere`)

```nginx
location /media/ {
    alias /var/www/polarsphere/backend/media/;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Content-Security-Policy "default-src 'none'; sandbox" always;

    # Explicitly deny script execution in uploaded media
    location ~* \.(php|py|pl|cgi|sh|exe|js|html|htm|svg)$ {
        return 403;
    }
}
```

---

### 3.2 API Throttling & Pagination (`core/throttling.py` & `core/pagination.py`)

```python
# backend/core/throttling.py
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class SearchRateThrottle(AnonRateThrottle):
    scope = "search"


class DownloadRateThrottle(AnonRateThrottle):
    scope = "download"


class CommunityPostRateThrottle(UserRateThrottle):
    scope = "community_post"


class PollVoteRateThrottle(UserRateThrottle):
    scope = "poll_vote"


class ReportRateThrottle(UserRateThrottle):
    scope = "report"
```

```python
# backend/core/pagination.py
from rest_framework.pagination import PageNumberPagination


class StandardResultsPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 50
```

Add throttle configuration to `REST_FRAMEWORK` in `backend/polarsphere/settings/base.py`:

```python
REST_FRAMEWORK.update(
    {
        "DEFAULT_THROTTLE_CLASSES": [
            "rest_framework.throttling.AnonRateThrottle",
            "rest_framework.throttling.UserRateThrottle",
        ],
        "DEFAULT_THROTTLE_RATES": {
            "anon": "60/min",
            "user": "180/min",
            "search": "30/min",
            "download": "20/hour",
            "community_post": "10/hour",
            "poll_vote": "20/hour",
            "report": "10/hour",
        },
    }
)
```

---

### 3.3 Strict Input Validation & Mass-Assignment Prevention

1. **Never** use `fields = "__all__"` on user-writable serializers or ModelForms.
2. Validate query parameters (`hemisphere`, `from`, `to`, `q`, `a`, `b`) on climate and search endpoints to block oversized inputs, invalid date ranges, and expensive ORM regex/LIKE abuse.

```python
# backend/climate/serializers.py
from rest_framework import serializers


class SeaIceQuerySerializer(serializers.Serializer):
    hemisphere = serializers.ChoiceField(choices=["north", "south"], default="north")
    from_year = serializers.IntegerField(min_value=1978, max_value=2100, default=2000)
    to_year = serializers.IntegerField(min_value=1978, max_value=2100, default=2026)

    def validate(self, attrs):
        if attrs["from_year"] > attrs["to_year"]:
            raise serializers.ValidationError("'from_year' must be <= 'to_year'.")
        return attrs
```

```python
# backend/accounts/serializers.py
from rest_framework import serializers
from .models import Profile, User


class MeProfileUpdateSerializer(serializers.ModelSerializer):
    """Explicit allowlist of user-editable profile fields (prevents mass assignment)."""

    full_name = serializers.CharField(source="user.full_name", max_length=150, required=False)
    interests = serializers.ListField(
        child=serializers.CharField(max_length=50),
        max_length=10,
        required=False,
    )

    class Meta:
        model = Profile
        fields = [
            "full_name",
            "institution",
            "country",
            "role",
            "interests",
            "is_profile_public",
            "show_institution",
            "show_country",
            "newsletter_opt_in",
        ]
        # Never expose: user, is_staff, is_moderator, is_superuser, is_email_verified

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", None)
        if user_data and "full_name" in user_data:
            instance.user.full_name = user_data["full_name"].strip()
            instance.user.save(update_fields=["full_name"])
        return super().update(instance, validated_data)
```

---

### 3.4 Anti-IDOR Patterns (Bookmarks, Registrations, Certificates)

Every private user resource **must** scope its queryset to `request.user` and enforce object-level ownership.

```python
# backend/research/views.py (Bookmarks ViewSet)
from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from core.permissions import IsOwnerOnly
from .models import Bookmark
from .serializers import BookmarkSerializer


class BookmarkViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = BookmarkSerializer
    permission_classes = [IsAuthenticated, IsOwnerOnly]

    def get_queryset(self):
        # Anti-IDOR: User B cannot enumerate or delete User A's bookmark ID
        return Bookmark.objects.filter(user=self.request.user).select_related("paper")

    def perform_create(self, serializer):
        # Force ownership from authenticated session, ignoring any client-supplied user ID
        serializer.save(user=self.request.user)
```

```python
# backend/events/views.py (Certificate Download - IDOR & Attendance Gate)
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from .models import Registration


class EventCertificateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id: int):
        # Scoped strictly to request.user AND requires admin-verified attendance
        registration = get_object_or_404(
            Registration,
            event_id=event_id,
            user=request.user,
            attended=True,
        )
        # Generate certificate response for registration.user.full_name & registration.event.title
        ...
```

---

### 3.5 External API Security (`climate/services.py`)

Calls to **NSIDC**, **NOAA Climate**, **NASA EarthData**, and **Copernicus CDS** run strictly server-side (cron / management command), enforce timeouts, validate all numeric/date payloads before persistence, and gracefully serve the last cached/DB snapshot on upstream failure.

```python
# backend/climate/services.py
import logging
import math
from datetime import date, datetime
from typing import Any
import requests
from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.utils import timezone
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from .models import DataSourceLog, SeaIceReading

logger = logging.getLogger("polarsphere.climate")

ALLOWED_API_HOSTS = {
    "nsidc.org": "https://noaadata.apps.nsidc.org",
    "noaa": "https://www.ncei.noaa.gov",
    "nasa_earthdata": "https://cmr.earthdata.nasa.gov",
    "copernicus": "https://cds.climate.copernicus.eu",
}

REQUEST_TIMEOUT = (5, 15)  # (connect_timeout_sec, read_timeout_sec)


def _build_session() -> requests.Session:
    session = requests.Session()
    retries = Retry(
        total=2,
        backoff_factor=0.8,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET"],
    )
    session.mount("https://", HTTPAdapter(max_retries=retries))
    session.headers.update({"User-Agent": "PolarSphere-ClimateSync/1.0"})
    return session


def _validate_sea_ice_row(row: dict[str, Any]) -> tuple[date, float] | None:
    try:
        reading_date = datetime.strptime(str(row["date"]), "%Y-%m-%d").date()
        extent = float(row["extent_million_sq_km"])
    except (KeyError, TypeError, ValueError):
        return None

    if math.isnan(extent) or math.isinf(extent) or not (0.0 <= extent <= 30.0):
        return None
    if reading_date < date(1978, 1, 1) or reading_date > date.today():
        return None
    return reading_date, round(extent, 4)


def refresh_sea_ice_from_nsidc(hemisphere: str) -> dict[str, Any]:
    if hemisphere not in {"north", "south"}:
        raise ValueError("Invalid hemisphere")

    # Never accept arbitrary URLs from user input (SSRF prevention)
    url = f"{ALLOWED_API_HOSTS['nsidc.org']}/NOAA/G02135/{hemisphere}/daily/data/"
    session = _build_session()

    try:
        resp = session.get(url, timeout=REQUEST_TIMEOUT)
        resp.raise_for_status()
        # Parse & validate records (example normalized JSON/CSV adapter)
        raw_rows = parse_nsidc_payload(resp.text)  # app-specific parser
        valid_records = []
        for raw in raw_rows:
            parsed = _validate_sea_ice_row(raw)
            if parsed:
                valid_records.append(parsed)

        if not valid_records:
            raise ValueError("Upstream returned zero valid sea ice records.")

        with transaction.atomic():
            for reading_date, extent in valid_records:
                SeaIceReading.objects.update_or_create(
                    hemisphere=hemisphere,
                    reading_date=reading_date,
                    defaults={"extent_million_sq_km": extent, "source": "NSIDC"},
                )
            DataSourceLog.objects.create(
                source="NSIDC",
                hemisphere=hemisphere,
                status="ok",
                fetched_at=timezone.now(),
            )
        cache.delete(f"climate:sea_ice:{hemisphere}")
        return {"status": "ok", "count": len(valid_records)}

    except (requests.RequestException, ValueError) as exc:
        logger.error("Climate sync failed for NSIDC (%s): %s", hemisphere, exc)
        DataSourceLog.objects.create(
            source="NSIDC",
            hemisphere=hemisphere,
            status="error",
            error_message=str(exc)[:300],
            fetched_at=timezone.now(),
        )
        # Fail safely: existing DB & cache rows remain intact with last_updated timestamp
        return {"status": "degraded", "fallback": "serving_last_saved_data"}
```

> For **NASA EarthData** (`Authorization: Bearer {settings.NASA_EARTHDATA_TOKEN}`) and **Copernicus CDS** (`PRIVATE-TOKEN` / `.cdsapirc` server config), inject credentials only inside the server-side `Session` headers—never serialize or log headers or tokens.

---

## 4. Phase 4: Community Safety, Anti-Manipulation & Privacy

### 4.1 Community Content Sanitization, Moderation & Anti-Spam (`community/models.py` & `serializers.py`)

```python
# backend/community/sanitizers.py
import nh3  # Fast Rust-backed HTML sanitizer (pip install nh3)


def sanitize_plain_text(value: str) -> str:
    """Strips ALL HTML tags from user-submitted forum posts, comments, and questions."""
    cleaned = nh3.clean(value or "", tags=set(), attributes={})
    return cleaned.strip()


def sanitize_admin_rich_html(value: str) -> str:
    """Strict allowlist for admin-authored research summaries / expedition stories."""
    return nh3.clean(
        value or "",
        tags={"p", "br", "strong", "em", "ul", "ol", "li", "blockquote", "code", "a"},
        attributes={"a": {"href", "title"}},
        url_schemes={"https", "http"},
        link_rel="noopener noreferrer nofollow",
    )
```

```python
# backend/community/models.py
from django.conf import settings
from django.db import models


class Thread(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="threads")
    title = models.CharField(max_length=200)
    body = models.TextField(max_length=5000)
    is_hidden = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class Comment(models.Model):
    thread = models.ForeignKey(Thread, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="comments")
    body = models.TextField(max_length=2000)
    is_hidden = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class ScientistQuestion(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending Moderation"
        APPROVED = "approved", "Approved (Awaiting Answer)"
        ANSWERED = "answered", "Answered & Public"
        REJECTED = "rejected", "Rejected"

    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    question_text = models.TextField(max_length=1500)
    answer_text = models.TextField(blank=True)
    answered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="answered_questions",
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)


class Report(models.Model):
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    thread = models.ForeignKey(Thread, null=True, blank=True, on_delete=models.CASCADE)
    comment = models.ForeignKey(Comment, null=True, blank=True, on_delete=models.CASCADE)
    reason = models.CharField(max_length=300)
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["reporter", "thread"],
                condition=models.Q(thread__isnull=False),
                name="unique_report_per_user_thread",
            ),
            models.UniqueConstraint(
                fields=["reporter", "comment"],
                condition=models.Q(comment__isnull=False),
                name="unique_report_per_user_comment",
            ),
        ]
```

```python
# backend/community/serializers.py
from rest_framework import serializers
from .models import Comment, Thread
from .sanitizers import sanitize_plain_text


class ThreadCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Thread
        fields = ["id", "title", "body", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_title(self, value: str) -> str:
        cleaned = sanitize_plain_text(value)
        if len(cleaned) < 5:
            raise serializers.ValidationError("Title must be at least 5 characters.")
        return cleaned

    def validate_body(self, value: str) -> str:
        cleaned = sanitize_plain_text(value)
        if len(cleaned) < 10:
            raise serializers.ValidationError("Post content must be at least 10 characters.")
        return cleaned
```

```python
# backend/community/views.py (Thread & Ask a Scientist Views)
from rest_framework import generics
from rest_framework.permissions import AllowAny

from core.permissions import IsVerifiedUser
from core.throttling import CommunityPostRateThrottle
from .models import ScientistQuestion, Thread
from .serializers import ScientistQuestionSerializer, ThreadCreateSerializer


class ThreadListCreateView(generics.ListCreateAPIView):
    serializer_class = ThreadCreateSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsVerifiedUser()]
        return [AllowAny()]

    def get_throttles(self):
        if self.request.method == "POST":
            return [CommunityPostRateThrottle()]
        return super().get_throttles()

    def get_queryset(self):
        return Thread.objects.filter(is_hidden=False).select_related("author__profile")

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PublicAnsweredQuestionsView(generics.ListAPIView):
    """Only moderator-approved AND answered questions are visible publicly."""

    permission_classes = [AllowAny]
    serializer_class = ScientistQuestionSerializer

    def get_queryset(self):
        return ScientistQuestion.objects.filter(
            status=ScientistQuestion.Status.ANSWERED
        ).order_by("-created_at")
```

---

### 4.2 Poll Vote Manipulation Prevention (`community/models.py` & `views.py`)

Enforces **one vote per verified user per poll** at the database layer via `UniqueConstraint` and handles race conditions atomically inside `transaction.atomic()`.

```python
# backend/community/models.py (Polls & Votes)
from django.conf import settings
from django.db import models


class Poll(models.Model):
    question = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    closes_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Choice(models.Model):
    poll = models.ForeignKey(Poll, on_delete=models.CASCADE, related_name="choices")
    label = models.CharField(max_length=150)


class Vote(models.Model):
    poll = models.ForeignKey(Poll, on_delete=models.CASCADE, related_name="votes")
    choice = models.ForeignKey(Choice, on_delete=models.CASCADE, related_name="votes")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="poll_votes")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["poll", "user"],
                name="unique_poll_vote_per_user",
            )
        ]
```

```python
# backend/community/views.py (Atomic Vote Endpoint)
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsVerifiedUser
from core.throttling import PollVoteRateThrottle
from .models import Choice, Poll, Vote


class PollVoteAPIView(APIView):
    permission_classes = [IsVerifiedUser]
    throttle_classes = [PollVoteRateThrottle]

    def post(self, request, poll_id: int):
        poll = get_object_or_404(Poll, pk=poll_id, is_active=True)
        if poll.closes_at and poll.closes_at < timezone.now():
            return Response({"detail": "This poll is closed."}, status=status.HTTP_400_BAD_REQUEST)

        choice_id = request.data.get("choice_id")
        # Ensure choice actually belongs to this poll (prevents cross-poll tampering)
        choice = get_object_or_404(Choice, pk=choice_id, poll=poll)

        try:
            with transaction.atomic():
                Vote.objects.create(poll=poll, choice=choice, user=request.user)
        except IntegrityError:
            return Response(
                {"detail": "You have already voted in this poll."},
                status=status.HTTP_409_CONFLICT,
            )

        return Response({"detail": "Vote recorded."}, status=status.HTTP_201_CREATED)
```

---

### 4.3 Privacy Features, Account Deletion & PII-Safe Logging

#### Public Profile Filtering (`accounts/serializers.py`)

```python
# backend/accounts/serializers.py (Public Profile Serializer)
from rest_framework import serializers
from .models import Profile


class PublicProfileSerializer(serializers.ModelSerializer):
    public_id = serializers.UUIDField(source="user.public_id", read_only=True)
    full_name = serializers.SerializerMethodField()
    institution = serializers.SerializerMethodField()
    country = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = ["public_id", "full_name", "role", "institution", "country"]

    def get_full_name(self, obj: Profile) -> str:
        return obj.user.full_name if obj.is_profile_public else "PolarSphere Member"

    def get_institution(self, obj: Profile) -> str | None:
        return obj.institution if (obj.is_profile_public and obj.show_institution) else None

    def get_country(self, obj: Profile) -> str | None:
        return obj.country if (obj.is_profile_public and obj.show_country) else None
```

#### Delete My Account Endpoint (`accounts/views.py`)

```python
# backend/accounts/views.py (Self-Service Account Deletion)
import uuid
from django.contrib.auth import logout
from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView


class DeleteAccountAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        user = request.user
        # Require password confirmation for password-based accounts
        if user.has_usable_password():
            password = request.data.get("password", "")
            if not user.check_password(password):
                return Response(
                    {"detail": "Password confirmation failed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        with transaction.atomic():
            # Delete personal profile, bookmarks, registrations, and avatar
            if hasattr(user, "profile") and user.profile.avatar:
                user.profile.avatar.delete(save=False)
            user.bookmarks.all().delete()
            user.registrations.all().delete()

            # Anonymize or delete user record while preserving forum referential integrity if needed
            anonymized_email = f"deleted-{uuid.uuid4().hex}@deleted.local"
            user.email = anonymized_email
            user.full_name = "Deleted User"
            user.is_active = False
            user.is_email_verified = False
            user.deleted_at = timezone.now()
            user.set_unusable_password()
            user.save()

            if hasattr(user, "profile"):
                user.profile.institution = ""
                user.profile.country = ""
                user.profile.interests = []
                user.profile.is_profile_public = False
                user.profile.newsletter_opt_in = False
                user.profile.save()

        logout(request)
        return Response({"detail": "Account and personal data deleted."}, status=status.HTTP_200_OK)
```

#### PII-Scrubbing Logging Configuration (`polarsphere/logging.py` & `settings/base.py`)

```python
# backend/polarsphere/logging.py
import logging
import re

EMAIL_RE = re.compile(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+")


class PIIRedactionFilter(logging.Filter):
    """Redacts email addresses from log records to protect user privacy."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = EMAIL_RE.sub("[REDACTED_EMAIL]", record.msg)
        if record.args:
            record.args = tuple(
                EMAIL_RE.sub("[REDACTED_EMAIL]", arg) if isinstance(arg, str) else arg
                for arg in record.args
            )
        return True
```

```python
# backend/polarsphere/settings/base.py (LOGGING dict)
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "filters": {
        "redact_pii": {
            "()": "polarsphere.logging.PIIRedactionFilter",
        },
    },
    "formatters": {
        "verbose": {
            "format": "{levelname} {asctime} {name} {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "filters": ["redact_pii"],
            "formatter": "verbose",
        },
        "mail_admins": {
            "level": "ERROR",
            "class": "django.utils.log.AdminEmailHandler",
            "filters": ["redact_pii"],
        },
    },
    "loggers": {
        "django.security": {
            "handlers": ["console", "mail_admins"],
            "level": "WARNING",
            "propagate": False,
        },
        "polarsphere.security": {
            "handlers": ["console", "mail_admins"],
            "level": "INFO",
            "propagate": False,
        },
        "polarsphere.climate": {
            "handlers": ["console"],
            "level": "INFO",
            "propagate": False,
        },
    },
}
```

---

## 5. Production Deployment Checklist (55+ Items)

### A. Secrets & Configuration
- [ ] **1.** `.env` file exists only on the server with `chmod 600` ownership restricted to the app service user.
- [ ] **2.** `.env`, `.env.*`, `db.sqlite3`, `media/`, and `logs/` are excluded in `.gitignore` and verified absent from Git history.
- [ ] **3.** `SECRET_KEY` is freshly generated (>= 50 random characters) and unique to production.
- [ ] **4.** `DEBUG=False` is explicitly set in production environment variables.
- [ ] **5.** `ALLOWED_HOSTS` contains only exact production domain names (no `*`).
- [ ] **6.** `CSRF_TRUSTED_ORIGINS` contains only exact `https://` production origins.
- [ ] **7.** `ADMIN_URL_PATH` is set to a non-guessable random slug (not `/admin/`).
- [ ] **8.** `NASA_EARTHDATA_TOKEN` and `COPERNICUS_CDS_KEY` are stored only in Django `.env`.
- [ ] **9.** `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are stored only in Django `.env`.
- [ ] **10.** `ADMINS` and SMTP credentials are configured and verified to deliver error alert emails.

### B. Django Core Settings & Middleware
- [ ] **11.** `SecurityMiddleware` is first in `MIDDLEWARE`.
- [ ] **12.** `CsrfViewMiddleware` and `XFrameOptionsMiddleware` are enabled in `MIDDLEWARE`.
- [ ] **13.** `SECURE_SSL_REDIRECT = True` and `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")` are active.
- [ ] **14.** `SECURE_HSTS_SECONDS = 31536000`, `SECURE_HSTS_INCLUDE_SUBDOMAINS = True`, and `SECURE_HSTS_PRELOAD = True` are enabled after HTTPS verification.
- [ ] **15.** `SESSION_COOKIE_HTTPONLY = True`, `SESSION_COOKIE_SECURE = True`, and `SESSION_COOKIE_SAMESITE = "Lax"`.
- [ ] **16.** `CSRF_COOKIE_SECURE = True` and `CSRF_COOKIE_SAMESITE = "Lax"`.
- [ ] **17.** `SECURE_CONTENT_TYPE_NOSNIFF = True`, `SECURE_REFERRER_POLICY = "same-origin"`, and `X_FRAME_OPTIONS = "DENY"`.
- [ ] **18.** `Argon2PasswordHasher` / `PBKDF2PasswordHasher` configured in `PASSWORD_HASHERS`.
- [ ] **19.** All 4 `AUTH_PASSWORD_VALIDATORS` active with minimum length >= 10.
- [ ] **20.** `PASSWORD_RESET_TIMEOUT = 3600` (1 hour) configured for single-use reset links.

### C. Authentication, OAuth & Admin
- [ ] **21.** Custom `User` model (`accounts.User`) uses normalized email and UUID `public_id`.
- [ ] **22.** Login rate limiter tested: 5 failed attempts lock out IP/email bucket with HTTP `429`.
- [ ] **23.** Login error message is identical for unknown email and wrong password.
- [ ] **24.** `next` redirect parameter validated via `url_has_allowed_host_and_scheme` (open redirect tested & blocked).
- [ ] **25.** Google OAuth Cloud Console lists exact callback URLs only; unverified Google emails are rejected.
- [ ] **26.** `SOCIALACCOUNT_LOGIN_ON_GET = False` and `SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT = False`.
- [ ] **27.** Default `/admin/` path returns `404` at Nginx; custom admin URL requires `is_staff` + `is_email_verified`.
- [ ] **28.** All staff/admin accounts use unique strong passwords (MFA/VPN/IP allowlist recommended on admin path).

### D. Database (MySQL)
- [ ] **29.** Dedicated MySQL user (`polarsphere_app`) granted only `SELECT, INSERT, UPDATE, DELETE` (plus migrations user separated or controlled) — never `root`.
- [ ] **30.** MySQL binds to `127.0.0.1` or private VPC subnet only; port `3306` closed to public internet.
- [ ] **31.** MySQL `STRICT_TRANS_TABLES` mode enabled in `DATABASES["default"]["OPTIONS"]`.
- [ ] **32.** Zero raw string-interpolated SQL queries across the entire Django codebase.
- [ ] **33.** Automated daily encrypted MySQL backups scheduled and tested.

### E. File Uploads & Media Handling
- [ ] **34.** Only `is_staff` users can upload research PDFs, videos, stories, and educator PPTX files.
- [ ] **35.** All uploads validate extension, max byte size, and `libmagic` content type.
- [ ] **36.** User avatars are re-encoded via Pillow to WebP (EXIF stripped) and stored under UUID filenames.
- [ ] **37.** Nginx `/media/` block disables script execution and sets `X-Content-Type-Options: nosniff`.
- [ ] **38.** Controlled PDF downloads stream via `PaperDownloadView` with `Content-Disposition: attachment`.

### F. API Security, IDOR & External APIs
- [ ] **39.** DRF `DEFAULT_PERMISSION_CLASSES` is `IsAuthenticatedOrReadOnly`; BrowsableAPIRenderer disabled in production.
- [ ] **40.** Unauthenticated `POST/PUT/PATCH/DELETE` requests to all protected endpoints verified to return `401`/`403`.
- [ ] **41.** IDOR tests pass: User B cannot read, edit, or delete User A's bookmarks, profile, registrations, or certificates.
- [ ] **42.** All serializers declare explicit `fields` (zero `fields = "__all__"`).
- [ ] **43.** DRF throttling active for `anon`, `user`, `search`, `download`, `community_post`, `poll_vote`, and `report`.
- [ ] **44.** Pagination `max_page_size = 50` enforced globally.
- [ ] **45.** External climate fetchers (`NSIDC`, `NOAA`, `NASA`, `Copernicus`) enforce timeouts, numeric/date validation, and fallback to cached DB snapshots.

### G. Community Safety & Privacy
- [ ] **46.** `nh3` sanitization strips HTML from all threads, comments, and Ask a Scientist questions.
- [ ] **47.** `UniqueConstraint(fields=["poll", "user"])` migrated and verified against concurrent double-vote requests.
- [ ] **48.** `ScientistQuestion` remains hidden until moderator approves and expert answers.
- [ ] **49.** `Profile` visibility fields default to `False`; public profile endpoint hides private fields.
- [ ] **50.** `DELETE /api/auth/me/` account deletion endpoint deletes/anonymizes PII and terminates session.
- [ ] **51.** Privacy Policy and Cookie Notice pages live and linked in the footer.
- [ ] **52.** PII redaction filter active in `LOGGING`; no emails or tokens written to URL query parameters or logs.

### H. Next.js Frontend, Proxy & Infrastructure
- [ ] **53.** Next.js rewrites forward `/api/*`, `/accounts/*`, and `/media/*` to Django over private loopback/VPC.
- [ ] **54.** Zero secrets in `NEXT_PUBLIC_*` environment variables or client bundles (`grep -rn "NASA_EARTHDATA\|COPERNICUS\|SECRET_KEY" frontend/` returns nothing).
- [ ] **55.** Security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) verified via `curl -I https://polarsphere.org`.
- [ ] **56.** `npm audit --omit=dev` and `pip-audit` report zero high/critical unresolved vulnerabilities.
- [ ] **57.** `python manage.py check --deploy --fail-level WARNING` exits with code `0`.

---

## 6. `manage.py check --deploy` Verification Guide

Run Django's built-in deployment audit against production settings **before every release** (and fail CI/CD on any warning):

```bash
cd backend
DJANGO_SETTINGS_MODULE=polarsphere.settings.base \
DEBUG=False \
SECRET_KEY="ci-validation-only-50plus-char-random-string-1234567890" \
ALLOWED_HOSTS="polarsphere.org" \
python manage.py check --deploy --fail-level WARNING
```

### Expected Security Checks & PolarSphere Remediation Reference

| Check ID | Meaning | PolarSphere Setting Fixing It |
|---|---|---|
| `security.W001` | `SecurityMiddleware` missing from `MIDDLEWARE` | First entry in `MIDDLEWARE` |
| `security.W002` | `XFrameOptionsMiddleware` missing | Included in `MIDDLEWARE` + `X_FRAME_OPTIONS = "DENY"` |
| `security.W003` | `CsrfViewMiddleware` missing | Included in `MIDDLEWARE` |
| `security.W004` | `SECURE_HSTS_SECONDS` not set | `SECURE_HSTS_SECONDS = 31536000` (when `DEBUG=False`) |
| `security.W005` | `SECURE_HSTS_INCLUDE_SUBDOMAINS` not `True` | `True` when `DEBUG=False` |
| `security.W006` | `SECURE_CONTENT_TYPE_NOSNIFF` not `True` | `SECURE_CONTENT_TYPE_NOSNIFF = True` |
| `security.W008` | `SECURE_SSL_REDIRECT` not `True` | `True` when `DEBUG=False` |
| `security.W009` | Weak or short `SECRET_KEY` (< 50 chars / < 5 unique chars) | Enforced by startup length check in `base.py` |
| `security.W012` | `SESSION_COOKIE_SECURE` not `True` | `True` when `DEBUG=False` |
| `security.W016` | `CSRF_COOKIE_SECURE` not `True` | `True` when `DEBUG=False` |
| `security.W018` | `DEBUG = True` in deployment | `DEBUG=False` enforced in `.env` |
| `security.W020` | `ALLOWED_HOSTS` empty | Startup raises `ImproperlyConfigured` if empty |
| `security.W021` | `SECURE_HSTS_PRELOAD` not `True` | `True` when `DEBUG=False` |
| `security.W022` | `SECURE_REFERRER_POLICY` not set | `"same-origin"` |

> **Policy:** Never add security checks to `SILENCED_SYSTEM_CHECKS`. Fix the underlying configuration instead.

---

## 7. Ongoing Maintenance & Incident Response Schedule

| Cadence | Security Task | Verification / Command |
|---|---|---|
| **Daily (Automated)** | Refresh climate datasets from NSIDC, NOAA, NASA, Copernicus | `python manage.py refresh_climate_data` + alert on repeated `"error"` in `DataSourceLog` |
| **Daily (Automated)** | Encrypted MySQL backup + off-host replication | `mysqldump --single-transaction --routines --triggers polarsphere_db \| gpg -e > backup.sql.gpg` |
| **Weekly** | Review community `Report` queue, hidden posts, and `Ask a Scientist` submissions | Django Admin moderation queue |
| **Weekly** | Inspect `polarsphere.security` logs, error emails, and `429`/`403` spikes | Log review + `python manage.py clearsessions` |
| **Monthly** | Audit Python & Node dependencies for CVEs; apply security patches | `pip-audit -r requirements.txt` and `npm audit --omit=dev` |
| **Monthly** | Audit `is_staff`, `is_moderator`, and `is_superuser` account list; revoke stale access | Django Admin User filter (`is_staff=True` OR `is_moderator=True`) |
| **Quarterly** | Test-restore latest MySQL backup into isolated staging DB and verify row counts | Staging restore drill + checksum verification |
| **Quarterly** | Rotate `NASA_EARTHDATA_TOKEN`, `COPERNICUS_CDS_KEY`, SMTP password, and review Google OAuth consent/URIs | Update `.env`, restart Gunicorn, verify sync |
| **Semi-Annual** | Run OWASP ZAP / Burp baseline scan against staging (`https://staging.polarsphere.org`) | Review findings for XSS, IDOR, headers, and rate limits |
| **On Incident** | **Containment & Rotation:** Revoke compromised keys/tokens, rotate `SECRET_KEY` (invalidating all sessions), reset affected passwords, preserve logs, document root cause & timeline | Post-incident review within 48 hours |
