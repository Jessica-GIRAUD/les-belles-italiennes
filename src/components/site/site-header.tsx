"use client";

import { ArrowRight, Menu, Navigation, Phone, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Closure, DayHours } from "@/lib/content/schema";
import { cn, formatPhone, phoneHref } from "@/lib/format";
import { DirectionsLink } from "./directions-link";
import { OpenStatus } from "./open-status";

const NAV = [
  { href: "#carte", label: "La carte" },
  { href: "#moment", label: "Pizza du moment" },
  { href: "#histoire", label: "Notre histoire" },
  { href: "#kiosque", label: "Kiosque 24/7" },
  { href: "#infos", label: "Horaires & accès" },
];

const subscribeScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

function Brand({
  name,
  hours,
  closures,
}: {
  name: string;
  hours?: DayHours[];
  closures?: Closure[];
}) {
  return (
    <>
      <Image
        src="/images/logo.png"
        alt=""
        width={44}
        height={44}
        className="size-11 rounded-full shadow-sm ring-2 ring-paper"
        priority
      />
      <span className="flex flex-col gap-1">
        <span className="font-script text-[1.65rem] leading-none whitespace-nowrap text-basil-900 sm:text-[1.9rem] lg:text-[1.75rem] xl:text-[1.9rem]">
          {name}
        </span>
        {/* Sous le nom tant que la place manque à côté du téléphone. */}
        {hours && (
          <OpenStatus hours={hours} closures={closures} short variant="inline" className="xl:hidden" />
        )}
      </span>
    </>
  );
}

export function SiteHeader({
  name,
  phone,
  hours,
  closures,
  address,
}: {
  name: string;
  phone: string;
  hours: DayHours[];
  closures: Closure[];
  address: { street: string; postalCode: string; city: string };
}) {
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 12,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = openRef.current;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300",
          scrolled
            ? "border-b border-line/80 bg-cream/85 shadow-[0_8px_30px_-20px_rgb(29_27_23/0.35)] backdrop-blur-xl"
            : "border-b border-transparent",
        )}
      >
        <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex shrink-0 items-center gap-3" aria-label={`${name}, retour en haut`}>
            <Brand name={name} hours={hours} closures={closures} />
          </a>

          <nav aria-label="Navigation principale" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-0.5 2xl:gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap text-ink/75 transition hover:bg-basil-100/70 hover:text-basil-900 2xl:px-3"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-3 2xl:gap-3">
            <OpenStatus hours={hours} closures={closures} short className="hidden xl:inline-flex" />
            <a
              href={phoneHref(phone)}
              className="btn btn-primary hidden sm:inline-flex lg:px-3.5 xl:px-5"
              aria-label={`Appeler le ${formatPhone(phone)}`}
            >
              <Phone className="size-4" aria-hidden />
              {/* Entre 1024 et 1280 px, la navigation prend la place : icône seule. */}
              <span className="lg:hidden xl:inline">{formatPhone(phone)}</span>
            </a>
            <button
              ref={openRef}
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-11 place-items-center rounded-full border border-ink/10 bg-paper text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/*
        Menu mobile plein écran. Volontairement HORS du <header> : le flou
        (backdrop-filter) de l'en-tête enfermerait un enfant en position fixe
        dans la hauteur de l'en-tête.
      */}
      <div
        id="menu-mobile"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-cream lg:hidden"
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center gap-3 border-b border-line px-4 sm:px-6">
          <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-3">
            <Brand name={name} />
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="ml-auto grid size-11 place-items-center rounded-full border border-ink/10 bg-paper text-ink"
            aria-label="Fermer le menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Navigation principale" className="flex-1 px-4 pt-4 sm:px-6">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-line py-4 font-display text-xl text-basil-900 active:bg-basil-50"
                >
                  {item.label}
                  <ArrowRight className="size-4 text-tomato-500" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-line bg-paper px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
          <OpenStatus hours={hours} closures={closures} />
          <a href={phoneHref(phone)} className="btn btn-primary w-full text-base">
            <Phone className="size-4" aria-hidden />
            Commander · {formatPhone(phone)}
          </a>
          <DirectionsLink address={address} className="btn btn-ghost w-full text-base">
            <Navigation className="size-4" aria-hidden />
            Itinéraire
          </DirectionsLink>
        </div>
      </div>
    </>
  );
}
