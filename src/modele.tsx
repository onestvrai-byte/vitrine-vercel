/* Modèles de mise en page (uniquement visuels : aucune fonction ne change).
   - "frame"     : A — Éditorial, esprit magazine / plaquette (modèle par défaut)
   - "portfolio" : B — contrasté, esprit galerie
   - "classique" : le modèle v1 d'origine, conservé tel quel

   Le sélecteur de modèle n'existe qu'en développement (npm run dev) et en préproduction
   (déploiements « Preview » de Vercel, ex. une branche « preprod ») : en production,
   vos clients voient toujours MODELE_PAR_DEFAUT et ?modele=… est ignoré.
   Pour changer le modèle de tout le monde : modifiez MODELE_PAR_DEFAUT ci-dessous. */
import { useEffect, useState } from "react";

export const MODELES = { frame: "A · Éditorial", portfolio: "B · Portfolio", classique: "Classique (v1)" } as const;
export type Modele = keyof typeof MODELES;

export const MODELE_PAR_DEFAUT: Modele = "frame";

declare const __VERCEL_ENV__: string;
/* Vrai en local et sur les déploiements de préproduction, faux en production */
export const apercuAutorise: boolean =
  import.meta.env.DEV || (typeof __VERCEL_ENV__ !== "undefined" && __VERCEL_ENV__ !== "production");

const CLE = "vitrine-modele-apercu";
const estModele = (v: unknown): v is Modele => typeof v === "string" && v in MODELES;

function lireApercu(): Modele | null {
  if (!apercuAutorise) return null;
  try {
    const demande = new URLSearchParams(window.location.search).get("modele");
    if (demande === "defaut") { localStorage.removeItem(CLE); return null; }
    if (estModele(demande)) { localStorage.setItem(CLE, demande); return demande; }
    const garde = localStorage.getItem(CLE);
    return estModele(garde) ? garde : null;
  } catch {
    return null;
  }
}

export function appliquerModele(m: Modele) {
  document.documentElement.dataset.modele = m;
  window.dispatchEvent(new Event("modele-change"));
}

/* À appeler une fois au démarrage, avant le premier affichage */
export function initialiserModele(): Modele {
  const m = lireApercu() ?? MODELE_PAR_DEFAUT;
  document.documentElement.dataset.modele = m;
  return m;
}

export function modeleActif(): Modele {
  const m = document.documentElement.dataset.modele;
  return estModele(m) ? m : MODELE_PAR_DEFAUT;
}

/* Permet à une page de s'adapter au modèle actif (et de suivre le sélecteur d'aperçu) */
export function useModele(): Modele {
  const [m, setM] = useState<Modele>(modeleActif);
  useEffect(() => {
    const maj = () => setM(modeleActif());
    window.addEventListener("modele-change", maj);
    return () => window.removeEventListener("modele-change", maj);
  }, []);
  return m;
}

/* Sélecteur d'aperçu : développement / préproduction uniquement */
export function SelecteurModele() {
  const [apercu, setApercu] = useState<Modele | null>(() => (apercuAutorise ? lireApercu() ?? MODELE_PAR_DEFAUT : null));
  if (!apercuAutorise || !apercu) return null;

  const choisir = (m: Modele) => {
    try { localStorage.setItem(CLE, m); } catch { /* navigation privée */ }
    appliquerModele(m);
    setApercu(m);
  };
  const quitter = () => {
    try { localStorage.removeItem(CLE); } catch { /* ignoré */ }
    appliquerModele(MODELE_PAR_DEFAUT);
    setApercu(null);
  };

  return (
    <div className="selecteur-modele" role="group" aria-label="Aperçu des modèles (préprod)">
      {(Object.keys(MODELES) as Modele[]).map((m) => (
        <button key={m} className={m === apercu ? "actif" : ""} onClick={() => choisir(m)}>{MODELES[m]}</button>
      ))}
      <button className="fermer" onClick={quitter} aria-label="Masquer le sélecteur">✕</button>
    </div>
  );
}
