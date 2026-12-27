// Match-day condition and morale. What the manager shouts from the touchline is in shouts.js.
// Condition is drawn at random for every match. Morale moves with goals and with the manager's words, and fades back to normal.
const CONDITIONS=[
  {name:'최악',chance:.1,lift:-2.6},
  {name:'나쁨',chance:.2,lift:-1.3},
  {name:'보통',chance:.4,lift:0},
  {name:'좋음',chance:.2,lift:1.1},
  {name:'최상',chance:.1,lift:2.2}]
const bound=(v,a,b)=>Math.max(a,Math.min(b,v))
function drawCondition(random=Math.random){
  let r=random(),i=0
  while(i<CONDITIONS.length-1&&(r-=CONDITIONS[i].chance)>=0)i++
  return i
}
// The engine adds this to every attribute, on the 1-20 scale.
const setLift=p=>{p.lift=CONDITIONS[p.cond??2].lift+2.2*(p.mood||0)+(p.edge||0)}
function freshen(p,cond){p.cond=cond;p.mood=0;p.mark=0;p.minutes=0;p.helped=p.won=0;p.told={};p.react=p.echo=p.boost=p.heard=p.pep=p.steady=p.urge=null;setLift(p)}
function moveMood(p,by){p.mood=bound((p.mood||0)+by,-1,1);setLift(p)}
// A rating out of ten from what the player has done so far. Nothing to go on in the first minutes.
const hasMark=p=>(p.minutes||0)>=480
const matchMark=p=>bound(6.2+(p.mark||0)/Math.sqrt(1+(p.minutes||0)/4800),4,10)
const moodName=m=>m>.45?'최고조':m>.12?'올라 있음':m<-.45?'바닥':m<-.12?'가라앉음':'보통'
