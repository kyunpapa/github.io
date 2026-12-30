// Match screen: clock, coaching desk, commentary and 2D board.
const $=id=>document.getElementById(id),P=PLAYERS
// The document itself never moves, so the page cannot be pulled off its frame. The body is what scrolls.
const pageY=()=>document.body.scrollTop,toY=y=>{document.body.scrollTop=y}
const TEAM=['그린 FC','레드 FC'],SHORT=['그린','레드'],SHIRT=['#26462c','#910012'],TICKS=480 // engine steps per minute on the match clock
// HALF and TOTAL are where the halves really end: added time moves them back (added.js).
let halfMinutes=15,HALF=15*TICKS,TOTAL=2*HALF,clock2=newClock(15,TICKS)
const wind=()=>{clock2=newClock(halfMinutes,TICKS);HALF=clock2.mid;TOTAL=clock2.end},readClock=()=>{HALF=clock2.mid;TOTAL=clock2.end}
const FORMATIONS=[['2-2-1','수비 수비 미드 미드 공격','가장 고른 대형입니다. 앞뒤 간격이 일정합니다.'],['2-1-2','수비 수비 미드 공격 공격','공격수 둘이 골문 앞을 채웁니다. 가운데가 비기 쉽습니다.'],['1-2-2','수비 미드 미드 공격 공격','공격적인 대형입니다. 뒤에 한 명만 남아 역습에 약합니다.'],['1-3-1','수비 미드 미드 미드 공격','다이아몬드에 한 명을 더한 대형입니다. 양쪽 날개와 가운데에서 패스 길이 많이 나옵니다.'],['3-1-1','수비 수비 수비 미드 공격','뒤에 셋을 세워 단단하게 지킵니다. 앞은 둘이 해결합니다.'],['2-3-0','수비 수비 미드 미드 미드','공격수 없이 셋이 자리를 바꾸는 제로톱입니다. 로테이션과 잘 맞습니다.']].map(([name,roles,note])=>({name,roles:roles.split(' '),note}))
const STYLES=[['균형','하프라인 근처에서 압박을 시작하고 체력을 고르게 씁니다.'],['압박','상대 진영부터 따라붙고 사이드라인에서 두 명이 가둡니다. 체력이 빨리 줄어듭니다.'],['역습','물러서서 기다리다 공을 빼앗으면 두 명이 바로 침투합니다.'],['점유','짧은 패스로 공을 오래 지키고 확실할 때 슛합니다.']]
const PATTERNS=[['auto','자유','상황에 맞게 선수들이 고릅니다.'],['pivot','피보','전방 공격수가 등을 지고 받아 내주거나 돌아섭니다.'],['para','파라','측면에 준 선수가 수비 뒤로 뛰어 라인 패스를 받습니다.'],['rotate','로테이션','패스하거나 발바닥으로 넘겨주고 서로 자리를 바꿉니다. 체력이 조금 더 듭니다.'],['wing','측면 돌파','날개에서 제치고, 골라인에서 뒤로 내주는 컷백이나 파포스트로 깔아 차는 패스로 끝냅니다.'],['direct','다이렉트','앞으로 길게 빨리 보냅니다. 골키퍼도 길게 던집니다.']]
// How the four men off the ball defend.
const DEFENCES=[['man','대인','한 명씩 맡아 끝까지 따라붙습니다.'],['zone','지역','자기 구역을 지키며 들어온 선수를 맡습니다. 체력을 아끼지만 먼 거리 슛을 내줍니다.'],['mix','혼합','공 근처는 대인, 반대편은 지역으로 섭니다.']]
const plans=[0,1].map(()=>({shape:0,style:0,pattern:'auto',defence:'man',orders:{},men:{},posts:{}}))
let teams=[[],[]],sim,stage=null,desk=0,picked=null,lastSwap=null,aiCoral=false,foeBench=null
let k=0,half=false,running=false,speed=1.25,carry=0,clockAt=0,replay=null,reel=[],frames=[],before=null
let goals=[],armed=0
let waiting=[],shoutAt=[-99999,-99999],said=[null,null]
const ARROW='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.4V3M3.4 7.4 8 2.8l4.6 4.6"/></svg>'
const arrow=(p,cls='')=>'<span class="cond '+cls+'" data-cond="'+p.cond+'" role="img" aria-label="컨디션 '+CONDITIONS[p.cond].name+'">'+ARROW+'</span>'
let brokeAt=[-9999,-9999],told=[0,0]
let demo=null,steps=0,choices={},lastStyle=-1
let bannerUntil=0,flat=false,previewId=0,latest='',quietSince=0,view='match'
// The other side plays what its own bench has decided. Everything the engine asks goes through here.
const planOf=s=>s&&aiCoral&&foeBench?foeBench.plan:plans[s],slots=s=>FORMATIONS[planOf(s).shape].roles
const styleOf=s=>planOf(s).style,patternOf=s=>planOf(s).pattern,defenceOf=s=>planOf(s).defence||'man',ordersOn=s=>planOf(s).orders
const planNow=s=>({...planOf(s),defence:defenceOf(s),orders:ordersOn(s)||{}}),giveCards=()=>teams.forEach((t,s)=>handDuties(vs?vs.plans[s]:planOf(s),t))
const energyColor=e=>e<40?'#e5484d':e<65?'#e0a020':'var(--fill)'
const tokenColor=e=>e<40?'#ff7979':e<65?'#f2ca66':'#64d5a4'
const pct=x=>Math.round(x*100)+'%'
const mmss=ticks=>{const s=Math.floor(ticks/8);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},gameClock=()=>clock2.at(k)
const calm=matchMedia('(prefers-reduced-motion:reduce)')

/* ---------- commentary ---------- */
function log(text,kind='',side){
  const li=document.createElement('li'),time=document.createElement('small'),msg=document.createElement('span')
  time.textContent=gameClock();li.className=kind;msg.textContent=text
  if(side===0||side===1){
    // The team is shown by its colour, so the name does not repeat on every line.
    const dot=document.createElement('i'),team=SHORT[side];dot.className='dot s'+side;dot.setAttribute('role','img');dot.setAttribute('aria-label',team)
    msg.textContent=text.startsWith(team+' · ')?text.slice(team.length+3):text;msg.prepend(dot)
  }
  li.append(time,msg);$('log').prepend(li)
  if($('log').childElementCount>120)$('log').lastChild.remove()
  latest=text
}
function flash(text,ticks,goal){closeGoal();const el=$('flash');el.textContent=text;el.className=goal?'goal':'';el.hidden=false;bannerUntil=k+ticks;fitHud()}
const RESULT={goal:'골',wide:'골대 옆으로 벗어남',high:'크로스바 위로 벗어남',post:'골포스트',bar:'크로스바',save:'선방',block:'수비 차단'}
function showResult(r){
  const crossed=!['block','save'].includes(r.kind),x=Math.max(6,Math.min(120,63+r.z*r.d*16)),y=Math.max(6,55-r.y*16)
  const card=$('shot');card.hidden=false;card.innerHTML='<div><small></small><b></b></div>'+(crossed?'<svg viewBox="0 0 126 62" role="img" aria-label="슈터가 본 골문과 공의 위치"><path fill="none" stroke="currentColor" stroke-width="2.4" d="M32.6 56V19.8H93.4V56"/><path stroke="currentColor" opacity=".35" d="M0 56H126"/><circle cx="'+x+'" cy="'+y+'" r="4.2" fill="'+(r.kind==='goal'?'#910012':'#8d988f')+'" stroke="#fff"/></svg>':'')
  card.querySelector('small').textContent=gameClock()+' '+r.name;card.querySelector('b').textContent=r.off?(r.off==='bar'?'크로스바':'골대')+' 맞고 골':RESULT[r.kind]
  if(r.kind==='goal'){$('flash').hidden=true;bannerUntil=0}else flash(RESULT[r.kind],crossed?54:28)
}
const HURRY=['{p} 선수, 세레머니는 없습니다. 공부터 챙깁니다.','{p} 선수가 골망에서 공을 꺼내 들고 뜁니다. 웃음기가 없습니다.','{p} 선수가 공을 안고 전력 질주합니다. 상대 팀은 일부러 천천히 걷습니다.','좋아할 점수가 아닙니다. {p} 선수가 공을 들고 하프라인으로 뜁니다.']
function comment(msg,event,side){
  if(typeof hear==='function')hear(event,side,msg)
  if(event==='inoff')return
  if(['goal','miss','wood','catch','parry','block'].includes(event)&&sim.result?.at===sim.elapsed)showResult(sim.result)
  if(event==='goal'){
    for(const s of [0,1])teams[s].slice(0,5).forEach(p=>moveMood(p,s===side?.14:-.1*(1-HUDDLE_RULES.mend*Math.max(0,p.urge?.mend||0))));reel=frames.slice();reel.push(snapshot());goals.push({name:sim.result.name,side,at:gameClock()+(sim.result.pen==='pen'?' PK':''),k,empty:powers[1-side]&&!powers[side],off:sim.result.off})
    if(clock2.goal()){readClock();setTimeout(()=>{if(view==='match')log(pickOne(BOARD.goal),'aside')},900)}
    goalCard(goals.at(-1),side)
  }
  if(event==='goal'&&sim.stats[1-side].goals-sim.stats[side].goals>=2)setTimeout(()=>{if(view==='match'&&sim.hurry)log(pickOne(HURRY).replace('{p}',sim.hurry.p.name),'aside')},500)
  else if(event==='goal'&&(powers[0]||powers[1]))setTimeout(()=>{if(view==='match')log(powers[side]?'파워플레이가 통했습니다. 골키퍼가 제일 크게 소리 지릅니다.':'빈 골대에 들어갔습니다. 골키퍼는 하프라인에서 보고 있었습니다.','aside')},600)
  if(event==='turn'&&k){
    // A ball won because of the plan is worth saying out loud.
    const style=styleOf(side),up=sim.ball.x*sim.ends*(side?-1:1),who=msg.match(/· (\S+) /)?.[1]||''
    brokeAt[side]=steps
    if(style===1&&up>-1)msg=SHORT[side]+' · 압박 성공! '+who+', '+(up>8?'상대 골문 앞':'높은 곳')+'에서 탈취'
    else if(style===2)msg=SHORT[side]+' · '+who+' 탈취, 역습 출발'
  }
  if(event==='shot'&&styleOf(side)===2&&steps-brokeAt[side]<240)msg+=' 뺏은 지 '+((steps-brokeAt[side])/40).toFixed(1)+'초 만에'
  if(event==='goal'){
    const p=teams[side].find(p=>p.name===sim.result.name),help=msg.match(/도움 (.+)$/)?.[1]
    if(p)msg=SHORT[side]+' · '+nick(p)+' '+p.name+', '+(sim.result.off?(sim.result.off==='bar'?'크로스바':'골대')+' 맞고 들어갔습니다! 골!':'골!')+(help?' 도움 '+help:'')
    const kin=help&&typeof kinGoal==='function'&&(!tie||!side)?kinGoal(sim.result.name,help):'';if(kin)setTimeout(()=>{if(view==='match')log(kin,'aside')},800)
  }
  if(event==='foul')whistled(msg)
  if(event==='bench'){waiting=waiting.filter(w=>teams[w.s].indexOf(w.out)<5&&teams[w.s].indexOf(w.inn)>4);setTimeout(render)}
  if(event==='shot'&&k)flash(sim.flight?.name?sim.flight.name+' 슛!':'슛!',16)
  const key=['goal','miss','wood','catch','parry','block','shot','turn','skill','pattern','foul','slide','bench'].includes(event)
  // Down at the neighbourhood court a wild shot has to be fetched.
  if(event==='miss'&&homely()&&(vs?vs.fate():Math.random())<.5)lose(clock2.lost,'far'),setTimeout(()=>{if(running)log(pickOne(MISSES[venue]),'aside')},900)
  if(key||k-quietSince>70){log(msg.replace(/⚽ /,''),event==='goal'?'goal':'',side);quietSince=k}
}

