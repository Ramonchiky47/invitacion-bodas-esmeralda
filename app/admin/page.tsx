import { headers } from "next/headers";
import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatDateLabel } from "@/lib/format";
import type { EventRecord, Guest, GuestGroup, SendChannel } from "@/lib/types";
import GuestTable from "./guest-table";
import EventSwitcher from "./event-switcher";

export const dynamic = "force-dynamic";

async function findSelectedEvent(eventParam: string | undefined): Promise<EventRecord | null> {
  const events = await getEvents();
  return events.find((e) => e.id === eventParam) ?? events[0] ?? null;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}): Promise<Metadata> {
  const { event: eventParam } = await searchParams;
  const selectedEvent = await findSelectedEvent(eventParam);
  return { title: selectedEvent ? `Invitados · ${selectedEvent.name}` : "Invitados" };
}

async function getEvents(): Promise<EventRecord[]> {
  const { data } = await supabaseAdmin().from("events").select("*").order("created_at", { ascending: false });
  return (data as EventRecord[]) ?? [];
}

async function getGuests(eventId: string | null): Promise<Guest[]> {
  let query = supabaseAdmin().from("guests").select("*").order("created_at", { ascending: false });
  if (eventId) query = query.eq("event_id", eventId);
  const { data } = await query;
  return (data as Guest[]) ?? [];
}

async function getGroups(): Promise<GuestGroup[]> {
  const { data } = await supabaseAdmin().from("guest_groups").select("*").order("name");
  return (data as GuestGroup[]) ?? [];
}

async function getChannels(): Promise<SendChannel[]> {
  const { data } = await supabaseAdmin().from("send_channels").select("*").order("name");
  return (data as SendChannel[]) ?? [];
}

async function getBaseUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

function sumPeople(list: Guest[]): number {
  return list.reduce((acc, g) => acc + g.party_size, 0);
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const { event: eventParam } = await searchParams;
  const events = await getEvents();
  const selectedEvent = events.find((e) => e.id === eventParam) ?? events[0] ?? null;

  const [guests, groups, channels, baseUrl] = await Promise.all([
    getGuests(selectedEvent?.id ?? null),
    getGroups(),
    getChannels(),
    getBaseUrl(),
  ]);

  const byStatus = {
    confirmado: guests.filter((g) => g.status === "confirmado"),
    no_asiste: guests.filter((g) => g.status === "no_asiste"),
    pendiente: guests.filter((g) => g.status === "pendiente"),
  };

  const unseenNotes = guests.filter((g) => g.notes && !g.notes_seen).length;

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl text-emerald-mid">
              Invitados {selectedEvent ? `· ${selectedEvent.name}` : ""}
            </h1>
            {events.length > 0 && <EventSwitcher events={events} selectedId={selectedEvent?.id ?? null} />}
          </div>
          <div className="flex gap-3">
            <a href="/admin/events" className="text-emerald-mid text-sm underline self-center">
              Administrar eventos
            </a>
            {selectedEvent && (
              <a
                href={`/admin/guests/new?event=${selectedEvent.id}`}
                className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase"
              >
                + Agregar invitados
              </a>
            )}
          </div>
        </div>

        {!selectedEvent && (
          <p className="text-neutral-500">
            Todavía no hay ningún evento creado.{" "}
            <a href="/admin/events/new" className="text-emerald-mid underline">
              Crea el primero
            </a>
            .
          </p>
        )}

        {selectedEvent && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total" value={guests.length} people={sumPeople(guests)} />
              <StatCard
                label="Confirmaron"
                value={byStatus.confirmado.length}
                people={sumPeople(byStatus.confirmado)}
                tone="emerald"
              />
              <StatCard
                label="No asisten"
                value={byStatus.no_asiste.length}
                people={sumPeople(byStatus.no_asiste)}
                tone="red"
              />
              <StatCard
                label="Pendientes"
                value={byStatus.pendiente.length}
                people={sumPeople(byStatus.pendiente)}
                tone="gold"
              />
            </div>

            {unseenNotes > 0 && (
              <div className="border rounded-md p-4 text-sm font-sans bg-emerald-mid/10 border-emerald-mid/30 text-emerald-mid">
                Tienes {unseenNotes} mensaje(s) nuevo(s) de invitados — búscalos en la columna &quot;Notas&quot; de la
                tabla.
              </div>
            )}

            <DeadlineBanner event={selectedEvent} pendientes={byStatus.pendiente.length} />

            <GuestTable
              guests={guests}
              baseUrl={baseUrl}
              groups={groups}
              channels={channels}
              invitationMessage={selectedEvent.invitation_message}
            />
          </>
        )}
      </div>
    </main>
  );
}

function DeadlineBanner({ event, pendientes }: { event: EventRecord; pendientes: number }) {
  if (!event.rsvp_deadline || pendientes === 0) return null;

  const daysLeft = Math.ceil((new Date(event.rsvp_deadline).getTime() - Date.now()) / 86400000);
  const overdue = daysLeft < 0;
  const tone = overdue ? "bg-red-50 text-red-700 border-red-200" : "bg-gold/10 text-emerald-mid border-gold/30";
  const deadlineLabel = formatDateLabel(event.rsvp_deadline);

  return (
    <div className={`border rounded-md p-4 text-sm font-sans ${tone}`}>
      {overdue
        ? `La fecha límite de confirmación (${deadlineLabel}) ya pasó y ${pendientes} invitado(s) siguen pendientes. Es buen momento para volver a escribirles.`
        : `Quedan ${daysLeft} día(s) para la fecha límite de confirmación (${deadlineLabel}). ${pendientes} invitado(s) siguen pendientes.`}
    </div>
  );
}

function StatCard({
  label,
  value,
  people,
  tone,
}: {
  label: string;
  value: number;
  people: number;
  tone?: "emerald" | "red" | "gold";
}) {
  const color =
    tone === "emerald" ? "text-emerald-mid" : tone === "red" ? "text-red-600" : tone === "gold" ? "text-gold" : "text-neutral-800";
  return (
    <div className="bg-white border border-neutral-200 rounded-md p-4 text-center">
      <p className={`text-2xl font-semibold ${color}`}>{value}</p>
      <p className="text-xs text-neutral-500 uppercase tracking-widest">{label}</p>
      <p className="text-xs text-neutral-400 mt-1">
        {people} persona{people === 1 ? "" : "s"}
      </p>
    </div>
  );
}
