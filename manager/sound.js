/* Match sound, worked out on the spot. Only a stand full of people is a recording (crowd/, see the licence there): that cannot be sketched. Every ball, board, boot and voice is a short physical sketch:
   what is struck, how hard, and how long it rings. `courtSound(ctx)` builds the instruments, the part below decides when they play. */
function courtSound(ctx,out=ctx.destination){
  const rate=ctx.sampleRate,TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pickOf=l=>l[Math.floor(Math.random()*l.length)]
  const master=ctx.createGain(),squash=ctx.createDynamicsCompressor(),soft=ctx.createWaveShaper(),floor=ctx.createBiquadFilter(),dry=ctx.createGain(),send=ctx.createGain(),hall=ctx.createConvolver(),wet=ctx.createGain(),bed=ctx.createGain()
  floor.type='highpass';floor.frequency.value=38;squash.threshold.value=-13;squash.ratio.value=4;squash.attack.value=.006;squash.release.value=.25
  dry.connect(floor);bed.connect(floor);send.connect(hall);hall.connect(wet);wet.connect(floor);{const air=ctx.createBiquadFilter();air.type='highshelf';air.frequency.value=5200;air.gain.value=-7;floor.connect(air);air.connect(squash)}{const pre=ctx.createGain();pre.gain.value=.56;squash.connect(pre);pre.connect(soft)}soft.connect(master);{const c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i/512-1)*1.6;c[i]=Math.abs(x)<.6?x:Math.sign(x)*(.6+.36*Math.tanh((Math.abs(x)-.6)/.36))}soft.curve=c}master.connect(out);wet.gain.value=0;bed.gain.value=0;master.gain.value=.95
  /* ---------- workshop ---------- */
  const make=(sec,fill,hz=rate)=>{const n=Math.max(1,Math.floor(sec*hz)),b=ctx.createBuffer(1,n,hz),d=b.getChannelData(0);fill(d,hz);for(let i=0,f=Math.min(n,Math.floor(hz*.004));i<f;i++)d[n-1-i]*=i/f;return b}
  const add=(d,s,at,g,speed=1)=>{const n=Math.min(d.length-at,Math.floor(s.length/speed)-1);for(let i=0;i<n;i++){const x=i*speed,k=x|0,f=x-k;d[at+i]+=(s[k]*(1-f)+s[k+1]*f)*g}}
  // Struck things ring in a few tones of their own, each dying at its own pace.
  const ring=(d,hz,at,modes,gain)=>{for(const [f,a,t] of modes){const w=TAU*f/hz,q=rnd(TAU),n=Math.min(d.length-at,Math.floor(t*7*hz));for(let i=0;i<n;i++)d[at+i]+=gain*a*Math.sin(w*i+q)*Math.exp(-i/hz/t)*Math.min(1,i/(hz*.0004))}}
  // A burst of noise between two edges. gain is how loud its loudest moment is.
  const rasp=(d,hz,at,len,lo,hi,gain,fall,rise=.0005)=>{const a=1-Math.exp(-TAU*hi/hz),b=1-Math.exp(-TAU*lo/hz);let x=0,x2=0,y=0,m=1e-6;const n=Math.max(0,Math.min(d.length-at,Math.floor(len*hz))),s=new Float32Array(n);for(let i=0;i<n;i++){x+=a*(Math.random()*2-1-x);x2+=a*(x-x2);y+=b*(x2-y);s[i]=(x2-y)*Math.exp(-i/hz/fall)*Math.min(1,i/hz/rise,(n-i)/(n*.3));m=Math.max(m,Math.abs(s[i]))}for(let i=0;i<n;i++)d[at+i]+=s[i]*gain/m}
  const level=(d,peak)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=peak/m}
  const pools={},pool=(key,count,build)=>{const p=pools[key]??=[];if(p.length<count){const b=build();p.push(b);return b}return pickOf(p)}
  /* ---------- the ball ---------- */
  // Foot on ball: the slap of the shoe, the skin, then the air inside. A pass is a tap, a shot is a crack.
  const KICKS={tap:[.25,900,.55],pass:[.45,1500,.7],drive:[.72,3000,.9],shot:[1,4200,1]}
  const kickOf=kind=>pool('kick'+kind,5,()=>make(.22,(d,hz)=>{
    const [hard,cut,peak]=KICKS[kind],f0=rnd(150,172)+34*hard;let q=0
    for(let i=0;i<d.length;i++){const t=i/hz;q+=TAU*f0*(1+(.55+.5*hard)*Math.exp(-t/.011))/hz;d[i]+=Math.sin(q)*Math.exp(-t/(.03+.014*hard))*Math.min(1,t/.0012)}
    ring(d,hz,0,[[rnd(395,440),.3,.018],[rnd(690,760),.16*hard,.011]],1);rasp(d,hz,0,.06,180,cut,.42+.5*hard,.007+.004*(1-hard));if(hard>.6)rasp(d,hz,0,.04,1300,4600,.36*hard,.006,.001)
    for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*1.7)
    level(d,peak)}))
  // A futsal ball hardly bounces: dead on turf, a boom on boards.
  const bounceOf=wood=>pool('bounce'+wood,4,()=>make(wood?.34:.16,(d,hz)=>{if(wood){ring(d,hz,0,[[rnd(84,96),1,.07],[rnd(168,190),.5,.045],[rnd(255,290),.22,.03]],1);rasp(d,hz,0,.03,300,2600,.45,.006)}else{ring(d,hz,0,[[rnd(118,140),1,.022]],1);rasp(d,hz,0,.09,300,1900,.6,.016)}level(d,.8)}))
  const trapOf=()=>pool('trap',5,()=>make(.1,(d,hz)=>{ring(d,hz,0,[[rnd(170,205),1,.016]],1);rasp(d,hz,0,.06,250,rnd(1100,1700),.55,.01);level(d,.7)}))
  const gloveOf=held=>pool('glove'+held,4,()=>make(.2,(d,hz)=>{ring(d,hz,0,[[rnd(120,150),1,.03],[rnd(230,270),.4,.018]],1);rasp(d,hz,0,.08,250,held?1700:3600,1,held?.016:.009);if(held)rasp(d,hz,Math.floor(hz*.045),.1,500,2400,.22,.03,.01);level(d,.95)}))
  const postOf=()=>pool('post',3,()=>make(2,(d,hz)=>{const f=rnd(338,372);ring(d,hz,0,[1,2.74,5.31,8.7,12.6].flatMap((m,i)=>[[f*m,[.55,.7,.42,.2,.1][i],[.62,.42,.22,.12,.07][i]],[f*m*1.0046,[.4,.5,.3,.14,.06][i],[.56,.38,.2,.1,.06][i]]]),1);rasp(d,hz,0,.03,800,8000,1,.004);ring(d,hz,0,[[rnd(150,170),1.1,.03]],1);level(d,.8)}))
  const netOf=()=>pool('net',3,()=>make(.75,(d,hz)=>{for(let i=0;i<9;i++){const t=i*.035+rnd(.02);rasp(d,hz,Math.floor(t*hz),.12,700,rnd(1800,3000),.3*(1-t*1.6),.035,.012)}rasp(d,hz,0,.6,400,3000,.8,.14,.02);ring(d,hz,Math.floor(.05*hz),[[rnd(90,110),.5,.05]],1);level(d,.62)}))
  // Chain link: a shiver of small rings after the thump.
  const fenceOf=()=>pool('fence',3,()=>make(1.3,(d,hz)=>{rasp(d,hz,0,.14,120,900,1.1,.04);for(let i=0;i<120;i++){const t=Math.pow(Math.random(),2)*.95;ring(d,hz,Math.floor(t*hz),[[rnd(1500,6400),1,rnd(.006,.03)]],rnd(.05,.24)*Math.exp(-t*2.4))}ring(d,hz,0,[[rnd(330,420),.3,.25],[rnd(760,900),.2,.16]],1);level(d,.62)}))
  const sheetOf=()=>pool('sheet',3,()=>make(1.6,(d,hz)=>{const f=rnd(92,108);ring(d,hz,0,[[f,1,.32],[f*1.63,.8,.28],[f*2.4,.6,.22],[f*3.9,.4,.16],[f*6.1,.25,.1],[f*9.3,.16,.06]],1);rasp(d,hz,0,.5,200,2600,.8,.09);level(d,.8)}))
  /* ---------- hands and whistle ---------- */
  const clapOf=()=>pool('clap',10,()=>make(.16,(d,hz)=>{const f=rnd(850,1650);for(const [t,g] of [[0,.7],[rnd(.004,.009),.8],[rnd(.011,.017),1]]){const at=Math.floor(t*hz);rasp(d,hz,at,.05,f*.55,f*2.2,g,rnd(.009,.017));rasp(d,hz,at,.012,2500,9000,.4*g,.003)}level(d,.8)}))
  // A pea whistle: two close tones, the pea chopping them, and the breath around it.
  const blowOf=len=>make(len+.09,(d,hz)=>{const f=rnd(2760,2860),pea=rnd(31,39);let q=0,q2=0,w=0,x=0,p=0;for(let i=0;i<d.length;i++){const t=i/hz,off=t-len,rise=1-.16*Math.exp(-t/.014),drop=off>0?1-off*1.6:1;w+=.004*(Math.random()*2-1-w);p+=TAU*pea*(1+w*6)/hz;const wob=1+.013*Math.sin(p);q+=TAU*f*rise*drop*wob/hz;q2+=TAU*f*1.118*rise*drop*wob/hz;x+=.55*(Math.random()*2-1-x);const env=Math.min(1,t/.012)*(off>0?Math.exp(-off/.018):1);d[i]=env*((Math.sin(q)+.62*Math.sin(q2)+.12*Math.sin(2*q))*(.62+.38*Math.sin(p))+x*.13)*.42}})
  /* ---------- voices ---------- */
  // Vowels as the first four resonances of a man's throat; a word is a path between them. Heard across a pitch, that is all that is left of it.
  const V={a:[790,1250,2550,3500],i:[300,2150,2900,3600],eo:[600,980,2550,3450],e:[520,1780,2500,3500],ae:[640,1700,2450,3500],o:[430,800,2450,3300],u:[330,850,2300,3300],eu:[360,1380,2350,3400],n:[270,1100,2200,3200],m:[250,900,2100,3200]}
  // [from, to, seconds, loudness] for a vowel, ['s'|'p'|'h', seconds, loudness] for a breath or a pop, a number for a gap.
  const WORDS={ya:[['i','a',.07,.8],['a','a',.3,1]],eoi:[['eo','eo',.12,.9],['eo','i',.2,1]],mai:[['m','m',.05,.5],['a','a',.13,1],['a','i',.2,1]],yeogi:[['i','eo',.09,.9],['eo','eo',.08,1],.04,['p',.012,.5],['i','i',.24,1]],nais:[['n','n',.05,.5],['a','i',.24,1],['s',.12,.5],['eu','eu',.07,.4]],joa:[['s',.03,.5],['o','o',.1,.9],['o','a',.12,1],['a','a',.22,.95]],pas:[['p',.014,.8],['ae','ae',.14,1],['s',.1,.5],['eu','eu',.06,.4]],dwie:[['p',.01,.5],['u','i',.12,.9],.03,['e','e',.26,1]],suet:[['s',.11,.6],['u','u',.16,1]],gol:[['p',.014,.7],['o','o',.34,1],['o','eu',.14,.6]],a:[['h',.04,.3],['a','eo',.62,.9]],o:[['o','o',.5,.9],['o','u',.12,.6]],wa:[['u','a',.1,.9],['a','a',.62,1]],kiper:[['p',.014,.6],['i','i',.12,1],.03,['p',.012,.5],['eo','eo',.24,.9]],ppalli:[['p',.012,.8],['a','a',.16,1],['n','i',.06,.7],['i','i',.18,1]]}
  const MEN=[[148,1],[166,1.03],[182,1.06],[139,.97],[196,1.08],[158,.99]]
  const say=(word,man)=>{const key='v'+word+man;if(pools[key])return pools[key][0]
    const [base,size]=MEN[man%MEN.length],parts=WORDS[word],sec=parts.reduce((a,p)=>a+(typeof p==='number'?p:p.length===3?p[1]:p[2]),0)+.12,hz=22050,sigh=word==='a'
    const b=make(sec,d=>{
      let at=0,q=0,trem=0,lp=0,was=0,open0=true;const st=[0,0,0,0].map(()=>[0,0]),co=[0,0,0,0].map(()=>[0,0,0]),total=sec-.12
      const tune=f=>f.forEach((x,k)=>{const bw=[95,120,170,240][k],r=Math.exp(-Math.PI*bw/hz),c=2*r*Math.cos(TAU*x*size/hz);co[k][0]=1-c+r*r;co[k][1]=c;co[k][2]=-r*r})
      for(const p of parts){
        if(typeof p==='number'){at+=Math.floor(p*hz);open0=true;continue}
        if(p.length===3){const [kind,len,g]=p;if(kind==='s')rasp(d,hz,at,len,2400,5600,g*.5,len,len*.35);else if(kind==='p')rasp(d,hz,at,.03,400,4200,g*1.4,.006);else rasp(d,hz,at,len,500,2600,g*.35,len,.02);at+=Math.floor(len*hz);open0=true;continue}
        const [from,to,len,g]=p,n=Math.floor(len*hz),fresh=open0;open0=false
        for(let i=0;i<n&&at+i<d.length;i++){
          if(i%32===0){const u=Math.min(1,i/n*1.25);tune(V[from].map((x,k)=>x+(V[to][k]-x)*u));trem+=.3*(Math.random()*2-1-trem)}
          // Shouting pitch leaps up and falls away; a sigh only falls.
          const u=(at+i)/hz/total,f0=base*(sigh?1.55-.75*u:1.28+.62*Math.sin(Math.PI*Math.min(1,u*1.25+.12))-.28*u)*(1+trem*.025);q+=f0/hz;if(q>1)q-=1
          const open=q<.42?Math.sin(Math.PI*q/.42):0,buzz=open*open*(q<.3?1:1.25-q)-(q>.42&&q<.5?.42*(1-(q-.42)/.08):0);lp+=.6*(buzz-lp)
          let y=(lp+(Math.random()-.5)*(.03+.06*open))*(was+=(g-was)*.004)*Math.min(1,fresh?i/(hz*.016):1,Math.max(0,total*hz-at-i)/(hz*.07))
          for(let k=0;k<4;k++){const s=st[k],c=co[k],v=c[0]*y+c[1]*s[0]+c[2]*s[1];s[1]=s[0];s[0]=v;y=v}
          d[at+i]+=y}
        at+=n}
      for(let i=0,e=0,z=0;i<d.length;i++){const v=d[i];z+=.62*(v-e*.72-z);d[i]=z;e=v}
      level(d,.8)},hz)
    pools[key]=[b];return b}
  /* ---------- many people at once ---------- */
  const big={}
  // Overlaying a few pairs of hands at other speeds and places makes a stand that applauds.
  const hands=()=>big.hands??=(()=>{const hz=22050,b=ctx.createBuffer(2,Math.floor(5.6*hz),hz),L=b.getChannelData(0),R=b.getChannelData(1),hand=[];for(let i=0;i<8;i++)hand.push(clapOf().getChannelData(0))
    for(let i=0;i<760;i++){const at=Math.floor(Math.pow(Math.random(),1.5)*.93*b.length),s=pickOf(hand),pan=Math.random(),g=rnd(.15,.5),sp=rate/hz*rnd(.85,1.2);add(L,s,at,g*Math.cos(pan*1.57),sp);add(R,s,at,g*Math.sin(pan*1.57),sp)}
    for(const d of [L,R]){let x=0;for(let i=0;i<d.length;i++){x+=.5*(d[i]-x);d[i]=x}level(d,.8)}return b})()
  /* Two loops of a real stand run all the time: one sits and talks, the other is on its feet. A goal, a chance or an attack only moves the fader of the second. */
  const LOOPS={calm:18,roar:12},crowd={size:0,busy:0,asked:null,calm:null,roar:null}
  const fetchLoop=async k=>{const r=await fetch('crowd/'+k+'.mp3');if(!r.ok)throw Error(k);const d=await r.arrayBuffer();return new Promise((ok,no)=>ctx.decodeAudioData(d,ok,no))}
  const runLoop=(b,k)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+LOOPS[k];f.type='lowpass';f.frequency.value=k==='calm'?3600:5200;f.Q.value=.3;g.gain.value=0;s.connect(f);f.connect(g);g.connect(bed);s.start(0,.1+Math.random()*LOOPS[k]*.9);return {s,f,g:g.gain}}
  // Twenty people are a few hands, five thousand are a wall. The step from one to the other is even on the ear.
  const sizeOf=n=>n<=20?0:Math.min(1,.1+.9*Math.pow(Math.log(n/20)/Math.log(400),1.5))
  const seatCrowd=()=>{if(!crowd.calm)return;const t=ctx.currentTime;crowd.calm.g.setTargetAtTime(.45*crowd.size,t,.6);if(!crowd.size)crowd.roar.g.setTargetAtTime(0,t,.2)}
  const askCrowd=()=>crowd.asked??=Promise.all(['calm','roar'].map(fetchLoop)).then(([a,b])=>{crowd.calm=runLoop(a,'calm');crowd.roar=runLoop(b,'roar');seatCrowd()}).catch(()=>{setTimeout(()=>crowd.asked=null,20000)})
  const fader=(p,v,t)=>{if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const now=p.value;p.cancelScheduledValues(t);p.setValueAtTime(now,t)}if(v!==undefined)p.setValueAtTime(v,t)}
  // Up fast, held, and down slowly: v how loud, then seconds. A roar opens its throat on the way up; a groan sinks in pitch.
  const swell=(v,rise,hold,fall,{open=5200,shut=2600,from=1,to=1}={})=>{const c=crowd.roar;if(!c||!crowd.size)return false;const t=ctx.currentTime,g=c.g,end=t+rise*3+hold;fader(g,undefined,t);g.setTargetAtTime(v*crowd.size,t,rise);g.setTargetAtTime(0,end,fall);fader(c.f.frequency,undefined,t);c.f.frequency.setTargetAtTime(open,t,rise);c.f.frequency.setTargetAtTime(shut,end,fall)
    const r=c.s.playbackRate;fader(r,undefined,t);r.setTargetAtTime(from,t,.05);r.setTargetAtTime(to,t+rise*2,.45);r.setTargetAtTime(1,end+fall*2.5,.8);crowd.busy=end+fall*1.6;return true}
  /* ---------- playing ---------- */
  let ear={x:0,z:26,inside:false}
  // Where a sound is, from where the camera stands: side, distance, and the treble that distance takes away.
  const play=(b,{v=1,rate:sp=1,x=ear.x,z=0,far=false,at=0,to=dry,room=1}={})=>{
    const t=ctx.currentTime+.004+at,s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),dx=x-ear.x,dist=Math.hypot(dx,z-ear.z),near=far?1:Math.min(1.25,20/(6+dist))
    s.buffer=b;s.playbackRate.value=sp;g.gain.value=v*near;f.type='lowpass';f.frequency.value=far?20000:Math.max(3200,17000-dist*330);s.connect(f);f.connect(g)
    if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-.85,Math.min(.85,dx/22));g.connect(p);p.connect(to);if(room&&to===dry)p.connect(send)}else{g.connect(to);if(room&&to===dry)g.connect(send)}
    s.start(t);return s}
  const tone=(f,to,t,len,vol,pan=0,type='sine',dest=bed)=>{const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner?.();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,len*.3));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(dest)}else g.connect(dest);o.start(t);o.stop(t+len+.03);return o}
  /* ---------- rooms ---------- */
  // Early echoes, then a tail that loses its treble first. A tin hall booms for two seconds; by the river only the flats across the road answer.
  const roomOf=(sec,bright,first,gap)=>{const b=ctx.createBuffer(2,Math.floor(rate*sec),rate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let x=0;for(let i=Math.floor(first*rate);i<d.length;i++){const t=i/rate,a=Math.max(.03,bright*Math.exp(-t*2.1));x+=a*(Math.random()*2-1-x);d[i]=x*Math.exp(-t*6.2/sec)/Math.sqrt(a)*.6}for(let k=0;k<gap.length;k++){const i=Math.floor((gap[k]+c*.0013*(k+1))*rate);if(i<d.length)d[i]+=(k%2?-1:1)*.9/(1+k*.45)}}return b}
  const ROOMS={hall:()=>roomOf(1.9,.5,.018,[.019,.027,.041,.058,.083]),arena:()=>roomOf(2.6,.4,.03,[.034,.052,.09,.13]),open:()=>roomOf(.5,.2,.1,[.118,.171,.236])}
  /* ---------- the place itself ---------- */
  const pink=(()=>{const b=ctx.createBuffer(2,rate*5,rate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let p=0,q=0,s=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;p=.997*p+.03*w;q=.96*q+.08*w;s=.6*s+.2*w;d[i]=(p*2.2+q+s)*.55}const n=Math.floor(rate*.3);for(let i=0;i<n;i++){const k=i/n;d[i]=d[i]*Math.sqrt(k)+d[d.length-n+i]*Math.sqrt(1-k)}}b.end=b.duration-.3;return b})()
  let layers=[],set=null,here=null
  const layer=(buf,kind,freq,q,vol,sway=0,speed=.1,sp=1)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=buf;s.loop=true;s.playbackRate.value=sp;if(buf.end)s.loopEnd=buf.end;f.type=kind;f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(bed);s.start(0,Math.random()*(buf.end||buf.duration)*.9);layers.push(s,g);if(sway){const l=ctx.createOscillator(),d=ctx.createGain();l.frequency.value=speed;d.gain.value=vol*sway;l.connect(d);d.connect(g.gain);l.start();layers.push(l)}}
  const hum=(f,vol)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.value=vol;const l=ctx.createBiquadFilter();l.type='bandpass';l.frequency.value=f*3;l.Q.value=.7;o.connect(l);l.connect(g);g.connect(bed);o.start();layers.push(o,g)}
  // One car on the river road, one scooter with somebody's dinner: a noise that comes, passes and lowers its voice.
  const pass=(kind)=>{const t=ctx.currentTime,len=kind==='car'?rnd(4,6.5):rnd(3.4,4.6),dir=Math.random()<.5?1:-1,g=ctx.createGain(),p=ctx.createStereoPanner?.();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='car'?.05:.045,t+len*.5);g.gain.exponentialRampToValueAtTime(.0001,t+len);if(p){p.pan.setValueAtTime(-.8*dir,t);p.pan.linearRampToValueAtTime(.8*dir,t+len);g.connect(p);p.connect(bed)}else g.connect(bed)
    if(kind==='car'){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=pink;s.loop=true;f.type='bandpass';f.Q.value=.5;f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(820,t+len*.5);f.frequency.linearRampToValueAtTime(330,t+len);s.connect(f);f.connect(g);s.start(t);s.stop(t+len)}
    else for(const [m,v] of [[1,1],[2.01,.5],[.5,.6]]){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),h=ctx.createGain();o.type='sawtooth';h.gain.value=v*.6;f.type='lowpass';f.frequency.value=720;o.frequency.setValueAtTime(118*m,t);o.frequency.linearRampToValueAtTime(124*m,t+len*.45);o.frequency.linearRampToValueAtTime(94*m,t+len*.62);o.connect(f);f.connect(h);h.connect(g);o.start(t);o.stop(t+len)}}
  const LIFE={
    sparrow(){const t=ctx.currentTime,p=rnd(-.8,.8);for(let i=0,n=2+Math.floor(rnd(4)),at=0;i<n;i++){const f=rnd(3400,4900);tone(f,f*rnd(.72,1.3),t+at,rnd(.04,.08),rnd(.008,.02),p);at+=rnd(.09,.2)}},
    magpie(){const t=ctx.currentTime,p=rnd(-.8,.8);for(let i=0,n=3+Math.floor(rnd(4));i<n;i++)for(const [m,v] of [[1,.02],[1.5,.014],[2.1,.01]])tone(1450*m,1180*m,t+i*.105,.065,v,p,'sawtooth')},
    cricket(){const t=ctx.currentTime,p=rnd(-.9,.9),f=rnd(4100,4700);for(let i=0;i<4;i++)for(let k=0;k<3;k++)tone(f,f*1.01,t+i*.34+k*.05,.042,.006,p)},
    bell(){const t=ctx.currentTime,p=rnd(-.7,.7);for(const at of [0,.17])for(const [f,v] of [[2350,.018],[5120,.008]])tone(f,f*.999,t+at,.5,v,p)},
    dog(){const t=rnd(-.8,.8)*18;for(let i=0,n=1+Math.floor(rnd(3));i<n;i++)play(say('wa',3),{v:.11,rate:rnd(2.1,2.4),x:t,z:-60,at:i*.42,to:bed})},
    // Summer noon belongs to the cicadas, first light to the cocks somewhere behind the river.
    cicada(){const t=ctx.currentTime,p=rnd(-.8,.8),f=rnd(3900,4500),n=9+Math.floor(rnd(8));for(let i=0;i<n;i++)tone(f,f*.985,t+i*.16,.15,.0055+.004*Math.sin(i/n*Math.PI),p,'sawtooth')},
    cock(){const t=ctx.currentTime,p=rnd(-.8,.8);for(const [a,b,at,len,v] of [[620,880,0,.16,.012],[880,900,.2,.14,.012],[760,1150,.38,.22,.016],[1150,640,.62,.62,.014]])for(const [m,q] of [[1,1],[2,.45]])tone(a*m,b*m,t+at,len,v*q,p,'sawtooth')},
    gust(){const t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),len=rnd(2.2,3.6);s.buffer=pink;s.loop=true;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(rnd(520,820),t+len*.45);f.frequency.linearRampToValueAtTime(240,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(rnd(.16,.26),t+len*.45);g.gain.linearRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(bed);s.start(t);s.stop(t+len)},
    car(){pass('car')},scooter(){pass('scooter')},
    // The court next door is always playing too.
    next(){play(kickOf(pickOf(['pass','drive'])),{v:.16,x:rnd(20,40)*(Math.random()<.5?-1:1),z:-34,to:bed});if(Math.random()<.4)play(say(pickOf(['ya','eoi','nais','a']),Math.floor(rnd(6))),{v:.07,x:rnd(-34,34),z:-40,at:.3,to:bed})}}
  const drumOf=()=>pool('drum',3,()=>make(.5,(d,hz)=>{let q=0;for(let i=0;i<d.length;i++){const t=i/hz;q+=TAU*(72+70*Math.exp(-t/.03))/hz;d[i]=Math.sin(q)*Math.exp(-t/.13)}rasp(d,hz,0,.05,200,2400,.5,.01);level(d,.9)}))
  const api={
    listen(x,z){ear.x=x;ear.z=z},
    whistle(kind='start'){let at=0;for(const len of kind==='full'?[.26,.26,1.05]:kind==='foul'?[.36]:kind==='half'?[.3,.85]:[.62]){play(blowOf(len),{v:.62,x:ear.x-5,z:8,at});at+=len+.16}},
    kick(kind='pass',x=0,z=0,v=1){play(kickOf(kind),{v:v*({tap:.62,pass:.95,drive:1.1,shot:1.4}[kind]),rate:rnd(.95,1.06),x,z})},
    trap(x,z,v=.4){play(trapOf(),{v:v*2,rate:rnd(.92,1.1),x,z})},
    bounce(x,z,v=.5){play(bounceOf(ear.inside),{v:v*(ear.inside?2.1:2),rate:rnd(.94,1.07),x,z})},
    glove(x=0,held=true){play(gloveOf(held),{v:2.1,rate:rnd(.94,1.06),x})},
    post(x=0){play(postOf(),{v:2.2,x})},
    net(x=0){play(netOf(),{v:1.5,x});play(bounceOf(ear.inside),{v:.4,x,at:.34})},
    fence(x=0,z=-12){play(fenceOf(),{v:1.9,x,z})},
    wall(x=0){play(sheetOf(),{v:1.3,x,z:-6})},
    voice(word,{x=0,z=0,v=.4,man=Math.floor(rnd(MEN.length)),at=0}={}){play(say(word,man),{v:v*.62,rate:rnd(.95,1.06),x,z,at})},
    // Every clap is one spectator, up to two dozen of them, each with his own hands and pace. Beyond that the stand is one voice.
    cheer(people,joy=1){const n=Math.min(24,Math.round(people))
      for(let i=0;i<n;i++){const x=n===1?-7:rnd(-16,16),pace=n===1?.36:rnd(.19,.29),from=rnd(.25,n===1?.6:1),count=Math.round((n===1?6:rnd(8,15))*(.45+.55*joy)),hand=clapOf(),sp=rnd(.86,1.16),loud=rnd(.6,1.1)*(n>8?.95:1.7);for(let k=0;k<count;k++)play(hand,{v:loud*(1-k/count*.5),rate:sp*rnd(.98,1.02),x,z:-11,at:from+k*pace*rnd(.93,1.07)})
        if(people<=20&&joy>.6&&i<4&&Math.random()<.5)api.voice(pickOf(['wa','nais','o']),{x,z:-11,v:rnd(.25,.4),at:rnd(.1,.9)})}
      if(people>20){if(joy>.6)swell(1.35,.09,3.1,1.7,{open:7600,shut:3000,from:1.02,to:1.05});else swell(.5,.2,.8,1.1,{open:2300,shut:1700,from:.96,to:.84});play(hands(),{v:(.1+.34*crowd.size)*joy,far:true,at:joy>.6?.9:.4})}},
    ooh(people,x=0){if(people>20)swell(.85,.07,.35,.55,{open:3300,shut:1500,from:1.08,to:.8});else if(people>1&&Math.random()<.7)api.voice('a',{x:rnd(-10,10),z:-11,v:.28,at:.18})},
    // The stand leans forward as the ball nears a goal, and sits down again. Never while it is still roaring about something.
    lean(v){const c=crowd.roar;if(!c||!crowd.size||ctx.currentTime<crowd.busy)return;const t=ctx.currentTime;c.g.setTargetAtTime(.3*v*crowd.size,t,v>.5?.45:.9);c.f.frequency.setTargetAtTime(2600+1800*v,t,.5)},
    greet(people){if(people>20)swell(.7,.35,1.2,1.3,{open:5600,shut:3000})},
    // Two soft knocks, close together.
    heart(v=.3){play(drumOf(),{v:v*1.5,rate:.62,far:true,room:0});play(drumOf(),{v:v,rate:.54,far:true,room:0,at:.19})},
    drums(vol=.16){[0,.42,.84,1.05,1.26,1.68,1.89,2.1,2.52].forEach((x,i)=>{play(drumOf(),{v:vol*(i%4?1.5:2.1),x:-14,z:-14,at:x+rnd(.008)});if(i%2===0)for(let k=0;k<4;k++)play(clapOf(),{v:vol*1.3,x:rnd(-18,-8),z:-14,at:x+rnd(.02)})})},
    life(p){const l=p.wet?['car','car','next']:p.look==='wind'?['gust','gust','gust','car','next','scooter']:p.look==='heat'?['cicada','cicada','cicada','cicada','car','next','scooter']:p.part==='dawn'?['sparrow','sparrow','magpie','cock','car','dog','bell']:p.night?['cricket','cricket','cricket','car','scooter','next','dog']:['sparrow','sparrow','sparrow','magpie','car','next','next','bell','dog','scooter'];const k=pickOf(p.cold?l.filter(x=>x!=='cricket'):l);LIFE[k]?.();return k},
    // Thunder follows the flash by a second or so: a crack, then a long roll that wanders off.
    thunder(){const t=ctx.currentTime+rnd(.7,1.9),s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),v=rnd(.5,.85);s.buffer=pink;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(110,t+1.6);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.05);for(let i=1;i<6;i++)g.gain.linearRampToValueAtTime(v*(.62-.1*i)*rnd(.6,1.2),t+i*.55);g.gain.linearRampToValueAtTime(.0001,t+4.2);s.connect(f);f.connect(g);g.connect(bed);s.start(t);s.stop(t+4.3)},
    // What the place sounds like when nothing happens.
    place(p){const key=[p.inside,p.league,p.wet,p.look,p.night,Math.round(Math.sqrt(p.people))].join();if(key===set)return;set=key;ear.inside=p.inside;{const old=layers.splice(0),t=ctx.currentTime;old.forEach(n=>{if(n.gain)n.gain.setTargetAtTime(0,t,.04);try{n.stop?.(t+.3)}catch{}})}
      const kind=p.inside?p.league===2||p.people>200?'arena':'hall':p.league===2?'arena':'open';if(here!==kind){here=kind;hall.buffer=ROOMS[kind]()}
      wet.gain.setTargetAtTime({hall:.3,arena:.3,open:.075}[kind],ctx.currentTime,.05)
      if(p.inside){layer(pink,'lowpass',170,.5,.045,.12,.05);layer(pink,'bandpass',900,.5,.006);hum(120,.0035)}
      else{layer(pink,'lowpass',150,.4,.03,.2,.045);layer(pink,'bandpass',420,.4,.022,.6,.07)}
      // Have the stand ready before the first goal, so it does not hold up the picture.
      crowd.size=sizeOf(p.people);if(crowd.size){if(ctx.resume&&!big.hands)setTimeout(hands,1800);askCrowd()}seatCrowd()
      if(p.wet==='rain'&&!p.inside){const k={drizzle:.42,storm:1.5}[p.look]||1;layer(pink,'lowpass',1500,.3,.075*k,.12,.09);layer(pink,'bandpass',900,.4,.05*k,.1,.13)}else if(p.wet==='rain')layer(pink,'lowpass',700,.3,.03,.15,.1)},
    open(on){bed.gain.cancelScheduledValues(ctx.currentTime);bed.gain.setTargetAtTime(typeof on==='number'?on:on?1:0,ctx.currentTime,on?.5:.15)}}
  return api
}

