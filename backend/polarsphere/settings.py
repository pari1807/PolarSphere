import os
import sys
from pathlib import Path
from urllib.parse import urlparse
import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# Build paths inside backend/ like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST_DIR = BASE_DIR.parent / 'frontend' / 'dist'

# Load environment variables from backend/.env
load_dotenv(BASE_DIR / '.env')


def _normalize_host(value):
    v = (value or '').strip()
    if not v:
        return ''
    if '://' in v:
        v = urlparse(v).hostname or v
    return v.split('/')[0].split(':')[0].strip()


def _normalize_origin(value):
    v = (value or '').strip().rstrip('/')
    if not v:
        return ''
    if '://' not in v:
        v = f'https://{v}'
    parsed = urlparse(v)
    return f'{parsed.scheme}://{parsed.netloc}' if parsed.netloc else ''


# Core environment & security settings
DEBUG = os.getenv('DEBUG', 'True') == 'True'
ENVIRONMENT = os.getenv('DJANGO_ENV', 'development' if DEBUG else 'production').strip().lower()
IS_TESTING = 'test' in sys.argv
IS_PRODUCTION = (ENVIRONMENT == 'production' or not DEBUG) and not IS_TESTING

SECRET_KEY = os.getenv('SECRET_KEY', 'django-insecure-polarsphere-dev-key-change-in-production-x7q9#z$v')
if IS_PRODUCTION and SECRET_KEY.startswith('django-insecure-'):
    raise ImproperlyConfigured('SECRET_KEY must be set to a strong production value when running in production.')

FRONTEND_URL = _normalize_origin(os.getenv('FRONTEND_URL', ''))
BACKEND_URL = _normalize_origin(os.getenv('BACKEND_URL', ''))
RENDER_EXTERNAL_HOSTNAME = (os.getenv('RENDER_EXTERNAL_HOSTNAME') or '').strip()
IS_RENDER = bool(os.getenv('RENDER') or RENDER_EXTERNAL_HOSTNAME)

_raw_hosts = os.getenv('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')
ALLOWED_HOSTS = list(dict.fromkeys(
    [h for h in (_normalize_host(x) for x in _raw_hosts) if h]
    + ([_normalize_host(BACKEND_URL)] if BACKEND_URL else [])
    + ([RENDER_EXTERNAL_HOSTNAME] if RENDER_EXTERNAL_HOSTNAME else [])
    + (['.onrender.com'] if IS_RENDER else [])
    + (['testserver'] if (DEBUG or IS_TESTING) else [])
))

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third party
    'rest_framework',
    'corsheaders',
    # PolarSphere apps
    'accounts',
    'core',
    'research',
    'climate',
    'observatory',
    'events',
    'community',
    'media_center',
    'learning',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'polarsphere.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
                'core.context_processors.global_context',
            ],
        },
    },
]

WSGI_APPLICATION = 'polarsphere.wsgi.application'

# Database: SQLite for local development; strictly requires Neon PostgreSQL in production
_RAW_DATABASE_URL = os.getenv('DATABASE_URL', '').strip()
_IS_COLLECTSTATIC = 'collectstatic' in sys.argv

if IS_PRODUCTION and not _IS_COLLECTSTATIC:
    if not _RAW_DATABASE_URL:
        raise ImproperlyConfigured(
            'DATABASE_URL must be configured with Neon PostgreSQL in production. Refusing to fall back to SQLite.'
        )
    if _RAW_DATABASE_URL.startswith('sqlite'):
        raise ImproperlyConfigured(
            'SQLite is disabled in production. Configure DATABASE_URL for PostgreSQL.'
        )

if _RAW_DATABASE_URL:
    _is_pg = _RAW_DATABASE_URL.startswith(('postgres://', 'postgresql://'))
    _is_neon_pooler = '-pooler.' in _RAW_DATABASE_URL
    DATABASES = {
        'default': dj_database_url.parse(
            _RAW_DATABASE_URL,
            conn_max_age=int(os.getenv('DB_CONN_MAX_AGE', '300')),
            conn_health_checks=True,
            ssl_require=_is_pg and (IS_PRODUCTION or 'sslmode=require' in _RAW_DATABASE_URL),
        )
    }
    if _is_pg:
        _opts = DATABASES['default'].setdefault('OPTIONS', {})
        _opts.setdefault('connect_timeout', 15)
        _opts.setdefault('keepalives', 1)
        _opts.setdefault('keepalives_idle', 30)
        _opts.setdefault('keepalives_interval', 10)
        _opts.setdefault('keepalives_count', 5)
        if _is_neon_pooler:
            DATABASES['default']['DISABLE_SERVER_SIDE_CURSORS'] = True
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }

