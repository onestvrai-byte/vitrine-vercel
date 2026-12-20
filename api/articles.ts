/* Articles publiés depuis l'espace admin, stockés dans Vercel Blob :
   un petit fichier JSON par article dans le dossier « catalogue/ ».
   Les photos sont dans « articles/ » (envoyées par /api/upload). */
import { del, list } from "@vercel/blob";
import { categories, type Article } from "../data/catalogue.js";
import { estConnecte, json } from "./_auth.js";
import { cheminDepuisAdresse, ecrire, lire, stockageConfigure } from "./_stockage.js";
import { empreinteValide } from "../src/empreinte.js";

const DOSSIER = "catalogue/";

type ArticleStocke = Article & { creeLe: string; modifieLe?: string };

async function lireTous(): Promise<{ article: ArticleStocke; pathname: string }[]> {
  const blobs: { url: string; pathname: string }[] = [];
  let curseur: string | undefined;
  do {
    const page = await list({ prefix: DOSSIER, cursor: curseur, limit: 1000 });
    blobs.push(...page.blobs);
    curseur = page.hasMore ? page.cursor : undefined;
  } while (curseur);

  const resultats = await Promise.all(
    blobs.filter((b) => b.pathname.endsWith(".json")).map(async (b) => {
      try {
        const fichier = await lire(b.pathname, true);
        if (!fichier) return null;
        const texte = await new Response(fichier.stream).text();
        return { article: JSON.parse(texte) as ArticleStocke, pathname: b.pathname };
      } catch {
        return null;
      }
    })
  );
  return resultats
    .filter((x): x is { article: ArticleStocke; pathname: string } => x !== null)
    .sort((a, b) => b.article.creeLe.localeCompare(a.article.creeLe));
}

/* GET /api/articles -> liste publique */
export async function GET(): Promise<Response> {
  if (!stockageConfigure()) {
    return json({ articles: [], source: "non-configure" }, 200, { "cache-control": "no-store" });
  }
  try {
    const tous = await lireTous();
    return json({ articles: tous.map((t) => t.article), source: "blob" }, 200, {
      "cache-control": "public, s-maxage=30, stale-while-revalidate=300",
    });
  } catch {
    return json({ articles: [], source: "erreur" }, 200, { "cache-control": "no-store" });
  }
}

