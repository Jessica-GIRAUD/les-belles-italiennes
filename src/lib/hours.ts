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
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Jour (0-6) et minutes écoulées depuis minuit, à l'heure de Paris. */
export function parisClock(date: Date) {
  const parts = Object.fromEntries(
    parisFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    day: WEEKDAYS.indexOf(parts.weekday),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export type OpenStatus =
  | { open: true; closesAt: string; closingSoon: boolean }
  | { open: false; nextDay: number | null; opensAt: string | null; today: boolean };

export function getOpenStatus(hours: DayHours[], date: Date): OpenStatus {
  const { day, minutes } = parisClock(date);
  const byDay = new Map(hours.map((h) => [h.day, h.slots]));

  for (const slot of byDay.get(day) ?? []) {
    if (minutes >= toMinutes(slot.open) && minutes < toMinutes(slot.close)) {
      return {
        open: true,
        closesAt: slot.close,
        closingSoon: toMinutes(slot.close) - minutes <= 30,
      };
    }
  }

  for (let offset = 0; offset < 7; offset++) {
    const d = (day + offset) % 7;
    const slots = [...(byDay.get(d) ?? [])].sort((a, b) =>
      a.open.localeCompare(b.open),
    );
    const next = slots.find(
      (s) => offset > 0 || toMinutes(s.open) > minutes,
    );
    if (next) {
      return { open: false, nextDay: d, opensAt: next.open, today: offset === 0 };
    }
  }
  return { open: false, nextDay: null, opensAt: null, today: false };
}

export function describeStatus(status: OpenStatus, currentDay: number): string {
  if (status.open) {
    return status.closingSoon
      ? `Ferme bientôt · ${formatTime(status.closesAt)}`
      : `Ouvert · jusqu'à ${formatTime(status.closesAt)}`;
  }
  if (status.opensAt === null || status.nextDay === null) return "Fermé";
  if (status.today) return `Fermé · ouvre à ${formatTime(status.opensAt)}`;
  const tomorrow = (currentDay + 1) % 7 === status.nextDay;
  const when = tomorrow ? "demain" : DAY_NAMES[status.nextDay].toLowerCase();
  return `Fermé · ouvre ${when} à ${formatTime(status.opensAt)}`;
}

/** Résumé compact : "Mar – Dim · 17 h – 21 h". Utilisé dans le pied de page. */
export function slotsLabel(slots: DayHours["slots"]): string {
  if (slots.length === 0) return "Fermé";
  return slots
    .map((s) => `${formatTime(s.open)} – ${formatTime(s.close)}`)
    .join(" · ");
}
