import type { DayHours } from "./content/schema";

export const DAY_NAMES = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
] as const;

/** Ordre d'affichage : lundi → dimanche. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export function sortWeek(hours: DayHours[]): DayHours[] {
  return WEEK_ORDER.map(
    (day) => hours.find((h) => h.day === day) ?? { day, slots: [] },
  );
}

/** "17:00" → "17 h", "21:30" → "21 h 30" */
export function formatTime(value: string): string {
  const [h, m] = value.split(":");
  return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`;
}

const toMinutes = (value: string) => {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
};

const parisFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  weekday: "short",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Jour (0-6), minutes depuis minuit et date AAAA-MM-JJ, à l'heure de Paris. */
export function parisClock(date: Date) {
  const parts = Object.fromEntries(
    parisFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    day: WEEKDAYS.indexOf(parts.weekday),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
    ymd: `${parts.year}-${parts.month}-${parts.day}`,
    hhmm: `${parts.hour}:${parts.minute}`,
  };
}

/* ───────────── Dates « calendrier » (AAAA-MM-JJ), sans fuseau ───────────── */

export function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

const weekdayOf = (ymd: string) => new Date(`${ymd}T12:00:00Z`).getUTCDay();

const dateLong = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const dateShort = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "long" });

/** "2026-12-20" → "dimanche 20 décembre" (ou "20 décembre" sans le jour). */
export function formatDate(ymd: string, withWeekday = true): string {
  return (withWeekday ? dateLong : dateShort).format(new Date(`${ymd}T12:00:00Z`));
}

/* ───────────── Fermetures exceptionnelles ───────────── */

/** Fermeture : du `startsAt` (AAAA-MM-JJTHH:MM, heure de Paris) jusqu'au jour de réouverture exclu. */
export type ClosureLike = { label: string; startsAt: string; reopensOn?: string };

export function closureAt<C extends ClosureLike>(
  closures: C[],
  ymd: string,
  hhmm: string,
): C | undefined {
  const t = `${ymd}T${hhmm}`;
  return closures.find((c) => c.startsAt <= t && (!c.reopensOn || ymd < c.reopensOn));
}

/* ───────────── Statut ouvert / fermé ───────────── */

export type OpenStatus =
  | { open: true; closesAt: string; closingSoon: boolean }
  | {
      open: false;
      /** Fermeture exceptionnelle en cours, le cas échéant. */
      closure?: ClosureLike;
      /** Prochaine ouverture (null : pas de date connue). */
      next: { ymd: string; time: string; daysAhead: number; weekday: number } | null;
    };

export function getOpenStatus(
  hours: DayHours[],
  date: Date,
  closures: ClosureLike[] = [],
): OpenStatus {
  const { day, minutes, ymd, hhmm } = parisClock(date);
  const byDay = new Map(hours.map((h) => [h.day, h.slots]));

  const closure = closureAt(closures, ymd, hhmm);

  if (!closure) {
    for (const slot of byDay.get(day) ?? []) {
      if (minutes >= toMinutes(slot.open) && minutes < toMinutes(slot.close)) {
        // Une fermeture qui commence pendant le service avance l'heure de fermeture.
        const cut = closures
          .filter((c) => c.startsAt.slice(0, 10) === ymd)
          .map((c) => c.startsAt.slice(11))
          .filter((t) => t > hhmm && t < slot.close)
          .sort()[0];
        const closesAt = cut ?? slot.close;
        return { open: true, closesAt, closingSoon: toMinutes(closesAt) - minutes <= 30 };
      }
    }
  }

  // Prochaine ouverture, en sautant les jours pris par une fermeture (jusqu'à ~13 mois).
  for (let offset = 0; offset < 400; offset++) {
    const d = addDays(ymd, offset);
    const weekday = weekdayOf(d);
    const slots = [...(byDay.get(weekday) ?? [])].sort((a, b) => a.open.localeCompare(b.open));
    for (const s of slots) {
      if (offset === 0 && toMinutes(s.open) <= minutes) continue;
      if (closureAt(closures, d, s.open)) continue;
      return { open: false, closure, next: { ymd: d, time: s.open, daysAhead: offset, weekday } };
    }
  }
  return { open: false, closure, next: null };
}

/** `short` : libellé compact pour l'en-tête (le point gris/vert dit déjà ouvert ou fermé). */
export function describeStatus(status: OpenStatus, short = false): string {
  if (status.open) {
    const closes = formatTime(status.closesAt);
    if (short) return status.closingSoon ? `Ferme à ${closes}` : `Ouvert jusqu'à ${closes}`;
    return status.closingSoon ? `Ferme bientôt · ${closes}` : `Ouvert · jusqu'à ${closes}`;
  }

  const { closure, next } = status;
  if (closure) {
    if (!next) return closure.label;
    return short
      ? `Rouvre le ${formatDate(next.ymd, false)}`
      : `${closure.label} · réouverture le ${formatDate(next.ymd)}`;
  }

  if (!next) return "Fermé";
  const prefix = short ? "Ouvre" : "Fermé · ouvre";
  const at = `à ${formatTime(next.time)}`;
  if (next.daysAhead === 0) return `${prefix} ${at}`;
  if (next.daysAhead === 1) return `${prefix} demain ${at}`;
  if (next.daysAhead < 7) return `${prefix} ${DAY_NAMES[next.weekday].toLowerCase()} ${at}`;
  return `${prefix} le ${formatDate(next.ymd, false)} ${at}`;
}

/** Résumé compact : "Mar – Dim · 17 h – 21 h". Utilisé dans le pied de page. */
export function slotsLabel(slots: DayHours["slots"]): string {
  if (slots.length === 0) return "Fermé";
  return slots
    .map((s) => `${formatTime(s.open)} – ${formatTime(s.close)}`)
    .join(" · ");
}

/* ───────────── Bandeau automatique des fermetures ───────────── */

/** Le bandeau apparaît ce nombre de jours avant le début de la fermeture. */
export const CLOSURE_BANNER_LEAD_DAYS = 15;

/**
 * Message du bandeau pour une fermeture, ou null s'il ne doit pas s'afficher
 * (bandeau désactivé, trop tôt, ou fermeture terminée).
 */
export function closureBannerMessage(
  c: ClosureLike & { banner?: boolean },
  date: Date,
): string | null {
  if (c.banner === false) return null;
  const { ymd, hhmm } = parisClock(date);
  const startDay = c.startsAt.slice(0, 10);
  const startTime = c.startsAt.slice(11);
  if (ymd < addDays(startDay, -CLOSURE_BANNER_LEAD_DAYS)) return null;
  if (c.reopensOn && ymd >= c.reopensOn) return null;

  const reopening = c.reopensOn ? `réouverture le ${formatDate(c.reopensOn)}` : null;
  const started = `${ymd}T${hhmm}` >= c.startsAt;
  if (started) {
    return reopening
      ? `${c.label} : la pizzeria est fermée, ${reopening}.`
      : `${c.label} : la pizzeria est actuellement fermée.`;
  }
  const time = startTime === "00:00" ? "" : ` à ${formatTime(startTime)}`;
  return `${c.label} à partir du ${formatDate(startDay)}${time}${reopening ? `, ${reopening}` : ""}.`;
}
