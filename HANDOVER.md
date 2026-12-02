# Flentra Frontend (`Maritrack-frontend`) — Complete Project Handover Document

> **Document Purpose:** This is the comprehensive, project-wide technical handover for the **Flentra Frontend** (`Maritrack-frontend`) repository. It covers every subsystem, user persona, architectural decision, recent FSD view-decomposition & code-splitting refactor, backend integration, deployment pipeline, security control, and known gotcha across the entire codebase, superseding the earlier partial handover (`HANDOVER_OBAFEMI.md`).

---

## Table of Contents

1. [Executive Summary & Product Scope](#1-executive-summary--product-scope)
2. [Repository, Branching & Release Environments](#2-repository-branching--release-environments)
3. [Technology Stack](#3-technology-stack)
4. [Architecture (Feature-Sliced Design) & Directory Map](#4-architecture-feature-sliced-design--directory-map)
5. [Core Infrastructure: API Layer, Auth, Sessions & RBAC](#5-core-infrastructure-api-layer-auth-sessions--rbac)
6. [Recent View Decomposition & Code-Splitting Refactor](#6-recent-view-decomposition--code-splitting-refactor)
7. [Complete Feature Inventory](#7-complete-feature-inventory)
   - [7.1 Authentication & Multi-Step Onboarding](#71-authentication--multi-step-onboarding)
   - [7.2 Business, Enterprise & Device Financing Portal (B2B)](#72-business-enterprise--device-financing-portal-b2b)
   - [7.3 Unified Device Details Experience](#73-unified-device-details-experience)
   - [7.4 Family & Parental Controls Portal (B2C)](#74-family--parental-controls-portal-b2c)
   - [7.5 Payments & Subscriptions (Paystack)](#75-payments--subscriptions-paystack)
   - [7.6 Public Website, Marketing V2 & Blog](#76-public-website-marketing-v2--blog)
8. [Complete Route & API Surface Reference](#8-complete-route--api-surface-reference)
9. [Design System, Theming & Component Catalog](#9-design-system-theming--component-catalog)
10. [Environment Variables & Local Development](#10-environment-variables--local-development)
11. [Docker, CI/CD & VPS Deployment](#11-docker-cicd--vps-deployment)
12. [Security Controls, Dependency Patches & Testing](#12-security-controls-dependency-patches--testing)
13. [Known Gotchas, Technical Debt & Incoming Team Checklist](#13-known-gotchas-technical-debt--incoming-team-checklist)

---

## 1. Executive Summary & Product Scope

**Flentra** (repository name: `Maritrack-frontend`) is a unified web platform providing **Mobile Device Management (MDM)**, **Device Financing Portfolio Protection**, and **Family Parental Controls**. Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, a single codebase serves four distinct surfaces:

| Surface | Target Persona | Role / Access Mechanism | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Enterprise & Business MDM (B2B)** | IT Admins, Device & Department Managers | `appRole: "BUSINESS"` (`ORGANIZATION_ADMIN`, `DEVICE_MANAGER`, `DEPARTMENT_MANAGER`) | Fleet analytics dashboard, Android QR & iOS APX device onboarding, remote actions (lock/unlock/wipe/suspend), device reassignment, staff/departments/locations, audit logs, Paystack billing |
| **Device Financing & Retailers (B2B)** | BNPL / Financing Partners & Retail Branches | `businessRole`: `RETAILER_ADMIN`, `RETAILER_STAFF`, `DEVICE_FINANCE_*`, `DEVICE_FINANCING_*` | Restricted device inventory, customer/finance user onboarding, repayment/installment plans, CSV/XLSX report exports, forced default-password rotation |
| **Family & Parental Controls (B2C)** | Parents & Guardians | `appRole: "PARENT"` | Parent dashboard, child profile CRUD, QR pairing with **Flentra Kids**, hardware telemetry, screen time & app limits, web/domain blocking, live GPS & geofencing, subscription plans |
| **Public Marketing & Blog** | Prospects, Partners & SEO Visitors | Unauthenticated (Public) | Marketing V2 landing & industry solution pages (`/platform/*`, `/solutions/*`, `/company`, `/family`, `/book-a-demo`), FAQs, legal pages, and content-gateway blog (`/blog`, `/resources/blog`) |

### Companion App Ecosystem
The frontend acts as the control plane for two device-side companion apps via the Flentra backend (`NEXT_PUBLIC_API_URL`):
- **Flentra MDM** (Business & Device Financing fleets — Android QR enrollment & Apple iOS APX serial enrollment).
- **Flentra Kids** (Family parental controls — Android QR pairing into parent zones).

---

## 2. Repository, Branching & Release Environments

### Branch-to-Environment Mapping

| Branch | Environment | Workflow File | Dockerfile | GHCR Image |
| :--- | :--- | :--- | :--- | :--- |
| `dev/dev` | Development | `.github/workflows/deploy.yml` | `Dockerfile` | `ghcr.io/signaladoc-admin/maritrack-frontend/optitrack-frontend` |
| `staging` | Staging | `.github/workflows/deploy-staging.yml` | `Dockerfile.staging` | `ghcr.io/signaladoc-admin/maritrack-frontend/optitrack-frontend-staging` |
| `main` | Production | `.github/workflows/deploy-production.yml` | `Dockerfile.production` | `ghcr.io/signaladoc-admin/maritrack-frontend/optitrack-frontend-production` |

### Major Development Milestones
1. **Core Foundation & FSD Architecture:** API layer (`apiClient`, `withSafeAction`, `createResourceHooks`), `AuthProvider`, `middleware.ts`, Paystack payments, B2B/B2C role splitting.
2. **Product Redesign (`product-redesign`):** Complete dark/light theme system (`#002147` navy / `#01db5e` emerald), redesigned Business Dashboard bento layout, refactored Sidebar/TopNavbar, redesigned Device Details & Child Devices views.
3. **Marketing V2 & Blog (`feature/landingpage-v2`, `feature/blog`):** Full suite of `/platform/*`, `/solutions/*`, `/company`, `/family`, `/resources/*` pages, and external content-gateway blog integration with `sanitize-html`.
4. **Device Financing, Retailer RBAC & Reporting:** Retailer admin/staff route restrictions, forced `/change-password` flow, repayment plans, and Next.js `/api/reports/export` proxy with retailer-to-partner fallback.
5. **Device Audit Logs (`/logs`):** Paginated, searchable audit timeline (`DEVICE_ENROLLED`, `CREATE_DEVICE`) with single-record detail modal.
6. **iOS Device Onboarding (`ios-implementation` / `staging`):** Dual-platform onboarding supporting Apple iOS serial-number enrollment (`APX`) alongside Android QR codes.
7. **Map & Parent Dashboard Stabilization:** Mapbox GL error handling refactor + automatic Leaflet 2D fallback, and Parent Dashboard fixes (`e7e31da`).
8. **Latest — View Decomposition, FSD Modularization & Dynamic Code Splitting:** Refactored five large view shells (`Device`, `DevicesList`, `DeviceLogs`, `AppControl`, `ParentDashboard`) into thin orchestrators backed by dedicated `features/*/model/` page hooks, reusable `features/*/ui/` sub-components, and `next/dynamic` lazy-loaded tabs and modals; updated `README.md` and removed legacy `ORDER_FLOW.md`.

---

## 3. Technology Stack

| Category | Technologies & Versions | Purpose |
| :--- | :--- | :--- |
| **Framework & Runtime** | Next.js `16.1.4` (App Router, Standalone Output), React `19.2.3`, `babel-plugin-react-compiler`, TypeScript `^5`, Node `22` | Full-stack SSR/Server Actions, routing, API proxies |
| **Styling & UI** | Tailwind CSS `^4` (`@tailwindcss/postcss`), Radix UI (`radix-ui ^1.4.3` + primitives), shadcn/ui (New York), `cva`, `clsx`, `tailwind-merge` | Token-driven dark/light design system and accessible primitives |
| **Icons & Feedback** | `lucide-react`, `@heroicons/react`, `react-icons`, `sonner` + custom `ToastProvider` | Iconography and toast notifications |
| **State & Data Fetching** | TanStack React Query `^5.90.19`, Zustand `^5.0.10`, `nuqs ^2.8.9`, Axios `^1.20.0`, `use-debounce` | Server state caching, lightweight client stores, URL query state |
| **Forms & Validation** | `react-hook-form ^7.71.1`, `zod ^4.3.6`, `@hookform/resolvers ^5.2.2` | Schema-driven form validation |
| **Maps & Charts** | `mapbox-gl ^3.31.0`, `react-map-gl`, `@mapbox/search-js-react`, `leaflet` + `react-leaflet` (2D fallback), `recharts ^3.8.1`, `apexcharts` + `react-apexcharts` | Fleet/device geolocation, geofencing, analytics visualizations |
| **Auth & Security** | `jose ^6.1.3` (Edge middleware JWT decode), `jwt-decode ^4.0.0`, `sanitize-html ^2.18.1`, `scripts/check-injection.mjs` | JWT inspection, XSS-safe blog HTML, pre-commit malware guard |
| **Testing & Tooling** | Vitest `^4.0.17`, `@testing-library/react`, `jsdom`, Storybook `^10.2.7` + Playwright Chromium, ESLint `9`, Prettier `3.8`, `patch-package` | Unit/component tests, visual catalog, formatting, dependency patches |

---

## 4. Architecture (Feature-Sliced Design) & Directory Map

The codebase follows **Feature-Sliced Design (FSD)** adapted for Next.js App Router, using `@/*` mapped to the repository root (`tsconfig.json`):

```text
app/        → Thin route definitions, layouts, metadata, and Next.js API Route Handlers
views/      → Thin page-level UI orchestrators rendered by app/ pages
widgets/    → Composite, self-contained dashboard/table/management blocks
features/   → Domain capabilities, page hooks (model/), formatters (lib/), & UI slices (ui/)
entities/   → Core domain models, server actions, and CRUD React Query hooks
shared/     → Cross-cutting infrastructure (apiClient, AuthProvider, ThemeProvider, stores, UI kit)
```

### Complete Directory Overview

```text
Maritrack-frontend/
├── .github/workflows/           # deploy.yml (dev), deploy-staging.yml, deploy-production.yml
├── .githooks/pre-commit         # Runs `node scripts/check-injection.mjs` before every commit
├── .storybook/                  # Storybook 10 + Vitest browser test config
├── patches/                     # patch-package patches (recharts+3.10.1.patch)
├── public/                      # Logos, favicons, static illustrations & icons
├── scripts/check-injection.mjs  # Pre-commit security scanner for config/malware injections
├── app/                         # Next.js App Router (routes, layouts, globals.css, api/)
│   ├── api/                     # Route Handlers: /api/session, /api/refresh, /api/reports/export
│   ├── (auth)/                  # Auth route group: (personal)/*, business/*, verify/
│   ├── (in-app)/                # Authenticated shell wrapped by DashboardLayout
│   ├── onboarding/              # /onboarding/personal, /onboarding/business
│   ├── platform/ & solutions/   # Marketing V2 platform & vertical solution pages
│   └── blog/ & resources/       # Blog & FAQ pages
├── views/                       # Thin page views (Dashboard, DevicesList, Device, DeviceLogs, AppControl, Users, Reports, Plans, Profile, LandingV2, etc.)
│   └── shared-views/            # Role-split sub-views (dashboard/{Business,Parent}Dashboard, profile/{Business,Parent}ProfileForm)
├── widgets/                     # business-dashboard/, business-devices/, user-management/
├── features/                    # auth*, onboarding, mdm-sync, device, audit-logs, app-control, business-users, dashboard/business, child-profile, parents, web-history, location, general, payments, user-management, department-management, media-upload, landing, landing-v2, about, blog
├── entities/                    # audit-log, business, children, department, device, parental-controls, parents, user, zone
├── shared/                      # api/, auth/, hooks/, layout/, lib/, stores/, theme/, ui/
├── components/                  # Standalone utility helpers (ZoneIdPreview, RefreshTokenTest, tooltip)
├── middleware.ts                # Edge route protection, RBAC, verification & onboarding gates
├── next.config.ts               # standalone output, reactCompiler, image remotePatterns, 10mb serverActions limit
├── vitest.config.ts             # Vitest (jsdom + Storybook Playwright project)
├── Dockerfile*                  # Multi-stage Node 22 standalone builds (dev, staging, production)
└── ecosystem.config.cjs         # PM2 production alternative
```

---

## 5. Core Infrastructure: API Layer, Auth, Sessions & RBAC

### 5.1 Three-Layer Data Architecture
Every backend interaction follows a strict three-layer flow so tokens stay in **httpOnly cookies** and components never call `fetch` directly:

```text
Server Action (*.actions.ts, "use server")
  └─ Calls apiClient<T>() inside withSafeAction() → returns ActionResult<T>
       │
       ▼
React Query Hook (use*.ts)
  └─ Wraps action via useServerActionQuery / useServerActionMutation / createResourceHooks
       │
       ▼
Feature Page Hook / UI Component (features/*/model/*, views/*)
  └─ Consumes hook; handles loading, error, and optimistic/invalidated state
```

Key shared primitives:
- **`shared/lib/api-client.ts` (`apiClient<T>`)**:
  - Uses Axios with a custom Node `https.Agent({ maxVersion: "TLSv1.2", keepAlive: true, scheduling: "lifo" })` to prevent Cloudflare `ECONNRESET` drops caused by Node 22's default TLS 1.3 ClientHello.
  - Reads the `accessToken` httpOnly cookie on the server, decodes `exp`, and **proactively refreshes** when `< 3 minutes` remain (guarded by a shared `refreshPromise` so concurrent calls never stampede).
  - On expired tokens or failed refresh, clears auth cookies (`accessToken`, `refreshToken`, `isEmailVerified`, `isOnboarded`, `isDefaultPasswordChanged`, `businessRole`) and redirects to `/login`.
  - Automatically omits `Content-Type: application/json` for `FormData` uploads and supports `noRedirect`, `skipAuth`, and `params`.
- **`shared/lib/safe-action.ts` (`withSafeAction`)**: Normalizes all thrown errors into `{ success: false, error: string }` so Server Actions never crash client boundaries.
- **`shared/api/server-action-hooks.ts`**: Bridges `ActionResult<T>` into TanStack React Query (`useServerActionQuery`, `useServerActionMutation`).
- **`shared/api/createResourceHooks.ts`**: Generates standardized CRUD hooks (`useGetAll`, `useGetById`, `useCreate`, `useUpdate`, `useDelete`) with automatic query-key management and cache invalidation.

### 5.2 Next.js API Route Handlers (`app/api/`)
- **`GET /api/session`**: Returns the current `accessToken` and `zoneId` from httpOnly cookies without triggering a refresh. Used by `AuthProvider` on mount to restore valid sessions immediately.
- **`POST /api/refresh`**: Invokes `refreshAccessToken()` (`shared/lib/api/refresh-token.ts`) and returns a fresh `{ accessToken, zoneId }`.
- **`GET /api/reports/export?report=user|device&type=csv|xlsx`**: Server-side proxy forwarding `accessToken` to `/device-finance-user/export/retailer` or `/devices/export/retailer` (with automatic **403 fallback** to `/devices/export/partner` for device reports), streaming binary CSV/XLSX attachments or JSON download links back to the browser.

### 5.3 Client Session & Role Derivation (`shared/auth/AuthProvider.tsx`)
- On mount, `AuthProvider` calls `/api/session`; if the token has `> 60s` left it hydrates immediately, otherwise it calls `POST /api/refresh`.
- Renders `<PageLoader />` until auth, user profile (`useUserProfile`), and zone (`useZone`) resolve—preventing any wrong-role layout flash.
- Exposes `{ user, login, logout, resetLoginError, isSubmitting, loginError }` via `useAuth()`.
- `DashboardLayout` (`shared/layout/DashboardLayout.tsx`) switches between `ParentLayout` (`Sidebar`) and `BusinessLayout` (`BusinessSidebar`) based on `user.appRole`.

### 5.4 Edge Route Protection & RBAC (`middleware.ts`)
Runs on every non-asset request in a **strict, intentional order**:
1. **Bypass static/API:** `/_next`, `/api`, and dotted static files pass through.
2. **Guest-only Auth Routes (`/login`, `/register`, `/business/*`):** Verified authenticated users are redirected away (to `/admin` for `ADMIN`, `/change-password` for unrotated `RETAILER_ADMIN`, safe same-origin referer, or `/devices` / `/dashboard`). Unverified users are treated as guests so they can reach `/confirm-email`.
3. **Public Routes:** Exact matches (`publicRoutes`) + segment-boundary prefixes (`publicRoutePrefixes`: `/blog`, `/platform`, `/solutions`, `/resources`).
4. **Authentication Gate:** Missing `accessToken`/`refreshToken` → redirect to `/login?callbackUrl=<pathname>`.
5. **Account State Gates:**
   - **5a. Email Verification:** Unverified users are pinned to `/confirm-email` or `/business/confirm-email`.
   - **5b. Retailer Default Password Gate:** `RETAILER_ADMIN` with `!isDefaultPasswordChanged` is forced to `/change-password`.
   - **5c. Onboarding Gate:** Un-onboarded users are routed to `/onboarding/business` or `/onboarding/personal`. **Critical invariant:** Invited business staff (`appRole === "BUSINESS" && isInvited`) bypass onboarding entirely because their organization is already onboarded.
6. **Business-Only Guard:** `/onboarding/business` requires a `businessRole`.
7. **Role-Based Access Control:**
   - **Retailers** (`RETAILER_ADMIN`, `RETAILER_STAFF`, or any role containing `RETAILER`) are strictly limited to `/devices`, `/reports/*`, `/users/*`, `/change-password`, and `/profile` (all other routes redirect to `/devices`).
   - **Business vs. Parent:** Checked against `roleAccessMap`. Cross-role access redirects to `/unauthorized`; unknown routes fall through to Next.js `404`.

---

## 6. Recent View Decomposition & Code-Splitting Refactor

In the latest refactoring pass, five large monolithic views were decomposed into thin, readable page orchestrators following strict FSD separation of concerns (`model/` for state & data orchestration, `lib/` for pure formatters, `ui/` for presentational blocks) combined with **`next/dynamic` (`ssr: false`) lazy loading** for heavy tabs and modals—reducing the `views/` layer by **~1,225 net lines** and shrinking initial JS payloads:

| Refactored View | Before → After | Extracted Feature Modules | Dynamically Split (`next/dynamic`) |
| :--- | :--- | :--- | :--- |
| **`views/Device.tsx`** | 526 → 159 lines | `features/device/model/useDevicePage.ts`, `ui/DeviceHeroCard.tsx`, `ui/DeviceTabsBar.tsx` | All 7 tab views (`General`, `WebHistory`, `AppControl`, `LocationPage`, `Messages`, `DeviceActions`, `DevicesConfigurationSetup`) + 3 modals (`ConfirmationModal`, `MarkAsReturnedModal`, `ReassignDeviceModal`) |
| **`views/DevicesList.tsx`** | ~540 → 198 lines | `features/device/model/useDevicesListPage.ts` (with `BULK_ACTION_CONFIG`), `ui/DevicesToolbar.tsx`, `ui/DevicesBulkActionsMenu.tsx` | All 5 action modals (`NewDeviceModal`, `ReassignDeviceModal`, `BulkMessageModal`, `BulkActionConfirmModal`, `SuspendAppsModal`) |
| **`views/DeviceLogs.tsx`** | 730 → 193 lines | New **`features/audit-logs/`** slice: `model/useDeviceLogsPage.ts`, `lib/formatters.ts`, `ui/AuditLogFilterRail.tsx`, `ui/AuditLogTimelineItem.tsx`, `ui/AuditLogIcon.tsx` | `features/audit-logs/ui/AuditLogDetailModal.tsx` |
| **`views/AppControl.tsx`** | ~200 → 90 lines | `features/app-control/model/useAppControl.ts`, `ui/AppControlRow.tsx` | `features/app-control/ui/UninstallAppModal.tsx` |
| **`views/shared-views/dashboard/ParentDashboard.tsx`** | 402 → 192 lines | `features/parents/model/useParentDashboard.ts`, `ui/Dashboard/ParentChildHeroCard.tsx`, `ui/Dashboard/ParentEmptyStates.tsx` (`NoChildrenEmptyState`, `UnpairedDeviceEmptyState`) | `PairDeviceModal`, `AddEditChildModal`, `DeleteChildModal` |

**Convention for incoming engineers:** Keep `views/*.tsx` strictly as thin layout/orchestration shells. Place page state and React Query wiring in `features/<slice>/model/use*Page.ts`, pure helpers in `features/<slice>/lib/`, and lazy-load conditionally opened modals and heavy tabs with `next/dynamic({ ssr: false })`.

---

## 7. Complete Feature Inventory

### 7.1 Authentication & Multi-Step Onboarding
- **Personal Auth (`app/(auth)/(personal)/*`):** `/login`, `/register`, `/confirm-email`, `/forgot-password`, `/change-password`, `/verify`.
- **Business Auth (`app/(auth)/business/*`):** `/business/login`, `/business/register`, `/business/confirm-email`, `/business/forgot-password`.
- **Personal Onboarding (`features/onboarding/personal/`):** Multi-step parent setup including profile details, child profile creation, QR device pairing (`PairingQRStep`), and granular device-control setup (screen time, app management, monitoring permissions, child transparency, alerts).
- **Business Onboarding (`features/onboarding/business/`):** Organization profile setup (`BusinessDetailsForm`) and team invitation workflow (`InviteTeamMembersForm`, `AddTeamMemberForm`).

### 7.2 Business, Enterprise & Device Financing Portal (B2B)
- **Fleet Analytics Dashboard (`views/shared-views/dashboard/BusinessDashboard.tsx`, `features/dashboard/business/`, `widgets/business-dashboard/`):**
  - Hero fleet KPIs (total, assigned, unassigned, damaged assets) via `useBasicInfoStats`.
  - 24h active devices & session duration charts (`useDeviceUtilization`).
  - Security patch compliance & rooted/jailbroken alerts (`useComplianceSecurity`).
  - Network/Wi-Fi & app usage charts (`useNetworkAppUsage`).
  - Battery, availability, lost reports & live fleet map (`useAssetTracking` + dynamically imported `MapComponent`).
  - Blacklisted websites list (`useBlacklistedWebsites`) and recent devices table.
- **Device Inventory & Bulk Operations (`views/DevicesList.tsx`, `features/device/model/useDevicesListPage.ts`, `features/device/ui/DevicesToolbar.tsx`, `DevicesBulkActionsMenu.tsx`):**
  - Searchable, filterable, paginated device table (IMEI, serial, OS, MAC, status, assignee, last sync).
  - Single & bulk MDM actions (`/mdm-sync/action/bulk`): Lock, Unlock, Wipe, Suspend/Unsuspend Apps, Recovery Messages.
  - **Device Reassignment (`ReassignDeviceModal.tsx`):** Always operates on **`currentDeviceAssignmentId`** (never the legacy `deviceAssignmentId` field) so closed assignment history records are not mutated.
  - **Mark as Returned (`MarkAsReturnedModal.tsx`)** workflow for offboarding/reclaiming hardware.
- **Dual-Platform Device Onboarding (`features/business-users/`, `entities/business/ui/`):**
  - **Android:** Generates zone-scoped enrollment QR via `GET /mdm-sync/zones/{zoneId}/qrcode/{onboardingCode}` rendered in `PairingQRBusinessModal.tsx`.
  - **iOS:** Serial-number enrollment (`IosDeviceOnboarding.tsx`) calling `POST /mdm-sync/add-ios-device/{deviceSerial}/{userId}` (`type: "APX"`) via `useAddIosDevice` in `features/mdm-sync/model/useMdmSync.ts`.
- **Device Financing & Retailer Management (`entities/device/api/device-finance*.actions.ts`, `features/parents/ui/RepaymentPlans.tsx`):**
  - Financing plan creation (`/device-finance`), per-device finance status (`/device-finance/device/{id}`), installment payment marking (`/device-finance/installments/{installmentId}/pay`), and device-finance customer directory (`/device-finance-user`).
  - Role helpers in `entities/user/model/user.schema.ts`: `isRetailerRole()` and `isDeviceFinancingOrRetailerRole()`.
- **Users, Departments & Locations (`views/Users.tsx`, `widgets/user-management/`, `features/business-users/`, `features/department-management/`):**
  - Manage staff/customers, assign roles (`ORGANIZATION_ADMIN`, `DEVICE_MANAGER`, `DEPARTMENT_MANAGER`, retailer/finance roles), manage departments (`/departments`) and office locations (`/locations`), and view per-user associated devices.
- **Device Audit Logs (`views/DeviceLogs.tsx`, `features/audit-logs/`, `entities/audit-log/`):**
  - Powered by `GET /audit-logs` and `GET /audit-logs/{id}` orchestrated by `useDeviceLogsPage`.
  - Supports action-type filtering (`ALL`, `DEVICE_ENROLLED`, `CREATE_DEVICE`) via `AuditLogFilterRail`, debounced search, URL-synced pagination (`nuqs`), and lazy-loaded `AuditLogDetailModal` displaying full actor, device, and metadata payloads.
- **Reports & Exports (`views/Reports.tsx`, `app/api/reports/export/route.ts`):**
  - One-click CSV and XLSX downloads for User and Device reports with automatic retailer/partner endpoint fallback.

### 7.3 Unified Device Details Experience
- **Shell (`views/Device.tsx`, `features/device/model/useDevicePage.ts`, `DeviceHeroCard.tsx`, `DeviceTabsBar.tsx`):** Renders at `/devices/[device]` for both `BUSINESS` and `PARENT` users (retailers are redirected to `/devices`; `RETAILER_ADMIN` cannot access the `actions` tab).
- **Seven Dynamically-Loaded Feature Tabs:**
  1. **General (`views/General.tsx`, `features/general/`):** Hardware telemetry (battery, storage, CPU, OS, IMEI/serial, possessor info).
  2. **Web History (`views/WebHistory.tsx`, `features/web-history/`):** Visited sites and domain blocking.
  3. **App Control (`views/AppControl.tsx`, `features/app-control/model/useAppControl.ts`, `ui/AppControlRow.tsx`):** Installed apps list, block/unblock apps, uninstall confirmation modal, and daily app time limits (`/mdm-sync/{deviceId}/applimits`).
  4. **Location (`views/Location.tsx`, `features/location/`):** Live GPS map, reverse geocoding (`shared/lib/geocoding.ts`), location history, and geofence management. Uses Mapbox GL (`react-map-gl`) with automatic **Leaflet 2D fallback** if WebGL fails to initialize.
  5. **Messages (`views/Messages.tsx`):** Recovery messages sent to the device (`/devices/recovery-messages/{deviceId}`).
  6. **Configuration (`views/Configuration.tsx`, `features/parents/ui/DeviceConfigurationSetup.tsx`):** Screen time and parental/device policy configuration.
  7. **Actions (`views/DeviceActions.tsx`):** Remote lock, unlock, wipe, reboot, and recovery triggers (`/mdm-sync/{deviceId}/action`).
- **Critical Restrictions Invariant (`features/mdm-sync/api/restrictions.actions.ts`):**
  - `PUT /mdm-sync/{deviceId}/restrictions` uses **per-field replace semantics**. Callers must send the **complete final list** for whichever field (`domains` or `geofences`) is being updated alongside `organizationName` (business name for B2B, child name for B2C). **Never merge with server state before submitting**, or deletions will be silently reverted.

### 7.4 Family & Parental Controls Portal (B2C)
- **Parent Dashboard (`views/shared-views/dashboard/ParentDashboard.tsx`, `features/parents/model/useParentDashboard.ts`, `features/parents/ui/Dashboard/`):**
  - Child switcher dropdown (`ChildrenDropdown`) synced with `useParentStore`, auto-selecting the first child if none is selected.
  - `ParentChildHeroCard` summary header with edit (`AddEditChildModal`), delete (`DeleteChildModal`), and QR device pairing (`PairDeviceModal`), plus dedicated `NoChildrenEmptyState` and `UnpairedDeviceEmptyState`.
  - Real-time device telemetry (`ParentMetricsSection`), paired device overview (`ParentDevicesSection`), top 5 installed apps (`ParentAppsSection`), and quick-control shortcuts (`ParentQuickControls`).
- **Child Profiles (`app/(in-app)/children/*`, `app/(in-app)/child/[child]`, `views/ChildDevices.tsx`, `features/child-profile/`):**
  - Create/edit/delete child profiles with Cloudinary avatar upload (`features/media-upload/`), subscription gating, and per-child paired device management.

### 7.5 Payments & Subscriptions (Paystack)
- **Location:** `features/payments/`, `views/Plans.tsx`, `views/PlanSubscription.tsx`, `app/(in-app)/plans/*`.
- **Flow:**
  1. Fetch plans (`GET /payments/plans`).
  2. Initialize transaction (`POST /payments/paystack/initialize`) → redirect user to Paystack checkout URL.
  3. On return callback, verify server-side (`POST /payments/paystack/verify`) via `VerifyPayment.tsx` — **never trust client-side status alone**.
  4. Active subscription & transaction history (`GET /payments/subscriptions/zone/{zoneId}`, `GET /payments/transactions/zone/{zoneId}`) are strictly **scoped by `zoneId`**.

### 7.6 Public Website, Marketing V2 & Blog
- **Marketing Pages (`views/*V2.tsx`, `features/landing-v2/`, `features/about/`):**
  - Home (`/` & `/landing`), Company (`/company`), About (`/about`), Family (`/family`), Book a Demo (`/book-a-demo`), FAQs (`/resources/faqs`), Legal (`/privacy-policy`, `/terms-of-service`, `/cookie-policy`).
  - Platform pages: `/platform`, `/platform/device-management`, `/platform/device-protection`, `/platform/device-tracking-geofencing`, `/platform/integrations`.
  - Solution pages: `/solutions/bnpl`, `/solutions/device-financing`, `/solutions/enterprise-solutions`, `/solutions/financial-institutions`, `/solutions/telecoms-retailers`.
- **Blog (`features/blog/`, `views/Blog*.tsx`, `views/ResourcesBlogV2.tsx`):**
  - Routes: `/blog`, `/blog/[slug]`, `/resources/blog`, `/resources/blog/[slug]`.
  - Powered by external Content Gateway (`NEXT_PUBLIC_BLOG_API_URL`, partner code `flentra`).
  - Article HTML is sanitized with `sanitize-html`; cover images served from Cloudflare R2 (`r2.signaladoc-bucket.signaladoc.com`, whitelisted in `next.config.ts`).

---

## 8. Complete Route & API Surface Reference

### Backend API Domains Consumed (`NEXT_PUBLIC_API_URL`)
| Domain | Primary Endpoints | Owner Folder |
| :--- | :--- | :--- |
| **Auth & Users** | `/users/login`, `/users/logout`, `/users/user`, `/users/user/update`, `/users/change-password`, `/users/search`, `/users/filter`, `/users/check/{email}`, `/users/support` | `features/auth*`, `entities/user` |
| **Businesses & Staff** | `/businesses/{id}`, `/business-profiles/*`, `/departments/*`, `/locations/*` | `entities/business`, `features/business-users` |
| **Devices & Financing** | `/devices`, `/devices/{id}`, `/devices/recovery-messages/{id}`, `/devices/export/{retailer\|partner}`, `/device-finance/*`, `/device-finance-user/*` | `entities/device`, `features/device` |
| **MDM Sync** | `/mdm-sync/zones`, `/mdm-sync/business/zones`, `/mdm-sync/zones/{zoneId}/qrcode/{code}`, `/mdm-sync/add-ios-device/{serial}/{userId}`, `/mdm-sync/{id}/action`, `/mdm-sync/action/bulk`, `/mdm-sync/{id}/applimits`, `/mdm-sync/{id}/restrictions`, `/mdm-sync/{id}/block-domain` | `features/mdm-sync` |
| **Parents & Children** | `/parents/*`, `/children/*`, `/parental-controls/*` | `entities/parents`, `entities/children`, `entities/parental-controls` |
| **Payments** | `/payments/plans`, `/payments/paystack/{initialize\|verify}`, `/payments/subscriptions/zone/{zoneId}`, `/payments/transactions/zone/{zoneId}` | `features/payments` |
| **Audit Logs** | `/audit-logs`, `/audit-logs/{id}` | `entities/audit-log`, `features/audit-logs` |
| **Blog (External)** | `${NEXT_PUBLIC_BLOG_API_URL}` (partner `flentra`) | `features/blog` |

---

## 9. Design System, Theming & Component Catalog

- **Tokens (`app/globals.css`):** Tailwind CSS v4 `@theme inline` custom properties supporting **Dark Mode (default)** and **Light Mode**:
  - **Dark:** `--base` / `--surface`: `#002147`, `--sidebar-bg` / `--topbar-bg`: `#001b3b`, `--accent` (`--green`): `#01db5e`, `--info` (`--cyan`): `#05e0e5`, `--coral`: `#ff6857`.
  - **Light:** `--base`: `#f8fafc`, `--surface`: `#ffffff`, Emerald `#059669` accent, Sky `#0284c7` info, Rose `#e11d48` coral.
- **Theme Persistence:** `ThemeProvider` (`shared/theme/ThemeProvider.tsx`) stores the user's choice in `localStorage` (`flentra-theme`). An inline `<script>` in `app/layout.tsx` applies the theme class before hydration to eliminate flash of unstyled/wrong-theme content (FOUC).
- **UI Primitives (`shared/ui/`):** shadcn/ui + custom Flentra cards, modals, charts, tables, steppers, and navigation.
- **Interactive Catalogs:**
  - In-app preview pages: `/components` and `/components-showcase`.
  - Storybook: `npm run storybook` (`http://localhost:6006`) covering `shared/ui/*.stories.tsx` and `stories/`.

---

## 10. Environment Variables & Local Development

### Required Environment Variables (`.env` / `.env.local`)

```env
# Primary Flentra Backend API base URL (required)
NEXT_PUBLIC_API_URL=https://dev-api.flentra.io/api/v1

# Public site canonical base URL
NEXT_PUBLIC_BASE_URL=https://flentra.com

# Mapbox GL access token (Leaflet is used automatically if WebGL is unavailable)
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_mapbox_token

# External Content Gateway URL for Blog
NEXT_PUBLIC_BLOG_API_URL=https://your-blog-gateway-url

# Support email rendered on marketing & legal pages
NEXT_PUBLIC_FLENTRA_SUPPORT_EMAIL=support@flentra.com
```

> **Important:** Because all variables above are prefixed with `NEXT_PUBLIC_`, Next.js inlines them at **`next build` time**. Changing them at container runtime has **no effect**; they must be passed as Docker `--build-arg` values during image builds.

### Local Setup & Scripts
- **Prerequisites:** Node.js `22` (matches Docker; minimum `18.17+`) and `npm`.
- **Install & Run:**
  ```bash
  npm install          # Installs deps, runs `patch-package` (postinstall) and configures `.githooks` (prepare)
  npm run dev          # Starts Next.js dev server at http://localhost:3000
  ```

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Local Next.js development server |
| `npm run build` | Production standalone build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint 9 (`eslint-config-next`) |
| `npm run format` / `check-format` | Format / verify formatting with Prettier + Tailwind plugin |
| `npm run test` | Run Vitest suite (`vitest run`) |
| `npm run storybook` / `build-storybook` | Run / build Storybook 10 |
| `npm run check-injection` | Manually run pre-commit security injection scanner |
| `npx tsc --noEmit` | Full TypeScript type-check (run manually/in CI; skipped during `next build`) |

---

## 11. Docker, CI/CD & VPS Deployment

### Multi-Stage Dockerfiles (`Dockerfile`, `Dockerfile.staging`, `Dockerfile.production`)
1. **`deps` (`node:22-slim`):** Copies `package*.json` and `patches/`, runs `npm install --no-audit --no-fund`.
2. **`builder` (`node:22-slim`):** Injects all five `NEXT_PUBLIC_*` build args, allocates `NODE_OPTIONS="--max-old-space-size=4096"`, applies `patch-package`, strips accidental UTF-8 non-breaking spaces (`\xc2\xa0`) from `.ts/.tsx` files, and runs `npm run build` (`output: "standalone"`).
3. **`runner` (`node:22-slim`):** Creates non-root `nextjs` user (UID `1001`), copies `public/`, `.next/standalone/`, `.next/static/`, and `.next/cache/`, exposes port `3000`, and runs `CMD ["node", "server.js"]`.

### GitHub Actions Pipelines (`.github/workflows/`)
- Pushing to `dev/dev`, `staging`, or `main` triggers the corresponding workflow:
  1. Builds `linux/amd64` Docker image with BuildKit GHA caching and pushes to GHCR.
  2. Generates a **digest-pinned** `docker-compose.<SERVICE_NAME>.override.yml` file.
  3. SCPs the override file to `/home/dockeradmin/flentra/frontend/.deploy` on the VPS.
  4. SSHs into the VPS to pull and reload via `docker compose up -d --wait`.
- **Required GitHub Environment Secrets:**
  - VPS access: `SSH_HOST_VPS`, `SSH_USER_VPS`, `SSH_KEY_VPS`.
  - Build args (unprefixed for `dev`, `_STAGING` for staging, `_PROD` for production): `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, `NEXT_PUBLIC_FLENTRA_SUPPORT_EMAIL`, `NEXT_PUBLIC_BLOG_API_URL`.

### PM2 Alternative (`ecosystem.config.cjs`)
For non-Docker server deployments, `ecosystem.config.cjs` reads `.env` and runs the standalone `server.js` under PM2 (`name: "maritrack"`, `PORT: 3000`).

---

## 12. Security Controls, Dependency Patches & Testing

### Pre-Commit Malware / Injection Scanner
- **Files:** `.githooks/pre-commit`, `scripts/check-injection.mjs` (auto-enabled by `npm run prepare`).
- **What it blocks:** Scans every staged file for obfuscated payloads, crypto-miner/RPC loaders, excessive whitespace padding, and **strictly forbids** `child_process`, `eval`/`new Function`, network calls, or oversized (`>500B`) payloads in config files (`postcss.config.mjs`, `next.config.ts`, `tailwind.config.ts`, `eslint.config.mjs`).
- **Background:** Introduced to prevent supply-chain/editor injection attacks targeting `postcss.config.mjs`. Do not disable `.githooks`.

### Dependency Patches (`patches/`)
- **`patches/recharts+3.10.1.patch`**: Patches `recharts`'s internal store (`es6/state/store.js` and `lib/state/store.js`) to import `combineReducers` from `redux` rather than `@reduxjs/toolkit` to prevent bundling/runtime failures under Next.js 16.
- Applied automatically via `"postinstall": "patch-package"` and inside the Docker builder stage.

### Testing Setup (`vitest.config.ts`)
- Unit & component tests run in `jsdom` with `@testing-library/react` (`shared/ui/*.test.tsx`).
- Storybook interaction/accessibility tests are integrated via `@storybook/addon-vitest` + headless Playwright Chromium.

---

## 13. Known Gotchas, Technical Debt & Incoming Team Checklist

### Critical Gotchas to Preserve
1. **Never bypass the 3-layer API stack:** Always use `apiClient` → `withSafeAction` → `useServerAction*` / `createResourceHooks`.
2. **Preserve `middleware.ts` gate order:** Email verification → `RETAILER_ADMIN` default-password change → Onboarding (with invited-staff skip) → Business-only → Retailer restriction → `roleAccessMap`.
3. **Keep `appRole` derivation aligned:** `middleware.ts` derives `appRole` from `businessRole ? "BUSINESS" : "PARENT"`, whereas `AuthProvider.tsx` checks `userPayload?.businessId ? "BUSINESS" : "PARENT"`. Ensure backend JWTs always populate both `businessId` and `businessRole` together for business accounts, or unify both checks to the exact same predicate.
4. **Restrictions replace semantics:** Always pass the full list + `organizationName` to `PUT /mdm-sync/{deviceId}/restrictions`; never re-merge with existing server values.
5. **Reassignment ID:** Always use `currentDeviceAssignmentId`, not `deviceAssignmentId`.
6. **Node 22 + Cloudflare TLS:** Keep `maxVersion: "TLSv1.2"` and `keepAlive: true` on server-side Axios `https.Agent` instances (`shared/lib/api-client.ts`, `app/api/reports/export/route.ts`).

### Technical Debt & Cleanup Opportunities
- **`typescript.ignoreBuildErrors: true` in `next.config.ts`:** Production builds skip TypeScript checks. Add a dedicated `npx tsc --noEmit` CI job and resolve any remaining type errors so this flag can be removed.
- **Recharts patch version alignment:** `package.json` specifies `"recharts": "^3.8.1"` while the patch targets `recharts+3.10.1.patch`. Whenever upgrading `recharts`, verify whether the patch still applies cleanly or is no longer needed.
- **Server-side console logging:** `apiClient` logs request/response metadata; gate or redact verbose logs for production environments.
- **Legacy & prototype artifacts in repo root / stores:**
  - Static HTML design prototypes in root (`flentra-dashboard.html`, `flentra-design.html`, `flentra-login.html`), `scratch.ts`, and `B2B_Demo_Screenshots/` can be archived/removed once no longer needed.
  - `shared/lib/api-client-v1.ts` (legacy client) and `MOCK_DATA` / `useUserStore` in `shared/stores/user.store.ts` are legacy artifacts from early prototyping; audit and prune unused references.
  - Note: Remember to stage and commit the newly refactored files (`views/*`, `features/audit-logs/*`, `features/device/*`, `features/app-control/*`, `features/parents/*`, `README.md`, `HANDOVER.md`, `HANDOVER.pdf`, and deletion of `ORDER_FLOW.md`) on `ios-implementation` when ready.
- **Test coverage:** Unit tests currently cover core `shared/ui/` primitives; expanding Vitest/Playwright coverage to `middleware.ts`, `apiClient` refresh logic, and the newly extracted `use*Page` hooks is recommended.

### Day-1 Incoming Developer Checklist
- [ ] Verify Node.js `22` is installed (`node -v`).
- [ ] Run `npm install` and confirm `.githooks/pre-commit` is active (`git config core.hooksPath` → `.githooks`).
- [ ] Create `.env` with valid `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, and `NEXT_PUBLIC_BLOG_API_URL`.
- [ ] Run `npm run dev` and verify login across all three personas: **Business Admin**, **Retailer Admin**, and **Parent**.
- [ ] Run `npm run test`, `npm run lint`, and `npx tsc --noEmit` to establish a local baseline.
- [ ] Confirm GitHub Environments (`dev`, `staging`, `production`) and VPS SSH access if responsible for releases.
