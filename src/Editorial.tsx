/* Modèle A · Éditorial — direction « maison / magazine ».
   Principes : une seule voix typographique d'affichage, beaucoup d'air, peu d'éléments
   par écran, aucune pastille ni carte « outil », la photo quand elle existe, sinon la typographie.
   Utilisé seulement quand le modèle « frame » est actif : l'accueil Classique (v1) reste intact. */
import { useEffect, useMemo, useState } from "react";
import { boutique, categories, type Article, type Categorie } from "../data/catalogue";
import { useArticles } from "./donnees";
import { IconFermer, IconSnap, IconTikTok } from "./icons";
import { BarreRecherche, lienRecherche } from "./Recherche";
import { BoutonPhoto } from "./RecherchePhoto";

export const ORDRE_RAYONS = ["chaussures", "sacs", "autres", "pret-a-porter"];
const wa = (message?: string) =>
  `https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/* Entrée du sommaire : photo de la dernière pièce si elle existe, sinon composition typographique */
function Entree({ cat, numero, photo, nb }: { cat: Categorie; numero: string; photo?: string; nb: number }) {
  return (
    <a href={`#/c/${cat.id}`} className={"ed-entree" + (photo ? " ed-entree-photo" : "")}>
      {photo && (
        <span className="ed-entree-visuel"><img src={photo} alt="" loading="lazy" decoding="async" /></span>
      )}
      <span className="ed-entree-num">{numero}</span>
      <span className="ed-entree-corps">
        <span className="ed-entree-nom">{cat.nom}</span>
        <span className="ed-entree-desc">{cat.description}{nb > 0 ? ` — ${nb} pièce${nb > 1 ? "s" : ""}` : ""}</span>
      </span>
      <span className="ed-entree-fleche" aria-hidden="true">→</span>
    </a>
  );
}

export function AccueilEditorial() {
  const { articles, retours } = useArticles();

  // La couverture prend la pièce la plus récente ; chaque rayon prend sa propre pièce la plus récente
  // (sans répéter la photo de couverture)
  const couverture = articles.find((a) => a.photos[0]);
  const photosRayons = useMemo(() => {
    const res: Record<string, string | undefined> = {};
    for (const id of ORDRE_RAYONS) {
      const a = articles.find((x) => x.categorie === id && x.photos[0] && x.id !== couverture?.id)
        ?? articles.find((x) => x.categorie === id && x.photos[0]);
      res[id] = a && a.photos[0] !== couverture?.photos[0] ? a.photos[0] : undefined;
    }
    return res;
  }, [articles, couverture]);

  const rayon = (id: string, i: number) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return null;
    return <Entree key={id} cat={cat} numero={String(i + 1).padStart(2, "0")} photo={photosRayons[id]}
      nb={articles.filter((a) => a.categorie === id).length} />;
  };

  const dernierRetour = retours.find((r) => r.texte);
  const photosRetours = retours.flatMap((r) => (r.photos?.length ? r.photos : r.capture ? [r.capture] : [])).slice(0, 3);

  return (
    <main className="ed-page">
      {/* Ouverture */}
      <section className="ed-ouverture">
        <p className="ed-surtitre">Curation indépendante</p>
        <h1 className="ed-titre">Choisir.<br />Prendre soin.<br /><em>Partager.</em></h1>
        <p className="ed-chapo">{boutique.accroche}</p>
        {couverture && (
          <a className="ed-une" href={`#/a/${couverture.id}`}>
            <span className="ed-une-visuel"><img src={couverture.photos[0]} alt={couverture.titre} decoding="async" /></span>
            <span className="ed-une-legende">
              <span>{couverture.titre}</span>
              {couverture.marque && <span className="ed-une-marque">{couverture.marque}</span>}
            </span>
          </a>
        )}
      </section>

      {/* Sommaire des rayons — partie 1 */}
      <section className="ed-sommaire" aria-labelledby="ed-sommaire-titre">
        <h2 id="ed-sommaire-titre" className="ed-h2">Les rayons</h2>
        {ORDRE_RAYONS.slice(0, 2).map((id, i) => rayon(id, i))}
      </section>

      {/* Retours clients — légèrement mis en avant : bande pleine largeur, ton sable */}
      <section className="ed-retours" aria-labelledby="ed-retours-titre">
        <span className="ed-filet" aria-hidden="true" />
        <p className="ed-surtitre">Avis &amp; preuves</p>
        <h2 id="ed-retours-titre" className="ed-retours-titre"><em>Retours</em> clients</h2>
        {dernierRetour ? (
          <blockquote className="ed-citation">
            « {dernierRetour.texte} »
            {(dernierRetour.prenom || dernierRetour.ville) && (
              <cite>{[dernierRetour.prenom, dernierRetour.ville].filter(Boolean).join(", ")}</cite>
            )}
          </blockquote>
        ) : (
          <p className="ed-retours-texte">Tailles, qualité, déballages en boîte et dustbag : ce que nos clients en disent, en images.</p>
        )}
        {photosRetours.length > 0 && (
          <span className="ed-retours-photos">
            {photosRetours.map((p) => <img key={p} src={p} alt="" loading="lazy" decoding="async" />)}
          </span>
        )}
        <a className="ed-lien" href="#/retours">
          {retours.length ? `Lire les ${retours.length} retour${retours.length > 1 ? "s" : ""}` : "Découvrir les retours"} <span aria-hidden="true">→</span>
        </a>
      </section>

      {/* Sommaire des rayons — partie 2 */}
      <section className="ed-sommaire ed-sommaire-suite" aria-label="Autres rayons">
        {ORDRE_RAYONS.slice(2).map((id, i) => rayon(id, i + 2))}
      </section>

      {/* Conciergerie : contact unique, calme */}
      <section className="ed-conciergerie" aria-labelledby="ed-conciergerie-titre">
        <h2 id="ed-conciergerie-titre" className="ed-h2">Conciergerie</h2>
        <p className="ed-conciergerie-dispo">{boutique.disponibilite}</p>
        <p className="ed-conciergerie-texte">Une pointure, une taille, une pièce introuvable ? Écrivez-nous, nous répondons rapidement.</p>
        <a className="ed-cta" href={wa(boutique.messageGeneral)} target="_blank" rel="noopener">Écrire sur WhatsApp</a>
        <p className="ed-numero">{boutique.whatsappAffiche}</p>
        <a className="ed-lien" href="#/selection">Recevoir les nouveautés en priorité <span aria-hidden="true">→</span></a>
        <p className="ed-reseaux">
          <a href={boutique.tiktok} target="_blank" rel="noopener"><IconTikTok size={15} /> TikTok</a>
          <span aria-hidden="true">·</span>
          <a href={boutique.snapchat} target="_blank" rel="noopener"><IconSnap size={15} /> Snapchat</a>
          <span className="ed-pseudo">{boutique.pseudo}</span>
        </p>
      </section>
    </main>
  );
}

