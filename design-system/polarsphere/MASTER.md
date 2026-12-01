# PolarSphere Design System — Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** PolarSphere — Integrated Polar Science Outreach, Knowledge Repository and Media Dissemination Portal
**Generated:** 2026-11-27
**Category:** Scientific Research & Climate Intelligence Platform
**Token files:** `tokens.json`, `tokens.css`
**Design Dials:** Variance 4/10 (Balanced) | Motion 5/10 (Standard — purposeful GSAP) | Density 5/10 (Standard)

---

## Direction (Unslop)

- **Product.** A polar science research hub that centralizes publications, climate data, interactive maps, events and community for researchers, students, educators, policymakers and the curious public.
- **Character.** Calm, precise, a little cold — like the data it carries.
- **World.** Research stations, ice cores, satellite imagery, instrument readouts, the quiet blue-white of polar landscapes.
- **Moments.** The climate dashboard charts where real data draws in accent lines against a neutral grid. The interactive polar map where station markers glow on a dark ocean surface.
- **Signature.** A thin latitude-line motif — a horizontal rule styled as a polar coordinate line, used as a section divider and in the logo.

---

## Global Rules

### Color Palette

| Role | Hex | CSS Variable | Usage |
|------|-----|-------------|-------|
| Primary Navy | `#102A43` | `--color-primary` | Navigation, headings, primary surfaces |
| On Primary | `#FFFFFF` | `--color-on-primary` | Text on primary navy |
| Ocean Teal | `#168C91` | `--color-secondary` | Accent actions, links, interactive elements |
| On Secondary | `#FFFFFF` | `--color-on-secondary` | Text on teal |
| Ice Blue | `#B9E6F2` | `--color-accent` | Highlights, badges, subtle backgrounds |
| On Accent | `#102A43` | `--color-on-accent` | Text on ice blue |
| Background | `#F5F8FA` | `--color-background` | Page background |
| Surface | `#FFFFFF` | `--color-surface` | Cards, panels, elevated surfaces |
| Primary Text | `#243B53` | `--color-foreground` | Body text, primary content |
| Secondary Text | `#627D98` | `--color-muted-foreground` | Captions, metadata, secondary content |
| Muted Background | `#E8EFF3` | `--color-muted` | Disabled states, subtle fills |
| Border | `#D9E2EC` | `--color-border` | Card borders, dividers, separators |
| Destructive | `#E12D39` | `--color-destructive` | Errors, delete actions |
| On Destructive | `#FFFFFF` | `--color-on-destructive` | Text on destructive |
| Success | `#27AB83` | `--color-success` | Positive indicators, confirmed |
| Warning | `#F0B429` | `--color-warning` | Cautions, pending states |
| Ring / Focus | `#168C91` | `--color-ring` | Focus rings, keyboard navigation |

