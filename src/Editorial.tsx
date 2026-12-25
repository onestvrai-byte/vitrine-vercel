/* Modèle A · Éditorial — direction « maison / magazine ».
   Principes : une seule voix typographique d'affichage, beaucoup d'air, peu d'éléments
   par écran, aucune pastille ni carte « outil », la photo quand elle existe, sinon la typographie.
   Utilisé seulement quand le modèle « frame » est actif : l'accueil Classique (v1) reste intact. */
import { useEffect, useMemo, useRef, useState, type Ref } from "react";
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

/* ---------- Coffret persistant : il reste à l'écran sur l'accueil ; en défilant, il s'ouvre
   et les rayons en sortent un par un jusqu'à former la grille. Coffret uni rose dragée, liseré
   terracotta, sans ruban imprimé, sans inscription ni logo. Sans animation si l'appareil le demande. */
const borne = (v: number) => Math.max(0, Math.min(1, v));
const adoucir = (t: number) => 1 - Math.pow(1 - t, 3);

function useCoffretDefilant(nbTuiles: number) {
  const scene = useRef<HTMLElement>(null);
  const colle = useRef<HTMLDivElement>(null);
  const coffret = useRef<HTMLSpanElement>(null);
  const grilleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sc = scene.current, co = colle.current, bx = coffret.current, gr = grilleRef.current;
    if (!sc || !co || !bx || !gr) return;
    let reduit = false;
    try { reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* ignoré */ }
    if (reduit) { sc.classList.add("acc-scene-fixe"); return; }

    let ecarts: { dx: number; dy: number }[] = [];
    let elems: HTMLElement[] = [];
    let image = 0, cible = 0, actuel = -1, enteteH = 60;
    const indice = sc.querySelector<HTMLElement>(".acc-indice");
    const zone = sc.querySelector<HTMLElement>(".acc-coffret-zone");
    let milieuDy = 0;

    const mesurer = () => {
      enteteH = (document.querySelector(".entete") as HTMLElement | null)?.offsetHeight ?? 60;
      sc.style.setProperty("--entete-h", `${enteteH}px`);
      elems = Array.from(gr.querySelectorAll<HTMLElement>(".acc-tuile"));
      const bxX = bx.offsetLeft + bx.offsetWidth / 2, bxY = bx.offsetTop + bx.offsetHeight * 0.55;
      ecarts = elems.map((t) => ({
        dx: bxX - (gr.offsetLeft + t.offsetLeft + t.offsetWidth / 2),
        dy: bxY - (gr.offsetTop + t.offsetTop + t.offsetHeight / 2),
      }));
      // écart entre la place du coffret (en haut) et le milieu de l'écran
      if (zone) milieuDy = co.offsetHeight / 2 - (zone.offsetTop + zone.offsetHeight / 2);
      lire(); lancer();
    };
    // Safari mobile redimensionne la fenêtre quand sa barre d'adresse se replie : on ne remesure
    // que si la largeur change vraiment (sinon la scène sautait en plein défilement)
    let largeur = window.innerWidth;
    const auRedimensionnement = () => {
      if (Math.abs(window.innerWidth - largeur) < 2) { lire(); lancer(); return; }
      largeur = window.innerWidth; mesurer();
    };
    // position visée d'après le défilement (0 → coffret fermé, 1 → grille assemblée)
    const lire = () => {
      const course = sc.offsetHeight - co.offsetHeight;
      cible = course > 0 ? borne((window.scrollY + enteteH - sc.offsetTop) / course) : 1;
    };
    const appliquer = (p: number) => {
      const ouv = borne(p / 0.12);
      bx.style.setProperty("--ouv", ouv.toFixed(3));
      bx.style.setProperty("--fin", borne((p - 0.9) / 0.1).toFixed(3));
      if (indice) indice.style.opacity = (1 - ouv).toFixed(3);
      // au départ le coffret est au milieu de l'écran, puis il remonte à sa place pendant qu'il s'ouvre
      if (zone) {
        const m = adoucir(borne(p / 0.1));
        zone.style.transform = m >= 1 ? "translate3d(0,0,0)" : `translate3d(0, ${(milieuDy * (1 - m)).toFixed(2)}px, 0) scale(${(1.3 - 0.3 * m).toFixed(4)})`;
      }
      elems.forEach((t, i) => {
        const debut = 0.08 + i * (0.8 / nbTuiles);
        const k = adoucir(borne((p - debut) / 0.22));
        const e = ecarts[i] ?? { dx: 0, dy: 0 };
        const dy = e.dy + milieuDy * (1 - adoucir(borne(p / 0.1)));
        t.style.transform = k >= 1 ? "translate3d(0,0,0)" :
          `translate3d(${(e.dx * (1 - k)).toFixed(1)}px, ${(dy * (1 - k)).toFixed(1)}px, 0) scale(${(0.62 + 0.38 * k).toFixed(3)})`;
        t.style.opacity = borne(k * 1.8).toFixed(2);
        t.style.pointerEvents = k > 0.92 ? "" : "none";
      });
    };
    // boucle lissée : la scène rejoint la position visée en douceur (évite les à-coups du défilement)
    const boucle = () => {
      image = 0;
      const ecart = cible - actuel;
      actuel = actuel < 0 || Math.abs(ecart) < 0.0006 ? cible : actuel + ecart * 0.16;
      appliquer(actuel);
      if (actuel !== cible) image = requestAnimationFrame(boucle);
    };
    const lancer = () => { if (!image) image = requestAnimationFrame(boucle); };
    const auDefilement = () => { lire(); lancer(); };

    mesurer();
    window.addEventListener("scroll", auDefilement, { passive: true });
    window.addEventListener("resize", auRedimensionnement);
    const polices = (document as Document & { fonts?: FontFaceSet }).fonts;
    polices?.ready.then(mesurer).catch(() => undefined);
    return () => {
      window.removeEventListener("scroll", auDefilement);
      window.removeEventListener("resize", auRedimensionnement);
      if (image) cancelAnimationFrame(image);
    };
  }, [nbTuiles]);

  return { scene, colle, coffret, grilleRef };
}

