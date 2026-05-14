# Hybrid Athlete — 12-Week Program

Mobile-first web app built around an exact 12-week hybrid athlete training program.
Tracks strength, hypertrophy, conditioning (Tool + Explosive + Loaded + Bodyweight),
recovery / readiness, and weekly working-rep targets. Phase-aware progression
guidance and rule-based autoregulation.

## Run

```bash
pnpm install
pnpm dev
# http://localhost:3000  (or whatever port Next picks)
```

Build:

```bash
pnpm build
pnpm start
```

## Stack

- Next.js 15 (App Router) + React 19
- TypeScript
- Tailwind CSS
- Zustand (`persist` middleware) — all data lives in `localStorage`
- lucide-react icons
- PWA manifest (installable on iOS/Android)

## File layout

```
app/
  layout.tsx              Root layout, sticky bottom nav
  globals.css             Theme tokens, components
  page.tsx                Dashboard — phase, next workout, readiness, PRs, streak
  program/page.tsx        12-week schedule with day cards
  workout/[week]/[day]/   The workout session — section tabs, set logging,
                          rest timer, autoregulation flags, progression hints
  recovery/page.tsx       Readiness questionnaire + history
  progress/page.tsx       Trends, e1RM charts, weekly rep targets, PRs
  history/page.tsx        Search exercises, browse past sessions
  settings/page.tsx       Units, start date, days, export/import, reset

components/
  BottomNav.tsx           5-tab sticky bottom nav (mobile-first)
  PhaseBadge.tsx          Color-coded phase chip (Base/Build/Peak/Peak+Recovery)
  RPEChip.tsx             RPE display chip with color by intensity
  ConditioningTag.tsx     Tool / Explosive / Loaded / Bodyweight tags
  ProgressRing.tsx        Circular progress used on the dashboard
  RestTimer.tsx           Rest timer with presets, vibration on finish
  NumberStepper.tsx       Big-tap +/- input for weight/reps/RPE
  SetRow.tsx              One row per set; renders different fields per tracking type
  ExerciseCard.tsx        Collapsible card per exercise, with progression hint
  SectionTabs.tsx         Sticky section tabs (Warm-Up / Strength / Mass / Cond / Core)
  WarmupChecklist.tsx     Lightweight round checkboxes for warm-ups

lib/
  types.ts                Shared types (Section, Exercise, WorkoutLog, etc.)
  program.ts              The full 12-week program as typed data + helpers
  store.ts                Zustand store, all writes, localStorage persistence
  autoregulation.ts       Readiness scoring + in-session RPE / conditioning flags
  progression.ts          Weekly working-rep counts, e1RM, PRs, suggestions
  utils.ts                Tiny formatters / cx
```

## Program data model

`lib/program.ts` encodes every week / day / section / exercise as typed data —
no string parsing at runtime. Each section is one of:

- `warmup` — 2 rounds, 4 movements (tracked as round-checkboxes)
- `strength` — 4 sets, 2 paired main lifts, RPE target per phase
- `hypertrophy` — 3 sets, circuit of 4
- `conditioning` — 3 rounds, exactly 4 movements tagged Tool / Explosive /
  Loaded / Bodyweight. Reduced to 2 rounds in Week 12.
- `core` — 3 sets, 1 finisher movement

Each exercise has a `trackingType` (`weight_reps_rpe`, `calories`,
`distance_meters`, `carry_distance`, `bodyweight_reps`, `timed_hold`, `check`)
that drives which input fields appear in the set row.

## Progression logic

Phase rules from your program, encoded in `lib/progression.ts`:

- **Weeks 1–4 Base** — RPE 7–8, leave 2–3 RIR, conservative progress
- **Weeks 5–8 Build** — RPE 8–9, +2.5–5% load when all reps clean across sets
- **Weeks 9–11 Peak** — RPE 8.5–9, prioritize bar speed, no grinders
- **Week 12 Peak + Recovery** — volume −15–20%, intensity moderate-heavy, no failure

Weekly working-rep counters track:

- Heavy hinge: 15–20 reps/week
- Squat / unilateral: 18–24 reps/week
- Upper push/pull: 20–28 reps/week

Counts show on the Progress screen with under/in/over flags.

## Autoregulation

`lib/autoregulation.ts` runs in two places:

1. **Readiness assessment** on the Recovery screen and as a banner on the
   workout screen — returns green/yellow/orange/red with plain-English recs:
   - Joint pain ≥ 4 → reduce explosive volume ~20%
   - Sleep ≤ 2 or energy ≤ 2 → reduce main load 5–10%, cut accessory
   - etc.
2. **In-session flags** on the workout screen:
   - RPE > target for 2+ sets → reduce 2.5–5% or add 30–60s rest
   - Conditioning output drops > 15% across rounds → cut next round
   - Performance < 85% of prior session → reduce conditioning first

## Mobile-first

- 5-tab sticky bottom nav, large icons
- Sticky section tabs at the top of the workout
- Sticky rest timer at the bottom of the workout (above the nav)
- Big +/- steppers for all numeric inputs — no fiddly typing in the gym
- Round/set chips are 36–44 px tap targets
- Dark mode by default, electric-blue accents

## Data

Everything lives in `localStorage` under `hybrid-athlete-store`. Export/import
JSON on the Settings screen. Schema is stable enough to swap in Supabase later —
the store API in `lib/store.ts` is the only place that writes data.

## Known limitations

- No multi-user / no cloud sync. Local-only.
- No offline service worker yet (manifest is in place; SW is a 30-min add).
- Exercise substitutions live in a static map in `lib/program.ts`; not yet
  user-editable per-exercise (Settings has the units / days only).
- e1RM uses Epley (`weight × (1 + reps/30)`). Single set used per session.
- Push notifications for rest timer aren't wired (uses vibration when available).

## Next improvements (if you want to keep going)

1. **Service worker for offline** — `next-pwa` or a hand-rolled SW. Today the
   manifest installs but the JS won't run offline.
2. **Per-exercise substitution picker** in the workout view (the data is
   already in `SUBSTITUTIONS`).
3. **Cluster-set helper** for Weeks 9–11 — 2+2 reps with 15–20s intra-set
   rest, as your peak notes prescribe.
4. **Weekly summary** that emails / exports a one-page PDF.
5. **Supabase swap** — `lib/store.ts` is the seam.
