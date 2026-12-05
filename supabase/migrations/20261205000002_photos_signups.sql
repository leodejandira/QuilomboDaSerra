-- Quilombo da Serra — galeria de fotos e pré-inscrições

-- Fotos da associação (carrossel principal e página Galeria).
create table public.photos (
  id         uuid primary key default gen_random_uuid(),
  path       text not null,                 -- caminho no bucket "media" (pasta gallery/)
  caption    text not null default '' check (length(caption) <= 200),
  position   integer not null default 0,
  created_at timestamptz not null default now()
);

-- Pré-inscrições enviadas pelo site. Visitantes só inserem; só o admin lê.
create table public.signups (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(trim(name)) between 2 and 120),
  age           smallint check (age between 3 and 100),
  whatsapp      text not null check (whatsapp ~ '^[0-9]{10,13}$'),
  email         text check (length(email) <= 200),
  guardian_name text check (length(guardian_name) <= 120),
  class_id      uuid references public.classes (id) on delete set null,
  message       text not null default '' check (length(message) <= 1000),
  consent       boolean not null check (consent),
  contacted     boolean not null default false,
  created_at    timestamptz not null default now(),
  -- Menores de 18 precisam informar um responsável.
  constraint signups_guardian_for_minors
    check (age is null or age >= 18 or length(trim(coalesce(guardian_name, ''))) > 0)
);
create index signups_created_at_idx on public.signups (created_at desc);

revoke all on public.photos, public.signups from anon, authenticated;

grant select on public.photos to anon, authenticated;
grant insert, update, delete on public.photos to authenticated;

-- Visitante só escolhe estas colunas (não consegue marcar "contacted", por exemplo).
grant insert (name, age, whatsapp, email, guardian_name, class_id, message, consent)
  on public.signups to anon, authenticated;
grant select, delete on public.signups to authenticated;
grant update (contacted) on public.signups to authenticated;

alter table public.photos  enable row level security;
alter table public.signups enable row level security;

create policy "photos: leitura pública" on public.photos
  for select to anon, authenticated using (true);
create policy "photos: admin insere" on public.photos
  for insert to authenticated with check ((select public.is_admin()));
create policy "photos: admin edita" on public.photos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "photos: admin exclui" on public.photos
  for delete to authenticated using ((select public.is_admin()));

create policy "signups: qualquer um envia com consentimento" on public.signups
  for insert to anon, authenticated with check (consent);
create policy "signups: admin lê" on public.signups
  for select to authenticated using ((select public.is_admin()));
create policy "signups: admin marca contato" on public.signups
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "signups: admin exclui" on public.signups
  for delete to authenticated using ((select public.is_admin()));
