# PolarSphere Blueprint (Simple Version)

**Integrated Polar Science Outreach, Knowledge Repository and Media Dissemination Portal**

This version keeps the original backend, database, authentication and APIs. The frontend now uses **Next.js (React)** with **GSAP** for smooth animation. The platform becomes more interactive and user-friendly through **more layouts, more chart types, more map layers, smooth motion and better pages**, without adding complex services.

---

## 1. Project overview

**Name:** Integrated Polar Science Outreach, Knowledge Repository and Media Dissemination Portal
**Short name:** PolarSphere

### Vision
A modern, interactive, data-driven platform that combines polar science research, climate data, a knowledge repository, community engagement, outreach, media and real-time climate visualization. Researchers, students, educators, policymakers, media and the public can access, learn, interact and contribute.

### Problem
Polar science content is spread across journals, government sites, institutional repositories, climate databases and media channels. This makes research hard to find, data scattered, public engagement low and interaction with researchers limited.

### Solution
One central hub where users can read research, download reports, explore climate data, view polar maps, join events, take part in discussions, watch expedition media and learn.

### Objectives
- Centralize polar science information
- Improve public awareness and access to research
- Support knowledge sharing and collaboration
- Promote climate education
- Provide data visualization and interactive learning
- Build a science-focused community

---

## 2. Target audience

| Audience | What they do on the site |
|---|---|
| Researchers | Find publications, datasets and resources |
| Students | Learn through resources, quizzes, media and events |
| Educators | Download teaching materials and presentations |
| Policymakers | View climate trends and scientific insights |
| Public | Learn about climate change and polar ecosystems |

**Simple personalization:** at signup the user picks their role and a few interests. The dashboard then shows content for that role. This is just a role field and an interests field in the user profile, with the dashboard filtering by them.

---

## 3. Technology stack (updated)

**Frontend:** Next.js (React), HTML5, CSS3, Bootstrap 5, JavaScript, Chart.js, Leaflet.js, GSAP (animation)
**Backend:** Python, Django, Django REST Framework
**Database:** MySQL
**Authentication:** Django authentication, Google OAuth login
**Storage:** Django media storage (PDFs, research papers, images, videos, educational resources)

**External APIs:** NASA EarthData, NSIDC, NOAA Climate, Copernicus Climate

---

## 4. System architecture

```text
                    ┌───────────────────┐
                    │   ADMIN PORTAL    │
                    └─────────┬─────────┘
                              │  manage content and data
                              ▼
              ┌────────────────────────────┐
              │   DJANGO + REST API        │
              │  Authentication            │
              │  Research module           │
              │  Event management          │
              │  Community module          │
              │  API integration           │
              │  Analytics                 │
              └──────────┬─────────────────┘
                         │
      ┌──────────────────┼─────────────────┐
      ▼                  ▼                 ▼
   MySQL DB         Media files          APIs
  users, events,   PDFs, images,     NASA, NOAA,
  research, forums    videos       NSIDC, Copernicus
                         │
                         ▼
             NEXT.JS FRONTEND (React + GSAP)
                         ▼
                USER WEB PLATFORM
```

Next.js shows the pages and calls the Django API. Django still manages data, login, uploads and the admin.

---

## 5. Website navigation

```text
Home | Explore | Research Hub | Climate Dashboard | Global Polar Map |
Events | Community | Media Center | About            Login | Sign Up
```

- **Explore** is a simple search page that looks across research, events, stories and discussions (a normal Django search over those tables, no extra tools).
- When logged in, the menu also shows **Dashboard** and **Profile**.

---

## 6. Landing page

### 6.1 Navigation bar
Sticky; transparent at first, dark when scrolling; quick links; Login and Sign Up.

### 6.2 Hero
Full-screen background video (Arctic landscapes, Antarctic expeditions, glaciers, climate animations).

- Headline: **Discover the Future of Polar Science**
- Text: *Explore real-time climate intelligence, research publications, scientific events, and global polar observations.*
- Buttons: **Explore Research**, **View Climate Dashboard**

### 6.3 "Start here" cards
Five small cards under the hero: *Student*, *Researcher*, *Educator*, *Policy and data*, *Just curious*. Each links to the most useful page for that audience (for example Student goes to Events and Media, Researcher goes to Research Hub).

### 6.4 Live statistics counters
Animated counter cards: research papers, scientists, events, climate data points. Numbers come from the database.

### 6.5 Live climate intelligence
Four API-powered widgets, each with a small chart:

| Widget | Mini chart |
|---|---|
| Arctic ice extent | Sparkline (last 12 months) |
| Antarctic ice extent | Sparkline (last 12 months) |
| Global temperature anomaly | Small bar chart |
| Latest satellite data | Image and date |

