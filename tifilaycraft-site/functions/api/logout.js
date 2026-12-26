import { jsonResponse, getCookie, clearSessionCookie } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const token = getCookie(request, "tifilay_session");
  if (token) {
    await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
  }
  return jsonResponse({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
}
