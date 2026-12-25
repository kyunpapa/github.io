// Match the visible ball, post radius and goal frame in arena.js.
const BALL_R=.135,GROUND=BALL_R+.023
function goalPlane(z,y){
 const lateral=Math.abs(z)
 if(lateral>1.9+BALL_R+.07)return 'wide'
 if(y>2.2+BALL_R+.07)return 'high'
 if(Math.abs(y-2.2)<=BALL_R+.07)return 'bar'
 if(Math.abs(lateral-1.9)<=BALL_R+.07)return 'post'
 return 'goal'
}
function shotHeight(f,time){
 const u=Math.min(1,time/f.total)
 return GROUND+u*f.rise+4.905*f.total*f.total*u*(1-u)
}
function skillChoice(f,p,gap,width,roll){
 if(width>6.5||gap<1.5)return roll<.64?3:2
 if(f>p+2)return roll<.46?1:roll<.84?0:2
 if(p>f+2)return roll<.5?2:roll<.87?3:0
 return Math.floor(roll*4)
}
function skillStyle(x){
 return x.f>x.p+2?'스텝오버 · 바디 페인트':x.p>x.f+2?'더블 터치 · 발바닥 끌기':'상황에 맞춘 혼합 드리블'
}
// Pitch coordinates in metres. One simulation step is 1/40 second.
function matchEngine(teams,slots,tactic,emit,random=Math.random,pattern=()=>'auto',fatigue=1,party=null){
 const dt=.025, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const sideName=['그린','레드'],keepers=sideName.map(n=>({name:n+' GK',energy:100,f:4,p:10,ca:105})),group=[[],[]],all=[],ball={x:0,z:0,y:GROUND}
 const stats=[0,1].map(()=>({shots:0,goals:0,saves:0,catches:0,parries:0,claims:0,throws:0,passes:0,hits:0,steals:0,pos:0,xg:0,moves:0,beaten:0,oneOnOnes:0,oneGoals:0,wood:0,misses:0,pivotTries:0,pivotReceptions:0,pivotLinks:0,paraTries:0,paraReceptions:0,paraLinks:0,turns:0,farPost:0}))
 let owner,flight,delay=0,restart=null,held=0,decision=0,chain=0,attack=0,turn=0,assist=null,clock=0,mode=''
 for(let s=0;s<2;s++)for(let i=-1;i<5;i++){
 const p={s,i,d:s?-1:1,x:0,z:0,vx:0,vz:0,kick:0,dive:0,beat:0,heading:0,foot:1,prep:0,power:0,back:false,move:"",lean:0,sweep:0,ax:0,az:0,goal:null,next:0,run:null,spot:i,still:false,rest:0,burst:-9,solo:0,touch:0,through:-9,round:null,safe:-9,trickAt:-9,lastTrick:-1,
 get info(){return i<0?keepers[s]:teams[s][i]},
 get name(){return this.info.name}}
 group[s].push(p);all.push(p)
 }
 const out=(p,msg,event='')=>emit((p.i<0?'':sideName[p.s]+' · ')+p.name+' '+msg,event,p.s)
 // Attributes are 1-20. Anything without a record falls back to the squad average.
 // lift carries match-day condition and morale. mark collects what each player does, for his rating.
 const lift=p=>p.info.lift||0,skill=(p,k)=>(p.info.engine?.[k]??11)+lift(p)
 // Individual preferences bias choices, never technique or accuracy.
 const order=(p,key)=>p.info.orders?.[key]??0
 const mark=(p,v)=>{if(p&&p.i>=0)p.info.mark=(p.info.mark||0)+v}
 // Top speeds sit in the 20-22.6 km/h band measured in elite futsal matches.
 const top=p=>(p.i<0?5.1:5.345+.055*skill(p,'speed'))*(.86+.0014*p.info.energy)
 const WALK=1.2,JOG=2.3,RUN=4
 // Local attack coordinates use +x towards goal for either side.
 let play=null,ready=0
 const forward=p=>p.d*p.x
 const sidePlayers=s=>group[s].slice(1)
 const nearest=(list,to)=>list.reduce((a,b)=>dist(a,to)<dist(b,to)?a:b)
 const leadPoint=(q,t)=>({x:clamp(q.x+q.vx*t,-18.6,18.6),z:clamp(q.z+q.vz*t,-9.2,9.2)})
 // Approximate angle opening and time available to intercept along a proposed lane.
 function readLane(p,end){
   const dx=end.x-p.x,dz=end.z-p.z,len=Math.hypot(dx,dz)||.01
   const speed=13+.31*len
   let margin=2,opening=1,space=10
   for(const r of sidePlayers(1-p.s)){
     const rx=r.x-p.x,rz=r.z-p.z
     const t=clamp((rx*dx+rz*dz)/(len*len),.08,1)
     const time=t*len/speed
     const at=leadPoint(r,Math.min(time,.24))
     const gap=Math.hypot(at.x-p.x-t*dx,at.z-p.z-t*dz)
     const arrival=Math.max(0,gap-.68)/5.8+.13
     margin=Math.min(margin,arrival-time)
     space=Math.min(space,dist(end,at))
     if(rx*dx+rz*dz>0&&Math.hypot(rx,rz)<len+1){
       const angle=(x,z)=>Math.atan2(Math.abs(x*dz-z*dx),x*dx+z*dz)
       const now=angle(rx,rz),soon=angle(rx+(r.vx-p.vx)*.16,rz+(r.vz-p.vz)*.16)
       opening=Math.min(opening,now+.65*(soon-now))
     }
   }
   return {margin,space,score:clamp(margin,-.55,.42)*4+opening*1.5+Math.min(space,4)*.44}
 }
 // Where the receiver will be when the ball arrives, wind-up included.
 const passSpeed=gap=>10.6+.33*gap
 function meetPoint(p,q){
   let t=.3
   for(let n=0;n<3;n++){
     const x=q.x+q.vx*t*.86,z=q.z+q.vz*t*.86
     t=.15+hyp(x-p.x,z-p.z)/passSpeed(dist(p,q))
   }
   t=Math.min(t,1.1)
   return {x:clamp(q.x+q.vx*t*.86,-18.4,18.4),z:clamp(q.z+q.vz*t*.86,-9.1,9.1)}
 }
 // Passing ability sets the spread: 6 sprays it, 16 finds the foot. Pressure makes it worse.
 function spread(p,gap,pressure){
   const weak=clamp((20-p.info.p-lift(p))/9,.05,2),size=(.05+gap*.1*weak**1.5)*(pressure<1.5?1.35:1),pick=()=>(random()+random()-1)*size
   // Weight of pass drifts as well as direction.
   pick.pace=1+(random()+random()-1)*.17*weak
   return pick
 }
 function link(p,q,end,label){
   const pressure=Math.min(...sidePlayers(1-p.s).map(r=>dist(p,r))),off=spread(p,dist(p,end),pressure)
   stats[p.s].passes++
   kick(p,end.x+off(),end.z+off(),(passSpeed(dist(p,end))+1)*off.pace,'pass',q,.14)
   flight.want=end
   mode=label;out(p,'→ '+q.name+' · '+label,'pattern')
 }
 function clearPlay(){
   if(play){play.receiver.back=false;play=null;ready=clock+.62}
 }
 function beginPlay(p){
   const s=p.s,d=p.d,ax=forward(p),focus=pattern(s)
   if(clock<ready||ax< -15||ax>10||p.i<0||clock-turn<.48)return false
   const mates=sidePlayers(s).filter(q=>q!==p)
   const choices=[]
   for(const q of mates){
     const ahead=forward(q)-ax,gap=dist(p,q)
     if(gap<2.6||gap>19)continue
     const pivot=slots(s)[q.i]==='공격'&&ahead>2.7&&forward(q)>1&&Math.abs(q.z)<7.2&&hyp(q.vx,q.vz)<4.6
     const para=Math.abs(q.z)>4.2&&ahead<4&&ahead> -6.5&&Math.abs(p.z-q.z)<8.5&&forward(q)<11
     if(!pivot&&!para)continue
     for(const kind of ['pivot','para']){
       if(kind==='pivot'?!pivot:!para)continue
       const end=kind==='pivot'?{x:clamp(q.x+q.vx*.32-d*Math.min(1.3,gap*.11),-18,18),z:clamp((q.z+q.vz*.32)*.92+p.z*.08,-9,9)}:leadPoint(q,.16)
       const laneInfo=readLane(p,end)
       if(laneInfo.margin<(kind==='pivot'?-.2:-.28)||laneInfo.space<.6)continue
       const score=laneInfo.score+random()*1.55+(focus===kind?3.8:focus==='auto'?0:-2.4)
       choices.push({kind,receiver:q,end,score})
     }
   }
   const choice=choices.sort((a,b)=>b.score-a.score)[0]
   if(!choice||choice.score<1.35||random()>(focus==='auto'?.3:.7))return false
   const {kind,receiver:q,end}=choice
   const rest=mates.filter(o=>o!==q).sort((a,b)=>forward(a)-forward(b))
   const wing=Math.sign(end.z)||Math.sign(p.z)||1
   const cover=rest.shift(),far=rest.sort((a,b)=>a.z*wing-b.z*wing)[0],support=rest.find(o=>o!==far)
   const runner=kind==='para'||forward(p)>forward(q)-10?p:support
   const startX=forward(q)
   play={s,kind,receiver:q,passer:p,runner,wing,cover,far,support,stage:'feed',start:clock,until:clock+4.6,
     runX:clamp(startX+(kind==='para'?8:2.8),ax+3,18),runZ:kind==='para'?wing*8.1:clamp((p.z+q.z)*.5-wing*2.8,-6,6)}
   stats[s][kind+'Tries']++
   link(p,q,end,kind==='pivot'?'피보 투입':'파라 · 측면 연결')
   return true
 }
 function receivePlay(p,why){
   if(!play)return
   const c=play
   if(why!=='pass'||p.s!==c.s){clearPlay();return}
   if(c.stage==='feed'&&p===c.receiver){
     c.stage='hold'
     p.back=c.kind==='pivot'
     decision=p.back?.39:.48
     mode=p.back?'피보 · 등지기':'파라 · 라인 침투'
     stats[p.s][c.kind+'Receptions']++
   }else if(c.stage==='return'&&p===c.runner){
     stats[p.s][c.kind+'Links']++
     c.stage='finish';c.until=clock+2.2;decision=.24
     mode=c.kind==='pivot'?'피보 · 리턴 성공':'파라 · 뒷공간 진입'
     out(p,mode,'pattern')
   }else if(c.stage==='cross'&&p===c.far){
     stats[p.s].farPost++;clearPlay();mode='반대편 포스트';decision=.12
   }else clearPlay()
 }
 function continuePlay(p,pressure){
   const c=play
   if(!c)return false
   const pivot=c.kind==='pivot'
   if(c.stage==='hold'){
     const r=c.runner,d=p.d
     const progressed=(r.x-p.x)*d
     const aligned=pivot?dist(r,p)<7.5&&(r.x-p.x)*d>-5:progressed>.85&&Math.abs(r.z-p.z)<3.2
     if(!aligned&&held<(pivot?1.9:1.7)&&pressure>(pivot?.5:.8)){decision=held+.14;return true}
     const end=pivot?leadPoint(r,.22):{x:d*Math.min(18.25,forward(r)+2.55),z:clamp(.5*(r.z+c.runZ),-8.9,8.9)}
     const laneInfo=readLane(p,end)
     p.back=false
     const defender=nearest(sidePlayers(1-p.s),p)
     const shoulder={x:p.x+d*2,z:p.z+(defender.z>p.z?-1.6:1.6)}
     const room=Math.min(...sidePlayers(1-p.s).map(q=>dist(q,shoulder)))
     if(pivot&&forward(p)>4.5&&room>.95&&(pressure>1.2||laneInfo.margin<-.12||random()<.42)){
       p.vz=defender.z>p.z?-2.6:2.6
       c.stage='turn';decision=held+.36;mode='피보 · 턴';stats[p.s].turns++
       out(p,'수비 옆으로 돌아섭니다','pattern');return true
     }
     if(aligned&&dist(p,end)>1.7&&laneInfo.margin>-.3&&laneInfo.space>.6){
       c.stage='return';c.until=clock+1.8
       link(p,r,end,pivot?'피보 · 떨궈주기':'파라 · 라인 패스');return true
     }
     clearPlay()
   }else if(c.stage==='finish'){
     const far=c.far
     if(forward(p)<12&&pressure>1.45&&held<1.12){
       decision=held+.18;mode='침투 · 골문으로';return true
     }
     if(Math.abs(p.z)>3.2&&forward(p)>7&&forward(far)>8&&readLane(p,far).margin>-.34){
       c.stage='cross';c.until=clock+1.6
       link(p,far,leadPoint(far,.38),'반대편 포스트로 낮게 연결');return true
     }
     clearPlay()
   }else clearPlay()
   return false
 }
 function combinationTarget(p){
   const c=play
   if(!c)return null
   const bx=ball.x*p.d,w=c.wing
   if(p.s!==c.s)return null
   const to=(x,z)=>[x,z,pace(p,hyp(x-forward(p),z-p.z),.8)]
   if(p===c.cover)return to(clamp(bx-7,-13,4),ball.z*.32)
   if(p===c.far)return bx>4||c.stage==='finish'?[clamp(bx+9,6,17.7),-w*1.95,top(p)]:to(clamp(bx+6,-4,17),-w*5.7)
   if(p===c.runner&&p!==owner){
     if(c.kind==='para'&&clock-c.start<.17)return [forward(p)+1,p.z*.7,6.8]
     if(c.kind==='para'&&Math.abs(p.z-c.runZ)>2.3)return [Math.min(c.runX,forward(p)+3.4),c.runZ,7.5]
     return [c.runX,c.runZ,7.5]
   }
   if(p===c.receiver&&c.stage==='hold')return c.kind==='pivot'?[forward(p)+.15,p.z*.96,1.1]:[forward(p)-.8,w*7.3,2.1]
   if(p===c.receiver&&c.stage==='return')return to(clamp(bx+3,-4,16),w*2.4)
   if(p!==owner)return to(clamp(bx-3.5,-12,12),w*3.6)
   return null
 }
 let trick=null,nextTrick=0,alreadyTried=false
 function resetTrick(){
   if(trick){const p=trick.p;p.lean=p.sweep=0;p.move='';trick=null}
 }
 function tryMove(p){
   if(opening||play||p.back||alreadyTried&&clock>p.solo||held<.22||clock<nextTrick||clock<p.trickAt||forward(p)<-10||forward(p)>16||p.info.energy<17)return
   const rivals=sidePlayers(1-p.s),q=nearest(rivals,p)
   const gap=dist(p,q),ahead=(q.x-p.x)*p.d
   if(gap>3.25||gap<.96||ahead<.35||q.beat>0)return
   alreadyTried=true
   const {ca,energy}=p.info,f=p.info.f+lift(p),pass=p.info.p+lift(p)
   const willingness=clock<p.solo?.92:.24+(skill(p,'dribble')-11)*.045+(energy-70)*.002
   if(random()>clamp(willingness,.05,.92))return
   const room=sign=>{
     const target={x:p.x+1.6*p.d,z:p.z+sign*1.95}
     return Math.min(9.6-Math.abs(target.z),...rivals.map(r=>dist(leadPoint(r,.25),target)))
   }
   const left=room(-1),right=room(1),side=left>right?-1:1
   if(Math.max(left,right)<.9)return
   let kind=skillChoice(f,pass,gap,Math.abs(p.z),random())
   if(kind===p.lastTrick)kind=(kind+1+Math.floor(random()*3))%4
   p.lastTrick=kind;p.trickAt=clock+3.6+random()*1.2
   const duration=[.74,.88,.72,.82][kind]
   const name=['바디 페인트','스텝오버','더블 터치','발바닥 끌기'][kind]
   const fx=q.x-p.x,fz=q.z-p.z,fl=Math.hypot(fx,fz)||1
   trick={p,q,side,kind,duration,at:clock,commit:false,fx:fx/fl,fz:fz/fl}
   p.move=name;mode=name;nextTrick=clock+1.55
   p.info.energy=Math.max(12,energy-.42)
   stats[p.s].moves++;out(p,'· '+name+' 시도','skill')
 }
 function moveTarget(p){
   const {side,kind,at,duration,q}=trick
   const t=clamp((clock-at)/duration,0,1),fake=Math.sin(Math.PI*Math.min(1,t/.46))
   const cut=Math.sin(Math.PI*clamp((t-.32)/.68,0,1))
   p.lean=side*(cut*.23-fake*(kind===0?.46:.21))
   p.sweep=kind===1?side*Math.sin(Math.PI*Math.min(1,t/.55)):kind===2?side*(cut-fake)*.7:0
   if(t>.32&&!trick.commit){
     trick.commit=true
     // Touch and quick feet against timing and quick feet.
     const edge=(skill(p,'dribble')-skill(q,'tackle'))*.034+(skill(p,'agility')-skill(q,'agility'))*.024+(p.info.energy-q.info.energy)*.002
     if(dist(p,q)<3&&random()<clamp(.46+edge,.12,.9)){
       q.vz-=side*1.1;q.beat=.55;trick.won=true
     }else trick.lost=random()<clamp(.4-edge,.1,.7)
   }
   // Short steps while the defender is set, then a sharp change of speed.
   const drive=t<.4?(kind===3?-.7:.5):3.4
   return [forward(p)+drive,p.z+side*(cut*3.2-fake*.5),t<.4?1.7:top(p)]
 }
 function skillTouch(p){
   const {at,duration,kind,side,q}=trick,t=(clock-at)/duration
   if(t>=1){
     if(trick.won&&dist(p,q)>.7){
       stats[p.s].beaten++;mark(p,.22);p.touch=.0;mode='돌파 성공';out(p,'· '+p.move+'로 수비를 따돌립니다','skill')
       // Beaten: accelerate into the space before looking up again.
       p.solo=clock+1.5;p.next=0;resetTrick();decision=held+.75;return
     }
     mode='볼 간수'
     p.solo=0;resetTrick();decision=held+.09;return
   }
   if(trick.lost&&t>.55&&dist(p,q)<1.7){p.solo=0;take(q,'steal');return}
   const cut=Math.sin(Math.PI*clamp((t-.31)/.69,0,1))
   const fake=Math.sin(Math.PI*Math.min(t/.42,1))
   const ahead=.42+.2*cut-(kind===3?.55*fake:kind===1?.18*fake:0),across=side*(cut*.5-fake*[.06,.09,.38,.22][kind])
   const {fx,fz}=trick,o=Math.sign(fx)||1
   ball.x=p.x+fx*ahead-fz*o*across
   ball.z=clamp(p.z+fz*ahead+fx*o*across,-9.95,9.95)
 }
 function take(p,why){
 resetTrick();alreadyTried=false;p.run=null;p.next=0
 p.kick=p.prep=0
 if(attack!==p.s||why==='start'){turn=clock;chain=0;assist=null;react()}
 if(p.i<0){
   clearPlay()
   // Hand control is exclusive. Drop the incoming flight before any further collisions.
   owner=p;flight=null;attack=p.s;held=0;assist=null;chain=0
   p.dive=p.kick=p.vx=p.vz=0
   stats[p.s].claims++
   decision=tactic(p.s)===2?1.05:1.4
   mode='GK 확보'
   carry(p)
   out(p,why==='save'?'슈팅을 품에 안습니다':'공을 안전하게 확보합니다','catch')
   return
 }
 if(why==='steal'){const loser=owner&&owner.s!==p.s&&owner.i>=0?owner:null;p.safe=clock+.75;if(loser)loser.beat=Math.max(loser.beat,.5);stats[p.s].steals++;mark(p,.2);if(owner&&owner.s!==p.s)mark(owner,-.2);else if(flight?.kind==='pass')mark(flight.by,-.14);out(p,random()<.5?'가로채기! 곧바로 역습합니다':'볼 탈취, 전방으로 전환','turn')}
 if(why==='second')out(p,'세컨드 볼을 따냅니다')
 if(why==='pass'&&p===flight?.to&&!play){
   // A poor first touch runs away from the receiver.
   const near=Math.min(...sidePlayers(1-p.s).map(q=>dist(p,q)))
   if(random()<clamp((15-skill(p,'touch'))*.014,.004,.15)*(near<1.8?1.5:.8)){
     const a=Math.atan2(flight.vx,flight.vz)+(random()-.5)*1.6
     kick(p,p.x+Math.sin(a)*2,p.z+Math.cos(a)*2,3.6,'loose');attack=p.s;mode='트래핑 실수';mark(p,-.18);return
   }
 }
 if(why==='pass'){stats[p.s].hits++;if(flight?.by.s===p.s)mark(flight.by,.045);chain++;assist=flight.name;if(chain%3===0)out(p,chain+'회 연속 패스 · 빈틈을 찾습니다')}
 owner=p;attack=p.s;held=0;flight=null
 p.round=null;p.through=-9
 decision=why==='start'?.55:through(p)?.24:why==='steal'?.38+random()*.4:.55+random()*.75
 mode=why==='steal'?'역습':why==='start'?'킥오프':'빌드업'
 receivePlay(p,why)
 if(why==='steal')counter(p)
 }
 // Change ends only at half-time. Goal restarts keep the current direction.
 function secondHalf(){
   flow.x=flow.z=0
   for(const p of all){
     p.d=p.s?1:-1
     p.round=null;p.safe=p.through=-9;p.solo=0;p.back=false
   }
   kickoff(1)
 }
 function kickoff(s){
 verdict=null;nextTrick=0
 clearPlay();ready=clock+.9
 all.forEach(p=>{
 const i=p.i
 p.x=p.d*[-18.65,-12,-12,-6,-6,p.s===s?-.52:-3.4][i+1]
 p.z=[0,-5,5,-6,6,0][i+1];p.heading=p.d*Math.PI/2;p.vx=p.vz=p.ax=p.az=p.kick=p.prep=p.beat=p.dive=0
 p.goal=p.run=null;p.next=0;p.spot=i;p.still=true
 })
 scene=null;free=false;marks[0]=marks[1]=null
 delay=0;restart=null;take(group[s][5],'start');free=opening=true;Object.assign(ball,{x:0,z:0,y:GROUND})
 }
 function stop(time,fn,label){clearPlay();resetTrick();delay=time;restart=fn;owner=null;flight=null;mode=label}
 function lane(a,b,p){
 const x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z+.01),0,1)
 return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z)
 }
 // +Z is the local forward axis. The striking foot is offset along local X.
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function aim(f){
   const dx=f.x-ball.x,dz=f.z-ball.z,length=Math.hypot(dx,dz)||.001
   f.vx=dx*f.speed/length;f.vz=dz*f.speed/length
   f.total=length/f.speed
 }
 function kick(p,x,z,speed,kind,to=null,loft=.2){
   // Nobody aims at his own feet: keep the target clear of the standing leg.
   if(kind!=='loose'){const gx=x-p.x,gz=z-p.z,g=hyp(gx,gz)||.01;if(g<2.2){x=p.x+gx/g*2.2;z=p.z+gz/g*2.2}}
   const f=flight={by:p,name:p.name,x,z,speed,age:0,kind,to,loft}
   aim(f)
   if(kind==='loose'||p.i<0){
     if(p.i<0&&kind==='pass'){
       p.heading=Math.atan2(f.vx,f.vz);p.kick=.28
     }
     owner=null;return
   }
   const dx=x-p.x,dz=z-p.z
   const desired=Math.atan2(dx,dz)
   const side=Math.sign((ball.x-p.x)*Math.cos(desired)-(ball.z-p.z)*Math.sin(desired))||1
   const offset=.14*side
   const yaw=desired-Math.asin(offset/Math.max(.6,Math.hypot(dx,dz)))
   const turn=wrap(yaw-p.heading)
   const initial=Math.atan2(ball.x-p.x,ball.z-p.z)
   const ticks=Math.ceil(((kind==='shot'?.24:.10)+Math.abs(turn)/15)/dt)
   f.wind={start:p.heading,turn,ticks,step:0,initial,radius:dist(p,ball),
     arc:wrap(yaw+Math.atan2(offset,.51)-initial),offset}
   p.foot=side;p.prep=.001;p.kick=0;p.power=kind==='shot'?1:.62
   free=false
   if(kind==='pass'&&!play)passAndMove(p,to)
 }
 function prepare(f){
   const p=f.by,w=f.wind,t=++w.step/w.ticks
   // Plant the standing foot: brake through the wind-up.
   const brake=Math.max(0,1-5.2*dt/Math.max(.01,Math.hypot(p.vx,p.vz)))
   p.vx*=brake;p.vz*=brake;p.ax=p.az=0
   p.x=clamp(p.x+p.vx*dt,-19.42,19.42);p.z=clamp(p.z+p.vz*dt,-9.65,9.65)
   const u=t*t*(3-2*t),a=w.initial+w.arc*u
   const radius=w.radius+(Math.hypot(.51,.14)-w.radius)*u
   p.prep=t;p.heading=w.start+w.turn*u
   ball.x=p.x+radius*Math.sin(a);ball.z=p.z+radius*Math.cos(a)
   if(w.step<w.ticks)return
   const gx=f.x-p.x,gz=f.z-p.z,yaw=Math.atan2(gx,gz)-Math.asin(w.offset/Math.max(.6,Math.hypot(gx,gz)))
   ball.x=p.x+.51*Math.sin(yaw)+w.offset*Math.cos(yaw);ball.z=p.z+.51*Math.cos(yaw)-w.offset*Math.sin(yaw)
   // Compute release velocity from the actual foot contact, not the player's centre.
   aim(f)
   p.heading=Math.atan2(f.vx,f.vz)
   p.kick=.28;p.prep=0
   f.wind=null;owner=null
 }
 function carry(p){
   ball.x=p.x+p.d*.44;ball.z=p.z;ball.y=1.27
 }
 // Project possible interceptions before committing to the roll or throw.
 function distribute(p){
   const opp=group[1-p.s].slice(1),style=tactic(p.s)
   let best=null
   for(const q of group[p.s].slice(1)){
     const gap=dist(p,q),lead=Math.min(.62,gap/19)
     const x=clamp(q.x+q.vx*lead,-17,17),z=clamp(q.z+q.vz*lead,-8.8,8.8)
     const dx=x-ball.x,dz=z-ball.z,len=Math.hypot(dx,dz)
     if(len<3||dx*p.d<1)continue
     let margin=9,open=9
     for(const r of opp){
       const t=clamp(((r.x-ball.x)*dx+(r.z-ball.z)*dz)/(len*len),0,1)
       const eta=Math.min(.38,t*len/15)
       const mx=r.x+r.vx*eta,mz=r.z+r.vz*eta
       margin=Math.min(margin,Math.hypot(mx-ball.x-dx*t,mz-ball.z-dz*t))
       open=Math.min(open,Math.hypot(mx-x,mz-z))
     }
     const high=margin<1.4||len>13||open<2
     const score=Math.min(open,6)+Math.min(margin,3)*(high?.45:1.2)
       -Math.abs(len-(style===2?17:9))*.28-(high?1:0)+random()*.55
     if(!best||score>best.score)best={q,x,z,high,score,open}
   }
   if(!best){const q=group[p.s][5];best={q,x:p.d*3,z:0,open:0,high:true}}
   if(best.open<1.8&&held<2.3){decision=held+.24;return}
   const {q,x,z,high}=best
   stats[p.s].passes++;stats[p.s].throws++
   const scatter=high?.85:.36
   kick(p,x+(random()-0.5)*scatter,z+(random()-0.5)*scatter,high?14.5:12,'pass',q,high?1.75:0)
   flight.delivery=high?'throw':'roll'
   mode=high?'GK 롱 스로':'GK 짧은 배급'
   out(p,'→ '+q.name+(high?' · 머리 위로 길게 던집니다':' · 옆으로 굴려 줍니다'),'distribution')
 }
 // A dribbler backs himself when there is grass ahead or a single man to beat.
 function goAlone(p,pressure,t){
   if(free||p.i<0||p.info.energy<20)return false
   if(clock<p.solo){decision=held+.22;return true}
   const x=forward(p),foes=sidePlayers(1-p.s),room=9.8-Math.abs(p.z)
   if(x<-13||x>16||held>4.2+skill(p,'dribble')*.12)return false
   const front=foes.filter(q=>{const a=forward(q)*-1-x;return a>-.4&&a<8&&Math.abs(q.z-p.z)<3.2+a*.25})
   const taste=(skill(p,'dribble')-p.info.p-lift(p))*.022+(skill(p,'dribble')-11)*.04+(skill(p,'speed')-11)*.018
   const chance=.13+taste+(front.length===0?.42:front.length===1?.16:front.length===2?-.02:-.12)+(x>3?.06:0)+(t===2?.08:t===3?(x<4?-.14:.06):0)-(pressure<1.1?.05:0)-(room<1.4?.06:0)-(x<-7?.12:0)
   if(random()>clamp(chance+.21*order(p,'carry'),.02,.86))return false
   p.solo=clock+1.1+random()*.7+skill(p,'dribble')*.03;p.next=0;alreadyTried=false
   decision=held+.42;mode=front.length?'1대1 승부':'전진 드리블'
   if(front.length===1)out(p,'직접 몰고 들어갑니다','carry')
   return true
 }
 // Kick-off: the first pass always goes back into the kicking side's own half.
 function openMatch(p){
   opening=false
   const q=sidePlayers(p.s).filter(q=>q!==p&&forward(q)<-2.5)
     .map(q=>({q,v:readLane(p,q).score-Math.abs(dist(p,q)-7)*.14+random()*.7})).sort((a,b)=>b.v-a.v)[0]?.q
   if(!q)return false
   const end=meetPoint(p,q);end.x=p.d*Math.min(-3,p.d*end.x)
   const off=spread(p,dist(p,end),3)
   stats[p.s].passes++;kick(p,end.x+off()*.5,end.z+off()*.5,passSpeed(dist(p,end)),'pass',q,.05);flight.want=end
   mode='킥오프';out(p,'→ '+q.name+' · 킥오프, 뒤로 내줍니다','pattern')
   return true
 }
 // Through on goal: every outfield opponent is behind the carrier or well off his line to the goal.
 function through(p){
   if(free||p.i<0||p.back)return false
   const x=forward(p),run=20-x
   if(x<1||x>18.4)return false
   return sidePlayers(1-p.s).every(q=>{
     const a=-forward(q)-x
     if(q.beat>0||a<-.6)return true
     // Shoulder to shoulder is a duel, not a clear run.
     if(a<.35)return Math.abs(q.z-p.z)>1.5
     // Could he step across before the carrier gets there?
     return Math.abs(q.z-p.z*(1-a/run))>Math.max(1.7,a*.92)
   })
 }
 // One on one with the keeper. Carry it in close, then slot it, go round him or square it.
 function oneOnOne(p,pressure){
   const d=p.d,s=p.s,k=group[1-s][0],x=forward(p),r=hyp(20-x,p.z),out_=20+forward(k),gk=dist(p,k),fin=p.info.f+lift(p)
   if(play)clearPlay()
   if(clock>p.through+1.5)out(p,'골키퍼와 1대1 찬스!','pattern')
   p.through=clock+.45;mode='1대1 찬스'
   if(p.round){
     // Past the keeper: roll it into the empty net.
     if(x>-forward(k)-.2||clock>p.round.until){const won=k.beat>0;p.round=null;finish(p,r,pressure,won?.35:1,won?'빈 골문에 밀어 넣습니다!':'골문을 노립니다!');return}
     decision=held+.06;return
   }
   // Shoot while there is still room between ball and keeper, so the strike is a strike and not a collision.
   const chased=pressure<1.15,near=7.2+(11-fin)*.05
   if(r>near&&gk>4.6&&!(chased&&r<9.5)){decision=held+.06;return}
   // Two against the keeper: give it to the man with the open goal.
   const mate=sidePlayers(s).filter(q=>q!==p&&forward(q)>12.5&&forward(q)<18.8&&Math.abs(q.z)<5&&Math.abs(q.z-p.z)>2&&lane(p,q,k)>.95&&sidePlayers(1-s).every(o=>dist(o,q)>1.3&&lane(p,q,o)>.8))[0]
   if(mate&&random()<.42+(skill(p,'vision')-11)*.04+Math.min(.25,Math.abs(p.z)*.05)){
     const end=meetPoint(p,mate);stats[s].passes++;kick(p,end.x,end.z,passSpeed(dist(p,mate))*1.05,'pass',mate,.05);flight.want=end
     mode='2대1 찬스';out(p,'→ '+mate.name+' · 욕심내지 않고 옆으로 내줍니다','pattern');return
   }
   if(!chased&&out_>1.5&&gk<5.4&&r>3.6&&random()<.17+(skill(p,'dribble')-11)*.035){
     const side=Math.abs(p.z)>1.2?-Math.sign(p.z):random()<.5?-1:1
     p.round={side,until:clock+1.35};stats[s].moves++
     // The keeper commits. Better feet leave him on the floor more often.
     if(random()<clamp(.6+(skill(p,'dribble')-11)*.03,.3,.85)){k.beat=1;k.dive=-side}
     decision=held+.06;out(p,'골키퍼까지 제치려 합니다','skill');return
   }
   finish(p,r,pressure,.55,r<4.5?'침착하게 밀어 넣습니다':'구석을 노립니다!')
 }
 // Everything about a shot except the decision to take it. care below 1 is a player with time to pick his spot.
 function finish(p,r,pressure,care,text){
   const {s,d,info}=p,fin=info.f+lift(p),clear=Math.min(...sidePlayers(1-s).map(q=>lane(p,{x:d*20,z:0},q)))
   const one=care<1,chance=one?clamp(.62-.03*r+.026*(fin-11)-(pressure<1.1?.12:0)+(care<.4?.3:0),.15,.92):clamp(.54-.028*r-.016*Math.abs(p.z)+.024*(fin-11)-(clear<.6?.13:0)-(pressure<1.3?.07:0),.025,.55)
   stats[s].shots++;stats[s].xg+=chance;if(one)stats[s].oneOnOnes++
   const aim=group[1-s][0].z>0?-1:1
   const error=(random()+random()-1)*(1.05+r*.15+(pressure<1.5?.35:0)+(11-fin)*.15+(100-info.energy)*.01)*care
   const z=(random()<(one?.86:.77)?aim:-aim)*(care<.4?.5:one?1.3:1.24)+error
   kick(p,d*20,z,(one?15.5:16)+random()*(one?4:6),'shot',null,.09+random()*(one?.2:.34))
   flight.one=one
   flight.rise=Math.pow(random(),2.45)*(1.87+.055*r+(pressure<1.3?.44:0)-.04*(fin-11))*(one?.72:1)
   mode='슈팅';out(p,text,'shot')
 }
 function choose(p){
 if(opening&&openMatch(p))return
 opening=false
 const {s,d,info}=p,t=tactic(s),opp=group[1-s].slice(1),dx=20-d*p.x,r=Math.hypot(dx,p.z)
 const pressure=Math.min(...opp.map(q=>dist(p,q))),goal={x:d*20,z:0}
 if(through(p)||p.round){oneOnOne(p,pressure);return}
 const afterTurn=play?.stage==='turn'
 if(continuePlay(p,pressure))return
 const clear=Math.min(...opp.map(q=>lane(p,goal,q)))
 // From distance a shot needs a reason: a clean sight of goal, a good long shot, or nobody near.
 const range=skill(p,'long'),eager=r<7?1:clamp(.86-(r-7)*.078+(range-11)*.04+(pressure>2.4?.08:-.05)+(t===3?(r<12?.16:-.05):t===2?.04:0)-Math.abs(p.z)*.02,.015,.8)
 if(p.i>=0&&dx>1&&r<17&&(clear>.3||r<4)&&(afterTurn||random()<clamp(eager+(r<7?0:.24*order(p,'shoot')),.01,1))){finish(p,r,pressure,1,r>10?'중거리 슛!':held<.55?'논스톱 슛!':'골문을 노립니다!');return}
 if(!afterTurn&&goAlone(p,pressure,t))return
 if(!afterTurn&&beginPlay(p))return
 // Patient at the back, direct in the last third.
 const calm=t===3&&d*p.x<4
 let best=-100,target
 for(const q of group[s]){
 if(q===p||q.i<0)continue
 let gap=dist(p,q),open=Math.min(...opp.map(o=>dist(o,q))),space=Math.min(...opp.map(o=>lane(p,q,o)))
 const gain=(q.x-p.x)*d
 let value=.64*readLane(p,meetPoint(p,q)).score*(.7+.03*skill(p,'vision'))+gain*(t===2?.55:calm?.44:t===3?.74:.64)+Math.min(open,5)*.8+Math.min(space,3)*1.6-gap*(t===3?.21:.16)+(q.info.f+lift(q)-10)*.12+(forward(q)>14&&Math.abs(q.z)<3.4&&open>1?1.5:0)+(q.run&&clock>q.run.check&&gain>0?1.7:0)+random()*clamp(5.2-skill(p,'vision')*.24,.5,4.4)-(gap<2?5:0)-(space<.85?5:0)
 const passing=order(p,'pass')
 if(passing<0)value-=.58*gap
 if(passing>0)value+=.54*gain
 if(value>best){best=value;target=q}
 }
 if(p.i>=0&&!free&&held<2.7&&pressure>1.6&&dx>3&&random()<(calm?.3:best<3?.8:.44)){
 decision=held+.38;mode=pressure>4?'전진 드리블':'볼 운반';return
 }
 const q=target,gap=dist(p,q),off=spread(p,gap,pressure),end=meetPoint(p,q)
 stats[s].passes++;kick(p,end.x+off(),end.z+off(),passSpeed(gap)*off.pace,'pass',q,gap>14&&random()<.36?1.62:.18)
 flight.want=end
 mode=Math.abs(q.z-p.z)>9?'측면 전환':(q.x-p.x)*d>7?'전진 패스':'연계'
 if(chain===0||mode==='측면 전환'||mode==='전진 패스')out(p,'→ '+q.name+' · '+mode)
 }
 // ---------------------------------------------------------------- movement
 // Players choose a destination a few times a second, then their body has to
 // get there: acceleration falls with speed, braking and turning are limited.
 let scene=null,free=false,opening=false,cueAt=0
 const flow={x:0,z:0}
 const marks=[null,null]
 const hyp=Math.hypot
 // After a turnover nobody reacts on the same frame.
 function react(){for(const p of all){p.run=null;p.next=Math.max(p.next,clock+.16+random()*.24)};marks[0]=marks[1]=null;for(const p of all)p.spot=p.i}
 function drive(p,x,z,cap,arrive=true){
   const dx=x-p.x,dz=z-p.z,l=hyp(dx,dz)||.001,v=hyp(p.vx,p.vz),best=top(p)
   cap=Math.min(cap,best)
   // Hold still until the target has moved far enough to matter.
   if(arrive&&p.still&&l<1.15&&cap<=RUN)cap=0
   p.still=arrive&&l<(p.still?1.15:.4)
   let want=arrive?Math.min(cap,Math.sqrt(5.6*Math.max(0,l-.1))):cap
   let ux=dx/l*want,uz=dz/l*want
   for(const q of all){
     if(q===p)continue
     const gx=p.x-q.x,gz=p.z-q.z,g=hyp(gx,gz)||.01,r=p.s===q.s?p.run||play?1.5:2.9:.72
     if(g<r){const k=(r-g)*(p.s===q.s?.8:2.6)/g;ux+=gx*k;uz+=gz*k}
   }
   want=hyp(ux,uz)
   if(want>.4){
     // Backpedalling and side-steps are slower than running forwards.
     const off=Math.abs(wrap(Math.atan2(ux,uz)-p.heading)),chase=p.goal?.[3]&&attack!==p.s,limit=off>2?(chase?3.9:3.1):off>1.05?(chase?4.8:4.1):best
     if(want>limit){ux*=limit/want;uz*=limit/want}
   }
   let ax=(ux-p.vx)/dt,az=(uz-p.vz)/dt
   // Cruising changes pace gently; only urgent actions use full power.
   const urgent=cap>RUN+.2||p.i<0||hyp(p.vx,p.vz)>RUN+.7||p===owner&&held>.26&&trick
   const keen=p.i<0?8.5:urgent?3.93+.12*skill(p,'accel')+(p.goal?.[3]&&attack!==p.s?1.1:0):p===owner?3:1.7,brake=urgent?5.3:p===owner?3.6:1.95
   if(v>.45){
     const tx=p.vx/v,tz=p.vz/v,along=ax*tx+az*tz,across=ax*-tz+az*tx
     const a=clamp(along,-brake,Math.max(.25,keen*(1-v/(best+.5)))),c=clamp(across,-3.91-.09*skill(p,'agility'),3.91+.09*skill(p,'agility'))
     ax=a*tx-c*tz;az=a*tz+c*tx
   }else{const m=hyp(ax,az);if(m>keen){ax*=keen/m;az*=keen/m}}
   const ease=p.i<0?.7:.34
   p.ax+=(ax-p.ax)*ease;p.az+=(az-p.az)*ease
   if(p.beat>0){p.ax*=.35;p.az*=.35;p.vx*=.93;p.vz*=.93}
   p.vx+=p.ax*dt;p.vz+=p.az*dt
   if(want<.05&&hyp(p.vx,p.vz)<.12)p.vx=p.vz=0
   p.x=clamp(p.x+p.vx*dt,-19.42,19.42);p.z=clamp(p.z+p.vz*dt,-9.75,9.75)
 }
 function turnBody(p){
   if(p.kick>=.12)return
   // Facing the camera side once they have arrived.
   if(scene?.style&&scene.pose&&p.s===scene.p.s&&p.i>=0&&hyp(p.vx,p.vz)<1.6){p.heading=wrap(p.heading+clamp(wrap((scene.style.move==='stand'||scene.style.move==='roll'?0:Math.atan2(scene.p.x-p.x,scene.p.z-p.z))-p.heading),-dt*8,dt*8));return}
   const v=hyp(p.vx,p.vz),toBall=Math.atan2(ball.x-p.x,ball.z-p.z),travel=Math.atan2(p.vx,p.vz)
   let yaw=toBall
   if(p.i<0)yaw=owner===p?p.d*Math.PI/2:toBall
   else if(p.back)yaw=-p.d*Math.PI/2
   else if(owner===p)yaw=v>.8?travel:Math.atan2(20*p.d-p.x,-p.z*.5)
   else if(trick?.q===p)yaw=toBall
   else if(v>3.35||p.goal?.[3]&&v>1.6)yaw=travel
   // Below a run the hips stay half open towards the ball.
   else if(v>1.2&&attack===p.s)yaw=travel+clamp(wrap(toBall-travel),-1.1,1.1)
   const rate=(owner===p?6.2:7.2)*(.8+.0182*skill(p,'agility'))
   p.heading=wrap(p.heading+clamp(wrap(yaw-p.heading),-dt*rate,dt*rate))
 }
 const pace=(p,e,urgent=1)=>e>9*urgent?top(p):e>5*urgent?RUN:e>2.2?JOG:WALK
 // Earliest point on the ball's path this player can reach.
 function meet(p){
   const f=flight
   if(!f||f.wind)return null
   for(let t=.05;t<1.5;t+=.07){
     const drag=f.kind==='loose'?(1-Math.exp(-t))/t:1
     const x=ball.x+f.vx*t*drag,z=ball.z+f.vz*t*drag
     if(Math.abs(x)>19.6||Math.abs(z)>9.8)break
     const run=Math.max(0,hyp(x-p.x,z-p.z)-.55)
     if(run/Math.max(3.4,.6*top(p)+.5*hyp(p.vx,p.vz))+.1<t)return {x,z,t}
   }
   return null
 }
 // Base positions follow the formation; p.spot lets players swap places.
 function spotAt(s,k,bx,bz){
   const layout=slots(s),role=layout[k],pair=layout.filter(v=>v===role).length===2,sign=layout.indexOf(role)===k?-1:1
   const x=({수비:-5,미드:2,공격:8.2})[role]+.6*bx
   const z=pair?sign*(role==='수비'?5.1:6.9)+bz*.12:role==='공격'?bz*.42:role==='수비'?bz*.2:-Math.sign(bz||1)*4.6
   return [clamp(x,-15,16.8),clamp(z,-8.6,8.6)]
 }
 // Off-ball attacker: step to whichever nearby spot opens the passing lane.
 function openUp(p,x,z){
   if(!owner||owner.i<0||owner.s!==p.s||dist(p,owner)>15)return [x,z]
   let best=null
   const hx=forward(p)-x,hz=p.z-z,options=[[0,0],[0,1.8],[0,-1.8],[1.8,0],[-1.8,0]]
   // Standing still in a good passing lane is a valid choice.
   if(hyp(hx,hz)<4.2)options.push([hx,hz])
   for(const [a,b] of options){
     const at={x:(x+a)*p.d,z:clamp(z+b,-9,9)},view=readLane(owner,at),here=a===hx&&b===hz
     const v=view.score-.14*hyp(a,b)-.13*dist(p,at)+(here?.75:0)
     if(!best||v>best.v)best={v,x:x+a,z:at.z}
   }
   return [best.x,best.z]
 }
 // Every sharp run starts with a check in the other direction.
 function startRun(p,x,z,time){
   const lx=forward(p),fx=lx-Math.sign(x-lx)*1.1,fz=p.z-Math.sign(z-p.z)*.9
   const mates=sidePlayers(p.s).filter(q=>q!==p&&q!==owner&&!q.run)
   if(mates.length){
     // The team-mate nearest the vacated space rotates into it.
     const [bx,bz]=[ball.x*p.d,ball.z]
     const fill=mates.reduce((a,b)=>{const g=q=>{const [u,w]=spotAt(p.s,q.spot,bx,bz);return hyp(u-x,w-z)};return g(a)<g(b)?a:b})
     ;[p.spot,fill.spot]=[fill.spot,p.spot]
   }
   p.run={x:clamp(x,-15,18),z:clamp(z,-8.7,8.7),fx,fz,check:clock+.3,until:clock+time};p.next=0
 }
 // Break after a regain: the two most advanced team-mates go straight away.
 function counter(p){
   const go=tactic(p.s)===2?1:tactic(p.s)===3?.3:.62
   sidePlayers(p.s).filter(q=>q!==p&&q.info.energy>20).sort((a,b)=>forward(b)-forward(a)).slice(0,2).forEach((q,n)=>{
     if(random()>go)return
     q.run={x:Math.min(17.4,Math.max(forward(q),forward(p))+8),z:clamp(n?-Math.sign(p.z||1)*2.2:q.z*.8,-8,8),fx:forward(q)+1,fz:q.z,check:clock+.12,until:clock+2.3};q.next=0
   })
 }
 function passAndMove(p,to){
   if(!to||p.i<0||p.info.energy<22||random()>.5+.32*order(p,'run')+(skill(p,'movement')-11)*.025)return
   const x=forward(p),side=Math.sign(to.z-p.z)||1
   startRun(p,Math.min(17.5,x+6+random()*2),clamp(p.z-side*2.2,-8.5,8.5),1.75)
 }
 function cues(s){
   if(clock<cueAt||play||!owner||owner.i<0||owner.s!==s||held<.25)return
   cueAt=clock+.36
   const mates=sidePlayers(s).filter(q=>q!==owner&&!q.run&&q.info.energy>20)
   if(mates.length<3)return
   const bx=forward(owner),w=Math.sign(owner.z)||1
   if(bx>5&&Math.abs(owner.z)>2.6){
     // Ball wide in the final third: someone attacks the second post.
     const far=mates.filter(q=>forward(q)>bx-8).sort((a,b)=>a.z*w-b.z*w)[0]
     if(far&&forward(far)<16){startRun(far,17.6,-w*1.9,1.8);return}
   }
   const late=turn>clock-3&&tactic(s)===2
   if(random()>(late?.85:.58))return
   const q=mates[Math.floor(random()*mates.length)],x=forward(q),wide=Math.abs(q.z)>4
   if(slots(s)[q.spot]==='수비'&&random()<.72)return
   if(wide&&random()<.55)startRun(q,x+7,-Math.sign(q.z)*1.6,1.7)
   else if(wide)startRun(q,x+7,Math.sign(q.z)*8.2,1.7)
   else startRun(q,x+(random()<.4?-3.5:5),q.z+(q.z>0?-5:5),1.5)
 }
 // One presses, the rest are matched to attackers with some stickiness.
 function assignMarks(s){
   const m=marks[s]
   if(m&&clock<m.until)return m
   const foes=sidePlayers(1-s),us=sidePlayers(s),d=group[s][0].d
   const target=flight?.kind==='pass'&&flight.to?.s!==s?flight.to:owner?.s===1-s?owner:null
   const on=target||ball,gx=-20*d
   const near=p=>{const l=hyp(gx-on.x,on.z)||1;return hyp(p.x-on.x-(gx-on.x)/l*1.5,p.z-on.z+on.z/l*1.5)+(forward(p)>on.x*d+1?2.2:0)-(m?.first===p?1.3:0)+(p.beat>0?2:0)-1.9*order(p,'press')}
   const first=us.reduce((a,b)=>near(a)<near(b)?a:b),left=us.filter(p=>p!==first),map=new Map()
   for(const q of foes.filter(q=>q!==target).sort((a,b)=>hyp(a.x-gx,a.z)-hyp(b.x-gx,b.z))){
     if(!left.length)break
     const p=left.reduce((a,b)=>{const c=p=>hyp(p.x-q.x,p.z-q.z)-(m?.map.get(p)===q?1.8:0);return c(a)<c(b)?a:b})
     left.splice(left.indexOf(p),1);map.set(p,q)
   }
   return marks[s]={first,map,until:clock+.3,target}
 }
 // Team line where pressure starts, in the defending side's own direction.
 const pressLine=t=>[2,20,-6,4][t]
 // A defender goes with a runner stride for stride: no easing off near him, no resting between sprints.
 function defend(p){
   const s=p.s,d=p.d,t=tactic(s),{first,map,target}=assignMarks(s),bx=ball.x*d,bz=ball.z
   const rush=owner&&owner.s!==s&&owner.i>=0?hyp(owner.vx,owner.vz):0,run=rush>3.2&&owner.vx*d<1.2
   const held4=owner?.i===-1,line=pressLine(t)+5*order(p,'press'),engaged=!held4&&bx<line+3,x0=forward(p)
   const goalX=-20
   if(p===first&&!held4){
     if(!target&&flight){const m=meet(p);if(m)return [m.x*d,m.z,top(p)]}
     const c=target||ball,lead=.16,cx=(c.x+(c.vx||0)*lead)*d,cz=c.z+(c.vz||0)*lead,l=hyp(goalX-cx,cz)||1
     if(run&&bx<line+6){
       // Aim ahead of him, a stride goal-side. From behind, make for his inside shoulder.
       const far=dist(p,owner),t2=clamp(far/9,.12,.55),ox=(owner.x+owner.vx*t2)*d,oz=owner.z+owner.vz*t2,m=hyp(goalX-ox,oz)||1
       const g=x0>bx+.2?.55:t===1?.9:1.15,ax=ox+(goalX-ox)/m*g,az=oz-oz/m*g,left=hyp(ax-x0,az-p.z)
       return [ax,az,left<.5?Math.min(top(p),rush+.35):top(p),true]
     }
     if(!engaged)return [Math.min(cx-3.2,line),cz*.62,pace(p,hyp(x0-cx+3.2,p.z-cz*.62))]
     // Close quickly, then slow down and jockey goal-side. Tighten on a trigger.
     const trigger=c.back||flight||held<.35||Math.abs(cz)>7.6||t===1
     const gap=free?5:trigger?1.1:1.8-(skill(p,'tackle')-11)*.05,tx=cx+(goalX-cx)/l*gap,tz=cz-cz/l*gap
     const e=hyp(tx-x0,tz-p.z)
     return [tx,tz,e>4.5||x0>cx+1?top(p):e>1.8?RUN:2.7]
   }
   // Nobody between the ball and our goal: the man best placed leaves his marker and covers.
   if(owner&&owner.s!==s&&bx>-19){
     const gap=x=>{const l=20+bx;return bz*(1-(bx-x)/l)}
     const open=sidePlayers(s).every(o=>{const a=bx-forward(o);return a<.5||Math.abs(o.z-gap(forward(o)))>1.5+a*.3})
     if(open){
       const cost=o=>{const x=Math.max(-17.5,bx-4.2);return hyp(forward(o)-x,o.z-gap(x))},c=sidePlayers(s).filter(o=>o!==first).sort((a,b)=>cost(a)-cost(b))[0]
       if(c===p){const x=Math.max(-17.5,bx-4.2);return [x,gap(x),top(p),true]}
     }
   }
   const q=map.get(p)
   if(!q)return [clamp(bx-(t===1?4.5:t===2?9:7),-16,t===1?9:4),bz*.35,JOG]
   const qx=forward(q)*-1,l=hyp(goalX-qx,q.z)||1,far=dist(q,flow)
   // Closest markers stay tight; the weak side drops and pinches towards the middle.
   let gap=clamp(1.45+(far-5)*.19-(skill(p,'tackle')-11)*.05,1.1,4)+(engaged?0:t===2?2.6:1.3)-(t===1?.55:0)
   if(held4)gap=t===1?1.35:3.2
   let x=qx+(goalX-qx)/l*gap,z=q.z-q.z/l*gap
   z+=(bz*.45-z)*clamp((far-6)*.036,0,.38)
   if(!held4)x=Math.min(x,bx-1.3)
   x=Math.min(x,held4?(t===1?13:4):line+1)
   if(t===1&&engaged&&target&&Math.abs(target.z)>6.8&&dist(p,target)<4.6&&dist(p,target)>1.2&&p.info.energy>45){
     // Sideline trap: the nearest cover player doubles up from inside.
     return [target.x*d-.7,target.z-Math.sign(target.z)*1.25,top(p)]
   }
   const e=hyp(x-x0,z-p.z),chasing=hyp(q.vx,q.vz)>3.6
   // His man is in behind: turn and sprint, before the ball gets there.
   if(qx<x0-.7&&e>1.2)return [x,z,top(p),true]
   // The ball has gone past him: get back goal-side with everything he has.
   if(run&&x0>bx+.3&&e>1)return [x,z,top(p),true]
   if(x0>bx+1.5&&e>3.5)return [x,z,bx<4||x0>bx+6?top(p):RUN]
   // Stay with a man on the move, close enough to touch him.
   if(chasing&&e>.7&&far<9)return [x,z,Math.min(top(p),hyp(q.vx,q.vz)+.6+e*.35),true]
   return [x,z,pace(p,e,chasing?.42:.9)]
 }
 function carryPlan(p){
   const opp=sidePlayers(1-p.s),x=forward(p)
   if(free)return [x,p.z,.6]
   if(p.back)return [x+.2,p.z*.97,.8]
   if(play?.stage==='finish')return [17.4,p.z*.5,top(p)*.94]
   if(p.round){const k=group[1-p.s][0];return [Math.min(18.9,-forward(k)+1.1),clamp(k.z+p.round.side*1.75,-3.4,3.4),top(p)*.96]}
   // Clean through: straight at goal, cutting inside, faster than an ordinary dribble.
   if(clock<p.through&&held>.12)return [17.8,p.z*.45,top(p)*(.9+.006*skill(p,'dribble'))]
   // Kill the ball, look up, then go.
   if(held<.26)return [x+p.vx*p.d*.2,p.z+p.vz*.2,WALK]
   const solo=clock<p.solo
   let best=null
   for(let k=-4;k<=4;k++){
     const a=k*.42,ux=Math.cos(a),uz=Math.sin(a),ex=x+ux*3.4,ez=p.z+uz*3.4
     if(Math.abs(ez)>9||ex>18.6)continue
     let room=5
     for(const q of opp){
       const rx=forward(q)*-1-x,rz=q.z-p.z,on=clamp(rx*ux+rz*uz,0,4.2)
       room=Math.min(room,hyp(rx-ux*on,rz-uz*on))
     }
     const v=ux*(solo?2.7:2)+room*(solo?.42:.6)+(x>4?ux*.7:0)-Math.abs(ez)*.035-(x>8?Math.abs(ez)*.07:0)+(p.dir===k?.35:0)
     if(!best||v>best.v)best={v,k,ex,ez,room}
   }
   if(!best)return [Math.min(17,x+1),p.z*.7,JOG]
   p.dir=best.k
   const near=Math.min(...opp.map(q=>dist(p,q)))
   // Close control at speed separates a dribbler from a runner.
   const pace=top(p)*(.8+.0105*skill(p,'dribble'))
   const wall=opp.some(q=>q.beat<=0&&dist(p,q)<2.7&&forward(q)*-1>x)
   return [best.ex,best.ez,solo?(wall?2.5:pace):best.room>3?pace:near<2.6?2.35:3.6]
 }
 function attackPlan(p){
   const d=p.d,t=tactic(p.s),bx=flow.x*d,bz=flow.z,i=p.i
   if(owner?.i===-1){
     let x=[-11,-10,-4,-3,3][i],z=[-6.8,6.8,-4.1,4.1,0][i]
     if(t===2&&i>1)x+=3
     return [x,z,pace(p,hyp(x-forward(p),z-p.z))]
   }
   // The receiver runs for the intended spot until he has read the ball.
   if(flight?.to===p&&flight.want&&(flight.wind||flight.age<.3-.008*skill(p,'vision')))return [flight.want.x*d,flight.want.z,top(p)]
   if(flight?.to===p){const m=meet(p);return m?[m.x*d,m.z,hyp(m.x-p.x,m.z-p.z)>1.6?top(p):RUN]:[flight.x*d,flight.z,top(p)]}
   if(trick?.p===p)return moveTarget(p)
   const combo=combinationTarget(p)
   if(combo)return combo
   if(p===owner)return carryPlan(p)
   if(p.run){
     if(clock>p.run.until)p.run=null
     else return clock<p.run.check?[p.run.fx,p.run.fz,JOG]:[p.run.x,p.run.z,top(p)]
   }
   let [x,z]=spotAt(p.s,p.spot,bx,bz)
   const advance=order(p,'run')
   if(advance)x=clamp(x+advance*(bx>0?2.6:1.6),-17,17.5)
   ;[x,z]=openUp(p,x,z)
   const e=hyp(x-forward(p),z-p.z),fast=clock-turn<3.2&&bx>forward(p)
   if(t===2&&clock-turn<3.2&&slots(p.s)[p.spot]!=='수비')return [x+2.2,z,e>2?top(p):RUN]
   return [x,z,pace(p,e,fast?.55:1)]
 }
 function restPlan(p){
   const {kind,p:who}=scene,x=forward(p)
   if(kind==='goal'){
     if(scene.style){
       // The side that conceded trudges back along the far touchline.
       if(p.s!==who.s){const n=sidePlayers(p.s).indexOf(p);return [-3.5-n*1.7,-6.6+n*.9,p.z>-2||dist(p,who)<6?RUN+.6:JOG]}
       if(p===who)return [scene.x*p.d,scene.z,clock-scene.at<.35?JOG:top(p)*.95]
       if(p.s===who.s){
         // Team-mates gather in an arc behind him, or beside him when they join in.
         const n=sidePlayers(p.s).filter(q=>q!==who).indexOf(p),ox=[-1.5,1.5,-2.9,2.9][n],oz=scene.style.join?[-.35,-.35,-.8,-.8][n]:[-1.35,-1.35,-1.05,-1.05][n]
         return clock-scene.at<.5?[forward(p),p.z,WALK]:[(who.x+ox)*p.d,who.z+oz,RUN+.8]
       }
     }
     if(p===who)return [16.5,Math.sign(p.z||1)*8.4,p.s===who.s?RUN:WALK]
     if(p.s===who.s)return [who.x*p.d-1.1-p.i*.35,who.z-Math.sign(who.z||1)*(.8+p.i*.5),RUN]
     return [-6-p.i,p.z*.9,WALK]
   }
   if(p===who)return [scene.x*p.d,scene.z,dist(p,scene)>2.5?RUN+.6:JOG]
   let [tx,tz]=p.s===who.s?spotAt(p.s,p.spot,scene.x*p.d,scene.z):[0,0]
   if(p.s!==who.s){
     const q=assignMarks(p.s).map.get(p)
     const gx=-20;tx=q?forward(q)*-1:scene.x*p.d-5;tz=q?q.z:scene.z*.5
     const l=hyp(gx-tx,tz)||1;tx+=(gx-tx)/l*1.7;tz-=tz/l*1.7
     // Opponents give five metres at a kick-in or corner.
     const g=hyp(tx-scene.x*p.d,tz-scene.z);if(g<5){tx=scene.x*p.d-5*.8;tz=scene.z-Math.sign(scene.z)*3}
   }
   return [tx,tz,pace(p,hyp(tx-x,tz-p.z))]
 }
 function guard(p){
   const s=p.s,d=p.d,off=attack===s,bx=ball.x*d,bz=ball.z
   if(p===owner){drive(p,-17.4*d,clamp(p.z,-1.3,1.3),1.45);return}
   if(flight?.kind==='shot'&&!off&&!flight.wind){
     // Reaction time before any dive.
     if(flight.age>.17){
       const t=clamp((-d*20-ball.x)/(flight.vx||.01),0,1),z=clamp(ball.z+flight.vz*Math.max(0,t-.04),-1.9,1.9)
       if(Math.abs(z-p.z)>.5)p.dive=z>p.z?1:-1
       drive(p,p.x,z,5.1,false)
     }else drive(p,p.x,p.z,.3)
     return
   }
   if(p.beat>0){drive(p,p.x,p.z+p.dive*.5,1.2,false);return}
   // Stay on the line between ball and goal centre, further out when play is far away.
   // Against a man clean through, come out to make the goal small, then set.
   const R=hyp(bx+20,bz)||1,alone=!off&&owner&&clock<owner.through,step=alone?clamp(R*.27,1,2.7):clamp(R<7?.75+R*.09:1.3+(R-7)*.075,.8,3)
   let x=-20+(bx+20)/R*step,z=bz/R*step*(alone?1:1.12),cap=alone?(R<8?1.5:3.6):R<12?2.9:1.9
   const m=!off&&flight?.kind==='loose'&&R<6.5?meet(p):null
   if(m&&m.t<.7&&hyp(m.x*d+20,m.z)<5){x=m.x*d;z=m.z;cap=4.8}
   drive(p,Math.max(x,-19.35)*d,clamp(z,-1.7,1.7),cap)
 }
 // A receiver standing between the marker and the ball keeps it with his body.
 const shielded=({p,m})=>flight.to&&dist(flight.to,m)<dist(p,m)-(skill(p,'strength')-skill(flight.to,'strength'))*.05-.15
 // The scorer runs to open floor, then his celebration owns his body.
 function celebrate(p){
   const c=scene,s=c.style,t=clock-c.at
   if(!c.pose&&t>.95&&(t>2.3||hyp(p.x-c.x,p.z-c.z)<1.1||s.move==='slide'&&hyp(p.vx,p.vz)>3.6&&t>1.15)){
     c.pose=clock;c.turn=p.heading;c.vx=p.vx;c.vz=p.vz
     if(s.move==='slide'){const l=hyp(p.vx,p.vz)||1;c.vx=p.vx/l*s.speed*.82;c.vz=p.vz/l*s.speed*.82}
   }
   if(!c.pose)return false
   const u=clock-c.pose
   let yaw=0
   p.ax=p.az=0
   if(s.move==='slide'){
     const l=hyp(c.vx,c.vz),k=Math.max(0,l-s.brake*dt)/(l||1);c.vx*=k;c.vz*=k;p.vx=c.vx;p.vz=c.vz;yaw=c.turn
     if(Math.abs(p.x)>18.6)c.vx*=.8;if(Math.abs(p.z)>9)c.vz*=.8
   }else if(s.move==='fly'){
     const a=c.turn+Math.sin(u*1.7)*1.5;p.vx=Math.sin(a)*3.7;p.vz=Math.cos(a)*3.7
     if(Math.abs(p.x)>17&&p.vx*p.x>0||Math.abs(p.z)>8.4&&p.vz*p.z>0){c.turn=Math.atan2(-p.x,-p.z);}
     yaw=Math.atan2(p.vx,p.vz)
   }else if(s.move==='moonwalk'){yaw=p.d*Math.PI/2;const w=Math.min(1,u*3)*1.15;p.vx=-p.d*w;p.vz=0}
   else if(s.move==='roll'){const go=u>.2&&u<1.1?2.1:0;p.vx=0;p.vz=go}
   else{const k=Math.max(0,1-9*dt);p.vx*=k;p.vz*=k}
   p.x=clamp(p.x+p.vx*dt,-19.2,19.2);p.z=clamp(p.z+p.vz*dt,-9.6,9.6)
   p.heading=wrap(p.heading+clamp(wrap(yaw-p.heading),-dt*11,dt*11))
   return true
 }
 function movement(){
   // The team shape follows the drift of play, not every touch.
   flow.x+=(ball.x-flow.x)*dt*1.5;flow.z+=(ball.z-flow.z)*dt*1.5
   for(let s=0;s<2;s++){
     cues(s)
     const interceptor=attack!==s&&flight?.kind==='pass'&&!flight.wind&&!flight.delivery&&flight.age>.2
       ?sidePlayers(s).filter(p=>p.beat<=0).map(p=>({p,m:meet(p)})).filter(v=>v.m&&dist(v.p,v.m)<2.6&&v.m.t<flight.total-flight.age+.04&&!shielded(v)).sort((a,b)=>a.m.t-b.m.t)[0]:null
     const chaser=flight?.kind==='loose'?nearest(sidePlayers(s),{x:ball.x+flight.vx*.3,z:ball.z+flight.vz*.3}):null
     for(const p of group[s]){
       if(flight?.wind&&flight.by===p)continue
       if(scene?.subs?.some(v=>v.p===p&&v.stage!=='done'))continue
       if(scene?.style&&p===scene.p&&celebrate(p)){p.kick=Math.max(0,p.kick-dt);continue}
       if(p.i<0){scene?.kind==='goal'?drive(p,-18.6*p.d,0,WALK):scene?drive(p,-18.6*p.d,clamp(ball.z*.12,-1,1),JOG):guard(p)}
       else{
         const hot=p===owner||flight?.to===p||p===interceptor?.p||p===chaser||p.run||marks[s]?.first===p||trick?.p===p||play?.s===s||p.goal?.[3]
         if(clock>=p.next||!p.goal){
           let g
           if(scene)g=restPlan(p)
           else if(p===interceptor?.p)g=[interceptor.m.x*p.d,interceptor.m.z,top(p)]
           else if(p===chaser){const m=meet(p);g=m?[m.x*p.d,m.z,top(p)]:[(ball.x+flight.vx*.4)*p.d,ball.z+flight.vz*.4,top(p)]}
           else g=attack===s?attackPlan(p):defend(p)
           // Sprints come in bursts with recovery between them.
           if(!hot&&g[2]>RUN){
             if(clock<p.rest)g=[g[0],g[1],RUN]
             else if(clock>p.burst+2.6){p.burst=clock}
             else if(clock>p.burst+1.7)p.rest=clock+2.2
           }
           p.goal=g;p.next=clock+(hot?.075:.24+random()*.2)
         }
         const [x,z,cap]=p.goal
         const tired=slots(s)[p.i]!==p.info.pos?.96:1
         drive(p,clamp(x,-18.9,18.9)*p.d,clamp(z,-9.55,9.55),cap*tired,!(p.run||p===chaser||p.goal[3]||cap>=top(p)*.92&&p===owner))
         const v=hyp(p.vx,p.vz)
         p.info.energy=Math.max(12,p.info.energy-dt*fatigue*(.055+.036*v+.0065*v*v)*(1.2-.018*skill(p,'stamina'))*(tactic(s)===1?1.32:tactic(s)===3?.88:1))
       }
       if(owner?.i===-1&&owner.s!==s&&p.i>=0){
         const g=dist(p,owner)
         if(g<2.4){const ox=p.x-owner.x,oz=p.z-owner.z,inward=(p.vx*ox+p.vz*oz)/(g*g+.001);if(inward<0){p.vx-=inward*ox;p.vz-=inward*oz}}
       }
       turnBody(p)
       p.kick=Math.max(0,p.kick-dt);p.beat-=dt;p.dive*=.94
     }
     teams[s].slice(5).forEach(q=>q.energy=Math.min(100,q.energy+dt*.43))
   }
   // Bodies cannot overlap.
   for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++){
     const p=all[a],q=all[b],dx=q.x-p.x,dz=q.z-p.z,g=hyp(dx,dz)
     if(p.z>9.8||q.z>9.8)continue
     if(g<.52&&g>.001){
       // The stronger player holds his ground.
       const share=p.s===q.s?.5:clamp(.5+(skill(q,'strength')-skill(p,'strength'))*.035,.12,.88),k=(.52-g)/g
       if(!(flight?.wind&&flight.by===p)){p.x-=dx*k*share;p.z-=dz*k*share}if(!(flight?.wind&&flight.by===q)){q.x+=dx*k*(1-share);q.z+=dz*k*(1-share)}}
   }
 }
 // The ball is pushed ahead and caught up with, rather than glued to the foot.
 function dribble(p){
   const v=hyp(p.vx,p.vz),h=p.back?p.heading:p.heading
   p.touch=(p.touch+dt*(1.5+v*.36))%1
   const push=p.back?0:Math.min(.42,v*.085)*Math.sin(Math.PI*p.touch)
   const r=(p.back?.4:.43)+push,side=p.back?0:.1*p.foot
   const x=p.x+r*Math.sin(h)+side*Math.cos(h),z=p.z+r*Math.cos(h)-side*Math.sin(h)
   const k=Math.min(1,dt*(held<.3?11:22))
   ball.x+=(x-ball.x)*k;ball.z+=(z-ball.z)*k
   ball.z=clamp(ball.z,-9.93,9.93);ball.x=clamp(ball.x,-19.8,19.8);ball.y=Math.max(GROUND,ball.y-dt*4)
 }
 function deadBall(s,corner,side,wait=.7){
   const label=corner?'코너킥':side?'킥인':'골키퍼 재개'
   emit(sideName[s]+' · '+label,'restart',s)
   const w=Math.sign(ball.z)||1
   if(!corner&&!side){
     const p=group[s][0]
     stop(wait,()=>{take(p,'restart');assist=null},label)
     return
   }
   const at={x:corner?group[s][0].d*19.7:clamp(ball.x,-18.5,18.5),z:w*9.88}
   stop(wait,()=>{Object.assign(ball,{...at,y:GROUND});take(spot.p,'restart');assist=null;free=true;decision=.75},label)
   attack=s;turn=clock
   const p=nearest(sidePlayers(s),at)
   const spot=scene={kind:'restart',touch:side,p,x:at.x+(corner?-p.d*.35:0),z:w*9.5,at:clock}
   Object.assign(ball,{...at,y:GROUND})
   all.forEach(p=>{p.next=0;p.run=null})
 }
 // Substitutions happen in the zone in front of the bench while the ball is out of play.
 // Each entry: {s, i, inn, swap}. swap() exchanges the two players in the squad list.
 function substitute(list){
   if(!scene?.touch||scene.subs?.some(v=>v.stage!=='done'))return false
   const count=[0,0]
   scene.subs=list.map(({s,i,inn,swap})=>{
     const p=group[s][i+1],n=count[s]++,x=-p.d*(5.7+n*1.9)
     return {s,n,p,x,swap,out:p.info,inn,stage:'off',at:clock,clap:0,ghost:{x,z:12.6,vx:0,vz:0,ax:0,az:0,heading:Math.PI,info:inn,name:inn.name,kick:0,dive:0,prep:0,power:0,foot:1,lean:0,sweep:0,move:''}}
   })
   const off=q=>scene.subs.some(v=>v.p===q)
   if(off(scene.p))scene.p=nearest(sidePlayers(scene.p.s).filter(q=>!off(q)),scene)
   scene.at=clock
   return true
 }
 function stride(o,x,z,cap){
   const dx=x-o.x,dz=z-o.z,l=hyp(dx,dz)||.001,want=Math.min(cap,Math.sqrt(6*Math.max(0,l-.05)))
   let ax=(dx/l*want-o.vx)/dt,az=(dz/l*want-o.vz)/dt
   const m=hyp(ax,az);if(m>5){ax*=5/m;az*=5/m}
   o.ax=ax;o.az=az;o.vx+=ax*dt;o.vz+=az*dt;o.x+=o.vx*dt;o.z+=o.vz*dt
   if(hyp(o.vx,o.vz)>.5)face(o,Math.atan2(o.vx,o.vz))
   return l
 }
 const face=(o,yaw)=>{o.heading=wrap(o.heading+clamp(wrap(yaw-o.heading),-dt*8,dt*8))}
 function exchange(v){
   const {p,ghost:g}=v
   v.swap();v.stage='on';v.at=clock
   for(const key of ['x','z','heading'])[p[key],g[key]]=[g[key],p[key]]
   p.vx=p.vz=g.vx=g.vz=0;g.info=v.out;g.name=v.out.name;p.goal=p.run=null;p.solo=0;p.beat=0
 }
 function substitutions(){
   let busy=false
   for(const v of scene.subs){
     const {p,ghost:g}=v
     if(v.stage==='off'){
       const l=stride(p,v.x,9.45,RUN+.4);stride(g,v.x,10.55,1.7)
       if(l<.3||clock-v.at>7.5){v.stage='clap';v.at=clock}
     }else if(v.stage==='clap'){
       stride(p,v.x,9.5,.8);stride(g,v.x,10.4,.8);face(p,0);face(g,Math.PI)
       const t=(clock-v.at)/.85;v.clap=Math.sin(Math.PI*clamp(t,0,1))
       if(t>=1){v.clap=0;exchange(v)}
     }else{
       // The new man runs on; the other walks to the bench.
       stride(g,v.x-p.d*.8,13.6,2.1)
       if(v.stage==='on'){stride(p,v.x*.92,7.2,top(p)*.9);if(p.z<8.3){v.stage='done';p.next=0}}
     }
     if(v.stage!=='done')busy=true
   }
   if(busy){delay=Math.max(delay,.12);scene.at=clock}
 }
 function skipSubs(){for(const v of scene.subs)if(v.stage!=='done'){if(v.stage!=='on')exchange(v);v.p.z=8;v.stage='done'}}
 function loose(p){
 clearPlay()
 const keeper=p.i<0
 const side=Math.sign(ball.z-p.z)||(random()<.5?-1:1)
 kick(p,p.x+p.d*(keeper?2.4:4),ball.z+(keeper?side*5:random()*8-4),keeper?8.5:6,'loose')
 flight.second=true;flight.quiet=clock+(keeper?.32:.5)
 if(keeper){p.kick=0;p.dive=side}
 attack=p.s;assist=null;mode='세컨드 볼'
 }
 let verdict=null
 function result(f,kind,z,y){
   verdict={kind,z,y,d:f.by.d,at:clock,name:f.name}
 }
 function finishShot(f){
   const {s,d}=f.by
   if(!f.line&&ball.x*d>=20){
     const u=(ball.x*d-20)/(d*f.vx)
     const z=ball.z-u*f.vz,y=shotHeight(f,f.age-u)
     const kind=goalPlane(z,y)
     f.line={z,y,kind}
     if(kind==='post'||kind==='bar'){
       result(f,kind,z,y);stats[s].wood++
       mode=kind==='bar'?'크로스바':'골포스트'
       emit(f.name+' · '+mode+' 강타! 리바운드','wood',s)
       Object.assign(ball,{x:d*19.75,z,y})
       Object.assign(f,{kind:'loose',age:0,vx:-d*Math.abs(f.vx)*.53,vz:f.vz*.36-Math.sign(z)*2.1,bounce:y})
       assist=null;return true
     }
   }
   if(ball.x*d<20+BALL_R)return false
   const {kind,z,y}=f.line
   result(f,kind,z,y)
   if(kind==='goal'){
     stats[s].goals++;if(f.one)stats[s].oneGoals++;mark(f.by,1.1);if(assist&&assist!==f.name)mark(group[s].find(q=>q.name===assist),.6)
     sidePlayers(1-s).forEach(q=>mark(q,-.16))
     Object.assign(ball,{x:d*(20+BALL_R),z,y})
     emit('⚽ '+sideName[s]+' 골! '+f.name+(assist&&assist!==f.name?' · 도움 '+assist:''),'goal',s)
     // party(name) picks the celebration; without it the restart is quick.
     const style=party?.(f.by.name)
     stop(style?6.4:2.9,()=>kickoff(1-s),'GOAL')
     scene={kind:'goal',p:f.by,style,at:clock,pose:0,x:d*clamp(Math.abs(f.by.x)*.55+6,9,15.5),z:clamp(f.by.z*.4+4.2,2.6,6.6)}
   }else{
     stats[s].misses++;mark(f.by,-.1)
     emit(f.name+' · '+(kind==='high'?'크로스바 위로 벗어납니다':'옆그물 바깥으로 빗나갑니다'),'miss',s)
     deadBall(1-s,false,false,1.45)
   }
   return true
 }
 function settle(){
   if(!verdict)return
   const {kind,d,y,z,at}=verdict,t=clock-at
   if(kind==='goal'){
     const depth=t<.14?BALL_R+(.99-BALL_R)*(1-(1-t/.14)**2):.99-.34*(1-Math.exp(-5*(t-.14)))
     ball.x=d*(20+depth);ball.z=z*(1-.12*Math.min(t*2,1));ball.y=GROUND+(y-GROUND)*Math.max(0,1-t*t*3.1)
   }else if(kind==='wide'||kind==='high'){
     ball.x=d*(20+BALL_R+2.32*(1-Math.exp(-4.5*t)))
     ball.z=z+Math.sign(z)*(kind==='wide'?.75:0)*Math.min(1,t*2)
     ball.y=Math.max(kind==='high'&&Math.abs(ball.x)<21.65?2.5:GROUND,y-4.9*t*t)
   }
 }
 function travel(){
 const f=flight,s=f.by.s,d=f.by.d
 f.age+=dt;ball.x+=dt*f.vx;ball.z+=dt*f.vz
 ball.y=GROUND+f.loft*Math.sin(Math.PI*Math.min(1,f.age/f.total))
 if(f.kind==='shot')ball.y=shotHeight(f,f.age)
 if(f.bounce)ball.y=Math.max(GROUND,f.bounce-4.9*f.age*f.age)
 if(f.delivery){
   const u=clamp(f.age/f.total,0,1)
   ball.y=f.delivery==='throw'?GROUND+(1.27-GROUND)*(1-u)+4*f.loft*u*(1-u):GROUND+(1.27-GROUND)*Math.max(0,1-u*3)**2
 }
 if(f.kind==='loose'){f.vx*=.975;f.vz*=.975}
 if(f.kind==='pass'&&ball.y<GROUND+.14){
   const friction=Math.max(0,1-1.8*dt/Math.max(.001,Math.hypot(f.vx,f.vz)))
   f.vx*=friction;f.vz*=friction
 }
 if(f.kind==='shot'){
   if(finishShot(f)||f.line)return
 }else if(Math.abs(ball.x)>=20){deadBall(1-s,ball.x*d<0,false);return}
 if(Math.abs(ball.z)>10){deadBall(1-s,false,true);return}
 for(const p of all){
 if(f.quiet>clock)break
 if(p===f.by&&(f.delivery||f.age<.45)||p.beat>0||p.s===s&&f.kind==='shot')continue
 const l=dist(p,ball),gk=p.i<0
 // A keeper has less lateral reach on fast, close shots and while changing direction.
 const reach=gk&&f.kind==='shot'
   ?clamp(.31+.42*f.age-.22*Math.abs(ball.y-1.12)-.025*(Math.hypot(f.vx,f.vz)-17),.4,1)
   :gk?1.05:p===f.to?1.02:f.kind==='shot'?.44:p.s!==s&&f.kind==='pass'&&f.age<.2?.27:.62
 if(l>reach||ball.y>(gk?2.14:1.13))continue
 if(f.kind==='shot'){
 result(f,gk?'save':'block',ball.z,ball.y)
 if(!gk){mark(p,.25);out(p,'몸으로 슛 차단!','block');loose(p);return}
 const record=stats[p.s]
 record.saves++;mark(f.by,.12)
 const speed=Math.hypot(f.vx,f.vz)
 const catchRate=clamp(.82-.38*Math.abs(ball.z-p.z)-.045*(speed-15)-.17*Math.abs(ball.y-1.1),.16,.85)
 if(random()<catchRate){
   record.catches++;take(p,'save')
 }else{
   record.parries++
   if(random()<.27){out(p,'골라인 밖으로 쳐냅니다','parry');deadBall(s,true,false)}
   else{loose(p);out(p,'옆으로 쳐냅니다! 세컨드 볼 경합','parry')}
 }
 }else take(p,f.second?'second':p.s!==s?'steal':f.kind==='pass'?'pass':'recovery')
 return
 }
 if(f.age>f.total+.42&&f.kind==='pass'){f.kind='loose';f.delivery=null;f.to=null;f.vx*=.7;f.vz*=.7;mode='세컨드 볼'}
 if(f.kind==='loose'&&f.age>f.total+5)take(all.reduce((a,b)=>dist(a,ball)<dist(b,ball)?a:b),'recovery')
 }
 function step(){
 clock+=dt
 if(play&&clock>play.until)clearPlay()
 if(delay>0){
   if(verdict&&clock-verdict.at<2.6)settle()
   movement();delay-=dt
   if(scene?.subs)substitutions()
   // A restart waits until the taker has actually reached the ball.
   if(scene?.p&&scene.kind==='restart'&&delay<=0&&dist(scene.p,scene)>.75&&clock-scene.at<4.5)delay=dt
   if(delay<=0){const go=restart;scene=null;go()}
   return}
 if(verdict&&clock-verdict.at>2.9)verdict=null
 stats[attack].pos++
 movement()
 if(flight?.wind){prepare(flight);return}
 if(flight){travel();return}
 const p=owner
 held+=dt
 if(p.i<0){
   carry(p)
   if(held>=decision)distribute(p)
   return
 }
 dribble(p)
 if(!trick)tryMove(p)
 if(trick)skillTouch(p)
 if(p.i>=0&&held>.28){
 const q=free?null:group[1-p.s].find(q=>q.beat<=0&&dist(q,ball)<(q.i<0?1.1:1.02))
 // Defenders jockey first. A tackle is a separate, less frequent action.
 if(q&&(!p.back||(q.x-p.x)*p.d<.05)){
   const press=tactic(q.s)===1?1.8:1
   const power=skill(q,'strength')-skill(p,'strength')
   const rate=(p.back?.22:trick?0:hyp(p.vx,p.vz)>4.4?.5:.62)*press*Math.max(.3,1+(skill(q,'tackle')-11)*.045+power*(p.back?.07:.035))
   if(q.i<0&&random()<dt*2.4){take(q,'steal');return}
   if(clock>p.safe&&random()<dt*rate){
     const win=clamp(.52+(skill(q,'tackle')-skill(p,'dribble'))*.034+power*.022+(q.info.energy-p.info.energy)*.002,.24,.8)
     if(random()<win){take(q,'steal');return}
     q.beat=.7;out(p,'압박을 벗겨냅니다','dribble')
   }
 }}
 if(!trick&&held>=decision)choose(p)
 }
 kickoff(0)
 return {step,kickoff,secondHalf,direction:s=>group[s][0].d,all,ball,stats,get flight(){return flight},get result(){return verdict},get play(){return play},get party(){return scene?.style?{p:scene.p,style:scene.style,t:scene.pose?clock-scene.pose:-1,since:clock-scene.at}:null},skip(){if(scene?.style)delay=Math.min(delay,.05);else if(scene?.subs)skipSubs()},substitute,get subs(){return scene?.subs??null},get subbing(){return !!scene?.subs?.some(v=>v.stage!=='done')},get touch(){return !!scene?.touch},get mode(){return mode},get attack(){return attack},get owner(){return owner},get elapsed(){return clock}}
}
