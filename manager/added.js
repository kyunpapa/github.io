/* Added time. A half does not stop dead on its last second: the referee adds up what was lost to goals, changes, fouls and cards,
   and when that has been played he still lets an attack finish before he blows.
   The match clock `k` simply runs on; HALF and TOTAL move back to where each half really ends. */
const ADDED={
  // What each thing costs, in seconds of the match clock, and what it is called when he explains himself.
  cost:{goal:17,sub:10,foul:4,card:14,red:32,pen:25,far:7,stall:12},
  name:{goal:n=>'골 '+n+'번',sub:n=>'교체 '+n+'번',foul:n=>'반칙 '+n+'번',card:n=>'경고 '+n+'장',red:n=>'퇴장 '+n+'명',pen:n=>'페널티킥 '+n+'번',far:n=>'담 넘어간 공 '+n+'번',stall:()=>'시간 끌기'},
  free:44,loose:24,round:.4,max:.34,   // what he lets go in any half; what is at his own discretion; rounding; never more than this share of a half
  goal:15,wait:40              // a goal in added time is worth this much more; the longest he waits for an attack to end
}
const lose=(lost,what,n=1)=>{lost[what]=(lost[what]||0)+n}
function addedMinutes(lost,half,random=Math.random){
  const sec=Object.entries(lost).reduce((a,[k,n])=>a+(ADDED.cost[k]||0)*n,0)-ADDED.free+random()*ADDED.loose
  return Math.min(Math.max(1,Math.round(half*ADDED.max)),Math.max(0,Math.floor(sec/60+ADDED.round)))
}
// What a whistle has cost, from the engine's own record of it.
function loseFoul(lost,w){if(!w)return;lose(lost,'foul');if(w.card==='y')lose(lost,'card');else if(w.card)lose(lost,'red');if(w.foul!=='fk')lose(lost,'pen')}
const addedWhy=lost=>Object.entries(lost).filter(([k,n])=>n&&ADDED.name[k]).sort((a,b)=>ADDED.cost[b[0]]*b[1]-ADDED.cost[a[0]]*a[1]).slice(0,3).map(([k,n])=>ADDED.name[k](n)).join(', ')
// Nobody blows with a shot in the air, a rebound loose, or the ball in front of a goal.
function pressing(e){
  if(e.flight?.kind==='shot')return true
  const r=e.result;if(r&&['save','post','bar','block'].includes(r.kind)&&e.elapsed-r.at<1.4)return true
  const s=e.attack,p=e.all[s*6];return !!p&&e.ball.x*p.d>9
}
/* One match clock: base is the length of a half on paper, mid and end are where the halves really end.
   In a knock-out match at the world championship extend() adds two short halves (parts 2 and 3) with no time added to them; x0 and x1 are where they begin and where they change ends. */
