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
function matchEngine(teams,slots,tactic,emit,random=Math.random,pattern=()=>'auto'){
 const dt=.025, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const sideName=['그린','코랄'],group=[[],[]],all=[],ball={x:0,z:0,y:GROUND}
 const stats=[0,1].map(()=>({shots:0,goals:0,saves:0,catches:0,parries:0,claims:0,throws:0,passes:0,hits:0,steals:0,pos:0,xg:0,moves:0,beaten:0,wood:0,misses:0,pivotTries:0,pivotReceptions:0,pivotLinks:0,paraTries:0,paraReceptions:0,paraLinks:0,turns:0,farPost:0}))
 let owner,flight,delay=0,restart=null,held=0,decision=0,chain=0,attack=0,turn=0,assist=null,clock=0,mode=''
 for(let s=0;s<2;s++)for(let i=-1;i<5;i++){
 const p={s,i,d:s?-1:1,x:0,z:0,vx:0,vz:0,kick:0,dive:0,beat:0,heading:0,foot:1,prep:0,power:0,back:false,move:"",lean:0,sweep:0,
 get info(){return i<0?{name:sideName[s]+' GK',energy:100,f:4,p:10,ca:105}:teams[s][i]},
 get name(){return this.info.name}}
 group[s].push(p);all.push(p)
 }
 const out=(p,msg,event='')=>emit((p.i<0?'':sideName[p.s]+' · ')+p.name+' '+msg,event,p.s)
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
 function link(p,q,end,label){
   const error=.11+(20-p.info.p)*.018
   stats[p.s].passes++
   kick(p,end.x+(random()-.5)*error,end.z+(random()-.5)*error,13+.31*dist(p,end),'pass',q,.14)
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
     const pivot=slots(s)[q.i]==='공격'&&ahead>2.7&&forward(q)>1&&Math.abs(q.z)<6.8
     const para=Math.abs(q.z)>4.2&&ahead<4&&ahead> -6.5&&Math.abs(p.z-q.z)<8.5&&forward(q)<11
     if(!pivot&&!para)continue
     for(const kind of ['pivot','para']){
       if(kind==='pivot'?!pivot:!para)continue
       const end=kind==='pivot'?{x:q.x-d*Math.min(1.65,gap*.14),z:q.z*.88+p.z*.12}:leadPoint(q,.16)
       const laneInfo=readLane(p,end)
       if(laneInfo.margin<-.32||laneInfo.space<.68)continue
       const score=laneInfo.score+random()*1.55+(focus===kind?3.8:focus==='auto'?0:-2.4)
       choices.push({kind,receiver:q,end,score})
     }
   }
   const choice=choices.sort((a,b)=>b.score-a.score)[0]
   if(!choice||choice.score<1.35||random()>(focus==='auto'?.46:.82))return false
   const {kind,receiver:q,end}=choice
   const rest=mates.filter(o=>o!==q).sort((a,b)=>forward(a)-forward(b))
   const wing=Math.sign(end.z)||Math.sign(p.z)||1
   const cover=rest.shift(),far=rest.sort((a,b)=>a.z*wing-b.z*wing)[0],support=rest.find(o=>o!==far)
   const runner=kind==='para'||forward(p)>forward(q)-10?p:support
   const startX=forward(q)
   play={s,kind,receiver:q,passer:p,runner,wing,cover,far,support,stage:'feed',start:clock,until:clock+3.6,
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
     c.stage='finish';c.until=clock+1.85;decision=.24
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
     const aligned=pivot?dist(r,p)<8:progressed>.85&&Math.abs(r.z-p.z)<3.2
     if(!aligned&&held<(pivot?.91:1.32)&&pressure>.88){decision=held+.14;return true}
     const end=pivot?leadPoint(r,.22):{x:d*Math.min(18.25,forward(r)+2.55),z:clamp(.5*(r.z+c.runZ),-8.9,8.9)}
     const laneInfo=readLane(p,end)
     p.back=false
     const defender=nearest(sidePlayers(1-p.s),p)
     const shoulder={x:p.x+d*2,z:p.z+(defender.z>p.z?-1.6:1.6)}
     const room=Math.min(...sidePlayers(1-p.s).map(q=>dist(q,shoulder)))
     if(pivot&&forward(p)>4.5&&room>1.25&&(pressure>1.45||laneInfo.margin<-.12||random()<.37)){
       p.vz=defender.z>p.z?-2.6:2.6
       c.stage='turn';decision=held+.36;mode='피보 · 턴';stats[p.s].turns++
       out(p,'수비 옆으로 돌아섭니다','pattern');return true
     }
     if(aligned&&dist(p,end)>1.7&&laneInfo.margin>-.25&&laneInfo.space>.78){
       c.stage='return';c.until=clock+1.45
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
   if(p===c.cover)return [clamp(bx-8,-13,5),ball.z*.32,5.9]
   if(p===c.far)return [clamp(bx+10,6,17.7),-w*(bx>4?1.95:5.7),7.1]
   if(p===c.runner&&p!==owner){
     if(c.kind==='para'&&clock-c.start<.17)return [forward(p)+1,p.z*.7,6.8]
     if(c.kind==='para'&&Math.abs(p.z-c.runZ)>2.3)return [Math.min(c.runX,forward(p)+3.4),c.runZ,7.5]
     return [c.runX,c.runZ,7.5]
   }
   if(p===c.receiver&&c.stage==='hold')return c.kind==='pivot'?[forward(p)+.15,p.z*.96,1.1]:[forward(p)-.8,w*7.3,2.1]
   if(p===c.receiver&&c.stage==='return')return [clamp(bx+3,-4,16),w*2.4,6]
   if(p!==owner)return [clamp(bx-3.5,-12,12),w*4,5.8]
   return null
 }
 let trick=null,nextTrick=0,alreadyTried=false
 function resetTrick(){
   if(trick){const p=trick.p;p.lean=p.sweep=0;p.move='';trick=null}
 }
 function tryMove(p){
   if(play||p.back||alreadyTried||held<.22||clock<nextTrick||forward(p)<-10||forward(p)>16||p.info.energy<17)return
   const rivals=sidePlayers(1-p.s),q=nearest(rivals,p)
   const gap=dist(p,q),ahead=(q.x-p.x)*p.d
   if(gap>3.25||gap<.96||ahead<.35||q.beat>0)return
   alreadyTried=true
   const {f,p:pass,ca,energy}=p.info
   const willingness=.38+(ca-110)*.003+(f-pass)*.014+(energy-70)*.002
   if(random()>clamp(willingness,.19,.74))return
   const room=sign=>{
     const target={x:p.x+1.6*p.d,z:p.z+sign*1.95}
     return Math.min(9.6-Math.abs(target.z),...rivals.map(r=>dist(leadPoint(r,.25),target)))
   }
   const left=room(-1),right=room(1),side=left>right?-1:1
   if(Math.max(left,right)<.9)return
   const kind=skillChoice(f,pass,gap,Math.abs(p.z),random())
   const duration=[.74,.88,.72,.82][kind]
   const name=['바디 페인트','스텝오버','더블 터치','발바닥 끌기'][kind]
   trick={p,q,side,kind,duration,at:clock,commit:false}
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
     const bite=.47+(p.info.ca-q.info.ca)*.003+(p.info.energy-q.info.energy)*.002
     if(dist(p,q)<3&&random()<clamp(bite,.22,.74)){
       q.vz-=side*1.8;q.beat=.35
     }
   }
   const drive=t<.4?(kind===3?-1.2:.4):3.2
   return [forward(p)+drive,p.z+side*(cut*3.4-fake*.65),t<.4?2.5:6.1]
 }
 function skillTouch(p){
   const {at,duration,kind,side,q}=trick,t=(clock-at)/duration
   if(t>=1){
     if(forward(p)>forward(q)+.1&&dist(p,q)>1){
       stats[p.s].beaten++;mode='돌파 성공';out(p,'· '+p.move+'로 수비를 따돌립니다','skill')
     }else mode='볼 간수'
     resetTrick();decision=held+.09;return
   }
   const cut=Math.sin(Math.PI*clamp((t-.31)/.69,0,1))
   const fake=Math.sin(Math.PI*Math.min(t/.42,1))
   ball.x=p.x+p.d*(.39+.23*cut-(kind===3?.61*fake:kind===1?.21*fake:0))
   ball.z=clamp(p.z+side*(cut*.57-fake*[.06,.09,.41,.24][kind]),-9.95,9.95)
 }
 function take(p,why){
 resetTrick();alreadyTried=false
 p.kick=p.prep=0
 if(attack!==p.s||why==='start'){turn=clock;chain=0;assist=null}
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
 if(why==='steal'){stats[p.s].steals++;out(p,random()<.5?'가로채기! 곧바로 역습합니다':'볼 탈취, 전방으로 전환','turn')}
 if(why==='pass'){stats[p.s].hits++;chain++;assist=flight.name;if(chain%3===0)out(p,chain+'회 연속 패스 · 빈틈을 찾습니다')}
 owner=p;attack=p.s;held=0;flight=null
 decision=why==='start'?.55:.36+random()*.64
 mode=why==='steal'?'역습':why==='start'?'킥오프':'빌드업'
 receivePlay(p,why)
 }
 function kickoff(s){
 verdict=null;nextTrick=0
 clearPlay();ready=clock+.9
 all.forEach(p=>{
 const i=p.i
 p.x=p.d*[-18.65,-12,-12,-6,-6,p.s===s?-.52:-3.4][i+1]
 p.z=[0,-5,5,-6,6,0][i+1];p.heading=p.d*Math.PI/2;p.vx=p.vz=p.kick=p.prep=p.beat=p.dive=0
 })
 delay=0;restart=null;take(group[s][5],'start');Object.assign(ball,{x:0,z:0,y:GROUND})
 }
 function stop(time,fn,label){clearPlay();delay=time;restart=fn;owner=null;flight=null;mode=label}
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
   const ticks=Math.ceil(((kind==='shot'?.16:.10)+Math.abs(turn)/15)/dt)
   f.wind={start:p.heading,turn,ticks,step:0,initial,radius:dist(p,ball),
     arc:wrap(yaw+Math.atan2(offset,.51)-initial)}
   p.foot=side;p.prep=.001;p.kick=0;p.power=kind==='shot'?1:.62
   p.vx=p.vz=0
 }
 function prepare(f){
   const p=f.by,w=f.wind,t=++w.step/w.ticks
   const u=t*t*(3-2*t),a=w.initial+w.arc*u
   const radius=w.radius+(Math.hypot(.51,.14)-w.radius)*u
   p.prep=t;p.heading=w.start+w.turn*u
   ball.x=p.x+radius*Math.sin(a);ball.z=p.z+radius*Math.cos(a)
   if(w.step<w.ticks)return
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
 function choose(p){
 const {s,d,info}=p,t=tactic(s),opp=group[1-s].slice(1),dx=20-d*p.x,r=Math.hypot(dx,p.z)
 const pressure=Math.min(...opp.map(q=>dist(p,q))),goal={x:d*20,z:0}
 const afterTurn=play?.stage==='turn'
 if(continuePlay(p,pressure))return
 const clear=Math.min(...opp.map(q=>lane(p,goal,q)))
 const chance=clamp(.45-.028*r-.016*Math.abs(p.z)+.012*(info.f-11)-(clear<.8?.11:0)-(pressure<1.3?.07:0),.025,.55)
 if(p.i>=0&&dx>1&&r<14&&(afterTurn||r<5.7||random()<chance*2.2+(t===3?.12:.13))){
 stats[s].shots++;stats[s].xg+=chance
 const aim=group[1-s][0].z>0?-1:1
 const error=(random()+random()-1)*(1.4+r*.18+(pressure<1.5?.85:0)+(11-info.f)*.086+(100-info.energy)*.01)
 const z=(random()<.77?aim:-aim)*1.13+error
 kick(p,d*20,z,15+random()*6,'shot',null,.09+random()*.34)
 flight.rise=Math.pow(random(),2.45)*(1.87+.055*r+(pressure<1.3?.44:0)-.04*(info.f-11))
 mode='슈팅';out(p,r>10?'중거리 슛!':held<.55?'논스톱 슛!':'골문을 노립니다!','shot');return
 }
 if(!afterTurn&&beginPlay(p))return
 let best=-100,target
 for(const q of group[s]){
 if(q===p||q.i<0)continue
 let gap=dist(p,q),open=Math.min(...opp.map(o=>dist(o,q))),space=Math.min(...opp.map(o=>lane(p,q,o)))
 const gain=(q.x-p.x)*d
 let value=.64*readLane(p,leadPoint(q,.18)).score+gain*(t===2?.55:t===3?.39:.49)+Math.min(open,5)*.8+Math.min(space,3)*1.6-gap*(t===3?.21:.16)+(q.info.f-10)*.12+random()*3-(gap<2?5:0)-(space<.85?5:0)
 if(value>best){best=value;target=q}
 }
 if(p.i>=0&&held<2.35&&pressure>1.35&&dx>3&&random()<(t===3?.39:best<3?.91:.57)){
 decision=held+.4;mode='돌파';return
 }
 const q=target,gap=dist(p,q),error=(.19+.038*gap)*(1.6-info.p*.059)*(pressure<1.5?1.65:1)
 const lead=Math.min(.55,gap/21)
 const x=clamp(q.x+q.vx*lead,-18,18)+error*(random()*2-1),z=clamp(q.z+q.vz*lead,-9,9)+error*(random()*2-1)
 stats[s].passes++;kick(p,x,z,12+gap*.32,'pass',q,gap>14&&random()<.36?1.62:.18)
 mode=Math.abs(q.z-p.z)>9?'측면 전환':(q.x-p.x)*d>7?'전진 패스':'연계'
 if(chain===0||mode==='측면 전환'||mode==='전진 패스')out(p,'→ '+q.name+' · '+mode)
 }
 function movement(){
 for(let s=0;s<2;s++){
 const d=s?-1:1,t=tactic(s),off=attack===s,layout=slots(s),bx=ball.x*d,bz=ball.z
 const chasers=group[s].slice(1).sort((a,b)=>dist(a,ball)-dist(b,ball))
 for(const p of group[s]){
 if(flight?.wind&&flight.by===p)continue
 const i=p.i,role=layout[i],pressure=t===1,transition=clock-turn<3.3
 let x,z,cap=5.8
 if(i<0){
 x=-18.95+clamp((7-(bx+20))*.24,0,1.45);z=clamp(bz*.28,-1.48,1.48);cap=4.6
 if(p===owner){x=-17.4;z=clamp(p.z,-1.3,1.3);cap=1.45}
 if(flight?.kind==='shot'&&!off&&flight.age>.185){z=clamp(flight.z,-2,2);cap=5.8;p.dive=z>p.z?1:-1}
 }else{
 let wide=layout.filter(v=>v===role).length===2,sign=layout.indexOf(role)===i?-1:1
 x=off?({수비:-5,미드:3,공격:10})[role]+.54*bx:({수비:-11,미드:-6,공격:0})[role]+.45*bx
 z=(wide?sign*(off?6.2:3.9):0)+bz*(off?.14:.37)+1.22*Math.sin(clock*1.25+i*4+s)
 if(off&&t===2&&transition&&role!=='수비'){x+=1.6;cap=7.2}
 if(!off)x+=pressure?.8:t===2?-.2:0
 const combo=combinationTarget(p)
 if(owner?.i===-1){
   if(off){
     // Split the deepest pair to create outlets on both sides of goal.
     x=[-11,-10,-4,-3,3][i];z=[-6.8,6.8,-4.1,4.1,0][i]
     if(t===2&&i>1)x+=3
   }else{
     // Recover towards a passing lane instead of chasing a ball in the keeper's hands.
     const outlet=group[1-s][p.z<0?1:2]
     if(chasers[0]===p||pressure&&chasers[1]===p){
       x=Math.min(13.3,outlet.x*d-(pressure?.55:1.85));z=outlet.z*.88
     }else{x=Math.min(11.5,x);z=clamp(z,-7,7)}
   }
 }else if(flight?.to===p){x=flight.x*d;z=flight.z;cap=7}
 else if(trick?.p===p){[x,z,cap]=moveTarget(p)}
 else if(combo){[x,z,cap]=combo}
 else if(p===owner&&play?.stage==='finish'){x=17.5;z=p.z*.56;cap=6.45}
 else if(p===owner){
 x=18;z=p.z*.44+2.3*Math.sin(clock*2+p.i);cap=4.45
 const rival=group[1-s].slice(1).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(dist(p,rival)<3.4&&(rival.x-p.x)*d>0)z=p.z+(rival.z>p.z?-4:4)
 }else if(!off&&flight?.delivery&&flight.age>.12&&chasers[0]===p){
   x=(ball.x+flight.vx*.24)*d;z=bz+flight.vz*.24;cap=6.65
 }else if((!off&&(chasers[0]===p||(pressure&&chasers[1]===p&&dist(p,ball)<4.5&&p.info.energy>53)))||(flight?.kind==='loose'&&chasers[0]===p)){
 const cut=flight?.kind==='pass'?clamp(dist(p,ball)/21,.06,.3):0
 x=bx+(owner?owner.vx*d*.16:(flight?.vx||0)*d*cut);z=bz+(owner?owner.vz*.16:(flight?.vz||0)*cut);cap=pressure?6.55:6.15
 }else if(!off){
 const mark=group[1-s].slice(1).reduce((a,b)=>Math.hypot(b.x*d-x,b.z-z)<Math.hypot(a.x*d-x,a.z-z)?b:a)
 x=x*.55+(mark.x*d-1.4)*.45;z=z*.55+mark.z*.45
 if(play&&chasers[1]===p){
   const threat=play.runner
   x=.4*x+.6*(forward(threat)*-1-1.2);z=.4*z+.6*threat.z
 }
 }
 cap*=.72+.0028*p.info.energy
 if(role!==p.info.pos)cap*=.93
 if(p.beat>0)cap*=.25
 }
 let dx=clamp(x,i<0?-19:-18.7,18.7)*d-p.x,dz=clamp(z,-9.35,9.35)-p.z
 for(const q of all){if(q===p)continue
 const l=dist(q,p),space=p.s===q.s?2.1:.8
 if(l<space){dx+=(p.x-q.x)*(space-l)*1.7;dz+=(p.z-q.z)*(space-l)*1.7}}
 const scale=Math.min(3.1,cap/(Math.hypot(dx,dz)||1))
 const ax=dx*scale-p.vx,az=dz*scale-p.vz,acc=Math.min(1,dt*19/(Math.hypot(ax,az)||1))
 p.vx+=ax*acc;p.vz+=az*acc;p.x=clamp(p.x+p.vx*dt,-19.42,19.42);p.z=clamp(p.z+p.vz*dt,-9.65,9.65)
 if(owner?.i===-1&&!off&&i>=0){
   const distance=dist(p,owner)
   if(distance<2.4){
     const awayX=p.x-owner.x,awayZ=p.z-owner.z
     const inward=(p.vx*awayX+p.vz*awayZ)/(distance*distance+.001)
     if(inward<0){p.vx-=inward*awayX;p.vz-=inward*awayZ}
   }
 }
 if(i>=0)p.info.energy=Math.max(12,p.info.energy-dt*(.095+.047*Math.hypot(p.vx,p.vz))*(pressure?1.42:t===3?.85:1))
 p.kick=Math.max(0,p.kick-dt);p.beat-=dt;p.dive*=.94
 if(p.kick<.12){
   let yaw=Math.hypot(p.vx,p.vz)>.7&&i>=0?Math.atan2(p.vx,p.vz):Math.atan2(ball.x-p.x,ball.z-p.z)
   if(p.back)yaw=-d*Math.PI/2
   if(i<0&&owner===p)yaw=d*Math.PI/2
   p.heading+=clamp(wrap(yaw-p.heading),-dt*10,dt*10)
 }
 }
 teams[s].slice(5).forEach(q=>q.energy=Math.min(100,q.energy+dt*.43))
 }
 }
 function deadBall(s,corner,side,wait=.8){
 const p=corner||side?group[s].slice(1).sort((a,b)=>dist(a,ball)-dist(b,ball))[0]:group[s][0]
 const label=corner?'코너킥':side?'킥인':'골키퍼 재개'
 emit(sideName[s]+' · '+label,'restart',s)
 stop(wait,()=>{p.x=corner?p.d*19.1:side?clamp(ball.x,-18,18):-18*p.d;p.z=corner||side?Math.sign(ball.z)*9.35:0;p.vx=p.vz=0;take(p,'restart');assist=null;if(p.i>=0)decision=.55},label)
 }
 function loose(p){
 clearPlay()
 const keeper=p.i<0
 const side=Math.sign(ball.z-p.z)||(random()<.5?-1:1)
 kick(p,p.x+p.d*(keeper?2.4:4),ball.z+(keeper?side*5:random()*8-4),keeper?8.5:6,'loose')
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
     stats[s].goals++
     Object.assign(ball,{x:d*(20+BALL_R),z,y})
     emit('⚽ '+sideName[s]+' 골! '+f.name+(assist&&assist!==f.name?' · 도움 '+assist:''),'goal',s)
     stop(2.1,()=>kickoff(1-s),'GOAL')
   }else{
     stats[s].misses++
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
 if(p===f.by&&(f.delivery||f.age<.32)||p.beat>0||p.s===s&&f.kind==='shot')continue
 const l=dist(p,ball),gk=p.i<0
 // A keeper has less lateral reach on fast, close shots and while changing direction.
 const reach=gk&&f.kind==='shot'
   ?clamp(.68+.52*f.age-.22*Math.abs(ball.y-1.12)-.025*(Math.hypot(f.vx,f.vz)-17),.54,1.05)
   :gk?1.1:p===f.to?1.32:f.kind==='shot'?.65:.68
 if(l>reach||ball.y>(gk?2.14:1.13))continue
 if(f.kind==='shot'){
 result(f,gk?'save':'block',ball.z,ball.y)
 if(!gk){out(p,'몸으로 슛 차단!','block');loose(p);return}
 const record=stats[p.s]
 record.saves++
 const speed=Math.hypot(f.vx,f.vz)
 const catchRate=clamp(.82-.38*Math.abs(ball.z-p.z)-.045*(speed-15)-.17*Math.abs(ball.y-1.1),.16,.85)
 if(random()<catchRate){
   record.catches++;take(p,'save')
 }else{
   record.parries++
   if(random()<.27){out(p,'골라인 밖으로 쳐냅니다','parry');deadBall(s,true,false)}
   else{loose(p);out(p,'옆으로 쳐냅니다! 세컨드 볼 경합','parry')}
 }
 }else take(p,p.s!==s?'steal':f.kind==='pass'?'pass':'recovery')
 return
 }
 if(f.age>f.total+.13&&f.kind==='pass'){f.kind='loose';f.delivery=null;f.to=null;f.vx*=.45;f.vz*=.45;mode='세컨드 볼'}
 if(f.kind==='loose'&&f.age>2.2)take(all.reduce((a,b)=>dist(a,ball)<dist(b,ball)?a:b),'recovery')
 }
 function step(){
 clock+=dt
 if(play&&clock>play.until)clearPlay()
 if(delay>0){if(verdict&&clock-verdict.at<2.15)settle();delay-=dt;if(delay<=0)restart();return}
 if(verdict&&clock-verdict.at>2.2)verdict=null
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
 ball.x=p.x+p.d*(p.back?-.46:.42+.13*Math.sin(clock*14));ball.z=p.z;ball.y=GROUND
 if(!trick)tryMove(p)
 if(trick)skillTouch(p)
 if(p.i>=0&&held>.28){
 const q=group[1-p.s].find(q=>q.beat<=0&&dist(q,ball)<(q.i<0?1.15:.96))
 if(q&&(!p.back||(q.x-p.x)*p.d<.05)&&random()<dt*(tactic(q.s)===1?3.1:2.5)){
 if(q.i<0||random()<clamp(.62+(q.info.ca-p.info.ca)*.003,.35,.86)){take(q,'steal');return}
 q.beat=.83;out(p,'압박을 벗겨냅니다','dribble')
 }}
 if(!trick&&held>=decision)choose(p)
 }
 kickoff(0)
 return {step,kickoff,all,ball,stats,get flight(){return flight},get result(){return verdict},get play(){return play},get mode(){return mode},get attack(){return attack},get owner(){return owner},get elapsed(){return clock}}
}
