// Match screen: clock, coaching desk, commentary and 2D board.
const $=id=>document.getElementById(id),P=PLAYERS
const TEAM=['그린 FC','레드 FC'],TICKS=480 // engine steps per minute on the match clock
let halfMinutes=15,HALF=halfMinutes*TICKS,TOTAL=2*HALF
const FORMATIONS=[['2-2-1','수비 수비 미드 미드 공격'],['2-1-2','수비 수비 미드 공격 공격'],['1-2-2','수비 미드 미드 공격 공격']].map(([name,roles])=>({name,roles:roles.split(' ')}))
const STYLES=[['균형','하프라인 근처에서 압박을 시작하고 체력을 고르게 씁니다.'],['압박','상대 진영부터 따라붙고 사이드라인에서 두 명이 가둡니다. 체력이 빨리 줄어듭니다.'],['역습','물러서서 기다리다 공을 빼앗으면 두 명이 바로 침투합니다.'],['점유','짧은 패스로 공을 오래 지키고 확실할 때 슛합니다.']]
const PATTERNS=[['auto','자유',''],['pivot','피보','전방 공격수가 등을 지고 받아 내주거나 돌아섭니다.'],['para','파라','측면에 준 선수가 수비 뒤로 뛰어 라인 패스를 받습니다.']]
const plans=[0,1].map(()=>({shape:0,style:0,pattern:'auto'}))
let teams=[[],[]],sim,stage=null,desk=0,picked=null,lastSwap=null
const managed=[false,false],aiStyle=[0,0],aiSwitch=[$('aiGreen'),$('ai')]
let k=0,half=false,running=false,speed=1.5,carry=0,clockAt=0,replay=null,reel=[],frames=[],before=null
let goals=[],armed=0
let waiting=[],shoutAt=[-9999,-9999],said=['','']
const ARROW='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.4V3M3.4 7.4 8 2.8l4.6 4.6"/></svg>'
const arrow=(p,cls='')=>'<span class="cond '+cls+'" data-cond="'+p.cond+'" role="img" aria-label="컨디션 '+CONDITIONS[p.cond].name+'">'+ARROW+'</span>'
let brokeAt=[-9999,-9999],told=[0,0]
let demo=null,steps=0,choices={},lastStyle=-1
let bannerUntil=0,flat=false,previewId=0,latest='',quietSince=0,view='match'
const slots=s=>FORMATIONS[plans[s].shape].roles
const styleOf=s=>managed[s]?aiStyle[s]:plans[s].style
const patternOf=s=>managed[s]?'auto':plans[s].pattern
const energyColor=e=>e<40?'#e5484d':e<65?'#e0a020':'light-dark(#3f8a52,#6fbf80)'
const tokenColor=e=>e<40?'#ff9b8f':e<65?'#f4d99f':'#fff'
const pct=x=>Math.round(x*100)+'%'
const mmss=ticks=>{const s=Math.floor(ticks/8);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},gameClock=()=>mmss(k)
const calm=matchMedia('(prefers-reduced-motion:reduce)')

