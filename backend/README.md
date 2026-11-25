# Kampüs Etkinlikleri · Backend (REST API)

Node.js + Express + MongoDB (Mongoose) ile yazılmış, etkinlikleri JSON olarak veren sunucu. Veriler MongoDB'de kalıcıdır. Tam CRUD: listeleme, arama, filtreleme, güncelleme (PATCH) ve silme (DELETE).

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içindeki MONGODB_URI değerini kendi veritabanınla değiştir
npm run seed           # veritabanını 6 örnek etkinlikle doldurur (2'si geçmiş tarihli)
npm run dev
```

Sunucu: http://localhost:3000/events · http://localhost:3000/health

## Ortam değişkenleri

| Değişken | Açıklama | Örnek |
|---|---|---|
| `PORT` | Sunucunun dinlediği port | `3000` |
| `MONGODB_URI` | MongoDB bağlantı adresi (sonunda veritabanı adı) | `mongodb://127.0.0.1:27017/kampus` |

> Gerçek Atlas adresi ve şifre sadece `.env` dosyasına yazılır; `.env` repoya girmez.

## Klasör yapısı

```
src/
  config/database.js     MongoDB bağlantısı (connectDatabase)
  models/event-model.js  Event schema + model (date: Date, GG-AA-YYYY)
  utils/date.js          parseDate, formatDate, todayStart
  data/seed-events.js    6 örnek etkinlik (2'si geçmiş)
  seed.js                npm run seed: önce siler, sonra 6 kayıt ekler
  controllers/ routes/
  app.js server.js
requests/
  kampus-api.json        Postman collection (18 istek, 45 test)
  run-results.json       Collection Runner / newman sonucu
```

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| GET | `/events` | Liste (`?search=` başlıkta ara, `?category=` filtre; ikisi birden olur) | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik | 201 | 400 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları güncelle | 200 · güncel kayıt | 400, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil | 204 · gövde yok | 404 | çalışıyor |

**Status code'lar:** 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 404 bulunamadı

**Bütün hatalar aynı biçimde:**

```json
{ "error": { "message": "Event not found" } }
```

Geçersiz ya da olmayan id her yerde **404**. Tarih her yerde **`GG-AA-YYYY`** (örn. `15-10-2026`); `2026-12-20` gibi biçimler 400 döner.

**Schema kuralları:** `title` zorunlu, 3-100 karakter, boşlukları kırpılır · `category` zorunlu, Seminer / Atölye / Söyleşi / Yarışma · `date` zorunlu · `capacity` ≥ 0 · `createdAt` / `updatedAt` otomatik.

**PATCH kuralları:** boş body 400 · `_id`, `createdAt`, `updatedAt`, `__v` değiştirilemez (400) · schema kuralları güncellemede de çalışır (`runValidators`).

**Route sırası:** `/upcoming` route'u `/:id`'den önce tanımlıdır; aksi halde "upcoming" bir id sanılırdı.

## Testler

Postman collection `requests/kampus-api.json` dosyasında (18 istek, 45 test). Önce `npm run seed`, sonra `npm run dev`, ardından:

```bash
newman run requests/kampus-api.json
```

Beklenen: 18 istek, 45 test, 0 hata. Sonuç `requests/run-results.json` dosyasındadır.
