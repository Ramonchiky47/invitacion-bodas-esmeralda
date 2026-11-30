import { supabaseAdmin } from "@/lib/supabase/admin";
import type { EventRecord, InvitationTemplate } from "@/lib/types";
import EventsList from "./events-list";

export const dynamic = "force-dynamic";

async function getEvents(): Promise<EventRecord[]> {
  const { data } = await supabaseAdmin().from("events").select("*").order("created_at", { ascending: false });
  return (data as EventRecord[]) ?? [];
}

async function getTemplates(): Promise<InvitationTemplate[]> {
  const { data } = await supabaseAdmin().from("invitation_templates").select("*").order("sort_order");
  return (data as InvitationTemplate[]) ?? [];
}

export default async function EventsPage() {
  const [events, templates] = await Promise.all([getEvents(), getTemplates()]);

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="font-display text-3xl text-emerald-mid">Eventos</h1>
          <div className="flex gap-3">
            <a href="/admin" className="text-emerald-mid text-sm underline self-center">
              Ver invitados
            </a>
            <a
              href="/admin/events/new"
              className="bg-emerald-mid text-cream rounded px-4 py-2 font-label text-sm tracking-widest uppercase"
            >
              + Nuevo evento
            </a>
          </div>
        </div>

        <EventsList events={events} templates={templates} />
      </div>
    </main>
  );
}
