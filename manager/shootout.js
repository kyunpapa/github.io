/* 승부차기 and 연장전: what happens when a knock-out match at the world championship is still level.
   The kicks are played by the match engine itself (engine.spot), the same for both sides; here is only the order of things and the board that shows it. */
const KICKS=5,KICK_WORD={goal:'성공',save:'선방',wide:'빗나감',high:'골대 위로',post:'골대',bar:'크로스바',block:'선방'}
// Level after the whistle, and somebody has to go home.
const mustWin=()=>!!tie&&onWorld(tie.c)&&tie.c.cupDay.stage>2
function newShootout(engine,teams,random=Math.random){
  // The best from the spot go first, among those who were on the pitch at the end.
  const nerve=p=>p.f+(p.lift||0)+.35*((p.engine?.power??11)-11)+.12*((p.at?.con??11)-11),order=[0,1].map(s=>teams[s].slice(0,5).map((p,i)=>({p,i})).filter(x=>!engine.benched(s,x.i)&&x.p.card!==2).sort((a,b)=>nerve(b.p)-nerve(a.p))),first=random()<.5?0:1
  const so={score:[0,0],list:[],order,first,now:null,over:false,won:-1,
    taken:s=>so.list.filter(k=>k.s===s).length,
    next(){const a=so.taken(first),b=so.taken(1-first),s=a<=b?first:1-first,n=so.taken(s),x=order[s][n%order[s].length];engine.spot(s,x.i);so.now={s,n:n+1,p:x.p}},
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
const EXTRA_COACH=['다리 무거운 건 저쪽도 똑같습니다. 물 마시고 나가시죠.','여기까지 와서 비기고 끝낼 수는 없습니다. 연장입니다.','연장입니다. 동네에서는 다음 팀이 와서 못 해 본 겁니다.'],SPOT_COACH=['저는 안 봅니다. 결과만 알려 주십시오.','순서는 제가 정했습니다. 마지막은 접니다.','키퍼 믿습니다. 가위바위보로 정한 키퍼지만 믿습니다.']
// The ninety are over and it is level: two short halves more.
function goExtra(){
  clock2.extend();readClock();half=true;running=false;bannerUntil=0;picked=null;hear('half');teams.flat().forEach(p=>p.energy=Math.min(100,p.energy+8));flushSubs()
  log('후반 종료 '+sim.stats.map(s=>s.goals).join(' : ')+'. 승부를 못 가려 연장전으로 갑니다. 전후반 각 '+clock2.xt+'분입니다.','ruled');log(coachName+': "'+pickOne(EXTRA_COACH)+'"','aside');endOfHalf();render()
}
function goShoot(){
  // The clock stands one tick short of the end until somebody has won.
  clock2.end++;readClock();flushSubs();waiting=[];powers=[false,false];hear('half');log('연장전도 '+sim.stats.map(s=>s.goals).join(' : ')+'. 승부차기로 갑니다.','ruled');log(coachName+': "'+pickOne(SPOT_COACH)+'"','aside')
  so=newShootout(sim,teams);so.next();soWait=0;before=place();picked=null;flash('승부차기',150);$('flash').className='plus';running=false;soBoard();render()
}
function soTick(){
  before=place();sim.step();steps++;hearBall()
  if(so.now&&sim.shoot?.end){
    const k=so.note(),good=k.k==='goal',us=!k.s;soWait=good?66:78
    log(SHORT[k.s]+' · '+k.n+', '+({goal:'성공합니다!',save:'골키퍼에게 막힙니다!',block:'골키퍼에게 막힙니다!',wide:'골대를 벗어납니다!',high:'크로스바 위로 날립니다!',post:'골대를 맞힙니다!',bar:'크로스바를 맞힙니다!'})[k.k]+' 승부차기 '+so.score.join(' : '),good?'goal':'',k.s)
    flash(good?'성공!':k.k==='save'||k.k==='block'?'선방!':'실축!',52);hear(good?'goal':'miss',k.s);const people=typeof soundPlace==='function'?soundPlace().people:0;if(typeof audible==='function'&&audible()&&good)court.cheer(people,us?.7:.45);soBoard();scoreboard();return
  }
  if(so.now)return
  if(--soWait>0)return
  if(so.over){k=TOTAL;fullTime();return}
  so.next();before=place();soBoard();scoreboard()
}
// Ten dots and two names. It sits over the picture for as long as the kicks last.
function soBoard(){
  let el=$('spotBoard');if(!el){el=document.createElement('div');el.id='spotBoard';el.setAttribute('role','status');$('field').append(el)}
  el.hidden=!so;if(!so)return
  const cols=Math.max(KICKS,so.taken(0),so.taken(1),so.now?so.now.n:0),from=Math.max(0,cols-KICKS)
  el.innerHTML=[0,1].map(s=>{const l=so.list.filter(k=>k.s===s);return '<div class="'+(so.now?.s===s?'on':'')+'"><img src="'+(s?tie.src:crestSrc('jalapeno'))+'" alt=""><b>'+SHORT[s]+'</b><p>'+Array.from({length:KICKS},(_,i)=>{const k=l[from+i];return '<i class="'+(k?k.k==='goal'?'in':'out':'')+'"></i>'}).join('')+'</p><strong>'+so.score[s]+'</strong></div>'}).join('')+'<small>'+(so.now?so.now.n+'번째 키커, '+so.now.p.name:so.over?TEAM[so.won]+' 승리':'')+'</small>'
}
const soFace=()=>'승부차기 '+so.score.join(' : ')
// Who won, all things counted: goals, then the kicks. -1 for a draw.
const winnerNow=()=>{const [a,b]=sim.stats.map(s=>s.goals);return a===b?so?.over?so.won:-1:a>b?0:1}
// What the button says while everybody drinks.
const nextLeg=()=>clock2.xt?clock2.part===1?'연장전 시작':'연장 후반 시작':'후반 시작'
const legName=()=>['전반','후반','연장 전반','연장 후반'][clock2.part]
