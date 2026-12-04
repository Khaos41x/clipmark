import {chromium} from '@playwright/test';
import {resolve} from 'node:path';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import assert from 'node:assert/strict';
const extension=resolve('extension/.output/chrome-mv3');
const manifest=JSON.parse(await readFile(resolve(extension,'manifest.json'),'utf8'));
assert.ok(manifest.permissions.includes('identity'));
const profile=await mkdtemp(resolve('work/oauth-extension-'));
const context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`]});
const checks=[];let exchanges=0;
try{
 let [worker]=context.serviceWorkers();if(!worker)worker=await context.waitForEvent('serviceworker');
 const id=worker.url().split('/')[2];assert.equal(id,'edfkhdiinlhnbfikhdkidkbkcdalcjbf');checks.push('ID estável e permissão identity presentes no pacote');
 const user={id:'11111111-1111-4111-8111-111111111111',email:'oauth@example.test',aud:'authenticated',role:'authenticated',app_metadata:{provider:'google'},user_metadata:{},created_at:new Date().toISOString()};
 await context.route('https://kmjbzlzhxlnkcdopopcu.supabase.co/**',async route=>{if(new URL(route.request().url()).pathname.endsWith('/token')){const u=new URL(route.request().url()),body=route.request().postDataJSON();assert.equal(u.searchParams.get('grant_type'),'pkce');assert.equal(body.auth_code,'controlled-code');assert.ok(body.code_verifier.length>=43);exchanges++;await route.fulfill({json:{access_token:'controlled-token',refresh_token:'controlled-refresh',expires_in:3600,token_type:'bearer',user}});}else await route.fulfill({json:[]});});
 await worker.evaluate(()=>{chrome.identity.launchWebAuthFlow=async details=>{const u=new URL(details.url);if(u.searchParams.get('provider')!=='google'||u.searchParams.get('code_challenge_method')!=='s256')throw new Error('OAuth sem PKCE');return chrome.identity.getRedirectURL('oauth')+'?code=controlled-code';};});
 const page=await context.newPage();await page.goto(`chrome-extension://${id}/sidepanel.html`);await page.getByRole('button',{name:'Continuar com Google',exact:true}).click();await page.locator('#study').waitFor({state:'visible'});assert.equal(exchanges,1);checks.push('Botão do painel executa fluxo Google PKCE e persiste sessão no service worker');
 await page.reload();await page.locator('#study').waitFor({state:'visible'});checks.push('Sessão da extensão é recuperada após reabrir o painel');
 await page.getByRole('button',{name:'Configurações e conta',exact:true}).click();await page.getByRole('button',{name:'Sair',exact:true}).click();await page.locator('#auth').waitFor({state:'visible'});
 await worker.evaluate(()=>{chrome.identity.launchWebAuthFlow=async()=>{throw new Error('Cancelled');};});await page.getByRole('button',{name:'Continuar com Google',exact:true}).click();await page.getByRole('status').filter({hasText:'cancelado'}).waitFor();assert.ok(await page.locator('#auth').isVisible());checks.push('Cancelamento permite tentar novamente sem abrir sessão');
 await worker.evaluate(()=>{chrome.identity.launchWebAuthFlow=async()=> 'https://evil.example/oauth?code=controlled-code';});await page.getByRole('button',{name:'Continuar com Google',exact:true}).click();await page.getByRole('status').filter({hasText:'inválido'}).waitFor();assert.equal(exchanges,1);checks.push('Callback de outra origem rejeitado antes da troca por tokens');
 await writeFile('outputs/testes-oauth-extensao.json',JSON.stringify({date:new Date().toISOString(),method:'Extensão real no Chromium; Google e resposta Supabase controlados exclusivamente neste teste. Não comprova autenticação pessoal Google.',checks},null,2));console.log(`${checks.length} verificações OAuth da extensão passaram.`);
}finally{await context.close();}
