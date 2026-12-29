import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {posix} from 'node:path'
const files=new Set(readdirSync('dist',{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile()).map(f=>posix.join(f.parentPath.replaceAll('\\','/'),f.name).slice(5)))
const checked=new Set()
function follow(filename,base,ref) {
 const target=posix.normalize(posix.join(posix.dirname(base),ref.replace(/\?v=[a-z0-9]+$/,'')))
 assert(files.has(target),filename+' missing '+target)
 checked.add(target)
}
for(const file of files) {
 if(!/\.(css|html|js)$/.test(file))continue
 const source=readFileSync('dist/'+file,'utf8')
 assert(!/chatgpt\.site|\.github\.io|\.openai\/|#film-|エディター/.test(source),file)
 for(const [,ref] of source.matchAll(/(?:from\s*|import\s*\(\s*|new URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)){
  if(ref.endsWith('/'))continue
  follow(file,file,ref)
 }
 if(!file.startsWith('vendor/')){
  // CENTAUR and ケンタウロス, both read backwards.
  assert(!source.includes('スロウケ'),'the name is スロウタンケ: '+file)
  for(const [,ref] of source.matchAll(/(?:href|src)="((?:\.\/)?(?:assets|js|css)\/[^"]+)"/g))follow(file,'index.html',ref)
  for(const [,ref] of source.matchAll(/url\((\.\.\/[^)]+)\)/g))follow(file,file,ref)
 }
}
for(const n of ['Ruatnec','Human','Horse','Centaur','King','Wizard']){
 const path='assets/models/'+n+'.glb', b=readFileSync('dist/'+path)
 assert.equal(b.toString('ascii',0,4),'glTF')
 assert.equal(b.readUInt32LE(8),b.length)
 checked.add(path)
}
assert.equal(readFileSync('dist/assets/models/race-order.bin').length,440904)
assert.equal(readFileSync('dist/assets/models/race-far.bin').length,223656)
assert(WebAssembly.validate(readFileSync('dist/js/render/pixels.wasm')))
const html=readFileSync('dist/index.html','utf8')
const revision=html.match(/src="\.\/js\/main\.js(\?v=[a-z0-9]+)"/)?.[1]
assert(revision&&html.includes('href="./css/race.css'+revision+'"'))
const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1])
const modules=[...files].filter(p=>p.startsWith('js/')&&p.endsWith('.js')&&p!=='js/render/runner-worker.js')
assert.equal(Object.keys(imports).length,modules.length)
for(const p of modules)assert.equal(imports['./'+p],'./'+p+revision,p)
assert(html.indexOf('type="importmap"')<html.indexOf('type="module"'))
assert(html.includes('https://chameleonjp.com/sruatnec/assets/images/share.jpg'))
for(const key of ['assets/images/share.jpg','vendor/three/LICENSE','index.html'])assert(files.has(key)&&checked.add(key))
assert.deepEqual([...files].filter(f=>!checked.has(f)),[])
console.log('Verified',files.size,'runtime files')
