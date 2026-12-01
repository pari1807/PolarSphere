# PolarSphere User Flow

This file describes how each type of user moves through the site, step by step.

---

## 1. Main flow

```text
Landing page
    │
    ├── Browse without an account
    │       Research summaries · Climate charts · Map · Media · Public events
    │
    └── Sign up / Log in
            │
            ▼
        Dashboard
            ├── Research Hub
            ├── Climate Dashboard
            ├── Global Polar Map
            ├── Events
            ├── Community
            ├── Media Center
            ├── Learning
            └── Profile
```

Visitors can look around freely. An account is needed only to **save, register, post, vote, ask questions, take quizzes and get certificates**. When a visitor tries one of these actions, they are sent to login and then returned to the same page.

---

## 2. Sign up and log in

```text
Click Sign Up
   │
   ├── Option A: Email form
   │       Name · Email · Password · Institution · Country · Role · Interests
   │             │
   │             ▼
   │       Account created ──► Dashboard
   │
   └── Option B: Continue with Google
           Google sign-in ──► (first time) pick Role and Interests ──► Dashboard
```

**Log in:** email and password (with Remember me) or Google → Dashboard (or back to the page they came from).

**Forgot password:** enter email → receive reset link → set new password → log in.

**Errors:** wrong password shows a general "email or password is incorrect" message. Weak passwords explain what is missing.

---

## 3. Flow by user type

### Researcher
```text
Dashboard (Recommended research first)
   → Research Hub → search / filter by category, year, author
   → Paper page (Overview · Details · Charts · Related)
   → Download PDF / Bookmark / Copy citation / Share
   → Dashboard: Saved content
   → Events: register for a webinar
   → Community: join a discussion
```

### Student
```text
Dashboard (Events and learning first)
   → Learning → pick a topic and level → read → take the quiz → see score
   → Media Center → watch an interview or documentary
   → Events → register → get countdown → attend → certificate
   → Community → ask a question or vote in a poll
```

### Educator
```text
Dashboard (Resources and downloads first)
   → Learning → Resources → download presentation / worksheet / infographic
   → Media Center → pick photos or video for class
   → Research Hub → read plain-language summary of a paper
   → Events → register for a teaching webinar
```

### Policymaker / analyst
```text
Dashboard (Climate chart and reports first)
   → Climate Dashboard → choose Arctic / Antarctic → set date range
   → Compare two years → switch chart type
   → Download chart image or CSV
   → Research Hub → download a report
```

### General public
```text
Landing page → "Just curious" card
   → Explore → search "Why is Arctic ice melting?"
   → Media stories → read an expedition story
   → Map → Take a tour
   → Community → vote in a poll / Ask a Scientist
   → Sign up to save favorites
```

---

## 4. Landing page flow

```text
Hero
  ├── Explore Research ──► Research Hub
  └── View Climate Dashboard ──► Climate Dashboard

"Start here" cards
  ├── Student ──► Events and Media
  ├── Researcher ──► Research Hub
  ├── Educator ──► Learning Resources
  ├── Policy and data ──► Climate Dashboard
  └── Just curious ──► Map tour and Stories

Live climate widgets ──► Climate Dashboard
Map preview ──► Global Polar Map
Research spotlight ──► Paper page
Upcoming events ──► Event page ──► Register
Expedition stories ──► Story page
Newsletter ──► enter email ──► confirmation message
```

---

## 5. Research Hub flow

```text
Research Hub
   │  Search box · Filters (category, year, author) · Card/List toggle
   ▼
Results list
   ▼
Paper page
   ├── Overview tab: abstract and plain summary
   ├── Details tab: authors, year, keywords, reading level
   ├── Charts tab: key data
   └── Related tab: more papers in the category
   │
   ├── Download PDF ──► (login required? no; downloads are counted)
   ├── Bookmark ──► login if needed ──► saved to Dashboard
   ├── Copy citation
   └── Share
```

**No results:** page shows "No papers found" and suggests removing filters.

---

## 6. Climate Dashboard flow

```text
Open Climate Dashboard
   ▼
Default view: Arctic sea ice, last 12 months (line chart)
   │
   ├── Choose Arctic / Antarctic
   ├── Choose date range
   ├── Switch chart type (line / bar / area)
   ├── Turn on Compare ──► pick two years ──► overlay chart
   ├── Click legend to hide or show a line
   ├── Switch tab: Sea ice · Temperature · Compare · Indicators
   └── Download image / Download CSV
   │
   ▼
Under every chart: source · units · last updated · "What this shows"
```

If an API is unavailable, the chart shows the last saved data with a "last updated" note.

---

## 7. Global Polar Map flow

