/* 자체전. The club plays itself. Two rules that nobody may break: the losers buy the coffee, and whoever came late shoots at the
   goalpost. Hit the crossbar and you are free; hit a side post and you wash the bibs. The last one standing also washes them.
   Rules only, no page code. The shooting itself is played in postview.js, or settled here if nobody watches. */
OUTINGS.unshift({id:'scrim',name:'자체전',note:'커피 내기와 조끼 빨래',picks:[
  {t:'실력 비슷하게',how:'even',cost:0,mood:.16,fit:-6,sharp:9},
  {t:'유부남 대 총각',how:'wed',cost:0,mood:.2,fit:-6,sharp:8},
  {t:'등번호 홀수 대 짝수',how:'odd',cost:0,mood:.18,fit:-6,sharp:8}]})
AWARDS.push({id:'bibs',name:'세탁왕',unit:'번 빨래',of:(c,n)=>c.washed?.[n]||0,key:'twk',gift:'섬유유연제 1년 치'})
const THEBOSS='감독님'
const LATE_WHY=['버스를 반대로 탔습니다','주차장을 세 바퀴 돌았습니다','양말 한 짝을 찾았습니다','"거의 다 왔다"를 집에서 보냈습니다','엘리베이터가 층마다 섰습니다','알람을 끄고 5분만 더 잤습니다','작년 구장으로 갔습니다','지갑을 두고 와서 돌아갔습니다','단톡방을 읽다가 내릴 역을 지났습니다','고양이가 안 비켜 줬습니다','신호등 아홉 개에 다 걸렸습니다','편의점 줄이 길었습니다. 산 건 없습니다','풋살화 대신 구두를 신고 나왔습니다','일찍 도착해서 커피 마시다 늦었습니다','시계가 10분 느렸습니다. 작년부터요','비 올까 봐 우산을 찾았습니다. 안 왔습니다']
const PLAYLINES={
  even:['비슷하게 나눴는데 다들 자기 팀이 불리하답니다.','{a} 선수가 "우리 팀 너무 약한데"를 세 번 말했습니다. 이긴 팀이었습니다.','팀을 나누는 데 14분, 조끼 고르는 데 6분 걸렸습니다.','골키퍼를 정하느라 가위바위보를 열한 판 했습니다.','{b} 선수가 조끼를 입고 상대에게 패스했습니다. 두 번요.'],
  wed:['유부남 팀은 말이 없었습니다. 귀가 시간을 계산하는 중이었습니다.','총각 팀이 "내일 뭐 하세요?"라고 묻자 유부남 팀이 조용해졌습니다.','유부남 팀의 작전 시간에 전화가 세 통 왔습니다.','경기보다 하소연 시간이 길었습니다. 하소연은 유부남 팀이 이겼습니다.'],
  odd:['홀수 팀이 몸을 풀며 짝수를 세지 않았습니다.','{a} 선수가 등번호를 뒤집어 입고 팀을 바꾸려다 걸렸습니다.','짝수 팀은 두 명씩 짝을 지어 들어왔습니다. 연습한 것 같습니다.','등번호를 다시 고르겠다는 사람이 세 명 나왔습니다.']}
