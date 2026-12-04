import {describe,it,expect} from 'vitest';
import {CaptureLease,readDraft,draftJSON} from '../shared/capture';
import {formatted} from '../shared/editor';
describe('capture ownership',()=>{
 it('keeps the start timestamp and resumes only its own confirmed pause',()=>{const l=new CaptureLease(),c=l.begin('video-a',23.9,true);expect(c.second).toBe(23);expect(l.canResume(c,'video-a',true)).toBe(false);l.state(true);expect(l.canResume(c,'video-a',true)).toBe(true);expect(c.second).toBe(23);expect(l.canResume(c,'video-b',true)).toBe(false);});
 it('never resumes a video that was already paused',()=>{const l=new CaptureLease(),c=l.begin('a',23,false);expect(l.canResume(c,'a',true)).toBe(false);});
 it('manual playback invalidates the lease even after another pause',()=>{const l=new CaptureLease(),c=l.begin('a',23,true);l.state(true);l.state(false);l.state(true);expect(l.canResume(c,'a',true)).toBe(false);});
 it('explicit recapture preserves owned pause; failure invalidates it',()=>{const l=new CaptureLease();l.begin('a',23,true);l.state(true);const c=l.begin('a',30,false);expect(l.canResume(c,'a',true)).toBe(true);l.invalidate();expect(l.canResume(c,'a',true)).toBe(false);});
 it('restores the entire text and instant without restoring permission to play',()=>{const d={id:crypto.randomUUID(),text:'# Ideia\n\n**Importante**  ',second:23,capture:new CaptureLease().begin('a',23,true)};expect(readDraft(draftJSON(d))).toMatchObject({id:d.id,text:d.text,second:23,capture:null});expect(readDraft('{invalid')).toBe(null);});
});
describe('Markdown selection',()=>{
 it('wraps only selected content and keeps the selected range inside syntax',()=>{expect(formatted('uma ideia boa',4,9,'bold')).toEqual({from:4,to:9,text:'**ideia**',start:6,end:11});});
 it('prefixes complete lines for checklists',()=>{expect(formatted('um\ndois',0,7,'check').text).toBe('- [ ] um\n- [ ] dois');});
});
