-- LoveCheck: reconhece a compra mesmo com o e-mail do Gmail escrito com ou sem pontos (ou com +apelido).
-- Rode no Supabase: SQL Editor → New query → cole tudo → Run. Pode rodar de novo sem problema.

-- e-mail "normalizado": minúsculo, sem espaços e, no Gmail, sem os pontos e sem o +apelido
-- (ana.silva@gmail.com, anasilva@gmail.com e AnaSilva+casamento@gmail.com são a mesma caixa de entrada)
create or replace function public.email_norm(e text) returns text
language sql immutable as $$
  select case
    when split_part(lower(trim(coalesce(e, ''))), '@', 2) in ('gmail.com', 'googlemail.com')
      then replace(split_part(split_part(lower(trim(e)), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else lower(trim(coalesce(e, '')))
  end;
$$;

create or replace function public.meus_acessos() returns setof text
language sql stable security definer set search_path = public as $$
  with eu as (select public.email_norm(auth.jwt() ->> 'email') as em),
  minhas as (
    select c.produto, c.plano_meses as meses, c.expira_em + case when c.plano_meses = 1 then interval '3 days' else interval '0' end as fim
    from public.compras c, eu
    where c.status = 'aprovado' and (
      public.email_norm(c.email) = eu.em
      or public.email_norm(c.email) in (
        select public.email_norm(p.dono_email) from public.planner p
        where p.membros @> array[lower(coalesce(auth.jwt() ->> 'email', ''))] and p.dono_email is not null
      )
    )
  )
  select distinct produto from minhas where fim is null or fim > now()
  union all
  select 'planner_expirou:' || to_char(max(fim) at time zone 'America/Sao_Paulo', 'YYYY-MM-DD')
  from minhas where produto = 'planner' and fim <= now()
  having count(*) > 0
  union all
  -- validade do plano em uso, para a lateral do app: 'planner_ate:AAAA-MM-DD:meses'
  select 'planner_ate:' || to_char(max(fim) at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') || ':' || coalesce(max(meses), 0)
  from minhas where produto = 'planner' and fim > now()
  having count(*) > 0;
$$;
revoke all on function public.meus_acessos() from public, anon;
grant execute on function public.meus_acessos() to authenticated;

create index if not exists compras_email_norm_idx on public.compras (public.email_norm(email));
analyze public.compras;
