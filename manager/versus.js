/* 대결: two managers, two devices, one match. Rules only, no page code.
   Neither device sends the other a picture. Both play the very same match from the same seed (det.js) and tell each other only what their manager has decided, and from which tick on it counts.
   What each side says is always its whole present state, so a message that gets lost does no harm: the next one says it all again. */
// The match between two managers, while there is one (versusview.js).
let vs=null
const VS={lag:60,size:8,turn:20,ver:1,half:40,out:30,ready:150,gap:400,load:1700}
// lag: how many ticks ahead an order is given. No device plays further than the other's last word plus this, so an order can never come too late.
const vsClean=t=>String(t??'').replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,6)
// How long a text is on the way. One message holds 4 KB at most, and a Korean letter takes three.
// What a manager types: one short line.
const VS_TALK=60,vsLine=t=>String(t??'').replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,VS_TALK)
// The last three lines are said again and again with everything else, so one that gets lost arrives with the next. Returns what is new, given the number last read.
const vsNews=(list,seen)=>(Array.isArray(list)?list.slice(-3):[]).filter(m=>Array.isArray(m)&&Number.isInteger(m[0])&&m[0]>seen&&m[0]<1e6&&typeof m[1]==='string').map(m=>[m[0],vsLine(m[1])]).filter(m=>m[1]).sort((a,b)=>a[0]-b[0])
const vsBytes=v=>{let n=0;for(const c of JSON.stringify(v)??'')n+=c<'\u0080'?1:c<'\u0800'?2:c.length>1?4:3;return n}
const vsCode=(r=Math.random)=>{let s='';while(s.length<4)s+='23456789'[Math.floor(r()*8)];return s}
/* ---------- in step ---------- */
function newStep(side){
  const L={side,t:0,m:0,got:0,mine:[],yours:[],peer:0,seen:0,phase:0,ready:null,was:null,theirs:null,gate:-1,gone:-1,sums:{},his:{},odd:0}
  return Object.assign(L,{
    // May the tick after n be played?
    may:n=>n<=L.peer+VS.lag,
    // My manager decides something at tick n.
    order(n,c){const o=[++L.m,n+VS.lag+1,c];L.mine.push({o});return o},
    // Everything that counts from this tick on, my side and theirs, in one order on both devices.
    due(n){
      const l=[...L.mine.filter(x=>x.o[1]===n&&!x.done).map(x=>[side,x]),...L.yours.filter(x=>x.o[1]===n&&!x.done).map(x=>[1-side,x])].sort((a,b)=>a[0]-b[0]||a[1].o[0]-b[1].o[0])
      l.forEach(([,x])=>x.done=true);return l.map(([s,x])=>[s,x.o[2]])
    },
    // What I have to say: how far I am, what I have decided and you may not have heard yet, how far I have heard you, and whether I am ready to go on.
    // If it is too much at once, the later orders wait for the next time, and I claim to be no further than where the first of them was given.
    say(){
      const q=[];let t=L.t,size=0;for(const {o} of L.mine){if(o[0]<=L.seen)continue;const n=vsBytes(o);if(q.length&&size+n>VS.load){t=Math.min(t,o[1]-VS.lag-1);break}q.push(o);size+=n}
      return {t,a:L.got,q,r:L.ready?.n>L.gone&&(L.peer>L.gate||!L.was)?L.ready:L.peer>L.gate?null:L.was&&L.ready?.n!==L.gone?L.was:L.ready,h:L.sum||null}
    },
    hear(d){
      if(!d||typeof d.t!=='number')return;for(const o of Array.isArray(d.q)?d.q:[])if(Array.isArray(o)&&o[0]===L.got+1){L.got=o[0];L.yours.push({o})}
      // His word on how far he is counts only once all he decided before it has arrived.
      if(!(d.q||[]).some(o=>o[0]>L.got))L.peer=Math.max(L.peer,d.t)
      L.seen=Math.max(L.seen,d.a|0);L.mine=L.mine.filter(x=>!x.done||x.o[0]>L.seen);L.yours=L.yours.filter(x=>!x.done)
      if(d.r&&(!L.theirs||d.r.n>L.theirs.n))L.theirs=d.r
      if(Array.isArray(d.h)){L.his[d.h[0]]=d.h[1];L.match(d.h[0])}
    },
    // The match stands still at the same tick on both devices until both managers are ready. What they then hand in replaces everything still on its way.
    stop(){L.phase++;L.was=L.ready||L.was;L.ready=null},
    hand(paper){L.ready={n:L.phase,m:L.m,...paper}},
    both:()=>L.ready?.n===L.phase&&L.theirs?.n===L.phase,
    go(){
      const [me,you]=[L.ready,L.theirs];L.gate=L.t;L.gone=L.phase;L.mine=L.mine.filter(x=>x.o[0]>me.m);L.yours=L.yours.filter(x=>x.o[0]>you.m);L.got=Math.max(L.got,you.m)
      return side?[you,me]:[me,you]
    },
    // Now and then both add up where everybody stands. If the sums ever differ, the two are no longer watching the same match.
    count(n,v){L.sums[n]=v;L.sum=[n,v];L.match(n);for(const l of [L.sums,L.his])delete l[n-8*VS.gap]},
    match(n){if(!L.odd&&L.sums[n]!==undefined&&L.his[n]!==undefined&&L.sums[n]!==L.his[n])L.odd=n}
  })
}
const vsSum=e=>{let h=7;for(const p of e.all)h=(Math.imul(h,31)+Math.floor(p.x*1e6)+Math.imul(Math.floor(p.z*1e6),17)+Math.floor(p.info.energy*1e4))|0;return (Math.imul(h,31)+Math.floor(e.ball.x*1e6)+e.stats[0].goals*7919+e.stats[1].goals*104729)|0}
/* ---------- picking sides ---------- */
// One, then two each: whoever chooses second gets two in a row. Everything follows from the two lists and the toss.
const vsFirst=seed=>sameDice(seed+'toss')()<.5?0:1,vsTurn=(first,i)=>first^[0,1,1,0][i%4]
function vsDraft(first,lists,size=VS.size){
  const got=[[],[]];let i=0;for(;i<2*size;i++){const s=vsTurn(first,i),id=lists[s][got[s].length];if(id===undefined||got.flat().includes(id))break;got[s].push(id)}
  return {got,i,side:i<2*size?vsTurn(first,i):-1,done:i>=2*size,again:i<2*size&&i>0&&vsTurn(first,i)===vsTurn(first,i-1)}
}
// What a side still lacks, then the best man for it. Five have to stand on the pitch, and nobody wants four forwards at the back.
const VS_WANT={수비:3,미드:3,공격:2}
function vsBest(pool,mine){
  const n={수비:0,미드:0,공격:0};mine.forEach(p=>n[p.pos]++)
  return [...pool].sort((a,b)=>(n[a.pos]>=VS_WANT[a.pos])-(n[b.pos]>=VS_WANT[b.pos])||b.ca-a.ca||a.id-b.id)[0]
}
function vsDeal(men,first){const got=[[],[]];for(let i=0;i<2*VS.size;i++){const s=vsTurn(first,i);got[s].push(vsBest(men.filter(p=>!got.flat().includes(p)),got[s]))}return got.map(l=>l.map(p=>p.id))}
/* ---------- plans on the way ---------- */
// Only the shape in use travels, and later only what has changed.
const vsPack=p=>({shape:p.shape,style:p.style,pattern:p.pattern,defence:p.defence||'man',orders:p.orders||{},men:p.men||{},posts:{[p.shape]:p.posts?.[p.shape]||{}}})
const vsDiff=(was,now)=>{const d={};for(const k in now)if(JSON.stringify(was[k])!==JSON.stringify(now[k]))d[k]=now[k];return Object.keys(d).length?d:null}
const vsPlain=v=>JSON.parse(JSON.stringify(v))
