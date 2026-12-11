-- Prestação de contas: documentos (PDF enviado pelo painel ou link externo) na página Apoie.
alter table public.institutional_items
  add column period    text not null default '',
  add column file_path text;

alter table public.institutional_items drop constraint institutional_items_kind_check;
alter table public.institutional_items add constraint institutional_items_kind_check
  check (kind in ('value', 'impact', 'axis', 'activity', 'partner', 'timeline', 'support', 'recognition', 'document'));

-- O bucket passa a aceitar PDF, até 10 MB por arquivo.
update storage.buckets
   set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
       file_size_limit = 10485760
 where id = 'media';
