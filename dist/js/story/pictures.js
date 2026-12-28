import {puppet,upper,INK,CLAY,WINE,LINEN} from './puppet.js'
// Five pictures on a black vase. Everything is a function of time, so a picture
// can be drawn at any moment, in any size, without a browser.
export const GOLD='#f6c75a'
const {PI,sin,cos,min,max,abs,floor}=Math
const clamp=v=>max(0,min(1,v)),up=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,k)=>a+(b-a)*k
const spring=(t,a,l=.5)=>{const u=(t-a)/l;return u<=0?0:u>=1?1:1-Math.exp(-5*u)*cos(7*u)*(1-u)}
const spread=n=>{const v=sin(n*127.1+31.7)*43758.5453;return v-floor(v)}
export const pictures=[
 {len:3.9,said:[[0,'王様','ケンタウロスを見てみたい！']]},
 {len:4.5,said:[[0,'魔法使い','では、半分ずつ混ぜましょう']]},
 {len:3.3,said:[[.5,'国民','おおーっ！ ケンタウロスだ！']]},
 {len:5.4,said:[[0,'','歓声が、ぴたりと止まる'],[1.7,'国民','……そっちは、なに？']]},
 {len:6,said:[[0,'王様','せっかくだ、競走させよう！'],[2.7,'王様','1位は、元に戻してやる']]}
]
export const line=(i,t)=>pictures[i].said.findLast(s=>t>=s[0])||[0,'','']
// Cues for the sound layer: when, what, how loud, how fast.
const tune=(list,gain)=>list.map(([t,n])=>[t,'lyre',gain,2**(n/12)])
export const score=[
 [...tune([[.15,0],[.45,7],[.75,3],[1.05,7],[1.35,10],[1.95,7],[2.55,3],[2.85,2],[3.15,0]],.75),[.15,'drum',.5,1],[1.35,'drum',.4,1],[2.55,'drum',.5,1]],
 [[.7,'magic',.8,1],...tune([[.1,0],[.4,1],[.7,3],[3.5,12]],.6)],
 [[.15,'cheer',1,1],[.45,'drum',.8,1],[.75,'drum',.6,1],[.9,'drum',.8,1],...tune([[.45,12],[.6,15],[.75,19],[1.2,17],[1.5,19]],.7)],
 [[2.3,'lyre',.7,.84],[2.75,'lyre',.6,.75],[3.7,'neigh',.55,.72],[4.3,'lyre',.5,.63]],
 [[.55,'shove',.9,1.15],[.6,'cheer',.7,1],[3.3,'drum',.9,1],[3.6,'drum',.6,1.2],[3.9,'drum',.9,1],[4.2,'drum',.6,1.2],[4.5,'drum',1,1],...tune([[2.7,7],[2.9,10],[3.1,12],[4.5,12]],.75)]
]
// ---- ornament ----
function meander(g,x,y,w,h,ink){
 const n=max(1,Math.round(w/h/1.25)),s=w/n;g.beginPath();const u=h/6
 for(let i=0;i<n;i++){const o=x+i*s,q=s/7.5;g.moveTo(o,y+h-u);for(const [a,b] of [[0,1],[6,1],[6,4],[3,4],[3,2.7],[4.6,2.7]])g.lineTo(o+a*q,y+b*u);g.moveTo(o,y+h-u);g.lineTo(o+s,y+h-u)}
 g.strokeStyle=ink;g.lineWidth=u*.8;g.lineJoin=g.lineCap='square';g.lineJoin='miter';g.stroke()
}
function tongues(g,x,y,w,h){
 const n=max(4,Math.round(w/h/.42)),s=w/n
 for(let i=0;i<n;i++){g.fillStyle=i%2?WINE:CLAY;g.beginPath();g.moveTo(x+(i+.1)*s,y);g.lineTo(x+(i+.9)*s,y);g.lineTo(x+(i+.9)*s,y+h*.62);g.ellipse(x+(i+.5)*s,y+h*.62,s*.4,h*.34,0,0,PI);g.fill()}
}
function rays(g,x,y,w,h){
 const n=max(5,Math.round(w/h*2.1)),s=w/n;g.fillStyle=CLAY;g.beginPath()
 for(let i=0;i<n;i++){g.moveTo(x+(i+.12)*s,y+h);g.lineTo(x+(i+.5)*s,y);g.lineTo(x+(i+.88)*s,y+h)}
 g.fill()
}
const poly=(g,p,fill,edge,w=.012)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,-y):g.moveTo(x,-y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}}
const slab=(g,x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,-y-h,w,h)}
function column(g,x,h){
 slab(g,x-.17,0,.34,.09,INK);poly(g,[[x-.13,.09],[x+.13,.09],[x+.105,h-.2],[x-.105,h-.2]],INK)
 g.strokeStyle=CLAY;g.lineWidth=.012;g.beginPath();for(const q of [-.06,0,.06]){g.moveTo(x+q,-.12);g.lineTo(x+q*.82,-h+.24)}g.stroke()
 poly(g,[[x-.11,h-.19],[x+.11,h-.19],[x+.19,h-.09],[x-.19,h-.09]],INK);slab(g,x-.21,h-.08,.42,.08,INK)
}
// A sprig of laurel, the usual filling of an empty corner.
function sprig(g,x,y,l,a){
 g.save();g.translate(x,-y);g.rotate(a);g.strokeStyle=INK;g.lineWidth=.012;g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();g.fillStyle=INK
 for(let i=0;i<7;i++)for(const s of [-1,1]){g.beginPath();g.ellipse(l*(i+.6)/7,s*.045,.055,.018,s*.6,0,7);g.fill()}
 g.restore()
}
// ---- people ----
const beard=(g,long,tone)=>{g.fillStyle=tone;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(-10,-96);g.quadraticCurveTo(14,-36,66,-34);g.lineTo(120,-38);g.quadraticCurveTo(146,-4,130,44);g.quadraticCurveTo(122,long*.7,74,long);g.quadraticCurveTo(14,long*.62,-14,26);g.quadraticCurveTo(-28,-40,-10,-96);g.closePath();g.fill();g.stroke()
 g.beginPath();g.moveTo(74,-14);g.lineTo(122,-12);for(const q of [8,40,72,102]){g.moveTo(q,6);g.quadraticCurveTo(q+10,long*.3,q*.55+34,long*.7)}g.stroke()}
