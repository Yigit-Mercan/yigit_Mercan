import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import EventDetail from "../components/events/EventDetail";

// Sonuç hangi id için geldiyse onunla birlikte tutulur: id değişince eski sonuç geçersizdir
interface Result {
  id: string;
  event?: CampusEvent;
  error?: string;
}

function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState<Result | null>(null);

  // Detay listeden bulunmaz; id ile API'den istenir (id değişince yeniden)
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getEventById(id)
      .then((event) => {
        if (!cancelled) setResult({ id, event });
      })
      .catch((err) => {
        if (!cancelled) setResult({ id, error: getErrorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id) return <p className="mesaj mesaj-hata" role="alert">Kayıt bulunamadı.</p>;
  // Bu id için henüz yanıt gelmedi
  if (result === null || result.id !== id) {
    return <p className="empty-msg">Yükleniyor...</p>;
  }
  if (result.error) {
    return <p className="mesaj mesaj-hata" role="alert">{result.error}</p>;
  }
  const event = result.event;
  if (!event) return null;

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      <EventDetail event={event} canEdit={user !== null && user._id === event.owner} />
    </>
  );
}

export default EventDetailPage;
