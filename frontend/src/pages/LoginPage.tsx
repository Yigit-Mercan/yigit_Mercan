import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getStatus } from "../api/client";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Önce vizedeki alan kontrolleri
    const found: { email?: string; password?: string } = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    // 2. Geçtiyse context'teki login çağrılır
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      // Form temizlenmez, sayfa değişmez; mesaj formun üstünde görünür
      setFormError(
        getStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err)
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Giriş Yap</h2>

      <form className="event-form" onSubmit={handleSubmit} noValidate>
        {formError && <p className="mesaj mesaj-hata" role="alert">{formError}</p>}

        <div className="form-group">
          <label htmlFor="email">E-posta</label>
          <input id="email" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined} />
          <span className="hata-metni">{errors.email}</span>
        </div>

        <div className="form-group">
          <label htmlFor="password">Şifre</label>
          <input id="password" type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined} />
          <span className="hata-metni">{errors.password}</span>
        </div>

        <button type="submit" className="buton" disabled={submitting}>
          {submitting ? "Giriş yapılıyor..." : "Giriş yap"}
        </button>
      </form>

      <p className="alt-linkler">
        <Link to="/forgot-password">Şifremi unuttum</Link>
        <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
      </p>
    </>
  );
}

export default LoginPage;
