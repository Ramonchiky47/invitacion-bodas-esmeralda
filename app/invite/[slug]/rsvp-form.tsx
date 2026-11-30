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
}: {
  slug: string;
  initialStatus: RsvpStatus;
  primaryColor: string;
}) {
  const [status, setStatus] = useState<RsvpStatus>(initialStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function respond(value: RsvpStatus) {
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

  return (
    <div className="flex flex-col items-center gap-4">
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
      {error && <p className="text-red-600 text-sm font-sans">{error}</p>}
      <p className="text-sm italic opacity-70">
        {status === "confirmado" && "¡Gracias por confirmar! Te esperamos."}
        {status === "no_asiste" && "Gracias por avisarnos, te extrañaremos."}
        {status === "pendiente" && "Puedes confirmar cuando gustes."}
      </p>
    </div>
  );
}
