/* Before kick-off. Nobody stands on his spot and waits: each side warms up in its own half, spread over all of it, and one man plays the keeper in.
   The engine is not running yet, so the players are walked from here, the way finale.js does it after the whistle.
   On the tactics and line-up pages they jog to their places instead, because there the shape is what you came to see. */
const WARM=(()=>{
  const both=(...a)=>({L:a,R:a}),wave=(t,hz,o=0)=>Math.sin((t*hz+o)*Math.PI*2),up=v=>Math.max(0,v)
  const low=(a,z,k)=>(.427*Math.cos(a)+.423*Math.cos(a+k))*Math.cos(z)-.848
  const swap=p=>({...p,ty:-(p.ty||0),tz:-(p.tz||0),hy:-(p.hy||0),hz:-(p.hz||0),roll:-(p.roll||0),arm:{L:p.arm.R,R:p.arm.L},...(p.leg?{leg:{L:p.leg.R,R:p.leg.L}}:{})})
  // Left side first, then the right one.
  const sides=(f,each=2.6)=>t=>{const n=Math.floor(t/each),at=(q,s)=>q%2?swap(f(s)):f(s),s=t%each,now=at(n,s);return n&&s<.45?warmBlend(warmFull(at(n-1,each+s)),warmFull(now),s/.45*(s/.45)*(3-2*s/.45)):now}
  const HIPS=[.1,.8,0,0,-1.5],still=both(-.02,.1,.04)
  /* Each returns joint targets for time t, in the same terms as celebrations.js. A fifth number on a leg sets the foot by hand. */
  const P={
    toes:t=>{const b=.07*wave(t,.75);return {tx:1.3+b,hx:.15,arm:both(-1.42-b,.05,-.06),leg:both(-.03,.09,.03)}},
    quad:sides(t=>({roll:.03*wave(t,.9),tx:.06,arm:{L:[-.55,1.15,-.25],R:[.72,.06,-.75]},leg:{L:[-.02,.05,.05],R:[.12,.05,2.35]}})),
    bend:sides(t=>({y:low(0,.27,0),tz:.42+.04*wave(t,.6),hz:.12,arm:{L:HIPS,R:[-2.85,.5,-.35]},leg:both(0,.27,.02)})),
    groin:sides(t=>({y:-.285+.015*wave(t,.6),tx:.3,ty:.1,arm:both(-.75,.06,-.75,.35),leg:{L:[-.95,.2,1.7],R:[-.02,.84,.03]}}),3),
    lunge:sides(t=>({y:-.29+.02*wave(t,.6),tx:.06,arm:both(-.55,.04,-1.15,.5),leg:{L:[-1.25,.07,1.35],R:[.62,.06,.6]}}),3),
    arms:t=>{const a=t*3.6;return {tx:.02,hx:-.04,arm:both(-1.5+1.35*Math.cos(a),.75+.55*Math.sin(a),-.08),leg:still}},
    knees:t=>{const s=wave(t,1.55),l=up(s),r=up(-s);return {y:.03*Math.abs(s),tx:.05,arm:{L:[-.15-.95*r+.35*l,.1,-1.45],R:[-.15-.95*l+.35*r,.1,-1.45]},leg:{L:[-1.35*l,.07,1.6*l+.03],R:[-1.35*r,.07,1.6*r+.03]}}},
    heels:t=>{const s=wave(t,1.8),l=up(s),r=up(-s);return {y:.02*Math.abs(s),tx:.13,arm:{L:[-.1-.5*r+.3*l,.12,-1.3],R:[-.1-.5*l+.3*r,.12,-1.3]},leg:{L:[.12*l,.05,2*l+.04],R:[.12*r,.05,2*r+.04]}}},
    jacks:t=>{const c=(t*1.05)%1,u=.5-.5*Math.cos(c*Math.PI*2),z=.05+.36*u;return {y:low(0,z,.05)+.1*Math.abs(Math.sin(c*Math.PI*2)),arm:both(-.12,.18+2.5*u,-.18),leg:both(-.02,z,.06)}},
    squat:t=>{const u=.5-.5*Math.cos(t*Math.PI*.95);return {y:low(-u,.2,1.75*u),tx:.42*u,hx:-.25*u,arm:both(-.1-1.42*u,.08,-.12),leg:both(-u,.2,1.75*u)}},
    ankle:sides(t=>({hx:.28,arm:both(...HIPS),leg:{L:[-.02,.07,.04],R:[.06+.09*Math.cos(t*5),.16+.07*Math.sin(t*5),.5,0,.75]}}),2.2),
    twist:t=>({ty:.75*wave(t,.62),hy:-.2*wave(t,.62),arm:both(-.95,.42,-1.5,.35),leg:both(-.02,.2,.06)}),
    neck:t=>({soft:true,hx:.28*Math.cos(t*2.2),hz:.3*Math.sin(t*2.2),arm:both(...HIPS)}),
    // Down on one knee over the other boot.
    laces:t=>({y:-.433,tx:.82+.02*wave(t,1.1),hx:.32,arm:{L:[-1.05+.05*Math.sin(t*9),.02,-.5,.25],R:[-1.12-.05*Math.sin(t*9),.02,-.45,.25]},leg:{L:[-1.6,.09,1.6,0,0],R:[.05,.07,1.62,0,.9]}}),
    // Sitting on the turf, reaching for the toes.
    sit:t=>({y:-.79,tx:.5+.16*wave(t,.35),hx:.05,arm:both(-1.32-.1*wave(t,.35),.12,-.08),leg:both(-1.5,.26,.05,0,.05)}),
    socks:t=>({tx:1.02,hx:.2,y:low(-.2,.1,.4),arm:{L:[-1.18+.12*Math.sin(t*5),.03,-.2,.1],R:[-1.1,.14,-.15]},leg:both(-.2,.1,.4)}),
    // Soft ones leave the legs to the walk.
    drink:t=>({soft:true,hx:-.32,tx:-.04,arm:{L:HIPS,R:[-1.72,.12,-1.8,.5]}}),
    yawn:t=>({soft:true,tx:-.1,tz:.12*wave(t,.4),hx:-.34,arm:both(-2.75,.42,-.5)}),
    wait:t=>({soft:true,tx:.03,hy:.35*wave(t,.17),hx:.03,arm:both(...HIPS)}),
    // Hands on the knees. Usually the one who was out last night.
    spent:t=>({soft:true,tx:.72+.03*wave(t,.45),hx:.12,arm:both(-1.02,.1,-.12)}),
    clap:t=>({soft:true,hx:-.05,arm:both(-1.12,.05+.13*wave(t,2.3),-.9,.55)}),
    talk:t=>{const g=up(wave(t,.33));return {soft:true,hx:.04+.03*wave(t,1.1),hy:.14*wave(t,.21),arm:{L:HIPS,R:[-.35-.5*g+.12*wave(t,1.7)*g,.22+.2*g,-1.1,.1]}}},
    nod:t=>({soft:true,hx:.1+.09*up(wave(t,.8)),arm:{L:[-.62,.04,-1.62,.98],R:[-.5,.04,-1.72,.98]}}),
    cold:t=>{const r=wave(t,2.4);return {soft:true,tx:.2,hx:.16,arm:{L:[-.7+.16*r,.02,-1.72,1.2],R:[-.52-.16*r,.02,-1.78,1.2]}}},
    // The keeper: slaps the gloves together, reaches for the bar, waits on his toes.
    gloves:t=>({soft:true,tx:.1,arm:both(-1.05,.03+.16*up(wave(t,1.9)),-1.05,.6)}),
    bar:t=>{const c=t%1.5,a=Math.max(0,Math.min(1,(c-.35)/.62)),j=Math.sin(Math.PI*a),d=c<.35?Math.sin(Math.PI*c/.7):Math.max(0,1-(c-.35)/.17);return {y:low(-.55*d,.14,1.05*d)+.42*j,tx:.2*d,hx:-.3*j,arm:both(-.5-2.4*j-.2*d,.2,-.5+.35*j),leg:both(-.55*d-.1*j,.13,1.05*d+.25*j)}},
    set:t=>({y:low(-.42,.24,.72),tx:.42,hx:-.18,arm:both(-.72,.34,-.62,.05),leg:both(-.42,.24,.72)}),
    // On his toes, waiting for the ball to come round.
    ready:t=>{const k=.3+.12*wave(t,1.5);return {y:low(-k*.5,.15,k),tx:.14,hx:.02,arm:both(-.22-.08*wave(t,1.5),.3,-.6),leg:both(-k*.5,.15,k)}},
    // One foot under the ball at a time.
    juggle:t=>{const c=(t/.62)%2,k=Math.exp(-(((c%1<.5?c%1:c%1-1)/.17)**2)),l=c>=.5&&c<1.5;const kick=[-.62*k,.05,.42*k+.05],stay=[-.02,.09,.06];return {tx:.12,hx:.34,arm:both(-.18,.52,-.5),leg:l?{L:kick,R:stay}:{L:stay,R:kick}}}
  }
  // Spread out in two rows, everybody does what the man in charge does, a beat later.
  const RING=['toes','quad','bend','groin','arms','lunge','twist','squat','ankle','jacks']
  // Left to himself: what he does and for how long. `sprint`, `dribble` and `juggle` need room or a ball.
  const SOLO={laces:5.4,drink:4.2,quad:5.2,sit:7,socks:3.4,toes:4.4,knees:4.2,sprint:5.2,yawn:3,arms:4,neck:4.2,twist:4,wait:3.4,juggle:7.4,dribble:8.5,talk:3.6,groin:6,jacks:4.4}
  return {P,RING,SOLO}
})()

