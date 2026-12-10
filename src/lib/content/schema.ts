import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const requiredText = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} est obligatoire.`).max(max);
/** Une chaîne vide (ou d'espaces) devient `undefined` : le champ disparaît du JSON. */
const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;
const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, text(max).optional());
const price = z.coerce
  .number({ error: "Le prix doit être un nombre." })
  .min(0, "Le prix ne peut pas être négatif.")
  .max(500, "Ce prix semble bien élevé…")
  .transform((v) => Math.round(v * 100) / 100);
const imagePath = z
  .string()
  .regex(/^\/(images|media)\/[a-z0-9/_.-]+$/i, "Chemin d'image invalide.")
  .optional();

export const PIZZA_CATEGORIES = ["tomate", "bianca", "monde"] as const;
export type PizzaCategory = (typeof PIZZA_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<
  PizzaCategory,
  { title: string; short: string; subtitle: string }
> = {
  tomate: {
    title: "Les Italiennes",
    short: "Base tomate",
    subtitle: "Sur notre sauce tomate cuisinée maison",
  },
  bianca: {
    title: "Les Bianche",
    short: "Base crème",
    subtitle: "Sans tomate, tout en fromages fondants",
  },
  monde: {
    title: "D'ici ou d'ailleurs",
    short: "Saveurs du monde",
    subtitle: "Nos voyages, revisités au feu de bois",
  },
};

export const PIZZA_TAGS = [
  "vegetarienne",
  "piquante",
  "poisson",
  "signature",
] as const;
export type PizzaTag = (typeof PIZZA_TAGS)[number];

export const TAG_LABELS: Record<PizzaTag, string> = {
  vegetarienne: "Végétarienne",
  piquante: "Piquante",
  poisson: "Poisson",
  signature: "Coup de cœur",
};

export const pizzaSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: requiredText("Le nom", 80),
  category: z.enum(PIZZA_CATEGORIES),
  price,
  base: requiredText("La garniture", 400),
  afterBake: optionalText(400),
  note: optionalText(200),
  image: imagePath,
  tags: z.array(z.enum(PIZZA_TAGS)).default([]),
  available: z.boolean().default(true),
  featured: z.boolean().default(false),
  /** Photo affichée en grand dans le haut de la page d'accueil. */
  hero: z.boolean().default(false),
});
export type Pizza = z.infer<typeof pizzaSchema>;
export const pizzasSchema = z.array(pizzaSchema);

export const supplementSchema = z.object({
  name: requiredText("Le nom", 80),
  price,
});
export type Supplement = z.infer<typeof supplementSchema>;

export const specialSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: requiredText("Le nom", 80),
  description: requiredText("La description", 400),
  formats: optionalText(80),
  image: imagePath,
});
export type Special = z.infer<typeof specialSchema>;

export const dessertSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: requiredText("Le nom", 80),
  description: optionalText(200),
});
export type Dessert = z.infer<typeof dessertSchema>;

export const carteSchema = z.object({
  sauces: z.array(
    z.object({ name: requiredText("Le nom", 80), description: text(300) }),
  ),
  allergenNote: text(400),
  supplements: z.array(supplementSchema),
  specialsNote: text(300),
  specials: z.array(specialSchema),
  desserts: z.array(dessertSchema),
});
export type Carte = z.infer<typeof carteSchema>;

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Heure au format HH:MM.");

export const slotSchema = z
  .object({ open: time, close: time })
  .refine((s) => s.open < s.close, {
    message: "L'heure de fermeture doit être après l'ouverture.",
  });
export type Slot = z.infer<typeof slotSchema>;

/** day: 0 = dimanche … 6 = samedi (comme Date#getDay). */
export const dayHoursSchema = z.object({
  day: z.number().int().min(0).max(6),
  slots: z.array(slotSchema).max(3),
});
export type DayHours = z.infer<typeof dayHoursSchema>;

const url = z.preprocess(
  emptyToUndefined,
  z.string().trim().url("Lien invalide.").optional(),
);

/**
 * Fermeture exceptionnelle (congés, fermeture annuelle…).
 * Fermé à partir de `startsAt` (heure de Paris) jusqu'au jour `reopensOn` exclu.
 * Sans `reopensOn` : fermé jusqu'à nouvel ordre.
 */
export const closureSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    label: requiredText("Le motif", 40),
    startsAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/, "Date et heure de début invalides."),
    reopensOn: z.preprocess(
      emptyToUndefined,
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date de réouverture invalide.").optional(),
    ),
    /** Bandeau automatique, 15 jours avant et pendant la fermeture. */
    banner: z.boolean().default(true),
  })
  .refine((c) => !c.reopensOn || c.reopensOn > c.startsAt.slice(0, 10), {
    message: "La réouverture doit être après le début de la fermeture.",
    path: ["reopensOn"],
  });
export type Closure = z.infer<typeof closureSchema>;

export const infosSchema = z.object({
  name: requiredText("Le nom", 80),
  tagline: text(140),
  phone: z
    .string()
    .transform((v) => v.replace(/[^\d+]/g, ""))
    .pipe(z.string().regex(/^(\+33|0)\d{9}$/, "Numéro de téléphone invalide.")),
  email: z.string().trim().email("Adresse e-mail invalide."),
  address: z.object({
    street: requiredText("L'adresse", 120),
    postalCode: z.string().trim().regex(/^\d{5}$/, "Code postal invalide."),
    city: requiredText("La ville", 80),
  }),
  socials: z.object({ instagram: url, facebook: url }),
  orderingNote: text(200),
  hours: z.array(dayHoursSchema).length(7),
  story: z.array(text(1200)).max(6),
  kiosk: z.object({
    enabled: z.boolean(),
    title: text(80),
    text: text(800),
    pizzas: z.array(text(60)).max(12),
  }),
  closures: z.array(closureSchema).max(20).default([]),
});
export type Infos = z.infer<typeof infosSchema>;

export const ANNONCE_TONES = ["info", "important", "fete"] as const;
export type AnnonceTone = (typeof ANNONCE_TONES)[number];

const isoDate = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.")
    .optional(),
);

export const annonceSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    message: requiredText("Le message", 240),
    tone: z.enum(ANNONCE_TONES).default("info"),
    startsAt: isoDate,
    endsAt: isoDate,
    published: z.boolean().default(true),
  })
  .refine((a) => !a.startsAt || !a.endsAt || a.startsAt <= a.endsAt, {
    message: "La date de fin doit être après la date de début.",
    path: ["endsAt"],
  });
export type Annonce = z.infer<typeof annonceSchema>;
export const annoncesSchema = z.array(annonceSchema);

export type SiteContent = {
  pizzas: Pizza[];
  carte: Carte;
  infos: Infos;
  annonces: Annonce[];
};
