-- Nama Quick Log dibandingkan setelah spasi dirapikan dan huruf dikecilkan, sama seperti
-- normalizeName di packages/core.
create function normalize_name(name text) returns text
language sql immutable set search_path = '' as $$
  select lower(regexp_replace(btrim(name, E' \t\r\n'), '\s+', ' ', 'g'));
$$;

create unique index habits_avoid_name on habits (user_id, normalize_name(name)) where polarity = 'avoid';

-- Memproses aksi check-in sesuai urutan, masing-masing tepat satu kali. Bentuk aksinya ada di
-- packages/core/src/ops.ts. Mengembalikan ID aksi yang ditolak, supaya satu aksi rusak tidak
-- menahan antrean.
create function apply_ops(ops jsonb) returns uuid[]
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  op jsonb;
  kind text;
  target uuid;
  day date;
  rejected uuid[] := '{}';
begin
  if me is null then
    raise exception 'butuh login' using errcode = '42501';
  end if;
  if jsonb_typeof(ops) <> 'array' or jsonb_array_length(ops) > 500 then
    raise exception 'ops harus array, maksimal 500 aksi' using errcode = '22023';
  end if;

  for op in select * from jsonb_array_elements(ops) loop
    kind := op ->> 'kind';
    target := (op ->> 'habit_id')::uuid;
    day := (op ->> 'date')::date;

    insert into public.sync_ops (user_id, op_id, habit_id)
    values (me, (op ->> 'id')::uuid, target)
    on conflict do nothing;
    continue when not found; -- sudah pernah diproses

    if kind = 'quick_log' and char_length(btrim(op ->> 'name')) between 1 and 80 then
      insert into public.habits (id, user_id, name, type, polarity, frequency)
      values (target, me, btrim(op ->> 'name'), 'boolean', 'avoid', 'adhoc')
      on conflict do nothing;
      -- Habit lama dengan nama sama yang dipakai, dan diaktifkan lagi kalau sempat diarsipkan.
      update public.habits set archived_at = null
      where user_id = me and polarity = 'avoid'
        and public.normalize_name(name) = public.normalize_name(op ->> 'name')
      returning id into target;
    else
      select id into target from public.habits where id = target and user_id = me;
    end if;

    -- Zona waktu paling maju adalah UTC+14, jadi tanggal setelah itu pasti salah.
    if target is null or day is null or day > (now() at time zone 'UTC' + interval '14 hours')::date
      or (kind in ('add', 'set', 'quick_log', 'note')) is not true
      or (kind = 'add' and op ->> 'delta' is null) or (kind = 'set' and op ->> 'value' is null)
    then
      rejected := rejected || (op ->> 'id')::uuid;
      continue;
    end if;

    if kind = 'note' then
      insert into public.habit_logs (user_id, habit_id, date, value, note)
      values (me, target, day, 0, left(op ->> 'note', 500))
      on conflict (habit_id, date) do update set note = excluded.note;
    elsif kind = 'set' then
      insert into public.habit_logs (user_id, habit_id, date, value)
      values (me, target, day, least(greatest(0, (op ->> 'value')::integer), 1000000))
      on conflict (habit_id, date) do update set value = excluded.value, status = 'done';
    else
      insert into public.habit_logs as l (user_id, habit_id, date, value)
      values (me, target, day, greatest(0, least(coalesce((op ->> 'delta')::integer, 1), 1000000)))
      on conflict (habit_id, date) do update
        set value = greatest(0, least(l.value::bigint + coalesce((op ->> 'delta')::integer, 1), 1000000)),
            status = 'done';
    end if;
  end loop;
  return rejected;
end $$;

-- Dipanggil fungsi hari-bebas setelah packages/core memastikan tokennya ada. Klien tidak punya akses.
create function use_freeze(p_user uuid, p_habit uuid, p_date date) returns void
language sql security definer set search_path = '' as $$
  insert into public.habit_logs (user_id, habit_id, date, value, status)
  values (p_user, p_habit, p_date, 0, 'freeze')
  on conflict (habit_id, date) do update set status = 'freeze'
    where public.habit_logs.user_id = p_user;
$$;

-- Menghapus akun sendiri. Semua tabel ikut terhapus lewat on delete cascade.
create function delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function apply_ops(jsonb), use_freeze(uuid, uuid, date), delete_account() from public, anon, authenticated;
grant execute on function apply_ops(jsonb), delete_account() to authenticated;
grant execute on function use_freeze(uuid, uuid, date) to service_role;
