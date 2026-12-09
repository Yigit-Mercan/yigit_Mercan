import { api } from "./client";
import type { CampusEvent, EventPayload, EventQuery } from "../types/campus-event";

// Liste: arama ve kategori API'ye parametre olarak gider (süzmeyi backend yapar)
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: Record<string, string> = {};
  if (query.search && query.search.trim() !== "") params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const res = await api.get<CampusEvent[]>("/events", { params });
  return res.data;
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await api.get<CampusEvent[]>("/events/upcoming");
  return res.data;
}

export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await api.get<CampusEvent>(`/events/${encodeURIComponent(id)}`);
  return res.data;
}

export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const res = await api.post<CampusEvent>("/events", payload);
  return res.data;
}

export async function updateEvent(
  id: string,
  payload: Partial<EventPayload>
): Promise<CampusEvent> {
  const res = await api.patch<CampusEvent>(`/events/${encodeURIComponent(id)}`, payload);
  return res.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${encodeURIComponent(id)}`);
}
