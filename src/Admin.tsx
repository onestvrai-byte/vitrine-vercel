/* Espace admin (adresse : /#/admin) — ajout d'articles depuis le téléphone.
   La connexion est vérifiée côté serveur (cookie signé). Aucun secret n'est présent dans ce fichier. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { boutique, categories, type Article } from "../data/catalogue";
import { useArticles } from "./donnees";
import Galerie from "./Galerie";
import { calculerEmpreinte, type Empreinte } from "./empreinte";
import { IconCrayon, IconDroite, IconFermer, IconGauche } from "./icons";

/* Photo du formulaire : soit déjà en ligne (url), soit nouvelle (fichier choisi sur le téléphone) */
type Photo = { id: string; apercu: string; fichier?: File; url?: string };
const liberer = (p: Photo) => { if (p.fichier) URL.revokeObjectURL(p.apercu); };

const vide = {
  categorie: categories[0]?.id ?? "",
  sousCategorie: "",
  marque: "",
  titre: "",
  reference: "",
  prix: "",
  description: "",
  disponible: true,
  selectionWhatsApp: false,
};

/* Réduit une photo de téléphone (souvent 4 à 10 Mo) à 1800 px de côté, en JPEG */
async function preparerPhoto(fichier: File): Promise<Blob> {
  try {
    const image = await createImageBitmap(fichier);
    const echelle = Math.min(1, 1800 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * echelle);
    canvas.height = Math.round(image.height * echelle);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    let qualite = 0.86;
    let blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", qualite));
    while (blob && blob.size > 3.5 * 1024 * 1024 && qualite > 0.5) {
      qualite -= 0.12;
      blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", qualite));
    }
    return blob ?? fichier;
  } catch {
    return fichier;
  }
}

async function appelApi<T>(url: string, options?: RequestInit): Promise<T> {
  const r = await fetch(url, { credentials: "same-origin", ...options });
  const donnees = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((donnees as { erreur?: string }).erreur ?? `Erreur ${r.status}`);
  return donnees as T;
}

export default function Admin({ entete, pied }: { entete: ReactNode; pied: ReactNode }) {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [onglet, setOnglet] = useState<"article" | "retour">("article");
  const [enEdition, setEnEdition] = useState(false);

  useEffect(() => {
    appelApi<{ connecte: boolean }>("/api/session")
      .then((d) => setConnecte(d.connecte))
      .catch(() => setConnecte(false));
  }, []);

  return (
    <>
      {entete}
      <main className="page">
        <p className="surtitre">Espace admin</p>
        <h1 className="grand-titre">{onglet === "retour" ? "Ajouter un retour client" : enEdition ? "Modifier un article" : "Ajouter un article"}</h1>
        {connecte === null && <p className="sous-titre">Chargement…</p>}
        {connecte === false && <Connexion onOk={() => setConnecte(true)} />}
        {connecte && (
          <>
            <div className="admin-onglets" role="tablist">
              <button role="tab" aria-selected={onglet === "article"} className={onglet === "article" ? "actif" : ""} onClick={() => setOnglet("article")}>Article</button>
              <button role="tab" aria-selected={onglet === "retour"} className={onglet === "retour" ? "actif" : ""} onClick={() => setOnglet("retour")}>Retour client</button>
            </div>
            {onglet === "article"
              ? <Formulaire onDeconnexion={() => setConnecte(false)} onEdition={setEnEdition} />
              : <FormulaireRetour onDeconnexion={() => setConnecte(false)} />}
            <button className="bouton-secondaire pleine" onClick={async () => {
              await fetch("/api/session", { method: "DELETE" }).catch(() => {});
              setConnecte(false);
            }}>Se déconnecter</button>
          </>
        )}
      </main>
      {pied}
    </>
  );
}

