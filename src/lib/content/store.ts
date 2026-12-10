import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Stockage du contenu : de simples fichiers dans le dépôt Git.
 *
 * - En local (pas de variables GitHub) : lecture/écriture directe sur le disque.
 * - En production : lecture/écriture via l'API GitHub. Chaque modification
 *   faite dans l'admin devient un commit, ce qui donne un historique complet
 *   et la possibilité de revenir en arrière, sans base de données.
 */

export type StoreMode = "local" | "github";

export class StoreError extends Error {
  constructor(
    message: string,
    readonly code: "conflict" | "readonly" | "remote" = "remote",
  ) {
    super(message);
  }
}

function githubConfig() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  if (!token || !repo) return null;
  return {
    token,
    repo,
    branch: process.env.GITHUB_BRANCH || "main",
    // Surchargeable pour GitHub Enterprise ou les tests.
    api: process.env.GITHUB_API_URL || "https://api.github.com",
  };
}

export function storeMode(): StoreMode {
  return githubConfig() ? "github" : "local";
}

/**
 * Chemin disque, volontairement limité à deux dossiers connus statiquement :
 * le bundler n'embarque ainsi que `content/` et `public/images/`, pas tout le projet.
 */
function localPath(file: string) {
  if (file.startsWith("content/")) {
    return path.join(process.cwd(), "content", file.slice("content/".length));
  }
  return path.join(process.cwd(), "public", "images", file.slice("public/images/".length));
}

function safeRelative(relPath: string) {
  const normalized = path.posix.normalize(relPath).replace(/^\/+/, "");
  if (
    normalized.startsWith("..") ||
    !/^(content|public\/images)\//.test(normalized)
  ) {
    throw new Error(`Chemin non autorisé : ${relPath}`);
  }
  return normalized;
}

export async function readText(relPath: string): Promise<string> {
  const file = safeRelative(relPath);
  const gh = githubConfig();
  if (!gh) return readFile(localPath(file), "utf8");

  const res = await fetch(
    `${gh.api}/repos/${gh.repo}/contents/${file}?ref=${encodeURIComponent(gh.branch)}`,
    {
      headers: {
        Authorization: `Bearer ${gh.token}`,
        Accept: "application/vnd.github.raw+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    },
  );
  if (!res.ok) {
    throw new StoreError(`Lecture GitHub impossible (${res.status}) : ${file}`);
  }
  return res.text();
}

export async function writeContent(
  relPath: string,
  data: string | Buffer,
  message: string,
): Promise<void> {
  const file = safeRelative(relPath);
  const buffer = typeof data === "string" ? Buffer.from(data, "utf8") : data;
  const gh = githubConfig();

  if (!gh) {
    try {
      const target = localPath(file);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, buffer);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "EROFS" || code === "EACCES") {
        throw new StoreError(
          "Le site est en lecture seule : configurez GITHUB_TOKEN et GITHUB_REPOSITORY pour enregistrer depuis l'admin.",
          "readonly",
        );
      }
      throw error;
    }
  }

  const api = `${gh.api}/repos/${gh.repo}/contents/${file}`;
  const headers = {
    Authorization: `Bearer ${gh.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  // Le SHA actuel est requis pour mettre à jour un fichier existant.
  const current = await fetch(`${api}?ref=${encodeURIComponent(gh.branch)}`, {
    headers,
    cache: "no-store",
  });
  let sha: string | undefined;
  if (current.ok) {
    sha = ((await current.json()) as { sha: string }).sha;
  } else if (current.status !== 404) {
    throw new StoreError(`GitHub a répondu ${current.status}.`);
  }

  const res = await fetch(api, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message,
      content: buffer.toString("base64"),
      branch: gh.branch,
      sha,
    }),
  });
  if (res.status === 409 || res.status === 422) {
    throw new StoreError(
      "Le contenu a été modifié entre-temps. Rechargez la page puis réessayez.",
      "conflict",
    );
  }
  if (!res.ok) {
    throw new StoreError(`Enregistrement GitHub impossible (${res.status}).`);
  }
}
