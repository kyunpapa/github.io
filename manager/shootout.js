/* 승부차기 and 연장전: what happens when a knock-out match is still level. At home, in the cup and in the play-off, it is straight to the spot; at the world championship there is extra time first.
   The kicks are played by the match engine itself (engine.spot), the same for both sides; here is only the order of things and the board that shows it. */
const KICKS=5,KICK_WORD={goal:'성공',save:'선방',wide:'빗나감',high:'골대 위로',post:'골대',bar:'크로스바',block:'선방'}
// Level after the whistle, and somebody has to go home.
const decider=c=>!!(c.po||c.cupDay&&!c.cupDay.pre&&(!onWorld(c)||c.cupDay.stage>2)),mustWin=()=>!!tie&&decider(tie.c)
function newShootout(engine,teams,random=Math.random){
  // The best from the spot go first, among those who were on the pitch at the end.
  const nerve=p=>p.f+(p.lift||0)+.35*((p.engine?.power??11)-11)+.12*((p.at?.con??11)-11),order=[0,1].map(s=>teams[s].slice(0,5).map((p,i)=>({p,i})).filter(x=>!engine.benched(s,x.i)&&x.p.card!==2).sort((a,b)=>nerve(b.p)-nerve(a.p))),first=random()<.5?0:1
  const so={score:[0,0],list:[],order,first,now:null,over:false,won:-1,
    taken:s=>so.list.filter(k=>k.s===s).length,
    next(){const a=so.taken(first),b=so.taken(1-first),s=a<=b?first:1-first,n=so.taken(s),x=order[s][n%order[s].length];engine.spot(s,x.i);so.now={s,n:n+1,p:x.p}},
    // What hangs on the kick about to be taken: 'win' if scoring settles it, 'stay' if missing does. Both can be true of one kick.
    stake(){
      if(!so.now)return '';const s=so.now.s,end=good=>{const v=[...so.score],n=[so.taken(0),so.taken(1)];n[s]++;if(good)v[s]++;const left=n.map(x=>Math.max(0,KICKS-x)),lead=v[0]-v[1];return n[0]>=KICKS&&n[1]>=KICKS?n[0]===n[1]&&lead!==0:lead>left[1]||-lead>left[0]}
      return end(true)?'win':end(false)?'stay':''
    },
    // Once a kick is decided: written down, and the sums done again.
    note(){
      const k=engine.shoot?.end;if(!k||!so.now)return null;const done={s:so.now.s,n:so.now.p.name,k};so.list.push(done);so.now=null;if(k==='goal')so.score[done.s]++
      const n=[so.taken(0),so.taken(1)],left=n.map(v=>Math.max(0,KICKS-v)),lead=so.score[0]-so.score[1]
      so.over=n[0]>=KICKS&&n[1]>=KICKS?n[0]===n[1]&&lead!==0:lead>left[1]||-lead>left[0];if(so.over)so.won=lead>0?0:1
      return done
    }}
  return so
}
// The same without a picture.
function quickShootout(engine,teams,random=Math.random){const so=newShootout(engine,teams,random);let guard=0;while(!so.over&&guard++<80){so.next();let n=0;while(!engine.shoot.end&&n++<900)engine.step();if(!engine.shoot.end)engine.shoot.end='wide';so.note()}return so}

/* ---------- on the match screen ---------- */
let so=null,soWait=0
// Said while he walks up. us: our man is taking it.
const STAKES={win:[['{n} 선수, 넣으면 이깁니다.','{n} 선수 앞에 승리가 놓여 있습니다. 넣으면 끝입니다.','벤치가 어깨동무를 합니다. {n} 선수가 넣으면 이깁니다.'],['상대 {n} 선수, 이 킥이 들어가면 집니다. 키퍼가 두 팔을 벌립니다.','막아야 합니다. 상대가 넣으면 여기서 끝입니다.']],
  stay:[['{n} 선수, 못 넣으면 끝입니다.','{n} 선수가 공을 두 번 고쳐 놓습니다. 반드시 넣어야 합니다.'],['막으면 이깁니다. {n} 선수가 공을 놓습니다.','상대 {n} 선수가 실축하면 우리가 이깁니다. 아무도 말을 하지 않습니다.']]}
