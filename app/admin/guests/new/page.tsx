"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { GuestGroup, SendChannel } from "@/lib/types";

const NEW_VALUE = "__nuevo__";

function NewGuestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = searchParams.get("event");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [groupId, setGroupId] = useState("");
  const [channelId, setChannelId] = useState("");
  const [groups, setGroups] = useState<GuestGroup[]>([]);
  const [channels, setChannels] = useState<SendChannel[]>([]);
  const [bulk, setBulk] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/groups")
      .then((res) => res.json())
      .then((data) => setGroups(data.groups ?? []));
    fetch("/api/admin/channels")
      .then((res) => res.json())
      .then((data) => setChannels(data.channels ?? []));
  }, []);

  async function handleGroupChange(value: string) {
    if (value !== NEW_VALUE) {
      setGroupId(value);
      return;
    }
    const name = prompt("Nombre del nuevo grupo (ej. Bohemia, Familia, Colonia):");
    if (!name?.trim()) return;
    const res = await fetch("/api/admin/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    if (!res.ok) return;
    const { group } = await res.json();
    setGroups((prev) => (prev.some((g) => g.id === group.id) ? prev : [...prev, group].sort((a, b) => a.name.localeCompare(b.name))));
    setGroupId(group.id);
  }

  async function handleChannelChange(value: string) {
    if (value !== NEW_VALUE) {
      setChannelId(value);
      return;
    }
    const name = prompt("Nombre del nuevo canal (ej. TikTok, Llamada):");
    if (!name?.trim()) return;
    const res = await fetch("/api/admin/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    if (!res.ok) return;
    const { channel } = await res.json();
    setChannels((prev) =>
      prev.some((c) => c.id === channel.id) ? prev : [...prev, channel].sort((a, b) => a.name.localeCompare(b.name))
    );
    setChannelId(channel.id);
  }

  function backToAdmin() {
    router.push(eventId ? `/admin?event=${eventId}` : "/admin");
    router.refresh();
  }

  async function addOne(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/guests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName,
        phone,
        email,
        party_size: partySize,
        group_id: groupId || null,
        channel_id: channelId || null,
        event_id: eventId,
      }),
    });
    setLoading(false);
    if (res.ok) {
      backToAdmin();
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
        return {
          full_name: name,
          phone: ph || undefined,
          email: mail || undefined,
          party_size: size ? Number(size) : 1,
          group_id: groupId || null,
          channel_id: channelId || null,
          event_id: eventId,
        };
      });

    const res = await fetch("/api/admin/guests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guests: guestsInput }),
    });
    setLoading(false);
    if (res.ok) {
      backToAdmin();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo agregar a los invitados");
    }
  }

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-2xl mx-auto flex flex-col gap-10">
        <a href={eventId ? `/admin?event=${eventId}` : "/admin"} className="text-emerald-mid text-sm underline">
          ← Volver al panel
        </a>

        {!eventId && (
          <p className="text-red-600 text-sm">
            Falta indicar el evento.{" "}
            <a href="/admin/events" className="underline">
              Ve a Eventos
            </a>{" "}
            y entra desde &quot;Ver invitados&quot; para agregar invitados a uno en específico.
          </p>
        )}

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
          <label className="text-sm text-neutral-500 flex items-center gap-3">
            Grupo
            <select
              value={groupId}
              onChange={(e) => handleGroupChange(e.target.value)}
              className="border border-neutral-300 rounded px-3 py-2 flex-1"
            >
              <option value="">Sin grupo</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
              <option value={NEW_VALUE}>+ Nuevo grupo...</option>
            </select>
          </label>
          <label className="text-sm text-neutral-500 flex items-center gap-3">
            Enviado por
            <select
              value={channelId}
              onChange={(e) => handleChannelChange(e.target.value)}
              className="border border-neutral-300 rounded px-3 py-2 flex-1"
            >
              <option value="">Sin definir</option>
              {channels.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value={NEW_VALUE}>+ Nuevo canal...</option>
            </select>
          </label>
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
            disabled={loading || !eventId}
            className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase disabled:opacity-50"
          >
            Agregar
          </button>
        </form>

        <form onSubmit={addBulk} className="bg-white border border-neutral-200 rounded-md p-6 flex flex-col gap-3">
          <h2 className="font-display text-2xl text-emerald-mid">Agregar varios a la vez</h2>
          <p className="text-sm text-neutral-500">
            Un invitado por línea: <code>Nombre, teléfono, correo, número de personas</code>. Teléfono, correo y
            número de personas son opcionales. El grupo y el canal que elijas arriba se aplican a toda la lista.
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
            disabled={loading || !bulk.trim() || !eventId}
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

export default function NewGuestPage() {
  return (
    <Suspense fallback={null}>
      <NewGuestForm />
    </Suspense>
  );
}