function texte(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function slug(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "article";
}

/* Vérifie et met en forme les champs envoyés par l'admin */
function preparer(c: Record<string, unknown>): { erreur: string } | { champs: Omit<ArticleStocke, "id" | "creeLe" | "reference" | "empreintes">; reference: string } {
  const cat = categories.find((x) => x.id === c.categorie);
  if (!cat) return { erreur: "Catégorie inconnue." };

  const titre = texte(c.titre, 120);
  if (!titre) return { erreur: "Le titre est obligatoire." };

  const sousCategorie = texte(c.sousCategorie, 40);
  if (sousCategorie && !cat.sousCategories.some((s) => s.id === sousCategorie)) {
    return { erreur: "Sous-catégorie inconnue pour cette catégorie." };
  }

  const marque = texte(c.marque, 60);
  if (marque && !(cat.marques ?? []).includes(marque)) {
    return { erreur: "Cette marque n'est pas proposée pour cette catégorie." };
  }

  // Seules les photos déposées dans votre stockage sont acceptées
  const photos = Array.isArray(c.photos) ? c.photos.filter((p): p is string => typeof p === "string") : [];
  const photosValides = photos.filter((p) => (cheminDepuisAdresse(p) ?? "").startsWith("articles/")).slice(0, 20);
  if (photosValides.length === 0) return { erreur: "Ajoutez au moins une photo." };

  return {
    reference: texte(c.reference, 20),
    champs: {
      titre,
      categorie: cat.id,
      ...(sousCategorie ? { sousCategorie } : {}),
      ...(marque ? { marque } : {}),
      prix: texte(c.prix, 30),
      description: texte(c.description, 2000),
      photos: photosValides,
      selectionWhatsApp: c.selectionWhatsApp === true,
      disponible: c.disponible !== false,
    },
  };
}

/* Empreintes visuelles des 4 premières photos : reprises de l'ancienne version
   pour les photos conservées, envoyées par l'admin pour les nouvelles */
function assemblerEmpreintes(photos: string[], connues: Map<string, unknown>): ArticleStocke["empreintes"] {
  const liste = photos.slice(0, 4).map((p) => connues.get(p));
  return liste.every(empreinteValide) ? (liste as NonNullable<ArticleStocke["empreintes"]>) : undefined;
}

function empreintesRecues(c: Record<string, unknown>): Map<string, unknown> {
  const m = new Map<string, unknown>();
  const brut = c.empreintesParPhoto;
  if (brut && typeof brut === "object") for (const [url, e] of Object.entries(brut as Record<string, unknown>)) m.set(url, e);
  // ancien format (liste dans l'ordre des photos)
  if (Array.isArray(c.empreintes) && Array.isArray(c.photos)) c.empreintes.forEach((e, i) => { const u = (c.photos as unknown[])[i]; if (typeof u === "string") m.set(u, e); });
  return m;
}

/* POST /api/articles -> publie un article (admin uniquement) */
export async function POST(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);

  let c: Record<string, unknown>;
  try { c = await request.json(); } catch { return json({ erreur: "Données invalides." }, 400); }

  const r = preparer(c);
  if ("erreur" in r) return json({ erreur: r.erreur }, 400);

  const id = `${slug(r.champs.titre)}-${Date.now().toString(36)}`;
  const empreintes = assemblerEmpreintes(r.champs.photos, empreintesRecues(c));
  const article: ArticleStocke = {
    id,
    reference: r.reference || id.slice(-6).toUpperCase(),
    ...r.champs,
    ...(empreintes ? { empreintes } : {}),
    creeLe: new Date().toISOString(),
  };

  await ecrire(`${DOSSIER}${id}.json`, JSON.stringify(article), {
    contentType: "application/json",
    addRandomSuffix: false,
    cacheControlMaxAge: 60,
  });

  return json({ ok: true, article }, 201);
}

/* PUT /api/articles?id=... -> modifie un article existant (admin uniquement).
   L'identifiant, l'adresse de la fiche et la date de publication sont conservés ;
   les photos retirées sont supprimées du stockage. */
export async function PUT(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return json({ erreur: "Identifiant manquant." }, 400);

  let c: Record<string, unknown>;
  try { c = await request.json(); } catch { return json({ erreur: "Données invalides." }, 400); }

  const tous = await lireTous();
  const cible = tous.find((t) => t.article.id === id);
  if (!cible) return json({ erreur: "Article introuvable (il a peut-être été retiré)." }, 404);
  const ancien = cible.article;

  const r = preparer(c);
  if ("erreur" in r) return json({ erreur: r.erreur }, 400);

  const connues = empreintesRecues(c);
  (ancien.empreintes ?? []).forEach((e, i) => { const u = ancien.photos[i]; if (u && !connues.has(u)) connues.set(u, e); });
  const empreintes = assemblerEmpreintes(r.champs.photos, connues);

  const article: ArticleStocke = {
    id: ancien.id,
    reference: r.reference || ancien.reference,
    ...r.champs,
    ...(empreintes ? { empreintes } : {}),
    creeLe: ancien.creeLe,
    modifieLe: new Date().toISOString(),
  };

  await ecrire(cible.pathname, JSON.stringify(article), {
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });

  const retirees = ancien.photos.filter((p) => !article.photos.includes(p))
    .map(cheminDepuisAdresse).filter((p): p is string => p !== null);
  if (retirees.length) await del(retirees).catch(() => { /* sans gravité */ });

  return json({ ok: true, article });
}

/* DELETE /api/articles?id=... -> retire un article et ses photos (admin uniquement) */
export async function DELETE(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return json({ erreur: "Identifiant manquant." }, 400);

  const tous = await lireTous();
  const cible = tous.find((t) => t.article.id === id);
  if (!cible) return json({ erreur: "Article introuvable." }, 404);

  const photos = cible.article.photos.map(cheminDepuisAdresse).filter((p): p is string => p !== null);
  await del([cible.pathname, ...photos]);
  return json({ ok: true });
}
