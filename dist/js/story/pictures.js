import {puppet as draw,upper,INK,CLAY,WINE,LINEN} from './puppet.js'
// Eleven pictures on a black vase. Everything is a function of time, so a picture
// can be drawn at any moment, in any size, without a browser.
export const GOLD='#f6c75a'
const {PI,sin,cos,min,max,abs,floor,exp}=Math
const clamp=v=>max(0,min(1,v)),up=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,k)=>a+(b-a)*k
const spring=(t,a,l=.5)=>{const u=(t-a)/l;return u<=0?0:u>=1?1:1-Math.exp(-5*u)*cos(7*u)*(1-u)}
// Nobody in the story stands still. Whatever a figure does, it also breathes,
// shifts and looks about, each at its own moment. now is null outside the story.
let now=null,turn_=0
function alive(name,pose){
 const p=turn_++*1.9,w=(k,v,a)=>(pose[k]||0)+a*sin(now*v+p*v)
 if(name==='man'||name==='centaur')return {...pose,chest:w('chest',1.9,2.2),head:w('head',2.3,5),armL:w('armL',2.3,6),handL:w('handL',3.1,11),armR:w('armR',2,6),handR:w('handR',2.8,11),...(name==='centaur'?{tail:w('tail',3.1,12)}:{})}
 return name==='horse'?{...pose,neck:w('neck',2.1,5.5),face:w('face',2.9,8),tail:w('tail',3.3,15)}:{...pose,neck:w('neck',2.3,5.5),face:w('face',3.1,10)}
}
const puppet=(g,name,pose,o={})=>draw(g,name,now===null||o.still?pose:alive(name,pose),o)
const spread=n=>{const v=sin(n*127.1+31.7)*43758.5453;return v-floor(v)}
// How long each picture stays, and what is written under it from when. The
// narrator starts VOICE seconds in; the times follow his sentences.
export const VOICE=.5
export const pictures=[
 {len:8.4,said:[[0,'','見せ物が大好きな王様がいました。'],[4.6,'','でも、もう何を見ても退屈です。']]},
 {len:11,said:[[0,'','ある日、古い壺に見つけたのは……'],[4.3,'','半分は人、半分は馬の姿。'],[6.7,'王様','ケンタウロス！ 見てみたい！']]},
 {len:11.4,said:[[0,'','王様は、魔法使いに探させました。'],[3.7,'','でも、世界のどこにもいません。'],[6.7,'魔法使い','では、人と馬から作りましょう。']]},
 {len:12.6,said:[[0,'','馬なら、王様の馬がたくさんいます。'],[2.6,'','足りないのは、人です。'],[4.7,'貼り紙','王様の元で働く者、求む！'],[8.4,'','仕事の中身は、書いてありません。']]},
 {len:10.2,said:[[0,'','大ぜいの人が、試験を受けました。'],[3.6,'','合格したのは、たった6人。'],[6.6,'合格者','やった！ 王様の元で働ける！']]},
 {len:13.4,said:[[0,'','仕事の初日。6頭の馬が待っていました。'],[4,'魔法使い','お前たちの仕事は……'],[6.1,'魔法使い','ケンタウロスになることだ。']]},
 {len:11.6,said:[[0,'','上は人、下は馬。'],[4.1,'','本物のケンタウロスです！'],[6.1,'王様','すばらしい！ これが見たかった！']]},
 {len:11.8,said:[[0,'','でも、余った半分も、くっつきました。'],[3.8,'','馬の頭に、人の脚。'],[7.3,'','だれも見たことのない、怪物です。']]},
 {len:11.2,said:[[0,'ケンタウロス','お願いです！ 元の姿に戻して！'],[3.6,'','後ろの怪物たちも、うなずきます。'],[6.7,'','でも王様は、手放したくありません。']]},
 {len:9.4,said:[[0,'','そこで王様は、思いつきました。'],[3.4,'王様','そうだ、競走させよう！'],[5,'王様','国民に見せれば、喜ぶぞ！']]},
 {len:9.2,said:[[0,'王様','1位になった者を、元の姿に戻す！'],[4.2,'','こうして、競走が始まりました。']]}
]
export const line=(i,t)=>pictures[i].said.findLast(s=>t>=s[0])||[0,'','']
// How loud the song goes on under each picture. It breaks off with the King's joy.
export const beds=[.3,.26,.3,.3,.32,.16,.36,0,.12,.16,.34]
// Cues for the sound layer: when, what, how loud, how fast.
const tune=(list,gain)=>list.map(([t,n])=>[t,'lyre',gain,2**(n/12)])
const V=i=>[VOICE,'tale'+i,1,1]
export const score=[
 [V(1),...[.4,1,1.6,2.2,2.8,3.4].map(t=>[t,'drum',.14,1.5]),[5.6,'groan',.12,1],[6.1,'clunk',.18,1.3]],
 [V(2),[6.5,'drum',.5,1],[8.6,'drum',.3,1]],
 [V(3),[7.1,'magic',.25,1.2]],
 [V(4),[1.1,'snort',.4,1],[2.4,'nicker',.3,1],[4.3,'shove',.35,1.5],[4.7,'shove',.35,1.6],[10.2,'hush',.35,1]],
 [V(5),[.6,'grunt',.2,.8],[3.7,'clunk',.2,1.2],[7.2,'cheer',.3,1]],
 [V(6),[.8,'snort',.5,1],[2.2,'neigh',.25,1],[7.4,'magic',.3,.8],[11.2,'magic',.7,1.3]],
 [V(7),[.6,'neigh',.3,1],[6.2,'drum',.5,1.2],[8.9,'neigh',.25,1.1]],
 [V(8),[2.05,'clunk',.4,.8],[2.3,'neigh',.22,.72],...tune([[7,-3],[7.3,-5],[10.4,-9]],.5)],
 [V(9),[3.9,'snort',.35,.9],[5.1,'nicker',.3,.85],[7.6,'grunt',.3,.7]],
 [V(10),[1.85,'shove',.5,1.3],[1.9,'drum',.8,1.2],[5.3,'cheer',.3,1]],
 [V(11),[.8,'cheer',.35,1],[4.6,'drum',.7,1],[4.9,'drum',.5,1.2],[5.2,'drum',.7,1],[5.5,'drum',.5,1.2],[5.8,'drum',1,1],[6,'cheer',.8,1],[6.2,'neigh',.5,1]]
]
// ---- ornament ----
export function meander(g,x,y,w,h,ink){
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
// Seated: hips 0.32 m lower, thighs forward. The mantle covers lap and shins.
function king(g,{x,y,hop=0,s=1,face=1,lean=0,arm=[-70,-15],nod=0,shut=false,gape=0,far=[-38,-52]}){
 const f=v=>x+face*s*v
 g.save();const S=s*face
 // Throne: the seat shows under the mantle, and all of it stands on its feet.
 const box=(a,b,w,h,c)=>slab(g,min(f(a),f(a+w)),y+b*s,w*s,h*s,c)
 poly(g,[[f(-.42),y],[f(-.33),y],[f(-.23),y+.5*s],[f(-.27),y+1.42*s],[f(-.38),y+1.46*s],[f(-.34),y+.5*s]],INK)
 poly(g,[[f(.13),y],[f(.24),y],[f(.2),y+.37*s],[f(.13),y+.37*s]],INK)
 box(-.36,.08,.53,.05,INK);box(-.34,.2,.52,.14,INK);box(-.27,.25,.4,.035,CLAY)
 box(-.37,.37,.62,.085,INK);box(-.3,.455,.5,.05,WINE)
 box(-.29,.84,.4,.055,INK);box(.05,.44,.05,.42,INK)
 g.fillStyle=GOLD;g.beginPath();g.arc(f(-.37),-(y+1.49*s),.05*s,0,7);g.fill()
 // Knees level with the seat, both soles flat on whatever the throne stands on.
 const pose={thighL:-93,shinL:88,footL:5,thighR:-92,shinR:78,footR:14,chest:lean,head:nod-lean*.4,armL:arm[0]-lean,handL:arm[1],armR:far[0],handR:far[1]}
 const at=puppet(g,'man',pose,{x,y:y-.322*s+hop,s,face,shut,dress:{
  hips:q=>{cloak(q,[[-158,-225],[160,-225],[180,-110,360,-88],[508,-60,488,70],[500,420],[262,440],[250,170],[60,170,-150,130]],WINE);folds(q,[[100,-140,190,-30,340,0],[20,-80,160,60,300,60],[340,20,370,220,320,420],[420,10,440,220,400,410]]);q.strokeStyle=LINEN;q.lineWidth=16;q.beginPath();q.moveTo(266,424);q.lineTo(494,406);q.stroke()},
  chest:q=>{cloak(q,TORSO,WINE);folds(q,[[-90,-440,10,-250,70,0],[-140,-330,-60,-160,-50,10]]);q.fillStyle=GOLD;q.beginPath();q.arc(6,-408,22,0,7);q.fill()},
  head:q=>{beard(q,96,LINEN);crown(q);if(gape>.05){q.fillStyle=INK;q.beginPath();q.ellipse(92,-20,22+8*gape,30*gape,.1,0,7);q.fill()}}}})
 g.restore();return at
}
function wizard(g,{x,y,s=1,face=1,bow=0,arm=[-50,-30],far=[-10,-40],glow=0,t=0,legs={}}){
 let pose={...legs,chest:bow,head:bow*.3,armL:arm[0]-bow,handL:arm[1],armR:far[0]-bow,handR:far[1]};if(now!==null)pose=alive('man',pose)
 const near=/^(arm|hand)L/,o={x,y,s,face,shut:t%3.3>3.15,dress:{
  hips:q=>{cloak(q,[[-158,-215],[166,-215],[180,300,262,920],[0,966,-250,920],[-190,300,-158,-215]],INK);folds(q,[[-60,-120,-90,400,-150,900],[24,-120,40,400,30,920],[90,-60,130,400,180,900]]);q.fillStyle=WINE;q.fillRect(-160,-190,328,46)
   for(const [a,b,r] of [[-56,150,15],[62,320,17],[-92,520,17],[24,640,14],[116,760,15],[-20,360,12],[-140,800,13]])star(q,a,b,r,GOLD)},
  chest:q=>{cloak(q,TORSO,INK);star(q,-34,-150,14,GOLD);star(q,34,-60,12,GOLD)},
  armL:q=>cloak(q,[[-84,-50],[84,-46],[96,150,128,330],[0,400,-128,300],[-100,120,-84,-50]],WINE),
  head:q=>{beard(q,300,LINEN);hat(q)}}},at=draw(g,'man',pose,{...o,without:near})
 // The staff goes through the palm of the near hand: first the staff, then the
 // arm over it. It rests on the ground until the hand lifts it.
 const e=at.handL,hx=e.x+cos(e.a)*22-sin(e.a)*262,hy=e.y+sin(e.a)*22+cos(e.a)*262,px=x+face*s*hx/1000,py=y-s*hy/1000
 const top=py+.66*s,foot=max(y+.01,top-1.86*s),lean=(arm[3]??0)*face
 g.strokeStyle=CLAY;g.lineWidth=.062*s;g.lineCap='round';const run=()=>{g.beginPath();g.moveTo(px-lean*(py-foot),-foot);g.lineTo(px+lean*.62*s,-top);g.stroke()};run();g.strokeStyle=INK;g.lineWidth=.036*s;run()
 draw(g,'man',pose,{...o,only:near})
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
  const face=gaze?gaze:spread(id+3)<.5?-1:1,wave=sin(t*(7+3*spread(id+1))+id)*joy,hop=max(0,sin(t*(6+2*spread(id+5))+id*2))*.09*joy,k=spread(id+8),r=joy*(spread(id+9)<.82?1:.25),hey=fling(t*(.85+.3*k),id)
  puppet(g,'man',{armL:mix(-8,mix(-40,-160-14*k,hey),r)+wave*5,handL:mix(-24,mix(-96,-14,hey),r),armR:mix(-4,mix(-52,-178+14*k,hey),r)-wave*5,handR:mix(-16,mix(-80,-10,hey),r),head:gaze?6:-9*r,chest:gaze?7:0},{x,y:y-1.13*s+hop+(k-.5)*.05,s:s*(.94+.12*spread(id+2)),face,free:true,only:upper.man,dress:{
   chest:k<.62?q=>{cloak(q,TORSO,k<.3?WINE:INK);folds(q,[[-40,-400,20,-240,44,20]])}:undefined,
   head:k>.45?q=>{if(k>.78)beard(q,60,k>.9?LINEN:INK);else{q.strokeStyle=k>.6?LINEN:WINE;q.lineWidth=20;q.beginPath();q.moveTo(-122,-150);q.lineTo(116,-172);q.stroke()}}:undefined}})
 }
 g.restore();const l=half+.4;slab(g,-l,y-.2,2*l,.24,INK);meander(g,-l,-y,2*l,.12,CLAY)
}
// Both arms thrown up and pulled down again, beat by beat. They are up for less
// than half of the time, so the face comes out behind them at every beat.
const fling=(t,n=0)=>max(0,sin(t*6.2+n*1.3))**1.5
const breath=(t,n=0)=>sin(t*2.6+n)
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
// The same three in the King's hall. Nobody stands at his knees.
const SEAT=-1.12,GUEST=.9,ODD=-2.3
function apart(g,name,only,part,x,y,turn,rot,s=1){
 const j={man:[0,-1.12],horse:[.31,-.93]}[name];g.save();g.translate(x,-y);g.rotate(rot);g.scale(turn*s,s);g.translate(-j[0],-j[1]);puppet(g,name,part,{only});g.restore()
}
// ---- moving parts of the new pictures ----
// One stride of a man, c in turns. Hips rise twice, arms swing against the legs.
const stride=(c,k=1,arms=1)=>{const a=c*2*PI,l=q=>({t:-4*k-27*k*sin(a+q),s:8*k+26*k*max(0,cos(a+q))}),x=l(0),y=l(PI);return {thighL:x.t,shinL:x.s,thighR:y.t,shinR:y.s,footL:-6*k*sin(a),footR:6*k*sin(a),armL:24*k*sin(a)*arms,handL:-18*k,armR:-24*k*sin(a)*arms,handR:-18*k,chest:4*k+1.5*sin(2*a)*k,head:-3*k}}
const rise=c=>.022*abs(cos(c*2*PI))
// Clothes of the people. Each number is somebody else.
const SHIRT=[[-60,-484],[52,-480],[112,-400,136,-300],[126,24],[-128,24],[-150,-200,-150,-370],[-140,-462,-60,-484]]
const wear=(n,o={})=>({
 hips:q=>{cloak(q,[[-138,-150],[142,-150],[176,60,190,268],[20,300,-176,270],[-160,60,-138,-150]],n%3===0?WINE:n%3===1?LINEN:INK);q.strokeStyle=n%3===1?WINE:LINEN;q.lineWidth=9;q.beginPath();q.moveTo(-168,232);q.quadraticCurveTo(20,262,182,230);q.stroke()},
 chest:q=>{cloak(q,SHIRT,n%3===0?WINE:n%3===1?LINEN:INK);folds(q,[[-40,-400,30,-220,20,10]]);if(n%3===1){q.strokeStyle=INK;q.stroke()}},
 head:q=>{if(o.laurel){q.fillStyle=GOLD;for(let i=0;i<6;i++){q.beginPath();q.ellipse(-120+i*46,-176+abs(i-2)*7,30,12,-.7,0,7);q.fill()}}
  if(n%4===1)beard(q,56,INK);else if(n%4===2){q.fillStyle=CLAY;q.strokeStyle=INK;q.lineWidth=7;q.beginPath();q.moveTo(-190,-150);q.quadraticCurveTo(-60,-190,-70,-262);q.quadraticCurveTo(10,-290,66,-250);q.quadraticCurveTo(70,-180,170,-150);q.closePath();q.fill();q.stroke()}
  else if(n%4===3){q.strokeStyle=GOLD;q.lineWidth=18;q.beginPath();q.moveTo(-122,-150);q.lineTo(116,-172);q.stroke()}},
 ...(o.bundle?{armL:null}:{})
})
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,-y,r,0,7);g.fill()}
// A torch of the hall: its flame never stands still.
function torch(g,x,y,t){
 slab(g,x-.03,y-.34,.06,.34,INK);poly(g,[[x-.1,y],[x+.1,y],[x+.06,y-.1],[x-.06,y-.1]],INK)
 const w=sin(t*9+x*5)*.03+sin(t*14.3+x)*.02,h=.27+(.04*sin(t*11+x*3));for(const [k,c] of [[1,GOLD],[.55,LINEN]]){g.fillStyle=c;g.beginPath();g.moveTo(x-.075*k,-y);g.quadraticCurveTo(x-.1*k,-y-h*.45*k,x+w*k,-y-h*k);g.quadraticCurveTo(x+.1*k,-y-h*.45*k,x+.075*k,-y);g.fill()}
}
function hall(g,half,t){column(g,-half+.27,3.55);column(g,half-.27,3.55);slab(g,-half-.3,3.55,2*half+.6,.09,INK);meander(g,-half-.3,-3.79,2*half+.6,.14,INK);torch(g,-half+.72,2.7,t);torch(g,half-.72,2.7,t+2)}
const steps=(g,half,to=.35)=>{slab(g,-half-.3,0,half-.3+to,.14,INK);slab(g,-half-.3,.16,half-.3+to-.17,.14,INK)}
// The amphora of the second picture, with the centaur on its belly.
function amphora(g,x,y,s,show,both,t){
 g.save();g.translate(x,-y);g.scale(s,s);g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=.07;for(const q of [-1,1]){g.beginPath();g.moveTo(q*.17,-1.62);g.bezierCurveTo(q*.62,-1.7,q*.62,-1.3,q*.42,-1.14);g.stroke()}
 g.beginPath();g.moveTo(-.24,-1.78);g.lineTo(.24,-1.78);g.lineTo(.17,-1.68);g.bezierCurveTo(.12,-1.4,.24,-1.3,.42,-1.18);g.bezierCurveTo(.72,-.9,.62,-.4,.3,-.16);g.lineTo(.2,-.07);g.lineTo(.3,0);g.lineTo(-.3,0);g.lineTo(-.2,-.07);g.lineTo(-.3,-.16);g.bezierCurveTo(-.62,-.4,-.72,-.9,-.42,-1.18);g.bezierCurveTo(-.24,-1.3,-.12,-1.4,-.17,-1.68);g.closePath();g.fill()
 g.save();g.clip();g.fillStyle='#e8a06a';g.fillRect(-.8,-1.1,1.6,.74);meander(g,-.8,-1.19,1.6,.07,CLAY);meander(g,-.8,-.33,1.6,.07,CLAY)
 if(show>0){g.globalAlpha=show;const c=t*1.1*2*PI,p=q=>[-14-20*sin(c+q),30+26*cos(c+q)],[a,b]=p(0),[d,e]=p(PI),[m,n]=p(PI*.8),[o,r]=p(PI*1.8);puppet(g,'centaur',{foreL:a,foreLowL:b,foreR:d,foreLowR:e,hindL:m+10,hindLowL:-n*.4,hindR:o+10,hindLowR:-r*.4,tail:10+8*sin(c),armL:-70+10*sin(c),handL:-30,armR:-34,handR:-20},{x:.03,y:.405+.008*sin(2*c),s:.28,edge:'#e8a06a'});g.globalAlpha=1}
 const l=g.createLinearGradient(-.6,0,.6,0);l.addColorStop(0,'#0008');l.addColorStop(.3,'#fff2d644');l.addColorStop(.5,'#fff2d600');l.addColorStop(1,'#0009');g.fillStyle=l;g.fillRect(-.8,-1.8,1.6,1.8)
 g.restore()
 // Two halves, pointed out one after the other.
 g.strokeStyle=GOLD;g.lineWidth=.028;for(const [k,h] of [[both[0],-.87],[both[1],-.58]])if(k>0){g.globalAlpha=k;g.beginPath();g.ellipse(-.0,h,.36,.15,0,0,2*PI*k);g.stroke()}
 g.restore()
}
// Hills, sea and far wonders that pass behind the traveller: in a paler paint,
// so that people stand out against them. seen: 1 to 0 as they turn out empty.
const SHADE='#8a4224',PALE='#dd9a63'
function world(g,half,x,seen=1){
 const at=(d,w)=>((d-x)%w+w)%w-w/2
 g.fillStyle='#b05f34';for(let i=0;i<6;i++){const q=at(i*1.7+x*.62,10.2);poly(g,[[q-1.1,0],[q-.25,1.1+.6*spread(i)],[q,1.35+.7*spread(i)],[q+.35,.95+.5*spread(i)],[q+1.2,0]],'#b05f34')}
 const w=14,p=at(1.5,w);g.globalAlpha=seen;poly(g,[[p-.95,0],[p,1.5],[p+.95,0]],SHADE);g.strokeStyle=CLAY;g.lineWidth=.014;g.beginPath();for(let i=1;i<6;i++){g.moveTo(p-.95+i*.158,-i*.25);g.lineTo(p+.95-i*.158,-i*.25)}g.stroke()
 const c=at(5.2,w);for(const q of [0,.75]){g.strokeStyle=SHADE;g.lineWidth=.09;g.beginPath();g.moveTo(c+q,0);g.quadraticCurveTo(c+q+.12,-.7,c+q+.04,-1.35);g.stroke();for(let i=0;i<6;i++){g.save();g.translate(c+q+.04,-1.35);g.rotate(i*1.05-.2);g.fillStyle=SHADE;g.beginPath();g.ellipse(.3,.05,.32,.055,.25,0,7);g.fill();g.restore()}}
 const m=at(8.4,w);poly(g,[[m-1.2,0],[m-.6,1.2],[m-.42,1],[m-.05,1.95],[m+.4,1.1],[m+.6,1.3],[m+1.25,0]],SHADE);poly(g,[[m-.24,1.46],[m-.05,1.95],[m+.17,1.53],[m+.02,1.42],[m-.1,1.55]],PALE)
 const b=at(11.8,w),y=.05*sin(x*3);g.fillStyle=SHADE;g.beginPath();g.moveTo(b-.95,-.42-y);g.quadraticCurveTo(b-.6,-.02,b+.5,-.08-y);g.quadraticCurveTo(b+.9,-.12-y,b+1.02,-.75-y);g.quadraticCurveTo(b+.8,-.44-y,b+.4,-.42-y);g.closePath();g.fill();slab(g,b-.03,.4+y,.06,1.25,SHADE);poly(g,[[b-.55,1.52+y],[b+.55,1.52+y],[b+.44,.78+y],[b-.44,.78+y]],PALE,SHADE,.03);g.strokeStyle=CLAY;g.lineWidth=.025;for(let i=0;i<9;i++){g.beginPath();g.arc(b-1.3+i*.32,-.02,.13,PI*1.05,PI*1.9);g.stroke()}
 g.globalAlpha=1
}
// The notice: a crown, large letters, and a blank where the work should stand.
function notice(g,x,y,s,t,k){
 g.save();g.translate(x,-y);g.rotate(.05*exp(-t*1.6)*sin(t*15));g.scale(s,s*mix(.04,1,k));g.fillStyle=LINEN;g.strokeStyle=INK;g.lineWidth=.02;g.beginPath();g.moveTo(-.55,0);g.lineTo(.55,.02);for(let i=0;i<=8;i++)g.lineTo(.55-i*.1375,1.5+(i%2?.035:0));g.closePath();g.fill();g.stroke()
 g.save();g.translate(.02,.42);g.scale(.0013,.0013);g.translate(0,60);crown(g);g.restore()
 g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(0,.66);g.scale(.002,.002);g.font='700 92px Georgia,"Times New Roman",serif';g.fillText('WORK FOR',0,-52);g.fillStyle=WINE;g.fillText('THE KING',0,48);g.restore()
 g.strokeStyle=INK;g.lineWidth=.022;g.setLineDash([.05,.04]);g.strokeRect(-.4,1,.8,.34);g.setLineDash([])
 const ask=spring(t,5,.5);if(ask>0){g.save();g.translate(0,1.18);g.scale(.0026*ask,.0026*ask);g.fillStyle=WINE;g.font='700 100px Georgia,serif';g.fillText('?',0,0);g.restore()}
 dot(g,0,-.06,.035,WINE);g.restore()
}
const cloud=(g,up_)=>{g.fillStyle=INK;g.strokeStyle=CLAY;g.lineWidth=.02;for(let i=0;i<7;i++){const x=(i-3)*.21,y=2.02+up_-abs(i-3)*.022;g.beginPath();g.arc(x,-y,.15,0,7);g.fill();g.beginPath();for(let q=0;q<11;q++){const a=q*.62,r=.012+q*.0095;g.lineTo(x+cos(a)*r,-y+sin(a)*r)}g.stroke()}}
// What somebody thinks of: an oval over the head, with a trail of dots.
function thought(g,x,y,w,h,a,from,draw){
 if(a<=.01)return
 g.save();for(let i=0;i<3;i++){const q=(i+1)/4;g.globalAlpha=clamp(a*3-i*.4);dot(g,mix(from[0],x,q),mix(from[1],y-h*.7,q),.035+.025*i,LINEN)}
 g.globalAlpha=1;g.translate(x,-y);g.scale(a,a);g.fillStyle='#f3b765';g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();g.ellipse(0,0,w,h,0,0,7);g.fill();g.stroke();g.clip();draw();g.restore()
}
// The horses of the King, side by side, and the wizard who counts them.
function stable(g,t,half){
 hall(g,half,t);const b=breath(t)
 for(let i=4;i>=0;i--){const toss=max(0,sin(t*2.1+i*1.7))**6;puppet(g,'horse',{neck:4+6*sin(i*2)+(2.4*breath(t,i))-13*toss,face:-6+8*sin(i*3)+16*toss,tail:6+8*sin(t*3+i),foreL:i===1?-26*max(0,sin(t*3.2)):0,foreLowL:i===1?46*max(0,sin(t*3.2)):0},{x:half-1.12-i*.25,y:i*.09,s:.92,face:-1,shut:(t+i*.55)%2.8>2.66})}
 const ask=up(t,2.4,3);wizard(g,{x:-half+.95+.05*sin(t*1.7),y:0,s:.98,bow:4+b,arm:[-34,-44],far:[mix(-78+(9*sin(t*5)),-20,ask),mix(-14,-120,ask)],t})
}
// The King's own hall. The guest stands well clear of the throne.
// joy lifts him out of himself, turn from 1 to -1 makes him look round.
function court(g,t,half,{joy=0,turn=1,shock=0}){
 for(const x of [-3.4,2.27])column(g,x,3.55);slab(g,-half-3,3.55,2*half+5,.09,INK);meander(g,-half-3,-3.79,2*half+5,.14,INK);torch(g,-1.95,2.7,t);torch(g,1.8,2.95,t+2)
 poly(g,[[SEAT-.7,0],[SEAT+.7,0],[SEAT+.64,.62],[SEAT-.64,.62]],INK);meander(g,SEAT-.55,-.5,1.1,.11,CLAY)
 const b=breath(t),q=sin(t*9)*12*joy,f=abs(turn)<.12?.12:turn
 g.save();g.translate(SEAT,0);g.scale(f,1)
 // Whatever he does with a hand up, he does with the far one: his face stays free.
 king(g,{x:0,y:.62,hop:.07*joy*abs(sin(t*6.4)),s:.86,lean:mix(5,13,joy)-15*shock+b*1.8+2.5*shock*sin(t*13),arm:[mix(-62,-44,joy)+q*.4+6*sin(t*2.9)*(1-joy),mix(-24,-46,joy)-9*sin(t*2.9)*(1-joy)],far:[mix(mix(-38,-138,joy)-q,-108,shock),mix(mix(-52,-8,joy),-58,shock)],nod:mix(0,-11,joy)-4*shock,shut:joy>.8&&t%1.7<.5,gape:max(.7*joy,.8*shock)})
 g.restore()
}
// Where the cloud hangs: over the horses, clear of all that flies later.
const perch=half=>min(1.5,half-.62)
function first(g,t,half){
 const b=breath(t),n=6,step=min(.6,(half+.35)/6),slow=.8
 for(let i=0;i<4;i++)column(g,-half+.12+i*(2*half-.24)/3,3.4);slab(g,-half-.3,3.4,2*half+.6,.09,INK);meander(g,-half-.3,-3.64,2*half+.6,.14,INK)
 // Horses at the far side, one head behind the other.
 for(let i=5;i>=0;i--){const x=half-.98-i*.13+(i>2?.06:0),toss=max(0,sin(t*2.1+i*1.7))**6;puppet(g,'horse',{neck:5+7*sin(i*2)+(2.4*breath(t,i))-13*toss,face:-6+8*sin(i*3)+16*toss,tail:6+8*sin(t*3+i),foreL:i===1?-26*max(0,sin(t*3.2)):0,foreLowL:i===1?46*max(0,sin(t*3.2)):0},{x,y:i*.085,s:.86,face:-1,shut:(t+i*.55)%2.8>2.66})}
 // The magician comes down on his cloud and tells them what the work is.
 const come=up(t,3.1,4);if(come>0){g.save();g.translate(0,-1.9*(1-come));g.translate(perch(half),0);cloud(g,.02*sin(t*2));wizard(g,{x:.02,y:2.13+.02*sin(t*2),s:.72,face:-1,arm:[-40-52*up(t,5.4,6.1),-40+20*up(t,5.4,6.1),.0,.15],far:[-10,-30],glow:.6*up(t,5.4,6.1),t});g.restore()}
 // And the six, marching in as if it were a feast.
 for(let i=5;i>=0;i--){const u=clamp((t+.4)/2.7),x=mix(-half-2.2,-half+1.95,u*(2-u))-i*.3,run=1-up(t,1.9,2.4),c=t*1.25+i*.5,w=stride(c,run),wave=up(t,2.2+i*.06,2.6+i*.06);puppet(g,'man',{...w,armL:mix(w.armL,-138+14*sin(t*8+i),i%2?0:wave),handL:-18,head:mix(-3,5,wave)},{x,y:rise(c)*run+(i%2)*.06,s:.9,shut:(t+i*.4)%2.9>2.75,dress:wear(i+(i>2?1:0),{laurel:true})})}
}
function halves(g,t,half){
  const lift=up(t,1.15,1.75),go=up(t,1.75,3.45),arm=up(t,.15,.8),float=sin(t*5)*.025*lift
  sprig(g,-half+.12,1.0,.6,-1.3);sprig(g,half-.16,2.5,.6,-1.75)
  // A bank of cloud carries the magician.
  g.save();g.translate(perch(half),0);cloud(g,.02*sin(t*2));g.restore()
  const tip=wizard(g,{x:perch(half)+.02,y:2.13+.02*sin(t*2),s:.72,face:-1,arm:[mix(-40,-112,arm)+(sin(t*9)*3*arm),mix(-40,-14,arm),.0,.15],far:[mix(-10,-70,arm),-30],glow:arm*(1+.35*go),t})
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
  const wave=sin(go*PI),turn=max(-1,min(1,(.5-go)*8)),face=v=>abs(v)<.45?(v<0?-.45:.45):v
  apart(g,'horse',upper.horse,{neck:-6*lift,face:-8*lift},mix(CENT-.31,SLOW+.01,go),mix(.93+.22*lift,1.11,go)+.12*wave*0+float,face(-turn),-.25*wave)
  apart(g,'man',upper.man,{armL:-70*lift,handL:-20*lift,armR:-120*lift,head:-8*lift},mix(SLOW,CENT-.44,go),mix(1.12+.2*lift,1.48,go)+.62*wave-float,face(turn),.3*wave)
  for(let i=0;i<26;i++){const q=(spread(i)+t*(.3+.3*spread(i+9)))%1,a=spread(i+4)*6.3+t*2,r=(.2+.9*q)*(.4+.6*lift);g.globalAlpha=lift*(1-q);star(g,-.2+cos(a)*r*1.3,-1.45+sin(a)*r*.8,.03,i%3?GOLD:LINEN)}
  g.globalAlpha=1;burst(g,-.2,1.4,mix(.3,6.5,up(t,3.35,4.45)),up(t,3.3,4.2)*1.2)
 }