Each widget shows its source and "last updated" date.

### 6.6 Global map preview
Interactive polar monitoring map with research stations, climate stations, expedition locations and wildlife zones. Clicking opens the full map.

### 6.7 Research spotlight
Featured research cards: title, summary, category, Read More.

### 6.8 Upcoming events
Banner, date, venue, registration button, countdown timer.

### 6.9 Expedition stories
Magazine-style layout: large lead story plus smaller story cards (Day 1 in Antarctica, Field Sampling Operations, Climate Observation Mission, Wildlife Encounter).

### 6.10 Testimonials
Auto-scrolling carousel with five testimonials (Dr. Sarah Wilson, Prof. Michael Anderson, Emily Roberts, David Thompson, Dr. Lisa Morgan). Replace the sample quotes with real ones before launch.

### 6.11 Newsletter and footer
Email subscription box. Footer: quick links, resources, research categories, social media, contact, copyright.

---

## 7. Authentication and profile

### Login
Email login, Google login, remember me, forgot password.

### Registration
Full name, email, password, institution, country, **role**, **interests** (pick from the research categories).

### Profile page
Name, institution, country, role, interests, saved items, my event registrations. The user can edit it.

---

## 8. User dashboard

After login: **Welcome, [Name]**

### Layout
A grid of cards (Bootstrap grid):

1. **Stat tiles:** saved research, upcoming events, my registrations, my discussions
2. **Recommended research:** papers matching the user's interests
3. **Upcoming events**
4. **Recent news**
5. **Saved content:** bookmarks
6. **Community activity:** latest discussions
7. **Mini climate chart:** latest Arctic ice trend

### Role-based tweak
The same page, with the order of cards changing by role:

| Role | Shown first |
|---|---|
| Researcher | Recommended research, saved content |
| Student | Events, quizzes, learning pages |
| Educator | Educational resources, downloads |
| Policymaker | Climate chart, reports |
| Public | News, polls, stories |

---

## 9. User workflow

```text
Landing Page → Login / Registration → Dashboard
   ├── Research Hub
   ├── Climate Dashboard
   ├── Events Portal
   ├── Community Hub
   ├── Media Center
   └── Profile
```

---

## 10. Research Hub

Purpose: central knowledge repository.

### Search and filters
Search by keyword, author, category, year. Filter by Climate Change, Ocean Science, Polar Wildlife, Glaciology, Expeditions, Marine Ecosystems.

### Layout options
A toggle lets the user switch between **card view** and **list view**. A filter sidebar sits on the left on desktop and collapses on mobile.

### Research detail page
Uses tabs so the page stays clean:

| Tab | Content |
|---|---|
| Overview | Abstract and a short plain-language summary written by the admin |
| Keywords and details | Authors, year, category, keywords |
| Charts | One or two charts for the paper's key data (Chart.js) |
| Related | Other papers in the same category |

### User actions
Read summary, download PDF, bookmark, share.

### Simple extras
- **Cite this paper** button that shows a ready-to-copy citation
- **Reading level tag** (Beginner, Intermediate, Expert)

---

## 11. Climate Dashboard

Interactive climate intelligence page. It uses only Chart.js and the existing external APIs.

### Charts

| Chart | Chart.js type | Shows |
|---|---|---|
| Sea ice trend | Line | Arctic and Antarctic extent over time |
| Ice coverage change | Area (filled line) | Coverage by year |
| Temperature variation | Bar | Yearly temperature anomaly |
| Arctic vs Antarctic | Grouped bar | Side-by-side comparison |
| Seasonal pattern | Radar | Ice extent by month |
| Ice share | Doughnut | Share of coverage by region |
| Temperature vs ice | Scatter | Relationship between the two |
| Monthly compare | Stacked bar | This year against the average |
| Climate indicators | Small stat cards | Latest values with up/down arrows |

### Interactive controls
- Switch between **Arctic** and **Antarctic**
- **Year or date range** selector
- **Chart type switcher** (line, bar, area) for the main chart
- **Compare** toggle: pick two years to overlay
- Click a legend item to show or hide a line
- **Download chart as image** and **download data as CSV**

### Layout
Dashboard grid with a left control panel and a main chart area. Charts sit in tabs: *Sea ice*, *Temperature*, *Compare*, *Indicators*.

### Trust details
Under each chart: **source, units, last updated**, and a one-line "What this shows" note.

---

## 12. Global Polar Observatory (map)

The most interactive page, built with Leaflet.js only.

### Map layers (toggle on and off)
Using Leaflet's layer control:

| Layer | Shown as |
|---|---|
| Research stations | Blue markers |
| Weather stations | Orange markers |
| Expeditions | Green markers plus **route lines** |
| Wildlife zones | Shaded areas (polygons) |
| Climate monitoring points | Circle markers sized by value |
| Sea ice extent | Shaded polar outline |

