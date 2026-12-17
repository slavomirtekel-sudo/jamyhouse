-- Kniha ubytovaných (zákon 253/1998 § 24) + údaje na hlásenie pobytu cudzincov (404/2011 § 113)
-- a na miestnu daň za ubytovanie. Hostia zapisujú len cez funkciu kniha_zapis; čítať môže iba správa.
create table if not exists public.kniha_ubytovanych (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kod text not null,
  objekt text not null,
  prichod date not null,
  odchod date not null,
  email text,
  telefon text,
  jazyk text,
  hostia jsonb not null,
  stav text not null default 'nova',
  poznamka text
);
alter table public.kniha_ubytovanych enable row level security;
drop policy if exists kniha_admin on public.kniha_ubytovanych;
create policy kniha_admin on public.kniha_ubytovanych for all to authenticated using (is_admin()) with check (is_admin());
revoke all on public.kniha_ubytovanych from anon;

create or replace function public.kniha_zapis(p_objekt text, p_prichod date, p_odchod date, p_email text,
  p_telefon text, p_hostia jsonb, p_jazyk text default 'sk')
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid; v_kod text; v_h jsonb; v_hostia jsonb := '[]'::jsonb; k text;
  v_dnes date := (now() at time zone 'Europe/Bratislava')::date;
  polia text[] := array['meno','priezvisko','narodenie','miesto_narodenia','statna_prislusnost','doklad_druh',
    'doklad_cislo','ulica','obec','psc','stat','ucel','vizum'];
begin
  if p_objekt not in ('horska-chata','apartman-centrum','penzion-jazero','chalupa-vinohrady') then raise exception 'zly_objekt'; end if;
  if p_prichod is null or p_odchod is null or p_odchod <= p_prichod or p_odchod - p_prichod > 60 then raise exception 'zle_datumy'; end if;
  if p_prichod < v_dnes - 7 or p_prichod > v_dnes + 400 then raise exception 'zle_datumy'; end if;
  if jsonb_typeof(p_hostia) <> 'array' or jsonb_array_length(p_hostia) < 1 or jsonb_array_length(p_hostia) > 25 then raise exception 'zli_hostia'; end if;
  if (select count(*) from public.kniha_ubytovanych where created_at > now() - interval '10 minutes') >= 20 then raise exception 'skuste_neskor'; end if;
  for v_h in select * from jsonb_array_elements(p_hostia) loop
    if coalesce(trim(v_h->>'meno'),'') = '' or coalesce(trim(v_h->>'priezvisko'),'') = ''
       or (v_h->>'narodenie') is null then raise exception 'chyba_udaj'; end if;
    -- číslo dokladu je povinné okrem detí do 15 rokov (zvyčajne nemajú občiansky preukaz)
    if coalesce(trim(v_h->>'doklad_cislo'),'') = '' and (v_h->>'narodenie')::date <= p_prichod - interval '15 years' then
      raise exception 'chyba_doklad'; end if;
    -- len známe polia, orezané na rozumnú dĺžku
    v_hostia := v_hostia || jsonb_build_array((
      select jsonb_object_agg(f, left(trim(v_h->>f), 200)) from unnest(polia) f where coalesce(trim(v_h->>f),'') <> ''
    ) || jsonb_build_object('ztp', coalesce((v_h->>'ztp')::boolean, false)));
  end loop;
  v_kod := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  insert into public.kniha_ubytovanych (kod, objekt, prichod, odchod, email, telefon, jazyk, hostia)
  values (v_kod, p_objekt, p_prichod, p_odchod, nullif(left(trim(p_email),200),''), nullif(left(trim(p_telefon),60),''),
          left(coalesce(p_jazyk,'sk'),5), v_hostia)
  returning id into v_id;
  return json_build_object('kod', v_kod);
end $$;
revoke all on function public.kniha_zapis(text,date,date,text,text,jsonb,text) from public;
grant execute on function public.kniha_zapis(text,date,date,text,text,jsonb,text) to anon, authenticated;
