import axios from "axios";

// Adres yalnızca .env'den (VITE_API_BASE_URL) gelir; kodda sabit adres yok
export const TOKEN_KEY = "token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istekten hemen önce: token varsa Authorization başlığına ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface ApiErrorBody {
  error?: { message?: string };
}

// Hatadan HTTP durum kodunu okur (yanıt hiç yoksa undefined)
export function getStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir
export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.";
  }
  if (!error.response) return "Sunucuya ulaşılamadı.";
  const { status, data } = error.response;
  if (status === 401) return "Giriş yapmalısınız.";
  if (status === 403) return "Bu etkinlik size ait değil.";
  if (status === 404) return "Kayıt bulunamadı.";
  const body = data as ApiErrorBody | undefined;
  return body?.error?.message ?? "Beklenmeyen bir hata oluştu.";
}
