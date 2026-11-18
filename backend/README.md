# Kampüs Etkinlikleri · Backend (REST API)

Node.js + Express + MongoDB (Mongoose) ile yazılmış, etkinlikleri JSON olarak veren sunucu. Veriler MongoDB'de kalıcı olarak tutulur; sunucu kapanıp açılınca POST ile eklenen kayıtlar durur.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içindeki MONGODB_URI değerini kendi veritabanınla değiştir
npm run seed           # veritabanını 6 örnek etkinlikle doldurur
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
  models/event-model.js  Event schema + model
  data/seed-events.js    6 örnek etkinlik
  seed.js                npm run seed: önce siler, sonra 6 kayıt ekler
  controllers/ routes/
  app.js server.js
```

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata |
|---|---|---|---|---|
| GET | `/health` | Sunucu ayakta mı | 200 | — |
| GET | `/events` | Listeyi getir (`?category=Atölye` isteğe bağlı) | 200 | — |
| GET | `/events/:id` | Tek etkinlik (MongoDB `_id`) | 200 | 404 |
| POST | `/events` | Yeni etkinlik | 201 | 400 |

**Bütün hatalar aynı biçimde:**

```json
{ "error": { "message": "Event not found" } }
```

**Schema kuralları:** `title` zorunlu, 3-100 karakter · `category` zorunlu, Seminer / Atölye / Söyleşi / Yarışma · `date` zorunlu · `capacity` ≥ 0 · `createdAt` / `updatedAt` otomatik.

## Testler

6 istek Postman collection olarak `requests/kampus-api.json` dosyasında.

| # | İstek | Beklenen |
|---|---|---|
| 1 | GET /health | 200 · ok + student |
| 2 | GET /events | 200 · 6 kayıt (seed sonrası) |
| 3 | GET /events/&lt;listeden bir _id&gt; | 200 |
| 4 | GET /events/yok | 404 · error |
| 5 | POST /events (tam body) | 201 · _id + createdAt |
| 6 | POST /events (sadece title) | 400 · error |
