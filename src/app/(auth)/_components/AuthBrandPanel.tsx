import { Logo } from "@/components/Logo";
import { Typography } from "@/components/Typography";
import { ScrollText, ShieldCheck } from "lucide-react";

/**
 * Branded left panel on the auth screens (lg+). Sets the "staff console, handle
 * with care" tone — the admin-side analog of the user app's escrow brand panel.
 */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:w-1/2 lg:p-12 xl:p-16">
      <BackgroundAccents />

      <span className="relative z-10">
        <Logo variant="full" inverted />
      </span>

      <div className="relative z-10 flex flex-col gap-6">
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-primary-foreground/15 px-3 py-1 backdrop-blur">
          <ShieldCheck className="size-3.5" />
          <Typography variant="overline">Staff console</Typography>
        </span>

        <Typography variant="display-md" className="max-w-md">
          Keep Ahia fair and safe.
        </Typography>

        <Typography
          variant="body-lg"
          className="max-w-md text-primary-foreground/80"
        >
          Resolve disputes, moderate users and shops, and manage the team. Every
          action is logged — the audit trail is what makes this role trusted.
        </Typography>

        <AuditProofCard />

        <div className="flex items-center gap-6 pt-2">
          <Stat value="12h" label="Session limit" />
          <span className="h-8 w-px bg-primary-foreground/20" />
          <Stat value="2FA" label="Required" />
          <span className="h-8 w-px bg-primary-foreground/20" />
          <Stat value="100%" label="Audited" />
        </div>
      </div>

      <Typography
        variant="caption"
        className="relative z-10 text-primary-foreground/60"
      >
        Authorized personnel only. Sessions are DB-backed and revocable.
      </Typography>
    </aside>
  );
}

function BackgroundAccents() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-primary-foreground/10 blur-3xl"
      />
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <Typography variant="heading-h4">{value}</Typography>
      <Typography variant="caption" className="text-primary-foreground/60">
        {label}
      </Typography>
    </div>
  );
}

function AuditProofCard() {
  return (
    <div className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 p-4 shadow-xl backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 place-items-center rounded-full bg-success/25"
        >
          <ScrollText className="size-5" />
        </span>
        <div className="flex flex-col">
          <Typography variant="label-md">resolve_dispute</Typography>
          <Typography variant="caption" className="text-primary-foreground/70">
            refunded ₦16,000 to buyer · logged
          </Typography>
        </div>
      </div>
    </div>
  );
}
