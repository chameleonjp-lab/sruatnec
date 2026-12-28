// The sound layer against a scripted audio device: refusal, late files,
// crowding, mute, pause, replay and teardown. Nobody listens here.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createSound} from '../dist/js/audio/sound.js'
const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=v}}
const sources=new Set();let made=0,resumes=0,writes=0,refuse=true
const param=()=>({value:0,setTargetAtTime(v,t,c){writes++;assert([v,t,c].every(Number.isFinite)&&c>0);this.value=v},cancelScheduledValues(){}})
const node=()=>({gain:param(),pan:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){},disconnect(){}})
class Device{
 constructor(){made++;this.state='suspended';this.currentTime=0;this.destination={}}
 createGain(){return node()}createDynamicsCompressor(){return node()}createStereoPanner(){return node()}
 createBufferSource(){const s={...node(),playbackRate:param(),start(){assert(this.buffer);assert(!this.used);this.used=true;sources.add(this)},stop(t){this.until=t;if(!t||t<=.1)sources.delete(this)}};return s}
 async decodeAudioData(b){assert(b.byteLength>44);return {size:b.byteLength}}
 async resume(){resumes++;if(refuse)throw Error('NotAllowed');this.state='running'}
 async suspend(){this.state='suspended'}async close(){this.state='closed'}
}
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
assert.equal(s.loaded,17)
// The sounds of the lost race are fetched by that scene alone.
await s.prepare();assert.equal(s.loaded,21)
// So are those of the story.
await s.prepare('tale');assert.equal(s.loaded,24)
s.play({k:'lyre',speed:1.5,wait:.4});assert.equal(sources.size,1);s.hush()
for(let i=0;i<60;i++)s.play({k:'step',gain:.6,pan:9})
assert(sources.size<=16,'step voices '+sources.size)
s.play({k:'butt'});s.play({k:'cheer'});s.play({k:'fall',gain:1})
assert(sources.size<=16);assert.equal(s.voices,sources.size)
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
assert.equal(sources.size,0);assert.equal(made,1)
s.crowd(.5);s.dispose();s.dispose();s.play({k:'butt'});assert.equal(await s.unlock(),false);assert.equal(sources.size,0)
// No Web Audio at all: silence, not an error.
const none=createSound({make(){throw Error('no device')},get});assert.equal(await none.unlock(),false);none.play({k:'butt'})
let bytes=0,after=0,tale=0
for(const f of readdirSync('dist/assets/sounds')){
 const b=readFileSync('dist/assets/sounds/'+f);if(/^(fizzle|lament|sob|dirge)/.test(f))after+=b.length;else if(/^(lyre|drum|magic)/.test(f))tale+=b.length;else bytes+=b.length
 assert.equal(b.toString('ascii',0,4)+b.toString('ascii',8,12),'RIFFWAVE');assert.equal(b.readUInt32LE(40),b.length-44)
 let top=0,sum=0;for(let i=44;i<b.length;i+=2){const v=b.readInt16LE(i)/32768;top=Math.max(top,Math.abs(v));sum+=v}
 assert(top>.6&&top<.97,f+' peak '+top);assert(Math.abs(sum/(b.length/2-22))<.02,f+' offset')
 if(f==='crowd.wav')assert(Math.abs(b.readInt16LE(44)-b.readInt16LE(b.length-2))/32768<.12,'loop seam')
 else assert(Math.abs(b.readInt16LE(b.length-2))<200,f+' ends on a click')
}
assert(bytes<900000&&after<640000&&tale<260000)
console.log('PASS sound',{made,resumes,kilobytes:Math.round(bytes/1024)})
