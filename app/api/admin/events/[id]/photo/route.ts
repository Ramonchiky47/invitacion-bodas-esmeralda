import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const formData = await req.formData().catch(() => null);
  const file = formData?.get("photo");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta la fotografía" }, { status: 400 });
  }

  const db = supabaseAdmin();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await db.storage
    .from("event-photos")
    .upload(path, file, { contentType: file.type, upsert: true });

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const { data: publicUrlData } = db.storage.from("event-photos").getPublicUrl(path);

  const { data, error } = await db
    .from("events")
    .update({ cover_photo_url: publicUrlData.publicUrl })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ event: data });
}