// A town wall, a notice, and everybody who can run.
function town(g,t,half){
 const b=breath(t),k=up(t,.05,.35),knock=t<1.5?max(0,sin((t-.1)*15.7))*(1-up(t,1.1,1.4)):0
 // A town wall with its gate.
 for(let i=0;i<5;i++)slab(g,half-1.5+i*.4,2.95,.24,.2,'#b05f34');slab(g,half-1.55,0,2.2,2.96,'#b05f34');g.strokeStyle=CLAY;g.lineWidth=.016;g.beginPath();for(let y=0;y<9;y++){g.moveTo(half-1.55,-y*.33);g.lineTo(half+.6,-y*.33);for(let x=0;x<6;x++){const q=half-1.55+(x+(y%2)*.5)*.46;g.moveTo(q,-y*.33);g.lineTo(q,-(y+1)*.33)}}g.stroke()
 const px=half-.86;notice(g,px,2.62,1.02,t,k)
 // The herald nails it up, steps aside and shows it to all.
 const show=up(t,1.7,2.2),hx=mix(px-.62,px-.98,show)
 if(t<10)puppet(g,'man',{armL:mix(-128-26*knock,-96+4*b,show),handL:mix(-30-32*knock,-10,show),armR:mix(-100,16,show),handR:-14,chest:4,head:-7*(1-show)},{x:hx,face:1,s:.96,shut:t%2.7>2.55,dress:wear(4)})
 // They come: first one, then all of them, out of breath and full of hope.
 for(let i=0;i<8;i++){
  const go=5.6+i*.34,stopAt=hx-.62-i*.43,from=-half-.7-i*.25,u=clamp((t-(i===0?-1.1:go))/(i===0?4.2:1.7+.1*i)),x=mix(from,stopAt,u*(2-u)),run=(1-up(u,.72,1))*(u>0?1:0),c=t*1.7+i*.37;if(u<=0||stopAt<-half+.32)continue
  const w=stride(c,run*1.15),joy=up(t,7.4+i*.09,7.9+i*.09)*(i%3!==1?1:.35),q=sin(t*7+i*2)*8*joy,hey=fling(t,i)*(i%3!==1?1:.4)
  puppet(g,'man',{...w,armL:mix(w.armL,mix(-32,-166,hey),joy),handL:mix(w.handL-run*30,mix(-108,-14,hey),joy)-q,armR:mix(w.armR,mix(-44,-184,hey),joy),head:-8*joy-3},{x,y:rise(c)*run+(.05*joy*abs(sin(t*5.2+i))),s:.9+.09*spread(i+3),free:joy>0,shut:(t+i*.6)%3>2.87,dress:wear(i*5+i%4)})
  if(run>.3)for(let j=0;j<3;j++){const v=(t*2.2+j/3+i*.2)%1;g.globalAlpha=(1-v)*.55*run;dot(g,x-.2-.4*v,.05+.12*v,.03+.05*v,LINEN)}g.globalAlpha=1
 }
 }