function Connexion({ onOk }: { onOk: () => void }) {
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const valider = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnvoi(true); setErreur("");
    try {
      await appelApi("/api/login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ motDePasse }),
      });
      setMotDePasse("");
      onOk();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Connexion impossible.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <form className="bloc admin-form" onSubmit={valider}>
      <label className="champ">
        <span>Mot de passe</span>
        <input type="password" autoComplete="current-password" value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)} required />
      </label>
      {erreur && <p className="admin-erreur">{erreur}</p>}
      <button className="bouton-principal" disabled={envoi || !motDePasse}>{envoi ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

function Puces({ options, valeur, onChange, aucun }: {
  options: { id: string; nom: string; couleur?: string }[]; valeur: string; onChange: (v: string) => void; aucun?: string;
}) {
  return (
    <div className="filtres-liste enveloppe">
      {aucun && <button type="button" className={"puce" + (valeur === "" ? " active" : "")} onClick={() => onChange("")}>{aucun}</button>}
      {options.map((o) => (
        <button type="button" key={o.id} className={"puce" + (valeur === o.id ? " active" : "")} onClick={() => onChange(o.id)}>
          {o.couleur && <span className="puce-point" style={{ background: o.couleur }} />}{o.nom}
        </button>
      ))}
    </div>
  );
}

function Formulaire({ onDeconnexion, onEdition }: { onDeconnexion: () => void; onEdition: (oui: boolean) => void }) {
  const { articles, recharger } = useArticles();
  const [f, setF] = useState(vide);
  const [edition, setEdition] = useState<Article | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [apercu, setApercu] = useState(false);
  const [etat, setEtat] = useState<{ type: "" | "envoi" | "ok" | "erreur"; message: string; lien?: string }>({ type: "", message: "" });
  const entree = useRef<HTMLInputElement>(null);

  const cat = categories.find((c) => c.id === f.categorie);
  const maj = (champ: Partial<typeof vide>) => setF((v) => ({ ...v, ...champ }));

  useEffect(() => () => photos.forEach(liberer), []); // nettoyage à la sortie
  useEffect(() => onEdition(edition !== null), [edition, onEdition]);

  /* Ouvre un article publié dans le formulaire */
  const modifier = (a: Article) => {
    photos.forEach(liberer);
    setEdition(a);
    setF({
      categorie: a.categorie, sousCategorie: a.sousCategorie ?? "", marque: a.marque ?? "",
      titre: a.titre, reference: a.reference, prix: a.prix ?? "", description: a.description ?? "",
      disponible: a.disponible !== false, selectionWhatsApp: a.selectionWhatsApp === true,
    });
    setPhotos(a.photos.map((url) => ({ id: crypto.randomUUID(), apercu: url, url })));
    setApercu(false);
    setEtat({ type: "", message: "" });
    window.scrollTo(0, 0);
  };

  const reinitialiser = (categorie = f.categorie) => {
    photos.forEach(liberer);
    setPhotos([]); setF({ ...vide, categorie }); setApercu(false); setEdition(null);
  };

  const ajouterPhotos = (liste: FileList | null) => {
    if (!liste) return;
    const nouvelles = Array.from(liste).filter((x) => x.type.startsWith("image/") || x.name.match(/\.(heic|heif)$/i))
      .map((fichier) => ({ id: crypto.randomUUID(), fichier, apercu: URL.createObjectURL(fichier) }));
    setPhotos((p) => [...p, ...nouvelles].slice(0, 20));
    if (entree.current) entree.current.value = "";
  };
  const deplacer = (i: number, d: number) => setPhotos((p) => {
    const j = i + d; if (j < 0 || j >= p.length) return p;
    const copie = [...p]; [copie[i], copie[j]] = [copie[j], copie[i]]; return copie;
  });
  const retirer = (i: number) => setPhotos((p) => { liberer(p[i]); return p.filter((_, k) => k !== i); });

  const pret = f.titre.trim().length > 0 && photos.length > 0 && !!cat;
  const articleApercu: Article = useMemo(() => ({
    id: "apercu", reference: f.reference || "—", titre: f.titre || "Titre de l'article", categorie: f.categorie,
    sousCategorie: f.sousCategorie || undefined, marque: f.marque || undefined, prix: f.prix, description: f.description,
    photos: photos.map((p) => p.apercu), disponible: f.disponible, selectionWhatsApp: f.selectionWhatsApp,
  }), [f, photos]);

  const publier = async () => {
    if (!pret) return;
    try {
      const urls: string[] = [];
      const empreintesParPhoto: Record<string, Empreinte> = {};
      const nouvelles = photos.filter((p) => !p.url).length;
      let n = 0;
      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (p.url) { urls.push(p.url); continue; } // photo déjà en ligne : conservée telle quelle
        n++;
        setEtat({ type: "envoi", message: `Envoi des photos… ${n} / ${nouvelles}` });
        const blob = await preparerPhoto(p.fichier!);
        const res = await appelApi<{ url: string }>("/api/upload", {
          method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob,
        });
        urls.push(res.url);
        if (i < 4) { try { empreintesParPhoto[res.url] = await calculerEmpreinte(blob); } catch { /* ignorée */ } }
      }
      setEtat({ type: "envoi", message: edition ? "Enregistrement…" : "Publication de la fiche…" });
      const { article } = await appelApi<{ article: Article }>(
        edition ? `/api/articles?id=${encodeURIComponent(edition.id)}` : "/api/articles",
        {
          method: edition ? "PUT" : "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...f, photos: urls, empreintesParPhoto }),
        }
      );
      await recharger();
      const etaitEdition = edition !== null;
      reinitialiser();
      setEtat({ type: "ok", message: etaitEdition ? `« ${article.titre} » a été mis à jour.` : `« ${article.titre} » est en ligne.`, lien: `#/a/${article.id}` });
      window.scrollTo(0, 0);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Publication impossible.";
      if (/autoris/i.test(message)) onDeconnexion();
      setEtat({ type: "erreur", message });
    }
  };

  const supprimer = async (a: Article) => {
    if (!window.confirm(`Retirer définitivement « ${a.titre} » de la vitrine ?\n\nSes photos seront supprimées. Cette action ne peut pas être annulée.`)) return;
    try {
      await appelApi(`/api/articles?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
      await recharger();
      reinitialiser();
      setEtat({ type: "ok", message: `« ${a.titre} » a été retiré de la vitrine.` });
      window.scrollTo(0, 0);
    } catch (err) {
      setEtat({ type: "erreur", message: err instanceof Error ? err.message : "Suppression impossible." });
    }
  };


  const enLigne = articles.filter((a) => "creeLe" in a);
  const envoiEnCours = etat.type === "envoi";

  return (
    <>
      {etat.type === "ok" && (
        <div className="admin-ok">{etat.message} {etat.lien && <a href={etat.lien}>Voir la fiche</a>}</div>
      )}
      {etat.type === "erreur" && <div className="admin-erreur bloc-msg">{etat.message}</div>}

      {edition && (
        <div className="admin-edition">
          <IconCrayon size={18} />
          <span>Modification de <strong>« {edition.titre} »</strong></span>
          <button type="button" onClick={() => { reinitialiser(); setEtat({ type: "", message: "" }); }}>Annuler</button>
        </div>
      )}

      {apercu ? (
        <section>
          <p className="sous-titre">Aperçu de la fiche telle qu'elle apparaîtra :</p>
          <Galerie photos={articleApercu.photos} titre={articleApercu.titre} />
          <div className="fiche-entete"><span className="badge-ref">{articleApercu.reference}</span></div>
          <h2 className="fiche-titre">{articleApercu.titre}</h2>
          <p className="fiche-meta">
            {[articleApercu.marque, cat?.nom, cat?.sousCategories.find((s) => s.id === f.sousCategorie)?.nom].filter(Boolean).join(" · ")}
          </p>
          <span className={"etiquette" + (f.disponible ? "" : " orange")}>{f.disponible ? "Disponible" : "Sur commande"}</span>
          <div className="bloc">
            <div className="fiche-prix">{f.prix || "Prix sur demande"}</div>
            {f.description && <p className="fiche-desc">{f.description}</p>}
          </div>
          <div className="admin-actions">
            <button className="bouton-secondaire" onClick={() => setApercu(false)} disabled={envoiEnCours}>Corriger</button>
            <button className="bouton-principal" onClick={publier} disabled={envoiEnCours}>{envoiEnCours ? etat.message : edition ? "Enregistrer" : "Publier"}</button>
          </div>
        </section>
      ) : (
        <form className="admin-form" onSubmit={(e) => { e.preventDefault(); if (pret) { setApercu(true); window.scrollTo(0, 0); } }}>
          <section className="bloc">
            <h2 className="admin-etape">1. Catégorie</h2>
            <Puces options={categories.map((c) => ({ id: c.id, nom: c.nom }))} valeur={f.categorie}
              onChange={(v) => maj({ categorie: v, sousCategorie: "", marque: "" })} />
            {cat && cat.sousCategories.length > 0 && (
              <>
                <h3 className="admin-sous">Sous-catégorie</h3>
                <Puces options={cat.sousCategories} valeur={f.sousCategorie} onChange={(v) => maj({ sousCategorie: v })} aucun="Aucune" />
              </>
            )}
            {cat?.marques && cat.marques.length > 0 && (
              <label className="champ">
                <span>Marque</span>
                <select value={f.marque} onChange={(e) => maj({ marque: e.target.value })}>
                  <option value="">— Aucune —</option>
                  {cat.marques.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </label>
            )}
          </section>

          <section className="bloc">
            <h2 className="admin-etape">2. Photos <small>({photos.length}/20 · la 1re est la photo principale)</small></h2>
            <div className="admin-photos">
              {photos.map((p, i) => (
                <div key={p.id} className="admin-photo">
                  <img src={p.apercu} alt={`Photo ${i + 1}`} />
                  {i === 0 && <span className="admin-principale">Principale</span>}
                  <div className="admin-photo-actions">
                    <button type="button" onClick={() => deplacer(i, -1)} aria-label="Avancer" disabled={i === 0}><IconGauche size={16} /></button>
                    <button type="button" onClick={() => retirer(i)} aria-label="Retirer"><IconFermer size={16} /></button>
                    <button type="button" onClick={() => deplacer(i, 1)} aria-label="Reculer" disabled={i === photos.length - 1}><IconDroite size={16} /></button>
                  </div>
                </div>
              ))}
              {photos.length < 20 && (
                <button type="button" className="admin-ajout" onClick={() => entree.current?.click()}>
                  <span>+</span>Ajouter des photos
                </button>
              )}
            </div>
            <input ref={entree} type="file" accept="image/*" multiple hidden onChange={(e) => ajouterPhotos(e.target.files)} />
          </section>

          <section className="bloc">
            <h2 className="admin-etape">3. Informations</h2>
            <label className="champ"><span>Titre *</span>
              <input value={f.titre} onChange={(e) => maj({ titre: e.target.value })} maxLength={120} required placeholder="Ex. Claquettes cuir camel" />
            </label>
            <div className="champ-ligne">
              <label className="champ"><span>Référence</span>
                <input value={f.reference} onChange={(e) => maj({ reference: e.target.value })} maxLength={20} placeholder="Auto" />
              </label>
              <label className="champ"><span>Prix</span>
                <input value={f.prix} onChange={(e) => maj({ prix: e.target.value })} maxLength={30} placeholder="Sur demande" />
              </label>
            </div>
            <label className="champ"><span>Description</span>
              <textarea value={f.description} onChange={(e) => maj({ description: e.target.value })} maxLength={2000} rows={4}
                placeholder="Matière, taille ou pointure, état, contenu (boîte, dustbag…)" />
            </label>
            <label className="interrupteur">
              <input type="checkbox" checked={f.disponible} onChange={(e) => maj({ disponible: e.target.checked })} />
              <span>Disponible tout de suite <small>(sinon « Sur commande »)</small></span>
            </label>
            <label className="interrupteur">
              <input type="checkbox" checked={f.selectionWhatsApp} onChange={(e) => maj({ selectionWhatsApp: e.target.checked })} />
              <span>Mettre dans la « Sélection WhatsApp »</span>
            </label>
          </section>

          <button className="bouton-principal" disabled={!pret}>{edition ? "Voir l'aperçu des modifications" : "Voir l'aperçu"}</button>
          {!pret && <p className="petit-gris">Il faut au moins un titre et une photo.</p>}
          {edition && (
            <button type="button" className="admin-retirer" onClick={() => supprimer(edition)}>
              Retirer cet article de la vitrine
            </button>
          )}
        </form>
      )}

      <section className="bloc">
        <h2 className="admin-etape">Articles en ligne ({enLigne.length})</h2>
        {enLigne.length === 0 && <p className="petit-gris gauche">Aucun article publié pour l'instant.</p>}
        <ul className="admin-liste">
          {enLigne.map((a) => (
            <li key={a.id} className={edition?.id === a.id ? "en-cours" : ""}>
              <img src={a.photos[0]} alt="" />
              <a href={`#/a/${a.id}`}><strong>{a.titre}</strong><span>{[a.marque, categories.find((c) => c.id === a.categorie)?.nom].filter(Boolean).join(" · ")}</span></a>
              <button type="button" className="admin-modifier" onClick={() => modifier(a)} aria-label={`Modifier ${a.titre}`}>
                <IconCrayon size={16} /> Modifier
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="petit-gris">Contact affiché sur la vitrine : {boutique.whatsappAffiche}</p>
    </>
  );
}


/* ---------- Onglet « Retour client » ---------- */
function FormulaireRetour({ onDeconnexion }: { onDeconnexion: () => void }) {
  const { retours, recharger } = useArticles();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [prenom, setPrenom] = useState("");
  const [ville, setVille] = useState("");
  const [texte, setTexte] = useState("");
  const [accord, setAccord] = useState(false);
  const [etat, setEtat] = useState<{ type: "" | "envoi" | "ok" | "erreur"; message: string }>({ type: "", message: "" });
  const entree = useRef<HTMLInputElement>(null);

  const ajouter = (liste: FileList | null) => {
    if (!liste) return;
    const nouvelles = Array.from(liste).filter((x) => x.type.startsWith("image/") || /\.(heic|heif)$/i.test(x.name))
      .map((fichier) => ({ id: crypto.randomUUID(), fichier, apercu: URL.createObjectURL(fichier) }));
    setPhotos((p) => [...p, ...nouvelles].slice(0, 10));
    if (entree.current) entree.current.value = "";
  };
  const retirer = (i: number) => setPhotos((p) => { liberer(p[i]); return p.filter((_, k) => k !== i); });

  const pret = accord && (photos.length > 0 || texte.trim().length > 0);
  const envoiEnCours = etat.type === "envoi";

  const publier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pret) return;
    try {
      const urls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setEtat({ type: "envoi", message: `Envoi des photos… ${i + 1} / ${photos.length}` });
        const blob = await preparerPhoto(photos[i].fichier!);
        const res = await appelApi<{ url: string }>("/api/upload?dossier=retours", {
          method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob,
        });
        urls.push(res.url);
      }
      setEtat({ type: "envoi", message: "Publication…" });
      await appelApi("/api/retours", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ prenom, ville, texte, photos: urls, accordClient: accord }),
      });
      await recharger();
      photos.forEach((p) => URL.revokeObjectURL(p.apercu));
      setPhotos([]); setPrenom(""); setVille(""); setTexte(""); setAccord(false);
      setEtat({ type: "ok", message: "Le retour client est en ligne." });
      window.scrollTo(0, 0);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Publication impossible.";
      if (/autoris/i.test(message)) onDeconnexion();
      setEtat({ type: "erreur", message });
    }
  };

  const supprimer = async (id?: string) => {
    if (!id || !window.confirm("Retirer ce retour client ? Ses photos seront supprimées.")) return;
    try {
      await appelApi(`/api/retours?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await recharger();
    } catch (err) {
      setEtat({ type: "erreur", message: err instanceof Error ? err.message : "Suppression impossible." });
    }
  };

  const enLigne = retours.filter((r) => r.id);

  return (
    <>
      {etat.type === "ok" && <div className="admin-ok">{etat.message} <a href="#/retours">Voir la page</a></div>}
      {etat.type === "erreur" && <div className="admin-erreur bloc-msg">{etat.message}</div>}

      <form className="admin-form" onSubmit={publier}>
        <section className="bloc">
          <h2 className="admin-etape">1. Photos <small>({photos.length}/10 · déballage, essayage, capture d'avis…)</small></h2>
          <div className="admin-photos">
            {photos.map((p, i) => (
              <div key={p.id} className="admin-photo">
                <img src={p.apercu} alt={`Photo ${i + 1}`} />
                <div className="admin-photo-actions" style={{ justifyContent: "flex-end" }}>
                  <button type="button" onClick={() => retirer(i)} aria-label="Retirer"><IconFermer size={16} /></button>
                </div>
              </div>
            ))}
            {photos.length < 10 && (
              <button type="button" className="admin-ajout" onClick={() => entree.current?.click()}>
                <span>+</span>Ajouter des photos
              </button>
            )}
          </div>
          <input ref={entree} type="file" accept="image/*" multiple hidden onChange={(e) => ajouter(e.target.files)} />
        </section>

        <section className="bloc">
          <h2 className="admin-etape">2. Le retour <small>(tout est facultatif)</small></h2>
          <div className="champ-ligne">
            <label className="champ"><span>Prénom</span>
              <input value={prenom} onChange={(e) => setPrenom(e.target.value)} maxLength={40} placeholder="Ex. Sarah" />
            </label>
            <label className="champ"><span>Ville</span>
              <input value={ville} onChange={(e) => setVille(e.target.value)} maxLength={40} placeholder="Ex. Lyon" />
            </label>
          </div>
          <label className="champ"><span>Message du client</span>
            <textarea value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={1000} rows={3}
              placeholder="Recopiez son message, ex. « Reçu en 48 h, taille parfaite »" />
          </label>
          <label className="interrupteur">
            <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
            <span>Le client est d'accord pour que son retour soit publié <small>(obligatoire)</small></span>
          </label>
        </section>

        <button className="bouton-principal" disabled={!pret || envoiEnCours}>{envoiEnCours ? etat.message : "Publier le retour"}</button>
        {!pret && <p className="petit-gris">Il faut au moins une photo ou un message, et l'accord du client.</p>}
      </form>

      <section className="bloc">
        <h2 className="admin-etape">Retours en ligne ({enLigne.length})</h2>
        {enLigne.length === 0 && <p className="petit-gris gauche">Aucun retour publié pour l'instant.</p>}
        <ul className="admin-liste">
          {enLigne.map((r) => (
            <li key={r.id}>
              {r.photos?.[0] ? <img src={r.photos[0]} alt="" /> : <span className="admin-vignette-vide">“</span>}
              <a href="#/retours"><strong>{r.texte || "Photos sans message"}</strong><span>{[r.prenom, r.ville, r.date].filter(Boolean).join(" · ")}</span></a>
              <button type="button" onClick={() => supprimer(r.id)} aria-label="Retirer ce retour"><IconFermer size={18} /></button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
