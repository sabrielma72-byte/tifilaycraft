const TIKTOK_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/></svg>`;

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getInitials(name) {
  return (name || "?").replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ]/g, "").slice(0, 2).toUpperCase() || "?";
}

// Render Memorial Grid
function renderMemorial(filter = "") {
  const grid = document.getElementById("memorialGrid");
  if (!grid || !Array.isArray(window.MEMORIAL_MEMBERS)) return;

  const q = filter.trim().toLowerCase();
  const list = window.MEMORIAL_MEMBERS.filter(m =>
    m.name.toLowerCase().includes(q)
  );

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Sonuç bulunamadı</h3><p>Farklı bir isim deneyebilirsin.</p></div>`;
    return;
  }

  grid.innerHTML = list.map(member => {
    const safeName = escapeHtml(member.name);
    const safeTiktok = escapeHtml(member.tiktok || "#");
    const avatarHtml = member.avatar
      ? `<img src="${escapeHtml(member.avatar)}" alt="${safeName}" class="member-avatar-img" loading="lazy" />`
      : `<div class="member-avatar-fallback">${escapeHtml(getInitials(member.name))}</div>`;

    return `
      <article class="member-card">
        <a href="${safeTiktok}" target="_blank" rel="noopener noreferrer" class="member-avatar-link" title="${safeName} TikTok profilini yeni pencerede aç">
          ${avatarHtml}
        </a>
        <div class="member-name">${safeName}</div>
        <a href="${safeTiktok}" target="_blank" rel="noopener noreferrer" class="member-tiktok">
          ${TIKTOK_ICON} TikTok
        </a>
      </article>
    `;
  }).join("");
}

