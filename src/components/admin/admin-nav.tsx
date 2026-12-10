"use client";

import {
  ExternalLink,
  GitBranch,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Pizza,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import type { StoreMode } from "@/lib/content/store";
import { cn } from "@/lib/format";

const LINKS = [
  { href: "/admin", label: "Accueil", Icon: LayoutDashboard },
  { href: "/admin/pizzas", label: "Pizzas", Icon: Pizza },
  { href: "/admin/carte", label: "Carte", Icon: UtensilsCrossed },
  { href: "/admin/annonces", label: "Annonces", Icon: Megaphone },
  { href: "/admin/infos", label: "Infos & horaires", short: "Infos", Icon: Store },
];

export function AdminNav({ mode }: { mode: StoreMode }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-paper px-4 py-6 lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <Image src="/images/logo.png" alt="" width={40} height={40} className="size-10 rounded-full" />
          <span className="leading-tight">
            <span className="block font-script text-xl text-basil-900">Les Belles Italiennes</span>
            <span className="block text-xs text-muted">Espace gérant</span>
          </span>
        </Link>
        <nav className="mt-8 flex-1" aria-label="Administration">
          <ul className="space-y-1">
            {LINKS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                    isActive(href)
                      ? "bg-basil-700 text-white"
                      : "text-ink/70 hover:bg-basil-50 hover:text-basil-900",
                  )}
                >
                  <Icon className="size-4.5" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-2">
          <ModeBadge mode={mode} />
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink/70 hover:bg-basil-50">
            <ExternalLink className="size-4.5" aria-hidden />
            Voir le site
          </a>
          <form action={logout}>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink/70 hover:bg-tomato-50 hover:text-tomato-600">
              <LogOut className="size-4.5" aria-hidden />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile : barre du haut + onglets en bas */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
        <Image src="/images/logo.png" alt="" width={32} height={32} className="size-8 rounded-full" />
        <span className="font-script text-xl text-basil-900">Les Belles Italiennes</span>
        <a href="/" target="_blank" className="ml-auto grid size-10 place-items-center rounded-full text-ink/70 hover:bg-ink/5" aria-label="Voir le site">
          <ExternalLink className="size-4.5" />
        </a>
        <form action={logout}>
          <button className="grid size-10 place-items-center rounded-full text-ink/70 hover:bg-ink/5" aria-label="Se déconnecter">
            <LogOut className="size-4.5" />
          </button>
        </form>
      </header>
      <nav aria-label="Administration" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="grid grid-cols-5">
          {LINKS.map(({ href, label, short, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[0.7rem] font-semibold",
                  isActive(href) ? "text-basil-700" : "text-ink/55",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {short ?? label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

function ModeBadge({ mode }: { mode: StoreMode }) {
  const github = mode === "github";
  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs",
        github ? "bg-basil-50 text-basil-900" : "bg-ochre-100 text-[#6b480d]",
      )}
      title={
        github
          ? "Rien à publier : chaque enregistrement est en ligne immédiatement, et gardé dans l'historique GitHub."
          : "Les modifications sont écrites dans le dossier content/ du projet."
      }
    >
      {github ? <GitBranch className="mt-0.5 size-3.5 shrink-0" /> : <HardDrive className="mt-0.5 size-3.5 shrink-0" />}
      {github ? "En ligne dès l'enregistrement" : "Mode local (développement)"}
    </p>
  );
}
