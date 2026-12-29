/* The group chat that never closes. Talk is made only when the game's own clock moves (a new match day, an answer, training, the final whistle, the
   end of a season), is kept with the career, and is never made twice. The words are in talkbook.js. Rules only, no page code. */
const ROOM_KEEP=360,ROOM_ZERO=Date.UTC(2026,0,1),DAY=1440
const minuteOf=(d,m=0)=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-ROOM_ZERO)/6e4)+m
const dayAt=t=>Math.floor(t/DAY),dateAt=t=>{const d=new Date(ROOM_ZERO+t*6e4);return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())}
const matchDayAt=c=>dayAt(minuteOf(dateOf(c)))
// Everybody on the club's list is in there, the two on leave and the manager as well.
const roomSize=c=>PLAYERS.length+1+(c.rookies||0),readersOf=()=>PLAYERS.length-RESTING.length

/* ---------- who writes how ---------- */
// Main and second habit. A few have their own (folks.js). For the others: how a man likes to be spoken to, how often he comes and how good he is all have a say; the rest is dealt per career.
const SUITS={joke:['mood','pun','hype','emoji'],meal:['feast','ride','cash'],praise:['stat','excuse','hype'],frank:['touchy','tactic','notice','gear'],listen:['essay','late','sunny']}
const STAFF_CHAT={이건희:['sunny','tactic'],이동현:['notice','stat'],이도원:['fire','gear'],김선엽:['cash','tactic']}
const chatterCache=new Map()
function chattersOf(c){
  if(chatterCache.get('id')===c.id)return chatterCache.get('all')
  const out={},most=Math.max(...MEMBERS.map(p=>p.days)),rank=[...MEMBERS].sort((a,b)=>b.ca-a.ca).map(p=>p.name),own=typeof FOLKS==='undefined'?{}:FOLKS,names=MEMBERS.map(p=>p.name).filter(n=>!STAFF_CHAT[n]&&!own[n]),kinds=Object.keys(CHATTERS).filter(k=>!CHATTERS[k].own),spare=Object.values(own).map(x=>x[1])
  const like=(n,k)=>seeded(c.id+n+k+'chat')()+(SUITS[temperOf(c,n)].includes(k)?.7:0)+(/flake|sleep/.test(k)?.8*(1-member(n).days/most):0)+(k==='ace'&&rank.indexOf(n)<8?.9:0)+(typeof CHAT_HABITS!=='undefined'&&CHAT_HABITS[n]?.includes(k)?2.4:0)
  // Every habit is in the room at least once, each with whoever suits it best.
  for(const k of mix(kinds.filter(k=>!Object.values(STAFF_CHAT).some(s=>s[0]===k)),seeded(c.id+'deal')).sort((a,b)=>spare.includes(a)-spare.includes(b))){const n=names.filter(n=>!out[n]).sort((a,b)=>like(b,k)-like(a,k))[0];if(n)out[n]=[k]}
  for(const n of names){const own=out[n]??=[[...kinds].sort((a,b)=>like(n,b)-like(n,a))[0]];own[1]=kinds.filter(k=>k!==own[0]&&!(/lurk|sleep|ace/.test(own[0])&&/hype|mood/.test(k))).sort((a,b)=>like(n,b)-like(n,a))[0]}
  for(const n in own)if(member(n)?.on)out[n]=own[n]
  if(typeof LATEFOLK!=='undefined')for(const n in LATEFOLK)if(member(n)?.on)out[n]=LATEFOLK[n]
  for(const n in STAFF_CHAT)if(member(n)?.on)out[n]=STAFF_CHAT[n]
  chatterCache.set('id',c.id).set('all',out);return out
}
const chatterOf=(c,n)=>chattersOf(c)[n]||['sleep','lurk']
// Three in ten write in the clipped way of the internet. The committee never does, and nobody does it to the manager.
function voiceOf(c,n){const r=seeded(c.id+n+'voice'),clip=r()<.3&&!STAFF_CHAT[n]&&chatterOf(c,n)[0]!=='busan';return {clip,tail:pickOne(['','','~','~','!','..','ㅎㅎ','^^'],r),say:typeof shareOf==='function'?shareOf(c,n):(CHATTERS[chatterOf(c,n)[0]].say*2+CHATTERS[chatterOf(c,n)[1]].say)/3}}
const clipped=t=>t.replace(/([가-힣])니다(?=[.!?~\s]|$)/g,(m,s)=>{const k=s.charCodeAt(0)-44032;return s==='습'?'음':k%28===17?String.fromCharCode(s.charCodeAt(0)-1):m}).replace(/(이에요|예요)(?=[?.!]|$)/g,'임').replace(/(네|데|까|나|거든|잖아|지만)요(?=[?.!]|$)/g,'$1').replace(/죠(?=[?.!]|$)/g,'지').replace(/([했었았겠됐갔왔봤줬]어)요(?=[?.!]|$)/g,'$1')
// way: 1 to an older man, -1 to a younger one (manners.js). Nobody is clipped with his elders.
function inVoice(c,n,text,r,way=0){
  if(!member(n))return text;if(typeof voiceIn==='function'&&voiceIn(n))return accent(n,text,r,way);if(n===COACH)return text
  const v=voiceOf(c,n);if(v.clip&&!way&&!/감독님|부장님|팀장님|"|손님/.test(text))text=clipped(text)
  return v.tail&&way<1&&text.length>5&&text.length<30&&/[가-힣]$/.test(text)&&r()<.2?text+(/^[ㄱ-ㅎ^]/.test(v.tail)?' ':'')+v.tail:text
}

/* ---------- the room itself ---------- */
// log: {i number, n name, x text, t minute, l not yet read when sent, e event, k kind (s system, d deleted, n notice, p poll), q reactions, r quoted, v poll}
function roomOf(c){
  if(c.gc)return c.gc
  c.gc={v:1,seq:0,ev:0,now:0,read:0,log:[],held:[],used:{},cnt:{},tags:[],mem:{men:{},vs:{},k:0},year:{s:c.season,n:0,by:{},best:[]},sum:[],files:[],open:null,pin:null,arc:null,arcs:[],later:[],dm:{},sent:{},key:''}
  c.gc.fresh=roomBegin(c)||undefined;return c.gc
}
// A new manager is let in some days before his first match. A career from before the chat was kept starts here, with last match's talk if there is one.
function roomBegin(c){
  const g=c.gc,fresh=c.season===1&&!c.results?.length&&c.phase==='event'&&!c.cupTally,md=matchDayAt(c)
  if(fresh){g.now=(md-6)*DAY+19*60;g.since=g.now;const r=seeded(c.id+'hello');putTalk(c,castTalk(c,{id:'intro',say:INTRO},roomFacts(c,'mid',g.now,r),r),g.now,(md-6)*DAY+22*60,r);g.now=(md-6)*DAY+22*60}
  else{g.now=(md-(c.phase==='result'?0:7))*DAY+9*60;g.since=minuteOf(new Date(yearOf(1),0,4));sysTalk(c,'여기서부터 대화가 저장됩니다.',g.now)}
  if(c.last&&c.phase!=='end')g.mem.came=[...c.day.come]
  if(fresh||c.phase==='end')return fresh;if(c.phase==='result')roomMatch(c);else roomDay(c)
}
const feudingWith=(c,a,b)=>c.issues.some(i=>i.who.length>1&&i.who.includes(a)&&i.who.includes(b))
const lastTalk=c=>roomOf(c).log.at(-1)
const roomUnread=c=>{const g=roomOf(c);let n=0;for(let i=g.log.length-1;i>=0&&g.log[i].i>g.read;i--)if(g.log[i].k!=='s'&&!g.log[i].me)n++;return n}
function readRoom(c,i){const g=roomOf(c);if(i>g.read){g.read=i;return true}return false}
// How many have not read it yet. The number falls as the game's clock runs; one or two hold out for a day.
function unreadLeft(c,m){const el=roomOf(c).now-m.t;return m.k==='s'||m.k==='d'?0:el>2*DAY?0:Math.max(el>DAY?1:Math.min(2,m.l||0),Math.round((m.l||0)*Math.exp(-el/260)))}

/* ---------- what there is to talk about ---------- */
function roomFacts(c,slot,t,r){
  const g=c.gc,l=c.last,end=c.phase==='end',day=c.day||{come:[],out:[]},f={slot,r,t,res:l?.result||'',run:c.run||0,month:dateAt(t).getMonth(),cnt:g.mem.k,hn:readersOf(c),rm:roomSize(c),cat:g.mem.cat||'고양이',me:c.name,days:dayAt(t)-dayAt(g.since)+1,cash:Math.max(0,Math.round(c.money)).toLocaleString('ko-KR')}
  const h=Math.floor(t/60)%24;f.hh=(h<12?'오전 ':'오후 ')+(h%12||12);f.rn=f.run
  f.pool=(slot==='after'||slot==='match'?g.mem.came||day.come:slot==='train0'||slot==='train1'||slot==='day'?day.come:MEMBERS.map(p=>p.name)).filter(n=>member(n)?.on);if(f.pool.length<6)f.pool=MEMBERS.map(p=>p.name)
  if(l){f.gap=l.score[0]-l.score[1];f.lg=l.score.join(' : ');f.lv=clubOf(l.vs).short;f.goals=l.score[0];f.red=l.cards?.r[0];if(l.mom?.side===0&&member(l.mom.name)&&l.mom.name!==COACH){f.mom=l.mom.name;f.momMark=l.mom.mark}
    const hero=(l.mercs||[]).find(x=>x.g);if(hero)f.hero=mercOf(hero.id);if(l.foe?.g)f.foe=mercOf(l.foe.id);const s=typeof supperKey==='function'&&supperKey(c);if(s&&s!=='home'){f.supper=[placeName(c,s),l.party?.bill||placeCost(c,s)];f.sang=l.party?.song}}
  if(end){const v=c.verdict;f.verdict=v?.kind;f.pl=v?.place;const a=(c.awards||[]).filter(a=>a.who!==COACH);if(a.length){const x=pickOne(a,r);f.award={z:x.who,aw:x.name}};return f}
  f.feud=c.issues.find(i=>i.who.length>1&&!i.vow&&!heardToday(c,i));f.gripe=c.issues.find(i=>i.who.length<2&&!i.vow&&!heardToday(c,i)&&i.who[0]!==COACH)
  if(c.phase==='result')return f
  const vs=rivalOf(c),w=weatherOf(c),gr=groundOf(c);f.nv=clubOf(vs).short;f.met=g.mem.vs[vs];f.rain=w.rain;f.sky=w.text;f.temp=w.temp;f.inside=gr.inside;f.hour=hourOf(c);f.hh2=f.hour>12?f.hour-12:f.hour;f.cup=!!c.cupDay&&!c.cupDay.pre;f.big=bigNight(c);f.close=!c.cupDay&&!c.po&&c.round>=c.days.length-2&&placeOf(c)<4
  f.cn=day.come.length;f.cn1=f.cn;f.away=day.out.filter(o=>!o.hurt&&o.name!==COACH).map(o=>o.name);f.tired=day.come.filter(n=>fitOf(c,n)<72).length
  const why=day.out.filter(o=>!o.hurt&&!o.why.includes('"')&&o.name!==COACH);if(why.length){const o=pickOne(why,r);f.excuse={z:o.name,why:o.why}}
  // The numbers below cost some work, so they are only made for the hours that ask for them.
  if(slot==='three'||slot==='eve'||slot==='mid'||slot==='day'){const s=scoutOf(c,vs);f.edge=s.edge;f.scout={st:s.strong[0].name,wk:s.weak[0].name,ks:s.key.name}
    if(!c.cupDay&&!c.po&&c.results.length>2){const rows=table(c),pl=1+rows.findIndex(x=>x.id===US);if(pl>1)f.table={pl,pts:rows[pl-1].pts,up:rows[0].pts-rows[pl-1].pts};else f.top=rows[0].pts}
    f.sitter=mix(day.come.filter(n=>n!==COACH&&(c.att[n]||0)>2&&(c.stats[n]?.n||0)/(c.att[n]||1)<.4&&!inTrouble(c,n)&&!c.promise[n]),r)[0]
    const drop=day.come.length>11?mix(day.come.filter(n=>!STAFF_CHAT[n]&&n!==c.event?.a&&n!==c.event?.b&&!tipsyNames(c).includes(n)&&day.come.filter(x=>member(x).pos===member(n).pos).length>3),r)[0]:null;if(drop){f.canDrop=drop;f.cn1=f.cn-1}}
  f.hired=(h=>h&&mercOf(h.id))(hiresOf(c).find(x=>x.state==='here'));f.foeNow=foeMerc(c)
  f.drill=c.gc.drill?.on===c.gc.key?c.gc.drill.id:'';f.load=c.load;f.outing=day.outing||'';const up=(day.trained||'').match(/\. ([가-힣]{2,4})(?:,| 선수가 눈에)/);if(up&&member(up[1])&&up[1]!==COACH)f.up=up[1]
  return f
}
const recallOne=(c,f,test,any)=>mix(MEMBERS.map(p=>p.name).filter(n=>n!==COACH&&(any||f.pool.includes(n))&&c.gc.mem.men[n]&&test(c.gc.mem.men[n],n)),f.r)[0]||null

/* ---------- turning a script into messages ---------- */
const ROLE=/^(\*|me|[abdezyxKLDS]) /,OUTSIDER=/^([^\s:]{2,8}): /
const partsOf=t=>t.split(' / ').map(s=>{let m=s.match(ROLE);if(m)return [m[1],s.slice(m[0].length)];m=s.match(OUTSIDER);return m?['?'+m[1],s.slice(m[0].length)]:['a',s]})
const rolesIn=texts=>{const out=new Set();for(const t of texts){for(const [k] of partsOf(t))if(/^[abdezyx]$/.test(k))out.add(k);for(const m of t.matchAll(/\{([abdezyx])\}/g))out.add(m[1])}return [...out]}
// Everything a decision may still say later has to be cast now, so the same people answer.
function textsOf(p){const out=[],walk=x=>{if(typeof x==='string'){if(ROLE.test(x)||OUTSIDER.test(x)||x.includes('{'))out.push(x)}else if(Array.isArray(x))x.forEach(walk);else if(x&&typeof x==='object')for(const k of ['ok','no','later'])if(x[k])walk(x[k])};walk(p);return out}
function castTalk(c,e,f,r,given={},vars={}){
  const g=c.gc,was=g.used[e.id]?.[1],v=was===undefined?Math.floor(r()*e.say.length):(was+1)%e.say.length,line=e.say[v],picks=typeof e.pick==='function'?e.pick(c):e.pick
  const extra=picks?[...textsOf(picks),...(e.quiet?[e.quiet]:[])]:[],need=rolesIn([line,...extra]),cast={...given},busy=new Set([COACH,...Object.values(given)])
  for(const t of [line,...extra])for(const [k] of partsOf(t))if('LDS'.includes(k))busy.add({L:'이동현',D:'이도원',S:'김선엽'}[k])
  const recent=new Set(g.log.slice(-14).map(m=>m.n))
  for(const k of need){
    if(cast[k])continue;const habit=e.by?.[k]
    let pool=f.pool.filter(n=>!busy.has(n)&&!(Object.values(cast).some(x=>feudingWith(c,x,n))));if(pool.length<2)pool=MEMBERS.map(p=>p.name).filter(n=>!busy.has(n))
    if(habit){const own=pool.filter(n=>chatterOf(c,n)[0]===habit),half=pool.filter(n=>chatterOf(c,n)[1]===habit);pool=own.length?own:half;if(!pool.length)return null}
    const w=n=>(habit?1:voiceOf(c,n).say)*(STAFF_CHAT[n]?.6:1)*(recent.has(n)?.45:1)*(inTrouble(c,n)?.5:1)*(.2+r());cast[k]=pool.map(n=>[n,w(n)]).sort((a,b)=>b[1]-a[1])[0]?.[0];if(!cast[k])return null;busy.add(cast[k])
  }
  return {e,v,line,cast,vars:{...plainFacts(f),...vars},picks}
}
const plainFacts=f=>Object.fromEntries(['lg','lv','nv','sky','cn','cn1','hn','rm','hh','hh2','hour','rn','cat','me','days','cash','pl'].filter(k=>f[k]!==undefined).map(k=>[k,f[k]]))
const fillIn2=(t,cast,vars)=>t.replace(/\{(\w+)\}/g,(m,k)=>cast[k]??vars[k]??m)
const nameOf=(k,cast)=>k==='K'?COACH:k==='L'?'이동현':k==='D'?'이도원':k==='S'?'김선엽':k[0]==='?'?k.slice(1):cast[k]
// ^del, ^gap and the like. A smile such as ^_^ is part of what was written.
const FLAG=/ \^(?![_^~0\[])(\S+)/g
// Writes the lines into a list with times from t0 on, never later than `most`.
function linesOf(c,text,cast,vars,t0,most,r,key,boss){
  const g=c.gc,out=[],parts=partsOf(text),who=parts.map(([k,s])=>k==='*'||s.includes(' ^del')?'':k==='me'?'me':nameOf(k,cast)),st={said:0};most=Math.max(most,t0);let t=t0,first=null,at=-1
  for(let [k,s] of parts){
    at++
    const flags=[...s.matchAll(FLAG)].map(m=>fillIn2(m[1],cast,vars));s=fillIn2(s.replace(FLAG,'').replace(/\{(\w)!\}/g,(m,k)=>shoutName(cast[k])),cast,vars)
    if(out.length)t+=flags.includes('gap')?45+Math.floor(r()*110):out.at(-1).n===nameOf(k,cast)&&!out.at(-1).k||r()<.55?0:1+Math.floor(r()*3)
    const m={i:0,n:k==='*'||k==='me'?'':nameOf(k,cast),x:s,t:Math.min(t,most),l:12+Math.floor(r()*15),e:key}
    if(k==='*'){m.k='s';delete m.l}if(k==='me')m.me=1
    if(flags.includes('del')){m.k='d';delete m.l}if(flags.includes('re')&&first)m.r={n:first.n,x:first.x.slice(0,40)}
    const q=flags.find(x=>/\d$/.test(x));if(q)m.q=[[q.replace(/\d+$/,''),+q.match(/\d+$/)[0]]]
    if(/^[abdezyxLDS]$/.test(k)&&!m.k&&!flags.includes('raw')){
      const prev=who.slice(0,at).findLast(n=>n&&n!==m.n),next=who.slice(at+1).find(n=>n&&n!==m.n),[x,way]=mind(m.n,m.x,{prev,next,boss:boss||prev==='me'||!prev&&next==='me'},r,st);m.x=/[LDS]/.test(k)&&typeof voiceIn!=='function'?x:inVoice(c,m.n,x,r,way)}
    else if(k==='K'&&!flags.includes('raw')&&typeof voiceIn==='function')m.x=accent(COACH,m.x,r)
    if(!first&&!m.k)first=m;out.push(m)
    if(/^[abdezyxLDS]$/.test(k)&&!m.k&&!m.r&&!m.q&&typeof inPieces==='function'){const cut=inPieces(m.n,m.x,r);if(cut.length>1){m.x=cut[0];for(const x of cut.slice(1))out.push({...m,x})}}
  }
  return out
}
const QUIPS2={w:['🔥','👍','ㅋㅋ'],l:['ㅠㅠ','🫂','👍'],sad:['ㅠㅠ','❤️'],any:['ㅋㅋ','👍','😂','ㅋㅋㅋ']},liveliness=c=>(c.run<=-3?.45:c.run<=-2?.65:c.run<0?.85:c.run>1?1.3:c.run>0?1.15:1)
// Others chime in, each in his own way. Fewer do while the team is losing, and nobody answers someone he has fallen out with.
function chimeIn(c,f,tone,cast,t,most,r,key,after){
  const g=c.gc,out=[],live=liveliness(c),n=(r()<.62*live?1:0)+(r()<.3*live?1:0),busy=new Set([COACH,...Object.values(cast)])
  for(let i=0;i<n;i++){
    const who=f.pool.filter(x=>!busy.has(x)&&!Object.values(cast).some(y=>feudingWith(c,x,y))).map(x=>[x,voiceOf(c,x).say*(typeof voiceIn==='function'&&voiceIn(x)?voiceIn(x).reactionChance*1.4*(voiceIn(x).replyWeights[after]??1):1)*(inTrouble(c,x)?.4:1)*(.2+r())]).sort((a,b)=>b[1]-a[1])[0]?.[0];if(!who)break;busy.add(who)
    if(typeof voiceIn==='function'&&voiceIn(who)&&r()<.78){t+=1+Math.floor(r()*6);out.push({i:0,n:who,x:reactionOf(who,{w:r()<.5?'joy':'laugh',l:'sad',sad:'sad',plan:'ok',food:r()<.5?'joy':'ok'}[tone]||(r()<.72?'laugh':'what'),r),t:Math.min(t,most),l:12+Math.floor(r()*15),e:key});continue}
    const type=chatterOf(c,who)[r()<.72?0:1],re=CHATTERS[type].re,line=mix(re[tone]||re.any,r).find(x=>!g.tags.includes(tagOf(x)))||null;if(!line)continue
    g.tags=[...g.tags,tagOf(line)].slice(-70);t+=1+Math.floor(r()*6);const [x,way]=mind(who,line,{prev:after},r);out.push({i:0,n:who,x:inVoice(c,who,x,r,way),t:Math.min(t,most),l:12+Math.floor(r()*15),e:key})
  }
  return out
}
function addTalk(c,list){
  const g=c.gc
  for(const m of list){
    m.i=++g.seq;if(m.me)g.read=Math.max(g.read,m.i);g.log.push(m)
    if(m.k==='s'||m.k==='d')continue
    g.year.n++;if(m.n&&m.k!=='n'&&m.k!=='p'){g.year.by[m.n]=(g.year.by[m.n]||0)+1;g.cnt[m.n]=(g.cnt[m.n]||0)+1}
    const likes=(m.q||[]).reduce((a,q)=>a+q[1],0);if(likes>11&&m.n)g.year.best=[...g.year.best,[m.n,m.x,likes]].sort((a,b)=>b[2]-a[2]).slice(0,3)
  }
  if(g.log.length>ROOM_KEEP+60)g.log=g.log.slice(-ROOM_KEEP)
}
const sysTalk=(c,x,t)=>addTalk(c,[{i:0,n:'',x,t,k:'s',e:'sys'}])
// One subject from its first word to the last thumb. Returns the messages; hold keeps them back for later.
function putTalk(c,talk,t0,most,r,hold){
  if(!talk)return null
  const g=c.gc,{e,cast,vars}=talk,key=e.id+'-'+(++g.ev),t=Math.max(t0,g.now+1),list=linesOf(c,talk.line,cast,vars,t,most,r,key);most=Math.max(most,list.at(-1).t)
  if(e.re)list.push(...chimeIn(c,talk.f||{pool:MEMBERS.map(p=>p.name)},e.re,cast,list.at(-1).t,most,r,key,list.findLast(m=>m.n&&!m.k)?.n))
  const live=liveliness(c);for(const m of list)if(!m.k&&!m.q&&r()<.13*live)m.q=[[pickOne(QUIPS2[e.re]||QUIPS2.any,r),2+Math.floor(r()*8)]]
  g.used[e.id]=[g.ev,talk.v,c.season];if(e.mem)e.mem(c,cast,vars);if(e.done)e.done(c,vars)
  if(hold)g.held.push(...list);else{addTalk(c,list);g.now=Math.max(g.now,list.at(-1).t)}
  return {key,list,talk}
}

/* ---------- choosing a subject ---------- */
const KINDS={daily:50,match:25,squad:15,call:10}
function rested(c,e){const u=c.gc.used[e.id];if(!u)return true;if(e.once&&u[2]===c.season)return false;return c.gc.ev-u[0]>=(e.rest?e.rest*7:e.k==='call'?18:46)}
// Said on the day of the match, so nothing about tomorrow's match, yesterday's or the office.
const NOT_TODAY=/내일|모레|어제|그제|점심|퇴근|출근|회사|오늘 밤|주무|일찍 자|잘 자|월요일/
const fitsToday=(f,talk)=>!f.today||!talk||!NOT_TODAY.test(talk.line)&&!(Array.isArray(talk.picks)&&NOT_TODAY.test(JSON.stringify(talk.picks)))
function tryTalk(c,e,f,r){
  if(!rested(c,e)||c.cupDay?.pre&&PRE_HUSH.test(JSON.stringify([e.say,e.pick])))return null;let got=true;if(e.if){got=e.if(c,f);if(!got)return null}
  const given={},vars={};if(e.cast){const x=e.cast(c,f);if(!x)return null;Object.assign(given,x)}if(got&&typeof got==='object')for(const k in got)(/^[zyx]$/.test(k)?given:vars)[k]=got[k]
  // Who the story is about must not be called up twice, and never the coach, who speaks for himself.
  if(Object.values(given).includes(COACH))return null
  const talk=castTalk(c,e,f,r,given,vars);if(!fitsToday(f,talk))return null;if(talk)talk.f=f;return talk
}
function pickTalk(c,slot,t,r,{call=false,only,today}={}){
  const f=Object.assign(roomFacts(c,slot,t,r),{today}),here=e=>!e.at||e.at.split(' ').includes(slot)||call&&slot==='eve'&&/after|mid|three/.test(e.at)
  if(only)return (e=>e&&tryTalk(c,e,f,r))(BOOK.find(e=>e.id===only))
  if(call){for(const e of mix(BOOK.filter(e=>e.k==='call'&&here(e)),r).sort((a,b)=>/feud|gripe/.test(b.id)-/feud|gripe/.test(a.id)&&r()<.7?1:0)){const x=tryTalk(c,e,f,r);if(x)return x}return null}
  // What was promised or what has just come true goes first; then, now and then, something somebody remembers.
  if(/after|mid|three|eve/.test(slot)){const mem=RECALLS.filter(e=>e.at?here(e):slot!=='eve');for(const e of mem.filter(e=>e.must)){const x=tryTalk(c,e,f,r);if(x)return x}
    if(r()<.4)for(const e of mix(BOOK.filter(e=>e.hot&&here(e)),r)){const x=tryTalk(c,e,f,r);if(x)return x}
    if(r()<.2)for(const e of mix(mem,r)){const x=tryTalk(c,{...e,rest:3},f,r);if(x)return x}}
  if(typeof flowTalk==='function'&&r()<.68){const x=flowTalk(c,slot,f,r);if(x&&fitsToday(f,x)&&!(today&&x.e.hour))return x}
  const kinds=Object.keys(KINDS).filter(k=>k!=='call');for(let i=0;i<6;i++){
    let at=r()*kinds.reduce((a,k)=>a+KINDS[k],0);const k=kinds.find(k=>(at-=KINDS[k])<0)||'daily'
    for(const e of mix(BOOK.filter(e=>e.k===k&&here(e)),r).slice(0,40)){const x=tryTalk(c,e,f,r);if(x)return x}
  }
  return null
}

/* ---------- the clock ---------- */
const roomKey=(c,what)=>c.season+'-'+c.round+(c.po?'po':dayTag(c))+what
const HOURS={after:[8*60,21*60],mid:[8*60+30,22*60+30],three:[10*60,22*60],eve:[9*60,17*60],dawn:[90,230]}
// Talk held back for its hour comes out now; if the evening before ran long, it moves up behind it.
function moveOnTo(c,t){const g=c.gc,due=g.held.filter(m=>m.t<=t);let at=g.now;if(due.length){g.held=g.held.filter(m=>m.t>t);for(const m of due)at=m.t=Math.max(m.t,at);addTalk(c,due)}g.now=Math.max(at,t)}
const inHours=(day,k,r)=>{const [a,b]=HOURS[k];return day*DAY+a+Math.floor(r()*(b-a))}
const roomLuck=(c,what)=>seeded(c.id+'room'+roomKey(c,what)+c.gc.ev)
/* The room is for match days. In between it stays quiet unless something has happened: a rout, a red card, a run of wins or defeats, a derby or a match that decides
   something, too few men, a quarrel. One subject after a match, one before the next, and one question to the manager at the very most. ['flow', ...] are subjects of voices.js. */
const turning=n=>Math.abs(n)>2&&Math.abs(n)%2===1
const ISSUES={
  after:(c,f)=>[f.gap>3&&['flow','W'],f.gap<-3&&['flow','L'],f.gap<-3&&'ceiling',f.red&&'sorryred',c.last?.foes?.post&&'mPosted',c.last?.foes?.k==='rough'&&'mShin',turning(f.run)&&f.run>0&&['flow','up'],turning(f.run)&&f.run>0&&'kleague',turning(f.run)&&f.run<0&&['flow','down'],turning(f.run)&&f.run<0&&'suspects'],
  eve:(c,f)=>[f.big&&'bigone',f.nv&&isDerby(c,rivalOf(c))&&'mDerby',f.close&&'groups',f.cn<=10&&['flow','few'],f.cn<=10&&'toofew'],
  ask:(c,f)=>[f.feud&&'feud',f.gripe&&'gripe',turning(f.run)&&f.run<0&&'crisis',turning(f.run)&&f.run>0&&'treat',c.trust<40&&'backtalk'],
}
function issueTalk(c,when,t,r){
  const f=roomFacts(c,when==='after'?'after':'eve',t,r)
  for(const x of ISSUES[when](c,f).filter(Boolean)){
    const talk=Array.isArray(x)?typeof flowTalk==='function'&&flowTalk(c,when,f,r,x[1]):(e=>e&&tryTalk(c,e,f,r))(BOOK.find(e=>e.id===x));if(talk)return talk}
  return null
}
// From the last match to the evening before the next one.
function roomDay(c){
  const g=roomOf(c),r=roomLuck(c,'day'),eve=matchDayAt(c)-1;let now=Math.max(g.now+5,eve*DAY+18*60);g.key=roomKey(c,'');closeOpen(c,r);trimRoom(c);if(g.held.length)moveOnTo(c,Math.min(now-60,Math.max(...g.held.map(m=>m.t))))
  // The invitation goes up before the last thing of the day, so that a question to the manager is always the newest thing there.
  const t=Math.min(inHours(eve,'eve',r),now-90),talk=issueTalk(c,'eve',t,r);if(talk)putTalk(c,talk,t,now-40,r)
  callUp(c,Math.min(eve*DAY+17*60,now-30),r);now=Math.max(now,g.now+15)
  if(!g.open){const ask=issueTalk(c,'ask',now-12,r);if(ask)ask2(c,putTalk(c,ask,now-12,now,r))}
  g.now=Math.max(g.now,now);trimRoom(c)
}
// 이동현's notice of the match, kept at the top until it is played.
function callUp(c,t,r){
  const g=c.gc,w=weatherOf(c),x=dayText(dateOf(c))+' '+hourText(hourOf(c))+', '+groundOf(c).name+'. '+clubOf(rivalOf(c)).name+'전. 현재 '+c.day.come.length+'명 참석'
  const m={i:0,n:'이동현',x,t:Math.max(g.now+1,t),l:20,e:'pin-'+(++g.ev),k:'n'};if(r()<.5)m.q=[['👍',3+Math.floor(r()*12)]];addTalk(c,[m]);g.now=m.t;g.pin={i:m.i,x,n:'이동현'}
}
// What the manager has answered in his office is talked over on the way to the match.
function roomEvent(c,act){const g=roomOf(c);g.acted=[act,roomKey(c,'')];g.now=Math.max(g.now+4,(matchDayAt(c)-1)*DAY+19*60+30)}
function actedTalk(c,t,r){
  const g=c.gc,[act,key]=g.acted||[];g.acted=undefined;if(key!==roomKey(c,'')||!ACTED[act])return null
  const e={id:'act-'+act,say:ACTED[act]},f=roomFacts(c,'day',t,r),given={},{a,b,x}=c.event||{},need=rolesIn(e.say)
  if(a&&a!==COACH)given.z=a;if(b&&b!==COACH)given.y=b;if(x)given.x=x
  if(['z','y','x'].some(k=>need.includes(k)&&!given[k])||given.z&&given.y&&feudingWith(c,given.z,given.y))return null
  for(const k of ['z','y','x'])if(!need.includes(k))delete given[k];const talk=castTalk(c,e,f,r,given);if(talk)talk.f=f;return talk
}
// The day of the match, up to the minute people stand on the pitch. Whoever took them out the evening before hears about that first.
function roomReady(c){
  const g=roomOf(c),r=roomLuck(c,'ready'),md=matchDayAt(c),kick=md*DAY+hourOf(c)*60,now=Math.max(g.now+4,kick-35);g.key=roomKey(c,'');if(g.drill)g.drill.on=g.key
  // Matches two days apart: what was kept for the evening comes out before the night is over.
  if(g.held.length)moveOnTo(c,Math.min(now-150,Math.max(...g.held.map(m=>m.t))))
  const put=(talk,t,most)=>{if(!talk)return null;g.now=Math.max(g.now,Math.min(t,now)-1);return putTalk(c,talk,t,most,r)},night=(md-1)*DAY+20*60+20+Math.floor(r()*40)
  if(c.day.outing==='scrim'&&c.scrim?.last){
    // The coffee first, then whoever went home with the bibs.
    const l=c.scrim.last,ids=[l.gold&&r()<.6?'oGold':'oScrim',l.wash===THEBOSS?l.late.length?'bibsBoss':'bibsNone':l.wash==='이도원'?'bibsSelf':l.hit&&r()<.7?'bibsSeer':l.netted&&r()<.5?'bibsNet':'bibsWash'];let t=night
    for(const id of ids){if(put(pickTalk(c,'train1',t,r,{only:id})||pickTalk(c,'train1',t,r,{only:id[0]==='o'?'oScrim':'bibsWash'}),t,Math.min((md-1)*DAY+23*60+50,now)))t=g.now+18+Math.floor(r()*40)}
  }else if(c.day.outing){const e=BOOK.find(e=>e.at==='train1'&&e.id==='o'+c.day.outing[0].toUpperCase()+c.day.outing.slice(1));if(e)put(pickTalk(c,'train1',night,r,{only:e.id}),night,Math.min((md-1)*DAY+23*60+50,now))}
  laterTalk(c,md,now-30,r)
  // One subject for the way there: the running story, what the manager decided, or something of the day.
  const story=nextPart(c,r);if(story)return putPart(c,story,now-14,now,r),g.now=Math.max(g.now,now),trimRoom(c)
  if(r()<.9){const t=Math.max(md*DAY+6*60,kick-130+Math.floor(r()*50)),call=!g.open&&r()<.3,slot=pickOne(['day','day','day','day','day','mid','mid','mid','mid','three','eve','train1'],r),talk=r()<.35&&actedTalk(c,t,r)||call&&pickTalk(c,'day',t,r,{call})||pickTalk(c,slot,t,r,{today:slot!=='day'})||pickTalk(c,'day',t,r),p=put(talk,t,now);if(p&&talk.picks)ask2(c,p)}
  g.now=Math.max(g.now,now);trimRoom(c)
}
// The final whistle. What was said is the same as on the result page; here it is only put with the rest, once.
function roomMatch(c,squad){
  const g=roomOf(c),key='m-'+roomKey(c,''),r=seeded(c.id+key);if(g.key===key)return;closeOpen(c,r);g.key=key
  const base=matchDayAt(c)*DAY,list=chatOf(c);if(squad)noteMatch(c,squad)
  addTalk(c,list.map(m=>({i:0,n:m.name,x:m.text,t:base+(m.m??hourOf(c)*60+110),l:m.left,e:key,...(m.quip?{q:[m.quip]}:{})})))
  g.now=Math.max(g.now,base+(list.at(-1)?.m??0)+3);g.mem.on=base;g.pin=null
  // If it was more than just another match, they are still at it the next day.
  const t=base+DAY+8*60+Math.floor(r()*11*60),talk=issueTalk(c,'after',t,r);if(talk)putTalk(c,talk,t,dayAt(t)*DAY+DAY-10,r,true)
  trimRoom(c)
}
function roomSupper(c){
  const g=roomOf(c),base=matchDayAt(c)*DAY,all=chatOf(c).filter(m=>m.late),n=g.supped?.[0]===g.key?g.supped[1]:0,list=all.slice(n);if(!list.length)return;g.supped=[g.key,all.length]
  addTalk(c,list.map(m=>({i:0,n:m.name,x:m.text,t:base+(m.m??hourOf(c)*60+190),l:m.left,e:g.key})));g.now=Math.max(g.now,base+list.at(-1).m+3)
}
function roomEnd(c){
  const g=roomOf(c),r=roomLuck(c,'end');closeOpen(c,r);// Champions of the first division have a plane to catch before the year is out, so the season is talked over at once.
  const abroad=c.verdict?.kind==='champion'&&c.verdict.league===2&&!!c.world?.owed,day=abroad?dayAt(g.now)+2:Math.max(dayAt(g.now)+3,minuteOf(new Date(yearOf(c.season),11,27))/DAY|0);moveOnTo(c,day*DAY-5)
  const now=day*DAY+20*60,kinds=['eAwards',{up:'eUp',champion:'eChamp',down:'eDown',stay:'eStay'}[c.verdict?.kind],...mix(['eEssay','eDues'],r).slice(0,1),'eVote'].filter(Boolean)
  kinds.forEach((id,i)=>{const t=day*DAY+12*60+i*95+Math.floor(r()*40),e=BOOK.find(x=>x.id===id),f=roomFacts(c,'end',t,r),own=typeof flowTalk==='function'&&{eUp:'promo',eChamp:'champ',eDown:'releg',eStay:'stay',eVote:'vote'}[id],talk=own&&r()<.7&&flowTalk(c,'end',f,r,own)||tryTalk(c,e,f,r);if(talk){g.now=Math.max(g.now,t-1);putTalk(c,talk,t,now,r)}})
  g.now=now;g.pin=null;trimRoom(c)
}
const AFTERVOTE={won:['* 투표 결과, 감독님이 1년 더 함께합니다. / a 축하드립니다!! / b 저 한 표 보탰습니다 / d 저도요 / a 표가 이상하게 많네요 ^🎉18'],lost:['* 투표 결과, 감독님의 임기가 끝났습니다. / a ... / b 감독님 이 방은 안 나가셔도 됩니다 / K 하체는 계속해라 / d 다음 주에 선수로 나오세요 ^😭17']}
function roomVote(c){
  const g=roomOf(c),won=!!c.term?.won,r=roomLuck(c,'vote'),f=roomFacts(c,'mid',g.now+60,r),talk=castTalk(c,{id:won?'voteWon':'voteLost',say:AFTERVOTE[won?'won':'lost']},f,r);if(talk){talk.f=f;putTalk(c,talk,g.now+60,g.now+180,r)};if(won&&typeof flowTalk==='function'){const x=flowTalk(c,'end',f,r,'won');if(x)putTalk(c,x,g.now+20,g.now+150,r)}g.now+=180
}
// A new name on the shirt is talked about the same hour.
function roomSponsor(c,id){const g=roomOf(c),r=seeded(c.id+'sp'+id+c.season);if(roomBusy(c))return;const t=pickTalk(c,'mid',g.now+2,r,{only:id==='butcher'?'sDad':'sSign'});if(t)putTalk(c,t,g.now+1,g.now+25,r)}
const roomPeace=(c,i)=>{const g=roomOf(c);if(i.who.length>1)g.mem.peace={who:i.who,k:g.mem.k}}
ONSTEP.push((c,what,x)=>{
  if(!c.gc){const g=roomOf(c);if(!(g.fresh&&what==='day'))return}
  // Abroad the room has other things to talk about (worldtalk.js).
  if(onWorld(c)||what==='home'){if(typeof worldRoom==='function')worldRoom(c,what);return}
  ({day:roomDay,ready:roomReady,supper:roomSupper,end:roomEnd,term:roomVote})[what]?.(c);if(what==='event')roomEvent(c,x);if(what==='sponsor')roomSponsor(c,x);if(what==='match')roomMatch(c,x);if(what==='peace')roomPeace(c,x);if(what==='drill')roomOf(c).drill={id:x}})

/* ---------- what is remembered ----------
   A few numbers per man and per club, brought up to date after every match. Nothing is looked up in old messages. */
function noteMatch(c,squad){
  const g=c.gc,m=g.mem,l=c.last,k=++m.k,scored={};for(const x of l.goals)if(x.side===0)scored[x.name]=(scored[x.name]||0)+1
  m.came=[...c.day.come];l.squad8=squad.filter(p=>(p.minutes||0)>0&&member(p.name)&&hasMark(p)).map(p=>[p.name,+matchMark(p).toFixed(1)])
  for(const p of MEMBERS){
    const n=p.name,q=m.men[n]??={dry:0,hot:0,miss:0,back:0},here=c.day.come.includes(n),out=c.day.out.find(o=>o.name===n)
    if(here){q.back=q.miss;q.miss=0}else if(!out?.hurt){q.miss++;q.back=0}
    if(!((squad.find(s=>s.name===n)?.minutes||0)>0))continue
    if(scored[n]){q.g={n:scored[n],vs:l.vs,s:c.season,k};q.dry=0;q.hot++}else{q.dry++;q.hot=0}
  }
  const score=l.score.join(' : '),gap=l.score[0]-l.score[1];m.vs[l.vs]={g:score,r:l.result,s:c.season,k}
  if(gap>2&&(!m.best||m.best.s!==c.season||gap>m.best.d))m.best={vs:l.vs,g:score,d:gap,s:c.season,k};if(gap<-2&&(!m.worst||m.worst.s!==c.season||gap<m.worst.d))m.worst={vs:l.vs,g:score,d:gap,s:c.season,k}
  const h=(l.mercs||[]).find(x=>x.g);if(h)m.hired={id:h.id,k}
}

/* ---------- when the manager is asked ---------- */
// The question stays open until the match. ref tells where its script is, so an old save finds the words again.
function ask2(c,put,story){if(!put?.talk.picks)return;const {e,cast,vars}=put.talk;c.gc.open={id:e.id,story:story?.id,part:story?.part,cast,vars,key:put.key,t:put.list.at(-1).t,i:put.list[0].i,picks:typeof e.pick==='function'?put.talk.picks:null};if(e.pre)roomEffect(c,e.pre,cast,vars)}
function openTalk(c){const o=roomOf(c).open;if(!o)return null;const e=o.story?STORIES.find(s=>s.id===o.story)?.eps[o.part]:BOOK.find(x=>x.id===o.id),picks=o.picks||(typeof e?.pick==='function'?null:e?.pick);if(!e||!picks)return null;return {o,e,picks}}
const answersOf=c=>{const q=openTalk(c);return q?q.picks.map(p=>fillIn2(p[0],q.o.cast,q.o.vars)):[]}
const sayMine=(c,x,r)=>{const g=c.gc,last=g.log.at(-1),q=g.open&&last&&last.e!==g.open.key?g.log.find(m=>m.i===g.open.i):null,m={i:0,n:'',me:1,x,t:g.now+=1,l:14+Math.floor(r()*12),e:'me-'+(++g.ev)};if(q&&!q.k)m.r={n:q.n,x:q.x.slice(0,40)};addTalk(c,[m]);return m}
// Returns the messages that followed, for the page to play. The numbers behind it stay out of sight.
function answerTalk(c,n,rnd=Math.random){
  const g=roomOf(c),q=openTalk(c);if(!q||!q.picks[n])return null
  const {o,e}=q,[text,after,fx]=q.picks[n],mine=fillIn2(text,o.cast,o.vars),r=rnd,from=g.seq,silent=/^\(/.test(mine)
  if(silent)sysTalk(c,'감독님이 읽었습니다.',g.now+=1);else sayMine(c,mine,r)
  const way=fx?.way?counsel(c,o.vars.issue??0,fx.way,rnd):null;g.open=null
  const say=(t,extra)=>{if(!t)return;const list=linesOf(c,t,o.cast,o.vars,g.now+1,g.now+240,r,o.key,true);addTalk(c,list);g.now=Math.max(g.now,list.at(-1).t)}
  say(after)
  if(way)say(way.ok?(way.vow?'z 약속하신 겁니다. 캡처했습니다 / a 저도 했습니다':pickOne(o.cast.y?HEALED:EASED,r)):pickOne(o.cast.y?UNHEALED:UNEASED,r))
  else if(fx){if(fx.p){const [t,x]=r()<fx.p?fx.ok:fx.no;say(t);roomEffect(c,x,o.cast,o.vars)}else roomEffect(c,fx,o.cast,o.vars)}
  g.replied=(g.replied||0)+1;if(o.story)markPart(c,n);medals(c);return g.log.filter(m=>m.i>from)
}
const HEALED=['z 방금 {y} 님이랑 얘기했습니다 / y 별일 아니었습니다 / z 네. 별일 아니었어요 / a 👏','y {z} 님, 제가 먼저 말씀드렸어야 했는데요 / z 저도요 / a 훈훈하네요. 어색하고요'],UNHEALED=['z 얘기는 했는데 할 말이 없어서 끊었습니다 / y 저도요 / a 아직이네요','y 저는 할 말 다 했습니다 / z 저도 다 했습니다 / a 서로 안 들으신 것 같은데요']
const EASED=['z 네. 풀렸습니다. 사실 별거 아니었어요 / a 별거 아닌 분이 제일 무서웠습니다','z 감사합니다 감독님 / a 표정 보이는 것 같아요. 웃고 계시죠?'],UNEASED=['z 알겠습니다. / a 마침표 찍으셨다','z 네 / a "네"가 이렇게 차가울 수 있구나']
// Time went by without a word from the manager. Once in a while somebody takes it to heart.
function closeOpen(c,r){
  const g=c.gc,q=openTalk(c);if(!g.open)return;const o=g.open;g.open=null;if(!q)return
  if(q.e.quiet){const t=Math.max(g.now+30,o.t+40),list=linesOf(c,q.e.quiet,o.cast,o.vars,t,t+30,r,o.key);addTalk(c,list);g.now=list.at(-1).t}
  if(q.e.miss)roomEffect(c,q.e.miss,o.cast,o.vars);if(o.story)markPart(c,-1)
  const n=o.cast.z||o.cast.a;if(n&&!/feud|gripe/.test(o.id||'')&&c.phase!=='end'){cheer(c,n,-.05);if(r()<.15)raise(c,'call',[n],r)}
}
/* 효과: mood 오늘 분위기, all 전원 사기, who {역할: 개인 사기}, trust 신임, money 만 원, know 전술 이해도, sharp 감각, fit 체력, hype 관중 관심,
   promise 출전 약속, back 불참 취소, gone 갑자기 불참, duo 단짝, call 용병 연락 한 번 더, learn 개인 성장, vow 연승 공약, cat 고양이 이름, later [언제, 대사, 효과] */
function roomEffect(c,x,cast,vars){
  if(!x)return;const g=c.gc,d=c.day,on=['event','train','ready'].includes(c.phase),each=(o,v)=>(d?.come||[]).forEach(n=>o[n]=Math.round(limit((o===c.fit?fitOf(c,n):sharpOf(c,n))+v,o===c.fit?30:20,100)))
  const id=k=>({K:COACH,L:'이동현',D:'이도원',S:'김선엽'})[k]||cast[k]
  if(x.mood&&d&&on)d.mood+=x.mood;if(x.away&&d&&on)d.away=(d.away||0)+x.away;if(x.all)MEMBERS.forEach(p=>cheer(c,p.name,x.all));for(const k in x.who||{})if(member(id(k))?.on)cheer(c,id(k),x.who[k])
  if(x.trust)c.trust=limit(c.trust+x.trust,0,100);if(x.money)enter(c,x.money>0?'단톡방 수입':'단톡방 지출',x.money);if(x.know)c.know=c.know.map((v,i)=>i===c.plan.style?Math.min(100,v+x.know):v);if(x.hype)c.hype=limit(c.hype+x.hype,0,100)
  if(x.sharp)each(c.sharp,x.sharp);if(x.fit)each(c.fit,x.fit);if(x.learn)learn(c,cast[x.learn],'dec',.25);if(x.promise)c.promise[cast[x.promise]]=true;if(x.cat)g.mem.cat=x.cat
  if(x.duo){const [a,b]=x.duo.split(' ').map(k=>cast[k]);if(madeDuos(c)<4&&!feudingWith(c,a,b)&&!c.duos.some(p=>p.includes(a)&&p.includes(b)))c.duos.push([a,b])}
  if(x.vow)g.mem.treat={k:x.vow,goal:vars.goal};if(x.call&&d)d.calls=Math.max(-1,(d.calls||0)-1)
  if(x.gone&&on){const n=cast[x.gone];if(d.come.includes(n)){d.come=d.come.filter(m=>m!==n);d.out.unshift({name:n,why:x.why});if(d.tipsy)d.tipsy.who=d.tipsy.who.filter(m=>m!==n)}}
  if(x.back&&on){const n=cast[x.back];if(d.out.some(o=>o.name===n)){d.out=d.out.filter(o=>o.name!==n);d.come.push(n);d.cond[n]??=2}}
  if(x.later)g.later.push({k:g.mem.k+1,at:x.later[0],x:x.later[1],fx:x.later[2],cast,vars})
}
// What an earlier answer led to comes up again some weeks later.
function laterTalk(c,eve,now,r){
  const g=c.gc,q=g.later.find(x=>x.k<=g.mem.k);if(!q||g.mem.k-q.k<1&&r()<.4)return;g.later=g.later.filter(x=>x!==q)
  const t=Math.max(g.now+2,Math.min(eve*DAY+10*60+Math.floor(r()*300),now-60)),list=linesOf(c,q.x,q.cast,{...q.vars,...plainFacts(roomFacts(c,'mid',t,r))},t,now-40,r,'later-'+(++g.ev));addTalk(c,list);g.now=list.at(-1).t;roomEffect(c,q.fx,q.cast,q.vars)
}
// Quarrels and grievances are settled by the rules of the dressing room; only the words are the chat's.
const FEUD_WAYS={both:'둘 다 나랑 잠깐 통화하자.',rice:'둘이 국밥부터 먹고 와라. 내가 낸다.',coach:'건희 코치한테 맡긴다.',pair:'둘이 다음 훈련 같은 조다.',wash:'이번 주 조끼는 둘이 같이 빤다.'}
const GRIPE_WAYS={listen:'이따 전화 줘. 끝까지 들을게.',frank:'이유가 있다. 솔직하게 말해 줄게.',joke:'이 정도면 불만 국가대표다. 인정한다.',praise:'너 없으면 이 팀 안 돌아간다. 진심이다.',meal:'오늘 저녁 비워 둬라. 내가 산다.',vow:'알았다. 다음엔 꼭 지킬게. 약속한다.',desk:'운영진한테 바로 부탁해 둘게.',wait:'하루만 더 지켜보자.'}
const waysAsPicks=(c,i,words)=>[...waysOf(c,i).filter(w=>words[w.k]&&!(w.cost>Math.max(0,c.money))).slice(0,3).map(w=>[words[w.k],'',{way:w.k}]),['(조용히 지켜본다)','a 감독님 지켜보고 계시네요 / b 읽음 표시가 묵직합니다',{}]]
const feudPicks=c=>waysAsPicks(c,c.issues.find(i=>i.who.length>1&&!i.vow&&!heardToday(c,i)),FEUD_WAYS),gripePicks=c=>waysAsPicks(c,c.issues.find(i=>i.who.length<2&&!i.vow&&!heardToday(c,i)&&i.who[0]!==COACH),GRIPE_WAYS)

/* ---------- stories in parts ---------- */
function nextPart(c,r){
  const g=c.gc;let a=g.arc
  if(!a){if(g.rest>0){g.rest--;return null}if(g.mem.k<1||r()>.5)return null
    let list=STORIES.filter(s=>!g.arcs.includes(s.id)&&(!s.only||s.only(c)));if(!list.length){g.arcs=[];list=STORIES.filter(s=>s.id!=='cat'&&(!s.only||s.only(c)))}
    const s=pickOne(list,r);a=g.arc={id:s.id,part:0,cast:{},flag:-1}}
  const s=STORIES.find(x=>x.id===a.id);if(!s){g.arc=null;return null}
  const ep=s.eps[a.part];if(ep.pick&&g.open)return null;return {s,ep,a}
}
function putPart(c,{s,ep,a},t,now,r){
  const g=c.gc,f=roomFacts(c,'three',t,r);let given=Object.fromEntries((ep.keep||'').split(' ').filter(k=>k&&a.cast[k]).map(k=>[k,a.cast[k]])),vars={}
  if(ep.if&&!Object.keys(given).length){const got=ep.if(c,f);if(!got){if(!a.part)g.arc=null;return}if(typeof got==='object')for(const k in got)(/^[zyx]$/.test(k)?given:vars)[k]=got[k]}
  const e={id:'story-'+s.id+a.part,say:ep.alt?.[a.flag]?[ep.alt[a.flag]]:ep.say,pick:ep.pick,quiet:ep.quiet,miss:ep.miss},talk=castTalk(c,e,f,r,given,vars);if(!talk)return
  if(!ep.pick)t=Math.max(g.now+2,now-150-Math.floor(r()*200));const p=putTalk(c,talk,t,now,r);if(ep.fx)roomEffect(c,ep.fx,talk.cast,talk.vars);a.cast={...a.cast,...talk.cast};a.k=g.mem.k
  if(ep.pick){ask2(c,p);Object.assign(g.open,{story:s.id,part:a.part})}else markPart(c)
}
function markPart(c,flag){
  const g=c.gc,a=g.arc;if(!a)return;const s=STORIES.find(x=>x.id===a.id);if(flag!==undefined)a.flag=flag;a.part++
  if(a.part<s.eps.length)return
  g.files=[...g.files,{id:s.id,s:c.season,end:s.end(a.flag)}];g.arcs.push(s.id);g.arc=null;g.rest=1;medals(c)
}
// What the head of the chat shows about the running story: its name, how far it is, and the question left open.
function storyNow(c){const a=roomOf(c).arc,s=a&&a.part&&STORIES.find(x=>x.id===a.id);return s?{name:s.name,part:a.part,of:s.eps.length,tease:s.eps[a.part-1].tease||''}:null}

/* ---------- the manager writes himself ---------- */
const roomBusy=c=>!['event','train','ready','result'].includes(c.phase)||c.over
const onceKey=(c,k)=>k+roomKey(c,c.phase==='result'?'r':'')
function replyWith(c,e,vars={},given={}){
  const g=c.gc,r=Math.random,f=roomFacts(c,'mid',g.now+2,r),talk=castTalk(c,e,f,r,given,vars);if(!talk)return
  const list=linesOf(c,talk.line,talk.cast,talk.vars,g.now+1,g.now+240,r,e.id+'-'+(++g.ev),true);g.used[e.id]=[g.ev,talk.v,c.season];addTalk(c,list);g.now=Math.max(g.now,list.at(-1).t)
}
const noticesNow=c=>NOTICES.filter(n=>n.on.split(' ').includes(c.phase))
function sendNotice(c,k){
  const g=roomOf(c),n=noticesNow(c).find(x=>x.k===k);if(!n||roomBusy(c)||g.sent.notice===onceKey(c,'n'))return false;g.sent.notice=onceKey(c,'n')
  const m=sayMine(c,n.x,Math.random);m.k='n';g.pin={i:m.i,x:n.x,n:''};replyWith(c,{id:'notice-'+k,say:n.say});roomEffect(c,n.fx,{},{});return true
}
// Votes are counted from what the game knows: who is coming, and who played well.
const pollsNow=c=>[['rsvp','다음 경기 참석 투표',['event','train'].includes(c.phase)],['mom','지난 경기 팬 투표',!!c.last&&(c.phase==='result'||c.phase==='event')&&(c.last.squad8||[]).length>3],['menu','뒤풀이 메뉴 투표',c.phase!=='ready']].filter(x=>x[2])
function sendPoll(c,k){
  const g=roomOf(c),r=Math.random;if(roomBusy(c)||!pollsNow(c).some(p=>p[0]===k)||g.sent[k]===onceKey(c,k))return false;g.sent[k]=onceKey(c,k);let v,e,vars={},given={}
  if(k==='rsvp'){
    const roll=rollOf(c);let late=null;if(roll.maybe.length&&c.day.come.length<16&&r()<.45){late=pickOne(roll.maybe,r).name;roomEffect(c,{back:'z'},{z:late},{})}
    v={t:'다음 경기, 오시나요?',o:[['참석',c.day.come.length],['미정',roll.maybe.length-(late?1:0)],['불참',roll.no.length]]};if(late)given.z=late
    e={id:'poll-rsvp',say:late?['z 미정이었는데 갑니다 / a 투표가 사람을 바꾸네요 / L 명단 고쳤습니다','z 저 참석으로 바꿨습니다 / a 이유가 뭐예요 / z 투표창이 저를 쳐다봐서요']:['a 참석 / b 참석 / d 미정이요 / L 미정은 마음이 불편하실 때 누르는 겁니다','a 투표했습니다 / b 저는 투표만 했습니다 / a 오시긴 하는 거죠?']}
  }else if(k==='mom'){
    const l=c.last.squad8.map(([n,m])=>[n,Math.max(1,Math.round((m-5)**2*(.7+r()*.6)))]).sort((a,b)=>b[1]-a[1]).slice(0,4);v={t:clubOf(c.last.vs).short+'전, 우리끼리 뽑는 최고의 선수',o:l};given.z=l[0][0];cheer(c,l[0][0],.08)
    e={id:'poll-mom',say:l[0][0]===COACH?['K 고맙다. 하체 덕분이다 / a 소감도 하체네요']:['z 감사합니다. 저도 저를 찍었습니다 / a 그래서 한 표 많았구나','a {z} 님 축하드려요 / z 표 주신 분들 오늘 꿈에 나가겠습니다 / b 안 오셔도 됩니다']};if(l[0][0]===COACH)given={}
  }else{
    const o=mix(['국밥','삼겹살','치킨','중국집','분식'],r).slice(0,4),n=o.map(()=>1+Math.floor(r()*9)),l=o.map((x,i)=>[x,n[i]]).sort((a,b)=>b[1]-a[1]);if(l[0][1]===l[1][1])l[0][1]++;v={t:'다음 뒤풀이, 뭐 먹을까요?',o:l};vars.mn=l[0][0];if(c.day&&c.phase!=='result')c.day.mood+=.03
    e={id:'poll-menu',say:['a {mn} 확정이네요 / b 저는 다른 거 찍었는데요 / d 먹다 보면 좋아집니다','a {mn}! / b {mn}! / K 단백질만 있으면 된다']}
  }
  const m=sayMine(c,v.t,r);m.k='p';m.v=v;replyWith(c,e,vars,given);return true
}
const WORDS2={praise:'매주 나와 주는 것만으로 고맙다.',scold:'솔직히 요즘 아쉽다. 한 발 더 뛰자.',goal:'우리 목표는 {goal}이다. 잊지 말자.'}
function sendWord(c,id){const g=roomOf(c);if(roomBusy(c)||speechWait(c))return false;const back2=speech(c,id);if(!back2)return false;sayMine(c,WORDS2[id].replace('{goal}',goalText(c)),Math.random);replyWith(c,{id:'word-'+id,say:CHEERS_BACK[id]});medals(c);return true}
// 개인톡: the same quiet word as on the player's page, once a round.
function sendDm(c,n,kind){
  const g=roomOf(c);if(roomBusy(c)||!talk(c,n,kind))return false;const back2=pickOne(DM_BACK[kind==='promise'?'promise':'cheer'][temperOf(c,n)]),at=g.now
  g.dm[n]=[...(g.dm[n]||[]),[1,kind==='promise'?'다음 경기에 꼭 넣을게. 준비해라.':'요즘 어때? 잘하고 있다. 힘내라.',at],[0,back2,at+3]].slice(-8);const keys=Object.keys(g.dm);if(keys.length>14)delete g.dm[keys[0]];return true
}
// A thumb from the manager. Small, but they notice: once a round for each of them.
function thumb(c,i,emoji){
  const g=roomOf(c),m=g.log.find(x=>x.i===i);if(!m||m.k||m.me)return false;const q=m.q=(m.q||[]).map(x=>[...x]),drop=m.my,cut=q.find(x=>x[0]===drop)
  if(cut&&--cut[1]<1)q.splice(q.indexOf(cut),1);if(drop===emoji)delete m.my;else{m.my=emoji;const has=q.find(x=>x[0]===emoji);if(has)has[1]++;else q.push([emoji,1])}
  if(!q.length)delete m.q;if(m.my&&member(m.n)&&c.phase!=='end'&&g.sent['t'+m.n]!==g.key){g.sent['t'+m.n]=g.key;cheer(c,m.n,.03)}return true
}

/* ---------- keeping it small ---------- */
// Old talk is let go. What stays of a season is a few lines: how much was said, by whom, and the best of it.
function trimRoom(c){
  const g=c.gc;if(g.year.s!==c.season){const top=Object.entries(g.year.by).sort((a,b)=>b[1]-a[1]);if(g.year.n)g.sum=[{s:g.year.s,n:g.year.n,top:top.slice(0,3),best:g.year.best},...g.sum].slice(0,12);g.year={s:c.season,n:0,by:{},best:[]}}
  const ids=Object.keys(g.used);if(ids.length>260)for(const k of ids)if(g.ev-g.used[k][0]>400)delete g.used[k]
  g.later=g.later.slice(-6);for(const k in g.sent)if(k[0]==='t'&&g.sent[k]!==g.key)delete g.sent[k]
}
MEDALS.push(['case1','사건 파일 1호','단톡방 연재 사건을 끝까지 본다',c=>(c.gc?.files||[]).length>0],['case5','단톡방 탐정','연재 사건을 다섯 개 끝낸다',c=>(c.gc?.files||[]).length>4],['reply20','답장하는 감독','단톡방에서 스무 번 답장한다',c=>(c.gc?.replied||0)>=20])