**Palette Philosophy:**
- Navy (#102A43) is the anchor — used for the navigation bar, hero overlays, and headings.
- Teal (#168C91) is the accent — the one color that marks primary actions, active selections, and links. Used sparingly.
- Ice Blue (#B9E6F2) is the highlight — for subtle emphasis, tag backgrounds, and hover states.
- The chrome stays neutral (white surfaces, slate text, grey borders). The richness goes into the data: chart lines in teal, map markers in accent, featured research cards with ice blue tags.
- No gradients on surfaces, no glows, no colored shadows.

### Typography

| Role | Font | Weight | Size | Line Height |
|------|------|--------|------|-------------|
| Hero Heading | Inter | 700 | 48px / 3rem | 1.15 |
| Page Heading | Inter | 600 | 32px / 2rem | 1.25 |
| Section Heading | Inter | 600 | 24px / 1.5rem | 1.3 |
| Card Heading | Inter | 500 | 18px / 1.125rem | 1.4 |
| Body | Inter | 400 | 16px / 1rem | 1.6 |
| Small / Caption | Inter | 400 | 14px / 0.875rem | 1.5 |
| Label / Meta | Inter | 500 | 12px / 0.75rem | 1.5 |
| Data / Figures | JetBrains Mono | 500 | 14-24px | 1.4 |

**Google Fonts:**
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
```

**Rules:**
- Inter for everything except data figures.
- JetBrains Mono for stat counters, chart labels, timestamps, coordinates — anywhere numbers carry meaning.
- Sentence case everywhere. No UPPERCASE tracked labels.
- Weights: 400 (body), 500 (emphasis, card headings), 600 (section/page headings), 700 (hero only).
- `font-feature-settings: 'tnum'` on all numerical content.
- No italic for emphasis. No negative letter-spacing on body text.

### Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` | Tight gaps, inline spacing |
| `--space-sm` | `8px` | Icon gaps, badge padding |
| `--space-md` | `16px` | Standard padding, card gaps |
| `--space-lg` | `24px` | Section padding, card body |
| `--space-xl` | `32px` | Between sections |
| `--space-2xl` | `48px` | Major section margins |
| `--space-3xl` | `64px` | Hero padding, page top |
| `--space-4xl` | `96px` | Between major page sections |

**Rules:**
- Everything on a 4px grid.
- Same thing, same size. All cards in a row share one padding. All list items share one gap.
- Space shows grouping: space inside a group < space between groups.

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 3px rgba(0,0,0,0.06)` | Subtle lift, hover states |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,0.08)` | Cards, elevated surfaces |
| `--shadow-lg` | `0 8px 24px rgba(0,0,0,0.10)` | Modals, dropdowns, popovers |
| `--shadow-xl` | `0 16px 48px rgba(0,0,0,0.12)` | Hero featured content |

**Rules:**
- Shadows are neutral (black at low opacity), never colored.
- On dark themes (future), use surface steps and hairlines instead of shadows.

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `6px` | Small controls, badges |
| `--radius-md` | `8px` | Buttons, inputs |
| `--radius-lg` | `12px` | Cards, panels |
| `--radius-xl` | `16px` | Modals, featured cards |

**Rules:**
- Nested radius: inner = outer - padding, never less than 4px.
- Not everything is a pill. Rounded rectangles, not circles.

---

## Component Specs

### Buttons

```css
/* Primary — Ocean Teal */
.btn-primary {
  background: var(--color-secondary);
  color: var(--color-on-secondary);
  padding: 12px 24px;
  border-radius: var(--radius-md);
  font-weight: 500;
  font-size: 15px;
  border: none;
  cursor: pointer;
  transition: background 200ms ease, transform 200ms ease;
}
.btn-primary:hover {
  background: #14797E;
  transform: translateY(-1px);
}
.btn-primary:active {
  transform: translateY(0);
}

/* Secondary — Outline */
.btn-secondary {
  background: transparent;
  color: var(--color-secondary);
  border: 1.5px solid var(--color-secondary);
  padding: 11px 24px;
  border-radius: var(--radius-md);
  font-weight: 500;
  cursor: pointer;
  transition: background 200ms ease;
}
.btn-secondary:hover {
  background: rgba(22, 140, 145, 0.08);
}

/* Ghost — Minimal */
.btn-ghost {
  background: transparent;
  color: var(--color-foreground);
  padding: 12px 16px;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 150ms ease;
}
.btn-ghost:hover {
  background: var(--color-muted);
}
```

### Cards

```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  transition: box-shadow 200ms ease, transform 200ms ease;
}
.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}
.card-featured {
  border-left: 3px solid var(--color-secondary);
}
```

### Navigation Bar

```css
.navbar {
  background: var(--color-primary);
  color: var(--color-on-primary);
  padding: 0 var(--space-xl);
  height: 64px;
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: background 300ms ease;
}
.navbar-transparent {
  background: transparent;
}
.navbar-scrolled {
  background: var(--color-primary);
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
```

### Form Inputs

```css
.form-input {
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 16px;
  color: var(--color-foreground);
  background: var(--color-surface);
  transition: border-color 200ms ease, box-shadow 200ms ease;
}
.form-input:focus {
  border-color: var(--color-ring);
  outline: none;
  box-shadow: 0 0 0 3px rgba(22, 140, 145, 0.15);
}
.form-input::placeholder {
  color: var(--color-muted-foreground);
}
```

---

## Chart Design

- Charts sit on a muted grid with muted JetBrains Mono labels.
- One main chart per view is clearly the largest element, drawn with care.
- One accent per chart: the primary data line/bar gets teal (#168C91), secondary gets ice blue (#B9E6F2), and comparisons get navy (#102A43). Everything else neutral (#D9E2EC).
- Under every chart: source, units, last updated, and a one-line "What this shows" note.
- Download chart as image and download data as CSV buttons, styled as ghost buttons.
- Chart type selector as a subtle button group, not a dropdown.

## Map Design

- Full-width map with a left-side panel (280px wide on desktop, collapsible on mobile).
- Dark ocean basemap by default for polar focus.
- Station markers: circle markers with teal fill and navy border.
- Popups: white card with photo, details, mini chart, links to related content.
- Layer toggle as a compact checklist with subtle checkboxes.

---

## Motion (AOS / GSAP)

| Where | Animation | Duration | Easing |
|-------|-----------|----------|--------|
| Landing hero | Headline, subtext, buttons fade-rise in sequence | 400-600ms | `ease-out` |
| Stat counters | Count up when scrolled into view | 1200ms | `ease-out` |
| Section reveals | Cards fade up with 60ms stagger | 400ms | `ease-out` |
| Chart draw | Container fades in, then chart animates data | 300ms + chart | `ease-out` |
| Tab switching | Cross-fade content | 250ms | `ease` |
| Map tour | Caption slides in at each stop | 400ms | `ease-out` |
| Page transitions | Subtle opacity fade | 200ms | `ease` |
| Hover states | Background/shadow change | 150-200ms | `ease` |

**Rules:**
- `prefers-reduced-motion: reduce` → skip non-essential motion, render final state.
- Animate only `opacity`, `transform`. Never `width`, `height`, `top`, `left`.
- One entrance per section. Not every element flying in from a different side.
- Remove: `animate-pulse`, `animate-ping`, shimmer, breathing glows, parallax, `hover:scale` on cards.

---

## Layout Rules

- Bootstrap 5 grid with 12 columns.
- Max content width: 1200px centered, with 24-32px page padding.
- Cards: consistent height per row using `d-flex` stretch.
- Tabs, accordions, collapsible filters to keep pages manageable.
- Mobile-first: stack at 768px, simplify at 576px.
- Meaningful whitespace: `--space-4xl` between major sections, `--space-2xl` between subsections.
- Navigation is the densest part: 64px height, compact spacing.

---

## Anti-Patterns (Do NOT Use)

- ❌ Emojis as icons — use Lucide icons consistently
- ❌ Gradient text, colored glows, neon borders
- ❌ Glossy blobs, orbs, nebulas, decorative filler
- ❌ `animate-pulse` or `animate-ping` on static elements
- ❌ `transition-all` — name specific properties
- ❌ UPPERCASE tracked labels like `NAVIGATION`
- ❌ Greeting headlines like `Welcome back, User! 👋`
- ❌ Purple gradients, sparkles, `New ✨` badges
- ❌ Fake statistics presented as real institutional achievements
- ❌ Rainbow chart bars within one series
- ❌ Missing `cursor: pointer` on clickable elements
- ❌ Instant state changes without transitions

---

## Pre-Delivery Checklist

- [ ] All colors from the palette — no raw hex in components
- [ ] All icons from Lucide, same size (18px) and stroke (1.5)
- [ ] `cursor: pointer` on all clickable elements
- [ ] Hover/focus states with 150-200ms transitions
- [ ] Text contrast 4.5:1 minimum (WCAG AA)
- [ ] Focus rings visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 360px, 768px, 1024px, 1440px, 1920px
- [ ] No content behind fixed navbar
- [ ] No horizontal scroll on mobile
- [ ] JetBrains Mono on all numerical data
- [ ] `font-feature-settings: 'tnum'` on numbers
- [ ] Every chart has source attribution and last-updated timestamp
- [ ] Demonstration content clearly labeled as such
- [ ] Loading skeletons for async content
- [ ] Empty states with helpful messages
- [ ] Error states with recovery actions
