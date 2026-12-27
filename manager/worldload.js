/* The world championship is fetched when it is needed: squads, words, pages and the arena. Whoever never wins the first division never downloads it. */
const WORLD_FILES=['worldclubs.js','worldbook.js','worldtalk.js','worldart.js','worldview.js','worldpick.js','worldend.js'],WORLD_HALL='worldhall.js'
let worldAsk=null
const worldTag=()=>(document.querySelector('script[src*="worldload.js"]')?.src.split('?')[1]||''),worldHere=()=>typeof worldSquad==='function'&&typeof worldPage==='function'&&typeof endingPage==='function'
const fetchScript=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=f+'?'+worldTag();s.onload=ok;s.onerror=()=>{s.remove();no(new Error(f))};document.head.append(s)})
function loadWorld(){
  return worldAsk??=(async()=>{
    if(!document.querySelector('link[href*="world.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='world.css?'+worldTag();const done=new Promise(ok=>l.onload=l.onerror=ok);document.head.append(l);await done}
    if(typeof WORLD_MORE==='undefined')await fetchScript(WORLD_FILES[0]);for(const f of WORLD_FILES.slice(1))if(!loadWorld.got.has(f)){await fetchScript(f);loadWorld.got.add(f)}
    // The arena is only wanted when a match begins, so nobody waits for it here.
    if(typeof worldHall==='undefined')fetchScript(WORLD_HALL).catch(()=>{})
  })().catch(e=>{worldAsk=null;throw e})
}
loadWorld.got=new Set()
// A page needs it while the tournament is on or an invitation is waiting, and wherever one of the seven clubs is looked at.
const needsWorld=(c,page='')=>!!c&&(!!worldNow(c)||worldOwed(c)||/^world/.test(page)||c.phase==='end'&&c.world?.cur?.s===c.season||c.phase==='result'&&isWorld(c.last?.vs)||page==='club'&&!!c.world?.n||page==='fixtures'&&!!c.world?.cur||/^(boss|trophies)$/.test(page)&&worldChampion(c)||/^(outing|album)$/.test(page)&&(c.memories||[]).some(m=>/^w[A-Z]/.test(m.id)))
function worldWait(box,again){
  box.innerHTML='<div class="topline">'+back('office','감독실',true)+'</div><div class="worldWait" role="status"><i></i><p>브라질로 연결하고 있습니다.</p></div>'
  loadWorld().then(again,()=>{if(!box.querySelector('.worldWait'))return;box.querySelector('.worldWait').innerHTML='<p>세계대회 자료를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요. 진행 상황은 그대로 저장돼 있습니다.</p><button class="second" id="worldAgain">다시 시도</button>';$('worldAgain').onclick=()=>worldWait(box,again)})
}
