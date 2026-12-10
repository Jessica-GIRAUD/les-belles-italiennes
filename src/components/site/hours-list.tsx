"use client";

import type { DayHours } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { DAY_NAMES, parisClock, slotsLabel, sortWeek } from "@/lib/hours";
import { useNow } from "./use-now";

export function HoursList({ hours }: { hours: DayHours[] }) {
  const now = useNow();
  const today = now ? parisClock(now).day : null;

  return (
    <dl className="divide-y divide-line">
      {sortWeek(hours).map(({ day, slots }) => {
        const isToday = day === today;
        const closed = slots.length === 0;
        return (
          <div
            key={day}
            className={cn(
              "-mx-3 flex items-center justify-between gap-4 rounded-2xl px-3 py-3.5",
              isToday && "bg-basil-50 ring-1 ring-basil-200",
            )}
          >
            <dt className={cn("font-medium", isToday ? "text-basil-900" : "text-ink/80")}>
              {DAY_NAMES[day]}
              {isToday && (
                <span className="ml-2 rounded-full bg-basil-700 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-white uppercase">
                  Aujourd&apos;hui
                </span>
              )}
            </dt>
            <dd className={cn("tabular-nums", closed ? "text-muted italic" : "font-semibold text-ink")}>
              {slotsLabel(slots)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
