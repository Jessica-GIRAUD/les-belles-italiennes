# Les Belles Italiennes

Site vitrine et espace gérant de la pizzeria **Les Belles Italiennes** (Ségoufielle, Gers).
Un seul projet Next.js remplace l'ancien couple React (CRA) + API Express/MySQL.

- **Site public** : carte filtrable (base, recherche par ingrédient, végétarien/piquant),
  pizza du moment, formats à commander, desserts, histoire, kiosque 24/7, horaires avec
  statut « Ouvert / Fermé » en temps réel, bouton d'appel permanent sur mobile.
- **Espace gérant** (`/admin`) : pizzas (ajout, modification, photo, « épuisée ce soir »,
  pizza du moment, ordre), carte (suppléments, desserts, formats), annonces programmables,
  infos et horaires.

## Stack

Next.js 16 (App Router, Cache Components, Server Actions) · React 19 · TypeScript ·
Tailwind CSS 4 · Zod 4 · jose · lucide-react · sonner.

## Démarrer

```bash
npm install
npm run hash-password        # génère ADMIN_PASSWORD_HASH et SESSION_SECRET
cp .env.example .env.local   # puis collez les deux valeurs
npm run dev                  # http://localhost:3000, admin sur /admin
```

Scripts : `dev`, `build`, `start`, `lint`, `typecheck`, `hash-password`.

## Pas de base de données : le contenu vit dans le dépôt

Tout le contenu éditable est dans `content/*.json`, validé par Zod (`src/lib/content/schema.ts`) :

| Fichier | Contenu |
| --- | --- |
| `content/pizzas.json` | Les pizzas (ordre du fichier = ordre sur la carte) |
| `content/carte.json` | Bases, allergènes, suppléments, formats sur commande, desserts |
| `content/infos.json` | Coordonnées, horaires, réseaux, histoire, kiosque |
| `content/annonces.json` | Bandeaux d'annonce (dates de début/fin facultatives) |

**Pourquoi ?** Quelques dizaines d'éléments, un seul éditeur, des modifications
occasionnelles : une base de données ajouterait un service à héberger, payer, sauvegarder
et sécuriser, sans rien apporter. Un CRUD a besoin d'un *stockage persistant*, pas forcément
d'une base. Ici, chaque enregistrement depuis l'admin devient un commit : historique
complet, retour arrière possible, sauvegarde gratuite.

**Comment ?** (`src/lib/content/store.ts`)

- **En local** (sans variables GitHub) : l'admin écrit directement dans `content/`.
- **En production** : les hébergeurs serverless (Vercel, Netlify…) ont un disque en lecture
  seule. L'admin lit et écrit donc via l'API GitHub (`GITHUB_TOKEN`, `GITHUB_REPOSITORY`).
  Le site public est une page statique mise en cache (`"use cache"`), invalidée à chaque
  enregistrement (`updateTag`) : les changements de texte, prix ou disponibilité sont en
  ligne **immédiatement**. Les nouvelles photos (fichiers dans `public/images/pizzas/`)
  apparaissent après le redéploiement automatique déclenché par le commit (~1 à 2 min).
- Les conflits sont gérés : si le fichier a changé entre-temps, GitHub refuse l'écriture et
  l'admin demande de recharger.

**Quand passer à une base ?** Commandes en ligne, réservations, plusieurs éditeurs
simultanés, ou écritures très fréquentes. La couche `store.ts` est le seul endroit à adapter.

## Authentification

Un seul compte gérant, sans table d'utilisateurs :

- mot de passe haché en **scrypt** dans `ADMIN_PASSWORD_HASH` ;
- session = JWT HS256 signé avec `SESSION_SECRET`, en cookie `httpOnly` (14 jours) ;
- `src/proxy.ts` redirige vers `/admin/login` sans cookie (vérification optimiste), puis
  **chaque page et chaque Server Action** revérifie la signature (`requireAdmin()`) ;
- 5 tentatives de connexion par IP et par 15 min (en mémoire, par instance).

Changer le mot de passe : `npm run hash-password`, puis mettre à jour la variable chez
l'hébergeur. L'ancien flux « mot de passe oublié » par e-mail n'est plus nécessaire.

## Déployer (Vercel recommandé)

1. Pousser ce dépôt sur GitHub.
2. Importer le projet dans Vercel.
3. Créer un jeton GitHub *fine-grained* limité à ce dépôt, permission **Contents : Read and write**.
4. Variables d'environnement : `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `GITHUB_TOKEN`,
   `GITHUB_REPOSITORY` (`proprietaire/depot`), `GITHUB_BRANCH`, `NEXT_PUBLIC_SITE_URL`.
5. Brancher le domaine `lesbellesitaliennes.fr`.

## Structure

```
content/                    contenu éditable (JSON)
public/images/              logo, photos des pizzas et du lieu
scripts/hash-password.mjs   génération du hash et du secret
src/app/page.tsx            site public
src/app/admin/              connexion, Server Actions, écrans gérant
src/components/site/        composants du site public
src/components/admin/       composants de l'admin
src/lib/content/            schémas Zod, lecture/écriture, cache
src/lib/auth/               mot de passe et session
src/lib/hours.ts            calcul ouvert/fermé (fuseau Europe/Paris)
src/proxy.ts                garde optimiste de /admin
```
