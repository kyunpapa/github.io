/* Manners shared by every page: a button gives way under the finger, one that cannot be used says why,
   a step that cannot be taken back asks first, and pages follow each other with a short fade. */
// iPhones only show the pressed state of a button when somebody listens for touches.
document.addEventListener('touchstart',()=>{},{passive:true})
/* ---------- why a button is off ----------
   The first line that fits speaks. A text, or a function of the button and the career. Nothing at all: the tap stays silent, as for a face on somebody's own message. */
const lackOf=(cost,c)=>'운영비가 '+won(Math.ceil(Math.max(1,cost-Math.max(0,c?.money||0))))+' 모자랍니다.'
const waitWord=()=>{const left=typeof shoutWait==='function'&&k?shoutWait(vs?.side??0):0;return !vs&&aiCoral&&desk?'상대 팀은 AI가 지휘합니다.':left>0?clockOf(left)+' 뒤에 다시 외칠 수 있습니다.':'경기가 진행 중일 때 외칠 수 있습니다.'}
const deskShut=()=>vs&&desk!==vs.side?'상대 팀은 상대 감독이 지휘합니다.':vs?.locked?'준비를 마쳐서 바꿀 수 없습니다. 상대를 기다리고 있습니다.':replay!==null?'다시보기가 끝나면 바꿀 수 있습니다.':desk&&aiCoral?'상대 팀은 AI가 지휘합니다.':k>=TOTAL?'경기가 끝나 바꿀 수 없습니다.':'지금은 바꿀 수 없습니다.'
const OFF=[
  ['.quip,.postKick button,[data-lab],#allOpen,#comeBack',''],
  ['#length [data-step="-1"]','전후반 3분이 가장 짧습니다.'],['#length [data-step="1"]','전후반 30분이 가장 깁니다.'],
  ['#shouts button,#hudShout,#shoutKey,#dutyShout,[data-act=shout]',waitWord],
  ['.sub,.qman',()=>editable()?'퇴장당해 뛸 수 없는 선수입니다.':deskShut()],
  ['[data-power]',()=>editable()?'파워플레이는 경기 중에만 켤 수 있습니다.':deskShut()],
  ['.token,[data-qorder]',deskShut],['[data-order],[data-post]',()=>view==='career'?'시즌이 끝나 바꿀 수 없습니다.':deskShut()],
  ['[data-vsman]',()=>vsHost()?.st==='draft'?'상대 감독이 고르는 중입니다.':'지금은 고를 수 없습니다.'],['[data-vsset]','설정은 방을 만든 감독이 정합니다.'],['#vsGoDraft','상대가 들어와야 시작할 수 있습니다.'],['#vsMake,#vsJoin',()=>vsWire===false?'이 화면에서는 다른 기기와 연결할 수 없습니다.':'연결하는 중입니다.'],
  ['#play,#hudPlay,[data-act=play]','상대 감독이 준비하기를 기다리고 있습니다.'],
  ['#timeout','경기가 진행 중일 때 부를 수 있습니다.'],['#coachKey','아직 지난 조언이 없습니다.'],
  ['#applyPick','한 팀에 다섯 명 이상 있어야 합니다.'],['.pickerBody button','장기 휴면 중인 선수입니다.'],
  ['#saveCard','이미지를 만들고 있습니다.'],['#predict','계산하고 있습니다.'],['#sign','사진을 다듬고 있습니다.'],
  ['[data-undo]','바꾼 지침이 없습니다.'],['#ease','이미 쉬게 했습니다.'],
  ['[data-talk]',(b,c)=>{const n=P[+location.hash.split('-')[1]]?.name;return c.talked[n]?'이번 라운드에는 이미 이야기했습니다.':c.promise[n]?'이미 출전을 약속했습니다.':'다친 선수에게는 출전을 약속할 수 없습니다.'}],
  ['[data-cup]','아직 열리지 않은 라운드입니다.'],['#stampMe','이번 라운드 도장은 이미 찍었습니다.'],
  ['[data-hire]',(b,c)=>lackOf(HIRE[staffOf(c,b.dataset.hire)],c)],
  ['.asks [data-ask]',(b,c)=>seasonShut(c)?'시즌 중에만 요청할 수 있습니다.':'요청은 세 라운드에 한 번입니다.'],['[data-ask]','이미 한 번 불러 봤습니다.'],
  ['[data-speech]',(b,c)=>c.phase==='end'?'시즌이 끝나 미팅을 할 수 없습니다.':'팀 미팅은 세 라운드에 한 번입니다.'],
  ['[data-sign]','광고판 자리가 꽉 찼습니다.'],['[data-way],[data-supper],#goOut','운영비가 모자랍니다.'],
  ['[data-appeal]',(b,c)=>c.term?.did?.includes(b.dataset.appeal)?'이미 한 일입니다.':!c.term?.left?'만날 수 있는 횟수를 다 썼습니다.':'운영비가 모자랍니다.'],['[data-pitch]',(b,c)=>!c.term?.left?'만날 수 있는 횟수를 다 썼습니다.':'운영비가 모자랍니다.'],
  ['[data-guess]','감독님은 고를 수 없습니다.'],['[data-go]','두 명부터 시작할 수 있습니다.'],['[data-pick]','다친 선수는 데려갈 수 없습니다.'],['#pickGo',()=>$('pickAsk')?.textContent||'명단을 먼저 채워 주세요.']]
