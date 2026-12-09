import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { register } from "../api/auth-service";
import { getErrorMessage, getStatus } from "../api/client";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Alan kontrolleri
    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad Soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== "" && password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      // 2. Kayıt, 3. başarılıysa aynı bilgilerle giriş
      await register({ name: name.trim(), email: email.trim(), password });
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      setFormError(
        getStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err)
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Kayıt Ol</h2>

      <form className="event-form" onSubmit={handleSubmit} noValidate>
        {formError && <p className="mesaj mesaj-hata" role="alert">{formError}</p>}

        <div className="form-group">
          <label htmlFor="name">Ad Soyad</label>
          <input id="name" type="text" value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined} />
          <span className="hata-metni">{errors.name}</span>
        </div>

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

        <div className="form-group">
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input id="password2" type="password" value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            aria-invalid={errors.password2 ? true : undefined} />
          <span className="hata-metni">{errors.password2}</span>
        </div>

        <button type="submit" className="buton" disabled={submitting}>
          {submitting ? "Kayıt yapılıyor..." : "Kayıt ol"}
        </button>
      </form>

      <p className="alt-linkler">
        <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
      </p>
    </>
  );
}

export default RegisterPage;
