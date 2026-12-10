"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Vignette cliquable qui ouvre la photo en grand (dialog natif :
 * Échap, focus piégé et retour du focus gérés par le navigateur).
 */
export function ZoomablePhoto({
  src,
  alt,
  width,
  height,
  thumbClassName,
}: {
  src: string;
  alt: string;
  /** Dimensions réelles de la photo, pour l'affichage agrandi. */
  width: number;
  height: number;
  thumbClassName?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    // Bloque le défilement de la page derrière la photo.
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full cursor-zoom-in rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-basil-700"
        aria-label={`Agrandir la photo : ${alt}`}
      >
        <Image src={src} alt={alt} width={320} height={320} className={thumbClassName} />
      </button>

      <dialog
        ref={ref}
        aria-label={alt}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-ink/80 backdrop:backdrop-blur-sm open:grid open:place-items-center"
      >
        {open && (
          <div className="relative">
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes="(min-width: 1280px) 1200px, 95vw"
              className="h-auto max-h-[85dvh] w-auto max-w-[min(95vw,75rem)] rounded-3xl object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-paper text-ink shadow-lg hover:bg-flour"
              aria-label="Fermer"
              autoFocus
            >
              <X className="size-5" />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
