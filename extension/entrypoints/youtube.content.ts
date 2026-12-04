import {defineContentScript} from 'wxt/utils/define-content-script';
import {browser} from 'wxt/browser';
import {CaptureLease,type Capture} from '../../shared/capture';
export default defineContentScript({matches:['https://www.youtube.com/*'],main(ctx){
 const lease=new CaptureLease(),documentId=crypto.randomUUID();let navigating=false,video:HTMLVideoElement|null=null,videoListeners:(()=>void)|null=null;
 const context=()=>`${documentId}:${new URL(location.href).searchParams.get('v')}`;
 function current(){const id=new URL(location.href).searchParams.get('v'),v=document.querySelector<HTMLVideoElement>('video.html5-main-video'),domId=document.querySelector('ytd-watch-flexy')?.getAttribute('video-id');if(navigating||!id||!/^[\w-]{11}$/.test(id)||!v||v.readyState<1||!Number.isFinite(v.currentTime)||(domId&&domId!==id))return null;return {youtube_id:id,titulo:document.querySelector('h1.ytd-watch-metadata')?.textContent?.trim()||document.title.replace(/ - YouTube$/,''),canal:document.querySelector('#owner #channel-name')?.textContent?.trim()||'',segundo:Math.floor(v.currentTime),duracao:Math.floor(Number.isFinite(v.duration)?v.duration:0),paused:v.paused,context:context()};}
 function notify(){browser.runtime.sendMessage({type:'contextChanged'}).catch(()=>{});}
 function bind(){const next=document.querySelector<HTMLVideoElement>('video.html5-main-video');if(next===video)return;videoListeners?.();lease.invalidate();video=next;if(!video)return;const v=video;const state=()=>{lease.state(v.paused);notify();},seek=()=>{lease.invalidate();notify();},metadata=()=>{lease.invalidate();notify();};v.addEventListener('play',state);v.addEventListener('pause',state);v.addEventListener('seeking',seek);v.addEventListener('loadedmetadata',metadata);videoListeners=()=>{v.removeEventListener('play',state);v.removeEventListener('pause',state);v.removeEventListener('seeking',seek);v.removeEventListener('loadedmetadata',metadata);};}
 const listener=(message:any,_sender:any,sendResponse:(r:unknown)=>void)=>{
  bind();const info=current(),v=video;
  if(message?.type==='current'){sendResponse({info});return;}
  if(message?.type==='capture'){if(!info||!v||message.youtube_id!==info.youtube_id){sendResponse({error:'O vídeo mudou. Revise o contexto antes de anotar.'});return;}const capture=lease.begin(context(),v.currentTime,!v.paused&&!v.ended);if(!v.paused)v.pause();sendResponse({info,capture});return;}
  if(message?.type==='invalidateCapture'){lease.invalidate();sendResponse({ok:true});return;}
  if(message?.type==='resume'){const c=message.capture as Capture;if(info&&v&&lease.canResume(c,context(),v.paused)&&document.visibilityState==='visible'){lease.invalidate();v.play().catch(()=>{});}sendResponse({ok:true});return;}
  if(message?.type==='seek'&&Number.isInteger(message.second)&&message.second>=0){if(info&&v&&(!message.youtube_id||message.youtube_id===info.youtube_id)){lease.invalidate();v.currentTime=message.second;sendResponse({ok:true});}else sendResponse({error:'Volte à aba deste vídeo para navegar ao momento.'});}
 };
 browser.runtime.onMessage.addListener(listener);
 ctx.addEventListener(document,'yt-navigate-start',()=>{navigating=true;lease.invalidate();notify();});
 ctx.addEventListener(document,'yt-navigate-finish',()=>{navigating=false;bind();notify();});
 ctx.addEventListener(document,'yt-player-updated',()=>{bind();notify();});
 ctx.addEventListener(window,'popstate',()=>{lease.invalidate();bind();notify();});
 bind();
 if(!video){const observer=new MutationObserver(()=>{bind();if(video){observer.disconnect();notify();}});observer.observe(document.documentElement,{childList:true,subtree:true});ctx.onInvalidated(()=>observer.disconnect());}
 ctx.setInterval(async()=>{try{const info=current();if(!info||info.paused)return;if((await browser.storage.local.get('autoHistory')).autoHistory)await browser.runtime.sendMessage({type:'history',info});}catch{/* Never interrupt playback for a background sync error. */}},15000);
 ctx.onInvalidated(()=>{videoListeners?.();browser.runtime.onMessage.removeListener(listener);});
}});