const COFFEE=['아이스 아메리카노','아이스 아메리카노, 전원 통일','제일 싼 걸로','아메리카노와 라떼 한 잔. 라떼가 누군지 찾는 중','사이즈 업은 자비 부담']
// Who came late. Those who are known for it in the chat come late more often; the coach never does.
function lateOnes(c,r){
  const w={late:3,flake:3,sleep:2.6,excuse:2.2,ride:2,lurk:1.3,notice:.4,cash:.6},of=n=>{const t=typeof chatterOf==='function'&&c.gc?chatterOf(c,n):[];return Math.max(w[t[0]]||1,(w[t[1]]||1)*.8)}
  const n=Math.max(0,Math.min(c.day.come.length-5,r()<.04?0:3+Math.floor(r()*4)-(c.rule==='late'?1:0))),why=mix(LATE_WHY,r)
  return c.day.come.filter(x=>x!==COACH).map(x=>[x,of(x)*(.25+r())]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([x],i)=>({n:x,m:4+Math.floor(r()*r()*38),why:why[i]}))
}
// Two sides of the same number, whatever the idea behind them. The bigger one lends.
function splitUp(c,how,r){
  const come=mix(c.day.come,r);let a=[],b=[],lent=[],names=['그린','레드']
  if(how==='wed'){names=['유부남','총각'];come.forEach(n=>(HUSBANDS.includes(n)?a:b).push(n))}
  else if(how==='odd'){names=['홀수','짝수'];come.forEach(n=>(member(n).jersey%2?a:b).push(n))}
  else come.sort((x,y)=>member(y).ca-member(x).ca).forEach((n,i)=>(i%4===0||i%4===3?a:b).push(n))
  while(Math.abs(a.length-b.length)>1){const [big,small]=a.length>b.length?[a,b]:[b,a],n=big.splice(Math.floor(r()*big.length),1)[0];small.push(n);lent.push(n)}
  return {sides:[a,b],names,lent}
}
function playScrim(c,how,r){
  const {sides,names,lent}=splitUp(c,how,r),of=s=>s.reduce((t,n)=>t+member(n).ca,0)/s.length,d=(of(sides[0])-of(sides[1]))*.08,score=[3.6+d,3.6-d].map(v=>Math.min(9,poisson(limit(v,1.4,6.5),r)))
  const scorer=s=>{const pool=sides[s].flatMap(n=>Array({공격:4,미드:3,수비:1}[member(n).pos]||1).fill(n));return pickOne(pool,r)},goals=[0,1].flatMap(s=>[...Array(score[s])].map(()=>({n:scorer(s),side:s})))
  // Coffee cannot end in a draw.
  let gold=null;if(score[0]===score[1]){const s=r()<.5?0:1;gold=scorer(s);score[s]++;goals.push({n:gold,side:s})}
  const won=score[0]>score[1]?0:1,best=Object.entries(goals.reduce((t,g)=>(t[g.n]=(t[g.n]||0)+1,t),{})).sort((x,y)=>y[1]-x[1])[0]
  return {how,names,sides,lent,score,won,gold,best,coffee:pickOne(COFFEE,r),late:lateOnes(c,r),boss:r()<.18,bibs:Math.max(...sides.map(s=>s.length))}
}
/* ---------- at the goalpost ---------- */
const postStart=line=>({left:[...line],i:0,round:1,kicks:0,out:[],goals:{},tries:{},wash:line.length===1?line[0]:null})
const postTurn=g=>g.wash?null:g.left[g.i]
// One kick has landed. The crossbar sets you free; a side post immediately assigns the bibs.
function postKick(g,kind){
  const n=postTurn(g);if(!n)return;g.kicks++;g.tries[n]=(g.tries[n]||0)+1;if(kind==='goal')g.goals[n]=(g.goals[n]||0)+1;if(kind==='post'){g.wash=n;g.reason='post';return}
  if(kind==='bar'){g.out.push(n);g.left.splice(g.i,1)}else g.i++
  if(g.left.length===1){g.wash=g.left[0];g.reason='last';return}
  if(g.i>=g.left.length){g.i=0;g.round++}
}
// Everybody takes a step forward each time round, so it cannot go on for ever.
const postRate=(ca,round)=>Math.min(.7,.17+(limit(ca,75,120)-75)/45*.13+.05*(round-1))
function rollKick(ca,round,r=Math.random){
  const v=r(),p=postRate(ca,round),side=r()<.5?-1:1;if(v<p)return {kind:'bar',x:r()*1.6-.8,y:1}
  const u=r();return u<.06?{kind:'post',x:side,y:.08+r()*.8}:u<.52?{kind:'goal',x:side*(r()<.4?.8+r()*.1:r()*.75),y:.06+r()*.72}:u<.84?{kind:'wide',x:side*(r()<.35?1.12+r()*.08:1.2+r()*.5),y:.05+r()*.7}:{kind:'over',x:r()*2-1,y:1.22+r()*.35}
}
const aimOf=n=>n===THEBOSS?84:member(n)?.ca||84
// Played to the end without anyone watching.
function postRun(g,r=Math.random){let k=0;while(!g.wash&&k++<400)postKick(g,rollKick(aimOf(postTurn(g)),g.round,r).kind);if(!g.wash){g.wash=g.left[0];g.reason='last'}return g}
/* ---------- what it leaves behind ---------- */
const scrimOf=c=>c.scrim??={n:0,coffee:{},wash:{},boss:0,seen:0,first:{},last:null}
// The afternoon is over once the bibs have an owner; only then does the club go home and the chat hear about it.
function openBibs(c,s){
  const q=scrimOf(c);q.n++;s.sides[1-s.won].forEach(n=>q.coffee[n]=(q.coffee[n]||0)+1)
  q.last={s:c.season,r:roundNo(c),k:q.n,score:s.score,won:s.won,names:s.names,buyers:s.sides[1-s.won],drinkers:s.sides[s.won],gold:s.gold,best:s.best,coffee:s.coffee,lent:s.lent,bibs:s.bibs,late:s.late,wash:null,mk:c.gc?.mem.k||0}
  c.bibs={line:[...s.late.map(x=>x.n),...(s.boss&&s.late.length?[THEBOSS]:[])],guess:null}
}
function closeBibs(c,g){
  const b=c.bibs;if(!b)return null;const q=scrimOf(c),l=q.last;delete c.bibs
  // Nobody was late. It has never happened before, so nobody has bibs on his conscience but the manager.
  l.wash=g?.wash||THEBOSS;l.reason=g?.reason||'last';l.kicks=g?.kicks||0;l.first=g?.out[0]||null;l.netted=g?.goals[l.wash]||0;l.one=g?.out.filter(n=>g.tries[n]===1)||[]
  if(l.wash===THEBOSS){q.boss++;c.day.mood=(c.day.mood||0)+.06}else{q.wash[l.wash]=(q.wash[l.wash]||0)+1;(c.washed??={})[l.wash]=(c.washed[l.wash]||0)+1;cheer(c,l.wash,-.05)}
  l.one.forEach(n=>{if(n!==THEBOSS){q.first[n]=(q.first[n]||0)+1;cheer(c,n,.05)}});if(b.guess){l.hit=b.guess===l.wash;if(l.hit)q.seen++}
  const m=c.memories[0];if(m?.scrim)m.scrim.wash=l.wash
  stepped(c,'ready');return l
}
// He walked away from the line, or the app was closed: they finish without him.
const settleBibs=c=>c?.bibs?closeBibs(c,c.bibs.line.length?postRun(postStart(c.bibs.line)):null):null
MEDALS.push(['bibs1','솔선수범','자체전 조끼를 감독이 직접 빤다',c=>(c.scrim?.boss||0)>0],['seer3','골포스트 예언가','조끼 빨 사람을 세 번 맞힌다',c=>(c.scrim?.seen||0)>2])
NOTICE.splice(4,0,['자체전','커피 내기는 무조건입니다. 비기면 골든골까지 갑니다. 지각한 사람은 모여서 골대를 맞힙니다. 크로스바는 탈출, 양쪽 골포스트는 즉시 조끼 빨래 당첨입니다. 끝까지 남은 한 명도 당첨됩니다. 골은 소용없습니다.'])
