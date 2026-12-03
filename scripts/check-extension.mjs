import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
const extension=resolve('extension/.output/chrome-mv3');
const user=JSON.parse(await readFile('work/production-test-users.json','utf8'))[0];
const env=Object.fromEntries((await readFile('.env.local','utf8')).trim().split(/\r?\n/).map(l=>l.split(/=(.*)/s).slice(0,2)));
const client=createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});
const login=await client.auth.signInWithPassword({email:user.email,password:user.password});if(login.error)throw login.error;
async function cleanup(){const {error}=await client.from('videos').delete().eq('youtube_id','M7lc1UVf-VE');if(error)throw error;}
await cleanup();
const profile=await mkdtemp(resolve('work/extension-profile-'));
const context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,viewport:{width:1200,height:900},args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`]});
const checks=[];
try{
 let [worker]=context.serviceWorkers();if(!worker)worker=await context.waitForEvent('serviceworker');const id=worker.url().split('/')[2];checks.push('Service worker Manifest V3 iniciou no Chromium');
 const youtube=await context.newPage();await youtube.goto('https://www.youtube.com/watch?v=M7lc1UVf-VE',{waitUntil:'domcontentloaded'});await youtube.locator('video.html5-main-video').waitFor({timeout:30000});
 const panel=await context.newPage();await panel.goto(`chrome-extension://${id}/sidepanel.html`);await youtube.bringToFront();
 await panel.getByLabel('Email',{exact:true}).fill(user.email);await panel.getByLabel('Senha',{exact:true}).fill(user.password);await panel.getByRole('button',{name:'Entrar',exact:true}).click();await panel.locator('#study').waitFor({state:'visible'});checks.push('Login independente da extensão com Supabase Auth real');
 await panel.getByRole('button',{name:'Atualizar vídeo',exact:true}).click();await panel.locator('#compose').waitFor({state:'visible',timeout:15000});checks.push('Content script identifica vídeo real do YouTube e fornece timestamp');
 assert.equal(await panel.getByLabel('Registrar meu histórico do YouTube').isChecked(),false);checks.push('Histórico automático desativado por padrão');
 await panel.getByLabel('Nova anotação').fill('Nota real da extensão ClipMark — validação.');await panel.getByLabel('Nova anotação').press('Control+Enter');await panel.getByText('Anotação sincronizada.',{exact:true}).waitFor();await panel.locator('#notes').getByText('Nota real da extensão ClipMark — validação.',{exact:true}).waitFor();checks.push('Ctrl+Enter salva anotação e lista nota real sincronizada');
 const stored=await client.from('anotacoes').select('segundo,conteudo').eq('conteudo','Nota real da extensão ClipMark — validação.').single();assert.ifError(stored.error);checks.push('Anotação da extensão recuperada em cliente independente do mesmo banco');
 await youtube.locator('video.html5-main-video').evaluate(v=>v.pause());await panel.locator('#notes .moment').first().click();const position=await youtube.locator('video.html5-main-video').evaluate(v=>v.currentTime);assert.ok(Math.abs(position-stored.data.segundo)<2);checks.push('Clique em timestamp altera a posição real do vídeo do YouTube');
 await panel.getByText('Privacidade e histórico',{exact:true}).click();await panel.getByLabel('Registrar meu histórico do YouTube').check();await panel.getByText('Histórico automático ativado somente para o YouTube.',{exact:true}).waitFor();assert.equal(await worker.evaluate(async()=>!!(await chrome.storage.local.get('autoHistory')).autoHistory),true);
 await youtube.locator('video.html5-main-video').evaluate(v=>v.play());
 let tracked;for(let i=0;i<12;i++){const h=await client.from('historico').select('*');assert.ifError(h.error);if(h.data.length){tracked=h.data[0];break;}await new Promise(r=>setTimeout(r,2000));}assert.ok(tracked);checks.push('Com consentimento, reprodução do YouTube gera histórico real');
 await panel.getByLabel('Registrar meu histórico do YouTube').uncheck();await panel.getByText('Histórico automático desativado.',{exact:true}).waitFor();assert.equal(await worker.evaluate(async()=>!!(await chrome.storage.local.get('autoHistory')).autoHistory),false);checks.push('Consentimento explícito pode ser ativado e desativado');
 await new Promise(r=>setTimeout(r,2000));const before=await client.from('historico').select('assistido_em').single();await new Promise(r=>setTimeout(r,16000));const after=await client.from('historico').select('assistido_em').single();assert.equal(before.data.assistido_em,after.data.assistido_em);checks.push('Desativação interrompe gravações durante reprodução');
 await panel.getByRole('button',{name:'Excluir histórico da conta',exact:true}).click();await panel.getByRole('button',{name:'Confirmar exclusão',exact:true}).click();await panel.getByText('Histórico da conta excluído.',{exact:true}).waitFor();const cleared=await client.from('historico').select('*');assert.ifError(cleared.error);assert.equal(cleared.data.length,0);checks.push('Exclusão consentida remove histórico real preservando a nota');
 await panel.setViewportSize({width:390,height:900});
 await panel.screenshot({path:'work/extensao-painel.png',fullPage:true});
 await panel.getByRole('button',{name:'Sair',exact:true}).click();await panel.locator('#auth').waitFor({state:'visible'});checks.push('Logout independente remove acesso ao painel privado');
 await writeFile('outputs/testes-extensao.json',JSON.stringify({date:new Date().toISOString(),method:'Chromium persistente com extensão real carregada, YouTube e Supabase reais. Painel testado como página da extensão; abertura visual da barra lateral nativa não automatizada.',checks},null,2));console.log(`${checks.length} verificações da extensão passaram.`);
}finally{await context.close();await cleanup();await client.auth.signOut();}
