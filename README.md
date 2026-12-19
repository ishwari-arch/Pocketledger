# PocketLedger

> **Little expenses. Big plot twists.**
> A cinematic, local-first student budget and expense tracker built with React, TypeScript, Tailwind CSS v4, Framer Motion, GSAP ScrollTrigger, and Lenis.

---

## Overview

**PocketLedger** helps students track their monthly pocket money, manage campus categories, test purchases before spending, hit savings goals, and inspect real-time spending analytics — all inside a playful, high-craft UI that runs **100% in the browser** with `localStorage` persistence.

- **No backend, login, or bank linking required** — all records stay strictly in your browser.
- **No live payment processing** — PhonePe, Google Pay, and UPI icons are visual prototype badges for tagging expenses.
- **Rule-based local assistant** — the floating **Pocket AI** widget computes replies directly from your ledger data (no external LLM calls are made).

---
live link : https://pocketledger-3909.ai.studio
## Key Features

### 1. Cinematic UI & Motion System
- **Left-Side Smoke Background (`AmbientBackground`)** — Fixed left ~50% layer with 3 large blurred radial gradient blobs (default purple `#7C3AED`, teal `#2DD4BF`, soft pink `#F9A8D4`), slow 23–29s organic drift/scale animations, SVG `feTurbulence` + `feDisplacementMap` smoky edge distortion, `mix-blend-mode: screen`, `blur(80px)`, and a 4% film-grain overlay.
- **Scroll-Linked Color Transitions** — Smoothly transitions the page gradient and smoke blob hues/positions over `800ms` via CSS `@property` variables as you move through each section:
  | Section | Light Canvas Gradient |
  | --- | --- |
  | Overview | Lavender → Mint |
  | Categories | Peach → Pink |
  | Transactions | Sky Blue → Lilac |
  | Budget Planner | Amber → Coral |
  | Savings Goals | Teal → Emerald |
  | Analytics | Deep Indigo → Violet |
  | Smart Tools | Slate → Cyan |
  | Profile | Soft Blue → Lavender |
- **Full-Screen Stacked Sliding Sections** — Powered by **Lenis** smooth scrolling and **GSAP ScrollTrigger**, each section slides up over the previous one while the outgoing card scales to `0.94`, fades to `0.6` opacity, and rounds its corners. Desktop viewports use `scroll-snap-type: y mandatory`.
- **Top Scroll Progress Bar** — Fixed purple-to-teal spring progress indicator driven by Framer Motion.
- **Micro-Interactions** — Staggered (`80ms`) fade-up + blur-to-sharp reveals, hero illustration scroll parallax, magnetic CTA buttons with expanding click ripples, 3D hover tilt cards with cursor-following radial glow, shimmering gradient headline (*"Big plot twists."*), count-up animated numbers, cursor smoke trail, click sparkle bursts, dropping golden coins + pastel sprinkles on tab selection, and confetti celebrations on goal/challenge milestones.
- **Accessibility & Performance** — GPU-friendly `transform`/`opacity` animations, `will-change` hints on drifting blobs, keyboard focus states, and full `prefers-reduced-motion` support (automatically disabling scroll snap, Lenis, parallax, smoke drift, and particle effects).

### 2. Unique Navigation: Wallet Card-Stack Tabs
- **Desktop Sidebar (`DesktopWalletSidebar`)** — A vertical stack of overlapping mini payment cards (`1.58:1` aspect ratio, `16px` radius, metallic chip icon, contactless wave glyph, card-number style label like `•••• Overview`).
  - Inactive cards overlap at `44px` vertical offsets so only their top strips peek out.
  - The active card slides out `24px` right, lifts with a matching glow and holographic shimmer sweep, and displays its icon, title, and live stat (e.g. `₹3,150 left`, `16 budgets`, `Score 84/100`).
  - Hovering the stack fans the cards out with spring easing and a subtle `6deg` 3D tilt (`perspective: 1000px`).
  - Clicking a card triggers a card-swipe impulse, golden coin drop + pastel sprinkles, and a `700ms` `easeInOutCubic` slide to that section.
- **Mobile Bottom Wallet Bar (`MobileWalletBar`)** — Converts to a fixed bottom horizontal swipeable carousel (`scroll-snap-type: x mandatory`) where the active card centers and enlarges smoothly.

