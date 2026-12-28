/* 대결 on the page: the room, the picking of sides, and the match two managers share. What the two devices tell each other is in versus.js, the line itself in wire.js. */
const VS_BUILD=(document.querySelector('script[src*="engine.js"]')?.src.split('v=')[1]||'')+'.'+VS.ver
let vsWire,vsHall=[],vsR=null,vsKeep=null,vsSay='',vsFilter='전체',vsDrawn='',vsKind=''
// Shown only where there is a line to be had.
const vsCan=()=>!!liveAt()||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||!!window.claude?.use
const vsDoor=()=>{$('modeVs').hidden=!vsCan()||vsWire===false&&!liveAt()}
vsDoor();for(const t of [800,3000,9000])setTimeout(vsDoor,t)
const vsName=()=>{try{return vsClean(localStorage.getItem('jfc-vs-name')||career?.name||'')}catch{return ''}}
/* ---------- the room ---------- */
async function vsConnect(){
  if(vsWire!==undefined)return vsWire;vsWire=null;const w=await openWire().catch(()=>null);vsWire=w||false
  if(w)w.hear(l=>{vsHall=l.filter(p=>p.d?.open?.code).map(p=>({code:String(p.d.open.code).slice(0,4),n:vsClean(p.d.open.n)||'감독',full:!!p.d.open.full}));vsRedraw()},()=>{vsWire=false;vsRedraw()})
  vsRedraw();return vsWire
}
const vsTell=()=>{if(!vsR)return;const {line,me}=vsR;line.set({v:VS_BUILD,id:me.id,role:me.role,n:me.n,gm:me.gm,st:me.st||null,set:me.set||null,seed:me.seed||null,with:me.with||null,pk:me.pk,b:Math.floor(Date.now()/1000)%1000,away:document.hidden||null,c:me.said?.length?me.said:null,p:vs?vs.step.say():null})}
async function vsEnter(role,code){
  const n=vsName();if(!n){vsSay='감독 이름을 먼저 적어 주세요.';return vsRedraw()}
  const w=vsWire;if(!w)return;let line;try{line=await w.join(code)}catch(e){vsSay='방에 들어가지 못했습니다. 잠시 뒤에 다시 눌러 주세요.';return vsRedraw()}
  vsSay='';vsR={line,code,at:Date.now(),mate:null,heard:0,me:{id:vsCode()+vsCode(),role,n,gm:0,pk:[],...(role==='h'?{st:'wait',set:{len:10,pace:1.5,pick:'turn',place:'out'}}:{})}}
  line.hear(vsHear,()=>{vsSay='방 연결이 끊겼습니다.';vsQuit()});vsTell();vsOpen();vsRedraw()
}
// Everybody in the hall sees which rooms are waiting for somebody.
const vsOpen=()=>vsWire&&vsWire.set({open:vsR?.me.role==='h'?{code:vsR.code,n:vsR.me.n,full:!!vsR.mate}:null})
function vsHear(list){
  const R=vsR;if(!R)return;const host=R.me.role==='h',l=list.filter(p=>p.d?.id&&p.d.role===(host?'g':'h')),p=host?l.find(p=>p.d.id===R.me.with)||(vs?null:l[0]):l[0]
  if(!p){if(!host&&!R.mate)return;if(R.mate&&!R.gone){R.gone=Date.now();vsRedraw()}return}
  const d=p.d,was=R.mate;if(d!==R.raw){R.raw=d;R.heard=Date.now()}R.gone=0;R.mate={...d,n:vsClean(d.n)||'상대'};vsListen(d)
  if(host&&R.me.with!==d.id&&!vs){R.me.with=d.id;vsOpen();vsTell()}
  if(!host&&!vs){
    // The one who opened the room decides how it is played and when it starts.
    if(d.gm!==R.me.gm){R.me.gm=d.gm;R.me.pk=[];R.turnAt=0;vsTell()}
  }
  if(vs&&d.gm===R.me.gm&&d.p){try{vs.step.hear(d.p)}catch(e){console.warn('versus',e)}vsCheck()}
  if(!vs)vsFlow();if(!was||JSON.stringify([was.pk,was.set,was.st,was.gm,was.with])!==JSON.stringify([d.pk,d.set,d.st,d.gm,d.with]))vsRedraw()
}
const vsHost=()=>vsR.me.role==='h'?vsR.me:vsR.mate,vsMySide=()=>vsR.me.role==='h'?0:1
const vsMen=()=>P.filter(p=>p.on)
function vsState(){
  const h=vsHost(),R=vsR;if(!h||h.st!=='draft'||!R.mate||R.mate.gm!==R.me.gm&&R.me.role==='h'&&h.set.pick==='turn')return null
  const first=vsFirst(h.seed);if(h.set.pick==='auto'){const l=vsDeal(vsMen(),first);return {got:l,done:true,i:2*VS.size,side:-1}}
  const lists=[0,1].map(s=>{const l=(s===vsMySide()?R.me.pk:R.mate.gm===R.me.gm?R.mate.pk:[])||[];return Array.isArray(l)?l.filter(id=>vsMen().some(p=>p.id===id)):[]});return vsDraft(first,lists)
}
// Whatever has been said on both sides, this is what follows from it.
function vsFlow(){
  const R=vsR,S=R&&vsState();if(!S)return
  if(S.done){if(!vs&&!R.starting){R.starting=setTimeout(()=>{R.starting=0;if(vsR===R&&!vs)vsBegin(S.got)},900);vsRedraw()}return}
  if(R.turnI!==S.i){R.turnI=S.i;R.turnAt=Date.now();vsRedraw()}
}
function vsPickMan(id){
  const S=vsState();if(!S||S.side!==vsMySide()||S.got.flat().includes(id))return;vsR.me.pk=[...S.got[vsMySide()],id];vsTell();vsFlow();vsRedraw()
}
function vsStart(){const m=vsR.me;m.seed=vsCode()+vsCode()+Date.now().toString(36);m.gm++;m.pk=[];m.st='draft';m.set={...m.set,sky:drawSky({}),men:vsMen().length};vsR.turnI=-1;vsTell();vsFlow();vsRedraw()}
function vsQuit(){
  const R=vsR;if(!R)return;clearTimeout(R.starting);R.line.leave();vsR=null;vsTalkDraw();vsOpen();if(vs)vsBack();vsRedraw()
}
/* ---------- the pages of the room ---------- */
const vsRedraw=()=>{if(view==='career'&&location.hash.slice(1)==='versus')versusPage($('career'))}
function versusPage(box){
  // A form that is being filled in is left alone.
  const typing=document.activeElement?.closest?.('#vsName,#vsCode'),R=vsR
  if(vsWire===undefined)vsConnect()
  const top='<div class="topline">'+(R?'<a class="back" href="#home" data-vsquit><span>방 나가기</span></a>'+vsTalkKey():back('home','처음으로',true))+'</div>'
  let html
  if(tie&&k>0&&k<TOTAL)html=top+'<h1 class="large">대결</h1>'+card('','<p>커리어 경기가 진행 중입니다. 그 경기를 끝내고 다시 와 주세요.</p>')+'<div class="foot"><a class="primary" href="#match">경기로 돌아가기</a></div>'
  else if(!R)html=vsLobby(top)
  else{const S=vsState();html=S?vsDraftHtml(top,S):vsRoomHtml(top)}
  if(vsDrawn===html&&box.firstChild)return;if(typing&&!R&&vsDrawn)return
  const kind=R?html.includes('vsTurn')?'draft':'room':'lobby',y=kind===vsKind?pageY():0;vsKind=kind;vsDrawn=html;const strip=box.querySelector('.vsPool')?.scrollTop||0;box.innerHTML=html;toY(y);const pool=box.querySelector('.vsPool');if(pool)pool.scrollTop=strip;vsClock()
}
function vsLobby(top){
  const ok=!!vsWire,rooms=vsHall.filter(r=>!r.full)
  return top+'<h1 class="large">대결</h1><p class="lead">다른 기기의 감독과 실시간으로 붙습니다. 할라피뇨 선수를 번갈아 뽑아 두 팀으로 나눕니다.</p>'
    +'<label class="nameField" for="vsName"><span>감독 이름</span><input id="vsName" maxlength="6" autocomplete="off" enterkeyhint="done" placeholder="6자까지" value="'+esc(vsName())+'"></label>'
    +(vsSay?'<p class="fieldNote" role="alert">'+vsSay+'</p>':'')
    +(vsWire===false?card('','<p>'+(liveAt()?'연결하지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.':'이 화면에서는 다른 기기와 연결할 수 없습니다.')+'</p>'+(liveAt()?'<button class="second" id="vsAgain">다시 연결</button>':'')):'')
    +card('열린 방',rooms.length?'<ul class="vsRooms">'+rooms.map(r=>'<li><button data-vsjoin="'+esc(r.code)+'"><b>'+esc(r.n)+' 감독의 방</b><span>코드 '+esc(r.code)+'</span><em>들어가기</em></button></li>').join('')+'</ul>':'<p class="under0">'+(ok?'지금은 열린 방이 없습니다. 방을 만들고 상대에게 알려 주세요.':vsWire===false?'':'연결하는 중입니다.')+'</p>')
    +card('코드로 들어가기','<div class="vsCodeRow"><input id="vsCode" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="방 코드 4자리" aria-label="방 코드"><button class="second" id="vsJoin"'+(ok?'':' disabled')+'>들어가기</button></div>')
    +'<div class="foot"><button class="primary" id="vsMake"'+(ok?'':' disabled')+'>방 만들기</button></div>'
}
const VS_SET=[['len','경기 시간',[[5,'전후반 5분'],[10,'10분'],[15,'15분']]],['pace','속도',[[1,'1×'],[1.5,'1.5×'],[2,'2×']]],['pick','팀 나누기',[['turn','번갈아 뽑기'],['auto','자동 배분']]],['place','경기장',[['out','야외'],['in','실내']]]]
const vsRealTime=s=>{const m=Math.round(2*s.len*TICKS*.025/s.pace*1.35/60);return '실제로는 약 '+Math.max(1,m)+'분 걸립니다.'}
const vsSeat=(name,role,on)=>'<div class="vsSeat'+(on?'':' empty')+'"><img src="'+(role?'red.svg':'green.svg')+'" alt="" width="44" height="44"><b>'+(on?esc(name):'기다리는 중')+'</b><small>'+(role?'레드':'그린')+'</small></div>'
function vsRoomHtml(top){
  const {me,mate,code,gone}=vsR,host=me.role==='h',h=vsHost(),set=h?.set,full=!host&&mate&&mate.with&&mate.with!==me.id,old=mate&&mate.v!==VS_BUILD,names=host?[me.n,mate?.n]:[mate?.n,me.n]
  const say=full?'이미 다른 감독이 들어간 방입니다.':old?'두 기기의 게임 버전이 다릅니다. 양쪽 모두 새로 고침해 주세요.':gone?'상대가 방에서 나갔습니다.':!mate?host?'상대가 들어오기를 기다립니다. 코드를 알려 주세요.':Date.now()-vsR.at>6000?'이 코드로 열린 방이 없습니다.':'방을 찾는 중입니다.':host?'준비되면 시작하세요.':esc(mate.n)+' 감독이 시작하기를 기다립니다.'
  return top+'<h1 class="large">대결 방</h1><p class="vsBig" aria-label="방 코드 '+esc(code)+'">'+esc(code)+'</p><div class="vsSeats">'+vsSeat(names[0],0,host||!!mate)+'<i>대</i>'+vsSeat(names[1],1,!host||!!mate&&!gone)+'</div><p class="under vsSay" role="status">'+say+'</p>'
    +(set?card('경기 설정',VS_SET.map(([key,t,l])=>'<div class="order"><p><b>'+t+'</b></p><div class="seg wide" role="group" aria-label="'+t+'">'+l.map(([v,x])=>'<button data-vsset="'+key+'" data-v="'+v+'" aria-pressed="'+(set[key]===v)+'"'+(host?'':' disabled')+'>'+x+'</button>').join('')+'</div></div>').join('')+'<p class="hint">'+vsRealTime(set)+(host?'':' 설정은 방을 만든 감독이 정합니다.')+'</p>'):'')
    +(host?'<div class="foot"><button class="primary" id="vsGoDraft"'+(mate&&!gone&&!old?'':' disabled')+'>'+(set.pick==='auto'?'팀 나누고 시작':'선수 뽑기 시작')+'</button></div>':'')
}
const vsCardMan=(p,cls,off)=>'<button class="vsMan'+cls+'" data-vsman="'+p.id+'"'+(off?' disabled':'')+'>'+photo(p)+'<span><b>'+p.name+posTag(p.pos)+'</b><small><em>'+sheetLevel(p.ca)+'</em>'+strongest(p.at,1)+'</small></span></button>'
function vsDraftHtml(top,S){
  const {me,mate,gone}=vsR,mine=vsMySide(),myTurn=S.side===mine,names=vsMySide()?[mate.n,me.n]:[me.n,mate.n],taken=S.got.flat(),pool=vsMen().filter(p=>!taken.includes(p.id)&&(vsFilter==='전체'||p.pos===vsFilter)).sort((a,b)=>b.ca-a.ca||a.id-b.id),by=id=>PLAYERS.find(p=>p.id===id)
  const n={수비:0,미드:0,공격:0};S.got[mine].forEach(id=>n[by(id).pos]++)
  const side=s=>'<section class="vsTeam s'+s+(S.side===s?' on':'')+'"><header><i class="dot s'+s+'"></i><b>'+esc(names[s])+'</b><small>'+S.got[s].length+' / '+VS.size+'</small></header><ul>'+Array.from({length:VS.size},(_,i)=>{const p=by(S.got[s][i]);return p?'<li>'+photo(p)+'<span>'+p.name+'</span></li>':'<li class="none"></li>'}).join('')+'</ul></section>'
  return top+'<div class="vsTurn'+(S.done?' done':myTurn?' mine':'')+'" role="status"><b>'+(S.done?'뽑기가 끝났습니다. 경기장으로 갑니다.':myTurn?(S.again?'한 명 더 뽑으세요':'내 차례입니다'):esc(names[S.side])+' 감독이 고르는 중')+'</b>'+(S.done?'':'<i id="vsLeft"></i>')+'</div>'+(gone?'<p class="fieldNote">상대 연결이 끊겼습니다. 돌아오기를 기다립니다.</p>':'')
    +'<div class="vsTeams">'+side(0)+side(1)+'</div>'
    +(S.done?'':'<div class="vsTools"><div class="seg" role="group" aria-label="포지션">'+['전체','수비','미드','공격'].map(x=>'<button data-vspos="'+x+'" aria-pressed="'+(x===vsFilter)+'">'+x+'</button>').join('')+'</div><p class="hint">내 팀 수비 '+n.수비+', 미드 '+n.미드+', 공격 '+n.공격+'. 시간이 지나면 남은 선수 중에서 자동으로 뽑습니다.</p></div><div class="vsPool">'+pool.map(p=>vsCardMan(p,'',!myTurn)).join('')+'</div>')
}
// The seconds left run on their own, so that the page need not be drawn again for them.
function vsClock(){
  const S=vsR&&!vs&&vsState(),el=$('vsLeft');if(!S||S.done)return;const left=Math.max(0,VS.turn-(Date.now()-vsR.turnAt)/1000)
  if(el)el.textContent=Math.ceil(left)+'초'
  if(left<=0&&S.side===vsMySide()&&!vsR.gone){const men=vsMen(),best=vsBest(men.filter(p=>!S.got.flat().includes(p.id)),S.got[vsMySide()].map(id=>PLAYERS.find(p=>p.id===id)));vsPickMan(best.id)}
}
$('career').addEventListener('click',e=>{
  if(location.hash.slice(1)!=='versus')return;const b=e.target.closest('button,a');if(!b||b.disabled)return;const d=b.dataset
  if(d.vsact==='talk')return vsTalkOpen(true)
  if('vsquit' in d){e.preventDefault();if(vsR?.mate)askFirst({title:'방에서 나갈까요?',text:'나가면 상대는 새 상대를 기다리게 됩니다.',yes:'나가기'}).then(ok=>{if(ok)vsQuit()});else vsQuit()}
  else if(b.id==='vsAgain'){vsWire=undefined;vsRedraw()}
  else if(b.id==='vsMake'){let c;do c=vsCode();while(vsHall.some(r=>r.code===c));vsEnter('h',c)}else if(d.vsjoin)vsEnter('g',d.vsjoin)
  else if(b.id==='vsJoin'){const c=$('vsCode').value.trim();if(/^\d{4}$/.test(c))vsEnter('g',c);else{vsSay='방 코드는 숫자 4자리입니다.';vsDrawn='';document.activeElement?.blur();vsRedraw()}}
  else if(d.vsset){const v=isNaN(d.v)?d.v:+d.v;vsR.me.set={...vsR.me.set,[d.vsset]:v};vsTell();vsRedraw()}
  else if(b.id==='vsGoDraft')vsStart();else if(d.vspos){vsFilter=d.vspos;vsRedraw()}else if(d.vsman)vsPickMan(+d.vsman)
})
$('career').addEventListener('input',e=>{if(e.target.id==='vsName'){const v=vsClean(e.target.value);try{localStorage.setItem('jfc-vs-name',v)}catch{}if(v&&vsSay)vsSay=''}})
$('career').addEventListener('keydown',e=>{if(e.key==='Enter'&&/^vs(Name|Code)$/.test(e.target.id)){if(e.target.id==='vsCode')$('vsJoin').click();else e.target.blur()}})
/* ---------- the match ---------- */
function vsBegin(got){
  leaveTie();const h=vsHost(),set=h.set,side=vsMySide(),names=side?[vsR.mate.n,vsR.me.n]:[vsR.me.n,vsR.mate.n]
  vsKeep??={teams,plans:plans.map(vsPlain),aiCoral,half:halfMinutes,venue,speed,sky:skyNow,cam:null}
  vs={side,step:newStep(side),seed:h.seed,fate:sameDice(h.seed+'fate'),plans:[0,1].map(()=>vsPack({shape:0,style:0,pattern:'auto',defence:'man'})),sent:null,want:null,outs:[0,0],rest:'',locked:false,until:0,doing:false,tried:0,stall:0,names}
  running=false;k=0;steps=0;desk=side;aiCoral=false;halfMinutes=Math.max(3,Math.min(30,+set.len||10));plans.forEach((p,s)=>Object.assign(p,{shape:0,style:0,pattern:'auto',defence:'man',orders:{},men:{},posts:{}}))
  if(PARTS[set.sky?.part]&&SKIES[set.sky?.look])skyNow=set.sky;setVenue(set.place,false);setSpeed([1,1.5,2].includes(set.pace)?set.pace:1,false);if(stage)stage.gate=[0,3,casualMood()]
  const five=(ids,s)=>orderTeam(ids.map(id=>PLAYERS.find(p=>p.id===id)),s);teams=got.map(five)
  vsDress(names.map(n=>n+' 팀'),names);document.documentElement.classList.add('vsOn');start();sim.vs=1;vs.step.t=steps;vsHalt('kick');location.hash='match';setTab('subs');render();vsTell()
}
function vsDress(a,b){dress(a,b,'red.svg','')}
// What comes from the other device is looked at before it is used. A value this game does not know leaves everything as it was.
const VS_KNOWN={shape:v=>!!FORMATIONS[v],style:v=>!!STYLES[v],pattern:v=>PATTERNS.some(p=>p[0]===v),defence:v=>DEFENCES.some(d=>d[0]===v),orders:v=>!!v&&typeof v==='object',men:v=>!!v&&typeof v==='object',posts:v=>!!v&&typeof v==='object'}
const vsTake=(p,a)=>{for(const key in VS_KNOWN)if(a?.[key]!==undefined&&VS_KNOWN[key](a[key]))p[key]=vsPlain(a[key]);return p}
// The same sums, the same dice, the plans both have agreed on.
function vsSim(){
  const V=vs,at=s=>V.plans[s];return matchEngine(teams,s=>FORMATIONS[at(s).shape].roles,s=>at(s).style,comment,sameDice(V.seed+'ball'),s=>at(s).pattern,SAME.sqrt(10/halfMinutes),()=>CELEBRATIONS[Math.floor(V.fate()*CELEBRATIONS.length)],SHORT,s=>at(s).defence,s=>powers[s],s=>at(s).orders,()=>slick,SAME)
}
const vsMay=()=>vs.step.may(steps)
// Behind the other one: a little faster until both are level again.
const vsPace=()=>{const late=vs.step.peer-steps;return late>24?1+Math.min(5,(late-24)/60):1}
/* What a manager wants during play is an order for both devices. True: it has been taken care of, and will happen in a moment. */
function vsAsk(what,s,...rest){
  if(!vs||vs.doing)return false
  if(s!==vs.side)return true
  if(!running){note(k?'경기가 다시 시작되면 할 수 있습니다.':'킥오프한 뒤에 할 수 있습니다.');return true}
  if(what==='t'&&!vsCanStop())return true
  vs.step.order(steps,[what,...rest]);vsTell();note({q:'교체를 지시했습니다. 공이 나가면 바꿉니다.',r:'교체를 취소했습니다.',x:'자리를 바꾸라고 했습니다.',w:rest[0]?'골키퍼를 올립니다.':'골키퍼를 내립니다.',s:'외쳤습니다.',t:'작전 타임을 신청했습니다. 공이 나가면 멈춥니다.'}[what]);picked=null;return true
}
const vsCanStop=()=>running&&vs.want===null&&vs.outs[vs.side]<=clock2.part
function vsDo(s,c){
  const [what,a,b]=c,t=teams[s],man=id=>t.find(p=>p.id===id);vs.doing=true
  try{
    if(what==='p'&&a&&typeof a==='object'){const p=vs.plans[s],was=p.shape;vsTake(p,a);giveCards();if(s!==vs.side){Object.assign(plans[s],vsPlain(p));if(p.shape!==was)log(SHORT[s]+' · 대형을 '+FORMATIONS[p.shape].name+'로 바꿨습니다','plan',s);render()}}
    else if(what==='q'){const o=man(a),i=man(b);if(o&&i&&t.indexOf(o)<5&&t.indexOf(i)>4&&i.card!==2)queueSub(s,o,i)}
    else if(what==='r')recall(s)
    else if(what==='x'){const i=t.indexOf(man(a)),j=t.indexOf(man(b));if(i>=0&&j>=0&&i<5&&j<5&&i!==j){[t[i],t[j]]=[t[j],t[i]];giveCards();log(TEAM[s]+' 자리 변경, '+t[j].name+' ↔ '+t[i].name);render()}}
    else if(what==='w')setPower(s,!!a)
    else if(what==='s'){const one=man(b);shout(s,a,one&&t.indexOf(one)<5?[one]:undefined);render()}
    else if(what==='t'&&vs.want===null&&vs.outs[s]<=clock2.part){vs.want=s;log(TEAM[s]+' 벤치가 작전 타임을 신청했습니다','ruled',s)}
  }finally{vs.doing=false}
}
// Before every tick: whatever counts from now on, for both sides alike. False: the match has just been stopped.
function vsBefore(){
  for(const [s,c] of vs.step.due(steps))vsDo(s,c)
  if(vs.want!==null&&sim.touch&&!sim.subbing&&!sim.party&&!sim.hurry){const s=vs.want;vs.want=null;vs.outs[s]=clock2.part+1;running=false;log('작전 타임, '+TEAM[s],'ruled',s);vsHalt('out');render();return false}
  return true
}
function vsAfter(){vs.step.t=steps;if(steps%VS.gap===0)vs.step.count(steps,vsSum(sim))}
// Both stand still at the same tick, until both managers are ready.
function vsHalt(why){const V=vs;V.rest=why;V.locked=false;V.step.t=steps;V.step.stop();V.until=Date.now()+1000*{kick:VS.ready,half:VS.half,out:VS.out}[why];desk=V.side;vsTell()}
function vsPlay(){
  if(k>0&&k===TOTAL)return vsEnd()
  if(!vs.rest||vs.locked)return
  vs.locked=true;picked=null;vs.step.hand({plan:vsPack(plans[vs.side]),men:teams[vs.side].map(p=>p.id)});if($('duty').open)$('duty').close();vsTell();render();vsCheck()
}
function vsCheck(){if(vs?.rest&&vs.step.both())vsGo()}
function vsGo(){
  const V=vs,papers=V.step.go(),why=V.rest
  papers.forEach((p,s)=>{
    vsTake(V.plans[s],p?.plan);const now=teams[s],men=Array.isArray(p?.men)?p.men.map(id=>now.find(x=>x.id===id)).filter(Boolean):[];if(men.length===now.length&&new Set(men).size===now.length)teams[s]=men
    Object.assign(plans[s],{posts:{},...vsPlain(V.plans[s])})})
  if(why==='half')V.want=null;V.sent=vsPack(plans[V.side]);V.rest='';V.locked=false;V.stall=0;waiting=[];picked=lastSwap=null;giveCards()
  if(why==='kick'){sim=newSim();before=place();resetSpells([0,1].map(styleOf));render();setTab('game');lineup();clearTimeout(introTimer);introTimer=setTimeout(()=>$('lineup').close(),4500)}
  else if(why==='half'){run();setTab('game')}
  else{log('경기를 다시 시작합니다');replay=null;running=true;clockAt=performance.now();setTab('game');render()}
  vsTell()
}
/* ---------- what is said about it ---------- */
const vsLeft=()=>Math.max(0,Math.ceil((vs.until-Date.now())/1000))
const vsWord=()=>k>0&&k===TOTAL?'대결 방으로':vs.rest?vs.locked?'상대 기다리는 중':'준비 완료':'경기 중'
const vsSmall=()=>vs.locked?'나는 준비 완료':vs.rest==='half'?'하프타임':vs.rest==='out'?'작전 타임':'선발과 전술을 정했다면'
// The other bench keeps its instructions to itself.
const vsFoe=()=>'<div class="court2">'+orderArt({...planNow(1-vs.side),orders:{}},'shape',null)+'</div><div class="order"><p><b>'+esc(vs.names[1-vs.side])+' 감독</b><span>상대의 지침은 볼 수 없습니다. 대형은 바뀌면 여기에 나옵니다.</span></p></div>'
// Sideways there is no bar, so the clock in the corner tells it.
const vsHud=()=>k===TOTAL?'':vs.rest?vs.locked?'상대 기다리는 중':vsSmallest()+' '+vsLeft()+'초':vsR?.gone&&Date.now()-vsR.gone>2000?'상대 연결 끊김':vs.stall&&Date.now()-vs.stall>1200?'상대 신호 대기':''
const vsSmallest=()=>({kick:'경기 전',half:'하프타임',out:'작전 타임'})[vs.rest]
function vsBar(){
  const el=$('vsBar');if(!el)return;el.hidden=!vs;$('vsTime').hidden=!vs||!vsCanStop();if(!vs)return
  const V=vs,L=V.step,foe=esc(V.names[1-V.side]),ready=L.theirs?.n===L.phase,quiet=vsR.gone?Date.now()-vsR.gone:0,lost=quiet>2000,away=vsR.mate.away,over=k>0&&k===TOTAL
  const off=!vsR.line.on(),text=L.odd?'두 기기의 경기가 어긋났습니다. 나가서 다시 시작해 주세요.':over?'경기가 끝났습니다.':off?'내 인터넷 연결이 끊겼습니다. 다시 연결하는 중입니다.':lost?foe+' 감독의 연결이 끊겼습니다. '+(quiet>20000?'오래 걸리면 나가서 방을 새로 만들어 주세요.':'돌아오면 이어집니다.'):V.rest?(V.locked?foe+' 감독을 기다립니다.':ready?foe+' 감독은 준비를 마쳤습니다.':'선발과 전술을 정하세요.'):V.stall&&Date.now()-V.stall>1200?foe+(away?' 감독이 다른 화면을 보고 있습니다. 돌아오면 이어집니다.':' 감독의 신호를 기다립니다.'):V.want!==null?'공이 나가면 작전 타임입니다.':foe+' 감독과 대결 중'
  const html='<i class="'+(off||lost||L.odd?'bad':V.rest&&!ready?'wait':'')+'"></i><span>'+text+'</span>'+(V.rest&&!V.locked?'<b>'+vsLeft()+'초</b>':'')+vsTalkKey()+(!V.rest&&!over&&vsCanStop()?'<button data-vsact="stop">작전 타임</button>':'')+'<button data-vsact="leave">나가기</button>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html};{const b=$('vsSay2');b.hidden=!vsR?.mate;b.textContent='채팅'+(vsR?.unread?' '+vsR.unread:'')}
}
$('vsTime').onclick=()=>{openMore(false);vsAsk('t',vs?.side)}
$('vsBar').onclick=e=>{const a=e.target.closest('button')?.dataset.vsact;if(a==='stop')vsAsk('t',vs.side);else if(a==='talk')vsTalkOpen(true);else if(a==='leave')vsLeave()}
function vsLeave(){if(k>0&&k===TOTAL)return vsEnd();askFirst({title:'대결에서 나갈까요?',text:'경기는 여기서 끝나고 기록은 남지 않습니다.',yes:'나가기'}).then(ok=>{if(ok&&vs){vsQuit();location.hash='versus'}})}
// Links that lead away from a running match ask first.
function vsHold(next){if(!vs||next==='match')return false;if(k>0&&k===TOTAL){const there=location.hash==='#versus';vsEnd();return !there}swapTo('match');if(/^player/.test(next)){note('대결 중에는 선수 화면을 열 수 없습니다.');return true}setTimeout(vsLeave);return true}
function vsEnd(){vsBack();if(vsR){const m=vsR.me;if(m.role==='h'){m.st='wait';m.seed=null}m.pk=[];vsR.turnI=-1;vsTell()}location.hash='versus'}
// Everything on this device is put back as it was before.
function vsBack(){
  if(!vs)return;vs=null;running=false;k=0;document.documentElement.classList.remove('vsOn','vsRest');$('play').disabled=$('hudPlay').disabled=false;const K=vsKeep;vsKeep=null;$('vsBar').hidden=$('vsTime').hidden=$('vsSay2').hidden=true
  if($('lineup').open){introduced=false;$('lineup').close()}
  if(K){aiCoral=K.aiCoral;halfMinutes=K.half;skyNow=K.sky;teams=K.teams;K.plans.forEach((p,s)=>Object.assign(plans[s],p));setVenue(K.venue,false);setSpeed(K.speed,false)}
  desk=0;dress(['그린 FC','레드 FC'],['그린','레드'],'red.svg','');P.forEach(p=>freshen(p,drawCondition()));start()
}
function vsLook(){document.documentElement.classList.toggle('vsRest',!!vs.rest);$('play').disabled=$('hudPlay').disabled=vs.locked;vsBar()}
/* ---------- the beat ---------- */
// Five times a second: say how far we are, pass on what the manager has changed, and look at the clock.
let vsBeat=0,vsWas='',vsSeen=0
document.addEventListener('visibilitychange',()=>{if(vsR){vsTell();vsSeen=performance.now()}})
// A page nobody looks at draws nothing, but the other manager is still playing: the match goes on by the clock. News may come late there too, so it is fetched.
function vsDrift(){
  const now=performance.now(),gone=now-vsSeen;vsSeen=now;if(!document.hidden||!vs||!running||vs.rest)return
  let n=Math.min(160,gone/25*speed*vsPace());while(n-->=1&&running&&vsMay())tick();clockAt=now
}
setInterval(()=>{
  if(!vsR)return;const R=vsR;if(document.hidden)vsHear(R.line.look())
  if(!vs){vsClock();vsFlow();if(R.me.role==='g'&&!R.mate&&Date.now()-R.at>6000&&!R.told){R.told=1;vsRedraw()}if(++vsBeat%8===0)vsTell();return}
  const V=vs,L=V.step
  if(V.rest){if(!V.locked&&Date.now()>V.until)vsPlay();vsCheck()}
  else if(running){
    const now=vsPack(plans[V.side]),d=V.sent&&vsDiff(V.sent,now)
    if(d){if(V.pend===JSON.stringify(now)){L.order(steps,['p',vsPlain(d)]);V.sent=vsPlain(now);V.pend=''}else V.pend=JSON.stringify(now)}
    vsDrift()
    if(!vsMay())V.stall||=Date.now();else V.stall=0
  }
  const said=JSON.stringify(L.say());if(said!==vsWas||++vsBeat%5===0){vsWas=said;vsTell()}
  if(view==='match'){vsBar();if(V.rest)renderThumb()}
},200)
