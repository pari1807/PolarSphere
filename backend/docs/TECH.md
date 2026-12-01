# PolarSphere Technical Guide (Updated Stack)

The frontend is now **Next.js (React)** with **GSAP** for smooth animation. The backend, database, authentication and external APIs are unchanged.

---

## 1. Stack

| Layer | Tools |
|---|---|
| Frontend | **Next.js (React)**, HTML5, CSS3, Bootstrap 5, JavaScript, Chart.js, Leaflet.js, **GSAP** |
| Backend | Python, Django, Django REST Framework |
| Database | MySQL |
| Authentication | Django authentication, Google OAuth login |
| Storage | Django media storage (PDFs, papers, images, videos, resources) |
| External APIs | NASA EarthData, NSIDC, NOAA Climate, Copernicus Climate |

### What changed
| Before | Now |
|---|---|
| Django templates draw the pages | Next.js draws the pages; Django becomes the API and admin |
| Plain Chart.js | Chart.js through `react-chartjs-2` |
| Plain Leaflet.js | Leaflet through `react-leaflet` |
| AOS scroll animation | **GSAP** (with its ScrollTrigger plugin) |
| Bootstrap through CDN | Bootstrap 5 CSS (and `react-bootstrap` components) installed with npm |

### Packages
**Frontend (npm)**
```text
next
react, react-dom
bootstrap, react-bootstrap
chart.js, react-chartjs-2
leaflet, react-leaflet
gsap, @gsap/react
```

**Backend (pip)**
```text
Django
djangorestframework
mysqlclient
Pillow            (images)
requests          (external APIs)
django-allauth    (Google login on top of Django authentication)
python-dotenv     (.env file)
```

---

## 2. How the pieces fit

```text
Browser
   │
   ▼
Next.js (React pages, Bootstrap, Chart.js, Leaflet, GSAP)
   │   /api/* requests are forwarded by Next.js to Django
   ▼
Django + Django REST Framework  (JSON API, auth, admin)
   ├──► MySQL (all site data)
   ├──► Media folder (uploads)
   └──► External APIs (NASA, NSIDC, NOAA, Copernicus; saved and cached)
```

**Same-origin proxy (keeps things simple and safer):** Next.js forwards `/api/...`, `/accounts/...` and `/media/...` to Django. The browser only talks to one site, so login cookies work normally and no CORS setup is needed.

---

## 3. Project structure

```text
polarsphere/
├── backend/                      (Django)
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env
│   ├── polarsphere/              (settings, urls)
│   ├── core/                     (stats, news, testimonials, newsletter, search endpoint)
│   ├── accounts/                 (profile, role, interests, Google login)
│   ├── research/                 (papers, categories, bookmarks, downloads)
│   ├── climate/                  (API fetching, caching, chart endpoints)
│   ├── observatory/              (stations, routes, zones)
│   ├── events/                   (events, registrations, certificates)
│   ├── community/                (threads, comments, questions, polls, reports)
│   ├── media_center/             (photos, videos, stories)
│   ├── learning/                 (topics, quizzes, resources)
│   └── media/                    (uploaded files)
└── frontend/                     (Next.js)
    ├── package.json
    ├── next.config.js            (API proxy, security headers)
    ├── app/                      (pages, one folder per route)
    ├── components/               (Navbar, Footer, cards, charts, map, tabs)
    ├── lib/                      (api helper, gsap setup, auth helper)
    ├── styles/                   (global css, Bootstrap overrides)
    └── public/                   (images, hero video poster)
```

---

## 4. Frontend pages (Next.js routes)

| Route | Page | Rendering | Main tools |
|---|---|---|---|
| `/` | Landing page | Server-rendered, live widgets load in browser | GSAP, Chart.js sparklines, Leaflet mini map |
| `/explore` | Search | Client | API search |
| `/research` | Research list (card/list toggle, filters) | Server-rendered | Bootstrap |
| `/research/[id]` | Paper detail (tabs) | Server-rendered (good for search engines) | Chart.js |
| `/climate` | Climate dashboard | Client | Chart.js (9 chart types), GSAP |
| `/map` | Global Polar Observatory | Client only | Leaflet, GSAP |
| `/events`, `/events/[id]` | Events | Server-rendered + client actions | GSAP countdown |
| `/community`, `/community/[id]` | Forum, polls, Ask a Scientist | Client | Chart.js (poll results) |
| `/media-center`, `/media-center/story/[id]` | Photos, videos, stories | Server-rendered | GSAP, lightbox |
| `/learning`, `/learning/[id]` | Topics and quizzes | Server-rendered + client quiz | Bootstrap |
| `/dashboard` | User dashboard | Client (needs login) | Chart.js, GSAP |
| `/login`, `/register`, `/profile` | Accounts | Client | Django auth through API |
| `/about` | About | Static | Bootstrap |

