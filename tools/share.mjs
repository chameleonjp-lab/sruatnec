// Render the same six meshes and course as the race. Nothing is fetched.
import {actor,arena,pipeline,loadImage} from '../tests/headless.mjs'
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas')
// Without a Japanese font every letter would come out as an empty box.
// Give one as an argument: node tools/share.mjs NotoSerifJP-Bold.woff2
const FONT='Share Japanese',from=process.argv[2]
if(!from||!GlobalFonts.registerFromPath(from,FONT))throw Error('Pass the path of a Japanese font file')
const W=1200,H=630
const {c,renderer,scene,cam}=pipeline(W,H)
await renderer.ready
const show=arena(scene,true)
cam.fov=38;cam.far=106;cam.updateProjectionMatrix()
cam.position.set(0,1.21,-10.4)
cam.lookAt(-.72,1.0,-3.6)
show(3,true,false)
const entries=[[0,.84,-6.47,.33],[1,-.56,-5.09,.87],[2,2.12,-4.4,.62],[3,.09,-2.3,.06],[4,1.01,-1.7,.95],[5,3.6,-2.1,.59]]
for(const [coat,x,z,p] of entries){
 const a=actor(coat,true)
 a.group.position.set(x,0,z);a.group.rotation.y=Math.PI+.18
 a.motion('run',p)
 scene.add(a.group)
}
renderer.render(scene,cam)
const g=c.getContext('2d')
const sky=await loadImage('dist/assets/images/olympia.png')
g.globalCompositeOperation='destination-over';g.drawImage(sky,0,0,W,H);g.globalCompositeOperation='source-over'
const mist=g.createLinearGradient(502,0,1190,0)
mist.addColorStop(0,'#03242400');mist.addColorStop(.38,'#0a2422db');mist.addColorStop(1,'#081c1bfa')
g.fillStyle=mist;g.fillRect(0,0,W,H)
// Only the two names: at the size of a message nothing smaller can be read.
g.textAlign='center';g.fillStyle='#efce8f';g.font='bold 41px serif';g.fillText('R U A T N E C',906,262)
g.font='bold 80px "'+FONT+'"';g.fillStyle='#fff6de';g.fillText('スロウタンケ',906,376)
g.fillStyle='#dbbd82';g.fillRect(674,414,464,2)
writeFileSync('dist/assets/images/share.jpg',c.toBuffer('image/jpeg',93))
