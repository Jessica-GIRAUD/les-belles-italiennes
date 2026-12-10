"use client";

import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { cn } from "@/lib/format";

/* ───────────────────────── Champs ───────────────────────── */

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: (id: string, describedBy?: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children(id, hint || error ? hintId : undefined)}
      {(error || hint) && (
        <p id={hintId} className={cn("text-xs", error ? "font-medium text-tomato-600" : "text-muted")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border border-line bg-white px-3.5 text-[0.95rem] text-ink shadow-[inset_0_1px_2px_rgb(29_27_23/0.04)] transition placeholder:text-muted/70 focus:border-basil-500 focus:ring-4 focus:ring-basil-100 focus:outline-none aria-invalid:border-tomato-500 aria-invalid:ring-tomato-100";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputBase, "min-h-24 py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(inputBase, "h-11 pr-8", className)} {...props} />;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", disabled && "cursor-not-allowed opacity-60")}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition",
          checked ? "bg-basil-500" : "bg-ink/15",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-5",
          )}
        />
        <span className="sr-only">{label}</span>
      </button>
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
}

export function SubmitButton({
  pending,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { pending?: boolean }) {
  return (
    <button className={cn("btn btn-basil", className)} disabled={pending || props.disabled} {...props}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

// Manuscrit (font-script) réservé aux grands titres de page (PageHeader) ;
// les titres de cartes, tiroirs et dialogues sont en font-display.
export function Card({ title, description, children, className, action }: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section className={cn("rounded-3xl border border-line bg-paper p-5 sm:p-7", className)}>
      {(title || action) && (
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-2xl leading-tight font-semibold text-basil-900">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, action }: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-script text-5xl leading-tight text-basil-900 sm:text-6xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ───────────────────────── Tiroir latéral ───────────────────────── */

export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-transparent p-0 backdrop:bg-ink/40 backdrop:backdrop-blur-sm open:flex"
    >
      <div className="flex h-full w-full flex-col bg-cream shadow-2xl sm:rounded-l-3xl">
        <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="font-display text-2xl leading-tight font-semibold text-basil-900">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Fermer">
            <X className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-6">{open && children}</div>
        {footer && <footer className="border-t border-line bg-paper px-6 py-4">{footer}</footer>}
      </div>
    </dialog>
  );
}

/* ───────────────────────── Confirmation ───────────────────────── */

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Supprimer",
  pending,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-paper p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="grid size-11 place-items-center rounded-full bg-tomato-50 text-tomato-600">
          <Trash2 className="size-5" aria-hidden />
        </div>
        <h2 className="mt-4 font-display text-2xl leading-tight font-semibold text-ink">{title}</h2>
        <div className="mt-2 text-muted">{message}</div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            Annuler
          </button>
          <button type="button" onClick={onConfirm} disabled={pending} className="btn btn-primary">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/* ───────────────────────── Photo ───────────────────────── */

/** Redimensionne une image dans le navigateur (max 1600 px, JPEG ~85 %). */
async function resizeImage(file: File, max = 1600): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function ImagePicker({
  current,
  pendingData,
  onPick,
  onRemove,
}: {
  current?: string;
  pendingData?: string;
  onPick: (dataUrl: string) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = pendingData ?? current;

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-white text-muted transition hover:border-basil-500 hover:text-basil-700"
      >
        {preview ? (
          pendingData ? (
            // Aperçu local (data URL) : next/image n'est pas nécessaire ici.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pendingData} alt="Aperçu de la nouvelle photo" className="size-full object-cover" />
          ) : (
            <Image src={preview} alt="Photo actuelle" fill sizes="112px" className="object-cover" />
          )
        ) : (
          <ImagePlus className="size-7" aria-hidden />
        )}
        <span className="sr-only">Choisir une photo</span>
      </button>
      <div className="space-y-2 text-sm">
        <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-ghost min-h-9 px-4">
          {preview ? "Changer la photo" : "Ajouter une photo"}
        </button>
        {preview && (
          <button type="button" onClick={onRemove} className="block text-xs font-semibold text-tomato-600 hover:underline">
            Retirer la photo
          </button>
        )}
        <p className="text-xs text-muted">JPEG, PNG ou WebP, redimensionnée automatiquement.</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            onPick(await resizeImage(file));
          } catch {
            toast.error("Impossible de lire cette image. Essayez une photo JPEG ou PNG.");
          }
        }}
      />
    </div>
  );
}