**Note on Leaflet:** it needs the browser, so the map component is loaded with Next.js dynamic import and server rendering turned off.

---

## 5. GSAP animation plan

GSAP is used for a smooth, consistent feel, but sparingly.

| Where | Animation | GSAP feature |
|---|---|---|
| Landing hero | Headline, text and buttons slide in one after another | Timeline |
| Hero video | Slow fade and slight zoom on load | Tween |
| Navbar | Becomes dark on scroll; shrinks slightly | ScrollTrigger |
| Counters | Numbers count up when scrolled into view | Tween + ScrollTrigger |
| Section reveals | Cards fade and rise as they enter the screen | ScrollTrigger with stagger |
| Expedition stories | Lead story and cards reveal in sequence; timeline line draws as you scroll | ScrollTrigger scrub |
| Charts | Chart container fades in, then the chart draws | Timeline + Chart.js animation |
| Tabs and filters | Smooth cross-fade when content changes | Tween |
| Map tour | Caption cards slide in as the map moves between stops | Timeline synced with `flyTo` |
| Dashboard | Cards appear in order after login | Stagger |
| Page changes | Short fade between routes | Tween |
| Buttons and cards | Small hover lift | Tween |

### Rules
- Use the `useGSAP` hook so animations clean up properly in React.
- Wrap animation code with `gsap.matchMedia()` and turn big movements off when the user has **reduced motion** turned on.
- Keep each animation short (about 0.3 to 0.8 seconds); animate only opacity and position.
- Do not animate on every element; one clear moment per section.
- Animations must never hide content from keyboard or screen-reader users.

---

## 6. Charts and map in React

### Chart.js (`react-chartjs-2`)
| Chart | Type | Page |
|---|---|---|
| Sea ice trend | line | Climate, landing sparkline |
| Ice coverage change | line (filled) | Climate |
| Temperature variation | bar | Climate, landing |
| Arctic vs Antarctic | grouped bar | Climate |
| Seasonal pattern | radar | Climate |
| Ice share | doughnut | Climate |
| Temperature vs ice | scatter | Climate |
| This year vs average | stacked bar | Climate |
| Poll results | bar or doughnut | Community |
| Paper chart | from the paper's `chart_data` | Research detail |

Controls (Arctic/Antarctic, date range, chart type, compare years) are React state. Changing them requests new data or changes the chart type. "Download image" uses the chart's canvas; "Download CSV" is built from the loaded data.

### Leaflet (`react-leaflet`)
- Base maps: standard, satellite, light
- Layers: research stations, weather stations, expeditions (with route lines), wildlife zones (shaded areas), monitoring points (sized circles), sea ice outline
- Popups: name, photo, activities, climate info, mini chart, related links
- Side panel: station list, type filter, name search; click zooms the map
- Tour: list of coordinates and captions stepped through with `flyTo`, with GSAP caption animation

---

## 7. Database tables (unchanged)

| App | Tables |
|---|---|
| accounts | Profile (user, institution, country, role, interests, visibility) |
| core | Subscriber, NewsItem, Testimonial |
| research | Category, Paper, Bookmark |
| climate | SeaIceReading, TemperatureReading, DataSourceLog |
| observatory | Station, Route, Zone |
| events | Event, Registration |
| community | Thread, Comment, Question, Poll, Choice, Vote, Report |
| media_center | Photo, Video, Story |
| learning | Topic, Quiz, QuizQuestion, Attempt |

---

## 8. JSON endpoints (Django REST Framework)

