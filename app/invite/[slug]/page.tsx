import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { InvitationCard, getWeatherForEvent } from "./invitation-card";
import type { EventRecord, Guest, InvitationTemplate } from "@/lib/types";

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

async function getGuestWithEvent(slug: string) {
  const db = supabaseAdmin();
  const { data: guest } = await db.from("guests").select("*").eq("slug", slug).maybeSingle();
  if (!guest) return null;

  let event: EventRecord | null = null;
  let template: InvitationTemplate = FALLBACK_TEMPLATE;

  if (guest.event_id) {
    const { data: eventData } = await db.from("events").select("*").eq("id", guest.event_id).maybeSingle();
    event = eventData as EventRecord | null;
    if (event?.template_id) {
      const { data: templateData } = await db
        .from("invitation_templates")
        .select("*")
        .eq("id", event.template_id)
        .maybeSingle();
      if (templateData) template = templateData as InvitationTemplate;
    }
  }

  return { guest: guest as Guest, event, template };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getGuestWithEvent(slug);
  const name = result?.guest.full_name ?? "Nuestros invitados";
  const eventName = result?.event?.name ?? "Invitación";
  return {
    title: `${eventName} — ${name}`,
    description: `${name}, están cordialmente invitados.`,
    openGraph: {
      title: eventName,
      description: `${name}, están cordialmente invitados.`,
    },
  };
}

export default async function InvitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getGuestWithEvent(slug);
  if (!result || !result.event) notFound();

  const { guest, event, template } = result;
  const weather = await getWeatherForEvent(event);

  return (
    <InvitationCard
      event={event}
      template={template}
      guestName={guest.full_name}
      partySize={guest.party_size}
      status={guest.status}
      slug={guest.slug}
      weather={weather}
    />
  );
}
