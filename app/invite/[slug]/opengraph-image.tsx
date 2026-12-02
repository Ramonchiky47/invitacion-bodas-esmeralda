import { ImageResponse } from "next/og";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = supabaseAdmin();

  const { data: guest } = await db.from("guests").select("full_name, event_id").eq("slug", slug).maybeSingle();

  let eventName = "Invitación";
  let bg = "#FBF7EE";
  let primary = "#1B5E42";
  let accent = "#C9A227";
  let coverPhotoUrl: string | null = null;

  if (guest?.event_id) {
    const { data: event } = await db
      .from("events")
      .select("name, template_id, cover_photo_url")
      .eq("id", guest.event_id)
      .maybeSingle();
    if (event) {
      eventName = event.name;
      coverPhotoUrl = event.cover_photo_url;
      if (event.template_id) {
        const { data: template } = await db
          .from("invitation_templates")
          .select("bg_color, primary_color, accent_color")
          .eq("id", event.template_id)
          .maybeSingle();
        if (template) {
          bg = template.bg_color;
          primary = template.primary_color;
          accent = template.accent_color;
        }
      }
    }
  }

  const name = guest?.full_name ?? "Nuestros invitados";

  if (coverPhotoUrl) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            position: "relative",
            backgroundColor: bg,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverPhotoUrl}
            width={size.width}
            height={size.height}
            style={{ objectFit: "cover", width: "100%", height: "100%" }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              padding: "28px 48px",
              background: "rgba(0,0,0,0.55)",
            }}
          >
            <div style={{ fontSize: 32, color: "#FFFFFF", fontFamily: "serif" }}>Para: {name}</div>
          </div>
        </div>
      ),
      { ...size }
    );
  }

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
          backgroundColor: bg,
          border: `18px solid ${accent}`,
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
            border: `2px solid ${accent}`,
            display: "flex",
          }}
        />
        <div
          style={{
            fontSize: 56,
            fontWeight: 600,
            color: primary,
            fontFamily: "serif",
            textAlign: "center",
            padding: "0 60px",
          }}
        >
          {eventName}
        </div>
        <div
          style={{
            fontSize: 30,
            color: primary,
            fontFamily: "serif",
            marginTop: 30,
          }}
        >
          Para: {name}
        </div>
      </div>
    ),
    { ...size }
  );
}
