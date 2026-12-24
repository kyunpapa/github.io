// One shared output for courtside audio. Only live match events reach this mixer.
const courtSound=(()=>{
  const button=document.getElementById('mute'),slider=document.getElementById('volume')
  const Context=window.AudioContext||window.webkitAudioContext
  let ctx,bus,active=false,volume=55,last=55,session=0
  const clips={},playing=new Set(),recent={}
  try{
    const value=localStorage.getItem('jfc-volume')
    if(value!==null&&+value>=0&&+value<=100)volume=+value
  }catch{}
  function display(){
    if(volume)last=volume
    slider.value=volume
    button.textContent=volume?'현장음 켜짐':'현장음 꺼짐'
    button.setAttribute('aria-pressed',String(!!volume))
    document.getElementById('level').textContent=volume+'%'
    if(bus)bus.gain.setTargetAtTime(volume/100,ctx.currentTime,.015)
  }
  function unlock(){
    if(!Context||!volume)return
    if(!ctx){
      ctx=new Context()
      bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.value=volume/100
      for(const name of ['end','kick','room','goal','shoe']){
        clips[name]=fetch('sounds/'+name+'.mp3').then(r=>r.arrayBuffer())
          .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>null)
      }
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }
  function stop(){
    session++;active=false
    for(const source of playing)source.stop()
    playing.clear()
  }
  async function play(name,gain,rate=1,length=0,gap=0){
    if(!ctx||!volume||document.hidden||!active&&name!=='end')return
    const now=performance.now(),id=session
    if(now-recent[name]<gap)return
    recent[name]=now
    const buffer=await clips[name]
    if(!buffer||id!==session||!volume||document.hidden)return
    if(name!=='room'&&name!=='end'&&performance.now()-now>250)return
    const src=ctx.createBufferSource(),level=ctx.createGain()
    src.buffer=buffer;src.loop=name==='room';src.playbackRate.value=rate
    level.gain.value=gain
    src.connect(level);level.connect(bus)
    playing.add(src);src.onended=()=>{playing.delete(src);src.disconnect();level.disconnect()}
    if(length)src.start(0,0,length)
    else src.start()
  }
  function begin(kickoff){
    stop();active=true
    try{unlock()}catch{return}
    if(kickoff)play('end',.29,1,.32)
    play('room',.47)
  }
  function adjust(value){
    const resume=!volume&&value
    volume=value;display()
    try{localStorage.setItem('jfc-volume',volume)}catch{}
    if(!volume)stop()
    else if(resume&&running)begin(false)
  }
  button.onclick=()=>adjust(volume?0:last)
  slider.oninput=()=>adjust(+slider.value)
  display()
  if(!Context){slider.disabled=button.disabled=true;button.textContent='소리 미지원'}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  return {begin,stop,
    finish(half){stop();play('end',.31,1,half?.64:0)},
    strike(shot){play('kick',shot?1:.54,shot?.87:1.04,0,75)},
    event(type){
      if(type==='goal')play('goal',.85)
      if(type==='skill'||type==='turn')play('shoe',.39,type==='skill'?1.1:.95,0,680)
      if(type==='catch'||type==='parry'||type==='block')play('kick',.37,.76,0,85)
    }
  }
})()
