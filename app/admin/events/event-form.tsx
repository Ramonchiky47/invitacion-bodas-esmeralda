"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { EventRecord, InvitationTemplate } from "@/lib/types";

export default function EventForm({ initial }: { initial?: EventRecord }) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [templates, setTemplates] = useState<InvitationTemplate[]>([]);
  const [name, setName] = useState(initial?.name ?? "");
  const [venueName, setVenueName] = useState(initial?.venue_name ?? "");
  const [venueAddress, setVenueAddress] = useState(initial?.venue_address ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [eventDate, setEventDate] = useState(initial?.event_date ?? "");
  const [eventTime, setEventTime] = useState(initial?.event_time ?? "");
  const [dressCode, setDressCode] = useState(initial?.dress_code ?? "");
  const [rsvpDeadline, setRsvpDeadline] = useState(initial?.rsvp_deadline ?? "");
  const [templateId, setTemplateId] = useState(initial?.template_id ?? "");
  const [coverPhotoUrl, setCoverPhotoUrl] = useState(initial?.cover_photo_url ?? "");
  const [invitationMessage, setInvitationMessage] = useState(initial?.invitation_message ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/templates")
      .then((res) => res.json())
      .then((data) => setTemplates(data.templates ?? []));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      name,
      venue_name: venueName,
      venue_address: venueAddress,
      city,
      event_date: eventDate || null,
      event_time: eventTime || null,
      dress_code: dressCode,
      rsvp_deadline: rsvpDeadline || null,
      template_id: templateId || null,
      invitation_message: invitationMessage,
    };

    const res = await fetch(isEdit ? `/api/admin/events/${initial!.id}` : "/api/admin/events", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);
    if (res.ok) {
      const { event } = await res.json();
      router.push(`/admin/events`);
      router.refresh();
      if (!isEdit) router.push(`/admin?event=${event.id}`);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar el evento");
    }
  }

  async function uploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    if (!initial) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("photo", file);
    const res = await fetch(`/api/admin/events/${initial.id}/photo`, { method: "POST", body: formData });
    setUploading(false);
    if (res.ok) {
      const { event } = await res.json();
      setCoverPhotoUrl(event.cover_photo_url);
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border border-neutral-200 rounded-md p-6 flex flex-col gap-3 max-w-2xl">
      <h2 className="font-display text-2xl text-emerald-mid">{isEdit ? "Editar evento" : "Nuevo evento"}</h2>

      <input
        required
        placeholder="Nombre del evento (ej. 55 Aniversario · Bodas de Esmeralda)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="border border-neutral-300 rounded px-3 py-2"
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          placeholder="Lugar (nombre del salón/recinto)"
          value={venueName}
          onChange={(e) => setVenueName(e.target.value)}
          className="border border-neutral-300 rounded px-3 py-2"
        />
        <input
          placeholder="Ciudad (para el clima)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border border-neutral-300 rounded px-3 py-2"
        />
      </div>
      <input
        placeholder="Dirección completa del lugar"
        value={venueAddress}
        onChange={(e) => setVenueAddress(e.target.value)}
        className="border border-neutral-300 rounded px-3 py-2"
      />
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm text-neutral-500 flex flex-col gap-1">
          Fecha del evento
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="border border-neutral-300 rounded px-3 py-2"
          />
        </label>
        <label className="text-sm text-neutral-500 flex flex-col gap-1">
          Hora
          <input
            type="time"
            value={eventTime}
            onChange={(e) => setEventTime(e.target.value)}
            className="border border-neutral-300 rounded px-3 py-2"
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input
          placeholder="Código de vestimenta (opcional)"
          value={dressCode}
          onChange={(e) => setDressCode(e.target.value)}
          className="border border-neutral-300 rounded px-3 py-2"
        />
        <label className="text-sm text-neutral-500 flex flex-col gap-1">
          Fecha límite de confirmación
          <input
            type="date"
            value={rsvpDeadline}
            onChange={(e) => setRsvpDeadline(e.target.value)}
            className="border border-neutral-300 rounded px-3 py-2"
          />
        </label>
      </div>

      <label className="text-sm text-neutral-500 flex flex-col gap-1">
        Mensaje para enviar (WhatsApp/correo) — el link se agrega automáticamente al final
        <textarea
          value={invitationMessage}
          onChange={(e) => setInvitationMessage(e.target.value)}
          rows={6}
          placeholder="Con mucho cariño te invitamos a..."
          className="border border-neutral-300 rounded px-3 py-2 font-sans text-sm"
        />
      </label>

      <div>
        <p className="text-sm text-neutral-500 mb-2">Plantilla de invitación</p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTemplateId(t.id)}
              title={t.name}
              className={`rounded border p-2 text-left ${
                templateId === t.id ? "border-emerald-mid ring-1 ring-emerald-mid" : "border-neutral-200"
              }`}
              style={{ backgroundColor: t.bg_color }}
            >
              <div className="h-6 rounded mb-1" style={{ backgroundColor: t.primary_color }} />
              <div className="h-2 rounded mb-1 w-2/3" style={{ backgroundColor: t.accent_color }} />
              <p className="text-[10px] leading-tight" style={{ color: t.text_color }}>
                {t.name}
              </p>
            </button>
          ))}
        </div>
      </div>

      {isEdit && (
        <div className="flex items-center gap-4 flex-wrap">
          <label className="text-sm text-neutral-500">
            Fotografía
            <input type="file" accept="image/*" onChange={uploadPhoto} className="block mt-1 text-xs" />
          </label>
          {uploading && <span className="text-xs text-neutral-400">Subiendo...</span>}
          {coverPhotoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverPhotoUrl} alt="Fotografía del evento" className="h-14 w-14 object-cover rounded" />
          )}
          <a
            href={`/admin/events/${initial!.id}/preview`}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-mid underline text-sm ml-auto"
          >
            Ver vista previa →
          </a>
        </div>
      )}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase disabled:opacity-50 self-start"
      >
        {isEdit ? "Guardar cambios" : "Crear evento"}
      </button>
    </form>
  );
}
