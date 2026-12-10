import { readBinary } from "@/lib/content/store";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Sert les photos envoyées depuis l'admin (rangées dans content/uploads/).
 * Elles sont lues depuis le dépôt : aucune mise en ligne du site n'est
 * nécessaire pour qu'une nouvelle photo apparaisse. Chaque nom de fichier est
 * unique (horodaté), le cache peut donc être définitif.
 */
export async function GET(_request: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path } = await ctx.params;
  const name = path.join("/");
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[a-z0-9/_-]+\.(jpe?g|png|webp)$/i.test(name) || !TYPES[ext]) {
    return new Response("Not found", { status: 404 });
  }

  const data = await readBinary(`content/uploads/${name}`);
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": TYPES[ext],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
