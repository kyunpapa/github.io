/* A career match on the match screen: our members of the day against another club. */
let tie=null,casual=null
function dress(names,shorts,src,kit,away){
  [TEAM[0],TEAM[1]]=names;[SHORT[0],SHORT[1]]=shorts;SHIRT[1]=kit||'#910012'
  document.querySelectorAll('.score .side b').forEach((b,s)=>b.textContent=names[s])
  $('tab1').querySelector('b').textContent=names[1];$('tab0').querySelector('b').textContent=names[0]
  document.querySelectorAll('#sheetTeam button').forEach((b,s)=>b.textContent=names[s])
  document.querySelectorAll('.score .right img,#tab1 img,.hud img:last-of-type').forEach(i=>i.src=src)
  document.querySelectorAll('.score .side:not(.right) img,#tab0 img,.hud img:first-of-type').forEach(i=>i.src=tie?crestSrc('jalapeno'):'green.svg')
  const root=document.documentElement;root.classList.toggle('tie',!!tie)
  for(const [k,v] of [['--away',kit],['--team1',kit],['--awayInk',kit&&'color-mix(in oklab,'+kit+',#fff 28%)']])v?root.style.setProperty(k,v):root.style.removeProperty(k)
  document.querySelectorAll('[data-out]').forEach(a=>{a.textContent=tie?'감독실':a.dataset.out;a.href=tie?'#office':'#home'})
  if(stage)stage.kits=away?[tie?{...HOME_KIT,word:chestName(tie.c),back:backName(tie.c)}:HOME_KIT,away]:[HOME_KIT,AWAY_KIT]
}
function beginTie(c){
  const club=clubOf(rivalOf(c))
  if(!casual)casual={teams,plans:plans.map(p=>({...p})),aiCoral}
  tie={c,club,play:club.play,src:crestSrc(club.id)};running=false;k=0;desk=0
  Object.assign(plans[0],c.plan);Object.assign(plans[1],{shape:shapeOf(club.id),style:club.play,pattern:attackOf(club.id),defence:defenceFor(club.id),orders:ordersOf(club.id),men:{}});aiCoral=true
  dress(['할라피뇨 FC',club.name],['할라피뇨',club.short],tie.src,club.kit,clubKit(club))
  if(!gradeNow(c))setVenue(groundOf(c).inside?'in':'out',false)
  if(stage)stage.gate=[gradeNow(c),crowdOf(c),moodOf(c)]
  renderSky()
  if(stage)stage.ads=boardAds(c)
  teams=squads(c);teams=teams.map((t,s)=>bestFive(t,slots(s),worth));start();setTab('game');location.hash='match'
}
// Full time: the result counts from this moment, whatever the manager taps next.
function tieOver(){
  teams[0].forEach(huddleOver);const {c}=tie,m=manOfMatch(teams,sim.stats);c.plan={...plans[0]}
  closeTie(c,{score:sim.stats.map(s=>s.goals),goals:goals.slice(),squad:teams[0],mom:m&&{name:m.p.name,side:m.s,mark:matchMark(m.p).toFixed(1)},style:c.plan.style,length:2*clock2.base,extra:clock2.mins,saves:sim.stats.map(s=>s.saves),bench:aiCoral&&foeBench?benchNotes(foeBench):null});saveCareer(c)
}
// The squad knows some plans better than others, so a change of tactic changes how sure they are.
function refit(){if(tie)teams[0].forEach(p=>{p.edge=(p.keen||0)+knowEdge(tie.c.know[plans[0].style]);setLift(p)})}
function leaveTie(){
  if(!tie)return
  {let v='out';try{v=localStorage.getItem('jfc-venue')||v}catch{}setVenue(v,false)}
  tie=null;running=false;k=0;newSky();if(stage)stage.ads=[];teams=casual.teams;casual.plans.forEach((p,s)=>Object.assign(plans[s],p));aiCoral=casual.aiCoral;casual=null
  dress(['그린 FC','레드 FC'],['그린','레드'],'red.svg','');P.forEach(p=>freshen(p,drawCondition()));start()
}
const tiePlaying=c=>tie&&tie.c===c&&k>0&&k<TOTAL
/* The same engine without the picture. The bench is used the way a sensible assistant would. */
async function quickTie(c,show){
  const club=clubOf(rivalOf(c)),boss=bossOf(club.id,gradeNow(c)),roles=s=>FORMATIONS[s?bench.plan.shape:c.plan.shape].roles,value=p=>p.ca+9.5*CONDITIONS[p.cond].lift-Math.max(0,70-p.energy)*.65
  const C=newClock(halfMinutes,TICKS),far=!gradeNow(c),wet=slickOf(moodOf(c).look),bench=newDugout({boss,total:2*C.base,mates:()=>squad[1].slice(0,5),base:{shape:shapeOf(club.id),style:club.play,pattern:attackOf(club.id),defence:defenceFor(club.id),orders:ordersOf(club.id),men:{}},drawOk:/practical|defender/.test(boss.kind)||!(c.cupDay||c.po)&&!/attacker|emotional/.test(boss.kind)})
  const squad=squads(c).map((t,s)=>bestFive(t,roles(s),value)),found=[];let at=0
  c.day.first=squad[0].slice(0,5).map(p=>p.name)
  // Nobody has spoken to them yet: the head coach does it, in his own words.
  huddleAuto(c,squad[0]);huddleWear(c,squad[0])
  let e=null;e=matchEngine(squad,roles,s=>s?bench.plan.style:c.plan.style,(m,event,side)=>{if(event==='goal'){found.push({name:e.result.name,side,at:C.at(at+1)+(e.result.pen==='pen'?' PK':'')});C.goal()}else if(event==='foul')loseFoul(C.lost,e?.whistle);else if(event==='miss'&&far&&Math.random()<.5)lose(C.lost,'far')},Math.random,s=>s?bench.plan.pattern:c.plan.pattern,fatigue(),null,['할라피뇨',club.short],s=>s?bench.plan.defence:c.plan.defence,s=>{const d=e?e.stats[1-s].goals-e.stats[s].goals:0;return at>2*C.base*(s?bench.power:.86)&&d>0&&d<4},s=>s?bench.plan.orders:c.plan.orders,()=>wet);let was=bench.plan
  for(let i=0;i<C.end;i++){
    at=i;const share=Math.min(1,i/(2*C.base))
    if(i%40===0){squad.forEach(t=>t.slice(0,5).forEach(p=>p.minutes+=40));squad[0].forEach(p=>huddleFade(p,share))}
    if(i%1200===0){
      let changed=0;squad.forEach((t,s)=>{for(let n=0;n<5;n++){const j=t.findIndex((x,m)=>m>4&&x.card!==2&&x.pos===roles(s)[n]&&x.energy>t[n].energy+14);if(j>0&&t[n].energy<(s?bench.subs(share)[0]+10:72)){[t[n],t[j]]=[t[j],t[n]];changed=1}}});if(changed)lose(C.lost,'sub')
      show((C.part?'후반 ':'전반 ')+(C.min>=0?'추가시간':Math.floor((C.part?i-C.mid:i)/TICKS)+'분'),e.stats.map(x=>x.goals));await new Promise(r=>setTimeout(r,90))
    }
    e.step();while(e.whistle)e.step()
    if(C.tick(i+1,e)==='over'&&!C.part){C.turn();e.secondHalf();squad.flat().forEach(p=>p.energy=Math.min(100,p.energy+15))}
    bench.tick(e,i+1);if(bench.plan!==was){was=bench.plan;squad[1].forEach(p=>p.duty=was.men?.[p.name])}
  }
  const m=manOfMatch(squad,e.stats)
  closeTie(c,{score:e.stats.map(x=>x.goals),goals:found,squad:squad[0],mom:m&&{name:m.p.name,side:m.s,mark:matchMark(m.p).toFixed(1)},length:2*C.base,extra:C.mins,saves:e.stats.map(s=>s.saves),bench:benchNotes(bench)});saveCareer(c)
}
