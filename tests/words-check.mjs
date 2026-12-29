// Fifteen languages say the same things, and the program asks for nothing else.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {languages,match,nth,speak,t,language,wanted,serif} from '../dist/js/words.js'
import ja from '../dist/js/words/ja.js'
import {pictures} from '../dist/js/story/pictures.js'
const keys=Object.keys(ja),holes=s=>(s.match(/\{\w\}/g)||[]).sort().join()
assert.equal(languages.length,15);assert.equal(readdirSync('dist/js/words').length,15)
const parts=s=>[...new Intl.Segmenter('th',{granularity:'grapheme'}).segment(s)].map(x=>x.segment)
for(const [id,own] of languages){
 assert(own);const words=(await import('../dist/js/words/'+id+'.js')).default
 assert.deepEqual(Object.keys(words),keys,id)
 for(const k of keys){
  const w=words[k];assert(typeof w==='string'&&w.trim()===w&&w,id+' '+k)
  if(k!=='ranked')assert.equal(holes(w),holes(ja[k]),id+' '+k);else assert(/\{[01]\}/.test(w))
  if(id!=='ja')assert(!/[\u3040-\u30ff]/.test(w),id+' '+k+' is still Japanese: '+w)
  if(!/^(ja|zh)/.test(id))assert(!/[\u4e00-\u9fff]/.test(w),id+' '+k)
 }
 // The hero is the word for a centaur in that language, read backwards.
 assert.equal(parts(words.centaur).reverse().join('').toLowerCase(),words.name.toLowerCase(),id)
 assert(words.jumpName.endsWith(words.name)||words.jumpName.replace(/\s?!$/,'').endsWith(words.name),id)
 assert.equal(words.places.split('|').length,6)
 assert(await speak(id));assert.equal(language(),id);assert.equal(t('longer',2000),words.longer.replace('{0}','2000'));assert.equal(nth(6),words.places.split('|')[5]);assert(serif().endsWith('serif'))
}
// The last choice wins, even when an earlier file arrives later.
const slow=speak('de'),fast=speak('fr');assert.equal(await slow,false);assert(await fast);assert.equal(language(),'fr')
await assert.rejects(async()=>{const row=languages.find(l=>l[0]==='it'),load=row[2];row[2]=()=>Promise.reject(Error('offline'));try{await speak('it')}finally{row[2]=load}});assert.equal(language(),'fr')
await speak('ja')
for(const [tag,id] of Object.entries({ja:'ja','ja-JP':'ja','en-GB':'en','es-419':'es',pt:'pt-BR','pt-PT':'pt-BR',pt_BR:'pt-BR',zh:'zh-Hans','zh-CN':'zh-Hans','zh-TW':'zh-Hant','zh-HK':'zh-Hant','zh-Hant-TW':'zh-Hant','zh-Hans-HK':'zh-Hans',in:'id','id-ID':'id',nl:null,'':null}))assert.equal(match(tag),id,tag)
const at=(search,kept,list)=>{globalThis.location={search};globalThis.localStorage={getItem:()=>kept};Object.defineProperty(globalThis,'navigator',{value:{languages:list},configurable:true});return wanted()}
assert.equal(at('?lang=ko','fr',['de']),'ko');assert.equal(at('','fr',['de']),'fr');assert.equal(at('?lang=xx',null,['nl','th-TH']),'th');assert.equal(at('',null,['nl']),'en')
// Everything asked for exists, everything written is asked for.
const asked=new Set(['name'])
const files=readdirSync('dist/js',{recursive:true}).filter(f=>f.endsWith('.js')&&!f.startsWith('words')),html=readFileSync('dist/index.html','utf8')
for(const [,k] of html.matchAll(/data-(?:t|label)="(\w+)"/g))asked.add(k)
for(const f of files){
 const s=readFileSync('dist/js/'+f,'utf8')
 // The motions, the staff and the obstacles keep their working names.
 if(!/^(actors\/(motion|staff)|world\/circuit)\.js$/.test(f.replaceAll('\\','/')))assert(!/[\u3040-\u30ff\u4e00-\u9fff]/.test(s),'words outside words/: '+f)
 for(const k of keys)if(s.includes("'"+k+"'")||s.includes('"'+k+'"'))asked.add(k)
}
for(const p of pictures)for(const [,who,text] of p.said){if(who)asked.add(who);asked.add(text)}
for(let i=0;i<6;i++){asked.add('coat'+i);asked.add('w'+(i+1))}
asked.add('places')
for(const k of asked)assert(k in ja,'no words for '+k)
assert.deepEqual(keys.filter(k=>!asked.has(k)),[],'nobody asks for these')
for(const p of ['race/meet.js','race/crossing.js','race/carrots.js']){const s=readFileSync('dist/js/'+p,'utf8');for(const [,x] of s.matchAll(/events\.push\(\[(.*?),[\d.]+\]\)/g))for(const [,k] of x.matchAll(/[?:]'(\w+)'|^'(\w+)'/g))if(k)assert(k in ja,k)}
console.log('PASS',keys.length,'phrases in',languages.length,'languages')
