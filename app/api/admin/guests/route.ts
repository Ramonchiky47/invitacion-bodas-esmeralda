import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { slugify, randomSuffix } from "@/lib/slug";

export async function GET() {
  const { data, error } = await supabaseAdmin()
    .from("guests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ guests: data });
}

interface NewGuestInput {
  full_name: string;
  phone?: string;
  email?: string;
  party_size?: number;
  group_id?: string | null;
  channel_id?: string | null;
}

async function uniqueSlug(db: ReturnType<typeof supabaseAdmin>, name: string): Promise<string> {
  const base = slugify(name) || "invitado";
  for (let i = 0; i < 5; i++) {
    const candidate = i === 0 ? base : `${base}-${randomSuffix()}`;
    const { data } = await db.from("guests").select("id").eq("slug", candidate).maybeSingle();
    if (!data) return candidate;
  }
  return `${base}-${randomSuffix(8)}`;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const db = supabaseAdmin();

  const inputs: NewGuestInput[] = Array.isArray(body?.guests) ? body.guests : [body];
  const valid = inputs.filter(
    (g): g is NewGuestInput => typeof g?.full_name === "string" && g.full_name.trim().length > 0
  );

  if (valid.length === 0) {
    return NextResponse.json({ error: "Falta el nombre del invitado" }, { status: 400 });
  }

  const rows = [];
  for (const g of valid) {
    rows.push({
      slug: await uniqueSlug(db, g.full_name),
      full_name: g.full_name.trim(),
      phone: g.phone?.trim() || null,
      email: g.email?.trim() || null,
      party_size: g.party_size && g.party_size > 0 ? g.party_size : 1,
      group_id: g.group_id || null,
      channel_id: g.channel_id || null,
    });
  }

  const { data, error } = await db.from("guests").insert(rows).select();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ guests: data });
}
