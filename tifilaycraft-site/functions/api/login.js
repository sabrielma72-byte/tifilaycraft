import { jsonResponse, hashPassword, generateToken, makeSessionCookie } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return jsonResponse({ error: "Kullanıcı adı ve şifre gereklidir." }, 400);
    }

    const user = await env.DB.prepare(
      "SELECT id, username, password_hash, password_salt FROM users WHERE username = ?"
    ).bind(username).first();

    if (!user) {
      return jsonResponse({ error: "Kullanıcı adı veya şifre hatalı." }, 401);
    }

    const { hash } = await hashPassword(password, user.password_salt);
    if (hash !== user.password_hash) {
      return jsonResponse({ error: "Kullanıcı adı veya şifre hatalı." }, 401);
    }

    const token = generateToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();

    await env.DB.prepare(
      "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)"
    ).bind(token, user.id, expiresAt).run();

    return jsonResponse(
      { ok: true, user: { id: user.id, username: user.username } },
      200,
      { "Set-Cookie": makeSessionCookie(token) }
    );
  } catch {
    return jsonResponse({ error: "Giriş sırasında bir hata oluştu." }, 500);
  }
}
