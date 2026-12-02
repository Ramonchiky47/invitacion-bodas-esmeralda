"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Guest } from "@/lib/types";

export default function GuestEditForm({ guest }: { guest: Guest }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(guest.full_name);
  const [phone, setPhone] = useState(guest.phone ?? "");
  const [email, setEmail] = useState(guest.email ?? "");
  const [partySize, setPartySize] = useState(guest.party_size);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/admin/guests/${guest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName, phone, email, party_size: partySize }),
    });
    setLoading(false);
    if (res.ok) {
      router.push(guest.event_id ? `/admin?event=${guest.event_id}` : "/admin");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar");
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border border-neutral-200 rounded-md p-6 flex flex-col gap-3 max-w-md">
      <h2 className="font-display text-2xl text-emerald-mid">Editar invitado</h2>
      <input
        required
        placeholder="Nombre completo"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        className="border border-neutral-300 rounded px-3 py-2"
      />
      <input
        placeholder="Teléfono (opcional)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="border border-neutral-300 rounded px-3 py-2"
      />
      <input
        placeholder="Correo (opcional)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border border-neutral-300 rounded px-3 py-2"
      />
      <label className="text-sm text-neutral-500">
        Número de personas incluidas
        <input
          type="number"
          min={1}
          value={partySize}
          onChange={(e) => setPartySize(Number(e.target.value))}
          className="border border-neutral-300 rounded px-3 py-2 ml-3 w-20"
        />
      </label>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase disabled:opacity-50 self-start"
      >
        Guardar cambios
      </button>
    </form>
  );
}
