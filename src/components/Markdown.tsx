import {memo,useEffect,useRef} from 'react';
import {renderMarkdown} from '../../shared/markdown';
import {mountEditor} from '../../shared/editor';
import '../../shared/markdown.css';
export const Markdown=memo(function Markdown({text}:{text:string}){return <div className="markdown" dangerouslySetInnerHTML={{__html:renderMarkdown(text)}}/>;});
export function MarkdownEditor({value,onChange,onBegin,onSave,readOnly=false,label='Nova anotação'}:{value:string;onChange:(s:string)=>void;onBegin?:()=>void;onSave?:()=>void;label?:string;readOnly?:boolean}){
 const input=useRef<HTMLTextAreaElement>(null),toolbar=useRef<HTMLDivElement>(null),preview=useRef<HTMLDivElement>(null),callbacks=useRef({onBegin,onSave});callbacks.current={onBegin,onSave};
 useEffect(()=>{const editor=mountEditor(input.current!,toolbar.current!,preview.current!,{begin:()=>callbacks.current.onBegin?.(),save:()=>callbacks.current.onSave?.()});return()=>editor.destroy();},[]);
 return <div className="md-editor"><div ref={toolbar}/><textarea readOnly={readOnly} ref={input} value={value} onChange={e=>onChange(e.target.value)} aria-label={label} placeholder="O que vale guardar deste momento?" maxLength={20000}/><div ref={preview} className="md-preview markdown" hidden/></div>;
}
