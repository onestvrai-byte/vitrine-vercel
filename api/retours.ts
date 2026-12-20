/* Retours clients publiés depuis l'espace admin (Vercel Blob) :
   un fichier JSON par retour dans « retours/ », photos dans « retours-photos/ ». */
import { del, list } from "@vercel/blob";
import type { RetourClient } from "../data/catalogue.js";
import { estConnecte, json } from "./_auth.js";
import { cheminDepuisAdresse, ecrire, lire, stockageConfigure } from "./_stockage.js";

const DOSSIER = "retours/";
type RetourStocke = RetourClient & { id: string; creeLe: string };

async function lireTous(): Promise<{ retour: RetourStocke; pathname: string }[]> {
  const blobs: { pathname: string }[] = [];
  let curseur: string | undefined;
  do {
    const page = await list({ prefix: DOSSIER, cursor: curseur, limit: 1000 });
    blobs.push(...page.blobs);
    curseur = page.hasMore ? page.cursor : undefined;
  } while (curseur);

  const res = await Promise.all(blobs.filter((b) => b.pathname.endsWith(".json")).map(async (b) => {
    try {
      const f = await lire(b.pathname);
      if (!f) return null;
      return { retour: JSON.parse(await new Response(f.stream).text()) as RetourStocke, pathname: b.pathname };
    } catch { return null; }
  }));
  return res.filter((x): x is { retour: RetourStocke; pathname: string } => x !== null)
    .sort((a, b) => b.retour.creeLe.localeCompare(a.retour.creeLe));
}

export async function GET(): Promise<Response> {
  if (!stockageConfigure()) return json({ retours: [] }, 200, { "cache-control": "no-store" });
  try {
    const tous = await lireTous();
    return json({ retours: tous.map((t) => t.retour) }, 200, { "cache-control": "public, s-maxage=30, stale-while-revalidate=300" });
  } catch {
    return json({ retours: [] }, 200, { "cache-control": "no-store" });
  }
}

const texte = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);
  let c: Record<string, unknown>;
  try { c = await request.json(); } catch { return json({ erreur: "Données invalides." }, 400); }

  if (c.accordClient !== true) return json({ erreur: "Cochez la case confirmant l'accord du client." }, 400);

  const photos = (Array.isArray(c.photos) ? c.photos : [])
    .filter((p): p is string => typeof p === "string" && (cheminDepuisAdresse(p) ?? "").startsWith("retours-photos/"))
    .slice(0, 10);
  const contenu = texte(c.texte, 1000);
  if (photos.length === 0 && !contenu) return json({ erreur: "Ajoutez au moins une photo ou un texte." }, 400);

  const maintenant = new Date();
  const id = `retour-${maintenant.getTime().toString(36)}`;
  const retour: RetourStocke = {
    id,
    prenom: texte(c.prenom, 40),
    ville: texte(c.ville, 40),
    texte: contenu,
    date: maintenant.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }),
    photos,
    creeLe: maintenant.toISOString(),
  };
  await ecrire(`${DOSSIER}${id}.json`, JSON.stringify(retour), {
    contentType: "application/json", addRandomSuffix: false, cacheControlMaxAge: 60,
  });
  return json({ ok: true, retour }, 201);
}

export async function DELETE(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return json({ erreur: "Identifiant manquant." }, 400);
  const cible = (await lireTous()).find((t) => t.retour.id === id);
  if (!cible) return json({ erreur: "Retour introuvable." }, 404);
  const photos = (cible.retour.photos ?? []).map(cheminDepuisAdresse).filter((p): p is string => p !== null);
  await del([cible.pathname, ...photos]);
  return json({ ok: true });
}
