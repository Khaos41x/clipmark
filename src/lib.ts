import { createClient } from '@supabase/supabase-js';
export const configured = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL || 'https://unconfigured.supabase.co', import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'unconfigured', {auth:{flowType:'pkce'}});
export type Video = {id:string;youtube_id:string;titulo:string;autor:string;descricao:string;colecao_id:string|null;favorito:boolean;duracao_segundos:number|null;criado_em:string};
export type Note = {id:string;video_id:string;segundo:number;conteudo:string;favorito:boolean;criado_em:string};
export type Collection = {id:string;nome:string};
export type History = {video_id:string;posicao_segundos:number;assistido_em:string};
export function youtubeId(value:string){
 try {const u=new URL(value);if(u.protocol!=='https:' && u.protocol!=='http:')return null;
 const host=u.hostname.toLowerCase();const id=host==='youtu.be'?u.pathname.slice(1).split('/')[0]:['youtube.com','www.youtube.com','m.youtube.com'].includes(host)?(u.searchParams.get('v') || (/^\/(shorts|embed|live)\//.test(u.pathname)?u.pathname.split('/')[2]:'')):'';
 return /^[\w-]{11}$/.test(id)?id:null;}catch{return null;}
}
export function time(value:number){const s=Math.max(0,Math.floor(value));return s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
export function markdown(notes:Note[],videos:Video[]){return '# ClipMark\n\n'+notes.map(n=>{const v=videos.find(v=>v.id===n.video_id);return `## ${v?.titulo || 'Vídeo'} · ${time(n.segundo)}\n\n${n.conteudo}\n\n[Fonte — ${time(n.segundo)}](https://www.youtube.com/watch?v=${v?.youtube_id || ''}&t=${n.segundo}s)\n`;}).join('\n');}
export function download(text:string,name:string){const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
