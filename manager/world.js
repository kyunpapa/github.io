/* 세계 풋살 챔피언스컵 (WFCC): what lies beyond the first division. Eight clubs, two groups, São Paulo, late December.
   Rules only, no page code. This file is always there and knows just enough to say who plays whom; squads, words, pages and
   the arena are fetched the first time somebody needs them (worldload.js). */
const WFCC='세계 풋살 챔피언스컵',WFCC_EN='WORLD FUTSAL CHAMPIONS CUP',WORLD_STAGES=['조별리그 1차전','조별리그 2차전','조별리그 3차전','준결승','결승'],GROUP_NAMES=['A조','B조'],WORLD_CITY='상파울루'
// ovr is how the plan rates them; level is the same thing on the scale of rivals.js, where 1부 tops out at 15.8; what a club is good at (edge) comes on top.
const WORLD_CLUBS=[
  {id:'sporting',name:'스포르팅 치킨파이',en:'SPORTING CHICKEN PIE',short:'치킨파이',kit:'#0f7a45',flag:'pt',land:'포르투갈',town:'리스본',alias:'리스본의 맹수들',ovr:99,rank:'SSS',level:16.6,play:1},
  {id:'parmasan',name:'팔마산 치즈',en:'PARMASAN CHEESE FS',short:'치즈',kit:'#4b1f6f',flag:'es',land:'스페인',town:'마요르카',alias:'치즈 군단',ovr:98,rank:'SSS',level:16.1,play:3},
  {id:'barcelonamul',name:'FC 바르셀로나물',en:'FC BARCELONAMUL',short:'나물',kit:'#1c2f63',flag:'es',land:'스페인',town:'바르셀로나',alias:'나물 군단',ovr:97,rank:'SS',level:15.9,play:3},
  {id:'bapjoeva',name:'카를로스 밥줘봐',en:'CARLOS BAPJOEVA',short:'밥줘봐',kit:'#e2661a',flag:'br',land:'브라질',town:'카를루스 바르보자',alias:'오렌지 폭격기',ovr:97,rank:'SS',level:16,play:0},
  {id:'magnum',name:'매그넘 아이스크림',en:'MAGNUM ICE CREAM FS',short:'아이스크림',kit:'#e8b81f',flag:'br',land:'브라질',town:'소로카바',alias:'삼바 마술사',ovr:96,rank:'SS',level:15.9,play:0},
  {id:'internet',name:'인터넷 FS',en:'INTERNET FS',short:'인터넷',kit:'#5bb4e5',flag:'es',land:'스페인',town:'마드리드',alias:'광속 군단',ovr:95,rank:'SS',level:15.7,play:0},
  {id:'nagoya',name:'나고야 온천스',en:'NAGOYA ONSENS',short:'온천스',kit:'#c21f2b',flag:'jp',land:'일본',town:'나고야',alias:'온천 군단',ovr:91,rank:'S',level:15.1,play:1}
]
const WORLD_IDS=WORLD_CLUBS.map(x=>x.id),worldClub=id=>WORLD_CLUBS.find(x=>x.id===id),isWorld=id=>WORLD_IDS.includes(id)
// The first draw is what the invitation says. Later ones come out of the pots.
const FIRST_GROUPS=[['parmasan','magnum','nagoya','jalapeno'],['sporting','barcelonamul','bapjoeva','internet']]
const WORLD_PRIZE={start:60,win:40,draw:15,semi:150,runner:300,champion:800}   // 만 원
const WORLD_CROWD=[5200,5900,6800,9400,12000]
/* ---------- where are we? ---------- */
const worldOf=c=>c.world??={n:0,cur:null,past:[],tally:{w:0,d:0,l:0,gf:0,ga:0},men:{},seen:[],owed:null}
const worldStars=c=>(c?.world?.past||[]).filter(p=>p.reach==='champion').length
const worldChampion=c=>worldStars(c)>0
// Two days between matches, three before the final. The first is six days after the last league Sunday, or later if the club has been talking till later than that.
const WORLD_STEPS=[0,2,4,6,9],lastSunday=c=>dateOf({...c,cupDay:null,po:null},Math.max(0,(c.days?.length||1)-1))
const worldDate=(c,stage)=>{const w=c.world?.cur,d=lastSunday(c);d.setDate(d.getDate()+(w?.from||6)+WORLD_STEPS[stage]);return d}
const worldFrom=c=>Math.max(6,typeof roomOf==='function'&&c.gc?dayAt(roomOf(c).now)-dayAt(minuteOf(lastSunday(c)))+2:6)
/* ---------- the invitation ---------- */
// The champions of 1부 are asked. A career that had won it before there was a tournament is asked at the end of its next season.
function worldReady(c){
  const w=c.world;if(w){for(const [k,v] of Object.entries({men:{},seen:[],past:[],owed:null}))if(w[k]===undefined)w[k]=v;return}
  worldOf(c);const won=(c.titles||[]).some(t=>t.league===2)||(c.past||[]).some(p=>p.kind==='champion');if(!won||c.over)return
  const now=c.phase==='end'&&c.verdict?.kind==='champion'&&!c.term?.votes;c.world.owed={s:now?c.season:0,late:!now}
  if(!now)tell(c,'브라질에서 온 편지가 관리실 우편함에서 발견됐습니다. 지난 '+LEAGUES[2]+' 우승으로 '+WFCC+'에 나갈 수 있답니다. 대회는 이번 시즌이 끝난 뒤, 12월입니다.','good')
}
// Once the squad has voted on the next season, the letter waits a year.
const worldOwed=c=>c.phase==='end'&&!c.over&&!c.term?.votes&&!worldNow(c)&&!!c.world?.owed
ONSTEP.push((c,what)=>{if(what==='end'&&c.verdict?.kind==='champion'&&c.verdict.league===2)worldOf(c).owed={s:c.season}})
/* ---------- the draw and the fixtures ---------- */
const usLevel=c=>level8(MEMBERS.map(p=>careerPlayer(c,p.name)))-1.7
function drawGroups(c,n,seed){
  if(n===1)return FIRST_GROUPS.map(g=>[...g])
  // Four pots of two by strength; the holders go into the first. One club from each pot in either group.
  const r=seeded(seed+'draw'),hold=c.world.past[0]?.reach==='champion',v=id=>id===US?hold?99:usLevel(c):levelOf(id),order=[...WORLD_IDS,US].sort((a,b)=>v(b)-v(a)),out=[[],[]]
  for(let i=0;i<8;i+=2){const p=mix(order.slice(i,i+2),r);out[0].push(p[0]);out[1].push(p[1])}
  return out
}
// Three days, two matches in each group. In our own group the opponents get stronger from day to day.
function worldDays(groups){
  const days=[[],[],[]]
  groups.forEach((g,k)=>{
    const order=[...g].sort((a,b)=>(a===US?-1:b===US?1:levelOf(a)-levelOf(b))),[u,x,y,z]=order.includes(US)?order:[order[3],order[0],order[1],order[2]]
    ;[[[u,x],[z,y]],[[u,y],[z,x]],[[u,z],[y,x]]].forEach((day,d)=>day.forEach(m=>days[d].push({g:k,m})))
  })
  return days
}
/* ---------- the travelling party ---------- */
const STAY=['알람을 여섯 개 맞췄습니다','그날은 아예 안 잡니다','단톡방 중계를 맡았습니다','치킨을 미리 예약했습니다','애가 먼저 일어나서 깨워 줍니다','회사에 반차를 냈습니다','유니폼 다려 놨습니다','베란다 응원은 참아 보겠습니다','유수지에 빔을 설치하고 있습니다','공항까지 배웅하고 왔습니다','떡볶이를 시켜 놨습니다','가족들까지 다 깨울 겁니다','응원가를 만들고 있습니다','현수막 글씨를 쓰고 있습니다']
/* In the league everybody comes when he can. To Brazil he comes if the manager picks him: fourteen seats, as at a real futsal world cup, and three men at least for every line.
   Nobody says no. The four of the staff travel in any case, and those of them who were not picked sit on the bench as staff. */
