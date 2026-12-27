// The ten original proposals form consecutive sections of ONE continuous race.
// Lane masks are read in running direction, left to right. Variant two is a
// different stop of the same mechanism. IDs, section order and distances stay fixed.
export const SPACING=1.24,SECTION=160,CUE=13
export const xAt=l=>(l-2.5)*SPACING
export const sections=[
 {name:'オリンピアの馬場',rows:[
  [16,'横木','JJJJJJ'],
  [30,'生け垣','JJJJJJ'],
  [45,'赤い壁','.XXX..'],
  [59,'水濠','WWWWWW'],
  [76,'十字柵','XHJJHX'],
  [89,'干し草の島','..XX..'],
  [104,'平行二重柵','WWWWWW'],
  [119,'水皿付き横木','JJWWJJ'],
  [132,'大小の石門','XX..X.'],
  [148,'月桂冠の門','XJ..JX'],
 ]},
 {name:'牧場の朝',rows:[
  [16,'踏み木の列','JJ..JJ'],
  [30,'扇形の柵','JWWWWH'],
  [45,'積み俵','.JXXJ.'],
  [59,'飼い葉桶','X.WW.X'],
  [76,'牧場の片開き戸','XXX..J'],
  [89,'丸太の山','JHXXHJ'],
  [104,'干し草の大巻き','.WWWW.'],
  [119,'鶏小屋の屋根','..HH..'],
  [132,'放牧の仕切り','X.X.X.'],
  [148,'馬小屋の出口','J.UU.J'],
 ]},
 {name:'オリーブの森',rows:[
  [16,'根上がりの小道','J.JJ.J'],
  [30,'斜めの倒木','FFJJBB'],
  [45,'切り株の輪','JX..XJ'],
  [59,'しだれ枝','JUUUUJ'],
  [76,'枝葉の柵','JJHHJJ'],
  [89,'谷を渡す丸太','XWWWWX'],
  [104,'矢じりの柵','..JJX.'],
  [119,'竹のトンネル','XU..UX'],
  [132,'木こりのそり','W.XX.J'],
  [148,'古木の二股','JUXXUJ'],
 ]},
 {name:'水道橋の下',rows:[
  [16,'浅いせせらぎ','SS..SS'],
  [30,'飛び石の水路','W.WW.W'],
  [45,'段違いの滝つぼ','WWBB..'],
  [59,'跳ね橋の切れ目','X.JJ.X'],
  [76,'浅瀬と深み','SSWWSS'],
  [89,'噴水の石鉢','.WXXW.'],
  [104,'乾いた導水管','UX..XU'],
  [119,'砂州のくびれ','WS..SW'],
  [132,'二本の細い水溝','FFWWBB'],
  [148,'水門の下','SUXXUS'],
 ]},
 {name:'神殿の石段',rows:[
  [16,'柱の台座','.H..H.'],
  [30,'崩れた石壁','XXHJ..'],
  [45,'列柱の回廊','X..XX.'],
  [59,'三角の破風','JWHHWJ'],
  [76,'石棺のふた','WW..JJ'],
  [89,'敷居と門扉','XJJU.X'],
  [104,'欠けた円柱','FJXXJB'],
  [119,'祭壇と供物台','.WHHW.'],
  [132,'天井の低い回廊','U.XUX.'],
  [148,'勝者の石門','JXUUXJ'],
 ]},
 {name:'港の荷揚げ場',rows:[
  [16,'横倒しのつぼ','FJJJJB'],
  [30,'漁網の山','SSJJS.'],
  [45,'船首といかり','WX..JX'],
  [59,'吊り荷の下','X.UUX.'],
  [76,'魚市場の氷台','SWWJJS'],
  [89,'荷車の車軸','XJ..WX'],
  [104,'樽の切り通し','.XJHX.'],
  [119,'船着き場のくい','X.J.XJ'],
  [132,'帆布の屋台','UUXW..'],
  [148,'積み荷の桟橋','WJXX.B'],
 ]},
 {name:'峡谷の山道',rows:[
  [16,'低い土手','..JJHH'],
  [30,'下りの岩棚','.BBBW.'],
  [45,'くさび形の溝','XJWWWW'],
  [59,'背の丸い土盛り','FHHBB.'],
  [76,'雨で割れた道','WW.SJW'],
  [89,'谷の岩橋','X.XX.W'],
  [104,'崖下の抜け穴','XUU.XH'],
  [119,'砂利の扇','SSFF.J'],
  [132,'切れたつり橋','XWJJWX'],
  [148,'峠の土塁','WHJ.JH'],
 ]},
 {name:'からくり工房',rows:[
  [16,'横滑りの仕切り','XX....','..XX..'],
  [30,'巻き上げ柵','.JJXX.','.UUXX.'],
  [45,'回転する風車','.XJJX.','.X..X.'],
  [59,'転がる石臼','W.X..J','W..X.J'],
  [76,'せり上がる床','JJFFJJ','HHFFHH'],
  [89,'折り畳み橋','.WWW.X','....JX'],
  [104,'振り子の木槌','.UXXJ.','.JXXU.'],
  [119,'伸縮する荷台','XJJJBB','XWWWBB'],
  [132,'水車の放水口','SJ..XS','WJ..XW'],
  [148,'歯車のかみ合い','JX..XJ','.JXXJ.'],
 ]},
 {name:'神々の試練',rows:[
  [16,'ポセイドンの三つ又','XJXJXH'],
  [30,'ヘルメスの翼靴','F.UU.B'],
  [45,'ミノタウロスの角','.HXXH.','.UXXU.'],
  [59,'アテナの盾列','X..JXJ','.X.JXJ'],
  [76,'アポロンの竪琴','XJ.UJX'],
  [89,'アリアドネの糸','.SJJSX'],
  [104,'キュクロプスの金床','XW.HJ.'],
  [119,'ゼウスの稲妻','F.JX.B','B.XJ.F'],
  [132,'アトラスの天球','.UXXU.','.WHHW.'],
  [148,'ケルベロスの門','U.XU.X'],
 ]},
 {name:'帰還の競技場',rows:[
  [16,'二つの足跡','WFJJBW'],
  [30,'長い首の試練','UJUJUJ'],
  [45,'蹄鉄の輪','XW..WX'],
  [59,'双子の門番','.XHUX.','.XUHX.'],
  [76,'砂時計のくびれ','SJXXJS','XS..SX'],
  [89,'翼馬の踏み台','.FWXH.'],
  [104,'迷宮の出口','.XJU.X','X.JU.X'],
  [119,'水鏡の祭壇','WSX.HW'],
  [132,'六つの冠','JUXW.J','.JWXUJ'],
  [148,'再会の凱旋門','XHUUHX'],
 ]},
]
export const LENGTH=sections.length*SECTION
export const jumpTiles='JWHFBS'
export const labels={'.':'走',X:'壁',J:'跳',W:'幅',H:'高',F:'早',B:'遅',S:'浅',U:'門'}
export const offset=k=>k==='F'?-.75:k==='B'?.75:0
export const laneAt=x=>Math.max(0,Math.min(5,Math.round(x/SPACING+2.5)))
export const course=sections.flatMap(({rows},section)=>rows.map(([at,name,...states],n)=>{
 const id=section*10+n+1,d=section*SECTION+at
 return {id,d,name,section,states,lanes:states[0],end:d+Math.max(...states.map(row=>row.includes('B')?1.16:/[WS]/.test(row)?.91:.55))}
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

