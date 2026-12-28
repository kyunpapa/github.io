/* How players change over a career: a hidden ceiling drawn anew for every game, training and matches that lift them towards it, and the years. */
const FRAME_KEYS=['sta','spd','acc','agi','str'],HEAD_KEYS=['dec','twk','con','imp','vis','pst']
const kindOf=k=>FRAME_KEYS.includes(k)?'body':HEAD_KEYS.includes(k)?'mind':'skill'
// The year someone was born, or the middle of the club for the few we do not know.
const MID_BORN=(l=>l[Math.floor(l.length/2)])(Object.values(BORN).sort((a,b)=>a-b))
const ageOf=(c,name)=>yearOf(c.season)-(BORN[name]??MID_BORN)
const along=(points,x)=>{let [x0,y0]=points[0];if(x<=x0)return y0;for(const [x1,y1] of points){if(x<=x1)return x1===x0?y1:y0+(y1-y0)*(x-x0)/(x1-x0);[x0,y0]=[x1,y1]}return y0}
/* The ageing curve. YEARLY: what a year takes off each attribute by itself, on the 1-20 scale. PACE: how fast someone still learns. */
const YEARLY={body:[[31,0],[34,-.18],[37,-.42],[40,-.72],[44,-1]],skill:[[36,0],[40,-.12],[44,-.3]],mind:[[30,.12],[37,.06],[41,0],[45,-.12]]}
const PACE=[[26,1.25],[30,1.1],[34,.9],[38,.7],[42,.5],[46,.4]],BODY_PACE=[[30,1],[36,.7],[42,.45]]
const yearly=(age,key)=>along(YEARLY[kindOf(key)],age)
const STAGES=[[30,'성장기'],[34,'전성기'],[38,'완숙기'],[99,'하락기']],stageOf=age=>STAGES.find(s=>age<s[0])[1]

/* ---------- potential ---------- */
// Room to grow by age, in CA points. Most land in the middle; now and then someone blooms late or has nothing left.
function drawPotential(name,age,r=Math.random){
  const lo=along([[28,13],[32,9],[36,4],[40,1]],age),hi=along([[28,49],[32,41],[36,30],[40,18]],age),luck=r()
  let room=lo+(hi-lo)*(r()+r())/2
  if(luck<.09)room+=13+r()*11;else if(luck>.89)room*=.2
  const ca=member(name).ca;return Math.round(limit(ca+room+Math.max(0,92-ca)*.35*r(),ca,185))
}
function drawPotentials(c,r=Math.random){c.pot={};c.scale=2;for(const p of MEMBERS)c.pot[p.name]=drawPotential(p.name,ageOf(c,p.name),r)}
// What the head coach sees: a range that narrows as he gets better, never the number itself.
function glimpse(c,name){
  const wide=[12,8,4][limit(staffOf(c,'coach'),1,3)-1],off=(seeded(c.id+name+'eye')()-.5)*wide*1.2,mid=c.pot[name]+off,now=caOf(c,name)
  return {lo:Math.max(now,Math.round(mid-wide)),hi:Math.max(now,Math.round(mid+wide))}
}
const outlook=(c,name)=>{const g=glimpse(c,name),d=(g.lo+g.hi)/2-caOf(c,name);return d>5&&ageOf(c,name)>37?'재능은 남았지만 나이가 걸립니다':d>21?'아직 한참 더 클 수 있습니다':d>11?'더 클 여지가 많습니다':d>5?'조금 더 클 수 있습니다':'거의 다 컸습니다'}

/* ---------- a player as he is now ---------- */
const realOf=(c,name)=>{const p=member(name),g=c.grow[name],at={...p.at};for(const k in g||{})at[k]=limit((p.at[k]??11)+g[k],1,20);return at}
const caOf=(c,name)=>Math.round(abilityOf(member(name).pos,realOf(c,name)))
function careerPlayer(c,name){
  const p=member(name),real=realOf(c,name),at=Object.fromEntries(Object.entries(real).map(([k,v])=>[k,Math.round(v)]))
  return {...p,at,ca:Math.round(abilityOf(p.pos,real)),f:real.fin,p:.6*real.pas+.4*real.vis,engine:engineOf(real),energy:fitOf(c,name)}
}
const shift=(c,name,key,by)=>{const g=c.grow[name]??={},from=member(name).at[key]??11;g[key]=Math.round(1000*limit((g[key]||0)+by,Math.max(-6,1-from),Math.min(8,20-from)))/1000}
// Everything a player gains goes through here: less when he is close to his ceiling, less with the years.
const roomFor=(c,name)=>limit((c.pot[name]-abilityOf(member(name).pos,realOf(c,name)))/13,0,1.5)
// CREEP: what training and matches add in the course of a season is only part of the way. The rest comes at once, on the big days (leap).
const CREEP=.6
function learn(c,name,key,by){
  const age=ageOf(c,name);shift(c,name,key,by>0?CREEP*by*roomFor(c,name)*along(PACE,age)*(kindOf(key)==='body'?along(BODY_PACE,age):1):by)
}
/* ---------- after a match ---------- */
// A good game teaches, a poor one shakes, staying away rusts, and the calendar takes its share.
function matchLesson(c,p,share,mark,r=Math.random){
  const keys=Object.keys(WEIGHTS[p.pos]).slice(0,6),out=[]
  if(share<=0)return out
  learn(c,p.name,pickOne(['dec','pst','vis'],r),.08*share)
  if(mark===null)return out
  if(mark>=6.9){const k=pickOne(keys,r);learn(c,p.name,k,mark>=7.8?.48:.32);if(roomFor(c,p.name)>.05)out.push({name:p.name,key:k,up:true})}
  else if(mark<5.7&&share>.35){const k=pickOne([...keys.filter(k=>kindOf(k)!=='body'),'con'],r);learn(c,p.name,k,mark<5?-.16:-.1);out.push({name:p.name,key:k,up:false})}
  return out
}
function passWeek(c,here,r=Math.random){
  const weeks=c.days.length
  for(const {name} of MEMBERS){
    const age=ageOf(c,name),away=c.away[name]=here.includes(name)?0:(c.away[name]||0)+1
    for(const k of ABILITY_KEYS){const y=yearly(age,k)/weeks;if(y<0)shift(c,name,k,y);else if(y>0)shift(c,name,k,y*Math.min(1,roomFor(c,name)*2))}
    if(away>2){shift(c,name,'sta',-.07);shift(c,name,pickOne(['tch','pas','dri','fin','acc'],r),-.05)}
  }
}
/* ---------- a class higher ----------
   During a season ability only creeps up. What lifts the whole side are the big days: going up a league, and winning the first division, which opens the world.
   CLASS: where the best eight stand afterwards, on the scale of level8 (front.js): about the middle of the clubs they are going to meet.
   Nobody loses anything by it, a side that is there already gets a small push, and the ceilings rise along, so there is still something to learn afterwards. */
