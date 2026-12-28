/* 선수 호흡과 친분. Kept for two men at a time, never for one: how well they play together (호흡) and how close they are off the pitch (친분).
   Only what happens in this career moves either of them. Rules only, no page code. What it does in a match is in engine.js (BONDS).
   A man is known by his name, as everywhere else in a save; a hired man by his. A pair without an entry is simply at the start: 40 and 50. */
const BOND_FIELDS={c:40,f:50,n:0,m:0,p:0,o:0,g:0,w:0,so:0,be:0,ri:0,l:0,at:0}
// c 호흡, f 친분, n matches side by side, m minutes, p passes, o one-twos, g goals together, w clean sheets as defenders, so things done together, be 뒤풀이, ri 카풀, l defeats while at odds, at the club match they last shared, y the same for this season.
const BOND_TIERS=[[90,'best','환상의 짝꿍','찰떡'],[70,'good','좋은 호흡','좋음'],[50,'used','익숙한 사이','익숙'],[30,'','일반적인 관계',''],[0,'off','불협화음','삐걱']]
const bondTier=v=>BOND_TIERS.find(t=>v>=t[0])||BOND_TIERS[4]
// What it is worth on the pitch: at most 5% better, at most 3% worse.
const bondEdge=v=>v>=90?.04+.01*(v-90)/10:v>=70?.02+.01*(v-70)/20:v>=50?.01:v>=30?0:-.01-.02*(30-v)/30
const bondMan=n=>member(n)?.on||(typeof mercNamed==='function'&&!!mercNamed(n)),bondPos=n=>(member(n)||(typeof mercNamed==='function'&&mercNamed(n))||{}).pos
const bondBook=c=>{const b=c.chem??={v:1};b.p??={};b.seen??={};b.t??=0;return b}
// To read: a copy, never stored. To write: the entry itself, made when it is first needed.
const bondOf=(c,a,b)=>({...BOND_FIELDS,...c.chem?.p?.[pairKey(a,b)]})
function bondFor(c,a,b){const p=bondBook(c).p,k=pairKey(a,b);return p[k]??={c:BOND_FIELDS.c,f:BOND_FIELDS.f}}
const bondBump=(r,k,v)=>r[k]=(r[k]||0)+v,tenth=v=>Math.round(v*10)/10
const bondYear=(c,r)=>{if(r.y?.s!==c.season)r.y={s:c.season};return r.y}
// Every pair of a list, once.
const eachPair=(list,f)=>{const l=[...new Set(list)].filter(bondMan);l.forEach((a,i)=>{for(let j=i+1;j<l.length;j++)f(a,l[j])})}
/* ---------- up and down ---------- */
// From 70 it gets harder, from 90 hard. Friends learn each other a little faster, at most 15%.
const bondPace=(v,f)=>(v>=90?.25:v>=70?1-.0325*(v-70):1)*(1+.15*limit((f-50)/50,-1,1))
function bondUp(r,v,most=6){const up=Math.min(most,v*bondPace(r.c,r.f));r.c=tenth(limit(r.c+up,0,100));if(r.c>=100)r.hi=1;return up}
// Friendship: the same round does not count for ever, and the closer they are the less one evening adds.
function friendUp(c,a,b,v){
  if(!bondMan(a)||!bondMan(b)||a===b)return;const r=bondFor(c,a,b),s=bondBook(c).seen,k=roundKey(c),q=pairKey(a,b);if(s.fr?.[0]!==k)s.fr=[k,{}];const was=s.fr[1][q]||0,up=Math.min(v*(r.f>=85?.25:r.f>=70?.5:1),5-was);if(up<=0)return
  r.f=tenth(limit(r.f+up,0,100));s.fr[1][q]=tenth(was+up);r.fa=bondBook(c).t
}
const bondDown=(c,a,b,v,w)=>{const r=bondFor(c,a,b);r.c=tenth(limit(r.c-v,0,100));r.f=tenth(limit(r.f-w,0,100))}
/* ---------- what already exists in a career ---------- */
// Friends and quarrels are kept by the dressing room. Whatever is new there since the last look counts here once.
function bondSync(c){
  const s=bondBook(c).seen;s.d??=[];s.i??={}
  const now=(c.duos||[]).map(d=>pairKey(...d));for(const k of now)if(!s.d.includes(k)){const r=bondFor(c,...k.split('|'));r.f=Math.max(r.f,75)};s.d=now
  const on={};for(const i of c.issues||[]){if(i.who.length<2)continue;const was=s.i[i.id]||0,[a,b]=i.who;if(!was)bondDown(c,a,b,3,5);if(i.heat>2&&was<3)bondDown(c,a,b,5,5);on[i.id]=Math.max(was,i.heat)}
  s.i=on
}
// A save from before this existed: best mates start further on, everybody else at the beginning. Nothing is made up about matches already played.
function bondReady(c){
  const b=bondBook(c);if(!b.on){b.on=1;for(const d of c.duos||[]){const r=bondFor(c,...d);r.c=Math.max(r.c,60);r.f=Math.max(r.f,75)}}
  for(const k in b.p){const r=b.p[k];r.c=limit(+r.c||0,0,100);r.f=limit(+r.f||0,0,100)}
  bondSync(c);return b
}
/* ---------- the match ---------- */
// What the two of them bring on to the pitch, for the five who start and whoever comes on.
function bondWear(c,team){
  const by=Object.fromEntries(team.map(p=>[p.name,p]));team.forEach(p=>p.chem=undefined)
  for(const [k,r] of Object.entries(c.chem?.p||{})){const [a,b]=k.split('|'),e=bondEdge(r.c);if(e&&by[a]&&by[b]){(by[a].chem??={})[b]=e;(by[b].chem??={})[a]=e}}
  return team
}
// Everything is measured against a match of thirty minutes, so a short match on a short clock counts as much as a long one and the speed it was watched at does not matter.
function bondMatch(c,pairs,key,{length,result}){
  const b=bondBook(c);if(!pairs||b.key===key)return null;b.key=key;b.t++
  // Two men find each other three to eight times in such a match, so every third pass counts.
  const long=length/14400,rise=[]
  for(const [k,q] of Object.entries(pairs)){
    const [a,z]=k.split('|');if(!q.t||!bondMan(a)||!bondMan(z))continue
    const r=bondFor(c,a,z),y=bondYear(c,r),share=q.t/length,wall=bondPos(a)==='수비'&&bondPos(z)==='수비'&&share>=1/3&&!q.c,was=r.c
    for(const x of [r,y]){bondBump(x,'n',1);bondBump(x,'m',Math.max(1,Math.round(q.t/480)));if(q.p)bondBump(x,'p',q.p);if(q.o)bondBump(x,'o',q.o);if(q.g)bondBump(x,'g',q.g);if(wall)bondBump(x,'w',1)}
    if(result==='l'&&r.c<30)bondBump(r,'l',1)
    r.at=b.t
    const up=(share>=1/3?2:0)+Math.floor(q.p/Math.max(1,3*long))+q.o+4*q.g+(wall?2:0);if(up)bondUp(r,up)
    if(r.c>was)rise.push([k,tenth(r.c-was),r.c])
  }
  // Not together for a while: it fades, slowly, and never below what two who know each other have. The very best fades first.
  for(const r of Object.values(b.p)){
    const idle=b.t-(r.at||0);if(r.c>50&&idle>(r.c>=90?0:3))r.c=tenth(Math.max(50,r.c-1))
    if(r.f>50&&b.t-(r.fa||0)>3)r.f=tenth(Math.max(50,r.f-.5))
  }
  b.last={key,rise:rise.sort((x,y)=>y[1]-x[1]||y[2]-x[2]).slice(0,3)};return b.last
}
/* ---------- the week ---------- */
// Those who work on the same thing get used to each other. It takes them close, not further: for that they have to play.
function bondTrain(c){
  const b=bondBook(c),k=roundKey(c);if(b.tr===k)return;b.tr=k;const g={}
  for(const n of c.day.come)if(bondMan(n)){const f=focusOf(c,n).key;(g[f==='role'?f+bondPos(n):f]??=[]).push(n)}
  for(const l of Object.values(g))eachPair(l,(a,z)=>{const r=bondFor(c,a,z);if(r.c<49)r.c=tenth(Math.min(49,r.c+bondPace(r.c,r.f)))})
}
function bondSupper(c){
  const p=c.last?.party;if(!p||p.at==='home'||p.bond)return;p.bond=1
  eachPair(p.who,(a,z)=>{friendUp(c,a,z,3);const r=bondFor(c,a,z);bondBump(r,'be',1);bondBump(r,'so',1)})
}
function bondTogether(c){
  const b=bondBook(c),k=roundKey(c),d=c.day;if(!d||b.wk===k)return;b.wk=k
  for(const q of d.cars||[])eachPair([q.d,...q.who],(a,z)=>{friendUp(c,a,z,2);const r=bondFor(c,a,z);bondBump(r,'ri',1);bondBump(r,'so',1)})
  const m=c.memories?.[0];if(d.outing&&m?.id===d.outing&&m.s===c.season&&m.r===roundNo(c))eachPair(m.who||[],(a,z)=>{friendUp(c,a,z,2);bondBump(bondFor(c,a,z),'so',1)})
}
// One says something good about the other in the group chat. Being in the same chat is not enough.
function bondPraise(c,from,to){
  if(!c.chem||from===to||!bondMan(from)||!bondMan(to))return;const s=bondBook(c).seen,k=roundKey(c);if(s.say?.[0]!==k)s.say=[k];const q=pairKey(from,to);if(s.say.includes(q))return
  s.say.push(q);friendUp(c,from,to,1)
}
ONSTEP.push((c,what)=>{
  if(!c.chem)return;bondSync(c)
  if(what==='drill')bondTrain(c);if(what==='ready')bondTogether(c);if(what==='supper')bondSupper(c)
  if(what==='end'){const t=bondTop(c,'goal')[0];if(t)tell(c,'올해의 콤비는 '+josa(t.a,'과','와')+' '+t.b+' 선수입니다. 둘이서 '+t.v+'골을 만들었습니다.','good')}
})
/* ---------- names for two ---------- */
// The first that fits is the one that is shown. Those that depend on how things stand come and go with it.
const BOND_NAMES=[
  ['blame','서로 남 탓',(r)=>r.c<30&&r.l>=3],['eyes','눈빛만 봐도',r=>!!r.hi],
  ['front','영혼의 투톱',(r,p)=>p==='공격'&&r.g>=10],['wall','망원의 벽',(r,p)=>p==='수비'&&r.w>=5],
  ['work','비즈니스 파트너',r=>r.c>=85&&r.f<=40],['pub','사석에서만 월클',r=>r.f>=85&&r.c<=40],
  ['pass','티키타카 중독',r=>r.p>=300],['beer','술로 맺어진 사이',r=>r.be>=10],['ride','출퇴근 메이트',r=>r.ri>=10]]
