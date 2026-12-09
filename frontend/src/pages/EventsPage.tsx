import { useEffect, useState } from "react";
import type { CampusEvent, Category } from "../types/campus-event";
import { categories } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";

function EventsPage() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Arama ya da kategori değişince getEvents yeniden çağrılır; süzmeyi backend yapar
  useEffect(() => {
    let cancelled = false;
    getEvents({ search: searchText, category })
      .then((list) => {
        if (!cancelled) {
          setEvents(list);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setEvents([]);
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [searchText, category]);

  // Değer değişince yeni istek başlar: önce "Yükleniyor..." gösterilir
  function handleSearchChange(value: string) {
    setSearchText(value);
    setLoading(true);
  }

  function handleCategoryChange(value: string) {
    setCategory(value as Category | "");
    setLoading(true);
  }

  const filtering = searchText.trim() !== "" || category !== "";

  return (
    <>
      <h2 className="bolum-baslik">Tüm Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={categories}
        totalCount={events.length}
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
      />
      {loading ? (
        <p className="empty-msg">Yükleniyor...</p>
      ) : error ? (
        <p className="mesaj mesaj-hata" role="alert">{error}</p>
      ) : (
        <EventList
          events={events}
          emptyText={
            filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."
          }
        />
      )}
    </>
  );
}

export default EventsPage;