/* Filtres épurés pour les pages de rayon : sous-catégories en onglets,
   marques dans une feuille qui monte du bas de l'écran (bottom sheet). */
export function FiltresEditoriaux({ cat, marque, setMarque, sous, setSous }: {
  cat: Categorie; marque: string | null; setMarque: (m: string | null) => void; sous: string | null; setSous: (s: string | null) => void;
}) {
  const [feuille, setFeuille] = useState(false);
  useEffect(() => {
    if (!feuille) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === "Escape") setFeuille(false); };
    window.addEventListener("keydown", clavier);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", clavier); document.body.style.overflow = ""; };
  }, [feuille]);

  return (
    <div className="ed-filtres">
      {cat.sousCategories.length > 0 && (
        <div className="ed-onglets" role="tablist" aria-label="Sous-catégories">
          <button role="tab" aria-selected={sous === null} className={sous === null ? "actif" : ""} onClick={() => setSous(null)}>Tout</button>
          {cat.sousCategories.map((s) => (
            <button key={s.id} role="tab" aria-selected={sous === s.id} className={sous === s.id ? "actif" : ""} onClick={() => setSous(sous === s.id ? null : s.id)}>
              {s.nom}
            </button>
          ))}
        </div>
      )}

      {cat.marques && cat.marques.length > 0 && (
        <div className="ed-filtre-marque">
          <button className="ed-filtre-btn" onClick={() => setFeuille(true)} aria-haspopup="dialog">
            Marque <span>{marque ?? "Toutes"}</span>
          </button>
          {marque && (
            <button className="ed-filtre-effacer" onClick={() => setMarque(null)} aria-label={`Retirer le filtre ${marque}`}>
              {marque} <IconFermer size={13} />
            </button>
          )}
        </div>
      )}

      {feuille && cat.marques && (
        <div className="ed-feuille-fond" onClick={() => setFeuille(false)}>
          <div className="ed-feuille" role="dialog" aria-modal="true" aria-label={`Marques — ${cat.nom}`} onClick={(e) => e.stopPropagation()}>
            <span className="ed-feuille-poignee" aria-hidden="true" />
            <div className="ed-feuille-haut">
              <p className="ed-h2">Marques</p>
              <button onClick={() => setFeuille(false)} aria-label="Fermer"><IconFermer size={20} /></button>
            </div>
            <ul className="ed-feuille-liste">
              <li><button className={marque === null ? "actif" : ""} onClick={() => { setMarque(null); setFeuille(false); }}>Toutes les marques</button></li>
              {cat.marques.map((m) => (
                <li key={m}><button className={marque === m ? "actif" : ""} onClick={() => { setMarque(m); setFeuille(false); }}>{m}</button></li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/* Tiroir de recherche (ouvert par la loupe de l'en-tête) */
export function TiroirRecherche({ ouvert, onFermer }: { ouvert: boolean; onFermer: () => void }) {
  useEffect(() => {
    if (!ouvert) return;
    const fermer = () => onFermer();
    const clavier = (e: KeyboardEvent) => { if (e.key === "Escape") onFermer(); };
    window.addEventListener("hashchange", fermer);
    window.addEventListener("keydown", clavier);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("hashchange", fermer);
      window.removeEventListener("keydown", clavier);
      document.body.style.overflow = "";
    };
  }, [ouvert, onFermer]);

  if (!ouvert) return null;
  return (
    <div className="ed-tiroir-fond" onClick={onFermer}>
      <div className="ed-tiroir" role="dialog" aria-modal="true" aria-label="Rechercher" onClick={(e) => e.stopPropagation()}>
        <div className="ed-tiroir-haut">
          <span className="ed-surtitre">Rechercher</span>
          <button onClick={onFermer} aria-label="Fermer"><IconFermer size={22} /></button>
        </div>
        <BarreRecherche autoFocus />
        <div className="ed-tiroir-raccourcis">
          {["Baskets", "Claquettes", "Bottes"].map((e) => <a key={e} href={lienRecherche(e)}>{e}</a>)}
          <span className="ed-tiroir-sep" />
          <BoutonPhoto libelle="Par photo" />
        </div>
      </div>
    </div>
  );
}

export type { Article };