const STAKE_WORD={win:['넣으면 승리','막아야 산다'],stay:['넣어야 산다','막으면 승리']}
// The next man comes forward. When it all hangs on him he takes his time, and the place goes quiet.
function soCall(){
  so.next();so.why=so.stake();before=place();const {s,p}=so.now
  if(so.why){log(pickOne(STAKES[so.why][s]).replace('{n}',p.name),'ruled',s);flash(STAKE_WORD[so.why][s],110);$('flash').className='plus'}
  if(!so.sudden&&so.taken(0)>=KICKS&&so.taken(1)>=KICKS&&so.score[0]===so.score[1]){so.sudden=true;log('다섯 명씩 다 찼는데도 '+so.score.join(' : ')+'. 이제 한 명씩, 먼저 갈리면 끝입니다.','ruled')}
  soBoard();scoreboard()
}
// A heart that beats faster the more there is to lose, until the ball is struck.
function soPulse(){if(!so?.now||sim.shoot?.end||sim.flight||so.beat>steps)return;so.beat=steps+(so.why?26:40);if(typeof audible==='function'&&audible())court.heart?.(so.why?.5:.28)}
const EXTRA_COACH=['다리 무거운 건 저쪽도 똑같습니다. 물 마시고 나가시죠.','여기까지 와서 비기고 끝낼 수는 없습니다. 연장입니다.','연장입니다. 동네에서는 다음 팀이 와서 못 해 본 겁니다.'],SPOT_COACH=['저는 안 봅니다. 결과만 알려 주십시오.','순서는 제가 정했습니다. 마지막은 접니다.','키퍼 믿습니다. 가위바위보로 정한 키퍼지만 믿습니다.']
// The ninety are over and it is level: two short halves more.
function goExtra(){
  clock2.extend();readClock();half=true;running=false;bannerUntil=0;picked=null;hear('half');teams.flat().forEach(p=>p.energy=Math.min(100,p.energy+8));flushSubs()
  log('후반 종료 '+sim.stats.map(s=>s.goals).join(' : ')+'. 승부를 못 가려 연장전으로 갑니다. 전후반 각 '+clock2.xt+'분입니다.','ruled');log(coachName+': "'+pickOne(EXTRA_COACH)+'"','aside');endOfHalf();render()
}
function goShoot(){
  // The clock stands one tick short of the end until somebody has won.
  clock2.end++;readClock();flushSubs();waiting=[];powers=[false,false];hear('half');log((clock2.xt?'연장전도 ':'전후반 끝에 ')+sim.stats.map(s=>s.goals).join(' : ')+'. 승부차기로 갑니다. 다섯 명씩 찹니다.','ruled');log(coachName+': "'+pickOne(SPOT_COACH)+'"','aside')
  so=newShootout(sim,teams);so.beat=0;soWait=0;picked=null;closeQuick();closeYell();openMore(false);hideTip();setTab('game');soCall();flash('승부차기',150);$('flash').className='plus';running=false;log('먼저 차는 쪽은 '+TEAM[so.first]+'입니다.','aside');render()
}
function soTick(){
  before=place();sim.step();steps++;hearBall();soPulse()
  if(so.now&&sim.shoot?.end){
    const k=so.note(),good=k.k==='goal',us=!k.s;soWait=so.over?150:good?96:112
    log(SHORT[k.s]+' · '+k.n+', '+({goal:'성공합니다!',save:'골키퍼에게 막힙니다!',block:'골키퍼에게 막힙니다!',wide:'골대를 벗어납니다!',high:'크로스바 위로 날립니다!',post:'골대를 맞힙니다!',bar:'크로스바를 맞힙니다!'})[k.k]+' 승부차기 '+so.score.join(' : '),good?'goal':'',k.s)
    flash(good?'성공!':k.k==='save'||k.k==='block'?'선방!':'실축!',52);hear(good?'goal':'miss',k.s);const people=typeof soundPlace==='function'?soundPlace().people:0;if(typeof audible==='function'&&audible()&&good)court.cheer(people,us?.7:.45);soBoard();scoreboard();return
  }
  if(so.now)return
  if(--soWait>0)return
  if(so.over){k=TOTAL;fullTime();return}
  soCall()
}
// One board, independent of the normal match HUD. Landscape places it at the
// edge of the pitch; portrait places it above the pitch, inside the masthead.
function fitSpotBoard(){
  const el=$('spotBoard');if(!el)return
  const root=document.documentElement,active=!!so&&k<TOTAL
  root.classList.toggle('pkMode',active);el.hidden=!active
  const host=root.classList.contains('full')?$('field'):$('match').querySelector('.top')
  if(active&&el.parentNode!==host)host.prepend(el)
}
function soBoard(){
  let el=$('spotBoard');if(!el){el=document.createElement('section');el.id='spotBoard';el.setAttribute('role','status');el.setAttribute('aria-live','polite');$('field').append(el)}
  fitSpotBoard();if(el.hidden)return
  const cols=Math.max(KICKS,so.taken(0),so.taken(1),so.now?so.now.n:0),from=Math.max(0,cols-KICKS)
  const last=so.list.at(-1),result=last?.k,now=so.now,crests=[...document.querySelectorAll('.score .side img')]
  const left=now?now.n+'번째 · '+now.p.name:so.over?TEAM[so.won]+' 승리':last?so.taken(last.s)+'번째 · '+last.n:'다음 키커 준비'
  const word=now?so.why?STAKE_WORD[so.why][now.s]:'준비 중':result==='goal'?'성공':result==='save'||result==='block'?'선방':result?'실축':'대기'
  const tone=now?so.why?'stake':'pending':result==='goal'?'success':result?'failure':'pending'
  const html='<header class="pkHead"><b>승부차기'+(from?' · 서든데스':'')+'</b><span>정규 '+sim.stats.map(s=>s.goals).join(' : ')+'</span></header>'+
    [0,1].map(s=>{const l=so.list.filter(k=>k.s===s);return '<div class="pkRow'+(now?.s===s?' on':'')+'"><img src="'+esc(crests[s]?.getAttribute('src')|| (s?'red.svg':'green.svg'))+'" alt=""><b>'+esc(SHORT[s])+'</b><p aria-label="킥 결과">'+Array.from({length:KICKS},(_,i)=>{const shot=l[from+i],active=now?.s===s&&now.n===from+i+1,cls=shot?shot.k==='goal'?'in':'out':active?'current':'';return '<i class="'+cls+'" role="img" aria-label="'+(from+i+1)+'번째 '+(shot?shot.k==='goal'?'성공':'실패':active?'현재 키커':'대기')+'"></i>'}).join('')+'</p><strong>'+so.score[s]+'</strong></div>'}).join('')+
    '<footer class="pkFoot"><span>'+esc(left)+'</span><b class="pkStatus '+tone+'">'+esc(word)+'</b></footer>'
  if(el.dataset.now!==html){el.dataset.now=html;el.innerHTML=html}
}
// The kicks are watched at walking pace, whatever the speed of the match was.
const paceNow=()=>so?1:speed
const soFace=()=>'승부차기 '+so.score.join(' : ')
// Who won, all things counted: goals, then the kicks. -1 for a draw.
const winnerNow=()=>{const [a,b]=sim.stats.map(s=>s.goals);return a===b?so?.over?so.won:-1:a>b?0:1}
// What the button says while everybody drinks.
const nextLeg=()=>clock2.xt?clock2.part===1?'연장전 시작':'연장 후반 시작':'후반 시작'
const legName=()=>['전반','후반','연장 전반','연장 후반'][clock2.part]
