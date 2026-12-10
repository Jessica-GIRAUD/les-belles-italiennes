import { Fish, Flame, Heart, Info, Leaf, Sparkles } from "lucide-react";
import Image from "next/image";
import type { Pizza, PizzaTag } from "@/lib/content/schema";
import { TAG_LABELS } from "@/lib/content/schema";
import { cn, formatPrice } from "@/lib/format";

const TAG_STYLES: Record<PizzaTag, { cls: string; Icon: typeof Leaf }> = {
  vegetarienne: { cls: "bg-basil-100 text-basil-900", Icon: Leaf },
  piquante: { cls: "bg-tomato-100 text-tomato-700", Icon: Flame },
  poisson: { cls: "bg-[#e3eef6] text-[#1f4a6b]", Icon: Fish },
  signature: { cls: "bg-ochre-100 text-[#7a5310]", Icon: Heart },
};

export function TagChip({ tag }: { tag: PizzaTag }) {
  const { cls, Icon } = TAG_STYLES[tag];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", cls)}>
      <Icon className="size-3.5" aria-hidden />
      {TAG_LABELS[tag]}
    </span>
  );
}

function Details({ pizza }: { pizza: Pizza }) {
  return (
    <>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/75">{pizza.base}</p>
      {pizza.afterBake && (
        <p className="mt-2 text-[0.95rem] leading-relaxed text-basil-700">
          <span className="font-semibold">Après cuisson&nbsp;: </span>
          {pizza.afterBake}
        </p>
      )}
      {pizza.note && (
        <p className="mt-3 flex gap-2 text-sm text-muted italic">
          <Info className="mt-0.5 size-4 shrink-0 text-ochre not-italic" aria-hidden />
          {pizza.note}
        </p>
      )}
      {pizza.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {pizza.tags.map((t) => (
            <TagChip key={t} tag={t} />
          ))}
        </div>
      )}
    </>
  );
}

function Price({ value, muted }: { value: number; muted?: boolean }) {
  return (
    <span
      className={cn(
        "shrink-0 font-display text-xl font-medium whitespace-nowrap sm:text-2xl",
        muted ? "text-muted line-through decoration-1" : "text-tomato-600",
      )}
    >
      {formatPrice(value)}
    </span>
  );
}

export function PizzaCard({ pizza }: { pizza: Pizza }) {
  const soldOut = !pizza.available;

  if (!pizza.image) {
    return (
      <article
        className={cn(
          "reveal self-start rounded-3xl border border-line bg-paper p-5 transition hover:border-basil-200 hover:shadow-[0_20px_50px_-30px_rgb(19_58_41/0.45)] sm:rounded-4xl sm:p-6",
          soldOut && "opacity-70",
        )}
      >
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-2xl font-medium text-basil-900">{pizza.name}</h3>
          <span className="mb-1.5 flex-1 border-b-2 border-dotted border-line" aria-hidden />
          <Price value={pizza.price} muted={soldOut} />
        </div>
        {soldOut && <SoldOutLabel />}
        <Details pizza={pizza} />
      </article>
    );
  }

  // Mobile : carte horizontale compacte (vignette + texte) pour éviter un
  // défilement interminable. À partir de `sm` : grande carte photo.
  return (
    <article
      className={cn(
        "reveal group flex gap-4 overflow-hidden rounded-3xl border border-line bg-paper p-3 transition duration-300 sm:flex-col sm:gap-0 sm:rounded-4xl sm:p-0 sm:hover:-translate-y-1 sm:hover:shadow-[0_30px_60px_-30px_rgb(19_58_41/0.5)]",
        soldOut && "opacity-75",
      )}
    >
      <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-flour sm:aspect-[4/3] sm:size-auto sm:rounded-none">
        <Image
          src={pizza.image}
          alt={`Pizza ${pizza.name}`}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 112px"
          className={cn(
            "object-cover transition duration-700 group-hover:scale-[1.04]",
            soldOut && "grayscale",
          )}
        />
        {pizza.featured && (
          <span className="absolute top-4 left-4 hidden items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1.5 text-xs font-semibold text-tomato-600 shadow-sm sm:inline-flex">
            <Sparkles className="size-3.5" aria-hidden />
            Pizza du moment
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-x-4 bottom-4 hidden rounded-full bg-ink/80 px-3 py-1.5 text-center text-xs font-semibold text-white backdrop-blur sm:block">
            Victime de son succès ce soir
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-tight font-medium text-basil-900 sm:text-2xl">
            {pizza.name}
          </h3>
          <Price value={pizza.price} muted={soldOut} />
        </div>
        {pizza.featured && (
          <p className="mt-1 text-xs font-semibold text-tomato-600 sm:hidden">✦ Pizza du moment</p>
        )}
        {soldOut && (
          <div className="sm:hidden">
            <SoldOutLabel />
          </div>
        )}
        <Details pizza={pizza} />
      </div>
    </article>
  );
}

function SoldOutLabel() {
  return (
    <p className="mt-2 inline-flex rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white">
      Victime de son succès ce soir
    </p>
  );
}
