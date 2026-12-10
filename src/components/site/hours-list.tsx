"use client";

import { CalendarOff } from "lucide-react";
import type { Closure, DayHours } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { closureAt, closureBannerMessage, DAY_NAMES, parisClock, slotsLabel, sortWeek } from "@/lib/hours";
import { useNow } from "./use-now";

export function HoursList({
  hours,
  closures = [],
}: {
  hours: DayHours[];
  closures?: Closure[];
}) {
  const now = useNow();
  const clock = now ? parisClock(now) : null;
  const today = clock?.day ?? null;
  const closedNow = clock ? closureAt(closures, clock.ymd, clock.hhmm) : undefined;

  // Fermeture en cours ou proche : affichée au-dessus du tableau, même si son
  // bandeau est désactivé (c'est ici qu'on vient vérifier les horaires).
  const notices = now
    ? closures.flatMap((c) => {
        const message = closureBannerMessage({ ...c, banner: true }, now);
        return message ? [{ id: c.id, message }] : [];
      })
    : [];

  return (
    <>
      {notices.map((n) => (
        <p
          key={n.id}
          className="mb-4 flex gap-3 rounded-2xl bg-tomato-50 p-4 text-sm font-medium text-tomato-700 ring-1 ring-tomato-100"
        >
          <CalendarOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          {n.message}
        </p>
      ))}
      <dl className={cn("divide-y divide-line", closedNow && "opacity-50")}>
        {sortWeek(hours).map(({ day, slots }) => {
          const isToday = day === today;
          const closed = slots.length === 0;
          return (
            <div
              key={day}
              className={cn(
                "-mx-3 flex items-center justify-between gap-4 rounded-2xl px-3 py-3.5",
                isToday && !closedNow && "bg-basil-50 ring-1 ring-basil-200",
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
    </>
  );
}
