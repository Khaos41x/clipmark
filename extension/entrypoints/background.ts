import {defineBackground} from 'wxt/utils/define-background';
import {browser} from 'wxt/browser';
import {backend,saveVideo,type CurrentVideo} from '../lib/backend';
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
    case 'session':{const {data}=await c.auth.getSession();return {email:data.session?.user.email||null,autoHistory:!!(await browser.storage.local.get('autoHistory')).autoHistory};}
    case 'login':{const {error}=await c.auth.signInWithPassword({email:String(message.email),password:String(message.password)});if(error)throw error;return {ok:true};}
    case 'logout':{const {error}=await c.auth.signOut();if(error)throw error;return {ok:true};}
    case 'consent':{await browser.storage.local.set({autoHistory:message.enabled===true});return {ok:true};}
    case 'clearHistory':{const {data}=await c.auth.getUser();if(!data.user)throw new Error('Entre na conta.');const {error}=await c.from('historico').delete().eq('proprietario_id',data.user.id);if(error)throw error;return {ok:true};}
    case 'notes':{const {data:v,error}=await c.from('videos').select('id').eq('youtube_id',message.youtube_id).maybeSingle();if(error)throw error;if(!v)return {notes:[],videoId:null};const {data,error:e}=await c.from('anotacoes').select('id,segundo,conteudo').eq('video_id',v.id).order('segundo');if(e)throw e;return {notes:data||[],videoId:v.id};}
    case 'create':{const info=message.info as CurrentVideo;if(!valid(info))throw new Error('Vídeo ou timestamp inválido.');const text=String(message.text||'').trim();if(!text||text.length>20000)throw new Error('Escreva uma anotação de até 20.000 caracteres.');const id=await saveVideo(info);const {error}=await c.from('anotacoes').insert({video_id:id,segundo:info.segundo,conteudo:text});if(error)throw error;return {ok:true,videoId:id};}
    case 'history':{if(!(await browser.storage.local.get('autoHistory')).autoHistory)return {ok:false};const info=message.info as CurrentVideo;if(!valid(info))return {ok:false};const {data}=await c.auth.getSession();if(!data.session)return {ok:false};const id=await saveVideo(info);const {error}=await c.from('historico').upsert({video_id:id,proprietario_id:data.session.user.id,posicao_segundos:info.segundo,assistido_em:new Date().toISOString()},{onConflict:'video_id,proprietario_id'});if(error)throw error;return {ok:true};}
    default:return {error:'Comando não reconhecido.'};
   }
  }catch(error){return {error:error instanceof Error?error.message:'Não foi possível sincronizar. Tente novamente.'};}})().then(sendResponse);
  return true;
 });
});
function valid(info:CurrentVideo){return info&&/^[\w-]{11}$/.test(info.youtube_id)&&Number.isInteger(info.segundo)&&info.segundo>=0&&Number.isFinite(info.duracao)&&info.duracao>=0&&typeof info.titulo==='string';}
