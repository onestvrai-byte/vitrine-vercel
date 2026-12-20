/* POST /api/upload — reçoit une photo (déjà réduite par le téléphone) et la range
   dans Vercel Blob (admin uniquement). Fonctionne avec un stockage Public ou Private,
   et avec BLOB_STORE_ID comme avec BLOB_READ_WRITE_TOKEN : aucun identifiant
   de stockage n'est jamais envoyé au navigateur. */
import { estConnecte, json } from "./_auth.js";
import { ecrire } from "./_stockage.js";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const TAILLE_MAX = 4 * 1024 * 1024; // limite d'une requête Vercel : ~4,5 Mo

export async function POST(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);

  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim();
  const extension = TYPES[type];
  if (!extension) return json({ erreur: "Format de photo non accepté (JPEG, PNG ou WebP)." }, 415);

  const contenu = await request.arrayBuffer();
  if (contenu.byteLength === 0) return json({ erreur: "Photo vide." }, 400);
  if (contenu.byteLength > TAILLE_MAX) return json({ erreur: "Photo trop lourde (4 Mo maximum)." }, 413);

  try {
    const dossier = new URL(request.url).searchParams.get("dossier") === "retours" ? "retours-photos" : "articles";
    const { adresse } = await ecrire(`${dossier}/photo.${extension}`, contenu, {
      contentType: type,
      addRandomSuffix: true,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return json({ url: adresse }, 201);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    return json({ erreur: `Le stockage a refusé la photo. ${message}`.trim() }, 502);
  }
}
