# CLAUDE.md — Ahia Admin App

> This document is the single source of truth for building the Ahia Admin App.
> Read this entirely before writing any code.

---

## 0. Local build environment (VERIFIED FACTS — read before §17)

These were verified by inspecting the actual filesystem on 2026-06-06. They override any
contradicting assumption elsewhere in this doc. Trust these over §17's "ask for repo access".

### 0.1 The user app MAY be local at `../ahia` — but treat it as ephemeral

As of 2026-06-06 a copy of the user app sat at **`../ahia`** (sibling of this repo), and the
verified API facts in §0.3 were read from it. **The owner may delete `../ahia` at any time**, so
do NOT depend on it. The canonical source remains the GitHub repo in §17 — **§17's instruction
to ask the project owner for access is correct**; follow it whenever `../ahia` is absent.

Practical rule: if `../ahia` exists, copy from it (faster, and it matches what's deployed). The
**right move early in the build is to copy the §17 files into THIS repo while `../ahia` is still
present**, so the build never depends on a folder that might disappear. If it's gone, ask the owner.

`../ahia` (when present) also has two reference docs worth reading: `ADMIN_API_REFERENCE.md`
(canonical backend contract, ~513 lines) and `ADMIN_FRONTEND_BUILD_PLAN.md` (the plan THIS doc
was derived from, ~905 lines). Alias in both repos is `@/* → ./src/*`.

### 0.2 Naming / existence corrections to §17

- `LogoMark.tsx` does **not** exist — the brand mark is **`../ahia/src/components/Logo.tsx`**.
- `format.ts` exports **only `formatNaira` and `formatRelativeTime`** — there is **NO `formatDate`**.
  Add a `formatDate` helper in this app if queue/audit date columns need one.
- Form primitives: shadcn lowercase `ui/input.tsx` + `ui/textarea.tsx`, PLUS top-level wrappers
  `Input.tsx`, `Textarea.tsx`, `PasswordInput.tsx` (PasswordInput is top-level only, not in `ui/`).
- `../ahia/src/components/ui/` has: `alert-dialog, button, dropdown-menu, input, textarea, tooltip`.

### 0.3 Exact APIs of the files being copied (snapshot from `../ahia` on 2026-06-06)

> These were read from `../ahia` and are a point-in-time snapshot. If `../ahia` is gone and the
> GitHub source has since changed, re-verify against the actual file you copy.

- **`lib/api.ts`** exports: `ApiError` (interface), `extractApiError(err)`, `isUnauthorized(err)`,
  `getApi()` (async — server, forwards cookies), `apiClient()` (sync — client). `installAuthInterceptor`
  lives in **`lib/authInterceptor.ts`**, not api.ts. (Admin app is client-only auth → use `apiClient()`.)
- **`store/authStore.ts`**: `useAuthStore` → `{ user, isAuthed, authReady, activeRole, setUser, signOut }`,
  persists `{ isAuthed, activeRole }`. `StoreHydrator` GETs `/auth/me` → `{ user }`.
  → Admin mirror: `useAdminAuthStore` → `{ admin, isAuthed, authReady, setAdmin, signOut }`,
  `AdminStoreHydrator` GETs `/admin/auth/me` → `{ admin }`.
- **`store/toastStore.ts`**: `toast.{success,error,info,confirm,fromApiError}`, `useToastStore`.
  Variants are only `success|error|info`; `confirm` = same as info but center placement.
- **`components/Typography.tsx`**: has all §4.3 variants; supports `as` prop + `variantToElement` map.
- **`components/ui/button.tsx`** variants: `default | cta | outline | ghost | destructive` (+ sizes).
  `cta` = orange accent → use it for the single primary CTA per page (§4.2).
- **`components/chat/{MessageBubble,ImageMessageCard}.tsx`** import `@/types` `TextMessage` &
  `ImageMessage` — define those in `types/index.ts` when copying them.

### 0.4 Current state of THIS repo

- Fresh Create Next App. Deps from §2 already installed; **Next is 16.2.7** (plan said 16.2.6 — accept the drift).
- `dev` script already `-p 3001`. `@/*` alias already configured.
- `src/app/globals.css` is still the **default CNA stub (~26 lines)** — MUST copy `../ahia/src/app/globals.css`.
- Copy `../ahia/components.json` too (shadcn style `radix-nova`, baseColor `neutral`) so future
  `npx shadcn add` matches the user app.
- **This file is `claude.md` (lowercase), untracked, the only copy.** Windows FS is case-insensitive,
  so it IS the `CLAUDE.md` the harness loads as project instructions. Edit this file to update them.

### 0.5 What I (the agent) cannot do — operator/human tasks

§14 runbooks are the human's: Render bootstrap env vars, Vercel project + env vars, scanning the 2FA
QR in an authenticator, running live smoke tests. I build the frontend; the owner runs it on staging.

---

When stuck on anything not covered here, ping the frontend project owner (the human who handed you this doc). Do NOT ping the backend team directly — backend has shipped their half; the contract is locked below. If the contract genuinely seems wrong, raise it with the frontend lead and we'll go to backend on your behalf.

---

## 1. What this codebase is

The **Ahia Admin App** — a separate Next.js 16 app. It is **distinct from the Ahia User App** (the buyer/seller marketplace). Different repo, different Vercel project, different cookie, different JWT secret.

**Deployed domain is TBD** — the eventual production domain (likely `admin.ahia.ng` once registered) is not yet decided. Until then, deploy to whatever Vercel-assigned URL you get and send it to the project owner so backend can add it to the CORS allowlist.

**Local dev runs on port 3001** (user app already uses 3000). Backend's CORS allowlist includes `http://localhost:3001`. Always run the dev server with `npm run dev` — the `-p 3001` flag is baked into the script.

Built for **Ahia staff only** — never customers. Founder is the first admin (super-admin role); ~1–5 admins over the first year. Admins resolve disputes, moderate users/shops, and manage other admins.

### What it lets admins do

- Sign in with email + password + TOTP 2FA (backup codes for lost devices)
- Resolve disputes — see queue, read scoped chat history, post in chat as "Ahia Support", click Refund or Release with mandatory note
- Moderate users + shops — search, view detail, suspend with reason, restore
- Manage other admins (super-admin only) — invite, suspend, change role, reset 2FA
- See audit log of every admin action (own actions for regular admins; everyone's actions for super-admin)

### Critical principles (NEVER violate)

**Privacy:** admins can only read buyer-seller chats when an OPEN or REVIEWING dispute exists on that conversation. Backend enforces this via SQL join — **never request chat history outside the dispute review flow.** No `GET /admin/conversations/:id/messages` endpoint exists. Always scope through the dispute id.

**Security:** admin auth is stricter than user auth. 12-hour sessions (not 7 days), DB-backed (revocable instantly), mandatory TOTP 2FA, no SMS fallback, separate cookie name (`ahia_admin_session`), separate JWT secret. Never weaken any of this.

**Audit:** every meaningful admin action writes to the audit log. Never bypass. The log is what makes the admin role trustworthy.

---

## 2. Tech stack — LOCKED

| Layer        | Choice                                      | Notes                                                                                            |
| ------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Framework    | **Next.js 16.2.6** (App Router)             | Pinned exact version — match user app.                                                           |
| Language     | TypeScript (strict)                         | No JavaScript files.                                                                             |
| Styling      | Tailwind CSS v4                             | CSS-first config via `@theme` in globals.css.                                                    |
| Components   | shadcn/ui                                   | Copy-paste primitives from user app's `src/components/ui/`. Do NOT modify shadcn files directly. |
| Icons        | lucide-react                                | Tree-shaken; import individual icons. No `import * as Icons`.                                    |
| State        | Zustand                                     | No React Query, no Jotai, no Redux.                                                              |
| HTTP         | Axios                                       | With `withCredentials: true`.                                                                    |
| Real-time    | socket.io-client                            | Lazy-loaded via dynamic import (same pattern as user app).                                       |
| Fonts        | Plus Jakarta Sans + Inter + Geist Mono      | Via `next/font/google`.                                                                          |
| Forms        | No `<form>` element                         | Use `onChange` + `onClick` handlers (same rule as user app).                                     |
| 2FA QR       | Backend returns `data:image/png;base64` URL | Render with `<img src={qrDataUrl}/>`. No QR library needed.                                      |
| Hosting      | Vercel                                      | Project name: `ahia-admin`.                                                                      |
| Backend host | `https://ahia-backend-4bio.onrender.com`    | Same backend; new `/admin/*` namespace.                                                          |

### Initial `package.json`

Local dev runs on **port 3001** (user app is on 3000 — keep them on different ports so both can run side-by-side). Backend's CORS allowlist will include `http://localhost:3001`.

```json
{
  "scripts": {
    "dev": "next dev -p 3001",
    "build": "next build",
    "start": "next start -p 3001",
    "lint": "eslint"
  },
  "dependencies": {
    "axios": "^1.x",
    "class-variance-authority": "^0.7.x",
    "clsx": "^2.x",
    "lucide-react": "^1.x",
    "next": "16.2.6",
    "radix-ui": "^1.4.x",
    "react": "^19.x",
    "react-dom": "^19.x",
    "socket.io-client": "^4.x",
    "tailwind-merge": "^3.x",
    "tw-animate-css": "^1.x",
    "zustand": "^5.x"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "tailwindcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.2.6",
    "typescript": "^5"
  }
}
```

Match versions to the user app exactly where possible. Saves a class of "works there, breaks here" bugs.

---

## 3. Project folder structure

```
ahia-admin/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 root layout — fonts, theme bootstrap, Toaster, TooltipProvider
│   │   ├── globals.css                copied from user app verbatim
│   │   ├── (auth)/                    public auth routes
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   ├── page.tsx
│   │   │   │   └── _components/LoginForm.tsx
│   │   │   ├── 2fa-setup/
│   │   │   │   ├── page.tsx
│   │   │   │   └── _components/TwoFactorSetup.tsx
│   │   │   └── 2fa-verify/
│   │   │       ├── page.tsx
│   │   │       └── _components/TwoFactorVerify.tsx
│   │   ├── (app)/                     authed admin shell
│   │   │   ├── layout.tsx             sidebar + top bar + AdminGate
│   │   │   ├── page.tsx               dashboard (redirects to /disputes for now)
│   │   │   ├── disputes/
│   │   │   │   ├── page.tsx           queue
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── page.tsx       thin server shell
│   │   │   │   │   └── _components/
│   │   │   │   │       ├── DisputeDetailLoader.tsx
│   │   │   │   │       ├── ChatHistoryView.tsx
│   │   │   │   │       ├── AdminMessageComposer.tsx
│   │   │   │   │       └── ResolveDisputePanel.tsx
│   │   │   ├── users/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── shops/
│   │   │   ├── admins/                super-admin only — hidden from nav otherwise
│   │   │   ├── audit/
│   │   │   └── settings/              change password, 2FA reset, backup codes left
│   │   └── account-suspended/         own session revoked
│   ├── components/
│   │   ├── ui/                        shadcn primitives — copy from user app
│   │   ├── Typography.tsx
│   │   ├── Toaster.tsx
│   │   ├── PageLoader.tsx
│   │   ├── LogoMark.tsx
│   │   ├── AdminGate.tsx              client-side auth gate (analog of user app's AuthGate)
│   │   ├── AdminStoreHydrator.tsx     seeds adminAuthStore on first mount
│   │   ├── AdminShell.tsx             sidebar + top bar wrapper
│   │   ├── SidebarNav.tsx
│   │   ├── TopBar.tsx
│   │   ├── StatusPill.tsx
│   │   ├── ConfirmDialog.tsx          destructive-action confirm wrapper
│   │   ├── PaginatedTable.tsx         generic cursor-paginated table
│   │   └── FilterBar.tsx
│   ├── lib/
│   │   ├── api.ts                     apiClient(), extractApiError, normalizers
│   │   ├── socket.ts                  getSocket() — dynamic import
│   │   ├── authInterceptor.ts         global 401/403 handler
│   │   ├── format.ts                  formatNaira, formatDate, formatRelativeTime
│   │   ├── utils.ts                   cn() helper
│   │   └── services/
│   │       ├── auth.ts                login, 2FA setup/verify, logout, me, change-password
│   │       ├── disputes.ts            list, get, postMessage, resolve
│   │       ├── users.ts
│   │       ├── shops.ts
│   │       ├── admins.ts
│   │       └── audit.ts
│   ├── store/
│   │   ├── adminAuthStore.ts
│   │   ├── toastStore.ts              copy from user app verbatim
│   │   └── disputeWatchStore.ts       tracks current admin:watch conversationId
│   ├── hooks/
│   │   ├── useAdminSocket.ts          subscribes to admin events
│   │   └── useDisputeRealtime.ts      manages admin:watch + message:new
│   └── types/
│       └── index.ts                   AdminUser, Dispute, AuditEntry, etc.
├── public/
├── next.config.ts
├── .gitignore
├── .browserslistrc                    same as user app (last 2 Chrome/Safari/iOS/etc.)
├── package.json
└── tsconfig.json
```

### Component rules (same as user app)

1. **No component file exceeds 150 lines.** Split if it grows beyond this.
2. **File collocation** — components live in `_components/` next to their page. Only components used in 2+ pages go in the top-level `components/` folder.
3. **One responsibility per component.**
4. **No inline logic in JSX.** Extract handlers and derived values above the return.
5. **TypeScript interfaces for all props.** No `any`.
6. **No unnamed exports.** Every component is a named export.
7. **Never use `<form>`.** Use `onClick` / `onChange` handlers.

---

## 4. Design system

Same as user app. Copy `src/app/globals.css` verbatim — all design tokens, dark mode, animations.

### 4.1 Colors (live OKLCH from user app `globals.css`)

**Light mode (`:root`):**

```css
--background: oklch(0.985 0.003 247.86);
--foreground: oklch(0.21 0.034 264.665);
--card: oklch(1 0 0);
--card-foreground: oklch(0.21 0.034 264.665);
--popover: oklch(1 0 0);
--popover-foreground: oklch(0.21 0.034 264.665);
--primary: oklch(0.49 0.115 152); /* Deep Green — trust, brand */
--primary-foreground: oklch(0.985 0 0);
--secondary: oklch(0.961 0.005 264);
--secondary-foreground: oklch(0.21 0.034 264.665);
--muted: oklch(0.961 0.005 264);
--muted-foreground: oklch(0.551 0.027 264.364);
--accent: oklch(0.705 0.187 47.6); /* Warm Orange — CTAs */
--accent-foreground: oklch(0.985 0 0);
--success: oklch(0.723 0.219 149.579);
--success-foreground: oklch(0.985 0 0);
--warning: oklch(0.769 0.188 70.08);
--warning-foreground: oklch(0.21 0.034 264.665);
--destructive: oklch(0.637 0.237 25.331); /* Red — irreversible actions */
--border: oklch(0.928 0.006 264.531);
--input: oklch(0.928 0.006 264.531);
--ring: oklch(0.49 0.115 152);
--radius: 0.75rem;
```

**Dark mode (`html.dark`):** all tokens flip — copy the full block from user app. Don't hand-roll.

### 4.2 Visual rules

- **Border radius:** Default `rounded-xl` (12px) to `rounded-2xl` (16px) on cards. Buttons: `rounded-full` for CTAs, `rounded-md` for table actions.
- **Shadows:** Subtle. `shadow-sm` for cards, `shadow-md` on hover. Never heavier than `shadow-lg`.
- **Borders:** `border-border` for card edges. Avoid heavy borders.
- **Primary (green)** = trust signals: "Resolved", "Active", verified badges, primary navigation active state.
- **Accent (orange)** = primary actions: "Resolve dispute", "Sign in", main CTA buttons. **One primary CTA per page.** All other actions are outline or ghost variants.
- **Destructive (red)** = irreversible actions: "Suspend user", "Refund buyer", "Reset admin's 2FA". Always behind an `AlertDialog` confirmation.
- **Success (green-cyan)** = positive outcomes: "Released to seller", restore confirmations.
- **Warning (amber)** = "Pending review", "About to expire" states.

### 4.3 Typography

Copy `src/components/Typography.tsx` verbatim from user app. Same fonts, same variants. **Never use raw `<h1>`, `<p>`, `<span>`** — always `<Typography variant="...">`.

**Font setup** in `src/app/layout.tsx`:

```ts
import { Plus_Jakarta_Sans, Inter, Geist_Mono } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});
const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});
```

**Variants** (locked; do not invent new ones):

| Variant                 | Use for                                             | Spec                                    |
| ----------------------- | --------------------------------------------------- | --------------------------------------- |
| `display-md`            | Auth screens main heading ("Sign in")               | Plus Jakarta 44px desktop, bold         |
| `heading-h1`            | Page title ("Disputes", "Audit log")                | Plus Jakarta 36px desktop, bold         |
| `heading-h2`            | Section title within a page                         | Plus Jakarta 28px desktop, semibold     |
| `heading-h3`            | Card title, dialog title                            | Plus Jakarta 22px desktop, semibold     |
| `heading-h4`            | Sub-section, table-section heading                  | Plus Jakarta 18px desktop, semibold     |
| `body-md`               | **Default body text**                               | Inter 15/16px                           |
| `body-sm`               | Secondary body, dialog descriptions                 | Inter 13/14px                           |
| `label-lg`              | Form labels, prominent labels                       | Inter 15px medium                       |
| `label-md`              | Button text, table cell labels                      | Inter 13px medium                       |
| `label-sm`              | Tiny labels, pill text                              | Inter 11px semibold, slight tracking    |
| `caption`               | Timestamps, helper text, secondary info             | Inter 12px                              |
| `overline`              | Status pills ("OPEN", "RESOLVED"), section eyebrows | Inter 11px uppercase bold wide tracking |
| `price-md` / `price-sm` | Naira amounts, IDs, references                      | Geist Mono tabular nums                 |

### 4.4 Spacing & layout

- Use Tailwind's `gap-`, `space-y-`, `p-`, `m-` scale. Don't invent custom pixel values.
- Cards: `p-5` desktop, `p-4` mobile.
- Page horizontal padding: `px-4 sm:px-6 lg:px-8`.
- Max content width: `max-w-7xl mx-auto`.
- Sidebar nav: `w-64` (256px) desktop, drawer on mobile.

### 4.5 Dark mode (default to dark for admin)

Same `html.dark` class toggle as user app. Inline theme bootstrap script in `<head>`:

```ts
const themeBootstrap = `(function(){try{var t=localStorage.getItem('theme');if(!t){t='dark';}if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;
```

Note: admin app defaults to **dark mode** (admins look at screens 8 hours). Toggle still available.

---

## 5. Architecture decisions

### 5.1 State management — Zustand only

- `adminAuthStore` — `admin`, `isAuthed`, `authReady`. Mirror user app's `authStore`.
- `toastStore` — copy verbatim from user app. Exports `toast.success`, `toast.error`, `toast.info`, `toast.fromApiError`, `toast.confirm`.
- `disputeWatchStore` — `watchingConversationId: string | null`. Reset on navigation away from a dispute detail page.
- `disputeQueueStore` (optional) — `openCount` for the sidebar badge. Bumped on `dispute:created` socket event.

**No React Query / SWR.** At admin's scale (5 admins, 100 disputes/week), data freshness comes from socket events + manual refetch on action. RQ's cache layer is overkill and complicates auth interception.

### 5.2 Auth pattern — thin server shell + client loader

Same constraints as user app. Cross-origin SSR can't see the backend cookie until both apps share an eTLD+1 (e.g. `admin.ahia.ng` + `api.ahia.ng`). Until that domain is registered:

1. **No SSR auth checks.** Every authed page uses `<AdminGate>` (client-side). Server components only set static metadata and resolve route params.
2. **`<AdminGate>`** reads `adminAuthStore.authReady` + `adminAuthStore.admin`. If `!authReady`, show `PageLoader`. If ready + no admin, `router.replace('/login?next=<path>')`. If ready + admin, render children.
3. **`<AdminStoreHydrator>`** on app mount calls `GET /admin/auth/me`. On 200, seeds `adminAuthStore.admin`. On 401, marks `authReady` but doesn't seed.
4. **`authInterceptor`** — see §11.

### 5.3 Layout shell

```
┌────────────────────────────────────────────────────────────┐
│  TopBar (logo, admin name, role badge, theme toggle, ⏻)    │
├──────────┬─────────────────────────────────────────────────┤
│          │                                                 │
│ Sidebar  │  Main content area                              │
│          │                                                 │
│ Disputes (badge: open count)                                 │
│ Users    │                                                 │
│ Shops    │                                                 │
│ Admins (super only — hidden otherwise)                       │
│ Audit    │                                                 │
│ Settings │                                                 │
└──────────┴─────────────────────────────────────────────────┘
```

- Sidebar collapses to icon-only at `<lg` (`<1024px`). Hamburger drawer at `<md` (`<768px`).
- Each nav item: icon + label + optional badge.
- Active state: accent border on left edge + bold label.
- "Admins" nav item hidden when current admin's role !== `super_admin`.

### 5.4 Error boundaries

Mirror user app's `src/app/error.tsx`. One route-level error boundary at root catches any uncaught render/effect throw. Renders a recovery card with "Try again" + "Back to disputes" actions.

---

## 6. Backend API contract

Backend is shipped. **Base URL:** `https://ahia-backend-4bio.onrender.com`. All admin endpoints under `/admin/*`. All require (unless noted):

- Valid `ahia_admin_session` cookie
- Admin row exists with `status="active"`
- `totpEnabled=true`

Endpoints marked ⭐ require `role=super_admin`. Others allow both `admin` and `super_admin`.

### Error envelope (consistent shape)

Every error response has:

```json
{ "error": { "code": "...", "message": "...", "fields?": {...}, "requestId?": "..." } }
```

`requestId` lands on 5xx (and as `X-Request-Id` response header on every response). Surface it on error toasts.

### 6.1 Authentication (7 endpoints)

#### `POST /admin/auth/login`

Rate-limited: 5 failed attempts per (email + IP) per 15 min.

```
Request:  { email, password }
First-ever login:   200 { ok: true, next: "2fa_setup",  setupToken: "<jwt 10m>" }
Returning login:    200 { ok: true, next: "2fa_verify", loginChallenge: "<jwt 5m>" }
Errors: 401 invalid_credentials | 403 account_suspended | 429 too_many_attempts
```

#### `GET /admin/auth/2fa/setup`

Returns QR + secret for the authenticator app. Auth: `Authorization: Bearer <setupToken>` (or `?token=...`).

```
200 { secret, qrDataUrl, otpauth }
```

#### `POST /admin/auth/2fa/setup`

Verify TOTP + receive backup codes + session cookie set.

```
Request:  { setupToken, totpCode }
200 { ok: true, backupCodes: [10 codes, ONE-TIME view] }   // session cookie also set
```

#### `POST /admin/auth/2fa/verify`

For returning logins and backup-code recovery.

```
TOTP path:    { loginChallenge, totpCode }
Backup path:  { loginChallenge, backupCode }
200 { ok: true, backupCodesRemaining? }
```

#### `POST /admin/auth/logout`

Always 204. Idempotent. Revokes current session.

#### `GET /admin/auth/me`

```
200 { admin: { id, email, name, role, totpEnabled, status } }
```

#### `POST /admin/auth/change-password`

Strict policy: ≥12 chars + ≥1 digit + ≥1 symbol.

```
Request:  { currentPassword, newPassword }
200 { ok: true }    // also re-issues caller's session
Side-effect: revokes ALL OTHER sessions for this admin (revoked_reason: "manual")
```

### 6.2 Disputes (4 endpoints)

#### `GET /admin/disputes`

Paginated queue.

```
Query:
  cursor? (UUID, omit for page 1)
  limit? (1-50, default 20)
  status? (open | reviewing | resolved | all, default open — includes BOTH open AND reviewing)
  sort? (oldest | newest | amount_desc | amount_asc, default oldest)

Response:
{
  "items": [{
    "id": "uuid",
    "status": "open" | "reviewing" | "resolved",
    "reason": "...",
    "evidenceUrls": ["https://res.cloudinary.com/..."],
    "raisedAt": "ISO",
    "ageHours": 50,
    "amount": 16000,
    "line": { "id", "name", "quantity", "unitPrice", "product": { "id", "name", "cover" } | null },
    "invoiceId", "conversationId",
    "buyer": { "id", "name", "email", "avatarUrl" },
    "seller": { "id", "name", "email", "avatarUrl" },
    "raisedBy": { "id", "name", "email" }
  }],
  "nextCursor": "uuid" | null
}
```

#### `GET /admin/disputes/:id`

Full detail + scoped chat history.

Writes audit entry: `read_dispute_messages`.

```
200 {
  "dispute": {
    "id", "status", "reason", "evidenceUrls",
    "raisedAt", "resolvedAt",
    "resolution": "refunded_to_buyer" | "released_to_seller" | null,
    "resolutionNote", "resolvedByAdmin": { "id", "name" } | null,
    "amount"
  },
  "line": { ... },
  "invoice": { "id", "conversationId", "totalAmount", "status", "paystackRef", "lines": [...] },
  "buyer": {...}, "seller": {...}, "raisedBy": {...},
  "messages": [/* full conversation, see Message shape in §6.5 */],
  "counts": { "previousDisputesByBuyer", "previousDisputesBySeller" }
}
```

#### `POST /admin/disputes/:id/messages` — `multipart/form-data`

Post a message into the buyer-seller chat as "Ahia Support". Allowed only when dispute is `open` or `reviewing`.

```
Body: content? (≤4000 text) AND/OR image_file? (≤10MB image only)
```

**First admin post auto-injects a system message FIRST:**

> "Ahia Support joined this conversation to help resolve the dispute."

Both messages broadcast to buyer + seller via existing `message:new` socket event.

```
Response: { "message": { ... see Message shape ... } }
Errors: 400 empty_message | VALIDATION_FAILED | 403 dispute_resolved | 404 NOT_FOUND | 413 FILE_TOO_LARGE
```

#### `POST /admin/disputes/:id/resolve`

Two-button resolve.

```
Request: { resolution: "refunded" | "released", note (≥20, ≤2000 chars) }
Maps:    refunded → refunded_to_buyer; released → released_to_seller

Side effects (all atomic on success):
  1. Race guard in DB tx
  2. Dispute → resolved + note + admin attribution
  3. Invoice line → refunded or released
  4. Money moves (Paystack refund OR seller balance credit)
  5. Invoice status recomputed
  6. invoice:line_refunded or invoice:line_released socket event to both parties
  7. Notifications via disputeResolved renderer
  8. Audit entry: resolve_dispute with note + resolution in metadata

Response: { "dispute": { ... resolved state ... } }
Errors:
  - 400 note_too_short
  - 409 dispute_already_resolved  ← key code: race-lost or auto-resolved meanwhile
  - 403 forbidden
```

### 6.3 Users moderation (4 endpoints)

#### `GET /admin/users`

`q? (email + name)`, `status? (active | suspended | all)`, `cursor?`, `limit?`.

```
Response: { items: [...], nextCursor }

Item shape:
{ id, name, email, role, avatarUrl, status, suspendedAt, suspendedReason, createdAt,
  shops: [{ id, name, handle, isActive, adminSuspended: bool }] }
```

#### `GET /admin/users/:id`

```
Response: {
  user: {
    id, name, email, role, avatarUrl,
    status, suspendedAt, suspendedReason, suspendedById,
    owedBalance, allowsColdDMs,
    createdAt, updatedAt,
    shops: [...],
    counts: { buyerConversations, sellerConversations, disputesRaised, invoicesAsBuyer, invoicesAsSeller, shops }
  }
}
```

#### `POST /admin/users/:id/suspend`

```
Body: { reason (≥20, ≤2000 chars) }

Cascade:
  - users.status = "suspended" + suspendedAt + reason + suspendedById
  - All non-demolished shops → adminSuspendedAt = now (timestamp-matched for restore safety)
  - Next authed request → 403 account_suspended
  - Login also rejects
  - Audit: suspend_user

Errors: 404 | 409 already_suspended
```

#### `POST /admin/users/:id/restore`

```
Body: { reason }
- Clears user suspension fields
- Lifts only shop suspensions matching prior cascade timestamp (independent admin shop-actions survive)
- Audit: restore_user

Errors: 404 | 409 not_suspended
```

### 6.4 Shops moderation (4 endpoints)

#### `GET /admin/shops`

`q? (handle + name)`, `status? (active | deactivated | demolished | all)`, `cursor?`, `limit?`.

#### `GET /admin/shops/:id`

Detail + `counts: { products, followers, discoverPosts, stories }`.

#### `POST /admin/shops/:id/deactivate`

```
Body: { reason }
Errors: 404 | 410 shop_gone (already demolished) | 409 already_deactivated
Audit: deactivate_shop
```

#### `POST /admin/shops/:id/restore`

```
Body: { reason }
Errors: 404 | 410 shop_gone | 409 not_deactivated
Audit: restore_shop
```

### 6.5 Admin management ⭐ super-admin only (7 endpoints)

#### ⭐ `GET /admin/admins`

`q?`, `role? (admin | super_admin | all)`, `status?`, `cursor?`, `limit?`.

```
Item: { id, email, name, role, status, totpEnabled, suspendedAt, suspendedReason,
        suspendedById, lastLoginAt, createdAt }
```

#### ⭐ `GET /admin/admins/:id`

Full detail.

#### ⭐ `POST /admin/admins` — invite

```
Body: {
  email,
  name,
  role: "admin" | "super_admin",
  initialPassword (≥6 chars, temporary)
}
- Backend creates admin with hashed password; totpEnabled=false
- Super-admin shares email + temp password OUT-OF-BAND
- New admin logs in → next: "2fa_setup" → completes 2FA
- After login, new admin uses POST /admin/auth/change-password to set strong password (≥12, digit, symbol)

Errors: 409 admin_exists (with fields.email)
```

#### ⭐ `POST /admin/admins/:id/suspend`

```
Body: { reason }
- admin_users.status = suspended + attribution
- All their sessions revoked immediately
- Audit: suspend_admin
Errors: 404 | 409 already_suspended | 409 self_target | 409 last_super_admin
```

#### ⭐ `POST /admin/admins/:id/restore`

Body: `{ reason }`. Audit: `restore_admin`. Errors: 404 | 409 not_suspended.

#### ⭐ `POST /admin/admins/:id/role`

```
Body: { role: "admin" | "super_admin", reason }
Audit: promote_admin or demote_admin
Errors: 404 | 409 self_target | 409 role_unchanged | 409 last_super_admin
```

#### ⭐ `POST /admin/admins/:id/reset-2fa`

```
Body: { reason }
- Clears totpSecret, sets totpEnabled=false
- Deletes all their backup codes
- Revokes all their sessions
- Next login → forced through 2FA setup again
Audit: reset_admin_2fa
Errors: 404 | 409 totp_not_enabled
```

### 6.6 Audit log (1 endpoint)

#### `GET /admin/audit`

```
Query:
  adminId?  (only super-admin can filter to others; regulars auto-scoped to self)
  action?
  targetType? (admin | dispute | user | shop | auth | session)
  targetId?
  from? (ISO date)
  to? (ISO date)
  cursor?
  limit? (1-100, default 50)

Response: { items: AuditEntry[], nextCursor }

AuditEntry = {
  id, adminId?, admin? { id, name, email, role },
  actor: "<name>" | "system",
  action, targetType, targetId,
  reason?, metadata?, ipAddress?, userAgent?,
  createdAt
}
```

Regular admin passing `adminId` for someone else → silently scoped to self (no error leak). System rows (`adminId: NULL`) are real entries from the auto-resolve cron, surfaced with `actor: "system"`.

### 6.7 Audit action vocabulary (stable; frontend filters rely on these)

| Action                                             | When                                                         |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `login`                                            | Successful admin login (post-2FA)                            |
| `login_failed`                                     | Wrong password / TOTP / suspended account (metadata.reason)  |
| `logout`                                           | POST /admin/auth/logout                                      |
| `change_admin_password`                            | POST /admin/auth/change-password                             |
| `read_dispute_messages`                            | GET /admin/disputes/:id or POST /admin/disputes/:id/messages |
| `resolve_dispute`                                  | Manual resolve (metadata.resolution)                         |
| `auto_resolve_dispute`                             | 14-day cron auto-refund (adminId = NULL)                     |
| `suspend_user` / `restore_user`                    | User actions                                                 |
| `deactivate_shop` / `restore_shop`                 | Shop actions                                                 |
| `create_admin` / `suspend_admin` / `restore_admin` | Admin lifecycle                                              |
| `promote_admin` / `demote_admin`                   | Role changes                                                 |
| `reset_admin_2fa`                                  | TOTP + backup codes wiped                                    |

---

## 7. Message shape (shared with user app)

```ts
interface Message {
  id: string;
  conversationId: string;
  senderId: string | null; // null for system/admin
  senderType: "user" | "system" | "admin"; // ALWAYS present
  senderName?: string; // "Ahia Support" for admin
  type: "text" | "voice" | "image" | "invoice" | "system";
  content: string | null;
  imageUrl?: string; // for image type
  voiceUrl?: string; // for voice type
  voiceDurationMs?: number;
  invoice?: Invoice; // for invoice type
  createdAt: string;
  editedAt: string | null;
  deliveredAt: string | null;
  readAt: string | null;
  reactions: MessageReaction[];
  contextProduct: MessageContextProduct | null;
  storyContext: StoryContext | null;
}
```

**Rendering rules:**

- `senderType === "user"` — existing bubble (right-aligned if buyer; left-aligned if seller)
- `senderType === "system"` — centered grey text, no bubble (existing convention)
- `senderType === "admin"` — distinct bubble: shield icon header + `senderName` + accent-toned bubble background, left-aligned regardless of perspective

Copy the user app's `MessageBubble.tsx` + `ImageMessageCard.tsx` rendering pattern verbatim — already supports the admin variant.

---

## 8. Confirmed backend behavior (NEVER re-ask)

### Dispute lifecycle

- **`reviewing` status is unused at v1** — disputes stay `open` until `resolved`. No claim endpoint. Treat queue as flat list.
- **Conflict on simultaneous resolve:** `409 { error: { code: "dispute_already_resolved", message: "..." } }`. Branch on the code, toast info, refetch the dispute.
- **After resolve:** conversation stays open for buyer + seller. Admin loses write + read access. Admin's posts + system messages stay in chat history forever.
- **14-day auto-resolve race:** if cron resolves while admin is on the page, admin's POST returns `409 dispute_already_resolved`. Same handler pattern.

### Auth + session

- **`403 account_suspended`** fires from `requireAuth` middleware on `/admin/auth/me` and any authed endpoint. Body: `{ error: { code: "account_suspended", message: "<reason>" } }`.
- **Backend does NOT clear the cookie** on suspension. Frontend must call signOut to clean up locally.
- **Last super-admin loses 2FA + backup codes:** DB intervention required (`UPDATE admin_users SET totp_secret = NULL, totp_enabled = false; DELETE FROM admin_backup_codes; DELETE FROM admin_sessions`).
- **Admin sockets DO NOT disconnect on session revoke** — only HTTP requests 401. Acceptable for v1.

### Evidence URLs (dispute creation, user-side)

- Images only, 10MB cap per file, 5 files max
- Public Cloudinary URLs, no TTL/signed URLs at v1 — don't hard-cache; refetch on mount
- PDFs/videos deferred to v1.1

### Notification + socket payload locations

- **`dispute_auto_resolved` notification link** = `/inbox/:conversationId` (buyer) / `/seller/inbox/:conversationId` (seller). Same shape as `dispute_resolved`.
- **`auto: true` on `invoice:line_refunded`** is top-level on event payload:
  ```json
  { lineId, invoiceId, conversationId, resolution: "refunded", invoiceStatus: "refunded", disputeId, auto: true }
  ```
  For admin-resolved refunds, `auto` is absent.
- **`senderType` always present on messages** — defaults to `"user"` if backend returns nothing (historical rows).

---

## 9. Socket events

### Connect

```ts
// src/lib/socket.ts — lazy-load same as user app
import type { Socket } from "socket.io-client";

let instance: Socket | null = null;
let connecting: Promise<Socket> | null = null;

export async function getSocket(): Promise<Socket> {
  if (instance) return instance;
  if (connecting) return connecting;
  connecting = (async () => {
    const { io } = await import("socket.io-client");
    const s = io(process.env.NEXT_PUBLIC_API_URL!, {
      withCredentials: true, // sends ahia_admin_session cookie
      autoConnect: true,
      transports: ["websocket"],
    });
    instance = s;
    connecting = null;
    return s;
  })();
  return connecting;
}

export function disconnectSocket(): void {
  if (!instance) return;
  instance.disconnect();
  instance = null;
}
```

Connect on admin sign-in (via a `useAdminSocket` hook mounted in `AdminStoreHydrator`). Disconnect on sign-out.

### Admin-relevant events

#### `dispute:created` (room: `admins`)

Fires when a buyer raises a dispute. Backend broadcasts to all admins.

```json
{ "disputeId", "lineId", "invoiceId", "conversationId", "raisedAt", "amount", "reason" }
```

Frontend: bump `disputeQueueStore.openCount`, toast: "New dispute — <reason>", prepend to visible list on `/disputes`.

#### `admin:watch` / `admin:unwatch` (client → server)

For live three-way chat. Emit on dispute detail mount/unmount.

```ts
// On entering /admin/disputes/[id]
socket.emit("admin:watch", { conversationId });
// Backend joins admin's socket to conversation:<id> room IF an open/reviewing dispute exists.
// Silent no-op otherwise — backend won't error, don't depend on a response.

// On leaving page / dispute resolve / tab close
socket.emit("admin:unwatch", { conversationId });
// Auto-cleanup on disconnect as belt-and-suspenders.
```

After `admin:watch`, admin receives `message:new` for buyer/seller messages, admin's own posts (echo), and the system "Ahia Support joined…" message.

**Critical: dedupe by `message.id`.** Your admin's own posted message arrives twice (HTTP POST response + socket echo). Use `Map<id, message>` or `chatStore.upsertMessage(message)` keyed on id.

#### `message:new` (in watched conversation)

Existing event. Now sometimes carries `senderType: "admin"` for admin-authored messages. Render per §7.

#### `invoice:line_refunded` and `invoice:line_released`

Existing events. Now sometimes carry `auto: true` (top-level) on cron auto-resolve. Optional to render distinctly.

### Admin socket auth

Same Socket.io endpoint as users. Backend tries the user cookie first, falls back to `ahia_admin_session`. On valid admin connection, socket auto-joins the `admins` room.

Don't send user-only events (`heartbeat`, `typing:start`) from admin sockets — ignored.

---

## 10. API integration patterns

### 10.1 `apiClient()` setup

Copy `src/lib/api.ts` from user app, adapt:

```ts
const BASE_URL = process.env.NEXT_PUBLIC_API_URL!; // https://ahia-backend-4bio.onrender.com

let browserInstance: AxiosInstance | null = null;

function getBrowserApi(): AxiosInstance {
  if (browserInstance) return browserInstance;
  browserInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
  });
  installAuthInterceptor(browserInstance);
  return browserInstance;
}

export function apiClient(): AxiosInstance {
  if (typeof window === "undefined") {
    throw new Error("apiClient() called on server — use `getApi()` instead");
  }
  return getBrowserApi();
}
```

Keep `extractApiError` + structured error shape (`ApiError = { code, message, fields?, requestId? }`).

### 10.2 Service function shape

```ts
// src/lib/services/disputes.ts
import { apiClient } from "@/lib/api";
import type { DisputeQueueItem } from "@/types";

interface ListArgs {
  cursor?: string | null;
  limit?: number;
  status?: "open" | "reviewing" | "resolved" | "all";
  sort?: "oldest" | "newest" | "amount_desc" | "amount_asc";
}

export async function listDisputes(args: ListArgs = {}): Promise<{
  items: DisputeQueueItem[];
  nextCursor: string | null;
}> {
  const params: Record<string, string | number> = {};
  if (args.cursor) params.cursor = args.cursor;
  if (args.limit) params.limit = args.limit;
  if (args.status) params.status = args.status;
  if (args.sort) params.sort = args.sort;
  const { data } = await apiClient().get<{
    items: DisputeQueueItem[];
    nextCursor: string | null;
  }>("/admin/disputes", { params });
  return data;
}
```

### 10.3 Cursor pagination pattern

```ts
const [items, setItems] = useState<DisputeQueueItem[]>([]);
const [cursor, setCursor] = useState<string | null>(null);
const [hasMore, setHasMore] = useState(true);
const [loadingMore, setLoadingMore] = useState(false);

async function loadMore() {
  if (!hasMore || loadingMore) return;
  setLoadingMore(true);
  try {
    const page = await listDisputes({ cursor, status, sort });
    setItems((prev) => [...prev, ...page.items]);
    setCursor(page.nextCursor);
    setHasMore(page.nextCursor !== null);
  } catch (err) {
    toast.fromApiError("Couldn't load more", err);
  } finally {
    setLoadingMore(false);
  }
}
```

Reuse for users, shops, admins, audit log.

---

## 11. Error handling rules

| Status                                 | Code                                         | Behavior                                                                                                                     |
| -------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 401 (any authed endpoint except login) | `auth_required`                              | Interceptor: sign out + redirect to `/login?next=<currentPath>`                                                              |
| 403                                    | `account_suspended`                          | Interceptor: sign out + redirect to `/account-suspended?reason=...&ref=...`                                                  |
| 403                                    | `forbidden`                                  | Toast: "You don't have permission to do this." (Hide UI for super-admin features when role !== super_admin to prevent this.) |
| 409                                    | `dispute_already_resolved`                   | Toast info + refetch dispute.                                                                                                |
| 409                                    | `already_suspended` / `not_suspended` / etc. | Branch in catch, show specific toast.                                                                                        |
| 409                                    | `last_super_admin`                           | Specific toast: "Can't suspend/demote the last super-admin. Promote another first."                                          |
| 409                                    | `self_target`                                | Toast: "You can't perform this action on your own account."                                                                  |
| 423                                    | `totp_locked`                                | Show retry-after countdown in 2FA form (15 min).                                                                             |
| 429                                    | `too_many_attempts` (login)                  | Show 15-min countdown + "Try again in N minutes."                                                                            |
| 413                                    | `FILE_TOO_LARGE`                             | Toast: "File too large. Max 10MB."                                                                                           |
| Anything else                          | —                                            | `toast.fromApiError("Couldn't do X", err)` — auto-extracts message + requestId.                                              |

Pattern in catch blocks:

```ts
try {
  await suspendUser(id, { reason });
  toast.success("User suspended", `${user.name} can no longer sign in.`);
} catch (err) {
  const apiErr = extractApiError(err);
  if (apiErr?.code === "already_suspended") {
    toast.info(
      "Already suspended",
      "This user is already in a suspended state.",
    );
    return;
  }
  toast.fromApiError("Couldn't suspend", err);
}
```

Always pass `requestId` on error toasts so support can grep logs.

---

## 12. Component patterns

### 12.1 Page shell pattern

```tsx
// /disputes/page.tsx
export const metadata = { title: "Disputes — Ahia Admin" };

export default function DisputesPage() {
  return (
    <AdminGate>
      <DisputesQueueLoader />
    </AdminGate>
  );
}

// _components/DisputesQueueLoader.tsx
("use client");
export function DisputesQueueLoader() {
  // useEffect fetch, loading state via PageLoader, paginated list
}
```

Thin server shell + client loader. Same as user app's `ChatThreadLoader`.

### 12.2 Loading states

`<PageLoader />` (copy from user app) for full-page loads. Skeleton rows during cursor pagination's "loading more" state. Spinner inside buttons during async actions.

### 12.3 Destructive confirm dialogs

Use `<AlertDialog>` from shadcn (copy from user app). Required reason input INSIDE the dialog where applicable.

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Suspend user</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Suspend {user.name}?</AlertDialogTitle>
      <AlertDialogDescription>
        They won't be able to sign in. Active sessions revoke immediately. Their
        shop will be auto-deactivated. This action is recorded in the audit log.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <Textarea
      label="Reason (required, min 20 chars)"
      value={reason}
      onChange={(e) => setReason(e.target.value)}
    />
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction
        onClick={handleSuspend}
        disabled={reason.trim().length < 20}
        className="bg-destructive text-destructive-foreground"
      >
        Suspend account
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### 12.4 Status pills

```tsx
const VARIANTS = {
  open: "bg-warning/15 text-warning",
  reviewing: "bg-accent/15 text-accent",
  resolved: "bg-success/15 text-success",
  active: "bg-success/15 text-success",
  suspended: "bg-destructive/15 text-destructive",
  deactivated: "bg-muted text-muted-foreground",
};

<span
  className={cn(
    "inline-flex items-center rounded-full px-2 py-0.5",
    VARIANTS[status],
  )}
>
  <Typography variant="overline">{status.toUpperCase()}</Typography>
</span>;
```

### 12.5 Toasts

Use `toast.success`, `toast.error`, `toast.info`, `toast.fromApiError`, `toast.confirm`. `toast.confirm()` is center-screen and only for identity-level events (you suspended yourself, etc.). Everything else is corner placement.

---

## 13. Phase-by-phase build plan

### Phase 1 — Auth shell + layout (1.5 weeks)

**Goal:** admin can sign in with email + password, set up TOTP, see dashboard shell. No content inside yet.

**Pages:**

1. `/login` — email + password. On success, redirect based on `next`:
   - `next: "2fa_setup"` → `/2fa-setup?token=<setupToken>`
   - `next: "2fa_verify"` → `/2fa-verify?challenge=<loginChallenge>`
2. `/2fa-setup?token=...` — QR + manual secret + 6-digit input. On success, show backup codes (10 of them) with copy-all + "I've saved these" checkbox. Only then "Continue to dashboard".
3. `/2fa-verify?challenge=...` — 6-digit input + "Use backup code instead" toggle.
4. `/account-suspended?reason=...&ref=...` — landing page mirror of user app's.
5. `/` (authed) — placeholder "Welcome, <name>" page. Real content in Phase 2.

**Components:** `AdminGate`, `AdminShell`, `SidebarNav`, `TopBar`, `LoginForm`, `TwoFactorSetup`, `TwoFactorVerify`.

**Services:** all of §6.1.

**Smoke test:**

1. Operator sets bootstrap env vars on Render staging (§14.2).
2. Visit staging URL, sign in with bootstrap creds.
3. Get redirected to `/2fa-setup`. Scan QR. Enter code.
4. Save backup codes. Continue.
5. See dashboard shell with admin name in top bar.
6. Click Settings → change password to real strong one.
7. Logout → redirect to `/login`. Cookie cleared.
8. Sign in again — this time `next: "2fa_verify"`. Enter code. Land on dashboard.
9. Try wrong 2FA 5 times → 423 lockout message.

### Phase 2 — Disputes (1.5 weeks)

**Goal:** see queue, open dispute, read chat, post into chat, resolve.

**Pages:**

1. `/disputes` — queue. Filter status/sort/cursor.
2. `/disputes/[id]` — detail. Three regions:
   - **Left:** dispute meta — status pill, reason, evidence URLs as inline images (lightbox on click), buyer + seller cards, amount, dates, "previous disputes" counts.
   - **Middle:** chat history viewer. Render per §7.
   - **Right:** resolve panel — required note textarea (min 20 chars), two buttons: "Refund buyer" (destructive) and "Release to seller" (primary). Each behind confirm dialog with resolution + note preview.
3. Below chat: admin message composer — text input + image picker + send. POST `/admin/disputes/:id/messages`.

**Real-time wiring:** see §9 (`admin:watch` pattern).

**Resolve flow:**

```ts
try {
  await resolveDispute(disputeId, { resolution: "refunded", note });
  toast.success(
    "Dispute resolved",
    `Refunded ₦${formatNaira(amount)} to buyer.`,
  );
  router.replace("/disputes");
} catch (err) {
  const apiErr = extractApiError(err);
  if (apiErr?.code === "dispute_already_resolved") {
    toast.info("This dispute was just resolved — refreshing…");
    refetchDispute();
    return;
  }
  toast.fromApiError("Couldn't resolve", err);
}
```

**Services:** all of §6.2.

**Smoke test:**

1. Raise dispute as buyer (user app).
2. `/disputes` shows it at top.
3. Click → detail loads. Chat visible. Evidence images inline.
4. Post "Can you share a photo of the damage?" → message appears in chat.
5. Seller responds in user app → admin sees the response without refresh (admin:watch).
6. Click "Refund buyer". Enter 30-char note. Confirm. Success toast + redirect to queue.
7. Try resolving same dispute via direct URL → `409 dispute_already_resolved` toast.

### Phase 3 — Users + shops moderation (0.5 week)

**Pages:**

1. `/users` — search + paginated table.
2. `/users/[id]` — detail with stats + shops list + suspend/restore.
3. `/shops` + `/shops/[id]` — same pattern.

**Services:** all of §6.3 + §6.4.

**Smoke test:**

1. Search user → suspend with 30-char reason.
2. In user app (signed in as that user): any authed action 403s, redirects to `/account-suspended` with reason.
3. Their shop shows "Admin suspended" on `/seller`.
4. Admin restores → user can sign in again. Shop reactivates.

### Phase 4 — Admin management (super-admin) + audit log (1 week)

**Pages:**

1. `/admins` — table of all admins (super-admin only; hide nav item otherwise).
2. `/admins/new` — invite form. On success: "Share this link with <name>: `<production-domain>/login` + temp password" (one-time display). Use whatever the live admin app URL is (Vercel-assigned or eventual `admin.ahia.ng`).
3. `/admins/[id]` — detail + actions (suspend, restore, change role, reset 2FA). Each behind confirm dialog.
4. `/audit` — filtered table. Filters: by admin (super-admin only sees this), action type (multi-select), target type, date range. Pagination via cursor. Rows expandable for metadata JSON.
5. `/settings` — change password, view backup codes remaining count, regenerate 2FA option.

**Services:** all of §6.5 + §6.6.

**Smoke test:**

1. Super-admin invites new admin (role: admin). Get temp password.
2. Share login URL + temp password out-of-band. New admin signs in → forced 2FA setup → forced password change.
3. New admin sees only their own actions in `/audit`. No "by admin" filter.
4. Super-admin sees all admins' actions, can filter by `adminId`.
5. Super-admin suspends new admin → their next request 401s, signs out, locked.
6. Super-admin restores → new admin can sign in again.
7. Super-admin promotes new admin to super_admin → audit log entry `promote_admin`.
8. Try suspending the last super-admin → `409 last_super_admin`.

---

## 14. Deployment + operator runbooks

### 14.1 Local dev

```
npm run dev        # serves on http://localhost:3001
```

Port 3001 is hardcoded into the `dev` script (user app uses 3000). Backend's CORS allowlist already accepts `http://localhost:3001`. If you change the port for any reason, tell the project owner so backend can update.

### 14.2 Vercel setup

- Project name: `ahia-admin`
- Repo: `Okpara202/ahia-admin` (fresh GitHub repo)
- Production branch: `main`
- Env vars:
  ```
  NEXT_PUBLIC_API_URL=https://ahia-backend-4bio.onrender.com
  NEXT_PUBLIC_SOCKET_URL=https://ahia-backend-4bio.onrender.com
  ```
- **Domain is TBD.** Deploy to the auto-assigned Vercel URL initially. Send the exact URL + a regex pattern to the project owner after first deploy so backend can add the CORS allowlist entry. Pattern shape: `^https://ahia-admin(-[a-z0-9-]+)?-<vercel-team-handle>\.vercel\.app$` — fill in the team handle after you create the Vercel project.
- When `admin.ahia.ng` (or whatever production domain is chosen) is registered, add it as a custom domain in Vercel and notify project owner to lock backend CORS to it.

### 14.3 First-admin bootstrap (operator runbook)

Backend has shipped the bootstrap mechanism. To create the very first admin:

1. On Render dashboard, add env vars:
   ```
   ADMIN_BOOTSTRAP_EMAIL=founder@ahia.ng
   ADMIN_BOOTSTRAP_PASSWORD=<temporary-strong-password>
   ```
2. Render auto-redeploys in ~2 min.
3. Check Render logs for: `Bootstrap admin created: founder@ahia.ng`.
4. Navigate to `/login`. Enter bootstrap email + password.
5. Get redirected to `/2fa-setup`. Scan QR with Google Authenticator. Enter 6-digit code.
6. **Save the 10 backup codes** in a password manager. Check "I've saved these".
7. Redirect to dashboard.
8. Open `/settings` → "Change password". Set a real strong password.
9. **Remove `ADMIN_BOOTSTRAP_*` env vars from Render.** Bootstrap is idempotent (won't recreate) but env hygiene matters.
10. Sign out and sign back in to confirm flow works.

### 14.4 Subsequent admins

Founder (super-admin) invites them via `/admins/new`:

1. Enter email, name, role (`admin` or `super_admin`), initial password.
2. Backend creates row, returns confirmation.
3. Share login URL + temp password **out-of-band** (Signal, in-person, encrypted email).
4. New admin signs in → forced 2FA setup → forced password change.

No email-based invite at v1 (Resend not wired). Manual sharing is fine for the first 5 admins.

### 14.5 Recovery: last super-admin loses 2FA AND backup codes

DB intervention required. SSH/Neon SQL editor:

```sql
UPDATE admin_users SET totp_secret = NULL, totp_enabled = false
  WHERE id = '<adminId>';
DELETE FROM admin_backup_codes WHERE admin_id = '<adminId>';
DELETE FROM admin_sessions WHERE admin_id = '<adminId>';
```

Admin signs in → goes through 2FA setup again on next login.

---

## 15. Testing approach

Manual smoke tests per phase (above). No automated tests in v1.

**Before promoting Phase N to production:**

1. Run Phase N's smoke test on staging end-to-end.
2. Verify audit log entries land correctly.
3. Verify socket events fire and frontend handles them.
4. Verify destructive actions show confirms.
5. Verify error states render (force a 409 / 423 / 429 if you can).

---

## 16. v2+ (deferred — DO NOT BUILD)

These are explicitly out of v1 scope. Don't expand into them without project owner approval:

- Email notifications (admin-side & resolve emails) — Resend not wired
- Forgot-password flow for admin — needs Resend
- Per-action permission scopes — role-based is enough
- Bulk operations (suspend N users at once)
- Manual SLA configuration UI — 14-day cap is hard-coded
- Admin can see other admins' sessions (forensics) — possible from table, no API yet
- Analytics dashboards (revenue, dispute rate, top sellers)
- Fraud rule engine
- Payout reconciliation UI
- Customer support inbox
- GDPR / NDPR data export + right-to-be-forgotten
- Email-based admin invite link

Operationally deferred:

- **Paystack live mode activation** — still `sk_test_`. Refunds won't move real money until activated.
- Manual session list/revoke endpoint for super-admin
- Push notifications, mobile app

---

## 17. Files to copy from user app

The user app's GitHub repo: `https://github.com/Okpara202/Ahia`. Ask project owner for read access.

**Copy verbatim:**

| File                                                            | Purpose                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------- |
| `src/app/globals.css`                                           | All design tokens, dark mode, animations                   |
| `src/components/Typography.tsx`                                 | Typography component + variants                            |
| `src/components/Toaster.tsx`                                    | Renders toasts                                             |
| `src/components/PageLoader.tsx`                                 | Full-page loading state                                    |
| `src/components/LogoMark.tsx`                                   | Brand mark                                                 |
| `src/components/ui/button.tsx`                                  | shadcn Button (variants: cta, outline, ghost, destructive) |
| `src/components/ui/alert-dialog.tsx`                            | Destructive confirm wrapper                                |
| `src/components/ui/dropdown-menu.tsx`                           | Top-bar account menu                                       |
| `src/components/ui/tooltip.tsx`                                 | + `TooltipProvider` setup                                  |
| `src/components/Input.tsx`, `Textarea.tsx`, `PasswordInput.tsx` | Form primitives                                            |
| `src/store/toastStore.ts`                                       | Toast imperative API                                       |
| `src/lib/utils.ts`                                              | `cn()` helper                                              |
| `src/lib/format.ts`                                             | `formatNaira`, `formatRelativeTime`, etc.                  |
| `src/lib/authSignal.ts`                                         | `markJustAuthed` / `consumeJustAuthed`                     |
| `src/components/chat/MessageBubble.tsx`                         | Already supports senderType: admin                         |
| `src/components/chat/ImageMessageCard.tsx`                      | Already supports senderType: admin                         |

**Adapt (similar shape, admin-specific):**

| User app file                      | Admin equivalent         | Differences                                                                 |
| ---------------------------------- | ------------------------ | --------------------------------------------------------------------------- |
| `src/lib/api.ts`                   | Same name                | Adjust base URL handling (env var same name)                                |
| `src/components/AuthGate.tsx`      | `AdminGate.tsx`          | Reads `adminAuthStore`, redirects to `/login` (not `/help/sign-in-blocked`) |
| `src/components/StoreHydrator.tsx` | `AdminStoreHydrator.tsx` | Hits `GET /admin/auth/me` on mount                                          |
| `src/hooks/useSocket.ts`           | `useAdminSocket.ts`      | Subscribes to admin events only                                             |
| `src/store/authStore.ts`           | `adminAuthStore.ts`      | `admin` instead of `user`                                                   |
| `src/lib/authInterceptor.ts`       | Same name                | Path constants point at admin routes; suspended-page redirect identical     |
| `src/lib/socket.ts`                | Same name                | Lazy-load pattern unchanged                                                 |
| `src/app/error.tsx`                | Same name                | Adjust copy and back-link                                                   |
| `src/app/account-suspended/`       | Same path                | Identical                                                                   |

**Build new (admin-specific):**

- `AdminShell.tsx`, `SidebarNav.tsx`, `TopBar.tsx`
- `StatusPill.tsx`, `ConfirmDialog.tsx`, `PaginatedTable.tsx`, `FilterBar.tsx`
- All page files (`/disputes/page.tsx`, etc.)
- All loaders (`DisputesQueueLoader.tsx`, etc.)
- All admin-specific services in `lib/services/`
- All types in `types/index.ts` (AdminUser, DisputeQueueItem, AuditEntry, etc.)

---

## 18. Key Reminders

- **Never gate auth server-side cross-origin.** No `redirect("/login")` in server components or layouts — SSR can't see backend cookies. Use `<AdminGate>` (client) instead.
- **Match backend field names exactly** in TypeScript types — no mapping layer. Convention: camelCase ISO timestamps (`createdAt`, `updatedAt`), `*Url` suffix for media URLs.
- **Admins are a separate identity** — `admin_users` table, not a role on `users`. Never conflate. Backend enforces; frontend reinforces by never reusing user-app auth stores or cookies.
- **Chat read is dispute-scoped.** Never request chat history outside the dispute review flow. Backend will reject anyway, but don't even try.
- **Dedupe socket-echoed messages by `message.id`.** Admin's own POST response and the conversation-room echo both arrive.
- **Send `requestId` on every error toast** (use `toast.fromApiError` or pass third arg to `toast.error`).
- **Hide super-admin UI when `admin.role !== "super_admin"`.** Backend enforces, but frontend rejection is the better UX (no permission errors).
- **One primary CTA per page.** Orange accent. All other actions are outline or ghost variants.
- **Every destructive action behind an `<AlertDialog>` with a required reason.**
- **Audit log entries are stable** — backend writes them. Don't fake any.
- Next.js 16 `params` is a Promise — always `await params` in page components.
- Use `next/font` for all fonts.
- All TypeScript, no JavaScript files.
- Shadcn/ui components go in `components/ui/`, never modified directly.
- No `<form>` element. Use `onClick` / `onChange` handlers.
- Component files max 150 lines. Split if growing.

---

## 19. When you're stuck

**Ping the project owner (the human who handed you this doc).** Don't ping the backend team directly — they've shipped, the contract is locked above.

**Specifically ping the project owner for:**

- Design questions (colors, layout, micro-interactions)
- "Should I copy this from user app or build new?"
- State management questions
- Component composition decisions
- Routing structure
- Any ambiguity in this doc

**The backend team will ONLY be involved if:**

- An endpoint returns a shape that contradicts this doc → flag to project owner who'll go to backend
- A documented socket event isn't firing on staging → same path
- You get an error code not in §11 → same path

When you raise something to the project owner, include:

- What you're trying to do
- What this doc says (with section reference)
- What's actually happening
- A specific question (not "this doesn't work")

That's the doc. Start with Phase 1 (auth shell). Ship to staging before starting Phase 2.
