import { test,expect } from '@playwright/test';
const user={id:'11111111-1111-4111-8111-111111111111',email:'teste@example.test',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{},created_at:'2026-12-02T00:00:00Z'};
const video={id:'v1',youtube_id:'dQw4w9WgXcQ',titulo:'Vídeo de teste controlado',autor:'Fixture de teste',descricao:'',colecao_id:null,favorito:false,duracao_segundos:300,criado_em:'2026-12-02T10:00:00Z'};
test.beforeEach(async({page})=>{
 let notes:any[]=[],videos:any[]=[{...video}],collections:any[]=[];let seq=0;
 await page.addInitScript(({user})=>{localStorage.setItem('sb-clipmark-test-auth-token',JSON.stringify({access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user}));},{user});
 await page.route('https://clipmark-test.supabase.co/**',async route=>{const req=route.request(),url=new URL(req.url()),method=req.method(),body=req.postDataJSON();if(url.pathname.includes('/auth/')){await route.fulfill({json:{user}});return;}const name=url.pathname.split('/').pop();let list=name==='videos'?videos:name==='anotacoes'?notes:name==='colecoes'?collections:[];if(method==='POST'){
 if(name==='anotacoes'){const note={...body,id:body.id||'n'+(++seq),favorito:false,criado_em:new Date().toISOString()};notes.push(note);list=[note];}
 if(name==='videos'){const saved={...video,...body,id:'v'+(++seq+1)};videos.push(saved);list=[saved];}
 if(name==='colecoes'){const saved={...body,id:'c'+(++seq)};collections.push(saved);list=[saved];}
 if(name==='pesquisar')list=[];
 }if(method==='PATCH'){for(const item of list)if(url.searchParams.get('id')==='eq.'+item.id)Object.assign(item,body);}
 if(method==='DELETE'){const id=url.searchParams.get('id')?.slice(3);if(name==='anotacoes')notes=notes.filter(x=>x.id!==id);if(name==='videos')videos=videos.filter(x=>x.id!==id);if(name==='colecoes')collections=collections.filter(x=>x.id!==id);list=[];}
 await route.fulfill({status:200,json:list,headers:{'access-control-allow-origin':'*'}});
 });
 await page.route('https://www.youtube.com/iframe_api',route=>route.fulfill({contentType:'text/javascript',body:`window.YT={Player:class { constructor(el,opts){this.s=42;this.state=1;this.opts=opts;window.__player=this;el.textContent='Player controlado para testes';setTimeout(()=>opts.events.onReady(),5);this.timer=setInterval(()=>{if(this.state===1)this.s++},1000)} getCurrentTime(){return this.s} getDuration(){return 300} getPlayerState(){return this.state} pauseVideo(){this.state=2;this.opts.events.onStateChange()} playVideo(){this.state=1;this.opts.events.onStateChange()} seekTo(s){this.s=s;this.opts.events.onStateChange()} destroy(){clearInterval(this.timer)} }};window.onYouTubeIframeAPIReady?.();`}));
 await page.route('https://i.ytimg.com/**',route=>route.fulfill({status:204}));
});
test('biblioteca, coleção, estudo, timestamp, exportação e pesquisa',async({page})=>{
 await page.goto('/biblioteca');await expect(page.getByText(video.titulo,{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Nova coleção',exact:true}).click();await page.getByLabel('Nome da coleção').fill('Aprendizado');await page.getByRole('button',{name:'Salvar coleção',exact:true}).click();await expect(page.getByRole('link',{name:'Aprendizado',exact:true})).toBeVisible();
 await page.getByRole('link',{name:video.titulo,exact:true}).click();await expect(page.getByRole('heading',{name:video.titulo})).toBeVisible();await expect(page.getByText('Player controlado para testes')).toBeVisible();
 await expect(page.locator('.capture-time>span').last()).toHaveText(/0:4\d/,{timeout:5000});await page.getByLabel('Nova anotação').fill('Conexão entre memória e aprendizado.');await page.getByLabel('Nova anotação').press('Control+Enter');await expect(page.locator('.study-note-list').getByText('Conexão entre memória e aprendizado.',{exact:true})).toBeVisible();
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

test('pausa na captura, fixa 00:23 durante um minuto e retoma apenas ao salvar',async({page})=>{
 await page.clock.install();await page.goto('/estudo/v1');await page.getByText('Player controlado para testes').waitFor();await page.clock.fastForward(1000);await page.evaluate(()=>{(window as any).__player.s=23;});
 const editor=page.getByLabel('Nova anotação');await editor.focus();await expect.poll(()=>page.evaluate(()=>(window as any).__player.state)).toBe(2);await editor.fill('# Descoberta\n\n**Conhecimento** no momento certo.');await page.clock.fastForward(60000);
 await expect(page.getByLabel('Timestamp da anotação em segundos')).toHaveValue('23');await editor.press('Control+Enter');await expect(page.locator('.study-note-list h1')).toHaveText('Descoberta');await expect.poll(()=>page.evaluate(()=>(window as any).__player.state)).toBe(1);await expect(page.locator('.study-note-list .timestamp')).toContainText('0:23');
});

test('vídeo pausado, intervenção manual e salvar sem continuar não reproduzem',async({page})=>{
 await page.goto('/estudo/v1');await page.getByText('Player controlado para testes').waitFor();await page.waitForTimeout(30);await page.evaluate(()=>{(window as any).__player.pauseVideo();});const editor=page.getByLabel('Nova anotação');await editor.fill('Já estava pausado.');await editor.press('Control+Enter');await expect(page.locator('.study-note-list')).toContainText('Já estava pausado.');expect(await page.evaluate(()=>(window as any).__player.state)).toBe(2);
 await page.evaluate(()=>{(window as any).__player.playVideo();});await editor.fill('Intervenção manual.');await page.evaluate(()=>{(window as any).__player.playVideo();(window as any).__player.pauseVideo();});await editor.press('Control+Enter');await expect(page.locator('.study-note-list')).toContainText('Intervenção manual.');expect(await page.evaluate(()=>(window as any).__player.state)).toBe(2);
 await page.evaluate(()=>{(window as any).__player.playVideo();});await editor.fill('Somente salvar.');await page.getByRole('button',{name:'Só salvar',exact:true}).click();await expect(page.locator('.study-note-list')).toContainText('Somente salvar.');expect(await page.evaluate(()=>(window as any).__player.state)).toBe(2);
});

test('falha preserva Markdown e instante, navegação e reload recuperam o rascunho',async({page})=>{
 let fail=true;await page.route('https://clipmark-test.supabase.co/rest/v1/anotacoes**',async route=>{if(fail&&route.request().method()==='POST')await route.fulfill({status:503,json:{message:'Offline controlado'}});else await route.fallback();});
 await page.goto('/estudo/v1');await page.getByText('Player controlado para testes').waitFor();await page.waitForTimeout(30);const editor=page.getByLabel('Nova anotação');await editor.fill('## Ideia preservada\n\n- [ ] Revisar');const second=await page.getByLabel('Timestamp da anotação em segundos').inputValue();await editor.press('Control+Enter');await expect(page.getByRole('status').filter({hasText:'rascunho foi preservado'})).toBeVisible();await expect(editor).toHaveValue('## Ideia preservada\n\n- [ ] Revisar');expect(await page.evaluate(()=>(window as any).__player.state)).toBe(2);
 await page.getByRole('link',{name:'Biblioteca',exact:true}).first().click();await page.getByRole('link',{name:video.titulo,exact:true}).click();await expect(editor).toHaveValue('## Ideia preservada\n\n- [ ] Revisar');await expect(page.getByLabel('Timestamp da anotação em segundos')).toHaveValue(second);await page.reload();await expect(editor).toHaveValue('## Ideia preservada\n\n- [ ] Revisar');fail=false;await editor.press('Control+Enter');await expect(page.locator('.study-note-list h2')).toHaveText('Ideia preservada');
});

test('formatação respeita seleção e undo; preview bloqueia HTML e URLs perigosas',async({page})=>{
 await page.goto('/estudo/v1');await page.getByText('Player controlado para testes').waitFor();await page.waitForTimeout(30);const editor=page.getByLabel('Nova anotação');await editor.fill('uma ideia boa');await editor.evaluate((e:HTMLTextAreaElement)=>e.setSelectionRange(4,9));await page.getByRole('button',{name:'Negrito · Ctrl+B',exact:true}).click();await expect(editor).toHaveValue('uma **ideia** boa');await editor.press('Control+z');await expect(editor).toHaveValue('uma ideia boa');await editor.press('Control+b');await expect(editor).toHaveValue(/\*\*/);
 await editor.fill('# Título\n\n- [x] Feito\n\n> Uma citação\n\n`inline`\n\n```js\nconst x = 1;\n```\n\n[seguro](https://example.com)\n\n[perigoso](javascript:alert(1))\n\n<img src=x onerror="window.pwned=1"><script>window.pwned=2</script>');await page.getByRole('button',{name:'Visualizar Markdown',exact:true}).click();const preview=page.locator('.md-preview');await expect(preview.locator('h1')).toHaveText('Título');await expect(preview.locator('blockquote')).toContainText('Uma citação');await expect(preview.locator('input[type=checkbox]')).toBeDisabled();expect(await preview.locator('script,img,svg,iframe,[onerror],a[href^="javascript:"]').count()).toBe(0);expect(await page.evaluate(()=>(window as any).pwned)).toBeUndefined();
});

test('todas as rotas em temas e larguras variadas, sem overflow',async({page})=>{
 test.setTimeout(180000);
 for(const theme of ['light','dark']){await page.addInitScript(theme=>localStorage.setItem('clipmark-theme',theme),theme);for(const width of [360,480,900,1440]){await page.setViewportSize({width,height:900});for(const route of ['/','/biblioteca','/anotacoes','/historico','/favoritos','/colecoes','/estudo/v1']){await page.goto(route);await expect(page.locator('.main')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width} ${route}`).toBe(true);if(width===900)await page.screenshot({path:`work/polish-route-${theme}-${route.replaceAll('/','_')||'home'}.png`,fullPage:true});}await page.screenshot({path:`work/polish-hub-${theme}-${width}.png`,fullPage:true});}}
});