### 3. Eight Interactive Sections
1. **Overview** — Personalized greeting, rotating student quotes, remaining balance vs. allowance & spent readout, interactive budget health progress bar with hover tooltip and threshold ticks (`70%` / `90%`), 3D smartphone/UPI/purple-wallet hero illustration with scroll parallax, quick UPI method preview strip, 4-column KPI grid (featuring a **sculpted glass cloud card with drifting smoke below** for *Savings %*), **shiny circular glass-coated orbs with SVG progress rings and drifting smoke clouds** for the 4 Featured Campus Categories, recent transactions list, and Monthly Lifestyle Recap with student desk illustration.
2. **Categories** — 16 default student categories (*Food & Canteen, Coffee & Snacks, Travel & Transport, Books & Stationery, College Projects, Lab Materials, Hostel & Accommodation, Shopping, Entertainment, Movies & Outings, Mobile Recharge, Subscriptions, Personal Care, Emergency Expenses, Savings, Other Expenses*), plus create, edit, delete custom categories with icon and color swatch pickers.
3. **Transactions** — Full transaction ledger with search, category filter, date range filter (`all`, `today`, `week`, `month`), payment-method filter chips (`UPI`, `PhonePe`, `Google Pay`, `Cash`, `Debit Card`, `Credit Card`, `Bank Transfer`), sorting (`recent`, `oldest`, `highest`, `lowest`), detail inspection modal, add/edit modal with visual payment-method picker and live budget-exceed warning, and delete confirmation with toast **Undo**.
4. **Budget Planner** — Live-editable monthly pocket money, weekly spending limit, savings target, per-category budgets, recommended daily spend, and one-click **Auto-Balance Plan**.
5. **Savings Goals** — Custom savings goals with animated circular progress rings, emergency fund highlight, quick contributions, goal-achieved confetti, interactive savings challenges, streak counter, and unlockable badges.
6. **Analytics & Report** — Live-computed, draw-in SVG charts with hover inspection:
   - Category Spending Donut
   - Weekly 7-Day Expense Bars
   - 14-Day Cumulative Spending Trend Line (with allowance reference line)
   - Savings vs. Expenses comparison bars
   - Interactive Monthly Daily Expense Calendar heatmap (click any day to inspect purchases)
   - **Export CSV** and **Print Report** (`@media print` styling included)
7. **Smart Tools** — **"Can I Afford It?"** purchase simulator with verdict, balance impact preview, quick-log to expenses, month-end projection, and **Financial Health Score** gauge (`budgetAdherence` / 40, `savingsProgress` / 30, `spendingConsistency` / 30).
8. **Student Profile** — Edit full name, age, mobile, college/university, department, academic year, student ID, monthly allowance, savings goal target, preferred currency (`INR ₹`, `USD $`, `EUR €`, `GBP £`), and upload/preview a local profile picture.

### 4. Additional Features
- **Pocket AI Widget** — Enlarged floating maroon chatbot (`#5A142C` → `#7A1E3E` → `#91274B`) with reactive mascot mood, quick prompt chips, and local rule-based spending insights/roasts/predictions. Positioned cleanly above the mobile bottom wallet bar.
- **Judge Demo Mode** — Toggle realistic sample student data safely separated from your personal ledger, with one-click reset.
- **Light & Dark Themes** — Complete dual-theme CSS variables and Tailwind v4 `@custom-variant dark` pairing.
- **Live Notification Center** — Unread counter badge, budget warnings, and mark-all-read action in the sticky top bar.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19, TypeScript 7, Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), custom CSS variables & `@property` transitions |
| Motion & Scroll | Framer Motion 15, GSAP 3 + ScrollTrigger, Lenis |
| Icons | `lucide-react` + custom inline SVG marks (chip, mascot, brand mark, PhonePe/Google Pay/UPI badges) |
| Typography | `Bricolage Grotesque` (display) & `Plus Jakarta Sans` (body) via Google Fonts |
| Persistence | Browser `localStorage` |

---

## Getting Started

