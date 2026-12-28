/* The line between two devices. A room holds whoever has the page open right now; each says what is true for him, and hears what is true for the others. Nothing is kept anywhere.
   In Claude it is the page's own room, on the public site a channel of our Supabase project, and on a developer's machine two tabs talk to each other. */
// Where the public site calls. The key is the public one, made to stand in a page: it opens the channels and nothing else. No table, no name, no save ever goes there.
const LIVE_AT={url:'https://oxfulfkyexixpqwymcwl.supabase.co',key:'sb_publishable_ktuf9FaBpztLrvz1A3Nrew_bjbgNQ2f'}
const liveAt=()=>window.wireTest?.line||(LIVE_AT.url&&/(^|\.)github\.io$/.test(location.hostname)?LIVE_AT:null)
async function openWire(){
  if(liveAt())return liveWire(liveAt())
  if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&typeof BroadcastChannel==='function')return tabWire()
  const room=window.claude?.use?await window.claude.use('room').catch(()=>null):null;if(!room)return null
  const others=l=>l.filter(p=>!p.sameTab&&p.kind!=='agent').map(p=>({id:p.peer,d:p.presence})),line=r=>({look:()=>others(r.peers()),set:o=>r.presence(o).catch(e=>console.warn('wire',e?.code||e)),hear:(f,bad)=>r.onPeers(c=>f(others(c.peers)),e=>bad?.(e.code))})
  return {...line(room),on:()=>room.connected(),async join(code){const r=await room.join('jfc-'+code);return {...line(r),on:()=>r.connected(),leave:()=>r.leave().catch(()=>{})}}}
}
// Two tabs of one browser. slow and drop make the line as bad as a test wants it.
function tabWire(){
  const id=Math.random().toString(36).slice(2,10),make=name=>{
    const ch=new BroadcastChannel('jfc-'+name),all=new Map();let mine={},f=null;const send=m=>{const t=window.wireTest||{};if(Math.random()<(t.drop||0)||t.cut)return;const s=JSON.stringify(m);if(s.length>3900)console.error('wire: too long',s.length);window.wireSent=(window.wireSent||0)+1;setTimeout(()=>{try{ch.postMessage(s)}catch{}},(t.slow||0)*(.6+.8*Math.random()))}
    const look=()=>[...all].map(([id,x])=>({id,d:x.d})),tell=()=>f?.(look());ch.onmessage=e=>{const m=JSON.parse(e.data);if(m.bye)all.delete(m.id);else{const o=all.get(m.id);if(o&&o.n>m.n)return;all.set(m.id,{d:m.d,n:m.n,at:Date.now()})}tell()}
    let n=0;const beat=setInterval(()=>{send({id,d:mine,n:++n});let gone=0;for(const [k,x] of all)if(Date.now()-x.at>5000){all.delete(k);gone=1}if(gone)tell()},900)
    return {look,set(o){for(const k in o)if(o[k]===null)delete mine[k];else mine[k]=o[k];send({id,d:mine,n:++n})},hear(g){f=g;send({id,d:mine,n:++n});setTimeout(tell)},on:()=>true,leave(){send({id,bye:1});clearInterval(beat);f=null}}
  }
  return {...make('hall'),join:async code=>make(code)}
}
// Supabase Realtime, spoken directly: one socket, a channel for the hall and one for the room, plain broadcasts. (Its own list of who is there allows five changes in half a minute, so everybody here says himself that he is still there.)
const LIVE={least:200,room:1000,hall:4000,late:9000,asleep:75000,pulse:25000}
function liveWire({url,key},Socket=globalThis.WebSocket){
  const id=Math.random().toString(36).slice(2,12),rooms=new Map();let ws=null,ref=0,open=false,tries=0,timer=0,pulse=0,asked=0
  const push=(topic,event,payload,join)=>{if(ws?.readyState!==1)return 0;ws.send(JSON.stringify({topic,event,payload,ref:String(++ref),...(join?{join_ref:join}:{})}));return ref}
  const dial=()=>{
    clearTimeout(timer);if(!rooms.size||ws&&ws.readyState<2)return;const s=ws=new Socket(url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(key)+'&vsn=1.0.0')
    const slow=setTimeout(()=>{if(s.readyState===0)drop()},9000)
    s.onopen=()=>{if(s!==ws)return;clearTimeout(slow);open=true;asked=0;clearInterval(pulse);pulse=setInterval(()=>{if(asked)return drop();asked=push('phoenix','heartbeat',{})},LIVE.pulse);for(const r of rooms.values())r.enter()}
    s.onmessage=e=>{if(s!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.topic==='phoenix'){asked=0;return}rooms.get(m.topic)?.take(m)}
    s.onclose=s.onerror=()=>{clearTimeout(slow);if(s===ws)drop()}
  }
  // The socket is gone: everybody knocks again, a little later each time.
  const drop=()=>{const s=ws;ws=null;open=false;clearInterval(pulse);if(s){s.onclose=s.onerror=s.onmessage=s.onopen=null;try{s.close()}catch{}}for(const r of rooms.values())r.off();clearTimeout(timer);if(rooms.size)timer=setTimeout(dial,Math.min(8000,400*2**tries++))}
  const make=(name,often)=>new Promise((yes,no)=>{
    const topic='realtime:jfc-'+name,all=new Map();let mine={},f=null,joined=false,ask='',n=0,last=0,wait=0,done=false,again=0
    const now=()=>Date.now(),look=()=>[...all].map(([id,x])=>({id,d:x.d})),tell=()=>f?.(look())
    const cast=body=>push(topic,'broadcast',{type:'broadcast',event:'s',payload:body},ask),say=()=>{clearTimeout(wait);wait=0;if(!joined)return;last=now();cast({id,n:++n,d:mine})},soon=()=>{if(!wait)wait=setTimeout(say,Math.max(0,last+LIVE.least-now()))}
    const beat=setInterval(()=>{let gone=0;for(const [k,x] of all)if(now()-x.at>(x.d.away?LIVE.asleep:LIVE.late)){all.delete(k);gone=1}if(gone)tell();if(joined&&Object.keys(mine).length&&now()-last>=often)say()},500)
    const close=()=>{clearInterval(beat);clearTimeout(wait);clearTimeout(again);clearTimeout(give);f=null;joined=false;rooms.delete(topic)}
    const give=setTimeout(()=>{if(!done){done=true;close();if(!rooms.size)drop();no(Error('timeout'))}},12000)
    rooms.set(topic,{off(){joined=false},
      enter(){clearTimeout(again);ask=String(ref+1);push(topic,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}},ask)},
      take(m){
        if(m.event==='phx_reply'&&m.ref===ask){if(m.payload?.status!=='ok'){again=setTimeout(this.enter,3000);return}
          joined=true;tries=0;cast({id,hi:1});if(Object.keys(mine).length)say();if(!done){done=true;clearTimeout(give);yes(line)}return}
        if(m.event==='phx_error'||m.event==='phx_close'){if(m.join_ref&&m.join_ref!==ask)return;joined=false;clearTimeout(again);again=setTimeout(this.enter,1500);return}
        if(m.event!=='broadcast')return;const b=m.payload?.payload;if(!b||typeof b.id!=='string'||b.id.length>16||b.id===id)return
        if(b.hi)return void(Object.keys(mine).length&&soon());if(b.bye){all.delete(b.id);return tell()}
        const o=all.get(b.id);if(typeof b.n!=='number'||o&&o.n>=b.n||!o&&all.size>60)return;all.set(b.id,{d:b.d&&typeof b.d==='object'?wireClean(b.d):{},n:b.n,at:now()});tell()
      }})
    const line={look,on:()=>open&&joined,set(o){let fresh=0;for(const k in o){const v=o[k]===null?undefined:o[k];if(JSON.stringify(mine[k])!==JSON.stringify(v))fresh=1;if(v===undefined)delete mine[k];else mine[k]=v}if(fresh)soon()},hear(g){f=g;setTimeout(tell)},leave(){if(joined){cast({id,bye:1});push(topic,'phx_leave',{},ask)}close();if(!rooms.size)drop()}}
    line.quit=()=>{if(joined)cast({id,bye:1})}
    rooms.get(topic).line=line;if(open)rooms.get(topic).enter();else dial()
  })
  // A phone that was asleep comes back with a dead line: do not wait for the next try.
  const wake=()=>{if(globalThis.document?.hidden||!rooms.size)return;if(!open){tries=0;return dial()}const s=ws;asked=push('phoenix','heartbeat',{});setTimeout(()=>{if(s===ws&&asked)drop()},4000)};globalThis.addEventListener?.('online',wake);globalThis.document?.addEventListener('visibilitychange',wake);globalThis.addEventListener?.('pagehide',()=>{for(const r of rooms.values())r.line?.quit()})
  return make('hall',LIVE.hall).then(hall=>({...hall,join:code=>make(code,LIVE.room)}))
}
// Whoever has the address can talk on this line. So nothing gets in that could be more than a number or a short plain word.
function wireClean(v,deep=0){
  if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='boolean'||v===null)return v
  if(typeof v==='string')return v.replace(/[<>&"'`\\]/g,'').slice(0,40)
  if(deep>9||typeof v!=='object')return null;if(Array.isArray(v))return v.slice(0,64).map(x=>wireClean(x,deep+1))
  const o={};let n=0;for(const k of Object.keys(v)){if(n++>60)break;if(/^[\w가-힣 .-]{1,24}$/.test(k)&&!/^(__proto__|constructor|prototype)$/.test(k))o[k]=wireClean(v[k],deep+1)}return o
}
