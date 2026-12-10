"use client";

import { Megaphone, PartyPopper, TriangleAlert } from "lucide-react";
import type { Annonce } from "@/lib/content/schema";
import { cn } from "@/lib/format";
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
} as const;

export function AnnouncementBar({ annonces }: { annonces: Annonce[] }) {
  const now = useNow();
  if (!now) return null;
  const today = parisDate.format(now);
  const active = annonces.filter((a) => isAnnonceActive(a, today));
  if (active.length === 0) return null;

  return (
    <div role="region" aria-label="Annonces">
      {active.map((a) => {
        const { cls, Icon } = TONES[a.tone];
        return (
          <p
            key={a.id}
            className={cn(
              "flex items-center justify-center gap-2 px-4 py-2.5 text-center text-sm font-medium text-balance",
              cls,
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {a.message}
          </p>
        );
      })}
    </div>
  );
}
