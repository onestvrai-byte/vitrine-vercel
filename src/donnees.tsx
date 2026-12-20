/* Source des articles affichés par la vitrine.
   1. Les articles publiés depuis l'espace admin (API /api/articles, stockage Vercel Blob).
   2. Les articles écrits à la main dans data/catalogue.ts (vide par défaut).
   Si l'API ne répond pas, la vitrine affiche simplement la liste locale
   (et donc ses messages « Nouveautés en préparation » tant qu'elle est vide). */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { articles as articlesLocaux, retoursClients as retoursLocaux, type Article, type RetourClient } from "../data/catalogue";

type Etat = {
  articles: Article[];
  retours: RetourClient[];
  chargement: boolean;
  recharger: () => Promise<void>;
};

const Contexte = createContext<Etat>({ articles: articlesLocaux, retours: retoursLocaux, chargement: false, recharger: async () => {} });

function fusionner(distants: Article[]): Article[] {
  const ids = new Set(distants.map((a) => a.id));
  return [...distants, ...articlesLocaux.filter((a) => !ids.has(a.id))];
}

export function FournisseurArticles({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<Article[]>(articlesLocaux);
  const [retours, setRetours] = useState<RetourClient[]>(retoursLocaux);
  const [chargement, setChargement] = useState(true);

  const recharger = useCallback(async () => {
    const retoursDistants = fetch("/api/retours", { headers: { accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : { retours: [] }))
      .then((d: { retours?: RetourClient[] }) => setRetours([...(Array.isArray(d.retours) ? d.retours : []), ...retoursLocaux]))
      .catch(() => setRetours(retoursLocaux));
    try {
      const r = await fetch("/api/articles", { headers: { accept: "application/json" } });
      if (!r.ok) throw new Error(String(r.status));
      const donnees = (await r.json()) as { articles?: Article[] };
      setArticles(fusionner(Array.isArray(donnees.articles) ? donnees.articles : []));
    } catch {
      setArticles(articlesLocaux); // repli : liste locale
    } finally {
      await retoursDistants;
      setChargement(false);
    }
  }, []);

  useEffect(() => { void recharger(); }, [recharger]);

  return <Contexte.Provider value={{ articles, retours, chargement, recharger }}>{children}</Contexte.Provider>;
}

export const useArticles = () => useContext(Contexte);
