import { jsonResponse, hashPassword, generateToken, makeSessionCookie } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const passwordConfirm = String(body.passwordConfirm || "");

    if (username.length < 3 || username.length > 24) {
      return jsonResponse({ error: "Oyun içi adı 3 ile 24 karakter arasında olmalıdır." }, 400);
    }
    if (password.length < 6) {
      return jsonResponse({ error: "Şifre en az 6 karakter olmalıdır." }, 400);
    }
    if (password !== passwordConfirm) {
      return jsonResponse({ error: "Şifreler birbiriyle eşleşmiyor." }, 400);
    }

    const existing = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
    if (existing) {
      return jsonResponse({ error: "Bu kullanıcı adı zaten kayıtlı." }, 409);
    }

    const { hash, salt } = await hashPassword(password);
    const result = await env.DB.prepare(
      "INSERT INTO users (username, password_hash, password_salt) VALUES (?, ?, ?)"
    ).bind(username, hash, salt).run();

    const userId = result.meta.last_row_id;
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();

    await env.DB.prepare(
      "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)"
    ).bind(token, userId, expiresAt).run();

    return jsonResponse(
      { ok: true, user: { id: userId, username } },
      201,
      { "Set-Cookie": makeSessionCookie(token) }
    );
  } catch (err) {
    return jsonResponse({ error: "Kayıt sırasında bir hata oluştu." }, 500);
  }
}
