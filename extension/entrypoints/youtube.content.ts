import {defineContentScript} from 'wxt/utils/define-content-script';
import {browser} from 'wxt/browser';
export default defineContentScript({matches:['https://www.youtube.com/*'],main(ctx){
 function current(){const id=new URL(location.href).searchParams.get('v');const video=document.querySelector<HTMLVideoElement>('video.html5-main-video');if(!id||!/^[\w-]{11}$/.test(id)||!video||!Number.isFinite(video.currentTime))return null;return {youtube_id:id,titulo:document.querySelector('h1.ytd-watch-metadata')?.textContent?.trim()||document.title.replace(/ - YouTube$/,''),segundo:Math.floor(video.currentTime),duracao:Math.floor(Number.isFinite(video.duration)?video.duration:0)};}
 browser.runtime.onMessage.addListener((message,_sender,sendResponse)=>{
  if(message?.type==='current'){sendResponse({info:current()});return;}
  if(message?.type==='seek'&&Number.isInteger(message.second)&&message.second>=0){const v=document.querySelector<HTMLVideoElement>('video.html5-main-video');if(v)v.currentTime=message.second;sendResponse({ok:!!v});}
 });
 ctx.setInterval(async()=>{try{const info=current(),video=document.querySelector<HTMLVideoElement>('video.html5-main-video');if(!info||!video||video.paused)return;if((await browser.storage.local.get('autoHistory')).autoHistory)await browser.runtime.sendMessage({type:'history',info});}catch{/* Disconnected or signed-out sessions never interrupt YouTube. */}},15000);
}});