function Coffret({ refCoffret }: { refCoffret: Ref<HTMLSpanElement> }) {
  return (
    <span className="cof" ref={refCoffret} aria-hidden="true">
      <svg className="cof-svg" viewBox="0 0 130 110" width="130" height="110">
        <defs>
          <linearGradient id="cofFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f9dde5" /><stop offset=".55" stopColor="#f1bfcd" /><stop offset="1" stopColor="#e3a2b5" />
          </linearGradient>
          <linearGradient id="cofCote" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#dc97ab" /><stop offset="1" stopColor="#c97d93" />
          </linearGradient>
          <linearGradient id="cofDessus" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1f5" /><stop offset=".6" stopColor="#f8d3de" /><stop offset="1" stopColor="#efbccb" />
          </linearGradient>
          <linearGradient id="cofReflet" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="cofSol" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#3c1e14" stopOpacity=".28" /><stop offset="1" stopColor="#3c1e14" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cofHalo" cx="50%" cy="60%" r="50%">
            <stop offset="0" stopColor="#fff6e8" stopOpacity=".95" /><stop offset="1" stopColor="#fff6e8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="63" cy="101" rx="54" ry="6" fill="url(#cofSol)" />
        {/* intérieur, visible à l'ouverture */}
        <polygon points="14,50 28,42 112,42 98,50" fill="#b9657f" />
        <ellipse className="cof-halo" cx="63" cy="44" rx="44" ry="16" fill="url(#cofHalo)" />
        {/* papier de soie qui dépasse quand le couvercle s'ouvre */}
        <g className="cof-soie">
          <path d="M26 48 C34 30 46 36 52 24 C58 34 66 28 74 20 C80 32 92 30 100 44 Z" fill="#fffaf3" />
          <path d="M40 46 C48 34 56 38 63 28 C70 38 80 34 88 44 Z" fill="#f6ece0" />
        </g>
        {/* corps */}
        <rect x="14" y="50" width="84" height="46" rx="1.5" fill="url(#cofFace)" />
        <polygon points="98,50 112,42 112,88 98,96" fill="url(#cofCote)" />
        <rect x="14" y="50" width="84" height="46" fill="url(#cofReflet)" opacity=".35" />
        <line x1="98" y1="50" x2="98" y2="96" stroke="#c98196" strokeWidth=".6" />
        {/* couvercle */}
        <g className="cof-couv">
          <polygon points="9,38 25,29 118,29 102,38" fill="url(#cofDessus)" />
          <rect x="9" y="38" width="93" height="14" rx="1.5" fill="url(#cofFace)" />
          <polygon points="102,38 118,29 118,43 102,52" fill="url(#cofCote)" />
          <rect x="9" y="38" width="93" height="14" fill="url(#cofReflet)" opacity=".5" />
          <rect x="9" y="48.4" width="93" height="1.4" fill="#b5674a" opacity=".8" />
          <polygon points="102,48.4 118,39.4 118,40.8 102,49.8" fill="#9c5640" opacity=".8" />
        </g>
      </svg>
    </span>
  );
}

export function AccueilEditorial() {
  const { articles, retours } = useArticles();


  const { scene, colle, coffret, grilleRef } = useCoffretDefilant(ORDRE_RAYONS.length + 1);
  const pluriel = (n: number, mot: string) => (n > 0 ? `${n} ${mot}${n > 1 ? "s" : ""}` : undefined);

  return (
    <main className="ed-page acc">
      <h1 className="sr-only">{boutique.pseudo} · {boutique.slogan}</h1>


      <section ref={scene} className="acc-scene">
        <div ref={colle} className="acc-scene-colle">
          <div className="acc-coffret-zone">
            <Coffret refCoffret={coffret} />
            <p className="acc-indice" aria-hidden="true">Faites défiler</p>
          </div>
        <section ref={grilleRef} className="acc-grille" aria-label="Les rayons">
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
        </div>
      </section>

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
