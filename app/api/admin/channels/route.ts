import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  const { data, error } = await supabaseAdmin().from("send_channels").select("*").order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ channels: data });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name) return NextResponse.json({ error: "Falta el nombre del canal" }, { status: 400 });

  const db = supabaseAdmin();
  const { data: existing } = await db.from("send_channels").select("*").eq("name", name).maybeSingle();
  if (existing) return NextResponse.json({ channel: existing });

  const { data, error } = await db.from("send_channels").insert({ name }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ channel: data });
}
