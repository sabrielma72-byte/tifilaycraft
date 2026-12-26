import { jsonResponse, getCookie, clearSessionCookie } from "./_utils.js";

export async function onRequestGet({ request, env }) {
  const token = getCookie(request, "tifilay_session");
  if (!token) {
    return jsonResponse({ user: null });
  }

  const session = await env.DB.prepare(
    `SELECT s.token, s.expires_at, u.id, u.username
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`
  ).bind(token).first();

  if (!session || new Date(session.expires_at).getTime() < Date.now()) {
    if (session) {
      await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    }
    return jsonResponse({ user: null }, 200, { "Set-Cookie": clearSessionCookie() });
  }

  return jsonResponse({ user: { id: session.id, username: session.username } });
}
