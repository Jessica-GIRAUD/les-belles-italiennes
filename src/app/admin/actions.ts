"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { verifyAdminPassword } from "@/lib/auth/password";
import { createSession, destroySession, requireAdmin } from "@/lib/auth/session";
import { CONTENT_TAG, load, saveContent } from "@/lib/content";
import {
  annonceSchema,
  carteSchema,
  infosSchema,
  pizzaSchema,
  type Annonce,
  type Carte,
  type Infos,
  type Pizza,
} from "@/lib/content/schema";
import { StoreError, type FileWrite } from "@/lib/content/store";
import { uniqueId } from "@/lib/format";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function fail(error: unknown): ActionResult {
  if (error instanceof z.ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".");
      fieldErrors[key] ??= issue.message;
    }
    return {
      ok: false,
      error: "Certains champs sont à corriger.",
      fieldErrors,
    };
  }
  if (error instanceof StoreError) return { ok: false, error: error.message };
  console.error(error);
  return { ok: false, error: "Une erreur inattendue est survenue. Réessayez." };
}

async function mutate(
  run: () => Promise<string>,
): Promise<ActionResult> {
  await requireAdmin();
  try {
    const message = await run();
    updateTag(CONTENT_TAG);
    return { ok: true, message };
  } catch (error) {
    return fail(error);
  }
}

/* ───────────────────────── Connexion ───────────────────────── */

const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function login(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((entry.resetAt - now) / 60_000);
    return { error: `Trop de tentatives. Réessayez dans ${minutes} min.` };
  }

  const password = String(formData.get("password") ?? "");
  const valid = password.length > 0 && (await verifyAdminPassword(password));
  if (!valid) {
    const current = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(ip, { ...current, count: current.count + 1 });
    return { error: "Mot de passe incorrect." };
  }

  attempts.delete(ip);
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────────────────────── Photos ───────────────────────── */

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

/** Prépare la photo (sans l'écrire) : elle part dans le même commit que le JSON. */
function prepareImage(dataUrl: string, name: string): { file: FileWrite; src: string } {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new StoreError("Format d'image non pris en charge (JPEG, PNG ou WebP).");
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new StoreError("La photo est trop lourde (3 Mo maximum).");
  }
  const ext = match[1] === "jpeg" ? "jpg" : match[1];
  const file = `pizzas/${name}-${Date.now().toString(36)}.${ext}`;
  // Rangée avec le contenu (pas dans public/) : servie par /media, sans redéploiement.
  return { file: { path: `content/uploads/${file}`, data: buffer }, src: `/media/${file}` };
}

/* ───────────────────────── Pizzas ───────────────────────── */

export type PizzaInput = Omit<Pizza, "id"> & { id?: string; imageData?: string };

/** Drapeaux portés par une seule pizza à la fois. */
const EXCLUSIVE_FLAGS = ["featured", "hero"] as const;

function keepExclusive(pizzas: Pizza[], winner: Pizza): Pizza[] {
  return pizzas.map((p) => {
    if (p.id === winner.id) return p;
    let next = p;
    for (const flag of EXCLUSIVE_FLAGS) {
      if (winner[flag] && next[flag]) next = { ...next, [flag]: false };
    }
    return next;
  });
}

export async function savePizza(input: PizzaInput): Promise<ActionResult> {
  return mutate(async () => {
    const pizzas = await load("pizzas");
    const isNew = !input.id;
    const id = input.id ?? uniqueId(input.name, pizzas.map((p) => p.id));
    const { imageData, ...rest } = input;
    if (!isNew && !pizzas.some((p) => p.id === id)) {
      throw new StoreError("Cette pizza n'existe plus. Rechargez la page.");
    }

    let pizza = pizzaSchema.parse({ ...rest, id });
    const extraFiles: FileWrite[] = [];
    if (imageData) {
      const image = prepareImage(imageData, id);
      extraFiles.push(image.file);
      pizza = { ...pizza, image: image.src };
    }
    if (pizza.hero && !pizza.image) {
      throw new StoreError("Ajoutez une photo pour mettre cette pizza en accueil.");
    }

    const next = keepExclusive(
      isNew ? [...pizzas, pizza] : pizzas.map((p) => (p.id === id ? pizza : p)),
      pizza,
    );
    await saveContent(
      "pizzas",
      next,
      `${isNew ? "ajout" : "modification"} de la pizza ${pizza.name}${imageData ? " (nouvelle photo)" : ""}`,
      extraFiles,
    );
    return isNew ? `${pizza.name} a été ajoutée à la carte.` : `${pizza.name} a été mise à jour.`;
  });
}