let warm=null
const WARM_PLAY=['rows','pairs','free','lanes'],WARM_LONG={rows:21,pairs:23,free:28,lanes:20}
/* Own-half terms: u is the way from the halfway line towards our own goal, z runs along the halfway line. */
function warmSetUp(){
  const cold=venue!=='in'&&/snow|blizzard/.test(scene0().look),order=[mix(WARM_PLAY,Math.random),mix(WARM_PLAY,Math.random)]
  // Not the same drill on both sides at once.
  while(order[1][0]===order[0][0])order[1].push(order[1].shift())
  return {t:0,key:tie,cold,shape:0,seen:'',teams:[0,1].map(s=>({s,w:Math.sign(sim.all[s*6].x)||(s?1:-1),order:order[s],at:0,since:-WARM_LONG[order[s][0]]*Math.random()*.35,rings:[],gk:{mode:'hold',t:0,wait:1+Math.random()*2}})),
    men:sim.all.map((p,j)=>({j,s:j>5?1:0,n:j%6,r:Math.random(),x:p.x,z:p.z,vx:0,vz:0,ax:0,az:0,heading:p.heading||0,prep:0,kick:0,power:0,dive:0,hands:false,left:0,pose:null,from:null,id:'',mix:1,solo:'',till:0,lag:.12+Math.random()*.3}))}
}
const warmPlay=T=>T.order[T.at%T.order.length],warmMen=s=>warm.men.filter(m=>m.s===s&&m.n)
// Who shoots at the keeper this time. The rest, in order, are 0 to 3.
const warmShooter=T=>1+(T.at+T.s*2)%5
function warmIdx(T,m){let i=0;for(let n=1;n<m.n;n++)if(n!==warmShooter(T))i++;return i}
// The whole half is theirs: nobody works within arm's reach of anybody else. The middle belongs to the shots.
const ROWS=[[4.4,-6.3],[4.8,5.2],[10.6,-6.9],[10.9,6.1]],PAIRS=[[3.4,-6.4],[3.2,5.7],[11.6,-6.8],[11.4,6.2]],FREE_SPOTS=[[3.2,-6.2],[3.6,5.3],[10.8,-6.6],[11,6]]
// Out along his own lane and back, never the same way twice running.
const LANES=[-7.4,-3.9,.1,3.7,7.1],LANE_WAYS=[['',3.1],['knees',1.9],['',3],['heels',2.1],['side',2.7],['',4.6]]
function warmSolo(m,T,i){
  if(warm.t<m.till&&m.solo)return m.solo
  const tipsy=sim.all[m.j].info?.tipsy,used=warmMen(m.s).map(o=>o.solo),bag=Object.keys(WARM.SOLO).filter(k=>k!==m.solo&&!used.includes(k))
  m.solo=tipsy&&Math.random()<.6?pickOne(['spent','drink','yawn']):warm.cold&&Math.random()<.3?'cold':pickOne(bag)
  m.since=warm.t;m.till=warm.t+(WARM.SOLO[m.solo]||4)*(.85+Math.random()*.3);return m.solo
}
// Where he wants to be, how fast, which way he looks there, and what he does with himself once there: [x, z, speed, face, act].
function warmAim(m){
  const T=warm.teams[m.s],w=T.w,home=sim.all[m.j]
  if(warm.shape){const near=m.left<.35;return [home.x,home.z,3.5,home.heading,near?m.n?m.r<.3?'wait':m.r<.55?'neck':m.r<.75?'clap':'':'gloves':'']}
  if(!m.n)return keeperAim(m,T)
  const play=warmPlay(T)
  if(play==='lanes'){
    const lane=(m.n-1+T.s*2)%5,out=(m.leg||0)%2===0,[act,v]=LANE_WAYS[((m.leg||0)+lane)%LANE_WAYS.length],u=out?14.2-(lane%2)*1.2:1.7+(lane%2)*.7,x=w*u,z=LANES[lane]
    // Up to the line, a breath, and back again.
    if(Math.hypot(m.x-x,m.z-z)<.5&&m.till<warm.t){m.leg=(m.leg||0)+1;m.till=warm.t+.35+m.r*.5}
    if(m.till>warm.t&&m.leg)return [m.x,m.z,1,(out?-1:1)*w*Math.PI/2,'']
    return [x,z,v,act==='side'?0:(out?1:-1)*w*Math.PI/2,act==='side'?'':act,true]
  }
  if(m.n===warmShooter(T))return shooterAim(m,T)
  const i=warmIdx(T,m)
  if(play==='pairs')return pairAim(m,T,i)
  if(play==='rows'){
    const [u,z]=ROWS[i],k=(warm.t-T.since-m.lag*(i?1:0))/4.6,n=Math.max(0,Math.floor(k)),act=k%1>.93?'clap':WARM.RING[(n+T.s*4)%WARM.RING.length]
    m.beat=(k-n)*4.6;return [w*u,z,2.6,-w*.95+(i%2?-.12:.2)*w,act]
  }
  let [u,z]=FREE_SPOTS[i],act=warmSolo(m,T,i)
  if(act==='sprint'){const f=(warm.t-m.since)/5.2,far=i>1?-6.4:6.4;u+=f<.34?far*Math.min(1,f/.3):0;const go=f<.34===i<2;return [w*u,z,f<.34?5.4:2.1,(go?1:-1)*w*Math.PI/2,'']}
  // Round and about with a ball of his own.
  if(act==='dribble'){const a=(warm.t-m.since)*1.05+i,x=w*(u+1.9*Math.sin(a)),q=z*.86+1.25*Math.sin(2*a);return [x,q,2.6,Math.atan2(w*1.9*Math.cos(a),2.5*Math.cos(2*a)),'',true]}
  if(act==='drink')z=z<0?-8.8:8.6
  return [w*u,z,2.2,i%2?.5*w:-.7*w+(act==='sit'?.6:0),act]
}
/* ---------- two and two, a long pass apart ---------- */
function pairAim(m,T,i){
  const [u,z]=PAIRS[i],x=T.w*u,b=T.rings[i%2]?.ball
  if(b?.lost===m.j)return [b.x,b.z,4.2,Math.atan2(b.x-m.x,b.z-m.z),'']
  return [x,z,2.8,b?Math.atan2(b.x-m.x,b.z-m.z):m.heading,b&&b.to!==m.j&&b.by!==m.j?(m.r*7+warm.t*.12)%1<.2?'clap':'ready':'']
}
const ahead=(m,d=.42)=>[m.x+Math.sin(m.heading)*d,m.z+Math.cos(m.heading)*d]
function strike(m,power){m.kick=.28;m.prep=0;m.power=power}
function rollTo(b,x,z,v){b.fx=b.x;b.fz=b.z;b.tx=x;b.tz=z;b.t=0;b.long=Math.max(.22,Math.hypot(x-b.x,z-b.z)/v)}
function stepPairs(T,dt){
  const men=warmMen(T.s).filter(m=>m.n!==warmShooter(T));if(!T.rings.length)T.rings=[0,1].map(q=>({men:men.filter((m,i)=>i%2===q),ball:null,missed:0}));T.rings.forEach(R=>stepPair(R,T,dt))
}
function stepPair(R,T,dt){
  const men=R.men;if(!R.ball){if(men.some(m=>m.left>.7))return;const m=pickOne(men),[x,z]=ahead(m);R.ball={x,y:.11,z,by:m.j,to:-1,hold:.6,lost:-1,mode:'feet'}}
  const b=R.ball
  if(b.mode==='feet'){
    const m=warm.men[b.by],[x,z]=ahead(m);b.x+=(x-b.x)*Math.min(1,dt*9);b.z+=(z-b.z)*Math.min(1,dt*9);b.hold-=dt
    if(b.hold<.24)m.prep=Math.min(1,1-Math.max(0,b.hold)/.24)
    if(b.hold<=0){
      const o=pickOne(men.filter(q=>q!==m)),[tx,tz]=ahead(o,.5);strike(m,.5);b.by=-1;b.to=o.j;b.mode='roll';b.lost=-1
      // Now and then it gets away, and somebody has to go after it.
      if(Math.random()<.1&&!R.missed){R.missed=1;const l=Math.hypot(tx-b.x,tz-b.z)||1,k=1+3.2/l,x=b.x+(tx-b.x)*k,z=b.z+(tz-b.z)*k+(Math.random()<.5?-1:1)*(1+Math.random());rollTo(b,T.w*Math.max(1,Math.min(16.4,T.w*x)),Math.max(-8.9,Math.min(8.9,z)),6.4);b.lost=o.j}
      else{R.missed=Math.max(0,R.missed-.2);rollTo(b,tx,tz,9.4)}
    }
  }else{
    b.t+=dt;const u=Math.min(1,b.t/b.long),e=1-(1-u)**1.55;b.x=b.fx+(b.tx-b.fx)*e;b.z=b.fz+(b.tz-b.fz)*e
    const o=warm.men[b.to];if(b.lost>=0?u>.55&&Math.hypot(o.x-b.x,o.z-b.z)<.62:u>=1){b.mode='feet';b.by=b.to;b.to=-1;b.hold=b.lost>=0?.7:Math.random()<.4?.27:.5+Math.random()*.5;b.lost=-1}
  }
}
/* ---------- one man and the keeper ---------- */
const SHOT_U=11.4,GOAL_U=18.75
function shooterAim(m,T){const g=T.gk,x=T.w*(SHOT_U-.55);return [x,.25,2.7,Math.atan2(T.w*GOAL_U-m.x,(g.ball?.z||0)*.15-m.z),g.mode==='hold'&&g.wait>.9||g.mode==='back'?'':g.cheer>warm.t?'joy':g.rue>warm.t?'spent':'']}
function keeperAim(m,T){
  const g=T.gk,out=T.w>0?-Math.PI/2:Math.PI/2
  if(warmPlay(T)==='lanes'){const c=(warm.t+T.s*4)%11;return c<4.4?[T.w*GOAL_U,1.15*Math.sin(warm.t*1.9),2.6,out,'']:[T.w*GOAL_U,0,2,out,c<8?'bar':'gloves']}
  if(g.mode==='fetch')return [T.w*19.9,g.ball.z,2.6,Math.atan2(T.w*20.4-m.x,g.ball.z-m.z),'']
  if(g.mode==='shot'&&g.reach)return [T.w*GOAL_U,g.reach,5.4,out,'']
  return [T.w*GOAL_U,0,2.2,out,g.mode==='hold'&&g.wait<1.3?'set':m.left<.4&&!m.hands&&g.mode==='hold'?'gloves':'']
}
function stepKeeper(T,dt){
  const g=T.gk,k=warm.men[T.s*6],m=warm.men[T.s*6+warmShooter(T)],w=T.w;g.t+=dt
  if(!g.ball)g.ball={x:w*(SHOT_U-.1),y:.11,z:.2}
  const b=g.ball
  if(warmPlay(T)==='lanes'){k.hands=false;if(g.mode!=='hold'||g.t<9){g.mode='hold';g.t=9;g.wait=2}b.x+=(w*17.6-b.x)*Math.min(1,dt*2);b.z+=(3-b.z)*Math.min(1,dt*2);b.y=.11;return}
  if(g.mode==='hold'){
    if(m.left>.6){if(Math.hypot(b.x-w*SHOT_U,b.z-.2)>.3){b.x+=(w*SHOT_U-b.x)*Math.min(1,dt*2.4);b.z+=(.2-b.z)*Math.min(1,dt*2.4);b.y=.11}g.wait=Math.max(g.wait,1.2);return}
    g.wait-=dt;const [x,z]=ahead(m,.5);if(g.wait>.3){b.x+=(x-b.x)*Math.min(1,dt*8);b.z+=(z-b.z)*Math.min(1,dt*8)}b.y=.11
    if(g.wait<.34)m.prep=Math.min(1,1-Math.max(0,g.wait)/.34)
    if(g.wait<=0){
      strike(m,.9);const wide=Math.random(),way=Math.random()<.5?-1:1;g.t=0;g.mode='shot';g.fx=b.x;g.fz=b.z;g.told=0
      // Straight at him, a full-length save, in off him, or over the lot.
      g.kind=wide<.46?'catch':wide<.72?'dive':wide<.9?'goal':'over';g.tz=way*(g.kind==='catch'?.35*Math.random():g.kind==='dive'?1.02+Math.random()*.25:g.kind==='goal'?1.15+Math.random()*.2:Math.random()*1.2);g.ty=g.kind==='over'?2.9+Math.random()*.5:g.kind==='catch'?.7+Math.random()*.6:g.kind==='dive'?.35+Math.random()*.35:.2+Math.random()*1.3
      g.reach=g.kind==='catch'||g.kind==='over'?0:g.tz*(g.kind==='dive'?.42:-.2);g.long=.52+Math.random()*.1
    }
  }else if(g.mode==='shot'){
    const end=g.kind==='catch'?GOAL_U-.38:g.kind==='dive'?GOAL_U-.1:g.kind==='goal'?20.5:21.8,u=Math.min(1,g.t/g.long);b.x=g.fx+(w*end-g.fx)*u;b.z=g.fz+(g.tz-g.fz)*u;b.y=.11+(g.ty-.11)*u+(g.kind==='over'?.5:.35)*Math.sin(Math.PI*u)
    if(g.kind==='dive'&&!g.told&&g.t>g.long*.42){g.told=1;k.dive=Math.sign(g.tz)*(w<0?1:1)}
    if(u>=1){g.t=0;if(g.kind==='catch'){k.hands=true;g.mode='held'}else if(g.kind==='dive')g.mode='lying';else if(g.kind==='goal'){g.mode='net';g.cheer=warm.t+1.7}else{g.mode='gone';g.rue=warm.t+1.6}}
  }else if(g.mode==='net'){
    b.y=Math.max(.11,b.y-dt*2.6);b.x+=(w*20.35-b.x)*Math.min(1,dt*6);if(g.t>.7){g.mode='fetch';g.t=0}
  }else if(g.mode==='fetch'){
    if(Math.hypot(k.x-b.x,k.z-b.z)<.75||g.t>3){g.mode='held';g.t=.3;k.hands=true}
  }else if(g.mode==='gone'){
    // It is over the fence. Somebody rolls another one out.
    b.y=-9;if(g.t>1.3){b.x=k.x-w*.4;b.y=.11;b.z=k.z;g.mode='held';g.t=.5;k.hands=true}
  }else if(g.mode==='lying'){
    b.y+=(.2-b.y)*Math.min(1,dt*8);b.x+=(w*(GOAL_U-.3)-b.x)*Math.min(1,dt*8);b.z+=(k.z+Math.sign(g.tz)*1.05-b.z)*Math.min(1,dt*6);k.dive=0;if(g.t>.95){k.hands=true;g.mode='held';g.t=0}
  }else if(g.mode==='held'){
    const [x,z]=ahead(k,.36),q=Math.min(1,dt*10);b.x+=(x-b.x)*q;b.z+=(z-b.z)*q;b.y+=(1.12-b.y)*q
    if(g.t>1.1&&k.left<.35){k.hands=false;g.mode='back';g.t=0;const [tx,tz]=ahead(m,.5);rollTo(b,tx,tz,6);b.y0=b.y}
  }else{
    b.t+=dt;const u=Math.min(1,b.t/b.long),e=1-(1-u)**1.4;b.x=b.fx+(b.tx-b.fx)*e;b.z=b.fz+(b.tz-b.fz)*e;b.y=.11+(b.y0-.11)*Math.max(0,1-u*4)**2
    if(u>=1){g.mode='hold';g.t=0;g.wait=1.1+Math.random()*1.6}
  }
}
/* ---------- walking them ---------- */
function warmNext(T){T.at++;T.since=warm.t;T.rings=[];warmMen(T.s).forEach(m=>{m.solo='';m.till=0;m.leg=0;m.prep=0})}
function stepWarm(dt){
  const W=warm;W.t+=dt
  // On the tactics and squad pages, and for a moment after a change, the shape is shown.
  const now=sim.all.map(p=>p.name+Math.round(p.x*4)+','+Math.round(p.z*4)).join('|');if(W.seen&&W.seen!==now)W.until=W.t+4.5;W.seen=now
  const covered=!!$('lineup')?.open||!!$('huddle')?.open,tab=$('match').dataset.tab,was=W.shape
  W.shape=covered||W.until>W.t||phone.matches&&(tab==='plan'||tab==='subs')&&!document.documentElement.classList.contains('full')?1:0
  if(was!==W.shape)W.teams.forEach(T=>{T.rings=[];T.gk={mode:'hold',t:0,wait:2};warm.men[T.s*6].hands=false;if(!W.shape)warmNext(T)})
  for(const T of W.teams){
    if(W.shape)continue
    if(W.t-T.since>WARM_LONG[warmPlay(T)]&&T.gk.mode==='hold'&&!T.rings.some(R=>R.ball?.lost>=0))warmNext(T)
    if(warmPlay(T)==='pairs')stepPairs(T,dt);stepKeeper(T,dt)
  }
  for(const m of W.men){
    const a=warmAim(m),[x,z,top,face,act,moving]=a,dx=x-m.x,dz=z-m.z,l=Math.hypot(dx,dz);let wx=0,wz=0;m.left=l
    if(l>.07){const v=Math.min(top,l*2.6);wx=dx/l*v;wz=dz/l*v}
    for(const o of W.men)if(o!==m){const ox=m.x-o.x,oz=m.z-o.z,d=Math.hypot(ox,oz);if(d<.66&&d>.01){const k=(.66-d)*7;wx+=ox/d*k;wz+=oz/d*k}}
    const ex=wx-m.vx,ez=wz-m.vz,e=Math.hypot(ex,ez),g=Math.min(1,(top>4.5?11:7)*dt/(e||1));m.ax=ex*g/(dt||1)*.5;m.az=ez*g/(dt||1)*.5;m.vx+=ex*g;m.vz+=ez*g;m.x+=m.vx*dt;m.z+=m.vz*dt
    const v=Math.hypot(m.vx,m.vz),there=l<.55||moving&&l<2.4,aimed=there||!m.n?face:Math.atan2(m.vx,m.vz),want=v<.25&&!there?m.heading:aimed,turn=Math.atan2(Math.sin(want-m.heading),Math.cos(want-m.heading));m.heading+=Math.max(-6*dt,Math.min(6*dt,turn))
    m.kick=Math.max(0,m.kick-dt);if(act)m.prep=0
    warmPose(m,(l<.4&&v<.7||moving)&&act&&m.kick<=0?act:'',dt)
  }
}
/* ---------- from one position into the next ---------- */
const JOY=t=>CHEER.pose(t)
function warmFull(p){const f=a=>[0,1,2,3,4].map(i=>a?.[i]||0),leg=a=>[0,1,2,3].map(i=>a?.[i]||0).concat(a?.[4]??-((a?.[0]||0)+(a?.[2]||0)));return {y:p.y||0,tx:p.tx||0,ty:p.ty||0,tz:p.tz||0,hx:p.hx||0,hy:p.hy||0,hz:p.hz||0,roll:p.roll||0,arm:{L:f(p.arm.L),R:f(p.arm.R)},leg:p.leg?{L:leg(p.leg.L),R:leg(p.leg.R)}:null,legs:p.leg?1:0,w:1}}
function warmBlend(a,b,u){
  const n=(x,y)=>x+(y-x)*u,l=(x,y)=>x.map((v,i)=>n(v,y[i])),out={arm:{L:l(a.arm.L,b.arm.L),R:l(a.arm.R,b.arm.R)},legs:n(a.legs,b.legs),w:n(a.w,b.w)};for(const k of ['tx','ty','tz','hx','hy','hz'])out[k]=n(a[k],b[k])
  // Legs that only one of the two has keep their shape while they fade in or out.
  const A=a.leg?a:b,B=b.leg?b:a;out.leg=A.leg?{L:l(A.leg.L,B.leg.L),R:l(A.leg.R,B.leg.R)}:null;out.y=n(A.y,B.y);out.roll=n(A.roll,B.roll);return out
}
function warmPose(m,act,dt){
  if(act!==m.id){m.id=act;m.t0=warm.t;m.from=m.pose;m.mix=0}
  m.mix=Math.min(1,m.mix+dt/.42);const u=m.mix*m.mix*(3-2*m.mix),t=m.beat!==undefined&&warmPlay(warm.teams[m.s])==='rows'&&WARM.RING.includes(act)?m.beat:warm.t-m.t0+(act==='clap'?m.r:0)
  if(!act){m.pose=m.from&&m.mix<1?{...m.from,w:m.from.w*(1-u)}:null;if(!m.pose)m.from=null;return}
  const to=warmFull(act==='joy'?JOY(t):WARM.P[act](t));m.pose=m.from&&m.mix<1?warmBlend(m.from,to,u):m.mix<1?{...to,w:u}:to
}
/* ---------- the picture ----------
   No name tags while they warm up; they come back with the shape. */
