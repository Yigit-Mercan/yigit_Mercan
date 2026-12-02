import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from "../controllers/event-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// GET'ler herkese açık
router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents); // /:id'den önce
router.get("/:id", getEventById);

// Yazma işlemleri token ister
router.post("/", auth, createEvent);
router.patch("/:id", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;
