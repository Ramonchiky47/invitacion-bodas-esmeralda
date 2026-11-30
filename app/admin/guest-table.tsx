"use client";

import { useMemo, useState } from "react";
import type { Guest, RsvpStatus } from "@/lib/types";

const STATUS_LABEL: Record<RsvpStatus, string> = {
  confirmado: "Asistirá",
  no_asiste: "No asiste",
  pendiente: "Pendiente",
};

const STATUS_COLOR: Record<RsvpStatus, string> = {
  confirmado: "bg-emerald-mid/10 text-emerald-mid",
  no_asiste: "bg-red-100 text-red-700",
  pendiente: "bg-gold/10 text-gold",
};

function daysSince(dateISO: string): number {
  return Math.floor((Date.now() - new Date(dateISO).getTime()) / 86400000);
}

export default function GuestTable({ guests: initialGuests, baseUrl }: { guests: Guest[]; baseUrl: string }) {
  const [guests, setGuests] = useState(initialGuests);
  const [filter, setFilter] = useState<RsvpStatus | "todos" | "seguimiento">("todos");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusSort, setStatusSort] = useState<"asc" | "desc" | null>(null);

  function toggleStatusSort() {
    setStatusSort((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
  }

  const filtered = useMemo(() => {
    const result = guests.filter((g) => {
      const matchesSearch = g.full_name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (filter === "todos") return true;
      if (filter === "seguimiento") return g.status === "pendiente" && daysSince(g.created_at) >= 7;
      return g.status === filter;
    });

    if (statusSort) {
      result.sort((a, b) => {
        const cmp = STATUS_LABEL[a.status].localeCompare(STATUS_LABEL[b.status]);
        return statusSort === "asc" ? cmp : -cmp;
      });
    }

    return result;
  }, [guests, filter, search, statusSort]);

  function linkFor(slug: string) {
    return `${baseUrl}/invite/${slug}`;
  }

  async function copyLink(guest: Guest) {
    await navigator.clipboard.writeText(linkFor(guest.slug));
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function deleteGuest(guest: Guest) {
    if (!confirm(`¿Eliminar a ${guest.full_name}?`)) return;
    const res = await fetch(`/api/admin/guests/${guest.id}`, { method: "DELETE" });
    if (res.ok) setGuests((prev) => prev.filter((g) => g.id !== guest.id));
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-md overflow-hidden">
      <div className="p-4 flex flex-wrap gap-3 items-center border-b border-neutral-100">
        <input
          placeholder="Buscar por nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-neutral-300 rounded px-3 py-1.5 text-sm flex-1 min-w-[180px]"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="border border-neutral-300 rounded px-3 py-1.5 text-sm"
        >
          <option value="todos">Todos</option>
          <option value="confirmado">Asistirán</option>
          <option value="no_asiste">No asisten</option>
          <option value="pendiente">Pendientes</option>
          <option value="seguimiento">Por volver a invitar (7+ días sin responder)</option>
        </select>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-neutral-500 border-b border-neutral-100">
            <th className="p-3">Nombre</th>
            <th className="p-3">Contacto</th>
            <th className="p-3">
              <button
                type="button"
                onClick={toggleStatusSort}
                className="flex items-center gap-1 hover:text-emerald-mid"
              >
                Estado
                <span className="text-[10px] text-neutral-400">
                  {statusSort === "asc" ? "▲" : statusSort === "desc" ? "▼" : "↕"}
                </span>
              </button>
            </th>
            <th className="p-3">Días sin respuesta</th>
            <th className="p-3">Link</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((g) => (
            <tr key={g.id} className="border-b border-neutral-50 last:border-0">
              <td className="p-3 font-medium">
                {g.full_name}
                {g.party_size > 1 && <span className="text-neutral-400"> (+{g.party_size - 1})</span>}
              </td>
              <td className="p-3 text-neutral-500">
                {g.phone && <div>{g.phone}</div>}
                {g.email && <div>{g.email}</div>}
              </td>
              <td className="p-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[g.status]}`}>
                  {STATUS_LABEL[g.status]}
                </span>
              </td>
              <td className="p-3 text-neutral-500">
                {g.status === "pendiente" ? `${daysSince(g.created_at)} días` : "—"}
              </td>
              <td className="p-3">
                <button
                  onClick={() => copyLink(g)}
                  className="text-emerald-mid underline text-xs"
                >
                  {copiedId === g.id ? "¡Copiado!" : "Copiar link"}
                </button>
              </td>
              <td className="p-3">
                <button onClick={() => deleteGuest(g)} className="text-red-500 text-xs">
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={6} className="p-6 text-center text-neutral-400">
                Sin resultados
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
