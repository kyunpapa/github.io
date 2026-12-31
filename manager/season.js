/* The career season: rosters, fixtures, match days, training, events, tables, promotion. No page code here, so it can be tested alone. */
const US='jalapeno',TIERS=[{size:6,legs:2},{size:8,legs:2},{size:6,legs:3}]
const seeded=text=>{let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
// Whoever wants to know when the club's clock moves: 'day', 'event', 'ready', 'match', 'supper', 'end', 'term'.
const ONSTEP=[],stepped=(c,what,x)=>ONSTEP.forEach(f=>f(c,what,x))
const pickOne=(a,r=Math.random)=>a[Math.floor(r()*a.length)]
const mix=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
const member=name=>PLAYERS.find(p=>p.name===name),MEMBERS=PLAYERS.filter(p=>p.on)
// The particle that fits the last syllable: 공격이, 체력이, 패스가, 염좌로, 통증으로.
const josa=(w,a,b)=>{const k=(w.charCodeAt(w.length-1)-44032)%28;return w+(k>0&&!(k===8&&a==='으로')?a:b)}
const clubName=id=>id===US?'할라피뇨 FC':clubOf(id).name

/* ---------- squads ---------- */
const AT_KEYS=['fin','lng','pas','tch','dri','tck','mar','mov','vis','pst','dec','twk','con','imp','sta','spd','acc','agi','str']
const LEAN={공격:{fin:2.4,mov:2,dri:1,tck:-3,mar:-3,pst:-1.5},미드:{pas:1.2,vis:1,sta:.8},수비:{tck:2.4,mar:2.4,pst:2,fin:-2.6,lng:-1}}
const SURNAME='김이박최정강조윤장임한오서신권황안송류홍',GIVEN='민준 서준 도윤 예준 시우 하준 지호 준서 건우 현우 지훈 우진 선우 연우 정우 승현 준혁 지환 태윤 재현 성민 동현 영재 태민 상훈 기태 용수 병철 길동 대식'.split(' ')
function rivalSquad(club){
  if(club.men)return worldSquad(club)
  const r=seeded(club.id),names=club.squad.split(' '),taken=new Set(PLAYERS.map(p=>p.name).concat(names));let no=1
  while(names.length<9){const n=pickOne([...SURNAME],r)+pickOne(GIVEN,r);if(!taken.has(n)){taken.add(n);names.push(n)}}
  const spots=['수비','수비','미드','미드','공격','수비','미드','공격','공격']
  return names.map((name,i)=>{
    const pos=spots[i],star=i<5?.5:-1.1,at={}
    for(const k of AT_KEYS)at[k]=Math.round(limit(club.level+star+(LEAN[pos][k]||0)+(club.edge[k]||0)+(r()+r()-1)*2.6,1,20))
    no+=1+Math.floor(r()*9)
    at.pow=at.lng;at.hea=Math.round((at.str+at.mov)/2)
    return {id:-1-i,rival:true,name,no,pos,at,raw:at,n:1,tier:0,ca:Math.round(abilityOf(pos,at)),role:pos,roles:[],f:at.fin,p:Math.round(.6*at.pas+.4*at.vis),engine:engineOf(at),energy:100}
  })
}
const fitOf=(c,name)=>c.fit[name]??100

/* ---------- fixtures and table ---------- */
function fixtures(ids,legs,r=Math.random){
  const t=mix(ids,r),n=t.length,half=[],run=Object.fromEntries(ids.map(id=>[id,0]))
  for(let k=0;k<n-1;k++){
    const day=[];for(let i=0;i<n/2;i++){let a=t[i],b=t[n-1-i];
      // Whoever has had more home games lately travels, so nobody plays four in a row at home.
      if(run[a]>run[b]||run[a]===run[b]&&(k+i)%2)[a,b]=[b,a];run[a]=Math.max(1,run[a]+1);run[b]=Math.min(-1,run[b]-1);day.push([a,b])}
    half.push(day);t.splice(1,0,t.pop())
  }
  const out=[];for(let l=0;l<legs;l++)half.forEach(day=>out.push(day.map(([a,b])=>l%2?[b,a]:[a,b])))
  return out
}
function domesticStandingsOf(ids,results){
  const rows=Object.fromEntries(ids.map(id=>[id,{id,n:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}]))
  results.flat().forEach(([h,a,x,y])=>{
    for(const [id,f,g] of [[h,x,y],[a,y,x]]){const r=rows[id];r.n++;r.gf+=f;r.ga+=g;if(f>g){r.w++;r.pts+=3}else if(f===g){r.d++;r.pts++}else r.l++}
  })
  return Object.values(rows).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||clubName(a.id).localeCompare(clubName(b.id)))
}
function table(c,upto=c.results.length){return domesticStandingsOf([US,...c.roster],c.results.slice(0,upto))}
const placeOf=(c,upto)=>1+table(c,upto).findIndex(r=>r.id===US)
const poisson=(m,r=Math.random)=>{let k=0,p=r();const e=Math.exp(-m);while(p>e&&k<9){k++;p*=r()}return k}
const levelOf=id=>clubOf(id).level
// How much stronger than us a club is reckoned to be. Beating one of those is worth more, and losing to one is no disgrace.
const gapOf=(c,id)=>levelOf(id)-(12.6+c.league)
function otherScore(h,a,r=Math.random,lift=0,minutes=typeof halfMinutes==='number'?halfMinutes:15){const d=levelOf(h)-levelOf(a)+.25+lift;const m=.14*minutes;return [poisson(m*Math.exp(.2*d),r),poisson(m*Math.exp(-.2*d),r)]}
const ourTie=c=>c.po?[US,c.po.id]:c.cupDay?c.cupDay.home?[US,c.cupDay.id]:[c.cupDay.id,US]:c.days[c.round].find(m=>m.includes(US))
const rivalOf=c=>ourTie(c).find(id=>id!==US)

