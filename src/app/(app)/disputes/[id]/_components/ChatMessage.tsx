"use client";

import { Avatar } from "@/components/Avatar";
import { ImageMessageCard } from "@/components/chat/ImageMessageCard";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { VoicePlayer } from "@/components/chat/VoicePlayer";
import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";
import { formatNaira } from "@/lib/format";
import type { DisputeParty, Message } from "@/types";

interface SenderMeta {
  name: string;
  role: "Buyer" | "Seller" | "Support";
  mine: boolean;
  avatar?: string | null;
  isAdmin: boolean;
}

function senderMeta(
  m: Message,
  buyer: DisputeParty,
  seller: DisputeParty
): SenderMeta | null {
  if (m.senderType === "admin")
    return { name: m.senderName ?? "Ahia Support", role: "Support", mine: false, isAdmin: true };
  if (m.senderType === "user") {
    if (m.senderId === buyer.id)
      return { name: buyer.name, role: "Buyer", mine: true, avatar: buyer.avatarUrl, isAdmin: false };
    return { name: seller.name, role: "Seller", mine: false, avatar: seller.avatarUrl, isAdmin: false };
  }
  return null; // system
}

const ROLE_TINT: Record<SenderMeta["role"], string> = {
  Buyer: "bg-primary/15 text-primary",
  Seller: "bg-secondary text-secondary-foreground",
  Support: "bg-accent/15 text-accent",
};

interface MessageItemProps {
  message: Message;
  buyer: DisputeParty;
  seller: DisputeParty;
  showHeader: boolean;
  showTime: boolean;
}

export function MessageItem({
  message,
  buyer,
  seller,
  showHeader,
  showTime,
}: MessageItemProps) {
  if (message.type === "system") {
    return (
      <div className="flex justify-center py-1">
        <Typography
          variant="caption"
          className="rounded-full bg-muted px-3 py-1 text-center text-muted-foreground"
        >
          {message.content}
        </Typography>
      </div>
    );
  }

  const meta = senderMeta(message, buyer, seller);
  if (!meta) return null;
  const { mine } = meta;

  // Buyer/seller always get a header. Admin text/image bubbles self-label
  // ("Ahia Support"), but voice/invoice bodies don't — so label those too.
  const selfLabels = meta.isAdmin && (message.type === "text" || message.type === "image");
  const needsHeader = showHeader && !selfLabels;

  return (
    <div className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}>
      {needsHeader && (
        <div className={cn("flex items-center gap-1.5 px-1", mine && "flex-row-reverse")}>
          <Avatar name={meta.name} url={meta.avatar} size={18} />
          <Typography variant="caption" className="font-medium">
            {meta.name}
          </Typography>
          <span className={cn("rounded-full px-1.5", ROLE_TINT[meta.role])}>
            <Typography variant="label-sm">{meta.role}</Typography>
          </span>
        </div>
      )}
      <Body message={message} mine={mine} showTime={showTime} />
    </div>
  );
}

function Body({
  message,
  mine,
  showTime,
}: {
  message: Message;
  mine: boolean;
  showTime: boolean;
}) {
  switch (message.type) {
    case "text":
      return <MessageBubble message={message} mine={mine} showTime={showTime} />;
    case "image":
      return <ImageMessageCard message={message} mine={mine} />;
    case "voice":
      return (
        <VoicePlayer
          voiceUrl={message.voiceUrl}
          durationMs={message.voiceDurationMs}
          mine={mine}
        />
      );
    case "invoice":
      return (
        <div className="max-w-[85%] rounded-2xl bg-card px-3 py-2 sm:max-w-[70%]">
          <Typography variant="body-sm">
            🧾 Invoice • {formatNaira(Number(message.invoice.totalAmount))} •{" "}
            {message.invoice.status}
          </Typography>
        </div>
      );
    default:
      return null;
  }
}
