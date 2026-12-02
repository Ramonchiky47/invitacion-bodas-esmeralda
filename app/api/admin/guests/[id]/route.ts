import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = await supabaseAdmin().from("guests").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

const REFERENCE_FIELDS = ["group_id", "channel_id"] as const;
const TEXT_FIELDS = ["full_name", "phone", "email"] as const;
const VALID_STATUSES = ["pendiente", "confirmado", "no_asiste"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => null)) ?? {};

  const updates: Record<string, string | number | null | boolean> = {};
  for (const field of REFERENCE_FIELDS) {
    if (field in body) updates[field] = body[field] || null;
  }
  for (const field of TEXT_FIELDS) {
    if (field in body) updates[field] = typeof body[field] === "string" ? body[field].trim() || null : null;
  }
  if ("party_size" in body) {
    const size = Number(body.party_size);
    updates.party_size = size > 0 ? size : 1;
  }
  if ("notes_seen" in body) updates.notes_seen = Boolean(body.notes_seen);

  let statusChange: string | null = null;
  if ("status" in body) {
    if (!VALID_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }
    statusChange = body.status;
    updates.status = body.status;
    updates.responded_at = new Date().toISOString();
  }

  if ("full_name" in updates && !updates.full_name) {
    return NextResponse.json({ error: "El nombre no puede quedar vacío" }, { status: 400 });
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });
  }

  const db = supabaseAdmin();
  const { data, error } = await db.from("guests").update(updates).eq("id", id).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (statusChange) {
    await db.from("rsvp_history").insert({ guest_id: id, status: statusChange });
  }

  return NextResponse.json({ guest: data });
}