| Endpoint | Returns | Used by |
|---|---|---|
| `/api/climate/sea-ice/?hemisphere=north&from=2000&to=2024` | Ice extent series | Line, area, radar charts |
| `/api/climate/temperature/` | Temperature anomaly series | Bar, scatter charts |
| `/api/climate/compare/?a=2012&b=2024` | Two years side by side | Compare chart |
| `/api/climate/summary/` | Latest values and update dates | Landing widgets |
| `/api/stations/?type=research` | Stations | Map markers and list |
| `/api/routes/`, `/api/zones/` | Expedition routes, wildlife and ice areas | Map lines and shapes |
| `/api/papers/?category=&year=&q=` | Papers | Research list and search |
| `/api/search/?q=` | Research, events, stories, discussions | Explore page |
| `/api/events/`, `/api/events/<id>/register/` | Events, registration | Events pages |
| `/api/polls/<id>/results/`, `/api/polls/<id>/vote/` | Poll results, voting | Community |
| `/api/me/` | Logged-in user and profile | Navbar, dashboard |

Public endpoints are read-only. Anything that changes data needs a logged-in user.

---

## 9. Login with a separate frontend

1. Login and Google login happen on Django (through `django-allauth`), reached through the Next.js proxy.
2. Django sets a secure session cookie.
3. Next.js calls `/api/me/` to know who is logged in and shows the right menu and dashboard.
4. State-changing requests send the CSRF token that Django provides.
5. Pages that need login send visitors to `/login?next=...` and return them afterwards.

---

## 10. External APIs (unchanged)

| Source | Used for | Key needed |
|---|---|---|
| NSIDC | Arctic and Antarctic sea ice extent | No |
| NOAA Climate | Temperature anomaly, climate records | No |
| NASA EarthData | Satellite imagery, ice-sheet data | Yes |
| Copernicus Climate | Reanalysis, atmospheric data | Yes |

Django fetches data with timeouts, checks it, saves it, and serves its own copy. A daily cron command refreshes the data. Each chart shows its source and last-updated time. API keys stay in Django only, never in the frontend.

---

## 11. Settings and environment

**Backend `.env`**
```text
SECRET_KEY=change-me
DEBUG=1
DB_NAME=polarsphere
DB_USER=polar_user
DB_PASSWORD=
DB_HOST=127.0.0.1
NASA_EARTHDATA_TOKEN=
COPERNICUS_CDS_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

**Frontend `.env.local`**
```text
BACKEND_URL=http://127.0.0.1:8000
```
Variables starting with `NEXT_PUBLIC_` are visible to everyone, so put no secrets in them.

---

## 12. Local setup

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver                          # http://127.0.0.1:8000

# Frontend (second terminal)
cd frontend
npm install
npm run dev                                         # http://localhost:3000
```

---

## 13. Admin portal

Content is still managed in the Django admin: papers, events and attendance, stations, routes and zones, photos, videos, stories, learning topics and quizzes, polls, Ask a Scientist answers, reports and users.

---

## 14. Deployment (simple)

1. Server with Python, Node.js and MySQL (or separate hosts for frontend and backend)
2. **Backend:** install requirements, set production `.env`, `migrate`, `collectstatic`, run with Gunicorn
3. **Frontend:** `npm install`, `npm run build`, `npm run start`
4. Nginx in front: send `/` to Next.js; Next.js forwards `/api`, `/accounts` and `/media` to Django
5. Enable HTTPS
6. Daily cron job: `python manage.py refresh_climate_data`
7. Daily database backups
8. Run `python manage.py check --deploy` and `npm audit`

---

## 15. Build order

| Phase | Build |
|---|---|
| 1 | Django API setup, accounts (role + interests), Next.js layout, navbar, landing page with GSAP, dashboard |
| 2 | Research Hub, Explore search, bookmarks, Events, Media Center |
| 3 | Climate API and charts, Observatory map layers and tour |
| 4 | Community, polls, Ask a Scientist, Learning topics and quizzes |

---

## 16. Testing checklist

- Register, login, Google login, logout, password reset through the proxy
- Protected pages redirect to login and return afterwards
- Filters, search and tabs work; research pages load without JavaScript issues
- Every chart loads, updates with controls and downloads
- Map layers toggle; popups, list zoom and tour work
- Event registration, countdown and certificate unlock
- One vote per user per poll; chart updates
- Animations run smoothly and are reduced or off with "reduce motion"
- Pages work on phone, tablet and desktop
- API outage: pages still show saved data
