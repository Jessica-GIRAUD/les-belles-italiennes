"use client";

import { CalendarOff, Megaphone, PartyPopper, TriangleAlert } from "lucide-react";
import type { Annonce, AnnonceTone, Closure } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { closureBannerMessage } from "@/lib/hours";
import { useNow } from "./use-now";

const parisDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Paris",
}); // format AAAA-MM-JJ

export function isAnnonceActive(a: Annonce, today: string) {
  return (
    a.published &&
    (!a.startsAt || a.startsAt <= today) &&
    (!a.endsAt || today <= a.endsAt)
  );
}

const TONES = {
  info: { cls: "bg-basil-700 text-white", Icon: Megaphone },
  important: { cls: "bg-tomato-500 text-white", Icon: TriangleAlert },
  fete: { cls: "bg-ochre text-ink", Icon: PartyPopper },
  closure: { cls: "bg-tomato-500 text-white", Icon: CalendarOff },
} as const;

type Item = { id: string; message: string; tone: AnnonceTone | "closure" };

export function AnnouncementBar({
  annonces,
  closures = [],
}: {
  annonces: Annonce[];
  /** Fermetures exceptionnelles : bandeau automatique 15 jours avant et pendant. */
  closures?: Closure[];
}) {
  const now = useNow();
  if (!now) return null;
  const today = parisDate.format(now);

  const items: Item[] = [
    ...closures.flatMap((c) => {
      const message = closureBannerMessage(c, now);
      return message ? [{ id: `closure-${c.id}`, message, tone: "closure" as const }] : [];
    }),
    ...annonces.filter((a) => isAnnonceActive(a, today)),
  ];
  if (items.length === 0) return null;

  return (
    <div role="region" aria-label="Annonces">
      {items.map((item) => {
        const { cls, Icon } = TONES[item.tone];
        return (
          <p
            key={item.id}
            className={cn(
              "flex items-center justify-center gap-2 px-4 py-2.5 text-center text-sm font-medium text-balance",
              cls,
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {item.message}
          </p>
        );
      })}
    </div>
  );
}