// The small print of the button itself is the next best answer, then its own words ('용병 자리가 다 찼습니다').
function whyOff(b){
  if(b.dataset.why)return b.dataset.why
  const hit=OFF.find(([s])=>b.matches(s));if(hit)try{return typeof hit[1]==='function'?hit[1](b,career):hit[1]}catch{return '지금은 쓸 수 없습니다.'}
  const own=(b.querySelector('small')?.textContent||(/니다$/.test(b.textContent)?b.textContent:'')).trim();return own?own.replace(/[.]?$/,'.'):'지금은 쓸 수 없습니다.'
}
let offTimer=0
function offNote(text){
  let el=$('offNote');if(!el){el=document.createElement('p');el.id='offNote';el.setAttribute('role','status')}
  // Inside an open dialog or the full-screen pitch it has to live there, or it would lie underneath.
  const host=[...document.querySelectorAll('dialog[open]')].at(-1)||(document.documentElement.classList.contains('full')?$('field'):document.body);if(el.parentNode!==host)host.append(el)
  el.textContent=text;el.hidden=false;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(offTimer);offTimer=setTimeout(()=>el.hidden=true,2600)
}
// A disabled button swallows its tap, so style.css lets the tap through and this looks for the button under it.
// The finger is followed itself, because iPhones send no click to something that is not a button.
const under=(el,x,y)=>{const r=el.getBoundingClientRect();return r.width>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
function offAt(e){
  if(!e.target.querySelectorAll)return null
  return [...e.target.querySelectorAll('button:disabled')].find(b=>{if(!under(b,e.clientX,e.clientY))return false;for(let q=b.parentElement;q&&q!==e.target;q=q.parentElement)if(!under(q,e.clientX,e.clientY)&&getComputedStyle(q).overflow!=='visible')return false;return true})
}
let press=null
addEventListener('pointerdown',e=>{const b=offAt(e);press=b&&{b,x:e.clientX,y:e.clientY}},true)
addEventListener('pointerup',e=>{if(!press||Math.hypot(e.clientX-press.x,e.clientY-press.y)>10||offAt(e)!==press.b)return press=null;const text=whyOff(press.b);if(text)offNote(text)},true)
// What lies behind the button must not take the tap for its own.
addEventListener('click',e=>{if(e.clientX+e.clientY&&offAt(e)){e.preventDefault();e.stopImmediatePropagation()}},true)
/* ---------- a step that cannot be taken back ---------- */
function askFirst({title,text,yes,no='취소'}){
  const el=document.createElement('dialog');el.className='askFirst';el.setAttribute('aria-labelledby','askFirstTitle')
  el.innerHTML='<h2 id="askFirstTitle">'+title+'</h2><p>'+text+'</p><div'+(no?'':' class="one"')+'>'+(no?'<button class="second" value="">'+no+'</button>':'')+'<button class="primary" value="yes">'+yes+'</button></div>';document.body.append(el)
  return new Promise(done=>{let ok=false;el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ok=b.value==='yes';el.close()});el.onclick=e=>{if(e.target===el)el.close()};el.onclose=()=>{el.remove();done(ok)};el.showModal();el.querySelector('button').focus()})
}
/* ---------- from page to page ---------- */
let turnTimer=0
function turnPage(box){box.classList.remove('turning');void box.offsetWidth;box.classList.add('turning');clearTimeout(turnTimer);turnTimer=setTimeout(()=>box.classList.remove('turning'),220)}
/* ---------- saved ----------
   The career is written down after every step. A small mark says so at the top of the page and goes away by itself; when the browser refuses, it says that instead. */
let savedTimer=0,savedWait=0
function savedMark(ok=true){
  if(typeof view==='undefined'||view!=='career'||typeof document.createElement!=='function')return
  // Several notes in one breath are one message.
  clearTimeout(savedWait);savedWait=setTimeout(()=>{
    let el=$('savedMark');if(!el){el=document.createElement('p');el.id='savedMark';el.setAttribute('role','status');document.body.append(el)}
    el.className=ok?'':'no';el.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(ok?'m3.5 8.5 3 3 6-7':'M8 3.500v5.500M8 12v.2')+'"/></svg>'+(ok?'자동 저장됨':'저장하지 못했습니다')
    void el.offsetWidth;el.classList.add('on');clearTimeout(savedTimer);savedTimer=setTimeout(()=>el.classList.remove('on'),ok?1500:3500)
  },260)
}
/* ---------- from player to player ----------
   On a player's page a swipe to the side turns to the next one, in the order of the squad list he came from. The two arrows at the top do the same. */
