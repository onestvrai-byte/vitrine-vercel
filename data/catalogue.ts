/* =====================================================================
   CATALOGUE — c'est le seul fichier à modifier pour gérer la vitrine.
   Les photos vont dans  public/images/  et se notent "/images/nom.jpg".
   ===================================================================== */

import type { Empreinte } from "../src/empreinte";

/* ---------- 1. Votre boutique et vos contacts ---------- */
export const boutique = {
  nom: "@mmehermes1",
  slogan: "Hermès enthusiast",
  accroche: "Une sélection choisie avec soin, pièce par pièce.",
  disponibilite: "Disponible 24h/24 · 7j/7",
  // Numéro WhatsApp Business : indicatif + numéro, sans "+", sans espaces
  whatsapp: "33744228530",
  whatsappAffiche: "+33 7 44 22 85 30",
  tiktok: "https://www.tiktok.com/@mmehermes1",
  snapchat: "https://www.snapchat.com/add/mmehermes1",
  pseudo: "@mmehermes1",
  // Message pré-rempli : {article} est remplacé par le titre et la référence
  messageArticle: "Bonjour, je suis intéressé(e) par l'article « {article} ». Est-il disponible ?",
  messageGeneral: "Bonjour, j'aimerais recevoir votre sélection du moment.",
};

/* ---------- 2. Marques ----------
   Les marques se règlent par catégorie (champ « marques » ci-dessous).
   Une catégorie sans liste de marques n'affiche pas de filtre « Marque ». */

/* Filtres « Marque » de la catégorie Sacs uniquement (ordre alphabétique) */
export const marquesSacs: string[] = [
  "Balenciaga",
  "Burberry",
  "Céline",
  "Chanel",
  "Dior",
  "Goyard",
  "Gucci",
  "Hermès",
  "Loro Piana",
  "Louis Vuitton",
  "Mont Blanc",
  "Polène",
  "Prada",
  "Rimowa",
  "YSL",
];

/* Filtres « Marque » de la catégorie Chaussures uniquement, par ordre alphabétique
   (valables pour toutes ses sous-catégories : Baskets, Claquettes, Bottes) */
export const marquesChaussures: string[] = [
  "Amiri",
  "Céline",
  "Chanel",
  "Dior",
  "Fendi",
  "Gucci",
  "Hermès",
  "Hogan",
  "Lanvin",
  "Loewe",
  "Loro Piana",
  "Louis Vuitton",
  "LP Men",
  "Marni",
  "McQueen",
  "Miu Miu",
  "MMY",
  "Off-White",
  "Prada",
  "Valentino",
  "Vans",
  "Zegna",
];

/* ---------- 3. Catégories et sous-catégories ----------
   "couleur" = le petit trait de couleur affiché sur les cartes et les filtres.
   Pour ajouter une sous-catégorie, copiez une ligne { id: ..., nom: ..., couleur: ... }.
   Une catégorie sans sous-catégorie (sousCategories: []) fonctionne aussi :
   le filtre « Sous-catégorie » est alors simplement masqué. */
export type SousCategorie = { id: string; nom: string; couleur: string };
export type Categorie = {
  id: string; nom: string; description: string; sousCategories: SousCategorie[];
  marques?: string[]; // facultatif : filtres « Marque » propres à cette catégorie
};

