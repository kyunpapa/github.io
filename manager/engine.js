// Pitch coordinates in metres. One simulation step is 1/40 second.
function matchEngine(teams,slots,tactic,emit,random=Math.random){
 const dt=.025, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const sideName=['그린','코랄'],group=[[],[]],all=[],ball={x:0,z:0,y:.25}
 const stats=[0,1].map(()=>({shots:0,goals:0,saves:0,catches:0,parries:0,claims:0,throws:0,passes:0,hits:0,steals:0,pos:0,xg:0}))
 let owner,flight,delay=0,restart=null,held=0,decision=0,chain=0,attack=0,turn=0,assist=null,clock=0,mode=''
 for(let s=0;s<2;s++)for(let i=-1;i<5;i++){
 const p={s,i,d:s?-1:1,x:0,z:0,vx:0,vz:0,kick:0,dive:0,beat:0,
 get info(){return i<0?{name:sideName[s]+' GK',energy:100,f:4,p:10,ca:105}:teams[s][i]},
 get name(){return this.info.name}}
 group[s].push(p);all.push(p)
 }
 const out=(p,msg,event='')=>emit((p.i<0?'':sideName[p.s]+' · ')+p.name+' '+msg,event,p.s)
 function take(p,why){
 if(attack!==p.s||why==='start'){turn=clock;chain=0;assist=null}
 if(p.i<0){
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
 }
 function kickoff(s){
 all.forEach(p=>{
 const i=p.i
 p.x=p.d*[-18.65,-12,-12,-6,-6,p.s===s?-.52:-3.4][i+1]
 p.z=[0,-5,5,-6,6,0][i+1];p.vx=p.vz=p.kick=p.beat=p.dive=0
 })
 delay=0;restart=null;take(group[s][5],'start');Object.assign(ball,{x:0,z:0,y:.25})
 }
 function stop(time,fn,label){delay=time;restart=fn;owner=null;flight=null;mode=label}
 function lane(a,b,p){
 const x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z+.01),0,1)
 return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z)
 }
 function kick(p,x,z,speed,kind,to=null,loft=.2){
 const l=Math.hypot(x-ball.x,z-ball.z)||1
 flight={by:p,name:p.name,x,z,vx:(x-ball.x)*speed/l,vz:(z-ball.z)*speed/l,age:0,kind,to,loft,total:l/speed}
 p.kick=.28;owner=null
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
 const clear=Math.min(...opp.map(q=>lane(p,goal,q)))
 const chance=clamp(.45-.028*r-.016*Math.abs(p.z)+.012*(info.f-11)-(clear<.8?.11:0)-(pressure<1.3?.07:0),.025,.55)
 if(p.i>=0&&dx>1&&r<14&&(r<5.7||random()<chance*2.2+(t===3?.12:.13))){
 stats[s].shots++;stats[s].xg+=chance
 const aim=group[1-s][0].z>0?-1:1
 const error=(random()+random()-1)*(1.4+r*.18+(pressure<1.5?.85:0)+(11-info.f)*.086+(100-info.energy)*.01)
 const z=(random()<.77?aim:-aim)*1.13+error
 kick(p,d*20.5,z,15+random()*6,'shot',null,.25+random()*1.44)
 mode='슈팅';out(p,r>10?'중거리 슛!':held<.55?'논스톱 슛!':'골문을 노립니다!','shot');return
 }
 let best=-100,target
 for(const q of group[s]){
 if(q===p||q.i<0)continue
 let gap=dist(p,q),open=Math.min(...opp.map(o=>dist(o,q))),space=Math.min(...opp.map(o=>lane(p,q,o)))
 const gain=(q.x-p.x)*d
 let value=gain*(t===2?.55:t===3?.39:.49)+Math.min(open,5)*.8+Math.min(space,3)*1.6-gap*(t===3?.21:.16)+(q.info.f-10)*.12+random()*3-(gap<2?5:0)-(space<.85?5:0)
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
 }else if(p===owner){
 x=18;z=p.z*.44+2.3*Math.sin(clock*2+p.i);cap=4.45
 const rival=group[1-s].slice(1).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(dist(p,rival)<3.4&&(rival.x-p.x)*d>0)z=p.z+(rival.z>p.z?-4:4)
 }else if(!off&&flight?.delivery&&flight.age>.12&&chasers[0]===p){
   x=(ball.x+flight.vx*.24)*d;z=bz+flight.vz*.24;cap=6.65
 }else if(flight?.to===p){x=flight.x*d;z=flight.z;cap=7}
 else if((!off&&(chasers[0]===p||(pressure&&chasers[1]===p&&dist(p,ball)<4.5&&p.info.energy>53)))||(flight?.kind==='loose'&&chasers[0]===p)){
 x=bx+(owner?owner.vx*d*.16:0);z=bz+(owner?owner.vz*.16:0);cap=pressure?6.55:6.15
 }else if(!off){
 const mark=group[1-s].slice(1).reduce((a,b)=>Math.hypot(b.x*d-x,b.z-z)<Math.hypot(a.x*d-x,a.z-z)?b:a)
 x=x*.55+(mark.x*d-1.4)*.45;z=z*.55+mark.z*.45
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
 }
 teams[s].slice(5).forEach(q=>q.energy=Math.min(100,q.energy+dt*.43))
 }
 }
 function deadBall(s,corner,side){
 const p=corner||side?group[s].slice(1).sort((a,b)=>dist(a,ball)-dist(b,ball))[0]:group[s][0]
 const label=corner?'코너킥':side?'킥인':'골키퍼 재개'
 emit(sideName[s]+' · '+label,'restart',s)
 stop(.8,()=>{p.x=corner?p.d*19.1:side?clamp(ball.x,-18,18):-18*p.d;p.z=corner||side?Math.sign(ball.z)*9.35:0;p.vx=p.vz=0;take(p,'restart');assist=null;if(p.i>=0)decision=.55},label)
 }
 function loose(p){
 const keeper=p.i<0
 const side=Math.sign(ball.z-p.z)||(random()<.5?-1:1)
 kick(p,p.x+p.d*(keeper?2.4:4),ball.z+(keeper?side*5:random()*8-4),keeper?8.5:6,'loose')
 if(keeper){p.kick=0;p.dive=side}
 attack=p.s;assist=null;mode='세컨드 볼'
 }
 function travel(){
 const f=flight,s=f.by.s,d=f.by.d
 f.age+=dt;ball.x+=dt*f.vx;ball.z+=dt*f.vz
 ball.y=.25+f.loft*Math.sin(Math.PI*Math.min(1,f.age/f.total))
 if(f.delivery){
   const u=clamp(f.age/f.total,0,1)
   ball.y=f.delivery==='throw'?.25+1.02*(1-u)+4*f.loft*u*(1-u):.25+1.02*Math.max(0,1-u*3)**2
 }
 if(f.kind==='loose'){f.vx*=.975;f.vz*=.975}
 if(Math.abs(ball.x)>=20){
 if(f.kind==='shot'&&Math.abs(ball.z)<1.84&&ball.y<2.2){
 stats[s].goals++;ball.x=d*20.48
 emit('⚽ '+sideName[s]+' 골! '+f.name+(assist&&assist!==f.name?' · 도움 '+assist:''),'goal',s)
 stop(2.1,()=>kickoff(1-s),'GOAL')
 }else deadBall(1-s,ball.x*d<0,false)
 return
 }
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
 if(delay>0){delay-=dt;if(delay<=0)restart();return}
 stats[attack].pos++
 movement()
 if(flight){travel();return}
 const p=owner
 held+=dt
 if(p.i<0){
   carry(p)
   if(held>=decision)distribute(p)
   return
 }
 ball.x=p.x+p.d*(.42+.13*Math.sin(clock*14));ball.z=p.z;ball.y=.25
 if(p.i>=0&&held>.28){
 const q=group[1-p.s].find(q=>q.beat<=0&&dist(q,ball)<(q.i<0?1.15:.96))
 if(q&&random()<dt*(tactic(q.s)===1?3.1:2.5)){
 if(q.i<0||random()<clamp(.62+(q.info.ca-p.info.ca)*.003,.35,.86)){take(q,'steal');return}
 q.beat=.83;out(p,'압박을 벗겨냅니다','dribble')
 }}
 if(held>=decision)choose(p)
 }
 kickoff(0)
 return {step,kickoff,all,ball,stats,get mode(){return mode},get attack(){return attack},get owner(){return owner},get elapsed(){return clock}}
}
