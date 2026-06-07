"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/Input";
import { PasswordInput } from "@/components/PasswordInput";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { markJustAuthed } from "@/lib/authSignal";
import { login } from "@/lib/services/auth";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  async function handleSubmit() {
    if (!canSubmit) return;
    setError(null);
    setLoading(true);
    try {
      const result = await login(email.trim(), password);
      // Cookie may be set later (2FA); mark the attempt so a downstream /me 401
      // reads as a cookie-drop, not a cold guest.
      markJustAuthed();
      if (result.next === "2fa_setup") {
        router.push(`/2fa-setup?token=${encodeURIComponent(result.setupToken)}`);
      } else {
        router.push(
          `/2fa-verify?challenge=${encodeURIComponent(result.loginChallenge)}`
        );
      }
    } catch (err) {
      const apiErr = extractApiError(err);
      switch (apiErr?.code) {
        case "invalid_credentials":
          setError("Incorrect email or password.");
          break;
        case "account_suspended":
          setError("This admin account is suspended. Contact a super-admin.");
          break;
        case "too_many_attempts":
          setError("Too many attempts. Try again in about 15 minutes.");
          break;
        default:
          setError(apiErr?.message ?? "Couldn't sign in — try again.");
      }
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSubmit();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Typography variant="display-md">Sign in</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Ahia staff console. You&apos;ll confirm with your authenticator next.
        </Typography>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="you@ahia.ng"
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Your password"
        />

        {error && (
          <Typography variant="body-sm" className="text-destructive">
            {error}
          </Typography>
        )}

        <Button
          variant="cta"
          size="lg"
          className="rounded-full"
          onClick={handleSubmit}
          disabled={!canSubmit}
        >
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </div>
    </div>
  );
}
