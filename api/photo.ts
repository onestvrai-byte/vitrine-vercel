/* GET /api/photo?p=articles/... — sert une photo quand le stockage est en mode « Private ».
   Seuls les dossiers de photos publiques (vitrine et retours clients) sont accessibles. */
import { DOSSIERS_PHOTOS, lire } from "./_stockage.js";

export async function GET(request: Request): Promise<Response> {
  const p = new URL(request.url).searchParams.get("p") ?? "";
  if (!DOSSIERS_PHOTOS.some((d) => p.startsWith(d)) || p.includes("..")) return new Response("Introuvable", { status: 404 });

  try {
    const fichier = await lire(p);
    if (!fichier) return new Response("Introuvable", { status: 404 });
    return new Response(fichier.stream, {
      headers: {
        "content-type": fichier.contentType || "image/jpeg",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Indisponible", { status: 502 });
  }
}
