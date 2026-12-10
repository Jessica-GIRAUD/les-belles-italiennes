import { ArrowRight, Ban, Megaphone, Pizza, Sparkles, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteContent } from "@/lib/content";
import { storeMode } from "@/lib/content/store";
import { formatPrice } from "@/lib/format";

// Lit la session à chaque requête : pas de navigation instantanée.
export const instant = false;

export default async function AdminHome() {
  await requireAdmin();
  const { pizzas, annonces } = await getSiteContent();
  const featured = pizzas.find((p) => p.featured);
  const soldOut = pizzas.filter((p) => !p.available);
  const published = annonces.filter((a) => a.published);
  const github = storeMode() === "github";

  const stats = [
    { label: "Pizzas à la carte", value: pizzas.length, Icon: Pizza, href: "/admin/pizzas" },
    { label: "Épuisées ce soir", value: soldOut.length, Icon: Ban, href: "/admin/pizzas" },
    { label: "Annonces publiées", value: published.length, Icon: Megaphone, href: "/admin/annonces" },
  ];

  return (
    <>
      <p className="eyebrow">Buongiorno !</p>
      <h1 className="mt-2 font-script text-5xl leading-tight text-basil-900 sm:text-6xl">
        Que voulez-vous mettre à jour&nbsp;?
      </h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, Icon, href }) => (
          <Link key={label} href={href} className="group rounded-3xl border border-line bg-paper p-5 transition hover:border-basil-200 hover:shadow-md">
            <Icon className="size-5 text-basil-700" aria-hidden />
            <p className="mt-4 font-display text-4xl text-ink tabular-nums">{value}</p>
            <p className="text-sm text-muted">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Link href="/admin/pizzas" className="group flex overflow-hidden rounded-3xl bg-tomato-500 text-white">
          <div className="flex-1 p-6">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase opacity-90">
              <Sparkles className="size-3.5" aria-hidden /> Pizza du moment
            </p>
            <p className="mt-3 font-script text-4xl">{featured?.name ?? "Aucune"}</p>
            {featured && <p className="mt-1 opacity-90">{formatPrice(featured.price)}</p>}
            <p className="mt-6 inline-flex items-center gap-1 text-sm font-semibold">
              Changer <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
            </p>
          </div>
          {featured?.image && (
            <div className="relative w-2/5">
              <Image src={featured.image} alt="" fill sizes="240px" className="object-cover" />
            </div>
          )}
        </Link>

        <div className="rounded-3xl border border-line bg-paper p-6">
          <h2 className="font-display text-2xl font-semibold text-basil-900">Raccourcis</h2>
          <ul className="mt-4 divide-y divide-line">
            {[
              { href: "/admin/pizzas", text: "Marquer une pizza épuisée ce soir" },
              { href: "/admin/annonces", text: "Annoncer une fermeture ou un événement" },
              { href: "/admin/infos", text: "Modifier les horaires d'ouverture" },
              { href: "/admin/carte", text: "Changer les desserts ou suppléments" },
            ].map((l) => (
              <li key={l.text}>
                <Link href={l.href} className="group flex items-center justify-between py-3 text-sm font-medium text-ink/80 hover:text-basil-900">
                  {l.text}
                  <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-basil-700" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex gap-4 rounded-3xl border border-line bg-paper p-6">
        <Store className="mt-1 size-5 shrink-0 text-basil-700" aria-hidden />
        <div className="text-sm leading-relaxed text-muted">
          <p className="font-semibold text-ink">Comment sont publiées vos modifications ?</p>
          {github ? (
            <p className="mt-1">
              Tout est en ligne dès que vous enregistrez, photos comprises : il n&apos;y a rien à
              publier. Chaque modification est aussi gardée dans l&apos;historique du site (GitHub),
              ce qui permet de revenir en arrière en cas d&apos;erreur.
            </p>
          ) : (
            <p className="mt-1">
              Mode développement : les modifications sont écrites dans le dossier <code>content/</code> du
              projet. En production, configurez <code>GITHUB_TOKEN</code> et <code>GITHUB_REPOSITORY</code>.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
