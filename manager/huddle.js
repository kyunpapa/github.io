/* 경기 전 집합. What the manager says before kick-off, how each man takes it, and what it is worth for the first part of the match.
   Words are in huddlebook.js, the page in huddleview.js. Everything here lasts for one match day: no attribute, no long-term morale and no money is touched.
   Built as one of several possible gatherings: `when` names the occasion, so that half-time and full-time talks can be added next to 'pre'. */

/* ---------- settings ---------- */
const HUDDLE_RULES={
  effect:{2:.04,1:.02,0:0,'-1':-.02,'-2':-.04},      // share by which the matching behaviour changes, at most
  mood:{2:15,1:8,0:0,'-1':-7,'-2':-14},              // steps on today's morale scale of 0 to 100
  steps:[.72,.2,-.2,-.62],                           // where one reaction turns into the next
  full:.25,gone:.6,                                  // share of the match: whole effect until here, nothing after there
  tired:[1,.9,.75],                                  // good effect of the same kind once, twice and three times running
  rare:.1,luck:.38,mend:5                            // chance of a rare line, how much one man differs from what suits him, how much sooner an encouraged man gets over a goal
}
/* Which behaviour each kind of talk touches. skill: attributes read by the engine. urge: how often he does something. When it goes wrong the `bad` list is used instead. */
const HUDDLE_FX={
  fire:{skill:['accel','stamina','tackle'],urge:['press','run'],bad:{skill:['touch','vision'],urge:['calm']}},
  cheer:{skill:['touch','pass'],urge:['mend'],bad:{skill:['touch','finish'],urge:[]}},
  sure:{skill:['finish','dribble'],urge:['shot','solo'],bad:{skill:['mind','tackle'],urge:['back']}},
  stern:{skill:['mind','tackle'],urge:['back','press'],bad:{skill:['mind','movement'],urge:['back']}},
  joke:{skill:['touch','finish'],urge:['calm'],bad:{skill:['mind'],urge:['press']}},
  calm:{skill:['pass','vision','mind'],urge:['calm'],bad:{skill:['accel','stamina'],urge:['press']}}
}

