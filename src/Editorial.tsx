/* Modèle A · Éditorial — direction « maison / magazine ».
   Principes : une seule voix typographique d'affichage, beaucoup d'air, peu d'éléments
   par écran, aucune pastille ni carte « outil », la photo quand elle existe, sinon la typographie.
   Utilisé seulement quand le modèle « frame » est actif : l'accueil Classique (v1) reste intact. */
import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { boutique, categories, type Article, type Categorie } from "../data/catalogue";
import { useArticles } from "./donnees";
import { IconFermer, IconSnap, IconTikTok, IconWhatsApp, MmeHDragee } from "./icons";
import { BarreRecherche } from "./Recherche";

export const ORDRE_RAYONS = ["chaussures", "sacs", "pret-a-porter", "bijoux", "autres"];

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
      <span className="cof-ombre" />
      <span className="cof-corps" />
      <span className="cof-lueur" />
      <span className="cof-couvercle">
        <span className="cof-lisere" />
      </span>
    </span>
  );
}

/* ---------- Cadran d'accueil : le logo au centre, les rayons autour d'un cercle.
   On le fait tourner du doigt (il s'arrête sur le rayon le plus proche), on touche un nom pour
   l'amener en haut, ou on utilise les flèches. Le rayon en haut s'affiche en grand avec « Entrer ». */
type Secteur = { id: string; nom: string; href: string; detail?: string };
const PAS = (n: number) => 360 / n;
const modulo = (v: number, n: number) => ((v % n) + n) % n;

function Cadran({ secteurs, depart }: { secteurs: Secteur[]; depart?: string }) {
  const n = secteurs.length;
  const [angle, setAngle] = useState(() => -Math.max(0, secteurs.findIndex((x) => x.id === depart)) * PAS(n));
  const [glisse, setGlisse] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const geste = useRef<{ depart: number; base: number; x: number; y: number; bouge: boolean; cible: number | null } | null>(null);
  const actif = modulo(Math.round(-angle / PAS(n)), n);
  const s = secteurs[actif];

  const angleDu = (x: number, y: number) => {
    const r = zone.current!.getBoundingClientRect();
    return (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  const amener = (i: number) => {
    const cible = -i * PAS(n);
    const ecart = modulo(cible - angle + 180, 360) - 180;
    setAngle(angle + ecart);
  };
  const decaler = (d: number) => setAngle(Math.round(angle / PAS(n)) * PAS(n) - d * PAS(n));

  const appui = (e: React.PointerEvent) => {
    const touche = (e.target as HTMLElement).closest("[data-i]") as HTMLElement | null;
    geste.current = { depart: angleDu(e.clientX, e.clientY), base: angle, x: e.clientX, y: e.clientY, bouge: false,
      cible: touche ? Number(touche.dataset.i) : null };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const deplacement = (e: React.PointerEvent) => {
    const g = geste.current; if (!g) return;
    if (!g.bouge && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
    if (!g.bouge) { g.bouge = true; setGlisse(true); }
    let d = angleDu(e.clientX, e.clientY) - g.depart;
    d = modulo(d + 180, 360) - 180;
    g.depart += d; g.base += d;
    setAngle(g.base);
  };
  const relache = () => {
    const g = geste.current; geste.current = null;
    if (!g) return;
    if (g.bouge) { setGlisse(false); setAngle(Math.round(g.base / PAS(n)) * PAS(n)); return; }
    if (g.cible === null) return;
    const i = g.cible;
    if (i === actif) window.location.hash = s.href.slice(1); else amener(i);
  };

  return (
    <section className="cad" aria-label="Les rayons">
      <div ref={zone} className={`cad-zone${glisse ? " cad-glisse" : ""}`}
        onPointerDown={appui} onPointerMove={deplacement} onPointerUp={relache}
        onPointerCancel={() => { geste.current = null; setGlisse(false); setAngle(Math.round(angle / PAS(n)) * PAS(n)); }}>
        <span className="cad-cercle" aria-hidden="true" />
        <span className="cad-cercle cad-cercle-in" style={{ transform: `rotate(${angle}deg)` }} aria-hidden="true" />
        <span className="cad-logo" aria-hidden="true"><MmeHDragee hauteur={56} /></span>
        {secteurs.map((x, i) => (
          <span key={x.id} data-i={i} className={`cad-point${i === actif ? " actif" : ""}`}
            style={{ ["--t" as string]: `${i * PAS(n) + angle}deg` }} aria-hidden="true">
            <span className="cad-pastille" />
            <span className="cad-nom">{x.nom}</span>
          </span>
        ))}
      </div>

      <div className="cad-info" aria-live="polite">
        <p className="cad-meta">{String(actif + 1).padStart(2, "0")}{s.detail ? ` · ${s.detail}` : ""}</p>
        <div className="cad-titre-ligne">
          <button className="cad-fleche" onClick={() => decaler(-1)} aria-label="Rayon précédent">‹</button>
          <h2 className="cad-titre" key={s.id}>{s.nom}</h2>
          <button className="cad-fleche" onClick={() => decaler(1)} aria-label="Rayon suivant">›</button>
        </div>
        <a className="cad-entrer" href={s.href}>Entrer <span aria-hidden="true">→</span></a>
      </div>
      <nav className="sr-only" aria-label="Tous les rayons">
        {secteurs.map((x) => <a key={x.id} href={x.href}>{x.nom}</a>)}
      </nav>
    </section>
  );
}

export function AccueilEditorial() {
  const { retours } = useArticles();


  const pluriel = (n: number, mot: string) => (n > 0 ? `${n} ${mot}${n > 1 ? "s" : ""}` : undefined);
  const secteurs: Secteur[] = [
    ...ORDRE_RAYONS.flatMap((id) => {
      const cat = categories.find((c) => c.id === id);
      return cat ? [{ id, nom: cat.nom, href: `#/c/${cat.id}`, detail: cat.marques?.length ? `${cat.marques.length} marques` : descriptionRayon(cat) }] : [];
    }),
    { id: "retours", nom: "Retours clients", href: "#/retours", detail: pluriel(retours.length, "retour") ?? "Ils en parlent" },
  ];

  return (
    <main className="ed-page acc">
      <h1 className="sr-only">{boutique.pseudo} · {boutique.slogan}</h1>
      <Cadran secteurs={secteurs} depart="sacs" />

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