let soundOn=true,voicesOn=true,court=null,soundCtx=null,noteTimer=0
try{soundOn=localStorage.getItem('jfc-sound')!=='off';voicesOn=localStorage.getItem('jfc-voices')!=='off'}catch{}
const soundPlace=()=>{const m=tie?moodOf(tie.c):casualMood();return {world:!!tie&&onWorld(tie.c),inside:!!tie&&onWorld(tie.c)||venue==='in'||(tie?gradeNow(tie.c):0)>1,league:Math.min(2,tie?gradeNow(tie.c):0),wet:m.wet||'',night:!!m.night,part:m.part,look:m.look,cold:tie?isCold(tie.c):/snow|blizzard/.test(m.look)||[10,11,0,1,2].includes(new Date().getMonth()),people:tie?crowdOf(tie.c):3}}
// Phones only allow sound from a tap, so the first tap anywhere wakes it up.
function wakeSound(){
  if(!soundOn)return
  try{
    if(!soundCtx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{soundCtx=new A({latencyHint:'balanced'})}catch{soundCtx=new A()};if(navigator.audioSession)try{navigator.audioSession.type='ambient'}catch{}court=fieldAudio(soundCtx,courtSound(soundCtx))}
    if(soundCtx.state!=='running')soundCtx.resume()?.catch?.(()=>{})
  }catch{court=null}
}
const audible=()=>soundOn&&court&&soundCtx.state==='running'&&view==='match'
/* ---------- who shouts what ---------- */
let voiceAt=0
// One voice at a time, with a breath between them, so the pitch sounds busy and not crowded.
function call(words,p,v=.5,gap=900,at=0){const t=performance.now();if(!voicesOn||speed>2||t-voiceAt<gap)return;voiceAt=t;court.voice(pickOne(words),{x:p?.x??0,z:p?.z??0,v,man:p?(p.s*3+p.i+6)%6:2,at})}
function hear(event,side){
  if(!audible()||speed>=5&&!['goal','full','half','start'].includes(event))return
  const x=sim.ball.x,z=sim.ball.z,p=soundPlace(),mates=s=>sim.all.filter(q=>q.s===s&&q.i>=0),someone=s=>pickOne(mates(s))
  if(event==='start'||event==='half'||event==='full'){court.whistle(event);if(event!=='half')court.greet(p.people)}
  else if(event==='goal'){court.net(x);court.cheer(p.people,tie&&side===1?.35:1);if(voicesOn){const l=mates(side);l.slice(0,4).forEach((q,i)=>court.voice(pickOne(['wa','gol','nais','ya']),{x:q.x,z:q.z,v:.62,man:q.i+side*3,at:.12+i*.16}));court.voice('a',{x:-x*.9,z:0,v:.3,man:3,at:.5})}}
  else if(event==='foul'){court.whistle('foul');const w=sim.whistle;if(w){court.trap(w.on.x,w.on.z,.6);call(['a','eoi','ya'],w.on,.55,200,.1);if(w.card||w.foul!=='fk')court.ooh(p.people,x)}}
  else if(event==='slide'){court.trap(x,z,.7);court.kick('tap',x,z,.8);call(['nais','joa','ya'],someone(side),.45,900,.3)}
  else if(event==='catch'){court.glove(x,true);call(['nais','joa'],someone(side),.4,1500,.35)}
  else if(event==='parry'){court.glove(x,false);court.ooh(p.people,x);call(['dwie','ya','nais'],someone(side),.5,700,.2)}
  else if(event==='inoff')court.post(x)
  else if(event==='wood'){court.post(x);court.ooh(p.people,x);call(['a','o'],someone(side),.5,300,.25)}
  else if(event==='miss'){court.ooh(p.people,x);call(['a'],sim.all.find(q=>q.name===sim.result?.name),.42,300,.3);setTimeout(()=>{if(audible())p.inside?court.wall(x):p.league<2&&court.fence(x,z)},240/speed)}
  else if(event==='block'){court.kick('drive',x,z,.7);call(['nais','joa'],someone(1-side),.42,1200,.3)}
  else if(event==='turn')call(['ppalli','ya','yeogi'],someone(side),.5,1200,.15)
  else if(event==='restart')call(['yeogi','ppalli','mai'],someone(side),.42,2200,.4)
}
/* ---------- what the simulation is doing ---------- */
let lastFlight=null,lastOwner=null,ballWas=[0,0]
// Called after every step of the match: feet on the ball and the ball on the floor. Shoes make no sound: seven pairs of feet at once read as rain on a car.
function hearBall(){
  const f=sim.flight,b=sim.ball,ok=audible()&&speed<5,t=performance.now()
  if(f&&f!==lastFlight&&!f.wind){
    lastFlight=f;ballWas=[b.y,b.y];if(ok&&f.kind!=='loose'){const v=Math.hypot(f.vx,f.vz);if(f.delivery)court.trap(b.x,b.z,.3);else{court.kick(f.kind==='shot'?'shot':v>15?'drive':v>9?'pass':'tap',b.x,b.z);if(v>9&&Math.random()<.65)court.shoe(b.x,b.z)}
      if(f.kind==='pass'&&!f.delivery&&Math.random()<.2)call(['yeogi','pas','mai','ya','eoi'],f.to||f.by,.4,1700)}
  }
  if(ok&&sim.owner&&sim.owner!==lastOwner&&lastFlight)court.trap(b.x,b.z,sim.owner.hands?.2:.34);lastOwner=sim.owner
  // Falling, then rising or lying still: it has touched the floor.
  if(ok&&f&&!f.wind&&ballWas[0]-ballWas[1]>.012&&b.y>=ballWas[1]-.002&&ballWas[1]<.34)court.bounce(b.x,b.z,Math.min(.8,(ballWas[0]-ballWas[1])*9));ballWas=[ballWas[1],b.y]
}
function renderSound(){
  const b=$('soundKey');b.setAttribute('aria-pressed',soundOn);b.setAttribute('aria-label',soundOn?'소리 끄기':'소리 켜기')
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z"/>'+(soundOn?'<path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/>':'<path d="m16 9.8 4.4 4.4M20.4 9.8 16 14.2"/>')+'</svg>'
}
function note(text){const n=$('soundNote');n.textContent=text;n.hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.hidden=true,2600)}
function setSound(on){
  soundOn=on;try{localStorage.setItem('jfc-sound',on?'on':'off')}catch{}
  if(on)wakeSound();else soundCtx?.suspend();renderSound()
  note(on?'소리 켜짐. 휴대폰이 무음이면 안 들려요':'소리 꺼짐')
  if(on)setTimeout(()=>audible()&&court.whistle('start'),120)
}
$('soundKey').onclick=()=>setSound(!soundOn)
for(const e of ['click','touchend','keydown'])document.addEventListener(e,wakeSound,{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(!soundCtx)return;if(document.hidden)soundCtx.suspend();else if(soundOn)soundCtx.resume()?.catch?.(()=>{})})
function setVoices(on){voicesOn=on;try{localStorage.setItem('jfc-voices',on?'on':'off')}catch{}}
let soundBeat=0
setInterval(()=>{
  if(!court||soundCtx.state!=='running')return
  const live=audible()&&(running||!!show),p=soundPlace();if(live)court.place(p);court.open(live);if(!live)return;if(so?.now&&!sim.flight&&!sim.shoot?.end)court.penaltyPrepare()
  if(stage&&!flat){const c=stage.parts.camera.position;court.listen(c.x*.8,Math.max(12,c.z))}else court.listen(0,24)
  soundBeat++;if(!p.inside&&p.league<2&&Math.random()<(p.wet?.05:.13))court.life(p)
  if(running&&!so&&p.people>20)court.lean(Math.max(0,Math.min(1,(Math.abs(sim.ball.x)-6)/11)))
  // The keeper runs his mouth when the ball comes near.
  if(running&&!so&&!sim.party&&Math.random()<.05){const b=sim.ball,k=sim.all[b.x*sim.ends>0?6:0];if(Math.abs(b.x)>7)call(['ya','dwie','eoi','mai'],{x:k.x,z:k.z,s:k.s,i:5},.5,2600)}
},500)
