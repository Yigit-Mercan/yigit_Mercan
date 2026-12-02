import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Authorization: Bearer <token> başlığını doğrular, req.user = { id } koyar
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Authentication required");
  }
  const token = header.slice("Bearer ".length).trim();
  try {
    // decode değil verify: imzayı ve süreyi kontrol eder
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!payload.sub) return unauthorized(res, "Invalid token");
    req.user = { id: String(payload.sub) };
    next();
  } catch (err) {
    return unauthorized(res, "Invalid or expired token");
  }
}