/* ---------- commentary ---------- */
function log(text,kind='',side){
  const li=document.createElement('li'),time=document.createElement('small'),msg=document.createElement('span')
  time.textContent=gameClock();li.className=kind;msg.textContent=text
  if(side===0||side===1){
    // The team is shown by its colour, so the name does not repeat on every line.
    const dot=document.createElement('i'),team=TEAM[side].slice(0,2);dot.className='dot s'+side;dot.setAttribute('role','img');dot.setAttribute('aria-label',team)
    msg.textContent=text.startsWith(team+' · ')?text.slice(team.length+3):text;msg.prepend(dot)
  }
  li.append(time,msg);$('log').prepend(li)
  if($('log').childElementCount>120)$('log').lastChild.remove()
  latest=text
}
function flash(text,ticks,goal){const el=$('flash');el.textContent=text;el.className=goal?'goal':'';el.hidden=false;bannerUntil=k+ticks}
const RESULT={goal:'골',wide:'골대 옆으로 벗어남',high:'크로스바 위로 벗어남',post:'골포스트',bar:'크로스바',save:'선방',block:'수비 차단'}
function showResult(r){
  const crossed=!['block','save'].includes(r.kind),x=Math.max(6,Math.min(120,63+r.z*r.d*16)),y=Math.max(6,55-r.y*16)
  const card=$('shot');card.hidden=false;card.innerHTML='<div><small></small><b></b></div>'+(crossed?'<svg viewBox="0 0 126 62" role="img" aria-label="슈터가 본 골문과 공의 위치"><path fill="none" stroke="currentColor" stroke-width="2.4" d="M32.6 56V19.8H93.4V56"/><path stroke="currentColor" opacity=".35" d="M0 56H126"/><circle cx="'+x+'" cy="'+y+'" r="4.2" fill="'+(r.kind==='goal'?'#910012':'#8d988f')+'" stroke="#fff"/></svg>':'')
  card.querySelector('small').textContent=gameClock()+' '+r.name;card.querySelector('b').textContent=RESULT[r.kind]
  if(r.kind==='goal')flash(r.name+' 골 '+sim.stats.map(s=>s.goals).join(' : '),22,true)
  else flash(RESULT[r.kind],crossed?54:28)
}
function comment(msg,event,side){
  courtSound.event(event)
  if(['goal','miss','wood','catch','parry','block'].includes(event)&&sim.result?.at===sim.elapsed)showResult(sim.result)
  if(event==='goal'){
    for(const s of [0,1])teams[s].slice(0,5).forEach(p=>moveMood(p,s===side?.14:-.1));reel=frames.slice();reel.push(snapshot());goals.push({name:sim.result.name,side,at:gameClock()})
    if(!calm.matches)$('score').animate([{transform:'scale(1)'},{transform:'scale(1.22)',offset:.3},{transform:'scale(1)'}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)'})
  }
  if(event==='turn'&&k){
    // A ball won because of the plan is worth saying out loud.
    const style=styleOf(side),up=sim.ball.x*sim.direction(side),who=msg.match(/· (\S+) /)?.[1]||''
    brokeAt[side]=steps
    if(style===1&&up>-1)msg=TEAM[side].slice(0,2)+' · 압박 성공! '+who+', '+(up>8?'상대 골문 앞':'높은 곳')+'에서 탈취'
    else if(style===2)msg=TEAM[side].slice(0,2)+' · '+who+' 탈취, 역습 출발'
  }
  if(event==='shot'&&styleOf(side)===2&&steps-brokeAt[side]<240)msg+=' 뺏은 지 '+((steps-brokeAt[side])/40).toFixed(1)+'초 만에'
  if(event==='goal'){
    const p=teams[side].find(p=>p.name===sim.result.name),help=msg.match(/도움 (.+)$/)?.[1]
    if(p)msg=TEAM[side].slice(0,2)+' · '+nick(p)+' '+p.name+', 골!'+(help?' 도움 '+help:'')
  }
  if(event==='shot'&&k)flash(sim.flight?.name?sim.flight.name+' 슛!':'슛!',16)
  const key=['goal','miss','wood','catch','parry','block','shot','turn','skill','pattern'].includes(event)
  if(key||k-quietSince>70){log(msg.replace(/⚽ /,''),event==='goal'?'goal':'',side);quietSince=k}
}

/* ---------- match loop ---------- */
function snapshot(){
  const all=sim.all.map(({d,x,z,vx,vz,ax,az,kick,dive,name,back,lean,sweep,move,heading,foot,prep,power,info})=>({d,x,z,vx,vz,ax,az,kick,dive,name,back,lean,sweep,move,heading,foot,prep,power,no:info.no,cond:info.cond}))
  return {all,ball:{...sim.ball},result:sim.result,elapsed:sim.elapsed,attack:sim.attack,flight:sim.flight?{kind:sim.flight.kind,wind:!!sim.flight.wind}:null,owner:all[sim.all.indexOf(sim.owner)],play:null}
}
const place=()=>({all:sim.all.map(p=>({x:p.x,z:p.z})),ball:{...sim.ball}})
function start(){
  courtSound.stop()
  // A new match means a new day. Reshuffling the squads before kick-off keeps today's condition.
  const newDay=k>0;P.forEach(p=>freshen(p,newDay||p.cond===undefined?drawCondition():p.cond));shoutAt=[-9999,-9999];said=['','']
  k=0;half=false;running=false;carry=0;replay=null;reel=[];frames=[];picked=lastSwap=null;aiStyle.fill(0);bannerUntil=0;latest='';quietSince=0;goals=[];waiting=[];cancelPreview();disarm()
  P.forEach(p=>p.energy=100);$('log').textContent='';$('shot').hidden=$('flash').hidden=true
  sim=matchEngine(teams,slots,styleOf,comment,Math.random,patternOf,fatigue(),pickStyle);resetSpells([0,1].map(styleOf));told=[0,0];before=place();render()
}
function run(){
  demo=null
  if(k>=TOTAL)return
  courtSound.begin(!k||half)
  if(!k){cancelPreview();managed.forEach((on,s)=>{if(on)aiPick(s)});log('전반 킥오프, 그린 FC 공. 전후반 각 '+halfMinutes+'분')}
  if(half){half=false;log('후반 킥오프, 레드 FC 공')}
  replay=null;running=true;clockAt=performance.now();render()
}
function pause(){courtSound.stop();running=false;render()}
function toggle(){k===TOTAL?start():running?pause():run()}
// Longer matches tire players more, but not in direct proportion.
const fatigue=()=>Math.sqrt(10/halfMinutes)
function setLength(minutes,save=true){
  if(k)return
  halfMinutes=Math.max(3,Math.min(30,minutes));HALF=halfMinutes*TICKS;TOTAL=2*HALF
  if(save)try{localStorage.setItem('jfc-half-minutes',halfMinutes)}catch{}
  if(sim){cancelPreview();sim=matchEngine(teams,slots,styleOf,comment,Math.random,patternOf,fatigue(),pickStyle);resetSpells([0,1].map(styleOf));before=place();render()}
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
function aiPick(s){
  const a=teams[s]
  for(let i=0;i<5;i++){
    let best=-1;a.forEach((p,n)=>{if(n>4&&p.pos===slots(s)[i]&&worth(p)>worth(a[i])+6&&(best<0||worth(p)>worth(a[best])))best=n})
    if(best>=0){log(TEAM[s]+', 컨디션을 보고 '+a[i].name+' 대신 '+a[best].name+' 선발');[a[i],a[best]]=[a[best],a[i]]}
  }
}
function chooseAIStyle(s){
  const diff=sim.stats[s].goals-sim.stats[1-s].goals
  return diff<0?1:diff>0?2:k>HALF?3:0
}
function aiTurn(s){
  const next=chooseAIStyle(s)
  if(aiStyle[s]!==next){aiStyle[s]=next;turnTactic(s);render()}
  const a=teams[s],team=a.slice(0,5),mean=team.reduce((t,p)=>t+(hasMark(p)?matchMark(p):6.5),0)/5
  if(k%1200===0)shout(s,sim.stats[s].goals<sim.stats[1-s].goals?'cheer':mean>6.9?'praise':'cheer')
  for(let i=0;i<5;i++){
    const j=a.findIndex((x,n)=>n>=5&&x.pos===slots(s)[i]&&x.energy>a[i].energy+22&&!waiting.some(w=>w.inn===x))
    if(j>=0&&a[i].energy<62&&!waiting.some(w=>w.out===a[i]))queueSub(s,a[i],a[j])
  }
}
function tick(){
  // The match clock stops for celebrations, as it does in futsal.
  const stopped=!!sim.party||sim.subbing
  const prepared=sim.flight?.wind
  before=place();if(!stopped)k++;sim.step();steps++
  if(prepared&&sim.flight&&!sim.flight.wind)courtSound.strike(sim.flight.kind==='shot')
  if((!!sim.party||sim.subbing)!==stopped)scoreboard()
  // The ball has crossed the touchline: anyone waiting may come on.
  if(waiting.length&&sim.touch&&!sim.subbing)bringOn()
  // After a goal everyone walks back for the kick-off, so changes happen on the way.
  if(stopped&&!sim.party&&sim.mode==='킥오프')flushSubs()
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
  if(k%400===0&&k<TOTAL)managed.forEach((on,s)=>{if(on)aiTurn(s)})
  if(k===HALF||k===TOTAL){
    half=k===HALF;running=false;bannerUntil=0;picked=null
    courtSound.finish(half)
    if(half)P.forEach(p=>p.energy=Math.min(100,p.energy+15))
    flushSubs()
    if(half){
      sim.secondHalf()
      before=place();frames=[];carry=0
    }
    log(half?'전반 종료. 양 팀이 진영을 바꿉니다. 모든 선수의 체력이 15 회복됩니다.':'경기 종료 '+sim.stats.map(s=>s.goals).join(' : '));render()
  }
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
      const was=k;carry+=dt*speed
      while(carry>=.025&&running){carry-=.025;tick()}
      if(Math.floor(k/8)!==Math.floor(was/8)||(sim.party||sim.subs)&&steps%20===0)scoreboard()
      if(Math.floor(k/40)!==Math.floor(was/40))energy()
    }
    if(demo&&(now-demo.at)/1000>4.3)demo=null
    shot=demo?demoShot(now):{live:sim,before,alpha:running?Math.min(1,carry/.025):1,started:k>0&&!half,scale:speed,quiet:k===TOTAL||half}
  }
  flat?drawFlat(shot):stage?.draw(now,shot)
}

