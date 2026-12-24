// One shared output for courtside audio. Only live match events reach this mixer.
const courtSound=(()=>{
  const button=document.getElementById('mute'),slider=document.getElementById('volume')
  const check=document.getElementById('soundCheck'),status=document.getElementById('audioStatus')
  const hint='소리가 안 들리면 미디어 음량과 무음 모드를 확인하세요.'
  const Context=window.AudioContext||window.webkitAudioContext
  let ctx,bus,active=false,volume=55,last=55,session=0
  const clips={},playing=new Set(),recent={}
  try{
    const value=localStorage.getItem('jfc-volume')
    if(value!==null&&+value>=0&&+value<=100)volume=+value
  }catch{}
  function display(){
    if(volume)last=volume
    check.disabled=!volume
    status.textContent=volume?hint:'현장음을 켠 뒤 소리를 확인하세요.'
    slider.value=volume
    button.textContent=volume?'현장음 켜짐':'현장음 꺼짐'
    button.setAttribute('aria-pressed',String(!!volume))
    document.getElementById('level').textContent=volume+'%'
    if(bus)bus.gain.setTargetAtTime(volume/100,ctx.currentTime,.015)
  }
  function load(name){
    if(!clips[name]){
      const context=ctx
      clips[name]=fetch('sounds/'+name+'.mp3').then(r=>{
        if(!r.ok)throw Error(r.status)
        return r.arrayBuffer()
      }).then(bytes=>context.decodeAudioData(bytes)).catch(()=>{
        if(ctx===context){
          delete clips[name]
          status.textContent='음원을 불러오지 못했어요. 연결을 확인하고 다시 눌러주세요.'
        }
        return null
      })
    }
    return clips[name]
  }
  function recover(){
    if(!ctx||!volume||ctx.state==='running'||ctx.state==='closed')return
    ctx.resume().catch(()=>{status.textContent='소리 확인 버튼을 다시 눌러주세요.'})
  }
  function unlock(){
    if(!Context||!volume)return false
    // Request media routing and resume directly in the tap, before network awaits.
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    try{
      if(!ctx||ctx.state==='closed'){
        ctx=new Context()
        bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.value=volume/100
        ctx.onstatechange=()=>{
          if(active&&!document.hidden&&ctx.state!=='running')status.textContent='소리 재생이 중단됐어요. 휘슬로 다시 확인하세요.'
        }
      }
      recover()
      for(const name of ['end','kick','room','goal','shoe'])load(name)
      return true
    }catch{
      status.textContent='오디오를 시작하지 못했어요. 다시 눌러주세요.'
      return false
    }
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
    const buffer=await load(name)
    if(!buffer||id!==session||!volume||document.hidden)return
    if(name!=='room'&&name!=='end'&&performance.now()-now>250)return
    const src=ctx.createBufferSource(),level=ctx.createGain()
    src.buffer=buffer;src.loop=name==='room';src.playbackRate.value=rate
    level.gain.value=gain
    src.connect(level);level.connect(bus)
    playing.add(src);src.onended=()=>{playing.delete(src);src.disconnect();level.disconnect()}
    if(length)src.start(0,0,length)
    else src.start()
    return true
  }
  function begin(kickoff){
    stop();active=true
    if(!unlock())return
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
  check.onclick=async()=>{
    // A running context may still have a frozen output after a phone interruption.
    stop()
    if(ctx){
      ctx.onstatechange=null
      if(ctx.state!=='closed')ctx.close().catch(()=>{})
      ctx=null;bus=null
    }
    status.textContent='휘슬 준비 중…'
    if(!unlock())return
    active=running
    if(active)play('room',.47)
    const id=session,start=ctx.currentTime
    if(await play('end',.32,1,.64))setTimeout(()=>{
      if(id!==session)return
      status.textContent=ctx.state==='running'&&ctx.currentTime>start?
        '휘슬 재생을 요청했어요. '+hint:'재생이 중단됐어요. 다시 눌러주세요.'
    },750)
  }
  document.addEventListener('click',()=>{if(active)recover()},true)
  button.onclick=()=>adjust(volume?0:last)
  slider.oninput=()=>adjust(+slider.value)
  display()
  if(!Context){check.disabled=slider.disabled=button.disabled=true;button.textContent='소리 미지원'}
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
