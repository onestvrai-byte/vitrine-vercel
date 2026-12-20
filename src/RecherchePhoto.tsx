/* Recherche par photo : le visiteur prend ou choisit une photo, la vitrine
   affiche les pièces qui lui ressemblent le plus (couleurs, matière, silhouette).
   Tout est calculé sur son téléphone : la photo n'est envoyée nulle part. */
import { useEffect, useRef, useState } from "react";
import { boutique, categories, type Article } from "../data/catalogue";
import { useArticles } from "./donnees";
import { calculerEmpreinte, ressemblance, type Empreinte } from "./empreinte";
import { IconAppareil, IconWhatsApp } from "./icons";

/* La photo choisie est gardée en mémoire le temps d'ouvrir la page de résultats */
let photoEnAttente: File | null = null;
const cacheEmpreintes = new Map<string, Empreinte | null>();

export function choisirPhoto(fichier: File) {
  photoEnAttente = fichier;
  window.dispatchEvent(new Event("photo-recherche"));
  window.location.hash = "/photo";
}

/* Bouton appareil photo (réutilisable dans la barre de recherche) */
export function BoutonPhoto({ libelle }: { libelle?: string }) {
  const entree = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={libelle ? "bouton-photo" : "recherche-photo"} onClick={() => entree.current?.click()} aria-label="Rechercher par photo">
        <IconAppareil size={libelle ? 20 : 19} />{libelle}
      </button>
      <input ref={entree} type="file" accept="image/*" hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) choisirPhoto(f); e.target.value = ""; }} />
    </>
  );
}

async function empreintesArticle(a: Article): Promise<Empreinte[]> {
  if (a.empreintes?.length) return a.empreintes;
  // article sans empreinte enregistrée : calcul à la volée sur ses premières photos
  const res: Empreinte[] = [];
  for (const url of a.photos.slice(0, 2)) {
    if (!cacheEmpreintes.has(url)) {
      try { cacheEmpreintes.set(url, await calculerEmpreinte(url)); } catch { cacheEmpreintes.set(url, null); }
    }
    const e = cacheEmpreintes.get(url);
    if (e) res.push(e);
  }
  return res;
}

type Resultat = { a: Article; score: number };
const SEUIL = 0.5;

export function PagePhoto() {
  const { articles, chargement } = useArticles();
  const [fichier, setFichier] = useState<File | null>(photoEnAttente);
  const [apercu, setApercu] = useState<string>("");
  const [etat, setEtat] = useState<"attente" | "analyse" | "fini" | "erreur">("attente");
  const [resultats, setResultats] = useState<Resultat[]>([]);

  useEffect(() => {
    const maj = () => setFichier(photoEnAttente);
    window.addEventListener("photo-recherche", maj);
    return () => window.removeEventListener("photo-recherche", maj);
  }, []);

  useEffect(() => {
    if (!fichier) return;
    const url = URL.createObjectURL(fichier);
    setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [fichier]);

  useEffect(() => {
    if (!fichier || chargement) return;
    let annule = false;
    (async () => {
      setEtat("analyse");
      try {
        const cible = await calculerEmpreinte(fichier);
        const notes: Resultat[] = [];
        for (const a of articles) {
          const liste = await empreintesArticle(a);
          if (liste.length === 0) continue;
          const score = Math.max(...liste.map((e) => ressemblance(cible, e)));
          notes.push({ a, score });
        }
        if (annule) return;
        setResultats(notes.filter((n) => n.score >= SEUIL).sort((x, y) => y.score - x.score).slice(0, 12));
        setEtat("fini");
      } catch {
        if (!annule) setEtat("erreur");
      }
    })();
    return () => { annule = true; };
  }, [fichier, articles, chargement]);

  /* Envoi de la photo sur WhatsApp : partage natif du téléphone si possible */
  const partager = async () => {
    const texte = "Bonjour, je cherche cette pièce (photo jointe). Est-elle disponible ?";
    if (fichier && navigator.canShare?.({ files: [fichier] })) {
      try { await navigator.share({ files: [fichier], text: texte }); return; } catch { /* annulé */ return; }
    }
    window.open(`https://wa.me/${boutique.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texte + " Je vous l'envoie dans la discussion.")}`, "_blank");
  };

  return (
    <>
      <p className="surtitre">Recherche par photo</p>
      <h1 className="grand-titre">Trouver une pièce</h1>

      {!fichier ? (
        <div className="bloc photo-intro">
          <p>Prenez en photo une pièce, ou choisissez une capture d'écran : nous vous montrons les articles qui lui ressemblent le plus.</p>
          <BoutonPhoto libelle="Prendre ou choisir une photo" />
          <p className="petit-gris">La photo reste sur votre téléphone : elle n'est envoyée nulle part.</p>
        </div>
      ) : (
        <>
          <div className="photo-cible">
            {apercu && <img src={apercu} alt="Votre photo" />}
            <div>
              <strong>{etat === "analyse" || chargement ? "Analyse en cours…" : etat === "erreur" ? "Photo illisible" : resultats.length ? `${resultats.length} pièce${resultats.length > 1 ? "s" : ""} ressemblante${resultats.length > 1 ? "s" : ""}` : "Aucune pièce ressemblante en ligne"}</strong>
              <span>Couleurs, matière et silhouette comparées</span>
              <BoutonPhoto libelle="Autre photo" />
            </div>
          </div>

          {resultats.length > 0 && (
            <div className="grille cartes">
              {resultats.map(({ a, score }) => {
                const cat = categories.find((c) => c.id === a.categorie);
                const sous = cat?.sousCategories.find((s) => s.id === a.sousCategorie);
                return (
                  <a key={a.id} className="carte" href={`#/a/${a.id}`}>
                    <span className="carte-photo">
                      <img src={a.photos[0]} alt={a.titre} loading="lazy" />
                      <span className="carte-score">{score >= 0.75 ? "Très ressemblant" : score >= 0.63 ? "Ressemblant" : "Proche"}</span>
                    </span>
                    <span className="carte-infos">
                      <span className="carte-marque">{[a.marque, sous?.nom ?? cat?.nom].filter(Boolean).join(" · ")}</span>
                      <span className="carte-titre">{a.titre}</span>
                      <span className="carte-prix">{a.prix || "Prix sur demande"}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          )}

          {(etat === "fini" || etat === "erreur") && (
            <div className="vide">
              <p>{resultats.length ? "Ce n'est pas tout à fait ça ?" : "Cette pièce n'est pas encore en ligne, mais nous l'avons peut-être."} Envoyez-nous la photo, nous vous répondons rapidement.</p>
              <button type="button" className="bouton-wa" onClick={partager}><IconWhatsApp /> Envoyer la photo sur WhatsApp</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
