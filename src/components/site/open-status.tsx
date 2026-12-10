"use client";

import type { DayHours } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { describeStatus, getOpenStatus, parisClock } from "@/lib/hours";
import { useNow } from "./use-now";

export function OpenStatus({
  hours,
  className,
}: {
  hours: DayHours[];
  className?: string;
}) {
  const now = useNow();

  if (!now) {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex h-8 w-44 animate-pulse rounded-full bg-ink/5",
          className,
        )}
      />
    );
  }

  const status = getOpenStatus(hours, now);
  const label = describeStatus(status, parisClock(now).day);
  const tone = status.open
    ? status.closingSoon
      ? "ochre"
      : "open"
    : "closed";

  return (
    <span
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-semibold",
        tone === "open" && "bg-basil-100 text-basil-900",
        tone === "ochre" && "bg-ochre-100 text-[#7a5310]",
        tone === "closed" && "bg-ink/[0.06] text-ink/70",
        "whitespace-nowrap",
        className,
      )}
    >
      <span className="relative flex size-2">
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
            "relative inline-flex size-2 rounded-full",
            tone === "open" && "bg-basil-500",
            tone === "ochre" && "bg-ochre",
            tone === "closed" && "bg-ink/40",
          )}
        />
      </span>
      {label}
    </span>
  );
}
