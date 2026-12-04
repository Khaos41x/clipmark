import {defineBackground} from 'wxt/utils/define-background';
import {browser} from 'wxt/browser';
import {backend,saveVideo,type CurrentVideo} from '../lib/backend';
import {oauthCode} from '../lib/oauth-callback';
export default defineBackground(()=>{
 browser.sidePanel.setPanelBehavior({openPanelOnActionClick:true}).catch(()=>{});
 // Content scripts never receive Auth tokens or passwords.
 browser.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  const panel=sender.url===browser.runtime.getURL('/sidepanel.html');
  const content=!!sender.tab?.id && /^https:\/\/www\.youtube\.com\//.test(sender.url||'');
  if(!panel && !(content&&message?.type==='history'))return;
  (async()=>{try{
   const c=backend();
   switch(message?.type){
    case 'session':{const {data}=await c.auth.getSession();return {userId:data.session?.user.id||null,email:data.session?.user.email||null,autoHistory:!!(await browser.storage.local.get('autoHistory')).autoHistory};}
    case 'login':{const {error}=await c.auth.signInWithPassword({email:String(message.email),password:String(message.password)});if(error)throw error;return {ok:true};}
    case 'google':{const redirect=browser.identity.getRedirectURL('oauth');const {data,error}=await c.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect,skipBrowserRedirect:true,queryParams:{prompt:'select_account'}}});if(error)throw error;if(!data.url)throw new Error('Não foi possível iniciar o login com Google.');let response:string|undefined;try{response=await browser.identity.launchWebAuthFlow({url:data.url,interactive:true});}catch{throw new Error('Login com Google cancelado ou indisponível. Tente novamente.');}if(!response)throw new Error('Login com Google cancelado.');const result=await c.auth.exchangeCodeForSession(oauthCode(response,redirect));if(result.error)throw result.error;if(!result.data.session)throw new Error('Não foi possível abrir sua sessão.');return {ok:true};}
    case 'logout':{const {error}=await c.auth.signOut();if(error)throw error;return {ok:true};}
    case 'consent':{await browser.storage.local.set({autoHistory:message.enabled===true});return {ok:true};}
    case 'clearHistory':{const {data}=await c.auth.getUser();if(!data.user)throw new Error('Entre na conta.');const {error}=await c.from('historico').delete().eq('proprietario_id',data.user.id);if(error)throw error;return {ok:true};}
    case 'notes':{const {data:v,error}=await c.from('videos').select('id').eq('youtube_id',message.youtube_id).maybeSingle();if(error)throw error;if(!v)return {notes:[],videoId:null};const {data,error:e}=await c.from('anotacoes').select('id,segundo,conteudo,favorito').eq('video_id',v.id).order('segundo');if(e)throw e;return {notes:data||[],videoId:v.id};}
    case 'create':{const info=message.info as CurrentVideo;if(!valid(info))throw new Error('Vídeo ou timestamp inválido.');const text=String(message.text||'');if(!text.trim()||text.length>20000)throw new Error('Escreva uma anotação de até 20.000 caracteres.');const id=await saveVideo(info);const row={video_id:id,segundo:info.segundo,conteudo:text,...(typeof message.id==='string'&&/^[\da-f-]{36}$/i.test(message.id)?{id:message.id}:{})};const {error}=await c.from('anotacoes').upsert(row);if(error)throw error;return {ok:true,videoId:id};}
    case 'updateNote':{const text=String(message.text||'');if(!text.trim()||text.length>20000)throw new Error('Escreva uma anotação de até 20.000 caracteres.');const {error}=await c.from('anotacoes').update({conteudo:text}).eq('id',String(message.id));if(error)throw error;return {ok:true};}
    case 'favoriteNote':{const {error}=await c.from('anotacoes').update({favorito:message.favorite===true}).eq('id',String(message.id));if(error)throw error;return {ok:true};}
    case 'deleteNote':{const {error}=await c.from('anotacoes').delete().eq('id',String(message.id));if(error)throw error;return {ok:true};}
    case 'history':{if(!(await browser.storage.local.get('autoHistory')).autoHistory)return {ok:false};const info=message.info as CurrentVideo;if(!valid(info))return {ok:false};const {data}=await c.auth.getSession();if(!data.session)return {ok:false};const id=await saveVideo(info);const {error}=await c.from('historico').upsert({video_id:id,proprietario_id:data.session.user.id,posicao_segundos:info.segundo,assistido_em:new Date().toISOString()},{onConflict:'video_id,proprietario_id'});if(error)throw error;return {ok:true};}
    default:return {error:'Comando não reconhecido.'};
   }
  }catch(error){return {error:error instanceof Error?error.message:'Não foi possível sincronizar. Tente novamente.'};}})().then(sendResponse);
  return true;
 });
});
function valid(info:CurrentVideo){return info&&/^[\w-]{11}$/.test(info.youtube_id)&&Number.isInteger(info.segundo)&&info.segundo>=0&&Number.isFinite(info.duracao)&&info.duracao>=0&&typeof info.titulo==='string';}
