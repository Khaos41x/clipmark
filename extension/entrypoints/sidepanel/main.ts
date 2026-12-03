import {browser} from 'wxt/browser';
import '@fontsource/geist/latin-400.css';
import '@fontsource/geist/latin-600.css';
import './style.css';
import type {CurrentVideo} from '../../lib/backend';
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
let info:CurrentVideo|null=null,tabId:number|undefined,videoId:string|null=null,pending=false;
function status(text:string){el('status').textContent=text;}
async function send(message:object){const result=await browser.runtime.sendMessage(message);if(result?.error)throw new Error(result.error);return result;}
function format(s:number){return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
async function auth(){const s=await send({type:'session'});el('auth').hidden=!!s.email;el('study').hidden=!s.email;el('account').textContent=s.email||'';el<HTMLInputElement>('history').checked=s.autoHistory;if(s.email)await refresh();}
async function current(){const tabs=await browser.tabs.query({active:true,currentWindow:true});tabId=tabs[0]?.id;if(tabId===undefined)return null;try{return (await browser.tabs.sendMessage(tabId,{type:'current'}))?.info||null;}catch{return null;}}
async function refresh(){info=await current();el('title').textContent=info?.titulo||'Abra um vídeo no YouTube.';el('hint').textContent=info?'Seu timestamp é capturado ao registrar.':'Clique em “Atualizar vídeo” depois de abrir o vídeo.';el('compose').hidden=!info;el('notes').replaceChildren();el('count').textContent='0';if(!info)return;el('timestamp').textContent=format(info.segundo);const result=await send({type:'notes',youtube_id:info.youtube_id});videoId=result.videoId;const notes=result.notes as {id:string;segundo:number;conteudo:string}[];el('count').textContent=String(notes.length);if(!notes.length){const p=document.createElement('p');p.className='empty';p.textContent='Sua próxima ideia pode começar aqui.';el('notes').append(p);}for(const note of notes){const article=document.createElement('article'),button=document.createElement('button'),p=document.createElement('p');button.className='moment';button.textContent=format(note.segundo);button.setAttribute('aria-label',`Ir para ${format(note.segundo)}`);button.onclick=async()=>{const active=await current();if(!active||active.youtube_id!==info?.youtube_id){status('Volte à aba deste vídeo para navegar ao momento.');return;}await browser.tabs.sendMessage(tabId!,{type:'seek',second:note.segundo});};p.textContent=note.conteudo;article.append(button,p);el('notes').append(article);}}
async function safely(action:()=>Promise<void>){try{status('');await action();}catch(error){status(error instanceof Error?error.message:'Não foi possível concluir. Tente novamente.');}}
el('login').onsubmit=e=>{e.preventDefault();safely(async()=>{const password=el<HTMLInputElement>('password');await send({type:'login',email:el<HTMLInputElement>('email').value,password:password.value});password.value='';await auth();});};
el('google-login').onclick=()=>safely(async()=>{const button=el<HTMLButtonElement>('google-login');button.disabled=true;button.textContent='Conectando ao Google…';try{await send({type:'google'});await auth();}finally{button.disabled=false;button.textContent='Continuar com Google';}});
el('logout').onclick=()=>safely(async()=>{await send({type:'logout'});info=null;videoId=null;el('notes').replaceChildren();await auth();});
el('refresh').onclick=()=>safely(refresh);
el('compose').onsubmit=e=>{e.preventDefault();safely(async()=>{if(pending)return;pending=true;el<HTMLButtonElement>('save').disabled=true;try{const moment=await current();if(!moment)throw new Error('Abra um vídeo do YouTube.');await send({type:'create',info:moment,text:el<HTMLTextAreaElement>('note').value});el<HTMLTextAreaElement>('note').value='';await refresh();status('Anotação sincronizada.');}finally{pending=false;el<HTMLButtonElement>('save').disabled=false;}});};
el('note').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();el<HTMLFormElement>('compose').requestSubmit();}};
el('history').onchange=()=>safely(async()=>{const enabled=el<HTMLInputElement>('history').checked;await send({type:'consent',enabled});status(enabled?'Histórico automático ativado somente para o YouTube.':'Histórico automático desativado.');});
el('clear-history').onclick=()=>{el('clear-confirm').hidden=false;};el('cancel-clear').onclick=()=>{el('clear-confirm').hidden=true;};el('confirm-clear').onclick=()=>safely(async()=>{await send({type:'clearHistory'});el('clear-confirm').hidden=true;status('Histórico da conta excluído.');});
window.addEventListener('focus',()=>safely(async()=>{if(!el('study').hidden)await refresh();}));
setInterval(()=>{if(!el('study').hidden)current().then(moment=>{if(moment){el('timestamp').textContent=format(moment.segundo);if(moment.youtube_id!==info?.youtube_id)safely(refresh);}});},1000);
safely(auth);
