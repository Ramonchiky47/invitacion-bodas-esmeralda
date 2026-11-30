import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getWeatherEstimate } from "@/lib/weather";
import { EVENT } from "@/lib/event";
import RsvpForm from "./rsvp-form";
import type { Guest } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getGuest(slug: string): Promise<Guest | null> {
  const { data } = await supabaseAdmin().from("guests").select("*").eq("slug", slug).maybeSingle();
  return data as Guest | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guest = await getGuest(slug);
  const name = guest?.full_name ?? "Nuestros invitados";
  return {
    title: `${EVENT.title} — ${name}`,
    description: `${EVENT.couple} te invitan a celebrar. ${EVENT.dateLabel}, ${EVENT.venueName}.`,
    openGraph: {
      title: EVENT.title,
      description: `${name}, están cordialmente invitados.`,
    },
  };
}

export default async function InvitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guest = await getGuest(slug);
  if (!guest) notFound();

  const weather = await getWeatherEstimate(EVENT.city, EVENT.dateISO);

  return (
    <main className="min-h-screen py-10 px-4 flex items-center justify-center">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-cream to-[#F6F0E2] border border-gold/70 rounded-sm p-8 md:p-14 font-display text-emerald-deep">
        <div className="absolute inset-4 border border-gold/40 pointer-events-none" />

        <div className="relative flex flex-col items-center text-center gap-6">
          <p className="font-label text-xs tracking-[0.3em] text-gold uppercase">55 Aniversario</p>
          <h1 className="text-4xl md:text-5xl font-semibold text-emerald-mid leading-tight">
            Bodas de Esmeralda
          </h1>

          <Divider />

          <p className="text-lg italic text-neutral-600 max-w-md">
            Con inmensa alegría y gratitud a Dios, celebramos 55 años de amor y compromiso, y los
            invitamos a acompañarnos en esta ocasión tan especial
          </p>

          <div className="flex flex-col items-center gap-1">
            <p className="text-3xl md:text-4xl italic font-medium">Armando Villanueva</p>
            <p className="font-label text-sm tracking-widest text-gold">&amp;</p>
            <p className="text-3xl md:text-4xl italic font-medium">Elisa Carrera</p>
          </div>

          <Divider />

          <div className="flex flex-col items-center gap-1">
            <p className="font-label text-sm tracking-widest text-emerald-mid uppercase">
              {guest.full_name}
            </p>
            {guest.party_size > 1 && (
              <p className="text-sm text-neutral-500 font-sans">
                Esta invitación incluye {guest.party_size} personas
              </p>
            )}
          </div>

          <div className="flex flex-col items-center gap-1">
            <p className="text-2xl md:text-3xl font-semibold">{EVENT.dateLabel}</p>
            <p className="text-lg italic text-neutral-600">{EVENT.timeLabel}</p>
          </div>

          <div className="flex flex-col items-center gap-1">
            <p className="font-label text-xs tracking-widest text-gold uppercase">Recepción</p>
            <p className="text-xl font-medium text-emerald-mid">{EVENT.venueName}</p>
            <p className="text-base text-neutral-600">{EVENT.venueAddress}</p>
          </div>

          <p className="font-label text-xs tracking-widest text-emerald-mid uppercase">
            Código de vestimenta: {EVENT.dressCode}
          </p>

          <WeatherBadge
            summary={weather.summary}
            tempMinC={weather.tempMinC}
            tempMaxC={weather.tempMaxC}
            chanceOfRain={weather.chanceOfRain}
            isForecast={weather.source === "forecast"}
          />

          <Divider />

          <p className="font-label text-xs tracking-widest text-gold uppercase">
            Favor de confirmar antes del {EVENT.rsvpDeadlineLabel}
          </p>

          <RsvpForm slug={guest.slug} initialStatus={guest.status} />
        </div>
      </div>
    </main>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 20" className="w-40 h-5">
      <path d="M0 10 L85 10" stroke="#C9A227" strokeWidth="1" />
      <rect x="95" y="5" width="10" height="10" transform="rotate(45 100 10)" fill="#C9A227" />
      <path d="M115 10 L200 10" stroke="#C9A227" strokeWidth="1" />
    </svg>
  );
}

function WeatherBadge({
  summary,
  tempMinC,
  tempMaxC,
  chanceOfRain,
  isForecast,
}: {
  summary: string;
  tempMinC: number;
  tempMaxC: number;
  chanceOfRain: number;
  isForecast: boolean;
}) {
  return (
    <div className="font-sans text-sm text-neutral-600 bg-emerald-deep/5 rounded-full px-5 py-2 flex items-center gap-2">
      <span>
        {isForecast ? "Pronóstico" : "Clima estimado"}: {summary}, {tempMinC}°–{tempMaxC}°C
        {chanceOfRain > 0 ? `, ${chanceOfRain}% prob. de lluvia` : ""}
      </span>
    </div>
  );
}
