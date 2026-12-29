// One local receipt per real start, including while the Lab script is offline.
// The common sender takes over storage, retries and server-side deduplication.
const prefix='ruatnec.start.'
const loadSender=()=>import('/chameleonjp_lab/play-start.js?v=438e30a15e27')
export function createCounter(site=globalThis,load=loadSender){
 if(site.location?.origin!=='https://chameleonjp.com'||!/^\/sruatnec\/(index\.html)?$/.test(site.location.pathname))return ()=>{}
 const pending=new Map()
 try{
  for(const key of Object.keys(site.localStorage)){
   if(!key.startsWith(prefix))continue
   const id=key.slice(prefix.length),time=Number(site.localStorage.getItem(key))
   if(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)&&Number.isSafeInteger(time)&&time>0&&time<=Date.now()+60000)pending.set(id,time)
  }
 }catch{}
 let sender,loading=false
 async function handOff(){
  if(loading)return
  loading=true
  try{
   sender??=(await load()).recordPlayStart
   for(const [id,startedAt] of pending){
    if(!sender('sruatnec',{id,startedAt}))continue
    pending.delete(id)
    try{site.localStorage.removeItem(prefix+id)}catch{}
   }
  }catch{}finally{loading=false}
 }
 // Load even with an empty queue to resume earlier Lab receipts.
 site.addEventListener('online',handOff)
 site.addEventListener('pageshow',handOff)
 handOff()
 return ()=>{
  let id
  try{id=site.crypto.randomUUID()}catch{return}
  const startedAt=Date.now()
  pending.set(id,startedAt)
  try{site.localStorage.setItem(prefix+id,String(startedAt))}catch{}
  handOff()
 }
}
