/**
 * Shared types. Field names match the backend contract (§6) exactly — no
 * mapping layer. camelCase ISO strings for timestamps, `*Url` suffix for media.
 *
 * Phase 1 only needs the admin identity + auth-flow shapes. Dispute / user /
 * shop / audit / Message types land in their respective phases.
 */

export type AdminRole = "admin" | "super_admin";
export type AdminStatus = "active" | "suspended";

/** Shape returned by GET /admin/auth/me → `{ admin }`. */
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  totpEnabled: boolean;
  status: AdminStatus;
}

/* ---------------- Auth flow (§6.1) ---------------- */

export type LoginNext = "2fa_setup" | "2fa_verify";

/** First-ever login → must set up TOTP. */
export interface LoginSetupResult {
  ok: true;
  next: "2fa_setup";
  setupToken: string;
}

/** Returning login → must verify TOTP / backup code. */
export interface LoginVerifyResult {
  ok: true;
  next: "2fa_verify";
  loginChallenge: string;
}

export type LoginResult = LoginSetupResult | LoginVerifyResult;

/** GET /admin/auth/2fa/setup */
export interface TwoFactorSetupInfo {
  secret: string;
  qrDataUrl: string;
  otpauth: string;
}

/** POST /admin/auth/2fa/setup */
export interface TwoFactorSetupResult {
  ok: true;
  backupCodes: string[];
}

/** POST /admin/auth/2fa/verify */
export interface TwoFactorVerifyResult {
  ok: true;
  backupCodesRemaining?: number;
}
