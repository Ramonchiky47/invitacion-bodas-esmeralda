"use client";

import { useState } from "react";
import type { RsvpStatus } from "@/lib/types";

const OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: "confirmado", label: "Asistiré" },
  { value: "no_asiste", label: "No asistiré" },
  { value: "pendiente", label: "Estoy pendiente" },
];

export default function RsvpForm({
  slug,
  initialStatus,
  primaryColor,
  preview,
}: {
  slug: string;
  initialStatus: RsvpStatus;
  primaryColor: string;
  preview?: boolean;
}) {
  const [status, setStatus] = useState<RsvpStatus>(initialStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNoteField, setShowNoteField] = useState(false);
  const [note, setNote] = useState("");
  const [noteSent, setNoteSent] = useState(false);
  const [sendingNote, setSendingNote] = useState(false);

  const locked = status === "confirmado" || status === "no_asiste";

  async function respond(value: RsvpStatus) {
    if (preview) {
      setStatus(value);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, status: value }),
      });
      if (!res.ok) throw new Error("No se pudo guardar tu respuesta");
      setStatus(value);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setSaving(false);
    }
  }

  async function sendNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    if (preview) {
      setNoteSent(true);
      setNote("");
      setShowNoteField(false);
      return;
    }
    setSendingNote(true);
    setError(null);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, note: note.trim() }),
      });
      if (!res.ok) throw new Error("No se pudo enviar tu mensaje");
      setNoteSent(true);
      setNote("");
      setShowNoteField(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setSendingNote(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {!locked && (
        <div className="flex flex-wrap justify-center gap-3">
          {OPTIONS.map((opt) => {
            const active = status === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={saving}
                onClick={() => respond(opt.value)}
                className="font-sans text-sm tracking-widest uppercase px-5 py-3 rounded-full border transition disabled:opacity-50"
                style={{
                  backgroundColor: active ? primaryColor : "transparent",
                  color: active ? "#FBF7EE" : primaryColor,
                  borderColor: primaryColor,
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="text-red-600 text-sm font-sans">{error}</p>}

      <p className="text-sm italic opacity-70">
        {status === "confirmado" && "¡Gracias por confirmar! Te esperamos."}
        {status === "no_asiste" && "Gracias por avisarnos, te extrañaremos."}
        {status === "pendiente" && "Puedes confirmar cuando gustes."}
      </p>

      {locked && !showNoteField && !noteSent && (
        <button
          type="button"
          onClick={() => setShowNoteField(true)}
          className="font-sans text-xs tracking-widest uppercase underline opacity-70"
          style={{ color: primaryColor }}
        >
          Notas (si necesitas contactarnos)
        </button>
      )}

      {locked && showNoteField && (
        <form onSubmit={sendNote} className="w-full flex flex-col items-center gap-3">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder="Escribe aquí cualquier cosa que necesites decirnos..."
            className="w-full max-w-md border rounded px-3 py-2 font-sans text-sm"
            style={{ borderColor: `${primaryColor}55` }}
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={sendingNote || !note.trim()}
              className="font-sans text-xs tracking-widest uppercase px-4 py-2 rounded-full disabled:opacity-50"
              style={{ backgroundColor: primaryColor, color: "#FBF7EE" }}
            >
              Enviar
            </button>
            <button
              type="button"
              onClick={() => setShowNoteField(false)}
              className="font-sans text-xs tracking-widest uppercase px-4 py-2 opacity-60"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {noteSent && <p className="text-sm italic opacity-70">Tu mensaje fue enviado, gracias.</p>}
    </div>
  );
}
