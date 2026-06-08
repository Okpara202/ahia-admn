# Backend questions — Ahia Admin

## 1. Is there a third admin role, `moderator`?
Your latest `AdminMeResponse` type listed `role: "moderator" | "admin" | "super_admin"`,
but everywhere else (invite, role-change, the founder docs) only `admin` and
`super_admin` exist. The admin app currently models **`admin | super_admin`** only.

- Is `moderator` a **real v1 role** an account can actually have? Or a leftover/
  future enum value?
- If real: what can a moderator do vs a regular admin, and should the **Invite**
  form + **role-change** action offer it? Right now they don't.

If it's not used in v1, no action — I'll keep two roles and treat any unexpected
value as a regular admin.

## Settings — both answered, now wired ✅ (no action)
- `backupCodesRemaining` on `/admin/auth/me` → shown in Settings (green ≥6 / amber
  3–5 / red ≤2).
- `POST /admin/auth/2fa/regenerate-backup-codes` (password + TOTP) → wired with the
  one-time reveal screen.
- Self-service full 2FA reset → understood as intentionally **not** offered;
  Settings shows "ask a super-admin to reset your 2FA."

## Still open (optional, your call)
- **Custom-line cover images** (`coverUrl` on custom/discount invoice lines).
- **`resolvedBy` on the dispute LIST endpoint** (only on detail today).
- **List totals** — your `total: number | "many"` (cap >500 → "many") shape works
  great for "showing X of many." Ship it whenever; we'll wire it.
- **Self session list/revoke** for Settings — only if you want it; not needed now.
