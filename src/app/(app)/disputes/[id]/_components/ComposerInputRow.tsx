"use client";

import { useRef } from "react";
import { ImagePlus, Mic, Send, X } from "lucide-react";

import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";

interface ComposerInputRowProps {
  text: string;
  onTextChange: (value: string) => void;
  image: File | null;
  onImageChange: (file: File | null) => void;
  onSend: () => void;
  onRecord: () => void;
  canSend: boolean;
  sending: boolean;
}

/** The idle composer row: image preview + attach/mic/text/send. */
export function ComposerInputRow({
  text,
  onTextChange,
  image,
  onImageChange,
  onSend,
  onRecord,
  canSend,
  sending,
}: ComposerInputRowProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-2 border-t border-border p-3">
      {image && (
        <div className="flex items-center gap-2 rounded-lg bg-muted px-2 py-1">
          <Typography variant="caption" className="truncate">
            {image.name}
          </Typography>
          <button
            type="button"
            onClick={() => onImageChange(null)}
            aria-label="Remove image"
            className="ml-auto text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onImageChange(e.target.files?.[0] ?? null)}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => fileRef.current?.click()}
          aria-label="Attach image"
          disabled={sending}
        >
          <ImagePlus className="size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRecord}
          aria-label="Record voice note"
          disabled={sending}
        >
          <Mic className="size-5" />
        </Button>
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          rows={1}
          placeholder="Reply as Ahia Support…"
          className="max-h-32 min-h-9 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Button
          variant="default"
          size="icon"
          onClick={onSend}
          disabled={!canSend}
          aria-label="Send"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
