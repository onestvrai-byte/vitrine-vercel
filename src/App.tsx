import { useEffect, useMemo, useCallback, useState } from "react";
import { boutique, categories, type Article } from "../data/catalogue";
import { FournisseurArticles, useArticles } from "./donnees";
import Admin from "./Admin";
import { BarreRecherche, PageRecherche } from "./Recherche";
import { PagePhoto } from "./RecherchePhoto";
import { SelecteurModele, useModele } from "./modele";
import { AccueilEditorial, CarteEditoriale, FiltresEditoriaux, TiroirRecherche, descriptionRayon } from "./Editorial";
import { TiroirNavigation } from "./TiroirNavigation";
import Galerie from "./Galerie";
import {
  IconAvis, IconBulle, IconChaussure, IconCintre, IconMaison, IconHorloge, IconPartager, IconRetour, IconSac,
  IconSnap, IconTikTok, IconWhatsApp, Eventail, MmeHDragee, IconLoupe, IconMenu,
} from "./icons";

/* ---------- Petit routeur par adresse (#/...) : chaque page a son lien partageable ---------- */
function useRoute() {
  const lire = () => window.location.hash.replace(/^#/, "") || "/";
  const [route, setRoute] = useState(lire);
  useEffect(() => {
    const maj = () => { setRoute(lire()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", maj);
    return () => window.removeEventListener("hashchange", maj);
  }, []);
  return route;
}
const aller = (chemin: string) => { window.location.hash = chemin; };
const retour = () => (window.history.length > 1 ? window.history.back() : aller("/"));

export function lienWhatsApp(message: string) {
  return `https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
const messageArticle = (a: Article) => boutique.messageArticle.replace("{article}", `${a.titre} (réf. ${a.reference})`);

/* ---------- Gabarit commun ---------- */
/* Signature en haut à gauche : emblème éventail, filet caramel, pseudo + slogan */
/* Moment du dernier appui sur l'emblème : permet à la page suivante
   de poursuivre la rotation commencée sur la page précédente. */
let dernierTour = 0;
const DUREE_TOUR = 900; // ms, à garder identique à l'animation CSS

function Signature({ onAppui }: { onAppui?: () => void }) {
  const modele = useModele();
  // un nouveau numéro relance l'animation à chaque appui
  const [tour, setTour] = useState(() => (Date.now() - dernierTour < DUREE_TOUR ? 1 : 0));

  const appuyer = () => {
    setTour((t) => t + 1);
    if (onAppui) { onAppui(); return; } // modèles Éditorial / Portfolio : ouvre le menu
    dernierTour = Date.now();
    aller("/"); // modèle Classique (v1) : retour à l'accueil
  };

  return (
    <button className="signature" onClick={appuyer}
      aria-label={onAppui ? `${boutique.pseudo}, ouvrir le menu` : `${boutique.pseudo}, accueil`}
      aria-haspopup={onAppui ? "dialog" : undefined}>
      <span key={tour} className={"sig-embleme" + (tour > 0 ? " tourne" : "")}>{modele === "classique" ? <Eventail /> : <MmeHDragee />}</span>
      <span className="sig-filet" aria-hidden="true" />
      <span className="sig-texte">
        <span className="sig-pseudo">{boutique.pseudo.replace(/^@/, "")}</span>
        <span className="sig-slogan">{boutique.slogan}</span>
      </span>
    </button>
  );
}

function EnTete({ avecRetour }: { titre?: string; avecRetour?: boolean }) {
  const modele = useModele();
  const [tiroir, setTiroir] = useState(false);
  const [menu, setMenu] = useState(false);
  const avecMenu = modele !== "classique";
  const fermerMenu = useCallback(() => setMenu(false), []);
  const [defile, setDefile] = useState(false);
  useEffect(() => {
    if (!avecMenu) return; // modèle Classique (v1) : en-tête inchangé
    const maj = () => setDefile(window.scrollY > 8);
    maj();
    window.addEventListener("scroll", maj, { passive: true });
    return () => window.removeEventListener("scroll", maj);
  }, [avecMenu]);
  const fermerTiroir = useCallback(() => setTiroir(false), []);
  return (
    <>
    {modele === "frame" ? (
      /* Variante éditoriale : burger + loupe à gauche, emblème et signature au centre, WhatsApp à droite */
      <header className={"entete entete-centre" + (defile ? " defile" : "")}>
        <div className="ent-cote ent-gauche">
          {avecRetour && (
            <button className="ent-icone" onClick={retour} aria-label="Retour"><IconRetour size={21} /></button>
          )}
          <button className="ent-icone" onClick={() => setMenu(true)} aria-label="Ouvrir le menu" aria-haspopup="dialog"><IconMenu size={23} /></button>
          {!avecRetour && (
            <button className="ent-icone" onClick={() => setTiroir(true)} aria-label="Rechercher"><IconLoupe size={20} /></button>
          )}
        </div>
        <Signature />
        <div className="ent-cote ent-droite">
          {avecRetour && (
            <button className="ent-icone" onClick={() => setTiroir(true)} aria-label="Rechercher"><IconLoupe size={20} /></button>
          )}
          <a className="ent-icone" href={`https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener"
            aria-label={`Écrire sur WhatsApp au ${boutique.whatsappAffiche}`}>
            <IconWhatsApp size={21} />
          </a>
        </div>
      </header>
    ) : (
    <header className={"entete" + (avecRetour ? " avec-retour" : "") + (defile ? " defile" : "")}>
      {avecRetour && (
        <button className="entete-retour" onClick={retour} aria-label="Retour"><IconRetour size={22} /></button>
      )}
      <Signature onAppui={avecMenu ? () => setMenu(true) : undefined} />
      <a className="entete-loupe" href="#/recherche" aria-label="Rechercher">
        <IconLoupe size={21} />
      </a>
      <a className="entete-wa" href={`https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp">
        <IconWhatsApp size={22} />
      </a>
    </header>
    )}
    <TiroirRecherche ouvert={tiroir} onFermer={fermerTiroir} />
    {avecMenu && <TiroirNavigation ouvert={menu} onFermer={fermerMenu} />}
    </>
  );
}

function PiedDePage() {
  return (
    <footer className="pied">
      <span className="pied-slogan">{boutique.slogan}</span>
      <span>
        {boutique.pseudo.toUpperCase()}
        {" · "}
        <a href={lienWhatsApp(boutique.messageGeneral)} target="_blank" rel="noopener">WhatsApp {boutique.whatsappAffiche}</a>
      </span>
      <span className="pied-mention">Curation indépendante, sans lien avec les maisons citées.</span>
    </footer>
  );
}

function Tuile(props: {
  icone?: React.ReactNode; titre: string; sousTitre?: string; sombre?: boolean; large?: boolean; avis?: boolean;
  couleur?: string; onClick?: () => void; href?: string; badge?: string; numero?: string;
}) {
  const contenu = (
    <>
      {props.couleur && <span className="tuile-trait" style={{ background: props.couleur }} />}
      {props.icone && <span className="tuile-icone">{props.icone}</span>}
      {props.badge && <span className="tuile-badge">{props.badge}</span>}
      {props.numero && <span className="tuile-num" aria-hidden="true">{props.numero}</span>}
      <span className="tuile-titre">{props.titre}</span>
      {props.sousTitre && <span className="tuile-sous">{props.sousTitre}</span>}
      <span className="tuile-fleche" aria-hidden="true">→</span>
    </>
  );
  const cls = "tuile" + (props.sombre ? " sombre" : "") + (props.large ? " large" : "") + (props.avis ? " avis" : "");
  return props.href ? (
    <a className={cls} href={props.href} target="_blank" rel="noopener">{contenu}</a>
  ) : (
    <button className={cls} onClick={props.onClick}>{contenu}</button>
  );
}

function BoutonWhatsApp({ message, libelle }: { message: string; libelle: string }) {
  return (
    <a className="bouton-wa" href={lienWhatsApp(message)} target="_blank" rel="noopener">
      <IconWhatsApp /> {libelle}
    </a>
  );
}

function CarteArticle({ a }: { a: Article }) {
  const cat = categories.find((c) => c.id === a.categorie);
  const sous = cat?.sousCategories.find((s) => s.id === a.sousCategorie);
  return (
    <button className="carte" onClick={() => aller(`/a/${a.id}`)}>
      <span className="carte-photo">
        <img src={a.photos[0]} alt={a.titre} loading="lazy" />
        <span className="carte-nb">{a.photos.length} photos</span>
      </span>
      <span className="carte-infos">
        {sous && <span className="tuile-trait petit" style={{ background: sous.couleur }} />}
        <span className="carte-marque">{[a.marque, sous?.nom ?? cat?.nom].filter(Boolean).join(" · ")}</span>
        <span className="carte-titre">{a.titre}</span>
        <span className="carte-prix">{a.prix || "Prix sur demande"}</span>
      </span>
    </button>
  );
}

/* ---------- Pages ---------- */
function Accueil() {
  const { articles, retours } = useArticles();
  const nbSelection = articles.filter((a) => a.selectionWhatsApp).length;
  const desc = (id: string) => categories.find((c) => c.id === id)?.description;
  return (
    <>
      <EnTete titre="Sélection" />
      <main className="page">
        <p className="surtitre">{boutique.slogan}</p>
        <h1 className="grand-titre">Bienvenue</h1>
        <p className="sous-titre">{boutique.accroche}</p>

        <BarreRecherche />

        <div className="grille grille-rayons">
          <Tuile sombre numero="01" icone={<IconChaussure size={30} />} titre="Chaussures" sousTitre={desc("chaussures")} onClick={() => aller("/c/chaussures")} />
          <Tuile numero="02" icone={<IconSac size={30} />} titre="Sacs" sousTitre={desc("sacs")} onClick={() => aller("/c/sacs")} />
          <Tuile large avis badge="Avis & preuves" icone={<IconAvis size={30} />} titre="Retours clients"
            sousTitre={retours.length
              ? `${retours.length} retour${retours.length > 1 ? "s" : ""} : tailles, qualité, déballages en boîte et dustbag`
              : "Tailles, qualité, déballages en boîte et dustbag"}
            onClick={() => aller("/retours")} />
          <Tuile numero="03" icone={<IconMaison size={30} />} titre="Autres" sousTitre={desc("autres")} onClick={() => aller("/c/autres")} />
          <Tuile numero="04" icone={<IconCintre size={30} />} titre="Prêt-à-porter" sousTitre={desc("pret-a-porter")} onClick={() => aller("/c/pret-a-porter")} />
          <Tuile large icone={<IconBulle size={30} />} titre="Sélection WhatsApp" sousTitre={nbSelection ? `${nbSelection} article${nbSelection > 1 ? "s" : ""} du moment, envoyés en priorité` : "Les nouveautés, envoyées en priorité"} onClick={() => aller("/selection")} />
        </div>

        <section className="bloc">
          <div className="bloc-ligne">
            <span className="pastille-verte" />
            <div>
              <strong>{boutique.disponibilite}</strong>
              <p>Réponse rapide sur WhatsApp Business</p>
            </div>
            <IconHorloge size={22} />
          </div>
          <BoutonWhatsApp message={boutique.messageGeneral} libelle="Écrire sur WhatsApp" />
        </section>

        <h2 className="titre-section">Suivez la curation</h2>
        <div className="grille">
          <Tuile icone={<IconTikTok size={26} />} titre="TikTok" sousTitre={boutique.pseudo} href={boutique.tiktok} />
          <Tuile icone={<IconSnap size={26} />} titre="Snapchat" sousTitre={boutique.pseudo} href={boutique.snapchat} />
        </div>
      </main>
      <PiedDePage />
    </>
  );
}

function Filtres<T extends string>({ titre, options, valeur, onChange }: {
  titre: string; options: { id: T; nom: string; couleur?: string }[]; valeur: T | null; onChange: (v: T | null) => void;
}) {
  return (
    <div className="filtres">
      <span className="filtres-titre">{titre}</span>
      <div className="filtres-liste">
        <button className={"puce" + (valeur === null ? " active" : "")} onClick={() => onChange(null)}>Tout</button>
        {options.map((o) => (
          <button key={o.id} className={"puce" + (valeur === o.id ? " active" : "")} onClick={() => onChange(valeur === o.id ? null : o.id)}>
            {o.couleur && <span className="puce-point" style={{ background: o.couleur }} />}
            {o.nom}
          </button>
        ))}
      </div>
    </div>
  );
}

function Catalogue({ categorieId, marqueInitiale, sousInitiale }: { categorieId: string; marqueInitiale?: string; sousInitiale?: string }) {
  const [categorie, setCategorie] = useState<string | null>(categorieId);
  const [marque, setMarque] = useState<string | null>(marqueInitiale ?? null);
  const [sous, setSous] = useState<string | null>(sousInitiale ?? null);
  useEffect(() => {
    setCategorie(categorieId); setSous(sousInitiale ?? null); setMarque(marqueInitiale ?? null);
  }, [categorieId, marqueInitiale, sousInitiale]);

  const { articles, chargement } = useArticles();
  const modele = useModele();
  const cat = categories.find((c) => c.id === categorie);
  const liste = useMemo(
    () => articles.filter((a) =>
      (!categorie || a.categorie === categorie) && (!marque || a.marque === marque) && (!sous || a.sousCategorie === sous)),
    [articles, categorie, marque, sous]
  );

  return (
    <>
      <EnTete titre={cat?.nom ?? "Catalogue"} avecRetour />
      <main className="page">
        <h1 className="grand-titre">{cat?.nom ?? "Tout le catalogue"}</h1>
        {modele === "frame" && cat ? (
          <>
            <p className="sous-titre">{descriptionRayon(cat)}</p>
            <FiltresEditoriaux cat={cat} marque={marque} setMarque={setMarque} sous={sous} setSous={setSous} />
            <p className="ed-compte-liste">{chargement ? "Chargement…" : liste.length ? `${liste.length} pièce${liste.length > 1 ? "s" : ""}` : ""}</p>
          </>
        ) : (<>
        <p className="sous-titre">{chargement ? "Chargement…" : liste.length ? `${liste.length} article${liste.length > 1 ? "s" : ""}` : "Nouveautés en préparation"}</p>

        <Filtres titre="Catégorie" options={categories.map((c) => ({ id: c.id, nom: c.nom }))}
          valeur={categorie} onChange={(v) => { setCategorie(v); setSous(null); setMarque(null); }} />
        {cat?.marques && cat.marques.length > 0 && (
          <Filtres titre="Marque" options={cat.marques.map((m) => ({ id: m, nom: m }))} valeur={marque} onChange={setMarque} />
        )}
        {cat && cat.sousCategories.length > 0 && (
          <Filtres titre="Sous-catégorie" options={cat.sousCategories.map((s) => ({ id: s.id as string, nom: s.nom, couleur: s.couleur }))}
            valeur={sous} onChange={setSous} />
        )}
        </>)}

        {liste.length ? (
          modele === "frame"
            ? <div className="ed-cartes">{liste.map((a, i) => <CarteEditoriale key={a.id} a={a} i={i} />)}</div>
            : <div className="grille cartes">{liste.map((a) => <CarteArticle key={a.id} a={a} />)}</div>
        ) : modele === "frame" ? (
          <div className="ed-vide">
            <p className="ed-vide-titre">{marque || sous ? "Rien pour ce choix, pour l'instant." : "Les premières pièces arrivent."}</p>
            <p className="ed-vide-texte">{marque || sous
              ? "D'autres arrivages sont en route. Dites-nous ce que vous cherchez : nous vous prévenons dès qu'une pièce correspond."
              : "Ce rayon se remplit au fil des arrivages. Dites-nous ce que vous cherchez, nous vous répondons personnellement."}</p>
            <a className="ed-lien" target="_blank" rel="noopener"
              href={lienWhatsApp(cat ? `Bonjour, je cherche une pièce dans le rayon « ${cat.nom} »${marque ? ` (${marque})` : ""}.` : "Bonjour, quelles pièces avez-vous en ce moment ?")}>
              Nous écrire sur WhatsApp <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : (
          <div className="vide">
            <p>Les pièces de cette sélection arrivent bientôt.</p>
            <BoutonWhatsApp message={cat ? `Bonjour, qu'avez-vous en ce moment dans la catégorie « ${cat.nom} » ?` : "Bonjour, quelles pièces avez-vous en ce moment ?"} libelle="Demander sur WhatsApp" />
          </div>
        )}
      </main>
      <PiedDePage />
    </>
  );
}

function Fiche({ id }: { id: string }) {
  const { articles, chargement } = useArticles();
  const a = articles.find((x) => x.id === id);
  if (!a) {
    return (
      <>
        <EnTete titre="Article" avecRetour />
        <main className="page"><div className="vide"><p>{chargement ? "Chargement…" : "Cet article n'est plus en ligne."}</p></div></main>
        <PiedDePage />
      </>
    );
  }
  const cat = categories.find((c) => c.id === a.categorie);
  const sous = cat?.sousCategories.find((s) => s.id === a.sousCategorie);

  const partager = async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: a.titre, url }); } catch { /* annulé */ } }
    else { try { await navigator.clipboard.writeText(url); alert("Lien copié"); } catch { /* ignoré */ } }
  };

  return (
    <>
      <EnTete titre={a.reference} avecRetour />
      <main className="page">
        <Galerie photos={a.photos} titre={a.titre} />

        <div className="fiche-entete">
          <span className="badge-ref">{a.reference}</span>
          <button className="bouton-rond" onClick={partager} aria-label="Partager"><IconPartager size={20} /></button>
        </div>
        <h1 className="fiche-titre">{a.titre}</h1>
        <p className="fiche-meta">{[a.marque, cat?.nom, sous?.nom].filter(Boolean).join(" · ")}</p>
        <span className={"etiquette" + (a.disponible === false ? " orange" : "")}>
          {a.disponible === false ? "Sur commande" : "Disponible"}
        </span>

        <section className="bloc">
          <div className="fiche-prix">{a.prix || "Prix sur demande"}</div>
          {a.description && <p className="fiche-desc">{a.description}</p>}
          <BoutonWhatsApp message={messageArticle(a)} libelle="Commander / Plus d'infos" />
          <p className="petit-gris">{boutique.disponibilite} · {boutique.whatsappAffiche}</p>
        </section>
      </main>
      <PiedDePage />
    </>
  );
}

