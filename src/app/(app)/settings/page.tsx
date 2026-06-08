import { Typography } from "@/components/Typography";
import { ChangePasswordForm } from "./_components/ChangePasswordForm";
import { TwoFactorCard } from "./_components/TwoFactorCard";

export const metadata = { title: "Settings — Ahia Admin" };

export default function SettingsPage() {
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Typography variant="heading-h1">Settings</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Manage your account security.
        </Typography>
      </div>
      <ChangePasswordForm />
      <TwoFactorCard />
    </div>
  );
}