### Prerequisites
- Node.js 18+ (or Bun)

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs Vite dev server on port `3000` (`--host=0.0.0.0`) |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist/` and `server.js` |

### Environment Variables
No environment variables are required to run PocketLedger locally — the app works completely client-side. A template `.env.example` exists from the workspace starter (`GEMINI_API_KEY`, `APP_URL`), though the frontend does not require or read either value at runtime.

---

## Data Persistence (`localStorage` Keys)

All data is stored in the browser under these keys:
- `pocketledger_user_v3` — Personal student profile, categories, transactions, savings goals, challenges, settings, and read notifications
- `pocketledger_demo_v3` — Isolated Judge Demo Mode dataset
- `pocketledger_mode_v3` — Active mode (`user` or `demo`)
- `pocketledger_theme_v3` — Preferred theme (`light` or `dark`)

---

## Project Structure

```text
.
├── index.html                        # HTML entry point & Google Fonts
├── metadata.json                     # App metadata
├── package.json                      # Dependencies & scripts
├── vite.config.ts                    # Vite + React + Tailwind v4 config
├── tsconfig.json                     # TypeScript config
└── src/
    ├── main.tsx                      # React root mount
    ├── App.tsx                       # Lenis + ScrollTrigger orchestration, state, CRUD, modals
    ├── index.css                     # Theme tokens, @property section vars, smoke/orb/holo keyframes
    ├── assets/images/                # Generated 3D fintech & clay category illustrations
    ├── types/
    │   └── ledger.ts                 # TypeScript interfaces & payment methods
    ├── data/
    │   ├── defaults.ts               # Default categories, currencies, quotes, demo data generator
    │   └── sectionThemes.ts          # Per-section gradients, smoke hues/shifts, wallet card themes
    ├── hooks/
    │   └── useAnimatedNumber.ts      # Smooth tabular count-up animation hook
    ├── utils/
    │   ├── analytics.ts              # Dashboard stats, health score, Pocket AI rules, CSV export
    │   └── tilt.ts                   # 3D tilt & cursor-following glow handlers
    └── components/
        ├── AmbientBackground.tsx     # Left ~50% SVG-displaced smoke blobs & 4% film grain
        ├── AnalyticsView.tsx         # Draw-in SVG donut, bars, trend line & expense calendar
        ├── BrandVisuals.tsx          # BrandMark, PocketMascot (default/maroon), FloatingCoin, Confetti
        ├── CategoriesView.tsx        # Category budget cards & custom category manager
        ├── CategoryGlyph.tsx         # Lucide icon resolver for categories
        ├── ClickEffects.tsx          # Global click ripple & sparkle bursts
        ├── CoinDropOverlay.tsx       # Canvas golden coin drop & pastel sprinkles on tab change
        ├── ConfirmModal.tsx          # Reusable confirmation dialog
        ├── CursorSmokeTrail.tsx      # Subtle cursor smoke trail canvas
        ├── IllustrationImage.tsx     # Resilient image wrapper with fallback container
        ├── InteractiveProgressBar.tsx# Hover tooltip & click-ripple progress bars
        ├── MotionPrimitives.tsx      # ScrollProgressBar, ScrollReveal, MagneticButton, SectionPanel
        ├── OverviewView.tsx          # Hero parallax, cloud KPI card, shiny circular orbs with smoke
        ├── PaymentMethodIcon.tsx     # Authentic-style PhonePe, Google Pay, UPI & card icons
        ├── PlannerView.tsx           # Live allowance, limits & Auto-Balance budget planner
        ├── PocketAIWidget.tsx        # Floating maroon rule-based money assistant
        ├── ProfileView.tsx           # Student profile form, currency & avatar upload
        ├── SavingsView.tsx           # Savings goal rings, challenges & badges
        ├── SidebarAndTopBar.tsx      # Sticky top header bar, notifications & profile menu
        ├── SmartToolsView.tsx        # Can I Afford It calculator & Financial Health gauge
        ├── Toast.tsx                 # Toast notifications with optional Undo action
        ├── TransactionDetailModal.tsx# Expense detail view with edit/delete actions
        ├── TransactionModal.tsx      # Add/edit expense modal with visual payment picker
        ├── TransactionsView.tsx      # Searchable, filterable, sortable transaction ledger
        └── WalletCardStack.tsx       # Overlapping desktop wallet cards & mobile bottom carousel
```

---

## Notes & Disclaimer

- **Visual Prototype**: Payment-method icons (PhonePe, Google Pay, UPI) are included purely for categorizing mock/personal expenses. PocketLedger does not connect to any payment gateway or banking API.
- **Template Dependencies**: `package.json` retains starter dependencies (`@google/genai`, `express`, `dotenv`) that are not imported or used by the client-side app.
- **Sample Data**: Demo Mode uses realistic fictional student data only.

---

## License

This project is provided for personal, educational, and portfolio/competition use.