function newClock(minutes,ticks){
  const base=minutes*ticks,c={base,mid:base,end:2*base,part:0,lost:{},min:-1,mins:[0,0],why:'',held:0,more:0}
  // Where the half on paper is over, and where it will be over.
  const paper=()=>c.part>1?-1:c.part?c.mid+base:base,over=()=>c.part===2?c.x1:c.part?c.end:c.mid,push=n=>{if(c.part===2){c.x1+=n;c.end+=n}else if(c.part)c.end+=n;else{c.mid+=n;c.end+=n}}
  return Object.assign(c,{
    paper,over,
    /* After every tick t: 'board' when the time to add is announced, 'wait' when he starts to wait for an attack, 'over' when the half is done. */
    tick(t,e,random=Math.random){
      let said='';if(t===paper()&&c.min<0){c.min=c.mins[c.part]=addedMinutes(c.lost,minutes,random);c.why=addedWhy(c.lost);push(c.min*ticks);said='board'}
      if(t===over()){if(c.held<ADDED.wait*8&&pressing(e)){if(!c.held++)said=said||'wait';push(1)}else return 'over'}
      return said
    },
    // A goal with the board already up buys a little more, twice at most.
    goal(){if(c.part>1)return false;lose(c.lost,'goal');if(c.min>0&&c.more<2){c.more++;push(ADDED.goal*8);return true}return false},
    turn(){c.part++;c.min=-1;c.lost={};c.held=c.more=0},
    extend(){c.xt=Math.max(2,Math.round(minutes/4));c.x0=c.end;c.x1=c.end+c.xt*ticks;c.end=c.x1+c.xt*ticks},
    // '07:12', or '15+2' in added time. Extra time counts on from the full ninety, or from whatever counts as ninety here.
    at(t){
      const mm=s=>{s=Math.floor(s/8);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};if(c.x0!==undefined&&t>c.x0)return mm(t>c.x1?2*base+c.xt*ticks+t-c.x1:2*base+Math.min(c.xt*ticks,t-c.x0));const second=c.part&&t>=c.mid,u=second?t-c.mid+base:t,line=second?2*base:base
      return u>line?minutes*(second?2:1)+'+'+Math.ceil((u-line)/ticks):mm(u)
    },
    // What the scoreboard says.
    face(t){
      const mm=s=>{s=Math.floor(s/8);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},word=['전반 ','후반 ','연장 전반 ','연장 후반 '][c.part];if(c.part>1)return word+mm(Math.max(0,over()-t))+' 남음'
      return c.min>=0&&t>=paper()?word+'추가 '+mm(t-paper()).replace(/^0/,'')+(c.min?' / '+c.min+'분':''):word+mm(paper()-t)+' 남음'
    }
  })
}
/* ---------- words ---------- */
const FINGERS=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열']
const BOARD={
  home:['구장 사장님이 손가락 {n} 개를 듭니다. 추가시간 {m}분.','주심이 손목시계를 두드립니다. 추가시간 {m}분입니다.','벤치에서 "몇 분이요?" 하고 묻습니다. 주심이 손가락 {n} 개를 폅니다.','다음 팀이 철망 밖에서 시계를 봅니다. 그래도 추가시간 {m}분입니다.'],
  away:['대기심이 번호판을 듭니다. 추가시간 {m}분.','추가시간은 {m}분입니다. 번호판에 불이 들어옵니다.'],
  none:['멈춘 시간이 거의 없었습니다. 추가시간 없이 갑니다.','주심이 휘슬을 입에 물었습니다. 추가시간은 없습니다.'],
  wait:['시간은 다 됐는데 주심이 공을 봅니다. 이 공격까지입니다.','주심이 시계를 보고, 골대를 보고, 다시 시계를 봅니다. 조금만 더 봅니다.'],
  goal:['추가시간에 골이 나왔습니다. 주심이 시간을 조금 더 줍니다.','추가시간 골입니다. 멈춘 만큼 더 봅니다.']
}
// The coach leans over when the board goes up in the second half.
const BOARD_COACH={
  up:['추가시간 {m}분입니다. 공을 구석으로 몰고 가시죠.','{m}분만 버티면 됩니다. 라인은 내리고 걷어낼 때는 멀리 차게 하시죠.'],
  far:['추가시간 {m}분입니다. 안 뛴 선수들 지금 넣어 주시죠.','{m}분 남았습니다. 다치지만 않으면 됩니다.'],
  down:['추가시간 {m}분입니다. 파워플레이로 한 명 더 올리시죠.','{m}분이면 한 골은 됩니다. 다 올려 보내시죠.'],
  lost:['추가시간 {m}분입니다. 한 골이라도 넣고 끝내시죠. 다음 주가 다릅니다.'],
  even:['추가시간 {m}분입니다. 한 번은 옵니다. 역습만 조심하시죠.','{m}분입니다. 먼저 실수하는 쪽이 집니다.']
}
const boardLine=(list,m)=>pickOne(list).replaceAll('{m}',m).replaceAll('{n}',FINGERS[m]||m)