/* ---------- a living domestic pyramid ---------- */
// Club definitions are immutable; each save keeps its own league membership, including our team.
// Old saves only knew their own roster. Keep their existing fixtures and fill the other tiers with every unused club.
const domesticCatalog=()=>CLUBS.flat().map(x=>x.id)
function validDivisions(d){
  if(!Array.isArray(d)||d.length!==TIERS.length||!d.every((v,i)=>Array.isArray(v)&&v.length===TIERS[i].size))return false
  const all=d.flat(),known=new Set([US,...domesticCatalog()])
  return all.length===known.size&&new Set(all).size===known.size&&all.every(id=>known.has(id))
}
function initialDivisions(league,roster){
  const all=domesticCatalog(),size=TIERS[league].size,own=Array.isArray(roster)&&roster.length===size-1&&new Set(roster).size===size-1&&roster.every(id=>all.includes(id))?[...roster]:CLUBS[league].slice(0,size-1).map(x=>x.id)
  const used=new Set([US,...own])
  const d=CLUBS.map((l,i)=>i===league?[US,...own]:l.map(x=>x.id).filter(id=>!used.has(id)).slice(0,TIERS[i].size))
  const rest=all.filter(id=>!d.flat().includes(id))
  // For an already-promoted first-division legacy save, fill the vacant local slot via the middle tier.
  if(league===2&&rest.length===1&&d[0].length===TIERS[0].size-1&&d[1].length===TIERS[1].size&&CLUBS[2].some(x=>x.id===rest[0])){
    const down=d[1].pop();d[1].push(rest.shift());rest.push(down)
  }
  for(let i=0;i<d.length;i++)while(d[i].length<TIERS[i].size)d[i].push(rest.shift())
  return d
}
function domesticReady(c){
  const matches=validDivisions(c.divisions)&&c.divisions[c.league].includes(US)&&(!Array.isArray(c.roster)||c.roster.length===TIERS[c.league].size-1&&c.roster.every(id=>c.divisions[c.league].includes(id)))
  if(!matches)c.divisions=initialDivisions(c.league,c.roster)
  return c.divisions
}
const domesticIds=(c,i)=>c?domesticReady(c)[i]:initialDivisions(0)[i]
const domesticClubs=(c,i)=>domesticIds(c,i).filter(id=>id!==US).map(clubOf)
// Other divisions play in parallel at the same fraction of the season. Their scores are reproducible on reload,
// independent of the user's match length, fast-result mode, cup games and random UI events.
function aiDivision(c,i,full=false,variant=0){
  const t=TIERS[i],r=seeded(c.id+'-pyramid-'+c.season+'-'+i+'-'+variant),ids=domesticIds(c,i),days=fixtures(ids,t.legs,r)
  const n=full?days.length:Math.floor(days.length*Math.min(1,(c.results?.length||0)/(c.days?.length||1)))
  return domesticStandingsOf(ids,days.slice(0,n).map(day=>day.map(([h,a])=>[h,a,...otherScore(h,a,r,0,15)])))
}
function divisionTable(c,i,full=false){
  if(i===c.league)return table(c)
  if(c.domesticOutcome?.season===c.season&&Array.isArray(c.domesticOutcome.tables?.[i]))return c.domesticOutcome.tables[i]
  // A legacy save may already have a promotion playoff scheduled against a fixed rival.
  // Preserve that actual fixture and seed a supporting AI table with that opponent second-last.
  const p=c.po||c.verdict?.po
  if(p&&!p.direction&&i===c.league+1&&domesticIds(c,i).includes(p.id)&&(full||c.results.length===c.days.length)){
    let rows
    for(let v=0;v<512;v++){rows=aiDivision(c,i,true,v);if(rows.at(-2).id===p.id)return rows}
    // Legacy AI results were never saved. If necessary assign the last simulated rank to the scheduled club.
    const other=rows.at(-2).id;return rows.map(x=>({...x,id:x.id===other?p.id:x.id===p.id?other:x.id}))
  }
  return aiDivision(c,i,full)
}
function domesticTables(c){return TIERS.map((_,i)=>divisionTable(c,i,true))}
function playoffFor(c){
  const at=placeOf(c),i=c.league
  if(i<2&&at===2)return {id:divisionTable(c,i+1,true).at(-2).id,direction:'up'}
  if(i>0&&at===TIERS[i].size-1)return {id:divisionTable(c,i-1,true)[1].id,direction:'down'}
  return null
}
function playoffResult(c,low,high,boundary){
  if(low===US||high===US){
    const p=c.po||c.verdict?.po
    // Legacy finished saves did not contest defensive playoffs. Honor already-recorded verdicts.
    const lowWins=low===US?c.verdict?.kind==='up':c.verdict?.kind==='down'
    return {low,high,winner:lowWins?low:high,played:!!p,score:p&&c.last?.po?low===US?c.last.score:[...c.last.score].reverse():null,pens:p&&c.last?.po&&c.last.pens?low===US?c.last.pens:[...c.last.pens].reverse():null}
  }
  const r=seeded(c.id+'-playoff-'+c.season+'-'+boundary),score=otherScore(low,high,r,0,15),pens=score[0]===score[1]?shootOut(r):null
  return {low,high,winner:(pens||score)[0]>(pens||score)[1]?low:high,played:true,score,pens}
}
function recordDomestic(c){
  if(c.domesticOutcome?.season===c.season&&validDivisions(c.domesticOutcome.next)&&Array.isArray(c.domesticOutcome.moves)&&Array.isArray(c.domesticOutcome.playoffs)&&c.domesticOutcome.tables?.length===3)return c.domesticOutcome
  const now=domesticReady(c),tables=domesticTables(c),next=now.map(l=>[...l]),moves=[],playoffs=[]
  const trade=(low,high,i,how)=>{const a=next[i].indexOf(low),b=next[i+1].indexOf(high);if(a<0||b<0)return;next[i][a]=high;next[i+1][b]=low;moves.push({id:low,from:i,to:i+1,how},{id:high,from:i+1,to:i,how})}
  for(let i=0;i<2;i++){
    const lower=tables[i],upper=tables[i+1]
    const champion=lower[0].id,bottom=upper.at(-1).id,second=lower[1].id,penultimate=upper.at(-2).id
    trade(champion,bottom,i,'direct')
    const po=playoffResult(c,second,penultimate,i);playoffs.push({...po,boundary:i})
    if(po.winner===second)trade(second,penultimate,i,'playoff')
  }
  const target=c.league+(c.verdict?.kind==='up'?1:c.verdict?.kind==='down'?-1:0),actual=next.findIndex(l=>l.includes(US))
  // Imported completed careers can predate the pyramid. Never change their recorded promotion or relegation.
  if(actual!==target&&target>=0&&target<3){const swap=next[target].find(id=>now[target].includes(id)&&id!==US)||next[target].find(id=>id!==US);next[actual][next[actual].indexOf(US)]=swap;next[target][next[target].indexOf(swap)]=US;moves.length=0;for(let i=0;i<3;i++)for(const id of now[i]){const to=next.findIndex(l=>l.includes(id));if(to!==i)moves.push({id,from:i,to,how:'direct'})}}
  return c.domesticOutcome={season:c.season,tables,next,moves,playoffs}
}

