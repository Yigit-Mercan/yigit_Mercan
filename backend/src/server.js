import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

// Secret yoksa sunucu hiç açılmaz (koda yedek değer yazılmaz)
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET tanımlı değil (.env dosyasına ekleyin)");
  process.exit(1);
}

// Önce veritabanı, sonra sunucu
try {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
