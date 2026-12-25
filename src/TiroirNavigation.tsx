/* Tiroir de navigation latéral (modèles Éditorial et Portfolio).
   S'ouvre depuis la signature en haut à gauche. Le modèle Classique (v1) n'en a pas. */
import { useEffect, useRef, useState } from "react";
import { boutique, categories } from "../data/catalogue";
import { useArticles } from "./donnees";
import { Eventail, IconAppareil, IconFermer, IconLoupe, IconSnap, IconTikTok, IconWhatsApp } from "./icons";

/* Ordre des rayons, identique à l'accueil */
const ORDRE = ["chaussures", "sacs", "pret-a-porter", "autres"];

const lienWa = () =>
  `https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(boutique.messageGeneral)}`;

function Chevron({ ouvert }: { ouvert: boolean }) {
  return (
    <svg className={"nav-chevron" + (ouvert ? " ouvert" : "")} width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function TiroirNavigation({ ouvert, onFermer }: { ouvert: boolean; onFermer: () => void }) {
  const { articles, retours } = useArticles();
  const [rayonOuvert, setRayonOuvert] = useState<string | null>(null);
  const [marquesOuvertes, setMarquesOuvertes] = useState(false);
  const fermerBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    fermerBtn.current?.focus();
    const clavier = (e: KeyboardEvent) => { if (e.key === "Escape") onFermer(); };
    const navigation = () => onFermer();
    window.addEventListener("keydown", clavier);
    window.addEventListener("hashchange", navigation);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", clavier);
      window.removeEventListener("hashchange", navigation);
      document.body.style.overflow = "";
    };
  }, [ouvert, onFermer]);

  const basculerRayon = (id: string) => {
    setRayonOuvert((r) => (r === id ? null : id));
    setMarquesOuvertes(false);
  };

  return (
    <div className={"nav-fond" + (ouvert ? " ouvert" : "")} onClick={onFermer} aria-hidden={!ouvert}>
      <nav className="nav-tiroir" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
        <div className="nav-haut">
          <span className="nav-signature">
            <Eventail size={38} />
            <span className="sig-filet" aria-hidden="true" />
            <span className="nav-sig-texte">
              <span className="sig-pseudo">{boutique.pseudo.replace(/^@/, "")}</span>
              <span className="sig-slogan">{boutique.slogan}</span>
            </span>
          </span>
          <button ref={fermerBtn} className="nav-fermer" onClick={onFermer} aria-label="Fermer le menu">
            <IconFermer size={20} /> <span>Fermer</span>
          </button>
        </div>

        <div className="nav-defilement">
          <a className="nav-accueil" href="#/">Accueil</a>

          <p className="nav-rubrique">Les rayons</p>
          <ul className="nav-rayons">
            {ORDRE.map((id, i) => {
              const cat = categories.find((c) => c.id === id);
              if (!cat) return null;
              const ouvertIci = rayonOuvert === id;
              const nb = articles.filter((a) => a.categorie === id).length;
              return (
                <li key={id} className={ouvertIci ? "ouvert" : ""}>
                  <button className="nav-rayon" onClick={() => basculerRayon(id)} aria-expanded={ouvertIci}>
                    <span className="nav-num">N°0{i + 1}</span>
                    <span className="nav-rayon-texte">
                      <span className="nav-rayon-nom">{cat.nom}</span>
                      <span className="nav-rayon-desc">{cat.description}</span>
                    </span>
                    <Chevron ouvert={ouvertIci} />
                  </button>

                  {ouvertIci && (
                    <div className="nav-sous">
                      <a className="nav-tout" href={`#/c/${cat.id}`}>Tout voir {nb ? `(${nb})` : ""} <span aria-hidden="true">→</span></a>
                      {cat.sousCategories.length > 0 && (
                        <ul className="nav-sous-liste">
                          {cat.sousCategories.map((s) => (
                            <li key={s.id}>
                              <a href={`#/c/${cat.id}?sous=${s.id}`}>
                                <span className="puce-point" style={{ background: s.couleur }} />{s.nom}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                      {cat.marques && cat.marques.length > 0 && (
                        <>
                          <button className="nav-marques-btn" onClick={() => setMarquesOuvertes((m) => !m)} aria-expanded={marquesOuvertes}>
                            Marques <span className="nav-marques-nb">{cat.marques.length}</span>
                            <Chevron ouvert={marquesOuvertes} />
                          </button>
                          {marquesOuvertes && (
                            <ul className="nav-marques">
                              {cat.marques.map((m) => (
                                <li key={m}><a href={`#/c/${cat.id}?marque=${encodeURIComponent(m)}`}>{m}</a></li>
                              ))}
                            </ul>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
            <li>
              <a className="nav-rayon" href="#/retours">
                <span className="nav-num">N°0{ORDRE.length + 1}</span>
                <span className="nav-rayon-texte">
                  <span className="nav-rayon-nom">Retours clients</span>
                  <span className="nav-rayon-desc">Tailles, qualité, déballages{retours.length ? ` · ${retours.length} retour${retours.length > 1 ? "s" : ""}` : ""}</span>
                </span>
                <span aria-hidden="true" />
              </a>
            </li>
          </ul>

          <div className="nav-recherche">
            <a className="nav-recherche-texte" href="#/recherche">
              <IconLoupe size={19} />
              <span className="nav-recherche-corps">
                <span className="nav-recherche-titre">Rechercher</span>
                <span className="nav-recherche-aide">Une marque, un modèle</span>
              </span>
            </a>
            <a className="nav-recherche-photo" href="#/photo" aria-label="Rechercher avec une photo">
              <IconAppareil size={18} />
              <span>Photo</span>
            </a>
          </div>

          <div className="nav-identite">
            <p className="ed-kicker"><span className="pastille-verte" /> {boutique.disponibilite}</p>
            <a href={boutique.tiktok} target="_blank" rel="noopener"><IconTikTok size={17} /> TikTok {boutique.pseudo}</a>
            <a href={boutique.snapchat} target="_blank" rel="noopener"><IconSnap size={17} /> Snapchat {boutique.pseudo}</a>
          </div>
        </div>

        <div className="nav-bas">
          <a className="nav-whatsapp" href={lienWa()} target="_blank" rel="noopener">
            <IconWhatsApp size={20} />
            <span>Écrire sur WhatsApp<small>{boutique.whatsappAffiche}</small></span>
          </a>
        </div>
      </nav>
    </div>
  );
}