const TOUR=14,TOUR_MIN=3,LINES3=['수비','미드','공격'],REGULARS=8
const tourFit=c=>MEMBERS.map(p=>p.name).filter(n=>!(c.hurt[n]?.n>2)),tourSize=c=>Math.min(TOUR,tourFit(c).length)
// Who came most often this season. Leave too many of them at home and the others notice.
const tourRegulars=c=>tourFit(c).map(n=>[n,(c.att?.[n]||0)+member(n).days/100]).sort((a,b)=>b[1]-a[1]).slice(0,REGULARS).map(x=>x[0])
const caNow=(c,n)=>careerPlayer(c,n).ca,tourBest=c=>tourFit(c).map(n=>[n,caNow(c,n)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
function tourCheck(c,list){
  const by=Object.fromEntries(LINES3.map(p=>[p,list.filter(n=>member(n).pos===p).length])),fit=tourFit(c),short=LINES3.filter(p=>by[p]<Math.min(TOUR_MIN,fit.filter(n=>member(n).pos===p).length)),regs=tourRegulars(c).filter(n=>list.includes(n)).length
  const mean=l=>l.reduce((a,n)=>a+caNow(c,n),0)/(l.length||1),top=tourBest(c).slice(0,10),ours=tourBest(c).filter(n=>list.includes(n)).slice(0,10),size=tourSize(c)
  return {by,short,regs,size,left:size-list.length,power:Math.round(limit(100-(mean(top)-mean(ours))*6,5,100)*ours.length/10),ok:list.length===size&&!short.length}
}
// Ten by what they can do, four by how often they came, and no line left thin. The coach never puts himself on his own list.
function pickTour(c,r=Math.random){
  const pool=tourFit(c),size=tourSize(c);if(pool.length<=size)return pool
  const best=tourBest(c).filter(n=>n!==COACH),out=best.slice(0,10),rest=best.slice(10).map(n=>[n,(c.att?.[n]||0)+r()*2]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);rest.push(...pool.filter(n=>n===COACH));while(out.length<size&&rest.length)out.push(rest.shift())
  for(const pos of LINES3)while(out.filter(n=>member(n).pos===pos).length<TOUR_MIN){const i=rest.findIndex(n=>member(n).pos===pos);if(i<0)break;const drop=[...out].reverse().find(n=>out.filter(m=>member(m).pos===member(n).pos).length>TOUR_MIN);if(!drop)break;out.splice(out.indexOf(drop),1);out.push(rest.splice(i,1)[0])}
  return out
}
const tourValid=(c,l)=>Array.isArray(l)&&new Set(l).size===l.length&&l.every(n=>tourFit(c).includes(n))&&tourCheck(c,l).ok
// Staff who travel without being on the list.
const tourCrew=w=>STAFF.map(s=>s.who).filter(n=>!w.tour.includes(n))
// Being picked lifts a man. Whether the faithful are on the plane is felt by all fourteen; whoever could have expected a seat is low till they are back.
function feelTour(c,w){
  const q=tourCheck(c,w.tour),all=q.regs>=7?.12:q.regs>=5?.04:-.05,top=tourBest(c).slice(0,10),regs=tourRegulars(c);w.regs=q.regs
  w.tour.forEach(n=>cheer(c,n,.06+all));tourFit(c).filter(n=>!w.tour.includes(n)&&(top.includes(n)||regs.includes(n))&&!STAFF.some(s=>s.who===n)).forEach(n=>cheer(c,n,-.15))
}
// Someone has to fill in: first one of the staff who is there anyway, then the best of those at home.
function tourCall(c,test=()=>true){
  const w=c.world.cur,crew=tourCrew(w),n=[...crew,...tourBest(c).filter(n=>!crew.includes(n))].find(n=>!w.tour.includes(n)&&!c.hurt[n]&&test(n));if(!n)return null
  w.tour.push(n);tell(c,crew.includes(n)?'스태프로 온 '+n+' 선수가 유니폼으로 갈아입었습니다. 가방에 넣어 왔답니다.':n+' 선수가 다음 비행기로 합류했습니다. 유니폼은 기내에서 다렸습니다.');return n
}
/* ---------- off we go ---------- */
function openWorld(c,r=Math.random,picked=null){
  const w=worldOf(c);w.n++;w.owed=null;delete w.draft
  const seed=c.id+'wfcc'+w.n+'-'+Math.floor(r()*1e9).toString(36),groups=drawGroups(c,w.n,seed),luck=seeded(seed+'tour')
  w.cur={n:w.n,s:c.season,seed,groups,days:worldDays(groups),res:[],semis:null,final:null,from:worldFrom(c),stage:0,out:null,won:false,over:false,champ:null,fair:Object.fromEntries([...WORLD_IDS,US].map(id=>[id,0])),men:{},sc:{},tour:tourValid(c,picked)?[...picked]:pickTour(c,luck),log:[],mood0:{...c.spirit},trust0:c.trust,events:[]}
  // The little knocks of the season have healed by the time the plane leaves. Suspensions stay at home.
  for(const n in c.hurt)if(c.hurt[n].n<3)delete c.hurt[n];c.ban={};c.cautions={};c.issues=c.issues.filter(i=>!i.vow&&i.heat<3)
  MEMBERS.forEach(p=>{c.fit[p.name]=Math.max(92,fitOf(c,p.name));c.sharp[p.name]=Math.max(62,sharpOf(c,p.name))})
  feelTour(c,w.cur);enter(c,'WFCC 참가 지원금',WORLD_PRIZE.start)
  tell(c,WFCC+' 최종 명단 '+w.cur.tour.length+'명 발표. '+LINES3.map(p=>p+' '+w.cur.tour.filter(n=>member(n).pos===p).length).join(', ')+'.','good')
  tell(c,WFCC+' 조 편성. '+GROUP_NAMES[groups.findIndex(g=>g.includes(US))]+': '+groups.find(g=>g.includes(US)).map(clubName).join(', ')+'.','good')
  worldDay(c,r);return w.cur
}
// Who we meet at this stage.
function worldFoe(w){
  const l=w.stage<3?w.days[w.stage].map(x=>x.m):w.stage===3?w.semis:[w.final],m=(l||[]).find(m=>m.includes(US));return m?m.find(id=>id!==US):null
}
// A morning in São Paulo. The party stays the same: no votes, no overtime, no traffic.
function worldDay(c,r=Math.random){
  const w=c.world.cur,luck=seeded(w.seed+'day'+w.stage);c.cupDay={stage:w.stage,id:worldFoe(w),home:true,grade:3,world:true}
  if(w.stage===3)c.cautions={}
  const barred=standDown(c);let come=w.tour.filter(n=>!c.hurt[n]&&!barred.includes(n))
  // Should it come to that, somebody gets on the next plane.
  while(come.length<9){const n=tourCall(c,n=>!barred.includes(n));if(!n)break;come.push(n)}
  if(w.stage)w.tour.forEach(n=>c.fit[n]=Math.round(limit(fitOf(c,n)+20,40,100)))
  const crew=tourCrew(w),home=MEMBERS.map(p=>p.name).filter(n=>!w.tour.includes(n)&&!crew.includes(n)),why=mix(STAY,seeded(w.seed+'stay'));c.talked={}
  c.day={come,out:[...w.tour.filter(n=>c.hurt[n]).map(name=>({name,why:c.hurt[name].what+', 벤치에서 응원',hurt:true})),...w.tour.filter(n=>barred.includes(n)&&!c.hurt[n]).map(name=>({name,why:c.ban[name].why+', 이번 경기 출전 정지',hurt:true,banned:true})),...crew.map(name=>({name,why:c.hurt[name]?c.hurt[name].what+', 벤치에서 지원':STAFF.find(s=>s.who===name).title+'로 벤치에 앉습니다',crew:true})),...home.map((name,i)=>({name,why:c.hurt[name]?c.hurt[name].what:why[i%why.length],hurt:!!c.hurt[name],away:true}))],
    cond:Object.fromEntries(come.map(n=>[n,Math.max(1,drawCondition(luck))])),mood:0,moods:{},note:'',guests:{n:0,free:true,fee:0}}
  c.event=typeof pickWorldEvent==='function'?pickWorldEvent(c,luck):null;c.phase=c.event?'event':'train';noteVibe(c);stepped(c,'day')
}
/* ---------- results ---------- */
// The others play by the same rule as in the league, at a neutral ground, and always with the luck laid down for that match.
function worldScore(w,a,b,ko){
  const r=seeded(w.seed+'-'+w.stage+a+b),s=otherScore(a,b,r,-.25),m={h:a,a:b,x:s[0],y:s[1]}
  if(ko&&s[0]===s[1]){const e=otherScore(a,b,r,-.25).map(v=>r()<.34?Math.min(2,v):0);m.x+=e[0];m.y+=e[1];m.et=true;if(m.x===m.y)m.pens=shootOut(r,.72,.72)}
  return m
}
const worldWinner=m=>m.x!==m.y?m.x>m.y?m.h:m.a:m.pens[0]>m.pens[1]?m.h:m.a,worldLoser=m=>worldWinner(m)===m.h?m.a:m.h
const FAIR={y:-1,r:-3}   // points off per card
// Fair play is a matter of the group stage. A card in the semi-final must not turn a finished table round.
function noteCards(w,m,ours){if(w.stage>2)return;const r=seeded(w.seed+'card'+m.h+m.a);[m.h,m.a].forEach((id,i)=>{const [y,red]=ours?ours[i]:[poisson(.8,r),r()<.05?1:0];w.fair[id]+=y*FAIR.y+red*FAIR.r})}
// Goals of the others go to the men who score them, so the list of scorers is the same every time it is read.
function noteScorers(w,m){
  if(typeof worldSquad!=='function')return;const r=seeded(w.seed+'goals'+m.h+m.a+w.stage)
  for(const [id,n] of [[m.h,m.x],[m.a,m.y]]){if(id===US)continue;const pool=worldSquad(worldClub(id)).flatMap(p=>Array(Math.max(1,Math.round((p.at.fin-10)*({공격:1.3,미드:.8,수비:.4})[p.pos]*(p.tag==='A'?1.7:1)))).fill(p.name));for(let i=0;i<n;i++){const who=pickOne(pool,r);w.sc[who]=[(w.sc[who]?.[0]||0)+1,id]}}
}
/* Points, goal difference, goals; then the matches between those who are level, fair play, and at last a lot that was drawn with the groups. */
function worldTable(w,g,upto=3){
  const ids=w.groups[g],games=w.res.slice(0,upto).flat().filter(m=>ids.includes(m.h)&&ids.includes(m.a)&&!m.ko)
  const sum=(id,among)=>{const t={id,n:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};for(const m of games){if(m.h!==id&&m.a!==id||among&&!(among.includes(m.h)&&among.includes(m.a)))continue;const [f,a]=m.h===id?[m.x,m.y]:[m.y,m.x];t.n++;t.gf+=f;t.ga+=a;t[f>a?'w':f<a?'l':'d']++;t.pts+=f>a?3:f===a?1:0}return t}
  const rows=ids.map(id=>({...sum(id),fair:w.fair[id]||0,lot:seeded(w.seed+'lot'+id)()})),flat=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf
  rows.sort(flat)
  const out=[];for(let i=0;i<rows.length;){let j=i+1;while(j<rows.length&&!flat(rows[i],rows[j]))j++
    const set=rows.slice(i,j);if(set.length>1){const among=set.map(x=>x.id),own=Object.fromEntries(among.map(id=>[id,sum(id,among)]));set.sort((a,b)=>flat(own[a.id],own[b.id])||b.fair-a.fair||b.lot-a.lot);if(games.length)set.forEach((x,k)=>{const y=set[k-1];if(y)x.by=flat(own[y.id],own[x.id])?'상대 전적':y.fair!==x.fair?'페어플레이':'추첨'})}
    out.push(...set);i=j}
  return out.map((x,i)=>({...x,place:i+1}))
}
const ourGroup=w=>w.groups.findIndex(g=>g.includes(US)),worldPlace=w=>worldTable(w,ourGroup(w)).find(r=>r.id===US).place
// Plays out a day of the tournament. ours: our own match, if we still had one.
function playWorldDay(w,ours){
  const ko=w.stage>2,list=w.stage<3?w.days[w.stage].map(x=>x.m):w.stage===3?w.semis:[w.final]
  const day=list.map(([a,b])=>{const m=ours&&(a===US||b===US)?ours:worldScore(w,a,b,ko);if(ko)m.ko=true;if(m!==ours){noteCards(w,m);noteScorers(w,m)}return m})
  w.res.push(day)
  if(w.stage===2){const [A,B]=[0,1].map(g=>worldTable(w,g).map(r=>r.id));w.semis=[[A[0],B[1]],[B[0],A[1]]]}
  if(w.stage===3)w.final=day.map(worldWinner)
  if(w.stage===4)w.champ=worldWinner(day[0])
  return day
}
// Our own match is over. Returns what the result page needs to know.
function closeWorld(c,score,pens,cards,extra){
  const w=c.world.cur,st=w.stage,id=c.cupDay.id,m={h:US,a:id,x:score[0],y:score[1],...(extra?{et:true}:{}),...(pens?{pens:[...pens]}:{})},won=pens?pens[0]>pens[1]:score[0]>score[1]
  noteCards(w,m,cards||[[0,0],[0,0]]);noteScorers(w,m);const day=playWorldDay(w,m),t=c.world.tally
  t[score[0]>score[1]?'w':score[0]<score[1]?'l':'d']++;t.gf+=score[0];t.ga+=score[1];if(pens)t[won?'pw':'pl']=(t[won?'pw':'pl']||0)+1
  if(st===2&&!w.semis.flat().includes(US))w.out=2;if(st>2&&!won)w.out=st;if(st===4&&won)w.won=true
  const through=w.out===null&&!w.won
  return {day,cup:{world:true,stage:st,won,vs:id,through,out:w.out!==null,champion:w.won,place:st<3?worldPlace(w):0,extra:!!extra}}
}
/* What our own men did over there is written in a book of its own, and the books of the season stay as they were.
   closeTie() calls the first before it touches anything and the second when it is done. */
const WORLD_BOOKS=['stats','goals','att','help','odd','oddNights']
const lockBooks=c=>JSON.stringify(Object.fromEntries(WORLD_BOOKS.map(k=>[k,c[k]])))
function unlockBooks(c,kept,squad){
  const w=c.world.cur,l=c.last;Object.assign(c,JSON.parse(kept))
  for(const p of squad)if((p.minutes||0)>0&&member(p.name))for(const book of [w.men,c.world.men]){const q=book[p.name]??={n:0,g:0,as:0,mom:0,mk:0,k:0};q.n++;q.g+=l.goals.filter(x=>x.side===0&&x.name===p.name).length;q.as+=p.helped||0;if(l.mom?.side===0&&l.mom.name===p.name)q.mom++;if(hasMark(p)){q.mk=Math.round((q.mk+matchMark(p))*10)/10;q.k++}}
}
// Money and mood after a match abroad. The committee is proud whatever happens, so its trust never goes down out there.
function settleWorld(c,squad){
  const l=c.last,g=l.score,w=l.pens?l.pens[0]>l.pens[1]:g[0]>g[1],d=!l.pens&&g[0]===g[1],was=c.money,rows=[],q=l.cup,st=q.stage
  l.fans=crowdOf(c);l.result=w?'w':d?'d':'l'
  if(st<3&&(w||d))rows.push(enter(c,'WFCC 조별리그 수당',w?WORLD_PRIZE.win:WORLD_PRIZE.draw))
  if(st===2&&q.through)rows.push(enter(c,'WFCC 4강 상금',WORLD_PRIZE.semi));if(st===4)rows.push(enter(c,w?'WFCC 우승 상금':'WFCC 준우승 상금',w?WORLD_PRIZE.champion:WORLD_PRIZE.runner))
  c.bills=[{s:c.season,r:roundNo(c),vs:l.vs,rows,net:Math.round((c.money-was)*10)/10},...c.bills].slice(0,6);l.net=c.bills[0].net
  c.run=w?Math.max(1,c.run+1):Math.min(0,c.run<0||!d?c.run-1:0);c.hype=limit(c.hype+(w?6:2),0,100)
  const before=c.trust;c.trust=limit(c.trust+(w?2.5:d?1:0),0,100);l.trust=Math.round(c.trust)-Math.round(before);countEver(c,squad);medals(c)
}
// Which way after the result has been read: the next match, or home.
function worldOn(c,r=Math.random){
  const w=c.world.cur;if(w.out===null&&!w.won){w.stage++;return worldDay(c,r)}
  // The others finish without us. Nothing of it has been decided beforehand.
  while(w.stage<4){w.stage++;playWorldDay(w,null)}
  homeAgain(c)
}
const REACH={group:'조별리그 탈락',semi:'4강',runner:'준우승',champion:'우승'}
const worldReach=w=>w.won?'champion':w.out===4?'runner':w.out===3?'semi':'group'
function homeAgain(c){
  const w=c.world.cur,reach=worldReach(w),ours=w.res.flat().filter(m=>m.h===US||m.a===US),t={w:0,d:0,l:0,gf:0,ga:0};for(const m of ours){const [f,a]=m.h===US?[m.x,m.y]:[m.y,m.x];t[f>a?'w':f<a?'l':'d']++;t.gf+=f;t.ga+=a}
  w.over=true;w.reach=reach;w.mvp=worldBest(c,w);c.cupDay=null;c.phase='end'
  // Nobody comes home in a worse mood than he left, and nobody is blamed for losing to the best in the world.
  const lift={group:.08,semi:.2,runner:.28,champion:.6}[reach];MEMBERS.forEach(p=>{const n=p.name;c.spirit[n]=Math.max(spiritOf(c,n),w.mood0[n]||0);cheer(c,n,lift)});c.trust=limit(Math.max(c.trust,w.trust0)+{group:2,semi:6,runner:9,champion:20}[reach],0,100)
  c.run=Math.max(0,c.run);c.hype=limit(c.hype+{group:4,semi:12,runner:16,champion:30}[reach],0,100);delete w.mood0
  c.world.past.unshift({s:c.season,n:w.n,reach,...t,seed:w.seed,vs:ours.map(m=>[m.a===US?m.h:m.a,...(m.a===US?[m.y,m.x]:[m.x,m.y]),m.pens?m.a===US?[m.pens[1],m.pens[0]]:m.pens:0]),champ:w.champ,top:topMan(w.men,'g'),mvp:w.mvp});c.world.past.length=Math.min(c.world.past.length,30)
  tell(c,WFCC+' '+({champion:'우승. 망원유수지의 할라피뇨 FC가 세계 챔피언입니다.',runner:'준우승. 세계에서 두 번째로 매운 팀이 됐습니다.',semi:'4강. 우승은 '+clubName(w.champ)+'입니다.',group:'조별리그를 마치고 돌아왔습니다. 우승은 '+clubName(w.champ)+'입니다.'})[reach],reach==='group'?'':'good')
  medals(c);stepped(c,'home')
}
const topMan=(men,k)=>{const l=Object.entries(men).filter(x=>x[1][k]>0).sort((a,b)=>b[1][k]-a[1][k]||b[1].g-a[1].g||b[1].n-a[1].n);return l[0]?[l[0][0],l[0][1][k]]:null}
// The best man of the tournament comes from the club that won it: his goals, his assists and his marks.
function worldBest(c,w){
  if(w.champ===US){const l=Object.entries(w.men).map(([n,q])=>[n,q.g*1.1+q.as*.7+q.mom*1.2+(q.k?q.mk/q.k-6:0)*1.5]).sort((a,b)=>b[1]-a[1]);return l[0]?[l[0][0],US]:null}
  if(typeof worldSquad!=='function')return null;const l=worldSquad(worldClub(w.champ)).map(p=>[p.name,(w.sc[p.name]?.[0]||0)*1.1+p.ca/40]).sort((a,b)=>b[1]-a[1]);return [l[0][0],w.champ]
}
const worldScorers=(c,w)=>[...Object.entries(w.sc).map(([n,[g,id]])=>[n,g,id]),...Object.entries(w.men).filter(x=>x[1].g).map(([n,q])=>[n,q.g,US])].sort((a,b)=>b[1]-a[1]||(a[2]===US?-1:b[2]===US?1:0))
/* ---------- achievements ---------- */
const beatWorld=(c,f)=>[...(c.world?.past||[]).flatMap(p=>p.vs),...(worldNow(c)?worldNow(c).res.flat().filter(m=>m.h===US).map(m=>[m.a,m.x,m.y,m.pens||0]):[])].some(([id,x,y,p])=>f(id)&&(x>y||!!p&&p[0]>p[1]))
MEDALS.push(
  ['wGo','출국 성공','세계대회 첫 참가',c=>(c.world?.n||0)>0,'world'],
  ['wWin','연차의 기적','세계대회 첫 승리',c=>beatWorld(c,()=>true),'world'],
  ['wJapan','온천 원정대','나고야 온천스전 승리',c=>beatWorld(c,id=>id==='nagoya'),'world'],
  ['wBrazil','삼바 정복','브라질 구단 상대 승리',c=>beatWorld(c,id=>worldClub(id)?.flag==='br'),'world'],
  ['wEurope','유럽 원정대','유럽 구단 상대 승리',c=>beatWorld(c,id=>/pt|es/.test(worldClub(id)?.flag)),'world'],
  ['wFour','망원동의 기적','세계대회 4강 진출',c=>(worldNow(c)?.semis||[]).flat().includes(US)||(c.world?.past||[]).some(p=>p.reach!=='group'),'world'],
  ['wTwo','세계 2위도 잘한 거야','세계대회 준우승',c=>(c.world?.past||[]).some(p=>p.reach==='runner'),'world'],
  ['wKing','세계 챔피언','WFCC 첫 우승',c=>worldChampion(c),'world'],
  ['wClean','무패 신화','WFCC 무패 우승',c=>(c.world?.past||[]).some(p=>p.reach==='champion'&&!p.l),'world'],
  ['wTwice','왕조의 시작','WFCC 2회 연속 우승',c=>(c.world?.past||[]).some((p,i,l)=>p.reach==='champion'&&l[i+1]?.reach==='champion'&&l[i+1].n===p.n-1),'world'])
// Before the invitation has come nobody is told that there is more to win.
const medalsShown=c=>MEDALS.filter(m=>m[4]!=='world'||c.world?.n||c.world?.owed)
/* ---------- where the other pages ask ---------- */
// What stands beside the league in one line, on the first screen and among the saved games.
const whereNow=c=>c.over?'임기 종료':worldNow(c)?'세계대회 '+WORLD_STAGES[worldNow(c).stage].replace('조별리그 ',''):c.phase==='end'?worldOwed(c)?'시즌 종료':'연임 투표':c.cupDay?.pre?'연습경기 '+(c.cupDay.n+1)+'차전':c.days?Math.min((c.round||0)+1,c.days.length)+'라운드':''
// 1 won, 0 level, -1 lost, from where we stand.
const worldOver=m=>{const [f,a]=m.h===US?[m.x,m.y]:[m.y,m.x];return f!==a?f>a?1:-1:m.pens?worldWinner(m)===US?1:-1:0}
// Our own matches of this season's tournament, for the calendar: stage, opponent and, once played, the score.
function worldRows(c){
  const w=c.world?.cur;if(!w||w.s!==c.season)return [];const l=w.res.map((d,i)=>[i,d.find(m=>m.h===US||m.a===US)]).filter(x=>x[1]).map(([i,m])=>({i,id:m.h===US?m.a:m.h,us:m.h===US?[m.x,m.y]:[m.y,m.x],pens:m.pens&&(m.h===US?m.pens:[m.pens[1],m.pens[0]]),won:worldOver(m)}))
  if(!w.over)for(let i=w.res.length;i<5;i++){const id=i<3?w.days[i].map(x=>x.m).find(m=>m.includes(US))?.find(x=>x!==US):i===w.stage?worldFoe(w):null;if(id)l.push({i,id})}
  return l
}
// Every match we ever played against one of the seven.
const worldMet=(c,id)=>[...(worldNow(c)?worldRows(c).filter(x=>x.us&&x.id===id).map(x=>[x.us[0],x.us[1],x.pens||0]):[]),...(c.world?.past||[]).flatMap(p=>p.vs).filter(v=>v[0]===id).map(v=>v.slice(1))]
const worldTally=c=>{const t=worldOf(c).tally;return t.w+'승 '+t.d+'무 '+t.l+'패'}
const anyChampion=()=>saves().find(worldChampion)
// Years won, for the banner at the home ground: those of the career whose match is on, in a friendly those of any on this device.
const homeKings=()=>{const c=tie?tie.c:anyChampion();return (c?.world?.past||[]).filter(p=>p.reach==='champion').map(p=>yearOf(p.s)).reverse()}
// Navy and gold only while the tournament is on. Afterwards the pages look as they always did.
function wfccSkin(){
  const c=typeof career!=='undefined'?career:null,page=document.documentElement.dataset.page||'',on=!!c&&(view==='career'&&!/^(career|load|manager)$/.test(page)&&!!worldNow(c)||view==='match'&&!!tie&&onWorld(tie.c));document.documentElement.classList.toggle('wfcc',on)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',on?'#0b111c':'#151a18')
}
// For the manager of the real club: a test league or any point of the world tournament. Nothing is ever saved.
const labCard=()=>insider?card('관리자 시험','<p>국내 리그와 세계대회를 바로 시험할 수 있습니다. 시험용 커리어는 기존 저장에 영향을 주지 않습니다.</p><div class="answers" id="labList">'+[['fk2','FK리그2 · 1라운드'],['fk1','FK리그1 · 1라운드'],['letter','1부 우승 직후, 초청장부터'],['pick','선수 발탁부터'],['g1','조별리그 1차전'],['g3','조별리그 3차전'],['semi','준결승'],['final','결승'],['champ','결승 승리 직후'],['ending','트루 엔딩'],['second','두 번째 출전']].map(([k,t])=>'<button data-lab="'+k+'">'+t+'</button>').join('')+'</div>'):''
const wireLab=box=>box.querySelectorAll('[data-lab]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{if(typeof startLab==='undefined')await fetchScript('worldlab.js');await startLab(b.dataset.lab)}catch(e){console.warn('lab',e);b.disabled=false;b.textContent='다시 시도'}})
/* ---------- a word before the vote ---------- */
const worldFeel=c=>{const p=c.world?.past[0];return p&&p.s===c.season?{group:.25,semi:.45,runner:.55,champion:.9}[p.reach]:0}