/* ---------- who is standing there ---------- */
const huddleKey=c=>roundKey(c)
// What is known about today. Only things that are really in the career.
function huddleDay(c){
  const vs=rivalOf(c),w=weatherOf(c),g=groundOf(c),m=moodOf(c),l=c.last,edge=scoutOf(c,vs).edge,left=c.cupDay||c.po?9:c.days.length-1-c.round,run=c.run||0,rows=c.results.length>2&&!c.cupDay&&!c.po?table(c):null,me=rows&&rows.findIndex(r=>r.id===US)
  const near=rows&&(me===0?rows[0].pts-rows[1].pts:rows[0].pts-rows[me].pts)<=3,book=c.huddles?.vs?.[vs],conceded=[...c.results.slice(-3)].map(d=>d.find(x=>x[0]===US||x[1]===US)).filter(Boolean).map(x=>x[0]===US?x[3]:x[2])
  return {vs,edge,run,left,hour:hourOf(c),temp:w.temp,look:g.inside?'':w.look,wet:g.inside?'':m.wet,part:m.part,out:!g.inside,derby:isDerby(c,vs),cup:!!c.cupDay&&!c.cupDay.pre,final:c.cupDay?.stage===4,po:!!c.po,
    big:!!(c.po||c.cupDay&&c.cupDay.stage>1||!left&&near&&me<2),decider:!c.cupDay&&!c.po&&left===0&&!!near&&me<2,vote:!c.cupDay&&!c.po&&left===1,opener:!c.cupDay&&!c.po&&c.round===0&&!c.results.length,closer:left===0,
    rout:!!l&&!l.old&&l.score[0]-l.score[1]<=-3,hurt:Object.keys(c.hurt).length,met:book?.last||null,worst:book?.worst??0,merc:mercsHere(c).length,strong:edge<-1.1,weak:edge>1.1,leak:conceded.length>1&&conceded.reduce((a,b)=>a+b,0)/conceded.length>=3.4,trust:c.trust,mood:c.day?.mood||0}
}
// One man this morning: his own numbers, what the season has done to him, and a little that each career deals out afresh.
function huddleMan(c,p,x){
  const real=member(p.name),r=seeded(c.id+p.name+'huddle'),odd=()=>(r()+r()-1)*.8,at=p.at||{},v=k=>((at[k]??11)-11)/5,merc=!!p.merc,m=merc?mercOf(p.merc):null,temper=merc?'':temperOf(c,p.name)
  const issue=merc?null:c.issues.find(i=>!i.vow&&i.who[0]===p.name),spirit=merc?.1:spiritOf(c,p.name),marks=merc?[]:(c.stats[p.name]?.marks||[]).slice(-3),form=marks.length?marks.reduce((a,b)=>a+b,0)/marks.length-6.4:0
  const kinds=merc?[]:FOLKS[p.name]||[],drive=limit(.6*v('imp')+odd(),-1,1),nerve=limit(.4*v('imp')+.4*v('con')+odd()*.6,-1,1),team=limit(.6*v('twk')+odd()*.5,-1,1),joker=limit((temper==='joke'?.6:0)+(kinds.some(k=>['pun','blurt','emoji','busan','bet','pint'].includes(k))?.45:0)+odd()*.6,-1,1)
  const faith=merc?0:limit(leanOf(c,p.name)*.7+(c.trust-50)*.008-(issue?.25*issue.heat:0),-1,1)
  const tense=limit((x.big?.45:0)+(x.strong?.3:x.edge<-.4?.12:0)+(x.derby?.14:0)+(x.run<-1?.12:0)-.34*nerve+(merc?-.15:0),0,1),cocky=limit((x.weak?.4:0)+(x.run>2?.35:x.run>1?.15:0)+Math.max(0,spirit)*.35-(x.big?.35:0)-.15*team-.1,0,1),low=limit(-spirit*1.5+(x.run<-2?.3:x.run<-1?.12:0)+(x.rout?.2:0)-.1,0,1)
  const q={n:p.name,pos:p.pos,merc,temper,drive,nerve,team,joker,faith,spirit,form,off:marks.length>0&&marks.at(-1)<6,tense,cocky,low,issue:issue?.kind||'',heat:issue?.heat||0,home:!merc&&!!homeOf(p.name),dad:!merc&&DADS.includes(p.name),fit:p.energy??100,tipsy:!merc&&tipsyNames(c).includes(p.name),young:!merc&&(BORN[p.name]||1990)>1992,kinds,love:m?.love||[],hate:m?.hate||'',free:limit(.5*v('dri')+.3*v('dec')+odd()*.6,-1,1),x,real:!!real}
  q.feel=q.heat>1?'sour':tense>.5?'tense':low>.42?'low':cocky>.52?'loose':spirit>.3||drive>.55&&spirit>-.1?'eager':spirit>.12||c.day?.mood>.12?'fine':'plain';return q
}

/* ---------- how it lands ----------
   About -1.3 to 1.3 before luck. Each kind has people it is made for and people it is wrong for. */
