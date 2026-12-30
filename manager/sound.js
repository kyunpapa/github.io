let soundOn=true,court=null,soundCtx=null,noteTimer=0
try{soundOn=localStorage.getItem('jfc-sound')!=='off'}catch{}
const soundPlace=()=>{const m=tie?moodOf(tie.c):casualMood();return {world:!!tie&&onWorld(tie.c),inside:!!tie&&onWorld(tie.c)||venue==='in',league:Math.min(2,tie?gradeNow(tie.c):0),wet:m.wet||'',night:!!m.night,part:m.part,look:m.look,cold:tie?isCold(tie.c):/snow|blizzard/.test(m.look)||[10,11,0,1,2].includes(new Date().getMonth()),people:tie?crowdOf(tie.c):3}}
// Phones only allow sound from a tap, so the first tap anywhere wakes it up.
function wakeSound(){
  if(!soundOn)return
  try{
    if(!soundCtx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{soundCtx=new A({latencyHint:'balanced'})}catch{soundCtx=new A()};if(navigator.audioSession)try{navigator.audioSession.type='ambient'}catch{}court=fieldAudio(soundCtx)}
    if(soundCtx.state!=='running')soundCtx.resume()?.catch?.(()=>{})
  }catch{court=null}
}
const audible=()=>soundOn&&court&&soundCtx.state==='running'&&view==='match'
/* Match events play only the approved sample pack. Events without a new clip stay silent. */
function hear(event,side,msg=''){
  if(!audible()||speed>=5&&!['goal','full','half','start','wood','inoff','restart'].includes(event))return;
  const x=sim.ball.x,z=sim.ball.z,p=soundPlace();court.place(p);
  if(event==='start'||event==='half'||event==='full')court.whistle(event);
  else if(event==='goal'){court.net(x,z);court.cheer(p.people,tie&&side===1?.35:1)}
  else if(event==='foul')court.whistle('foul');
  else if(event==='restart'&&/(?: · )(?:코너킥|킥인|골키퍼 재개)$/.test(msg))court.whistle('out');
  else if(event==='catch'||event==='parry'){court.glove(x,event==='catch');if(event==='parry')court.ooh(p.people,x)}
  else if(event==='wood'||event==='inoff'){court.post(x,z);if(event==='wood'&&!so)court.ooh(p.people,x)}
  else if(event==='miss')court.ooh(p.people,x);
  else if(event==='slide')court.kick('tap',x,z,.8);
  else if(event==='block')court.kick('drive',x,z,.7);
}
let lastFlight=null,celebrationEngine=null,celebrationAt=null,celebrationActive=false;
// party.t is negative during the run-up. The actual pose starts at t=0.
// Call every simulation step so the reaction follows the animation, not the goal event.
function hearCelebration(){
  const party=sim.party;
  if(!party||party.t<0){
    if(celebrationActive){court?.stopTeamCheer();celebrationActive=false}
    return;
  }
  if(celebrationEngine!==sim||celebrationAt!==sim.result?.at){
    court?.stopTeamCheer();celebrationEngine=sim;celebrationAt=sim.result?.at;celebrationActive=false;
  }
  if(celebrationActive||party.t<.38)return;
  celebrationActive=true;
  if(audible()&&party.t<1.3){
    const {x,z,s}=party.p;court.place(soundPlace());court.teamCheer(x,z,tie&&s===1?.72:1);
  }
}
function hearBall(){
  hearCelebration();
  const f=sim.flight,b=sim.ball,keeper=f?.delivery||f?.by?.i<0,ok=audible()&&(speed<5||keeper);
  if(f&&f!==lastFlight&&!f.wind){
    lastFlight=f;
    if(ok&&f.kind!=='loose'){
      if(f.delivery){court.delivery(f.delivery,b.x,b.z)}else{
        const v=Math.hypot(f.vx,f.vz);
        court.kick(f.kind==='shot'?'shot':v>15?'drive':v>9?'pass':'tap',b.x,b.z,keeper?1.12:1);
        if(v>9&&Math.random()<.65)court.shoe(b.x,b.z);
      }
    }
  }
}
function renderSound(){
  const b=$('soundKey');b.setAttribute('aria-pressed',soundOn);b.setAttribute('aria-label',soundOn?'소리 끄기':'소리 켜기')
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z"/>'+(soundOn?'<path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/>':'<path d="m16 9.8 4.4 4.4M20.4 9.8 16 14.2"/>')+'</svg>'
}
function note(text){const n=$('soundNote');n.textContent=text;n.hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.hidden=true,2600)}
function setSound(on){
  soundOn=on;try{localStorage.setItem('jfc-sound',on?'on':'off')}catch{}
  if(on)wakeSound();else{court?.open(false);soundCtx?.suspend()}renderSound()
  note(on?'소리 켜짐. 휴대폰이 무음이면 안 들려요':'소리 꺼짐')
  if(on)setTimeout(()=>audible()&&court.whistle('start'),120)
}
$('soundKey').onclick=()=>setSound(!soundOn)
for(const e of ['click','touchend','keydown'])document.addEventListener(e,wakeSound,{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(!soundCtx)return;if(document.hidden)soundCtx.suspend();else if(soundOn)soundCtx.resume()?.catch?.(()=>{})})
setInterval(()=>{
  if(!court||soundCtx.state!=='running')return
  const live=audible()&&(running||!!show),p=soundPlace();if(live)court.place(p);court.open(live);if(!live)return;if(so?.now&&!sim.flight&&!sim.shoot?.end)court.penaltyPrepare()
  if(stage&&!flat){const c=stage.parts.camera.position;court.listen(c.x*.8,Math.max(12,c.z))}else court.listen(0,24)
  if(running&&!so&&p.people>20)court.lean(Math.max(0,Math.min(1,(Math.abs(sim.ball.x)-6)/11)))
},500)
