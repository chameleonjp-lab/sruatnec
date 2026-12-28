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
g.textAlign='center';g.fillStyle='#efce8f';g.font='bold 37px serif';g.fillText('R U A T N E C',906,204)
g.font='bold 76px "'+FONT+'"';g.fillStyle='#fff6de';g.fillText('スロウタンケ',906,311)
g.fillStyle='#dbbd82';g.fillRect(690,347,432,2)
g.font='bold 32px "'+FONT+'"';g.fillStyle='#f3dfb6';g.fillText('神殿の障害物レース',906,414)
// The Japanese font has no figures and the other one nothing Japanese: piece by piece.
g.fillStyle='#c4dbd5';g.textAlign='left'
const pieces=[['800 m','sans-serif'],['　／　障害 ',FONT],['50','sans-serif'],[' 種',FONT]].map(([text,font])=>[text,'bold 26px "'+font+'"'])
const wide=([text,font])=>{g.font=font;return g.measureText(text).width};let x=906-pieces.reduce((sum,p)=>sum+wide(p),0)/2
for(const p of pieces){const w=wide(p);g.fillText(p[0],x,478);x+=w}
writeFileSync('dist/assets/images/share.jpg',c.toBuffer('image/jpeg',93))
