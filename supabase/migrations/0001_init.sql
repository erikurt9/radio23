-- Distorsión FM — esquema inicial. Ejecútalo en Supabase → SQL Editor (o con `supabase db push`).

create type public.user_role   as enum ('listener', 'artist', 'admin');
create type public.plan_id     as enum ('free', 'pro', 'label');
create type public.demo_status as enum ('pending', 'approved', 'rejected', 'scheduled');
create type public.genre       as enum ('metal', 'death-metal', 'rap', 'trap', 'reggae', 'espanol', 'independiente');

-- ───────────── Perfiles ─────────────
create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  display_name   text,
  role           public.user_role not null default 'artist',
  plan           public.plan_id   not null default 'free',   -- solo lo cambia el backend (p. ej. webhook de pagos)
  requested_plan public.plan_id,                              -- intención declarada al registrarse
  created_at     timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- Los usuarios solo pueden modificar su nombre: role y plan quedan fuera de su alcance.
revoke update on public.profiles from authenticated;
grant  update (display_name) on public.profiles to authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create policy "profiles: ver el propio o admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "profiles: editar el propio" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare req text := new.raw_user_meta_data ->> 'plan';
begin
  insert into public.profiles (id, display_name, requested_plan)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    case when req in ('free', 'pro', 'label') then req::public.plan_id end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── Demos ─────────────
create table public.demos (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  artist_name   text not null check (char_length(artist_name) between 2 and 80),
  genre         public.genre not null,
  contact_email text not null,
  link          text,
  audio_path    text,
  socials       text check (char_length(socials) <= 500),
  status        public.demo_status not null default 'pending',
  created_at    timestamptz not null default now(),
  constraint demo_has_source check (link is not null or audio_path is not null)
);
create index demos_user_idx   on public.demos (user_id, created_at desc);
create index demos_status_idx on public.demos (status, created_at);
alter table public.demos enable row level security;

create policy "demos: ver propios o admin" on public.demos for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "demos: crear propios" on public.demos for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
create policy "demos: admin actualiza" on public.demos for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Cuota mensual por plan (30 días móviles)
create function public.enforce_demo_quota() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int; used int;
begin
  select case plan when 'free' then 1 when 'pro' then 5 else 20 end into lim
    from public.profiles where id = new.user_id;
  select count(*) into used from public.demos
    where user_id = new.user_id and created_at > now() - interval '30 days';
  if used >= coalesce(lim, 1) then
    raise exception 'quota_exceeded';
  end if;
  return new;
end $$;
create trigger demos_quota before insert on public.demos
  for each row execute function public.enforce_demo_quota();

-- ───────────── Parrilla ─────────────
create table public.schedule_blocks (
  start_hour smallint primary key check (start_hour between 0 and 22 and start_hour % 2 = 0),
  title      text not null,
  genre      public.genre not null
);
alter table public.schedule_blocks enable row level security;
create policy "parrilla: lectura pública" on public.schedule_blocks for select using (true);
create policy "parrilla: admin escribe" on public.schedule_blocks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.schedule_blocks (start_hour, title, genre) values
  (0,  'Cápsula Death Metal 2h', 'death-metal'), (2,  'Heavy Metal clásico', 'metal'),
  (4,  'Reggae de madrugada', 'reggae'),         (6,  'Despertar en español', 'espanol'),
  (8,  'Rap de la mañana', 'rap'),               (10, 'Espacio independiente', 'independiente'),
  (12, 'Mediodía en español', 'espanol'),        (14, 'Trap de la tarde', 'trap'),
  (16, 'Cápsula Metal 2h', 'metal'),             (18, 'Rap y boom bap', 'rap'),
  (20, 'Demos de la semana', 'independiente'),   (22, 'Noche brutal', 'death-metal');

-- ───────────── Now playing (Realtime) ─────────────
create table public.now_playing (
  id          smallint primary key default 1 check (id = 1),
  title       text not null,
  artist      text not null,
  artwork_url text,
  updated_at  timestamptz not null default now()
);
alter table public.now_playing enable row level security;
create policy "now_playing: lectura pública" on public.now_playing for select using (true);
-- Sin políticas de escritura: solo la Edge Function (service role) actualiza esta tabla.
alter publication supabase_realtime add table public.now_playing;

-- ───────────── Favoritas ─────────────
create table public.favorites (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  title      text not null,
  artist     text not null,
  created_at timestamptz not null default now(),
  unique (user_id, title, artist)
);
alter table public.favorites enable row level security;
create policy "favoritas: ver propias"    on public.favorites for select to authenticated using (user_id = auth.uid());
create policy "favoritas: crear propias"  on public.favorites for insert to authenticated with check (user_id = auth.uid());
create policy "favoritas: borrar propias" on public.favorites for delete to authenticated using (user_id = auth.uid());

-- ───────────── Storage: audios de demos (bucket privado) ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('demos', 'demos', false, 26214400, array['audio/mpeg', 'audio/wav', 'audio/x-wav'])
on conflict (id) do nothing;

create policy "demos storage: subir a tu carpeta" on storage.objects for insert to authenticated
  with check (bucket_id = 'demos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "demos storage: leer propios o admin" on storage.objects for select to authenticated
  using (bucket_id = 'demos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "demos storage: borrar propios" on storage.objects for delete to authenticated
  using (bucket_id = 'demos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ───────────── Primer admin ─────────────
-- Regístrate en la app y luego ejecuta (SQL Editor, rol postgres):
--   update public.profiles set role = 'admin' where id = '<tu-uuid-de-auth.users>';
