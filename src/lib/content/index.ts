import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { z } from "zod";
import {
  annoncesSchema,
  carteSchema,
  infosSchema,
  pizzasSchema,
  type SiteContent,
} from "./schema";
import { readText, writeFiles, type FileWrite } from "./store";

export const CONTENT_TAG = "content";

export const CONTENT_FILES = {
  pizzas: { path: "content/pizzas.json", schema: pizzasSchema },
  carte: { path: "content/carte.json", schema: carteSchema },
  infos: { path: "content/infos.json", schema: infosSchema },
  annonces: { path: "content/annonces.json", schema: annoncesSchema },
} as const;

export type ContentKey = keyof typeof CONTENT_FILES;

/** Lecture directe, sans cache : à utiliser avant toute écriture. */
export async function load<K extends ContentKey>(
  key: K,
): Promise<z.output<(typeof CONTENT_FILES)[K]["schema"]>> {
  const { path, schema } = CONTENT_FILES[key];
  const raw = JSON.parse(await readText(path));
  return schema.parse(raw) as z.output<(typeof CONTENT_FILES)[K]["schema"]>;
}

/**
 * Tout le contenu du site, mis en cache sans limite de durée et invalidé à
 * chaque enregistrement depuis l'admin (`updateTag(CONTENT_TAG)`).
 */
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG);

  const [pizzas, carte, infos, annonces] = await Promise.all([
    load("pizzas"),
    load("carte"),
    load("infos"),
    load("annonces"),
  ]);
  return { pizzas, carte, infos, annonces };
}

export async function saveContent<K extends ContentKey>(
  key: K,
  value: z.input<(typeof CONTENT_FILES)[K]["schema"]>,
  message: string,
  extraFiles: FileWrite[] = [],
) {
  await writeFiles([...extraFiles, serializeContent(key, value)], `admin: ${message}`);
}

/** Valide puis sérialise un fichier de contenu, prêt à être écrit. */
export function serializeContent<K extends ContentKey>(
  key: K,
  value: z.input<(typeof CONTENT_FILES)[K]["schema"]>,
): FileWrite {
  const { path, schema } = CONTENT_FILES[key];
  return { path, data: `${JSON.stringify(schema.parse(value), null, 2)}\n` };
}
