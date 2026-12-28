/* The rest of the club around the team: calendar, weather, crowd, money, staff, the committee's trust, records.
   Rules only, no page code. Money is in units of 10,000 won. */
const lifeReady=c=>{
  const d={money:10,att:{},help:{},did:{},memories:[],issues:[],duos:[],peace:[],lately:[],soccer:{n:0,w:0,d:0,l:0,gf:0,ga:0,goals:{}},hall:[],rookies:0,book:{},staff:{},trust:50,hype:0,past:[],ever:{},done:{},eased:0,askAt:-9,read:0,sent:0,run:0,bills:[]}
  for(const k in d)if(c[k]===undefined)c[k]=d[k]
  // Careers from before the staff were our own players: whoever had already been paid for goes up a step.
  if(!c.crew){for(const id of ['physio','analyst','press'])if(c.staff[id])c.staff[id]=Math.min(3,c.staff[id]+1);c.crew=1}
  // Friends from before the club start as best mates, in a career already under way as well; two who share an office are nearly there.
  if(!c.friends){c.friends=1;for(const p of PALS)if(!c.duos.some(d=>isPal(...d)&&d.includes(p[0]))&&!c.issues.some(i=>i.who.length>1&&isPal(...i.who)&&i.who.includes(p[0])))c.duos.push([...p]);const k=[...DESK].sort().join('|');if(!c.duos.some(d=>DESK.every(n=>d.includes(n))))(c.pals??={})[k]=Math.max(c.pals[k]||0,3)}
  return c
}
/* ---------- calendar and weather ---------- */
// One season is one calendar year, from January to December.
const yearOf=s=>2026+s,seasonName=s=>yearOf(s)+' 시즌'
// The rounds are spread over forty-eight weeks of Sundays from the second Sunday of the year. A play-off follows a week later. The nudge keeps a round in March and June, when there is football.
function dateOf(c,round=nowRound(c)){if(round>=WORLD_AT)return worldDate(c,round-WORLD_AT);if(round<0&&round%1===0){const d=dateOf({...c,cupDay:null,po:null},0);d.setDate(d.getDate()-PRE.at[round+PRE.n]);return d}if(round%1){const d=dateOf({...c,cupDay:null},Math.ceil(round));d.setDate(d.getDate()-4);return d}const d=new Date(yearOf(c.season),0,1),n=c.days?.length||10;d.setDate(8+(7-d.getDay())%7+7*(c.po?49:(w=>w===11||w===24?w-1:w)(Math.floor(Math.min(round,n-1)*48/(n-1)))));return d}
const dayText=d=>(d.getMonth()+1)+'월 '+d.getDate()+'일 '+'일월화수목금토'[d.getDay()]+'요일'
function weatherOf(c,round=nowRound(c)){
  // December is high summer over there, and the matches are under a roof.
  if(round>=WORLD_AT){const r=seeded(c.id+'w'+c.season+'-'+round),rain=r()<.35;return {temp:Math.round(25+r()*6),rain:false,text:rain?'소나기':'맑음',look:'clear',name:rain?'소나기 뒤 갬':'맑음'}}
  const r=seeded(c.id+'w'+c.season+'-'+round),m=dateOf(c,round).getMonth(),mean=[-2,0,7,14,19,24,27,27,22,16,8,1][m],wet=[.08,.1,.16,.2,.2,.3,.42,.34,.24,.14,.14,.1][m],v=r()
  const temp=Math.round(mean+(r()+r()-1)*5),rain=v<wet
  const base={temp,rain,text:rain?(temp<1?'눈':'비'):v<wet+.3?'흐림':'맑음'},look=lookOf(c,round,m,base);return {...base,look,name:SKIES[look]}
}
/* What the sky does and how high the sun stands. Rain and snow count for the crowd and the mercenaries as before; the rest is there to be looked at. */
const SKIES={clear:'맑음',heat:'폭염',cloud:'흐림',fog:'안개',dust:'미세먼지',wind:'강풍',petal:'벚꽃 바람',leaf:'낙엽 바람',drizzle:'이슬비',rain:'비',storm:'천둥 소나기',snow:'눈',blizzard:'함박눈'}
const PARTS={dawn:'새벽',morning:'아침',day:'한낮',golden:'해 질 녘',dusk:'초저녁',night:'밤'}
// Sunrise and sunset in Seoul, month by month.
const SUNUP=[7.7,7.3,6.6,5.9,5.3,5.2,5.4,5.8,6.2,6.6,7.1,7.6],SUNDOWN=[17.6,18.1,18.6,19,19.5,19.9,19.8,19.3,18.6,17.9,17.3,17.2]
const partOf=(h,m)=>h<SUNUP[m]-.9||h>=SUNDOWN[m]+.8?'night':h<SUNUP[m]+.9?'dawn':h<10.5?'morning':h<SUNDOWN[m]-1.7?'day':h<SUNDOWN[m]-.1?'golden':'dusk'
function lookOf(c,round,m,w){
  const r=seeded(c.id+'look'+c.season+'-'+round)(),part=typeof hourOf==='function'?partOf(hourOf(c,round),m):'day'
  if(w.rain)return w.temp<1?r<.42?'blizzard':'snow':m>4&&m<8&&r<.45?'storm':r>.7?'drizzle':'rain'
  if(w.text==='흐림')return /dawn|morning/.test(part)&&r<.5?'fog':m>0&&m<5&&r<.5?'dust':'cloud'
  return w.temp>28&&/morning|day|golden/.test(part)&&r<.8?'heat':m===3&&r<.6?'petal':(m===9||m===10)&&r<.6?'leaf':r>.86?'wind':'clear'
}
// A friendly has no calendar: every match draws its own sky, unless one was asked for.
function drawSky(want={},r=Math.random){
  const pick=o=>{const l=Object.entries(o),all=l.reduce((a,x)=>a+x[1],0);let v=r()*all;return l.find(x=>(v-=x[1])<0)[0]}
  const part=want.part||pick({dawn:1,morning:1.4,day:1.6,golden:1.8,dusk:1.4,night:1.8}),look=want.look||pick({clear:3,heat:/morning|day/.test(part)?.7:0,cloud:1.4,fog:/dawn|morning|night/.test(part)?1.3:.4,dust:.6,wind:.6,petal:1,leaf:1,drizzle:.7,rain:1,storm:.8,snow:1,blizzard:.8});return {part,look}
}
const wetOf=look=>/snow|blizzard/.test(look)?'snow':/drizzle|rain|storm/.test(look)?'rain':''
// How slippery the turf is, 0 to 1. The engine lets the ball run on accordingly.
const slickOf=look=>({drizzle:.5,rain:.8,storm:1})[look]||0
const moodFrom=(part,look)=>({part,look,night:/dusk|night/.test(part),wet:wetOf(look)})
/* ---------- the crowd ---------- */
// Nobody watches a neighbourhood kickabout. They come one by one as the team wins, and in numbers only higher up.
const HOLDS=[40,320,1000],GROUNDS=['망원유수지','시민체육관','아레나']
// Kick-off used to be at the same hour nearly every week. Careers already under way change over from their next round.
const variedFrom=(c,round)=>{const v=c.sky||[1,0];return c.season>v[0]||c.season===v[0]&&round>=v[1]}
// Home is Mangwon. In January and February the committee tries for an indoor court, and now and then the usual hour is taken.
function groundOf(c,round=nowRound(c)){
  if(round>=WORLD_AT)return {name:'상파울루 WFCC 아레나',inside:true,planB:false}
  const at=round%1?gradeNow(c):c.league;if(at)return {name:GROUNDS[at],inside:false,planB:false}
  const r=seeded(c.id+'g'+c.season+'-'+round),inside=dateOf(c,round).getMonth()<2&&r()<.72;return {name:inside?'실내 풋살장':GROUNDS[0],inside,planB:!inside&&r()<(variedFrom(c,round)?.58:.22)}
}
function crowdOf(c){
  if(onWorld(c))return Math.round(WORLD_CROWD[c.cupDay.stage]*(.93+.07*seeded(c.id+'c'+c.season+dayTag(c))()))
  const r=seeded(c.id+'c'+c.season+'-'+c.round+dayTag(c)),at=gradeNow(c),wet=weatherOf(c).rain&&at===0&&!groundOf(c).inside?.6:1,push=(c.hype+Math.max(0,c.foes?.[c.phase==='end'?'':rivalOf(c)]?.v||0)*.12)*(1+.1*(c.staff.press||0)),big=c.po?1.35:c.cupDay?.pre?.4:c.cupDay?1.2+.12*c.cupDay.stage+.25*Math.max(0,leagueOf(c,c.cupDay.id)-c.league):1
  const n=[1.5+push*.33,46+push*2.5,250+push*6][at]*(.88+.24*r())*wet*big
  return Math.round(limit(n,at?20:0,HOLDS[at]))
}
/* ---------- staff ---------- */
// The whole staff are our own players. They are there from day one, they still play, and they take no wage.
const COACH='이건희',coachName=COACH+' 코치'
const STAFF=[
  {id:'coach',who:COACH,job:'메인 코치',title:'코치',does:'뛰면서 가르칩니다.',icon:'cone',gives:['훈련 성장 +12%','훈련 성장 +24%','훈련 성장 +36%']},
  {id:'physio',who:'이도원',job:'트레이너',title:'트레이너',does:'뛰면서 다친 사람도 챙깁니다.',icon:'cross',gives:['경기 피로와 부상 위험 -12%','경기 피로와 부상 위험 -24%','경기 피로와 부상 위험 -36%']},
  {id:'analyst',who:'김선엽',job:'전력분석관',title:'분석관',does:'골도 넣고 상대도 들여다봅니다.',icon:'chart',gives:['전술 이해도 +25%, 상대 약점 분석','전술 이해도 +50%, 상대 예상 선발','전술 이해도 +75%, 상대 핵심 선수 해부']},
  {id:'press',who:'이동현',job:'홍보 담당',title:'홍보',does:'경기 사진을 올리고 구경꾼을 모읍니다.',icon:'megaphone',gives:['관중 관심 +25%','관중 관심 +50%','관중 관심 +75%']}]