function bondName(c,a,b){const r=bondOf(c,a,b),p=bondPos(a)===bondPos(b)?bondPos(a):'';return BOND_NAMES.find(x=>x[2](r,p))?.[1]||''}
/* ---------- the record room ---------- */
// best 호흡, goal 합작 득점, pub 친분만 좋은 조합. all: since the beginning, otherwise this season.
function bondTop(c,kind,all=false){
  const l=[];for(const k in c.chem?.p||{}){
    const [a,b]=k.split('|'),r={...BOND_FIELDS,...c.chem.p[k]},y=all?r:r.y?.s===c.season?r.y:{};if(!bondMan(a)||!bondMan(b))continue
    const v=kind==='best'?(r.c>=50&&(y.n||0)>0?r.c:0):kind==='goal'?y.g||0:r.f>=60&&r.f-r.c>=15?r.f-r.c:0;if(v>0)l.push({a,b,v:tenth(v),r})
  }
  return l.sort((x,y)=>y.v-x.v||(y.r.n||0)-(x.r.n||0)).slice(0,3)
}
/* ---------- the coach's five ---------- */
// Ability, place, legs and the day come first. Between two who are nearly the same, the one the others know gets the shirt.
function bondFive(list,roles,value){
  const worth2=p=>{let v=0;for(let i=0;i<5;i++)if(list[i]!==p)v+=60*(p.chem?.[list[i].name]||0);return v}
  for(let n=0;n<2;n++){
    let best=null
    for(let i=0;i<5;i++){const out=list[i];if(out.merc)continue
      for(let j=5;j<list.length;j++){const inn=list[j];if(inn.pos!==roles[i]||out.pos!==roles[i]||inn.cond<2&&inn.cond<out.cond||inn.energy<60)continue
        const less=value(out)-value(inn);if(less>4)continue
        const keep=worth2(out);list[i]=inn;const gain=worth2(inn)-keep-less;list[i]=out;if(gain>.5&&(!best||gain>best.gain))best={i,j,gain}}}
    if(!best)break;[list[best.i],list[best.j]]=[list[best.j],list[best.i]]
  }
  return list
}