/* ---------- scoreboard ---------- */
function scoreboard(){
  const [a,b]=sim.stats,done=k===TOTAL,share=k?a.pos/(a.pos+b.pos||1):.5
  $('score').textContent=a.goals+' : '+b.goals
  $('time').textContent=done?'경기 종료':half?'하프타임':!k?'경기 전':(k<HALF?'전반 ':'후반 ')+mmss((k<HALF?HALF:TOTAL)-k)+' 남음'
  $('hudScore').textContent=$('score').textContent;$('hudTime').textContent=$('time').textContent
  renderNext()
  $('shareBar').style.width=share*100+'%'
  $('flash').hidden=half||done||replay!==null||k>=bannerUntil||sim.party?.since>2.2
  const c=sim.play,phase=$('phase'),stopped=k&&!running&&!half&&!done&&replay===null
  phase.className=running?'t'+sim.attack:''
  phase.textContent=replay!==null?'골 다시보기':sim.party?sim.party.p.name+' 골':sim.subbing?'선수 교체':done?(a.goals===b.goals?'무승부':TEAM[a.goals>b.goals?0:1]+' 승리'):half?'전반 종료':!k?'킥오프 전':stopped?'일시정지':TEAM[sim.attack]+' '+sim.mode
  $('nowText').textContent=replay!==null?'느린 화면으로 보여줍니다.':sim.party?'세레머니, '+sim.party.style.name:sim.subbing?sim.subs.map(v=>v.out.name+' 대신 '+v.inn.name).join(', ')+' 투입':!k?'감독석에서 선발과 전술을 정하고 킥오프하세요.':half?'진영 교체 · 레드 FC 선축':done?'슈팅 '+a.shots+' 대 '+b.shots+', 점유율 '+pct(share)+' 대 '+pct(1-share):stopped?'전술과 선수를 바꾼 뒤 계속하세요.':c?c.runner.name+' 침투, '+c.far.name+' 반대편 지원':latest
  $('skip').hidden=!(sim.party||sim.subbing)||!running
  $('scorers').hidden=!goals.length
  $('scorers').querySelectorAll('ul').forEach((ul,s)=>ul.innerHTML=goals.filter(g=>g.side===s).map(g=>'<li>'+g.name+' <small>'+g.at+'</small></li>').join(''))
  if(!k){$('stats').innerHTML='<p class="empty">킥오프하면 두 팀의 기록을 비교해서 보여줍니다.</p>';return}
  const rows=[['점유율',share,1-share,pct],['슈팅',a.shots,b.shots],['기대 득점',a.xg,b.xg,v=>v.toFixed(1)],['1대1 찬스',a.oneOnOnes,b.oneOnOnes],['패스 성공률',a.hits/(a.passes||1),b.hits/(b.passes||1),pct],['공 탈취',a.steals,b.steals],['선방',a.saves,b.saves],['돌파',a.beaten,b.beaten],['피보 연결',a.pivotReceptions,b.pivotReceptions],['파라 연결',a.paraReceptions,b.paraReceptions]]
  $('stats').innerHTML=rows.map(([name,x,y,f=v=>v])=>{const m=Math.max(x,y)||1;return '<div class="versus"><b>'+f(k?x:0)+'</b><span>'+name+'</span><b>'+f(k?y:0)+'</b><div><i style="--w:'+(k?x/m*100:0)+'%"></i><i style="--w:'+(k?y/m*100:0)+'%"></i></div></div>'}).join('')
}