const CLASS=[0,14.75,15.5,16.35],PUSH=.3
const crewLevel=c=>MEMBERS.map(p=>craftOf(p.pos,realOf(c,p.name))).sort((a,b)=>b-a).slice(0,8).reduce((a,b)=>a+b)/8
// to: 1 the second division, 2 the first, 3 the world. Those who played most take most from it.
function leap(c,to,late=false,r=Math.random){
  const from=crewLevel(c),goal=Math.max(CLASS[to],from+PUSH),most=Math.max(1,...MEMBERS.map(p=>c.stats[p.name]?.n||0)),base=JSON.stringify(c.grow),was=Object.fromEntries(MEMBERS.map(p=>[p.name,caOf(c,p.name)]))
  const share=Object.fromEntries(MEMBERS.map(({name})=>[name,(.82+.36*(c.stats[name]?.n||0)/most)*along([[30,1.06],[38,1],[46,.92]],ageOf(c,name))*(.95+.1*r())]))
  const put=k=>{c.grow=JSON.parse(base);for(const {name} of MEMBERS)for(const key of ABILITY_KEYS)shift(c,name,key,k*share[name]*(kindOf(key)==='body'?.8:1.06))}
  let lo=0,hi=6;for(let i=0;i<18;i++){const mid=(lo+hi)/2;put(mid);crewLevel(c)<goal?lo=mid:hi=mid}put(hi)
  const list=MEMBERS.map(p=>[p.name,was[p.name],caOf(c,p.name)]);for(const [n,a,b] of list)c.pot[n]=Math.round(limit(c.pot[n]+(b-a)*.8,b,185))
  c.classed=Math.max(c.classed||0,to);c.leap={s:c.season,to,late,list:list.sort((x,y)=>y[2]-y[1]-x[2]+x[1]||y[2]-x[2])}
  tell(c,late?LEAGUES[c.league]+'에서 버틴 경험이 한꺼번에 나왔습니다. 선수단이 한 단계 올라섰습니다.':to===3?'대한민국 정상에 서고 보니 선수들이 달라져 있습니다. 이제 세계무대에 설 만합니다.':'깨지고 다치며 배운 것이 실력이 됐습니다. 선수단이 '+LEAGUES[to]+'에 맞게 올라섰습니다.','good');return c.leap
}
// The end of a season decides. A career that went up before there was such a thing catches up at the end of its next season.
function leapAt(c,verdict,r=Math.random){const to=verdict==='champion'?3:verdict==='up'?c.league+1:0;return to?leap(c,to,false,r):verdict==='stay'&&c.league>(c.classed||0)?leap(c,c.league,true,r):null}
// The body pays for a long lay-off.
const layOff=(c,name,rounds)=>{if(rounds>2){shift(c,name,'acc',-.2);shift(c,name,'spd',-.15);shift(c,name,'sta',-.3)}else shift(c,name,'sta',-.08)}
// One line for the news when a year is over, and a record for the player's page.
function closeYear(c){
  const moved=MEMBERS.map(p=>({n:p.name,by:caOf(c,p.name)-(c.path[p.name]?.at(-1)??p.ca)})).sort((a,b)=>b.by-a.by),up=moved[0],down=moved.at(-1)
  if(up.by>0)tell(c,'올해 가장 많이 는 선수는 '+josa(up.n,'이었습니다.','였습니다.'),'good')
  if(down.by<0)tell(c,down.n+' 선수는 올해 능력이 떨어졌습니다.'+(ageOf(c,down.n)>36?' 나이는 못 속입니다.':''),'bad')
}
const markYear=c=>{for(const p of MEMBERS)(c.path[p.name]??=[]).push(caOf(c,p.name))}
