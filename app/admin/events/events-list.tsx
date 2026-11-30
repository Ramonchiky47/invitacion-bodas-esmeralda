"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { EventRecord, InvitationTemplate } from "@/lib/types";
import { formatDateLabel } from "@/lib/format";

export default function EventsList({
  events: initialEvents,
  templates,
}: {
  events: EventRecord[];
  templates: InvitationTemplate[];
}) {
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);

  function templateName(templateId: string | null) {
    return templates.find((t) => t.id === templateId)?.name ?? "Sin plantilla";
  }

  async function cloneEvent(event: EventRecord) {
    const res = await fetch(`/api/admin/events/${event.id}/clone`, { method: "POST" });
    if (res.ok) {
      const { event: created } = await res.json();
      setEvents((prev) => [created, ...prev]);
    }
  }

  async function deleteEvent(event: EventRecord) {
    if (!confirm(`¿Eliminar el evento "${event.name}"? Esto fallará si todavía tiene invitados.`)) return;
    const res = await fetch(`/api/admin/events/${event.id}`, { method: "DELETE" });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== event.id));
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "No se pudo eliminar");
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {events.map((event) => (
        <div key={event.id} className="bg-white border border-neutral-200 rounded-md p-5 flex flex-col gap-2">
          {event.cover_photo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.cover_photo_url} alt={event.name} className="w-full h-32 object-cover rounded" />
          )}
          <h3 className="font-display text-xl text-emerald-mid">{event.name}</h3>
          <p className="text-sm text-neutral-500">{event.venue_name}</p>
          <p className="text-xs text-neutral-400">{event.event_date ? formatDateLabel(event.event_date) : "Sin fecha"}</p>
          <p className="text-xs text-gold">{templateName(event.template_id)}</p>

          <div className="flex flex-wrap gap-3 mt-2 text-sm">
            <button onClick={() => router.push(`/admin?event=${event.id}`)} className="text-emerald-mid underline">
              Ver invitados
            </button>
            <button onClick={() => router.push(`/admin/events/${event.id}/edit`)} className="text-emerald-mid underline">
              Editar
            </button>
            <a
              href={`/admin/events/${event.id}/preview`}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-mid underline"
            >
              Vista previa
            </a>
            <button onClick={() => cloneEvent(event)} className="text-emerald-mid underline">
              Clonar
            </button>
            <button onClick={() => deleteEvent(event)} className="text-red-500 underline">
              Eliminar
            </button>
          </div>
        </div>
      ))}
      {events.length === 0 && <p className="text-neutral-400">Todavía no hay eventos. Crea el primero.</p>}
    </div>
  );
}