# Custom User Model
AUTH_USER_MODEL = 'accounts.User'

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 8}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# Password Hashers - Argon2 preferred, PBKDF2 fallback
PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.Argon2PasswordHasher',
    'django.contrib.auth.hashers.PBKDF2PasswordHasher',
    'django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher',
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static & Media files (local filesystem in dev; persistent disk/cloud storage configurable in prod)
STATIC_URL = '/static/'
STATICFILES_DIRS = [BASE_DIR / 'static']
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_STORAGE_BACKEND = os.getenv(
    'MEDIA_STORAGE_BACKEND',
    'django.core.files.storage.FileSystemStorage',
)

STORAGES = {
    'default': {
        'BACKEND': MEDIA_STORAGE_BACKEND,
    },
    'staticfiles': {
        'BACKEND': (
            'django.contrib.staticfiles.storage.StaticFilesStorage'
            if DEBUG
            else 'whitenoise.storage.CompressedStaticFilesStorage'
        ),
    },
}

MEDIA_URL = os.getenv('MEDIA_URL', '/media/')
MEDIA_ROOT = Path(os.getenv('MEDIA_ROOT', str(BASE_DIR / 'media')))

# CORS & CSRF Configuration (Explicit Origins Only — never Allow-All in production)
_DEFAULT_ORIGINS = 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000,https://polar-sphere.vercel.app'
_extra_frontend_origins = [
    o for o in (_normalize_origin(x) for x in os.getenv('FRONTEND_URLS', '').split(',')) if o
]
if FRONTEND_URL:
    _extra_frontend_origins.append(FRONTEND_URL)

_cors_raw = os.getenv('CORS_ALLOWED_ORIGINS', _DEFAULT_ORIGINS).split(',')
CORS_ALLOWED_ORIGINS = list(dict.fromkeys(
    [o for o in (_normalize_origin(x) for x in _cors_raw) if o]
    + _extra_frontend_origins
))
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = True

_csrf_raw = os.getenv('CSRF_TRUSTED_ORIGINS', _DEFAULT_ORIGINS).split(',')
CSRF_TRUSTED_ORIGINS = list(dict.fromkeys(
    [o for o in (_normalize_origin(x) for x in _csrf_raw) if o]
    + _extra_frontend_origins
    + ([BACKEND_URL] if BACKEND_URL else [])
    + ([f'https://{RENDER_EXTERNAL_HOSTNAME}'] if RENDER_EXTERNAL_HOSTNAME else [])
))

# Session & CSRF Cookie Settings
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_AGE = 1209600  # 2 weeks
CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_AGE = 31449600

_USE_HTTPS_COOKIES = IS_PRODUCTION or IS_RENDER

if not _USE_HTTPS_COOKIES:
    SESSION_COOKIE_SECURE = False
    CSRF_COOKIE_SECURE = False
    SESSION_COOKIE_SAMESITE = 'Lax'
    CSRF_COOKIE_SAMESITE = 'Lax'
else:
    # Cross-origin HTTPS cookies (e.g. Vercel frontend -> Render backend)
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
    SECURE_SSL_REDIRECT = os.getenv('SECURE_SSL_REDIRECT', 'False') == 'True'
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SAMESITE = os.getenv('COOKIE_SAMESITE', 'None')
    CSRF_COOKIE_SAMESITE = os.getenv('COOKIE_SAMESITE', 'None')
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_CONTENT_TYPE_NOSNIFF = True

# REST Framework settings
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'accounts.authentication.SignedSessionTokenAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

LOGIN_URL = '/accounts/login/'
LOGIN_REDIRECT_URL = '/dashboard/'
LOGOUT_REDIRECT_URL = '/'

# Production & Security Logging (never logs secrets or DB credentials)
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'standard': {
            'format': '[{levelname}] {asctime} {name}: {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'standard',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'WARNING' if IS_PRODUCTION else 'INFO',
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': os.getenv('DJANGO_LOG_LEVEL', 'INFO' if DEBUG else 'WARNING'),
            'propagate': False,
        },
        'django.request': {
            'handlers': ['console'],
            'level': 'WARNING',
            'propagate': False,
        },
    },
}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