const HUDDLE_FIT={
  fire:q=>.2+.5*q.drive+.18*q.team+.18*q.faith+.25*q.low-.62*q.tense*(1-.6*Math.max(0,q.nerve))-.15*q.cocky,
  cheer:q=>.24+.5*q.low+.42*q.tense+(q.form<-.3?.3:0)+(q.temper==='praise'||q.temper==='listen'?.22:0)-.34*q.cocky-(q.feel==='eager'?.2:0)+.12*q.faith,
  sure:q=>.16+.4*q.spirit+.3*Math.max(-.6,q.form)+.24*q.drive+(q.temper==='praise'?.2:0)+(q.x.run>1?.14:0)-.4*q.low-.55*q.cocky-(q.x.strong?.28:0),
  stern:q=>-.02+.75*q.cocky+(q.temper==='frank'?.36:0)+.34*q.faith+.16*q.drive+(q.x.leak?.2:0)-.5*q.low-.34*q.tense-.28*q.heat-(q.issue==='shout'?.4:0),
  joke:q=>.2+.52*q.joker+.38*q.tense*(q.x.big&&q.drive>.2?0:1)-(q.x.big?.42*Math.max(0,q.drive+.3):0)-(q.x.rout?.18:0)+.12*q.team,
  calm:q=>.16+.52*q.tense+(q.x.derby?.24:0)+(q.temper==='listen'?.2:0)+(q.drive<-.3?-.3:0)-.3*q.low+.12*q.nerve
}
// What an occasion or a rare line adds to its nearest kind. Never a gift: the wrong men take it worse, too.
const HUDDLE_TWIST={
  final:q=>.2*q.team+.2*q.drive-.12*q.tense,decider:q=>.24*q.drive+.1*q.joker,playoff:q=>.2*q.drive-.15*q.tense,vote:q=>.6*q.faith-.05,streakL:q=>.12-.1*q.drive,rout:q=>-.06+.16*q.joker,derby:q=>.26*q.drive+.12-(q.nerve<-.3?.3:0),hurt:q=>.12*q.team+(q.fit<80?.2:-.04),
  strong:q=>-.04+.16*q.joker-(q.drive>.6?.12:0),weak:q=>.14*q.cocky-.02,streakW:q=>.16*q.cocky+.1*q.joker-.02,avenge:q=>.3*q.drive-.06,rematch:q=>.24*q.drive-(q.low>.4?.24:.02),merc:q=>q.merc?.5:.02-(q.issue==='merc'||q.issue==='bench'?.7:0),dawn:q=>.1+.14*q.joker-(q.issue==='early'?.5:0),opener:q=>.02+.16*q.team,closer:q=>.2*q.team+.06,
  beef:q=>.34+(q.temper==='meal'?.4:0)-.24*q.beef-(q.home?.1:0),six:q=>-.1+.24*q.drive-(q.dad?.55:q.home?.3:0)-.2*q.heat,boss:q=>.24+.2*q.joker-(q.x.big?.2:0),wife:q=>-.1+.72*q.faith+(q.home?.2:0),none:q=>-.12+.8*q.free-(q.nerve<0?.24:0),chant:q=>.1+.5*q.team-(q.drive<-.2?.34:0),hush:q=>-.14+.9*q.faith+(q.x.trust-50)*.008
}
const huddleStep=v=>{const s=HUDDLE_RULES.steps;return v>=s[0]?2:v>=s[1]?1:v>=s[2]?0:v>=s[3]?-1:-2}
const huddleFit=(q,kind,like)=>HUDDLE_FIT[like](q)*(HUDDLE_TWIST[kind]?.78:1)+(HUDDLE_TWIST[kind]?.(q)||0)+(q.merc?q.love.includes('praise')&&(like==='sure'||like==='cheer')?.25:q.hate==='joke'&&like==='joke'?-.6:q.love.includes('joke')&&like==='joke'?.35:-.12:0)

/* ---------- what may be said today ---------- */
// The first that fits is the one that matters most today. The one used last time steps back once.
const HUDDLE_WHEN=[['final',x=>x.final],['decider',x=>x.decider],['playoff',x=>x.po],['streakL',x=>x.run<=-3],['rout',x=>x.rout],['derby',x=>x.derby],['vote',x=>x.vote],['avenge',x=>x.worst<=-3],['hurt',x=>x.hurt>2],['opener',x=>x.opener],['closer',x=>x.closer],['strong',x=>x.strong],['streakW',x=>x.run>2],['rematch',x=>!!x.met&&x.met[0]<x.met[1]],['weak',x=>x.weak],['merc',x=>x.merc>0],['dawn',x=>x.hour<9]]
function huddleSpecial(c,x){if(onWorld(c))return null;const l=HUDDLE_WHEN.filter(([,f])=>f(x)).map(w=>w[0]);return l.length>1&&l[0]===c.huddles?.special&&!['final','decider','playoff'].includes(l[0])?l[1]:l[0]||null}
const huddleMemory=c=>c.huddles??={kinds:[],seen:{},beef:0,vs:{}}
// Every line but the last few of its kind, drawn once per match and the same however often the page is opened.
function huddleLine(c,kind,list,r){const seen=huddleMemory(c).seen[kind]||[],left=list.map((t,i)=>i).filter(i=>!seen.includes(i));return pickOne(left.length?left:list.map((t,i)=>i),r)}
function huddleChoices(c,x=huddleDay(c)){
  const r=seeded(c.id+'huddle'+huddleKey(c)),out=Object.entries(HUDDLE_LINES).map(([k,b])=>{const i=huddleLine(c,k,b.lines,r);return {k,name:b.name,i,line:b.lines[i],like:k}})
  if(onWorld(c)&&typeof worldHuddle==='function')out.push(...worldHuddle(c,r))
  const rare=!onWorld(c)&&r()<HUDDLE_RULES.rare?pickOne(Object.keys(HUDDLE_RARE),r):null,sp=rare?null:huddleSpecial(c,x)
  if(rare||sp){const k=rare||sp,b=(rare?HUDDLE_RARE:HUDDLE_SPECIAL)[k],list=k==='opener'&&c.season===1?b.first:b.lines,i=huddleLine(c,k,list,r);out.push({k,name:b.name,i,line:list[i],like:b.like,star:true,rare:!!rare,mute:!!b.mute})}
  return out
}
// The head coach has looked at them already.
function huddleAdvice(c,men,x=huddleDay(c)){
  const n=men.length||1,part=f=>men.filter(f).length/n,key=x.derby?'derby':x.big?'big':x.hurt>2?'hurt':part(q=>q.low>.42)>.35||men.reduce((a,q)=>a+q.spirit,0)/n<-.18?'low':x.strong?'strong':x.run>2?'streak':x.weak?'weak':x.leak?'leak':men.filter(q=>q.heat>1).length>1?'sour':men.reduce((a,q)=>a+q.spirit,0)/n>.14?'high':'any'
  const b=HUDDLE_ADVICE[key],r=seeded(c.id+'advice'+huddleKey(c));return {key,line:pickOne(b.lines,r),hint:b.hint}
}
function huddleAsides(c,men,x=huddleDay(c)){
  const r=seeded(c.id+'aside'+huddleKey(c)),n=x.big?(r()<.45?1:0):r()<.45?2:1,out=[],used=c.huddles?.seen.aside||[]
  for(const [t,f,i] of mix(HUDDLE_ASIDES.map((a,i)=>[a[0],a[1],i]),r)){if(out.length>=n)break;if(used.includes(i))continue;const who=mix(men,r).find(q=>q.n!==COACH&&!out.some(o=>o.n===q.n)&&(!f||f(q,x)));if(who)out.push({n:who.n,i,text:t.replace('{n}',who.n)})}
  return out
}
const huddleTeam=(c,team,x=huddleDay(c))=>team.map(p=>{const q=huddleMan(c,p,x);q.beef=c.huddles?.beef||0;return q})

