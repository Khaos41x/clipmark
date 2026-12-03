begin;

create table public.perfis (
 id uuid primary key references auth.users(id) on delete cascade,
 nome text not null default 'Meu espaço' check (char_length(btrim(nome)) between 1 and 100),
 criado_em timestamptz not null default now()
);
create table public.colecoes (
 id uuid primary key default gen_random_uuid(),
 proprietario_id uuid not null default auth.uid() references public.perfis(id) on delete cascade,
 nome text not null check (char_length(btrim(nome)) between 1 and 100),
 criado_em timestamptz not null default now(),
 unique(id, proprietario_id)
);
create unique index colecoes_nome_unico on public.colecoes(proprietario_id, lower(btrim(nome)));
create table public.videos (
 id uuid primary key default gen_random_uuid(),
 proprietario_id uuid not null default auth.uid() references public.perfis(id) on delete cascade,
 youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
 titulo text not null check (char_length(btrim(titulo)) between 1 and 300),
 autor text not null default '' check (char_length(autor) <= 300),
 descricao text not null default '' check (char_length(descricao) <= 10000),
 colecao_id uuid,
 favorito boolean not null default false,
 duracao_segundos integer check (duracao_segundos >= 0),
 criado_em timestamptz not null default now(),
 busca tsvector generated always as (to_tsvector('portuguese'::regconfig, titulo || ' ' || autor || ' ' || descricao)) stored,
 unique(id, proprietario_id), unique(proprietario_id, youtube_id),
 foreign key(colecao_id, proprietario_id) references public.colecoes(id, proprietario_id) on delete set null (colecao_id)
);
create table public.historico (
 id uuid primary key default gen_random_uuid(),
 proprietario_id uuid not null default auth.uid() references public.perfis(id) on delete cascade,
 video_id uuid not null,
 posicao_segundos integer not null default 0 check (posicao_segundos >= 0),
 assistido_em timestamptz not null default now(),
 unique(video_id, proprietario_id),
 foreign key(video_id, proprietario_id) references public.videos(id, proprietario_id) on delete cascade
);
create table public.anotacoes (
 id uuid primary key default gen_random_uuid(),
 proprietario_id uuid not null default auth.uid() references public.perfis(id) on delete cascade,
 video_id uuid not null,
 segundo integer not null check (segundo >= 0),
 conteudo text not null check (char_length(btrim(conteudo)) between 1 and 20000),
 favorito boolean not null default false,
 criado_em timestamptz not null default now(),
 atualizado_em timestamptz not null default now(),
 busca tsvector generated always as (to_tsvector('portuguese'::regconfig, conteudo)) stored,
 foreign key(video_id, proprietario_id) references public.videos(id, proprietario_id) on delete cascade
);
create index videos_busca on public.videos using gin(busca);
create index anotacoes_busca on public.anotacoes using gin(busca);
create index videos_colecao on public.videos(colecao_id, proprietario_id);
create index videos_usuario on public.videos(proprietario_id, criado_em desc);
create index anotacoes_video on public.anotacoes(video_id, proprietario_id, segundo);
create index anotacoes_usuario on public.anotacoes(proprietario_id, criado_em desc);
create index historico_recente on public.historico(proprietario_id, assistido_em desc);

create function public.criar_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.perfis(id) values (new.id);
 return new;
end; $$;
create trigger novo_usuario after insert on auth.users for each row execute function public.criar_perfil();
revoke all on function public.criar_perfil() from public;

create function public.atualizar_anotacao() returns trigger language plpgsql set search_path = '' as $$
begin new.atualizado_em = now(); return new; end; $$;
create trigger anotacao_atualizada before update on public.anotacoes for each row execute function public.atualizar_anotacao();

alter table public.perfis enable row level security;
create policy perfil_ler on public.perfis for select to authenticated using (id = (select auth.uid()));
create policy perfil_editar on public.perfis for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
do $$ declare t text; begin
 foreach t in array array['colecoes','videos','historico','anotacoes'] loop
  execute format('alter table public.%I enable row level security', t);
  execute format('create policy dados_proprios on public.%I for all to authenticated using (proprietario_id = (select auth.uid())) with check (proprietario_id = (select auth.uid()))', t);
 end loop;
end $$;
grant usage on schema public to authenticated;
grant select, update on public.perfis to authenticated;
grant select, insert, update, delete on public.colecoes, public.videos, public.historico, public.anotacoes to authenticated;
revoke all on public.perfis, public.colecoes, public.videos, public.historico, public.anotacoes from anon;

create function public.pesquisar(termo text)
returns table(tipo text, id uuid, titulo text, video_id uuid, segundo integer)
language sql stable security invoker set search_path = '' as $$
 select 'video', v.id, v.titulo, v.id, 0 from public.videos v
 where v.busca @@ websearch_to_tsquery('portuguese', left(termo, 200))
 union all
 select 'anotacao', a.id, a.conteudo, a.video_id, a.segundo from public.anotacoes a
 where a.busca @@ websearch_to_tsquery('portuguese', left(termo, 200))
 union all
 select 'colecao', c.id, c.nome, null::uuid, 0 from public.colecoes c
 where c.nome ilike '%' || left(termo, 200) || '%'
 limit 60;
$$;
revoke all on function public.pesquisar(text) from public;
grant execute on function public.pesquisar(text) to authenticated;
commit;
