import { test,expect } from '@playwright/test';
const user={id:'11111111-1111-4111-8111-111111111111',email:'teste@example.test',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{},created_at:'2026-12-02T00:00:00Z'};
const video={id:'v1',youtube_id:'dQw4w9WgXcQ',titulo:'Vídeo de teste controlado',autor:'Fixture de teste',descricao:'',colecao_id:null,favorito:false,duracao_segundos:300,criado_em:'2026-12-02T10:00:00Z'};
test.beforeEach(async({page})=>{
 let notes:any[]=[],videos:any[]=[{...video}],collections:any[]=[];let seq=0;
 await page.addInitScript(({user})=>{localStorage.setItem('sb-clipmark-test-auth-token',JSON.stringify({access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user}));},{user});
 await page.route('https://clipmark-test.supabase.co/**',async route=>{const req=route.request(),url=new URL(req.url()),method=req.method(),body=req.postDataJSON();if(url.pathname.includes('/auth/')){await route.fulfill({json:{user}});return;}const name=url.pathname.split('/').pop();let list=name==='videos'?videos:name==='anotacoes'?notes:name==='colecoes'?collections:[];if(method==='POST'){
 if(name==='anotacoes'){const note={...body,id:'n'+(++seq),favorito:false,criado_em:new Date().toISOString()};notes.push(note);list=[note];}
 if(name==='videos'){const saved={...video,...body,id:'v'+(++seq+1)};videos.push(saved);list=[saved];}
 if(name==='colecoes'){const saved={...body,id:'c'+(++seq)};collections.push(saved);list=[saved];}
 if(name==='pesquisar')list=[];
 }if(method==='PATCH'){for(const item of list)if(url.searchParams.get('id')==='eq.'+item.id)Object.assign(item,body);}
 if(method==='DELETE'){const id=url.searchParams.get('id')?.slice(3);if(name==='anotacoes')notes=notes.filter(x=>x.id!==id);if(name==='videos')videos=videos.filter(x=>x.id!==id);if(name==='colecoes')collections=collections.filter(x=>x.id!==id);list=[];}
 await route.fulfill({status:200,json:list,headers:{'access-control-allow-origin':'*'}});
 });
 await page.route('https://www.youtube.com/iframe_api',route=>route.fulfill({contentType:'text/javascript',body:`window.YT={Player:class { constructor(el,opts){this.s=42;el.textContent='Player controlado para testes';setTimeout(()=>opts.events.onReady(),5)} getCurrentTime(){return this.s} getDuration(){return 300} getPlayerState(){return 1} seekTo(s){this.s=s} destroy(){} }};window.onYouTubeIframeAPIReady?.();`}));
 await page.route('https://i.ytimg.com/**',route=>route.fulfill({status:204}));
});
test('biblioteca, coleção, estudo, timestamp, exportação e pesquisa',async({page})=>{
 await page.goto('/biblioteca');await expect(page.getByText(video.titulo,{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Nova coleção',exact:true}).click();await page.getByLabel('Nome da coleção').fill('Aprendizado');await page.getByRole('button',{name:'Salvar coleção',exact:true}).click();await expect(page.getByRole('link',{name:'Aprendizado',exact:true})).toBeVisible();
 await page.getByRole('link',{name:video.titulo,exact:true}).click();await expect(page.getByRole('heading',{name:video.titulo})).toBeVisible();await expect(page.getByText('Player controlado para testes')).toBeVisible();
 await expect(page.locator('.compose-head .timestamp')).toHaveText('0:42',{timeout:5000});await page.getByLabel('Nova anotação').fill('Conexão entre memória e aprendizado.');await page.getByLabel('Nova anotação').press('Control+Enter');await expect(page.locator('.study-note-list').getByText('Conexão entre memória e aprendizado.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Editar anotação',exact:true}).click();await page.getByRole('dialog',{name:'Editar anotação'}).getByRole('textbox').fill('Conhecimento revisado');await page.getByRole('button',{name:'Salvar anotação',exact:true}).click();await expect(page.locator('.study-note-list').getByText('Conhecimento revisado',{exact:true})).toBeVisible();
 const dlPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar anotações',exact:true}).click();expect((await dlPromise).suggestedFilename()).toBe('clipmark-anotacoes.md');
 await page.keyboard.press('Control+k');await page.getByRole('combobox').fill('Conhecimento');await expect(page.getByRole('option',{name:/Conhecimento revisado/})).toBeVisible();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Excluir anotação',exact:true}).click();await page.getByRole('button',{name:'Excluir',exact:true}).click();await expect(page.locator('.study-note-list').getByText('Conhecimento revisado',{exact:true})).toHaveCount(0);
});
test('adiciona URL, edita título e remove vídeo',async({page})=>{
 await page.goto('/biblioteca');await page.getByRole('button',{name:'Adicionar vídeo',exact:true}).first().click();await page.getByLabel('URL do YouTube').fill('https://youtu.be/abcdefghijk');await page.getByLabel('Título',{exact:false}).fill('Nova descoberta');await page.getByRole('button',{name:'Salvar vídeo',exact:true}).click();await expect(page.getByRole('link',{name:'Nova descoberta',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Editar Nova descoberta',exact:true}).click();await page.getByLabel('Título',{exact:true}).fill('Descoberta revisada');await page.getByRole('button',{name:'Salvar alterações',exact:true}).click();await expect(page.getByRole('link',{name:'Descoberta revisada',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Excluir Descoberta revisada',exact:true}).click();await page.getByRole('button',{name:'Excluir',exact:true}).click();await expect(page.getByRole('link',{name:'Descoberta revisada',exact:true})).toHaveCount(0);
});
test('layout móvel, tema e pesquisa por teclado',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.getByRole('heading',{name:'O que você quer lembrar?'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('button',{name:'Alternar tema'}).click();await page.keyboard.press('Control+k');await expect(page.getByRole('dialog',{name:'Pesquisa universal'})).toBeVisible();await page.keyboard.press('Escape');await page.screenshot({path:'work/hub-mobile.png',fullPage:true});
});
test('captura visual desktop com dados controlados',async({page})=>{await page.setViewportSize({width:1440,height:1000});await page.goto('/estudo/v1');await expect(page.getByRole('heading',{name:video.titulo})).toBeVisible();await page.screenshot({path:'work/hub-desktop.png',fullPage:true});});
