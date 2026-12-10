"use client";

import { CalendarRange, Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  deleteAnnonce,
  saveAnnonce,
  type AnnonceInput,
} from "@/app/admin/actions";
import { useNow } from "@/components/site/use-now";
import { ANNONCE_TONES, type Annonce, type AnnonceTone } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { ConfirmDialog, Field, Input, PageHeader, Sheet, SubmitButton, Switch, Textarea } from "./ui";

const TONE_LABELS: Record<AnnonceTone, { label: string; cls: string }> = {
  info: { label: "Information", cls: "bg-basil-700 text-white" },
  important: { label: "Important", cls: "bg-tomato-500 text-white" },
  fete: { label: "Événement", cls: "bg-ochre text-ink" },
};

const dateFr = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const fmt = (iso: string) => dateFr.format(new Date(`${iso}T12:00:00`));
const parisToday = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" });

function statusOf(a: Annonce, today: string | null) {
  if (!a.published) return { label: "Brouillon", cls: "bg-ink/10 text-ink/60" };
  if (!today) return { label: "Publiée", cls: "bg-basil-100 text-basil-900" };
  if (a.startsAt && a.startsAt > today) return { label: "Programmée", cls: "bg-ochre-100 text-[#6b480d]" };
  if (a.endsAt && a.endsAt < today) return { label: "Expirée", cls: "bg-ink/10 text-ink/60" };
  return { label: "En ligne", cls: "bg-basil-100 text-basil-900" };
}

export function AnnoncesManager({ annonces }: { annonces: Annonce[] }) {
  const now = useNow();
  const today = now ? parisToday.format(now) : null;
  const [editing, setEditing] = useState<Annonce | "new" | null>(null);
  const [deleting, setDeleting] = useState<Annonce | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <PageHeader
        title="Annonces"
        description="Un bandeau en haut du site pour un événement ou une nouveauté. Programmez des dates : il s'affiche et disparaît tout seul. Pour une fermeture (congés, fermeture annuelle), passez plutôt par Infos & horaires : le bandeau et le statut « Fermé » sont alors automatiques."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn btn-primary">
            <Plus className="size-4" aria-hidden />
            Nouvelle annonce
          </button>
        }
      />

      {annonces.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-paper p-12 text-center">
          <Megaphone className="mx-auto size-8 text-muted" aria-hidden />
          <p className="mt-3 font-display text-xl text-basil-900">Aucune annonce pour le moment</p>
          <p className="mt-1 text-sm text-muted">Fermeture exceptionnelle, soirée spéciale, nouvelle pizza…</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {annonces.map((a) => {
            const status = statusOf(a, today);
            return (
              <li key={a.id} className="rounded-3xl border border-line bg-paper p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <span className={cn("mt-1 size-3 shrink-0 rounded-full", TONE_LABELS[a.tone].cls)} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-ink">{a.message}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span className={cn("rounded-full px-2 py-0.5 font-semibold", status.cls)}>{status.label}</span>
                      {(a.startsAt || a.endsAt) && (
                        <span className="inline-flex items-center gap-1">
                          <CalendarRange className="size-3.5" aria-hidden />
                          {a.startsAt ? `du ${fmt(a.startsAt)}` : "dès maintenant"}
                          {a.endsAt ? ` au ${fmt(a.endsAt)}` : ""}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex">
                    <button type="button" onClick={() => setEditing(a)} className="grid size-9 place-items-center rounded-full text-ink/60 hover:bg-basil-50" aria-label="Modifier">
                      <Pencil className="size-4.5" />
                    </button>
                    <button type="button" onClick={() => setDeleting(a)} className="grid size-9 place-items-center rounded-full text-ink/60 hover:bg-tomato-50 hover:text-tomato-600" aria-label="Supprimer">
                      <Trash2 className="size-4.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Nouvelle annonce" : "Modifier l'annonce"}>
        {editing !== null && (
          <AnnonceForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? { message: "", tone: "info", published: true } : editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Sheet>

      <ConfirmDialog
        open={deleting !== null}
        title="Supprimer cette annonce ?"
        message="Elle disparaîtra immédiatement du site."
        pending={pending}
        onCancel={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          startTransition(async () => {
            const result = await deleteAnnonce(deleting.id);
            if (result.ok) {
              toast.success(result.message);
              setDeleting(null);
            } else toast.error(result.error);
          })
        }
      />
    </>
  );
}

function AnnonceForm({ initial, onDone }: { initial: AnnonceInput; onDone: () => void }) {
  const [values, setValues] = useState<AnnonceInput>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof AnnonceInput>(k: K, v: AnnonceInput[K]) => setValues((s) => ({ ...s, [k]: v }));

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await saveAnnonce(values);
          if (result.ok) {
            toast.success(result.message);
            onDone();
          } else {
            setErrors(result.fieldErrors ?? {});
            toast.error(result.error);
          }
        });
      }}
    >
      <Field label="Message" hint={`${values.message.length}/240 caractères`} error={errors.message}>
        {(id, d) => (
          <Textarea id={id} aria-describedby={d} aria-invalid={Boolean(errors.message)} maxLength={240} value={values.message} onChange={(e) => set("message", e.target.value)} placeholder="Fermeture exceptionnelle samedi 14 février, on vous attend dimanche !" />
        )}
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Couleur du bandeau</legend>
        <div className="grid grid-cols-3 gap-2">
          {ANNONCE_TONES.map((t) => (
            <label key={t} className={cn("cursor-pointer rounded-xl border-2 p-1 transition has-focus-visible:ring-2 has-focus-visible:ring-basil-500", values.tone === t ? "border-basil-700" : "border-transparent")}>
              <input type="radio" name="tone" value={t} checked={values.tone === t} onChange={() => set("tone", t)} className="sr-only" />
              <span className={cn("block rounded-lg px-2 py-2 text-center text-sm font-semibold", TONE_LABELS[t].cls)}>{TONE_LABELS[t].label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Afficher à partir du" hint="Vide : dès maintenant" error={errors.startsAt}>
          {(id, d) => <Input id={id} aria-describedby={d} type="date" value={values.startsAt ?? ""} onChange={(e) => set("startsAt", e.target.value)} />}
        </Field>
        <Field label="Jusqu'au (inclus)" hint="Vide : sans limite" error={errors.endsAt}>
          {(id, d) => <Input id={id} aria-describedby={d} type="date" value={values.endsAt ?? ""} onChange={(e) => set("endsAt", e.target.value)} />}
        </Field>
      </div>

      <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
        <Switch checked={values.published} onChange={(v) => set("published", v)} label="Publiée" description="Décochez pour garder l'annonce en brouillon." />
      </div>

      {values.message && (
        <div>
          <p className="mb-2 text-sm font-semibold text-ink">Aperçu</p>
          <p className={cn("rounded-xl px-4 py-2.5 text-center text-sm font-medium", TONE_LABELS[values.tone].cls)}>{values.message}</p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="btn btn-ghost">
          Annuler
        </button>
        <SubmitButton pending={pending} type="submit">
          Enregistrer
        </SubmitButton>
      </div>
    </form>
  );
}
