export function oauthCode(response:string,redirect:string){
 const actual=new URL(response),expected=new URL(redirect);
 if(actual.origin!==expected.origin||actual.pathname!==expected.pathname)throw new Error('Retorno de autenticação inválido.');
 if(actual.searchParams.has('error'))throw new Error('Login com Google cancelado ou recusado.');
 const code=actual.searchParams.get('code');
 if(!code)throw new Error('O Google não concluiu a autenticação. Tente novamente.');
 return code;
}
