"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { saveCarte } from "@/app/admin/actions";
import type { Carte } from "@/lib/content/schema";
import { uniqueId } from "@/lib/format";
import { SaveBar } from "./save-bar";
import { Card, Field, Input, PageHeader, Textarea } from "./ui";

type ListKey = "supplements" | "sauces" | "specials" | "desserts";

export function CarteForm({ carte }: { carte: Carte }) {
  const [values, setValues] = useState<Carte>(carte);
  const [baseline, setBaseline] = useState(carte);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(baseline);

  function patchItem<K extends ListKey>(key: K, index: number, patch: Partial<Carte[K][number]>) {
    setValues((v) => ({
      ...v,
      [key]: (v[key] as Carte[K][number][]).map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }
  function removeItem(key: ListKey, index: number) {
    setValues((v) => ({ ...v, [key]: v[key].filter((_, i) => i !== index) }));
  }
  function moveItem(key: ListKey, index: number, dir: -1 | 1) {
    setValues((v) => {
      const list = [...v[key]];
      const target = index + dir;
      if (target < 0 || target >= list.length) return v;
      [list[index], list[target]] = [list[target], list[index]];
      return { ...v, [key]: list };
    });
  }
  const err = (key: string) => errors[key];

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await saveCarte(values);
          if (result.ok) {
            toast.success(result.message);
            setErrors({});
            setBaseline(values);
          } else {
            setErrors(result.fieldErrors ?? {});
            toast.error(result.error);
          }
        });
      }}
    >
      <PageHeader title="Carte" description="Tout ce qui accompagne les pizzas : suppléments, bases, desserts et commandes spéciales." />

      <div className="space-y-6">
        <Card
          title="Suppléments"
          action={<AddButton onClick={() => setValues((v) => ({ ...v, supplements: [...v.supplements, { name: "", price: 1 }] }))}>Ajouter</AddButton>}
        >
          <div className="space-y-2">
            {values.supplements.map((s, i) => (
              <Row key={i} onUp={() => moveItem("supplements", i, -1)} onDown={() => moveItem("supplements", i, 1)} onRemove={() => removeItem("supplements", i)}>
                <Input aria-label="Nom du supplément" aria-invalid={Boolean(err(`supplements.${i}.name`))} value={s.name} onChange={(e) => patchItem("supplements", i, { name: e.target.value })} placeholder="Burrata" className="flex-1" />
                <div className="relative w-28 shrink-0">
                  <Input aria-label="Prix" type="number" step={0.5} min={0} value={Number.isNaN(s.price) ? "" : s.price} onChange={(e) => patchItem("supplements", i, { price: e.target.valueAsNumber })} className="pr-7" />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">€</span>
                </div>
              </Row>
            ))}
          </div>
        </Card>

        <Card title="Desserts" action={<AddButton onClick={() => setValues((v) => ({ ...v, desserts: [...v.desserts, { id: uniqueId(`dessert-${Date.now()}`, v.desserts.map((d) => d.id)), name: "" }] }))}>Ajouter</AddButton>}>
          <div className="space-y-2">
            {values.desserts.map((d, i) => (
              <Row key={d.id} onUp={() => moveItem("desserts", i, -1)} onDown={() => moveItem("desserts", i, 1)} onRemove={() => removeItem("desserts", i)}>
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <Input aria-label="Nom du dessert" aria-invalid={Boolean(err(`desserts.${i}.name`))} value={d.name} onChange={(e) => patchItem("desserts", i, { name: e.target.value })} placeholder="Tiramisu" />
                  <Input aria-label="Précision" value={d.description ?? ""} onChange={(e) => patchItem("desserts", i, { description: e.target.value })} placeholder="Précision (facultatif)" />
                </div>
              </Row>
            ))}
          </div>
        </Card>

        <Card title="Au gré de vos envies" description="Formats spéciaux à commander à l'avance.">
          <Field label="Message d'introduction" className="mb-5">
            {(id) => <Input id={id} value={values.specialsNote} onChange={(e) => setValues((v) => ({ ...v, specialsNote: e.target.value }))} />}
          </Field>
          <div className="space-y-4">
            {values.specials.map((s, i) => (
              <div key={s.id} className="rounded-2xl bg-white p-4 ring-1 ring-line">
                <Row onUp={() => moveItem("specials", i, -1)} onDown={() => moveItem("specials", i, 1)} onRemove={() => removeItem("specials", i)}>
                  <div className="grid flex-1 gap-2 sm:grid-cols-[2fr_1fr]">
                    <Input aria-label="Nom" aria-invalid={Boolean(err(`specials.${i}.name`))} value={s.name} onChange={(e) => patchItem("specials", i, { name: e.target.value })} placeholder="Pissaladière" />
                    <Input aria-label="Formats" value={s.formats ?? ""} onChange={(e) => patchItem("specials", i, { formats: e.target.value })} placeholder="40 × 40 cm" />
                  </div>
                </Row>
                <Textarea aria-label="Description" aria-invalid={Boolean(err(`specials.${i}.description`))} value={s.description} onChange={(e) => patchItem("specials", i, { description: e.target.value })} className="mt-2 min-h-20" />
              </div>
            ))}
            <AddButton onClick={() => setValues((v) => ({ ...v, specials: [...v.specials, { id: uniqueId(`special-${Date.now()}`, v.specials.map((s) => s.id)), name: "", description: "" }] }))}>
              Ajouter un format
            </AddButton>
          </div>
        </Card>

        <Card title="Nos bases & allergènes">
          <div className="space-y-4">
            {values.sauces.map((s, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr]">
                <Input aria-label="Nom de la base" value={s.name} onChange={(e) => patchItem("sauces", i, { name: e.target.value })} />
                <Input aria-label="Composition" value={s.description} onChange={(e) => patchItem("sauces", i, { description: e.target.value })} />
              </div>
            ))}
            <Field label="Note allergènes">
              {(id) => <Textarea id={id} value={values.allergenNote} onChange={(e) => setValues((v) => ({ ...v, allergenNote: e.target.value }))} className="min-h-20" />}
            </Field>
          </div>
        </Card>
      </div>

      <SaveBar dirty={dirty} pending={pending} onReset={() => { setValues(baseline); setErrors({}); }} />
    </form>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-ghost min-h-9 px-4">
      <Plus className="size-4" aria-hidden />
      {children}
    </button>
  );
}

function Row({ children, onUp, onDown, onRemove }: { children: ReactNode; onUp: () => void; onDown: () => void; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-col">
        <button type="button" onClick={onUp} className="grid size-5 place-items-center rounded text-muted hover:text-basil-700" aria-label="Monter">
          <ArrowUp className="size-3.5" />
        </button>
        <button type="button" onClick={onDown} className="grid size-5 place-items-center rounded text-muted hover:text-basil-700" aria-label="Descendre">
          <ArrowDown className="size-3.5" />
        </button>
      </div>
      {children}
      <button type="button" onClick={onRemove} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-tomato-50 hover:text-tomato-600" aria-label="Supprimer">
        <X className="size-4" />
      </button>
    </div>
  );
}
