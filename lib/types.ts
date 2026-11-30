export type RsvpStatus = "pendiente" | "confirmado" | "no_asiste";

export interface GuestGroup {
  id: string;
  name: string;
}

export interface SendChannel {
  id: string;
  name: string;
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
  created_at: string;
  group_id: string | null;
  channel_id: string | null;
}
