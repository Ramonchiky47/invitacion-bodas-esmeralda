export type RsvpStatus = "pendiente" | "confirmado" | "no_asiste";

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
}