/* Cut from one place to another every few seconds, the way a warm-up is shown on television. Nothing is shown twice before everything has been shown once. */
const WARM_SHOTS={
  wide:[6,(q,t,W)=>({at:[-2+t*.6,W?6.2:8.4,W?17.4:22],to:[-1.2+t*.36,.3,W?-2:-1.2]})],
  // From above the halfway line into one half, the whole of it.
  half:[6,(q,t)=>({at:[q.w*(-5.4+t*.16),6.2-t*.14,1.8],to:[q.w*8,.1,-.1]})],
  // From the corner by their goal, looking back up the pitch.
  corner:[5.6,(q,t)=>({at:[q.w*18.9,3.6-t*.1,8.6-t*.3],to:[q.w*7.4,.5,-2.2]})],
  // Along the touchline at walking pace, close to the grass.
  line:[6,(q,t)=>({at:[q.w*(2.6+t*1.25),1.05,9.5],to:[q.w*(5.4+t*1.05),.95,1.5]})],
  crane:[5.4,(q,t)=>({at:[q.w*(8.6-t*.24),14.6-t*.4,11.5],to:[q.w*8,0,-.7]})],
  // One man, near enough to see what he is doing.
  near:[4.8,(q,t)=>{const m=q.man,a=q.a+(t-2.4)*.05,d=q.low?4.7:4.3;return {at:[Math.max(-19.2,Math.min(19.2,m.x+Math.sin(a)*d)),q.low?.6:1.55,Math.max(-9.3,Math.min(11,m.z+Math.cos(a)*d))],to:[m.x,q.low?1.08:.94,m.z]}}],
  shot:[6.6,(q,t)=>({at:[q.w*(6.5-t*.07),2.45,3.5],to:[q.w*18,.85,-.55]})],
  // Over the keeper's shoulder at the man who is about to shoot.
  goal:[6,(q,t)=>({at:[q.w*19.55,1.75,2.5-t*.05],to:[q.w*11.6,.9,-.5]})]
}
const WARM_REEL=['wide','near','half','near','shot','line','near','corner','goal','near','crane']
function warmCut(){
  const W=warm;W.reel=W.reel?.length?W.reel:(W.reel?mix(WARM_REEL,Math.random):[...WARM_REEL]);const last=W.shot?.kind;let n=W.reel.findIndex(k=>k!==last);if(n<0)n=0
  const kind=W.reel.splice(n,1)[0];W.turn=(W.turn||0)+1;const T=W.teams[W.turn%2],q={kind,at:W.t,n:W.turn,w:T.w}
  if(kind==='near'){
    const all=warmMen(T.s),onBall=T.rings.map(R=>R.ball).filter(Boolean).map(b=>b.to>=0?b.to:b.by),busy=all.filter(m=>m.left<.6),men=all.filter(m=>m.j!==W.lastMan&&(m.id?m.left<.9&&!/^(ready|clap|wait)$/.test(m.id):onBall.includes(m.j)||m.solo==='dribble'||Math.hypot(m.vx,m.vz)>1.6)),m=pickOne(men.length?men:busy.length?busy:all);W.lastMan=m.j;q.man=m;q.low=Math.random()<.4
    // In front of him and a little to one side, on the near side of the pitch when there is a choice.
    const l=m.heading-.62,r=m.heading+.62;q.a=Math.cos(l)>Math.cos(r)?l:r
  }
  return W.shot=q
}
function warmCamera(wide){
  if(warm.shape||stage?.cam===2)return null
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return {cut:'still',at:[0,wide?6.2:8.4,wide?17.4:22],to:[0,.3,-2]}
  let q=warm.shot;if(!q||warm.t-q.at>WARM_SHOTS[q.kind][0])q=warmCut()
  return {cut:'w'+q.n,...WARM_SHOTS[q.kind][1](q,warm.t-q.at,wide)}
}
function warmBalls(){
  const l=[];if(warm.shape)return [{x:0,y:.11,z:0}]
  for(const T of warm.teams){
    for(const R of T.rings)if(R.ball)l.push(R.ball);if(T.gk.ball)l.push(T.gk.ball)
    const d=warmPlay(T)==='free'&&warmMen(T.s).find(m=>m.solo==='dribble'&&m.left<1.6);if(d){const [x,z]=ahead(d,.46+.16*Math.sin(warm.t*8));l.push({x,y:.11,z})}
    const j=warmPlay(T)==='free'&&warmMen(T.s).find(m=>m.id==='juggle');if(j){const u=((warm.t-j.t0)/.62)%1,[x,z]=ahead(j,.4);l.push({x,y:.34+2.6*u*(1-u),z})}
  }
  return l
}
function warmShot(dt){
  if(!warm||warm.key!==tie||warm.teams[0].w!==(Math.sign(sim.all[0].x)||-1)){
    warm=warmSetUp()
    // They have been at it for a while when you look up.
    for(let i=0;i<150;i++)stepWarm(.05)
  }
  for(let left=Math.min(.12,dt);left>0;left-=.05)stepWarm(Math.min(.05,left))
  const wide=$('field').clientWidth>$('field').clientHeight*1.05,balls=warmBalls()
  const all=sim.all.map((p,j)=>{const m=warm.men[j],T=warm.teams[m.s],play=warmPlay(T),b=warm.shape?null:m.n&&m.n!==warmShooter(T)?play==='pairs'?T.rings[warmIdx(T,m)%2]?.ball:null:T.gk.ball;return {name:p.name,info:p.info,d:p.d,x:m.x,z:m.z,vx:m.vx,vz:m.vz,ax:m.ax,az:m.az,heading:m.heading,kick:m.kick,prep:m.prep,power:m.power,dive:m.dive,hands:m.hands,foot:1,lean:0,sweep:0,move:'',look:b}})
  return {live:{all,ball:balls[0]||{x:0,y:-9,z:0},balls:balls.slice(1),result:null,elapsed:sim.elapsed+warm.t,owner:null,play:null,stats:sim.stats,show:{bare:!warm.shape,pose:j=>warm.men[j]?.pose||null,cam:warmCamera(wide)}},before:null,alpha:1,started:false,scale:1}
}
