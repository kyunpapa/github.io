// Match-day condition, morale and what the manager shouts from the touchline.
// Condition is drawn at random for every match. Morale moves with goals and with the manager's words, and fades back to normal.
const CONDITIONS=[
  {name:'최악',chance:.1,lift:-2.6},
  {name:'나쁨',chance:.2,lift:-1.3},
  {name:'보통',chance:.4,lift:0},
  {name:'좋음',chance:.2,lift:1.1},
  {name:'최상',chance:.1,lift:2.2}]
const SHOUTS={
  praise:{name:'칭찬',lines:['좋아, 지금처럼만 해!','아주 잘하고 있어!'],hint:'잘하고 있는 선수에게 통합니다.'},
  cheer:{name:'격려',lines:['괜찮아, 할 수 있어!','고개 들어, 아직 끝나지 않았어!'],hint:'지고 있거나 컨디션과 사기가 나쁠 때 통합니다.'},
  scold:{name:'질책',lines:['집중해! 뭐 하는 거야!','더 뛰어, 이걸로는 안 돼!'],hint:'부진한 선수를 깨울 수 있지만 위축될 수도 있습니다.'}}
const SHOUT_GAP=480,SHOUT_ECHO=1920 // one match minute between shouts, four before the same words work fully again
const bound=(v,a,b)=>Math.max(a,Math.min(b,v))
function drawCondition(random=Math.random){
  let r=random(),i=0
  while(i<CONDITIONS.length-1&&(r-=CONDITIONS[i].chance)>=0)i++
  return i
}
// The engine adds this to every attribute, on the 1-20 scale.
const setLift=p=>{p.lift=CONDITIONS[p.cond??2].lift+2.2*(p.mood||0)}
function freshen(p,cond){p.cond=cond;p.mood=0;p.mark=0;p.minutes=0;p.told={};p.react=null;setLift(p)}
function moveMood(p,by){p.mood=bound((p.mood||0)+by,-1,1);setLift(p)}
// A rating out of ten from what the player has done so far. Nothing to go on in the first minutes.
const hasMark=p=>(p.minutes||0)>=480
const matchMark=p=>bound(6.2+(p.mark||0)/Math.sqrt(1+(p.minutes||0)/4800),4,10)
const moodName=m=>m>.45?'최고조':m>.12?'올라 있음':m<-.45?'바닥':m<-.12?'가라앉음':'보통'
// How one player takes it. lead is the goal difference from his side. Returns the change in morale.
function reaction(p,kind,lead,now,random=Math.random){
  const r=hasMark(p)?matchMark(p):6.5,nerve=p.at?((p.at.imp??11)+(p.at.con??11))/2:11
  let by
  if(kind==='praise')by=r>=7?.42:r>=6.4?.16:-.08
  else if(kind==='cheer')by=.12+(lead<0?.16:lead>1?-.08:0)+((p.cond??2)<2?.12:0)+((p.mood||0)<-.1?.16:0)
  else if(r>=7)by=-.4
  else{
    // Players who hold up in big moments take criticism better.
    const wakes=bound((r<6.4?.62:.45)+(nerve-11)*.04,.15,.9)
    by=random()<wakes?(r<6.4?.46:.26):-.36
  }
  const last=p.told?.[kind];if(last!==undefined&&now-last<SHOUT_ECHO&&by>0)by*=.45
  return by
}
const answer=by=>by>=.3?'의욕 폭발':by>=.08?'의욕 상승':by>0?'담담함':by>-.2?'시큰둥':'위축'
// What a player shows for a few seconds after a shout, or nothing.
const heardNow=p=>p.react&&typeof steps!=='undefined'&&steps<p.react.until?p.react.word:null