// Who changes next. With nobody waiting, point at the most tired player of the team on the desk.
function renderNext(){
  const el=$('next'),live=k>0&&k<TOTAL
  el.hidden=!live;if(!live)return
  const w=waiting[0],low=[...teams[desk].slice(0,5)].sort((a,b)=>a.energy-b.energy)[0]
  const html=sim.subbing?'<small>교체 중</small><b>'+sim.subs.map(v=>v.out.name+' → '+v.inn.name).join(', ')+'</b>':w?'<small>다음 교체'+(waiting.length>1?' '+waiting.length+'명':'')+'</small><b><i class="dot s'+w.s+'"></i>'+w.out.name+' → '+w.inn.name+'</b>':'<small>교체 대기 없음</small><b class="calm"><i class="dot s'+desk+'"></i>체력 최저 '+low.name+' '+Math.round(low.energy)+'%</b>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
/* ---------- best change on offer ---------- */
// What a player is worth right now: ability, today's condition and how much is left in the legs.
const worth=p=>p.ca+13*CONDITIONS[p.cond].lift-(k?Math.max(0,70-p.energy)*.9:0)
function suggest(s){
  if(managed[s]||k===TOTAL||replay!==null)return null
  const a=teams[s],roles=slots(s);let best=null
  for(let i=0;i<5;i++){
    const out=a[i]
    if(out.cond>1&&!(k&&out.energy<58)||waiting.some(w=>w.out===out))continue
    a.slice(5).forEach(inn=>{
      if(waiting.some(w=>w.inn===inn)||inn.cond<2)return
      const gain=worth(inn)-worth(out)-(inn.pos===roles[i]?0:14)
      if(gain>5&&(!best||gain>best.gain))best={s,out,inn,gain}
    })
  }
  return best
}
function takeAdvice(s=desk){
  const b=suggest(s);if(!b)return
  if(k>0&&!half)queueSub(s,b.out,b.inn)
  else{const was=desk;desk=s;swap(teams[s].indexOf(b.out),teams[s].indexOf(b.inn));desk=was;picked=null;render()}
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
function setTab(name,focus){
  $('match').dataset.tab=name
  for(const b of $('tabs').children){
    const selected=b.dataset.tab===name
    b.setAttribute('aria-checked',String(selected))
    b.tabIndex=selected?0:-1
    if(selected&&focus)b.focus({preventScroll:true})
  }
  if(picked!==null&&name!=='subs'){picked=null;render()}
  renderThumb();if(phone.matches)scrollTo(0,0)
}
const wait=s=>Math.max(0,Math.ceil((SHOUT_GAP-(k-shoutAt[s]))/8))
// Two buttons within reach of the thumb. What they do follows the match.
function renderThumb(){
  const el=$('thumb');if(!phone.matches)return
  const done=k===TOTAL,live=k>0&&!done,s=desk,b=suggest(s),w=waiting.find(w=>w.s===s),left=live?wait(s):0,ai=managed[s]
  const btn=(act,small,big,cls='',off='')=>'<button data-act="'+act+'" class="'+cls+'"'+off+'><small>'+small+'</small><b>'+big+'</b></button>',dot='<i class="dot s'+s+'"></i>'
  const html=done?btn('card','단톡방에 공유','결과 이미지','primary')+btn('again','같은 팀으로','다시 경기하기')
    :!live?btn('play','준비됐다면','킥오프','primary')+(b?btn('advice',dot+'추천 교체',arrowName(b.out)+'<i class="ic to"></i>'+b.inn.name):btn('subs',dot+'선발 확인','교체 탭 열기'))
    :btn('shout',dot+'터치라인 지시',ai?'AI가 지휘 중':left?left+'초 뒤 가능':'지금 가능',left||ai?'':'ready',ai?' disabled':'')+(half?btn('play','하프타임','후반 시작','primary'):w?btn('subs',dot+'공이 나가면 교체',w.out.name+'<i class="ic to"></i>'+w.inn.name):b?btn('advice',dot+'추천 교체',arrowName(b.out)+'<i class="ic to"></i>'+b.inn.name):btn('subs',dot+'선수 교체','명단 보기'))
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
function openShout(){$('sheetBody').append($('shout'));$('sheet').showModal();render()}
$('sheet').addEventListener('close',()=>{$('shoutHome').append($('shout'));picked=null;render()})
phone.addEventListener('change',()=>{if($('sheet').open)$('sheet').close();setTab('game')})
/* ---------- coaching desk ---------- */
const SPOTS={
  '2-2-1':[[30,74],[70,74],[20,45],[80,45],[50,17]],
  '2-1-2':[[30,74],[70,74],[50,47],[27,18],[73,18]],
  '1-2-2':[[50,74],[20,49],[80,49],[29,18],[71,18]]}
const editable=()=>replay===null&&k<TOTAL&&!(managed[desk])
function selectDesk(side,focus){desk=side;picked=null;render();if(focus)$('tab'+side).focus()}
function setPlan(key,value){
  if(!editable())return
  const wasStyle=styleOf(desk);plans[desk][key]=value;cancelPreview()
  if(key==='shape'&&!k)teams[desk]=orderTeam(teams[desk],desk)
  if(k&&key==='style'&&value!==wasStyle){turnTactic(desk);render();return}
  if(!k)resetSpells([0,1].map(styleOf))
  const p=plans[desk];if(k)log(TEAM[desk]+' 전술 변경, '+FORMATIONS[p.shape].name+' '+STYLES[p.style][0]+(p.pattern==='auto'?'':' '+PATTERNS.find(x=>x[0]===p.pattern)[1]+' 중심'))
  render()
}
/* ---------- what the tactic is doing ---------- */
function turnTactic(s){
  const style=styleOf(s);turnSpell(s,k,style);told[s]=0
  log(TEAM[s].slice(0,2)+' · '+STYLES[style][0]+' 전환. '+PROMISE[style],'plan',s);quietSince=k
}
// Two match minutes after a change, say what actually happened.
function reportTactic(s){
  const v=spells[s]
  if(told[s]||!earlier[s]||v.ticks<960)return
  told[s]=1
  const say=effect(s).filter(x=>x.was&&x.way).slice(0,3)
  log(TEAM[s].slice(0,2)+' · '+STYLES[v.style][0]+' 전환 2분. '+(say.length?say.map(x=>x.name+' '+x.was+' → '+x.now).join(', '):'아직 큰 변화가 없습니다'),'plan',s);quietSince=k
}
function renderEffect(){
  const box=$('effect'),list=k?effect(desk):null,v=spells[desk]
  box.hidden=!k
  if(!k)return
  const html='<p>'+(earlier[desk]?STYLES[v.style][0]+' 전환 효과<small>'+STYLES[earlier[desk].style][0]+' 때와 비교</small>':'지금 전술 기록<small>전술을 바꾸면 전후를 비교합니다</small>')+'</p>'+(list?'<dl>'+list.map(x=>'<div class="'+x.kind+'"><dt>'+x.name+'</dt><dd>'+x.now+(x.way?'<i class="ic '+(x.way>0?'rise':'fall')+'" role="img" aria-label="'+(x.way>0?'늘었습니다':'줄었습니다')+'"></i>':'')+'</dd>'+(x.was?'<small>전 '+x.was.replace('분당 ','')+'</small>':'')+'</div>').join('')+'</dl>':'<p class="wait">변화를 재는 중입니다.</p>')
  if(box.dataset.now!==html){box.dataset.now=html;box.innerHTML=html}
}
function swap(i,j,silent){
  const a=teams[desk];[a[i],a[j]]=[a[j],a[i]];cancelPreview()
  if(!silent){lastSwap={side:desk,i,j,text:Math.max(i,j)<5?a[i].name+'와 '+a[j].name+'의 자리를 바꿨습니다.':a[Math.max(i,j)].name+' 대신 '+a[Math.min(i,j)].name+' 투입'};if(k)log(TEAM[desk]+(Math.max(i,j)<5?' 자리 변경, ':' 교체, ')+a[j].name+' → '+a[i].name)}
}
function choose(i){
  if(!editable())return
  if(picked===i)picked=null
  else if(picked===null||picked>4&&i>4){picked=i;lastSwap=null}
  else{
    const lo=Math.min(picked,i),hi=Math.max(picked,i),a=teams[desk]
    // During play a substitute waits for the ball to go out. Two players on the pitch can trade places at once.
    if(hi>4&&k>0&&!half)queueSub(desk,a[lo],a[hi]);else swap(lo,hi)
    picked=null
  }
  render()
}
function queueSub(s,out,inn){
  waiting=waiting.filter(w=>w.out!==out&&w.inn!==inn);waiting.push({s,out,inn});lastSwap=null
  log(TEAM[s]+' 교체 준비, '+out.name+' → '+inn.name);render()
}
function trade(w){
  const a=teams[w.s],i=a.indexOf(w.out),j=a.indexOf(w.inn)
  waiting=waiting.filter(x=>x!==w)
  if(i<0||i>4||j<5)return
  ;[a[i],a[j]]=[a[j],a[i]];log(TEAM[w.s]+' 교체, '+w.out.name+' → '+w.inn.name);picked=null
}
// Three a side change at a time; the rest follow in the same stoppage.
function bringOn(){
  const n=[0,0],now=waiting.filter(w=>teams[w.s].indexOf(w.out)<5&&n[w.s]++<3)
  if(now.length&&sim.substitute(now.map(w=>({s:w.s,i:teams[w.s].indexOf(w.out),inn:w.inn,swap:()=>{trade(w);render()}}))))scoreboard()
}
function flushSubs(){if(waiting.length){[...waiting].forEach(trade);render()}}
// Morale drifts back to normal, and time on the pitch counts towards the rating.
function settleMoods(){
  for(const s of [0,1])teams[s].forEach((p,i)=>{if(i<5)p.minutes+=40;if(p.mood){p.mood*=.985;if(Math.abs(p.mood)<.02)p.mood=0;setLift(p)}})
}
/* ---------- touchline shouts ---------- */
const audience=()=>picked!==null&&picked<5?[teams[desk][picked]]:teams[desk].slice(0,5)
function shout(s,kind,list=teams[s].slice(0,5)){
  if(!k||k===TOTAL||k-shoutAt[s]<SHOUT_GAP)return
  const lead=(s?-1:1)*(sim.stats[0].goals-sim.stats[1].goals),solo=list.length===1,talk=SHOUTS[kind],line=talk.lines[Math.floor(Math.random()*talk.lines.length)],heard={}
  shoutAt[s]=k
  for(const p of list){
    // Words meant for one player land harder than words for everyone.
    const by=reaction(p,kind,lead,k)*(solo?1.25:.8),word=answer(by)
    moveMood(p,by);p.told[kind]=k;p.react={word,good:by>0,until:steps+140};(heard[word]??=[]).push(p.name)
  }
  said[s]=solo?list[0].name+', '+list[0].react.word:Object.entries(heard).sort((a,b)=>b[1].length-a[1].length).map(([w,n])=>w+' '+(n.length>2?n.length+'명':n.join(', '))).join(' / ')
  log(TEAM[s].slice(0,2)+' · 벤치 '+talk.name+' "'+line+'" '+said[s],'',s);quietSince=k
}
function say(kind){
  if(!editable())return
  shout(desk,kind,audience());render();if($('sheet').open)setTimeout(()=>$('sheet').open&&$('sheet').close(),900);else $('shouts').querySelector('[data-shout="'+kind+'"]')?.focus({preventScroll:true})
}
function renderShout(){
  const one=picked!==null&&picked<5?teams[desk][picked]:null,left=SHOUT_GAP-(k-shoutAt[desk]),live=k>0&&k<TOTAL,ready=live&&left<=0&&editable()
  $('shoutTo').textContent=one?one.name+'에게':'뛰는 선수 모두에게'
  $('shouts').querySelectorAll('button').forEach(b=>b.disabled=!ready)
  const chip=$('shoutChip');chip.className='chip '+(ready?'ok':'hold');chip.textContent=!live?'경기 전':ready?'지금 가능':managed[desk]?'AI 지휘':Math.ceil(left/8)+'초 남음'
  $('sheetTeam').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.team===desk))
  const who='<button data-who="" aria-pressed="'+!one+'">모두</button>'+teams[desk].slice(0,5).map((p,i)=>'<button data-who="'+i+'" aria-pressed="'+(p===one)+'">'+arrow(p)+p.name+'</button>').join('')
  if($('shoutWho').dataset.now!==who){$('shoutWho').dataset.now=who;$('shoutWho').innerHTML=who}
  $('shoutNote').textContent=!live?(k?'경기가 끝났습니다.':'킥오프하면 지시할 수 있습니다.'):managed[desk]?'AI가 지시하고 있습니다.':left>0?(said[desk]?said[desk]+'. ':'')+'다음 지시까지 '+Math.ceil(left/8)+'초':one?one.name+' 선수에게만 말합니다. 효과가 더 큽니다.':'선수를 고르면 그 선수에게만 말합니다.'
}
function undo(){if(!lastSwap)return;const {i,j}=lastSwap;swap(i,j,true);if(k)log(TEAM[desk]+' 교체 취소');lastSwap=null;render()}
function renderDesk(){
  const a=teams[desk],plan=plans[desk],f=FORMATIONS[plan.shape],can=editable(),st=styleOf(desk),pt=patternOf(desk)
  individual.update()
  $('desk').dataset.team=desk
  for(const s of [0,1]){
    const t=$('tab'+s);t.setAttribute('aria-selected',s===desk);t.tabIndex=s===desk?0:-1
    t.querySelector('small').textContent=(managed[s]?'AI, ':'')+FORMATIONS[plans[s].shape].name+' '+STYLES[styleOf(s)][0]
  }
  $('panel').setAttribute('aria-labelledby','tab'+desk)
  const seg=(id,items,on,key)=>$(id).innerHTML=items.map(([value,text])=>'<button data-key="'+key+'" data-value="'+value+'" aria-pressed="'+(value===on)+'"'+(can?'':' disabled')+'>'+text+'</button>').join('')
  seg('shape',FORMATIONS.map((x,i)=>[i,x.name]),plan.shape,'shape')
  seg('style',STYLES.map((x,i)=>[i,x[0]]),st,'style')
  seg('pattern',PATTERNS.map(x=>[x[0],x[1]]),pt,'pattern')
  $('hint').textContent=STYLES[st][1]+(pt==='auto'?'':' '+PATTERNS.find(x=>x[0]===pt)[2])
  const board=$('board'),spots=SPOTS[f.name]
  if(board.childElementCount!==6)board.innerHTML=Array.from({length:5},(_,i)=>'<button class="token" data-i="'+i+'"><i></i><b></b><small></small><span class="cond">'+ARROW+'</span></button>').join('')+'<div class="token gk" style="left:50%;top:92%"><i>GK</i></div>'
  board.querySelectorAll('button').forEach((el,i)=>{
    const p=a[i],off=p.pos!==f.roles[i]
    el.style.left=spots[i][0]+'%';el.style.top=spots[i][1]+'%';el.disabled=!can;el.style.opacity=1
    el.classList.toggle('off',off);el.setAttribute('aria-pressed',picked===i)
    el.setAttribute('aria-label',f.roles[i]+' 자리, '+p.name+', 체력 '+Math.round(p.energy)+'%, 컨디션 '+CONDITIONS[p.cond].name);el.children[3].dataset.cond=p.cond
    el.children[0].textContent=p.no;el.children[1].textContent=p.name;el.classList.toggle('leaving',waiting.some(w=>w.out===p))
  })
  const need=picked!==null&&picked<5?f.roles[picked]:null
  $('bench').innerHTML=a.slice(5).map((p,n)=>'<button class="sub'+(waiting.some(w=>w.inn===p)?' ready':p.pos===need?' fit':'')+'" data-i="'+(n+5)+'" aria-pressed="'+(picked===n+5)+'"'+(can?'':' disabled')+' aria-label="'+p.name+', '+p.pos+', CA '+p.ca+', 컨디션 '+CONDITIONS[p.cond].name+'"><i>'+p.no+'</i><b>'+p.name+arrow(p)+'</b><em>'+p.ca+'</em><small>'+(waiting.some(w=>w.inn===p)?'투입 대기':p.pos)+'</small><u></u></button>').join('')
  aiSwitch.forEach((el,s)=>{el.checked=managed[s];el.disabled=k===TOTAL||replay!==null})
  renderPick();renderShout();energy()
}
function renderPick(){
  const box=$('pick'),p=picked===null?null:teams[desk][picked]
  if(p){
    const best=ATTRIBUTES.filter(([key])=>key in p.at).sort((x,y)=>p.at[y[0]]-p.at[x[0]]).slice(0,3).map(x=>x[1]).join(', ')
    box.innerHTML='<div><b>'+p.name+'</b> <small style="display:inline">CA '+p.ca+'</small><small class="state">'+arrow(p)+'컨디션 '+CONDITIONS[p.cond].name+(k&&picked<5?', 사기 '+moodName(p.mood)+(hasMark(p)?', 평점 '+matchMark(p).toFixed(1):''):'')+'</small><small>'+best+'</small></div><button class="quiet" data-profile="'+p.id+'">프로필</button><button data-orders>개인 지침</button><button data-cancel aria-label="선택 취소">취소</button>'
  }else if(waiting.some(w=>w.s===desk)){
    box.innerHTML='<div><b>교체 대기</b><small>'+waiting.filter(w=>w.s===desk).map(w=>w.out.name+' → '+w.inn.name).join(', ')+'</small><small>공이 터치라인을 넘으면 교체합니다.</small></div>'+(managed[desk]?'':'<button data-recall>취소</button>')
  }else if(lastSwap&&lastSwap.side===desk)box.innerHTML='<p style="color:var(--ink)">'+lastSwap.text+'</p><button data-undo>되돌리기</button>'
  else box.innerHTML='<p>'+(k===TOTAL?'경기가 끝났습니다.':replay!==null?'다시보기가 끝나면 지휘할 수 있습니다.':managed[desk]?'AI가 지휘하고 있습니다.':tired())+'</p>'
}
// Point out starters having a bad day, so the manager can weigh up a change.
function tired(){
  const poor=teams[desk].slice(0,5).filter(p=>p.cond<2).sort((a,b)=>a.cond-b.cond)
  return !k&&poor.length?'컨디션이 나쁜 선발: '+poor.map(p=>p.name+'('+CONDITIONS[p.cond].name+')').join(', ')+'. 바꿀지 정하세요.':'교체할 선수를 전술판에서 고르세요.'
}
function energy(){
  const a=teams[desk],roles=slots(desk)
  $('board').querySelectorAll('button').forEach((el,i)=>{
    const p=a[i],r=p.react&&steps<p.react.until?p.react:null
    el.children[2].textContent=r?r.word:waiting.some(w=>w.out===p)?'교체 대기':p.pos!==roles[i]?'원래 '+p.pos:roles[i]
    el.setAttribute('aria-label',roles[i]+' 자리, '+p.name+', 체력 '+Math.round(p.energy)+'%, 컨디션 '+CONDITIONS[p.cond].name)
    el.classList.toggle('glad',!!r?.good);el.classList.toggle('hurt',!!r&&!r.good)
  })
  renderShout();renderEffect();renderNext();renderAdvice();renderThumb()
  $('board').querySelectorAll('button i').forEach((el,i)=>{el.style.setProperty('--e',a[i].energy+'%');el.style.setProperty('--c',tokenColor(a[i].energy))})
  $('bench').querySelectorAll('u').forEach((el,i)=>{const e=a[i+5]?.energy??0;el.style.setProperty('--e',e+'%');el.style.setProperty('--c',energyColor(e))})
}
function render(){
  if(!sim)return
  const done=k===TOTAL
  document.documentElement.classList.toggle('live',k>0&&!done);document.documentElement.classList.toggle('over',done)
  $('play').textContent=done?'다시 경기하기':running?'일시정지':half?'후반 시작':k?'계속하기':'킥오프'
  $('hudPlay').textContent=$('play').textContent
  $('timeout').hidden=!k||done;$('timeout').disabled=!running
  $('replay').hidden=!reel.length;$('replay').textContent=replay!==null?'경기로 돌아가기':'골 다시보기'
  $('prep').hidden=k>0;$('resultCard').hidden=!done;document.querySelector('.transport .seg').hidden=done
  $('cele').hidden=running||replay!==null;if($('cele').hidden)openParty(false)
  $('reset').hidden=!k||done;renderLength()
  scoreboard();renderDesk()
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
    const list=P.filter(p=>p.n&&p.pos===pos).sort((a,b)=>b.ca-a.ca)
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
  $('pool').innerHTML=P.filter(p=>p.n).map(p=>'<div class="choice"><span>'+p.name+'<small>'+p.pos+' '+p.ca+'</small></span><div class="seg" role="group" aria-label="'+p.name+'">'+[[0,'그린'],[1,'레드'],[-1,'불참']].map(([s,t])=>'<button data-id="'+p.id+'" data-side="'+s+'" aria-pressed="'+(assignment[p.id]===s)+'">'+t+'</button>').join('')+'</div></div>').join('')
}
function applyRoll(){
  const r=readRoll($('roll').value),note=$('rollNote')
  if(!r.players.length){note.textContent='명단에서 아는 이름을 찾지 못했습니다. 이름이 한 줄에 하나씩 있거나 쉼표로 나뉘어 있으면 됩니다.';return}
  const fixed=[0,1].map(s=>r.players.filter(([,t])=>t===s).map(([p])=>p)),free=r.players.filter(([,t])=>t===null).length,split=balance(r.players.map(([p])=>p),fixed)
  assignment=P.map(p=>p.n?split.findIndex(t=>t.includes(p)):null)
  const lines=[r.players.length+'명을 찾았습니다. '+(!r.hasTeams?'팀 표시가 없어 실력과 포지션이 비슷하게 나눴습니다. 다시 누르면 다르게 나눕니다.':free?'적힌 팀대로 넣고, 팀이 없는 '+free+'명은 자동으로 나눴습니다.':'적힌 팀대로 넣었습니다.')]
  if(r.benched.length)lines.push('능력치를 넣기 전이라 뺀 선수: '+r.benched.map(p=>p.name).join(', '))
  if(r.absent.length)lines.push('불참: '+r.absent.map(p=>p.name).join(', '))
  note.textContent='';lines.forEach(t=>{const p=document.createElement('p');p.textContent=t;note.append(p)})
  for(const u of r.unknown){
    const p=document.createElement('p');p.textContent=u.text+(u.guess?', 이름이 다릅니다. ':', 선수단에 없는 이름입니다.')
    if(u.guess){
      const b=document.createElement('button');b.textContent=u.guess.name+' 넣기';b.disabled=!u.guess.n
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
    const c=await drawCard({teams,stats:sim.stats,goals,names:TEAM});cardBlob=await new Promise(r=>c.toBlob(r,'image/png'))
    const i=new Image();i.alt='경기 결과 '+sim.stats.map(s=>s.goals).join(' 대 ');i.src=URL.createObjectURL(cardBlob);box.replaceChildren(i);$('saveCard').disabled=false
    $('shareCard').hidden=!navigator.canShare?.({files:[new File([cardBlob],'jalapeno-fc.png',{type:'image/png'})]})
  }catch(e){console.warn(e);box.textContent='이미지를 만들지 못했습니다. 닫고 다시 눌러 주세요.'}
}
function saveCard(){if(!cardBlob)return;const a=document.createElement('a');a.href=URL.createObjectURL(cardBlob);a.download='jalapeno-fc.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function shareCard(){try{await navigator.share({files:[new File([cardBlob],'jalapeno-fc.png',{type:'image/png'})]})}catch{}}
function cancelPreview(){previewId++;$('preview').hidden=true;$('predict').disabled=false}
async function predict(){
  const id=++previewId,box=$('preview'),setup=[0,1].map(s=>({roles:slots(s),style:styleOf(s),pattern:patternOf(s)})),lineup=teams.map(t=>t.slice(0,5))
  const wins=[0,0,0],goals=[0,0],scores=[];box.hidden=false;$('predict').disabled=true
  for(let i=0;i<10;i++){
    box.textContent='예측하는 중 '+(i+1)+' / 10';await new Promise(r=>setTimeout(r,16));if(id!==previewId)return
    const copies=lineup.map(t=>t.map(p=>({...p,energy:100}))),trial=matchEngine(copies,s=>setup[s].roles,s=>setup[s].style,()=>{},Math.random,s=>setup[s].pattern,fatigue())
    for(let f=0;f<TOTAL;f++){if(f===HALF){trial.secondHalf();copies.flat().forEach(p=>p.energy=Math.min(100,p.energy+15))}trial.step()}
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
  let n;do n=Math.floor(Math.random()*CELEBRATIONS.length);while(n===lastStyle)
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
  $('styles').innerHTML=(name?'<button data-style="-1" aria-pressed="'+(own<0)+'">무작위</button>':'')+CELEBRATIONS.map(c=>'<button data-style="'+c.id+'"'+(name?' aria-pressed="'+(own===c.id)+'"':'')+'>'+c.name+'</button>').join('')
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
  return {live:{all,ball:sim.ball,result:null,elapsed:sim.elapsed,attack:sim.attack,owner:null,play:null},before:null,alpha:1,started:true,scale:1,demo:{p,style:s,t}}
}

/* ---------- 2D board ---------- */
function drawFlat({live,before:b,alpha,started}){
  const c=$('flat'),r=Math.min(devicePixelRatio,2),W=c.clientWidth,H=c.clientHeight
  if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=W*r;c.height=H*r}
  const g=c.getContext('2d'),m=Math.min(W/44,(H-30)/22.5),X=x=>W/2+x*m,Z=z=>H/2-14+z*m
  g.setTransform(r,0,0,r,0,0);g.fillStyle='#26462c';g.fillRect(0,0,W,H);g.fillStyle='#dcb67f';g.fillRect(X(-20),Z(-10),40*m,20*m)
  g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,.08*m);g.strokeRect(X(-20),Z(-10),40*m,20*m)
  g.beginPath();g.moveTo(X(0),Z(-10));g.lineTo(X(0),Z(10));g.stroke();g.beginPath();g.arc(X(0),Z(0),3*m,0,7);g.stroke()
  for(const e of [-1,1]){
    g.beginPath();g.moveTo(X(20*e),Z(-7.9));g.arc(X(20*e),Z(-1.9),6*m,-Math.PI/2,e>0?Math.PI:0,e>0);g.lineTo(X(14*e),Z(1.9));g.arc(X(20*e),Z(1.9),6*m,e>0?Math.PI:0,Math.PI/2,e>0);g.fillStyle='#26462c40';g.fill();g.stroke()
    g.fillStyle=live.result?.kind==='goal'&&live.result.d===e?'#f4d99f':'#ffffff55';g.fillRect(X(e>0?20:-21.2),Z(-1.9),1.2*m,3.8*m);g.strokeRect(X(e>0?20:-21.2),Z(-1.9),1.2*m,3.8*m)
  }
  const at=(p,o)=>o&&Math.hypot(p.x-o.x,p.z-o.z)<2?{x:o.x+(p.x-o.x)*alpha,z:o.z+(p.z-o.z)*alpha}:p,R=Math.max(9,.62*m)
  g.textAlign='center';g.textBaseline='middle'
  const cast=[...live.all,...(live.subs||[]).map(v=>v.ghost)]
  cast.forEach((p,j)=>{
    const q=at(p,b?.all[j]),x=X(q.x),y=Z(q.z),side=j>11?live.subs[j-12].s:+(j>5),gk=j<12&&j%6===0
    g.fillStyle=gk?(side?'#24282c':'#e5b44c'):side?'#910012':'#26462c'
    // The wedge shows which way the player is facing.
    g.beginPath();g.moveTo(x+Math.sin(p.heading)*R*1.6,y+Math.cos(p.heading)*R*1.6);g.arc(x,y,R,Math.PI/2-p.heading-.7,Math.PI/2-p.heading+.7);g.fill()
    g.beginPath();g.arc(x,y,R,0,7);g.fill();g.lineWidth=live.owner===p?3:1.5;g.strokeStyle='#fff';g.stroke()
    g.fillStyle='#fff';g.font='700 '+Math.round(R)+'px system-ui,sans-serif';g.fillText(gk?'1':p.no??p.info.no,x,y+.5)
    g.fillStyle='#15201a';g.font='600 '+(W<500?10:12)+'px system-ui,sans-serif';if(!gk){
      const ty=y+R+(W<500?7:9),c=p.cond??p.info?.cond;g.fillText(p.name,x,ty)
      if(c!==undefined&&c!==2){
        g.save();g.translate(x+R*.95,y-R*.95);g.beginPath();g.arc(0,0,R*.62,0,7);g.fillStyle='#15201a';g.fill();g.rotate((4-c)*Math.PI/4);g.scale(R/13,R/13)
        g.beginPath();g.moveTo(0,5);g.lineTo(0,-5);g.moveTo(-4,-1);g.lineTo(0,-5);g.lineTo(4,-1);g.lineWidth=2;g.strokeStyle=['#ff7d74','#ffbf5e','','#b8e07a','#6fe39a'][c];g.stroke();g.restore()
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
$('play').onclick=toggle
$('timeout').onclick=()=>{pause();log('작전 시간');if(matchMedia('(max-width:1060px)').matches)$('desk').scrollIntoView({behavior:'smooth'})}
$('advice').onclick=()=>takeAdvice()
const segments=$('tabs')
segments.onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.tab)}
segments.onkeydown=e=>{
  const buttons=[...segments.children],i=buttons.indexOf(e.target),n=buttons.length
  const next={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:n-1}[e.key]
  if(next===undefined)return
  e.preventDefault()
  setTab(buttons[(next+n)%n].dataset.tab,true)
}
// On a horizontal drag, commit the segment under the finger at release.
let dragFrom=null
segments.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!e.target.closest('button'))return
  dragFrom=e.clientX
  segments.setPointerCapture(e.pointerId)
}
segments.onlostpointercapture=()=>{dragFrom=null}
segments.onpointerup=e=>{
  if(!e.isPrimary||dragFrom===null)return
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('button')
  if(b&&segments.contains(b))setTab(b.dataset.tab)
  dragFrom=null
}
$('thumb').onclick=e=>{const act=e.target.closest('button')?.dataset.act;if(act==='play'||act==='again')toggle();else if(act==='card')openCard();else if(act==='advice')takeAdvice();else if(act==='subs')setTab('subs');else if(act==='shout')openShout()}
$('sheetTeam').onclick=e=>{const b=e.target.closest('button');if(b)selectDesk(+b.dataset.team)}
$('shoutWho').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.who;picked=i===''?null:+i;render();$('shoutWho').querySelector('[data-who="'+i+'"]').focus()}
$('replay').onclick=()=>{courtSound.stop();running=false;replay=replay===null?0:null;clockAt=performance.now();render()}
$('cele').onclick=()=>openParty($('party').hidden)
$('partyPlayer').onchange=()=>{demo=null;renderParty()}
$('styles').onclick=e=>{const b=e.target.closest('button');if(b)setStyle(+b.dataset.style)}
$('skip').onclick=()=>sim.skip()
$('reset').onclick=restart;$('shuffle').onclick=()=>draft(true);$('predict').onclick=predict
$('findRoll').onclick=applyRoll
$('resultCard').onclick=openCard;$('saveCard').onclick=saveCard;$('shareCard').onclick=shareCard
$('assign').onclick=()=>{$('rollNote').textContent='';assignment=P.map(p=>p.n?teams.findIndex(t=>t.includes(p)):null);drawPool();$('picker').showModal()}
$('pool').onclick=e=>{const b=e.target.closest('button');if(!b)return;const {id,side}=b.dataset;assignment[+id]=+side;drawPool();$('pool').querySelector('[data-id="'+id+'"][data-side="'+side+'"]').focus()}
$('clearPick').onclick=()=>{assignment=P.map(p=>p.n?-1:null);drawPool()}
$('applyPick').onclick=()=>{teams=[0,1].map(s=>orderTeam(P.filter(p=>p.n&&assignment[p.id]===s),s));$('picker').close();start()}
$('help').onclick=$('help2').onclick=()=>{$('guide').showModal();$('guide').querySelector('.prose').scrollTop=0}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}))
function setSpeed(v){speed=v;document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.speed===v));$('hudSpeed').textContent=$('speedCycle').textContent=v+'×';$('speedCycle').setAttribute('aria-label','진행 속도 '+v+'배. 누르면 바뀝니다');renderLength()}
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.speed))
document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>setCamera(b.dataset.cam))
$('showOptions').onclick=$('hudOptions').onclick=()=>$('displayOptions').showModal()
$('routes').onclick=()=>{const on=$('routes').getAttribute('aria-pressed')!=='true';$('routes').setAttribute('aria-pressed',on);if(stage)stage.routes=on}
document.querySelector('.teams').onclick=e=>{const b=e.target.closest('button');if(b)selectDesk(+b.dataset.team)}
document.querySelector('.teams').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();selectDesk(1-desk,true)}}
document.querySelector('.ground').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.key){const {key,value}=b.dataset;setPlan(key,key==='pattern'?value:+value);document.querySelector('[data-key="'+key+'"][data-value="'+value+'"]').focus()}
  else if(b.dataset.i)choose(+b.dataset.i)
})
$('bench').onclick=e=>{const b=e.target.closest('button');if(b){const i=b.dataset.i;choose(+i);$('bench').querySelector('[data-i="'+i+'"]')?.focus({preventScroll:true})}}
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('orders' in b.dataset)individual.open(teams[desk][picked]);else if('undo' in b.dataset)undo();else if('recall' in b.dataset){const on=sim.subbing?sim.subs.map(v=>v.out):[];waiting=waiting.filter(w=>w.s!==desk||on.includes(w.out));log(TEAM[desk]+' 교체 취소');render()}else if('cancel' in b.dataset){picked=null;render()}else location.hash='player-'+b.dataset.profile}
$('shouts').onclick=e=>{const b=e.target.closest('button');if(b)say(b.dataset.shout)}
aiSwitch.forEach((el,s)=>{
  el.onchange=()=>{
    const previous=styleOf(s)
    managed[s]=el.checked
    if(managed[s])aiStyle[s]=chooseAIStyle(s)
    if(desk===s){picked=null;lastSwap=null}
    cancelPreview()
    if(!k)resetSpells([0,1].map(styleOf))
    else{
      if(previous!==styleOf(s))turnTactic(s)
      log(TEAM[s]+(managed[s]?'를 AI가 지휘합니다':'를 직접 지휘합니다'))
    }
    render()
  }
})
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
function setFull(on){
  on=on&&sideways.matches&&view==='match'
  document.documentElement.classList.toggle('full',on)
  if(on)scrollTo(0,0)
  else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
// Turning the phone is enough. The button also hides the browser bars where the browser allows it.
sideways.addEventListener('change',()=>setFull(sideways.matches&&!document.querySelector('dialog[open]')))
$('expand').onclick=()=>{setFull(true);document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}
$('shrink').onclick=()=>setFull(false)
$('hudPlay').onclick=toggle
$('hudSpeed').onclick=$('speedCycle').onclick=()=>{const all=[1,1.5,2,5];setSpeed(all[(all.indexOf(speed)+1)%all.length])}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()})
document.addEventListener('keydown',e=>{
  if(e.code!=='Space'||view!=='match'||document.querySelector('dialog[open]')||e.target.closest('button,input,select,a,[role=spinbutton]'))return
  e.preventDefault();toggle()
})
function boot(){
  try{stage=arena($('field'))}catch(e){console.warn(e);setCamera('flat');document.querySelectorAll('[data-cam]:not([data-cam=flat])').forEach(b=>b.hidden=true)}
  $('loading').remove()
  try{choices=JSON.parse(localStorage.getItem('jfc-celebrations'))||{}}catch{}
  try{const saved=+localStorage.getItem('jfc-half-minutes');if(saved>=3)setLength(saved,false)}catch{}
  draft(false);route();setFull(sideways.matches);requestAnimationFrame(loop)
}
