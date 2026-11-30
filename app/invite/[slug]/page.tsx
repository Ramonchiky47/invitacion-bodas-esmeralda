import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getWeatherEstimate } from "@/lib/weather";
import { formatDateLabel, formatTimeLabel } from "@/lib/format";
import RsvpForm from "./rsvp-form";
import { Divider, Ornament } from "./ornament";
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

  const weather = event.city && event.event_date ? await getWeatherEstimate(event.city, event.event_date) : null;
  const fontFamily = `'${template.font_display}', Georgia, serif`;

  return (
    <main
      className="min-h-screen py-10 px-4 flex items-center justify-center"
      style={{ backgroundColor: template.bg_color }}
    >
      <link
        rel="stylesheet"
        href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(template.font_display)}:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap`}
      />
      <div
        className="relative w-full max-w-xl rounded-sm p-8 md:p-14"
        style={{
          backgroundColor: template.bg_color,
          border: `1px solid ${template.accent_color}99`,
          color: template.text_color,
          fontFamily,
        }}
      >
        <div className="absolute inset-4 pointer-events-none" style={{ border: `1px solid ${template.accent_color}55` }} />

        <div className="relative flex flex-col items-center text-center gap-6">
          {event.cover_photo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.cover_photo_url}
              alt={event.name}
              className="w-40 h-40 object-cover rounded-full"
              style={{ border: `2px solid ${template.accent_color}` }}
            />
          )}

          <Ornament motif={template.motif} accentColor={template.accent_color} primaryColor={template.primary_color} />

          <h1 className="text-4xl md:text-5xl font-semibold leading-tight" style={{ color: template.primary_color }}>
            {event.name}
          </h1>

          <Divider color={template.accent_color} />

          <div className="flex flex-col items-center gap-1">
            <p className="font-sans text-sm tracking-widest uppercase" style={{ color: template.primary_color }}>
              {guest.full_name}
            </p>
            {guest.party_size > 1 && (
              <p className="text-sm font-sans opacity-70">Esta invitación incluye {guest.party_size} personas</p>
            )}
          </div>

          {event.event_date && (
            <div className="flex flex-col items-center gap-1">
              <p className="text-2xl md:text-3xl font-semibold">{formatDateLabel(event.event_date)}</p>
              {event.event_time && <p className="text-lg italic opacity-80">{formatTimeLabel(event.event_time)}</p>}
            </div>
          )}

          {event.venue_name && (
            <div className="flex flex-col items-center gap-1">
              <p className="font-sans text-xs tracking-widest uppercase" style={{ color: template.accent_color }}>
                Lugar
              </p>
              <p className="text-xl font-medium" style={{ color: template.primary_color }}>
                {event.venue_name}
              </p>
              {event.venue_address && <p className="text-base opacity-80">{event.venue_address}</p>}
            </div>
          )}

          {event.dress_code && (
            <p className="font-sans text-xs tracking-widest uppercase" style={{ color: template.primary_color }}>
              Código de vestimenta: {event.dress_code}
            </p>
          )}

          {weather && (
            <div
              className="font-sans text-sm rounded-full px-5 py-2 opacity-80"
              style={{ backgroundColor: `${template.primary_color}14` }}
            >
              {weather.source === "forecast" ? "Pronóstico" : "Clima estimado"}: {weather.summary}, {weather.tempMinC}°–
              {weather.tempMaxC}°C{weather.chanceOfRain > 0 ? `, ${weather.chanceOfRain}% prob. de lluvia` : ""}
            </div>
          )}

          <Divider color={template.accent_color} />

          {event.rsvp_deadline && (
            <p className="font-sans text-xs tracking-widest uppercase" style={{ color: template.accent_color }}>
              Favor de confirmar antes del {formatDateLabel(event.rsvp_deadline)}
            </p>
          )}

          <RsvpForm
            slug={guest.slug}
            initialStatus={guest.status}
            primaryColor={template.primary_color}
          />
        </div>
      </div>
    </main>
  );
}
