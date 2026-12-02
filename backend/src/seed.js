import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

// Önce etkinlikleri ve kullanıcıları temizle (unique e-posta çakışmasın)
await connectDatabase();
await Event.deleteMany({});
await User.deleteMany({});

// Seed kullanıcısı: parolası rastgele, veritabanında hash olarak durur
const passwordHash = await bcrypt.hash(
  crypto.randomBytes(16).toString("hex"),
  10
);
const owner = await User.create({
  name: "Seed Kullanıcısı",
  email: "seed@kampus.local",
  passwordHash,
});

// Bütün örnek etkinliklerin sahibi seed kullanıcısı
const created = await Event.insertMany(
  seedEvents.map((e) => ({ ...e, owner: owner._id }))
);
console.log(`${created.length} etkinlik eklendi`);
await mongoose.disconnect();
