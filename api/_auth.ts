/* Authentification de l'espace admin — exécuté uniquement côté serveur (Vercel).
   Variables d'environnement requises (jamais exposées au navigateur) :
   - ADMIN_PASSWORD : mot de passe de l'espace admin
   - ADMIN_SECRET   : longue chaîne aléatoire servant à signer le cookie de session */
import crypto from "node:crypto";

const COOKIE = "vitrine_admin";
const DUREE_SECONDES = 60 * 60 * 24 * 7; // session valable 7 jours

function secret(): string {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 24) throw new Error("ADMIN_SECRET manquant ou trop court (24 caractères minimum).");
  return s;
}

function signer(valeur: string): string {
  return crypto.createHmac("sha256", secret()).update(valeur).digest("base64url");
}

function egal(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function motDePasseValide(saisi: unknown): boolean {
  const attendu = process.env.ADMIN_PASSWORD;
  if (!attendu || typeof saisi !== "string") return false;
  return egal(saisi, attendu);
}

export function cookieSession(): string {
  const expiration = Math.floor(Date.now() / 1000) + DUREE_SECONDES;
  const jeton = `${expiration}.${signer(String(expiration))}`;
  return `${COOKIE}=${jeton}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DUREE_SECONDES}`;
}

export function cookieDeconnexion(): string {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export function estConnecte(request: Request): boolean {
  const brut = request.headers.get("cookie") ?? "";
  const morceau = brut.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!morceau) return false;
  const [expiration, signature] = morceau.slice(COOKIE.length + 1).split(".");
  if (!expiration || !signature) return false;
  if (Number(expiration) < Date.now() / 1000) return false;
  try {
    return egal(signature, signer(expiration));
  } catch {
    return false;
  }
}

export function json(donnees: unknown, statut = 200, entetes: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(donnees), {
    status: statut,
    headers: { "content-type": "application/json; charset=utf-8", ...entetes },
  });
}
