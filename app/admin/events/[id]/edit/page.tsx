import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { EventRecord } from "@/lib/types";
import EventForm from "../../event-form";

export const dynamic = "force-dynamic";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await supabaseAdmin().from("events").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <a href="/admin/events" className="text-emerald-mid text-sm underline">
          ← Volver a eventos
        </a>
        <EventForm initial={data as EventRecord} />
      </div>
    </main>
  );
}
