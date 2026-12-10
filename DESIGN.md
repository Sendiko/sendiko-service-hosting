---
name: Blueprint Chromatic
colors:
  bg: '#F5F7FB'
  surface: '#FFFFFF'
  surface-tint: '#E9EFF9'
  surface-subtle: '#F0F4FA'
  ink: '#0C1A36'
  muted: '#465775'
  line: '#CFD9EA'
  line-strong: '#9FB2D4'
  cobalt: '#0B2561'
  cobalt-deep: '#071A47'
  cobalt-mid: '#143B8F'
  cobalt-bright: '#1D4ED8'
  cobalt-ink: '#F5F8FF'
  cobalt-muted: '#C2D4F4'
  accent: '#C83E0B'
  accent-hover: '#A83207'
  accent-bright: '#F26430'
  status-ok: '#0E7A50'
  status-warn: '#9A5506'
  status-danger: '#B42318'
typography:
  display: Space Grotesk (500, 600, 700)
  body: Plus Jakarta Sans (400, 500, 600, 700) with tabular-nums
  scale:
    hero-h1: clamp(3rem, 7vw, 5.5rem)
    heading: clamp(2rem, 3.6vw, 2.875rem)
    body: 1rem
    sm: 0.875rem
---

## Visual Direction: Blueprint Chromatic

Sendiko Service Hosting pairs deep engineering cyanotype cobalt (`#0B2561`) with crisp architectural drafting paper (`#F5F7FB` / `#FFFFFF`) and a single signal vermilion accent (`#C83E0B`). The aesthetic draws from university engineering blueprints and sunlit studio workspaces in Bandung: direct, legible, and approachable for students shipping assignments and final projects.

## Typography Discipline

- **Display (`Space Grotesk`)**: Hero headlines, section `<h2>` headings, subheadings, and brand wordmark with tight negative display tracking (`-0.035em` to `-0.04em`).
- **Body (`Plus Jakarta Sans`)**: All prose, forms, buttons, tables, and numerical figures (`font-variant-numeric: tabular-nums` instead of a third monospace family).
- **3-Size Body Scale**: `--text-heading`, `--text-body` (`16px`), and `--text-sm` (`14px`) below the hero, with sentence-case labels and zero `< 13px` text anywhere.

## Surface & Component Rules

- Hero-led landing page bleeds its cobalt blueprint canvas directly to `y = 0` behind a borderless sticky header that transitions cleanly on scroll.
- Utility workspaces (`/order`, `/account`, `/invoice/[id]`, `/admin/*`) open directly into their live controls and tables without marketing banners.
- Mode, language, stack, and duration switches use connected segmented controls rather than clusters of bordered buttons.
- Sections open directly with headings (no eyebrow kickers, no decorative badges or fake telemetry dots), using `1px` architectural hairlines and tonal surface shifts instead of nested card cages.
