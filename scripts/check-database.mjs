import { PGlite } from '@electric-sql/pglite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const db = new PGlite();
await db.exec(`create schema auth; create role anon; create role authenticated;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated, anon;
grant execute on function auth.uid() to authenticated, anon;`);
await db.exec(await readFile('supabase/migrations/202612020001_initial.sql','utf8'));
const A='11111111-1111-4111-8111-111111111111', B='22222222-2222-4222-8222-222222222222';
await db.query('insert into auth.users values ($1),($2)',[A,B]);
const checks=[];
async function asUser(id){await db.exec('reset role'); await db.query("select set_config('request.jwt.claim.sub', $1, false)",[id]);await db.exec('set role authenticated');}
await asUser(A);
const collection=(await db.query("insert into public.colecoes(nome) values ('Estudo') returning id")).rows[0].id;
const video=(await db.query("insert into public.videos(youtube_id,titulo,colecao_id) values ('dQw4w9WgXcQ','Memória e conhecimento',$1) returning id",[collection])).rows[0].id;
await db.query("insert into public.anotacoes(video_id,segundo,conteudo) values ($1,42,'Organização do conhecimento')",[video]);
await db.query('insert into public.historico(video_id,posicao_segundos) values ($1,42)',[video]);
assert.equal((await db.query("select * from public.pesquisar('conhecimento')")).rows.length,2); checks.push('FTS retorna vídeo e nota reais');
await asUser(B);
for(const t of ['perfis','colecoes','videos','historico','anotacoes']){
const rows=(await db.query(`select * from public.${t}`)).rows;
assert.equal(rows.length,t==='perfis'?1:0);
} checks.push('Usuário B não lê dados de A nas cinco tabelas');
assert.equal((await db.query("select * from public.pesquisar('conhecimento')")).rows.length,0);checks.push('Pesquisa respeita RLS');
assert.equal((await db.query("update public.videos set titulo='Invadido' where id=$1 returning id",[video])).rows.length,0);
assert.equal((await db.query('delete from public.videos where id=$1 returning id',[video])).rows.length,0);checks.push('Atualização e exclusão de terceiros bloqueadas');
async function mustFail(sql,args,label){let failed=false;try{await db.query(sql,args)}catch{failed=true}assert.ok(failed,label);checks.push(label)}
await mustFail("insert into public.anotacoes(video_id,segundo,conteudo) values ($1,0,'Ataque')",[video],'FK composta bloqueia nota em vídeo alheio');
await mustFail("insert into public.videos(proprietario_id,youtube_id,titulo) values ($1,'abcdefghijk','Ataque')",[A],'RLS bloqueia inserção em nome de terceiros');
await mustFail("insert into public.videos(youtube_id,titulo,colecao_id) values ('abcdefghijk','Ataque',$1)",[collection],'FK composta bloqueia coleção alheia');
await asUser(A);
await mustFail("update public.videos set proprietario_id=$1 where id=$2",[B,video],'RLS bloqueia transferência de propriedade');
await mustFail("insert into public.anotacoes(video_id,segundo,conteudo) values ($1,-1,'Inválido')",[video],'Timestamp negativo rejeitado');
await mustFail("insert into public.videos(youtube_id,titulo) values ('dQw4w9WgXcQ','Duplicado')",[],'Vídeo duplicado por proprietário rejeitado');
await db.query('delete from public.colecoes where id=$1',[collection]);
assert.equal((await db.query('select colecao_id from public.videos where id=$1',[video])).rows[0].colecao_id,null);checks.push('Excluir coleção preserva vídeo');
await db.query('delete from public.videos where id=$1',[video]);
assert.equal((await db.query('select * from public.anotacoes')).rows.length,0);
assert.equal((await db.query('select * from public.historico')).rows.length,0);checks.push('Excluir vídeo remove notas e histórico');
await db.exec('reset role; set role anon');
await mustFail('select * from public.videos',[],'Anônimo sem acesso às tabelas privadas');
await db.exec('reset role');
const names=['perfis','colecoes','videos','historico','anotacoes'];
const tables=[];
for(const name of names){
 const columns=(await db.query(`select a.attname as name, format_type(a.atttypid,a.atttypmod) as type, not a.attnotnull as nullable, pg_get_expr(d.adbin,d.adrelid) as "default" from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where n.nspname='public' and c.relname=$1 and a.attnum>0 and not a.attisdropped order by a.attnum`,[name])).rows;
 const constraints=(await db.query(`select con.conname as name, con.contype as type, pg_get_constraintdef(con.oid) as definition, array(select attname from pg_attribute where attrelid=con.conrelid and attnum=any(con.conkey) order by array_position(con.conkey,attnum)) as columns, rc.relname as "referencedTable", rn.nspname as "referencedSchema", array(select attname from pg_attribute where attrelid=con.confrelid and attnum=any(con.confkey) order by array_position(con.confkey,attnum)) as "referencedColumns" from pg_constraint con join pg_class c on c.oid=con.conrelid join pg_namespace n on n.oid=c.relnamespace left join pg_class rc on rc.oid=con.confrelid left join pg_namespace rn on rn.oid=rc.relnamespace where n.nspname='public' and c.relname=$1`,[name])).rows;
 tables.push({name,columns,constraints});
}
await mkdir('docs/modelo',{recursive:true});
await writeFile('docs/modelo/catalogo-local.json',JSON.stringify({source:{environment:'PostgreSQL WASM PGlite local; não comprova produção'},tables},null,2));
await mkdir('outputs',{recursive:true});
await writeFile('outputs/testes-banco.json',JSON.stringify({date:new Date().toISOString(),environment:'PGlite PostgreSQL local com Auth simulado; produção pendente',checks},null,2));
console.log(`${checks.length} verificações passaram. Catálogo exportado.`);
await db.close();
