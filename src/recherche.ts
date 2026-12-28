/* Moteur de recherche de la vitrine (tout se passe dans le navigateur).
   « Intelligent » :
   - insensible aux majuscules, accents et tirets (« celine » = « Céline »),
   - tolère les fautes de frappe (« guci », « mocasin », « louis vuiton »),
   - comprend les abréviations et synonymes (« LV », « YSL », « sneakers », « slides »…),
   - classe les résultats (titre et marque comptent plus que la description),
   - propose des raccourcis vers les catégories, sous-catégories et marques. */
import { categories, type Article } from "../data/catalogue";

export function normaliser(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[''`]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
}

/* Synonymes et abréviations : la clé (normalisée) est remplacée par les termes recherchés */
const SYNONYMES: Record<string, string> = {
  lv: "louis vuitton", vuitton: "louis vuitton",
  ysl: "ysl saint laurent", "saint laurent": "ysl",
  cd: "dior", mm: "miu miu", miumiu: "miu miu",
  lp: "loro piana", lpmen: "lp men", ow: "off white", offwhite: "off white",
  bb: "balenciaga", balenci: "balenciaga", mcq: "mcqueen", "alexander mcqueen": "mcqueen",
  montblanc: "mont blanc",
  sneaker: "baskets", sneakers: "baskets", basket: "baskets", tennis: "baskets",
  slide: "claquettes", slides: "claquettes", claquette: "claquettes", tong: "claquettes", tongs: "claquettes",
  boots: "bottes", botte: "bottes", bottine: "bottes", bottines: "bottes",
  mocassin: "mocassins", loafer: "mocassins", loafers: "mocassins",
  sandale: "sandales", escarpin: "escarpins", pumps: "escarpins",
  mule: "mules", talon: "talons", heels: "talons",
  chaussure: "chaussures", shoes: "chaussures", souliers: "chaussures",
  sac: "sacs", bag: "sacs", bags: "sacs", pochette: "sacs", "sac a main": "sacs",
  vetement: "pret a porter", vetements: "pret a porter", habits: "pret a porter", pap: "pret a porter",
  veste: "pret a porter", pull: "pret a porter", robe: "pret a porter",
  bijou: "bijoux", jewelry: "bijoux", bague: "bijoux bagues", bagues: "bijoux bagues", collier: "bijoux colliers",
  colliers: "bijoux colliers", bracelet: "bijoux bracelets", bracelets: "bijoux bracelets",
  "boucle d oreille": "bijoux boucles oreilles", "boucles d oreilles": "bijoux boucles oreilles", boucles: "bijoux boucles oreilles",
  deco: "autres decoration", decoration: "autres decoration", vaisselle: "autres vaisselle",
  assiette: "autres vaisselle", plaid: "autres literie", couverture: "autres literie", literie: "autres literie",
};

function developper(q: string): string[] {
  let n = normaliser(q);
  // expressions de plusieurs mots d'abord
  for (const [cle, val] of Object.entries(SYNONYMES)) {
    if (cle.includes(" ") && n.includes(cle)) n = n.replace(cle, `${cle} ${val}`);
  }
  const mots = n.split(" ").filter(Boolean);
  const termes = new Set<string>();
  for (const m of mots) {
    termes.add(m);
    const s = SYNONYMES[m];
    if (s) normaliser(s).split(" ").forEach((x) => termes.add(x));
  }
  return [...termes].filter((t) => t.length > 1 || /\d/.test(t));
}

/* Distance d'édition bornée (fautes de frappe) */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prec = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cour = [i];
    let minLigne = i;
    for (let j = 1; j <= b.length; j++) {
      cour[j] = Math.min(prec[j] + 1, cour[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      minLigne = Math.min(minLigne, cour[j]);
    }
    if (minLigne > max) return max + 1;
    prec = cour;
  }
  return prec[b.length];
}

/* Note de correspondance d'un terme avec un texte normalisé (0 = absent) */
function correspond(terme: string, texte: string): number {
  if (!texte) return 0;
  const mots = texte.split(" ");
  if (mots.includes(terme)) return 1;                       // mot exact
  if (mots.some((m) => m.startsWith(terme))) return 0.85;   // début de mot (« bask » → baskets)
  if (terme.length >= 4 && texte.includes(terme)) return 0.6;
  const tolerance = terme.length >= 7 ? 2 : terme.length >= 4 ? 1 : 0;
  if (tolerance && mots.some((m) => distance(terme, m, tolerance) <= tolerance)) return 0.55; // faute de frappe
  return 0;
}

type Champs = { titre: string; marque: string; categorie: string; sous: string; reference: string; description: string };

function champsArticle(a: Article): Champs {
  const cat = categories.find((c) => c.id === a.categorie);
  const sous = cat?.sousCategories.find((s) => s.id === a.sousCategorie);
  return {
    titre: normaliser(a.titre),
    marque: normaliser(a.marque ?? ""),
    categorie: normaliser(`${cat?.nom ?? ""} ${cat?.id ?? ""}`),
    sous: normaliser(sous?.nom ?? ""),
    reference: normaliser(a.reference),
    description: normaliser(a.description ?? ""),
  };
}

const POIDS: Record<keyof Champs, number> = { titre: 5, marque: 5, sous: 4, categorie: 3, reference: 6, description: 1.5 };

export function rechercher(articles: Article[], q: string): Article[] {
  const termes = developper(q);
  if (termes.length === 0) return [];
  const motsSaisis = normaliser(q).split(" ").filter(Boolean);

  const notes = articles.map((a) => {
    const c = champsArticle(a);
    let total = 0;
    let motsTrouves = 0;
    for (const t of termes) {
      let meilleur = 0;
      for (const champ of Object.keys(POIDS) as (keyof Champs)[]) {
        meilleur = Math.max(meilleur, correspond(t, c[champ]) * POIDS[champ]);
      }
      if (meilleur > 0) total += meilleur;
      if (meilleur > 0 && motsSaisis.includes(t)) motsTrouves++;
    }
    // bonus si tous les mots tapés sont trouvés (recherche « gucci claquettes » précise)
    if (motsSaisis.length > 1 && motsTrouves >= motsSaisis.length) total *= 1.5;
    if (a.disponible !== false) total += 0.1;
    return { a, total };
  });

  return notes.filter((n) => n.total >= 1.4).sort((x, y) => y.total - x.total).map((n) => n.a);
}

export type Suggestion = { type: "Catégorie" | "Sous-catégorie" | "Marque"; libelle: string; lien: string; couleur?: string };

/* Raccourcis vers les rayons correspondant à la saisie */
export function suggerer(q: string): Suggestion[] {
  const termes = developper(q);
  if (termes.length === 0) return [];
  const res: { s: Suggestion; note: number }[] = [];
  const noter = (texte: string) => Math.max(...termes.map((t) => correspond(t, normaliser(texte))));

  for (const c of categories) {
    const n = noter(c.nom);
    if (n > 0) res.push({ s: { type: "Catégorie", libelle: c.nom, lien: `#/c/${c.id}` }, note: n + 0.2 });
    for (const s of c.sousCategories) {
      const ns = noter(s.nom);
      if (ns > 0) res.push({ s: { type: "Sous-catégorie", libelle: `${c.nom} · ${s.nom}`, lien: `#/c/${c.id}?sous=${s.id}`, couleur: s.couleur }, note: ns + 0.1 });
    }
    for (const m of c.marques ?? []) {
      const nm = noter(m);
      if (nm > 0) res.push({ s: { type: "Marque", libelle: `${m} · ${c.nom}`, lien: `#/c/${c.id}?marque=${encodeURIComponent(m)}` }, note: nm });
    }
  }
  return res.sort((a, b) => b.note - a.note).slice(0, 6).map((r) => r.s);
}
