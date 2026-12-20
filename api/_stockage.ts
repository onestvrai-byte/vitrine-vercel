/* Accès au stockage Vercel Blob, qu'il soit créé en mode « Public » ou « Private ».
   Le mode est détecté automatiquement à la première écriture :
   - Public  : les photos sont servies directement par Vercel Blob.
   - Private : les photos sont servies par le site via /api/photo?p=articles/...  */
import { get, put, type PutCommandOptions } from "@vercel/blob";

export type Acces = "public" | "private";
let modeConnu: Acces | undefined;

function modeDepuisErreur(e: unknown): Acces | undefined {
  const m = e instanceof Error ? e.message.toLowerCase() : "";
  // ex. « Cannot use public access on a private store »
  if (m.includes("private store")) return "private";
  if (m.includes("public store")) return "public";
  return undefined;
}

/* Écrit un fichier et renvoie l'adresse à utiliser sur le site */
export async function ecrire(
  pathname: string,
  contenu: ArrayBuffer | string,
  options: Omit<PutCommandOptions, "access">
): Promise<{ adresse: string; pathname: string; acces: Acces }> {
  const essais: Acces[] = modeConnu ? [modeConnu, modeConnu === "public" ? "private" : "public"] : ["public", "private"];
  let derniere: unknown;
  for (const acces of essais) {
    try {
      const blob = await put(pathname, contenu, { ...options, access: acces });
      modeConnu = acces;
      const adresse = acces === "public" ? blob.url : `/api/photo?p=${encodeURIComponent(blob.pathname)}`;
      return { adresse, pathname: blob.pathname, acces };
    } catch (e) {
      derniere = e;
      const suggere = modeDepuisErreur(e);
      if (!suggere || suggere === acces) throw e; // autre erreur : on ne réessaie pas
    }
  }
  throw derniere;
}

/* Lit un fichier du stockage (quel que soit le mode) */
export async function lire(pathname: string, frais = false): Promise<{ stream: ReadableStream<Uint8Array>; contentType: string } | null> {
  const essais: Acces[] = modeConnu ? [modeConnu, modeConnu === "public" ? "private" : "public"] : ["private", "public"];
  for (const acces of essais) {
    try {
      const r = await get(pathname, { access: acces, ...(frais ? { useCache: false } : {}) });
      if (r && r.statusCode === 200) {
        modeConnu = acces;
        return { stream: r.stream, contentType: r.blob.contentType };
      }
      if (r === null) return null;
    } catch (e) {
      const suggere = modeDepuisErreur(e);
      if (!suggere || suggere === acces) throw e;
    }
  }
  return null;
}

/* Dossiers de photos publiques : articles de la vitrine et retours clients */
export const DOSSIERS_PHOTOS = ["articles/", "retours-photos/"];

/* Retrouve le chemin interne d'une photo à partir de son adresse sur le site */
export function cheminDepuisAdresse(adresse: string): string | null {
  try {
    if (adresse.startsWith("/api/photo?")) {
      const p = new URLSearchParams(adresse.split("?")[1]).get("p");
      return p && DOSSIERS_PHOTOS.some((d) => p.startsWith(d)) ? p : null;
    }
    const u = new URL(adresse);
    if (u.protocol !== "https:" || !u.hostname.endsWith(".blob.vercel-storage.com")) return null;
    const p = decodeURIComponent(u.pathname.replace(/^\//, ""));
    return DOSSIERS_PHOTOS.some((d) => p.startsWith(d)) ? p : null;
  } catch {
    return null;
  }
}

export const stockageConfigure = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
