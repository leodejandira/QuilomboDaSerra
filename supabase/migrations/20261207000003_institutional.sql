-- Espaço Cultura no Beco — conteúdo institucional editável pelo painel

-- Textos e dados fixos da organização (linha única de settings).
alter table public.settings
  add column about_intro        text not null default '',
  add column mission            text not null default '',
  add column vision             text not null default '',
  add column history            text not null default '',  -- mesmo formato das publicações
  add column motto              text not null default '',
  add column legal_name         text not null default '',
  add column cnpj               text not null default '',
  add column culture_point_text text not null default '',
  add column culture_point_id   text not null default '',
  add column culture_point_date text not null default '',
  add column sdgs               smallint[] not null default '{}'
    check (sdgs <@ '{1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17}'::smallint[]),
  add column logo_path          text,  -- nulo = logo padrão do site
  add column facade_path        text;  -- nulo = foto padrão da fachada

-- Listas institucionais. Um tipo por lista; colunas genéricas:
--   value    → title = valor,     body = descrição
--   impact   → title = número,    body = rótulo
--   axis     → title = eixo,      body = descrição, link = slug da publicação
--   activity → title = atividade
--   partner  → title = parceiro
--   timeline → title = data,      body = acontecimento, highlight = destaque
create table public.institutional_items (
  id        uuid primary key default gen_random_uuid(),
  kind      text not null check (kind in ('value', 'impact', 'axis', 'activity', 'partner', 'timeline')),
  title     text not null check (length(trim(title)) > 0),
  body      text not null default '',
  link      text not null default '',
  highlight boolean not null default false,
  position  integer not null default 0
);
create index institutional_items_kind_idx on public.institutional_items (kind, position);

revoke all on public.institutional_items from anon, authenticated;
grant select on public.institutional_items to anon, authenticated;
grant insert, update, delete on public.institutional_items to authenticated;

alter table public.institutional_items enable row level security;

create policy "institutional: leitura pública" on public.institutional_items
  for select to anon, authenticated using (true);
create policy "institutional: admin insere" on public.institutional_items
  for insert to authenticated with check ((select public.is_admin()));
create policy "institutional: admin edita" on public.institutional_items
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "institutional: admin exclui" on public.institutional_items
  for delete to authenticated using ((select public.is_admin()));

-- A prévia de links fica num caminho fixo (media/site/og-image), substituído
-- no lugar pelo painel. Substituir (upsert) exige leitura do objeto pelo admin.
create policy "media: admin lê" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