// Render News Grid
function renderNews() {
  const container = document.getElementById("newsContainer");
  if (!container) return;

  const issues = Array.isArray(window.NEWS_ISSUES) ? window.NEWS_ISSUES : [];
  if (issues.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Henüz gazete sayısı eklenmedi</h3>
        <p>Haftalık gazete görselini <code>public/assets/news/</code> klasörüne ekleyip <code>public/data/news.js</code> dosyasına bir satır yazarak burada yayınlayabilirsin.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `<div class="news-grid">` + issues.map(item => `
    <article class="news-card" onclick="openLightbox('${escapeHtml(item.image)}')">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="news-image" loading="lazy" />
      <div class="news-body">
        <div class="news-date">${escapeHtml(item.date)}</div>
        <h3 class="news-title">${escapeHtml(item.title)}</h3>
        <p class="news-summary">${escapeHtml(item.summary || "")}</p>
      </div>
    </article>
  `).join("") + `</div>`;
}

function openLightbox(src) {
  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lightboxImg");
  if (!lb || !img) return;
  img.src = src;
  lb.classList.add("open");
}

function closeLightbox() {
  const lb = document.getElementById("lightbox");
  if (lb) lb.classList.remove("open");
}

// Auth Modal
function openAuthModal(mode = "login") {
  const modal = document.getElementById("authModal");
  const content = document.getElementById("authContent");
  if (!modal || !content) return;

  if (mode === "register") {
    content.innerHTML = `
      <h2 class="modal-title">Kayıt Ol</h2>
      <p class="modal-subtitle">TifilayCraft topluluğuna katıl.</p>
      <div class="form-message" id="authMsg"></div>
      <form id="registerForm">
        <div class="form-group">
          <label for="regUsername">Oyun İçi Adın</label>
          <input id="regUsername" name="username" type="text" required minlength="3" maxlength="24" autocomplete="username" placeholder="Örn: TifilayOyuncu" />
        </div>
        <div class="form-group">
          <label for="regPassword">Şifre</label>
          <input id="regPassword" name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="En az 6 karakter" />
        </div>
        <div class="form-group">
          <label for="regPasswordConfirm">Şifreyi Tekrarla</label>
          <input id="regPasswordConfirm" name="passwordConfirm" type="password" required minlength="6" autocomplete="new-password" placeholder="Şifreni tekrar yaz" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Kayıt Ol</button>
      </form>
      <div class="modal-switch">
        Zaten hesabın var mı? <button type="button" onclick="openAuthModal('login')">Giriş Yap</button>
      </div>
    `;
    document.getElementById("registerForm").addEventListener("submit", handleRegister);
  } else {
    content.innerHTML = `
      <h2 class="modal-title">Giriş Yap</h2>
      <p class="modal-subtitle">Hesabına giriş yap.</p>
      <div class="form-message" id="authMsg"></div>
      <form id="loginForm">
        <div class="form-group">
          <label for="loginUsername">Kullanıcı Adı</label>
          <input id="loginUsername" name="username" type="text" required autocomplete="username" placeholder="Kullanıcı adın" />
        </div>
        <div class="form-group">
          <label for="loginPassword">Şifre</label>
          <input id="loginPassword" name="password" type="password" required autocomplete="current-password" placeholder="Şifren" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Giriş Yap</button>
      </form>
      <div class="modal-switch">
        Hesabın yok mu? <button type="button" onclick="openAuthModal('register')">Kayıt Ol</button>
      </div>
    `;
    document.getElementById("loginForm").addEventListener("submit", handleLogin);
  }

  modal.classList.add("open");
}

function closeAuthModal() {
  const modal = document.getElementById("authModal");
  if (modal) modal.classList.remove("open");
}

function showAuthMsg(text, type = "error") {
  const el = document.getElementById("authMsg");
  if (!el) return;
  el.textContent = text;
  el.className = "form-message " + type;
}

async function handleRegister(e) {
  e.preventDefault();
  const username = document.getElementById("regUsername").value.trim();
  const password = document.getElementById("regPassword").value;
  const passwordConfirm = document.getElementById("regPasswordConfirm").value;

  if (password !== passwordConfirm) {
    showAuthMsg("Şifreler birbiriyle eşleşmiyor.");
    return;
  }

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, passwordConfirm })
    });
    const data = await res.json();
    if (!res.ok) {
      showAuthMsg(data.error || "Kayıt işlemi başarısız oldu.");
      return;
    }
    showAuthMsg("Kayıt başarılı! Giriş yapılıyor...", "success");
    await checkSession();
    setTimeout(closeAuthModal, 700);
  } catch {
    showAuthMsg("API bağlantısı kurulamadı (Cloudflare Pages + D1 üzerinde çalışır).");
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) {
      showAuthMsg(data.error || "Giriş başarısız.");
      return;
    }
    await checkSession();
    closeAuthModal();
  } catch {
    showAuthMsg("API bağlantısı kurulamadı (Cloudflare Pages + D1 üzerinde çalışır).");
  }
}

async function handleLogout() {
  try {
    await fetch("/api/logout", { method: "POST" });
  } catch {}
  renderLoggedOut();
}

function renderLoggedOut() {
  const actions = document.getElementById("authActions");
  if (!actions) return;
  actions.innerHTML = `
    <button class="btn btn-ghost" onclick="openAuthModal('login')">Giriş Yap</button>
    <button class="btn btn-primary" onclick="openAuthModal('register')">Kayıt Ol</button>
  `;
}

function renderLoggedIn(user) {
  const actions = document.getElementById("authActions");
  if (!actions) return;
  actions.innerHTML = `
    <span class="user-pill">${escapeHtml(user.username)}</span>
    <button class="btn btn-ghost" onclick="handleLogout()">Çıkış</button>
  `;
}

async function checkSession() {
  try {
    const res = await fetch("/api/me");
    if (!res.ok) return renderLoggedOut();
    const data = await res.json();
    if (data && data.user) renderLoggedIn(data.user);
    else renderLoggedOut();
  } catch {
    // Statik önizlemede sessizce giriş yapılmamış durumunu göster
    renderLoggedOut();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderMemorial();
  renderNews();
  checkSession();

  const search = document.getElementById("memberSearch");
  if (search) {
    search.addEventListener("input", (e) => renderMemorial(e.target.value));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAuthModal();
      closeLightbox();
    }
  });
});
