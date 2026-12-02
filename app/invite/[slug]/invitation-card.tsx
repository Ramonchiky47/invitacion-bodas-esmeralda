import { formatDateLabel, formatTimeLabel } from "@/lib/format";
import { getWeatherEstimate, type WeatherEstimate } from "@/lib/weather";
import type { EventRecord, InvitationTemplate, RsvpStatus } from "@/lib/types";
import RsvpForm from "./rsvp-form";
import { Divider, Ornament } from "./ornament";

export async function getWeatherForEvent(event: EventRecord): Promise<WeatherEstimate | null> {
  if (!event.city || !event.event_date) return null;
  return getWeatherEstimate(event.city, event.event_date);
}

export function InvitationCard({
  event,
  template,
  guestName,
  partySize,
  status,
  slug,
  weather,
  preview,
}: {
  event: EventRecord;
  template: InvitationTemplate;
  guestName: string;
  partySize: number;
  status: RsvpStatus;
  slug: string;
  weather: WeatherEstimate | null;
  preview?: boolean;
}) {
  const fontFamily = `'${template.font_display}', Georgia, serif`;
  const hasHeroPhoto = Boolean(event.cover_photo_url);

  return (
    <main
      className="min-h-screen py-10 px-4 flex items-center justify-center"
      style={{ backgroundColor: template.bg_color }}
    >
      <link
        rel="stylesheet"
        href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(template.font_display)}:ital,wght@0,500;0,600;1,400;1,500&display=swap`}
      />

      {preview && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 bg-black text-white text-xs font-sans px-3 py-1 rounded-full z-10 opacity-80">
          Vista previa — nada aquí se guarda
        </div>
      )}

      <div
        className="relative w-full max-w-xl rounded-sm overflow-hidden"
        style={{
          backgroundColor: template.bg_color,
          border: `1px solid ${template.accent_color}99`,
          color: template.text_color,
          fontFamily,
        }}
      >
        {hasHeroPhoto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.cover_photo_url!} alt={event.name} className="w-full h-auto block" />
        )}

        <div className="relative p-8 md:p-14">
          {!hasHeroPhoto && (
            <div className="absolute inset-4 pointer-events-none" style={{ border: `1px solid ${template.accent_color}55` }} />
          )}

          <div className="relative flex flex-col items-center text-center gap-6">
            {!hasHeroPhoto && (
              <>
                <Ornament motif={template.motif} accentColor={template.accent_color} primaryColor={template.primary_color} />
                <h1 className="text-4xl md:text-5xl font-semibold leading-tight" style={{ color: template.primary_color }}>
                  {event.name}
                </h1>
                <Divider color={template.accent_color} />
              </>
            )}

          <div className="flex flex-col items-center gap-1">
            <p className="font-sans text-sm tracking-widest uppercase" style={{ color: template.primary_color }}>
              {guestName}
            </p>
            {partySize > 1 && <p className="text-sm font-sans opacity-70">Esta invitación incluye {partySize} personas</p>}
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

            <RsvpForm slug={slug} initialStatus={status} primaryColor={template.primary_color} preview={preview} />
          </div>
        </div>
      </div>
    </main>
  );
}
