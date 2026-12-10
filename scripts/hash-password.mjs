#!/usr/bin/env node
// Génère la valeur de ADMIN_PASSWORD_HASH (et un SESSION_SECRET si besoin).
// Usage : npm run hash-password -- "mon mot de passe"
//         npm run hash-password            (saisie masquée)
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

async function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  rl._writeToOutput = (s) => rl.output.write(s.includes(question) ? s : "*");
  const answer = await new Promise((resolve) => rl.question(question, resolve));
  rl.close();
  process.stdout.write("\n");
  return answer;
}

const password = process.argv[2] ?? (await ask("Mot de passe admin : "));
if (!password || password.length < 10) {
  console.error("Le mot de passe doit faire au moins 10 caractères.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);

console.log("\nAjoutez ces lignes à .env.local (ou aux variables de l'hébergeur) :\n");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("base64")}:${hash.toString("base64")}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
