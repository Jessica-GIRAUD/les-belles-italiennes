import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Concatène des classes et résout les conflits Tailwind (le dernier gagne). */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const priceFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 12 → "12 €", 0.5 → "0,50 €" */
export function formatPrice(value: number): string {
  const hasCents = Math.round(value * 100) % 100 !== 0;
  return hasCents
    ? new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
      }).format(value)
    : priceFormatter.format(value);
}

/** "0562614004" → "05 62 61 40 04" */
export function formatPhone(phone: string): string {
  const national = phone.replace(/^\+33/, "0").replace(/\D/g, "");
  return national.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
}

/** "0562614004" → "+33562614004" */
export function phoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:+33${digits.replace(/^(33|0)/, "")}`;
}

/** Recherche insensible à la casse et aux accents. */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function slugify(value: string): string {
  return (
    normalize(value)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "element"
  );
}

export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const slug = slugify(base);
  if (!used.has(slug)) return slug;
  let i = 2;
  while (used.has(`${slug}-${i}`)) i++;
  return `${slug}-${i}`;
}

type Address = { street: string; postalCode: string; city: string };

/** Liens d'itinéraire : appli Plans sur iPhone, appli de cartes par défaut
 *  sur Android (geo:), Google Maps dans le navigateur ailleurs. */
export function directionsUrls(address: Address) {
  const q = encodeURIComponent(`${address.street}, ${address.postalCode} ${address.city}, France`);
  return {
    web: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    ios: `https://maps.apple.com/?daddr=${q}&dirflg=d`,
    android: `geo:0,0?q=${q}`,
  };
}