const crown=g=>{g.fillStyle=GOLD;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(-118,-150);for(const [x,y] of [[-134,-276],[-84,-222],[-52,-306],[-6,-230],[36,-310],[66,-228],[126,-270],[118,-158]])g.lineTo(x,y);g.closePath();g.fill();g.stroke();g.fillStyle=WINE;for(const q of [-72,0,72]){g.beginPath();g.arc(q,-184,13,0,7);g.fill()}}
const hat=g=>{g.fillStyle=INK;g.strokeStyle=CLAY;g.lineWidth=11;g.beginPath();g.moveTo(-108,-160);g.quadraticCurveTo(-86,-350,-196,-520);g.quadraticCurveTo(20,-440,112,-166);g.closePath();g.stroke();g.fill()
 g.beginPath();g.ellipse(2,-160,212,30,-.05,0,7);g.stroke();g.fill();g.strokeStyle=GOLD;g.lineWidth=15;g.beginPath();g.moveTo(-104,-198);g.quadraticCurveTo(0,-172,104,-196);g.stroke()
 for(const [x,y,r] of [[-58,-300,19],[26,-262,15],[-116,-426,14]])star(g,x,y,r,GOLD)}
function star(g,x,y,r,fill){g.fillStyle=fill;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.45:r*1.25;g.lineTo(x+cos(a)*q,y+sin(a)*q)}g.closePath();g.fill()}
const cloak=(g,p,tone)=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)p[i].length>2?g.quadraticCurveTo(...p[i]):g.lineTo(...p[i]);g.closePath();g.fillStyle=tone;g.strokeStyle=CLAY;g.lineWidth=13;g.stroke();g.fill()}
const TORSO=[[-60,-484],[52,-480],[122,-400,154,-300],[144,24],[-142,24],[-170,-200,-172,-370],[-150,-462,-60,-484]]
const folds=(g,list)=>{g.strokeStyle=CLAY;g.lineWidth=6;g.beginPath();for(const [a,b,c,d,e,f] of list){g.moveTo(a,b);g.quadraticCurveTo(c,d,e,f)}g.stroke()}
// Seated: hips 0.37 m lower, thighs forward. The mantle covers lap and shins.
function king(g,{x,y,s=1,face=1,lean=0,arm=[-70,-15],nod=0}){
 const f=v=>x+face*s*v
 g.save();const S=s*face
 // Throne.
 poly(g,[[f(-.34),y],[f(-.27),y],[f(-.24),y+.56*s],[f(-.31),y+1.42*s],[f(-.40),y+1.46*s]],INK);slab(g,min(f(-.30),f(.24)),y+.46*s,.54*s,.07*s,INK);poly(g,[[f(.15),y],[f(.21),y],[f(.23),y+.48*s],[f(.16),y+.48*s]],INK)
 g.fillStyle=GOLD;g.beginPath();g.arc(f(-.37),-(y+1.49*s),.05*s,0,7);g.fill()
 const pose={thighL:-84,shinL:80,thighR:-80,shinR:70,chest:lean,head:nod-lean*.4,armL:arm[0]-lean,handL:arm[1],armR:-38,handR:-52}
 const at=puppet(g,'man',pose,{x,y:y-.37*s,s,face,dress:{
  hips:q=>{cloak(q,[[-158,-225],[160,-225],[180,-110,360,-88],[508,-60,488,70],[500,420],[262,440],[250,170],[60,170,-150,130]],WINE);folds(q,[[100,-140,190,-30,340,0],[20,-80,160,60,300,60],[340,20,370,220,320,420],[420,10,440,220,400,410]]);q.strokeStyle=LINEN;q.lineWidth=16;q.beginPath();q.moveTo(266,424);q.lineTo(494,406);q.stroke()},
  chest:q=>{cloak(q,TORSO,WINE);folds(q,[[-90,-440,10,-250,70,0],[-140,-330,-60,-160,-50,10]]);q.fillStyle=GOLD;q.beginPath();q.arc(6,-408,22,0,7);q.fill()},
  head:q=>{beard(q,96,LINEN);crown(q)}}})
 g.restore();return at
}
function wizard(g,{x,y,s=1,face=1,bow=0,arm=[-50,-30],far=[-10,-40],glow=0,t=0}){
 const pose={chest:bow,head:bow*.3,armL:arm[0]-bow,handL:arm[1],armR:far[0]-bow,handR:far[1]}
 const at=puppet(g,'man',pose,{x,y,s,face,dress:{
  hips:q=>{cloak(q,[[-158,-215],[166,-215],[180,300,262,920],[0,966,-250,920],[-190,300,-158,-215]],INK);folds(q,[[-60,-120,-90,400,-150,900],[24,-120,40,400,30,920],[90,-60,130,400,180,900]]);q.fillStyle=WINE;q.fillRect(-160,-190,328,46)
   for(const [a,b,r] of [[-56,150,15],[62,320,17],[-92,520,17],[24,640,14],[116,760,15],[-20,360,12],[-140,800,13]])star(q,a,b,r,GOLD)},
  chest:q=>{cloak(q,TORSO,INK);star(q,-34,-150,14,GOLD);star(q,34,-60,12,GOLD)},
  armL:q=>cloak(q,[[-84,-50],[84,-46],[96,150,128,330],[0,400,-128,300],[-100,120,-84,-50]],WINE),
  head:q=>{beard(q,300,LINEN);hat(q)}}})
 // The staff stands upright in the near hand.
 const e=at.handL,hx=e.x-sin(e.a)*232,hy=e.y+cos(e.a)*232,px=x+face*s*hx/1000,py=y-s*hy/1000
 const foot=arm[2]??0,top=py+.62*s,lean=(arm[3]??0)*face
 g.strokeStyle=CLAY;g.lineWidth=.062*s;g.lineCap='round';const run=()=>{g.beginPath();g.moveTo(px-lean*.9*s,-max(y+foot,py-1.05*s));g.lineTo(px+lean*.62*s,-top);g.stroke()};run();g.strokeStyle=INK;g.lineWidth=.036*s;run()
 const gx=px+lean*.66*s,gy=top+.05*s
 if(glow){const r=.62*s*glow*(1+.08*sin(t*17)),q=g.createRadialGradient(gx,-gy,0,gx,-gy,r);q.addColorStop(0,'#fffbe0');q.addColorStop(.25,GOLD+'cc');q.addColorStop(1,GOLD+'00');g.fillStyle=q;g.beginPath();g.arc(gx,-gy,r,0,7);g.fill()}
 g.fillStyle=GOLD;g.strokeStyle=INK;g.lineWidth=.014;g.beginPath();g.arc(gx,-gy,.062*s,0,7);g.fill();g.stroke()
 return [gx,gy]
}
// Citizens behind a rail. joy raises their arms, gaze turns them to one side.
function public_(g,y,half,{joy=0,gaze=0,t=0,row=0,s=.6,step=.4,skip=[9,9]}){
 const n=Math.ceil(half/step)+1
 // Nobody shows below the rail.
 g.save();g.beginPath();g.rect(-half-1,-y+.02-3,2*half+2,3);g.clip()
 for(let i=-n;i<=n;i++){
  const id=i*7+row*31,x=(i+(row%2)*.5)*step+(spread(id)-.5)*.09;if(abs(x)>half+.3||x>skip[0]&&x<skip[1])continue
  const face=gaze?gaze:spread(id+3)<.5?-1:1,wave=sin(t*(7+3*spread(id+1))+id)*joy,hop=max(0,sin(t*(6+2*spread(id+5))+id*2))*.09*joy,k=spread(id+8),r=joy*(spread(id+9)<.82?1:.25)
  puppet(g,'man',{armL:mix(-8,-158-22*k,r)+wave*14,handL:mix(-24,-16,r),armR:mix(-4,-190+26*k,r)-wave*12,handR:mix(-16,12,r),head:gaze?6:-9*r,chest:gaze?7:0},{x,y:y-1.13*s+hop+(k-.5)*.05,s:s*(.94+.12*spread(id+2)),face,only:upper.man,dress:{
   chest:k<.62?q=>{cloak(q,TORSO,k<.3?WINE:INK);folds(q,[[-40,-400,20,-240,44,20]])}:undefined,
   head:k>.45?q=>{if(k>.78)beard(q,60,k>.9?LINEN:INK);else{q.strokeStyle=k>.6?LINEN:WINE;q.lineWidth=20;q.beginPath();q.moveTo(-122,-150);q.lineTo(116,-172);q.stroke()}}:undefined}})
 }
 g.restore();const l=half+.4;slab(g,-l,y-.2,2*l,.24,INK);meander(g,-l,-y,2*l,.12,CLAY)
}
const breath=(t,n=0)=>sin(t*2.6+n)
const letters='CENTAUR'
// The word on the ground line. k turns it round: every letter changes places.
function word(g,show,k,t){
 const n=letters.length,step=.37
 g.textAlign='center';g.textBaseline='middle';g.font='700 100px Georgia,"Times New Roman",serif'
 for(let i=0;i<n;i++){
  const a=spring(show,i*.07,.5);if(a<=0)continue
  const q=up(k,i*.03,.8+i*.03),from=(i-3)*step,to=(3-i)*step,x=mix(from,to,q),y=-.215+sin(q*PI)*(i<3?.17:i>3?-.02:0)
  g.save();g.translate(x,-y);g.scale(a*.003,a*.003);g.fillStyle=GOLD;g.fillText(letters[i],0,4);g.restore()
 }
}
function burst(g,x,y,r,a){
 if(a<=.003)return
 g.save();g.globalAlpha=min(1,a);const q=g.createRadialGradient(x,-y,0,x,-y,r);q.addColorStop(0,'#fffef2');q.addColorStop(.45,'#fff1bd');q.addColorStop(.8,GOLD+'aa');q.addColorStop(1,GOLD+'00');g.fillStyle=q;g.fillRect(x-r,-y-r,2*r,2*r);g.restore()
}
function shine(g,x,y,r,t,a){
 g.save();g.globalAlpha=a;g.translate(x,-y);g.rotate(t*.16);g.fillStyle='#f3b765'
 for(let i=0;i<18;i++){g.rotate(PI/9);g.beginPath();g.moveTo(.35,0);g.lineTo(r,-r*.075);g.lineTo(r,r*.075);g.fill()}
 g.restore()
}
// The horse half of the one and the human half of the other.
const SLOW=-1.2,CENT=.78
function apart(g,name,only,part,x,y,turn,rot,s=1){
 const j={man:[0,-1.12],horse:[.31,-.93]}[name];g.save();g.translate(x,-y);g.rotate(rot);g.scale(turn*s,s);g.translate(-j[0],-j[1]);puppet(g,name,part,{only});g.restore()
}
const acts=[
 // 1. The wish.
 (g,t,half,calm)=>{
  column(g,-half+.12,3.55);column(g,half-.12,3.55);slab(g,-half-.3,3.55,2*half+.6,.09,INK);meander(g,-half-.3,-3.79,2*half+.6,.14,INK)
  slab(g,-half-.3,0,half-.3+.35,.14,INK);slab(g,-half-.3,.16,half-.3+.18,.14,INK)
  const a=up(t,.35,.8),shake=calm?0:sin(t*11)*max(0,1-abs(t-1.3)/.9)*4,bob=calm?0:breath(t)*1.2
  // What he sees: an outline only, in a wreath of dots.
  const w=up(t,1,2.1);if(w){g.save();g.globalAlpha=w;g.fillStyle='#e8a06a';g.beginPath();g.ellipse(.66,-2.62,1.02*mix(.7,1,w),.86*mix(.7,1,w),0,0,7);g.fill()
   for(let i=0;i<34;i++){const q=i/34*2*PI+t*.12;g.fillStyle=i%2?LINEN:INK;g.beginPath();g.arc(.66+1.02*cos(q)*mix(.7,1,w),-2.62+.86*sin(q)*mix(.7,1,w),.026,0,7);g.fill()}
   puppet(g,'centaur',{body:-7,foreL:-62,foreLowL:86,foreR:-20,foreLowR:34,tail:12,armL:-128,handL:-20,armR:-60,handR:-30},{x:.62,y:1.98,s:.56,edge:'#e8a06a'});g.restore()
   for(const [x,y,r] of [[-.42,1.86,.075],[-.6,1.74,.045]]){g.fillStyle='#e8a06a';g.beginPath();g.arc(x,-y,r*w,0,7);g.fill()}}
  king(g,{x:-1.18,y:.3,lean:mix(2,20,a)+bob,arm:[mix(-30,-104,a)+shake,mix(-50,-12,a)],nod:mix(6,-9,a)})
  const b=up(t,2.5,3.1);wizard(g,{x:1.12,y:0,face:-1,bow:mix(4,30,b)+bob,arm:[-32,-52],far:[mix(-10,-58,b),mix(-30,-70,b)]})
 },
 // 2. Half and half.
 (g,t,half,calm)=>{
  const lift=up(t,1.15,1.75),go=up(t,1.75,3.45),arm=up(t,.15,.8),float=calm?0:sin(t*5)*.025*lift
  sprig(g,-half+.12,1.0,.6,-1.3);sprig(g,half-.16,2.5,.6,-1.75)
  // A bank of cloud carries the magician.
  g.fillStyle=INK;g.strokeStyle=CLAY;g.lineWidth=.02;for(let i=0;i<7;i++){const x=(i-3)*.21,y=2.02-abs(i-3)*.022;g.beginPath();g.arc(x,-y,.15,0,7);g.fill();g.beginPath();for(let q=0;q<11;q++){const a=q*.62,r=.012+q*.0095;g.lineTo(x+cos(a)*r,-y+sin(a)*r)}g.stroke()}
  const tip=wizard(g,{x:-.06,y:2.13,s:.72,arm:[mix(-40,-112,arm)+(calm?0:sin(t*9)*3*arm),mix(-40,-14,arm),.0,.15],far:[mix(-10,-70,arm),-30],glow:arm*(1+.35*go),t})
  // Lower halves stay.
  puppet(g,'man',{},{x:SLOW,without:upper.man})
  puppet(g,'horse',{tail:4+4*breath(t),foreL:-5*lift},{x:CENT,face:-1,without:upper.horse})
  if(lift>0){g.fillStyle=GOLD;for(const [x,y,w] of [[SLOW,1.12,.13],[CENT-.31,1.13,.17]]){g.save();g.globalAlpha=lift;g.beginPath();g.ellipse(x,-y,w,.035,0,0,7);g.fill();g.restore()}}
  // Threads of light, one to each.
  g.strokeStyle=GOLD;g.lineWidth=.022;g.lineCap='round';g.setLineDash([.05,.07]);g.lineDashOffset=-t*.9
  for(const [x,y] of [[SLOW,1.75],[CENT-.55,1.62]]){g.globalAlpha=arm*(1-.5*go);g.beginPath();for(let i=0;i<=40;i++){const q=i/40,r=.2*sin(q*PI);g.lineTo(mix(tip[0],x,q)+cos(q*17+t*4)*r,-mix(tip[1],y,q)+sin(q*17+t*4)*r*.7)}g.stroke()}
  // Where they will part.
  const mark=up(t,.55,1)*(1-lift);g.globalAlpha=mark;g.lineWidth=.03;g.beginPath();g.moveTo(SLOW-.26,-1.13);g.lineTo(SLOW+.28,-1.13);g.moveTo(CENT-.12,-1.42);g.lineTo(CENT-.56,-.92);g.setLineDash([.07,.05]);g.stroke();g.setLineDash([]);g.globalAlpha=1
  // Upper halves pass each other, one high, one low, and turn on the way.
  const wave=sin(go*PI),turn=1-2*go,face=v=>abs(v)<.12?(v<0?-.12:.12):v
  apart(g,'horse',upper.horse,{neck:-6*lift,face:-8*lift},mix(CENT-.31,SLOW+.01,go),mix(.93+.22*lift,1.11,go)+.12*wave*0+float,face(-turn),-.25*wave)
  apart(g,'man',upper.man,{armL:-70*lift,handL:-20*lift,armR:-120*lift,head:-8*lift},mix(SLOW,CENT-.44,go),mix(1.12+.2*lift,1.48,go)+.62*wave-float,face(turn),.3*wave)
  if(!calm)for(let i=0;i<26;i++){const q=(spread(i)+t*(.3+.3*spread(i+9)))%1,a=spread(i+4)*6.3+t*2,r=(.2+.9*q)*(.4+.6*lift);g.globalAlpha=lift*(1-q);star(g,-.2+cos(a)*r*1.3,-1.45+sin(a)*r*.8,.03,i%3?GOLD:LINEN)}
  g.globalAlpha=1;burst(g,-.2,1.4,mix(.3,6.5,up(t,3.35,4.45)),up(t,3.3,4.2)*1.2)
 },
 // 3. The wonder.
 (g,t,half,calm)=>{
  shine(g,CENT-.1,1.5,4.5,calm?0:t,.8);stands(g,half,{joy:up(t,.35,.8),t:calm?.4:t})
  const rear=calm?.8:up(t,.45,1)*(.86+.14*breath(t*1.6)),b=calm?0:breath(t*2)
  puppet(g,'centaur',{body:12*rear*-1,hindL:9*rear,hindR:14*rear,foreL:-66*rear+b*3,foreLowL:96*rear,foreR:-38*rear-b*3,foreLowR:78*rear,tail:16+6*b,armL:-158*rear+b*6,handL:-14,armR:-196*rear-b*6,handR:14,head:-6*rear},{x:CENT+.02,y:.07*rear,face:-1})
  if(!calm)for(let i=0;i<30;i++){const y=4.2-((spread(i)*4.4+t*(.7+.5*spread(i+3)))%4.4),x=(spread(i+7)-.5)*4.2+CENT+.1*sin(t*3+i);g.save();g.translate(x,-y);g.rotate(t*3+i);g.fillStyle=[GOLD,LINEN,WINE][i%3];g.beginPath();g.ellipse(0,0,.05,.02,0,0,7);g.fill();g.restore()}
  burst(g,-.2,1.4,6.5,1-up(t,0,.75))
 },
 // 4. The rest.
 (g,t,half,calm)=>{
  const hush=up(t,.1,.55),see=up(t,1.4,1.9)
  shine(g,CENT-.1,1.5,4.5,0,.8*(1-hush));stands(g,half,{joy:1-hush,gaze:see>.5?-1:0,t:min(t,.6)})
  const r=1-up(t,.15,.9),b=calm?0:breath(t)
  puppet(g,'centaur',{body:-12*r,hindL:9*r,hindR:14*r,foreL:-66*r,foreLowL:96*r,foreR:-38*r,foreLowR:78*r,tail:4+4*r+b,armL:mix(-46,-158,r),handL:mix(-78,-14,r),armR:mix(-14,-196,r),handR:-10,chest:7*see,head:mix(8,-6,r)+b*.6},{x:CENT+.02,y:.07*r,face:-1,shut:t%2.4>2.28})
  // It looks at itself, at them, at the ground.
  const down=up(t,2.1,2.6)*(1-up(t,2.95,3.2)),away=t>3.05&&t<3.6,sad=up(t,3.75,4.4),kick=up(t,4.5,4.75)*(1-up(t,4.85,5.2))
  puppet(g,'slow',{neck:mix(0,18,down)+20*sad+b*1.2,face:mix(0,42,down)+38*sad+(away?-10:0),thighL:-9-24*kick+4*sad,shinL:8+18*kick,footL:1,thighR:7*(1-sad),shinR:4},{x:SLOW,face:away?-1:1,shut:t>4.05||t>1.5&&t<1.62||t>3.3&&t<3.42,look:down?.6:0})
  // One leaf of the shower comes too late.
  const q=clamp((t-.7)/3.9);if(!calm&&q<1){g.save();g.translate(mix(1.5,-1.9,q),-(.05+.22*abs(sin(q*14))));g.rotate(-q*22);g.fillStyle=WINE;g.beginPath();g.ellipse(0,0,.075,.03,0,0,7);g.fill();g.restore()}
  if(see){g.save();g.globalAlpha=see*(1-up(t,4,4.5));g.fillStyle=INK;g.font='700 100px Georgia,serif';g.textAlign='center';g.translate(SLOW+.02,-2.12-.03*b);g.scale(.0036,.0036);g.fillText('?',0,0);g.restore()}
 },
 // 5. The race.
 (g,t,half,calm)=>{
  const slap=t<.55?up(t,.2,.45):1-up(t,.58,.8),rise=up(t,.7,1.2),point=up(t,2.6,3),b=calm?0:breath(t*2)
  public_(g,2.32,half,{joy:up(t,.55,.9),t:calm?.3:t,row:1,s:.52,step:.36,skip:[-1.0,1.05]})
  slab(g,-1.05,2.1,2.12,.3,INK);g.fillStyle=CLAY;for(let i=0;i<12;i++){g.beginPath();g.arc(-.96+i*.176,-2.25,.05,0,PI,true);g.fill()}
  for(const s of [-1,1]){slab(g,s*1.02-.035,2.4,.07,1.38,INK)}poly(g,[[-1.2,3.76],[1.2,3.76],[0,4.09]],INK);poly(g,[[-.84,3.81],[.84,3.81],[0,4.02]],WINE)
  king(g,{x:-.42,y:2.4,s:.72,lean:mix(4,16,rise)-10*slap,arm:[mix(mix(-62,-150,slap),-92,point),mix(mix(-40,-24,slap),-6,point)],nod:-7*rise})
  wizard(g,{x:.58,y:2.4,s:.68,face:-1,bow:4+b,arm:[-34,-54],glow:.55*up(t,1,1.3)*(1-up(t,2.3,2.8)),t})
  // Six of them step out of six puffs of light.
  const start=up(t,4.05,4.5),mark=up(t,2.7,3.1)
  slab(g,-half-.3,.005,2*half+.6,.02,INK)
  const step=min(.6,(2*half-.5)/6)
  for(let i=0;i<6;i++){
   const a=spring(t,1.05+i*.16,.55);if(a<=0)continue
   const p=i*.31,run=calm?0:start,c=(t*2.1+p)%1*2*PI,x=(i-2.5)*step+(calm?0:up(t,4.6,6.6)*(.5+.25*spread(i+2))*1.5),lift=run*abs(sin(c))*.045
   const swing=q=>({th:mix(q>0?-13:9,-8-34*sin(c+(q>0?0:PI)),run),sh:mix(6,34+34*cos(c+(q>0?0:PI)),run)}),l=swing(1),r=swing(-1),low=mark*(1-start)
   puppet(g,'slow',{hips:7*run,neck:mix(4*breath(t,i),14,low)+6*run,face:mix(6,-6,mark),thighL:l.th-10*low,shinL:l.sh+12*low,footL:4*run,thighR:r.th,shinR:r.sh+8*low},{x,y:lift,s:.78*a,shut:(t+i*.7)%3>2.88})
   burst(g,x,.75,.75,(1-up(t,1.15+i*.16,1.55+i*.16))*.9)
  }
 }
]
function stands(g,half,o){g.save();g.translate(-.21,0);public_(g,3.32,half+1.2,{...o,row:2});public_(g,2.72,half+1.2,{...o,row:3});g.restore()}
// Where the eye stands: centre in metres and enlargement.
const views=[
 t=>[mix(-.2,0,up(t,0,1.2)),mix(1.06,1,up(t,0,1.2))],t=>[-.05,1+.05*up(t,1.2,4.4)],
 t=>[mix(CENT-.35,CENT-.45,up(t,.5,3)),mix(1.12,1.05,up(t,.5,3))],
 t=>[mix(CENT-.45,-.21,up(t,.2,1.2)),mix(1.05,1,up(t,.2,1.2))],
 t=>[0,1]
]
// ---- the vase ----
export function layout(w,h,safe=0){
 const flat=w>h*1.15,top=flat?max(8,safe):max(62,safe+56),said=flat?max(76,h*.2):max(158,h*.215),band=flat?max(12,h*.03):max(18,h*.026)
 const room=h-top-said-band*(flat?2.3:5.4),pw=min(w-(flat?40:20),room*1.95,980),ph=min(room,pw*1.17)
 const y=top+(flat?band*1.1:band*2.7)+(room-ph)*(flat?.5:.42)
 return {w,h,flat,band,x:(w-pw)/2,y,pw,ph,said:y+ph+band*(flat?1.3:3.1)}
}
let grain
function clay(g,L,make){
 g.fillStyle=CLAY;g.fillRect(L.x,L.y,L.pw,L.ph)
 if(!grain&&make){grain=make(160,160);const q=grain.getContext('2d');for(let i=0;i<900;i++){q.fillStyle=spread(i)<.5?'#7a3414':'#ffd9a6';q.globalAlpha=.05+.09*spread(i+.5);const r=.4+1.5*spread(i+.2);q.fillRect(spread(i+.7)*160,spread(i+.9)*160,r,r)}}
 if(grain){g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(L.x,L.y,L.pw,L.ph)}
}
function scene(g,L,i,t,calm,shift){
 const [cx,zoom]=views[i](calm?9:t),k=min(L.pw/3.72,L.ph/4.62)*zoom,ground=L.y+L.ph-.44*min(L.pw/3.72,L.ph/4.62)
 g.save();g.translate(L.x+L.pw/2+shift,ground);g.scale(k,k);g.translate(-cx,0)
 g.lineJoin='round';acts[i](g,t,L.pw/k/2,calm);g.restore()
 g.save();g.translate(L.x+L.pw/2+shift,ground);const u=k/zoom;g.scale(u,u);g.fillStyle=INK;g.fillRect(-L.pw/u/2-.05,0,L.pw/u+.1,.6);g.fillStyle=CLAY;g.fillRect(-L.pw/u/2-.05,.035,L.pw/u+.1,.014)
 if(i===2)word(g,calm?9:t-.7,0,t);if(i===3)word(g,9,calm?9:t-2,t)
 g.restore()
}
// from: the picture that is leaving, slide: 0 to 1 while the vase turns.
export function paint(g,w,h,i,t,{from=-1,slide=1,safe=0,calm=false,make}={}){
 const L=layout(w,h,safe),b=L.band
 g.fillStyle='#140d0c';g.fillRect(0,0,w,h)
 clay(g,L,make);g.save();g.beginPath();g.rect(L.x,L.y,L.pw,L.ph);g.clip()
 const e=slide*slide*(3-2*slide),d=L.pw+14
 if(from>=0&&slide<1&&!calm){scene(g,L,from,pictures[from].len,calm,-e*d);scene(g,L,i,t,calm,(1-e)*d);g.fillStyle='#140d0c';g.fillRect(L.x+(1-e)*d-14,L.y,14,L.ph)}
 else{scene(g,L,i,t,calm,0);if(calm&&slide<1){g.globalAlpha=1-e;g.fillStyle='#140d0c';g.fillRect(L.x,L.y,L.pw,L.ph);g.globalAlpha=1}}
 g.restore()
 // Ornament runs round the whole vase and turns with it.
 const x=L.flat?L.x:0,ww=L.flat?L.pw:w
 if(L.flat){meander(g,x,L.y-b*1.05,ww,b*.85,CLAY);meander(g,x,L.y+L.ph+b*.2,ww,b*.85,CLAY)}
 else{tongues(g,0,L.y-b*2.65,w,b*1.2);meander(g,0,L.y-b*1.2,w,b*.95,CLAY);meander(g,0,L.y+L.ph+b*.25,w,b*.95,CLAY);rays(g,0,L.y+L.ph+b*1.45,w,b*1.05)}
 // Round and glossy.
 const s=g.createLinearGradient(0,0,w,0);s.addColorStop(0,'#000000a8');s.addColorStop(.13,'#00000014');s.addColorStop(.2,'#fff2d61c');s.addColorStop(.27,'#fff2d600');s.addColorStop(.8,'#00000008');s.addColorStop(1,'#000000b4');g.fillStyle=s;g.fillRect(0,0,w,h)
 return L
}
// The amphora itself, seen whole. zoom 0 to 1 flies into the picture.
export function vase(g,w,h,t,zoom=0,calm=false,make){
 const q=g.createRadialGradient(w/2,h*.55,0,w/2,h*.55,max(w,h)*.7);q.addColorStop(0,'#d98a52');q.addColorStop(.5,'#8d4524');q.addColorStop(1,'#2c140c');g.fillStyle=q;g.fillRect(0,0,w,h)
 const flat=w>h*1.15,r=flat?min(h*.3,w*.2):min(w*.33,h*.19),cy=flat?h*.53:h*.545,z=1+4.2*zoom*zoom,cx=flat?w*.3:w/2
 g.save();g.translate(mix(cx,w/2,zoom),mix(cy,h*.5,zoom));g.scale(r*z,r*z)
 g.fillStyle='#0006';g.beginPath();g.ellipse(0,1.52,.75,.09,0,0,7);g.fill()
 g.strokeStyle='#17100e';g.lineWidth=.13;g.lineCap='round';for(const s of [-1,1]){g.beginPath();g.moveTo(s*.34,-1.33);g.bezierCurveTo(s*.98,-1.5,s*.98,-.95,s*.74,-.62);g.stroke()}
 g.beginPath();g.moveTo(-.44,-1.55);g.lineTo(.44,-1.55);g.lineTo(.36,-1.42);g.bezierCurveTo(.26,-1.1,.36,-.98,.66,-.78);g.bezierCurveTo(1.16,-.42,1.12,.32,.72,.86);g.bezierCurveTo(.52,1.13,.34,1.2,.3,1.32);g.lineTo(.48,1.42);g.lineTo(.48,1.52);g.lineTo(-.48,1.52);g.lineTo(-.48,1.42);g.lineTo(-.3,1.32);g.bezierCurveTo(-.34,1.2,-.52,1.13,-.72,.86);g.bezierCurveTo(-1.12,.32,-1.16,-.42,-.66,-.78);g.bezierCurveTo(-.36,-.98,-.26,-1.1,-.36,-1.42);g.closePath()
 g.fillStyle='#17100e';g.fill();g.save();g.clip()
 tongues(g,-.8,-.8,1.6,.13);g.fillStyle=CLAY;g.fillRect(-.76,-.55,1.52,1.1);meander(g,-1.1,-.655,2.2,.09,CLAY);meander(g,-1.1,.57,2.2,.09,CLAY);rays(g,-.9,.9,1.8,.3);meander(g,-.4,-1.33,.8,.09,CLAY)
 g.save();g.beginPath();g.rect(-.76,-.55,1.52,1.1);g.clip();g.scale(.5,.5);g.translate(0,1.0)
 const b=calm?0:t*1.7;g.lineJoin='round';for(const o of [-.98,0,.98]){const c=b*2*PI+o*2;puppet(g,'slow',{neck:6,thighL:-8-32*sin(c),shinL:34+32*cos(c),thighR:-8+32*sin(c),shinR:34-32*cos(c),hips:6},{x:o,y:.04+abs(sin(c))*.05,s:.98})}
 g.fillStyle=INK;g.fillRect(-2,0,4,.2);g.restore()
 const s=g.createLinearGradient(-1.1,0,1.1,0);s.addColorStop(0,'#000a');s.addColorStop(.24,'#ffeccc3c');s.addColorStop(.36,'#ffeccc00');s.addColorStop(.7,'#0000');s.addColorStop(1,'#000c');g.fillStyle=s;g.fillRect(-1.3,-1.6,2.6,3.2);g.restore();g.restore()
}
