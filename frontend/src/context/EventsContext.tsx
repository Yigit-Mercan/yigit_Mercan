import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { CampusEvent, EventFormData, EventPayload } from "../types/campus-event";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { inputDateToApi } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<void>;
  updateEvent: (id: string, data: EventFormData) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  refreshEvents: () => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir:
// kontenjan sayı, tarih GG-AA-YYYY. owner gönderilmez (backend token'dan belirler).
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as EventPayload["category"],
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    capacity: Number(data.capacity),
    description: data.description.trim(),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  // Başlangıç değeri sahte liste değil, boş dizi
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında liste API'den istenir ([] bağımlılık dizisi: tek sefer)
  useEffect(() => {
    let cancelled = false;
    eventService
      .getEvents()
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

  // Önce API, sonra state: listeye backend'in döndürdüğü kayıt eklenir (_id ve owner içinde)
  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toPayload(data));
    setEvents((prev) => [...prev, created]);
  }

  // Eski etkinlik, backend'in döndürdüğü yenisiyle değiştirilir
  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
  }

  // API başarılı olunca etkinlik listeden çıkarılır
  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  const refreshEvents = useCallback(async () => {
    try {
      const list = await eventService.getEvents();
      setEvents(list);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <EventsContext.Provider
      value={{ events, loading, error, addEvent, updateEvent, deleteEvent, refreshEvents }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("Provider yok");
  return value;
}