// The same hall for two pictures: the centaur begs, those behind him nod, the
// King would rather keep what he has, and then he has an idea.
function plead(g,half,{t,beg=1,nod=0,slap=0,idea=0,no=0}){
 hall(g,half,t)
 // With room to spare everybody stands apart; on a narrow vase they close up.
 const room=clamp((half-1.9)/.65),X=(a,b)=>mix(a,b,room);steps(g,half,X(.28,-.2))
 const b=breath(t),shake=no*sin(t*7)
 king(g,{x:X(-1.26,-1.68),y:.3,lean:mix(-2,15,idea)-8*slap+b,arm:[mix(-58,-46-12*sin(t*6),idea)+9*sin(t*1.2),-34+13*sin(t*1.2+.8)-16*idea*sin(t*6)],far:[mix(mix(-40,-92+9*shake,no),mix(-134-9*sin(t*6),-150,slap),max(slap,idea)),mix(mix(-50,-70,no),-12,max(slap,idea))],nod:mix(4,-9,idea)+7*shake,shut:no>.5||t%3.1>2.95})
 if(idea&&t<4){const x=X(-.52,-1),y=3.12;shine(g,x,y,1.0,t*2,idea*.85);dot(g,x,y,.17*min(1.1,idea*1.1),GOLD);g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();for(let i=0;i<8;i++){const q=i*PI/4+t;g.moveTo(x+cos(q)*.25,-y+sin(q)*.25);g.lineTo(x+cos(q)*.36,-y+sin(q)*.36)}g.stroke()}
 // Those behind cannot say it. They nod, one after the other.
 for(let i=3;i>=0;i--){
  const dip=nod*max(0,sin(t*5.2-i*.7)),up_=idea*max(0,sin(t*6+i))
  puppet(g,'slow',{neck:mix(8,1,idea)+17*dip+11*sin(t*2.3+i*1.9),face:mix(10,-4,idea)+20*dip,thighL:-7,shinL:9,thighR:7,shinR:4},{x:X(.74,1.06)+i*X(.31,.29),y:.05+(i%2)*.05+.1*up_,s:.98,face:-1,shut:dip>.75||(t+i*.7)%3>2.9,look:-.4})
 }
 // Down on his forelegs, both hands out to the throne.
 const hear=1-beg,paw=hear*max(0,sin(t*3.4)),sob=sin(t*7.5)*beg,plea=.5+.5*sin(t*3.1)
 puppet(g,'centaur',{body:(10+5*plea)*beg,hindL:-9*beg,hindR:-15*beg,foreL:-52*beg-24*paw,foreLowL:108*beg+44*paw,foreR:-24*beg,foreLowR:92*beg,tail:4+3*b,chest:4*beg+1.2*sob,armL:mix(-14-10*b,-62-22*plea,beg)+3*sob,handL:(-34+20*plea)*beg,armR:mix(-6,-74-24*plea,beg)-3*sob,handR:-24*beg,head:-15*beg+1.5*sob+hear*(9*sin(t*2.3)-4)},{x:X(.84,.06)-.03*beg*sob,y:-.1*beg,s:.96,face:-1,shut:beg>.6&&t%2.2>1.5})
 if(beg>.5)for(let j=0;j<3;j++){const u=(t*.7+j/3)%1;g.globalAlpha=beg*(1-u*u);dot(g,X(.13,-.65)-.05*j,mix(1.72,.1,u*u),.024,LINEN)}g.globalAlpha=1
 const w=half-.42;if(w>2.8)wizard(g,{x:w-.2,y:0,s:.9,face:-1,bow:4+3*b+6*idea,arm:[-34,-54],far:[-20+14*sin(t*1.7),-44+16*sin(t*1.7+.7)],glow:.6*idea,t})
}
const acts=[
 // 1. The king has seen it all.
 (g,t,half)=>{
  hall(g,half,t);steps(g,half,.36)
  const q=t,yawn=up(t,5.1,5.9)*(1-up(t,7.6,8.2)),turn=up(t,4.4,4.9),drop=up(t,6,6.12),sway=breath(t,1)
  // A juggler. Five balls on one path, each a little later than the last.
  const X=.55,hand=sin(q*7.2)*11
  puppet(g,'man',{armL:mix(-46+hand,-22,drop),handL:mix(-66-hand,-20,drop),armR:mix(-52-hand,-14,drop),handR:mix(-62+hand,-16,drop),head:mix(-12+3*sin(q*3.6),18,drop),chest:mix(-3,6,drop),thighL:-6-3*sway,shinL:12,thighR:6,shinR:8-3*sway},{x:X,face:-1,y:.018*abs(sin(q*7.2)),dress:wear(3)})
  for(let i=0;i<5;i++){const u=((q*.92+i/5)%1+1)%1,x=X-.42+.44*(u<.5?u*2:2-u*2),y=1.38+1.12*sin(((u*2)%1)*PI)*(u<.5?1:.82),fall=max(0,t-6-i*.07),land=.07+(y*exp(-fall*2.6))*abs(cos(fall*7.5));dot(g,drop?mix(x,x+(i-2)*.24,min(1,fall)):x,drop?land:y,.066,[GOLD,WINE,LINEN,INK,GOLD][i]);}
  // A dancer on one hand, further back, keeps trying.
  const s=half-1.02,k=q*1.05,flip=(k%1)
  if(s>1.25)puppet(g,'man',{...stride(k,.7),armL:-150+20*sin(k*6.28),armR:-196-20*sin(k*6.28),handL:-10,handR:10},{x:s,y:.02+(.16*max(0,sin(k*2*PI))),s:.8,face:floor(k)%2?1:-1,dress:wear(4,{laurel:true})})
  // Chin in hand; then the longest yawn in the land.
  const b=sin(t*1.5)*1.4,wave=turn*(1-yawn)*(sin(t*9)*12)
  king(g,{x:-1.18,y:.3,lean:mix(13,-7,yawn)+b*1.6,arm:[mix(-56,-40,yawn)+3*sin(t*2.1),mix(-44,-60,yawn)+9*max(0,sin(t*8.5))*(1-yawn)],far:[mix(mix(-70,-92,turn)+wave,-140,yawn),mix(mix(-98,-34,turn)+wave,-34,yawn)],nod:mix(9,-15,yawn)-b*.5,shut:yawn>.35||t%2.9>2.74,gape:yawn})
  if(yawn>.1){g.fillStyle=INK;g.globalAlpha=yawn;for(let i=0;i<3;i++){const u=((t*.55+i/3)%1);g.globalAlpha=yawn*(1-u)*.9;g.save();g.translate(-.62+.45*u,-(2.35+.55*u));g.rotate(-.2);g.scale(.0016+.0016*u,.0016+.0016*u);g.font='italic 700 100px Georgia,serif';g.fillText('z',0,0);g.restore()}g.globalAlpha=1}
 },
 // 2. The old vase.
 (g,t,half)=>{
  hall(g,half,t)
  const see=up(t,.5,1.6),a=[up(t,3.95,4.7),up(t,5,5.7)],jump=up(t,6.6,6.9),b=breath(t)
  const aside=half>2.2?.34:0;g.save();g.translate(-aside,0)
  poly(g,[[.28,0],[1.32,0],[1.2,.1],[1.16,.62],[1.3,.74],[.3,.74],[.44,.62],[.4,.1]],INK);meander(g,.44,-.56,.72,.1,CLAY)
  if(jump)shine(g,.8,1.65,6,t,.75*jump)
  else{g.save();g.globalAlpha=.5*see;g.fillStyle='#e8a06a';g.beginPath();g.ellipse(.8,-1.62,.86,1.02,0,0,7);g.fill();g.restore()}
  amphora(g,.8,.74+(.02*jump*abs(sin(t*6))),1.02,mix(.25,1,see),a.map(v=>v*(1-jump*.6)),max(0,t-6.6))
  // Dust of a hundred years, blown off.
  if(t<3)for(let i=0;i<22;i++){const u=clamp((t-.9-spread(i)*.4)/1.7);if(u>0&&u<1){g.globalAlpha=(1-u)*.8;dot(g,.5+u*(.9+spread(i+3)*.8),1.6+spread(i+6)*.8+u*.5-.4*u*u,.02+.05*u,LINEN)}}g.globalAlpha=1
  // He walks around it, bends closer, and then forgets his age.
  const near=up(t,.2,1.5),lean=near*(1-jump),hop=jump*.16*abs(sin((t-6.6)*5.2))*(t<9.6?1:max(0,1-(t-9.6))),w=stride(t*1.25,(1-up(t,1.1,1.5)))
  const trace=sin(t*2.2)*9
  puppet(g,'man',{...w,chest:mix(w.chest,17,lean)-7*jump,head:mix(4,7,lean)-11*jump,armL:mix(mix(w.armL,-60+trace,near),-52+9*b,jump),handL:mix(mix(-18,-34-trace,near),-58,jump),armR:mix(mix(w.armR,28,near),-190-9*b,jump),handR:mix(-22,10,jump)},{x:mix(-1.75,-.62,near)+.08*jump,y:hop,s:1.04,shut:t%3.1>2.95,dress:{
   hips:q=>{cloak(q,[[-158,-225],[160,-225],[196,200,214,700],[20,760,-226,690],[-190,200,-158,-225]],WINE);folds(q,[[-60,-120,-90,300,-150,660],[24,-120,40,300,30,690],[90,-60,130,300,170,670]]);q.strokeStyle=LINEN;q.lineWidth=16;q.beginPath();q.moveTo(-212,650);q.quadraticCurveTo(20,712,204,656);q.stroke()},
   chest:q=>{cloak(q,TORSO,WINE);folds(q,[[-90,-440,10,-250,70,0]]);dot(q,6,408,22,GOLD)},head:q=>{beard(q,96,LINEN);crown(q)}}})
  g.restore()
  // The one who dug it up rubs both hands and bows, full of hope.
  const h=half-.72,bow=up(t,6.7,7.1),rub=sin(t*5.2);if(h>1.6)puppet(g,'man',{armL:-46+16*rub-10*bow,handL:-52-18*rub,armR:-38-14*rub,handR:-56+18*rub,head:6+3*b+12*bow*(1+rub*.5),chest:4+12*bow*(1+.4*rub),thighL:-4-4*rub*bow,shinL:6+6*bow},{x:h,shut:t%2.7>2.55,s:.94,face:-1,dress:wear(1)})
 },
 // 3. Everywhere, and nowhere.
 (g,t,half)=>{
  // The old clock of this picture, stretched to the pace of the narrator.
  t=t<5.2?t*.5:t<6.6?2.6+(t-5.2)*1.07:4.1+(t-6.6)*.95
  const stop=up(t,2.6,3.6),travel=5.25*(t<2.6?t:2.6+(1-exp(-(t-2.6)*2.2))/2.2),make=up(t,4.1,4.8),b=breath(t)
  dot(g,half-.6-.24*up(t,0,4),3.5-.5*up(t,0,4),.34,mix(0,1,1)?GOLD:GOLD);g.strokeStyle=GOLD;g.lineWidth=.03;for(let i=0;i<14;i++){const q=i*PI/7+t*.1,x=half-.6-.24*up(t,0,4),y=3.5-.5*up(t,0,4);g.beginPath();g.moveTo(x+cos(q)*.42,-y+sin(q)*.42);g.lineTo(x+cos(q)*.54,-y+sin(q)*.54);g.stroke()}
  world(g,half,travel,1-up(t,2.7,3.7))
  for(let i=0;i<4;i++){const x=((spread(i)*5-travel*.35-t*.12)%5+5)%5-2.5,y=3.2+.45*spread(i+3),f=sin(t*7+i)*.07;g.strokeStyle=INK;g.lineWidth=.026;g.beginPath();g.moveTo(x-.14,-y-f);g.quadraticCurveTo(x-.05,-y-.05,x,-y);g.quadraticCurveTo(x+.05,-y-.05,x+.14,-y-f);g.stroke()}
  // Long steps, a hand above the eyes, a look behind every hill.
  const w=stride(travel*.42,1-stop),peer=(1-stop)*(.5+.5*sin(t*2.4)),miss=stop*(1-make)
  const tip=wizard(g,{x:mix(-.3,-.95,make),y:rise(travel*.42)*(1-stop),bow:mix(5+w.chest,3,stop)+b+7*miss,legs:w,arm:[mix(mix(-44+7*sin(travel*2.6),-34,stop),-118,make),mix(-44,-14,make),.0,mix(.12,.1,make)],far:[mix(mix(-128,-22,miss),-60,make),mix(-104*peer-20,-40,max(miss,make))],glow:make*(.7+.3*(sin(t*6)*.3+.7)),t})
  // The king himself, waiting at the end of the road.
  if(make>0){const x=mix(half+1.6,half-1.0,up(t,3.9,4.7));king(g,{x,y:0,s:.92,face:-1,lean:6+14*up(t,6.2,6.9)+b,arm:[-52+9*sin(t*2.6),-40-10*sin(t*2.6)],far:[-44-104*up(t,6.2,6.9)+10*sin(t*6),-30],nod:-4+3*sin(t*3)})
   for(let i=0;i<20;i++){const a=t*1.6+i*.63,r=.18+.5*((spread(i)+t*.3)%1);g.globalAlpha=make*(1-((spread(i)+t*.3)%1));star(g,tip[0]+cos(a)*r,-tip[1]+sin(a)*r,.032,i%3?GOLD:LINEN)}g.globalAlpha=1}
 },
 // 4. Help wanted.
 (g,t,half)=>{
  // The horses are there. The people are not: the picture moves on to the town.
  const go=up(t,3.5,4.2),wide=2*half
  if(go<1){g.save();g.translate(-go*wide,0);stable(g,t,half);g.restore()}
  if(go<=0)return
  g.save();g.translate((1-go)*wide,0);town(g,max(0,t-4)*1.12,half);g.restore()
 },
 // 5. Six of them.
 (g,t,half)=>{
  t=t<3.7?t*.58:2.146+(t-3.7)*(t<6.6?.7:.7)
  const pass=up(t,2.1,2.35),b=breath(t)
  if(pass<1){
   g.save();g.globalAlpha=1-pass;slab(g,-half-.3,1.98,2*half+.6,.07,INK);meander(g,-half-.3,-2.23,2*half+.6,.13,INK)
   // Strength, balance, speed, and the letters.
   const heave=up(t,.3,.9)-.12*max(0,sin(t*18))*up(t,.3,.9)
   puppet(g,'man',{armL:mix(-30,-168,heave),armR:mix(-30,-190,heave),handL:0,handR:0,chest:mix(24,0,heave),thighL:mix(-50,-6,heave),shinL:mix(70,8,heave),thighR:mix(-30,8,heave),shinR:mix(64,4,heave)},{x:-half+.95,y:mix(-.17,0,heave),s:.9,still:true,dress:wear(0)})
   g.save();g.translate(-half+mix(1.0,1.16,heave),-mix(.72,1.93,heave)*.9);g.strokeStyle=INK;g.lineWidth=.05;g.beginPath();g.moveTo(-.5,0);g.quadraticCurveTo(0,-.05,.5,0);g.stroke();for(const q of [-1,1]){g.fillStyle=INK;g.strokeStyle=CLAY;g.lineWidth=.02;g.beginPath();g.ellipse(q*.5,.02,.1,.22,0,0,7);g.fill();g.stroke()}g.restore()
   const tilt=sin(t*4.4)*9;puppet(g,'man',{armL:-92+tilt,armR:-268+tilt,thighL:-52,shinL:88,chest:tilt*.4,head:-tilt*.4},{x:half-.98,s:.88,face:-1,dress:wear(2)});for(let i=0;i<4;i++){g.save();g.translate(half-.98+tilt*.0022*i,-1.66-i*.115);g.rotate(tilt*.01);g.fillStyle=[WINE,LINEN,INK,GOLD][i];g.strokeStyle=INK;g.lineWidth=.014;g.beginPath();g.moveTo(-.13,-.05);g.lineTo(.13,-.05);g.lineTo(.08,.04);g.lineTo(-.08,.04);g.closePath();g.fill();g.stroke();g.restore()}
   for(let i=0;i<4;i++){const c=t*2.1+i*.31,x=((i*1.15+t*1.5)%(2*half+1.4))-half-.7,w=stride(c,1.35);puppet(g,'man',{...w,handL:-70,handR:-70},{x,y:2.05+rise(c),s:.68,dress:wear(i*3+1)})}
   g.restore()
  }
  if(pass>0){
   g.save();g.globalAlpha=pass;shine(g,0,1.6,4.6,t,.55)
   // A row of six, a wreath for each, and one jump that goes through all.
   for(let i=0;i<6;i++){
    const n=[0,5,1,4,2,3][i],step=min(.62,(2*half-.42)/6),x=(n-2.5)*step,back=n%2,at=2.25+n*.12,a=spring(t,at,.6),f=(t-4.2-n*.16)*2.4,air=f<0?0:max(0,sin(f*PI))*.26*(t<9?1:.5),joy=up(t,3.9+n*.1,4.4+n*.1),hey=fling(t,n),crouch=f<0?0:max(0,-sin(f*PI))
    puppet(g,'man',{armL:mix(-12,mix(-30,-168,hey),joy)+3*b,handL:mix(-14,mix(-104,-14,hey),joy),armR:mix(8,mix(-46,-186,hey),joy),handR:-8,thighL:-6-34*air/.26-24*crouch,shinL:8+66*air/.26+44*crouch,thighR:6+10*air/.26-22*crouch,shinR:4+58*air/.26+44*crouch,chest:3+7*crouch,head:mix(0,-9,joy)},{x,y:back*.1+air-.045*crouch,s:.92*max(.01,a),free:true,shut:(t+n*.5)%2.6>2.46||joy>.9&&(t+n*.3)%1.6<.7,dress:wear(n+(n>2?1:0),{laurel:t>2.9+n*.1})})
    const w=clamp((t-2.7-n*.1)/.35);if(w<1&&w>0){g.fillStyle=GOLD;for(let j=0;j<9;j++){g.save();g.translate(x,-(1.72+back*.1+(1-w)*1.3));g.rotate(j*.7);g.beginPath();g.ellipse(.13,0,.05,.018,.5,0,7);g.fill();g.restore()}}
   }
   for(let i=0;i<34;i++){const y=4.2-((spread(i)*4.4+t*(.6+.5*spread(i+3)))%4.4),x=(spread(i+7)-.5)*2*half+.12*sin(t*3+i);g.save();g.translate(x,-y);g.rotate(t*3+i);g.fillStyle=[GOLD,LINEN,WINE][i%3];g.beginPath();g.ellipse(0,0,.05,.02,0,0,7);g.fill();g.restore()}
   g.restore()
  }
 },
 // 6. The first day: six horses, then half and half.
 (g,t,half)=>{const cover=up(t,6.55,6.9)*(1-up(t,6.95,7.4));if(t<6.92)first(g,t,half);else halves(g,(t-7)*.77,half);if(cover>0)burst(g,0,1.6,7.5,cover*1.3)},
 // 7. The wonder.
 (g,t,half)=>{
  shine(g,GUEST-.1,1.5,6.2,t,.8);court(g,t,half,{joy:mix(.32*up(t,1,2.4),1,up(t,6,6.4))})
  // Up on the hind legs, down for a bow, and up again when the King shouts.
  const hey=fling(t),rear=(up(t,.45,1)*(1-up(t,2.9,3.4))+up(t,6.3,6.8)*(1-.25*up(t,9,9.8)))*(.86+.14*breath(t*1.6)),b=breath(t*2)
  puppet(g,'centaur',{body:12*rear*-1,hindL:9*rear,hindR:14*rear,foreL:-66*rear+b*3,foreLowL:96*rear,foreR:-38*rear-b*3,foreLowR:78*rear,tail:16+6*b,armL:mix(-14,mix(-40,-164,hey),rear),handL:mix(-14,mix(-90,-14,hey),rear),armR:mix(-10,mix(-56,-184,hey),rear),handR:-10-50*rear*(1-hey),head:-6*rear+3*b*(1-rear)},{x:GUEST+.02,y:.07*rear,face:-1,free:true})
  for(let i=0;i<30;i++){const y=4.2-((spread(i)*4.4+t*(.7+.5*spread(i+3)))%4.4),x=(spread(i+7)-.5)*4.2+GUEST+.1*sin(t*3+i);g.save();g.translate(x,-y);g.rotate(t*3+i);g.fillStyle=[GOLD,LINEN,WINE][i%3];g.beginPath();g.ellipse(0,0,.05,.02,0,0,7);g.fill();g.restore()}
  burst(g,.1,1.4,6.5,1-up(t,0,.75))
 },
 // 8. The rest.
 (g,t,half)=>{
  // The two halves nobody looked after hop in and stick together. Everything
  // else follows at the pace of the narrator.
  const u=t,hop=up(u,.3,1.3),drop=clamp((u-1.5)/.55),one=u>=2.05
  t=t*.6
  const hush=up(t,.1,.55),see=up(t,1.4,1.9)
  shine(g,GUEST-.1,1.5,6.2,0,.8*(1-hush));court(g,u,half,{joy:1-up(u,.9,1.6),turn:1-2*up(u,2.2,2.7),shock:up(u,2.4,2.8)*(1-.6*up(u,7,8))})
  const r=1-up(t,.15,.9),b=breath(t)
  puppet(g,'centaur',{body:-12*r,hindL:9*r,hindR:14*r,foreL:-66*r,foreLowL:96*r,foreR:-38*r,foreLowR:78*r,tail:4+4*r+b,armL:mix(-46,-158,r),handL:mix(-78,-14,r),armR:mix(-14,-196,r),handR:-10,chest:7*see,head:mix(8,-6,r)+b*.6},{x:GUEST+.02,y:.07*r,face:-1,shut:t%2.4>2.28})
  // It looks at itself, at them, at the ground.
  const down=up(t,2.1,2.6)*(1-up(t,2.95,3.2)),away=t>3.05&&t<3.6,sad=up(t,3.75,4.4),kick=up(t,4.5,4.75)*(1-up(t,4.85,5.2))
  if(!one){
   const x=mix(ODD-1.5,ODD,hop),jump=.16*abs(sin(hop*3*PI)),fall=drop*drop
   puppet(g,'man',{thighL:-18*sin(hop*3*PI),shinL:20*abs(sin(hop*3*PI))},{x,y:jump,without:upper.man})
   apart(g,'horse',upper.horse,{neck:-8,face:8*sin(u*9)},mix(ODD-1.7,ODD+.01,hop),mix(1.75+.05*sin(u*6),1.11,fall),1,.3*(1-hop)-.12*(1-fall)*sin(u*7))
  }else {
   // Two steps, a stop, two steps back: it tries the feet it has been given.
   const v=max(0,u-3),leg=v%2.6,go=up(leg,.2,1.5),even=floor(v/2.6)%2===0,walk=v>0&&leg>.2&&leg<1.5?1:0,c=go*1.5,w=stride(c,walk*sin(min(1,(leg-.2)/1.3)*PI)*.9),q=sin(u*2.4)
   puppet(g,'slow',{neck:mix(0,18,down)+9*sad+5*q+9*sad*sin(u*3.1),face:mix(0,42,down)+22*sad+7*q+12*sad*sin(u*3.1+.6),thighL:w.thighL-5-24*kick,shinL:w.shinL+4+18*kick,footL:1,thighR:w.thighR+6,shinR:w.shinR},{x:ODD+.3*(even?go:1-go)*(v>0?1:0),y:rise(c)*walk,face:v>0&&!even?-1:1,shut:u%2.7>2.52,look:down?.6:0})
  }
  // One leaf of the shower comes too late.
  const q=clamp((t-.7)/3.9);if(q<1){g.save();g.translate(mix(.4,-3.3,q),-(.05+.22*abs(sin(q*14))));g.rotate(-q*22);g.fillStyle=WINE;g.beginPath();g.ellipse(0,0,.075,.03,0,0,7);g.fill();g.restore()}
  burst(g,ODD,1.2,1.15,(1-up(u,2.05,2.7))*(one?1:0))
  if(see){g.save();g.globalAlpha=see*(1-up(t,4,4.5));g.fillStyle=INK;g.font='700 100px Georgia,serif';g.textAlign='center';g.translate(ODD+.02,-2.12-.03*b);g.scale(.0036,.0036);g.fillText('?',0,0);g.restore()}
 },
 // 9. A request. One centaur would be gone, and the King does not want that.
 (g,t,half)=>{
  plead(g,half,{t,beg:up(t,.2,1.1),nod:up(t,3.6,3.9)*(1-up(t,6.3,6.7)),no:up(t,7.5,7.9)})
  const show=spring(t,6.8,.6),gone=up(t,8.2,9.8)
  const ax=clamp((half-1.9)/.65);thought(g,mix(.1,-.35,ax),3.02,.86,.6,show,[mix(-.95,-1.38,ax),2.3],()=>{
   g.globalAlpha=1-gone;const q=t*6.6;puppet(g,'centaur',{tail:8,foreL:-14-20*sin(q),foreLowL:30+26*cos(q),foreR:-14+20*sin(q),foreLowR:30-26*cos(q),hindL:12*sin(q),hindR:-12*sin(q),armL:-70+10*sin(q),handL:-30,armR:-20},{x:.06,y:-.46,s:.44,edge:LINEN})
   for(let i=0;i<24;i++){const q=clamp((gone*1.5-spread(i)*.5));if(q<=0||q>=1)continue;g.globalAlpha=1-q;dot(g,(spread(i+3)-.5)*.8+.3*q,(spread(i+5)-.5)*.8+.35*q,.03,INK)}
   g.globalAlpha=1
  })
 },
 // 10. An idea, and what the people would say to it.
 (g,t,half)=>{
  const idea=up(t,2,2.4);plead(g,half,{t,beg:1-.92*idea,slap:up(t,1.55,1.8)*(1-up(t,1.9,2.15)),idea,no:1-up(t,.6,1.1)})
  const ax=clamp((half-1.9)/.65);thought(g,mix(.42,.0,ax),3.02,1.0,.58,spring(t,4.9,.6),[mix(-.7,-1.2,ax),2.5],()=>{
   g.save();g.scale(.3,.3);public_(g,.35,3.4,{joy:1,t,row:1});g.restore()
   for(let i=0;i<3;i++){const c=(t*2.1)+i*.33,w=stride(c,1.2);puppet(g,'slow',{hips:6,neck:8,thighL:w.thighL,shinL:w.shinL,thighR:w.thighR,shinR:w.shinR},{x:(i-1)*.5+(.1*sin(t*2+i)),y:-.5+rise(c)*.4,s:.36,edge:LINEN})}
  })
 },
 // 11. The race.
 (g,t,half)=>{
  // The old clock of this picture, slower while the King speaks.
  t=t<4.4?.6+t*.775:4.01+(t-4.4)*.92
  const slap=t<.55?up(t,.2,.45):1-up(t,.58,.8),rise=up(t,.7,1.2),point=up(t,2.6,3),b=breath(t*2)
  public_(g,2.32,half,{joy:up(t,.55,.9),t:t,row:1,s:.52,step:.36,skip:[-1.0,1.05]})
  slab(g,-1.05,2.1,2.12,.3,INK);g.fillStyle=CLAY;for(let i=0;i<12;i++){g.beginPath();g.arc(-.96+i*.176,-2.25,.05,0,PI,true);g.fill()}
  for(const s of [-1,1]){slab(g,s*1.02-.035,2.4,.07,1.38,INK)}poly(g,[[-1.2,3.76],[1.2,3.76],[0,4.09]],INK);poly(g,[[-.84,3.81],[.84,3.81],[0,4.02]],WINE)
  king(g,{x:-.42,y:2.4,s:.69,lean:mix(4,16,rise)-10*slap+2*b,arm:[-52+7*sin(t*5),-38-12*sin(t*5)],far:[mix(mix(-44,-158,slap),-100,point),mix(mix(-40,-20,slap),-6,point)+10*sin(t*5)],nod:-7*rise+3*sin(t*2.6)})
  wizard(g,{x:.56,y:2.4,s:.62,face:-1,bow:4+3*b,arm:[-34,-54],far:[-20+14*sin(t*1.7),-44+16*sin(t*1.7+.7)],glow:.55*up(t,1,1.3)*(1-up(t,2.3,2.8)),t})
  // Six of them step out of six puffs of light.
  const start=up(t,4.05,4.5),mark=up(t,2.7,3.1)
  slab(g,-half-.3,.005,2*half+.6,.02,INK)
  const step=min(.6,(2*half-.5)/6)
  const warm=q=>(1-mark)*max(0,sin(t*6.6+q*2*PI+floor(q)*2))
  for(let i=0;i<6;i++){
   const a=spring(t,1.05+i*.16,.55);if(a<=0)continue
   const p=i*.31,run=start,c=(t*2.1+p)%1*2*PI,x=(i-2.5)*step+(max(0,t-4.5)**1.7*(.2+.06*spread(i+2))),lift=run*abs(sin(c))*.045
   const swing=q=>({th:mix(q>0?-13:9,-8-34*sin(c+(q>0?0:PI)),run),sh:mix(6,34+34*cos(c+(q>0?0:PI)),run)}),l=swing(1),r=swing(-1),low=mark*(1-start)
   puppet(g,'slow',{hips:7*run,neck:mix(4*breath(t,i),14,low)+6*run,face:mix(6,-6,mark)+4*sin(t*2.2+i),thighL:l.th-10*low-34*warm(i),shinL:l.sh+12*low+58*warm(i),footL:4*run,thighR:r.th-34*warm(i+.5),shinR:r.sh+8*low+58*warm(i+.5)},{x,y:lift+.03*(1-start)*abs(sin(t*6.6+i*2)),s:.78*a,shut:(t+i*.7)%3>2.88})
   burst(g,x,.75,.75,(1-up(t,1.15+i*.16,1.55+i*.16))*.9)
  }
 }
]
// Where the eye stands: centre in metres and enlargement.
// A slow move goes through every picture, towards what matters in it.
const views=[
 t=>[mix(0,-.18,up(t,3.6,7)),1+.11*up(t,3.6,7.4)],
 (t,half)=>[half>2.2?0:mix(-.1,.22,up(t,.6,5)*(1-up(t,6.4,7.2))),1+.05*up(t,.6,5)*(1-up(t,6.4,7))],
 t=>[mix(-.1,.05,up(t,3.4,5)),1.06-.06*up(t,3.4,5)],
 t=>[mix(.22,0,up(t,4.4,6.4)),mix(1.13,1,up(t,4.4,6.4))],
 t=>[0,t<2.2?1.03:1+.05*up(t,3.8,8)],
 t=>t<6.92?[mix(.18,-.05,up(t,.2,3.2)),1.05-.03*up(t,3,4)]:[-.05,1+.05*up(t,8.6,13)],
 t=>[mix(.16,.04,up(t,3,5.4)),mix(1.07,1.03,up(t,3.4,5.6))],
 // The eye follows the noise to the other side of the throne.
 // On a tall screen he steps back until all three are in the picture.
 (t,half)=>[mix(.04,min(-.18,max(-.3,half-2.5)),up(t,.5,2.2)),mix(1.03,min(1,half/2.42),up(t,.4,2.2))],
 (t,half)=>[.05,min(1.02,half/2.02)],
 (t,half)=>[.05,min(1.02,half/2.02)],
 t=>[0,mix(1.05,1,up(t,1.2,3))]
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
function scene(g,L,i,t,shift){
 const [cx,zoom]=views[i](t,L.pw/min(L.pw/3.72,L.ph/4.62)/2),k=min(L.pw/3.72,L.ph/4.62)*zoom,ground=L.y+L.ph-.44*min(L.pw/3.72,L.ph/4.62)
 g.save();g.translate(L.x+L.pw/2+shift,ground);g.scale(k,k);g.translate(-cx,0)
 g.lineJoin='round';now=t;turn_=0;acts[i](g,t,L.pw/k/2);now=null;g.restore()
 g.save();g.translate(L.x+L.pw/2+shift,ground);const u=k/zoom;g.scale(u,u);g.fillStyle=INK;g.fillRect(-L.pw/u/2-.05,0,L.pw/u+.1,.6);g.fillStyle=CLAY;g.fillRect(-L.pw/u/2-.05,.035,L.pw/u+.1,.014)
 g.restore()
}
// from: the picture that is leaving, slide: 0 to 1 while the vase turns.
export function paint(g,w,h,i,t,{from=-1,slide=1,safe=0,calm=false,make}={}){
 const L=layout(w,h,safe),b=L.band
 g.fillStyle='#140d0c';g.fillRect(0,0,w,h)
 clay(g,L,make);g.save();g.beginPath();g.rect(L.x,L.y,L.pw,L.ph);g.clip()
 const e=slide*slide*(3-2*slide),d=L.pw+14
 // Those who asked for less motion get a change of light instead of a turning
 // vase. The people in the picture move for everybody: it is their story.
 if(from>=0&&slide<1&&!calm){scene(g,L,from,pictures[from].len,-e*d);scene(g,L,i,t,(1-e)*d);g.fillStyle='#140d0c';g.fillRect(L.x+(1-e)*d-14,L.y,14,L.ph)}
 else{scene(g,L,i,t,0);if(calm&&slide<1){g.globalAlpha=1-e;g.fillStyle='#140d0c';g.fillRect(L.x,L.y,L.pw,L.ph);g.globalAlpha=1}}
 // The lamp that lights the vase is a flame.
 if(!calm){g.globalAlpha=.05+.022*sin(t*9.7)+.016*sin(t*23.1);g.fillStyle='#ffd9a0';g.fillRect(L.x,L.y,L.pw,L.ph);g.globalAlpha=1}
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
 const b=t*1.7;g.lineJoin='round';for(const o of [-.98,0,.98]){const c=b*2*PI+o*2;puppet(g,'slow',{neck:6,thighL:-8-32*sin(c),shinL:34+32*cos(c),thighR:-8+32*sin(c),shinR:34-32*cos(c),hips:6},{x:o,y:.04+abs(sin(c))*.05,s:.98})}
 g.fillStyle=INK;g.fillRect(-2,0,4,.2);g.restore()
 const s=g.createLinearGradient(-1.1,0,1.1,0);s.addColorStop(0,'#000a');s.addColorStop(.24,'#ffeccc3c');s.addColorStop(.36,'#ffeccc00');s.addColorStop(.7,'#0000');s.addColorStop(1,'#000c');g.fillStyle=s;g.fillRect(-1.3,-1.6,2.6,3.2);g.restore();g.restore()
}
// The small game paints with the same brushes.
export {tongues,rays,king,wizard,TORSO,cloak,spread}
