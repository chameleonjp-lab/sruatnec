export const $=sel=>document.querySelector(sel)
const shapes={
 flag:'M4 21V4c6-5 10 5 16 0v11c-6 5-10-5-16 0M4 9c6-5 10 5 16 0M9 3v11M15 6v10',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 cube:'M12 2 21 7.2v10L12 22 3 17.2v-10L12 2ZM3 7.2l9 5 9-5M12 12.2V22',
 mesh:'M12 2 21 7v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v10M16.5 4.5l-9 5v10M3 12l9 5 9-5',
 bone:'M15 3a2.8 2.8 0 0 0-.5 3.5L6.4 14.6A2.8 2.8 0 1 0 5 19a2.8 2.8 0 1 0 4.4-1.4l8.1-8.1A2.8 2.8 0 1 0 19 5a2.8 2.8 0 0 0-4-2Z',
 land:'M3 4h18v16H3zM3 17l5-5 3 3 5-7 5 7M9 8a1.3 1.3 0 1 1-2.6 0A1.3 1.3 0 0 1 9 8',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',collapse:'M3 9h6V3M15 3v6h6M21 15h-6v6M9 21v-6H3',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 orbit:'M5 9C.5 11 0 16 9 17M9 14l3 3-3 3M15 17c10-1 9-7.5 3-8M15.5 8c0 3-1.5 5-3.5 5s-3.5-2-3.5-5 1.5-5 3.5-5 3.5 2 3.5 5',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.2 2.8Q12 12.4 12 14M12 17v.25',
 repeat:'M2 11V9a3 3 0 0 1 3-3h15l-3-3M17 9l3-3M22 13v2a3 3 0 0 1-3 3H4l3 3M7 15l-3 3',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 wave:'M2 12h4l3-8 5 16 3-8h5',close:'M5 5l14 14M19 5 5 19',check:'M5 12l5 5L20 7',
 burst:'M12 2l2 6 7-3-3 7 4 4-7 .5L11 22l-1.5-6L2 17l4-6-3-6 6 3z',
 leap:'M3 16c4-13 12-16 17-4m-5-1 5 1 1-5M8 21v-6h8v6',
 sound:'M4 9.5h4l5-4.5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
 mute:'M4 9.5h4l5-4.5v14l-5-4.5H4zM16.5 9.5l5 5M21.5 9.5l-5 5',
 left:'M15 4l-8 8 8 8',right:'M9 4l8 8-8 8'
}
const solids={play:'M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z',pause:'M5 4h5v16H5zm9 0h5v16h-5z',prev:'M4 5h2v14H4zM19 5 8 12l11 7Z',next:'M18 5h2v14h-2zM5 5l11 7-11 7Z'}
export const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path '+(solids[k]?'fill="currentColor" stroke="none"':'')+' d="'+(solids[k]||shapes[k])+'"/></svg>'
export function applyIcons(el=document){for(let b of el.querySelectorAll('[data-ico]')){b.insertAdjacentHTML('afterbegin',icon(b.dataset.ico));if(b.ariaLabel)b.title=b.ariaLabel}}
// Main and leg colours, then the shift of the texture. The names are in words/.
export const coats=[
 ['#b36138','#5c2516',[1,1,1],0,[.42,.045,.032]],
 ['#66432f','#291811',[.36,.19,.125],.52,[.065,.21,.53]],
 ['#ede9dc','#888d8a',[2.6,2.65,2.6],.92,[.075,.32,.28]],
 ['#424957','#191d27',[.14,.17,.215],.88,[.34,.1,.48]],
 ['#e9bc77','#a7723d',[2.45,1.59,.68],.62,[.76,.31,.055]],
 ['#fffef6','#d6cfb7',[3.55,3.39,3.08],.97,[.11,.18,.22]]
]
// Miniature silhouettes of each stride, in hip-local coordinates.
const mini=[
 [0,0,0,[-3,9,-4,18],[4,9,5,18]],
 [4,0,0,[-2,10,-8,17],[6,8,9,17]],
 [12,-1,0,[-3,8,-13,6],[8,4,6,17]],
 [22,-2,1,[-7,7,-15,12],[9,2,3,12]],
 [18,-4,-4,[-7,4,-15,1],[9,0,17,5]],
 [-13,0,0,[-5,9,-10,17],[8,7,10,16]],
 [40,-3,2,[-5,8,-11,15],[7,7,2,16]],
 [-32,2,2,[-6,5,-8,15],[7,4,13,12]],
 [56,-4,3,[-6,5,-12,2],[7,6,9,14]],
 [32,-3,1,[-7,5,-13,10],[6,5,5,15]],
 [-10,0,-2,[-2,8,-7,14],[8,4,1,11]],
 [60,-3,2,[-1,7,-4,15],[6,7,4,15]],
 [70,-6,1,[-5,7,-11,13],[7,6,6,15]],
 [27,-3,5,[-4,5,-9,12],[10,4,4,12]],
 [3,0,-2,[-4,8,-6,14],[5,8,7,14]],
 [16,-3,4,[-8,5,-6,13],[10,7,19,13]],
 [27,0,2,[-7,8,-14,16],[9,7,7,16]],
 [-8,0,0,[-4,8,-4,18],[11,-1,9,8]],
 [-4,0,-2,[-2,10,-2,18],[4,10,5,18]]
]
export function pict(i){
 let [a,x,y,b,c]=mini[i]
 function leg([k,h,u,v],s){return '<path d="M'+s+' 0L'+k+' '+h+' '+u+' '+v+'l3 0" fill="none" stroke="currentColor" stroke-width="3.6"/><path fill="none" stroke="currentColor" stroke-width="5.1" d="M'+s+' 0L'+k+' '+h+'"/>'}
 const extras=['','','','M1 16h11M4 21h6M7 11h7','M13 30h18M15 30v9M29 30v9','M1 20h7m-3-3-3 3 3 3m30-3h7m-4-3 3 3-3 3','M34 12l3-4m1 7 5-1m-6 5 4 3','M26 9l4-5m0 10 6-2M9 23l-5 3','M32 33l4 3m-1-7 5 1','M35 4v35M36 5l7 3-7 4','M33 6v8m-4-4h8M8 14v5m-2-2.5h4','M38 27q4 4 0 6-4-2 0-6','M35 7l-1 6 6-3-3 6 6 1-6 2 4 4-7-1']
 return '<svg aria-hidden="true" viewBox="0 0 44 42"><g transform="translate('+(21+x)+' '+(21+y)+')"><g opacity=".66">'+leg(b,-2.4)+'</g>'+leg(c,2.4)+'<path d="M-6-2h12l1 5-6 2-1-2-1 2-6-1z"/><path transform="rotate('+a+')" d="M-6 0c0-11 3-17 10-18l2-3 1 5 6 6q1 3-2 3l-7-3q-1 3 2 10zM-3-15l-6 9 3-1-3 5 3-2q1-7 5-11z"/></g><path stroke="currentColor" stroke-width="1.75" fill="none" d="'+(extras[i]||'')+'"/></svg>'
}
// Side profile in the same scale as the existing motion controls.
export function centaurPict(i){
 const legs=[
 ['M7 24L6 31L5 40','M11 24L10 32L12 40','M23 24L22 32L21 40','M27 24L27 33L28 40'],
 ['M7 24L5 32L1 40','M11 24L10 31L17 37','M23 24L22 32L19 40','M27 24L32 29L36 36'],
 ['M7 24L6 32L3 40','M11 24L10 32L13 40','M23 24L26 32L22 37','M27 24L29 32L30 40'],
 ['M7 24L6 31L4 40','M11 24L10 32L12 40','M23 24L23 32L21 40','M27 24L28 33L28 40']
 ][i]
 const arms=['M26 10L28 16L30 22','M26 10L29 16L34 19','M26 10L26 16L29 21','M26 10L32 13L39 12'][i]
 return '<svg viewBox="0 0 42 44" aria-hidden="true" fill="currentColor"><g stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="3">'+legs.map((path,j)=>'<path opacity="'+(j%2?1:.52)+'" d="'+path+'h2"/>').join('')+'<path d="M8 19Q2 19 2 32"/></g><path d="M5 22Q6 16 13 17Q24 20 24 14L28 14Q34 26 25 29L20 26Q16 25 10 29Q4 28 5 22"/><g transform="rotate('+(i===3?18:i===1?5:0)+' 26 18)"><circle cx="26" cy="5" r="3.6"/><path d="M23 18L22 10Q25 6 30 10L28 19Z"/><path d="'+arms+'" stroke="currentColor" fill="none" stroke-width="2.7" stroke-linecap="round"/></g></svg>'
}