/* ---------- the referee ---------- */
const WHISTLED={fk:'프리킥',pen:'페널티킥',ten:'10m 프리킥'},cardMark=c=>[...c].map(x=>'<i class="cardMark '+x+'"></i>').join('')
const COACHED={red:['한 명 적다. 2분만 버텨라. 내려서서 막는다.','괜찮다. 다섯이 여섯 몫 뛴다. 하체로 버텨라.'],pen:['키퍼 믿는다. 나머지는 튀어나온 공 봐라.'],five:['반칙 다섯 개다. 하나 더 하면 벽 없이 맞는다. 발 넣지 마라.'],smart:['잘 끊었다. 근데 두 번은 안 된다.','그 반칙은 인정한다. 다음엔 발로 막아라.']}
function whistled(){
  const w=sim.whistle;if(!w)return
  // us: the side that gave the foul away.
  const us=w.s,red=w.card.endsWith('r'),lines=[]
  announce(w);loseFoul(clock2.lost,w)
  if(red)for(const s of [0,1])teams[s].slice(0,5).forEach(p=>moveMood(p,s===us?-.14:.08))
  setTimeout(()=>{
    if(!sim?.whistle&&!red)return
    if(w.card)log(SHORT[us]+' · '+w.name+(w.card==='y'?' 경고':w.card==='yr'?', 두 번째 경고로 퇴장':' 퇴장')+(red?'. 2분 동안 한 명 적게 뜁니다':''),'ruled',us)
    if(w.foul==='pen')log(SHORT[1-us]+' · 페널티킥. '+w.p.name+' 선수가 찹니다','ruled',1-us)
    else if(w.foul==='ten')log(SHORT[us]+' · 이번 하프 '+w.count+'번째 반칙. 벽 없이 10m에서 찹니다','ruled',us)
    else if(w.count===5)log(SHORT[us]+' · 팀 반칙 5개. 다음부터는 벽 없이 차게 됩니다','ruled',us)
    const say=us===(vs?.side??0)&&(red?'red':w.foul==='pen'?'pen':w.count===5?'five':w.smart?'smart':'');if(say&&(red||say!=='smart'||Math.random()<.6))log(coachName+': "'+pickOne(COACHED[say])+'"','aside')
    quietSince=k;render()
  },700/speed)
}
// First the card, then what it leads to.
function announce(w,late=false){
  const text=late?w.foul==='pen'?'페널티킥!':'10m 킥, 벽 없음':w.card?({y:'경고 ',r:'퇴장 ',yr:'경고 누적 퇴장 '}[w.card])+w.name:w.foul==='pen'?'페널티킥!':w.foul==='ten'?w.count+'번째 반칙':'반칙 · '+w.name
  flash(text,6);if(w.card&&!late)$('flash').insertAdjacentHTML('afterbegin',cardMark(w.card));w.told=late?2:1
}
// Team fouls this half, and how long a side has to go on with a man less.
function refLine(){
  const el=$('ref'),live=k>0&&k<TOTAL,f=sim.fouls,away=[0,1].flatMap(s=>[0,1,2,3,4].map(i=>sim.benched(s,i)).filter(Boolean).map(v=>[s,v.left]));el.hidden=!live||!(f[0]+f[1]+away.length);if(el.hidden)return
  const html=away.length?away.map(([s,left])=>'<b class="t'+s+'">'+SHORT[s]+' '+(6-away.filter(v=>v[0]===s).length)+'명</b>'+(left<Infinity?' '+mmss(Math.max(0,left)):'')).filter((v,i,l)=>l.indexOf(v)===i).slice(0,2).join(', '):'팀 반칙 <b'+(f[0]>4?' class="warn"':'')+'>'+f[0]+'</b> : <b'+(f[1]>4?' class="warn"':'')+'>'+f[1]+'</b>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
const homely=()=>!tie||gradeNow(tie.c)===0,scene0=()=>tie?moodOf(tie.c):casualMood()

/* ---------- match loop ---------- */
/* Power play: the keeper leaves his goal and joins the attack. It ends with the match, or when the manager calls him back. */
let powers=[false,false]
const lateFor=s=>k>TOTAL*.8&&k<TOTAL&&sim.stats[s].goals<sim.stats[1-s].goals
function setPower(s,on){
  if(!k||k===TOTAL||powers[s]===on||vsAsk('w',s,+on))return
  powers[s]=on;log(TEAM[s]+(on?', 파워플레이! 골키퍼가 올라갑니다. 골대가 비었습니다.':', 파워플레이를 끝냅니다. 골키퍼가 골대로 돌아갑니다.'),'plan',s);quietSince=k
  if(on&&s===(vs?.side??0))log(coachName+': "'+pickOne(['키퍼도 올라간다. 뺏기면 전원 뛴다.','여섯 명이다. 서두르지 말고 빈 사람한테 줘라.','골대는 비웠다. 겁먹지 마라. 넣으면 된다.'])+'"','aside')
  render()
}
function snapshot(){
  const all=sim.all.map(({x,z,vx,vz,ax,az,kick,dive,name,back,lean,sweep,move,heading,foot,prep,power,leap,info,out,hands,thrown,d,slideT,fallT,gone})=>({d,slideT,fallT,gone,card:info.card,leap,out,hands,thrown,x,z,vx,vz,ax,az,kick,dive,name,back,lean,sweep,move,heading,foot,prep,power,no:info.no,cond:info.cond}))
  return {all,ball:{...sim.ball},result:sim.result,elapsed:sim.elapsed,attack:sim.attack,flight:sim.flight?{kind:sim.flight.kind,wind:!!sim.flight.wind}:null,owner:all[sim.all.indexOf(sim.owner)],play:null}
}
const place=()=>({all:sim.all.map(p=>({x:p.x,z:p.z,heading:p.heading,vx:p.vx,vz:p.vz,name:p.name})),ball:{...sim.ball}})
// In a career every club has its own goalkeeper. Elsewhere the two are alike.
const tieHands=()=>tie?handsOf(tie.c,tie.club.id):undefined
const newSim=()=>vs?vsSim():matchEngine(teams,slots,styleOf,comment,Math.random,patternOf,fatigue(),pickStyle,SHORT,defenceOf,s=>powers[s],ordersOn,()=>slick,undefined,tieHands())
function start(){
  // A new match means a new day. Reshuffling the squads before kick-off keeps today's condition.
  const newDay=k>0;if(!tie)P.forEach(p=>freshen(p,vs||newDay||p.cond===undefined?drawCondition(vs?.fate):p.cond));shoutAt=[-99999,-99999];said=[null,null];murmurs=[]
  show=null;flowOf=[];so=null;soBoard();closeFinale();closePodium();k=0;wind();powers=[false,false];half=false;running=false;carry=0;replay=null;reel=[];frames=[];picked=lastSwap=null;sitFoe();bannerUntil=0;latest='';quietSince=0;goals=[];waiting=[];cancelPreview();disarm()
  if(!tie){P.forEach(p=>p.energy=100);if(newDay&&!vs)newSky()}$('log').textContent='';$('shot').hidden=$('flash').hidden=true
  if(tie)huddleWear(tie.c,teams[0]);giveCards();sim=newSim();resetSpells([0,1].map(styleOf));told=[0,0];before=place();render()
}
function run(){
  demo=null
  if(k>=TOTAL)return
  if(!k){cancelPreview();if(aiCoral&&!introduced)aiPick();introduced=false;hear('start');log('전반 킥오프, '+TEAM[0]+' 공. 전후반 각 '+halfMinutes+'분, '+skyWords());const paid=tie&&teams[1].slice(0,5).find(p=>p.merc);if(paid)log('상대 용병 '+paid.name+' 선수가 선발입니다.','aside');if(slick){const w=pickOne(SLICK_WORDS);log(coachName+': "'+w+'"','aside');noteCoach(0,w)}}
  if(show){show=null;$('flash').hidden=true}
  if(half){clock2.turn();const on=clock2.part===2?0:1;sim.secondHalf(on);before=place();frames=[];half=false;hear('start');log(legName()+' 킥오프, '+TEAM[on]+' 공. 양 팀이 진영을 바꿨습니다')}
  replay=null;running=true;clockAt=performance.now();render()
}
// Before kick-off both teams line up on one pitch. It lasts five seconds, or until the first tap.
let introduced=false,introTimer=0
function pause(){running=false;render()}
function toggle(){if(vs)return vsPlay();if(!k&&!running&&!introduced)return lineup();if(tie&&!k)tie.c.day.first=teams[0].slice(0,5).map(p=>p.name);k===TOTAL?tie?location.hash='office':start():running?pause():run()}
// Where the match is played: an outdoor turf court or an indoor hall. The choice stays on this device.
let venue='out'
function setVenue(v,save=true){
  venue=v==='in'?'in':'out';if(stage)stage.place=venue
  if(save)try{localStorage.setItem('jfc-venue',venue)}catch{}
  document.querySelectorAll('[data-venue]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.venue===venue))
  $('venueSwap').textContent=venue==='out'?'실내 코트로':'야외 잔디로';renderSky()
}
// Longer matches tire players more, but not in direct proportion.
const fatigue=()=>Math.sqrt(10/halfMinutes)
function setLength(minutes,save=true){
  if(k)return
  halfMinutes=Math.max(3,Math.min(30,minutes));wind();sitFoe()
  if(save)try{localStorage.setItem('jfc-half',halfMinutes)}catch{}
  if(sim){cancelPreview();sim=newSim();resetSpells([0,1].map(styleOf));before=place();render()}
}
function renderLength(){
  const el=$('minutes'),sec=Math.round(TOTAL*.025/speed),m=Math.floor(sec/60),s=sec%60
  el.textContent='전후반 각 '+halfMinutes+'분';el.setAttribute('aria-valuenow',halfMinutes);el.setAttribute('aria-valuetext',el.textContent)
  $('real').textContent=speed+'×로 약 '+(m?m+'분':'')+(m&&s?' ':'')+(s?s+'초':'')
  $('length').querySelector('[data-step="-1"]').disabled=halfMinutes<=3;$('length').querySelector('[data-step="1"]').disabled=halfMinutes>=30
}
// Restarting mid-match throws the match away, so it takes a second press.
function disarm(){clearTimeout(armed);armed=0;$('reset').textContent='재경기';$('reset').classList.remove('sure')}
function restart(){
  if(armed){start();return}
  $('reset').textContent='한 번 더 누르면 재경기';$('reset').classList.add('sure');armed=setTimeout(disarm,3500)
}
// Before kick-off the AI also looks at who is having a bad day.
function aiPick(){
  const a=teams[1]
  for(let i=0;i<5;i++){
    if(tie&&a[i].merc)continue
    let best=-1;a.forEach((p,n)=>{if(n>4&&p.pos===slots(1)[i]&&worth(p)>worth(a[i])+6&&(best<0||worth(p)>worth(a[best])))best=n})
    if(best>=0){log(TEAM[1]+', 컨디션을 보고 '+a[i].name+' 대신 '+a[best].name+' 선발');[a[i],a[best]]=[a[best],a[i]]}
  }
}
// Who sits on the other bench. In a friendly it is the same man every time, with no habits of his own to start from.
function sitFoe(){
  const boss=bossOf(tie?tie.club.id:'red',tie?gradeNow(tie.c):0),cup=!!tie&&!!(tie.c.cupDay&&!tie.c.cupDay.pre&&!(onWorld(tie.c)&&tie.c.cupDay.stage<3)||tie.c.po)
  foeBench=newDugout({boss,total:TOTAL,mates:()=>teams[1].slice(0,5),base:tie?plans[1]:{shape:plans[1].shape,style:0,pattern:'auto',defence:'man',orders:{},men:{}},drawOk:/practical|defender/.test(boss.kind)||!cup&&!/attacker|emotional/.test(boss.kind)});tips=[];tipAt=-9999;seenPlan=null;coachNotes=[];coachOpen=false;hideTip()
}
/* What the head coach notices: one line in the commentary, and a word in your ear that goes away by itself. */
let tips=[],tipAt=-9999,tipTimer=0,seenPlan=null,coachNotes=[],coachOpen=false,coachGlow=0
function hideTip(){clearTimeout(tipTimer);const el=$('tip');if(el)el.hidden=true}
/* His last word stays above the commentary for as long as it is the last one; a tap brings back the ones before it. */
function noteCoach(at,text){coachNotes.unshift({at:clock2.at(at),text})}
// At the break everybody gets some breath back. It fills up over a good second, so that it can be seen, and a card on the match page says how much.
let breath=null
function breathe(n){breath={n,at:calm.matches?-1e9:performance.now(),from:new Map(teams.flat().map(p=>[p,p.energy]))};(tie?teams.flat():P).forEach(p=>p.energy=Math.min(100,p.energy+n));if(!calm.matches)requestAnimationFrame(function fill(){if(!breath||!half)return;drawLegs();if(performance.now()-breath.at<2600)requestAnimationFrame(fill)})}
const legs=p=>{if(!breath||!half)return p.energy;const a=breath.from.get(p)??p.energy,t=Math.max(0,Math.min(1,(performance.now()-breath.at-1100)/1300));return a+(p.energy-a)*(1-(1-t)**3)}
function drawRest(){
  const el=$('restCard');el.hidden=!half||!breath;if(el.hidden)return
  const html='<p><b>'+(clock2.part?'연장 휴식':'하프타임')+'</b><span>전원 체력 +'+breath.n+'</span></p><ul>'+teams[desk].slice(0,5).map(p=>{const was=Math.round(breath.from.get(p)??p.energy);return '<li><b>'+p.name+'</b><i></i><small>'+(was<Math.round(p.energy)?was+'<em class="ic up"></em>':'')+Math.round(p.energy)+'</small></li>'}).join('')+'</ul>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
// Project both sides of every queued swap; the live roster stays intact until the engine commits it.
const queuedAt=(s,i)=>waiting.find(w=>w.s===s&&w.out===teams[s][i])
const boardPlayer=(s,i)=>queuedAt(s,i)?.inn||teams[s][i]
const queuedBenchAt=(s,i)=>waiting.find(w=>w.s===s&&w.inn===teams[s][i])
const benchPlayer=(s,i)=>queuedBenchAt(s,i)?.out||teams[s][i]
const previewPlayer=(s,i)=>i<5?boardPlayer(s,i):benchPlayer(s,i)
function drawLegs(){
  const a=teams[desk],put=(el,p,color)=>{const e=legs(p);if(el.closest('#board,#bench')){const n=Math.round(e)+'%';if(el.dataset.fit!==n)el.dataset.fit=n}el.style.setProperty('--e',e+'%');el.style.setProperty('--c',color(e))}
  $('board').querySelectorAll('button i').forEach((el,i)=>put(el,boardPlayer(desk,i),tokenColor))
  $('bench').querySelectorAll('u').forEach(el=>{const p=benchPlayer(desk,+el.parentElement.dataset.i);if(p)put(el,p,energyColor)})
  if(half)$('restCard').querySelectorAll('li i').forEach((el,i)=>put(el,a[i],energyColor))
  if(quickTab==='subs')for(const p of a){const el=$('sidePanel').querySelector('[data-leg="'+p.id+'"]');if(el)put(el,p,energyColor)}
}
function drawCoach(){
  const el=$('coachStrip'),pre=tie?huddleDone(tie.c)?.tip:'',last=coachNotes[0],past=[...coachNotes.slice(last?1:0),...(pre?[{at:'경기 전',text:pre}]:[])]
  el.hidden=!aiCoral&&!last;if(el.hidden)return
  const text=last?last.text:!k?'킥오프하면 상대 벤치를 지켜보겠습니다.':k<TOTAL?'상대 벤치, 아직 변화 없습니다.':'상대는 끝까지 그대로 갔습니다.'
  const open=coachOpen&&past.length>0,now=JSON.stringify([text,last?.at,past.length,open]);if(el.dataset.now===now)return
  // With nothing to tell it is one quiet line, and the room goes to the match.
  el.classList.toggle('idle',!last&&!open);el.dataset.now=now;const key=$('coachKey'),more=el.querySelector('em'),own=member(COACH)
  if(!$('coachFace').firstChild&&own)$('coachFace').innerHTML=photo(own)
  el.querySelector('b').textContent=coachName;el.querySelector('time').textContent=last?last.at:'';el.querySelector('.csText').textContent=text
  more.hidden=!past.length;more.textContent=open?'접기':'지난 조언 '+past.length;key.disabled=!past.length;key.setAttribute('aria-expanded',open)
  $('coachPast').hidden=!open;$('coachPast').innerHTML=past.map(n=>'<li><time>'+n.at+'</time><span>'+esc(n.text)+'</span></li>').join('')
}
// In plain sight it lights up where it is. Anywhere else the word comes to you, over the picture.
function stripSeen(){
  const el=$('coachStrip');if(el.hidden||!el.offsetParent||document.documentElement.classList.contains('full'))return false
  const r=el.getBoundingClientRect(),small=phone.matches;return r.top>=(small?document.querySelector('.stage').getBoundingClientRect().bottom-12:0)&&r.top+64<=innerHeight-(small?150:0)
}
function coachSays(at,text,loud){
  noteCoach(at,text);drawCoach();if(!loud)return
  if(!stripSeen())return showTip(text)
  const el=$('coachStrip');el.classList.remove('fresh');void el.offsetWidth;el.classList.add('fresh');clearTimeout(coachGlow);coachGlow=setTimeout(()=>el.classList.remove('fresh'),6000)
}
function showTip(text){
  // In full screen it has to live inside the pitch, which may be lying on its side.
  const el=$('tip'),own=member(COACH);(document.documentElement.classList.contains('full')?$('field'):document.querySelector('.stage')).append(el);el.innerHTML=(own?photo(own):'')+'<p><b>'+coachName+'</b><span></span></p>';el.querySelector('span').textContent=text;el.hidden=false
  clearTimeout(tipTimer);tipTimer=setTimeout(hideTip,Math.max(5200,text.length*150))
}
function foeWatch(){
  const m=foeBench.tick(sim,k)
  if(foeBench.plan!==seenPlan){if(seenPlan)giveCards();seenPlan=foeBench.plan}
  if(m){turnSpell(1,k,styleOf(1));told[1]=1;log('상대 '+m.log,'plan',1);quietSince=k;tips.push({k:k+44,at:k,text:Math.random()<.2?m.fun:m.say});render()}
  // One thing at a time: a change right after another is only written down.
  if(tips.length&&k>=tips[0].k){const t=tips.shift();const loud=k-tipAt>TOTAL*.045;if(loud)tipAt=k;coachSays(t.at,t.text,loud)}
}
function aiTurn(){
  const [home,away]=sim.stats
  // Behind with little time left, the other manager gambles too.
  const down=home.goals-away.goals;setPower(1,k>TOTAL*foeBench.power&&down>0&&down<4)
  const a=teams[1],team=a.slice(0,5)
  // The other manager waits for a reason to shout, and is held to the same ten minutes.
  if(k>TOTAL*.12&&shoutWait(1)<=0){const x=momentFor(1);if(x.hit<2||x.lead<0||Math.random()<.18)shout(1,pickShout(team,x))}
  const [low,more]=foeBench.subs(k/TOTAL)
  for(let i=0;i<5;i++){
    // A new shape asks for other men: whoever stands out of place makes way for one who belongs there.
    const odd=k>TOTAL*.55&&foeBench.turns&&a[i].pos!==slots(1)[i],j=a.findIndex((x,n)=>n>=5&&x.card!==2&&x.pos===slots(1)[i]&&x.energy>(odd?55:a[i].energy+more)&&!waiting.some(w=>w.inn===x))
    if(j>=0&&(odd||a[i].energy<low)&&!waiting.some(w=>w.out===a[i]))queueSub(1,a[i],a[j])
  }
}
function tick(){
  if(so)return soTick()
  if(vs&&!vsBefore())return
  // The match clock stops for celebrations, as it does in futsal.
  const paused=()=>!!sim.party||!!sim.hurry||sim.subbing||!!sim.whistle,stopped=paused()
  before=place();if(!stopped)k++;sim.step();steps++;if(vs)vsAfter();hearBall();if(murmurs.length)murmur()
  if(paused()!==stopped)scoreboard()
  // In-play changes wait for a kick-in, corner or goal clearance. Never withdraw a player while the ball is live.
  if(k!==clock2.over()&&waiting.length&&sim.ballOut&&!sim.changing)bringOn()
  // Never swap identities at a goal kickoff: leave queued players for an animated exchange.
  if(steps%2===0){
    const s=snapshot()
    if(sim.result?.kind==='goal'&&sim.elapsed-sim.result.at<1.4)reel.push(s)
    frames.push(s);if(frames.length>96)frames.shift()
  }
  if(stopped)return
  if(k===1)render()
  if(k%8===0)measure(sim,teams)
  if(k%80===0)for(const s of [0,1])reportTactic(s)
  if(k%40===0)settleMoods()
  if(aiCoral){foeWatch();if(k%400===0)aiTurn()}
  if(homely()&&k>300&&(k+260)%1240===0&&k!==HALF&&k<TOTAL-240)log(feudAside()||hangAside()||foeAside()||sponAside()||asideFor(venue,scene0()),'aside')
  else if(tie&&onWorld(tie.c)&&k>500&&(k+500)%2300===0&&k<TOTAL-240&&typeof worldAside==='function')log(worldAside(),'aside')
  trackFlow()
  addTime()
  if(k===clock2.over()){
    const level=sim.stats[0].goals===sim.stats[1].goals&&mustWin();if(clock2.part===1&&level)return onWorld(tie.c)?goExtra():goShoot();if(clock2.part===3&&level)return goShoot()
    if(clock2.part%2)return fullTime()
    hear('half');half=true;running=false;bannerUntil=0;picked=null;const rest=clock2.part?6:15;breathe(rest);flushSubs()
    log(legName()+' 종료. 모든 선수의 체력이 '+rest+' 회복됩니다.');if(homely())log(pickOne(HALVES),'aside');log(coachTalk(tie?sim.stats[0].goals-sim.stats[1].goals:0),'aside');if(vs)vsHalt('half');endOfHalf();render()
  }
}
function fullTime(){
  hear('full');half=false;running=false;bannerUntil=0;picked=null;waiting=[];log('경기 종료 '+sim.stats.map(s=>s.goals).join(' : ')+(so?', 승부차기 '+so.score.join(' : '):''));if(tie)tieOver();if(so)soBoard();endOfHalf();render()
}
// The referee's sums: the board goes up, he waits for an attack, and then he blows (added.js).
function addTime(){
  const said=clock2.tick(k,sim,vs?.fate);readClock();if(!said||said==='over'&&clock2.min>0)return
  if(clock2.min>=0&&k===clock2.paper()){
    const m=clock2.min;log(boardLine(BOARD[m?homely()?'home':'away':'none'],m),'ruled');quietSince=k;if(!m)return scoreboard()
    if(clock2.why)log('멈춘 시간: '+clock2.why,'aside');flash('추가시간 +'+m,170);$('flash').className='plus'
    if(clock2.part&&aiCoral){const gap=sim.stats[0].goals-sim.stats[1].goals;coachSays(k,boardLine(BOARD_COACH[gap>2?'far':gap>0?'up':!gap?'even':gap<-2?'lost':'down'],m),true)}
    render()
  }else if(said==='wait'){log(pickOne(BOARD.wait),'aside');quietSince=k}
}
function loop(now){
  requestAnimationFrame(loop)
  const dt=Math.min(.12,Math.max(0,(now-clockAt)/1000));clockAt=now
  if(view!=='match'||!sim)return
  let shot
  if(replay!==null){
    replay+=dt*13
    if(replay>=reel.length-1){replay=null;render();return}
    const i=Math.floor(replay);shot={live:reel[i+1],before:reel[i],alpha:replay-i,started:true,scale:.65}
  }else{
    if(running){
      const was=k;carry+=dt*paceNow()*(vs?vsPace():1)
      while(carry>=.025&&running&&(!vs||vsMay())){carry-=.025;tick()}
      if(vs)carry=Math.min(carry,.05)
      if(Math.floor(k/8)!==Math.floor(was/8)||(sim.party||sim.hurry||sim.subs||sim.whistle)&&steps%20===0)scoreboard()
      if(Math.floor(k/40)!==Math.floor(was/40))energy()
    }
    if(demo&&(now-demo.at)/1000>4.3)demo=null
    shot=demo?demoShot(now):show?showShot(dt):!k&&!running&&!flat&&stage?warmShot(dt):{live:sim,before,alpha:running?Math.min(1,carry/.025):1,started:k>0,scale:paceNow(),quiet:k===TOTAL||half}
  }
  flat?drawFlat(shot):stage?.draw(now,shot)
}

/* ---------- scoreboard ---------- */
// In full screen the score and the buttons share one line. When a button joins late in the match, both give way in steps so that they never meet.
let hudKey=''
function fitHud(){
  if(typeof fitSpotBoard==='function')fitSpotBoard()
  const root=document.documentElement;if(!root.classList.contains('full')||root.classList.contains('pkMode')){hudKey='';return}
  const hud=document.querySelector('.hud'),bar=document.querySelector('.hudBar')
  // Out of sight nothing has a width. What is measured then would squeeze the buttons for the rest of the match.
  if(!hud.offsetWidth||!bar.offsetWidth){hudKey='';return}
  const field=$('field'),key=[field.clientWidth,field.clientHeight,root.style.getPropertyValue('--host'),hud.textContent.replace(/\d/g,'0'),...[...bar.children].map(b=>b.hidden?'':b.textContent.replace(/\d/g,'0'))].join('|')
  if(key===hudKey)return
  hudKey=key
  // Reserve a little space for the inline event chip, keeping score/controls first.
  for(let i=0;i<4;i++){root.dataset.hud=i;if(hud.offsetLeft+hud.offsetWidth+116<=bar.offsetLeft)break}
  const left=hud.offsetLeft+hud.offsetWidth+6,right=bar.offsetLeft-6,room=Math.max(0,right-left)
  field.style.setProperty('--alert-x',((left+right)/2)+'px');field.style.setProperty('--alert-w',room+'px')
  // On exceptionally narrow screens the chip falls back to a compact line directly below the HUD.
  field.classList.toggle('alert-tight',room<72)
}
document.fonts?.ready.then(()=>{hudKey='';fitHud()})
function scoreboard(){
  const [a,b]=sim.stats,done=k===TOTAL,share=k?a.pos/(a.pos+b.pos||1):.5
  drawScore(a.goals,b.goals);if(half||done||replay!==null||!k)closeGoal(true)
  $('time').textContent=done?'경기 종료':so?soFace():half?clock2.part===1?'연장전 준비':clock2.part?'연장 하프타임':'하프타임':!k?'경기 전':clock2.face(k);for(const el of [$('time'),$('hudTime')])el.classList.toggle('over',!!k&&!done&&!half&&clock2.min>=0)
  const hudHTML=(vs&&vsHud()||$('time').textContent).replace(' 남음','<i> 남음</i>')+(k&&k<TOTAL?[0,1].map(s=>sim.short(s)?' <em class="t'+s+'">'+(6-sim.short(s))+'명</em>':'').join(''):'');if($('hudTime')._html!==hudHTML){$('hudTime').innerHTML=hudHTML;$('hudTime')._html=hudHTML}fitHud()
  refLine();{const w=sim.whistle;if(w&&w.foul!=='fk'&&w.told===1&&w.card&&sim.elapsed-w.at>2.1)announce(w,true)}
  renderNext()
  $('shareBar').style.width=share*100+'%'
  if(!show)$('flash').hidden=half||done||replay!==null||k>=bannerUntil||sim.party?.since>2.2
  const c=sim.play,phase=$('phase'),stopped=k&&!running&&!half&&!done&&replay===null
  phase.className=running?'t'+sim.attack:''
  phase.textContent=replay!==null?'골 다시보기':sim.party||sim.hurry?(sim.party||sim.hurry).p.name+(sim.party?' 골':', 서두릅니다'):sim.changing?'선수 교체':so&&!done?'승부차기':sim.whistle&&!done?WHISTLED[sim.whistle.foul]:done?(winnerNow()<0?'무승부':TEAM[winnerNow()]+' 승리'):half?legName()+' 종료':!k?'킥오프 전':stopped?vs?'작전 타임':'일시정지':TEAM[sim.attack]+' '+sim.mode
  $('nowText').textContent=replay!==null?'느린 화면으로 보여줍니다.':vs?.rest?'두 감독이 모두 준비하면 '+(vs.rest==='kick'?'시작합니다.':'이어집니다.'):sim.party?'세레머니, '+sim.party.style.name:sim.hurry?'세레머니 없이 공부터 챙깁니다.':sim.changing?sim.subs.map(v=>v.out.name+' 대신 '+v.inn.name).join(', ')+' 투입':so&&!done?so.now?SHORT[so.now.s]+' '+so.now.n+'번째 키커, '+so.now.p.name:'다음 키커가 걸어 나옵니다.':sim.whistle&&!done?sim.whistle.name+' 반칙, '+sim.whistle.p.name+' 준비':!k?'감독석에서 선발과 전술을 정하고 킥오프하세요.':half?'전술을 바꾸고 '+(clock2.part?'연장전을':'후반을')+' 시작하세요.':done?'슈팅 '+a.shots+' 대 '+b.shots+', 점유율 '+pct(share)+' 대 '+pct(1-share):stopped?'전술과 선수를 바꾼 뒤 계속하세요.':c?c.runner.name+' 침투, '+c.far.name+' 반대편 지원':latest===TEAM[sim.attack]+' · '+sim.mode||latest===SHORT[sim.attack]+' · '+sim.mode?'':latest
  $('skip').hidden=so?!!so.now||!running:show?.kind==='half'?show.over:!(sim.party||sim.hurry||sim.subbing||sim.whistle&&!sim.whistle.ready)||!running
  $('scorers').hidden=!goals.length
  $('scorers').querySelectorAll('ul').forEach((ul,s)=>ul.innerHTML=goals.filter(g=>g.side===s).map(g=>'<li>'+g.name+' <small>'+g.at+'</small></li>').join(''))
  if(!running||done||(!document.documentElement.classList.contains('full')&&(!phone.matches||$('match').dataset.tab==='stats')))drawMatchStats()
}
function drawMatchStats(){
  if(!sim)return
  const [a,b]=sim.stats,share=k?a.pos/(a.pos+b.pos||1):.5
  if(!k){$('stats')._lastRows=null;$('stats').innerHTML='<p class="empty">킥오프하면 두 팀의 기록을 비교해서 보여줍니다.</p>';return}
  const rows=[['점유율',share,1-share,pct],['슈팅',a.shots,b.shots],['기대 득점',a.xg,b.xg,v=>v.toFixed(1)],['1대1 찬스',a.oneOnOnes,b.oneOnOnes],['패스 성공률',a.hits/(a.passes||1),b.hits/(b.passes||1),pct],['공 탈취',a.steals,b.steals],['슬라이딩 태클',a.tackles,b.tackles],['반칙',a.fouls,b.fouls],['경고',a.yellows,b.yellows],...(a.reds+b.reds?[['퇴장',a.reds,b.reds]]:[]),['슈팅 차단',a.blocks||0,b.blocks||0],['선방',a.saves,b.saves],['캐칭',a.catches,b.catches],['쳐내기',a.parries,b.parries],['돌파',a.beaten,b.beaten],['원투패스 성공',a.oneTwos,b.oneTwos],['발바닥 교차 성공',a.swaps,b.swaps],['피보 볼 수신',a.pivotReceptions,b.pivotReceptions],['피보 리턴 성공',a.pivotLinks,b.pivotLinks],['파라 연결',a.paraReceptions,b.paraReceptions],['컷백 연결',a.cutLinks,b.cutLinks],['파포스트 패스',a.posts,b.posts],['파포스트 마무리',a.taps,b.taps]]
  const html=rows.map(([name,x,y,f=v=>v])=>{const m=Math.max(x,y)||1;return '<div class="versus" data-kind="'+statKind(name)+'"><b>'+f(k?x:0)+'</b><span>'+name+'</span><b>'+f(k?y:0)+'</b><div><i style="--w:'+(k?x/m*100:0)+'%"></i><i style="--w:'+(k?y/m*100:0)+'%"></i></div></div>'}).join('')
  const el=$('stats')
  if(el._lastRows!==html){el.innerHTML=html;el._lastRows=html}

}

// Who changes next. With nobody waiting, point at the most tired player of the team on the desk.
function renderNext(){
  const el=$('next'),live=k>0&&k<TOTAL
  el.hidden=!live;if(!live)return
  const w=waiting[0],low=[...teams[desk].slice(0,5)].sort((a,b)=>a.energy-b.energy)[0]
  const html=sim.changing?'<small>교체 중</small><b>'+sim.subs.map(v=>v.out.name+' → '+v.inn.name).join(', ')+'</b>':w?'<small>다음 교체'+(waiting.length>1?' '+waiting.length+'명':'')+'</small><b><i class="dot s'+w.s+'"></i>'+w.out.name+' → '+w.inn.name+'</b>':'<small>교체 대기 없음</small><b class="calm"><i class="dot s'+desk+'"></i>체력 최저 '+low.name+' '+Math.round(low.energy)+'%</b>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
/* ---------- best change on offer ---------- */
// What a player is worth right now: ability, today's condition and how much is left in the legs.
// Match sharpness, only for our own men in a career: the number is on the 100 scale of the squad page.
const keenOf=p=>tie&&teams[0].includes(p)&&member(p.name)?Math.round(sharpOf(tie.c,p.name)):null
const keenTag=p=>{const v=keenOf(p);return v===null?'':'<span class="keen '+(v>=80?'k3':v>=60?'k2':'k1')+'"><svg viewBox="0 0 12 16" aria-hidden="true"><path d="M7.2.8 1.2 9.200h3.9l-.7 6 6.400-8.600H6.700z"/></svg>'+v+'</span>'}
const keenSay=p=>{const v=keenOf(p);return v===null?'':', 경기 감각 '+v}
const worth=p=>p.ca+9.5*(CONDITIONS[p.cond].lift+(p.keen||0))-(k?Math.max(0,70-p.energy)*.65:0)
function suggest(s){
  if(s&&aiCoral||k===TOTAL||replay!==null||vs&&s!==vs.side)return null
  const a=teams[s],roles=slots(s);let best=null
  for(let i=0;i<5;i++){
    const out=a[i]
    if(out.cond>1&&!(k&&out.energy<58)&&!(!k&&(keenOf(out)??99)<45)||waiting.some(w=>w.out===out))continue
    a.slice(5).forEach(inn=>{
      if(waiting.some(w=>w.inn===inn)||inn.cond<2||inn.card===2)return
      const gain=worth(inn)-worth(out)-(inn.pos===roles[i]?0:10)
      if(gain>4&&(!best||gain>best.gain))best={s,out,inn,gain}
    })
  }
  return best
}
function takeAdvice(s=desk){
  const b=suggest(s);if(!b)return
  if(k>0&&!resting())queueSub(s,b.out,b.inn)
  else{const was=desk;desk=s;waiting=waiting.filter(w=>w.out!==b.out&&w.inn!==b.inn);swap(teams[s].indexOf(b.out),teams[s].indexOf(b.inn));desk=was;picked=null;render()}
}
const arrowName=p=>arrow(p)+p.name
function renderAdvice(){
  const el=$('advice'),b=picked===null?suggest(desk):null
  el.hidden=!b;if(!b)return
  const html='<small>추천 교체</small><b>'+arrowName(b.out)+'<i class="ic to"></i>'+arrowName(b.inn)+'</b>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html;el.setAttribute('aria-label','추천 교체, '+b.out.name+' 대신 '+b.inn.name)}
}
/* ---------- phone layout: tabs, thumb buttons, shout sheet ---------- */
const phone=matchMedia('(max-width:679px)')
phone.addEventListener('change',drawMatchStats)
function setTab(name,focus){
  if(name==='stats')drawMatchStats()
  $('match').dataset.tab=name;$('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===name))
  if(picked!==null&&name!=='subs'){picked=null;render()}
  $('tabs').style.setProperty('--i',['game','plan','subs','stats'].indexOf(name))
  renderThumb();if(phone.matches){toY(0)
    // All five starters clear of the bench, without having to scroll for it.
    const top=fitSubs();if(top)toY(Math.max(0,document.querySelector('#match .ground').getBoundingClientRect().top-top-6))}
}
// The pitch gets whatever the page has left between the score and the bench. While a man is chosen, the bench makes room for him, not the pitch: nothing moves under the finger.
const subsY=y=>phone.matches?15+((y===53?47:y)-16)*.92:y
function fitSubs(){
  const m=$('match'),bench=$('bench'),on=phone.matches&&m.dataset.tab==='subs'&&!document.documentElement.classList.contains('full');if(!on){m.style.removeProperty('--bh');m.style.removeProperty('--dh');bench.style.maxHeight='';return}
  const dock=m.querySelector('.dock'),slot=['pick','advice'].reduce((n,id)=>n+($(id).offsetHeight?$(id).offsetHeight+6:0),0),tip=!!suggest(desk),view=innerHeight,most=Math.max(view<620?128:182,Math.min(300,view-540)),y=bench.scrollTop
  bench.style.maxHeight='none';const edge=dock.offsetHeight-bench.offsetHeight-slot,stay=m.querySelector('.stage'),top=(parseFloat(getComputedStyle(stay).top)||0)+stay.offsetHeight
  let want=Math.min(most,bench.scrollHeight+2),less=tip?0:Math.min(slot,Math.max(0,want-112)),extra=tip?Math.max(slot,52):slot-less,room=view-top-edge-want-extra-36
  // Short of room for five names with a line under each: the bench gives some of its own.
  if(room<262){const give=Math.min(262-room,Math.max(0,want-less-128));want-=give;room+=give}
  bench.style.maxHeight=Math.max(112,want-less)+'px';bench.scrollTop=y
  m.style.setProperty('--bh',Math.round(Math.max(200,Math.min(460,room)))+'px');$('board').classList.toggle('snug',room<320);$('board').classList.toggle('tight',room<262);m.style.setProperty('--dh',dock.offsetHeight+'px')
  bondBoard();return top
}
addEventListener('resize',()=>{if(sim)fitSubs()})
// The floating bar works like a segmented control: tap a tab, or slide the pill along and let go.
let slip=null
document.addEventListener('pointerdown',e=>{const bar=e.target.closest?.('.pillbar');if(bar)slip={bar,x:e.clientX,on:false}})
document.addEventListener('pointermove',e=>{
  if(!slip||!slip.on&&Math.abs(e.clientX-slip.x)<9)return
  const {bar}=slip,box=bar.getBoundingClientRect(),n=bar.querySelectorAll('a,button').length,at=bound((e.clientX-box.left-5)/(box.width-10)*n-.5,0,n-1)
  slip.on=true;slip.i=Math.round(at);bar.classList.remove('slide');bar.classList.add('held');bar.style.setProperty('--i',at.toFixed(3));bar.querySelectorAll('a,button').forEach((b,i)=>b.classList.toggle('over',i===slip.i))
})
const dropPill=e=>{
  if(!slip)return;const {bar,on,i}=slip;slip=null;if(!on)return
  const b=bar.querySelectorAll('a,button'),here=[...b].findIndex(x=>x.matches('[aria-current],[aria-pressed=true]'))
  // The phone can take the finger away halfway: then nothing was chosen, and the pill goes back.
  bar.classList.remove('held');bar.style.setProperty('--i',e.type==='pointerup'||here<0?i:here);b.forEach(x=>x.classList.remove('over'))
  if(e.type==='pointerup'){tabWas=i;b[i].click()}
}
document.addEventListener('pointerup',dropPill);document.addEventListener('pointercancel',dropPill)
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.pillbar'))e.preventDefault()})
// Two buttons within reach of the thumb. What they do follows the match.
function renderThumb(){
  const el=$('thumb');if(!phone.matches)return
  const done=k===TOTAL,live=k>0&&!done,s=desk,b=suggest(s),w=waiting.find(w=>w.s===s),left=live?shoutWait(s):0,ai=s&&aiCoral
  const btn=(act,small,big,cls='',off='')=>'<button data-act="'+act+'" class="'+cls+'"'+off+'><small>'+small+'</small><b>'+big+'</b></button>',dot='<i class="dot s'+s+'"></i>'
  const html=done?btn('card','단톡방에 공유','결과 이미지','primary')+(tie?btn('again','감독실로','결과 보기'):vs?btn('again','방으로 돌아가서','다시 붙기'):btn('again','같은 팀으로','다시 경기하기'))
    :!live?btn('play',vs?vsSmall():'준비됐다면',vs?vsWord():'킥오프','primary',vs?.locked?' disabled':'')+(b?btn('advice',dot+'추천 교체',arrowName(b.out)+'<i class="ic to"></i>'+b.inn.name):btn('subs',dot+'선발 확인','교체 탭 열기'))
    :btn('shout',dot+'외침',ai?'AI가 지휘 중':left?clockOf(left)+' 뒤 가능':'한마디 하기',left||ai?'cool':'ready',(ai?' disabled':'')+(left?' style="--v:'+Math.round(100*(1-left/shoutGap(TOTAL)))+'%"':''))+(vs?.rest?btn('play',vsSmall(),vsWord(),'primary',vs.locked?' disabled':''):half?btn('play',clock2.xt?'쉬는 시간':'하프타임',nextLeg(),'primary'):powers[s]&&!ai?btn('power',dot+'골대가 비어 있음','파워플레이 끄기','gamble'):lateFor(s)&&!ai?btn('power',dot+'지고 있습니다','파워플레이 시작','gamble'):w?btn('subs',dot+'공이 나가면 교체',w.out.name+'<i class="ic to"></i>'+w.inn.name):b?btn('advice',dot+'추천 교체',arrowName(b.out)+'<i class="ic to"></i>'+b.inn.name):btn('subs',dot+'선수 교체','명단 보기'))
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
// On the full screen the choices float over the pitch and the match goes on behind them; the picture moves up to make room.
function openShout(){if(document.documentElement.classList.contains('full'))return openYell();$('sheetBody').append($('shout'));$('sheet').showModal();$('lShout').focus({preventScroll:true});render()}
function openYell(){if(vs)desk=vs.side;if(!(k>0&&k<TOTAL)||shoutWait(vs?.side??0)>0&&(vs||!desk))return;if(tie)desk=0;$('yell').append($('shout'));$('yell').hidden=false;if(stage)stage.raise=.15;render()}
function closeYell(){if($('yell').hidden)return;$('yell').hidden=true;if(stage)stage.raise=0;$('shoutHome').append($('shout'));picked=null;render()}
$('sheet').addEventListener('close',()=>{$('shoutHome').append($('shout'));picked=null;render()})
phone.addEventListener('change',()=>{if($('sheet').open)$('sheet').close();setTab('game');pocket();openMore(false)})
/* ---------- coaching desk ---------- */
const SPOTS={
  '2-2-1':[[30,74],[70,74],[20,45],[80,45],[50,17]],
  '2-1-2':[[30,74],[70,74],[50,47],[27,18],[73,18]],
  '1-2-2':[[50,74],[20,49],[80,49],[29,18],[71,18]],
  '1-3-1':[[50,76],[17,46],[50,53],[83,46],[50,16]],
  '3-1-1':[[18,70],[50,77],[82,70],[50,45],[50,16]],
  '2-3-0':[[30,75],[70,75],[17,38],[50,24],[83,38]]}
const editable=()=>replay===null&&k<TOTAL&&!so&&!(desk&&aiCoral)&&!(vs&&(desk!==vs.side||vs.locked))
// The match stands still for both sides: a change then is made at once.
const resting=()=>half||!!vs?.rest
function selectDesk(side,focus){desk=side;picked=null;render();if(focus)$('tab'+side).focus()}
function setPlan(key,value){
  if(!editable())return
  const wasStyle=styleOf(desk);key==='shape'?reshape(plans[desk],value):plans[desk][key]=value;cancelPreview();if(key==='style')refit()
  if(key==='shape'){if(!k)teams[desk]=orderTeam(teams[desk],desk);giveCards()}
  if(k&&key==='style'&&value!==wasStyle){turnTactic(desk);render();return}
  if(!k)resetSpells([0,1].map(styleOf))
  const p=plans[desk];if(k)log(TEAM[desk]+' 전술 변경, '+FORMATIONS[p.shape].name+' '+STYLES[p.style][0]+(p.pattern==='auto'?'':', '+PATTERNS.find(x=>x[0]===p.pattern)[1]+' 중심')+', '+DEFENCES.find(x=>x[0]===defenceOf(desk))[1]+' 수비')
  render()
}
/* ---------- what the tactic is doing ---------- */
function turnTactic(s){
  const style=styleOf(s);turnSpell(s,k,style);told[s]=0
  log(SHORT[s]+' · '+STYLES[style][0]+' 전환. '+PROMISE[style],'plan',s);quietSince=k
}
// Two match minutes after a change, say what actually happened.
function reportTactic(s){
  const v=spells[s]
  if(told[s]||!earlier[s]||v.ticks<960)return
  told[s]=1
  const say=effect(s).filter(x=>x.was&&x.way).slice(0,3)
  log(SHORT[s]+' · '+STYLES[v.style][0]+' 전환 2분. '+(say.length?say.map(x=>x.name+' '+x.was+' → '+x.now).join(', '):'아직 큰 변화가 없습니다'),'plan',s);quietSince=k
}
function renderEffect(){
  if(desk&&aiCoral){$('effect').hidden=true;return}
  const box=$('effect'),list=k?effect(desk):null,v=spells[desk]
  box.hidden=!k
  if(!k)return
  const html='<p>'+(earlier[desk]?STYLES[v.style][0]+' 전환 효과<small>'+STYLES[earlier[desk].style][0]+' 때와 비교</small>':'지금 전술 기록<small>전술을 바꾸면 전후를 비교합니다</small>')+'</p>'+(list?'<dl>'+list.map(x=>'<div class="'+x.kind+'"><dt>'+x.name+'</dt><dd>'+x.now+(x.way?'<i class="ic '+(x.way>0?'rise':'fall')+'" role="img" aria-label="'+(x.way>0?'늘었습니다':'줄었습니다')+'"></i>':'')+'</dd>'+(x.was?'<small>전 '+x.was.replace('분당 ','')+'</small>':'')+'</div>').join('')+'</dl>':'<p class="wait">변화를 재는 중입니다.</p>')
  if(box.dataset.now!==html){box.dataset.now=html;box.innerHTML=html}
}
// The other bench keeps its instructions to itself. What can be said is what our coach has seen.
function foeBrief(){
  const seen=k?foeBench.log.slice().reverse():[]
  return '<div class="court2">'+orderArt({...planNow(1),orders:{}},'shape',null)+'</div><div class="order"><p><b>'+coachName+'가 본 상대</b><span>'+(seen.length?'최근 변화부터 보여줍니다.':k?'아직 눈에 띄는 변화가 없습니다.':'킥오프하면 상대 벤치의 변화를 여기에 적습니다.')+'</span></p>'+(seen.length?'<ul class="foeSeen">'+seen.map(m=>'<li><time>'+clock2.at(Math.round(m.at*2*clock2.base))+'</time><b>'+m.log+'</b></li>').join('')+'</ul>':'')+'</div>'
}
function swap(i,j,silent){
  if(sim?.changing&&sim.subs.some(v=>v.s===desk&&v.stage!=='done'&&[v.out,v.inn].some(p=>p===teams[desk][i]||p===teams[desk][j])))return
  if(running&&vsAsk('x',desk,teams[desk][i].id,teams[desk][j].id))return
  const a=teams[desk];[a[i],a[j]]=[a[j],a[i]];giveCards();cancelPreview()
  if(!silent){lastSwap={side:desk,i,j,text:Math.max(i,j)<5?a[i].name+'와 '+a[j].name+'의 자리를 바꿨습니다.':a[Math.max(i,j)].name+' 대신 '+a[Math.min(i,j)].name+' 투입'};if(k)log(TEAM[desk]+(Math.max(i,j)<5?' 자리 변경, ':' 교체, ')+a[j].name+' → '+a[i].name)}
}
function choose(i){
  // The projected outgoing player is still on the pitch until the stoppage. Do not silently pick the hidden incoming player.
  if(!editable()||teams[desk][i]?.card===2||i>=5&&queuedBenchAt(desk,i))return
  if(picked!==null&&picked>=5&&queuedBenchAt(desk,picked))picked=null
  if(picked===i)picked=null
  else if(picked===null||picked>4&&i>4){picked=i;lastSwap=null}
  else{
    const lo=Math.min(picked,i),hi=Math.max(picked,i),a=teams[desk]
    if(sim.changing&&sim.subs.some(v=>v.s===desk&&v.stage!=='done'&&[v.out,v.inn].some(p=>p===a[lo]||p===a[hi]))){picked=null;render();return}
    // During play a substitute waits for the ball to go out. Two players on the pitch can trade places at once.
    if(hi>4&&k>0&&!resting())queueSub(desk,a[lo],a[hi]);else {if(hi>4)waiting=waiting.filter(w=>w.out!==a[lo]&&w.inn!==a[hi]);swap(lo,hi)}
    picked=null
  }
  render()
}
function queueSub(s,out,inn){
  if(!out||!inn||teams[s].indexOf(out)<0||teams[s].indexOf(out)>4||teams[s].indexOf(inn)<5||inn.card===2)return
  if(vsAsk('q',s,out.id,inn.id))return
  if(sim.changing&&sim.subs.some(v=>v.s===s&&(v.out===out||v.inn===inn||v.inn===out||v.out===inn)&&v.stage!=='done'))return
  // His place is empty while the side is a man short: whoever waits by the line can still be changed.
  if(sim.benched(s,teams[s].indexOf(out))){trade({s,out,inn});render();return}
  waiting=waiting.filter(w=>w.out!==out&&w.inn!==inn);waiting.push({s,out,inn,at:sim.elapsed});lastSwap=null
  log(TEAM[s]+' 교체 준비, '+out.name+' → '+inn.name);render()
}
function recall(s=desk){
  if(vsAsk('r',s))return
  const on=sim.changing?sim.subs.map(v=>v.out):[];waiting=waiting.filter(w=>w.s!==s||on.includes(w.out));log(TEAM[s]+' 교체 취소');render()
}
function trade(w){
  const a=teams[w.s],i=a.indexOf(w.out),j=a.indexOf(w.inn)
  waiting=waiting.filter(x=>x!==w)
  if(i<0||i>4||j<5)return
  ;[a[i],a[j]]=[a[j],a[i]];giveCards();log(TEAM[w.s]+' 교체, '+w.out.name+' → '+w.inn.name);if(desk===w.s&&(picked===i||picked===j))picked=null
}
// Three a side change at a time; the rest follow in the same stoppage.
function bringOn(){
  const n=[0,0],now=waiting.filter(w=>{const i=teams[w.s].indexOf(w.out),j=teams[w.s].indexOf(w.inn);return i>=0&&i<5&&j>=5&&!sim.benched(w.s,i)&&w.inn.card!==2&&n[w.s]++<3})
  if(now.length&&sim.substitute(now.map(w=>({s:w.s,i:teams[w.s].indexOf(w.out),inn:w.inn,swap:()=>{trade(w);render()}})))){
    lose(clock2.lost,'sub');if(clock2.part&&k>TOTAL*.85&&now.some(w=>sim.stats[w.s].goals>sim.stats[1-w.s].goals))lose(clock2.lost,'stall')
    scoreboard()
  }
}
function flushSubs(){sim.finishRollingSubs();if(waiting.length){[...waiting].forEach(trade);render()}}
// Morale drifts back to normal, and time on the pitch counts towards the rating.
function settleMoods(){
  sim.together(40);if(typeof bondAside==='function')bondAside()
  for(const s of [0,1])teams[s].forEach((p,i)=>{if(i<5)p.minutes+=40;huddleFade(p,k/TOTAL);if(p.echo)fadeShout(p,k);if(p.mood){p.mood*=.985;if(Math.abs(p.mood)<.02)p.mood=0;setLift(p)}})
}
/* ---------- shouts from the touchline (what they are worth is in shouts.js) ---------- */
const audience=()=>picked!==null&&picked<5?[teams[desk][picked]]:teams[desk].slice(0,5)
const shoutWait=s=>Math.max(0,shoutGap(TOTAL)-(k-shoutAt[s])),clockOf=ticks=>{const t=Math.ceil(ticks/8);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
// The moment as this side feels it.
function momentFor(s){
  const last=mine=>{const g=goals.filter(g=>(g.side===s)===mine).at(-1);return g?(k-g.k)/TICKS:99}
  return {lead:(s?-1:1)*(sim.stats[0].goals-sim.stats[1].goals),time:k/TOTAL,hit:last(false),joy:last(true),cup:!!(tie?.c.po||tie?.c.cupDay&&!tie.c.cupDay.pre&&(!onWorld(tie.c)||tie.c.cupDay.stage>2))}
}
let murmurs=[]
function shout(s,kind,list=teams[s].slice(0,5)){
  if(!SHOUTS[kind]||!k||k===TOTAL||shoutWait(s)>0||!list.length||vsAsk('s',s,kind,list.length===1?list[0].id:-1))return null
  const x0=momentFor(s),solo=list.length===1,used=[],heard=[];shoutAt[s]=k
  for(const p of list){const x=stateOf(p,x0),r=hearShout(p,kind,x,{now:k,solo,random:vs?.fate});takeShout(p,kind,r,k);heard.push({p,x,...r})}
  // Three of them answer aloud at most, the clearest first; the others show it in how they play.
  const loud=[...heard].sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).filter((r,i,l)=>i<1||l.findIndex(q=>q.tone===r.tone)===i||i<3).slice(0,3)
  for(const r of loud){r.word=answerTo(kind,r.tone,r.x,used);used.push(r.word);r.p.react={word:r.word,tone:r.tone,good:r.tone==='good',until:steps+200}}
  said[s]={kind,text:tally(kind,heard),to:solo?list[0].name:'',loud:loud.map(r=>({name:r.p.name,word:r.word,tone:r.tone}))}
  log(SHORT[s]+' · 벤치 "'+SHOUTS[kind].line+'"'+(solo?' ('+list[0].name+')':'')+' '+said[s].text,'yell',s);quietSince=k
  loud.forEach((r,i)=>murmurs.push({at:steps+26+i*22,text:r.p.name+' "'+r.word+'"',tone:r.tone,s}))
  if(typeof call==='function'&&audible()){const at={x:s?6:-6,z:10,s,i:4};call(SHOUTS[kind].voice,at,.8,0);const y=loud.find(r=>r.tone!=='bad');if(y){const m=sim.all.find(q=>q.info===y.p);if(m)setTimeout(()=>audible()&&call(['ya','joa','eoi'],m,.42,0),650)}}
  if(Math.random()<EGG_CHANCE){const [line,back]=EGGS[Math.floor(Math.random()*EGGS.length)],who=list[Math.floor(Math.random()*list.length)];murmurs.push({at:steps+130,text:SHORT[s]+' · 벤치 "'+line+'"',s},{at:steps+170,text:who.name+' "'+back[Math.floor(Math.random()*back.length)]+'"',tone:'mid',s})}
  murmurs.sort((a,b)=>a.at-b.at)
  return said[s]
}
// Answers come a moment later, one after the other.
function murmur(){while(murmurs.length&&murmurs[0].at<=steps){const m=murmurs.shift();log(m.text,'reply'+(m.tone?' tone-'+m.tone:''),m.s)}}
function say(kind){
  if(!editable())return
  const done=shout(desk,kind,audience());render();if(!done)return
  if(!$('yell').hidden)setTimeout(closeYell,320)
  if($('sheet').open)setTimeout(()=>$('sheet').open&&$('sheet').close(),2600)
}
function renderShout(){
  if(picked!==null&&picked>4&&$('sheet').open)picked=null
  const one=picked!==null&&picked<5?teams[desk][picked]:null,gap=shoutGap(TOTAL),left=k?shoutWait(desk):0,live=k>0&&k<TOTAL,ready=live&&left<=0&&editable(),last=said[desk],box=$('shout')
  $('shoutTo').textContent=one?one.name+'에게만':'뛰는 선수 모두에게'
  $('shouts').querySelectorAll('button').forEach(b=>{b.disabled=!ready;b.setAttribute('aria-pressed',!ready&&live&&last?.kind===b.dataset.shout)})
  const chip=$('shoutChip');chip.className='chip '+(ready?'ok':'hold');chip.textContent=!live?(k?'경기 끝':'경기 전'):desk&&aiCoral?'AI 지휘':ready?'지금 가능':clockOf(left)+' 남음'
  $('sheetTeam').hidden=!!tie||!!vs;$('sheetTeam').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.team===desk))
  const who='<button data-who="" aria-pressed="'+!one+'">모두</button>'+teams[desk].slice(0,5).map((p,i)=>'<button data-who="'+i+'" aria-pressed="'+(p===one)+'">'+arrow(p)+p.name+'</button>').join('')
  if($('shoutWho').dataset.now!==who){$('shoutWho').dataset.now=who;$('shoutWho').innerHTML=who}
  $('shoutWho').hidden=live&&left>0
  // While he waits: how long, and what came back from the pitch.
  $('shoutCool').hidden=!(live&&left>0&&editable());$('shoutCool').style.setProperty('--v',100*(1-left/gap)+'%');$('shoutCool').querySelector('b').textContent=clockOf(left)
  const back=live&&left>0&&last?.loud?'<p>'+(last.to?last.to+', ':'')+last.text+'</p>'+last.loud.map(r=>'<li class="'+r.tone+'"><b>'+r.name+'</b><span>'+r.word+'</span></li>').join(''):'';if($('shoutBack').dataset.now!==back){$('shoutBack').dataset.now=back;$('shoutBack').innerHTML=back}
  $('shoutNote').textContent=!live?(k?'경기가 끝났습니다.':'킥오프하면 외칠 수 있습니다.'):desk&&aiCoral?'AI 감독이 알아서 외칩니다.':ready?momentText(audience(),momentFor(desk)):''
  box.classList.toggle('cooling',live&&left>0)
  const h=$('hudShout'),wait=k?shoutWait(vs?.side??0):0;h.hidden=!live||half||!!so||replay!==null;h.disabled=wait>0;{const t=wait>0?'외침 '+clockOf(wait):'외침';if(h.textContent!==t)h.innerHTML=t.replace(/\d+:\d+/,'<i>$&</i>')}h.setAttribute('aria-expanded',!$('yell').hidden);fitHud();$('shoutKey').disabled=h.disabled||h.hidden;$('shoutKey').textContent=h.textContent
  if(!live&&!$('yell').hidden)setTimeout(closeYell)
}
function undo(){if(!lastSwap)return;const {i,j}=lastSwap;swap(i,j,true);if(k)log(TEAM[desk]+' 교체 취소');lastSwap=null;render()}
function renderDesk(){
  const a=teams[desk],plan=planOf(desk),f=FORMATIONS[plan.shape],can=editable()
  $('desk').dataset.team=desk
  for(const s of [0,1]){
    const t=$('tab'+s);t.setAttribute('aria-selected',s===desk);t.tabIndex=s===desk?0:-1
    t.querySelector('small').textContent=(s&&aiCoral?'AI, ':'')+FORMATIONS[planOf(s).shape].name+(s&&aiCoral||vs&&s!==vs.side?'':' '+STYLES[styleOf(s)][0])
  }
  $('panel').setAttribute('aria-labelledby','tab'+desk)
  const html=desk&&aiCoral?foeBrief():vs&&desk!==vs.side?vsFoe():orderPanel(planNow(desk),{can,names:a.slice(0,5),bonds:tie&&!desk&&!running&&k<TOTAL&&replay===null?tie.c:null,know:tie&&!desk?tie.c.know:null,power:{on:powers[desk],live:!!k&&k<TOTAL},coach:!!tie&&!desk&&can}),brief=$('brief')
  if(brief.dataset.now!==html){brief.dataset.now=html;brief.innerHTML=html}
  const board=$('board'),spots=SPOTS[f.name]
  if(board.querySelectorAll('.token').length!==6)board.innerHTML=Array.from({length:5},(_,i)=>'<button class="token" data-i="'+i+'"><i></i><b></b><small></small><span class="cond">'+ARROW+'</span><em></em><q></q></button>').join('')+'<div class="token gk" style="left:50%;top:92%"><i>GK</i></div>'
  board.querySelectorAll('button').forEach((el,i)=>{
    const queued=queuedAt(desk,i),p=boardPlayer(desk,i),off=p.pos!==f.roles[i]
    el.style.left=spots[i][0]+'%';el.style.top=subsY(spots[i][1])+'%';el.disabled=!can;el.style.opacity=1
    el.classList.toggle('off',off);el.setAttribute('aria-pressed',picked===i)
    el.setAttribute('aria-label',f.roles[i]+' 자리, '+p.name+', 체력 '+Math.round(p.energy)+'%, 컨디션 '+CONDITIONS[p.cond].name);el.children[3].dataset.cond=p.cond
    el.children[0].textContent=p.no;el.children[1].textContent=p.name;{const v=sheetLevel(p.ca);if(el.dataset.ca!==v){el.dataset.ca=v;el.children[4].innerHTML=v}};{const v=queued?'':keenTag(p);if(el.dataset.keen!==v){el.dataset.keen=v;el.children[5].innerHTML=v}};el.classList.toggle('leaving',!!queued);el.dataset.card=p.card||'';el.classList.toggle('vacant',!!(k&&sim.benched(desk,i)))
  })
  // Our keeper has his days too.
  {const g=board.querySelector('.token.gk'),v=tie&&!desk?arrow({cond:keeperDay(tie.c)}):'';if(g.dataset.day!==v){g.dataset.day=v;g.innerHTML='<i>GK</i>'+v}}
  const need=picked!==null&&picked<5?f.roles[picked]:null
  // With a starter chosen, the men who fit his place come first. Otherwise the bench reads front to back.
  const line=['공격','미드','수비'],good=p=>p.ca+9.5*(CONDITIONS[p.cond].lift+(p.keen||0))-Math.max(0,70-p.energy)*.65
  const benchHtml=a.slice(5).map((_,n)=>[benchPlayer(desk,n+5),n+5]).sort(([p],[q])=>(need?(q.pos===need)-(p.pos===need):0)||line.indexOf(p.pos)-line.indexOf(q.pos)||good(q)-good(p)).map(([p,i])=>{
    const queued=queuedBenchAt(desk,i),status=queued?'교체 아웃 대기':p.card===2?'퇴장':posTag(p.pos)
    return '<button class="sub'+(queued?' ready':p.pos===need?' fit':'')+'" data-i="'+i+'" aria-pressed="'+(picked===i&&!queued)+'"'+(queued?' aria-disabled="true" title="교체 완료 후 다시 투입할 수 있습니다."':'')+(can&&p.card!==2?'':' disabled')+(p.card?' data-card="'+p.card+'"':'')+' aria-label="'+p.name+', '+(queued?queued.inn.name+' 투입 시 벤치 이동, 교체 아웃 대기, ':'')+p.pos+', 능력 '+(insider||draftPage?p.ca:'별 '+rating(p.ca)+'개')+', 컨디션 '+CONDITIONS[p.cond].name+keenSay(p)+'"><i>'+p.no+'</i><b>'+p.name+arrow(p)+'</b><em>'+sheetLevel(p.ca)+'</em><small>'+status+'</small><u></u>'+keenTag(p)+'</button>'
  }).join('')
  if($('bench').dataset.now!==benchHtml){$('bench').dataset.now=benchHtml;$('bench').innerHTML=benchHtml}
  $('aiRow').hidden=desk===0;$('ai').checked=aiCoral
  renderPick();renderShout();energy();bondBoard();fitSubs()
}
function renderPick(){
  const box=$('pick'),queued=picked!==null&&picked<5?queuedAt(desk,picked):null,outgoing=picked!==null&&picked>=5?queuedBenchAt(desk,picked):null,p=picked===null?null:previewPlayer(desk,picked)
  if(p){
    const best=ATTRIBUTES.filter(([key])=>key in p.at).sort((x,y)=>p.at[y[0]]-p.at[x[0]]).slice(0,3).map(x=>x[1]).join(', ')
    box.innerHTML='<div><b>'+p.name+'</b> <small style="display:inline">'+(insider?'CA '+p.ca:stars(p.ca))+(k&&picked<5&&!queued&&hasMark(p)?', 평점 '+matchMark(p).toFixed(1):'')+'</small><small class="state">'+arrow(p)+'컨디션 '+CONDITIONS[p.cond].name+(queued?', '+queued.out.name+' 대신 투입 대기':outgoing?', 교체 아웃 대기':k&&picked<5?', 사기 '+moodName(p.mood):'')+keenTag(p)+'</small><small>'+best+'</small></div>'+(editable()?'<button data-card="'+p.name+'">지침</button>':'')+(editable()&&phone.matches?'':'<button class="quiet" data-profile="'+p.id+'">프로필</button>')+'<button data-cancel>취소</button>'
  }else if(waiting.some(w=>w.s===desk)){
    box.innerHTML='<div><b>교체 대기</b><small>'+waiting.filter(w=>w.s===desk).map(w=>w.out.name+' → '+w.inn.name).join(', ')+'</small><small>킥인·코너킥·골아웃 때 교체합니다.</small></div>'+(desk&&aiCoral?'':'<button data-recall>취소</button>')
  }else if(lastSwap&&lastSwap.side===desk)box.innerHTML='<p style="color:var(--ink)">'+lastSwap.text+'</p><button data-undo>되돌리기</button>'
  else box.innerHTML='<p'+(k<TOTAL&&replay===null&&!(desk&&aiCoral)?' class="tip"':'')+'>'+(k===TOTAL?'경기가 끝났습니다.':replay!==null?'다시보기가 끝나면 지휘할 수 있습니다.':desk&&aiCoral?'AI가 지휘하고 있습니다.':tired())+'</p>'
}
// Point out starters having a bad day, so the manager can weigh up a change.
function tired(){
  const poor=teams[desk].slice(0,5).filter(p=>p.cond<2).sort((a,b)=>a.cond-b.cond)
  return !k&&poor.length?'컨디션이 나쁜 선발: '+poor.map(p=>p.name+'('+CONDITIONS[p.cond].name+')').join(', ')+'. 바꿀지 정하세요.':half&&breath?'하프타임에 전원 체력이 '+breath.n+' 회복됐습니다.':'교체할 선수를 전술판에서 고르세요.'
}
function energy(){
  const a=teams[desk],roles=slots(desk)
  $('board').querySelectorAll('button').forEach((el,i)=>{
    const queued=queuedAt(desk,i),p=boardPlayer(desk,i),r=!queued&&p.react&&steps<p.react.until?p.react:null
    const gone=k?sim.benched(desk,i):null;const under=gone?gone.left<Infinity?mmss(Math.max(0,gone.left))+' 뒤 투입':'퇴장':queued?'투입 대기':r?r.word:p.pos!==roles[i]?'원래 '+posTag(p.pos):posTag(roles[i]);if(el.children[2].dataset.now!==under){el.children[2].dataset.now=under;el.children[2].innerHTML=under}
    el.setAttribute('aria-label',roles[i]+' 자리, '+p.name+(queued?', '+queued.out.name+' 대신 투입 대기':'')+', 능력 '+(insider||draftPage?p.ca:'별 '+rating(p.ca)+'개')+', 체력 '+Math.round(p.energy)+'%, 컨디션 '+CONDITIONS[p.cond].name+keenSay(p))
    el.classList.toggle('glad',!!r?.good);el.classList.toggle('hurt',!!r&&!r.good)
  })
  renderShout();renderEffect();renderNext();renderAdvice();renderThumb();drawCoach();drawQuick();drawRest();drawLegs()
}
function render(){
  if(!sim)return
  const done=k===TOTAL
  document.documentElement.classList.toggle('live',k>0&&!done);document.documentElement.classList.toggle('over',done)
  $('play').textContent=vs?vsWord():done?(tie?'결과 보기':'다시 경기하기'):running?'일시정지':half?nextLeg():so&&!so.list.length?'승부차기 시작':k?'계속하기':'킥오프'
  {const h=$('hudPower'),s=vs?.side??0;h.hidden=!!so||!(powers[s]||lateFor(s));h.innerHTML=powers[s]?'키퍼 복귀':'파워<wbr>플레이';h.setAttribute('aria-pressed',powers[s])}
  $('hudPlay').textContent=$('play').textContent;fitHud()
  $('timeout').hidden=!k||done;$('timeout').disabled=!running||!!vs&&!vsCanStop()
  $('replay').hidden=!reel.length;$('replay').textContent=replay!==null?'경기로 돌아가기':'골 다시보기'
  $('prep').hidden=k>0;$('resultCard').hidden=!done;document.querySelector('.transport .seg').hidden=done
  $('cele').hidden=true;if(!$('party').hidden)openParty(false)
  $('reset').hidden=!k||done;renderLength()
  if(vs)vsLook();scoreboard();renderDesk();drawQuick()
}

/* ---------- squads ---------- */
function orderTeam(team,s){
  const rest=[...team].sort((a,b)=>b.ca-a.ca)
  const first=slots(s).map(role=>{const j=rest.findIndex(p=>p.pos===role);return j<0?null:rest.splice(j,1)[0]})
  return first.map(p=>p||rest.shift()).concat(rest)
}
function draft(mix){
  const out=[[],[]];let side=0
  for(const pos of ['수비','미드','공격']){
    const list=P.filter(p=>p.on&&p.pos===pos).sort((a,b)=>b.ca-a.ca)
    if(mix)for(let i=list.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
    else side=pos==='미드'?1:0
    list.forEach((p,i)=>{out[side].push(p);if(mix||i%2===0)side=1-side})
  }
  teams=out.map((t,s)=>orderTeam(t,s));start()
}
let assignment=[]
function drawPool(){
  const n=[0,1].map(s=>assignment.filter(v=>v===s).length)
  $('count').textContent='그린 '+n[0]+'명, 레드 '+n[1]+'명';$('applyPick').disabled=Math.min(...n)<5
  $('pool').innerHTML=P.filter(p=>p.on).map(p=>'<div class="choice"><span>'+p.name+'<small>'+posTag(p.pos)+' '+(insider?p.ca:stars(p.ca))+'</small></span><div class="seg" role="group" aria-label="'+p.name+'">'+[[0,'그린'],[1,'레드'],[-1,'불참']].map(([s,t])=>'<button data-id="'+p.id+'" data-side="'+s+'" aria-pressed="'+(assignment[p.id]===s)+'">'+t+'</button>').join('')+'</div></div>').join('')
}
function applyRoll(){
  const r=readRoll($('roll').value),note=$('rollNote')
  if(!r.players.length){note.textContent='명단에서 아는 이름을 찾지 못했습니다. 이름이 한 줄에 하나씩 있거나 쉼표로 나뉘어 있으면 됩니다.';return}
  const fixed=[0,1].map(s=>r.players.filter(([,t])=>t===s).map(([p])=>p)),free=r.players.filter(([,t])=>t===null).length,split=balance(r.players.map(([p])=>p),fixed)
  assignment=P.map(p=>p.on?split.findIndex(t=>t.includes(p)):null)
  const lines=[r.players.length+'명을 찾았습니다. '+(!r.hasTeams?'팀 표시가 없어 실력과 포지션이 비슷하게 나눴습니다. 다시 누르면 다르게 나눕니다.':free?'적힌 팀대로 넣고, 팀이 없는 '+free+'명은 자동으로 나눴습니다.':'적힌 팀대로 넣었습니다.')]
  if(r.benched.length)lines.push('장기 휴면이라 뺀 선수: '+r.benched.map(p=>p.name).join(', '))
  if(r.absent.length)lines.push('불참: '+r.absent.map(p=>p.name).join(', '))
  note.textContent='';lines.forEach(t=>{const p=document.createElement('p');p.textContent=t;note.append(p)})
  for(const u of r.unknown){
    const p=document.createElement('p');p.textContent=u.text+(u.guess?', 이름이 다릅니다. ':', 선수단에 없는 이름입니다.')
    if(u.guess){
      const b=document.createElement('button');b.textContent=u.guess.name+' 넣기';b.disabled=!u.guess.on
      b.onclick=()=>{const n=[0,1].map(s=>assignment.filter(v=>v===s).length);assignment[u.guess.id]=u.side??(n[0]<=n[1]?0:1);p.textContent=u.guess.name+' 선수를 넣었습니다.';drawPool()};p.append(b)
    }
    note.append(p)
  }
  drawPool()
}
/* ---------- result picture ---------- */
let cardBlob=null
async function openCard(){
  const box=$('cardView');cardBlob=null;box.textContent='이미지를 만들고 있습니다.';$('saveCard').disabled=true;$('shareCard').hidden=true;$('card').showModal()
  try{
    const c=await drawCard({teams,stats:sim.stats,goals,names:TEAM,crests:tie?[crestSrc('jalapeno'),tie.src]:undefined,wager:tie?'':wagerText()});cardBlob=await new Promise(r=>c.toBlob(r,'image/png'))
    const i=new Image();i.alt='경기 결과 '+sim.stats.map(s=>s.goals).join(' 대 ');i.src=URL.createObjectURL(cardBlob);box.replaceChildren(i);$('saveCard').disabled=false
    $('shareCard').hidden=!!window.claude?.use||!navigator.canShare?.({files:[new File([cardBlob],'jalapeno-fc.png',{type:'image/png'})]})
  }catch(e){console.warn(e);box.textContent='이미지를 만들지 못했습니다. 닫고 다시 눌러 주세요.'}
}
async function saveCard(){if(!cardBlob)return;const r=await giveFile(new File([cardBlob],'jalapeno-fc.png',{type:'image/png'}),false);if(r==='blocked')$('saveCard').textContent='이 화면에서는 저장할 수 없습니다'}
async function shareCard(){try{await navigator.share({files:[new File([cardBlob],'jalapeno-fc.png',{type:'image/png'})]})}catch{}}
function cancelPreview(){previewId++;$('preview').hidden=true;$('predict').disabled=false}
async function predict(){
  const id=++previewId,box=$('preview'),setup=[0,1].map(s=>({roles:slots(s),style:styleOf(s),pattern:patternOf(s),defence:defenceOf(s)})),lineup=teams.map(t=>t.slice(0,5))
  const wins=[0,0,0],goals=[0,0],scores=[];box.hidden=false;$('predict').disabled=true
  for(let i=0;i<10;i++){
    box.textContent='예측하는 중 '+(i+1)+' / 10';await new Promise(r=>setTimeout(r,16));if(id!==previewId)return
    const copies=lineup.map(t=>t.map(p=>({...p,energy:100}))),trial=matchEngine(copies,s=>setup[s].roles,s=>setup[s].style,()=>{},Math.random,s=>setup[s].pattern,fatigue(),null,SHORT,s=>setup[s].defence,undefined,undefined,undefined,undefined,tieHands())
    for(let f=0;f<TOTAL;f++){if(f===HALF){trial.secondHalf();copies.flat().forEach(p=>p.energy=Math.min(100,p.energy+15))}trial.step();while(trial.whistle)trial.step()}
    const [g,c]=trial.stats.map(s=>s.goals);wins[g>c?0:g===c?1:2]++;goals[0]+=g;goals[1]+=c;scores.push(g+':'+c)
  }
  const words=['그린 '+wins[0]+'승',wins[1]+'무','레드 '+wins[2]+'승']
  box.innerHTML='<b>평균 '+goals.map(g=>(g/10).toFixed(1)).join(' : ')+'</b><div class="odds">'+wins.map((w,i)=>w?'<span style="flex:'+w+'">'+words[i]+'</span>':'').join('')+'</div><ul class="scores">'+scores.map(x=>'<li>'+x+'</li>').join('')+'</ul><small>지금 선발과 전술로 교체 없이 10경기를 치른 결과입니다.</small>'
  $('predict').disabled=false
}

/* ---------- celebrations ---------- */
function pickStyle(name){
  const own=choices[name]
  if(CELEBRATIONS[own])return CELEBRATIONS[own]
  // A father rocks the baby more often than others do.
  if(DADS.includes(name)&&Math.random()<.35)return CELEBRATIONS[lastStyle=CELEBRATIONS.findIndex(x=>x.name==='아기 어르기')]
  const bag=CELEBRATIONS.flatMap(x=>x.id===lastStyle?[]:Array(x.often||1).fill(x.id)),n=bag[Math.floor(Math.random()*bag.length)]
  return CELEBRATIONS[lastStyle=n]
}
function openParty(open){
  $('party').hidden=!open;$('cele').setAttribute('aria-expanded',open)
  if(!open){demo=null;return}
  const sel=$('partyPlayer'),was=sel.value
  sel.innerHTML='<option value="">모든 선수</option>'+[0,1].map(s=>'<optgroup label="'+TEAM[s]+'">'+teams[s].map(p=>'<option value="'+p.name+'">'+p.name+'</option>').join('')+'</optgroup>').join('')
  sel.value=was;if(sel.selectedIndex<0)sel.value='';renderParty()
}
function renderParty(){
  const name=$('partyPlayer').value,own=name&&CELEBRATIONS[choices[name]]?choices[name]:-1
  $('styles').innerHTML=(name?'<button data-style="-1" aria-pressed="'+(own<0)+'">무작위</button>':'')+[...CELEBRATIONS.slice(20),...CELEBRATIONS.slice(0,20)].map(c=>'<button data-style="'+c.id+'"'+(name?' aria-pressed="'+(own===c.id)+'"':'')+'>'+c.name+'</button>').join('')
  $('partyNote').textContent=name?(own<0?name+' 선수는 골을 넣을 때마다 무작위로 합니다.':name+' 선수의 세레머니는 '+CELEBRATIONS[own].name+'입니다.'):'누르면 경기장에서 미리 봅니다. 선수를 고르면 그 선수의 세레머니로 정해집니다.'
}
function setStyle(id){
  const name=$('partyPlayer').value
  if(name){
    if(id<0)delete choices[name];else choices[name]=id
    try{localStorage.setItem('jfc-celebrations',JSON.stringify(choices))}catch{}
    renderParty();$('styles').querySelector('[data-style="'+id+'"]').focus({preventScroll:true})
  }
  if(id>=0){if(flat)setCamera(0);demo={style:CELEBRATIONS[id],name,at:performance.now()}}
}
// Preview: one player performs on an otherwise still pitch.
function demoShot(now){
  const t=(now-demo.at)/1000,s=demo.style,all=sim.all.map(p=>({...p,name:p.name,info:p.info,vx:0,vz:0,ax:0,az:0}))
  const j=Math.max(0,all.findIndex(p=>p.name===demo.name))||(desk?11:5),p=all[j],info=P.find(x=>x.name===demo.name)
  if(info){p.name=info.name;p.info=info}
  Object.assign(p,{x:0,z:5.2,heading:0,prep:0,kick:0,back:false,lean:0,sweep:0,move:''})
  if(s.move==='slide'){const v=s.speed*.82,u=Math.min(t,v/s.brake);p.z=1.5+v*u-.5*s.brake*u*u}
  else if(s.move==='fly'){const a=t*1.5;p.x=2.4*Math.sin(a);p.z=4+1.6*Math.sin(2*a);p.vx=3.6*Math.cos(a);p.vz=4.8*Math.cos(2*a)*.8;p.heading=Math.atan2(p.vx,p.vz)}
  else if(s.move==='moonwalk'){p.heading=Math.PI/2;p.x=2-1.15*t;p.vx=-1.15}
  else if(s.move==='roll')p.z=3.6+2.1*Math.max(0,Math.min(t,1.1)-.2)
  // Anyone standing in the way steps back.
  all.forEach((q,n)=>{if(n!==j&&Math.abs(q.x)<5&&q.z>-1)q.z-=6})
  if(s.row)[-1.05,1.05,-2.1,2.1].forEach((dx,k)=>{const q=all.filter((q,n)=>n!==j&&n%6&&(n>5)===(j>5))[k];if(q)Object.assign(q,{x:p.x+dx,z:p.z,heading:0,prep:0,kick:0,lean:0,sweep:0,move:'',inRow:true})})
  return {live:{all,ball:sim.ball,result:null,elapsed:sim.elapsed,attack:sim.attack,owner:null,play:null},before:null,alpha:1,started:true,scale:1,demo:{p,style:s,t}}
}

/* ---------- 2D board ---------- */
function drawFlat({live,before:b,alpha,started}){
  const c=$('flat'),r=Math.min(devicePixelRatio,2),W=c.clientWidth,H=c.clientHeight;if(!W||H<60)return
  if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=W*r;c.height=H*r}
  const g=c.getContext('2d'),m=Math.min(W/44,(H-30)/22.5),X=x=>W/2+x*m,Z=z=>H/2-14+z*m
  g.setTransform(r,0,0,r,0,0);const abroad=!!tie&&onWorld(tie.c),out=!abroad&&venue==='out';g.fillStyle=abroad?'#c79a63':out?'#35692b':'#26462c';g.fillRect(0,0,W,H);g.fillStyle=abroad?'#2b70b6':out?'#4a8a38':'#dcb67f';g.fillRect(X(-20),Z(-10),40*m,20*m)
  g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,.08*m);g.strokeRect(X(-20),Z(-10),40*m,20*m)
  g.beginPath();g.moveTo(X(0),Z(-10));g.lineTo(X(0),Z(10));g.stroke();g.beginPath();g.arc(X(0),Z(0),3*m,0,7);if(abroad){g.fillStyle='#0f1c33';g.fill()}g.stroke()
  if(abroad){g.textAlign='center';g.textBaseline='middle';g.fillStyle='#d6b46c';g.font='800 '+Math.round(1.5*m)+'px system-ui,sans-serif';g.fillText('WFCC',X(0),Z(0))}
  for(const e of [-1,1]){
    g.beginPath();g.moveTo(X(20*e),Z(-7.9));g.arc(X(20*e),Z(-1.9),6*m,-Math.PI/2,e>0?Math.PI:0,e>0);g.lineTo(X(14*e),Z(1.9));g.arc(X(20*e),Z(1.9),6*m,e>0?Math.PI:0,Math.PI/2,e>0);g.fillStyle=abroad?'#0f1c3380':'#26462c40';g.fill();g.stroke()
    g.fillStyle=live.result?.kind==='goal'&&live.result.d===e?'#1fd286':'#ffffff55';g.fillRect(X(e>0?20:-21.2),Z(-1.9),1.2*m,3.8*m);g.strokeRect(X(e>0?20:-21.2),Z(-1.9),1.2*m,3.8*m)
  }
  const at=(p,o)=>o&&Math.hypot(p.x-o.x,p.z-o.z)<2?{x:o.x+(p.x-o.x)*alpha,z:o.z+(p.z-o.z)*alpha}:p,R=Math.max(9,.62*m)
  g.textAlign='center';g.textBaseline='middle'
  const cast=[...live.all,...(live.subs||[]).map(v=>v.ghost)]
  cast.forEach((p,j)=>{
    if(p.gone)return
    const q=at(p,b?.all[j]),x=X(q.x),y=Z(q.z),side=j>11?live.subs[j-12].s:+(j>5),gk=j<12&&j%6===0
    const shirtColor=gk?(side?'#24282c':'#e5b44c'):SHIRT[side]
    g.fillStyle=shirtColor
    // The wedge shows which way the player is facing.
    g.beginPath();g.moveTo(x+Math.sin(p.heading)*R*1.6,y+Math.cos(p.heading)*R*1.6);g.arc(x,y,R,Math.PI/2-p.heading-.7,Math.PI/2-p.heading+.7);g.fill()
    g.beginPath();g.arc(x,y,R,0,7);g.fill();g.lineWidth=live.owner===p?3:1.5;g.strokeStyle='#fff';g.stroke()
    g.fillStyle=typeof lightHex==='function'&&lightHex(shirtColor)>.68?'#15201a':'#fff';g.font='700 '+Math.round(R)+'px system-ui,sans-serif';g.fillText(gk?'1':p.no??p.info.no,x,y+.5)
    {const card=p.card??p.info?.card;if(card&&!gk){g.fillStyle=card===2?'#d8262c':'#ffd21f';g.fillRect(x-R*1.35,y-R*1.35,R*.55,R*.78)}}
    g.fillStyle=abroad?'#fff':'#15201a';g.font='600 '+(W<500?10:12)+'px system-ui,sans-serif';if(!gk&&tagsOn){
      const ty=y+R+(W<500?7:9),c=p.cond??p.info?.cond;g.fillText(p.name,x,ty)
      if(c!==undefined&&c!==2){
        g.save();g.translate(x+R*.95,y-R*.95);g.beginPath();g.arc(0,0,R*.62,0,7);g.fillStyle='#15201a';g.fill();g.rotate((4-c)*Math.PI/4);g.scale(R/13,R/13)
        g.beginPath();g.moveTo(0,5);g.lineTo(0,-5);g.moveTo(-4,-1);g.lineTo(0,-5);g.lineTo(4,-1);g.lineWidth=2;g.strokeStyle=['#ff7d74','#ffbf5e','','#1fd286','#1fd286'][c];g.stroke();g.restore()
      }
    }
  })
  const o=at(live.ball,b?.ball);g.beginPath();g.arc(X(o.x),Z(o.z),Math.max(4,.24*m),0,7);g.fillStyle='#fff';g.fill();g.lineWidth=1.5;g.strokeStyle='#15201a';g.stroke()
}
function setCamera(v){
  flat=v==='flat';$('flat').hidden=!flat;if(stage){stage.enabled=!flat;if(!flat)stage.cam=+v}
  $('routes').hidden=flat;document.querySelectorAll('[data-cam]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cam===String(v)))
}

/* ---------- events ---------- */
$('lineup').onclick=()=>$('lineup').close();$('lineup').addEventListener('close',()=>{clearTimeout(introTimer);if(!k&&introduced&&view==='match')huddleFirst()||run();else introduced=false})
$('play').onclick=toggle
$('timeout').onclick=()=>{if(vs)return vsAsk('t',vs.side);pause();log('작전 시간');if(matchMedia('(max-width:1060px)').matches)$('desk').scrollIntoView({behavior:'smooth'})}
$('advice').onclick=()=>takeAdvice()
$('coachKey').onclick=()=>{coachOpen=!coachOpen;drawCoach()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.tab)}
$('thumb').onclick=e=>{const act=e.target.closest('button')?.dataset.act;if(act==='play'||act==='again')toggle();else if(act==='card')openCard();else if(act==='advice')takeAdvice();else if(act==='subs')setTab('subs');else if(act==='shout')openShout();else if(act==='power')setPower(desk,!powers[desk])}
$('sheetTeam').onclick=e=>{const b=e.target.closest('button');if(b)selectDesk(+b.dataset.team)}
$('shoutWho').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.who;picked=i===''?null:+i;render();$('shoutWho').querySelector('[data-who="'+i+'"]').focus()}
$('replay').onclick=()=>{running=false;replay=replay===null?0:null;clockAt=performance.now();render()}
$('cele').onclick=()=>openParty($('party').hidden)
$('partyPlayer').onchange=()=>{demo=null;renderParty()}
$('styles').onclick=e=>{const b=e.target.closest('button');if(b)setStyle(+b.dataset.style)}
$('skip').onclick=()=>show?skipShow():so?soWait=Math.min(soWait,1):sim.skip()
$('reset').onclick=restart;$('shuffle').onclick=()=>draft(true);$('predict').onclick=predict
$('findRoll').onclick=applyRoll
$('resultCard').onclick=openCard;$('saveCard').onclick=saveCard;$('shareCard').onclick=shareCard
$('assign').onclick=()=>{$('rollNote').textContent='';assignment=P.map(p=>p.on?teams.findIndex(t=>t.includes(p)):null);drawPool();$('picker').showModal()}
$('pool').onclick=e=>{const b=e.target.closest('button');if(!b)return;const {id,side}=b.dataset;assignment[+id]=+side;drawPool();$('pool').querySelector('[data-id="'+id+'"][data-side="'+side+'"]').focus()}
$('clearPick').onclick=()=>{assignment=P.map(p=>p.on?-1:null);drawPool()}
$('applyPick').onclick=()=>{teams=[0,1].map(s=>orderTeam(P.filter(p=>p.on&&assignment[p.id]===s),s));$('picker').close();start()}
$('help').onclick=$('help2').onclick=()=>{$('guide').showModal();$('guide').querySelector('.prose').scrollTop=0}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}))
function setSpeed(v,save=true){speed=v;if(save)try{localStorage.setItem('jfc-speed',v)}catch{};document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.speed===v));$('hudSpeed').textContent=$('speedCycle').textContent=v+'×';$('speedCycle').setAttribute('aria-label','진행 속도 '+v+'배. 누르면 바뀝니다');renderLength()}
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.speed))
document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>setCamera(b.dataset.cam))
$('venue').onclick=e=>{const b=e.target.closest('[data-venue]');if(b)setVenue(b.dataset.venue)}
/* Hour and weather. Left at random, every match draws its own; a career goes by its calendar. */
function fillSky(){
  for(const [id,k,list] of [['skyPart','part',PARTS],['skyLook','look',SKIES]]){const el=$(id);el.innerHTML='<option value="">랜덤</option>'+Object.entries(list).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');el.value=skyWant[k]||'';el.onchange=()=>{skyWant={...skyWant,[k]:el.value};try{localStorage.setItem('jfc-sky',JSON.stringify(skyWant))}catch{}newSky()}}
}
function newSky(){if(tie)return;skyNow=drawSky(skyWant);if(stage)stage.gate=[0,3,casualMood()];renderSky()}
// '해 질 녘, 맑음' for the line-up and the first line of the commentary
let slick=0
const SLICK_WORDS=['잔디 젖었다. 공이 평소보다 빨리 구른다. 패스는 발밑으로 줘라.','미끄럽다. 공이 쭉쭉 나가니까 옆줄 근처에서 조심해라.','비 온다. 공이 안 멈춘다. 한 발 먼저 움직여라.']
const skyWords=()=>{const m=tie?moodOf(tie.c):casualMood();return PARTS[m.part]+', '+(venue==='in'?'실내':SKIES[m.look])}
function renderSky(){
  const m=tie?moodOf(tie.c):casualMood(),inside=venue==='in';slick=inside?0:slickOf(m.look);$('skyRow').classList.toggle('fixed',!!tie)
  $('skyNote').textContent=inside?'실내라 날씨를 타지 않습니다.':(tie?'오늘은 ':'이번 경기는 ')+PARTS[m.part]+', '+SKIES[m.look]+(tie?'입니다. 경기 일정을 따릅니다.':'입니다.')+(slick?' 잔디가 미끄러워 공이 빨리 구릅니다.':'')
}
$('venueSwap').onclick=()=>setVenue(venue==='out'?'in':'out')
$('routes').onclick=()=>{const on=$('routes').getAttribute('aria-pressed')!=='true';$('routes').setAttribute('aria-pressed',on);if(stage)stage.routes=on}
document.querySelector('.teams').onclick=e=>{const b=e.target.closest('button');if(b)selectDesk(+b.dataset.team)}
document.querySelector('.teams').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();selectDesk(1-desk,true)}}
document.querySelector('.ground').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.closest('#brief'))return
  if(b.dataset.i)choose(+b.dataset.i)
})
// Instructions during the match. A change of one order is logged in its own words.
function setOrder(key,value,onPlan){
  if(!editable())return
  if(onPlan)return setPlan(key,value)
  plans[desk].orders={...plans[desk].orders,[key]:value};cancelPreview();const o=ORDERS.find(x=>x.key===key);if(k)log(TEAM[desk]+' 지침, '+o.name+' '+o.options().find(x=>same(x[0],value))[1]);render()
}
wireOrders($('brief'),{set:setOrder,pivot(i,v){const p=teams[desk][i];setPivot(plans[desk],i,p?.name,v);giveCards();const t=p.name+' 선수, '+(v?pivotOf(v)[1]+' 피보':'피보 역할 자동');if(k)log(TEAM[desk]+' 지침: '+t);note(t);render()},draw:()=>render(),post:i=>openDuty(i),seat(){teams[desk].slice(0,5).forEach((p,i)=>seatDuty(plans[desk],p.name,i));giveCards();note('개인 지침을 자리로 옮겼습니다.');render()},power:on=>setPower(desk,on),advise(){
  const a=coachOrders(tie.c);plans[0].orders={...a.orders};log(coachName+': "'+a.say+'" '+ordersText(a.orders),'aside');note(ordersText(a.orders));render()}})
