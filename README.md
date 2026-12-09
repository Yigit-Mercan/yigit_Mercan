# Kampüs Etkinlikleri

Aynı repoda iki uygulama:

| Klasör | Ne | Adres |
|---|---|---|
| `frontend/` | React + Vite + Axios arayüzü (Sprint 11 · Backend'e bağlı) | http://localhost:5173 |
| `backend/` | Node + Express + MongoDB + JWT REST API (Sprint 11 · CORS kısıtlı) | http://localhost:3000/events · http://localhost:3000/health |

---

## Backend · Express + MongoDB + JWT (`backend/`)

Detaylı doküman: [backend/README.md](backend/README.md)

### Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içinde MONGODB_URI, JWT_SECRET ve CORS_ORIGIN değerlerini doldur
npm run seed
npm run dev
```

### Ortam Değişkenleri (`.env`)

| Değişken | Açıklama | Örnek |
|---|---|---|
| `PORT` | Sunucunun dinlediği port | `3000` |
| `MONGODB_URI` | MongoDB bağlantı adresi (sonunda veritabanı adı) | `mongodb://127.0.0.1:27017/kampus` |
| `JWT_SECRET` | Token'ları imzalayan gizli anahtar (uzun, rastgele) | — |
| `JWT_EXPIRES_IN` | Token geçerlilik süresi | `1h` |
| `CORS_ORIGIN` | Backend'e istek atabilecek frontend adresi | `http://localhost:5173` |

### REST Sözleşmesi

| Method | Endpoint | Token | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| POST | `/auth/register` | — | `201` | `400`, `409` | çalışıyor |
| POST | `/auth/login` | — | `200` `{ token, user }` | `400`, `401` | çalışıyor |
| GET | `/auth/me` | gerekli | `200` | `401` | çalışıyor |
| GET | `/health` | — | `200` (`student: "2416501053"`) | — | çalışıyor |
| GET | `/events` (`?search=` `?category=`) | — | `200` | — | çalışıyor |
| GET | `/events/upcoming` | — | `200` | — | çalışıyor |
| GET | `/events/:id` | — | `200` | `404` | çalışıyor |
| POST | `/events` | gerekli | `201` | `400`, `401` | çalışıyor |
| PATCH | `/events/:id` | gerekli, sadece sahibi | `200` | `400`, `401`, `403`, `404` | çalışıyor |
| DELETE | `/events/:id` | gerekli, sadece sahibi | `204` | `401`, `403`, `404` | çalışıyor |

**Status code'lar:** `200` tamam · `201` oluşturuldu · `204` içerik yok · `400` eksik/yanlış veri · `401` kimlik doğrulama gerekli/geçersiz · `403` yetkisiz (başkasının kaydı) · `404` bulunamadı · `409` çakışma (aynı e-posta)

**Bütün hatalar aynı biçimde:**

```json
{ "error": { "message": "Event not found" } }
```

### Newman / Postman Testleri ([backend/requests/kampus-api.json](backend/requests/kampus-api.json))

```bash
cd backend
newman run requests/kampus-api.json
```

35 istek, 67 test (kayıt, giriş, JWT doğrulama, sahiplik ve tüm etkinlik uç noktaları).

---

## Frontend (`frontend/`)

React + TypeScript + Vite arayüzü. Tüm API istekleri tek bir ortak Axios istemcisinden (`src/api/client.ts`) gider; API adresi `VITE_API_BASE_URL` ortam değişkeninden okunur.

```bash
cd frontend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içinde VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

Detaylar ve route listesi: [frontend/README.md](frontend/README.md)
