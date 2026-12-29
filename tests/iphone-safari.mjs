// A local-only runner for Safari in an installed Xcode simulator.
// Serve the actual dist tree. Inject the test driver into the entry document in
// memory only. There is no test endpoint, score submission or hook in dist.
import {execFile,execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
const sim=(...args)=>execFileSync('xcrun',['simctl',...args],{encoding:'utf8',timeout:150000})
const webkit=process.argv.includes('--webkit')
let browser,udid
if(webkit){
 const {webkit}=await import('playwright')
 browser=await webkit.launch()
 console.log('Linux WebKit, simulated mobile viewport',browser.version())
}else{
 const {devices}=JSON.parse(sim('list','devices','available','-j'))
 const match=Object.entries(devices).filter(([os])=>os.includes('.iOS-'))
  .sort(([a],[b])=>b.localeCompare(a,'en',{numeric:true}))
  .map(([os,list])=>[os,list.find(d=>d.name==='iPhone 17 Pro')]).find(([,d])=>d)
 if(!match)throw Error('No iPhone 17 Pro simulator')
 const [os,device]=match
 console.log(device.name,os)
 if(device.state!=='Booted'){
  process.once('exit',()=>{try{execFileSync('xcrun',['simctl','shutdown',device.udid],{timeout:30000,stdio:'ignore'})}catch{}})
  sim('boot',device.udid)
 }
 execFileSync('xcrun',['simctl','bootstatus',device.udid],{stdio:'inherit',timeout:600000})
 udid=device.udid
}
const baseline=process.argv.includes('--baseline')
const root=resolve(baseline?'reference/dist':'dist')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.glb':'model/gltf-binary','.wasm':'application/wasm','.mp3':'audio/mpeg','.wav':'audio/wav','.jpg':'image/jpeg','.svg':'image/svg+xml','.png':'image/png'}
function driver(){
 // Somebody who has raced before may let the race run by itself.
 localStorage.setItem('ruatnec.played','1');localStorage.setItem('ruatnec.lang','ja')
 const $=sel=>document.querySelector(sel)
 // A report that cannot be sent says nothing about the game, so it is sent again
 // and never counts as a failure of the game. If 'pass' itself is never heard,
 // the run still ends as timed out.
 let unsent=0
 const log=async(kind,detail)=>{
  const body=JSON.stringify({kind,detail})
  for(let i=0;i<8;i++){
   try{const res=await fetch('/report',{method:'POST',body});if(res.ok){if(unsent&&kind!=='unsent'){const n=unsent;unsent=0;log('unsent',n)}return}}catch{}
   unsent++
   await new Promise(done=>setTimeout(done,500))
  }
 }
 const fail=msg=>log('fail',String(msg))
 addEventListener('error',e=>{if(e.message)fail(e.message+' '+e.filename+':'+e.lineno)})
 addEventListener('unhandledrejection',e=>fail(e.reason+' '+(e.reason?.stack||'').slice(0,500)))
 log('opening',[navigator.userAgent,innerWidth,innerHeight,devicePixelRatio])
 // Long stops, told apart: the page alone (a frame is late, the worker is not),
 // or the whole machine (the worker, or even the server, is late as well).
 const LATE=700
 const pulse=new Worker(URL.createObjectURL(new Blob(['let t=Date.now();setInterval(()=>{const n=Date.now(),g=n-t;t=n;if(g>'+LATE+')postMessage([n-g,g])},100)'])))
 pulse.onmessage=e=>log('late-worker',{from:new Date(e.data[0]).toISOString(),ms:e.data[1]})
 let shown=Date.now(),over=0,tapped=0,firstMove=0,longest=0,openingGap=0
 const watch=()=>{
  const n=Date.now(),g=n-shown,b=$('#againFilm');shown=n
  if(!started)openingGap=Math.max(openingGap,g)
  if(started&&!firstMove&&!document.hidden){
   longest=Math.max(longest,g)
   if(parseInt($('#length')?.textContent,10)>0){
    firstMove=n
    log('launch',{openToTapMs:tapped-startTimeWall,tapToFirstMetreMs:n-tapped,maxGapBeforeTapMs:openingGap,maxGapAfterTapMs:longest})
   }
  }
  if(started&&g>LATE&&!document.hidden)log('late-frame',{from:new Date(n-g).toISOString(),ms:g,at:$('#length')?.textContent,scene:$('#sceneLine')?.textContent})
  if(b&&!over)over=n
  if(b&&!b.disabled&&over>0){log('ending-wait',{ms:n-over});over=-1}
  requestAnimationFrame(watch)
 }
 requestAnimationFrame(watch)
 let told='',started=false,paused=false,replayed=false,lastReplay=false,sector=0,last='',distance=0
 const startTime=performance.now(),startTimeWall=Date.now()
 const timer=setInterval(()=>{
  if(!$('#lost').hidden){clearInterval(timer);return fail('WebGL context lost')}
  if(!started){
   const share=$('#loading').hidden&&$('#begin')?.textContent||''
   if(share!==told){told=share;log('preparing',[Date.now()-startTimeWall,share])}
   if(performance.now()-startTime>90000){clearInterval(timer);return fail('Start timeout: '+($('#loading').hidden?$('#begin')?.textContent:$('#loading').textContent))}
   if(!$('#testRun')||$('#testRun').disabled||!$('#loading').hidden)return
   const canvas=$('#canvas')
   canvas.addEventListener('webglcontextlost',()=>fail('WebGL context lost'))
   log('start',[canvas.width,canvas.height,document.documentElement.className])
   // Split a long frame straddling the tap, keeping both pieces visible.
   tapped=Date.now();openingGap=Math.max(openingGap,tapped-shown);shown=tapped
   started=true;$('#testRun').click();return
  }
  const d=parseInt($('#length').textContent,10)
  if(!Number.isFinite(d)||d<distance){clearInterval(timer);return fail('Unexpected distance '+d)}
  distance=d
  if(d>=sector*80){log('course',[d,$('#place').textContent]);sector++}
  if(!paused&&d>=238&&d<800){
   paused=true;$('#pauseRace').click()
   if(!$('#again')){clearInterval(timer);return fail('Could not pause')}
   const before=$('#length').textContent
   setTimeout(()=>{
    if(before!==$('#length').textContent)return fail('Moved during pause')
    $('#begin').click();log('resume',before)
   },500)
  }
  if(!$('#sceneLine')||!$('#againFilm')||$('#againFilm').disabled)return
  const line=$('#sceneLine').textContent
  if(line!==last){last=line;log('scene',line)}
  if(!line.includes('戻りました')){if(replayed)lastReplay=true;return}
  if(replayed&&!lastReplay)return
  let report=JSON.parse($('#racePanel').dataset.report||'null')
  if(!report){
   // The reference release writes its figures on the panel instead.
   const metrics=$('#racePanel .fps')?.innerText||'',counts=$('#racePanel .counts')?.textContent.match(/(\d+) \/ (\d+)/)
   report={cleared:+counts?.[1],of:+counts?.[2],kind:metrics.includes('WebGL 2')?'webgl2':'',lost:+(metrics.match(/描画の切断\s*(\d+)\s*回/)?.[1]??-1),average:Number(metrics.match(/描画平均\s*([\d.]+)/)?.[1]),sectors:metrics.split('m ごと').at(-1).trim().split('／').map(Number)}
  }
  const won=$('#racePanel h2')?.textContent==='優勝！'
  if(!won||distance!==800||!paused||report.cleared!==50||report.of!==50||report.kind!=='webgl2'||report.lost!==0||!$('#reveal').hidden){
   clearInterval(timer);return fail(JSON.stringify({distance,paused,report}))
  }
  if(!replayed){
   const {average,sectors}=report
   if(!(average>0)||sectors.length!==10||!sectors.every(x=>x>0))return fail('Incomplete frame statistics: '+JSON.stringify(report))
   log('result',{report,allAt60:average>=60&&sectors.every(x=>x>=60)})
   replayed=true;$('#againFilm').click();last='';return
  }
  clearInterval(timer);$('#back').click()
  if(!$('#testRun')||!$('#reveal').hidden)return fail('Could not return to start')
  log('pass','800 m, pause, all 50 obstacles, ending, replay and return')
 },250)
}
let timeout,opening,opened=false,openTask,runnerRequests=0
const server=createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname
 if(req.method==='POST'&&pathname==='/report'){
  let msg=''
  req.on('data',chunk=>{if(msg.length<4096)msg+=chunk})
  req.on('end',()=>{
   res.end('ok')
   const data=JSON.parse(msg)
   // Each job serves a fresh origin. An as=fetch preload for the same
   // URL made WebKit download the 5.6 MB runner a second time.
   if(data.kind==='pass'&&!baseline){
    console.log('Runner downloads',runnerRequests)
    if(runnerRequests!==1){
     data.kind='fail';data.detail='Unexpected runner downloads: '+runnerRequests
     msg=JSON.stringify(data)
    }
   }
   console.log(baseline?'Reference':webkit?'WebKit':'Safari',JSON.stringify(data))
   // An annotation stays readable even when the log of a broken machine is lost.
   if(data.kind==='fail')console.log('::error::'+msg.slice(0,900))
   if(data.kind==='pass'||data.kind==='fail')finish(data.kind==='pass'?0:1)
  })
  return
 }
 if(!pathname.startsWith('/sruatnec/')){res.writeHead(404);res.end();return}
 const path=resolve(root,pathname.slice('/sruatnec/'.length)||'index.html')
 if(!path.startsWith(root+sep)){res.writeHead(404);res.end();return}
 try{
  let body=readFileSync(path)
  if(req.method==='GET'&&pathname.endsWith('/assets/models/Ruatnec.glb'))runnerRequests++
  if(baseline&&path.endsWith('/js/main.js')){
   // Compare at the same initial resolution, without the old automatic reduction.
   const source=body.toString()
   if(!source.includes('const ease=makeEase()'))throw Error('Unexpected baseline')
   body=source.replace('const ease=makeEase()','const ease=makeEase({steps:[1]})')
  }
  if(path.endsWith('/index.html')){
   if(opened){console.error('Unexpected reload');return finish(1)}
   opened=true;clearTimeout(opening)
   console.log('Entry document requested')
   timeout=setTimeout(()=>{console.error('Timed out after loading entry document');finish(1)},600000)
   body=body.toString().replace('</body>','<script>('+driver.toString()+')()</script></body>')
  }
  res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream')
  res.end(body)
 }catch{console.error('Missing',pathname);res.writeHead(404);res.end()}
})
let beat=Date.now(),quiet=()=>{}
const beats=setInterval(()=>{const n=Date.now(),g=n-beat;beat=n;quiet(g);if(g>700)console.log('Server',JSON.stringify({kind:'late-server',detail:{from:new Date(n-g).toISOString(),ms:g}}))},100)
let stopped=false
function finish(code){
 if(stopped)return
 stopped=true;clearInterval(beats);browser?.close();openTask?.kill()
 clearTimeout(timeout);clearTimeout(opening);server.close();server.closeAllConnections();process.exitCode=code
}
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/sruatnec/#coat-2'
 const late=()=>{console.error('Browser did not request the local page');finish(1)}
 if(webkit)opening=setTimeout(late,90000)
 if(!webkit){
  // A cold simulator can keep openurl busy for minutes. The HTTP server
  // must still answer Safari while the launcher is waiting for the app.
  // A simulator that has just booted keeps the whole machine busy, and then
  // even this server answers seconds late. Measure the game after that.
  const from=Date.now();let calm=Date.now()
  quiet=ms=>{if(ms>300)calm=Date.now()}
  while(Date.now()-calm<15000&&Date.now()-from<480000)await new Promise(r=>setTimeout(r,500))
  console.log('Machine calm for',Date.now()-calm,'ms after',Date.now()-from,'ms')
  opening=setTimeout(late,360000)
  console.log('Launching Safari')
  // The command can time out before Safari has asked for the page. Nothing of
  // the game has run by then, so open it again. A page that did open once and
  // fails is never given a second chance.
  const launch=tries=>{
   openTask=execFile('xcrun',['simctl','openurl',udid,url],{timeout:360000},async err=>{
    if(stopped)return
    console.log('Launcher returned, document requested:',opened,err?err.message.slice(0,200):'')
    if(!err||opened)return
    // The request may still be on its way.
    for(let i=0;i<40&&!opened&&!stopped;i++)await new Promise(r=>setTimeout(r,500))
    if(opened||stopped)return
    if(tries>1)return launch(tries-1)
    console.error('Could not launch Safari',err.message);finish(1)
   })
  }
  launch(3)
  return
 }
 const page=await browser.newPage({viewport:{width:402,height:874},deviceScaleFactor:3,isMobile:true,hasTouch:true})
 page.on('pageerror',err=>{console.error(err);finish(1)})
 page.on('crash',()=>{console.error('WebKit crashed');finish(1)})
 page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
})
