create table profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  pot text not null default 'kuning'
    check (pot in ('kuning', 'terakota', 'biru', 'pink', 'hijau', 'ungu')),
  timezone text not null default 'Asia/Jakarta',
  updated_at timestamptz not null default now()
);

create table habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  icon text,
  color text,
  type text not null check (type in ('boolean', 'count', 'duration')),
  polarity text not null default 'build' check (polarity in ('build', 'avoid')),
  target_value integer check (target_value >= 1),
  unit text,
  frequency text not null check (frequency in ('daily', 'custom', 'adhoc')),
  frequency_days smallint[], -- 1 = Senin sampai 7 = Minggu
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (type = 'boolean' or target_value is not null),
  check ((polarity = 'avoid') = (frequency = 'adhoc')),
  check (
    frequency <> 'custom'
    or (frequency_days is not null and cardinality(frequency_days) > 0
        and frequency_days <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[])
  )
);
create index on habits (user_id);

create table habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null,
  date date not null, -- tanggal lokal pengguna
  value integer not null default 1 check (value >= 0),
  status text not null default 'done' check (status in ('done', 'freeze')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (habit_id, date),
  foreign key (habit_id, user_id) references habits (id, user_id) on delete cascade
);
create index on habit_logs (user_id, date);

create table habit_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  habit_id uuid not null,
  time time not null,
  days smallint[], -- null = tiap hari
  enabled boolean not null default true,
  foreign key (habit_id, user_id) references habits (id, user_id) on delete cascade
);
create index on habit_reminders (user_id);
create index on habit_reminders (habit_id);

create table sync_ops (
  user_id uuid not null references auth.users (id) on delete cascade,
  op_id uuid not null,
  habit_id uuid,
  processed_at timestamptz not null default now(),
  primary key (user_id, op_id)
);

create function set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger set_updated_at before update on profiles for each row execute function set_updated_at();
create trigger set_updated_at before update on habits for each row execute function set_updated_at();
create trigger set_updated_at before update on habit_logs for each row execute function set_updated_at();

-- Setiap baris terkunci ke pemiliknya.
alter table profiles enable row level security;
alter table habits enable row level security;
alter table habit_logs enable row level security;
alter table habit_reminders enable row level security;
alter table sync_ops enable row level security;

create policy milik_sendiri on profiles to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy milik_sendiri on habits to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy milik_sendiri on habit_logs to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy milik_sendiri on habit_reminders to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy milik_sendiri on sync_ops to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- habit_logs dan sync_ops sengaja hanya bisa dibaca klien. Penulisannya lewat fungsi
-- server di Fase 2, supaya ID aksi dan Hari Bebas tidak bisa dilewati.
revoke all on profiles, habits, habit_logs, habit_reminders, sync_ops from anon, authenticated;
grant select, insert, update on profiles, habits to authenticated;
grant select, insert, update, delete on habit_reminders to authenticated;
grant select on habit_logs, sync_ops to authenticated;
grant all on profiles, habits, habit_logs, habit_reminders, sync_ops to service_role;
