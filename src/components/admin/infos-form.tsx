"use client";

import { CalendarOff, Copy, Plus, X } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveInfos } from "@/app/admin/actions";
import type { Closure, DayHours, Infos } from "@/lib/content/schema";
import { addDays, CLOSURE_BANNER_LEAD_DAYS, closureBannerMessage, DAY_NAMES, sortWeek } from "@/lib/hours";
import { cn, uniqueId } from "@/lib/format";
import { SaveBar } from "./save-bar";
import { Card, Field, Input, PageHeader, Switch, Textarea } from "./ui";

export function InfosForm({ infos }: { infos: Infos }) {
  const [values, setValues] = useState<Infos>({ ...infos, hours: sortWeek(infos.hours) });
  const [baseline, setBaseline] = useState(values);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const [resetKey, setResetKey] = useState(0);
  const dirty = JSON.stringify(values) !== JSON.stringify(baseline);

  const update = (patch: Partial<Infos>) => setValues((v) => ({ ...v, ...patch }));
  const setDay = (day: number, slots: DayHours["slots"]) =>
    update({ hours: values.hours.map((h) => (h.day === day ? { ...h, slots } : h)) });
  const err = (key: string) => errors[key];

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await saveInfos(values);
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
      <PageHeader title="Infos & horaires" description="Ce qui s'affiche dans « Horaires & accès », le pied de page et le bouton d'appel." />

      <div className="space-y-6">
        <Card title="Horaires d'ouverture" description="Le site affiche automatiquement « Ouvert » ou « Fermé » selon l'heure.">
          <div className="divide-y divide-line">
            {values.hours.map(({ day, slots }) => {
              const open = slots.length > 0;
              return (
                <div key={day} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
                  <div className="flex w-44 shrink-0 items-center gap-3 pt-2">
                    <Switch
                      checked={open}
                      onChange={(v) => setDay(day, v ? [{ open: "17:00", close: "21:00" }] : [])}
                      label={DAY_NAMES[day]}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    {!open && <p className="pt-2 text-sm text-muted italic">Fermé</p>}
                    {slots.map((slot, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <Input type="time" aria-label={`${DAY_NAMES[day]} ouverture`} value={slot.open} onChange={(e) => setDay(day, slots.map((s, j) => (j === i ? { ...s, open: e.target.value } : s)))} className="w-32" />
                        <span className="text-muted">à</span>
                        <Input type="time" aria-label={`${DAY_NAMES[day]} fermeture`} value={slot.close} onChange={(e) => setDay(day, slots.map((s, j) => (j === i ? { ...s, close: e.target.value } : s)))} className="w-32" />
                        <button type="button" onClick={() => setDay(day, slots.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-full text-muted hover:bg-tomato-50 hover:text-tomato-600" aria-label="Retirer ce créneau">
                          <X className="size-4" />
                        </button>
                      </div>
                    ))}
                    {Object.keys(errors).some((k) => k.startsWith(`hours.${values.hours.findIndex((h) => h.day === day)}.`)) && (
                      <p className="text-xs font-medium text-tomato-600">L&apos;heure de fermeture doit être après l&apos;ouverture.</p>
                    )}
                    {open && (
                      <div className="flex flex-wrap gap-3">
                        {slots.length < 2 && (
                          <button type="button" onClick={() => setDay(day, [...slots, { open: "11:30", close: "14:00" }])} className="inline-flex items-center gap-1 text-xs font-semibold text-basil-700 hover:underline">
                            <Plus className="size-3.5" aria-hidden /> Ajouter un créneau (midi…)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => update({ hours: values.hours.map((h) => ({ ...h, slots: h.slots.length ? slots : [] })) })}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-basil-700 hover:underline"
                        >
                          <Copy className="size-3.5" aria-hidden /> Appliquer aux autres jours ouverts
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          title="Fermetures exceptionnelles"
          description={`Congés, fermeture annuelle… Pendant ces périodes, le site affiche « Fermé ». Le bandeau apparaît tout seul ${CLOSURE_BANNER_LEAD_DAYS} jours avant.`}
        >
          <div className="space-y-4">
            {values.closures.length === 0 && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <CalendarOff className="size-4" aria-hidden /> Aucune fermeture prévue.
              </p>
            )}
            {values.closures.map((c, i) => (
              <ClosureEditor
                key={c.id}
                closure={c}
                errors={errors}
                index={i}
                onChange={(next) => update({ closures: values.closures.map((x, j) => (j === i ? next : x)) })}
                onRemove={() => update({ closures: values.closures.filter((_, j) => j !== i) })}
              />
            ))}
            <button
              type="button"
              onClick={() =>
                update({
                  closures: [
                    ...values.closures,
                    {
                      id: uniqueId(`fermeture-${Date.now()}`, values.closures.map((x) => x.id)),
                      label: "Fermeture annuelle",
                      startsAt: "",
                      banner: true,
                    },
                  ],
                })
              }
              className="btn btn-ghost min-h-9"
            >
              <Plus className="size-4" aria-hidden /> Ajouter une fermeture
            </button>
          </div>
        </Card>

        <Card title="Coordonnées">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nom de la pizzeria" error={err("name")}>
              {(id) => <Input id={id} value={values.name} onChange={(e) => update({ name: e.target.value })} />}
            </Field>
            <Field label="Slogan" error={err("tagline")}>
              {(id) => <Input id={id} value={values.tagline} onChange={(e) => update({ tagline: e.target.value })} />}
            </Field>
            <Field label="Téléphone" error={err("phone")}>
              {(id) => <Input id={id} type="tel" value={values.phone} onChange={(e) => update({ phone: e.target.value })} />}
            </Field>
            <Field label="E-mail" error={err("email")}>
              {(id) => <Input id={id} type="email" value={values.email} onChange={(e) => update({ email: e.target.value })} />}
            </Field>
            <Field label="Adresse" className="sm:col-span-2" error={err("address.street")}>
              {(id) => <Input id={id} value={values.address.street} onChange={(e) => update({ address: { ...values.address, street: e.target.value } })} />}
            </Field>
            <Field label="Code postal" error={err("address.postalCode")}>
              {(id) => <Input id={id} inputMode="numeric" value={values.address.postalCode} onChange={(e) => update({ address: { ...values.address, postalCode: e.target.value } })} />}
            </Field>
            <Field label="Ville" error={err("address.city")}>
              {(id) => <Input id={id} value={values.address.city} onChange={(e) => update({ address: { ...values.address, city: e.target.value } })} />}
            </Field>
            <Field label="Phrase d'accueil des infos pratiques" className="sm:col-span-2" error={err("orderingNote")}>
              {(id) => <Input id={id} value={values.orderingNote} onChange={(e) => update({ orderingNote: e.target.value })} />}
            </Field>
          </div>
        </Card>

        <Card title="Réseaux sociaux">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Instagram" error={err("socials.instagram")}>
              {(id) => <Input id={id} type="url" placeholder="https://instagram.com/…" value={values.socials.instagram ?? ""} onChange={(e) => update({ socials: { ...values.socials, instagram: e.target.value } })} />}
            </Field>
            <Field label="Facebook" error={err("socials.facebook")}>
              {(id) => <Input id={id} type="url" placeholder="https://facebook.com/…" value={values.socials.facebook ?? ""} onChange={(e) => update({ socials: { ...values.socials, facebook: e.target.value } })} />}
            </Field>
          </div>
        </Card>

        <Card title="Notre histoire" description="Un paragraphe par bloc.">
          <div className="space-y-3">
            {values.story.map((p, i) => (
              <div key={i} className="flex gap-2">
                <Textarea aria-label={`Paragraphe ${i + 1}`} value={p} onChange={(e) => update({ story: values.story.map((s, j) => (j === i ? e.target.value : s)) })} />
                <button type="button" onClick={() => update({ story: values.story.filter((_, j) => j !== i) })} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-tomato-50 hover:text-tomato-600" aria-label="Supprimer ce paragraphe">
                  <X className="size-4" />
                </button>
              </div>
            ))}
            {values.story.length < 6 && (
              <button type="button" onClick={() => update({ story: [...values.story, ""] })} className="btn btn-ghost min-h-9">
                <Plus className="size-4" aria-hidden /> Ajouter un paragraphe
              </button>
            )}
          </div>
        </Card>

        <Card title="Kiosque 24/7">
          <div className="space-y-5">
            <Switch checked={values.kiosk.enabled} onChange={(v) => update({ kiosk: { ...values.kiosk, enabled: v } })} label="Afficher la section kiosque" />
            <div className={cn("space-y-5", !values.kiosk.enabled && "pointer-events-none opacity-50")}>
              <Field label="Titre">
                {(id) => <Input id={id} value={values.kiosk.title} onChange={(e) => update({ kiosk: { ...values.kiosk, title: e.target.value } })} />}
              </Field>
              <Field label="Texte">
                {(id) => <Textarea id={id} value={values.kiosk.text} onChange={(e) => update({ kiosk: { ...values.kiosk, text: e.target.value } })} />}
              </Field>
              <Field label="Pizzas disponibles au kiosque" hint="Séparées par des virgules.">
                {(id, d) => (
                  <Input
                    key={resetKey}
                    id={id}
                    aria-describedby={d}
                    defaultValue={values.kiosk.pizzas.join(", ")}
                    onChange={(e) => update({ kiosk: { ...values.kiosk, pizzas: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } })}
                  />
                )}
              </Field>
            </div>
          </div>
        </Card>
      </div>

      <SaveBar
        dirty={dirty}
        pending={pending}
        onReset={() => {
          setValues(baseline);
          setErrors({});
          setResetKey((k) => k + 1);
        }}
      />
    </form>
  );
}

function ClosureEditor({
  closure,
  index,
  errors,
  onChange,
  onRemove,
}: {
  closure: Closure;
  index: number;
  errors: Record<string, string>;
  onChange: (next: Closure) => void;
  onRemove: () => void;
}) {
  const date = closure.startsAt.slice(0, 10);
  const time = closure.startsAt.slice(11) || "00:00";
  const err = (k: string) => errors[`closures.${index}.${k}`];
  const setStart = (d: string, t: string) => onChange({ ...closure, startsAt: d ? `${d}T${t || "00:00"}` : "" });

  // Aperçu du bandeau tel qu'il s'affichera avant la fermeture.
  const preview =
    date && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(closure.startsAt)
      ? closureBannerMessage({ ...closure, banner: true }, new Date(`${addDays(date, -1)}T12:00:00Z`))
      : null;

  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Motif" error={err("label")} className="sm:col-span-2">
          {(id) => (
            <Input id={id} value={closure.label} maxLength={40} onChange={(e) => onChange({ ...closure, label: e.target.value })} placeholder="Fermeture annuelle" />
          )}
        </Field>
        <Field label="Fermé à partir du" hint="L'heure permet de fermer après le service (ex. 21 h)." error={err("startsAt")}>
          {(id, d) => (
            <div className="flex gap-2">
              <Input id={id} aria-describedby={d} type="date" value={date} onChange={(e) => setStart(e.target.value, time)} />
              <Input type="time" aria-label="Heure de début" value={time} onChange={(e) => setStart(date, e.target.value)} className="w-32" />
            </div>
          )}
        </Field>
        <Field label="Réouverture le (facultatif)" hint="Laissez vide si la date n'est pas encore connue." error={err("reopensOn")}>
          {(id, d) => (
            <Input id={id} aria-describedby={d} type="date" min={date || undefined} value={closure.reopensOn ?? ""} onChange={(e) => onChange({ ...closure, reopensOn: e.target.value })} />
          )}
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <Switch
          checked={closure.banner}
          onChange={(v) => onChange({ ...closure, banner: v })}
          label="Bandeau sur le site"
          description={`Affiché automatiquement ${CLOSURE_BANNER_LEAD_DAYS} jours avant et pendant la fermeture.`}
        />
        <button type="button" onClick={onRemove} className="text-sm font-semibold text-tomato-600 hover:underline">
          Supprimer
        </button>
      </div>
      {preview && closure.banner && (
        <p className="mt-4 rounded-xl bg-tomato-500 px-4 py-2.5 text-center text-sm font-medium text-white">{preview}</p>
      )}
    </div>
  );
}
