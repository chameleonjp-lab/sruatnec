import {$,icon,coats} from './ui.js'
import {t,language} from './words.js'
import {frieze} from './story/frieze.js'
import {LENGTH} from './world/circuit.js'
// The starting screen. It stands before the race itself has arrived: the coat,
// the story and the small game are there at once, and the starting key counts
// up until the least that a race needs is ready.
const LAB='https://chameleonjp.com/chameleonjp_lab/'
export const PLAYED='ruatnec.played',BEST='ruatnec.time.slow2.'+LENGTH
// Has this visitor ever run a race to its end? A time kept from before counts.
const raced=()=>{try{return !!(localStorage.getItem(PLAYED)||localStorage.getItem(BEST))}catch{return false}}
let share=1,beat=0
const inside=()=>share<1?t('preparing',Math.floor(share*100)):icon('flag')+t('start')
// How much of the least is there, 0 to 1. It never runs backwards; `null`
// starts over.
export function prepared(part){
 share=part===null?0:Math.max(share,Math.min(1,part))
 const key=$('#begin'),auto=$('#testRun'),wait=share<1
 if(!key?.dataset||key.dataset.start===undefined)return
 const html=inside()
 if(key.dataset.shown!==html){key.dataset.shown=html;key.innerHTML=html}
 key.style.setProperty('--done',(share*100).toFixed(1)+'%')
 key.disabled=wait;if(auto)auto.disabled=wait
}
export function paintMenu(sheet,selected){
 const off=share<1?' disabled':''
 const figures=coats.map((_,i)=>'<button type="button" data-coat="'+i+'" aria-label="'+t('coat'+i)+'" aria-pressed="'+(i===selected)+'"></button>').join(''),veteran=raced()
 sheet.hidden=false;sheet.className='start'
 // Whoever has not raced yet is told the two rules; whoever has may also watch.
 sheet.innerHTML='<header class="mast"><h1>'+t('name')+'</h1><p>'+t('tagline')+'</p></header>'+
  '<section class="panel gridMenu">'+
  '<div class="frieze"><canvas id="coatBand" aria-hidden="true"></canvas><div id="pickCoat" role="group" aria-label="'+t('pickCoat')+'">'+figures+'</div></div>'+
  '<div class="chosen"><small>'+t('yourCoat')+'</small><strong id="coatName" aria-live="polite">'+t('coat'+selected)+'</strong></div>'+
  (veteran?'':'<p>'+t('hint')+'</p>')+
  '<div class="starts"><button id="begin" class="primary" data-key="Enter" data-start style="--done:'+(share*100).toFixed(1)+'%"'+off+'>'+inside()+'</button><button id="mini-game" class="second">'+icon('leap')+t('mini')+'</button></div>'+
  '<div class="links">'+(veteran?'<button class="sub" id="testRun"'+off+'>'+t('auto')+'</button>':'')+'<button id="how" class="sub" aria-haspopup="dialog">'+t('how')+'</button><button id="story" class="sub">'+t('story')+'</button></div>'+
  '<a id="more" class="button" href="'+LAB+'?lang='+language()+'">'+t('more')+'</a></section>'
}
// On a computer the arrows walk along the band and Enter starts the race, from
// wherever the focus is. Another key that has the focus keeps its own Enter.
export function menuKey(e){
 const at=document.activeElement,coat=!!at?.dataset?.coat
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
  const list=[...document.querySelectorAll('[data-coat]')],i=list.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  if(i<0)return false
  const next=list[(i+(e.code==='ArrowLeft'?-1:1)+list.length)%list.length]
  next.click();if(coat)next.focus()
  return true
 }
 if((e.code==='Enter'||e.code==='NumpadEnter')&&!e.repeat&&(coat||!/^(BUTTON|A)$/.test(at?.tagName))){const key=$('#begin');if(key&&!key.disabled){key.click();return true}}
 return false
}
// `pick` may refuse a coat by returning false.
export function bindMenu(sheet,{pick,start,story,mini}){
 const options=sheet.querySelectorAll?.('[data-coat]')||[]
 for(const button of options)button.onclick=()=>{
  const n=Number(button.dataset.coat)
  if(pick(n)===false)return
  for(const opt of options)opt.setAttribute('aria-pressed',String(opt===button))
  $('#coatName').textContent=t('coat'+n)
 }
 $('#begin').onclick=()=>start(false)
 $('#how').onclick=()=>{const g=$('#guide');g.showModal();g.scrollTop=0}
 if(raced())$('#testRun').onclick=()=>start(true)
 $('#story').onclick=()=>story()
 $('#mini-game').onclick=()=>mini()
}
// The six of them on the band, whoever drives the screen at the moment.
export function animateMenu(selected,step){
 beat+=step
 const band=$('#coatBand');if(band)frieze(band,selected,beat,step)
}