### Base map options
Switch between standard map, satellite view and a plain light map.

### Marker popups
Example: **McMurdo Station**: description, photo, research activities, climate information, mini chart of local temperature, link to related papers and events.

### Layout
Map on the right, side panel on the left with the layer checkboxes and a **station list**. Clicking a station in the list zooms the map to it. A **filter by type** and a **search box for station names** sit above the list.

### Guided tour
A "Take a tour" button that moves the map through three or four key places with a short caption for each.

---

## 13. Events and Outreach Portal

### Users can
Register for events, add reminders, join webinars, download certificates, watch recordings.

### Event information
Title, speaker, date, venue, agenda, registration.

### Layouts
- **Calendar-style list** grouped by month
- **Card view** with banner images
- Tabs for **Upcoming**, **Past events and recordings**, and **My events**

### Simple extras
- Countdown timer on each upcoming event
- **Add to calendar** file download
- Certificate page that unlocks after the admin marks attendance
- Registration confirmation email sent through Django's built-in email

---

## 14. Community Hub

### Discussion forum
Example: *Why is Antarctic ice declining?* Users post, comment and reply.

### Ask a Scientist
Users submit questions (example: *Why is polar ice important?*). Answers appear on the page after an expert replies.

### Community polls
Example: *Which climate issue concerns you most?* Users vote and see results as a **live bar or doughnut chart** (Chart.js).

### Simple extras
- Sort discussions by newest or most replies
- **Report** button, with reports visible in the admin
- Poll results chart updates immediately after voting

---

## 15. Media Center

Scientific storytelling platform.

### Photo gallery
Categories: Expeditions, Wildlife, Research Stations, Climate Missions.
Layout: **masonry-style grid** with category filter buttons and a **lightbox** viewer (full-size photo, caption, next/previous).

### Video gallery
Categories: Interviews, Webinars, Documentaries. Grid of thumbnails that open in a player.

### Expedition stories
Blog format, for example *Day 1: Arrived at Antarctic Base*. Layouts: **magazine grid** on the list page and a **timeline layout** for multi-day expeditions (Day 1, Day 2, Day 3...).

---

## 16. Learning section (simple)

A light version of a learning area, using the same Django pages:

- **Learning pages** grouped by topic and level (Beginner to Advanced), each a short article with images and a chart
- **Quiz at the end of a topic** (multiple choice, score shown immediately)
- **Downloadable resources** for educators (presentations, worksheets, infographics)

No separate course system is needed; this is content pages plus a quiz form.

---

## 17. Design

### Look
Professional scientific style, easy to read, large photography.

| Element | Value |
|---|---|
| Primary | Deep navy `#102A43` |
| Secondary | Ocean teal `#168C91` |
| Background | `#F5F8FA` |
| Cards | White |
| Text | Slate `#243B53` |
| Accent | Ice blue `#B9E6F2` |

### Layout rules
- Bootstrap grid for every page; mobile-first
- Consistent card style; clickable cards
- Tabs, accordions and collapsible filters to keep pages short
- **GSAP** for smooth motion, used with purpose: hero intro timeline, counters that count up, sections that reveal on scroll, a drawing timeline line for expedition stories, fades between tabs and pages, and caption animation during the map tour
- Animation turns off or reduces when the user has "reduce motion" enabled
- Clear empty messages (example: *Bookmark a paper to see it here*)
- Dark mode toggle (CSS only)

### Accessibility basics
Good color contrast, alt text on images, keyboard-friendly buttons, font size buttons, captions on videos, text description under each chart.

---

## 18. Roadmap

| Phase | Build |
|---|---|
| **1** | Landing page, login and registration (with role and interests), profile, dashboard |
| **2** | Research Hub, Explore search, bookmarks, Events, Media Center |
| **3** | Climate Dashboard (all charts), Global Polar Map (all layers), API connections |
| **4** | Community hub, polls, Ask a Scientist, Learning section and quizzes |

---

## 19. What was left out to keep it simple

These ideas from the other reviews need extra technology or a lot of ongoing work, so they are **not** in this version:

- AI research assistant and AI summaries (summaries are written by the admin instead)
- Background task systems and scheduled jobs
- Elasticsearch or other search engines
- Citizen science campaigns
- Multi-language translation
- Institutional accounts
- Researcher collaboration finder and paper comparison tool

Any of them can be added later without changing the base platform.

---

## 20. Success checklist

- Users can find research quickly and understand it without expert knowledge
- Climate charts use real API data and show their source and update date
- Every main page has at least one interactive element (filter, chart control, map layer or tab)
- The dashboard feels personal because of the user's role and interests
- The site works well on mobile and loads fast
