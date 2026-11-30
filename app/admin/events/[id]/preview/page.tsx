import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { InvitationCard, getWeatherForEvent } from "@/app/invite/[slug]/invitation-card";
import type { EventRecord, InvitationTemplate } from "@/lib/types";

export const dynamic = "force-dynamic";

const FALLBACK_TEMPLATE: InvitationTemplate = {
  id: "fallback",
  name: "Clásico",
  description: null,
  bg_color: "#FBF7EE",
  primary_color: "#1B5E42",
  accent_color: "#C9A227",
  text_color: "#1B2B22",
  font_display: "Cormorant Garamond",
  motif: "laurel",
  sort_order: 0,
};

export default async function EventPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = supabaseAdmin();

  const { data: event } = await db.from("events").select("*").eq("id", id).maybeSingle();
  if (!event) notFound();

  let template = FALLBACK_TEMPLATE;
  if (event.template_id) {
    const { data: templateData } = await db
      .from("invitation_templates")
      .select("*")
      .eq("id", event.template_id)
      .maybeSingle();
    if (templateData) template = templateData as InvitationTemplate;
  }

  const weather = await getWeatherForEvent(event as EventRecord);

  return (
    <InvitationCard
      event={event as EventRecord}
      template={template}
      guestName="Invitado de ejemplo"
      partySize={2}
      status="pendiente"
      slug="preview"
      weather={weather}
      preview
    />
  );
}
