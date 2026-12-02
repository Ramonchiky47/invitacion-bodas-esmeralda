"use client";

import { useMemo, useState } from "react";
import type { Guest, GuestGroup, SendChannel, RsvpStatus } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";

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

const NEW_VALUE = "__nuevo__";

function daysSince(dateISO: string): number {
  return Math.floor((Date.now() - new Date(dateISO).getTime()) / 86400000);
}

export default function GuestTable({
  guests: initialGuests,
  baseUrl,
  groups: initialGroups,
  channels: initialChannels,
  invitationMessage,
}: {
  guests: Guest[];
  baseUrl: string;
  groups: GuestGroup[];
  channels: SendChannel[];
  invitationMessage: string | null;
}) {
  const [guests, setGuests] = useState(initialGuests);
  const [groups, setGroups] = useState(initialGroups);
  const [channels, setChannels] = useState(initialChannels);
  const [filter, setFilter] = useState<RsvpStatus | "todos" | "seguimiento">("todos");
  const [groupFilter, setGroupFilter] = useState<string | "todos">("todos");
  const [channelFilter, setChannelFilter] = useState<string | "todos">("todos");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [statusSort, setStatusSort] = useState<"asc" | "desc" | null>(null);

  function toggleStatusSort() {
    setStatusSort((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
  }

  const filtered = useMemo(() => {
    const result = guests.filter((g) => {
      const matchesSearch = g.full_name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (groupFilter !== "todos" && g.group_id !== groupFilter) return false;
      if (channelFilter !== "todos" && g.channel_id !== channelFilter) return false;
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
  }, [guests, filter, groupFilter, channelFilter, search, statusSort]);

  function linkFor(slug: string) {
    return `${baseUrl}/invite/${slug}`;
  }

  function messageFor(guest: Guest) {
    const base = invitationMessage?.trim();
    return base ? `${base}\n\n${linkFor(guest.slug)}` : linkFor(guest.slug);
  }

  async function copyLink(guest: Guest) {
    await navigator.clipboard.writeText(linkFor(guest.slug));
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function copyMessage(guest: Guest) {
    await navigator.clipboard.writeText(messageFor(guest));
    setCopiedMessageId(guest.id);
    setTimeout(() => setCopiedMessageId(null), 1500);
  }

  async function deleteGuest(guest: Guest) {
    if (!confirm(`¿Eliminar a ${guest.full_name}?`)) return;
    const res = await fetch(`/api/admin/guests/${guest.id}`, { method: "DELETE" });
    if (res.ok) setGuests((prev) => prev.filter((g) => g.id !== guest.id));
  }

  async function assignField(
    guest: Guest,
    field: "group_id" | "channel_id" | "notes_seen" | "status",
    value: string | null | boolean
  ) {
    const res = await fetch(`/api/admin/guests/${guest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      setGuests((prev) => prev.map((g) => (g.id === guest.id ? { ...g, [field]: value } : g)));
    }
  }

  async function changeStatus(guest: Guest, value: RsvpStatus) {
    if (value === guest.status) return;
    if (!confirm(`¿Marcar a ${guest.full_name} como "${STATUS_LABEL[value]}"? (ej. porque confirmó por teléfono)`)) return;
    await assignField(guest, "status", value);
  }

  function viewNote(guest: Guest) {
    alert(guest.notes ?? "");
    if (!guest.notes_seen) assignField(guest, "notes_seen", true);
  }

  async function changeGroup(guest: Guest, value: string) {
    if (value === NEW_VALUE) {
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
      await assignField(guest, "group_id", group.id);
      return;
    }
    await assignField(guest, "group_id", value || null);
  }

  async function changeChannel(guest: Guest, value: string) {
    if (value === NEW_VALUE) {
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
      await assignField(guest, "channel_id", channel.id);
      return;
    }
    await assignField(guest, "channel_id", value || null);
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
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="border border-neutral-300 rounded px-3 py-1.5 text-sm"
        >
          <option value="todos">Todos los grupos</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="border border-neutral-300 rounded px-3 py-1.5 text-sm"
        >
          <option value="todos">Todos los canales</option>
          {channels.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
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
            <th className="p-3">Grupo</th>
            <th className="p-3">Contacto</th>
            <th className="p-3">Enviado por</th>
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
            <th className="p-3">Notas</th>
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
              <td className="p-3">
                <select
                  value={g.group_id ?? ""}
                  onChange={(e) => changeGroup(g, e.target.value)}
                  className="border border-neutral-200 rounded px-2 py-1 text-xs text-neutral-600 bg-neutral-50"
                >
                  <option value="">Sin grupo</option>
                  {groups.map((grp) => (
                    <option key={grp.id} value={grp.id}>
                      {grp.name}
                    </option>
                  ))}
                  <option value={NEW_VALUE}>+ Nuevo grupo...</option>
                </select>
              </td>
              <td className="p-3 text-neutral-500">
                {g.phone && <div>{g.phone}</div>}
                {g.email && <div>{g.email}</div>}
              </td>
              <td className="p-3">
                <select
                  value={g.channel_id ?? ""}
                  onChange={(e) => changeChannel(g, e.target.value)}
                  className="border border-neutral-200 rounded px-2 py-1 text-xs text-neutral-600 bg-neutral-50"
                >
                  <option value="">Sin definir</option>
                  {channels.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  <option value={NEW_VALUE}>+ Nuevo canal...</option>
                </select>
              </td>
              <td className="p-3">
                <select
                  value={g.status}
                  onChange={(e) => changeStatus(g, e.target.value as RsvpStatus)}
                  title="Cambiar manualmente (ej. si confirmó por teléfono)"
                  className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${STATUS_COLOR[g.status]}`}
                >
                  {(Object.keys(STATUS_LABEL) as RsvpStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </td>
              <td className="p-3 text-neutral-500">
                {g.status === "pendiente" ? `${daysSince(g.created_at)} días` : "—"}
              </td>
              <td className="p-3">
                {g.notes ? (
                  <button
                    onClick={() => viewNote(g)}
                    className={`text-xs px-2 py-1 rounded-full ${
                      g.notes_seen ? "bg-neutral-100 text-neutral-500" : "bg-gold/20 text-gold font-semibold animate-pulse"
                    }`}
                  >
                    {g.notes_seen ? "Ver nota" : "¡Mensaje nuevo!"}
                  </button>
                ) : (
                  <span className="text-neutral-300 text-xs">—</span>
                )}
              </td>
              <td className="p-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <button onClick={() => copyLink(g)} className="text-emerald-mid underline text-xs">
                      {copiedId === g.id ? "¡Copiado!" : "Copiar link"}
                    </button>
                    <span className="text-neutral-300">·</span>
                    <a href={linkFor(g.slug)} target="_blank" rel="noreferrer" className="text-emerald-mid underline text-xs">
                      Ver invitación
                    </a>
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <a
                      href={buildWhatsAppLink(g.phone, messageFor(g))}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-mid underline text-xs"
                    >
                      WhatsApp
                    </a>
                    <span className="text-neutral-300">·</span>
                    <button onClick={() => copyMessage(g)} className="text-emerald-mid underline text-xs">
                      {copiedMessageId === g.id ? "¡Copiado!" : "Copiar mensaje"}
                    </button>
                  </div>
                </div>
              </td>
              <td className="p-3">
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <a href={`/admin/guests/${g.id}/edit`} className="text-emerald-mid underline text-xs">
                    Editar
                  </a>
                  <span className="text-neutral-300">·</span>
                  <button onClick={() => deleteGuest(g)} className="text-red-500 text-xs">
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={9} className="p-6 text-center text-neutral-400">
                Sin resultados
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
