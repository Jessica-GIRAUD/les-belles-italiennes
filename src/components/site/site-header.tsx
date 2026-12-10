"use client";

import { Menu, Phone, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { DayHours } from "@/lib/content/schema";
import { cn, formatPhone, phoneHref } from "@/lib/format";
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

export function SiteHeader({
  name,
  phone,
  hours,
}: {
  name: string;
  phone: string;
  hours: DayHours[];
}) {
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 12,
    () => false,
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300",
        scrolled || open
          ? "border-b border-line/80 bg-cream/85 shadow-[0_8px_30px_-20px_rgb(29_27_23/0.35)] backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3" aria-label={`${name}, retour en haut`}>
          <Image
            src="/images/logo.png"
            alt=""
            width={44}
            height={44}
            className="size-11 rounded-full shadow-sm ring-2 ring-paper"
            priority
          />
          <span className="font-display text-xl leading-none font-medium text-basil-900 italic sm:text-[1.4rem]">
            {name}
          </span>
        </a>

        <nav aria-label="Navigation principale" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-ink/75 transition hover:bg-basil-100/70 hover:text-basil-900"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-4">
          <OpenStatus hours={hours} className="hidden xl:inline-flex" />
          <a href={phoneHref(phone)} className="btn btn-primary hidden sm:inline-flex">
            <Phone className="size-4" aria-hidden />
            {formatPhone(phone)}
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-full border border-ink/10 bg-paper text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div
        id="menu-mobile"
        hidden={!open}
        className="fixed inset-x-0 top-[var(--header-h)] bottom-0 overflow-y-auto bg-cream px-6 pt-6 pb-10 lg:hidden"
      >
        <OpenStatus hours={hours} />
        <ul className="mt-6 space-y-1">
          {NAV.map((item, i) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 border-b border-line py-4 font-display text-3xl text-basil-900"
              >
                <span className="font-sans text-xs font-semibold text-tomato-500 tabular-nums">
                  0{i + 1}
                </span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={phoneHref(phone)} className="btn btn-primary mt-8 w-full text-base">
          <Phone className="size-4" aria-hidden />
          Appeler · {formatPhone(phone)}
        </a>
      </div>
    </header>
  );
}
