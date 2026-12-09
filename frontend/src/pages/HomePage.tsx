import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventList from "../components/events/EventList";

function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşan etkinlikler /events/upcoming'ten gelir
  useEffect(() => {
    let cancelled = false;
    getUpcomingEvents()
      .then((list) => {
        if (!cancelled) setEvents(list);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <h2 className="bolum-baslik">Yaklaşan 2 Etkinlik</h2>
      {loading ? (
        <p className="empty-msg">Yükleniyor...</p>
      ) : error ? (
        <p className="mesaj mesaj-hata" role="alert">{error}</p>
      ) : (
        <EventList events={events.slice(0, 2)} emptyText="Henüz etkinlik yok." />
      )}
      <Link className="buton" to="/events">Tüm etkinlikleri gör</Link>
    </>
  );
}

export default HomePage;