const HIRE=[0,110,260],staffName=id=>{const s=STAFF.find(x=>x.id===id);return s.who+' '+s.title}
const staffOf=(c,id)=>Math.max(1,c.staff?.[id]||0)
function hire(c,id){const n=staffOf(c,id);if(n>=3||c.money<HIRE[n])return false;spend(c,'스태프 교육',HIRE[n]);c.staff[id]=n+1;const s=STAFF.find(x=>x.id===id);tell(c,josa(s.who,'이','가')+' '+s.job+' 교육을 마쳤습니다. '+s.gives[n]+'.','good');return true}
/* ---------- money ---------- */
const enter=(c,name,by)=>{by=Math.round(by*10)/10;c.money=Math.round((c.money+by)*10)/10;c.book[name]=Math.round(((c.book[name]||0)+by)*10)/10;return [name,by]}
const spend=(c,name,by)=>enter(c,name,-by)
// The space inside an amount does not break: 55만 원 stays on one line.
const won=v=>(v<0?'-':'')+Math.abs(Math.round(v)).toLocaleString('ko-KR')+'만 원'
const RENT=[9,18,42],SPONSOR=[0,22,46],TICKET=[0,.05,.05]
/* ---------- the committee ---------- */
// Newcomers to a league are only asked to hold their own. Every further year there the committee asks for one place more, twice over.
const yearsHere=c=>{let n=0;for(const p of [...c.past].reverse())if(p.season<c.season){if(p.league!==c.league)break;n++}return n}
const TARGET=[4,6,5],goalOf=c=>Math.min(TIERS[c.league].size-(c.league?1:0),TARGET[c.league]-Math.min(2,yearsHere(c))+(c.eased||0))
const goalText=c=>goalOf(c)===1?'우승':goalOf(c)+'위 이내'
const trustName=v=>v>=80?'절대 신임':v>=62?'두터움':v>=42?'보통':v>=22?'불안':'위태로움'
const REQUESTS=[
  {id:'party',by:'김선엽',name:'회식을 지원해 주세요',note:'선수 전원의 사기가 오릅니다.',need:30},
  {id:'promo',by:'이동현',name:'동네에 현수막을 걸어 주세요',note:'관중의 관심이 크게 오릅니다.',need:40},
  {id:'money',by:'김선엽',name:'운영비를 더 주세요',note:'40만 원을 받습니다.',need:48},
  {id:'easier',by:'이도원',name:'목표를 낮춰 주세요',note:'이번 시즌 목표 순위가 한 계단 내려갑니다.',need:58}]
