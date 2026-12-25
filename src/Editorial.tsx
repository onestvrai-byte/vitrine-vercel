/* Modèle A · Éditorial — direction « maison / magazine ».
   Principes : une seule voix typographique d'affichage, beaucoup d'air, peu d'éléments
   par écran, aucune pastille ni carte « outil », la photo quand elle existe, sinon la typographie.
   Utilisé seulement quand le modèle « frame » est actif : l'accueil Classique (v1) reste intact. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { boutique, categories, type Article, type Categorie } from "../data/catalogue";
import { useArticles } from "./donnees";
import { IconFermer, IconSnap, IconTikTok, IconWhatsApp } from "./icons";
import { BarreRecherche } from "./Recherche";

export const ORDRE_RAYONS = ["chaussures", "sacs", "pret-a-porter", "autres"];

/* Sous-titre d'un rayon dans les variantes éditoriales : pour les Sacs, le nombre de marques
   plutôt que « Pièces du moment » (aucune formule « du moment » / « Sélection »). Classique garde son texte. */
export const descriptionRayon = (cat: { id: string; description?: string; marques?: string[] }) =>
  cat.id === "sacs" && cat.marques?.length ? `${cat.marques.length} marques` : cat.description;
const wa = (message?: string) =>
  `https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/* Tuile de rayon : surface typographique (grand numéro en filigrane) ; la photo de la dernière
   pièce publiée la remplace automatiquement dès qu'elle existe. Aucun visuel fictif. */
function Tuile({ href, numero, nom, detail, photo, large, ton, ordre }: {
  href: string; numero: string; nom: string; detail?: string; photo?: string; large?: boolean; ton: "sable" | "papier" | "argile"; ordre: number;
}) {
  return (
    <a href={href} style={{ ["--i" as string]: ordre }}
      className={`acc-tuile acc-${ton}${large ? " acc-large" : ""}${photo ? " acc-photo" : ""}`}>
      {photo
        ? <img className="acc-img" src={photo} alt="" loading="lazy" decoding="async" />
        : <span className="acc-filigrane" aria-hidden="true">{numero}</span>}
      <span className="sr-only">{numero} · </span>
      {photo && <span className="acc-num">{numero}</span>}
      <span className="acc-bas">
        <span className="acc-nom">{nom}</span>
        {detail && <span className="acc-detail acc-badge">{detail}</span>}
      </span>
      <span className="acc-fleche" aria-hidden="true">→</span>
    </a>
  );
}

const TONS: ("sable" | "papier" | "argile")[] = ["sable", "papier", "argile", "argile", "papier"];

/* ---------- Animation d'ouverture : un coffret rose dragée s'ouvre, les rayons en sortent ----------
   Jouée une fois par session (ou sur « Rejouer l'ouverture »), ~1,6 s, ignorée si l'appareil demande moins
   d'animations. Coffret uni, sans ruban imprimé, sans inscription ni logo. */
const CLE_OUVERTURE = "vitrine-ouverture-vue";
const mouvementReduit = () => {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
};
const ouvertureDejaVue = () => {
  try { return sessionStorage.getItem(CLE_OUVERTURE) === "1"; } catch { return false; }
};
const marquerOuvertureVue = () => {
  try { sessionStorage.setItem(CLE_OUVERTURE, "1"); } catch { /* stockage indisponible : sans effet */ }
};

function Ouverture({ onFin }: { onFin: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onFin, 820);
    return () => window.clearTimeout(t);
  }, [onFin]);
  return (
    <div className="ouv" role="presentation">
      <div className="ouv-scene" aria-hidden="true">
        <span className="ouv-ombre" />
        <span className="ouv-coffret">
          <span className="ouv-corps" />
          <span className="ouv-lueur" />
          <span className="ouv-couvercle"><span className="ouv-liseré" /></span>
        </span>
      </div>
      <button type="button" className="ouv-passer" onClick={onFin}>Passer</button>
    </div>
  );
}

export function AccueilEditorial() {
  const { articles, retours } = useArticles();
  const [ouverture, setOuverture] = useState(() => !mouvementReduit() && !ouvertureDejaVue());
  const [sortie, setSortie] = useState(0);
  const grille = useRef<HTMLElement>(null);

  const finOuverture = useCallback(() => {
    marquerOuvertureVue();
    setOuverture(false);
    setSortie((n) => n + 1);
  }, []);
  const rejouer = () => {
    if (mouvementReduit()) return;
    window.scrollTo({ top: 0 });
    setOuverture(true);
  };

  // Chaque tuile part du centre de l'écran (là où se trouvait le coffret) pour rejoindre sa place
  useLayoutEffect(() => {
    if (!sortie || !grille.current) return;
    const cx = window.innerWidth / 2, cy = window.innerHeight * 0.45;
    grille.current.querySelectorAll<HTMLElement>(".acc-tuile").forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--dx", `${Math.round(cx - (r.left + r.width / 2))}px`);
      el.style.setProperty("--dy", `${Math.round(cy - (r.top + r.height / 2))}px`);
    });
  }, [sortie]);

  const pluriel = (n: number, mot: string) => (n > 0 ? `${n} ${mot}${n > 1 ? "s" : ""}` : undefined);

  return (
    <main className="ed-page acc">
      <h1 className="sr-only">{boutique.pseudo} · {boutique.slogan}</h1>


      <header className="acc-entete">
        <span className="acc-badge">Les rayons</span>
      </header>
      <section ref={grille} key={sortie} className={"acc-grille" + (ouverture ? " acc-attente" : "") + (sortie ? " acc-sortie" : "")} aria-label="Les rayons">
        {ORDRE_RAYONS.map((id, i) => {
          const cat = categories.find((c) => c.id === id);
          if (!cat) return null;
          return <Tuile key={id} href={`#/c/${cat.id}`} numero={String(i + 1).padStart(2, "0")} nom={cat.nom}
            detail={pluriel(articles.filter((a) => a.categorie === id).length, "pièce")}
            large={i === 0} ton={TONS[i]} ordre={i} />;
        })}
        <Tuile href="#/retours" numero={String(ORDRE_RAYONS.length + 1).padStart(2, "0")} nom="Retours clients"
          detail={pluriel(retours.length, "retour")} ton={TONS[4]} ordre={ORDRE_RAYONS.length} />
      </section>
      <button type="button" className="acc-rejouer" onClick={rejouer}>Rejouer l'ouverture</button>
      {ouverture && <Ouverture onFin={finOuverture} />}

      <section className="acc-conciergerie" aria-labelledby="acc-conciergerie-titre">
        <span className="acc-badge acc-badge-sombre">Conciergerie · {boutique.disponibilite.replace(/^Disponible\s*/i, "")}</span>
        <h2 id="acc-conciergerie-titre" className="acc-c-titre">À votre <em>écoute</em>.</h2>
        <p className="acc-c-texte">Pointure, taille, modèle : écrivez-moi.</p>
        <div className="acc-c-actions">
          <a className="acc-c-cta" href={wa(boutique.messageGeneral)} target="_blank" rel="noopener">
            <IconWhatsApp size={18} /> Écrire sur WhatsApp
          </a>
          <a className="acc-c-second" href={boutique.tiktok} target="_blank" rel="noopener">
            <IconTikTok size={16} /> Suivre sur TikTok
          </a>
        </div>
        <p className="acc-c-numero">{boutique.whatsappAffiche}</p>
        <p className="acc-c-reseaux">
          <a href={boutique.snapchat} target="_blank" rel="noopener"><IconSnap size={15} /> Snapchat</a>
          <span>{boutique.pseudo}</span>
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
      </div>
    </div>
  );
}

export type { Article };

/* Carte article des variantes éditoriales : grande photo sans pastille, la deuxième photo apparaît
   en fondu au survol, puis marque en petites capitales, titre en italique et prix discret. */
export function CarteEditoriale({ a, i = 0 }: { a: Article; i?: number }) {
  const cat = categories.find((c) => c.id === a.categorie);
  const sous = cat?.sousCategories.find((s) => s.id === a.sousCategorie);
  const surtitre = a.marque || sous?.nom || cat?.nom;
  return (
    <a className="ed-carte" href={`#/a/${a.id}`} style={{ ["--i" as string]: Math.min(i, 8) }}>
      <span className="ed-carte-photo">
        <img src={a.photos[0]} alt={a.titre} loading="lazy" decoding="async" />
        {a.photos[1] && <img className="ed-carte-photo-2" src={a.photos[1]} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
        {a.disponible === false && <span className="ed-carte-etat">Sur commande</span>}
      </span>
      <span className="ed-carte-infos">
        {surtitre && <span className="ed-carte-marque">{surtitre}</span>}
        <span className="ed-carte-titre">{a.titre}</span>
        <span className="ed-carte-prix">{a.prix || "Prix sur demande"}</span>
      </span>
    </a>
  );
}
