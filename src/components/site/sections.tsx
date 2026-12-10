import {
  CalendarClock,
  Clock,
  Flame,
  Leaf,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Sparkles,
  Wheat,
} from "lucide-react";
import Image from "next/image";
import type { Carte, Infos, Pizza } from "@/lib/content/schema";
import { formatPhone, formatPrice, phoneHref } from "@/lib/format";
import { DirectionsLink } from "./directions-link";
import { slotsLabel, sortWeek, DAY_NAMES } from "@/lib/hours";
import { FacebookIcon, InstagramIcon } from "./brand-icons";
import { HoursList } from "./hours-list";
import { MenuBrowser } from "./menu-browser";
import { OpenStatus } from "./open-status";

function SectionHeading({
  eyebrow,
  title,
  children,
  align = "left",
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02] font-medium tracking-[-0.015em] text-basil-900 text-balance">
        {title}
      </h2>
      {children && <div className="mt-5 text-lg leading-relaxed text-muted text-pretty">{children}</div>}
    </div>
  );
}

/* ───────────────────────── La carte ───────────────────────── */

export function MenuSection({ pizzas, carte }: { pizzas: Pizza[]; carte: Carte }) {
  return (
    <section id="carte" className="mx-auto max-w-7xl -scroll-mt-22 lg:-scroll-mt-30 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <SectionHeading eyebrow="Notre carte" title={<>Choisissez votre <em className="font-script text-[1.15em] text-tomato-500">belle</em>.</>}>
        Toutes nos pizzas sont cuites au feu de bois. Les ingrédients en{" "}
        <span className="font-semibold text-basil-700">vert</span> sont ajoutés après cuisson, pour garder
        toute leur fraîcheur.
      </SectionHeading>

      <div className="mt-12">
        <MenuBrowser pizzas={pizzas} />
      </div>

      <div className="mt-20 grid gap-5 lg:grid-cols-3">
        <div className="reveal rounded-4xl bg-basil-50 p-7 ring-1 ring-basil-100 lg:col-span-2">
          <h3 className="font-script text-3xl text-basil-900">Nos bases, faites maison</h3>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {carte.sauces.map((s) => (
              <div key={s.name} className="rounded-3xl bg-paper p-5">
                <p className="font-semibold text-ink">{s.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.description}</p>
              </div>
            ))}
          </div>
          {carte.allergenNote && (
            <p className="mt-5 flex gap-2 text-sm text-basil-900">
              <Leaf className="mt-0.5 size-4 shrink-0" aria-hidden />
              {carte.allergenNote}
            </p>
          )}
        </div>
        <div className="reveal rounded-4xl bg-paper p-7 ring-1 ring-line">
          <h3 className="flex items-center gap-2 font-display text-2xl font-medium text-basil-900">
            <Plus className="size-5 text-tomato-500" aria-hidden />
            Suppléments
          </h3>
          <ul className="mt-4 divide-y divide-line">
            {carte.supplements.map((s) => (
              <li key={s.name} className="flex justify-between gap-4 py-2.5 text-[0.95rem]">
                <span className="text-ink/80">{s.name}</span>
                <span className="font-semibold text-ink tabular-nums">{formatPrice(s.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Pizza du moment ───────────────────────── */

export function FeaturedPizza({ pizza, phone }: { pizza?: Pizza; phone: string }) {
  if (!pizza) return null;
  return (
    <section id="moment" className="px-4 sm:px-6 lg:px-8">
      <div className="reveal relative mx-auto grid max-w-7xl overflow-hidden rounded-5xl bg-tomato-500 text-white lg:grid-cols-2">
        <div aria-hidden className="grain absolute inset-0 opacity-60" />
        <div className="relative order-2 p-8 sm:p-12 lg:order-1 lg:p-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            Pizza du moment
          </p>
          <h2 className="mt-6 font-script text-[clamp(3rem,7vw,5.25rem)] leading-none">
            {pizza.name}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/90">{pizza.base}</p>
          {pizza.afterBake && (
            <p className="mt-3 max-w-md text-white/90">
              <span className="font-semibold">Après cuisson : </span>
              {pizza.afterBake}
            </p>
          )}
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <span className="font-display text-5xl font-medium">{formatPrice(pizza.price)}</span>
            <a href={phoneHref(phone)} className="btn h-13 bg-white px-6 text-base text-tomato-600 hover:bg-tomato-50">
              <Phone className="size-4" aria-hidden />
              Je la réserve
            </a>
          </div>
          {!pizza.available && (
            <p className="mt-6 inline-flex rounded-full bg-ink/30 px-3 py-1.5 text-sm font-semibold">
              Victime de son succès ce soir, revenez vite !
            </p>
          )}
        </div>
        <div className="relative order-1 min-h-80 lg:order-2 lg:min-h-[34rem]">
          {pizza.image && (
            <Image
              src={pizza.image}
              alt={`Pizza ${pizza.name}`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Sur commande & desserts ───────────────────────── */

export function SpecialsSection({ carte }: { carte: Carte }) {
  return (
    <section id="sur-commande" className="mx-auto max-w-7xl -scroll-mt-22 lg:-scroll-mt-30 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading eyebrow="Au gré de vos envies" title="Pour vos grandes tablées">
          Anniversaires, apéros entre amis, fêtes de famille : nos formats à partager.
        </SectionHeading>
        <p className="flex max-w-sm items-start gap-3 rounded-3xl bg-ochre-100 p-4 text-sm font-medium text-[#6b480d]">
          <CalendarClock className="mt-0.5 size-5 shrink-0" aria-hidden />
          {carte.specialsNote}
        </p>
      </div>

      <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-4 px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {carte.specials.map((s) => (
          <article key={s.id} className="reveal w-[78vw] max-w-sm shrink-0 snap-start sm:w-auto sm:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-4xl bg-flour">
              {s.image && (
                <Image src={s.image} alt={s.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 78vw" className="object-cover" />
              )}
              {s.formats && (
                <span className="absolute top-3 left-3 rounded-full bg-paper/95 px-3 py-1 text-xs font-semibold text-basil-900">
                  {s.formats}
                </span>
              )}
            </div>
            <h3 className="mt-4 font-display text-xl font-medium text-basil-900">{s.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.description}</p>
          </article>
        ))}
      </div>

      <div className="reveal mt-20 grid overflow-hidden rounded-5xl bg-paper ring-1 ring-line md:grid-cols-[2fr_3fr]">
        <div className="relative min-h-72">
          <Image src="/images/pizzas/desserts.jpg" alt="Nos desserts maison en verrines" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </div>
        <div className="p-8 sm:p-12">
          <p className="eyebrow">Pour finir en douceur</p>
          <h3 className="mt-3 font-display text-4xl font-medium text-basil-900">Nos desserts maison</h3>
          <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {carte.desserts.map((d) => (
              <li key={d.id} className="border-l-2 border-tomato-500 pl-4">
                <p className="font-display text-xl text-ink">{d.name}</p>
                {d.description && <p className="text-sm text-muted">{d.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Notre histoire ───────────────────────── */

const VALUES = [
  { Icon: Wheat, title: "Pâte maturée 48 h", text: "Farine italienne, pâtons reposés au moins deux jours." },
  { Icon: Flame, title: "Four Le Panyol", text: "Un vrai four à bois pour une cuisson napolitaine." },
  { Icon: Leaf, title: "Saison, bio & AOP", text: "Des produits italiens choisis avec soin." },
];

export function StorySection({ infos }: { infos: Infos }) {
  return (
    <section id="histoire" className="-scroll-mt-22 lg:-scroll-mt-30 bg-basil-50 py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="reveal grid grid-cols-6 grid-rows-6 gap-4 [aspect-ratio:1/1.05]">
          <div className="relative col-span-4 row-span-4 overflow-hidden rounded-t-[999px] rounded-b-4xl">
            <Image src="/images/lieu/grange-facade.jpg" alt="Façade en briques de la grange gersoise" fill sizes="(min-width: 1024px) 30vw, 66vw" className="object-cover" />
          </div>
          <div className="relative col-span-2 col-start-5 row-span-3 row-start-2 overflow-hidden rounded-4xl">
            <Image src="/images/lieu/feu.jpg" alt="Les flammes du four à bois" fill sizes="(min-width: 1024px) 15vw, 33vw" className="object-cover" />
          </div>
          <div className="relative col-span-3 col-start-2 row-span-2 row-start-5 overflow-hidden rounded-4xl">
            <Image src="/images/lieu/four.jpg" alt="Le four à bois et une pizza qui en sort" fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
          </div>
          <div className="col-span-2 col-start-5 row-span-2 row-start-5 grid place-items-center rounded-4xl bg-tomato-500 p-3 text-center text-white">
            <p className="font-script text-lg leading-tight sm:text-2xl">
              Rénovée en famille, <br />entre amis
            </p>
          </div>
        </div>

        <div>
          <SectionHeading eyebrow="Notre histoire" title={<>Le goût des vacances <em className="font-script text-[1.12em] text-tomato-500">en Italie</em>.</>} />
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/75">
            {infos.story.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            {VALUES.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-3xl bg-paper p-5 ring-1 ring-basil-100">
                <Icon className="size-6 text-basil-700" aria-hidden />
                <p className="mt-3 font-semibold text-ink">{title}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Kiosque ───────────────────────── */

export function KioskSection({ kiosk }: { kiosk: Infos["kiosk"] }) {
  if (!kiosk.enabled) return null;
  return (
    <section id="kiosque" className="mx-auto max-w-7xl -scroll-mt-22 lg:-scroll-mt-30 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="reveal grid items-center gap-10 overflow-hidden rounded-5xl bg-ochre-100 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:p-14">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-4xl ring-8 ring-paper/70">
          <Image src="/images/lieu/kiosque.jpg" alt="Le distributeur de pizzas devant la pizzeria" fill sizes="(min-width: 1024px) 24rem, 90vw" className="object-cover" />
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-xs font-bold text-basil-900">
            <Clock className="size-3.5" aria-hidden />
            24 h/24 · 7 j/7
          </span>
        </div>
        <div>
          <p className="eyebrow text-[#7a5310]!">Même quand on est fermés</p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[1.02] font-medium text-basil-900">
            {kiosk.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink/75">{kiosk.text}</p>
          {kiosk.pizzas.length > 0 && (
            <>
              <p className="mt-8 text-sm font-semibold text-ink">Dans le kiosque en ce moment :</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {kiosk.pizzas.map((p) => (
                  <li key={p} className="rounded-full bg-paper px-4 py-2 font-display text-lg text-basil-900">
                    {p}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Horaires & accès ───────────────────────── */

export function VisitSection({ infos }: { infos: Infos }) {
  const { address } = infos;
  return (
    <section id="infos" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8 lg:pb-32">
      <SectionHeading eyebrow="Horaires & accès" title="On vous attend !" align="center">
        {infos.orderingNote}
      </SectionHeading>

      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        <div className="reveal rounded-5xl bg-paper p-7 ring-1 ring-line sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-3xl font-medium text-basil-900">Horaires</h3>
            <OpenStatus hours={infos.hours} closures={infos.closures} />
          </div>
          <div className="mt-6">
            <HoursList hours={infos.hours} closures={infos.closures} />
          </div>
        </div>

        <div className="reveal flex flex-col overflow-hidden rounded-5xl bg-paper ring-1 ring-line">
          <div className="relative h-56 sm:h-64">
            <Image src="/images/lieu/grange.jpg" alt="La pizzeria, dans une ancienne grange gersoise" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-1 flex-col p-7 sm:p-10">
            <h3 className="font-display text-3xl font-medium text-basil-900">Nous trouver</h3>
            <ul className="mt-6 space-y-4 text-[1.05rem]">
              <li className="flex gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-tomato-500" aria-hidden />
                <address className="not-italic">
                  {address.street}
                  <br />
                  {address.postalCode} {address.city}
                </address>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-1 size-5 shrink-0 text-tomato-500" aria-hidden />
                <a href={phoneHref(infos.phone)} className="font-semibold underline-offset-4 hover:underline">
                  {formatPhone(infos.phone)}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-1 size-5 shrink-0 text-tomato-500" aria-hidden />
                <a href={`mailto:${infos.email}`} className="break-all underline-offset-4 hover:underline">
                  {infos.email}
                </a>
              </li>
            </ul>
            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              <DirectionsLink address={address} className="btn btn-basil">
                <Navigation className="size-4" aria-hidden />
                Itinéraire
              </DirectionsLink>
              <a href={phoneHref(infos.phone)} className="btn btn-ghost">
                <Phone className="size-4" aria-hidden />
                Appeler
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Pied de page ───────────────────────── */

export function SiteFooter({ infos }: { infos: Infos }) {
  const week = sortWeek(infos.hours);
  return (
    <footer className="grain bg-basil-900 pb-28 text-basil-50 lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-4">
            <Image src="/images/logo.png" alt="" width={64} height={64} className="size-16 rounded-full ring-2 ring-basil-50/20" />
            <div>
              <p className="font-script text-3xl">{infos.name}</p>
              <p className="text-sm text-basil-50/70">{infos.tagline}</p>
            </div>
          </div>
          <div className="mt-8 flex gap-3">
            {infos.socials.instagram && (
              <a href={infos.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-11 place-items-center rounded-full bg-basil-50/10 transition hover:bg-basil-50/20">
                <InstagramIcon className="size-5" />
              </a>
            )}
            {infos.socials.facebook && (
              <a href={infos.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid size-11 place-items-center rounded-full bg-basil-50/10 transition hover:bg-basil-50/20">
                <FacebookIcon className="size-5" />
              </a>
            )}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-ochre uppercase">Horaires</p>
          <dl className="mt-4 space-y-1.5 text-sm">
            {week.map(({ day, slots }) => (
              <div key={day} className="flex justify-between gap-4">
                <dt className="text-basil-50/70">{DAY_NAMES[day]}</dt>
                <dd className="tabular-nums">{slotsLabel(slots)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-ochre uppercase">Contact</p>
          <address className="mt-4 space-y-1.5 text-sm not-italic">
            <p>{infos.address.street}</p>
            <p>
              {infos.address.postalCode} {infos.address.city}
            </p>
            <p className="pt-2">
              <a href={phoneHref(infos.phone)} className="font-semibold hover:underline">
                {formatPhone(infos.phone)}
              </a>
            </p>
            <p>
              <a href={`mailto:${infos.email}`} className="break-all hover:underline">
                {infos.email}
              </a>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-basil-50/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-basil-50/60 sm:px-6 lg:px-8">
          <p>© {infos.name}. Pizzas cuites au feu de bois.</p>
          <a href="/admin" className="hover:text-basil-50">
            Espace gérant
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── Barre d'action mobile ───────────────────────── */

export function MobileActionBar({ infos }: { infos: Infos }) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-full bg-paper/90 p-1.5 shadow-[0_18px_50px_-12px_rgb(29_27_23/0.45)] ring-1 ring-line backdrop-blur-xl lg:hidden">
      <a href={phoneHref(infos.phone)} className="btn btn-primary flex-1">
        <Phone className="size-4" aria-hidden />
        Commander
      </a>
      <DirectionsLink address={infos.address} className="btn btn-ghost flex-1">
        <Navigation className="size-4" aria-hidden />
        Y aller
      </DirectionsLink>
    </div>
  );
}
