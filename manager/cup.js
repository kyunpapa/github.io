/* The cup: every club of the three leagues, one match each, on Wednesday nights between the league rounds.
   The club from the lower league plays at home; the final is at the arena. Rules and words only, no page code. */
const CUP='코리아 풋살컵',CUP_ROUNDS=['예선','16강','8강','4강','결승'],CUP_AT=[.1,.3,.5,.7,.9],CUP_PRIZE=[5,10,20,40,100]
// The rounds are named by what is left in the hat, so 16강 is also where the higher leagues come in.
const cupRound=(c,s)=>Math.max(1,Math.round(c.days.length*CUP_AT[s]))
const leagueOf=(c,id)=>id===US?c.league:CLUBS.findIndex(l=>l.some(x=>x.id===id))
/* ---------- which day is it? ---------- */
/* The world championship borrows the machinery of a cup night: c.cupDay={stage,id,home,grade:3,world:true}. These few questions are asked all over the place,
   so they are answered here; everything else about it is in world.js. nowRound() on such a day is WORLD_AT plus the stage. */
const WORLD_AT=900,onWorld=c=>!!c?.cupDay?.world,worldNow=c=>c?.world?.cur&&!c.world.cur.over?c.world.cur:null
// The league year is over in both cases: its table, its prizes and its books are closed.
const seasonShut=c=>c.phase==='end'||onWorld(c)
// A cup night lies half a round before the league round that follows it, so weather, crowd and all other luck of the day come out different.
const nowRound=c=>onWorld(c)?WORLD_AT+c.cupDay.stage:c.cupDay?.pre?c.cupDay.stage:c.cupDay?c.round-.5:c.round
const gradeNow=c=>c.cupDay?c.cupDay.grade:c.league
const dayTag=c=>c.po?'po':onWorld(c)?'wfcc'+c.cupDay.stage:c.cupDay?.pre?'pre'+c.cupDay.n:c.cupDay?'cup':''
// Kept in letters and bills: 0 is the play-off, below zero the cup, below a hundred the world cup.
const roundNo=c=>onWorld(c)?-101-c.cupDay.stage:c.po?0:c.cupDay?.pre?-11-c.cupDay.n:c.cupDay?-1-c.cupDay.stage:c.round+1
const roundText=r=>r>0?r+'라운드':r<-100?'세계대회 '+['조별리그 1차전','조별리그 2차전','조별리그 3차전','준결승','결승'][-r-101]:r<-10?'연습경기 '+(-r-10)+'차전':r<0?CUP+' '+CUP_ROUNDS[-r-1]:'플레이오프'
/* ---------- the draw ---------- */
function openCup(c,r=Math.random){
  const all=[US,...CLUBS.flat().map(x=>x.id)],strength=id=>leagueOf(c,id)*100+(id===US?50:levelOf(id)),order=mix(all,r).sort((a,b)=>strength(a)-strength(b))
  c.cupDay=null;c.cup={s:c.season,at:0,late:order.slice(8),alive:order.slice(0,8),stages:[],draw:null,out:null,won:false};drawCup(c,r)
}
function drawCup(c,r=Math.random){
  const q=c.cup,hat=mix(q.alive,r),out=[]
  for(let i=0;i<hat.length;i+=2){const [a,b]=[hat[i],hat[i+1]];out.push(q.at<4&&leagueOf(c,b)<leagueOf(c,a)?[b,a]:[a,b])}
  q.draw=out;const m=out.find(x=>x.includes(US));if(!m)return
  const vs=m.find(x=>x!==US),up=leagueOf(c,vs)-leagueOf(c,US),how=['이동현 운영진이 아이스박스에서 탁구공을 뽑았습니다.','추첨 중에 탁구공이 굴러갔습니다. 주워 온 공으로 정했습니다.','이도원 운영진이 눈을 감고 뽑았습니다. 실눈이었다는 제보가 있습니다.','사다리 타기로 정했습니다. 줄을 하나 몰래 그었다는 말이 있습니다.'][Math.floor(r()*4)]
  tell(c,CUP+' '+CUP_ROUNDS[q.at]+' 대진 추첨. '+how+' 상대는 '+clubName(vs)+'입니다.'+(up>0?' '+LEAGUES[leagueOf(c,vs)]+' 팀입니다. 잃을 게 없습니다.':up<0?' 지면 단톡방이 시끄러워집니다.':''))
}
/* ---------- a night of cup football ---------- */
// Level after full time means penalties, every time.
function shootOut(r,mine=.72,theirs=.72){const p=[0,0];for(let i=0;i<5||p[0]===p[1];i++){if(r()<mine)p[0]++;if(r()<theirs)p[1]++}return p}
const cupWinner=m=>m[2]!==m[3]?m[2]>m[3]?m[0]:m[1]:m[4][0]>m[4][1]?m[0]:m[1]
function playStage(c,ours,r=Math.random){
  const q=c.cup,st=q.at,day=q.draw.map(([h,a])=>{if(ours&&(h===US||a===US))return ours;const s=otherScore(h,a,r);return [h,a,...s,s[0]===s[1]?shootOut(r):null]})
  q.stages.push(day);q.alive=day.map(cupWinner);q.at++;q.draw=null
  if(st===0){q.alive=[...q.alive,...q.late];q.late=[]}
  if(st===4){q.champion=q.alive[0];if(!ours||q.champion!==US)tell(c,CUP+' 우승은 '+clubName(q.champion)+'입니다. 우승컵은 그쪽 구단 버스에 안전벨트를 매고 탔습니다.')}
  else drawCup(c,r)
  return day
}
// Between two league rounds: our match if we are still in it, otherwise the others play and we read about it.
function cupNight(c,r=Math.random){
  const q=c.cup;if(!q||q.at>4||q.last===c.round||c.round<cupRound(c,q.at))return false;q.last=c.round
  const m=q.draw.find(x=>x.includes(US));if(!m){playStage(c,null,r);return false}
  const vs=m.find(x=>x!==US);c.cupDay={stage:q.at,id:vs,home:m[0]===US,grade:q.at===4?2:Math.min(leagueOf(c,US),leagueOf(c,vs))};return true
}
// Clubs from higher up save their best for Sunday, until the last four.
const easeOf=c=>c.cupDay&&!onWorld(c)&&!c.cupDay.pre&&c.cupDay.stage<3?0.3*Math.max(0,leagueOf(c,c.cupDay.id)-c.league):0
// Our night is over. Returns what the result page needs to know.
function closeCup(c,score,pens,r=Math.random){
  const d=c.cupDay,q=c.cup,won=pens?pens[0]>pens[1]:score[0]>score[1],flip=(a,b)=>d.home?[a,b]:[b,a],up=leagueOf(c,d.id)-c.league
  const day=playStage(c,[...flip(US,d.id),...flip(...score),pens?flip(...pens):null],r);if(!won)q.out=d.stage
  const t=c.cupTally??={w:0,d:0,l:0,gf:0,ga:0};t[score[0]>score[1]?'w':score[0]<score[1]?'l':'d']++;t.gf+=score[0];t.ga+=score[1]
  if(won&&up>0){c.giants=(c.giants||0)+1;c.hype=limit(c.hype+8*up,0,100);c.day.come.forEach(n=>cheer(c,n,.12*up));tell(c,'이변입니다. '+LEAGUES[c.league]+' 할라피뇨가 '+LEAGUES[leagueOf(c,d.id)]+' '+clubOf(d.id).short+' 팀을 떨어뜨렸습니다.','good')}
  if(won&&d.stage===4){q.won=true;(c.cups??=[]).push({season:c.season,league:c.league});MEMBERS.forEach(p=>cheer(c,p.name,.4));tell(c,CUP+' 우승! 우승컵이 할라피뇨에 왔습니다. 누구 집에 둘지는 아직 못 정했습니다.','good')}
  return {day,cup:{stage:d.stage,won,up,vs:d.id}}
}
const cupReach=q=>!q?'':q.won?'우승':q.out!==null&&q.out!==undefined?q.out===4?'준우승':CUP_ROUNDS[q.out]+' 탈락':q.at>4?'':CUP_ROUNDS[q.at]+' 대기'