```text
Open map
   ├── Choose base map: Standard / Satellite / Light
   ├── Toggle layers: Stations · Weather · Expeditions · Wildlife · Monitoring · Sea ice
   ├── Left panel: search station name · filter by type · scroll the list
   │        └── Click a station ──► map zooms to it
   ├── Click a marker ──► Popup:
   │        description · photo · activities · climate info · mini chart
   │        └── Links: related papers · related events
   └── "Take a tour" ──► 3–4 stops with captions ──► finish
```

---

## 8. Events flow

```text
Events
   ├── Upcoming tab
   ├── Past tab (recordings)
   └── My events tab (logged in)
   ▼
Event page: title · speaker · date · venue · agenda · countdown
   │
   ├── Not logged in ──► Register ──► Login ──► back to event
   └── Logged in ──► Register
            ▼
        Confirmation message and email
            ├── Add to calendar
            ├── Join webinar (link shown near start time)
            └── After event:
                   Admin marks attendance ──► Certificate button appears
                   Recording link appears when added
```

---

## 9. Community flow

```text
Community Hub
   │
   ├── Discussions
   │      Browse (sort: newest / most replies)
   │      Open a thread ──► read comments and replies
   │      Login required to: start a thread · comment · reply
   │      Report button on any post ──► goes to moderator
   │
   ├── Ask a Scientist
   │      Read answered questions
   │      Login ──► submit a question ──► "Submitted, an expert will answer"
   │      Moderator approves ──► expert answers ──► appears on page
   │
   └── Polls
          View poll ──► choose option ──► Vote (login required, one vote per user)
          ──► results chart appears immediately
```

---

## 10. Media Center flow

```text
Media Center
   ├── Photos
   │      Category filter buttons ──► grid ──► click photo ──► lightbox (next / previous)
   ├── Videos
   │      Category (Interviews / Webinars / Documentaries) ──► click ──► player
   └── Expedition stories
          Magazine grid ──► open story
          Multi-day expeditions show as a timeline: Day 1 → Day 2 → Day 3
```

---

## 11. Learning flow

```text
Learning
   ▼
Pick a topic and level (Beginner / Intermediate / Advanced)
   ▼
Read the topic page (text, images, chart)
   ▼
Take the quiz (login required to save score)
   ▼
See score and correct answers
   ▼
Next topic suggested · Educator resources available to download
```

---

## 12. Explore (search) flow

```text
Type a search (example: "Antarctic ice melting")
   ▼
Results in groups: Research · Events · Stories · Discussions
   ▼
Click a result ──► opens that page
```

If nothing matches: "No results. Try different words or browse by category."

---

## 13. Dashboard flow

```text
Dashboard
   ├── Stat tiles: saved research · upcoming events · registrations · discussions
   ├── Recommended research (by interests) ──► Paper page
   ├── Upcoming events ──► Event page
   ├── Recent news
   ├── Saved content ──► Paper page
   ├── Community activity ──► Thread
   └── Mini climate chart ──► Climate Dashboard

Card order changes by role (see Blueprint section 8).
Empty areas show a helpful message, for example "Bookmark a paper to see it here."
```

---

## 14. Profile flow

```text
Profile
   ├── Edit name, institution, country, role, interests
   ├── Choose what is public
   ├── See: my registrations · my bookmarks · my posts
   ├── Newsletter on/off
   └── Delete account (asks for confirmation)
```

---

## 15. Admin and moderator flow

```text
Admin login (private admin URL)
   ├── Add / edit papers (PDF, summary, chart data, featured)
   ├── Add events ──► after the event: mark attendance, add recording
   ├── Add stations, routes, zones
   ├── Upload photos, videos, stories
   ├── Create polls
   ├── Add learning topics and quizzes
   ├── Review Reports ──► hide or delete content
   └── Answer approved Ask a Scientist questions
```

---

## 16. Key rules for every flow

| Rule | Detail |
|---|---|
| Login only when needed | Browsing is open; actions that save or post require an account |
| Return to where you were | After login, send the user back to the page they came from |
| Clear messages | Confirmations after saving, registering, voting; plain explanations for errors |
| No dead ends | Every page offers a next step (related content, back to hub, search) |
| Mobile friendly | Same flows work on phone: collapsible menu and filters |
| Helpful empty states | Tell the user what to do when a list is empty |

---

## 17. Smooth motion in the flows (GSAP)

The flows above stay the same. Motion makes the moves between steps feel connected:

| Flow step | Motion |
|---|---|
| Landing page opens | Headline, text and buttons slide in one after another |
| Scroll down the landing page | Counters count up; cards rise in order |
| Open a chart | Chart area fades in, then the chart draws |
| Switch tabs or filters | Content cross-fades instead of jumping |
| Map "Take a tour" | Caption card slides in at each stop as the map moves |
| Read an expedition timeline | The timeline line draws as the user scrolls |
| Log in | Dashboard cards appear one after another |
| Move between pages | Short fade |

Users who turn on "reduce motion" in their device settings see these changes without movement.
