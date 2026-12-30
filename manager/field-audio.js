/* Recorded-style match FX. Samples loaded once, then reused by the existing simulation events. */
function fieldAudio(ctx,base){
  const samples={},requests={},sources=new Set(),now=()=>ctx.currentTime;
  const bus=ctx.createGain(),amb=ctx.createGain(),lim=ctx.createDynamicsCompressor(),send=ctx.createConvolver(),wet=ctx.createGain();
  lim.threshold.value=-10;lim.ratio.value=5;bus.gain.value=.85;amb.gain.value=0;wet.gain.value=0;
  amb.connect(bus);send.connect(wet);wet.connect(bus);bus.connect(lim).connect(ctx.destination);
  // Keep the indoor impulse short and use a single shared convolution for positional effects.
  const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*2.2),ctx.sampleRate);
  for(let c=0;c<2;c++){let d=ir.getChannelData(c);for(let i=0;i<d.length;i++){let t=i/ctx.sampleRate;if(t>.037)d[i]=(Math.random()*2-1)*Math.exp(-3.25*t)}}
  send.buffer=ir;
  function load(i){return requests[i]??=fetch('field-audio/'+i+'.wav').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>samples[i]=b).catch(()=>null)}
  const preload=async()=>{for(const group of [[0,2,4,1,3],[5,6,7,13,14],[8,9,10,11,12]])await Promise.all(group.map(load))};
  let p={people:0},ear={x:0,z:24},loop=null,loopId=-1,live=false,duck=false,attack=0,hold=0,lastShoe=0,passIndex=0;
  function ramp(param,v,tc=.12){param.cancelScheduledValues(now());param.setTargetAtTime(v,now(),tc)}
  function play(i,{o=0,len=10,v=1,x=0,z=0,at=0,pan=null,room=true,sp=1}={}){
    let b=samples[i];if(!b||o>=b.duration)return false;
    let s=ctx.createBufferSource(),g=ctx.createGain(),st=ctx.createStereoPanner?.(),t=now()+.005+at,dt=Math.min(len,b.duration-o)/sp;
    s.buffer=b;s.playbackRate.value=sp;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+Math.max(0,dt-.035));g.gain.linearRampToValueAtTime(0,t+dt);
    s.connect(g);if(st){st.pan.value=pan??Math.max(-.8,Math.min(.8,(x-ear.x)/22));g.connect(st);st.connect(bus);if(room&&p.inside)st.connect(send)}else{g.connect(bus);if(room&&p.inside)g.connect(send)}
    sources.add(s);s.onended=()=>{sources.delete(s);s.disconnect();g.disconnect();st?.disconnect()};s.start(t,o,Math.min(len,b.duration-o));return true;
  }
  function crowdVolume(){return duck?(p.world?.024:.09):p.world?(now()<hold?.23:.24+.28*attack):.85}
  function bed(){
    let i=p.world?5:p.people<=20?1:-1;
    if(!live||i<0||!samples[i]){if(loop){try{loop.stop()}catch{}loop=null;loopId=-1}return}
    if(loopId!==i){if(loop)try{loop.stop()}catch{}loop=ctx.createBufferSource();loop.buffer=samples[i];loop.loop=true;loop.connect(amb);loop.start();loopId=i}
    ramp(amb.gain,crowdVolume(),duck?.3:.45)
  }
  const old={...base};
  Object.assign(base,{
    preload,
    place(place){p=place;old.place({...place,people:p.world&&samples[5]?0:place.people});wet.gain.value=p.inside?.41:0;bed()},
    listen(x,z){ear={x,z};old.listen(x,z)},
    open(on){if(live&&!on){for(let s of sources)try{s.stop()}catch{}duck=false;attack=0;hold=0}live=on;bed();old.open(on?(duck?.10:loopId>=0?.30:1):0)},
    whistle(kind='start'){let a=kind==='full'?[0,.34,.68]:kind==='half'?[0,.34]:[0];if(!samples[4])return old.whistle(kind);a.forEach((at,k)=>play(4,{o:.08,len:k===a.length-1?.85:.31,v:.24,at,x:ear.x-5}))},
    kick(kind='pass',x=0,z=0,v=1){let shot=kind==='shot',offset=shot?4.35:[.17,2.97,5.35][passIndex++%3];if(!play(0,{o:offset,len:shot?.8:.55,v:v*(shot?1:kind==='tap'?.39:kind==='drive'?.68:.54),x,z,sp:.95+Math.random()*.10}))old.kick(kind,x,z,v)},
    net(x=0){if(!play(2,{o:.07,len:1.25,v:.54,x}))old.net(x)},
    glove(x=0,held=true){if(!play(13,{o:.09,len:1.1,v:.69,x}))old.glove(x,held)},
    cheer(people,joy=1){let i=p.world?6:people<=20?3:-1;if(i<0||!play(i,{o:i===3?.36:0,len:i===3?4:5.5,v:(i===3?.46:.88)*joy,at:.18,pan:i===3?-.26:0,room:false}))old.cheer(people,joy);hold=now()+4;bed()},
    ooh(people,x=0){if(!p.world||!play(14,{v:.56,pan:0,room:false}))old.ooh(people,x)},
    lean(v){attack=v;if(!p.world||!samples[5])old.lean(v);bed()},
    greet(people){if(!p.world||!samples[5])old.greet(people)},
    shoe(x,z){if(!p.inside||now()-lastShoe<.75)return;lastShoe=now();play(7,{o:[0,.55,1.32][Math.floor(Math.random()*3)],len:.43,v:.29,x,z})},
    penaltyPrepare(){duck=true;attack=0;old.open(.10);bed()},
    penaltyResult(k,x,side){duck=false;hold=now()+2.6;old.open(loopId>=0?.3:1);bed();if(k==='goal'){base.net(x);base.cheer(p.people,side===0?1:.55)}else{if(k==='save'||k==='block')base.glove(x);else if(k==='post'||k==='bar')old.post(x);if(!play(14,{v:p.world?.84:p.people>20?.34:.12,room:false,pan:0,at:.15}))old.ooh(p.people,x)}},
    podiumFeint(kind){if(kind==='kettle')play(8,{o:.56,len:.56,v:1.2,room:false});else play(12,{o:.1,len:.68,v:.46,pan:-.45,room:false})},
    podiumLift(kind){let i={kettle:3,league1:9,league2:10,cup:10,world:6}[kind];if(!play(i,{o:i===3?.36:i===9?.2:i===10?.55:0,v:kind==='world'?.88:.79,room:false,pan:0}))old.cheer(Math.max(60,p.people),1);
      if(kind==='league2'||kind==='world')play(11,{o:.78,len:3,v:.44,pan:-.5,room:false});
      if(kind==='world'){play(11,{o:.78,len:3,v:.36,pan:.6,at:.2,room:false});play(10,{o:.6,v:.49,at:1.1,room:false})}
      if(kind==='cup')play(9,{o:.26,v:.52,pan:.36,at:.25,room:false});
      if(kind!=='kettle')play(12,{o:.1,len:.8,v:.64,pan:-.4,at:1.2,room:false});
      if(kind==='kettle')play(3,{o:.36,v:.49,pan:-.35,at:2.5,room:false});
    }
  });
  preload();return base
}
