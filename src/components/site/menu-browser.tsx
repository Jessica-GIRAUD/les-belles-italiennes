"use client";

import { Flame, Leaf, Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import {
  CATEGORY_LABELS,
  PIZZA_CATEGORIES,
  type Pizza,
  type PizzaCategory,
} from "@/lib/content/schema";
import { cn, normalize } from "@/lib/format";
import { PizzaCard } from "./pizza-card";

type Tab = "all" | PizzaCategory;
type Diet = "vegetarienne" | "piquante";

export function MenuBrowser({ pizzas }: { pizzas: Pizza[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [diets, setDiets] = useState<Diet[]>([]);
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const terms = normalize(deferredQuery).split(/\s+/).filter(Boolean);
    return pizzas.filter((p) => {
      if (tab !== "all" && p.category !== tab) return false;
      if (diets.some((d) => !p.tags.includes(d))) return false;
      if (terms.length === 0) return true;
      const haystack = normalize(
        [p.name, p.base, p.afterBake, p.note].filter(Boolean).join(" "),
      );
      return terms.every((t) => haystack.includes(t));
    });
  }, [pizzas, tab, diets, deferredQuery]);

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: pizzas.length, tomate: 0, bianca: 0, monde: 0 };
    for (const p of pizzas) c[p.category]++;
    return c;
  }, [pizzas]);

  const groups = PIZZA_CATEGORIES.map((cat) => ({
    cat,
    items: filtered.filter((p) => p.category === cat),
  })).filter((g) => g.items.length > 0);

  const hasFilters = tab !== "all" || diets.length > 0 || query.length > 0;
  const reset = () => {
    setTab("all");
    setDiets([]);
    setQuery("");
  };
  const toggleDiet = (d: Diet) =>
    setDiets((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));

  const tabs: { id: Tab; label: string }[] = [
    { id: "all", label: "Toutes" },
    ...PIZZA_CATEGORIES.map((c) => ({ id: c, label: CATEGORY_LABELS[c].title })),
  ];

  return (
    <div>
      <div className="sticky top-[var(--header-h)] z-30 -mx-4 border-b border-line/70 bg-cream/90 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-full sm:border sm:px-3 sm:shadow-[0_12px_30px_-24px_rgb(29_27_23/0.5)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Catégories de pizzas"
            className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none]"
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition",
                  tab === t.id
                    ? "bg-basil-700 text-white"
                    : "text-ink/70 hover:bg-basil-100 hover:text-basil-900",
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[0.7rem] tabular-nums",
                    tab === t.id ? "bg-white/20" : "bg-ink/[0.06]",
                  )}
                >
                  {counts[t.id]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex gap-2 lg:ml-auto">
            <label className="relative flex-1 lg:w-64 lg:flex-none">
              <span className="sr-only">Rechercher un ingrédient</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Burrata, chèvre, jambon…"
                className="h-10 w-full rounded-full border border-line bg-paper pr-4 pl-10 text-sm placeholder:text-muted/80 focus:border-basil-500 focus:outline-none"
              />
            </label>
            <DietToggle active={diets.includes("vegetarienne")} onClick={() => toggleDiet("vegetarienne")} label="Végétariennes">
              <Leaf className="size-4" aria-hidden />
            </DietToggle>
            <DietToggle active={diets.includes("piquante")} onClick={() => toggleDiet("piquante")} label="Piquantes">
              <Flame className="size-4" aria-hidden />
            </DietToggle>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered.length} pizza{filtered.length > 1 ? "s" : ""} affichée{filtered.length > 1 ? "s" : ""}
      </p>

      {groups.length === 0 ? (
        <div className="mt-12 rounded-4xl border border-dashed border-line bg-paper/60 px-6 py-16 text-center">
          <p className="font-display text-2xl text-basil-900">Aucune pizza ne correspond…</p>
          <p className="mt-2 text-muted">Essayez un autre ingrédient, ou appelez-nous : on adore les demandes spéciales.</p>
          <button type="button" onClick={reset} className="btn btn-basil mt-6">
            <X className="size-4" aria-hidden />
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-16">
          {groups.map(({ cat, items }) => (
            <section key={cat} aria-labelledby={`cat-${cat}`}>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="eyebrow">{CATEGORY_LABELS[cat].short}</p>
                  <h3 id={`cat-${cat}`} className="mt-1 font-display text-3xl font-medium text-basil-900 sm:text-4xl">
                    {CATEGORY_LABELS[cat].title}
                  </h3>
                </div>
                <p className="text-muted">{CATEGORY_LABELS[cat].subtitle}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((p) => (
                  <PizzaCard key={p.id} pizza={p} />
                ))}
              </div>
            </section>
          ))}
          {hasFilters && (
            <div className="text-center">
              <button type="button" onClick={reset} className="btn btn-ghost">
                <X className="size-4" aria-hidden />
                Voir toute la carte
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DietToggle({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={label}
      className={cn(
        "flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition",
        active
          ? "border-basil-700 bg-basil-700 text-white"
          : "border-line bg-paper text-ink/70 hover:border-basil-200 hover:text-basil-900",
      )}
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
