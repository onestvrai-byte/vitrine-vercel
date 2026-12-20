/* Articles publiés depuis l'espace admin, stockés dans Vercel Blob :
   un petit fichier JSON par article dans le dossier « catalogue/ ».
   Les photos sont dans « articles/ » (envoyées par /api/upload). */
import { del, list } from "@vercel/blob";
import { categories, type Article } from "../data/catalogue.js";
import { estConnecte, json } from "./_auth.js";
import { cheminDepuisAdresse, ecrire, lire, stockageConfigure } from "./_stockage.js";
import { empreinteValide } from "../src/empreinte.js";

const DOSSIER = "catalogue/";

type ArticleStocke = Article & { creeLe: string };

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
        const fichier = await lire(b.pathname);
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

/* POST /api/articles -> publie un article (admin uniquement) */
export async function POST(request: Request): Promise<Response> {
  if (!estConnecte(request)) return json({ erreur: "Non autorisé." }, 401);

  let c: Record<string, unknown>;
  try { c = await request.json(); } catch { return json({ erreur: "Données invalides." }, 400); }

  const cat = categories.find((x) => x.id === c.categorie);
  if (!cat) return json({ erreur: "Catégorie inconnue." }, 400);

  const titre = texte(c.titre, 120);
  if (!titre) return json({ erreur: "Le titre est obligatoire." }, 400);

  const sousCategorie = texte(c.sousCategorie, 40);
  if (sousCategorie && !cat.sousCategories.some((s) => s.id === sousCategorie)) {
    return json({ erreur: "Sous-catégorie inconnue pour cette catégorie." }, 400);
  }

  const marque = texte(c.marque, 60);
  if (marque && !(cat.marques ?? []).includes(marque)) {
    return json({ erreur: "Cette marque n'est pas proposée pour cette catégorie." }, 400);
  }

  // Seules les photos déposées dans votre stockage Vercel Blob sont acceptées
  const photos = Array.isArray(c.photos) ? c.photos.filter((p): p is string => typeof p === "string") : [];
  const photosValides = photos.filter((p) => cheminDepuisAdresse(p) !== null).slice(0, 20);
  if (photosValides.length === 0) return json({ erreur: "Ajoutez au moins une photo." }, 400);

  // Empreintes visuelles (recherche par photo) des 4 premières photos, dans le même ordre
  const attendu = Math.min(4, photosValides.length);
  const empreintes = Array.isArray(c.empreintes) ? c.empreintes.slice(0, attendu) : [];
  const empreintesValides = empreintes.length === attendu && empreintes.every(empreinteValide) ? empreintes : undefined;

  const id = `${slug(titre)}-${Date.now().toString(36)}`;
  const article: ArticleStocke = {
    id,
    reference: texte(c.reference, 20) || id.slice(-6).toUpperCase(),
    titre,
    categorie: cat.id,
    ...(sousCategorie ? { sousCategorie } : {}),
    ...(marque ? { marque } : {}),
    prix: texte(c.prix, 30),
    description: texte(c.description, 2000),
    photos: photosValides,
    selectionWhatsApp: c.selectionWhatsApp === true,
    disponible: c.disponible !== false,
    ...(empreintesValides ? { empreintes: empreintesValides } : {}),
    creeLe: new Date().toISOString(),
  };

  await ecrire(`${DOSSIER}${id}.json`, JSON.stringify(article), {
    contentType: "application/json",
    addRandomSuffix: false,
    cacheControlMaxAge: 60,
  });

  return json({ ok: true, article }, 201);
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
