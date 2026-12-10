"use client";

import type { Closure, DayHours } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { describeStatus, getOpenStatus } from "@/lib/hours";
import { useNow } from "./use-now";

export function OpenStatus({
  hours,
  closures = [],
  className,
  short = false,
  variant = "pill",
}: {
  hours: DayHours[];
  /** Fermetures exceptionnelles : le statut passe à « Fermé » pendant ces périodes. */
  closures?: Closure[];
  className?: string;
  /** Libellé court (« Ouvre à 17 h »), pour l'en-tête. */
  short?: boolean;
  /** `pill` : pastille colorée ; `inline` : petite ligne sans fond. */
  variant?: "pill" | "inline";
}) {
  const now = useNow();
  const inline = variant === "inline";

  if (!now) {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex animate-pulse rounded-full bg-ink/5",
          inline ? "h-3 w-28" : "h-8 w-36",
          className,
        )}
      />
    );
  }

  const status = getOpenStatus(hours, now, closures);
  const label = describeStatus(status, short);
  const tone = status.open ? (status.closingSoon ? "ochre" : "open") : "closed";

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center font-semibold whitespace-nowrap",
        inline ? "gap-1.5 text-[0.7rem] leading-none" : "h-8 gap-2 rounded-full px-3 text-xs",
        !inline && tone === "open" && "bg-basil-100 text-basil-900",
        !inline && tone === "ochre" && "bg-ochre-100 text-[#7a5310]",
        !inline && tone === "closed" && "bg-ink/[0.06] text-ink/70",
        inline && tone === "open" && "text-basil-700",
        inline && tone === "ochre" && "text-[#7a5310]",
        inline && tone === "closed" && "text-ink/60",
        className,
      )}
    >
      <span className={cn("relative flex shrink-0", inline ? "size-1.5" : "size-2")}>
        {status.open && (
          <span
            className={cn(
              "absolute inline-flex size-full animate-ping rounded-full opacity-60",
              tone === "open" ? "bg-basil-500" : "bg-ochre",
            )}
          />
        )}
        <span
          className={cn(
            "relative inline-flex size-full rounded-full",
            tone === "open" && "bg-basil-500",
            tone === "ochre" && "bg-ochre",
            tone === "closed" && "bg-ink/40",
          )}
        />
      </span>
      <span className="truncate" title={label}>
        {label}
      </span>
    </span>
  );
}
