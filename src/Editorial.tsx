/* Modèle A · Éditorial — accueil façon plaquette / magazine.
   Utilisé seulement quand le modèle « frame » est actif : l'accueil Classique (v1) reste intact. */
import { useEffect, useMemo } from "react";
import { boutique, categories, type Article } from "../data/catalogue";
import { useArticles } from "./donnees";
import { Eventail, IconFermer, IconSnap, IconTikTok, IconWhatsApp } from "./icons";
import { BarreRecherche, lienRecherche } from "./Recherche";
import { BoutonPhoto } from "./RecherchePhoto";

const wa = (message?: string) =>
  `https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/* Teintes des cartes de rayons (crème, sable, terracotta douce) */
const TEINTES: Record<string, string> = {
  chaussures: "terracotta",
  sacs: "sable",
  autres: "lin",
  "pret-a-porter": "argile",
};

function derniereParCategorie(articles: Article[]): Record<string, Article | undefined> {
  const res: Record<string, Article | undefined> = {};
  for (const a of articles) if (!res[a.categorie] && a.photos[0]) res[a.categorie] = a;
  return res;
}

function CarteRayon({ id, numero, grande, large }: { id: string; numero: string; grande?: boolean; large?: boolean }) {
  const { articles } = useArticles();
  const cat = categories.find((c) => c.id === id);
  const photo = useMemo(() => derniereParCategorie(articles)[id]?.photos[0], [articles, id]);
  const nb = articles.filter((a) => a.categorie === id).length;
  if (!cat) return null;
  return (
    <a href={`#/c/${cat.id}`} className={`ed-rayon ed-${TEINTES[id] ?? "lin"}${grande ? " ed-grande" : ""}${large ? " ed-large" : ""}${photo ? " ed-avec-photo" : ""}`}>
      {photo && <img src={photo} alt="" loading="lazy" />}
      <span className="ed-rayon-haut">
        <span className="ed-num">N°{numero}</span>
        <span className="ed-compte">{nb ? `${nb} pièce${nb > 1 ? "s" : ""}` : "Bientôt"}</span>
      </span>
      <span className="ed-rayon-bas">
        <span className="ed-rayon-titre">{cat.nom}</span>
        <span className="ed-rayon-desc">{cat.description}</span>
        <span className="ed-lien">Découvrir <span aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}

export function AccueilEditorial() {
  const { articles, retours } = useArticles();
  const couverture = articles.find((a) => a.photos[0]);
  const photosRetours = retours.flatMap((r) => r.photos?.length ? r.photos : r.capture ? [r.capture] : []).slice(0, 3);
  const nbSelection = articles.filter((a) => a.selectionWhatsApp).length;

  return (
    <main className="ed-page">
      {/* Couverture */}
      <section className="ed-couverture">
        <div className="ed-couverture-texte">
          <p className="ed-kicker">{boutique.slogan}</p>
          <h1 className="ed-titre">
            Choisir.<br />Prendre soin.<br /><em>Partager.</em>
          </h1>
          <p className="ed-intro">{boutique.accroche} Disponible {boutique.disponibilite.replace("Disponible ", "").toLowerCase()}, sur WhatsApp.</p>
        </div>
        <a className={"ed-couverture-visuel" + (couverture ? " ed-avec-photo" : "")} href={couverture ? `#/a/${couverture.id}` : "#/c/chaussures"}>
          {couverture
            ? <img src={couverture.photos[0]} alt={couverture.titre} />
            : <span className="ed-embleme"><Eventail size={132} /></span>}
          <span className="ed-legende">{couverture ? couverture.titre : `${boutique.pseudo} · la sélection du moment`}</span>
        </a>
      </section>

      {/* Sommaire des rayons */}
      <p className="ed-rubrique">Les rayons</p>
      <div className="ed-rayons">
        <CarteRayon id="chaussures" numero="01" grande />
        <CarteRayon id="sacs" numero="02" large />
        <a href="#/retours" className="ed-retours">
          <span className="ed-kicker">Avis &amp; preuves</span>
          <span className="ed-retours-titre"><em>Retours</em> clients</span>
          <span className="ed-rayon-desc">Tailles, qualité, déballages en boîte et dustbag{retours.length ? ` — ${retours.length} retour${retours.length > 1 ? "s" : ""}` : ""}.</span>
          {photosRetours.length > 0 && (
            <span className="ed-retours-photos">
              {photosRetours.map((p) => <img key={p} src={p} alt="" loading="lazy" />)}
            </span>
          )}
          <span className="ed-lien">Lire les retours <span aria-hidden="true">→</span></span>
        </a>
        <CarteRayon id="autres" numero="03" />
        <CarteRayon id="pret-a-porter" numero="04" />
      </div>

      {/* Sélection WhatsApp */}
      <a href="#/selection" className="ed-whatsapp-carte">
        <span className="ed-kicker">Envoyée en priorité</span>
        <span className="ed-wa-titre">La <em>Sélection</em> WhatsApp</span>
        <span className="ed-rayon-desc">{nbSelection ? `${nbSelection} pièce${nbSelection > 1 ? "s" : ""} du moment, réservées à nos contacts.` : "Les nouveautés, partagées d'abord avec nos contacts."}</span>
        <span className="ed-lien">Voir la sélection <span aria-hidden="true">→</span></span>
      </a>

      {/* Colophon : disponibilité, contact, réseaux */}
      <section className="ed-colophon">
        <div>
          <p className="ed-kicker"><span className="pastille-verte" /> {boutique.disponibilite}</p>
          <p className="ed-colophon-texte">Une question, une pointure, une pièce introuvable ? Écrivez-nous : nous répondons rapidement.</p>
        </div>
        <a className="ed-bouton" href={wa(boutique.messageGeneral)} target="_blank" rel="noopener">
          <IconWhatsApp size={20} /> Écrire sur WhatsApp
        </a>
        <div className="ed-reseaux">
          <a href={boutique.tiktok} target="_blank" rel="noopener"><IconTikTok size={18} /> TikTok {boutique.pseudo}</a>
          <a href={boutique.snapchat} target="_blank" rel="noopener"><IconSnap size={18} /> Snapchat {boutique.pseudo}</a>
        </div>
      </section>
    </main>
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
          <span className="ed-kicker">Rechercher</span>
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
