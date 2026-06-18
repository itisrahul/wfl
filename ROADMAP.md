# Product Roadmap — Building a Repeat-Visit, High-Retention System

This document explains the reasoning behind what's being built now, and what
comes next over a one-year horizon. Read this before building anything new
on top of it — the sequencing is deliberate.

## Core thesis

A calculator/content site has a structural retention problem: the default
usage pattern is one visit, one answer, gone. The fix isn't a single
feature — it's a layered system where each layer is cheap to build and
proves out the next layer before you invest in it.

```
Layer 0  Zero-backend retention hooks      ← BUILT THIS PASS
Layer 1  Local trend tracking              ← BUILT THIS PASS
Layer 2  Shareable, growth-driving results ← BUILT THIS PASS
Layer 3  Lightweight accounts               ← Month 2-3 (once Layer 0-2 prove engagement)
Layer 4  Cross-device sync + dashboards     ← Month 4-6
Layer 5  Notification system (real, not .ics)  ← Month 6-9
Layer 6  Community / comparison features    ← Month 9-12
```

The principle: don't build expensive infrastructure (auth, database, email
service) speculatively. Build the cheap version first, observe whether
people actually use it, then invest in the expensive version only for
mechanics that are already proven.

---

## What's built in this pass (Layer 0-2, zero backend)

### 1. Recheck Reminders (`.ics` calendar download)
Every calculator result now has a "🔔 Remind me to recalculate" button.
Clicking it generates a real `.ics` calendar file (3/6/12 month options) that
opens directly in the user's calendar app — Google Calendar, Outlook, Apple
Calendar all support `.ics` natively. No email service, no database, no
signup. This manufactures a future return visit using only client-side code.

**Why this first:** it's the cheapest possible version of "give the user a
reason to come back," and it requires zero new infrastructure — calendar
apps are doing the work of "notification system" for you, for free.

### 2. Trend Tracking (multi-point local history)
The old `saveHistory()` only kept the single latest result per calculator —
overwriting history every time, by design (it was built for "your last
calculation," not "your trend over time"). This is now a **separate**
mechanism: `lib/trendTracking.ts` keeps up to 24 timestamped snapshots per
calculator in `localStorage`, and a new `<TrendChart>` component renders
them as a small line chart directly on the calculator page once 2+ data
points exist.

**Why this matters:** this is what turns a calculator from "get one number"
into "see your progress" — the single biggest unlock for repeat visits,
without needing an account yet. It's also the feature most likely to reveal
whether people actually want trend tracking, which justifies (or doesn't)
building the cross-device version later.

### 3. Shareable Score Result Card + Percentile
The Health-Wealth Score is the one feature on the site that's inherently a
"show this to someone" artifact — and it's the closest thing to a growth
engine that doesn't depend on SEO or ads. Two additions:

- **Percentile messaging** ("Better than 68% of people who've taken this") —
  social proof framing makes a personal result feel worth sharing, far more
  than a raw score does
- **Downloadable result card image** (rendered as a styled HTML→canvas
  export) — something genuinely shareable to Instagram/WhatsApp Status,
  not just a link

**Why this matters:** every other growth idea (SEO content, ads) requires
either time or money. A sharing mechanic that's good enough for people to
actually post is free distribution that compounds.

---

## What comes next, and why it waits

### Month 2-3 — Lightweight accounts
Once Layers 0-2 are live, watch actual usage: are people clicking the
reminder button? Is the trend chart showing up for returning visitors
(i.e., are visitors actually returning at all)? If yes, accounts become
"sync the thing that's already working" rather than a speculative bet.
Recommended approach: magic-link email (no password, no OAuth complexity)
via a service like Resend or a simple Supabase Auth integration — both add
real backend infrastructure, which is why this waits until justified.

### Month 4-6 — Cross-device sync + dashboard
Once accounts exist, the local trend-tracking data model (already built
this pass) can be synced server-side with minimal rework — the local
version was deliberately designed with the same shape a server version
would use. A "My Dashboard" page becomes the home for: saved scenarios
across devices, full trend history (not capped at 24 points), and score
history over time.

### Month 6-9 — Real notification system
Replace/augment the `.ics` reminder with actual email or push notifications
("Your retirement projection — recalculate now that it's been 6 months").
This requires the account system from Month 2-3 plus an email service
integration. Waiting until here means the notification copy and timing can
be based on real engagement data from the `.ics` feature, not guesses.

### Month 9-12 — Community & comparison features
Score percentile leaderboards by city/age group, "compare your result with
a friend" flows, public (opt-in) anonymized trend benchmarks ("average BMI
trend for people who started where you did"). These need a real user base
and real data to be meaningful — building them earlier would mean shipping
empty leaderboards, which undermines trust in the feature.

---

## Engineering notes for whoever picks this up

- `lib/trendTracking.ts` and `lib/icsReminder.ts` are intentionally
  framework-agnostic (no React, no Next.js APIs) — porting the data layer
  to a server-backed version later is a swap of the storage adapter, not a
  rewrite.
- `TrendChart.tsx` accepts a generic `{ date, value }[]` shape so it can be
  reused for ANY calculator (BMI, net worth, retirement corpus, weight,
  etc.) without per-calculator chart code.
- The Score sharing image is rendered via vanilla DOM-to-canvas, not a
  server-side image generation API — this keeps it free and fast, at the
  cost of slightly less control over the exact rendered output across
  browsers. Revisit if a server-rendered (e.g., `@vercel/og`) version
  becomes worth the infrastructure once there's real sharing volume.
