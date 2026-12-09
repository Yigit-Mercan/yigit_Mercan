# Kampüs Etkinlikleri · Frontend

React + TypeScript + Vite + Axios arayüzü. Tüm veriler `backend/` REST API'sinden alınır; sahte veri kullanılmaz.

## Kurulum

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içinde VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

## Ortam Değişkenleri (`.env`)

| Değişken | Açıklama | Örnek |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Backend REST API temel adresi | `http://localhost:3000` |

## Route Listesi

| Adres            | Sayfa              |
| ---------------- | ------------------ |
| /                | HomePage           |
| /events          | EventsPage         |
| /events/:id      | EventDetailPage    |
| /login           | LoginPage          |
| /register        | RegisterPage       |
| /forgot-password | ForgotPasswordPage |
| /admin           | AdminPage          |
| /admin/new       | AddEventPage       |
| /admin/:id/edit  | EditEventPage      |
| \*               | NotFoundPage       |
