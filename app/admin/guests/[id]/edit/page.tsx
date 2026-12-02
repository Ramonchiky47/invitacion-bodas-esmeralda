import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { Guest } from "@/lib/types";
import GuestEditForm from "./guest-edit-form";

export const dynamic = "force-dynamic";

export default async function EditGuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await supabaseAdmin().from("guests").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const guest = data as Guest;

  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-md mx-auto flex flex-col gap-6">
        <a
          href={guest.event_id ? `/admin?event=${guest.event_id}` : "/admin"}
          className="text-emerald-mid text-sm underline"
        >
          ← Volver al panel
        </a>
        <GuestEditForm guest={guest} />
      </div>
    </main>
  );
}
