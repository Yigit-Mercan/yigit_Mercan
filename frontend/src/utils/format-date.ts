// API tarihi "15-10-2026" (GG-AA-YYYY) verir ve öyle bekler.
// <input type="date"> ise "2026-10-15" (YYYY-AA-GG) ister.

const API_DATE = /^(\d{2})-(\d{2})-(\d{4})$/;
const INPUT_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

// API -> tarih kutusu: "15-10-2026" -> "2026-10-15"
export function apiDateToInput(apiDate: string): string {
  const m = API_DATE.exec(apiDate);
  if (!m) return "";
  const [, gun, ay, yil] = m;
  return `${yil}-${ay}-${gun}`;
}

// tarih kutusu -> API: "2026-10-15" -> "15-10-2026"
export function inputDateToApi(inputDate: string): string {
  const m = INPUT_DATE.exec(inputDate);
  if (!m) return inputDate;
  const [, yil, ay, gun] = m;
  return `${gun}-${ay}-${yil}`;
}

// Ekranda gösterim: "15-10-2026" -> "15 Ekim 2026"
export function formatDate(apiDate: string): string {
  const m = API_DATE.exec(apiDate);
  if (!m) return apiDate;
  const [, gun, ay, yil] = m.map(Number);
  const d = new Date(yil, ay - 1, gun);
  if (isNaN(d.getTime())) return apiDate;
  return d.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
