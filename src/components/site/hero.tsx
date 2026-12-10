import { ArrowDown, Flame, Leaf, Phone, Wheat } from "lucide-react";
import Image from "next/image";
import type { Infos, Pizza } from "@/lib/content/schema";
import { formatPhone, formatPrice, phoneHref } from "@/lib/format";
import { OpenStatus } from "./open-status";

const PROOFS = [
  { Icon: Wheat, title: "48 h de maturation", text: "Pâte maison, farine italienne" },
  { Icon: Flame, title: "Four à bois", text: "Un vrai four Le Panyol" },
  { Icon: Leaf, title: "Bio, AOP & saison", text: "Des produits choisis" },
];

function RotatingBadge() {
  return (
    <div className="absolute -top-6 -left-4 z-10 grid size-32 place-items-center rounded-full bg-ochre-100 shadow-[0_18px_40px_-18px_rgb(29_27_23/0.45)] sm:-left-10 sm:size-36">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-spin-slow" aria-hidden>
        <defs>
          <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text className="fill-basil-900 text-[8.4px] font-semibold uppercase">
          <textPath href="#badge-circle" textLength="228" lengthAdjust="spacing">
            Cuite au feu de bois · Pâte maison ·
          </textPath>
        </text>
      </svg>
      <Flame className="size-8 text-tomato-500" aria-hidden />
      <span className="sr-only">Cuite au feu de bois, pâte maison</span>
    </div>
  );
}

export function Hero({ infos, hero }: { infos: Infos; hero?: Pizza }) {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Halos de couleur */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 right-[-10%] size-[46rem] rounded-full bg-basil-100 blur-3xl" />
        <div className="absolute top-1/2 -left-40 size-[28rem] rounded-full bg-ochre-100/70 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pt-8 pb-20 sm:px-6 sm:pt-14 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:px-8 lg:pt-16 lg:pb-28">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-basil-200 bg-paper/80 px-3 py-1.5 text-xs font-semibold text-basil-700 backdrop-blur">
            <span className="size-1.5 rounded-full bg-tomato-500" aria-hidden />
            Pizzeria au feu de bois · {infos.address.city} (Gers)
          </p>

          <h1 className="mt-6 font-display text-[clamp(2.75rem,6.6vw,5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-basil-900 text-balance">
            Pizzas napolitaines,{" "}
            <em className="font-script text-[1.12em] leading-[0.9] text-tomato-500">cuites au feu&nbsp;de&nbsp;bois.</em>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted text-pretty">
            Une pâte maison maturée 48 heures, des produits de saison, bio et AOP.
            Le goût des vacances en Italie, au cœur d&apos;une ancienne grange gersoise.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={phoneHref(infos.phone)} className="btn btn-primary h-13 px-6 text-base">
              <Phone className="size-4.5" aria-hidden />
              Commander au {formatPhone(infos.phone)}
            </a>
            <a href="#carte" className="btn btn-ghost h-13 px-6 text-base">
              Découvrir la carte
              <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>
          <OpenStatus hours={infos.hours} className="mt-5" />

          <ul className="mt-12 grid gap-5 border-t border-line pt-8 sm:grid-cols-3">
            {PROOFS.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paper text-basil-700 ring-1 ring-line">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[30rem] lg:mr-0">
          <RotatingBadge />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2.75rem] bg-flour shadow-[0_40px_80px_-40px_rgb(19_58_41/0.55)] ring-8 ring-paper">
            <Image
              src={hero?.image ?? "/images/pizzas/margherita-extra.jpg"}
              alt={hero ? `Pizza ${hero.name} sortie du four à bois` : "Pizza sortie du four à bois"}
              fill
              priority
              sizes="(min-width: 1024px) 30rem, 90vw"
              className="object-cover"
            />
          </div>

          <figure className="absolute -bottom-8 -left-2 w-36 rotate-[-4deg] rounded-3xl bg-paper p-2 shadow-[0_24px_50px_-24px_rgb(29_27_23/0.5)] sm:-left-12 sm:w-44">
            <Image
              src="/images/lieu/grange-terrasse.jpg"
              alt="La terrasse devant notre grange gersoise"
              width={320}
              height={320}
              className="aspect-square rounded-2xl object-cover"
            />
            <figcaption className="px-1 pt-2 pb-1 text-center text-xs font-semibold text-basil-900">
              Notre grange gersoise
            </figcaption>
          </figure>

          {hero && (
            <p className="absolute right-0 bottom-10 flex items-center gap-3 rounded-full bg-paper py-2 pr-4 pl-2 shadow-[0_18px_40px_-20px_rgb(29_27_23/0.5)] sm:-right-6">
              <span className="rounded-full bg-tomato-500 px-3 py-1.5 font-display text-sm whitespace-nowrap text-white">
                {formatPrice(hero.price)}
              </span>
              <span className="text-sm leading-tight">
                <span className="block font-semibold text-ink">{hero.name}</span>
                <span className="block text-xs text-muted">
                  {hero.featured
                    ? "Pizza du moment"
                    : hero.tags.includes("signature")
                      ? "Notre coup de cœur"
                      : "Cuite au feu de bois"}
                </span>
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

const INGREDIENTS = [
  "Mozzarella fior di latte",
  "Burrata AOP",
  "Parmesan affiné 24 mois",
  "Jambon de Parme",
  "Gorgonzola DOP",
  "Basilic frais",
  "Farine italienne",
  "Huile d'olive extra vierge",
  "Scamorza fumée",
  "Taleggio DOP",
];

export function IngredientMarquee() {
  const items = [...INGREDIENTS, ...INGREDIENTS];
  return (
    <div className="relative overflow-hidden bg-basil-700 py-4 text-basil-50" aria-hidden>
      <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-8 font-script text-2xl">
            {item}
            <span className="text-ochre not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
