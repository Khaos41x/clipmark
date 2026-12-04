import {Marked} from 'marked';
import DOMPurify from 'dompurify';
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const parser=new Marked({gfm:true,breaks:false,renderer:{
 html({text}){return escape(text);},
 image({text}){return escape(text);},
 link({href,tokens}){const text=this.parser.parseInline(tokens);return /^(https?:\/\/|mailto:)/i.test(href)?`<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`:text;}
}});
export function renderMarkdown(text:string){return DOMPurify.sanitize(parser.parse(text.slice(0,20000),{async:false}),{ALLOWED_TAGS:['p','br','h1','h2','h3','h4','h5','h6','strong','em','del','ul','ol','li','blockquote','pre','code','hr','a','input'],ALLOWED_ATTR:['href','target','rel','type','checked','disabled','start'],ALLOW_DATA_ATTR:false,FORBID_TAGS:['style','script','iframe','svg','math']});}
