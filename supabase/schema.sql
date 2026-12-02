create extension if not exists pgcrypto;

create table if not exists guests (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  full_name text not null,
  phone text,
  email text,
  party_size int not null default 1,
  status text not null default 'pendiente' check (status in ('pendiente', 'confirmado', 'no_asiste')),
  responded_at timestamptz,
  notes text,
  notes_seen boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists rsvp_history (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references guests(id) on delete cascade,
  status text not null check (status in ('pendiente', 'confirmado', 'no_asiste')),
  created_at timestamptz not null default now()
);

create index if not exists rsvp_history_guest_id_idx on rsvp_history(guest_id);

create table if not exists guest_groups (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

alter table guests add column if not exists group_id uuid references guest_groups(id);

insert into guest_groups (name)
values ('Familia'), ('Bohemia'), ('Colonia'), ('Amigos'), ('Trabajo')
on conflict (name) do nothing;

create table if not exists send_channels (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

alter table guests add column if not exists channel_id uuid references send_channels(id);

insert into send_channels (name)
values ('WhatsApp'), ('Correo'), ('Facebook'), ('Instagram'), ('Mensaje de texto')
on conflict (name) do nothing;

create table if not exists invitation_templates (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  bg_color text not null,
  primary_color text not null,
  accent_color text not null,
  text_color text not null,
  font_display text not null default 'Cormorant Garamond',
  motif text not null default 'laurel',
  sort_order int not null default 0
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  venue_name text,
  venue_address text,
  city text,
  event_date date,
  event_time text,
  dress_code text,
  rsvp_deadline date,
  cover_photo_url text,
  invitation_message text,
  template_id uuid references invitation_templates(id),
  created_at timestamptz not null default now()
);

alter table guests add column if not exists event_id uuid references events(id);

insert into storage.buckets (id, name, public)
values ('event-photos', 'event-photos', true)
on conflict (id) do nothing;

-- Todo el acceso pasa por el backend (service role), nunca por el navegador,
-- así que RLS se queda activado sin políticas públicas.
alter table guests enable row level security;
alter table rsvp_history enable row level security;
alter table guest_groups enable row level security;
alter table send_channels enable row level security;
alter table invitation_templates enable row level security;
alter table events enable row level security;
