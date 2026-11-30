import { ImageResponse } from "next/og";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { EVENT } from "@/lib/event";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: guest } = await supabaseAdmin()
    .from("guests")
    .select("full_name")
    .eq("slug", slug)
    .maybeSingle();

  const name = guest?.full_name ?? "Nuestros invitados";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FBF7EE",
          border: "18px solid #C9A227",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 36,
            left: 36,
            right: 36,
            bottom: 36,
            border: "2px solid #C9A227",
            display: "flex",
          }}
        />
        <div
          style={{
            fontSize: 28,
            letterSpacing: 10,
            textTransform: "uppercase",
            color: "#C9A227",
            fontFamily: "serif",
          }}
        >
          55 Aniversario
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 600,
            color: "#1B5E42",
            fontFamily: "serif",
            marginTop: 10,
          }}
        >
          Bodas de Esmeralda
        </div>
        <div
          style={{
            fontSize: 40,
            fontStyle: "italic",
            color: "#1B2B22",
            fontFamily: "serif",
            marginTop: 24,
          }}
        >
          {EVENT.couple}
        </div>
        <div
          style={{
            fontSize: 30,
            color: "#4B4B46",
            fontFamily: "serif",
            marginTop: 30,
          }}
        >
          Para: {name}
        </div>
        <div
          style={{
            fontSize: 24,
            color: "#4B4B46",
            fontFamily: "serif",
            marginTop: 10,
          }}
        >
          {EVENT.dateLabel} · {EVENT.venueName}
        </div>
      </div>
    ),
    { ...size }
  );
}
