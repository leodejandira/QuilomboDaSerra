-- Quilombo da Serra — schema, RLS e storage

-- Quem pode editar o site. Não há cadastro público de admin:
-- o usuário é criado no painel do Supabase e inserido aqui via SQL.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- Informações gerais do grupo (linha única).
create table public.settings (
  id          smallint primary key default 1 check (id = 1),
  group_name  text not null,
  tagline     text not null default '',
  address     text not null default '',
  address_note text not null default '',
  city        text not null default '',
  cep         text not null default '',
  whatsapp    text check (whatsapp ~ '^[0-9]{10,13}$'),
  instagram   text,
  facebook    text,
  youtube     text,
  email       text
);

create table public.posts (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title      text not null check (length(trim(title)) > 0),
  summary    text not null default '',
  body       text not null default '',   -- "## " título, "- " item, linha em branco = parágrafo
  cover_path text,                        -- caminho no bucket "media"; nulo = ilustração padrão
  position   integer not null default 0,
  published  boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.events (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (length(trim(title)) > 0),
  description   text not null default '',
  starts_at     timestamptz not null,
  ends_at       timestamptz check (ends_at is null or ends_at >= starts_at),
  location_name text not null default '',
  address       text not null default '',
  created_at    timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at);

create table public.classes (
  id         uuid primary key default gen_random_uuid(),
  weekday    smallint not null check (weekday between 0 and 6),  -- 0 = domingo
  start_time time not null,
  end_time   time not null check (end_time > start_time),
  title      text not null default 'Aula de capoeira',
  audience   text not null default '',
  created_at timestamptz not null default now()
);

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- Privilégios: leitura pública, escrita só autenticado (filtrada por RLS).
revoke all on public.admins, public.settings, public.posts, public.events, public.classes
  from anon, authenticated;
grant select on public.settings, public.posts, public.events, public.classes to anon, authenticated;
grant insert, update on public.settings to authenticated;
grant insert, update, delete on public.posts, public.events, public.classes to authenticated;
grant select on public.admins to authenticated;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.admins   enable row level security;
alter table public.settings enable row level security;
alter table public.posts    enable row level security;
alter table public.events   enable row level security;
alter table public.classes  enable row level security;

create policy "admins: ver a própria linha" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create policy "settings: leitura pública" on public.settings
  for select to anon, authenticated using (true);
create policy "settings: admin insere" on public.settings
  for insert to authenticated with check ((select public.is_admin()));
create policy "settings: admin edita" on public.settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "posts: públicos leem publicados" on public.posts
  for select to anon using (published);
create policy "posts: logados leem publicados ou admin" on public.posts
  for select to authenticated using (published or (select public.is_admin()));
create policy "posts: admin insere" on public.posts
  for insert to authenticated with check ((select public.is_admin()));
create policy "posts: admin edita" on public.posts
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "posts: admin exclui" on public.posts
  for delete to authenticated using ((select public.is_admin()));

create policy "events: leitura pública" on public.events
  for select to anon, authenticated using (true);
create policy "events: admin insere" on public.events
  for insert to authenticated with check ((select public.is_admin()));
create policy "events: admin edita" on public.events
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "events: admin exclui" on public.events
  for delete to authenticated using ((select public.is_admin()));

create policy "classes: leitura pública" on public.classes
  for select to anon, authenticated using (true);
create policy "classes: admin insere" on public.classes
  for insert to authenticated with check ((select public.is_admin()));
create policy "classes: admin edita" on public.classes
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "classes: admin exclui" on public.classes
  for delete to authenticated using ((select public.is_admin()));

-- Storage: capas das publicações.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "media: admin insere" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin edita" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin exclui" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
