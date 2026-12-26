# TifilayCraft Web Sitesi — Cloudflare Pages & D1 Kurulum Rehberi

## 1. D1 Veritabanını Oluştur
1. Cloudflare Dashboard → **Workers & Pages** → **D1 SQL Database** bölümüne gir.
2. `tifilaycraft-db` adında yeni bir veritabanı oluştur.
3. Oluşan **Database ID** değerini `wrangler.toml` dosyasındaki `BURAYA_CLOUDFLARE_D1_ID_GELECEK` yerine yapıştır.
4. `schema.sql` dosyasının içeriğini D1 Console'da çalıştır (veya terminalden: `npx wrangler d1 execute tifilaycraft-db --file=./schema.sql`).

## 2. Cloudflare Pages Projesini Yayınla
1. Bu klasörü bir GitHub reposuna yükle.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Build ayarlarında:
   - **Framework preset:** None
   - **Build command:** (boş bırak)
   - **Build output directory:** `public`
4. Proje oluştuktan sonra **Settings → Functions → D1 database bindings** kısmına gir:
   - **Variable name:** `DB`
   - **D1 database:** `tifilaycraft-db`
5. Kaydedip yeniden deploy et.

## 3. Haftalık Gazete Ekleme
1. Gazete görselini `public/assets/news/` klasörüne at (örn: `sayi-01.jpg`).
2. `public/data/news.js` içindeki listeye bir satır ekle.

## 4. Anma Köşesi TikTok Linkleri ve Profil Fotoğrafları
1. Fotoğrafları `public/assets/avatars/` klasörüne koy.
2. `public/data/memorial.js` dosyasındaki ilgili kişinin `"avatar"` ve `"tiktok"` alanlarını güncelle.

## 5. Sunucu Açıldığında "KAPALI" Yazısını Değiştirme
`public/index.html` içindeki `<div class="neon-status">` bloğunu düzenleyerek sunucu IP'sini veya "AÇIK" rozetini kolayca koyabilirsin.
