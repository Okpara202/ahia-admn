"use client";

import { useEffect, useRef } from "react";

import { Typography } from "@/components/Typography";
import type { DisputeParty, Message } from "@/types";
import { MessageItem } from "./ChatMessage";

interface ChatHistoryViewProps {
  messages: Message[];
  buyer: DisputeParty;
  seller: DisputeParty;
}

export function ChatHistoryView({ messages, buyer, seller }: ChatHistoryViewProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Typography variant="body-sm" className="text-muted-foreground">
          No messages in this conversation yet.
        </Typography>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const next = messages[i + 1];
        const sameAsPrev =
          prev && prev.senderId === m.senderId && prev.senderType === m.senderType;
        const sameAsNext =
          next && next.senderId === m.senderId && next.senderType === m.senderType;
        return (
          <MessageItem
            key={m.id}
            message={m}
            buyer={buyer}
            seller={seller}
            showHeader={!sameAsPrev}
            showTime={!sameAsNext}
          />
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