let flipOrder=[]
const flipList=()=>flipOrder.length?flipOrder:MEMBERS.map(p=>({id:p.id,ca:careerPlayer(career,p.name).ca})).sort((a,b)=>b.ca-a.ca).map(x=>x.id)
// Round and round: after the last comes the first.
function flipTo(id,by){const l=flipList(),i=l.indexOf(+id);return l[((i<0?by>0?-1:0:i)+by+l.length)%l.length]}
const flipKeys=id=>{const l=flipList(),i=l.indexOf(+id),key=(by,d)=>{const n=P[flipTo(id,by)].name;return '<button data-flip="'+by+'" aria-label="'+(by<0?'이전':'다음')+' 선수 '+n+'"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="'+d+'"/></svg></button>'};return '<div class="flipKeys" role="group" aria-label="다른 선수 보기">'+key(-1,'M8 2 2 8l6 6')+'<span>'+(i<0?'':i+1+' / '+l.length)+'</span>'+key(1,'m2 2 6 6-6 6')+'</div>'}
function flipPage(by,from=0){
  const box=$('career'),id=location.hash.split('-')[1],to=flipTo(id,by),y=pageY();if(to===+id)return
  // The list he goes back to shows the player he looked at last.
  if(trail[spot-1]?.hash==='team')trail[spot-1].press=['#member-'+to,0]
  addEventListener('hashchange',()=>{toY(y);if(!calm.matches)[...box.children].forEach(e=>{if(!e.matches('.pillbar,.topline'))e.animate([{translate:by*56+'px 0',opacity:0},{translate:'0 0',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'})})},{once:true})
  flipTab=trail[spot]?.tab||null;swapTo('member-'+to)
}
addEventListener('click',e=>{const b=e.target.closest?.('[data-flip]');if(b)flipPage(+b.dataset.flip)})
let flip=null
const flipParts=()=>[...$('career').children].filter(e=>!e.matches('.pillbar,.topline')),flipBack=()=>{flipParts().forEach(e=>{const at=e.style.translate;e.style.translate='';if(at&&!calm.matches)e.animate([{translate:at},{translate:'0 0'}],{duration:180,easing:'ease-out'})})}
addEventListener('touchstart',e=>{
  const t=e.touches[0];flip=null
  // The outer edge belongs to the phone's own way back.
  if(e.touches.length>1||document.documentElement.dataset.page!=='member'||view!=='career'||!$('career').contains(e.target)||e.target.closest('.pillbar,.topline,input')||t.clientX<24||t.clientX>innerWidth-24)return
  flip={x:t.clientX,y:t.clientY,at:e.timeStamp,dx:0,on:false}
},{passive:true})
addEventListener('touchmove',e=>{
  if(!flip)return;const t=e.touches[0],dx=t.clientX-flip.x,dy=t.clientY-flip.y
  if(!flip.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){flip=null;return}if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.5)return;flip.on=true}
  flip.dx=dx;if(e.cancelable)e.preventDefault();flipParts().forEach(p=>p.style.translate=Math.round(dx*.7)+'px 0')
},{passive:false})
const flipEnd=e=>{
  if(!flip)return;const {on,dx,at}=flip;flip=null;if(!on)return
  if(e.type==='touchend'&&(Math.abs(dx)>70||Math.abs(dx)>30&&Math.abs(dx)/(e.timeStamp-at)>.45))flipPage(dx<0?1:-1);else flipBack()
}
addEventListener('touchend',flipEnd);addEventListener('touchcancel',flipEnd)
/* ---------- a word about the new stars ----------
   Once per device, for a fortnight, and only for people who have played before: a newcomer has nothing to compare with. */
const STARWORD='stars-1228',STARWORD_END=Date.UTC(2027,0,11)
function starNotice(now=Date.now()){
  // The notice on the first screen says it too: one of them is enough.
  if(typeof gmSeen==='function'&&!gmSeen())return
  try{
    if(localStorage.getItem('jfc-notice')===STARWORD)return
    const played=Object.keys(localStorage).some(q=>q.startsWith('jfc')),seen=()=>{try{localStorage.setItem('jfc-notice',STARWORD)}catch{}}
    // Read is when it was closed: the page may start afresh under it while an update settles in.
    if(played&&now<STARWORD_END)askFirst({title:'별 기준이 바뀌었습니다',text:'선수 능력을 보여 주는 별의 기준을 새로 맞췄습니다. 별이 줄어 보여도 선수들의 어빌리티는 변경 없이 그대로입니다.',yes:'확인',no:''}).then(seen);else seen()
  }catch{}
}
