import { useEffect,useRef,useState,useImperativeHandle,type Ref } from 'react';
import { ExternalLink } from 'lucide-react';
import {CaptureLease,type Capture} from '../../shared/capture';
type YTPlayer={getCurrentTime:()=>number;getDuration:()=>number;getPlayerState:()=>number;pauseVideo:()=>void;playVideo:()=>void;seekTo:(s:number,allow:boolean)=>void;destroy:()=>void};
export type PlayerControl={capture:()=>Capture;resume:(capture:Capture)=>void;invalidate:()=>void};
declare global {interface Window {YT?:{Player:new(el:HTMLElement,opts:object)=>YTPlayer};onYouTubeIframeAPIReady?:()=>void}}
let apiPromise:Promise<void>|undefined;
function loadAPI(){return apiPromise ||= new Promise(resolve=>{if(window.YT?.Player){resolve();return;}window.onYouTubeIframeAPIReady=resolve;const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{apiPromise=undefined;};document.head.append(script);});}
export function Player({id,start,onTime,onProgress,seek,control}:{id:string;start:number;onTime:(s:number)=>void;onProgress:(s:number,d:number)=>void;seek:{second:number;key:number}|null;control?:Ref<PlayerControl>}){
 const host=useRef<HTMLDivElement>(null),player=useRef<YTPlayer|null>(null),callbacks=useRef({onTime,onProgress});callbacks.current={onTime,onProgress};
 const [error,setError]=useState('');
 const lease=useRef(new CaptureLease()),context=useRef(crypto.randomUUID()),ready=useRef(false);
 useImperativeHandle(control,()=>({capture(){const p=player.current;if(!p||!ready.current)throw new Error('Aguarde o player carregar para capturar o momento.');const c=lease.current.begin(context.current,p.getCurrentTime(),p.getPlayerState()===1);if(p.getPlayerState()===1)p.pauseVideo();return c;},resume(c){const p=player.current;if(p&&document.visibilityState==='visible'&&lease.current.canResume(c,context.current,p.getPlayerState()===2)){lease.current.invalidate();p.playVideo();}},invalidate(){lease.current.invalidate();}}),[]);
 useEffect(()=>{let cancelled=false;let interval:ReturnType<typeof setInterval>;let timer=0;
 const timeout=setTimeout(()=>setError('O player demorou para carregar. Verifique a conexão ou abra o vídeo no YouTube.'),15000);
 loadAPI().then(()=>{if(cancelled||!host.current)return;const el=document.createElement('div');host.current.replaceChildren(el);
 player.current=new window.YT!.Player(el,{videoId:id,width:'100%',height:'100%',playerVars:{start:Math.floor(start),origin:location.origin,playsinline:1,rel:0},events:{onReady:()=>{ready.current=true;clearTimeout(timeout);setError('');},onError:()=>{ready.current=false;lease.current.invalidate();clearTimeout(timeout);setError('Este vídeo não pode ser reproduzido aqui. Abra no YouTube; suas anotações continuam disponíveis.');},onStateChange:()=>{const p=player.current;if(p){lease.current.state(p.getPlayerState()===2);callbacks.current.onProgress(Math.floor(p.getCurrentTime()||0),Math.floor(p.getDuration()||0));}}}});
 interval=setInterval(()=>{const p=player.current;if(!p)return;const s=Math.floor(p.getCurrentTime()||0);callbacks.current.onTime(s);if(p.getPlayerState()===1 && ++timer%10===0)callbacks.current.onProgress(s,Math.floor(p.getDuration()||0));},1000);
 });return()=>{cancelled=true;ready.current=false;lease.current.invalidate();clearTimeout(timeout);clearInterval(interval);const p=player.current;if(p){callbacks.current.onProgress(Math.floor(p.getCurrentTime()||0),Math.floor(p.getDuration()||0));p.destroy();}player.current=null;};
 // start is the resume position captured when opening the video.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[id]);
 useEffect(()=>{if(seek){lease.current.invalidate();player.current?.seekTo(seek.second,true);}},[seek]);
 useEffect(()=>{const changed=()=>{if(document.hidden)lease.current.invalidate();};document.addEventListener('visibilitychange',changed);return()=>document.removeEventListener('visibilitychange',changed);},[]);
 return <><div className="player" ref={host}/>{error&&<div role="alert" className="player-error">{error}</div>}<a className="external" href={`https://www.youtube.com/watch?v=${id}${seek?`&t=${seek.second}s`:''}`} target="_blank" rel="noreferrer">Abrir no YouTube <ExternalLink size={14}/></a></>;
}
