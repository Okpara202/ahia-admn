"use client";

import { useState } from "react";

import { BackLink } from "@/components/BackLink";
import { Input } from "@/components/Input";
import { PasswordInput } from "@/components/PasswordInput";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { createAdmin } from "@/lib/services/admins";
import type { AdminRole } from "@/types";
import { InviteSuccess } from "./InviteSuccess";

interface Created {
  name: string;
  email: string;
  password: string;
}

export function InviteAdminForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);

  const canSubmit =
    name.trim() && email.trim() && password.length >= 6 && !saving;

  function reset() {
    setName("");
    setEmail("");
    setRole("admin");
    setPassword("");
    setCreated(null);
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setError(null);
    setEmailError(null);
    setSaving(true);
    try {
      await createAdmin({ name: name.trim(), email: email.trim(), role, initialPassword: password });
      setCreated({ name: name.trim(), email: email.trim(), password });
    } catch (err) {
      const apiErr = extractApiError(err);
      if (apiErr?.code === "admin_exists") {
        setEmailError(apiErr.fields?.email ?? "An admin with this email already exists.");
      } else {
        setError(apiErr?.message ?? "Couldn't create the admin.");
      }
      setSaving(false);
    }
  }

  if (created) {
    const loginUrl =
      typeof window !== "undefined" ? `${window.location.origin}/login` : "/login";
    return (
      <InviteSuccess
        name={created.name}
        email={created.email}
        password={created.password}
        loginUrl={loginUrl}
        onInviteAnother={reset}
      />
    );
  }

  return (
    <div className="flex max-w-xl flex-col gap-5">
      <BackLink href="/admins" label="Back to admins" />
      <div className="flex flex-col gap-1">
        <Typography variant="heading-h1">Invite admin</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Create an account, then share the credentials out of band.
        </Typography>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
        <Input
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
        />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@ahia.ng"
          error={emailError ?? undefined}
        />
        <label className="flex flex-col gap-1.5">
          <Typography variant="label-lg">Role</Typography>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="admin">Admin</option>
            <option value="super_admin">Super admin</option>
          </select>
        </label>
        <PasswordInput
          label="Temporary password"
          autoComplete="new-password"
          helperText="At least 6 characters. They'll change it after first login."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {saving ? "Creating…" : "Create admin"}
          </Button>
        </div>
      </div>
    </div>
  );
}
