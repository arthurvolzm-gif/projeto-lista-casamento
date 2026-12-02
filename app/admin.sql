-- Planner LoveCheck: sugestões de produtos da Lojinha e o painel do administrador (/admin).
-- Rode no Supabase: SQL Editor → New query → cole tudo → Run. Pode rodar de novo sem problema.
-- (Rode antes o app/planner.sql e o app/acessos.sql, se ainda não rodou.)

-- 1. Quem pode abrir o painel /admin.
--    Este arquivo fica num repositório público, então o e-mail do administrador NÃO fica escrito aqui.
--    Depois de rodar este arquivo, rode UMA vez, trocando pelo seu e-mail de login no app:
--      insert into public.admins (email) values ('seu-email@exemplo.com') on conflict do nothing;
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;   -- sem políticas: ninguém lê pelo app

create or replace function public.sou_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.sou_admin() from public, anon;
grant execute on function public.sou_admin() to authenticated;

-- 2. Sugestões de produtos que os clientes mandam pela Lojinha
create table if not exists public.sugestoes (
  id bigserial primary key,
  criado_em timestamptz not null default now(),
  user_id uuid default auth.uid(),
  email text default (auth.jwt() ->> 'email'),
  categoria text,
  texto text not null,
  lida boolean not null default false
);
alter table public.sugestoes enable row level security;
drop policy if exists "sugestoes_enviar" on public.sugestoes;
create policy "sugestoes_enviar" on public.sugestoes for insert to authenticated
  with check (user_id = auth.uid() and char_length(texto) between 3 and 1000 and lida = false);
-- ninguém lê pelo app: só o painel, pelas funções abaixo

-- 3. Funções do painel (todas conferem se quem chama é administrador)
create or replace function public.admin_resumo() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return json_build_object(
    'usuarios', (select count(*) from auth.users),
    'usuarios_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'ativos_7d', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'compras_ativas', (select count(*) from public.compras where produto = 'planner' and status = 'aprovado' and (expira_em is null or expira_em > now())),
    'compras_vencidas', (select count(*) from public.compras where produto = 'planner' and status = 'aprovado' and expira_em <= now()),
    'canceladas', (select count(*) from public.compras where status = 'cancelado'),
    'sugestoes_novas', (select count(*) from public.sugestoes where not lida),
    'planos', (select coalesce(json_object_agg(coalesce(plano_meses::text, 'sem prazo'), n), '{}'::json)
               from (select plano_meses, count(*) n from public.compras where produto = 'planner' and status = 'aprovado' group by plano_meses) x),
    'eventos_24h', (select count(*) from public.webhook_eventos where recebido_em > now() - interval '24 hours')
  );
end $$;

create or replace function public.admin_sugestoes() returns setof public.sugestoes
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return query select * from public.sugestoes order by lida, criado_em desc limit 1000;
end $$;

create or replace function public.admin_marcar_sugestao(p_id bigint, p_lida boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  update public.sugestoes set lida = p_lida where id = p_id;
end $$;

create or replace function public.admin_apagar_sugestao(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  delete from public.sugestoes where id = p_id;
end $$;

create or replace function public.admin_compras() returns setof public.compras
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return query select * from public.compras order by atualizado_em desc limit 2000;
end $$;

-- clientes: conta, último acesso, se já preencheu o planner e quantos produtos tem no carrinho da Lojinha
create or replace function public.admin_usuarios()
returns table (email text, criado_em timestamptz, ultimo_acesso timestamptz, provedor text,
               casal text, data_casamento text, carrinho int, tem_compra boolean)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return query
  select u.email::text, u.created_at, u.last_sign_in_at,
         coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
         nullif(trim(concat_ws(' & ', p.dados #>> '{perfil,noiva}', p.dados #>> '{perfil,noivo}')), ''),
         p.dados #>> '{perfil,data}',
         coalesce(jsonb_array_length(case when jsonb_typeof(p.dados -> 'carrinho') = 'array' then p.dados -> 'carrinho' end), 0),
         exists (select 1 from public.compras c where lower(c.email) = lower(u.email) and c.status = 'aprovado')
  from auth.users u
  left join public.planner p on p.user_id = u.id
  order by u.created_at desc
  limit 3000;
end $$;

-- produtos mais guardados no carrinho (pelo link do produto)
create or replace function public.admin_carrinho() returns table (link text, pessoas bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return query
  select x.l, count(*) from public.planner p,
    lateral jsonb_array_elements_text(case when jsonb_typeof(p.dados -> 'carrinho') = 'array' then p.dados -> 'carrinho' else '[]'::jsonb end) as x(l)
  group by x.l order by 2 desc limit 200;
end $$;

create or replace function public.admin_eventos() returns setof public.webhook_eventos
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return query select * from public.webhook_eventos order by recebido_em desc limit 200;
end $$;

-- liberar ou estender o acesso de alguém pelo painel
create or replace function public.admin_liberar(p_email text, p_meses int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  insert into public.compras (email, produto, status, pedido, plano_meses, expira_em, atualizado_em)
  values (lower(trim(p_email)), 'planner', 'aprovado', 'manual', nullif(p_meses, 0),
          case when p_meses > 0 then now() + make_interval(months => p_meses) end, now())
  on conflict (email, produto) do update set status = 'aprovado', atualizado_em = now(),
    plano_meses = coalesce(nullif(p_meses, 0), public.compras.plano_meses),
    expira_em = case when p_meses > 0 then greatest(coalesce(public.compras.expira_em, now()), now()) + make_interval(months => p_meses) else null end;
end $$;

-- série dos últimos 30 dias para o gráfico do painel: contas novas e vendas aprovadas (avisos da Zuptos) por dia
create or replace function public.admin_serie() returns table (dia date, contas bigint, vendas bigint)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.sou_admin() then raise exception 'sem permissão'; end if;
  return query
  select d::date,
    (select count(*) from auth.users u where (u.created_at at time zone 'America/Sao_Paulo')::date = d::date),
    (select count(*) from public.webhook_eventos w where w.resultado like 'aprovado%' and (w.recebido_em at time zone 'America/Sao_Paulo')::date = d::date)
  from generate_series((now() at time zone 'America/Sao_Paulo')::date - 29, (now() at time zone 'America/Sao_Paulo')::date, interval '1 day') d
  order by 1;
end $$;

do $$ declare f text; begin
  foreach f in array array['admin_resumo()', 'admin_sugestoes()', 'admin_marcar_sugestao(bigint, boolean)', 'admin_apagar_sugestao(bigint)',
    'admin_compras()', 'admin_usuarios()', 'admin_carrinho()', 'admin_eventos()', 'admin_liberar(text, int)', 'admin_serie()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
