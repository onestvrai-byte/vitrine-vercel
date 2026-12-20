/* Barre de recherche avec suggestions instantanées + page de résultats */
import { useEffect, useMemo, useRef, useState } from "react";
import { boutique, categories, type Article } from "../data/catalogue";
import { useArticles } from "./donnees";
import { rechercher, suggerer } from "./recherche";
import { IconLoupe, IconFermer, IconWhatsApp } from "./icons";
import { BoutonPhoto } from "./RecherchePhoto";

const lienWa = (message: string) =>
  `https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export const lienRecherche = (q: string) => `#/recherche?q=${encodeURIComponent(q.trim())}`;

const EXEMPLES = ["Claquettes", "Baskets", "LV", "Bottes", "Céline", "Mocassins"];

export function BarreRecherche({ valeurInitiale = "", autoFocus = false, onSoumettre }: {
  valeurInitiale?: string; autoFocus?: boolean; onSoumettre?: (q: string) => void;
}) {
  const { articles } = useArticles();
  const [q, setQ] = useState(valeurInitiale);
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);

  useEffect(() => setQ(valeurInitiale), [valeurInitiale]);
  useEffect(() => {
    const fermer = (e: MouseEvent) => { if (zone.current && !zone.current.contains(e.target as Node)) setOuvert(false); };
    document.addEventListener("mousedown", fermer);
    return () => document.removeEventListener("mousedown", fermer);
  }, []);

  const saisie = q.trim();
  const raccourcis = useMemo(() => (saisie.length >= 2 ? suggerer(saisie) : []), [saisie]);
  const apercu = useMemo(() => (saisie.length >= 2 ? rechercher(articles, saisie).slice(0, 4) : []), [articles, saisie]);

  const soumettre = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!saisie) return;
    setOuvert(false);
    if (onSoumettre) onSoumettre(saisie);
    else window.location.hash = lienRecherche(saisie).slice(1);
  };

  const afficherListe = ouvert && saisie.length >= 2;

  return (
    <div className="recherche" ref={zone}>
      <form className="recherche-champ" role="search" onSubmit={soumettre}>
        <IconLoupe size={20} />
        <input
          type="search"
          enterKeyHint="search"
          placeholder="Rechercher une pièce, une marque…"
          aria-label="Rechercher"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => { setQ(e.target.value); setOuvert(true); }}
          onFocus={() => setOuvert(true)}
          onKeyDown={(e) => { if (e.key === "Escape") setOuvert(false); }}
        />
        {q && (
          <button type="button" className="recherche-effacer" onClick={() => { setQ(""); setOuvert(false); }} aria-label="Effacer">
            <IconFermer size={16} />
          </button>
        )}
        <BoutonPhoto />
      </form>

      {afficherListe && (
        <div className="recherche-liste" role="listbox">
          {raccourcis.length > 0 && (
            <div className="recherche-groupe">
              <span className="recherche-titre">Rayons</span>
              {raccourcis.map((s) => (
                <a key={s.lien} className="recherche-option" href={s.lien} onClick={() => setOuvert(false)}>
                  <span className="recherche-pastille" style={{ background: s.couleur ?? "var(--or)" }} />
                  <span className="recherche-libelle">{s.libelle}</span>
                  <span className="recherche-type">{s.type}</span>
                </a>
              ))}
            </div>
          )}
          {apercu.length > 0 && (
            <div className="recherche-groupe">
              <span className="recherche-titre">Articles</span>
              {apercu.map((a) => (
                <a key={a.id} className="recherche-option" href={`#/a/${a.id}`} onClick={() => setOuvert(false)}>
                  <img src={a.photos[0]} alt="" loading="lazy" />
                  <span className="recherche-libelle">{a.titre}</span>
                  <span className="recherche-type">{a.marque ?? ""}</span>
                </a>
              ))}
            </div>
          )}
          <button type="button" className="recherche-tout" onClick={() => soumettre()}>
            Voir tous les résultats pour « {saisie} »
          </button>
        </div>
      )}
    </div>
  );
}

function CarteResultat({ a }: { a: Article }) {
  const cat = categories.find((c) => c.id === a.categorie);
  const sous = cat?.sousCategories.find((s) => s.id === a.sousCategorie);
  return (
    <a className="carte" href={`#/a/${a.id}`}>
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
    </a>
  );
}

export function PageRecherche({ q }: { q: string }) {
  const { articles, chargement } = useArticles();
  const resultats = useMemo(() => (q ? rechercher(articles, q) : []), [articles, q]);
  const raccourcis = useMemo(() => (q ? suggerer(q) : []), [q]);

  return (
    <>
      <h1 className="grand-titre">Recherche</h1>
      <p className="sous-titre">
        {!q ? "Tapez un modèle, une marque, une couleur, une taille…"
          : chargement ? "Recherche…"
          : resultats.length ? `${resultats.length} résultat${resultats.length > 1 ? "s" : ""} pour « ${q} »`
          : `Aucun article en ligne pour « ${q} »`}
      </p>

      <BarreRecherche valeurInitiale={q} autoFocus={!q} />

      {!q && (
        <div className="bloc photo-encart">
          <div>
            <strong>Vous avez une photo ?</strong>
            <span>Retrouvez les pièces qui lui ressemblent.</span>
          </div>
          <BoutonPhoto libelle="Par photo" />
        </div>
      )}

      {!q && (
        <div className="recherche-exemples">
          {EXEMPLES.map((e) => <a key={e} className="puce" href={lienRecherche(e)}>{e}</a>)}
        </div>
      )}

      {raccourcis.length > 0 && (
        <div className="recherche-exemples">
          {raccourcis.map((s) => (
            <a key={s.lien} className="puce" href={s.lien}>
              <span className="puce-point" style={{ background: s.couleur ?? "var(--or)" }} />{s.libelle}
            </a>
          ))}
        </div>
      )}

      {resultats.length > 0 && <div className="grille cartes">{resultats.map((a) => <CarteResultat key={a.id} a={a} />)}</div>}

      {q && !chargement && resultats.length === 0 && (
        <div className="vide">
          <p>Cette pièce n'est pas encore en ligne, mais elle est peut-être disponible : demandez-nous directement.</p>
          <a className="bouton-wa" href={lienWa(`Bonjour, je cherche : ${q}. Est-ce disponible ?`)} target="_blank" rel="noopener">
            <IconWhatsApp /> Demander « {q} » sur WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
