import {test,expect} from '@playwright/test';
test('hub inicia Google com PKCE e callback da aplicação',async({page})=>{
 let authorize='';
 await page.route('https://clipmark-test.supabase.co/auth/v1/authorize**',async route=>{authorize=route.request().url();await route.fulfill({contentType:'text/html',body:'<p>Provedor controlado para teste OAuth</p>'});});
 await page.goto('/');await page.getByRole('button',{name:'Continuar com Google',exact:true}).click();await expect(page.getByText('Provedor controlado para teste OAuth')).toBeVisible();
 const u=new URL(authorize);expect(u.searchParams.get('provider')).toBe('google');expect(u.searchParams.get('redirect_to')).toBe('http://127.0.0.1:4173/');expect(u.searchParams.get('code_challenge_method')).toBe('s256');expect(u.searchParams.get('code_challenge')).toBeTruthy();
});
test('hub troca código PKCE por sessão e recupera biblioteca',async({page})=>{
 const user={id:'11111111-1111-4111-8111-111111111111',email:'oauth@example.test',aud:'authenticated',app_metadata:{provider:'google'},user_metadata:{},created_at:'2026-12-03T00:00:00Z'};
 await page.addInitScript(()=>localStorage.setItem('sb-clipmark-test-auth-token-code-verifier',JSON.stringify('verificador-controlado')));
 let exchanged=false;
 await page.route('https://clipmark-test.supabase.co/**',async route=>{const u=new URL(route.request().url());if(u.pathname.endsWith('/token')){const data=route.request().postDataJSON();expect(u.searchParams.get('grant_type')).toBe('pkce');expect(data.auth_code).toBe('codigo-controlado');expect(data.code_verifier).toBe('verificador-controlado');exchanged=true;await route.fulfill({json:{access_token:'test-token',refresh_token:'test-refresh',expires_in:3600,token_type:'bearer',user}});}else await route.fulfill({json:u.pathname.endsWith('/user')?user:[]});});
 await page.goto('/?code=codigo-controlado');await expect(page.getByRole('heading',{name:'O que você quer lembrar?'})).toBeVisible();expect(exchanged).toBe(true);
});
test('cancelamento OAuth mostra recuperação sem abrir sessão',async({page})=>{
 await page.goto('/?error=access_denied');await expect(page.getByRole('alert')).toContainText('Não foi possível concluir o login com Google');await expect(page.getByRole('button',{name:'Continuar com Google',exact:true})).toBeEnabled();await expect(page.getByRole('heading',{name:'O que você quer lembrar?'})).toHaveCount(0);
});
