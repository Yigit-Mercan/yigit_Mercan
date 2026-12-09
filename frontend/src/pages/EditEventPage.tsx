import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";

// Sonuç hangi id için geldiyse onunla birlikte tutulur
interface Result {
  id: string;
  event?: CampusEvent;
  error?: string;
}

function EditEventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();
  const [result, setResult] = useState<Result | null>(null);

  // Adres elle yazılarak da açılabilir: etkinliği kendi isteğiyle alır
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
  if (result === null || result.id !== id) {
    return <p className="empty-msg">Yükleniyor...</p>;
  }
  if (result.error) {
    return <p className="mesaj mesaj-hata" role="alert">{result.error}</p>;
  }
  const event = result.event;
  if (!event) return null;

  // Sahibi değilse form yerine mesaj gösterilir
  if (user === null || event.owner !== user._id) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
        <p className="mesaj mesaj-hata" role="alert">Bu etkinlik size ait değil.</p>
        <Link className="buton buton-ikinci" to="/admin">← Yönetime dön</Link>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        initialData={{
          title: event.title,
          category: event.category,
          date: apiDateToInput(event.date), // tarih kutusu YYYY-AA-GG ister
          time: event.time,
          location: event.location,
          capacity: String(event.capacity),
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
