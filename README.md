# PolarSphere — Polar Science Outreach, Climate Intelligence & Research Portal

PolarSphere is a full-stack scientific portal uniting a **React + Vite** interactive frontend (`frontend/`) with a **Django + Django REST Framework** scientific backend (`backend/`).

---

## Project Structure

```text
PolarSphere/
├── frontend/                  # React 19 + Vite + Tailwind + Three.js + Recharts + Leaflet
│   ├── public/
│   ├── src/
│   │   ├── admin/             # Protected Admin Mission Control (3D Earth + CRUD modules)
│   │   ├── api/               # Centralized Axios client (VITE_API_BASE_URL + CSRF)
│   │   ├── assets/
│   │   ├── components/        # Layout, Navbar, Footer, AdminRoute, GlacialHero3D
│   │   ├── context/           # AuthContext
│   │   └── pages/             # Public & scientific pages
│   ├── .env                   # Local frontend env (VITE_API_BASE_URL)
│   ├── .env.example
│   ├── vercel.json            # SPA fallback rewrites for Vercel
│   ├── vite.config.js
│   ├── package.json
│   └── package-lock.json
│
├── backend/                   # Django 6.1 + DRF + Pandas + xarray + NetCDF4 + fpdf2
│   ├── accounts/              # Custom User model (Argon2id), roles, CSRF/Auth APIs
│   ├── climate/               # Sea Ice, GISTEMP, Datasets, Data Lab, Country Outlook
│   │   └── services/          # NASA, Copernicus CDS, NOAA, NSIDC, Data Lab, Country Outlook
│   ├── community/             # Communities, Memberships, Forum Threads, Scientist Q&A, Polls
│   ├── core/                  # Public News/Health + Protected Admin Control Center APIs
│   ├── events/                # Scientific Events, Capacity/Deadlines, Registrations
│   ├── learning/              # Educational Topics, Quizzes & Attempts
│   ├── media_center/          # Field Photos, Videos, Expedition Journals
│   ├── observatory/           # Polar Stations, Routes & Zones Geoportal
│   ├── research/              # Research Hub Papers & External Polar Research Library
│   ├── polarsphere/           # Django config (settings.py, urls.py, wsgi.py, asgi.py)
│   ├── media/                 # Uploaded manuscripts, images, and lab files
│   ├── static/
│   ├── templates/
│   ├── docs/                  # Architecture, Audit, Security & Implementation Reports
│   ├── manage.py
│   ├── requirements.txt
│   ├── Procfile               # Gunicorn production start command
│   ├── .env                   # Private backend secrets & API keys (never commit)
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Python** 3.12+ (with `pip`)
- **Node.js** 20+ and **npm**

---

## Backend Setup & Run (`backend/`)

```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env   # Skip if backend/.env already contains your credentials
python manage.py migrate
python manage.py check
python manage.py runserver 127.0.0.1:8000
```

Optional idempotent seed commands (preserve existing data):
```powershell
python seed_data.py
python seed_scientific_libraries.py
```

- **Backend API Base URL:** `http://127.0.0.1:8000/api/`
- **Django Native Admin:** `http://127.0.0.1:8000/admin/`

---

## Frontend Setup & Run (`frontend/`)

```powershell
cd frontend
npm install
copy .env.example .env   # Ensure VITE_API_BASE_URL=http://127.0.0.1:8000
npm run dev
```

- **Frontend Dev URL:** `http://localhost:5173`
- **Production Build:** `npm run build` (outputs to `frontend/dist/`)

---

## API Communication & CORS Configuration

- **Centralized Client:** [frontend/src/api/client.js](frontend/src/api/client.js) reads `VITE_API_BASE_URL` and attaches CSRF tokens automatically via `GET /api/auth/csrf/`. Never expose NASA, Copernicus, or Django secrets in `VITE_*` variables.
- **CORS & CSRF:** [backend/polarsphere/settings.py](backend/polarsphere/settings.py) reads `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` from `backend/.env` with `CORS_ALLOW_CREDENTIALS = True` and `CORS_ALLOW_ALL_ORIGINS = False`.
- Local development explicitly permits `http://localhost:5173` and `http://127.0.0.1:5173`.

---

## Production Deployment Guide

### 1. Backend (Render / Railway)
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
- **Start Command (`Procfile`):** `gunicorn polarsphere.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120`
- **Required Environment Variables:**
  - `SECRET_KEY` (strong random secret)
  - `DEBUG=False`
  - `ALLOWED_HOSTS=your-backend.onrender.com`
  - `DATABASE_URL=postgresql://...` (persistent PostgreSQL — do not rely on ephemeral container SQLite in production)
  - `CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app`
  - `CSRF_TRUSTED_ORIGINS=https://your-frontend.vercel.app`
  - `COOKIE_SAMESITE=None`
  - `NASA_EARTHDATA_TOKEN` & `COPERNICUS_CDS_KEY`
- *Note on Media Uploads:* Use external object storage (e.g., S3/Cloudflare R2) in production since container filesystems are ephemeral.

### 2. Frontend (Vercel / Netlify)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Rewrites:** Configured in `frontend/vercel.json` so React Router paths (`/research-library`, `/climate-data-lab`, `/admin/dashboard`) resolve cleanly on hard refresh.
- **Environment Variable:** `VITE_API_BASE_URL=https://your-backend.onrender.com`

---

## Troubleshooting Localhost & CORS

1. **CORS Blocked in Browser:** Verify `backend/.env` includes `http://localhost:5173` in `CORS_ALLOWED_ORIGINS` and restart Django.
2. **403 CSRF Verification Failed:** Confirm `CSRF_TRUSTED_ORIGINS` includes `http://localhost:5173` and `frontend/src/api/client.js` calls `/api/auth/csrf/`.
3. **404 on Refresh:** In production, verify `frontend/vercel.json` rewrites are deployed; when co-located with Django, run `npm run build` inside `frontend/`.
