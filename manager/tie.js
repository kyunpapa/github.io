/* A career match on the match screen: our members of the day against another club. */
let tie=null,casual=null
// What we wear. World champions get a star, and a second shirt of navy and gold if the manager picks it and nobody else wears those colours tonight.
const CHAMP_KIT={shirt:'#101b30',second:'#d6b46c',trim:'#f0d69c',shorts:'#0b111c',socks:'#101b30',pattern:'club',edge:'#101b30',ink:'#f6e6bd',word:'',crest:'red.svg',gk:'#b9c4d6'}
const farApart=(a,b)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return Math.hypot(...x.map((v,i)=>v-y[i]))}
const kitClash=(a,b)=>farApart(a.shirt,b.shirt)<95||lightHex(a.shirt)>.72&&lightHex(b.shirt)>.72
function ourKit(c,foe,base=HOME_KIT){const stars=worldStars(c),gold=base===HOME_KIT&&stars&&c.world.kit&&(!foe||farApart(CHAMP_KIT.shirt,foe.shirt)>95);return {...(gold?CHAMP_KIT:base),word:chestName(c),back:backName(c),star:Math.min(3,stars),seal:crestSrc(US)}}
// Fixture order includes league, cup, preseason and playoffs. World matches keep their existing home/neutral treatment.
// The host normally keeps its colours. If a clash remains, change the visitors before changing the host.
function careerKits(c,club){
  const road=ourTie(c)?.[0]!==US
  let foe=clubKit(club,!road),own=ourKit(c,foe,road?CAREER_AWAY_KIT:HOME_KIT)
  if(kitClash(own,foe)){
    const other=clubKit(club,road),alternate=ourKit(c,foe,road?HOME_KIT:CAREER_AWAY_KIT)
    if(!road){
      if(!kitClash(own,other))foe=other
      else{
        // If a visitor has no listed change strip, use its secondary colour on a light alternative.
        const shirt=!kitClash(own,{shirt:foe.second})?foe.second:'#f5f5f0'
        const change={...foe,shirt,second:club.kit,trim:club.kit,ink:lightHex(shirt)>.55?'#1b1d20':'#ffffff'}
        if(!kitClash(own,change))foe=change
        else if(!kitClash(alternate,foe))own=alternate
      }
    }
    else if(!kitClash(alternate,foe))own=alternate
    else if(!kitClash(own,other))foe=other
    else if(!kitClash(alternate,other)){own=alternate;foe=other}
  }
  return [own,foe]
}
function dress(names,shorts,src,kit,pair){
  const strips=pair||(stage?[HOME_KIT,AWAY_KIT]:null);
  [TEAM[0],TEAM[1]]=names;[SHORT[0],SHORT[1]]=shorts;SHIRT[0]=pair?strips[0].shirt:'#26462c';SHIRT[1]=pair?strips[1].shirt:kit||'#910012'
  document.querySelectorAll('.score .side b').forEach((b,s)=>b.textContent=names[s])
  $('tab1').querySelector('b').textContent=names[1];$('tab0').querySelector('b').textContent=names[0]
  document.querySelectorAll('#sheetTeam button').forEach((b,s)=>b.textContent=names[s])
  document.querySelectorAll('.score .right img,#tab1 img,.hud img:last-of-type').forEach(i=>i.src=src)
  document.querySelectorAll('.score .side:not(.right) img,#tab0 img,.hud img:first-of-type').forEach(i=>i.src=tie?crestSrc('jalapeno'):'green.svg')
  const root=document.documentElement;root.classList.toggle('tie',!!tie)
  for(const [k,v] of [['--away',kit],['--team1',kit],['--awayInk',kit&&'color-mix(in oklab,'+kit+',#fff 28%)']])v?root.style.setProperty(k,v):root.style.removeProperty(k)
  document.querySelectorAll('[data-out]').forEach(a=>{a.textContent=tie?'감독실':a.dataset.out;a.href=tie?'#office':'#home'})
  if(stage)stage.kits=strips
}
// The career plan is the saved default; every match gets its own independent working copy.
function matchPlan(c){
  const p=JSON.parse(JSON.stringify({shape:0,style:0,pattern:'auto',defence:'man',orders:{},men:{},posts:{},...c.plan}))
  dropMarks(p);return p
}
function beginTie(c){
  const club=clubOf(rivalOf(c))
  if(!casual)casual={teams,plans:plans.map(p=>({...p})),aiCoral}
  tie={c,club,play:club.play,src:crestSrc(club.id)};running=false;k=0;desk=0
  Object.assign(plans[0],matchPlan(c));Object.assign(plans[1],{posts:{},shape:shapeOf(club.id),style:club.play,pattern:attackOf(club.id),defence:defenceFor(club.id),orders:ordersOf(club.id),men:foeDuties(club)});aiCoral=true
  dress(['할라피뇨 FC',club.name],['할라피뇨',club.short],tie.src,club.kit,careerKits(c,club))
  if(!gradeNow(c))setVenue(groundOf(c).inside?'in':'out',false)
  if(stage)stage.gate=[gradeNow(c),crowdOf(c),moodOf(c),onWorld(c)?{at:c.cupDay.stage,flags:['kr',club.flag],sponsors:boardAds(c)}:null]
  renderSky()
  if(stage)stage.ads=boardAds(c)
  teams=squads(c);teams=teams.map((t,s)=>bestFive(t,slots(s),worth));bondFive(teams[0],slots(0),worth);hiredFirst(teams[1],slots(1));start();setTab('game');location.hash='match'
}
// Full time: the result counts from this moment, whatever the manager taps next.
function tieOver(){
  teams[0].forEach(huddleOver);const {c}=tie,m=manOfMatch(teams,sim.stats)
  closeTie(c,{score:sim.stats.map(s=>s.goals),goals:goals.slice(),squad:teams[0],mom:m&&{name:m.p.name,side:m.s,mark:matchMark(m.p).toFixed(1)},style:plans[0].style,shape:plans[0].shape,length:2*clock2.base,extra:clock2.mins,saves:sim.stats.map(s=>s.saves),bench:aiCoral&&foeBench?benchNotes(foeBench):null,shots:so,cards:bookedBy(sim.stats),late:clock2.x0!==undefined,pairs:sim.pairs[0]});saveCareer(c)
}
// Cards of both sides, for the fair play table. Men of the other side who have been told something of their own.
const bookedBy=st=>st.map(s=>[s.yellows,s.reds]),foeDuties=club=>club.men?Object.fromEntries(worldSquad(club).filter(p=>p.own).map(p=>[p.name,{...p.own}])):{}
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
  const plan=matchPlan(c),club=clubOf(rivalOf(c)),boss=bossOf(club.id,gradeNow(c)),roles=s=>FORMATIONS[s?bench.plan.shape:plan.shape].roles,value=p=>p.ca+9.5*CONDITIONS[p.cond].lift-Math.max(0,70-p.energy)*.65
  const C=newClock(halfMinutes,TICKS),far=!gradeNow(c),wet=slickOf(moodOf(c).look),bench=newDugout({boss,total:2*C.base,mates:()=>squad[1].slice(0,5),base:{shape:shapeOf(club.id),style:club.play,pattern:attackOf(club.id),defence:defenceFor(club.id),orders:ordersOf(club.id),men:foeDuties(club)},drawOk:/practical|defender/.test(boss.kind)||!(c.cupDay&&!(onWorld(c)&&c.cupDay.stage<3)||c.po)&&!/attacker|emotional/.test(boss.kind)})
  const squad=squads(c).map((t,s)=>bestFive(t,roles(s),value)),found=[];bondFive(squad[0],roles(0),value);hiredFirst(squad[1],roles(1));let at=0
  c.day.first=squad[0].slice(0,5).map(p=>p.name)
  // Nobody has spoken to them yet: the head coach does it, in his own words.
  huddleAuto(c,squad[0]);huddleWear(c,squad[0])
  const mustEnd=decider(c);let shots=null;handDuties(plan,squad[0]);handDuties(bench.plan,squad[1])
  let e=null;e=matchEngine(squad,roles,s=>s?bench.plan.style:plan.style,(m,event,side)=>{if(event==='goal'){found.push({name:e.result.name,side,at:C.at(at+1)+(e.result.pen==='pen'?' PK':'')});C.goal()}else if(event==='foul')loseFoul(C.lost,e?.whistle);else if(event==='miss'&&far&&Math.random()<.5)lose(C.lost,'far')},Math.random,s=>s?bench.plan.pattern:plan.pattern,fatigue(),null,['할라피뇨',club.short],s=>s?bench.plan.defence:plan.defence,s=>{const d=e?e.stats[1-s].goals-e.stats[s].goals:0;return at>2*C.base*(s?bench.power:.86)&&d>0&&d<4},s=>s?bench.plan.orders:plan.orders,()=>wet,undefined,handsOf(c,club.id));let was=bench.plan
  for(let i=0;i<C.end;i++){
    at=i;const share=Math.min(1,i/(2*C.base))
    if(i%40===0){squad.forEach(t=>t.slice(0,5).forEach(p=>p.minutes+=40));if(e)e.together(40);squad[0].forEach(p=>huddleFade(p,share))}
    if(i%1200===0){
      let changed=0;squad.forEach((t,s)=>{for(let n=0;n<5;n++){const j=t.findIndex((x,m)=>m>4&&x.card!==2&&x.pos===roles(s)[n]&&x.energy>t[n].energy+14);if(j>0&&t[n].energy<(s?bench.subs(share)[0]+10:72)){[t[n],t[j]]=[t[j],t[n]];changed=1}}});if(changed){lose(C.lost,'sub');handDuties(plan,squad[0]);handDuties(bench.plan,squad[1])}
      show((C.part>1?'연장 '+Math.floor((i-C.x0)/TICKS)+'분':(C.part?'후반 ':'전반 ')+(C.min>=0?'추가시간':Math.floor((C.part?i-C.mid:i)/TICKS)+'분')),e.stats.map(x=>x.goals));await new Promise(r=>setTimeout(r,90))
    }
    e.step();while(e.whistle)e.step()
    if(C.tick(i+1,e)==='over'){
      const level=mustEnd&&e.stats[0].goals===e.stats[1].goals,rest=n=>squad.flat().forEach(p=>p.energy=Math.min(100,p.energy+n))
      if(!C.part){C.turn();e.secondHalf();rest(15)}else if(C.part===1&&level&&onWorld(c)){C.extend();C.turn();e.secondHalf(0);rest(8)}else if(C.part===2){C.turn();e.secondHalf(1);rest(6)}else if(level){show('승부차기',e.stats.map(x=>x.goals));shots=quickShootout(e,squad)}
    }
    bench.tick(e,i+1);if(bench.plan!==was){was=bench.plan;handDuties(was,squad[1])}
  }
  const m=manOfMatch(squad,e.stats)
  closeTie(c,{score:e.stats.map(x=>x.goals),goals:found,squad:squad[0],mom:m&&{name:m.p.name,side:m.s,mark:matchMark(m.p).toFixed(1)},style:plan.style,shape:plan.shape,length:2*C.base,extra:C.mins,saves:e.stats.map(s=>s.saves),bench:benchNotes(bench),shots,cards:bookedBy(e.stats),late:C.x0!==undefined,pairs:e.pairs[0]});saveCareer(c)
}
