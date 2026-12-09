# Kampüs Etkinlikleri · Backend (REST API)

Node.js + Express + MongoDB (Mongoose) ile yazılmış, etkinlikleri JSON olarak veren sunucu. Tam CRUD, arama, kullanıcı kaydı, giriş (JWT) ve etkinlik sahipliği vardır.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içinde MONGODB_URI, JWT_SECRET ve CORS_ORIGIN değerlerini doldur
npm run seed           # 6 etkinlik + seed kullanıcısı
npm run dev
```

Sunucu: http://localhost:3000/events · http://localhost:3000/health

## Ortam değişkenleri

| Değişken | Açıklama | Örnek |
|---|---|---|
| `PORT` | Sunucunun dinlediği port | `3000` |
| `MONGODB_URI` | MongoDB bağlantı adresi (sonunda veritabanı adı) | `mongodb://127.0.0.1:27017/kampus` |
| `JWT_SECRET` | Token'ları imzalayan gizli anahtar (uzun, rastgele). Yoksa sunucu açılmaz | — |
| `JWT_EXPIRES_IN` | Token geçerlilik süresi | `1h` |
| `CORS_ORIGIN` | CORS izni verilen frontend adresi | `http://localhost:5173` |

Rastgele secret üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> `.env` repoya girmez; gerçek Atlas adresi ve `JWT_SECRET` sadece orada durur. Kodda yedek secret yoktur.

## Klasör yapısı

```
src/
  config/database.js            MongoDB bağlantısı
  middleware/auth.js            Bearer token doğrulama (jwt.verify)
  models/user-model.js          User: name, email (unique), passwordHash
  models/event-model.js         Event + owner (User referansı)
  controllers/auth-controller.js  register, login, me
  controllers/event-controller.js sahiplik kontrolü (403)
  routes/auth-routes.js  routes/event-routes.js
  utils/date.js  data/seed-events.js  seed.js  app.js  server.js
requests/
  kampus-api.json               Newman/Postman collection (35 istek, 67 test)
  run-results.json              newman sonucu
```

## REST sözleşmesi

| Method | Endpoint | Token | Başarılı | Hata |
|---|---|---|---|---|
| POST | `/auth/register` | — | 201 | 400, 409 |
| POST | `/auth/login` | — | 200 `{ token, user }` | 400, 401 |
| GET | `/auth/me` | gerekli | 200 | 401 |
| GET | `/health` | — | 200 | — |
| GET | `/events` (`?search=` `?category=`) | — | 200 | — |
| GET | `/events/upcoming` | — | 200 | — |
| GET | `/events/:id` | — | 200 | 404 |
| POST | `/events` | gerekli | 201 | 400, 401 |
| PATCH | `/events/:id` | gerekli, sadece sahibi | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | gerekli, sadece sahibi | 204 | 401, 403, 404 |

Token `Authorization: Bearer <token>` başlığıyla gönderilir.

**Kayıt:** `{ "name", "email", "password" }`. Eksik alan 400, parola 6 karakterden kısa 400, aynı e-posta (büyük/küçük harf fark etmez) 409. Parola veritabanında bcrypt hash olarak (`passwordHash`) durur; hiçbir yanıtta görünmez.

**Giriş:** olmayan e-posta ve yanlış parola aynı yanıtı verir (401, `Invalid email or password`).

**401 mi, 403 mü?** 401: token yok, bozuk, `Bearer` öneksiz, başka secret'la imzalı veya süresi dolmuş. 403: token geçerli ama etkinlik başkasının.

**Sahiplik:** `owner` body'den değil token'dan gelir; body'deki `owner` yok sayılır. PATCH ile `owner` değiştirilemez (400).

**Bütün hatalar aynı biçimde:**

```json
{ "error": { "message": "Event not found" } }
```

## Testler

Önce `npm run seed`, sonra `npm run dev`, ardından:

```bash
newman run requests/kampus-api.json
```

Beklenen: 35 istek, 67 test, 0 hata. İki kullanıcı (A, B) kaydedilir, giriş yapılır ve sahiplik senaryoları (401, 403, 200, 204) sırayla denenir.
