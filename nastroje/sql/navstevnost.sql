-- Návštevnosť webu jamy.sk — bez cookies, bez ukladania IP adries (princíp ako Plausible / Matomo bez cookies).
-- Návštevník = odtlačok z (IP + prehliadač + denná náhodná soľ); soľ sa každý deň mení a stará sa maže,
-- takže návštevníka nejde spätne zistiť ani sledovať medzi dňami. Krajinu určí sieť (Cloudflare) podľa IP.
-- Návšteva (relácia) = séria zobrazení toho istého návštevníka bez prestávky dlhšej ako 30 minút.
-- Zapisuje sa len cez funkciu navsteva_zapis; čítať (navstevy_prehlad) môže iba správca.

create table if not exists public.navstevy (
  id bigint generated always as identity primary key,
  cas timestamptz not null default now(),
  den date not null,
  navstevnik text not null,
  relacia text not null,
  vstup boolean not null default false,
  udalost text,
  stranka text not null,
  zdroj text,
  kampan text,
  krajina text,
  zariadenie text,
  prehliadac text,
  system text,
  jazyk text
);
create index if not exists navstevy_den on public.navstevy (den);
create index if not exists navstevy_relacia on public.navstevy (navstevnik, cas desc);
alter table public.navstevy enable row level security;
drop policy if exists navstevy_admin on public.navstevy;
create policy navstevy_admin on public.navstevy for select to authenticated using (is_admin());
revoke all on public.navstevy from anon;

create table if not exists public.navstevy_sol (den date primary key, sol text not null);
alter table public.navstevy_sol enable row level security;
revoke all on public.navstevy_sol from anon, authenticated;

