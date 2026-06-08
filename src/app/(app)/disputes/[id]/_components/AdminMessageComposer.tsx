"use client";

import { useCallback, useEffect, useState } from "react";

import {
  MAX_RECORDING_MS,
  VoiceRecorderBar,
} from "@/components/chat/VoiceRecorderBar";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { extractApiError } from "@/lib/api";
import { postDisputeMessage } from "@/lib/services/disputes";
import { toast } from "@/store/toastStore";
import type { Message } from "@/types";
import { ComposerInputRow } from "./ComposerInputRow";

interface AdminMessageComposerProps {
  disputeId: string;
  /** Dedupe-aware upsert — the posted message also arrives via socket echo. */
  onPosted: (message: Message) => void;
}

function handleSendError(err: unknown) {
  const apiErr = extractApiError(err);
  if (apiErr?.code === "dispute_resolved") {
    toast.info("Dispute resolved", "You can no longer post in this chat.");
  } else if (apiErr?.code === "FILE_TOO_LARGE") {
    toast.error("File too large", "Max 10MB.");
  } else {
    toast.fromApiError("Couldn't send", err);
  }
}

export function AdminMessageComposer({
  disputeId,
  onPosted,
}: AdminMessageComposerProps) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const { state, start, stop, cancel, dismissDenied } = useVoiceRecorder();

  const canSend = (text.trim().length > 0 || image !== null) && !sending;
  const recording = state.kind === "recording" || state.kind === "starting";

  async function handleSend() {
    if (!canSend) return;
    setSending(true);
    try {
      const message = await postDisputeMessage(disputeId, {
        content: text.trim() || undefined,
        imageFile: image ?? undefined,
      });
      onPosted(message);
      setText("");
      setImage(null);
    } catch (err) {
      handleSendError(err);
    } finally {
      setSending(false);
    }
  }

  const sendVoice = useCallback(async () => {
    const rec = await stop();
    if (!rec) return;
    setSending(true);
    try {
      const message = await postDisputeMessage(disputeId, {
        voiceFile: rec.file,
        voiceDurationMs: rec.durationMs,
      });
      onPosted(message);
    } catch (err) {
      handleSendError(err);
    } finally {
      setSending(false);
    }
  }, [stop, disputeId, onPosted]);

  // Auto-send when the 3-minute cap is hit.
  useEffect(() => {
    if (state.kind === "recording" && state.durationMs >= MAX_RECORDING_MS) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void sendVoice();
    }
  }, [state, sendVoice]);

  // Surface a denied mic permission once, then reset.
  useEffect(() => {
    if (state.kind === "denied") {
      toast.error("Microphone blocked", "Allow mic access in your browser to record.");
      dismissDenied();
    }
  }, [state, dismissDenied]);

  if (recording) {
    return (
      <div className="border-t border-border p-3">
        <VoiceRecorderBar
          durationMs={state.kind === "recording" ? state.durationMs : 0}
          starting={state.kind === "starting"}
          onCancel={cancel}
          onSend={sendVoice}
        />
      </div>
    );
  }

  return (
    <ComposerInputRow
      text={text}
      onTextChange={setText}
      image={image}
      onImageChange={setImage}
      onSend={handleSend}
      onRecord={start}
      canSend={canSend}
      sending={sending}
    />
  );
}
