/* Empreinte visuelle d'une photo, calculée dans le navigateur (aucun service externe).
   Elle résume :
   - les couleurs dominantes (histogramme teinte / saturation / luminosité, centre de l'image privilégié),
   - la répartition des couleurs (grille 4 × 4),
   - la forme générale (empreinte de contraste « dHash » 64 bits).
   Deux empreintes proches = deux photos qui se ressemblent (couleur, matière, silhouette). */

export type Empreinte = { h: number[]; g: number[]; d: string };

const TAILLE = 64;
const BINS_H = 12, BINS_S = 3, BINS_V = 3;

function rgbVersHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6; if (h < 0) h += 1;
  }
  return [h, max ? d / max : 0, max];
}

async function chargerBitmap(source: Blob | string): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof source !== "string") return createImageBitmap(source);
  return new Promise((ok, ko) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => ok(img);
    img.onerror = () => ko(new Error("image"));
    img.src = source;
  });
}

function pixels(image: ImageBitmap | HTMLImageElement, l: number, h: number): Uint8ClampedArray {
  const canvas = document.createElement("canvas");
  canvas.width = l; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  // recadrage carré centré (les fiches produit sont centrées sur la pièce)
  const w = "naturalWidth" in image ? image.naturalWidth : image.width;
  const hh = "naturalHeight" in image ? image.naturalHeight : image.height;
  const c = Math.min(w, hh);
  ctx.drawImage(image, (w - c) / 2, (hh - c) / 2, c, c, 0, 0, l, h);
  return ctx.getImageData(0, 0, l, h).data;
}

const arrondir = (v: number) => Math.round(v * 1000) / 1000;

export async function calculerEmpreinte(source: Blob | string): Promise<Empreinte> {
  const image = await chargerBitmap(source);
  const data = pixels(image, TAILLE, TAILLE);

  const hist = new Array(BINS_H * BINS_S * BINS_V).fill(0);
  const grille = new Array(16 * 3).fill(0);
  let totalPoids = 0;
  for (let y = 0; y < TAILLE; y++) {
    for (let x = 0; x < TAILLE; x++) {
      const i = (y * TAILLE + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [hh, s, v] = rgbVersHsv(r, g, b);
      // le centre compte davantage que les bords (souvent le fond)
      const dx = (x - TAILLE / 2) / (TAILLE / 2), dy = (y - TAILLE / 2) / (TAILLE / 2);
      const poids = Math.max(0.15, 1 - Math.sqrt(dx * dx + dy * dy) * 0.75);
      const bh = s < 0.12 ? 0 : Math.min(BINS_H - 1, Math.floor(hh * BINS_H)); // gris : teinte non significative
      const bs = Math.min(BINS_S - 1, Math.floor(s * BINS_S));
      const bv = Math.min(BINS_V - 1, Math.floor(v * BINS_V));
      hist[(bh * BINS_S + bs) * BINS_V + bv] += poids;
      totalPoids += poids;
      const c = (Math.floor(y / 16) * 4 + Math.floor(x / 16)) * 3;
      grille[c] += r; grille[c + 1] += g; grille[c + 2] += b;
    }
  }

  // dHash : 9 × 8 en niveaux de gris, comparaison de chaque pixel avec son voisin
  const petit = pixels(image, 9, 8);
  let bits = "";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const a = (y * 9 + x) * 4, b = (y * 9 + x + 1) * 4;
      const ga = petit[a] * 0.299 + petit[a + 1] * 0.587 + petit[a + 2] * 0.114;
      const gb = petit[b] * 0.299 + petit[b + 1] * 0.587 + petit[b + 2] * 0.114;
      bits += ga > gb ? "1" : "0";
    }
  }
  let d = "";
  for (let i = 0; i < 64; i += 4) d += parseInt(bits.slice(i, i + 4), 2).toString(16);

  if ("close" in image) image.close();
  return {
    h: hist.map((v) => arrondir(v / totalPoids)),
    g: grille.map((v) => Math.round(v / 256)), // moyenne par case (16 × 16 = 256 pixels)
    d,
  };
}

function hamming(a: string, b: string): number {
  let n = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { n += x & 1; x >>= 1; }
  }
  return n;
}

/* Ressemblance entre 0 et 1 */
export function ressemblance(a: Empreinte, b: Empreinte): number {
  let inter = 0;
  for (let i = 0; i < a.h.length; i++) inter += Math.min(a.h[i] ?? 0, b.h[i] ?? 0);
  let ecart = 0;
  for (let i = 0; i < a.g.length; i++) ecart += Math.abs((a.g[i] ?? 0) - (b.g[i] ?? 0));
  const grille = 1 - ecart / (a.g.length * 255);
  const forme = 1 - hamming(a.d, b.d) / 64;
  return 0.55 * inter + 0.25 * grille + 0.2 * forme;
}

/* Vérifie qu'une empreinte reçue a la bonne forme (utilisé aussi côté serveur) */
export function empreinteValide(e: unknown): e is Empreinte {
  if (!e || typeof e !== "object") return false;
  const x = e as Empreinte;
  return Array.isArray(x.h) && x.h.length === BINS_H * BINS_S * BINS_V && x.h.every((v) => typeof v === "number" && v >= 0 && v <= 1)
    && Array.isArray(x.g) && x.g.length === 48 && x.g.every((v) => typeof v === "number" && v >= 0 && v <= 255)
    && typeof x.d === "string" && /^[0-9a-f]{16}$/.test(x.d);
}