/* ---------- saying it ---------- */
const huddleDone=c=>{const h=c.day?.huddle;return h&&h.at===huddleKey(c)?h:null}
// How many times running this kind has been used, counting today.
const huddleRow=(c,kind)=>{const l=c.huddles?.kinds||[];let n=1;while(l[l.length-n]===kind)n++;return n}
function huddleRemember(c,choices,men,x){
  const m=huddleMemory(c);for(const o of choices)m.seen[o.k]=[...(m.seen[o.k]||[]),o.i].slice(o.star?-1:-4)
  m.seen.aside=[...(m.seen.aside||[]),...huddleAsides(c,men,x).map(a=>a.i)].slice(-9);const s=choices.find(o=>o.star&&!o.rare);m.special=s?s.k:''
}
// One talk a match. A second call, a reload or a hurried double tap finds the first one and changes nothing.
function huddleSay(c,team,k,{by='boss',when='pre',random=Math.random}={}){
  const done=huddleDone(c);if(done)return done
  const x=huddleDay(c),men=huddleTeam(c,team,x),choices=huddleChoices(c,x),o=choices.find(q=>q.k===k)||choices[0],tag=o.rare?o.k:o.like,row=by==='boss'?huddleRow(c,tag):1,wear=HUDDLE_RULES.tired[Math.min(row,3)-1],luck=()=>(random()+random()-1)*HUDDLE_RULES.luck*1.5
  const heard=men.map(q=>{const v=huddleFit(q,o.k,o.like)+luck(),t=huddleStep(v),f=HUDDLE_FACES[t];const list=q.tense>.42&&f.tense?f.tense:t===-1&&q.cocky>.4&&o.like!=='stern'&&f.cocky?f.cocky:f.lines;return {n:q.n,t,v:+v.toFixed(2),w:pickOne(list,random),q}})
  const base=vibeOf(c).morale,gain=heard.length?heard.reduce((a,h)=>a+HUDDLE_RULES.mood[h.t]*(h.t>0?wear:1),0)/heard.length:0,after=Math.round(limit(base+gain,3,99)),mean=heard.reduce((a,h)=>a+h.t,0)/(heard.length||1),step=mean>1.05?2:mean>.32?1:mean>-.2?0:mean>-.75?-1:-2
  const h=c.day.huddle={at:huddleKey(c),tip:huddleAdvice(c,men,x).line,when,by,k:o.k,like:o.like,name:o.name,line:o.line,mute:!!o.mute,row,base,after,men:heard.map(({n,t,w})=>({n,t,w})),say:huddleAnswers(c,o,heard,row,random),end:pickOne(HUDDLE_ENDS[step],random),step}
  huddleRemember(c,choices,men,x)
  if(by==='boss'){const m=huddleMemory(c);m.kinds=[...m.kinds,tag].slice(-3);if(o.k==='beef')m.beef++}
  return h
}
// Leaving without a word costs nothing and is not counted as a repeat of anything.
function huddleSkip(c,team){const done=huddleDone(c);if(done)return done;const x=huddleDay(c),men=huddleTeam(c,team,x),h=c.day.huddle={at:huddleKey(c),skip:true,tip:huddleAdvice(c,men,x).line};huddleRemember(c,huddleChoices(c,x),men,x);return h}
// A match nobody is there to lead: the head coach says what he would have advised.
function huddleAuto(c,team,random=Math.random){if(huddleDone(c))return c.day.huddle;const x=huddleDay(c),men=huddleTeam(c,team,x);return huddleSay(c,team,pickOne(huddleAdvice(c,men,x).hint,random),{by:'coach',random})}
// One to three of them say something, the clearest faces first. What they say goes with how they took it.
function huddleAnswers(c,o,heard,row,random){
  const tone=t=>t>0?'good':t<0?'bad':'mid',book=HUDDLE_REPLIES[o.k]||HUDDLE_REPLIES[o.like],n=1+Math.floor(random()*3),out=[],used=new Set(),kinds=new Set()
  const list=mix(heard,random).filter(h=>h.n!==COACH).sort((a,b)=>Math.abs(b.v)+(b.q.joker>.3?.25:0)-Math.abs(a.v)-(a.q.joker>.3?.25:0))
  const order=[list[0],list.find(h=>h.t!==list[0]?.t),list.find(h=>h.q.merc&&random()<.5),...list.slice(1)].filter((h,i,l)=>h&&l.indexOf(h)===i)
  for(const h of order){
    if(out.length>=n)break;const k=tone(h.t),own=h.q.kinds.filter(f=>!HUDDLE_OWN_AT[f]||HUDDLE_OWN_AT[f].includes(o.like)).flatMap(f=>HUDDLE_OWN[f]?.[k]||[]),fits=l=>l.map(e=>Array.isArray(e)?e:[e]).filter(([t,f])=>(!f||f(h.q))&&!used.has(t)).map(e=>e[0])
    const from=h.q.merc?fits(HUDDLE_HIRED[k]):row>1&&!kinds.has('again')&&k!=='good'&&random()<.6?(kinds.add('again'),fits(HUDDLE_AGAIN)):own.length&&!o.mute&&random()<.3?fits(own):fits(book[k])
    if(!from.length)continue;const t=pickOne(from,random);used.add(t);out.push({n:h.n,t:h.t,x:t.replaceAll('{형}',h.q.young?'형':'감독님')})
  }
  return out
}

