import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  const { data, error } = await supabaseAdmin()
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ events: data });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name) return NextResponse.json({ error: "Falta el nombre del evento" }, { status: 400 });

  const { data, error } = await supabaseAdmin()
    .from("events")
    .insert({
      name,
      venue_name: body.venue_name || null,
      venue_address: body.venue_address || null,
      city: body.city || null,
      event_date: body.event_date || null,
      event_time: body.event_time || null,
      dress_code: body.dress_code || null,
      rsvp_deadline: body.rsvp_deadline || null,
      template_id: body.template_id || null,
      invitation_message: body.invitation_message || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ event: data });
}