/* ---------- a new career, a new season ---------- */
// Older saves gain whatever the career has learnt to keep since. sharp: match sharpness, know: how well the squad knows each tactic.
function ready(c){
  const d={fit:{},grow:{},titles:[],plan:{shape:0,style:0,pattern:'auto',defence:'man'},sharp:{},spirit:{},hurt:{},focus:{},stats:{},know:[55,30,30,30],news:[],talked:{},promise:{},load:1,away:{},path:{},ban:{},cautions:{}}
  for(const k in d)if(c[k]===undefined)c[k]=d[k]
  domesticReady(c)
  if(!c.sky)c.sky=c.days?[c.season,(c.round||0)+1]:[1,0]
  c.plan.defence??='man';c.plan.orders??={};c.plan.men??={};c.plan.posts??={};c.v=3
  // A season was once half a year with a name of its own.
  const year=t=>typeof t==='string'?t.replace(/(20\d\d) (Summer|Winter) 시즌/g,(_,y,h)=>2026+(y-2027)*2+(h==='Winter'?2:1)+' 시즌'):t
  c.news.forEach(n=>n.text=year(n.text));for(const k in c.done||{})c.done[k]=year(c.done[k])
  lifeReady(c);if(typeof bondReady==='function')bondReady(c);if(typeof worldReady==='function'&&c.phase)worldReady(c)
  // A career from before potential: draw it once, and always the same way for that save.
  if(!c.pot)drawPotentials(c,seeded(c.id+'pot'))
  // A career begun on the first ability scale: the same ceilings and past years, told on the new one.
  if(c.scale!==2){for(const p of MEMBERS){const n=p.name;c.pot[n]=limit(Math.round(toCA(Math.sqrt(2*c.pot[n]))),p.ca,185);if(c.path[n])c.path[n]=[p.ca]};c.scale=2;c.from=Object.fromEntries(MEMBERS.map(p=>[p.name,p.ca]))}
  // Someone who joined the squad list after this career began.
  for(const p of MEMBERS)if(!(c.pot[p.name]>0))c.pot[p.name]=drawPotential(p.name,ageOf(c,p.name),seeded(c.id+p.name))
  // When the manager rates someone anew, a running career takes the change along instead of showing it as a good or a bad year.
  // A season already under way gets its cup if there are rounds enough left for it.
  if(!c.cup&&c.days&&c.phase!=='end'&&!c.po&&c.round<=c.days.length-7)openCup(c,seeded(c.id+'cup'+c.season))
  c.from??=c.season===1&&!c.results?Object.fromEntries(MEMBERS.map(p=>[p.name,p.ca])):{김선엽:120}
  for(const p of MEMBERS){const n=p.name,by=p.ca-(c.from[n]??p.ca);if(by){c.pot[n]=limit(c.pot[n]+by,p.ca,185);if(c.path[n])c.path[n]=c.path[n].map(v=>v+by)}c.from[n]=p.ca}
  return c
}
function openSeason(c,r=Math.random){
  if(!validDivisions(c.divisions)||!c.divisions[c.league].includes(US))c.divisions=initialDivisions(c.league)
  const t=TIERS[c.league];c.roster=c.divisions[c.league].filter(id=>id!==US);ready(c)
  c.days=fixtures([US,...c.roster],t.legs,r);c.results=[];c.round=0;c.po=null;c.last=null;c.verdict=null;c.goals={};c.fit={};c.hurt={};c.ban={};c.cautions={};c.term=null;c.fed=0;c.stats={};c.sharp={};freshSeason(c);halfYear(c);markYear(c);openCup(c,r);if(typeof openPre==='function')openPre(c,r)
  openDay(c,r);if(typeof outlookNote==='function'&&typeof careerPlayer==='function')outlookNote(c);return c
}
// Every new game deals the potential afresh.
function newCareer(name,look){const c=ready({v:3,id:Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),name,look,league:0,season:1,at:Date.now()});drawPotentials(c);return openSeason(c)}
/* ---------- how a player is doing ---------- */
const sharpOf=(c,n)=>c.sharp[n]??60,spiritOf=(c,n)=>c.spirit[n]??0
const statOf=(c,n)=>c.stats[n]??={n:0,g:0,mom:0,marks:[]}
const averageMark=(c,n)=>{const m=c.stats[n]?.marks||[];return m.length?m.reduce((a,b)=>a+b,0)/m.length:null}
const cheer=(c,n,by)=>c.spirit[n]=Math.round(100*limit(spiritOf(c,n)+by,-1,1))/100
const tell=(c,text,kind='')=>{c.sent=(c.sent||0)+1;c.news.unshift({s:c.season,r:roundNo(c),text,kind});c.news.length=Math.min(c.news.length,30)}
const spiritName=v=>v>=.5?'최고':v>=.15?'좋음':v>-.15?'보통':v>-.5?'처짐':'불만'
const INJURIES=[['발목 염좌',2],['햄스트링 통증',2],['종아리 뭉침',1],['무릎 타박상',1],['허리 삐끗',1],['발가락 골절',4]]
// If an injury empties a position, someone who stayed home gets a phone call.
function cover(c,pos){
  if(c.day.come.some(n=>member(n).pos===pos))return
  if(onWorld(c)){const n=tourCall(c,n=>member(n).pos===pos);if(n){c.day.out=c.day.out.filter(x=>x.name!==n);c.day.come.push(n);c.day.cond[n]=2}return}
  const o=c.day.out.find(o=>!c.hurt[o.name]&&!o.banned&&member(o.name).pos===pos);if(!o)return
  c.day.out=c.day.out.filter(x=>x!==o);c.day.come.push(o.name);c.day.cond[o.name]=2;tell(c,coachName+'가 '+o.name+' 선수를 급히 불렀습니다.')
}
function injure(c,name,r=Math.random){const [what,n]=pickOne(INJURIES,r);layOff(c,name,n);c.hurt[name]={what,n};c.day.come=c.day.come.filter(x=>x!==name);if(!c.day.out.some(o=>o.name===name))c.day.out.push({name,why:what+', '+n+'라운드',hurt:true,fresh:true});cover(c,member(name).pos);tell(c,name+' 선수가 '+josa(what,'으로','로')+' '+n+'라운드 쉽니다.','bad')}

/* ---------- the referee's book ----------
   A red card costs the next match. So does every third yellow of a season. */
