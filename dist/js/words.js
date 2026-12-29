// Every word on the screen. One small file a language, fetched when it is
// needed; only the narrator keeps to English. The hero is always the word for
// a centaur in that language, read backwards.
import ja from './words/ja.js'
const KEY='ruatnec.lang'
export const languages=[
 ['ja','日本語'],['en','English',()=>import('./words/en.js')],['es','Español',()=>import('./words/es.js')],
 ['pt-BR','Português',()=>import('./words/pt-BR.js')],['zh-Hans','简体中文',()=>import('./words/zh-Hans.js')],['fr','Français',()=>import('./words/fr.js')],
 ['de','Deutsch',()=>import('./words/de.js')],['ko','한국어',()=>import('./words/ko.js')],['ru','Русский',()=>import('./words/ru.js')],
 ['it','Italiano',()=>import('./words/it.js')],['zh-Hant','繁體中文',()=>import('./words/zh-Hant.js')],['id','Bahasa Indonesia',()=>import('./words/id.js')],
 ['tr','Türkçe',()=>import('./words/tr.js')],['vi','Tiếng Việt',()=>import('./words/vi.js')],['th','ไทย',()=>import('./words/th.js')]
]
let words=ja,code='ja',asked=0
export const language=()=>code
export const t=(id,...values)=>(words[id]??ja[id]??id).replace(/\{(\d)\}/g,(_,i)=>values[i]??'')
export const nth=n=>t('places').split('|')[n-1]
// 'pt', 'pt-PT' and 'pt_BR' all mean the one Portuguese there is.
export function match(tag){
 const s=String(tag||'').replaceAll('_','-').toLowerCase()
 if(!s)return null
 if(/^zh\b/.test(s))return !/hans/.test(s)&&/hant|-(tw|hk|mo)\b/.test(s)?'zh-Hant':'zh-Hans'
 const base=s.split('-')[0]==='in'?'id':s.split('-')[0]
 return languages.find(([id])=>id.toLowerCase().split('-')[0]===base)?.[0]||null
}
// The address first, then the last choice, then the languages of the device.
export function wanted(){
 let kept=null
 try{kept=localStorage.getItem(KEY)}catch{}
 for(const tag of [new URLSearchParams(location.search).get('lang'),kept,...(navigator.languages||[navigator.language])]){const id=match(tag);if(id)return id}
 return 'en'
}
export async function speak(id,keep=false){
 const turn=++asked,load=languages.find(row=>row[0]===id)?.[2],next=load?(await load()).default:ja
 if(turn!==asked)return false
 words=next;code=load?id:'ja'
 if(keep)try{localStorage.setItem(KEY,code)}catch{}
 return true
}
// Each script gets the cut of the letters its readers know.
const cuts={'zh-Hans':'"Songti SC","Noto Serif CJK SC","Noto Serif SC"','zh-Hant':'"Songti TC","Noto Serif CJK TC","Noto Serif TC"',ko:'"AppleMyungjo","Noto Serif CJK KR","Noto Serif KR"',th:'"Thonburi","Noto Serif Thai"'}
export const serif=()=>(cuts[code]||(code==='ja'?'"Hiragino Mincho ProN","Noto Serif CJK JP"':'Georgia,"Noto Serif"'))+',serif'
// The words that stand in the page itself.
export function translate(page=document){
 page.documentElement.lang=code;page.documentElement.style.setProperty('--serif',serif());page.title=t('name')
 for(const el of page.querySelectorAll('[data-t]')){
  const text=t(el.dataset.t);el.textContent=text
  // The round driving keys: the longest word decides how large the letters are.
  if(el.closest?.('#gameButtons'))el.style.setProperty('--long',Math.max(...text.split(' ').map(w=>w.length))*(/[\u0400-\u04ff]/.test(text)?1.12:/[^\u0000-\u1eff]/.test(text)&&code!=='th'?1.75:1))
 }
 for(const el of page.querySelectorAll('[data-label]')){el.setAttribute('aria-label',t(el.dataset.label));if(el.tagName==='BUTTON')el.title=t(el.dataset.label)}
}
