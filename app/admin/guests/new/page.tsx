"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewGuestPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [bulk, setBulk] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function addOne(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/guests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName, phone, email, party_size: partySize }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo agregar al invitado");
    }
  }

  async function addBulk(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const guestsInput = bulk
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, ph, mail, size] = line.split(",").map((p) => p?.trim());
        return { full_name: name, phone: ph || undefined, email: mail || undefined, party_size: size ? Number(size) : 1 };
      });

    const res = await fetch("/api/admin/guests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guests: guestsInput }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo agregar a los invitados");
    }
  }

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-2xl mx-auto flex flex-col gap-10">
        <a href="/admin" className="text-emerald-mid text-sm underline">
          ← Volver al panel
        </a>

        <form onSubmit={addOne} className="bg-white border border-neutral-200 rounded-md p-6 flex flex-col gap-3">
          <h2 className="font-display text-2xl text-emerald-mid">Agregar un invitado</h2>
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
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase disabled:opacity-50"
          >
            Agregar
          </button>
        </form>

        <form onSubmit={addBulk} className="bg-white border border-neutral-200 rounded-md p-6 flex flex-col gap-3">
          <h2 className="font-display text-2xl text-emerald-mid">Agregar varios a la vez</h2>
          <p className="text-sm text-neutral-500">
            Un invitado por línea: <code>Nombre, teléfono, correo, número de personas</code>. Teléfono, correo y
            número de personas son opcionales.
          </p>
          <textarea
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            rows={8}
            placeholder={"María López, 8112345678, maria@correo.com, 2\nJuan Pérez, 8187654321"}
            className="border border-neutral-300 rounded px-3 py-2 font-mono text-sm"
          />
          <button
            type="submit"
            disabled={loading || !bulk.trim()}
            className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase disabled:opacity-50"
          >
            Agregar lista
          </button>
        </form>

        {error && <p className="text-red-600 text-sm">{error}</p>}
      </div>
    </main>
  );
}
