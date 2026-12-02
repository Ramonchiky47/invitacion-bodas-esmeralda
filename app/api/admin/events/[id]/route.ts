import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const EDITABLE_FIELDS = [
  "name",
  "venue_name",
  "venue_address",
  "city",
  "event_date",
  "event_time",
  "dress_code",
  "rsvp_deadline",
  "template_id",
  "cover_photo_url",
  "invitation_message",
] as const;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data, error } = await supabaseAdmin().from("events").select("*").eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
  return NextResponse.json({ event: data });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => null)) ?? {};

  const updates: Record<string, string | null> = {};
  for (const field of EDITABLE_FIELDS) {
    if (field in body) updates[field] = body[field] || null;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin().from("events").update(updates).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ event: data });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = await supabaseAdmin().from("events").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
