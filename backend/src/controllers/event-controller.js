import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// owner da değiştirilemez: sahibi token belirler
const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

function forbidden(res) {
  return res
    .status(403)
    .json({ error: { message: "You can only change your own events" } });
}

// ValidationError ve CastError (yanlış tarih vb.) -> 400
function badRequest(err, res) {
  if (err.name === "ValidationError" || err.name === "CastError") {
    res.status(400).json({ error: { message: err.message } });
    return true;
  }
  return false;
}

// owner bir ObjectId, req.user.id bir metin: aynı türe çevirip karşılaştır
function isOwner(event, userId) {
  return event.owner.toString() === String(userId);
}

// GET /events (?category=Atölye &search=git isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) {
      // ( * ? gibi işaretler aramayı bozmasın
      const guvenli = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" };
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming (bugün ve sonrası, en yakın önce)
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({
      date: 1,
      time: 1,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events (token ister; owner body'den değil token'dan gelir)
export async function createEvent(req, res, next) {
  try {
    // önce body, sonra owner: body'deki sahte owner ezilir
    const event = await Event.create({
      ...(req.body ?? {}),
      owner: req.user.id,
    });
    res.status(201).json(event);
  } catch (err) {
    if (badRequest(err, res)) return;
    next(err);
  }
}

// PATCH /events/:id (sadece sahibi; sadece gönderilen alanlar değişir)
export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    // önce bul: 404, sonra sahiplik: 403, sonra güncelle
    const existing = await Event.findById(req.params.id);
    if (!existing) return notFound(res);
    if (!isOwner(existing, req.user.id)) return forbidden(res);

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }
    const korunan = Object.keys(body).filter((k) =>
      KORUNAN_ALANLAR.includes(k)
    );
    if (korunan.length > 0) {
      return res.status(400).json({
        error: { message: `${korunan.join(", ")} cannot be changed` },
      });
    }
    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true, // schema kuralları burada da çalışsın
    });
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    if (badRequest(err, res)) return;
    next(err);
  }
}

// DELETE /events/:id (sadece sahibi; 204, gövde yok)
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    const existing = await Event.findById(req.params.id);
    if (!existing) return notFound(res); // ikinci silme de buraya
    if (!isOwner(existing, req.user.id)) return forbidden(res);

    await Event.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
