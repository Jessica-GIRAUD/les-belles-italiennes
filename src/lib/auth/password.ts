import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

/**
 * Vérifie un mot de passe contre ADMIN_PASSWORD_HASH,
 * au format `scrypt:<sel base64>:<hash base64>`
 * (généré par `npm run hash-password`).
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (!stored) {
    throw new Error(
      "ADMIN_PASSWORD_HASH n'est pas défini. Lancez `npm run hash-password`.",
    );
  }
  const [scheme, saltB64, hashB64] = stored.split(":");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) {
    throw new Error("ADMIN_PASSWORD_HASH a un format invalide.");
  }
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scryptAsync(
    password,
    Buffer.from(saltB64, "base64"),
    expected.length,
  );
  return timingSafeEqual(actual, expected);
}
