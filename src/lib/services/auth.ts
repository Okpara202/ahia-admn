import { apiClient } from "@/lib/api";
import type {
  AdminUser,
  LoginResult,
  TwoFactorSetupInfo,
  TwoFactorSetupResult,
  TwoFactorVerifyResult,
} from "@/types";

/** POST /admin/auth/login — email + password. Returns the next step. */
export async function login(
  email: string,
  password: string
): Promise<LoginResult> {
  const { data } = await apiClient().post<LoginResult>("/admin/auth/login", {
    email,
    password,
  });
  return data;
}

/** GET /admin/auth/2fa/setup — QR + secret. Authed via the short-lived
 *  setupToken (no session cookie exists yet), passed as a Bearer header. */
export async function getTwoFactorSetup(
  setupToken: string
): Promise<TwoFactorSetupInfo> {
  const { data } = await apiClient().get<TwoFactorSetupInfo>(
    "/admin/auth/2fa/setup",
    { headers: { Authorization: `Bearer ${setupToken}` } }
  );
  return data;
}

/** POST /admin/auth/2fa/setup — verify the first TOTP code. On success the
 *  session cookie is set and the one-time backup codes are returned. */
export async function completeTwoFactorSetup(
  setupToken: string,
  totpCode: string
): Promise<TwoFactorSetupResult> {
  // The contract carries setupToken in the body; the GET counterpart also
  // authenticates via a Bearer header. Send both so the request is accepted
  // whichever the backend reads — harmless if the header is ignored.
  const { data } = await apiClient().post<TwoFactorSetupResult>(
    "/admin/auth/2fa/setup",
    { setupToken, totpCode },
    { headers: { Authorization: `Bearer ${setupToken}` } }
  );
  return data;
}

interface VerifyArgs {
  loginChallenge: string;
  totpCode?: string;
  backupCode?: string;
}

/** POST /admin/auth/2fa/verify — returning login (TOTP) or backup-code
 *  recovery. Sets the session cookie on success. */
export async function verifyTwoFactor(
  args: VerifyArgs
): Promise<TwoFactorVerifyResult> {
  const { data } = await apiClient().post<TwoFactorVerifyResult>(
    "/admin/auth/2fa/verify",
    args
  );
  return data;
}

/** POST /admin/auth/logout — always 204, idempotent. */
export async function logout(): Promise<void> {
  await apiClient().post("/admin/auth/logout");
}

/** GET /admin/auth/me → `{ admin }`. */
export async function getMe(): Promise<AdminUser> {
  const { data } = await apiClient().get<{ admin: AdminUser }>(
    "/admin/auth/me"
  );
  return data.admin;
}

/** POST /admin/auth/2fa/regenerate-backup-codes — re-proves ownership with the
 *  current password + a fresh TOTP code, then returns 10 new one-time codes
 *  (the old ones are invalidated). */
export async function regenerateBackupCodes(
  currentPassword: string,
  totpCode: string
): Promise<string[]> {
  const { data } = await apiClient().post<{ backupCodes: string[] }>(
    "/admin/auth/2fa/regenerate-backup-codes",
    { currentPassword, totpCode }
  );
  return data.backupCodes;
}

/** POST /admin/auth/change-password. Re-issues the caller's session and
 *  revokes all their other sessions. */
export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await apiClient().post("/admin/auth/change-password", {
    currentPassword,
    newPassword,
  });
}
