"use client";

import { useState } from "react";

import { PasswordInput } from "@/components/PasswordInput";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { changePassword } from "@/lib/services/auth";
import { toast } from "@/store/toastStore";

/** Backend policy (§6.1): ≥12 chars, ≥1 digit, ≥1 symbol. Mirrored here so the
 *  admin gets instant feedback instead of a round-trip rejection. */
function policyError(pw: string): string | null {
  if (pw.length < 12) return "Use at least 12 characters.";
  if (!/\d/.test(pw)) return "Include at least one digit.";
  if (!/[^A-Za-z0-9]/.test(pw)) return "Include at least one symbol.";
  return null;
}

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const mismatch = confirm.length > 0 && next !== confirm;

  async function handleSave() {
    if (saving) return;
    setError(null);

    if (!current) return setError("Enter your current password.");
    const policy = policyError(next);
    if (policy) return setError(policy);
    if (next !== confirm) return setError("New passwords don't match.");

    setSaving(true);
    try {
      await changePassword(current, next);
      toast.success(
        "Password changed",
        "Your other sessions were signed out."
      );
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      const apiErr = extractApiError(err);
      if (apiErr?.code === "invalid_credentials") {
        setError("Your current password is incorrect.");
      } else {
        toast.fromApiError("Couldn't change password", err);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <Typography variant="heading-h3">Change password</Typography>

      <PasswordInput
        label="Current password"
        autoComplete="current-password"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
      />
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        helperText="At least 12 characters, with a digit and a symbol."
        value={next}
        onChange={(e) => setNext(e.target.value)}
      />
      <PasswordInput
        label="Confirm new password"
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        error={mismatch ? "Passwords don't match." : undefined}
      />

      {error && (
        <Typography variant="body-sm" className="text-destructive">
          {error}
        </Typography>
      )}

      <div>
        <Button
          variant="cta"
          className="rounded-full"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving…" : "Change password"}
        </Button>
      </div>
    </div>
  );
}