const askWait=c=>Math.max(0,c.askAt+3-(c.season*100+c.round))
const askChance=(c,id)=>limit(.5+(c.trust-REQUESTS.find(x=>x.id===id).need)/45,.05,.95)
function ask(c,id,r=Math.random){
  if(askWait(c))return '';c.askAt=c.season*100+c.round
  if(r()>askChance(c,id)){c.trust=limit(c.trust-3,0,100);return ''+REQUESTS.find(x=>x.id===id).by+' 운영진이 거절했습니다. "성적으로 먼저 보여 주세요."'}
  if(id==='party')MEMBERS.forEach(p=>cheer(c,p.name,.25))
  if(id==='promo')c.hype=limit(c.hype+14,0,100)
  if(id==='money')enter(c,'운영진 지원',40)
  if(id==='easier')c.eased=(c.eased||0)+1
  return {party:'회식비가 나왔습니다. 선수들 사기가 올랐습니다.',promo:'역 앞에 현수막이 걸렸습니다. 구경 오겠다는 사람이 늘었습니다.',money:'운영비 40만 원이 들어왔습니다.',easier:'운영진이 이번 시즌 목표를 '+goalText(c)+'로 낮췄습니다.'}[id]
}
/* ---------- after every match ---------- */
const FIRST_FANS=[[1,'지나가던 동네 주민이 멈춰 서서 구경했습니다.'],[5,'단골 관중이 생겼습니다. 이름을 부르며 응원합니다.'],[12,'철망 밖이 북적입니다. 누가 응원가를 만들었습니다.'],[25,'구장 사장님이 의자를 더 내놨습니다.']]
// How often he has played, scored, been the best and set one up, over all the years. Assists are counted from the day this line was written.
function countEver(c,squad){
  const l=c.last;c.asFrom??=c.past.length||c.results?.length>1?c.season:1
  for(const p of squad)if((p.minutes||0)>0&&member(p.name)){const e=c.ever[p.name]??=[0,0,0,0];e[0]++;e[3]=(e[3]||0)+(p.helped||0)}
  l.goals.forEach(x=>{if(x.side===0&&member(x.name)){const e=c.ever[x.name]??=[0,0,0,0];e[1]++}});if(l.mom&&l.mom.side===0&&member(l.mom.name))(c.ever[l.mom.name]??=[0,0,0,0])[2]++
}
function settle(c,squad){
  if(onWorld(c))return settleWorld(c,squad)
  if(c.cupDay?.pre)return settlePre(c)
  const l=c.last,g=l.score,w=l.pens?l.pens[0]>l.pens[1]:g[0]>g[1],d=!l.pens&&g[0]===g[1],fans=crowdOf(c),was=c.money,gap=gapOf(c,l.vs),rows=[]
  l.fans=fans;l.result=w?'w':d?'d':'l'
  const at=gradeNow(c)
  if(c.cupDay){if(w)rows.push(enter(c,CUP+' 상금',CUP_PRIZE[c.cupDay.stage]))}
  else if(c.league)rows.push(enter(c,'리그 지원금',13+c.league*3));else if(c.day.guests?.fee)rows.push(enter(c,'게스트비',c.day.guests.fee));if(TICKET[at]&&(l.home||c.cupDay?.stage===4))rows.push(enter(c,'입장 수입',fans*TICKET[at]*(c.cupDay?.stage===4?.5:1)));if(SPONSOR[c.league]&&!c.cupDay)rows.push(enter(c,'후원',SPONSOR[c.league]/2))
  if(w&&!c.cupDay)rows.push(enter(c,c.league?'승리 수당':'운영진 격려금',[4,10,24][c.league]))
  rows.push(c.league?spend(c,'구장과 이동',RENT[c.league]*(l.home?1:.6)):spend(c,'음료와 간식',3))
  c.bills=[{s:c.season,r:roundNo(c),vs:l.vs,rows,net:Math.round((c.money-was)*10)/10},...c.bills].slice(0,6);l.net=c.bills[0].net
  const top=Math.max(0,...c.past.map(p=>p.fans||0),c.topFans||0);if(!c.league&&!c.cupDay)for(const [n,text] of FIRST_FANS)if(fans>=n&&top<n)tell(c,text,'good')
  if(at===c.league)c.topFans=Math.max(c.topFans||0,fans);c.hype=limit(c.hype+(w?7+Math.max(0,g[0]-g[1]-1)*1.5:d?2.5:-3.5)*(w||d?1+.25*staffOf(c,'press'):1),0,100)
  c.run=w?Math.max(1,c.run+1):Math.min(0,c.run<0||!d?c.run-1:0)
  const before=c.trust;c.trust=limit(c.trust+(w?3.2+limit(gap,0,2):d?.4:(c.cupDay?-1.4:-3.2)+limit(gap,0,c.cupDay?1.4:2))+(l.po||c.cupDay?0:l.after>goalOf(c)?(goalOf(c)-l.after)*.35:(goalOf(c)-l.after)*.35+.5),0,100);l.trust=Math.round(c.trust)-Math.round(before)
  countEver(c,squad)
  if(c.money<0){c.trust=limit(c.trust-2,0,100);tell(c,'운영비가 마이너스입니다. 운영진이 걱정합니다.','bad')}
  medals(c)
}
function closeSeason(c){
  const v=c.verdict,ok=v.place<=goalOf(c)||v.kind==='up'||v.kind==='champion',r=v.row,prize=v.kind==='champion'?200:v.kind==='up'?[60,120][v.league]:ok?30:0
  v.goal=goalText(c);v.met=ok;v.prize=prize;if(prize)enter(c,'시즌 상금',prize)
  c.trust=limit(c.trust+(ok?14:-14),0,100)
  giveAwards(c)
  c.past=[...c.past,{season:c.season,league:v.league,place:v.place,kind:v.kind,w:r.w,d:r.d,l:r.l,gf:r.gf,ga:r.ga,top:v.top,po:v.po?.won,cup:cupReach(c.cup)||undefined,fans:c.topFans||0}].slice(-30);medals(c)
}
function freshSeason(c){lifeReady(c);c.att={};c.help={};c.washed={};c.went={};c.issues=[];c.spoke=undefined;c.awards=null;c.book={};c.eased=0;c.topFans=0;if(c.season>1)c.hype=Math.round(c.hype*(c.past.at(-1)?.kind==='up'?.3:.6))}
/* ---------- the manager's record ---------- */
function recordOf(c){const t={n:0,w:0,d:0,l:0,gf:0,ga:0},add=r=>{for(const k of ['w','d','l','gf','ga'])t[k]+=r[k]};c.past.forEach(add);if(c.cupTally)add(c.cupTally);if(c.world?.tally)add(c.world.tally);if(!seasonShut(c)&&c.results?.length)add(table(c).find(r=>r.id===US));t.n=t.w+t.d+t.l;return t}
const MEDALS=[
  ['merc','마당발','용병 다섯 명과 같이 뛴다',c=>Object.values(c.mercs||{}).filter(x=>x.met).length>=5],
  ['first','첫 승','커리어 첫 승리',c=>recordOf(c).w>0],
  ['three','3연승','세 경기를 내리 이긴다',c=>c.run>=3],
  ['six','6연승','여섯 경기를 내리 이긴다',c=>c.run>=6],
  ['clean','무실점','한 골도 안 주고 이긴다',c=>c.last?.result==='w'&&c.last.score[1]===0],
  ['rout','대승','다섯 골 차로 이긴다',c=>c.last&&c.last.score[0]-c.last.score[1]>=5],
  ['fans','동네 명물','동네풋살에서 관중 20명',c=>c.league===0&&(c.topFans||0)>=20],
  ['full','구름 관중','한 경기 관중 800명',c=>(c.topFans||0)>=800],
  ['hat','해트트릭','한 선수가 한 경기에 세 골',c=>{const n={};return !!c.last?.goals?.some(g=>g.side===0&&(n[g.name]=(n[g.name]||0)+1)>=3)}],
  ['booze','숙취 골','어제 마신 선수가 골을 넣는다',c=>(c.boozed||0)>0],
  ['all','전원 출전','멤버 '+20+'명이 한 번씩 뛴다',c=>Object.values(c.ever).filter(e=>e[0]).length>=20],
  ['hundred','100골','통산 100득점',c=>recordOf(c).gf>=100],
  ['staff','사단 완성','스태프 네 명을 모두 3단계로 키운다',c=>STAFF.every(s=>staffOf(c,s.id)>2)],
  ['trust','절대 신임','운영진 신임 90 이상',c=>c.trust>=90],
  ['up1','동네 졸업','FK리그2로 승격',c=>c.past.some(p=>p.league===0&&p.kind==='up')],
  ['up2','1부 입성','FK리그1로 승격',c=>c.past.some(p=>p.league===1&&p.kind==='up')],
  ['undefeated','무패 시즌','한 번도 지지 않고 시즌을 마친다',c=>c.past.some(p=>p.l===0)],
  ['heart','라커룸 해결사','불만과 불화를 열 번 풀어 준다',c=>(c.healed||0)>=10],
  ['giant','자이언트 킬링','컵에서 위 리그 팀을 떨어뜨린다',c=>(c.giants||0)>0],
  ['kettle','컵의 주인',CUP+' 우승',c=>(c.cups||[]).length>0],
  ['double','더블','한 시즌에 리그와 컵을 모두 우승',c=>(c.cups||[]).some(x=>c.titles.some(t=>t.season===x.season))],
  ['king','대한민국 제패','FK리그1 우승',c=>c.past.some(p=>p.kind==='champion')]]
