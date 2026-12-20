/* POST /api/upload — délivre au navigateur un jeton d'envoi à usage limité
   pour déposer une photo directement dans Vercel Blob (admin uniquement).
   Le jeton secret BLOB_READ_WRITE_TOKEN reste côté serveur. */
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { estConnecte, json } from "./_auth.js";

export async function POST(request: Request): Promise<Response> {
  let corps: HandleUploadBody;
  try { corps = (await request.json()) as HandleUploadBody; } catch { return json({ erreur: "Données invalides." }, 400); }

  try {
    const reponse = await handleUpload({
      body: corps,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!estConnecte(request)) throw new Error("Non autorisé.");
        if (!pathname.startsWith("articles/")) throw new Error("Emplacement refusé.");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: 15 * 1024 * 1024,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 365,
        };
      },
    });
    return json(reponse);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Envoi refusé.";
    return json({ erreur: message }, message === "Non autorisé." ? 401 : 400);
  }
}
