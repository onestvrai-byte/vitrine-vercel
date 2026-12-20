import { cookieSession, json, motDePasseValide } from "./_auth.js";

/* POST /api/login  { motDePasse } -> pose le cookie de session si le mot de passe est correct */
export async function POST(request: Request): Promise<Response> {
  let corps: { motDePasse?: unknown } = {};
  try { corps = await request.json(); } catch { /* corps vide */ }

  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return json({ erreur: "L'espace admin n'est pas configuré (variables ADMIN_PASSWORD et ADMIN_SECRET)." }, 500);
  }
  if (!motDePasseValide(corps.motDePasse)) {
    await new Promise((r) => setTimeout(r, 800)); // ralentit les essais à répétition
    return json({ erreur: "Mot de passe incorrect." }, 401);
  }
  return json({ ok: true }, 200, { "set-cookie": cookieSession() });
}
