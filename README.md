# Flentra Frontend (`maritrack-frontend`)

**Flentra** is an all-in-one **Mobile Device Management (MDM)**, **Device Financing Portfolio Protection**, and **Parental Controls** web platform. Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, this repository powers the public marketing site, authentication flows, business/enterprise & retailer admin portal, and family parental controls dashboard.

---

## Table of Contents

1. [Platform Overview & Core Capabilities](#1-platform-overview--core-capabilities)
2. [Technology Stack](#2-technology-stack)
3. [Architecture (Feature-Sliced Design)](#3-architecture-feature-sliced-design)
4. [Complete Project & Folder Structure](#4-complete-project--folder-structure)
5. [Routing & Role-Based Access Control (RBAC)](#5-routing--role-based-access-control-rbac)
6. [Backend & Companion App Integration](#6-backend--companion-app-integration)
7. [Design System & Theming](#7-design-system--theming)
8. [Environment Variables](#8-environment-variables)
9. [Getting Started & Scripts](#9-getting-started--scripts)
10. [Testing, Storybook & Code Quality](#10-testing-storybook--code-quality)
11. [Docker & CI/CD Deployment](#11-docker--cicd-deployment)

---

## 1. Platform Overview & Core Capabilities

Flentra serves multiple personas from a single codebase, dynamically adapting layouts, navigation, and permissions based on the authenticated user's role:

### Business, Enterprise & Device Financing (`BUSINESS`, `RETAILER_ADMIN`, `RETAILER_STAFF`)
- **Fleet Analytics Dashboard (`/dashboard`)**: Real-time visibility into enrolled device counts (assigned, unassigned, damaged), 24h active devices, rooted/jailbroken alerts, device availability/condition, security patch compliance, network/app usage, blacklisted websites, and live fleet map.
- **Device Inventory & Lifecycle (`/devices`, `/devices/[device]`)**: Searchable, filterable, paginated device inventory displaying OS, IMEI, serial number, MAC address, assignment status, and sync timestamps. Supports single and bulk actions (lock, unlock, wipe, suspend/unsuspend apps, recovery messaging), reassignment, and marking devices as returned.
- **Dual-Platform Device Onboarding**:
  - **Android**: QR code enrollment via `/mdm-sync/zones/{zoneId}/qrcode/{onboardingCode}` scanned by the **Flentra MDM** companion app.
  - **iOS**: Serial-number enrollment via `POST /api/v1/mdm-sync/add-ios-device/{deviceSerial}/{userId}` (with `type: "APX"`).
- **Device Financing & Repayment Plans**: Payment plan initiation, installment tracking, grace periods, retailer branch association, and profile transfer workflows for device-financing organizations.
- **User, Staff & Department Management (`/users`)**: Invite/manage staff or device-finance customers, departments, locations, and assigned devices.
- **Device Audit Logs (`/logs`)**: Filterable audit trail backed by `/api/v1/audit-logs` (`DEVICE_ENROLLED`, `CREATE_DEVICE`) with a detail modal fetching single log records via `/api/v1/audit-logs/{id}`.
- **Reports & Exports (`/reports`)**: CSV and XLSX exports for user and device reports via Next.js API proxy (`/api/reports/export`), including retailer/partner fallback endpoints.

### Family & Parental Controls (`PARENT`)
- **Parent Dashboard (`/dashboard`)**: Child selector dropdown, live child status card, real-time device telemetry (storage, battery health, CPU utilization), paired device overview, top 5 installed apps, and quick-control shortcuts.
- **Child Profiles & Pairing (`/children`, `/children/add`, `/child/[child]`)**: Create/edit/delete child profiles with avatar uploads, subscription gating, and QR pairing with the **Flentra Kids** companion app.
- **Per-Device Controls (`/devices/[device]`)**: General hardware telemetry, blocked websites/domains, app control & daily limits, live GPS location map, recovery messages, configuration/screen time, and remote actions.
- **Subscription Plans (`/plans`, `/plans/subscribe`)**: Plan selection, payment verification, and billing history.

### Public Website, Solutions & Blog
- Marketing pages (`/`, `/landing`, `/company`, `/family`, `/book-a-demo`, `/platform/*`, `/solutions/*`, `/resources/faqs`, `/about`, `/privacy-policy`, `/terms-of-service`, `/cookie-policy`).
- Content-gateway powered blog (`/blog`, `/blog/[slug]`, `/resources/blog`, `/resources/blog/[slug]`) with HTML sanitization (`sanitize-html`).

---

## 2. Technology Stack

### Core Framework & Language
| Technology | Version | Purpose |
| --- | --- | --- |
| **Next.js** | `16.1.4` | App Router, Server Actions, API Route Handlers, Middleware, Standalone Output |
| **React / React DOM** | `19.2.3` | UI library (with `babel-plugin-react-compiler` enabled in `next.config.ts`) |
| **TypeScript** | `^5` | Strict static typing across all layers |
| **Node.js** | `22` (Docker) / `18.17+` | Runtime environment |

### Styling, UI & Icons
| Technology | Version | Purpose |
| --- | --- | --- |
| **Tailwind CSS** | `^4` (`@tailwindcss/postcss`) | Utility-first styling with CSS-variable `@theme inline` tokens |
| **Radix UI** | `radix-ui ^1.4.3` + primitives | Accessible dialogs, popovers, dropdowns, selects, accordions, checkboxes, switches, radio groups |
| **shadcn/ui** | New York style (`components.json`) | Reusable UI primitives in `shared/ui/` |
| **class-variance-authority**, **clsx**, **tailwind-merge** | latest | Variant-driven class composition (`cn()` helper) |
| **Lucide React**, **Heroicons**, **React Icons** | latest | Icon libraries |
| **Sonner** + custom `ToastProvider` | `^2.0.8` | Toast notifications |

### State Management, Data Fetching & Forms
| Technology | Version | Purpose |
| --- | --- | --- |
| **TanStack React Query** | `^5.90.19` | Server state caching, infinite pagination, cache invalidation |
| **Zustand** | `^5.0.10` | Lightweight client UI & selection state (`shared/stores/`) |
| **nuqs** | `^2.8.9` | Type-safe URL query parameter state (filters, tabs, pagination) |
| **React Hook Form** + **Zod** + **@hookform/resolvers** | `^7.71` / `^4.3` / `^5.2` | Schema-validated forms |
| **Axios** | `^1.20.0` | HTTP client used inside server-side `apiClient` and route handlers |
| **use-debounce** | `^10.1.1` | Debounced search inputs |

### Maps, Charts & Utilities
| Technology | Version | Purpose |
| --- | --- | --- |
| **Mapbox GL** + **react-map-gl** + **@mapbox/search-js-react** | `^3.31` / `^8.1` / `^1.5` | Interactive WebGL maps & geocoding |
| **Leaflet** + **react-leaflet** | `^1.9.4` / `^5.0.0` | Automatic 2D fallback maps when WebGL is unavailable |
| **Recharts** & **ApexCharts** (`react-apexcharts`) | `^3.8.1` / `^5.10.5` | Donut, area, bar, and line analytics charts |
| **date-fns** + **react-day-picker** | `^4.1.0` / `^9.13.2` | Date formatting and calendar pickers |
| **country-state-city** | `^3.2.1` | Country and state dropdown selectors |
| **jose** & **jwt-decode** | `^6.1.3` / `^4.0.0` | Edge middleware JWT inspection & client/server token decoding |
| **sanitize-html** | `^2.18.1` | Safe rendering of rich blog HTML |

### Testing, Documentation & Dev Tooling
| Technology | Version | Purpose |
| --- | --- | --- |
| **Vitest** + **@testing-library/react** + **jsdom** | `^4.0.17` / `^16.3.2` | Unit & component testing |
| **Storybook** + **@storybook/nextjs-vite** + **Playwright** | `^10.2.7` / `^1.58.1` | Component catalog & headless browser story tests |
| **ESLint 9** (`eslint-config-next`) & **Prettier** | `^9` / `^3.8.0` | Linting and code formatting (with Tailwind class sorting) |
| **patch-package** | `^8.0.1` | Maintaining dependency patches in `patches/` |

---

## 3. Architecture (Feature-Sliced Design)

This project follows **Feature-Sliced Design (FSD)** adapted for the Next.js App Router:

```
app/        → Thin route definitions, metadata, layouts, and API Route Handlers
views/      → Full page-level UI assemblies rendered by app/ pages
widgets/    → Composite, self-contained dashboard/table blocks
features/   → Business capabilities & user flows (api/, model/, ui/, schema.ts, types.ts)
entities/   → Domain models, server actions, and React Query hooks (device, user, business, children, audit-log, etc.)
shared/     → Reusable UI primitives, auth context, theme provider, stores, hooks, and API transport
```

### Separation of UI, Logic & Code Splitting
To keep pages maintainable, testable, and fast to load, core views follow a strict **Controller Hook + Pure Utilities + Atomic UI + Dynamic Code Splitting** pattern:

1. **Logic Layer (`features/*/model/use*.ts`)**: All data fetching, URL query state (`nuqs`), role guards, derived selectors, and mutation handlers live in dedicated page/feature hooks (e.g., `useDevicePage`, `useDevicesListPage`, `useDeviceLogsPage`, `useParentDashboard`, `useAppControl`).
2. **Pure Domain Helpers (`features/*/lib/*.ts`)**: Formatting, payload extraction, and normalization live in stateless utility modules (e.g., `features/audit-logs/lib/formatters.ts`).
3. **Atomic Presentational UI (`features/*/ui/*.tsx`)**: Views are decomposed into focused, single-responsibility components (e.g., `DeviceHeroCard`, `DeviceTabsBar`, `DevicesToolbar`, `DevicesBulkActionsMenu`, `AuditLogFilterRail`, `AuditLogTimelineItem`, `ParentChildHeroCard`, `ParentEmptyStates`, `AppControlRow`).
4. **Thin View Shells (`views/*.tsx`) with `next/dynamic` Code Splitting**: Heavy tab panels (`General`, `WebHistory`, `AppControl`, `Location`, `Messages`, `Configuration`, `DeviceActions`) and all action modals (`NewDeviceModal`, `ReassignDeviceModal`, `BulkMessageModal`, `BulkActionConfirmModal`, `SuspendAppsModal`, `AuditLogDetailModal`, `PairDeviceModal`, `AddEditChildModal`, `DeleteChildModal`, `UninstallAppModal`, `MarkAsReturnedModal`) are lazily loaded via `next/dynamic` and mounted conditionally only when opened.

### Data Flow Pattern
1. **Server Actions (`*.actions.ts`)** execute on the Next.js server, calling [`shared/lib/api-client.ts`](shared/lib/api-client.ts) wrapped in [`withSafeAction`](shared/lib/safe-action.ts) to return a uniform `ActionResult<T>` (`{ success: true, data } | { success: false, error }`).
2. **React Query Hooks (`use*.ts`)** wrap Server Actions via [`useServerActionQuery` / `useServerActionMutation`](shared/api/server-action-hooks.ts) for caching, retries, and invalidation.
3. **Token Refresh & Session Handling**: `apiClient` decodes the `accessToken` cookie, proactively refreshes expiring tokens via `refreshAccessToken()` (with TLS 1.2 + keep-alive `https.Agent` for Cloudflare stability), and redirects to `/login` when sessions expire.

---

## 4. Complete Project & Folder Structure

```text
Maritrack-frontend/
├── .github/workflows/           # CI/CD pipelines (deploy.yml, deploy-staging.yml, deploy-production.yml)
├── .githooks/                   # Local Git hooks configured via `npm run prepare`
├── .storybook/                  # Storybook & Vitest browser test configuration
├── patches/                     # patch-package dependency patches
├── public/                      # Static assets (FlentraLogo.svg, flentra-logo.png, icons, images)
├── scripts/
│   └── check-injection.mjs      # Security check script (`npm run check-injection`)
│
├── app/                         # Next.js App Router
│   ├── layout.tsx               # Root layout (Inter font, theme bootstrap script, Providers, NuqsAdapter)
│   ├── providers.tsx            # ThemeProvider → QueryClientProvider → AuthProvider
│   ├── globals.css              # Tailwind v4 @theme inline tokens, dark/light variables, app CSS
│   ├── page.tsx                 # Public root landing page
│   ├── loading.tsx / error.tsx / global-error.tsx / not-found.tsx
│   ├── api/                     # Next.js Route Handlers
│   │   ├── refresh/route.ts     # Token refresh endpoint
│   │   ├── reports/export/route.ts # Proxied CSV/XLSX report downloads (with partner fallback)
│   │   └── session/route.ts     # Current session inspection
│   ├── (auth)/                  # Authentication route group
│   │   ├── (personal)/          # Parent auth: /login, /register, /register/success, /confirm-email
│   │   ├── business/            # Business auth: /business/login, /register, /confirm-email, /forgot-password
│   │   └── verify/              # /verify
│   ├── (in-app)/                # Protected application shell (wrapped by DashboardLayout)
│   │   ├── layout.tsx           # Selects ParentLayout or BusinessLayout by appRole
│   │   ├── dashboard/           # /dashboard, /dashboard/business
│   │   ├── devices/             # /devices, /devices/[device]
│   │   ├── device/business/     # /device/business
│   │   ├── users/               # /users
│   │   ├── reports/             # /reports
│   │   ├── logs/                # /logs (Device Audit Logs)
│   │   ├── children/            # /children, /children/add
│   │   ├── child/[child]/       # /child/[child]
│   │   ├── plans/               # /plans, /plans/subscribe
│   │   └── profile/             # /profile
│   ├── onboarding/              # /onboarding/personal, /onboarding/business
│   ├── change-password/         # Forced/voluntary password change route
│   ├── forgot-password/         # Password reset flow
│   ├── sign-in/                 # Redirects to /login (preserving callbackUrl)
│   ├── blog/ & resources/blog/  # Blog index & article routes
│   ├── platform/ & solutions/   # Marketing v2 platform & industry solution pages
│   ├── company/, family/, book-a-demo/, about/, privacy-policy/, terms-of-service/, cookie-policy/
│   └── components/, components-showcase/, playground/, test/, unauthorized/
│
├── views/                       # Top-level page views
│   ├── Dashboard.tsx            # Dispatches to BusinessDashboard or ParentDashboard
│   ├── shared-views/
│   │   ├── dashboard/           # BusinessDashboard.tsx, ParentDashboard.tsx
│   │   └── profile/             # BusinessProfileForm.tsx, ParentProfileForm.tsx
│   ├── DevicesList.tsx          # Business devices table, filters, bulk actions, onboarding modal
│   ├── Device.tsx               # Single device detail shell with tabs
│   ├── General.tsx, WebHistory.tsx, AppControl.tsx, Location.tsx, Messages.tsx, Configuration.tsx, DeviceActions.tsx
│   ├── DeviceLogs.tsx           # Audit logs timeline & single-log detail modal
│   ├── Users.tsx, Reports.tsx, Plans.tsx, PlanSubscription.tsx, Profile.tsx
│   ├── ChildDevices.tsx, PersonalOnboarding.tsx, ConfirmEmail.tsx, Unauthorized.tsx
│   └── Landing.tsx, LandingV2.tsx, Blog.tsx, BlogPost.tsx, *V2.tsx (marketing v2 views)
│
├── widgets/                     # Composite UI widgets
│   ├── business-dashboard/      # AssetTracking, BasicInfo, BlacklistedWebsites, ComplianceSecurity, ConnectivityLearning, DeviceUtilization, MapComponent
│   ├── business-devices/        # BusinessDevicesWidget, Table, Toolbar
│   └── user-management/         # UserManagementWidget, UserList, UserDetails, DepartmentDetails, UserAssociatedDevicesTable
│
├── features/                    # Domain feature slices (api/, model/, lib/, ui/, schema.ts, types.ts)
│   ├── audit-logs/              # Device logs controller hook (`useDeviceLogsPage`), `lib/formatters.ts`, FilterRail, TimelineItem, DetailModal
│   ├── auth/, auth-login/, auth-register/  # Login, registration, logout, forgot/change password
│   ├── onboarding/              # Personal & business multi-step onboarding
│   ├── mdm-sync/                # Zones, QR generation, iOS APX onboarding, remote lock/unlock/wipe, app limits, restrictions
│   ├── device/                  # `useDevicePage`, `useDevicesListPage`, DeviceHeroCard, DeviceTabsBar, DevicesToolbar, BulkActionsMenu, table columns
│   ├── business-users/          # NewDeviceModal (Android/iOS), ReassignDeviceModal, Bulk actions, departments, locations
│   ├── dashboard/business/      # Business dashboard analytics hooks & chart cards
│   ├── child-profile/           # AddChildView, ChildCard, ChildDetailsModal, ChildDeleteModal
│   ├── parents/                 # `useParentDashboard`, ParentChildHeroCard, ParentEmptyStates, Metrics/Devices/Apps/QuickControls, DeviceCard, RepaymentPlans
│   ├── app-control/             # `useAppControl`, AppControlRow, UninstallAppModal, AllAppsCard, AppDetailView
│   ├── web-history/, location/, general/ # Per-device tab features & MapCard
│   ├── payments/                # Pricing cards, Paystack/payment verification, billing history
│   ├── user-management/, department-management/, media-upload/
│   └── landing/, landing-v2/, about/, blog/ # Public marketing & blog slices
│
├── entities/                    # Core domain entities (api/, model/, ui/, types.ts, schema.ts)
│   ├── audit-log/               # /audit-logs & /audit-logs/{id} actions, hooks, types
│   ├── business/                # Business profile, staff/device-finance users, PairingQRBusinessModal, IosDeviceOnboarding
│   ├── children/                # Parent children queries & mutations
│   ├── department/              # Department models
│   ├── device/                  # Devices, assignments, financing, recovery messages, exports
│   ├── parental-controls/       # Parental policy CRUD
│   ├── parents/                 # Parent profile CRUD
│   ├── user/                    # User profile, role helpers (`isRetailerRole`, `isDeviceFinancingOrRetailerRole`)
│   └── zone/                    # MDM zone types
│
├── shared/                      # Cross-cutting infrastructure & design system
│   ├── api/                     # `server-action-hooks.ts`, `createResourceHooks.ts`, `types.ts`
│   ├── auth/                    # `AuthProvider.tsx` (session context, login/logout state)
│   ├── hooks/                   # `use-mobile.ts`, `useDragScroll.tsx`, `useRecentChildren.ts`
│   ├── layout/                  # `DashboardLayout.tsx` (ParentLayout & BusinessLayout)
│   ├── lib/                     # `api-client.ts`, `safe-action.ts`, `mapbox.ts`, `geocoding.ts`, `utils.ts`, `constants.tsx`
│   ├── stores/                  # `user.store.ts` (parent/child selection), `ui.store.ts`
│   ├── theme/                   # `ThemeProvider.tsx` (dark/light toggle synced to localStorage)
│   └── ui/                      # Sidebar, BusinessSidebar, TopNavbar, Modal, Table, cards, charts, inputs, buttons, etc.
│
├── components/                  # Standalone utility components (ZoneIdPreview, RefreshTokenTest, tooltip)
├── lib/                         # Shared helper utilities & constants
├── middleware.ts                # Edge route protection, JWT role guards, onboarding & password-change gates
├── next.config.ts               # Standalone build, React Compiler, image remotePatterns, serverActions limit
├── tsconfig.json                # Path alias `@/*` → `./*`
├── vitest.config.ts             # Vitest + jsdom + Storybook Playwright test config
├── Dockerfile / Dockerfile.staging / Dockerfile.production # Multi-stage Node 22 standalone Docker builds
└── ecosystem.config.cjs         # PM2 production process configuration
```

---

## 5. Routing & Role-Based Access Control (RBAC)

All incoming requests pass through [`middleware.ts`](middleware.ts), which enforces authentication and role boundaries using the `accessToken` / `refreshToken` cookies:

| Access Tier | Allowed Routes |
| --- | --- |
| **Public (No Auth)** | `/`, `/landing`, `/about`, `/company`, `/book-a-demo`, `/family`, `/unauthorized`, `/privacy-policy`, `/terms-of-service`, `/blog/*`, `/platform/*`, `/solutions/*`, `/resources/*`, `/components`, `/components-showcase` |
| **Guest Auth Routes** | `/login`, `/register`, `/confirm-email`, `/forgot-password`, `/business/login`, `/business/register`, `/business/confirm-email`, `/business/forgot-password` (authenticated verified users are redirected back to their dashboard) |
| **Business (`BUSINESS`)** | `/dashboard`, `/devices`, `/devices/*`, `/users`, `/users/*`, `/reports`, `/reports/*`, `/logs`, `/logs/*`, `/plans`, `/plans/*`, `/profile`, `/settings`, `/change-password`, `/onboarding/business`, `/business/*`, `/team/*`, `/billing/*` |
| **Retailer (`RETAILER_ADMIN` / `RETAILER_STAFF`)** | Restricted to `/devices`, `/reports`, `/reports/*`, `/users`, `/users/*`, `/change-password`, `/profile` (default landing route: `/devices`; forced `/change-password` if default password unchanged) |
| **Parent (`PARENT`)** | `/dashboard`, `/children`, `/children/*`, `/child/*`, `/devices/*`, `/plans`, `/plans/*`, `/profile`, `/settings`, `/change-password`, `/onboarding/personal` |

Unverified accounts are gated to `/confirm-email` (or `/business/confirm-email`), and un-onboarded accounts are routed to `/onboarding/personal` or `/onboarding/business`.

---

## 6. Backend & Companion App Integration

The frontend communicates with the Flentra backend (`NEXT_PUBLIC_API_URL`) via [`shared/lib/api-client.ts`](shared/lib/api-client.ts), which bridges this web portal to the device-side companion apps (**Flentra MDM** for business/financing fleets and **Flentra Kids** for families):

- **Android Enrollment**: Fetches a zone-scoped QR code from `GET /mdm-sync/zones/{zoneId}/qrcode/{onboardingCode}` and displays it in `PairingQRBusinessModal` / `PairDeviceModal` for scanning on the target device.
- **iOS Enrollment**: Registers Apple devices by uppercased serial number via `POST /mdm-sync/add-ios-device/{deviceSerial}/{userId}` with `{ deviceSerial, userId, type: "APX" }`.
- **Policy & Remote Actions**: Dispatches lock, unlock, wipe, app limits, domain blocks, and bulk recovery messages via `/mdm-sync/*` and `/devices/*`.
- **Audit Logs**: Fetches `DEVICE_ENROLLED` and `CREATE_DEVICE` records from `GET /audit-logs` and individual log details from `GET /audit-logs/{id}`.
- **Blog Content**: Fetches posts from the external content gateway (`NEXT_PUBLIC_BLOG_API_URL`, partner code `flentra`).

---

## 7. Design System & Theming

- **CSS Variable Architecture ([`app/globals.css`](app/globals.css))**: Powered by Tailwind CSS v4 `@theme inline` tokens with full **Dark** (default) and **Light** mode support via [`ThemeProvider`](shared/theme/ThemeProvider.tsx) (persisted in `localStorage` under `flentra-theme`, with an inline `<head>` script in `app/layout.tsx` to prevent theme flash).
- **Dark Mode Palette**:
  - Base / Surface: `#002147` (`--base`, `--surface`)
  - Sidebar / Topbar: `#001b3b` (`--sidebar-bg`, `--topbar-bg`)
  - Primary Accent (Green): `#01db5e` (`--green`, `--accent`) with `--accent-tint` & `--accent-border`
  - Info Accent (Cyan): `#05e0e5` (`--cyan`, `--info`)
  - Destructive / Alert (Coral): `#ff6857` (`--coral`)
- **Light Mode Palette**:
  - Base: `#f8fafc`, Surface / Sidebar / Topbar: `#ffffff`, Slate text hierarchy, Emerald `#059669` accent, Sky `#0284c7` info, Rose `#e11d48` coral.

---

## 8. Environment Variables

Create a `.env` (or `.env.local`) file in the project root:

```env
# Primary Flentra Backend API base URL (required)
NEXT_PUBLIC_API_URL=https://dev-api.flentra.io/api/v1

# Public site base URL (used for canonical URLs / metadata)
NEXT_PUBLIC_BASE_URL=https://flentra.com

# Mapbox GL access token (Leaflet is used as automatic fallback if WebGL fails)
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_mapbox_token

# Blog / Content Gateway URL
NEXT_PUBLIC_BLOG_API_URL=https://your-blog-gateway-url

# Support email displayed in marketing/legal pages
NEXT_PUBLIC_FLENTRA_SUPPORT_EMAIL=support@flentra.com
```

> **Note for Docker / CI Builds:** All `NEXT_PUBLIC_*` variables are inlined at `next build` time and must be passed as Docker `--build-arg` values (configured automatically in `.github/workflows/deploy*.yml`).

---

## 9. Getting Started & Scripts

### Prerequisites
- **Node.js** `18.17+` (Node `22` recommended to match Docker builds)
- **npm** (uses `package-lock.json`)

### Local Development
```bash
# 1. Install dependencies (also runs patch-package via postinstall)
npm install

# 2. Start the Next.js development server (http://localhost:3000)
npm run dev
```

### Available `package.json` Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Start local Next.js dev server |
| `npm run build` | Build production Next.js standalone bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint (`eslint-config-next`) |
| `npm run format` | Format codebase with Prettier + Tailwind plugin |
| `npm run check-format` | Verify Prettier formatting without writing |
| `npm run test` | Run Vitest test suite (`vitest run`) |
| `npm run storybook` | Launch Storybook dev server on port `6006` |
| `npm run build-storybook` | Build static Storybook bundle |
| `npm run check-injection` | Run `scripts/check-injection.mjs` security scan |
| `npm run prepare` | Configure Git hooks directory (`.githooks`) |

---

## 10. Testing, Storybook & Code Quality

- **Unit & Component Tests**: Configured in [`vitest.config.ts`](vitest.config.ts) with `jsdom` and `@testing-library/react` (`shared/ui/*.test.tsx`).
- **Storybook & Visual/Browser Tests**: Stories live alongside components (`shared/ui/*.stories.tsx`) and in `stories/`, integrated with `@storybook/addon-vitest` and Playwright Chromium.
- **Type Checking**: Run `npx tsc --noEmit` to validate TypeScript across the project (production `next build` skips TS checking via `ignoreBuildErrors: true` in `next.config.ts` so CI can run it separately).
- **Formatting & Linting**: Prettier (`.prettierrc`) + `prettier-plugin-tailwindcss` and ESLint 9 (`eslint.config.mjs`).

---

## 11. Docker & CI/CD Deployment

### Docker (Standalone Next.js Build)
The project uses a 3-stage `node:22-slim` Dockerfile (`Dockerfile`, `Dockerfile.staging`, `Dockerfile.production`):
1. **`deps`**: Installs `node_modules` and applies `patches/`.
2. **`builder`**: Injects `NEXT_PUBLIC_*` build arguments, normalizes any non-breaking spaces in `.ts/.tsx` files, and runs `npm run build` (`output: "standalone"`).
3. **`runner`**: Runs as non-root user `nextjs` (UID `1001`) on port `3000` with `CMD ["node", "server.js"]`.

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://dev-api.flentra.io/api/v1 \
  --build-arg NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_token \
  -t flentra-frontend .

docker run -p 3000:3000 flentra-frontend
```

### GitHub Actions Pipelines
- **Dev (`.github/workflows/deploy.yml`)**: Triggered on pushes to `dev/dev`. Builds and pushes a digest-pinned image to GHCR (`ghcr.io/signaladoc-admin/maritrack-frontend/optitrack-frontend`), copies a Docker Compose override to the VPS, and reloads via `docker compose up -d --wait`.
- **Staging & Production**: Managed via `.github/workflows/deploy-staging.yml` and `.github/workflows/deploy-production.yml`.
- **PM2 Alternative**: [`ecosystem.config.cjs`](ecosystem.config.cjs) is also included for running the standalone `server.js` directly under PM2.