/* ---------- on the pitch ---------- */
// Hung on the men who heard it. Nothing is worked out twice: a match begun again reads the same page.
function huddleWear(c,team){
  const h=huddleDone(c);for(const p of team){p.pep=null;p.urge=null;const m=h&&!h.skip&&h.men.find(q=>q.n===p.name);if(!m||!m.t)continue
    const fx=HUDDLE_FX[h.like],set=m.t<0?fx.bad:fx,by=HUDDLE_RULES.effect[m.t]*(m.t>0?HUDDLE_RULES.tired[Math.min(h.row,3)-1]:1);p.pep={by,add:Object.fromEntries(set.skill.map(k=>[k,(p.engine?.[k]??11)*by])),urge:Object.fromEntries(set.urge.map(k=>[k,by]))};huddleFade(p,0)}
  return h
}
const huddleOver=p=>{p.pep=p.urge=p.steady=null;mixBoost(p)}
const huddleLeft=done=>done<=HUDDLE_RULES.full?1:done>=HUDDLE_RULES.gone?0:1-(done-HUDDLE_RULES.full)/(HUDDLE_RULES.gone-HUDDLE_RULES.full)
// done: how much of the match has gone, 0 to 1.
function huddleFade(p,done){
  if(!p.pep){if(p.urge)p.urge=null;return}
  const f=huddleLeft(done);if(!f){huddleOver(p);return}
  p.steady={};for(const k in p.pep.add)p.steady[k]=p.pep.add[k]*f;p.urge={};for(const k in p.pep.urge)p.urge[k]=p.pep.urge[k]*f;mixBoost(p)
}
// Old scores between two clubs, for the lines that speak of the last time.
function huddleNote(c,vs,score){const m=huddleMemory(c),v=m.vs[vs]??={worst:0};v.last=[...score];v.worst=score[0]>=score[1]+3?0:Math.min(v.worst,score[0]-score[1])}
ONSTEP.push((c,what)=>{if(what==='match'&&c.last)huddleNote(c,c.last.vs,c.last.score)})