function bookIn(c,squad){
  const l={y:[],r:[]},pre=c.cupDay?.pre
  for(const p of squad){if(!p.card||!c.day.come.includes(p.name))continue
    const n=p.name;if(pre){l[p.card===2?'r':'y'].push(n);continue}if(p.card===2){l.r.push(n);c.ban[n]={why:'퇴장'};cheer(c,n,-.1);tell(c,n+' 선수가 퇴장으로 다음 경기에 나올 수 없습니다.','bad')}
    else{l.y.push(n);c.cautions[n]=(c.cautions[n]||0)+1;if(c.cautions[n]%3===0){c.ban[n]={why:'경고 3장'};tell(c,n+' 선수가 경고 3장이 쌓여 다음 경기에 나올 수 없습니다.','bad')}else if(c.cautions[n]%3===2)tell(c,n+' 선수의 경고가 2장입니다. 한 장 더 받으면 한 경기를 쉽니다.')}}
  return l
}
// Those who sit out today. Whoever has served his match is free again.
function standDown(c){for(const n in c.ban)if(c.ban[n].on)delete c.ban[n];else c.ban[n].on=true;return Object.keys(c.ban)}
/* ---------- match day ---------- */
const EXCUSES=['야근','회식','집안 행사','무릎이 쑤심','알람을 못 들음','차가 막힘','감기 기운','축구화를 회사에 둠','어제 과음','택배 기다리는 중','사우나에서 잠듦','당근 거래','이사 도와주는 중','낮잠이 길어짐','내비가 옆 동네로 안내함','등에 담 걸림','집 앞 공사 구경','게임 서버 점검이 끝남','비 올 것 같아서','양말을 못 찾음','벌초','헬스장 등록 첫날','단톡방을 못 봄','치과 예약','어제 풋살을 또 함']
/* The purse at the start of this match day and of the one before, so the office can say how it moved. The calendar has match days, not weeks. */
function notePurse(c){const t=+dateOf(c);c.purse=[{t,v:Math.round(c.money)},...(c.purse||[]).filter(x=>x.t<t)].slice(0,2)}
// Null when there is nothing to compare with yet: the first match day, or a career from before this was kept. After the whistle the round just played is the one that counts.
function purseTrend(c){const p=c.purse?.[c.phase==='result'||c.phase==='end'?0:1];return p?Math.round(c.money)-p.v:null}
// The club has twelve forwards, eight midfielders and seven backs, so left to luck the forwards would fill the pitch every week. As many come as would have come;
// but no position is more than one or two men ahead of another, and midfield and defence have four each if four are free. Those who train most are asked first; who stays at home is anybody's luck.
const POSTS3=['수비','미드','공격']
function evenOut(c,come,out,r=Math.random){
  const n=pos=>come.filter(x=>member(x).pos===pos).length,gap=r()<.3?2:1,free=pos=>out.filter(x=>member(x).pos===pos&&!sulking(c,x)),keen=x=>member(x).days*(.35+r())
  for(let i=0;i<12;i++){
    const need=POSTS3.filter(p=>free(p).length).sort((a,b)=>n(a)-n(b))[0],most=[...POSTS3].sort((a,b)=>n(b)-n(a))[0];if(!need||need===most||n(most)-n(need)<=gap&&n(need)>=4||n(most)-n(need)<2)return
    const inn=free(need).map(x=>[x,keen(x)]).sort((a,b)=>b[1]-a[1])[0][0],off=come.filter(x=>member(x).pos===most).map(x=>[x,r()]).sort((a,b)=>a[1]-b[1])[0][0]
    out[out.indexOf(inn)]=off;come[come.indexOf(off)]=inn
  }
}
function openDay(c,r=Math.random){
  notePurse(c)
  // Regulars turn up more often, as they do in the real attendance record.
  const most=Math.max(...MEMBERS.map(p=>p.days)),come=[],out=[]
  if(!c.cupDay)for(const n in c.hurt)if(--c.hurt[n].n<=0){delete c.hurt[n];c.sharp[n]=Math.min(sharpOf(c,n),45);tell(c,n+' 선수가 부상에서 돌아왔습니다. 경기 감각은 떨어져 있습니다.','good')}
  const barred=standDown(c)
  simmer(c,r);c.talked={};const fitNow=MEMBERS.filter(p=>!c.hurt[p.name]&&!barred.includes(p.name))
  for(const p of mix(fitNow,r))(r()<.36+.42*p.days/most+.12*spiritOf(c,p.name)-(sulking(c,p.name)?.45:0)+(c.rule==='late'?.05:0)+(c.warned?.07:0)+(typeof SHY==='undefined'?0:SHY[p.name]||0)?come:out).push(p.name)
  c.warned=false
  const short=pos=>come.filter(n=>member(n).pos===pos).length<(pos==='공격'?2:3)
  for(const pos of ['수비','미드','공격'])while(short(pos)&&out.some(n=>member(n).pos===pos))come.push(out.splice(out.findIndex(n=>member(n).pos===pos),1)[0])
  evenOut(c,come,out,r)
  while(come.length>16){const i=come.findLastIndex(n=>come.filter(x=>member(x).pos===member(n).pos).length>3);out.push(come.splice(i<0?come.length-1:i,1)[0])}
  const why=excusesFor(out,r,c.cupDay?MIDWEEK:[])
  c.day={come,out:[...out.map((name,i)=>({name,why:sulking(c,name)?'"생각할 시간이 필요합니다"':why[name]})),...Object.entries(c.hurt).map(([name,h])=>({name,why:h.what+', '+h.n+'라운드',hurt:true})),...barred.filter(n=>!c.hurt[n]).map(name=>({name,why:c.ban[name].why+', 이번 경기 출전 정지',hurt:true,banned:true}))],cond:Object.fromEntries(come.map(n=>[n,drawCondition(r)])),mood:0,moods:{},note:''}
  c.day.guests=guestsFor(c,r)
  const seenOf=c.seen??=[],list=EVENTS.map((e,i)=>i).filter(i=>(i<FIRST_HANGOVER||i>=FIRST_FAMILY&&familyHere(c,EVENTS[i]).length)&&i!==c.lastEvent&&(EVENTS[i].at===undefined||EVENTS[i].at===c.league)&&!seenOf.includes(i)),i=pickOne(list,r),lead=EVENTS[i].of?mix(familyHere(c,EVENTS[i]),r)[0]:null,[a,b]=lead?[lead,EVENTS[i].pair?.[1]||mix(come.filter(n=>n!==lead),r)[0]]:mix(come,r)
  c.event={i,a,b,x:typeof flakeOf==='function'&&flakeOf(EVENTS[i],out,r)||pickOne(out,r)||null};c.lastEvent=i;c.seen=[...seenOf,i].slice(-9);c.phase='event';lastNight(c,r);noteVibe(c);stepped(c,'day')
}
/* Something happens before every match. Each answer gives and takes. {a} and {b} came today, {x} did not, {vs} is the opponent. */
const EVENTS=[
  {t:'{x} 선수가 야근이라 못 온답니다.',need:'x',c:[['회사 앞으로 데리러 간다','bring','{x} 합류. 대신 저녁을 못 먹어 지쳐 있습니다.'],['다음에 보자고 한다','calm','다들 이해합니다. 분위기가 편안합니다.']]},
  {t:'회비가 두 달째 밀린 사람이 있습니다.',c:[['단톡방에 실명을 올린다','shame','겁먹고 한 명이 더 나왔습니다. 분위기는 조금 싸늘합니다.'],['조용히 넘어간다','lift','감독이 대인배라는 소문이 돕니다.']]},
  {t:'경기 전, {a} 선수가 치킨을 시켰습니다.',c:[['다 같이 먹는다','feast','사기는 올랐는데 몸이 무겁습니다.'],['끝나고 먹자고 한다','drill','{a} 선수가 분노의 슈팅 연습을 했습니다.']]},
  {t:'{vs}가 단톡방에 "할라피뇨는 순한맛"이라고 올렸습니다.',c:[['캡처해서 라커룸에 붙인다','fire','모두 불타오릅니다. 상대도 신이 났습니다.'],['무시하고 전술을 본다','study','{a}, {b} 선수의 판단력이 좋아졌습니다.']]},
  {t:'구장 예약이 한 시간 밀렸습니다.',c:[['주차장에서 패스 연습','pass','{a}, {b} 선수의 패스가 좋아졌습니다. 조금 지쳤습니다.'],['카페에서 기다린다','rest','푹 쉬었습니다. 체력이 회복됐습니다.']]},
  {t:'{a} 선수가 새 축구화를 자랑합니다.',c:[['칭찬을 퍼붓는다','star','{a} 선수의 어깨가 하늘까지 올라갔습니다.'],['공은 발로 차는 거라고 한다','humble','{a} 선수가 말없이 개인 훈련을 했습니다.']]},
  {t:'갑자기 기온이 뚝 떨어졌습니다.',c:[['어묵 국물을 돌린다','rest','몸이 풀렸습니다. 체력이 회복됐습니다.'],['뛰면 따뜻해진다고 한다','run','{a}, {b} 선수의 지구력이 좋아졌습니다. 조금 지쳤습니다.']]},
  {t:'{a} 선수와 {b} 선수가 서로 공격수를 하겠답니다.',c:[['가위바위보를 시킨다','duel','이긴 {a} 선수는 신났고, 진 {b} 선수는 삐쳤습니다.'],['수비가 멋있다고 설득한다','guard','{a}, {b} 선수의 태클이 좋아졌습니다.']]},
  {t:'오늘은 {a} 선수의 생일입니다.',c:[['케이크를 준비한다','feast','사기는 올랐는데 몸이 무겁습니다.'],['선물은 골로 받으라고 한다','star','{a} 선수의 눈빛이 달라졌습니다.']]},
  {t:'지난 경기 영상이 단톡방에 올라왔습니다.',c:[['다 같이 분석한다','study','{a}, {b} 선수의 판단력이 좋아졌습니다.'],['웃긴 장면만 모아 본다','lift','다들 배꼽을 잡았습니다. 사기가 올랐습니다.']]},
  {t:'구장 고양이가 골대 앞에서 자고 있습니다.',at:0,c:[['깰 때까지 기다린다','rest','고양이 덕분에 푹 쉬었습니다.'],['{a} 선수에게 맡긴다','star','{a} 선수가 고양이를 안아 옮겼습니다. 오늘의 영웅입니다.']]},
  {t:'조끼를 아무도 안 빨아 왔습니다.',at:0,c:[['그냥 입는다','fire','냄새에 모두 각성했습니다. 상대도 자극받았습니다.'],['근처 빨래방에 간다','rest','빨래가 도는 동안 푹 쉬었습니다.']]},
  {t:'옆 코트 아저씨들이 연습 경기를 하잡니다.',at:0,c:[['한 판만 한다','run','{a}, {b} 선수의 지구력이 좋아졌습니다. 아저씨들이 생각보다 빨랐습니다.'],['정중히 거절한다','calm','아저씨들이 아쉬워하며 박카스를 주고 가셨습니다.']]},
  {t:'공에 바람이 빠져 있습니다. 펌프는 {a} 선수 차에 있습니다.',at:0,c:[['뛰어갔다 오라고 한다','run','{a}, {b} 선수가 주차장까지 전력 질주했습니다.'],['그냥 찬다','pass','안 굴러가는 공 덕분에 {a}, {b} 선수의 패스가 정교해졌습니다.']]},
  {t:'포장마차 사장님이 어묵을 서비스로 주셨습니다.',at:0,c:[['감사히 먹는다','feast','사기는 올랐는데 몸이 무겁습니다.'],['이기고 먹겠다고 한다','fire','사장님이 감동했습니다. 상대도 배가 고파졌습니다.']]},
  {t:'{a} 선수가 축구화를 짝짝이로 가져왔습니다.',at:0,c:[['둘 다 왼발인 채로 뛴다','humble','{a} 선수의 왼발 터치가 좋아졌습니다.'],['{b} 선수 것을 빌려 신는다','duel','{a} 선수는 신났고, {b} 선수는 양말로 몸을 풀었습니다.']]},
  {t:'단톡방에서 저녁 메뉴로 싸움이 났습니다.',at:0,c:[['감독 권한으로 국밥','calm','모두 납득했습니다. 국밥은 옳습니다.'],['이긴 팀이 정하기로 한다','duel','{a} 선수 팀이 이겼습니다. {b} 선수는 말이 없습니다.']]},
  {t:'구장 사장님이 다음 달부터 대관료를 올리겠답니다.',at:0,c:[['단골 할인을 부탁한다','lift','사장님이 웃으며 없던 일로 하셨습니다.'],['골키퍼로 한 경기 모신다','star','사장님을 상대로 {a} 선수가 자신감을 찾았습니다.']]},
  {t:'{a} 선수가 새로 배운 개인기를 보여 주겠답니다.',c:[['다 같이 봐 준다','star','성공했습니다. {a} 선수의 어깨가 올라갔습니다.'],['경기 때 하라고 한다','drill','{a} 선수가 대신 슈팅을 연습했습니다.']]},
  {t:'영상 찍던 핸드폰에 용량이 부족하답니다.',at:0,c:[['지난 경기 영상을 지운다','calm','진 경기부터 지웠습니다. 마음이 가볍습니다.'],['눈에 담으라고 한다','study','{a}, {b} 선수가 경기를 더 꼼꼼히 봤습니다.']]},
  {t:'지역 신문 기자가 찾아왔습니다.',at:1,c:[['{a} 선수를 인터뷰시킨다','star','{a} 선수가 "맵게 하겠습니다"라고 했습니다.'],['훈련 장면만 보여 준다','study','{a}, {b} 선수가 카메라를 의식해 집중했습니다.']]},
  {t:'구단 버스에 처음 타 봅니다.',at:1,c:[['맨 뒷자리 쟁탈전','duel','{a} 선수가 차지했습니다. {b} 선수는 앞자리입니다.'],['가는 길에 잔다','rest','도착할 때까지 아무도 깨지 않았습니다.']]},
  {t:'체육관 매점에 우리 팀 과자 세트가 나왔습니다.',at:1,c:[['다 같이 사 먹는다','feast','사기는 올랐는데 몸이 무겁습니다.'],['사진만 찍는다','lift','단톡방 프로필이 전부 과자로 바뀌었습니다.']]},
  {t:'방송국에서 {a} 선수의 별명을 물어봅니다.',at:2,c:[['있는 그대로 알려 준다','lift','중계진이 웃음을 참지 못했습니다.'],['멋있게 지어 준다','star','{a} 선수가 하루 종일 그 별명으로 불렸습니다.']]},
  {t:'동네 풋살장 사장님이 응원 화환을 보내셨습니다.',at:2,c:[['라커룸에 세워 둔다','lift','"동네의 자랑"이라고 적혀 있습니다.'],['사진 찍어 답장한다','calm','사장님이 구장에 그 사진을 걸었답니다.']]},
  {t:'1만 원짜리 옛날 유니폼이 비싸게 거래된답니다.',at:2,c:[['있는 사람은 팔아 보라고 한다','duel','{a} 선수는 신났고, {b} 선수는 이미 걸레로 썼습니다.'],['초심을 이야기한다','fire','모두 불타오릅니다. 상대도 신이 났습니다.']]},
  {t:'이도원 운영진이 새벽 6시 구장 예약 전쟁에서 이겼습니다.',at:0,c:[['단톡방에서 기립 박수를 친다','lift','모두 앉아서 이모티콘으로 기립했습니다.'],['다음 달 것도 부탁한다','calm','이도원 운영진이 알람을 다시 맞췄습니다.']]},
  {t:'이동현 운영진이 어플에 기록을 올렸는데 {a} 선수의 골이 하나 빠졌습니다.',c:[['바로 고쳐 달라고 한다','star','{a} 선수가 캡처까지 해 뒀습니다. 기록이 고쳐졌습니다.'],['오늘 두 골 넣으라고 한다','drill','{a} 선수가 말없이 슈팅 연습을 했습니다.']]},
  {t:'김선엽 운영진이 "입금자명 ㅇㅇ 누구세요"라고 물었습니다.',at:0,c:[['범인을 찾는다','shame','한 명이 조용히 손을 들었습니다. 덕분에 한 명이 더 나왔습니다.'],['ㅇㅇ님으로 등록한다','lift','ㅇㅇ님은 회비를 가장 성실하게 낸 회원이 됐습니다.']]},
  {t:'게스트로 온 분이 너무 잘합니다.',at:0,c:[['가입 신청서를 내민다','lift','생각해 보겠답니다. 이미 단톡방에는 초대했습니다.'],['{a} 선수에게 막아 보라고 한다','guard','{a}, {b} 선수의 태클이 좋아졌습니다.']]},
  {t:'신규 회원이 유니폼 이름을 뭘로 할지 두 시간째 고민합니다.',c:[['별명으로 하라고 한다','lift','등에 "막내"라고 적혔습니다. 본인만 모릅니다.'],['{a} 선수가 정해 준다','star','{a} 선수의 작명이 단톡방을 통과했습니다.']]},
  {t:'페퍼론치노에서 {a} 선수가 너무 진지했다는 제보가 들어왔습니다.',c:[['그게 페퍼론치노라고 한다','fire','모두 진지해졌습니다. 상대도 긴장했습니다.'],['{b} 선수와 화해시킨다','calm','둘이 음료수를 나눠 마셨습니다.']]}
]
const fill=(c,t)=>t.replace(/\{(\w+)\}/g,(_,k)=>k==='vs'?clubName(rivalOf(c)):c.event[k])
// An event that needs an absentee is swapped when everyone came.
function eventOf(c){if(c.event.wfcc)return worldEventOf(c);if(EVENTS[c.event.i].need==='x'&&!c.event.x)c.event.i=1;const e=EVENTS[c.event.i];return {text:fill(c,e.t),choices:e.c.map(x=>fill(c,x[0]))}}
function answerEvent(c,n,r=Math.random){
  if(c.event.wfcc)return answerWorld(c,n,r)
  const [,act,text]=EVENTS[c.event.i].c[n],d=c.day,{a,b,x}=c.event,tire=by=>d.come.forEach(p=>c.fit[p]=limit(fitOf(c,p)+by,30,100)),luck=sober(c,act,r),say=fill(c,luck||text)
  const join=(name,fit)=>{d.out=d.out.filter(o=>o.name!==name);d.come.push(name);d.cond[name]=2;c.fit[name]=Math.min(fitOf(c,name),fit)}
  if(act==='bring')join(x,82)
  if(act==='calm'||act==='lift')d.mood+=.12
  if(act==='shame'){d.mood-=.1;if(d.out.length)join(d.out[0].name,100)}
  if(act==='feast'){d.mood+=.25;tire(-6)}
  if(act==='drill'){learn(c,a,'fin',.3);d.moods[a]=-.1}
  if(act==='fire'){d.mood+=.25;d.away=.18}
  if(act==='study')[a,b].forEach(p=>learn(c,p,'dec',.3))
  if(act==='pass'){[a,b].forEach(p=>learn(c,p,'pas',.3));tire(-4)}
  if(act==='rest')tire(10)
  if(act==='strict')beStrict(c)
  if(act==='bet'){d.bet={n:a,goals:3};d.mood+=.1;cheer(c,a,.1)}
  if(act==='star')d.moods[a]=.5
  if(act==='humble')learn(c,a,'tch',.4)
  if(act==='run'){[a,b].forEach(p=>learn(c,p,'sta',.4));tire(-4)}
  if(act==='duel'){d.moods[a]=.4;d.moods[b]=-.25}
  if(act==='guard')[a,b].forEach(p=>learn(c,p,'tck',.3))
  d.note=say;c.phase='train';stepped(c,'event',act);return say
}
/* ---------- training ---------- */
// Team sessions. fit, sharp and mood are what a normal-intensity session costs or gives; risk is the chance of an injury per head.
const TRAINING=[
  {id:'attack',name:'공격',keys:['fin','mov','lng','pow'],fit:-4,sharp:3,mood:0,risk:.004,note:'마무리와 침투'},
  {id:'pass',name:'점유',keys:['pas','tch','vis'],fit:-3,sharp:3,mood:0,risk:.003,note:'패스와 첫 터치'},
  {id:'guard',name:'수비',keys:['tck','mar','pst'],fit:-4,sharp:3,mood:0,risk:.005,note:'압박과 대인 마크'},
  {id:'run',name:'체력',keys:['sta','spd','acc','agi','str'],fit:-8,sharp:4,mood:-.04,risk:.008,note:'뛰는 양과 스피드'},
  {id:'match',name:'경기 준비',keys:['dec','twk'],fit:-2,sharp:7,mood:.02,risk:.002,know:9,note:'전술 이해도와 경기 감각'},
  {id:'rest',name:'회복',keys:[],fit:12,sharp:-2,mood:.14,risk:0,note:'스트레칭하고 회식'}]