function medals(c){if(c.cupDay?.pre)return;for(const [id,name,,test] of MEDALS)if(!c.done[id]&&test(c)){c.done[id]=seasonName(c.season)+(c.phase==='end'?'':' '+roundText(roundNo(c)));tell(c,'업적 달성: '+name,'good')}}
/* ---------- scouting ---------- */
// One yardstick for both sides: the average of the attributes each position lives on.
const craft=p=>craftOf(p.pos,p.at)
const level8=l=>l.map(craft).sort((a,b)=>b-a).slice(0,8).reduce((a,b)=>a+b)/8
// Set so that 0 on this scale is a match either side wins as often: measured over a few hundred of them.
const EVEN=.2
// Each club has its own way: a shape, a way to attack and a way to defend.
const SHAPES=['2-2-1','2-1-2','1-2-2','1-3-1','3-1-1','2-3-0'],shapeOf=id=>clubOf(id)?.way?clubOf(id).way.shape:Math.floor(seeded(id+'shape6')()*6)
const attackOf=id=>clubOf(id)?.way?clubOf(id).way.pattern:['auto','auto','pivot','para','rotate','wing','direct'][Math.floor(seeded(id+'attack')()*7)],defenceFor=id=>clubOf(id)?.way?clubOf(id).way.defence:['man','man','zone','mix'][Math.floor(seeded(id+'defence')()*4)]
function scoutOf(c,id){
  const mean=(l,keys)=>l.reduce((a,p)=>a+keys.reduce((x,k)=>x+(p.at[k]??11),0)/keys.length,0)/l.length,squad=rivalSquad(clubOf(id)),five=squad.slice(0,8)
  const field=(clubOf(id).men?WORLD_IDS:[...new Set([...(c.roster||[]),id])]).filter(x=>x!==US).map(x=>rivalSquad(clubOf(x)).slice(0,8)),areas=AREAS.map(([name,keys])=>{const v=mean(five,keys);return {name,v,d:v-field.reduce((a,f)=>a+mean(f,keys),0)/field.length}}).sort((a,b)=>b.d-a.d)
  const edge=level8(MEMBERS.map(p=>careerPlayer(c,p.name)))-level8(squad)+EVEN
  const say=edge>1.1?'할라피뇨가 확실히 앞섭니다.':edge>.4?'할라피뇨가 조금 앞섭니다.':edge>-.4?'팽팽한 경기가 예상됩니다.':edge>-1.1?'상대가 조금 앞섭니다.':'상대가 한 수 위입니다. 버티다 한 방을 노려야 합니다.'
  return {squad,key:[...five].sort((a,b)=>b.ca-a.ca)[0],strong:areas.slice(0,2),weak:areas.slice(-2).reverse(),shape:SHAPES[shapeOf(id)],say,edge}
}
// The letter that opens a season: what the town expects, and what the committee asks.
function outlookNote(c){const k=1+powerRank(c).findIndex(x=>x.id===US),n=c.roster.length+1;tell(c,LEAGUES[c.league]+' '+n+'팀 가운데 동네 예상 순위는 '+k+'위입니다. '+(k===1?'이번에는 모두가 우리를 봅니다.':k===2?'우승 후보라는 말이 슬슬 나옵니다.':k>n-2?'아무도 우리를 신경 쓰지 않습니다. 잘됐습니다.':'위로 센 팀이 '+(k-1)+'팀 있습니다. 작아도 맵다는 걸 보여 줍시다.')+' 운영진 목표는 '+goalText(c)+'입니다.')}
const powerRank=c=>[{id:US,v:toCA(level8(MEMBERS.map(p=>careerPlayer(c,p.name)))+EVEN)},...c.roster.map(id=>({id,v:toCA(level8(rivalSquad(clubOf(id))))}))].sort((a,b)=>b.v-a.v)
