import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { EVENT } from "@/lib/event";
import type { Guest, GuestGroup, SendChannel } from "@/lib/types";
import GuestTable from "./guest-table";

export const dynamic = "force-dynamic";

async function getGuests(): Promise<Guest[]> {
  const { data } = await supabaseAdmin().from("guests").select("*").order("created_at", { ascending: false });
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

export default async function AdminPage() {
  const guests = await getGuests();
  const groups = await getGroups();
  const channels = await getChannels();
  const baseUrl = await getBaseUrl();

  const counts = {
    confirmado: guests.filter((g) => g.status === "confirmado").length,
    no_asiste: guests.filter((g) => g.status === "no_asiste").length,
    pendiente: guests.filter((g) => g.status === "pendiente").length,
  };

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="font-display text-3xl text-emerald-mid">Invitados · 55 Aniversario</h1>
          <a
            href="/admin/guests/new"
            className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase"
          >
            + Agregar invitados
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total" value={guests.length} />
          <StatCard label="Confirmaron" value={counts.confirmado} tone="emerald" />
          <StatCard label="No asisten" value={counts.no_asiste} tone="red" />
          <StatCard label="Pendientes" value={counts.pendiente} tone="gold" />
        </div>

        <DeadlineBanner pendientes={counts.pendiente} />

        <GuestTable guests={guests} baseUrl={baseUrl} groups={groups} channels={channels} />
      </div>
    </main>
  );
}

function DeadlineBanner({ pendientes }: { pendientes: number }) {
  const daysLeft = Math.ceil(
    (new Date(EVENT.rsvpDeadlineISO).getTime() - Date.now()) / 86400000
  );

  if (pendientes === 0) return null;

  const overdue = daysLeft < 0;
  const tone = overdue ? "bg-red-50 text-red-700 border-red-200" : "bg-gold/10 text-emerald-mid border-gold/30";

  return (
    <div className={`border rounded-md p-4 text-sm font-sans ${tone}`}>
      {overdue
        ? `La fecha límite de confirmación (${EVENT.rsvpDeadlineLabel}) ya pasó y ${pendientes} invitado(s) siguen pendientes. Es buen momento para volver a escribirles.`
        : `Quedan ${daysLeft} día(s) para la fecha límite de confirmación (${EVENT.rsvpDeadlineLabel}). ${pendientes} invitado(s) siguen pendientes.`}
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone?: "emerald" | "red" | "gold" }) {
  const color =
    tone === "emerald" ? "text-emerald-mid" : tone === "red" ? "text-red-600" : tone === "gold" ? "text-gold" : "text-neutral-800";
  return (
    <div className="bg-white border border-neutral-200 rounded-md p-4 text-center">
      <p className={`text-2xl font-semibold ${color}`}>{value}</p>
      <p className="text-xs text-neutral-500 uppercase tracking-widest">{label}</p>
    </div>
  );
}
