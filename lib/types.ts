export type RsvpStatus = "pendiente" | "confirmado" | "no_asiste";

export interface GuestGroup {
  id: string;
  name: string;
}

export interface SendChannel {
  id: string;
  name: string;
}

export interface InvitationTemplate {
  id: string;
  name: string;
  description: string | null;
  bg_color: string;
  primary_color: string;
  accent_color: string;
  text_color: string;
  font_display: string;
  motif: "laurel" | "floral" | "geometric" | "none";
  sort_order: number;
}

export interface EventRecord {
  id: string;
  name: string;
  venue_name: string | null;
  venue_address: string | null;
  city: string | null;
  event_date: string | null;
  event_time: string | null;
  dress_code: string | null;
  rsvp_deadline: string | null;
  cover_photo_url: string | null;
  invitation_message: string | null;
  template_id: string | null;
  created_at: string;
}

export interface Guest {
  id: string;
  slug: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  party_size: number;
  status: RsvpStatus;
  responded_at: string | null;
  notes: string | null;
  notes_seen: boolean;
  created_at: string;
  group_id: string | null;
  channel_id: string | null;
  event_id: string | null;
}
