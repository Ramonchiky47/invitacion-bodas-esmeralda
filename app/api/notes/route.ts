import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const slug = body?.slug;
  const note = typeof body?.note === "string" ? body.note.trim() : "";

  if (typeof slug !== "string" || !note) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const db = supabaseAdmin();
  const { data: guest, error: findError } = await db
    .from("guests")
    .select("id, notes")
    .eq("slug", slug)
    .maybeSingle();

  if (findError || !guest) {
    return NextResponse.json({ error: "Invitado no encontrado" }, { status: 404 });
  }

  const timestamp = new Date().toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
  const entry = `[${timestamp}] ${note}`;
  const updatedNotes = guest.notes ? `${guest.notes}\n\n${entry}` : entry;

  const { error: updateError } = await db
    .from("guests")
    .update({ notes: updatedNotes, notes_seen: false })
    .eq("id", guest.id);

  if (updateError) {
    return NextResponse.json({ error: "No se pudo guardar tu nota" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
