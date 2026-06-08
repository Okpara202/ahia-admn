import Image from "next/image";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";

interface AvatarProps {
  name: string;
  url?: string | null;
  /** Pixel size; also drives the next/image request. Defaults to 32. */
  size?: number;
  className?: string;
}

/**
 * Round avatar with an initial fallback. Used in dispute rows, party cards, and
 * the top bar. Gives the admin faces to scan, the way Jiji/Etsy surface
 * identity on every card.
 */
export function Avatar({ name, url, size = 32, className }: AvatarProps) {
  const initial = name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary",
        className
      )}
      style={{ width: size, height: size }}
    >
      {url ? (
        <Image src={url} alt={name} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <Typography variant="label-sm">{initial}</Typography>
      )}
    </span>
  );
}