/* What a place and the man in it have been told, and a word for him alone. The office opens the same sheet from the tactics page. */
// who: the number of a place, or a name. x: where the plan and the five come from, when it is not the match.
let dutyFor=null
function openDuty(who,x=null){
  // A man on the pitch stands in a place, and that comes first. One on the bench has only his own.
  const i=typeof who==='number'?who:teams[desk].findIndex(p=>p.name===who),post=i>=0&&i<5;dutyFor={x,tab:post?'post':'man',i,name:post?'':who}
  drawDuty();if(!$('duty').open)$('duty').showModal()
}
function drawDuty(){
  const D=dutyFor,x=D.x,team=x?x.team():teams[desk],plan=()=>x?x.plan():plans[desk]
  // The place stays the subject even when its man has just gone off; the man stays the subject wherever he goes.
  if(D.name)D.i=team.findIndex(p=>p.name===D.name);const p=team[D.i],place=D.i>=0&&D.i<5?D.i:null;if(!p&&place===null||!p&&D.name){$('duty').close();return}
  const post=place!==null&&(D.tab==='post'||!p),who=post?place:p.name,at=$('duty').open?$('duty').querySelector('.dutyBody')?.scrollTop||0:0,own=!p||desk&&tie&&!x?null:manNamed(p.name),live=!x&&k>0&&k<TOTAL,left=live?shoutWait(desk):0,n=dutyCount(plan(),who),spot=place===null?'':postName(plan().shape,place),mine=p?dutyCount(plan(),p.name):0
  $('duty').innerHTML='<header>'+(own?photo(own):'')+'<h2 id="dutyTitle">'+(post?spot:p.name)+'<small>'+(post?(p?'지금 '+p.name:'')+(p&&n?', ':'')+(n?'지침 '+n+'개':p?'':'지침 없음'):posTag(p.pos)+(n?'개인 지침 '+n+'개':'지침 없음'))+'</small></h2>'+(own&&!own.merc?'<a class="quiet" href="#'+(x?'member-'+own.id:'player-'+p.id)+'">프로필</a>':'')+'<button class="quiet" id="dutyClose">닫기</button></header><div class="dutyBody">'
    +(place!==null&&p?'<div class="seg dutyTabs" role="group" aria-label="누구에게 지시할지">'+[['post','이 자리에'],['man','이 선수에게']].map(([id,t])=>'<button data-dtab="'+id+'" aria-pressed="'+(id===(post?'post':'man'))+'">'+t+(dutyCount(plan(),id==='post'?place:p.name)?' '+dutyCount(plan(),id==='post'?place:p.name):'')+'</button>').join('')+'</div><p class="dutyNote">'+(post?'선수를 바꿔도 남고, 다음 선수가 이어받습니다.':'어느 자리에서든 지킵니다. 포지션 지침과 겹치면 이쪽이 먼저입니다.')+'</p>':'')
    +(live&&place!==null&&editable()?'<button class="second full" id="dutyShout"'+(left?' disabled':'')+'>'+(left?'외침은 '+clockOf(left)+' 뒤 가능':p.name+' 선수에게 외치기')+'</button>':'')
    +dutyRows(plan(),who,x?null:teams[1-desk].slice(0,5).map(q=>q.name),post?p?.name??null:place)+(!post&&place!==null&&mine?'<button class="second full" id="dutySeat">'+spot+' 자리 지침으로 옮기기</button>':'')+'<button class="second full" data-undo'+(n?'':' disabled')+'>모두 보통으로 되돌리기</button></div>';$('duty').querySelector('.dutyBody').scrollTop=at
  const told=what=>{if(x)x.done();else{giveCards();if(k)log(TEAM[desk]+what);render()}drawDuty()}
  $('dutyClose').onclick=()=>$('duty').close();$('duty').querySelector('a')?.addEventListener('click',()=>$('duty').close())
  $('duty').querySelectorAll('[data-dtab]').forEach(b=>b.onclick=()=>{D.tab=b.dataset.dtab;D.name=D.tab==='man'?p.name:'';drawDuty();$('duty').querySelector('[data-dtab="'+D.tab+'"]')?.focus({preventScroll:true})})
  wireDuty($('duty'),plan,who,(key,v)=>{told((post?' 포지션 지침, '+spot:' 개인 지침, '+p.name)+': '+(dutyText(plan(),who)||'지침 없음'));(key?$('duty').querySelector('[data-do="'+key+'"][data-v="'+v+'"]'):$('dutyClose'))?.focus({preventScroll:true})})
  if($('dutySeat'))$('dutySeat').onclick=()=>{seatDuty(plan(),p.name,place);D.tab='post';D.name='';told(' 포지션 지침, '+spot+': '+dutyText(plan(),place));$('dutyClose')?.focus({preventScroll:true})}
  if($('dutyShout'))$('dutyShout').onclick=()=>{$('duty').close();picked=place;if(phone.matches||document.documentElement.classList.contains('full'))openShout();else{render();$('shout').scrollIntoView({block:'nearest',behavior:'smooth'})}}
}
$('bench').onclick=e=>{const b=e.target.closest('button');if(b){const i=b.dataset.i;choose(+i);$('bench').querySelector('[data-i="'+i+'"]')?.focus({preventScroll:true})}}
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.card)openDuty(b.dataset.card);else if('undo' in b.dataset)undo();else if('recall' in b.dataset)recall();else if('cancel' in b.dataset){picked=null;render()}else location.hash='player-'+b.dataset.profile}
$('shouts').innerHTML=Object.entries(SHOUTS).map(([id,x])=>'<button data-shout="'+id+'"><span>'+x.line+'</span><small>'+x.aim+'</small></button>').join('')
$('shouts').onclick=e=>{const b=e.target.closest('button');if(b)say(b.dataset.shout)}
$('ai').onchange=e=>{aiCoral=e.target.checked;sitFoe();giveCards();picked=null;cancelPreview();if(k)log(aiCoral?'레드 FC를 AI가 지휘합니다':'레드 FC를 직접 지휘합니다');render()}
{
  // Stepper: click, press and hold, or arrow keys.
  let timer=0
  const stop=()=>{clearTimeout(timer);clearInterval(timer);timer=0}
  $('length').querySelectorAll('[data-step]').forEach(b=>{
    const step=()=>{setLength(halfMinutes+ +b.dataset.step);if(b.disabled)stop()}
    b.onpointerdown=e=>{if(e.button)return;step();timer=setTimeout(()=>{timer=setInterval(step,90)},420)}
    b.onpointerup=b.onpointerleave=b.onpointercancel=stop
    b.onclick=e=>{if(!e.detail)step()}
  })
  $('minutes').onkeydown=e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5}[e.key];if(d){e.preventDefault();setLength(halfMinutes+d)}}
}
/* ---------- full screen on a phone held sideways ---------- */
const sideways=matchMedia('(orientation:landscape) and (max-height:540px) and (pointer:coarse)')
// A keyboard can change the CSS viewport aspect ratio; only a real device orientation changes the layout.
function nativeSideways(){
  if(!sideways.matches)return false
  if(typeof window.orientation==='number')return Math.abs(window.orientation)===90
  const type=screen.orientation?.type;return !type||type.startsWith('landscape')
}
// `turned` lays the match on its side while the phone stays upright, for phones with rotation locked and browsers that cannot rotate.
let turned=false,tabBefore=''
function setFull(on){
  if(!on)drawMatchStats()
  const native=nativeSideways();on=on&&(native||turned)&&view==='match';if(!on||native)turned=false
  const root=document.documentElement;root.classList.toggle('full',on);root.classList.toggle('turned',turned);root.classList.toggle('lying',turned||native);if(!on){closeYell();closeQuick()}pocket();openMore(false);hudKey='';fitHud()
  // Full screen is the match itself, whichever tab was open when the phone was turned. Turned back, that tab is there again.
  const at=$('match').dataset.tab;if(on&&at!=='game'){tabBefore=at;setTab('game')}else if(!on&&tabBefore){const t=tabBefore;tabBefore='';if(view==='match')setTab(t)}
  if(on)toY(0);else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(typeof vsTalkFit==='function')vsTalkFit()
}
function syncSideways(){
  const real=nativeSideways()
  if(turned&&!real)return // portrait keyboard resizing is not a turn
  setFull(real&&!document.querySelector('dialog[open]:not(#vsCompose)'))
}
sideways.addEventListener('change',syncSideways)
addEventListener('orientationchange',()=>{setTimeout(syncSideways,80);setTimeout(syncSideways,300)})
// One round button on the pitch holds everything the match can do without.
const pocket=()=>document.documentElement.classList.toggle('pocket',phone.matches||document.documentElement.classList.contains('full'))
function openMore(on){
  if($('more').classList.contains('open')===on)return;if(on)closeQuick()
  $('more').classList.toggle('open',on);$('moreKey').setAttribute('aria-expanded',on);if(view==='match')(on?$('moreTitle'):$('moreKey')).focus({preventScroll:true})
}
$('moreKey').onclick=()=>openMore(true);$('moreClose').onclick=()=>openMore(false)
$('more').onclick=e=>{if(e.target===$('more')||e.target.closest('#replay,#cele,#reset,#help2,#shoutKey,a'))openMore(false);if(e.target.closest('#shoutKey'))openShout();if(e.target.closest('#cele')&&!$('party').hidden)toY(pageY()+$('party').getBoundingClientRect().top-document.querySelector('.stage').getBoundingClientRect().bottom-4)}
addEventListener('keydown',e=>{if(e.key==='Escape')openMore(false)})
$('expand').onclick=()=>{setFull(true);document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}
// Room taken at the top of an upright screen by whatever shows this page: padding it adds, or the Claude app's floating buttons.
function hostTop(){
  const pad=[document.documentElement,document.body].reduce((a,e)=>a+(parseFloat(getComputedStyle(e).paddingTop)||0),0)
  // Where the app already keeps its buttons above the page, that room is not taken twice.
  return Math.max(pad,/claude/.test(location.hostname+document.referrer+[...(location.ancestorOrigins||[])].join())?Math.max(0,112-Math.max(0,screen.height-innerHeight)):0)
}
$('turnKey').onclick=async()=>{
  document.documentElement.style.setProperty('--host',hostTop()+'px')
  turned=true;setFull(true)
  // Where the browser can rotate the screen itself, let it: the phone then reports landscape and `turned` steps aside.
  if(screen.orientation?.lock&&document.documentElement.requestFullscreen)try{await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{}
}
$('shrink').onclick=()=>{turned=false;setFull(false);screen.orientation?.unlock?.();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
// Name tags over the players, on the 3D pitch and in the 2D view.
let tagsOn=true
function setTags(on,save=true){
  tagsOn=on;document.documentElement.classList.toggle('noTags',!on);const b=$('tagKey');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'이름표 끄기':'이름표 켜기')
  if(save){try{localStorage.setItem('jfc-tags',on?'on':'off')}catch{}note(on?'이름표 켜짐':'이름표 꺼짐')}
}
$('tagKey').onclick=()=>setTags(!tagsOn)
$('hudPower').onclick=()=>{const s=vs?.side??0;setPower(s,!powers[s])}
$('hudPlay').onclick=toggle
$('hudShout').onclick=()=>{closeQuick();$('yell').hidden?openShout():closeYell()}
$('yellClose').onclick=closeYell
$('field').addEventListener('click',e=>{if(e.target.tagName==='CANVAS')closeYell()})
$('hudSpeed').onclick=$('speedCycle').onclick=()=>{const all=[1,1.25,1.5,2,5];setSpeed(all[(all.indexOf(speed)+1)%all.length])}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!vs)pause()})
document.addEventListener('keydown',e=>{
  if(e.code!=='Space'||view!=='match'||document.querySelector('dialog[open]')||e.target.closest('button,input,select,a,[role=spinbutton]'))return
  e.preventDefault();toggle()
})
function boot(){
  try{stage=arena($('field'))}catch(e){console.warn(e);setCamera('flat');document.querySelectorAll('[data-cam]:not([data-cam=flat])').forEach(b=>b.hidden=true)}
  $('loading').remove()
  try{choices=JSON.parse(localStorage.getItem('jfc-celebrations'))||{}}catch{}
  try{const w=JSON.parse(localStorage.getItem('jfc-sky'))||{};skyWant={part:PARTS[w.part]?w.part:'',look:SKIES[w.look]?w.look:''}}catch{}
  fillSky();newSky()
  if(stage)stage.thunder=()=>{if(audible()&&(running||!!show))court.thunder()}
  {let v='out';try{v=localStorage.getItem('jfc-venue')||v}catch{}setVenue(v,false)}
  try{const saved=+localStorage.getItem('jfc-half');if(saved>=3)setLength(saved,false)}catch{}
  {let t='on';try{t=localStorage.getItem('jfc-tags')||t}catch{}setTags(t!=='off',false)}
  // The pace he likes stays with him, from match to match and after closing the game.
  try{const v=+localStorage.getItem('jfc-speed');if([1,1.25,1.5,2,5].includes(v))setSpeed(v,false)}catch{}
  renderSound();draft(false);route();setFull(sideways.matches);requestAnimationFrame(loop);starNotice()
}
