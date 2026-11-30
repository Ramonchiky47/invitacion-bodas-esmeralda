import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = supabaseAdmin();

  const { data: original, error: findError } = await db.from("events").select("*").eq("id", id).maybeSingle();
  if (findError || !original) {
    return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
  }

  const { data, error } = await db
    .from("events")
    .insert({
      name: `${original.name} (copia)`,
      venue_name: original.venue_name,
      venue_address: original.venue_address,
      city: original.city,
      event_date: original.event_date,
      event_time: original.event_time,
      dress_code: original.dress_code,
      rsvp_deadline: original.rsvp_deadline,
      template_id: original.template_id,
      cover_photo_url: original.cover_photo_url,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ event: data });
}
