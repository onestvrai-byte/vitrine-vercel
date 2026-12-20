import { cookieDeconnexion, estConnecte, json } from "./_auth.js";

/* GET /api/session -> { connecte: boolean } */
export function GET(request: Request): Response {
  let connecte = false;
  try { connecte = estConnecte(request); } catch { connecte = false; }
  return json({ connecte }, 200, { "cache-control": "no-store" });
}

/* DELETE /api/session -> déconnexion */
export function DELETE(): Response {
  return json({ ok: true }, 200, { "set-cookie": cookieDeconnexion() });
}
