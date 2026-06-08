"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

import { Typography } from "@/components/Typography";

export function EvidenceGallery({ urls }: { urls: string[] }) {
  const [active, setActive] = useState<string | null>(null);

  if (urls.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <Typography variant="label-md">Evidence ({urls.length})</Typography>
      <div className="grid grid-cols-3 gap-2">
        {urls.map((url) => (
          <button
            key={url}
            type="button"
            onClick={() => setActive(url)}
            aria-label="View evidence"
            className="relative aspect-square overflow-hidden rounded-lg bg-muted"
          >
            <Image
              src={url}
              alt="Dispute evidence"
              fill
              sizes="120px"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setActive(null)}
            className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
          <div className="relative h-[90vh] w-full max-w-4xl">
            <Image
              src={active}
              alt="Dispute evidence"
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
