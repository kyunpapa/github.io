// What a tactic is doing to the match right now, compared with the spell before it.
// Everything is measured from the pitch: nothing here is a fixed bonus shown to the player.
const newSpell=(k,style)=>({from:k,style,ticks:0,def:0,gap:0,line:0,behind:0,wins:0,lost:0,steals:0,high:0,shots:0,breaks:0,passes:0,pos:0,both:0,drain:0})
const spells=[null,null],earlier=[null,null]
let marks=[null,null],ballSide=null
function resetSpells(styles){for(const s of [0,1]){spells[s]=newSpell(0,styles[s]);earlier[s]=null;marks[s]=null}ballSide=null}
// Called on every change. A spell shorter than half a minute says nothing, so the one before it stays the yardstick.
function turnSpell(s,k,style){if(spells[s].ticks>=240)earlier[s]=spells[s];spells[s]=newSpell(k,style)}
function measure(sim,players){
  const [a,b]=sim.stats,had=ballSide;if(sim.owner)ballSide=sim.owner.s
  for(const s of [0,1]){
    const v=spells[s],me=sim.stats[s],own=sim.all.slice(s*6+1,s*6+6)
    v.ticks+=8
    // Time without the ball, and how often it was won back.
    if(ballSide===1-s)v.lost+=8
    if(had===1-s&&ballSide===s)v.wins++
    if(sim.owner&&sim.owner.s!==s){
      v.def++;v.gap+=Math.min(...own.map(p=>Math.hypot(p.x-sim.ball.x,p.z-sim.ball.z)))
      v.line+=own.reduce((t,p)=>t+sim.ball.x*p.d-p.x*p.d,0)/5
    }
    const e=players[s].slice(0,5),m=marks[s]
    if(m){
      v.steals+=me.steals-m.steals;v.shots+=me.shots-m.shots;v.passes+=me.passes-m.passes;v.pos+=me.pos-m.pos;v.both+=a.pos+b.pos-m.both
      // Only players who stayed on count, so a substitute does not look like recovery.
      e.forEach(p=>{const was=m.energy.get(p);if(was>p.energy)v.drain+=(was-p.energy)/5})
    }
    marks[s]={steals:me.steals,shots:me.shots,passes:me.passes,pos:me.pos,both:a.pos+b.pos,energy:new Map(e.map(p=>[p,p.energy]))}
  }
}
const GAUGES={
  gap:{name:'상대와 거리',of:v=>v.def?v.gap/v.def:null,text:x=>x.toFixed(1)+'m',good:-1,step:.12},
  line:{name:'공과 수비 간격',of:v=>v.def?v.line/v.def:null,text:x=>x.toFixed(1)+'m',good:0,step:.3},
  regain:{name:'되찾는 시간',of:v=>v.wins?v.lost/v.wins/40:null,text:x=>x.toFixed(1)+'초',good:-1,step:.4},
  steals:{name:'탈취',of:v=>v.steals/v.ticks*480,text:x=>'분당 '+x.toFixed(1),good:1,step:.1},
  drain:{name:'체력 소모',of:v=>v.drain/v.ticks*480,text:x=>'분당 '+x.toFixed(1),good:-1,step:.15},
  pos:{name:'점유율',of:v=>v.both?v.pos/v.both*100:null,text:x=>Math.round(x)+'%',good:1,step:2},
  passes:{name:'패스',of:v=>v.passes/v.ticks*480,text:x=>'분당 '+x.toFixed(1),good:1,step:.3},
  shots:{name:'슈팅',of:v=>v.shots/v.ticks*480,text:x=>'분당 '+x.toFixed(1),good:1,step:.1}}
// The four numbers that say most about each way of playing.
const WATCH=[['pos','regain','shots','drain'],['gap','regain','steals','drain'],['line','gap','shots','drain'],['pos','passes','shots','drain']]
function effect(s){
  const now=spells[s],was=earlier[s]
  if(!now||now.ticks<240)return null
  return WATCH[now.style].map(key=>{
    const g=GAUGES[key],x=g.of(now),y=was&&g.of(was)
    if(x===null)return null
    const d=y===null||y===undefined?0:x-y,way=Math.abs(d)<g.step?0:Math.sign(d)
    return {key,name:g.name,now:g.text(x),was:y===null||y===undefined?null:g.text(y),way,kind:!way||!g.good?'':way===g.good?'good':'bad'}
  }).filter(Boolean)
}
const PROMISE=[
  '무리하지 않고 하프라인 근처에서 기다립니다.',
  '상대 진영부터 바짝 붙습니다. 공을 더 뺏는 대신 체력이 빨리 떨어집니다.',
  '라인을 내리고 기다립니다. 공을 뺏으면 바로 뛰어나갑니다.',
  '짧게 돌리며 공을 오래 갖습니다. 슛은 줄고 체력은 아낍니다.']
