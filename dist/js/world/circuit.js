// The ten original proposals form consecutive sections of ONE continuous race.
// Lane masks are read in running direction, left to right. Variant two is a
// different stop of the same mechanism. The second number of a row selects how
// the obstacle is built, `n` counts them along the track.
export const SPACING=1.24,SECTION=80,CUE=13
export const xAt=l=>(l-2.5)*SPACING
export const sections=[
 {name:'オリンピアの馬場',rows:[
  [14,1,'横木','JJJJJJ'],
  [28,3,'赤い壁','.XXX..'],
  [43,5,'十字柵','XHJJHX'],
  [57,7,'平行二重柵','WWWWWW'],
  [71,10,'月桂冠の門','XJ..JX'],
 ]},
 {name:'牧場の朝',rows:[
  [14,11,'踏み木の列','JJ..JJ'],
  [28,13,'積み俵','.JXXJ.'],
  [43,17,'干し草の大巻き','.WWWW.'],
  [57,15,'牧場の片開き戸','XXX..J'],
  [71,20,'馬小屋の出口','J.UU.J'],
 ]},
 {name:'オリーブの森',rows:[
  [14,22,'斜めの倒木','FFJJBB'],
  [28,23,'切り株の輪','JX..XJ'],
  [43,26,'谷を渡す丸太','XWWWWX'],
  [57,28,'竹のトンネル','XU..UX'],
  [71,30,'古木の二股','JUXXUJ'],
 ]},
 {name:'水道橋の下',rows:[
  [14,32,'飛び石の水路','W.WW.W'],
  [28,34,'跳ね橋の切れ目','X.JJ.X'],
  [43,35,'浅瀬と深み','SSWWSS'],
  [57,36,'噴水の石鉢','.WXXW.'],
  [71,40,'水門の下','SUXXUS'],
 ]},
 {name:'神殿の石段',rows:[
  [14,41,'柱の台座','.H..H.'],
  [28,43,'列柱の回廊','X..XX.'],
  [43,44,'三角の破風','JWHHWJ'],
  [57,47,'欠けた円柱','FJXXJB'],
  [71,50,'勝者の石門','JXUUXJ'],
 ]},
 // From here to the finish every obstacle is a mechanism with two stops.
 {name:'港の荷揚げ場',rows:[
  [14,53,'巻き上げるいかり','WX..JX','W.X.JX'],
  [28,54,'上げ下げする吊り荷','X.UUX.','XU..XU'],
  [43,56,'転がる荷車','XJ..WX','.JX.WX'],
  [57,58,'浮き沈みするくい','X.J.XJ','.XJX.J'],
  [71,60,'せり出す積み荷','WJXX.B','XJWX.B'],
 ]},
 {name:'峡谷の山道',rows:[
  [14,61,'盛り上がる土手','..JJHH','HHJJ..'],
  [28,62,'ずれる岩棚','.BBBW.','.FFFW.'],
  [43,66,'落ちてくる岩','X.XX.W','.XX.XW'],
  [57,64,'うねる土盛り','FHHBB.','.FFHHB'],
  [71,67,'動く抜け穴','XUU.XH','X.UUXH'],
 ]},
 {name:'からくり工房',rows:[
  [14,71,'横滑りの仕切り','XX....','..XX..'],
  [28,73,'回転する風車','.XJJX.','.X..X.'],
  [43,74,'転がる石臼','W.X..J','W..X.J'],
  [57,77,'振り子の木槌','.UXXJ.','.JXXU.'],
  [71,80,'歯車のかみ合い','JX..XJ','.JXXJ.'],
 ]},
 {name:'神々の試練',rows:[
  [14,83,'ミノタウロスの角','.HXXH.','.UXXU.'],
  [28,84,'アテナの盾列','X..JXJ','.X.JXJ'],
  [43,88,'ゼウスの稲妻','F.JX.B','B.XJ.F'],
  [57,89,'アトラスの天球','.UXXU.','.WHHW.'],
  [71,90,'ケルベロスの門','U.XU.X','X.UX.U'],
 ]},
 {name:'帰還の競技場',rows:[
  [14,94,'双子の門番','.XHUX.','.XUHX.'],
  [28,95,'砂時計のくびれ','SJXXJS','XS..SX'],
  [43,97,'迷宮の出口','.XJU.X','X.JU.X'],
  [57,99,'六つの冠','JUXW.J','.JWXUJ'],
  [71,100,'再会の凱旋門','XHUUHX','XUHHUX'],
 ]},
]
export const LENGTH=sections.length*SECTION
export const jumpTiles='JWHFBS'
export const offset=k=>k==='F'?-.75:k==='B'?.75:0
export const laneAt=x=>Math.max(0,Math.min(5,Math.round(x/SPACING+2.5)))
export const course=sections.flatMap(({rows},section)=>rows.map(([at,id,name,...states],k)=>{
 const n=section*rows.length+k+1,d=section*SECTION+at
 return {id,n,d,name,section,states,lanes:states[0],end:d+Math.max(...states.map(row=>row.includes('B')?1.16:/[WS]/.test(row)?.91:.55))}
}))
export function buildCourse(rand){
 return course.map(o=>{
  const state=o.states.length===2&&rand()>=.5?1:0
  return {...o,state,lanes:o.states[state]}
 })
}
// Heights and longitudinal half-depths are also used to construct the scenery.
export const height={H:.79,J:.64,F:.64,B:.64,W:.36,U:1.94,S:.06,X:1.61}
export const half={H:.14,J:.155,F:.155,B:.155,W:.61,U:.19,S:.63,X:.215}
// The water line only trips a foot at water level. Two rails really have two edges.
export const pools=new Set([4,8,26,31,32,33,34,35,38,39,40,55,63,65,66,69,76,79,98])
export function parts(id,key){
 if(key==='W'){
  if(id===7||id===12)return [[-.47,.065,.53],[.47,.065,.53]]
  if(id===8||id===26)return [[0,.61,.06],[0,.09,.60]]
  if(pools.has(id))return [[0,.61,.06]]
 }
 return [[offset(key),half[key],height[key]]]
}
export function makeBands(row){
 return Array.from(row.lanes,(k,l)=>k==='.'?null:{k,x:xAt(l),pieces:parts(row.id,k)})
}
export function blocked(o,x){
 if(!o)return false
 for(let l=0;l<6;l++)if(o.lanes[l]==='X'&&Math.abs(xAt(l)-x)<SPACING*.5+.18)return true
 return false
}
export function safeLane(o,l){
 let best=l,cost=Infinity
 for(let j=0;j<6;j++){
  const key=o.lanes[j],s=Math.abs(j-l)+(key==='S'?.65:jumpTiles.includes(key)?.19:0)
  if(key!=='X'&&s<cost){best=j;cost=s}
 }
 return best
}

