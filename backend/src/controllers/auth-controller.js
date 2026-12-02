import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user-model.js";

const isText = (v) => typeof v === "string" && v.trim() !== "";

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    if (!isText(name) || !isText(email) || !isText(password)) {
      return res.status(400).json({
        error: { message: "name, email and password are required" },
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        error: { message: "Password must be at least 6 characters" },
      });
    }
    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) {
      return res
        .status(409)
        .json({ error: { message: "Email is already registered" } });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: { message: "Email is already registered" } });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (!isText(email) || !isText(password)) {
      return res
        .status(400)
        .json({ error: { message: "email and password are required" } });
    }
    const invalid = () =>
      res
        .status(401)
        .json({ error: { message: "Invalid email or password" } });

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return invalid(); // kullanıcı yok ve parola yanlış: aynı yanıt

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return invalid();

    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me (auth middleware'inden sonra)
export async function me(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.user.id)) {
      return res.status(401).json({ error: { message: "Invalid token" } });
    }
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: { message: "User no longer exists" } });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}
