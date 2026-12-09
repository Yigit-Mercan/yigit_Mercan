export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

// Backend'in kabul ettiği kategoriler (enum ile aynı)
export const categories: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

// API'den gelen etkinlik: kimlik _id, tarih GG-AA-YYYY, owner kullanıcının _id'si
export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  date: string;
  time: string;
  location: string;
  description: string;
  capacity: number;
  owner: string;
  createdAt?: string;
  updatedAt?: string;
}

// API'ye gönderilen gövde: _id ve owner yok (owner'ı backend token'dan belirler)
export interface EventPayload {
  title: string;
  category: Category;
  date: string; // GG-AA-YYYY
  time: string;
  location: string;
  capacity: number;
  description: string;
}

// Aramada API'ye parametre olarak giden değerler
export interface EventQuery {
  search?: string;
  category?: Category | "";
}

// Form verisi: tarih kutudan YYYY-AA-GG gelir, capacity metindir, category boş olabilir
export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;

// Backend'in döndürdüğü kullanıcı
export interface User {
  _id: string;
  name: string;
  email: string;
}
