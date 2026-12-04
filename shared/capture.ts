export type Capture = {second:number;token:string;context:string;wasPlaying:boolean};
// A lease is invalidated by any subsequent player action or context change.
export class CaptureLease {
 private capture:Capture|null=null;
 private awaitingPause=false;
 private confirmed=false;
 begin(context:string,second:number,playing:boolean){
  const owned=this.capture?.context===context&&this.confirmed;
  this.capture={context,second:Math.max(0,Math.floor(second)),token:crypto.randomUUID(),wasPlaying:playing||!!(owned&&this.capture?.wasPlaying)};
  this.awaitingPause=playing;this.confirmed=!!owned;
  return {...this.capture};
 }
 state(paused:boolean){if(paused&&this.awaitingPause){this.awaitingPause=false;this.confirmed=true;}else this.invalidate();}
 invalidate(){this.capture=null;this.awaitingPause=false;this.confirmed=false;}
 canResume(c:Capture,context:string,paused:boolean){return !!(this.capture?.token===c.token&&c.context===context&&c.wasPlaying&&paused&&this.confirmed);}
}
export type Draft={id:string;text:string;second:number;capture:Capture|null;needsCapture?:boolean};
export function readDraft(raw:string|null):Draft|null {try{const d=JSON.parse(raw||'null');return d&&typeof d.text==='string'&&d.text.length<=20000&&Number.isInteger(d.second)&&d.second>=0?{id:typeof d.id==='string'&&/^[\da-f-]{36}$/i.test(d.id)?d.id:crypto.randomUUID(),text:d.text,second:d.second,capture:null,needsCapture:d.needsCapture===true}:null;}catch{return null;}}
export function draftJSON(d:Draft){return JSON.stringify({id:d.id,text:d.text,second:d.second,needsCapture:d.needsCapture===true});}