export async function deletePizza(id: string): Promise<ActionResult> {
  return mutate(async () => {
    const pizzas = await load("pizzas");
    const pizza = pizzas.find((p) => p.id === id);
    if (!pizza) throw new StoreError("Cette pizza a déjà été supprimée.");
    await saveContent("pizzas", pizzas.filter((p) => p.id !== id), `suppression de la pizza ${pizza.name}`);
    return `${pizza.name} a été retirée de la carte.`;
  });
}

type PizzaFlag = "available" | "featured" | "hero";

const FLAG_LABELS: Record<PizzaFlag, { on: string; off: string; commitOn: string; commitOff: string }> = {
  available: {
    on: "est de nouveau disponible.",
    off: "est marquée épuisée.",
    commitOn: "de nouveau disponible",
    commitOff: "épuisée",
  },
  featured: {
    on: "est la pizza du moment.",
    off: "n'est plus la pizza du moment.",
    commitOn: "pizza du moment",
    commitOff: "n'est plus pizza du moment",
  },
  hero: {
    on: "est maintenant en photo d'accueil.",
    off: "n'est plus en photo d'accueil.",
    commitOn: "en photo d'accueil",
    commitOff: "retirée de la photo d'accueil",
  },
};

export async function setPizzaFlag(id: string, flag: PizzaFlag, value: boolean): Promise<ActionResult> {
  return mutate(async () => {
    const pizzas = await load("pizzas");
    const pizza = pizzas.find((p) => p.id === id);
    if (!pizza) throw new StoreError("Cette pizza n'existe plus.");
    if (flag === "hero" && value && !pizza.image) {
      throw new StoreError("Cette pizza n'a pas de photo : ajoutez-en une d'abord.");
    }
    const updated = { ...pizza, [flag]: value };
    const next = keepExclusive(pizzas.map((p) => (p.id === id ? updated : p)), updated);
    const l = FLAG_LABELS[flag];
    await saveContent("pizzas", next, `${pizza.name} ${value ? l.commitOn : l.commitOff}`);
    return `${pizza.name} ${value ? l.on : l.off}`;
  });
}

export async function movePizza(id: string, direction: -1 | 1): Promise<ActionResult> {
  return mutate(async () => {
    const pizzas = await load("pizzas");
    const index = pizzas.findIndex((p) => p.id === id);
    if (index < 0) throw new StoreError("Cette pizza n'existe plus.");
    // Échange avec la voisine de la même catégorie.
    const category = pizzas[index].category;
    let target = index + direction;
    while (target >= 0 && target < pizzas.length && pizzas[target].category !== category) {
      target += direction;
    }
    if (target < 0 || target >= pizzas.length) return "Déjà en bout de liste.";
    const next = [...pizzas];
    [next[index], next[target]] = [next[target], next[index]];
    await saveContent("pizzas", next, `ordre de la carte (${pizzas[index].name})`);
    return "Ordre mis à jour.";
  });
}

/* ───────────────────────── Annonces ───────────────────────── */

export type AnnonceInput = Omit<Annonce, "id"> & { id?: string };

export async function saveAnnonce(input: AnnonceInput): Promise<ActionResult> {
  return mutate(async () => {
    const annonces = await load("annonces");
    const isNew = !input.id;
    const id = input.id ?? uniqueId(input.message.slice(0, 40), annonces.map((a) => a.id));
    const annonce = annonceSchema.parse({ ...input, id });
    const next = isNew ? [annonce, ...annonces] : annonces.map((a) => (a.id === id ? annonce : a));
    await saveContent("annonces", next, `${isNew ? "nouvelle" : "modification d'une"} annonce`);
    return isNew ? "Annonce créée." : "Annonce mise à jour.";
  });
}

export async function deleteAnnonce(id: string): Promise<ActionResult> {
  return mutate(async () => {
    const annonces = await load("annonces");
    await saveContent("annonces", annonces.filter((a) => a.id !== id), "suppression d'une annonce");
    return "Annonce supprimée.";
  });
}

/* ───────────────────────── Infos & carte ───────────────────────── */

export async function saveInfos(input: Infos): Promise<ActionResult> {
  return mutate(async () => {
    await saveContent("infos", infosSchema.parse(input), "infos pratiques et horaires");
    return "Informations enregistrées.";
  });
}

export async function saveCarte(input: Carte): Promise<ActionResult> {
  return mutate(async () => {
    await saveContent("carte", carteSchema.parse(input), "suppléments, desserts et commandes spéciales");
    return "Carte enregistrée.";
  });
}
