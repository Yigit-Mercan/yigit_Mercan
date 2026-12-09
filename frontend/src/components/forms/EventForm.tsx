import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { EventFormData, EventFormErrors } from "../../types/campus-event";
import { categories } from "../../types/campus-event";
import { validateEvent } from "../../utils/validate-event";
import { getErrorMessage } from "../../api/client";

interface EventFormProps {
  initialData: EventFormData;
  submitText: string;
  onSubmit: (data: EventFormData) => Promise<void>;
}

function EventForm({ initialData, submitText, onSubmit }: EventFormProps) {
  const [data, setData] = useState<EventFormData>(initialData);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // Çift gönderimi önlemek için: state güncellenmeden gelen ikinci tıklamayı da yakalar
  const submittingRef = useRef(false);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setData({ ...data, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;

    const found = validateEvent(data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      await onSubmit(data);
    } catch (err) {
      // Hata olursa form yerinde kalır, yazılanlar silinmez, düğme yeniden açılır
      setSubmitError(getErrorMessage(err));
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form className="event-form" onSubmit={handleSubmit} noValidate>
      {submitError && (
        <p className="mesaj mesaj-hata" role="alert">{submitError}</p>
      )}

      <div className="form-group">
        <label htmlFor="title">Etkinlik Adı</label>
        <input id="title" name="title" type="text"
          placeholder="Örn. Kariyer Günleri 2026"
          value={data.title} onChange={handleChange}
          aria-invalid={errors.title ? true : undefined} />
        <span className="hata-metni">{errors.title}</span>
      </div>

      <div className="form-group">
        <label htmlFor="category">Kategori</label>
        <select id="category" name="category"
          value={data.category} onChange={handleChange}
          aria-invalid={errors.category ? true : undefined}>
          <option value="">Seçiniz</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <span className="hata-metni">{errors.category}</span>
      </div>

      <div className="form-group">
        <label htmlFor="date">Tarih</label>
        <input id="date" name="date" type="date"
          value={data.date} onChange={handleChange}
          aria-invalid={errors.date ? true : undefined} />
        <span className="hata-metni">{errors.date}</span>
      </div>

      <div className="form-group">
        <label htmlFor="time">Saat</label>
        <input id="time" name="time" type="time"
          value={data.time} onChange={handleChange}
          aria-invalid={errors.time ? true : undefined} />
        <span className="hata-metni">{errors.time}</span>
      </div>

      <div className="form-group">
        <label htmlFor="location">Yer</label>
        <input id="location" name="location" type="text"
          placeholder="Örn. A Blok Konferans Salonu"
          value={data.location} onChange={handleChange}
          aria-invalid={errors.location ? true : undefined} />
        <span className="hata-metni">{errors.location}</span>
      </div>

      <div className="form-group">
        <label htmlFor="capacity">Kontenjan</label>
        <input id="capacity" name="capacity" type="number"
          value={data.capacity} onChange={handleChange}
          aria-invalid={errors.capacity ? true : undefined} />
        <span className="hata-metni">{errors.capacity}</span>
      </div>

      <div className="form-group">
        <label htmlFor="description">Açıklama</label>
        <textarea id="description" name="description" rows={4}
          value={data.description} onChange={handleChange}
          aria-invalid={errors.description ? true : undefined} />
        <span className="hata-metni">{errors.description}</span>
      </div>

      <button type="submit" className="buton" disabled={submitting}>
        {submitting ? "Gönderiliyor..." : submitText}
      </button>
    </form>
  );
}

export default EventForm;
