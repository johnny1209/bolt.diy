import { createHash, timingSafeEqual } from 'node:crypto';
import type { ActionFunctionArgs } from 'react-router';

let windowStart = 0;
let attempts = 0;
const jsonError = (error: string, status: number) => Response.json({ error }, {
  status, headers: { 'Cache-Control': 'no-store' },
});
const digest = (value: string) => createHash('sha256').update(value).digest();

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== 'POST') return jsonError('Méthode non autorisée.', 405);
  const password = process.env.RMV_STUDIO_PASSWORD;
  const endpoint = process.env.KOKORO_TTS_URL;
  const token = process.env.KOKORO_TTS_TOKEN;
  if (!password || !endpoint || !token) return jsonError('Le moteur Kokoro doit être configuré sur le serveur.', 503);

  const now = Date.now();
  if (now - windowStart >= 60000) { windowStart = now; attempts = 0; }
  if (++attempts > 30) return jsonError('Trop de demandes. Réessayez dans une minute.', 429);
  if (!request.headers.get('content-type')?.includes('application/json')) return jsonError('Format invalide.', 400);
  if (Number(request.headers.get('content-length') || 0) > 60000) return jsonError('Requête trop longue.', 413);
  let body: { text?: unknown; password?: unknown };
  try {
    const raw = await request.text();
    if (raw.length > 60000) return jsonError('Requête trop longue.', 413);
    body = JSON.parse(raw);
    if (!body || typeof body !== 'object') return jsonError('Format invalide.', 400);
  } catch { return jsonError('Format invalide.', 400); }
  if (typeof body.password !== 'string' || !timingSafeEqual(digest(body.password), digest(password)))
    return jsonError('Mot de passe incorrect.', 401);
  if (typeof body.text !== 'string' || !body.text.trim() || body.text.length > 12000)
    return jsonError('Saisissez un texte de 12 000 caractères maximum.', 400);

  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)))
      return jsonError('Une connexion HTTPS au moteur est nécessaire.', 503);
    const upstream = await fetch(url, {
      method: 'POST', redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'X-RMV-Token': token },
      body: JSON.stringify({ text: body.text.trim() }),
      signal: AbortSignal.timeout(240000),
    });
    if (!upstream.ok || !upstream.headers.get('content-type')?.includes('audio/mpeg'))
      return jsonError('Le moteur vocal a refusé la génération. Vérifiez sa connexion.', 502);
    return new Response(upstream.body, { headers: {
      'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store',
      'Content-Disposition': 'inline; filename="RMV_Kokoro.mp3"',
      'X-Content-Type-Options': 'nosniff',
    } });
  } catch { return jsonError('Le moteur Kokoro est inaccessible ou a dépassé le délai.', 502); }
}
