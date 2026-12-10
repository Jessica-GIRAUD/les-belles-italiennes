"use client";

import {
  ArrowDown,
  ArrowUp,
  House,
  ImageOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  deletePizza,
  movePizza,
  savePizza,
  setPizzaFlag,
  type ActionResult,
  type PizzaInput,
} from "@/app/admin/actions";
import {
  CATEGORY_LABELS,
  PIZZA_CATEGORIES,
  PIZZA_TAGS,
  TAG_LABELS,
  type Pizza,
  type PizzaCategory,
} from "@/lib/content/schema";
import { cn, formatPrice, normalize } from "@/lib/format";
import {
  ConfirmDialog,
  Field,
  ImagePicker,
  Input,
  PageHeader,
  Sheet,
  SubmitButton,
  Switch,
  Textarea,
} from "./ui";

function notify(result: ActionResult) {
  if (result.ok) toast.success(result.message);
  else toast.error(result.error);
  return result.ok;
}

type Flag = "available" | "featured" | "hero";
/** Une seule pizza à la fois peut porter ces drapeaux. */
const EXCLUSIVE: Flag[] = ["featured", "hero"];

type Optimistic =
  | { type: "flag"; id: string; flag: Flag; value: boolean }
  | { type: "delete"; id: string };

export function PizzasManager({ pizzas }: { pizzas: Pizza[] }) {
  const [optimistic, apply] = useOptimistic(pizzas, (state, action: Optimistic) => {
    if (action.type === "delete") return state.filter((p) => p.id !== action.id);
    return state.map((p) => {
      if (p.id === action.id) return { ...p, [action.flag]: action.value };
      if (EXCLUSIVE.includes(action.flag) && action.value) return { ...p, [action.flag]: false };
      return p;
    });
  });
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PizzaCategory | "all">("all");
  const [editing, setEditing] = useState<Pizza | "new" | null>(null);
  const [deleting, setDeleting] = useState<Pizza | null>(null);
  const [deletePending, startDelete] = useTransition();

  const visible = useMemo(() => {
    const q = normalize(query);
    return optimistic.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!q || normalize(`${p.name} ${p.base} ${p.afterBake ?? ""}`).includes(q)),
    );
  }, [optimistic, query, category]);

  const toggle = (pizza: Pizza, flag: Flag) => {
    const value = !pizza[flag];
    startTransition(async () => {
      apply({ type: "flag", id: pizza.id, flag, value });
      notify(await setPizzaFlag(pizza.id, flag, value));
    });
  };

  const move = (pizza: Pizza, direction: -1 | 1) =>
    startTransition(async () => {
      const result = await movePizza(pizza.id, direction);
      if (!result.ok) toast.error(result.error);
    });

  return (
    <>
      <PageHeader
        title="Pizzas"
        description="Marquez une pizza épuisée en un geste, choisissez la pizza du moment, modifiez prix et garnitures."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn btn-primary">
            <Plus className="size-4" aria-hidden />
            Nouvelle pizza
          </button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Rechercher</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une pizza ou un ingrédient" className="pl-10" />
        </label>
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-paper p-1 ring-1 ring-line">
          {(["all", ...PIZZA_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "h-9 shrink-0 rounded-lg px-3 text-sm font-semibold transition",
                category === c ? "bg-basil-700 text-white" : "text-ink/70 hover:bg-basil-50",
              )}
            >
              {c === "all" ? "Toutes" : CATEGORY_LABELS[c].short}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-line bg-paper p-10 text-center text-muted">Aucune pizza trouvée.</p>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((pizza) => (
            <li
              key={pizza.id}
              className={cn(
                "flex items-center gap-3 rounded-2xl border border-line bg-paper p-2.5 pr-3 transition sm:gap-4",
                !pizza.available && "bg-paper/60",
              )}
            >
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-flour sm:size-18">
                {pizza.image ? (
                  <Image src={pizza.image} alt="" fill sizes="72px" className={cn("object-cover", !pizza.available && "grayscale")} />
                ) : (
                  <ImageOff className="absolute inset-0 m-auto size-5 text-muted/60" aria-hidden />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={cn("font-display text-lg text-basil-900", !pizza.available && "text-muted line-through")}>
                    {pizza.name}
                  </span>
                  {pizza.featured && (
                    <span className="rounded-full bg-tomato-50 px-2 py-0.5 text-[0.7rem] font-semibold text-tomato-600">Du moment</span>
                  )}
                  {pizza.hero && (
                    <span className="rounded-full bg-basil-100 px-2 py-0.5 text-[0.7rem] font-semibold text-basil-900">Photo d&apos;accueil</span>
                  )}
                </p>
                <p className="truncate text-sm text-muted">
                  {CATEGORY_LABELS[pizza.category].short} · {formatPrice(pizza.price)}
                </p>
              </div>

              <div className="hidden sm:block">
                <Switch checked={pizza.available} onChange={() => toggle(pizza, "available")} label={pizza.available ? "Disponible" : "Épuisée"} />
              </div>

              <div className="flex items-center gap-0.5">
                <IconButton label={pizza.featured ? "Retirer de « pizza du moment »" : "Définir comme pizza du moment"} onClick={() => toggle(pizza, "featured")} className="hidden sm:grid">
                  <Star className={cn("size-4.5", pizza.featured ? "fill-tomato-500 text-tomato-500" : "")} />
                </IconButton>
                <IconButton
                  label={pizza.hero ? "Photo d'accueil actuelle" : "Mettre en photo d'accueil"}
                  onClick={() => !pizza.hero && toggle(pizza, "hero")}
                  disabled={!pizza.image}
                  className="hidden sm:grid"
                >
                  <House className={cn("size-4.5", pizza.hero && "fill-basil-100 text-basil-700")} />
                </IconButton>
                <div className="hidden md:flex">
                  <IconButton label="Monter" onClick={() => move(pizza, -1)}>
                    <ArrowUp className="size-4.5" />
                  </IconButton>
                  <IconButton label="Descendre" onClick={() => move(pizza, 1)}>
                    <ArrowDown className="size-4.5" />
                  </IconButton>
                </div>
                <IconButton label="Modifier" onClick={() => setEditing(pizza)}>
                  <Pencil className="size-4.5" />
                </IconButton>
                <IconButton label="Supprimer" onClick={() => setDeleting(pizza)} danger className="hidden sm:grid">
                  <Trash2 className="size-4.5" />
                </IconButton>
              </div>

              {/* Mobile : bascule disponible sous forme de pastille */}
              <button
                type="button"
                onClick={() => toggle(pizza, "available")}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-semibold sm:hidden",
                  pizza.available ? "bg-basil-100 text-basil-900" : "bg-ink/10 text-ink/60",
                )}
              >
                {pizza.available ? "Dispo" : "Épuisée"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <PizzaSheet
        pizza={editing}
        onClose={() => setEditing(null)}
        onDelete={(p) => {
          setEditing(null);
          setDeleting(p);
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Supprimer cette pizza ?"
        message={
          <>
            <strong className="text-ink">{deleting?.name}</strong> sera retirée de la carte. Si elle
            revient bientôt, marquez-la plutôt « épuisée ».
          </>
        }
        pending={deletePending}
        onCancel={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          startDelete(async () => {
            apply({ type: "delete", id: deleting.id });
            if (notify(await deletePizza(deleting.id))) setDeleting(null);
          })
        }
      />
    </>
  );
}

function IconButton({
  label,
  onClick,
  children,
  danger,
  disabled,
  className,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        "grid size-9 place-items-center rounded-full text-ink/60 transition disabled:opacity-30",
        danger ? "hover:bg-tomato-50 hover:text-tomato-600" : "hover:bg-basil-50 hover:text-basil-900",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ───────────────────────── Formulaire ───────────────────────── */

const EMPTY: PizzaInput = {
  name: "",
  category: "tomate",
  price: 12,
  base: "",
  tags: [],
  available: true,
  featured: false,
  hero: false,
};

function PizzaSheet({
  pizza,
  onClose,
  onDelete,
}: {
  pizza: Pizza | "new" | null;
  onClose: () => void;
  onDelete: (pizza: Pizza) => void;
}) {
  const isNew = pizza === "new";
  return (
    <Sheet
      open={pizza !== null}
      onClose={onClose}
      title={isNew ? "Nouvelle pizza" : `Modifier ${pizza?.name ?? ""}`}
    >
      {pizza !== null && (
        <PizzaForm
          key={isNew ? "new" : pizza.id}
          initial={isNew ? EMPTY : pizza}
          onDone={onClose}
          onDelete={isNew ? undefined : () => onDelete(pizza)}
        />
      )}
    </Sheet>
  );
}

function PizzaForm({
  initial,
  onDone,
  onDelete,
}: {
  initial: PizzaInput;
  onDone: () => void;
  onDelete?: () => void;
}) {
  const [values, setValues] = useState<PizzaInput>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof PizzaInput>(key: K, value: PizzaInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await savePizza(values);
      if (result.ok) {
        toast.success(result.message);
        onDone();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <ImagePicker
        current={values.image}
        pendingData={values.imageData}
        onPick={(data) => set("imageData", data)}
        onRemove={() => setValues((v) => ({ ...v, image: undefined, imageData: undefined }))}
      />

      <Field label="Nom" error={errors.name}>
        {(id, d) => (
          <Input id={id} aria-describedby={d} aria-invalid={Boolean(errors.name)} value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Margherita Extra" required />
        )}
      </Field>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-ink">Catégorie</legend>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-white p-1 ring-1 ring-line">
          {PIZZA_CATEGORIES.map((c) => (
            <label
              key={c}
              className={cn(
                "cursor-pointer rounded-lg px-2 py-2 text-center text-sm font-semibold transition has-focus-visible:ring-2 has-focus-visible:ring-basil-500",
                values.category === c ? "bg-basil-700 text-white" : "text-ink/70 hover:bg-basil-50",
              )}
            >
              <input type="radio" name="category" value={c} checked={values.category === c} onChange={() => set("category", c)} className="sr-only" />
              {CATEGORY_LABELS[c].short}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Prix (€)" error={errors.price}>
        {(id, d) => (
          <Input id={id} aria-describedby={d} type="number" inputMode="decimal" min={0} step={0.5} value={Number.isNaN(values.price) ? "" : values.price} onChange={(e) => set("price", e.target.valueAsNumber)} className="max-w-40" />
        )}
      </Field>

      <Field label="Garniture" hint="Ce qui part au four : base, fromages, ingrédients." error={errors.base}>
        {(id, d) => (
          <Textarea id={id} aria-describedby={d} aria-invalid={Boolean(errors.base)} value={values.base} onChange={(e) => set("base", e.target.value)} placeholder="Sauce tomate cuisinée, mozzarella fior di latte…" />
        )}
      </Field>

      <Field label="Après cuisson (facultatif)" hint="Affiché en vert sur la carte." error={errors.afterBake}>
        {(id, d) => (
          <Textarea id={id} aria-describedby={d} value={values.afterBake ?? ""} onChange={(e) => set("afterBake", e.target.value)} placeholder="Burrata, pesto de basilic, basilic frais" className="min-h-20" />
        )}
      </Field>

      <Field label="Précision (facultatif)" hint="Ex. : supplément possible, variante, allergène." error={errors.note}>
        {(id, d) => <Input id={id} aria-describedby={d} value={values.note ?? ""} onChange={(e) => set("note", e.target.value)} />}
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Étiquettes</legend>
        <div className="flex flex-wrap gap-2">
          {PIZZA_TAGS.map((tag) => {
            const on = values.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={on}
                onClick={() => set("tags", on ? values.tags.filter((t) => t !== tag) : [...values.tags, tag])}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-semibold transition",
                  on ? "border-basil-700 bg-basil-700 text-white" : "border-line bg-white text-ink/70 hover:border-basil-200",
                )}
              >
                {TAG_LABELS[tag]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-4 rounded-2xl bg-white p-4 ring-1 ring-line">
        <Switch checked={values.available} onChange={(v) => set("available", v)} label="Disponible" description="Décochez si elle est épuisée ce soir : elle reste visible, grisée." />
        <Switch checked={values.featured} onChange={(v) => set("featured", v)} label="Pizza du moment" description="Mise en avant sur le site. Remplace la pizza du moment actuelle." />
        <Switch
          checked={values.hero}
          onChange={(v) => set("hero", v)}
          disabled={!values.image && !values.imageData}
          label="Photo de l'accueil"
          description={
            values.image || values.imageData
              ? "Sa photo s'affiche en grand en haut du site. Remplace la photo actuelle."
              : "Ajoutez d'abord une photo à cette pizza."
          }
        />
      </div>

      <div className="sticky bottom-0 -mx-6 flex justify-end gap-2 border-t border-line bg-cream/95 px-6 py-4 backdrop-blur">
        {onDelete && (
          <button type="button" onClick={onDelete} className="btn mr-auto px-3 text-tomato-600 hover:bg-tomato-50" aria-label="Supprimer cette pizza">
            <Trash2 className="size-4" aria-hidden />
            <span className="hidden sm:inline">Supprimer</span>
          </button>
        )}
        <button type="button" onClick={onDone} className="btn btn-ghost">
          Annuler
        </button>
        <SubmitButton pending={pending} type="submit">
          {initial.id ? "Enregistrer" : "Ajouter à la carte"}
        </SubmitButton>
      </div>
    </form>
  );
}
