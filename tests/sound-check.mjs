// The sound layer against a scripted audio device: refusal, late files,
// crowding, mute, pause, replay and teardown. Nobody listens here.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createSound} from '../dist/js/audio/sound.js'
const late={end:['hooray','laugh','hush','pant','lament','sob','king2','king3','king6','promise','why','home','free','victory','dirge']}
const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=v}}
const sources=new Set();let made=0,resumes=0,writes=0,refuse=true
const param=()=>({value:0,setTargetAtTime(v,t,c){writes++;assert([v,t,c].every(Number.isFinite)&&c>0);this.value=v},cancelScheduledValues(){}})
const node=()=>({gain:param(),pan:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){},disconnect(){}})
class Device{
 constructor(){made++;this.state='suspended';this.currentTime=0;this.destination={}}
 createGain(){return node()}createDynamicsCompressor(){return node()}createStereoPanner(){return node()}
 createBufferSource(){const s={...node(),playbackRate:param(),start(){assert(this.buffer);assert(!this.used);this.used=true;sources.add(this)},stop(t){this.until=t;if(!t||t<=.1)sources.delete(this)}};return s}
 async decodeAudioData(b){assert(b.byteLength>44);return {size:b.byteLength,duration:60}}
 async resume(){resumes++;if(refuse)throw Error('NotAllowed');this.state='running'}
 async suspend(){this.state='suspended'}async close(){this.state='closed'}
}
refuse=false
// A single phone tap can deliver pointerup, touchend and click before any
// decoding has finished. The start handler also renews the audio device,
// selects the race music and prepares the ending.
{
 let reads=0,decodes=0,active=0,peak=0,release
 const wait=new Promise(r=>release=r)
 class Busy extends Device{
  async decodeAudioData(bytes){
   decodes++;peak=Math.max(peak,++active)
   await wait;active--;return super.decodeAudioData(bytes)
  }
 }
 const audio=createSound({make:()=>new Busy(),get:async()=>{reads++;return new ArrayBuffer(64)}})
 const taps=[audio.unlock(),audio.unlock(),audio.unlock(),audio.renew()]
 audio.music('race');taps.push(audio.prepare())
 await new Promise(r=>setImmediate(r))
 assert.equal(reads,43)
 assert(decodes>0&&decodes<=4,'simultaneous decodes: '+decodes)
 release();await Promise.all(taps)
 assert.equal(audio.loaded,43);assert.equal(decodes,43);assert(peak<=4)
 audio.dispose()
}
// Failed decodes retry. Stale work cannot delete the replacement audio or
// give an abandoned scene back its buffers.
{
 let old,fail=true
 class Slow extends Device{
  async decodeAudioData(b){
   if(fail){fail=false;throw Error('temporarily unavailable')}
   if(!old)await new Promise(r=>old=r)
   return super.decodeAudioData(b)
  }
 }
 const audio=createSound({make:()=>new Slow(),get:async()=>new ArrayBuffer(64)})
 const before=audio.unlock()
 await new Promise(r=>setImmediate(r))
 await audio.refresh()
 assert.equal(audio.loaded,28)
 const abandoned=audio.prepare('tale')
 audio.forget('tale');old();await Promise.all([abandoned,before])
 assert.equal(audio.loaded,28)
 await audio.prepare('tale');assert.equal(audio.loaded,41)
 audio.dispose()
}
made=resumes=0;refuse=true
let fails=1
const get=async url=>{if(/groan/.test(url)&&fails-->0)throw Error('offline');const b=readFileSync(new URL(url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
const s=createSound({make:()=>new Device(),get})
s.play({k:'step'});s.crowd(.5);s.finale();s.hush();s.sleep();s.wake()
assert.equal(made,0);assert.equal(s.state,'none')
s.preload();await new Promise(r=>setTimeout(r,20))
// A refused start is not a success, and leaves nothing sounding.
assert.equal(await s.unlock(),false);s.play({k:'butt'});assert.equal(sources.size,0)
refuse=false
assert.equal(await s.unlock(),true);assert.equal(made,1)
assert.equal(s.loaded,28)
// The sounds of the lost race are fetched by that scene alone.
await s.prepare();assert.equal(s.loaded,43)
// So are those of the story.
await s.prepare('tale');assert.equal(s.loaded,56);s.forget('tale');assert.equal(s.loaded,43);await s.prepare('tale')
s.play({k:'lyre',speed:1.5,wait:.4});assert.equal(sources.size,1);s.hush()
for(let i=0;i<60;i++)s.play({k:'step',gain:.6,pan:9})
assert(sources.size<=20,'step voices '+sources.size)
s.play({k:'butt'});s.play({k:'cheer'});s.play({k:'fall',gain:1})
assert(sources.size<=20);assert.equal(s.voices,sources.size)
s.play({k:'unknown'});s.play({k:'step',gain:0})
s.hush();assert.equal(sources.size,0)
writes=0;for(let i=0;i<300;i++)s.crowd(.2+i*.0001)
assert(writes<8,'level writes '+writes)
assert.equal(sources.size,1);assert([...sources][0].loop)
s.crowd(0);assert([...sources][0].until>0);s.hush()
s.crowd(.8);s.finale(9);assert([...sources][0].until>9);assert.equal(s.level,0);s.hush()
// Mute stops everything at once and survives a reload and later taps.
s.crowd(.8);s.play({k:'cheer'})
for(let i=0;i<9;i++)await s.setMuted(i%2===0)
assert(s.muted&&sources.size===0&&store['ruatnec.sound']==='0')
const n=resumes;assert.equal(await s.unlock(),false);s.play({k:'butt'});s.crowd(1);s.wake()
assert.equal(resumes,n);assert.equal(sources.size,0)
assert(createSound({make:()=>new Device(),get}).muted)
await s.setMuted(false)
s.play({k:'butt'});assert.equal(sources.size,1)
s.sleep();await 0;assert.equal(s.state,'suspended');assert.equal(sources.size,0)
s.wake();await 0;assert.equal(s.state,'running')
for(let i=0;i<40;i++){s.crowd(.5);s.play({k:'cheer'});s.hush()}
assert.equal(sources.size,0);assert.equal(made,6,'switched on again: a new device each time')
s.crowd(.5);s.dispose();s.dispose();s.play({k:'butt'});assert.equal(await s.unlock(),false);assert.equal(sources.size,0)
// The device is cut off in the middle of a race: noticed without a tap, one
// gentle attempt, then a new device with the next tap. The music goes on.
{
 sources.clear();const devices=[];let time=0,told=0,stubborn=true
 class Phone extends Device{constructor(){super();this.waits=0;devices.push(this)}async resume(){this.waits++;if(this.dead&&stubborn)throw Error('interrupted');this.state='running';this.onstatechange?.()}async suspend(){this.state='suspended';this.onstatechange?.()}}
 const p=createSound({make:()=>new Phone(),get,now:()=>time,changed:()=>told++}),pass=(s,runs=true)=>{time+=s*1000;if(runs)devices.at(-1).currentTime+=s;p.check()}
 p.check();assert(!p.lost);await p.unlock();p.music('race',.5);pass(1);pass(1);assert(!p.lost);assert.equal(told,0)
 // Interrupted: silent, reported once, tried once.
 devices[0].dead=true;devices[0].state='interrupted';devices[0].onstatechange();const before=devices[0].waits;pass(1,false);await 0;pass(1,false);assert(p.lost);assert.equal(told,1);assert.equal(devices[0].waits,before+1)
 assert.equal(await p.unlock(),true);assert.equal(devices.length,2);assert(!p.lost);assert.equal(told,2);assert.equal(p.tune,'race');assert.equal(devices[0].state,'closed');p.play({k:'butt'});assert(p.voices===1)
 // "Running", but the clock stands still.
 pass(1);assert(!p.lost);pass(1,false);assert(p.lost);await p.refresh();assert.equal(devices.length,3);assert(!p.lost)
 // A short cut that heals by itself needs no tap, but the next race is given a new device.
 stubborn=false;devices[2].state='interrupted';devices[2].onstatechange();pass(1,false);await 0;assert(p.lost);pass(1);assert(!p.lost);assert.equal(devices.length,3)
 await p.renew();assert.equal(devices.length,4);await p.renew();assert.equal(devices.length,4,'only after a cut')
 // A hidden page and a muted game are not a fault.
 p.sleep();await 0;pass(5,false);assert(!p.lost);p.wake();await 0;pass(1);assert(!p.lost);await p.setMuted(true);pass(5,false);assert(!p.lost);await p.setMuted(false);p.dispose();p.check();assert(!p.lost);sources.clear()
}
// No Web Audio at all: silence, not an error.
const none=createSound({make(){throw Error('no device')},get});assert.equal(await none.unlock(),false);none.play({k:'butt'})
// Music: one piece at a time, on where it stopped, silent when muted.
{
 const m=createSound({make:()=>new Device(),get});m.music('song',.6);assert.equal(sources.size,0);await m.unlock()
 const now=()=>[...sources].filter(x=>!(x.until>0));assert.equal(m.tune,'song');assert.equal(now().length,1);assert(now()[0].loop&&now()[0].loopEnd-now()[0].loopStart===42.048)
 m.music('song',.3);assert.equal(now().length,1);m.music('race',.5);assert.equal(m.tune,'race');assert.equal(now().length,1);m.pace(1.07);assert.equal(now()[0].playbackRate.value,1.07)
 m.sleep();assert.equal(now().length,0);m.wake();await 0;await 0;assert.equal(m.tune,'race');assert.equal(now().length,1)
 await m.setMuted(true);assert.equal(now().length,0);m.music('song',.5);assert.equal(now().length,0);await m.setMuted(false);assert.equal(m.tune,'song')
 m.music('victory',.8);assert.equal(m.tune,'song','goes on until the next piece is here');await m.prepare();assert.equal(m.tune,'victory');assert(!now()[0].loop);m.music(null);assert.equal(m.tune,'');m.hush(true);m.dispose();sources.clear()
}
let bytes=0,after=0,tale=0
for(const f of readdirSync('dist/assets/sounds')){
 const b=readFileSync('dist/assets/sounds/'+f);if(/^(tale|lyre|drum)/.test(f))tale+=b.length;else if(late.end.includes(f.replace(/\..*/,'')))after+=b.length;else bytes+=b.length
 if(f.endsWith('.mp3')){assert(b.toString('latin1',0,3)==='ID3'||b[0]===255&&(b[1]&224)===224,f);continue}
 assert.equal(b.toString('ascii',0,4)+b.toString('ascii',8,12),'RIFFWAVE');assert.equal(b.readUInt32LE(40),b.length-44)
 let top=0,sum=0;for(let i=44;i<b.length;i+=2){const v=b.readInt16LE(i)/32768;top=Math.max(top,Math.abs(v));sum+=v}
 assert(top>.6&&top<.97,f+' peak '+top);assert(Math.abs(sum/(b.length/2-22))<.02,f+' offset')
 assert(Math.abs(b.readInt16LE(b.length-2))<200,f+' ends on a click')
}
console.log('kilobytes: race',bytes>>10,'after',after>>10,'story',tale>>10)
assert(bytes<2.3e6&&after<1.6e6&&tale<1.4e6)
console.log('PASS sound',{made,resumes})
