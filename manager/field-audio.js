/* Recorded-style match FX. Samples loaded once, then reused by the existing simulation events. */
function fieldAudio(ctx){
  const samples={},requests={},sources=new Set(),now=()=>ctx.currentTime;
  const bus=ctx.createGain(),amb=ctx.createGain(),env=ctx.createGain(),lim=ctx.createDynamicsCompressor(),send=ctx.createConvolver(),wet=ctx.createGain();
  lim.threshold.value=-10;lim.ratio.value=5;bus.gain.value=.85;amb.gain.value=0;env.gain.value=0;wet.gain.value=0;
  amb.connect(bus);env.connect(bus);send.connect(wet);wet.connect(bus);bus.connect(lim).connect(ctx.destination);
  // Keep the indoor impulse short and use a single shared convolution for positional effects.
  const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*2.2),ctx.sampleRate);
  for(let c=0;c<2;c++){let d=ir.getChannelData(c);for(let i=0;i<d.length;i++){let t=i/ctx.sampleRate;if(t>.037)d[i]=(Math.random()*2-1)*Math.exp(-3.25*t)}}
  send.buffer=ir;
  function load(i){return requests[i]??=fetch('field-audio/'+i+'.wav').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>samples[i]=b).catch(()=>null)}
  const preload=async()=>{for(const group of [[0,2,4,22,18,19,20,21,17],[1,3,5,6,7,13,14],[8,9,10,11,12]])await Promise.all(group.map(load))};
  let p={people:0,league:0},ear={x:0,z:24},crowdLoop={source:null,id:-1},envLoop={source:null,id:-1},live=false,duck=false,attack=0,hold=0,lastShoe=0,passIndex=0;
  function ramp(param,v,tc=.12){param.cancelScheduledValues(now());param.setTargetAtTime(v,now(),tc)}
  function play(i,{o=0,len=10,v=1,x=0,z=0,at=0,pan=null,room=true,sp=1}={}){
    let b=samples[i];if(!b||o>=b.duration||!hasCrowd()&&crowdClips.has(i))return false;
    let s=ctx.createBufferSource(),g=ctx.createGain(),st=ctx.createStereoPanner?.(),t=now()+.005+at,dt=Math.min(len,b.duration-o)/sp;
    s.buffer=b;s.playbackRate.value=sp;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+Math.max(0,dt-.035));g.gain.linearRampToValueAtTime(0,t+dt);
    s.connect(g);if(st){st.pan.value=pan??Math.max(-.8,Math.min(.8,(x-ear.x)/22));g.connect(st);st.connect(bus);if(room&&p.inside)st.connect(send)}else{g.connect(bus);if(room&&p.inside)g.connect(send)}
    s.spectator=crowdClips.has(i);s.teamReaction=i===20;sources.add(s);s.onended=()=>{sources.delete(s);s.disconnect();g.disconnect();st?.disconnect()};s.start(t,o,Math.min(len,b.duration-o));return true;
  }
  // Local league has no spectator stands, in either venue.
  const crowdClips=new Set([1,3,5,6,9,10,14]),hasCrowd=()=>!!p.world||p.league>0;
  function crowdVolume(){return duck?(arena()?.024:.09):p.inside&&p.people>20?(now()<hold?.23:.24+.28*attack):.85}
  function updateLoop(slot,id,gain,volume){
    if(!live||id<0||!samples[id]){
      if(slot.source){try{slot.source.stop()}catch{}slot.source=null;slot.id=-1}
      return;
    }
    if(slot.id!==id){
      if(slot.source)try{slot.source.stop()}catch{}
      const source=ctx.createBufferSource();source.buffer=samples[id];source.loop=true;source.connect(gain);
      source.onended=()=>source.disconnect();source.start();slot.source=source;slot.id=id;
    }
    ramp(gain.gain,volume,duck?.3:.45);
  }
  function bed(){
    // Environment is selected only from the physical surface. Crowd is an independent layer.
    const roomId=p.inside?(hasCrowd()?-1:17):21;
    const roomGain=p.inside?.14:hasCrowd()?.36:.72;
    updateLoop(envLoop,roomId,env,roomGain);
    const crowdId=hasCrowd()?(p.inside&&p.people>20?5:1):-1;
    updateLoop(crowdLoop,crowdId,amb,crowdVolume());
  }
  const arena=()=>p.inside&&p.people>20;
  const api={
    preload,
    place(place){const was=hasCrowd();p=place;if(was&&!hasCrowd())for(const s of sources)if(s.spectator)try{s.stop()}catch{}wet.gain.value=p.inside?.41:0;bed()},
    listen(x,z){ear={x,z}},
    open(on){if(live&&!on){for(let s of sources)try{s.stop()}catch{}duck=false;attack=0;hold=0}live=on;bed()},
    whistle(kind='start'){let a=kind==='full'?[0,.34,.68]:kind==='half'?[0,.34]:[0];a.forEach((at,k)=>play(4,{o:.08,len:kind==='out'?.32:k===a.length-1?.85:.31,v:kind==='out'?.22:.24,at,x:ear.x-5}))},
    kick(kind='pass',x=0,z=0,v=1){let shot=kind==='shot',offset=shot?4.35:[.17,2.97,5.35][passIndex++%3];play(0,{o:offset,len:shot?.8:.55,v:v*(shot?1:kind==='tap'?.39:kind==='drive'?.68:.54),x,z,sp:.95+Math.random()*.10})},
    post(x=0,z=0){play(22,{len:1.57,v:.87,x,z,sp:.985+Math.random()*.03})},
    net(x=0,z=0){play(2,{o:.07,len:.27,v:.41,x,z});play(19,{len:1.4,v:.73,x,z,at:.10})},
    delivery(kind,x=0,z=0){play(18,{len:1.05,v:kind==='roll'?.53:.83,x,z,sp:kind==='roll'?.91:1})},
    teamCheer(x=0,z=0,joy=1){play(20,{len:1.15,v:.76*joy,x,z})},
    stopTeamCheer(){for(const s of sources)if(s.teamReaction)try{s.stop()}catch{}},
    glove(x=0,held=true){play(13,{o:.09,len:1.1,v:.69,x})},
    cheer(people,joy=1){let i=arena()?6:people<=20?3:9;play(i,{o:i===3?.36:i===9?.2:0,len:i===3?4:5.5,v:(i===3?.46:i===9?.65:.88)*joy,at:.18,pan:i===3?-.26:0,room:false});hold=now()+4;bed()},
    ooh(people,x=0){if(people>20)play(14,{v:arena()?.56:.24,pan:0,room:false})},
    lean(v){attack=v;bed()},
    shoe(x,z){if(!p.inside||now()-lastShoe<.75)return;lastShoe=now();play(7,{o:[0,.55,1.32][Math.floor(Math.random()*3)],len:.43,v:.29,x,z})},
    penaltyPrepare(){duck=true;attack=0;bed()},
    penaltyResult(k,x,side){duck=false;hold=now()+2.6;bed();if(k==='goal'){api.net(x);api.cheer(p.people,side===0?1:.55)}else{if(k==='save'||k==='block')api.glove(x);play(14,{v:arena()?.84:p.people>20?.34:.12,room:false,pan:0,at:.15})}},
    podiumFeint(kind){if(kind==='kettle')play(8,{o:.56,len:.56,v:1.2,room:false});else play(12,{o:.1,len:.68,v:.46,pan:-.45,room:false})},
    podiumLift(kind){if(kind==='kettle'){play(8,{o:1.34,len:.58,v:1.0,room:false});return}let i={league1:9,league2:10,cup:10,world:6}[kind];play(i,{o:i===3?.36:i===9?.2:i===10?.55:0,v:kind==='world'?.88:.79,room:false,pan:0});
      if(kind==='league2'||kind==='world')play(11,{o:.78,len:3,v:.44,pan:-.5,room:false});
      if(kind==='world'){play(11,{o:.78,len:3,v:.36,pan:.6,at:.2,room:false});play(10,{o:.6,v:.49,at:1.1,room:false})}
      if(kind==='cup')play(9,{o:.26,v:.52,pan:.36,at:.25,room:false});
      if(kind!=='kettle')play(12,{o:.1,len:.8,v:.64,pan:-.4,at:1.2,room:false});
    },
    thunder(){} // Weather FX were legacy-only; preserve the renderer callback silently.
  };
  preload();return api
}
