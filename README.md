# Dart Score Manager

Board-side dart score tracker designed for **iPhone and iPad**, built with React 19, TypeScript 5, Vite 7, Tailwind CSS v4, Zod, and `vite-plugin-pwa`.

## Features

- **3 Game Modes:**
  - **Countdown (301 / 501 / 701 / 1001 or custom)** with bust handling and standard double-out **checkout hints** (`≤ 170`)
  - **High-Low Challenge** with configurable starting lives, higher/lower targets, and elimination tracking
  - **Rounds (Highest Score)** with configurable round counts and live rankings
- **Hybrid Touch-First Score Entry** (no iOS keyboard popups):
  - **Keypad (default):** read-only score display, 1-tap quick-score chips (`0, 26, 41, 45, 60, 100, 140, 180`), `0–9` pad, `BUST`, and physical keyboard support
  - **Darts:** 3 dart slots with `S / D / T` multiplier selector (auto-resets to `S`), `1–20` grid, `Miss (0)`, `25`, `Bull (50)`, and 1–3 dart submission
- **Gameplay Extras:** per-player **3-dart average** (bust visits count as 0 scored in Countdown) and last-turn display
- **Persistent TopBar:** mode badge, **Undo**, **All History**, **Sound**, **Dark/Light theme** (dark-first), and **EN / PT-BR** language toggle
- **Offline PWA:** installable on iPhone/iPad Home Screen with `vite-plugin-pwa`
- **Local Persistence:** synchronous Zod-validated `localStorage` state (no setup flash on reload)

## Scripts

- `npm run dev` — start Vite dev server
- `npm run lint` — run ESLint 9
- `npm run typecheck` — run `tsc --noEmit`
- `npm test` — run Vitest unit & component tests
- `npm run test:e2e` — run Playwright E2E tests (Chromium, WebKit, Mobile Safari, iPad)
- `npm run build` — typecheck and build
- `npm run build:gh-pages` — build for GitHub Pages (`/dart-score-manager/`)
- `npm run build:cloudflare` — build for Cloudflare Pages (`/`)
- `npm run ci` — run lint, typecheck, unit tests, build, and E2E tests