const LOADS=[{name:'가볍게',grow:.5,cost:.5,risk:.3},{name:'보통',grow:1,cost:1,risk:1},{name:'강하게',grow:1.45,cost:1.7,risk:2.6}]
// What a session will do, so the manager can weigh it before saying yes.
function impact(c,id,load){
  const t=TRAINING.find(x=>x.id===id),l=LOADS[load],rest=!t.keys.length,tired=c.day.come.filter(n=>fitOf(c,n)<70).length,n=c.day.come.length||1
  const care=1-.12*staffOf(c,'physio'),risk=t.risk*l.risk*(1+1.6*tired/n)*n*care
  return {t,l,fit:Math.round(rest?t.fit*[.7,1,1.3][load]:t.fit*l.cost),sharp:Math.round(rest?t.sharp:t.sharp*[.6,1,1.3][load]),mood:t.mood-(load===2&&!rest?.05:0),know:t.know?Math.round(t.know*[.6,1,1.3][load]*(1+.25*staffOf(c,'analyst'))):0,risk,each:rest?0:.3*l.grow*(1+.12*staffOf(c,'coach'))}
}
/* Individual work, on top of the team session. 'role' follows the player's best role. */
const FOCUS=[['role','역할 맞춤',null],['shoot','슈팅',['fin','lng','pow']],['pass','패스',['pas','vis']],['dribble','드리블',['dri','tch','agi']],['guard','수비',['tck','mar','pst']],['body','체력',['sta','spd','acc','str']],['mind','판단',['dec','con','imp','twk']]]
const EFFORT=[{name:'쉬기',grow:0,cost:0,risk:0},{name:'보통',grow:1,cost:1,risk:.002},{name:'강하게',grow:1.7,cost:3,risk:.007}]
const focusOf=(c,n)=>c.focus[n]??{key:'role',load:1}
const focusKeys=(c,n)=>FOCUS.find(f=>f[0]===focusOf(c,n).key)[2]||member(n).roles[0].keys
// The assistant sorts everyone out: tired legs rest, the rest work on their role.
function delegate(c){for(const p of MEMBERS){const f=fitOf(c,p.name);c.focus[p.name]={key:'role',load:f<65?0:f>88&&spiritOf(c,p.name)>0?2:1}}}
function train(c,id,load=1,r=Math.random){
  const x=impact(c,id,load),t=x.t,d=c.day,before=Object.fromEntries(d.come.map(n=>[n,careerPlayer(c,n).ca])),tired=c.day.come.filter(n=>fitOf(c,n)<70)
  c.load=load
  if(t.keys.length){
    // Everyone who came gains a little; six of them have a good night.
    const good=mix(d.come,r).slice(0,6);d.come.forEach(n=>t.keys.forEach(k=>learn(c,n,k,x.each*(good.includes(n)?1:.2))))
  }
  for(const n of [...d.come]){
    const f=focusOf(c,n),e=EFFORT[f.load],keys=focusKeys(c,n)
    if(e.grow)learn(c,n,pickOne(keys,r),.14*e.grow*(1+.12*staffOf(c,'coach')))
    c.fit[n]=Math.round(limit(fitOf(c,n)+x.fit-e.cost,30,100));c.sharp[n]=Math.round(limit(sharpOf(c,n)+x.sharp,20,100));cheer(c,n,x.mood*.5-(f.load===2?.02:0))
    const risk=t.risk*LOADS[load].risk*(tired.includes(n)?2.6:1)*(1-.12*staffOf(c,'physio'))+e.risk
    if(d.come.length>9&&r()<risk&&d.come.filter(m=>member(m).pos===member(n).pos).length>2)injure(c,n,r)
  }
  d.mood+=x.mood;if(x.know)c.know=c.know.map((v,i)=>i===c.plan.style?Math.min(100,v+x.know):v)
  const up=d.come.map(n=>[n,careerPlayer(c,n).ca-before[n]]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1])
  d.trained=t.name+' 훈련을 '+LOADS[load].name+' 마쳤습니다.'+(up.length?' '+up.slice(0,3).map(([n])=>n).join(', ')+' 선수가 눈에 띄게 늘었습니다.':'')
  sleptOff(c,id);c.phase='ready';mercsArrive(c,r);stepped(c,'drill',id);stepped(c,'ready')
}
/* A word in private, once a round. A promise is remembered. */
function talk(c,name,kind){
  if(c.talked[name])return ''
  c.talked[name]=kind
  if(kind==='promise'){cheer(c,name,.35);c.promise[name]=true;return name+' 선수에게 다음 경기 출전을 약속했습니다. 지키지 않으면 크게 실망합니다.'}
  const v=spiritOf(c,name),by=v<-.15?.2:.08;cheer(c,name,by);return name+' 선수가 '+(v<-.15?'마음을 조금 풀었습니다.':'기분 좋게 훈련하러 갔습니다.')
}
/* What sharpness and knowing the plan are worth, on the 1-20 scale. */
const sharpEdge=v=>(v-70)/30*.55,knowEdge=v=>(v-50)/50*.7
/* How we compare with the rest of the league, area by area. */
const AREAS=[['공격',['fin','mov','lng']],['패스',['pas','vis','tch']],['드리블',['dri','agi']],['수비',['tck','mar','pst']],['체력',['sta','spd','acc','str']]]
function compare(c){
  const mean=(list,keys)=>list.reduce((a,p)=>a+keys.reduce((x,k)=>x+(p.at[k]??11),0)/keys.length,0)/list.length
  const best=MEMBERS.map(p=>careerPlayer(c,p.name)).sort((a,b)=>b.ca-a.ca).slice(0,8),others=c.roster.map(id=>rivalSquad(clubOf(id)).slice(0,8))
  return AREAS.map(([name,keys])=>{const us=mean(best,keys),them=others.map(o=>mean(o,keys));return {name,us,avg:them.reduce((a,b)=>a+b,0)/them.length,rank:1+them.filter(v=>v>us).length,of:them.length+1}})
}
/* The two squads for the next match, with today's condition and mood already on them. */
function squads(c){
  const us=c.day.come.map(n=>careerPlayer(c,n)),rival=clubOf(rivalOf(c)),them=rivalSquad(easeOf(c)?{...rival,level:rival.level-easeOf(c)}:rival)
  us.forEach(p=>{p.duty=c.plan.men?.[p.name];freshen(p,c.day.cond[p.name]??2);p.keen=sharpEdge(sharpOf(c,p.name));p.edge=p.keen+knowEdge(c.know[c.plan.style]);moveMood(p,c.day.mood+.5*spiritOf(c,p.name)+(c.day.moods[p.name]||0));p.energy=fitOf(c,p.name);p.tipsy=tipsyNames(c).includes(p.name)?c.day.tipsy.eased?1:2:0})
  if(typeof foeNerve==='function')foeNerve(c,us);feelings(c,us);us.forEach(p=>{p.edge=p.keen+knowEdge(c.know[c.plan.style]);setLift(p)});lendTo(c,us)
  const luck=seeded(c.id+c.season+'-'+c.round+dayTag(c));them.forEach(p=>{freshen(p,drawCondition(luck));moveMood(p,c.day.away||0);p.energy=100})
  if(typeof foeMatch==='function')foeMatch(c,us,them)
  if(typeof bondWear==='function'){bondSync(c);bondWear(c,us)}
  closeHunt(c);lendFoe(c,them)
  return [us,them]
}
/* ---------- after the whistle ---------- */
// The score at the break, read off the clock beside each goal (8 ticks are a second).
// A goal's time is written '07:12', or '15+2' in added time. In seconds, and whether it was added.
const clockIn=at=>{const p=String(at).match(/^(\d+)\+(\d+)/),m=String(at).match(/(\d+):(\d+)/);return p?{s:+p[1]*60,plus:+p[2]}:m?{s:+m[1]*60+ +m[2],plus:0}:null}
const firstHalfGoal=(g,brk)=>{const t=clockIn(g.at);return !!t&&(t.s<brk||!!t.plus&&t.s===brk)},lateGoal=(l,g)=>{const t=clockIn(g.at);return !!t&&!!l.brk&&(t.plus?t.s>l.brk:t.s>l.brk*1.74)}
const halfOf=(goals,length)=>goals.reduce((t,g)=>{if(firstHalfGoal(g,length/16))t[g.side]++;return t},[0,0])
// goals: [{name,side,at}] with side 0 for us. squad: our players as they finished, with energy and marks.
function closeTie(c,{score,goals,squad,mom,style=c.plan.style,shape=c.plan.shape,length=9600,saves,bench,extra,shots,cards,late,pairs},r=Math.random){
  const night=roundKey(c)
  if(c.bibs)settleBibs(c)
  const abroad=onWorld(c),pre=!!c.cupDay?.pre,books=abroad?lockBooks(c):''
  const before=placeOf(c),[h,a]=ourTie(c),home=h===US,vs=home?a:h,learnt=[],sulk=[]
  let pens=null;const hard=typeof roughFoe==='function'?roughFoe(c):1
  // shots: a shoot-out that has already been taken, kick by kick. Level in a group means level.
  if(shots)pens=[...shots.score];else if((c.po||c.cupDay&&!pre&&(!abroad||c.cupDay.stage>2))&&score[0]===score[1])pens=shootOut(r,.74)
  const big=limit(gapOf(c,vs),0,1.5),won=score[0]>score[1]?.1+.06*big:score[0]<score[1]?-.1+.05*big:.04*big,ranked=[...squad].sort((a,b)=>b.ca-a.ca).map(p=>p.name)
  c.know=c.know.map((v,i)=>Math.round(limit(i===style?v+6*(1+.25*staffOf(c,'analyst')):v-1,10,100)))
  for(const p of squad){
    if(!c.day.come.includes(p.name))continue
    const n=p.name,share=limit((p.minutes||0)/length,0,1),st=pre?{n:0,marks:[]}:statOf(c,n)
    c.sharp[n]=Math.round(limit(sharpOf(c,n)+(share?8+26*share:-3),30,100));c.spirit[n]=Math.round(75*spiritOf(c,n))/100
    if(share>0){st.n++;if(hasMark(p))st.marks=[...st.marks,+matchMark(p).toFixed(1)].slice(-12);cheer(c,n,won+(hasMark(p)?(matchMark(p)-6.25)*.1:0)+(c.rule==='all'&&ranked.indexOf(n)>7?.05:0));if(c.promise[n]==='start'&&c.day.first&&!c.day.first.includes(n)){cheer(c,n,-.3);tell(c,n+' 선수가 선발이 아니라 교체였다며 서운해합니다. 뒤풀이에서 한 약속입니다.','bad')}delete c.promise[n]}
    // Good players who came and sat on the bench all night do not like it.
    else{cheer(c,n,won*.5-(ranked.indexOf(n)<8?.17:.03)*({all:1.5,best:.6}[c.rule]||1));if(c.promise[n]){cheer(c,n,-.45);delete c.promise[n];tell(c,n+' 선수가 약속을 지키지 않았다며 화가 났습니다.','bad')}else if(spiritOf(c,n)<=-.4)sulk.push(n)}
    // Tired legs carry over, a week of rest brings most of it back.
    c.fit[p.name]=Math.round(limit(100-(100-p.energy)*(p.minutes>0?.42*(1-.12*staffOf(c,'physio')):.1),35,100))
    learnt.push(...matchLesson(c,p,share,hasMark(p)?matchMark(p):null,r))
    if(share>.3&&r()<.012*(p.energy<35?2.4:1)*hard*(pre?PRE.hurt:1))injure(c,n,r)
  }
  MEMBERS.forEach(p=>{if(!c.day.come.includes(p.name))c.sharp[p.name]=Math.round(limit(sharpOf(c,p.name)-7,20,100))})
  if(!c.cupDay)passWeek(c,c.day.come,r)
  // Hired men are not in the club's own books.
  if(mom&&!pre&&mom.side===0&&member(mom.name))statOf(c,mom.name).mom++
  if(!pre)goals.filter(g=>g.side===0&&member(g.name)).forEach(g=>statOf(c,g.name).g++)
  c.day.out.forEach(o=>c.fit[o.name]=Math.min(100,fitOf(c,o.name)+30))
  if(!pre)goals.filter(g=>g.side===0&&member(g.name)).forEach(g=>c.goals[g.name]=(c.goals[g.name]||0)+1)
  c.last={vs,home,score,pens,goals,mom,learnt,style,shape,po:!!c.po,...(pre?{pre:c.cupDay.n+1}:{}),before,after:before,others:[],cards:bookIn(c,squad),half:halfOf(goals,length),brk:length/16,...(saves?{saves}:{}),...(bench?.length?{bench}:{}),...(extra?.some(Boolean)?{extra:[...extra]}:{}),...(shots?{shots:shots.list}:{}),...(late?{late:true}:{}),wasFoe:c.foes?.[vs]?.v||0,sat:c.day.come.filter(n=>!((squad.find(p=>p.name===n)?.minutes||0)>0))}
  if(goals.some(g=>g.side===0&&tipsyNames(c).includes(g.name)))c.boozed=(c.boozed||0)+1
  if(pre);else if(c.cupDay){const n=abroad?closeWorld(c,score,pens,cards,late):closeCup(c,score,pens,r);c.last.cup=n.cup;c.last.others=abroad?n.day.filter(m=>m.h!==US&&m.a!==US).map(m=>[m.h,m.a,m.x,m.y,m.pens||null]):n.day.filter(m=>!m.includes(US))}
  else if(c.po){c.po.won=pens?pens[0]>pens[1]:score[0]>score[1]}
  else{
    const day=c.days[c.round].map(m=>{
      if(m.includes(US))return [h,a,home?score[0]:score[1],home?score[1]:score[0]]
      return [...m,...otherScore(m[0],m[1],r,m.reduce((v,x,i)=>v+(bookedOut(c).some(q=>q.club===x)?i?-.7:.7:0),0))]
    })
    c.results.push(day);c.last.others=day.filter(m=>!m.includes(US));c.last.after=placeOf(c)
  }
  if(sulk.length&&!abroad&&!pre&&(r()>.65||!raise(c,'bench',[sulk[0]],r)))tell(c,sulk.slice(0,2).join(', ')+(sulk.length>2?' 외 '+(sulk.length-2)+'명':'')+' 선수가 출전 시간에 불만이 있습니다. 면담해 보세요.','bad')
  if(typeof bondMatch==='function')c.last.rise=bondMatch(c,pairs,night,{length,result:(q=>q[0]>q[1]?'w':q[0]<q[1]?'l':'d')(pens||score)})?.rise
  mercsAfter(c,squad,length);noteDay(c,squad,r);settle(c,squad);if(!abroad&&!pre)stir(c,squad,length,r);c.phase='result';stepped(c,'match',squad);if(abroad)unlockBooks(c,books,squad);return c.last
}
// Where the season goes next once the result has been read.
function moveOn(c,r=Math.random){
  if(onWorld(c))return worldOn(c,r)
  if(typeof partySettle==='function')partySettle(c,r)
  if(c.po)return endSeason(c,c.po.direction==='down'?(c.po.won?'stay':'down'):(c.po.won?'up':'stay'))
  if(c.cupDay?.pre)return preOn(c,r)
  if(c.cupDay)c.cupDay=null;else c.round++
  if(c.round<c.days.length){if(c.paid!==2&&dateOf(c).getMonth()>5)halfYear(c);cupNight(c,r);return openDay(c,r)}
  const at=placeOf(c),size=TIERS[c.league].size
  if(at===1)return endSeason(c,c.league===2?'champion':'up')
  const po=playoffFor(c);if(po){c.po=po;openDay(c,r);return}
  endSeason(c,at===size&&c.league>0?'down':'stay')
}
function endSeason(c,verdict){
  const top=Object.entries(c.goals).sort((a,b)=>b[1]-a[1])[0]
  c.verdict={kind:verdict,league:c.league,place:placeOf(c),row:table(c).find(r=>r.id===US),po:c.po?{id:c.po.id,won:c.po.won,direction:c.po.direction||'up'}:null,top:top?{name:top[0],n:top[1]}:null}
  c.phase='end'
  recordDomestic(c)
  if(c.verdict.place===1)c.titles.push({league:c.league,season:c.season})
  closeYear(c)
  if(typeof leapAt==='function')leapAt(c,verdict)
  closeSeason(c)
  if(typeof checkPledge==='function')checkPledge(c)
  stepped(c,'end')
}
function nextSeason(c,r=Math.random){
  const outcome=recordDomestic(c);c.lastMovement={season:outcome.season,moves:outcome.moves,playoffs:outcome.playoffs}
  c.divisions=outcome.next.map(l=>[...l]);c.league=c.divisions.findIndex(l=>l.includes(US))
  c.season++;c.domesticOutcome=null;openSeason(c,r)
  const arrivals=c.lastMovement.moves.filter(m=>m.to===c.league&&m.id!==US)
  if(arrivals.length)tell(c,LEAGUES[c.league]+' 새 시즌 참가팀: '+arrivals.map(m=>clubName(m.id)+' ('+(m.to>m.from?'승격':'강등')+')').join(', ')+'.')
}
// The strongest five for a shape, given today's condition and legs.
// A man who was paid to come does not watch from the bench: he starts, in his own position if there is one.
function hiredFirst(five,roles){
  const i=five.findIndex(p=>p.merc&&p.rival);if(i<5)return five
  const spots=roles.map((r,j)=>[five[j].ca-(r===five[i].pos?1000:0),j]).sort((a,b)=>a[0]-b[0]),j=spots[0][1];[five[i],five[j]]=[five[j],five[i]];return five
}
function bestFive(squad,roles,value){
  const rest=[...squad].sort((a,b)=>value(b)-value(a)),first=roles.map(role=>{const i=rest.findIndex(p=>p.pos===role);return i<0?null:rest.splice(i,1)[0]})
  return first.map(p=>p||rest.shift()).concat(rest)
}
