-- Espaço Cultura no Beco — doações, reconhecimentos e restauração de backup

-- Doações (todos opcionais; a faixa "Apoie" usa o WhatsApp quando não há Pix nem link).
alter table public.settings
  add column donation_text text not null default '',
  add column donation_pix  text not null default '',
  add column donation_url  text not null default ''
    check (donation_url = '' or donation_url ~ '^https?://'),
  add column hero_badge    text not null default '';  -- selo de destaque no topo da página inicial

-- Novos tipos de lista: formas de apoiar e reconhecimentos.
alter table public.institutional_items drop constraint institutional_items_kind_check;
alter table public.institutional_items add constraint institutional_items_kind_check
  check (kind in ('value', 'impact', 'axis', 'activity', 'partner', 'timeline', 'support', 'recognition'));

-- Restauração de backup: substitui todo o conteúdo numa única transação.
-- Só admin. Pré-inscrições só são substituídas quando o backup as inclui.
create function public.restore_content(payload jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Somente administradores podem restaurar backups.' using errcode = '42501';
  end if;
  if payload ->> 'app' is distinct from 'espaco-cultura-no-beco' then
    raise exception 'Arquivo de backup inválido.';
  end if;

  delete from public.institutional_items where true;
  delete from public.photos where true;
  delete from public.posts where true;
  delete from public.events where true;
  if payload -> 'tables' ? 'signups' then
    delete from public.signups where true;
  end if;
  -- Atividades: remove só as que não estão no backup, para não desligar
  -- a "atividade de interesse" das pré-inscrições mantidas.
  delete from public.classes c
   where not exists (
     select 1 from jsonb_array_elements(coalesce(payload -> 'tables' -> 'classes', '[]')) e
      where (e ->> 'id')::uuid = c.id);

  update public.settings s
     set (group_name, tagline, address, address_note, city, cep, whatsapp, instagram, facebook, youtube, email,
          about_intro, mission, vision, history, motto, legal_name, cnpj,
          culture_point_text, culture_point_id, culture_point_date, sdgs, logo_path, facade_path,
          donation_text, donation_pix, donation_url, hero_badge)
       = (r.group_name, r.tagline, r.address, r.address_note, r.city, r.cep, r.whatsapp, r.instagram, r.facebook, r.youtube, r.email,
          r.about_intro, r.mission, r.vision, r.history, r.motto, r.legal_name, r.cnpj,
          r.culture_point_text, r.culture_point_id, r.culture_point_date, r.sdgs, r.logo_path, r.facade_path,
          r.donation_text, r.donation_pix, r.donation_url, r.hero_badge)
    from jsonb_populate_record(null::public.settings, payload -> 'tables' -> 'settings') r
   where s.id = 1;

  insert into public.classes
    select * from jsonb_populate_recordset(null::public.classes, payload -> 'tables' -> 'classes')
  on conflict (id) do update
    set weekday = excluded.weekday, start_time = excluded.start_time, end_time = excluded.end_time,
        title = excluded.title, audience = excluded.audience, created_at = excluded.created_at;
  insert into public.posts select * from jsonb_populate_recordset(null::public.posts, payload -> 'tables' -> 'posts');
  insert into public.events select * from jsonb_populate_recordset(null::public.events, payload -> 'tables' -> 'events');
  insert into public.photos select * from jsonb_populate_recordset(null::public.photos, payload -> 'tables' -> 'photos');
  insert into public.institutional_items
    select * from jsonb_populate_recordset(null::public.institutional_items, payload -> 'tables' -> 'institutional_items');
  if payload -> 'tables' ? 'signups' then
    insert into public.signups select * from jsonb_populate_recordset(null::public.signups, payload -> 'tables' -> 'signups');
  end if;
end;
$$;

revoke execute on function public.restore_content(jsonb) from public, anon;
grant execute on function public.restore_content(jsonb) to authenticated;
