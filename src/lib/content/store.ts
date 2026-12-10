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

/** Lecture d'un fichier binaire (photos envoyées depuis l'admin). */
export async function readBinary(relPath: string): Promise<Buffer | null> {
  const file = safeRelative(relPath);
  const gh = githubConfig();
  if (!gh) {
    try {
      return await readFile(localPath(file));
    } catch {
      return null;
    }
  }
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
  if (res.status === 404) return null;
  if (!res.ok) throw new StoreError(`Lecture GitHub impossible (${res.status}) : ${file}`);
  return Buffer.from(await res.arrayBuffer());
}

export type FileWrite = { path: string; data: string | Buffer };

/**
 * Écrit un ou plusieurs fichiers. En production, le tout forme UN SEUL commit
 * (photo + JSON ensemble).
 */
export async function writeFiles(files: FileWrite[], message: string): Promise<void> {
  const entries = files.map((f) => ({
    path: safeRelative(f.path),
    buffer: typeof f.data === "string" ? Buffer.from(f.data, "utf8") : f.data,
  }));
  const gh = githubConfig();

  if (!gh) {
    try {
      for (const { path: file, buffer } of entries) {
        const target = localPath(file);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, buffer);
      }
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

  // API Git bas niveau : blobs → arbre → commit → avancement de la branche.
  const base = `${gh.api}/repos/${gh.repo}/git`;
  const call = async <T>(url: string, method = "GET", body?: unknown): Promise<T> => {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${gh.token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    if (res.status === 409 || (method === "PATCH" && res.status === 422)) {
      throw new StoreError(
        "Le contenu a été modifié entre-temps. Rechargez la page puis réessayez.",
        "conflict",
      );
    }
    if (!res.ok) throw new StoreError(`Enregistrement GitHub impossible (${res.status}).`);
    return (await res.json()) as T;
  };

  const ref = `heads/${gh.branch}`;
  const head = await call<{ object: { sha: string } }>(`${base}/ref/${ref}`);
  const parent = await call<{ tree: { sha: string } }>(`${base}/commits/${head.object.sha}`);

  const tree = await Promise.all(
    entries.map(async ({ path: file, buffer }) => {
      const blob = await call<{ sha: string }>(`${base}/blobs`, "POST", {
        content: buffer.toString("base64"),
        encoding: "base64",
      });
      return { path: file, mode: "100644", type: "blob", sha: blob.sha };
    }),
  );
  const newTree = await call<{ sha: string }>(`${base}/trees`, "POST", {
    base_tree: parent.tree.sha,
    tree,
  });
  const commit = await call<{ sha: string }>(`${base}/commits`, "POST", {
    message,
    tree: newTree.sha,
    parents: [head.object.sha],
  });
  // force: false → refusé si quelqu'un a poussé entre-temps (pas d'écrasement).
  await call(`${base}/refs/${ref}`, "PATCH", { sha: commit.sha, force: false });
}
