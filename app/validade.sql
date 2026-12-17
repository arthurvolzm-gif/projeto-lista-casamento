-- Validade do acesso na lateral do app ("Acesso válido por X dias").
-- Rode este arquivo uma vez no SQL Editor do Supabase. É a mesma função meus_acessos de antes,
-- agora devolvendo também 'planner_ate:AAAA-MM-DD:meses' para quem tem plano com prazo.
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
  select 'planner_ate:' || to_char(max(fim) at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') || ':' || coalesce(max(meses), 0)
  from minhas where produto = 'planner' and fim > now()
  having count(*) > 0;
$$;
revoke all on function public.meus_acessos() from public, anon;
grant execute on function public.meus_acessos() to authenticated;
