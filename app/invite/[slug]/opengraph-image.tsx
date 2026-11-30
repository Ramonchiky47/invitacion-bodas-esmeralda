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

  if (guest?.event_id) {
    const { data: event } = await db.from("events").select("name, template_id").eq("id", guest.event_id).maybeSingle();
    if (event) {
      eventName = event.name;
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
