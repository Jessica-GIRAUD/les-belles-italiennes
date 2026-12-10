"use client";

import { Loader2, RotateCcw, Save } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/format";

export function SaveBar({
  dirty,
  pending,
  onReset,
}: {
  dirty: boolean;
  pending: boolean;
  onReset: () => void;
}) {
  // Prévenir avant de quitter la page avec des modifications non enregistrées.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  return (
    <div
      className={cn(
        "fixed inset-x-3 bottom-20 z-20 mx-auto flex max-w-xl items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 text-white shadow-2xl transition duration-300 lg:bottom-6 lg:left-[17rem]",
        dirty ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
      aria-hidden={!dirty}
    >
      <p className="flex-1 text-sm font-medium">Modifications non enregistrées</p>
      <button type="button" onClick={onReset} className="btn min-h-10 px-3 text-white/80 hover:bg-white/10" tabIndex={dirty ? 0 : -1}>
        <RotateCcw className="size-4" aria-hidden />
        <span className="hidden sm:inline">Annuler</span>
      </button>
      <button type="submit" disabled={pending} className="btn btn-primary min-h-10" tabIndex={dirty ? 0 : -1}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}
        Enregistrer
      </button>
    </div>
  );
}