export const categories: Categorie[] = [
  {
    id: "chaussures",
    nom: "Chaussures",
    description: "Baskets, claquettes, bottes",
    marques: marquesChaussures,
    sousCategories: [
      { id: "baskets", nom: "Baskets", couleur: "#c4704f" },
      { id: "claquettes", nom: "Claquettes", couleur: "#d9a55b" },
      { id: "bottes", nom: "Bottes", couleur: "#8a5a3c" },
      { id: "mocassins", nom: "Mocassins", couleur: "#9c8a6e" },
      { id: "sandales", nom: "Sandales", couleur: "#e0b46a" },
      { id: "escarpins", nom: "Escarpins", couleur: "#7a2f3a" },
      { id: "mules", nom: "Mules", couleur: "#b8977a" },
      { id: "talons", nom: "Talons", couleur: "#5e4a63" },
    ],
  },
  {
    id: "sacs",
    nom: "Sacs",
    description: "Pièces du moment",
    marques: marquesSacs,
    sousCategories: [
      // { id: "exemple", nom: "Exemple", couleur: "#b5835a" },
    ],
  },
  {
    id: "autres",
    nom: "Autres",
    description: "Vaisselle, décoration, literie",
    sousCategories: [
      // { id: "vaisselle", nom: "Vaisselle", couleur: "#b5835a" },
    ],
  },
  {
    id: "pret-a-porter",
    nom: "Prêt-à-porter",
    description: "Vestes, mailles, robes",
    sousCategories: [
      // { id: "vestes", nom: "Vestes", couleur: "#7d8b6a" },
    ],
  },
  {
    id: "bijoux",
    nom: "Bijoux",
    description: "Bagues, colliers, bracelets",
    sousCategories: [
      { id: "bagues", nom: "Bagues", couleur: "#c9a24a" },
      { id: "colliers", nom: "Colliers", couleur: "#b8977a" },
      { id: "bracelets", nom: "Bracelets", couleur: "#9c6b4e" },
      { id: "boucles-oreilles", nom: "Boucles d’oreilles", couleur: "#e3a3b5" },
    ],
  },
];

export type CategorieId = string;

export type Article = {
  id: string;              // identifiant unique, sans espaces (sert dans l'adresse de la fiche)
  reference: string;       // affichée dans le badge sombre
  titre: string;
  marque?: string;         // facultatif : écrire la marque exactement comme dans marquesSacs ou marquesChaussures
  categorie: CategorieId;  // "chaussures", "sacs", "pret-a-porter", "bijoux" ou "autres"
  sousCategorie?: string;  // facultatif : l'id d'une sous-catégorie ci-dessus
  prix?: string;           // ex. "180 €" — laisser vide pour "Prix sur demande"
  description?: string;
  photos: string[];
  selectionWhatsApp?: boolean; // true = apparaît dans la tuile "Sélection WhatsApp"
  disponible?: boolean;        // false = affiche "Sur commande"
  empreintes?: Empreinte[];    // calculées automatiquement par l'admin (recherche par photo) — ne pas remplir à la main
};

/* Petit raccourci : photos("produit-1", 9) => /images/produit-1-photo-1.jpg ... -9.jpg */
const photos = (prefixe: string, nombre: number) =>
  Array.from({ length: nombre }, (_, i) => `/images/${prefixe}-photo-${i + 1}.jpg`);

/* ---------- 4. Vos articles ----------
   La liste est vide : ajoutez vos fiches entre les crochets.
   Modèle à copier (retirez les // devant chaque ligne) :

  {
    id: "article-1",                       // unique, sans espaces ni accents
    reference: "001",                      // affichée dans le badge sombre
    titre: "Titre de l'article",
    marque: "",                            // facultatif : un nom de marquesSacs ou marquesChaussures
    categorie: "chaussures",               // "chaussures", "sacs", "pret-a-porter", "bijoux" ou "autres"
    sousCategorie: "baskets",              // facultatif : "baskets", "claquettes", "bottes", "mocassins", "sandales", "escarpins", "mules", "talons"
    prix: "",                              // ex. "180 €" — vide = "Prix sur demande"
    description: "Matière, taille, état…",
    photos: photos("article-1", 4),        // public/images/article-1-photo-1.jpg à -4.jpg
    selectionWhatsApp: true,               // true = visible dans « Sélection WhatsApp »
    disponible: true,                      // false = « Sur commande »
  },
*/
export const articles: Article[] = [
  // collez vos fiches ici
];

/* ---------- 5. Retours clients ----------
   Le plus simple : les publier depuis l'espace admin (onglet « Retour client »).
   Ajoutez uniquement de vrais avis, avec l'accord du client.
   "capture" (facultatif) = une image dans public/images/, ex. "/images/avis-1.jpg" */
export type RetourClient = {
  id?: string;        // rempli automatiquement pour les retours publiés depuis l'admin
  prenom?: string;
  ville?: string;
  texte?: string;
  date?: string;
  capture?: string;   // une image (ajout manuel)
  photos?: string[];  // plusieurs photos (ajout depuis l'admin)
};

export const retoursClients: RetourClient[] = [
  // { prenom: "Sarah", ville: "Lyon", texte: "Reçu en 48h, très bien emballé.", date: "décembre 2026", capture: "/images/avis-1.jpg" },
];
