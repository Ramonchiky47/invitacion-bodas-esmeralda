import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { RsvpStatus } from "@/lib/types";

const VALID_STATUSES: RsvpStatus[] = ["pendiente", "confirmado", "no_asiste"];

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const slug = body?.slug;
  const status = body?.status;

  if (typeof slug !== "string" || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const db = supabaseAdmin();
  const { data: guest, error: findError } = await db
    .from("guests")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (findError || !guest) {
    return NextResponse.json({ error: "Invitado no encontrado" }, { status: 404 });
  }

  const { error: updateError } = await db
    .from("guests")
    .update({ status, responded_at: new Date().toISOString() })
    .eq("id", guest.id);

  if (updateError) {
    return NextResponse.json({ error: "No se pudo guardar la respuesta" }, { status: 500 });
  }

  await db.from("rsvp_history").insert({ guest_id: guest.id, status });

  return NextResponse.json({ ok: true, status });
}
