-- Planner LoveCheck: índices para o app continuar rápido com muitos usuários.
-- Rode no Supabase: SQL Editor → New query → cole tudo → Run. Pode rodar de novo sem problema.
-- Sem eles, cada login procura a compra e o planner compartilhado lendo a tabela inteira;
-- com eles, a busca vai direto na linha certa, com 100 ou com 100 mil clientes.

-- compras: o app procura pelo e-mail (sem diferença de maiúsculas) a cada login
create index if not exists compras_email_lower_idx on public.compras (lower(email));

-- planner: quem tem o planner compartilhado com o meu e-mail
create index if not exists planner_membros_idx on public.planner using gin (membros);
create index if not exists planner_dono_email_lower_idx on public.planner (lower(dono_email));

-- avisos da Zuptos: o painel e o gráfico leem os mais recentes
create index if not exists webhook_eventos_recebido_idx on public.webhook_eventos (recebido_em desc);

-- sugestões da Lojinha: o painel lista as novas primeiro (só se o app/admin.sql já foi rodado)
do $$ begin
  if to_regclass('public.sugestoes') is not null then
    create index if not exists sugestoes_lida_criado_idx on public.sugestoes (lida, criado_em desc);
  end if;
end $$;

-- regras de segurança do planner escritas do jeito que usa o índice (membros @> array[...])
-- e lendo o login uma vez por consulta, não uma vez por linha
drop policy if exists "planner_ler" on public.planner;
drop policy if exists "planner_criar" on public.planner;
drop policy if exists "planner_editar" on public.planner;
create policy "planner_ler" on public.planner for select
  using ((select auth.uid()) = user_id or membros @> array[(select lower(coalesce(auth.jwt() ->> 'email', '')))]);
create policy "planner_criar" on public.planner for insert
  with check ((select auth.uid()) = user_id);
create policy "planner_editar" on public.planner for update
  using ((select auth.uid()) = user_id or membros @> array[(select lower(coalesce(auth.jwt() ->> 'email', '')))])
  with check ((select auth.uid()) = user_id or membros @> array[(select lower(coalesce(auth.jwt() ->> 'email', '')))]);

-- acesso de quem entra (mesma regra de antes, agora usando o índice)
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

-- busca da compra pelo e-mail normalizado (Gmail com ou sem pontos)
create index if not exists compras_email_norm_idx on public.compras (public.email_norm(email));

analyze public.compras;
analyze public.planner;