function Retours() {
  const { retours, chargement } = useArticles();
  return (
    <>
      <EnTete titre="Retours clients" avecRetour />
      <main className="page">
        <h1 className="grand-titre">Retours clients</h1>
        <p className="sous-titre">Tailles, qualité, déballages en boîte et dustbag : les retours partagés par nos clients.</p>
        {retours.length ? (
          <div className="liste-avis">
            {retours.map((r, i) => {
              const photos = r.photos?.length ? r.photos : r.capture ? [r.capture] : [];
              const signature = [r.prenom, r.ville, r.date].filter(Boolean).join(" · ");
              return (
                <article key={r.id ?? i} className="avis">
                  {photos.length > 0 && <Galerie photos={photos} titre={`Retour client${r.prenom ? ` de ${r.prenom}` : ""}`} />}
                  {r.texte && <p className="avis-texte">« {r.texte} »</p>}
                  {signature && <span className="petit-gris">{signature}</span>}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="vide">
            <p>{chargement ? "Chargement…" : "Les premiers retours (photos de déballage, essayages, avis) seront publiés ici."}</p>
            <BoutonWhatsApp message="Bonjour, je souhaite laisser un avis sur ma commande." libelle="Laisser un avis" />
          </div>
        )}
      </main>
      <PiedDePage />
    </>
  );
}

function Selection() {
  const { articles, chargement } = useArticles();
  const liste = articles.filter((a) => a.selectionWhatsApp);
  return (
    <>
      <EnTete titre="Sélection WhatsApp" avecRetour />
      <main className="page">
        <h1 className="grand-titre">Sélection du moment</h1>
        <p className="sous-titre">Les pièces envoyées en priorité sur WhatsApp</p>
        {liste.length > 0 ? (
          <div className="grille cartes">{liste.map((a) => <CarteArticle key={a.id} a={a} />)}</div>
        ) : (
          <div className="vide"><p>{chargement ? "Chargement…" : "La prochaine sélection arrive bientôt."}</p></div>
        )}
        <section className="bloc">
          <BoutonWhatsApp message={boutique.messageGeneral} libelle="Recevoir toute la sélection" />
        </section>
      </main>
      <PiedDePage />
    </>
  );
}

/* Ancienne adresse #/selection dans les variantes éditoriales : retour discret à l'accueil */
function AccueilRedirige() {
  useEffect(() => { history.replaceState(null, "", "#/"); }, []);
  return null;
}

function Pages() {
  const route = useRoute();
  const modele = useModele();
  const [chemin, requete = ""] = route.split("?");
  const params = new URLSearchParams(requete);
  const [, section, param] = chemin.split("/");
  if (section === "admin") return <Admin entete={<EnTete avecRetour />} pied={<PiedDePage />} />;
  if (section === "recherche") {
    return (
      <>
        <EnTete avecRetour />
        <main className="page"><PageRecherche q={(params.get("q") ?? "").trim()} /></main>
        <PiedDePage />
      </>
    );
  }
  if (section === "photo") {
    return (
      <>
        <EnTete avecRetour />
        <main className="page"><PagePhoto /></main>
        <PiedDePage />
      </>
    );
  }
  if (section === "c") return <Catalogue categorieId={param} marqueInitiale={params.get("marque") ?? undefined} sousInitiale={params.get("sous") ?? undefined} />;
  if (section === "a") return <Fiche id={param} />;
  if (section === "retours") return <Retours />;
  if (section === "selection" && modele === "classique") return <Selection />;
  if (modele === "frame") {
    return (
      <>
        {section === "selection" && <AccueilRedirige />}
        <EnTete />
        <AccueilEditorial />
        <PiedDePage />
      </>
    );
  }
  return <Accueil />;
}

export default function App() {
  return (
    <FournisseurArticles>
      <Pages />
      <SelecteurModele />
    </FournisseurArticles>
  );
}