create or replace function public.navsteva_zapis(p_stranka text, p_zdroj text default null, p_kampan text default null,
  p_zariadenie text default null, p_prehliadac text default null, p_system text default null, p_jazyk text default null,
  p_udalost text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
declare
  h json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  v_ip text := split_part(coalesce(h->>'cf-connecting-ip', h->>'x-forwarded-for', ''), ',', 1);
  v_ua text := coalesce(h->>'user-agent', '');
  v_kraj text := upper(nullif(h->>'cf-ipcountry', ''));
  v_den date := (now() at time zone 'Europe/Bratislava')::date;
  v_sol text; v_nav text; v_rel text; v_vstup boolean := false;
begin
  -- roboty a vyhľadávače sa nepočítajú
  if v_ua = '' or v_ua ~* '(bot|crawl|spider|slurp|facebookexternalhit|headless|lighthouse|preview|python|curl|wget|httpclient|monitor)' then return; end if;
  if v_kraj in ('XX', 'T1') then v_kraj := null; end if;

  select sol into v_sol from navstevy_sol where den = v_den;
  if v_sol is null then
    insert into navstevy_sol (den, sol) values (v_den, md5(random()::text || clock_timestamp()::text))
      on conflict (den) do nothing;
    select sol into v_sol from navstevy_sol where den = v_den;
    delete from navstevy_sol where den < v_den - 1;
  end if;
  v_nav := substr(md5(v_sol || v_ip || v_ua), 1, 16);

  -- ochrana pred zahltením: najviac 400 záznamov od jedného návštevníka za deň
  if (select count(*) from navstevy where den = v_den and navstevnik = v_nav) >= 400 then return; end if;

  select relacia into v_rel from navstevy
    where navstevnik = v_nav and den >= v_den - 1 and cas > now() - interval '30 minutes'
    order by cas desc limit 1;
  if v_rel is null then
    if p_udalost is not null then return; end if;           -- udalosť bez zobrazenia stránky nepočítame
    v_rel := substr(md5(v_nav || clock_timestamp()::text || random()::text), 1, 16);
    v_vstup := true;
  end if;

  insert into navstevy (den, navstevnik, relacia, vstup, udalost, stranka, zdroj, kampan, krajina, zariadenie, prehliadac, system, jazyk)
  values (v_den, v_nav, v_rel, v_vstup, left(nullif(trim(p_udalost), ''), 40),
    left(coalesce(nullif(trim(p_stranka), ''), '/'), 120),
    case when v_vstup then left(nullif(lower(trim(p_zdroj)), ''), 80) end,
    case when v_vstup then left(nullif(lower(trim(p_kampan)), ''), 80) end,
    v_kraj, left(p_zariadenie, 20), left(p_prehliadac, 30), left(p_system, 30), left(lower(p_jazyk), 5));
end $$;
revoke all on function public.navsteva_zapis(text,text,text,text,text,text,text,text) from public;
grant execute on function public.navsteva_zapis(text,text,text,text,text,text,text,text) to anon, authenticated;

-- Prehľad pre správu: súhrn s porovnaním s predchádzajúcim obdobím, graf po dňoch a rebríčky.
create or replace function public.navstevy_prehlad(p_od date, p_do date)
returns json language plpgsql stable security definer set search_path to 'public' as $$
declare v_dlzka int := p_do - p_od + 1; r json;
begin
  if not is_admin() then raise exception 'len_spravca'; end if;
  if p_do < p_od or v_dlzka > 800 then raise exception 'zle_datumy'; end if;

  with obd as (
    select *, case when den >= p_od then 'teraz' else 'predtym' end as o
    from navstevy where den between p_od - v_dlzka and p_do
  ),
  rel as (
    select o, relacia, count(*) filter (where udalost is null) as zobr,
      extract(epoch from max(cas) - min(cas)) as trvanie
    from obd group by o, relacia
  ),
  sumar as (
    select o,
      (select count(distinct (den, navstevnik)) from obd x where x.o = r.o) as navstevnici,
      count(*) as navstevy,
      sum(zobr) as zobrazenia,
      round(100.0 * count(*) filter (where zobr <= 1) / nullif(count(*), 0)) as odchody,
      round(avg(trvanie)) as trvanie,
      round(sum(zobr)::numeric / nullif(count(*), 0), 1) as na_navstevu
    from rel r group by o
  ),
  t as (select * from navstevy where den between p_od and p_do),
  dni as (
    select d::date as den,
      (select count(distinct navstevnik) from t where t.den = d::date) as navstevnici,
      (select count(*) from t where t.den = d::date and vstup) as navstevy,
      (select count(*) from t where t.den = d::date and udalost is null) as zobrazenia
    from generate_series(p_od, p_do, interval '1 day') d
  )
  select json_build_object(
    'teraz', (select row_to_json(s) from sumar s where o = 'teraz'),
    'predtym', (select row_to_json(s) from sumar s where o = 'predtym'),
    'dni', (select json_agg(dni order by den) from dni),
    'stranky', (select json_agg(x) from (select stranka as k, count(*) as n, count(distinct (den, navstevnik)) as v
      from t where udalost is null group by 1 order by 2 desc limit 20) x),
    'vstupne', (select json_agg(x) from (select stranka as k, count(*) as n from t where vstup group by 1 order by 2 desc limit 10) x),
    'krajiny', (select json_agg(x) from (select coalesce(krajina, '?') as k, count(distinct (den, navstevnik)) as n
      from t group by 1 order by 2 desc limit 30) x),
    'zdroje', (select json_agg(x) from (select coalesce(zdroj, '') as k, count(*) as n from t where vstup group by 1 order by 2 desc limit 20) x),
    'kampane', (select json_agg(x) from (select kampan as k, count(*) as n from t where vstup and kampan is not null group by 1 order by 2 desc limit 15) x),
    'zariadenia', (select json_agg(x) from (select coalesce(zariadenie, '?') as k, count(distinct (den, navstevnik)) as n from t group by 1 order by 2 desc) x),
    'prehliadace', (select json_agg(x) from (select coalesce(prehliadac, '?') as k, count(distinct (den, navstevnik)) as n from t group by 1 order by 2 desc limit 10) x),
    'systemy', (select json_agg(x) from (select coalesce(system, '?') as k, count(distinct (den, navstevnik)) as n from t group by 1 order by 2 desc limit 10) x),
    'jazyky', (select json_agg(x) from (select coalesce(jazyk, '?') as k, count(distinct (den, navstevnik)) as n from t group by 1 order by 2 desc limit 10) x),
    'udalosti', (select json_agg(x) from (select udalost as k, count(*) as n from t where udalost is not null group by 1 order by 2 desc) x),
    'hodiny', (select json_agg(x) from (select extract(hour from cas at time zone 'Europe/Bratislava')::int as k, count(*) as n
      from t where udalost is null group by 1 order by 1) x),
    'teraz_online', (select count(distinct navstevnik) from navstevy where cas > now() - interval '30 minutes')
  ) into r;
  return r;
end $$;
revoke all on function public.navstevy_prehlad(date,date) from public;
grant execute on function public.navstevy_prehlad(date,date) to authenticated;
