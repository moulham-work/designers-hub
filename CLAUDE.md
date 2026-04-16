# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Production build (outputs to /dist)
npm run preview      # Preview production build locally
```

## Environment Setup

Create `.env.local` in the project root:
```
GEMINI_API_KEY=your_google_gemini_api_key
```

This key is required for the AI Consultant feature. Vite exposes it to the client as `process.env.GEMINI_API_KEY` (configured in `vite.config.ts`).

## Architecture

**React 19 + TypeScript + Vite** single-page app. No backend — all data is mocked in `constants.tsx`.

### Role-Based Multi-Tenant Portal

Three user roles defined in `types.ts` (`UserRole` enum):
- **DESIGNER** — Browse catalogs, manage projects, track invoices/earnings, earn loyalty points, use AI consultant
- **BRAND_OWNER** — Manage catalog, view commissions and payouts (`TenantPortalView`)
- **ADMIN** — Manage users/brands/commission rules, view analytics (`AdminPortalView`)

### State Management

`App.tsx` is the root state container — it holds `currentUser`, `activeTab`, `projects`, and `isSidebarOpen`. There is no global state library (no Redux, Zustand, or Context). State flows down via props and up via callbacks.

### Key Files

| File | Purpose |
|------|---------|
| `App.tsx` | Root component, role-based routing, global state |
| `types.ts` | All TypeScript interfaces (`User`, `Project`, `Invoice`, `Brand`, etc.) |
| `constants.tsx` | All mock data (`MOCK_USERS`, `MOCK_BRANDS`, `MOCK_INVOICES`, etc.) |
| `components/Sidebar.tsx` | Role-aware navigation, handles desktop sticky + mobile drawer |
| `services/geminiService.ts` | Google Gemini AI integration (model: `gemini-3-flash-preview`) |
| `views/` | 18 full-page view components, each ~500–2500 lines |

### Views Directory

Each file in `views/` is a self-contained feature page. Views import from `types.ts` and `constants.tsx`, receive props from `App.tsx`, and manage their own local UI state (modals, filters, forms).

Notable views: `AIConsultantView.tsx` (Gemini chat with image upload), `EarningsView.tsx` / `PerformanceView.tsx` (Recharts charts), `AdminPortalView.tsx` (commission rule engine with Tier/Category/Volume/Custom types).

### Styling

Tailwind CSS 4.x loaded via CDN in `index.html` — no CSS files, all styles are inline Tailwind utility classes. Fonts: Inter (body) and Playfair Display (headings) from Google Fonts.

### TypeScript Config

`tsconfig.json` has `strict: false` and `strictNullChecks` is not explicitly enabled. Path alias `@/` resolves to the project root.
