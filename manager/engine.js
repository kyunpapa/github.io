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
// Off the frame and in, or back into play? The ball bounces off a round bar: where it strikes and how it comes in decide, not a throw of dice.
// off: how far inside the middle of the bar it would cross the line; out: its speed from the middle of the goal towards the bar; ahead: its speed at the goal.
// It turns away by a little less than a hard ball would (spin, a wet post), so one that comes off almost square can still creep over the line.
function offAndIn(off,out,ahead,Math=globalThis.Math){
 if(off<=0)return false
 const a=Math.atan2(out,ahead),turn=.85*(Math.PI-2*Math.asin(Math.min(1,off*Math.cos(a)/(BALL_R+.07))))
 return Math.cos(turn-a)>0
}
function shotHeight(f,time){
 const u=Math.min(1,time/f.total)
 return GROUND+u*f.rise+4.905*f.total*f.total*u*(1-u)+(f.high||0)*(1-u)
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
// 호흡. What two men who know each other's game do a little better together, by where the two of them play. info.chem holds the size of it for each
// team-mate by name, from -.03 to .05. It only ever counts between those two, and only for one of these at a time, so no single decision moves by more than that.
// two: one-twos. run: going when he has the ball. post: the ball across to the far post. feed: the ball into his run. build: helping him out at the back. cover: stepping in behind him. gap: staying close enough together.
const BONDS={'공격공격':['two','run','post'],'미드공격':['two','run','feed','post'],'미드미드':['two','run','feed','build'],'수비공격':['feed','run'],'수비미드':['build','feed','cover'],'수비수비':['cover','gap','build']}
const bondActs=(a,b)=>BONDS[['수비','미드','공격'].filter(x=>x===a||x===b).join('')]||BONDS[a+a]
// Pitch coordinates in metres. One simulation step is 1/40 second.
// Keeper depth is measured from his own line, independent of which half he plays.
function closeAngle(distance,depth,gap,touch,approach,preparing,outlet,skill){
 const exposed=touch>.57&&approach>1.4&&!outlet&&distance<8.8
 const set=preparing||gap<1.65||distance<2
 const close=Math.min(3.65,Math.max(2.15,1.5+distance*.21))+.16*skill
 const limit=Math.max(.65,distance-.85)
 const aim=outlet?Math.min(2.1,distance*.29):exposed?Math.min(4.45,close+.88):close
 const target=Math.min(limit,set?depth:aim)
 const rush=!set&&target>depth+.32
 return {target,rush,set,cap:set?1.35:rush?exposed?5:4.25:2.65}
}
function matchEngine(teams,slots,tactic,emit,random=globalThis.Math.random,pattern=()=>'auto',fatigue=1,party=null,sideName=['그린','레드'],defence=()=>'man',power=()=>false,orders=()=>null,slick=()=>0,Math=globalThis.Math,hands=()=>0){
 const dt=.025, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 // grip: how good each goalkeeper is, about -1 to 1. 0 is the ordinary one: his reach, how soon he goes, how often he holds it.
 const grip=[0,1].map(s=>hands(s)||0),keepers=sideName.map(n=>({name:n+' GK',energy:100,f:4,p:10,ca:105})),group=[[],[]],all=[],ball={x:0,z:0,y:GROUND}
 const stats=[0,1].map(()=>({blocks:0,swaps:0,swapTries:0,shots:0,goals:0,saves:0,catches:0,parries:0,claims:0,throws:0,footed:0,passes:0,hits:0,oneTwos:0,steals:0,pos:0,xg:0,moves:0,beaten:0,oneOnOnes:0,oneGoals:0,wood:0,misses:0,pivotTries:0,pivotThird:0,soles:0,pivotReceptions:0,pivotLinks:0,paraTries:0,paraReceptions:0,paraLinks:0,cuts:0,cutLinks:0,posts:0,taps:0,tapGoals:0,turns:0,farPost:0,crosses:0,duels:0,headers:0,headed:0,slides:0,tackles:0,fouls:0,yellows:0,reds:0,freeKicks:0,fkShots:0,fkGoals:0,pens:0,penGoals:0,tens:0,tenGoals:0}))
 // What each two men of a side did together: t ticks side by side, p passes, o one-twos, g goals made by one and scored by the other, c goals let in.
 const pairs=[{},{}],duo=(p,q)=>pairs[p.s][p.name<q.name?p.name+'|'+q.name:q.name+'|'+p.name]??={t:0,p:0,o:0,g:0,c:0}
 const able=(p,q,act)=>p.i>=0&&q.i>=0&&bondActs(slots(p.s)[p.i],slots(q.s)[q.i]).includes(act),bond=(p,q,act)=>{const v=p.info.chem?.[q.name];return v&&able(p,q,act)?v:0}
 let gave=null,linked=null
 // How often each of these came up between two men, and how often it was done.
 const acts={two:[0,0],go:[0,0],feed:[0,0],build:[0,0],run:[0,0],post:[0,0],cover:[0,0]},note=(s,k,hit)=>{if(!s){acts[k][0]++;if(hit)acts[k][1]++}}
 // A clean sheet of paper for the referee.
 teams.flat().forEach(p=>{p.card=0;p.fouls=0});const fouls=[0,0];let hold=null
 let carryStart=0
 let owner,flight,delay=0,restart=null,held=0,decision=0,chain=0,attack=0,turn=0,assist=null,clock=0,mode=''
 for(let s=0;s<2;s++)for(let i=-1;i<5;i++){
 const p={s,i,d:s?-1:1,x:0,z:0,vx:0,vz:0,kick:0,dive:0,beat:0,heading:0,foot:1,prep:0,power:0,back:false,move:"",lean:0,sweep:0,ax:0,az:0,goal:null,next:0,run:null,spot:i,still:false,rest:0,burst:-9,solo:0,touch:0,cut:-9,pulled:-9,post:-9,through:-9,round:null,safe:-9,trickAt:-9,lastTrick:-1,slide:null,slideT:0,fallT:0,off:null,gone:false,booked:false,
 get info(){return i<0?keepers[s]:teams[s][i]},
 get name(){return this.info.name}}
 group[s].push(p);all.push(p)
 }
 const out=(p,msg,event='')=>emit((p.i<0?'':sideName[p.s]+' · ')+p.name+' '+msg,event,p.s)
 // Attributes are 1-20. Anything without a record falls back to the squad average.
 // lift carries match-day condition and morale. mark collects what each player does, for his rating.
 const lift=p=>p.info.lift||0,echo=(p,k)=>p.info.boost?.[k]||0,skill=(p,k)=>(p.info.engine?.[k]??11)+lift(p)+echo(p,k)
 const mark=(p,v)=>{if(p&&p.i>=0)p.info.mark=(p.info.mark||0)+v}
 // Top speeds sit in the 20-22.6 km/h band measured in elite futsal matches.
 const top=p=>(p.i<0?power(p.s)?5.5:5.1:5.345+.055*skill(p,'speed'))*(.86+.0014*p.info.energy)
 const WALK=1.2,JOG=2.3,RUN=4
 // Local attack coordinates use +x towards goal for either side.
 let play=null,ready=0
 const forward=p=>p.d*p.x
 // Team instructions: -1, 0 or 1 on most scales. A side told to protect a lead sits deeper, slows down and picks its shots while it is ahead.
 const ahead=s=>stats[s].goals>stats[1-s].goals
 // One man's own instructions sit on his card.
 const duty=(p,k)=>p.i<0?0:p.info.duty?.[k]||0
 // Habits: what he does without being told.
 const likes=(p,k)=>p.i<0?0:p.info.likes?.[k]||0
 // What the talk before the match has left in him: a few hundredths more or less of one behaviour, for the first part of the match only.
 const urge=(p,k)=>p.i<0?0:p.info.urge?.[k]||0
 const told=(s,k)=>{
   const o=orders(s);if(!o)return 0
   const v=o[k]||0;if(!o.lead||!ahead(s))return v
   return k==='line'?Math.max(-1,v-.5):k==='tempo'||k==='finish'?Math.max(-1,v-1):v
 }
 // What the side has been told, as far as it reaches this one man. His own instructions come first: where the two pull apart, the word to the whole side is not meant for him.
 // by: the instruction of his own that speaks about the same thing. way -1: the two scales run in opposite directions.
 const asked=(p,k,by,way=1)=>{const v=told(p.s,k);return v*duty(p,by)*way<0?0:v}
 // Pressing runs on legs. Fresh enough, he presses in full; from 45 down it fades, and near empty he only goes through the motions.
 // `lungs`: what pressing costs him over plain running. A stayer pays half of what an average man pays, a man short of breath half as much again.
 const legsFor=p=>clamp((p.info.energy-18)/27,0,1),lungs=p=>clamp(1-(skill(p,'stamina')-11)*.085,.45,1.6)
 const hurryOf=p=>asked(p,'tempo','solo',-1)&&asked(p,'tempo','pass'),tackling=p=>duty(p,'press')<0?Math.min(0,told(p.s,'tackle')):told(p.s,'tackle')
 // In a power play the keeper leaves his goal while his side has the ball and plays as a sixth man with his feet.
 // `hands`: he holds the ball. `thrown`: his arm is still coming through. `out`: he is up the pitch as an outfield player.
 const keeps=p=>p.i<0&&!p.out
 const available=p=>!p.off&&!p.changing,sidePlayers=s=>group[s].filter(p=>available(p)&&(p.i>=0||p.out)),men=s=>group[s].filter(p=>available(p)&&p.i>=0)
 function sync(){
   for(const s of [0,1]){
     const k=group[s][0],was=!!k.out
     if(owner!==k)k.hands=false
     if(k.kick<=0)k.thrown=false
     k.out=!!power(s)&&attack===s&&!k.hands&&!k.thrown&&scene?.kind!=='goal'
     if(was!==k.out){k.next=0;k.goal=k.run=null;k.still=false}
   }
 }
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
 // Rain on the turf: the ball skids off the foot and hardly slows down. The same for both sides.
 const passSpeed=gap=>(10.6+.33*gap)*(1+.15*slick()),keepRolling=()=>.975+.012*slick()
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
   const weak=clamp((20-p.info.p-lift(p)-echo(p,'pass'))/9,.05,2),size=(.05+gap*.1*Math.pow(weak,1.5))*(pressure<1.5?1.35:1)*(1+.1*hurryOf(p))*(1-urge(p,'calm')),pick=()=>(random()+random()-1)*size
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
 // ---------------------------------------------------------------- the pivot
 // Whoever stands in the forward's place now, whatever his number. What kind he is: as told, or as suits him; in a rotating side he roams.
 // Of two forwards nobody has told anything, the second does something else than the first.
 const isPivot=p=>p.i>=0&&slots(p.s)[p.spot]==='공격'
 const pivotAs=p=>{
   if(!isPivot(p))return ''
   const said=duty(p,'pivot');if(said)return said
   const own=q=>pattern(q.s)==='rotate'?'free':q.info.engine?.fit||'classic',mine=own(p),twin=men(p.s).find(q=>q!==p&&isPivot(q))
   return twin&&p.i>twin.i&&(duty(twin,'pivot')||own(twin))===mine?mine==='run'?'link':'run':mine
 }
 // The front is his: nobody takes it, and he comes back to it after a run. Only where the whole side rotates does it change hands.
 const anchored=p=>isPivot(p)&&(pattern(p.s)!=='rotate'||!!duty(p,'pivot'))
 // How often he has been fed lately. The side tires of the same ball, and his marker starts to read it.
 const fed=[{n:0,at:0},{n:0,at:0}],feeds=s=>fed[s].n*Math.exp((fed[s].at-clock)/14)
 // The sole of the foot on the ball. stop: it lies dead under him. roll: he turns with it. lay: he rolls it to a team-mate.
 function sole(p,kind,time){p.sole={kind,until:clock+time};if(!p.move&&kind!=='lay')p.move='공 밟기';stats[p.s].soles++}
 const lift1=p=>{p.sole=null;if(p.move==='공 밟기')p.move=''}
 function soles(){for(const p of all)if(p.sole&&(clock>p.sole.until||p.sole.kind!=='lay'&&owner!==p))lift1(p)}
 /* 발바닥 교차. The man on the ball carries it towards a team-mate who comes the other way, a stride deeper. Where they meet he puts his sole on it, leaves it there
    and runs on; the other takes it off the floor and goes where the first one came from. They have changed places, and so must their markers.
    come: on the way to each other. tread: the ball lies still between them. */
 let swap=null
 const swapAt=[-9,-9]
 function beginSwap(p,pressure){
   const s=p.s,x=forward(p);if(play||swap||trick||free||p.i<0||p.back||clock<ready||clock<swapAt[s]||clock<p.solo||x<-12||x>10.5||pressure<1.15||group[s][0].out||p.info.energy<20)return false
   const foes=men(1-s);let best=null
   for(const q of sidePlayers(s)){
     if(q===p||q.i<0||q.off||q.beat>0||q.fallT||q.info.energy<20||anchored(q)||duty(q,'push')>0)continue
     const gx=forward(q)-x,gz=q.z-p.z,gap=dist(p,q);if(gap<3||gap>8.6||Math.abs(gx)>4.6||Math.abs(gz)<2.6)continue
     const at={x:(p.x+q.x)/2-.35*p.d,z:p.z+gz*.52},room=Math.min(9,...foes.map(r=>dist(leadPoint(r,.35),at)));if(room<1.05)continue
     const v=Math.min(room,3)*.5-Math.abs(gap-5.2)*.16-Math.abs(gx)*.1+3*bond(p,q,'build')+random()*.5;if(!best||v>best.v)best={v,q,at,w:Math.sign(gz)}
   }
   if(!best)return false
   const plan=pattern(s),chance=(plan==='rotate'?.62:plan==='auto'?.34:.17)+(skill(p,'touch')-11)*.02+(skill(p,'vision')-11)*.01-(tactic(s)===2?.1:0)-.1*Math.max(0,duty(p,'solo'))
   swapAt[s]=clock+1.2;if(random()>clamp(chance,.05,.85))return false
   const {q,at,w}=best;swap={s,p,q,at,w,stage:'come',from:{x,z:p.z},to:{x:forward(q),z:q.z},start:clock,until:clock+2.3}
   swapAt[s]=clock+(plan==='rotate'?4.5:8);q.run=null;q.next=p.next=0;stats[s].swapTries++;mode='발바닥 교차';out(p,q.name+' 쪽으로 몰고 갑니다','carry');return true
 }
 // Both run a little past the meeting place, the one with the ball on the side of their goal, so that they pass each other shoulder to shoulder.
 function swapTarget(p){
   const c=swap,ax=c.at.x*p.d;if(c.stage==='tread')return p===c.q?[ball.x*p.d,ball.z,top(p)]:[ax+1.6,c.at.z+c.w*3.4,top(p)*.9]
   const mine=Math.max(.05,Math.abs(c.at.z-c.p.z)/3.7),v=clamp(dist(c.q,c.at)/mine,2.4,top(c.q)*.92)
   return p===c.p?[ax+.3,c.at.z+c.w*1.2,3.7+.05*skill(p,'dribble')]:[ax-.32,c.at.z-c.w*.5,v]
 }
 function swapStep(){
   const c=swap,{p,q,s}=c
   if(owner!==p||clock>c.until||trick||play||free||p.hands||q.fallT||q.slide||q.off||p.off||q.beat>0){swap=null;if(owner===p)decision=Math.min(decision,held+.12);return false}
   if(c.stage==='come'){
     decision=held+.3
     if(dist(p,q)<1.95&&(p.z-c.at.z)*c.w>-1.3){c.stage='tread';c.at2=clock;c.until=clock+1;sole(p,'lay',.3);p.next=q.next=0;p.foot=Math.sign((ball.x-p.x)*Math.cos(p.heading)-(ball.z-p.z)*Math.sin(p.heading))||1;return true}
     // Somebody has read it and stands in the way: he keeps the ball and looks again.
     if(men(1-s).some(r=>r.beat<=0&&dist(r,c.at)<.85&&dist(r,c.at)<dist(p,c.at))){swap=null;decision=held+.1;return false}
     return false
   }
   // Dead under the sole, then a hand's breadth on, towards the man coming.
   ball.y=GROUND;ball.z=clamp(ball.z+c.w*dt*.4,-9.9,9.9)
   const foe=nearest(men(1-s).filter(r=>r.beat<=0&&!r.fallT&&!r.slide),ball),mine=dist(q,ball)
   if(foe&&dist(foe,ball)<.62&&dist(foe,ball)<mine-.12){swap=null;lift1(p);take(foe,'steal');return true}
   if(mine<(clock-c.at2>.26?.92:.66)&&clock-c.at2>.12){handOver(c);return true}
   // They have missed each other: it lies there for anyone.
   if(clock-c.at2>.9){swap=null;lift1(p);if(dist(p,ball)<.85){decision=held+.2;return false}kick(p,ball.x,ball.z+c.w*.8,1.4,'loose');assist=null;mode='세컨드 볼'}
   return true
 }
 function handOver(c){
   const {p,q,s}=c,near=men(1-s).filter(r=>r.beat<=0&&dist(r,ball)<3).sort((a,b)=>dist(a,ball)-dist(b,ball))[0]
   swap=null;stats[s].passes++;stats[s].hits++;stats[s].swaps++;chain++;assist=p.name;duo(p,q).p++;mark(p,.05);gave=null
   owner=q;carryStart=forward(q);held=0;resetTrick();alreadyTried=false;q.run=null;q.next=0;q.prep=q.kick=0;q.round=null;q.through=-9;q.safe=clock+.45;q.back=false
   // He keeps his stride: out on the other side, up the pitch, where the first man came from.
   decision=.72+random()*.4;q.burstOut={x:clamp(forward(q)+4.2,-12,15),z:clamp(c.from.z-c.w*1.6,-8.2,8.2),until:clock+1}
   // They have changed places for good, or until the next change.
   if(!anchored(p)&&!anchored(q))[p.spot,q.spot]=[q.spot,p.spot]
   const x=clamp(c.to.x+3.2,-14,15);p.run={x,z:clamp(c.to.z+c.w*.6,-8.4,8.4),fx:x,fz:c.to.z,check:clock,until:clock+1.7};p.next=0
   // Whose man is he now? The nearest marker may need a moment to decide.
   if(near&&random()<clamp(.34+(skill(q,'speed')-skill(near,'mind'))*.02,.12,.55)){near.beat=Math.max(near.beat,.3);marks[1-s]=null}
   mode='발바닥 교차';out(p,'→ '+q.name+' · 발바닥으로 놓아주고 자리를 바꿉니다','pattern')
 }
 // Where he waits, by kind. Always in front of the ball, so that there is someone to play it to.
 function pivotSpot(p){
   const as=pivotAs(p),bx=flow.x*p.d,bz=flow.z,w=Math.sign(bz)||1,twin=men(p.s).find(q=>q!==p&&isPivot(q)),dropping=as==='false'&&clock<(p.drop||0)
   // How high their last man is: one lives on his shoulder, on the side he is not looking at.
   const last=Math.max(0,...men(1-p.s).map(q=>q.x*p.d))
   let x,z
   if(as==='free'&&owner?.s===p.s){
     // Any place in front of the ball, on either side: where fewest opponents are, the ball can reach him and no team-mate stands.
     if(!p.roam||clock>p.roam.until){
       let best=null
       for(const a of [2.5,6,10])for(const b of [-7.3,-3.2,3.2,7.3]){
         const at={x:clamp(bx+a,-3,15)*p.d,z:b},room=Math.min(5,...men(1-p.s).map(q=>dist(q,at))),mate=Math.min(4.5,...men(p.s).filter(q=>q!==p).map(q=>dist(q,at)))
         const v=room*.75+mate*.55+(p===owner?0:.45*readLane(owner,at).score)-.1*dist(p,at)+(Math.abs(b)>5?.7:0)+(p.roam&&Math.sign(b)!==Math.sign(p.roam.z)?.5:0)+random()*.8;if(!best||v>best.v)best={v,x:at.x*p.d,z:b}
       }
       p.roam={...best,until:clock+1.5+random()}
     }
     x=p.roam.x;z=p.roam.z
   }else{
     [x,z]={classic:[clamp(bx+8.6,3.4,13.4),clamp(bz*.3,-3,3)],link:[clamp(bx+5,0,8.4),clamp(bz*.55,-5,5)],run:[clamp(Math.max(bx+8.5,Math.min(last+.5,bx+13)),4.6,15.8),-w*3.9],false:dropping?[clamp(bx+2.4,-6,5.5),clamp(bz*.6,-4.5,4.5)]:[clamp(bx+9.5,4,13.6),-w*1.1],free:[clamp(bx+7,2,12),-w*3]}[as]
     if(twin){const n=p.i<twin.i?-1:1;z=clamp(z*.35+n*3.7*(1+.2*told(p.s,'width')),-7.6,7.6)}
   }
   x=clamp(x+1.8*Math.max(0,duty(p,'push'))+1.2*likes(p,'push')+(tactic(p.s)===2&&clock-turn<3.2?2.2:0),-6,16)
   if(as!=='free')[x,z]=openUp(p,x,z)
   return [x,z,pace(p,hyp(x-forward(p),z-p.z),dropping?.5:clock-turn<3.2?.55:.9)]
 }
 // He has it with his back to goal. Every way out gets a value from what is around him, and the best one is taken: hold it, turn away from the marker, or give it to whoever is best placed.
 function holdUp(p){
   const c=play,{s,d}=p,as=pivotAs(p)||'classic',foes=men(1-s).filter(q=>q.beat<=0),near=foes.length?nearest(foes,p):{x:99,z:0},gapTo=dist(near,p),lean=near.z-p.z
   const double=foes.filter(q=>dist(q,p)<2.15).length>1,x=forward(p),r=hyp(20-x,p.z),noise=()=>(random()-.5)*(2-.06*skill(p,'mind')),L=[]
   for(const q of men(s)){
     if(q===p||q.beat>0)continue
     const moving=q.vx*d>2.2,end=leadPoint(q,moving?clamp(.1+dist(p,q)/19,.24,.46):.12),gap=dist(p,end),gain=(end.x-p.x)*d;if(gap<1.9||gap>13)continue
     const v=readLane(p,end);if(v.margin<-.26||v.space<.7)continue
     const giveBack=q===c.runner&&v.margin>-.08&&v.space>1.05&&moving&&gain>-4.4
     const go=moving&&(gain>-2.6||giveBack)&&q!==c.cover
     L.push({v:.62+(giveBack?.9:0)+.28*v.score+(go?1.15:0)+.09*clamp(gain,-4,6)+(go&&q===c.passer&&v.margin>-.1?.68+.15*likes(p,'quick'):0)+(double?1.2:0)+.35*(p.info.feel?.[q.name]||0)+({link:.5,false:.35,run:-.35}[as]||0)+.25*likes(p,'quick')+noise(),q,end,go})
   }
   // Away from the side the marker leans on.
   const side=lean>0?-1:1,by={x:p.x+d*1.8,z:p.z+side*1.7},room=foes.length?Math.min(...foes.map(q=>dist(q,by))):9
   if(room>.9&&x>3&&Math.abs(by.z)<9&&duty(p,'solo')>-1)L.push({v:.3+.45*Math.min(room,3)+.7*Math.min(Math.abs(lean),1)+(gapTo>1.7?.9:0)+(r<13?.55:r<16.5?.1:-.6)+({run:.5,classic:.2,link:-.5,free:.3}[as]||0)+(skill(p,'dribble')+skill(p,'agility')-22)*.03+.35*duty(p,'solo')+.3*likes(p,'solo')+.25*duty(p,'shot')+1.1*urge(p,'shot')-(double?2.4:0)+noise(),turn:side})
   if(held<({classic:2.1,free:1.5}[as]||1.25))L.push({v:2.2-.8*held+(gapTo<1.25&&!double?.35:0)+(skill(p,'strength')-11)*(as==='classic'?.09:.05)-(double?.9:0)+noise(),hold:1})
   const best=L.sort((a,b)=>b.v-a.v)[0]
   if(!best){clearPlay();return false}
   if(best.hold){decision=held+.15;mode=double?'피보 · 둘 사이에서 버티기':'피보 · 등지기';if(!p.sole&&random()<.3)sole(p,'stop',.55);return true}
   p.back=false
   if(best.turn){
     p.vz=best.turn*2.6;c.stage='turn';decision=held+.36;mode='피보 · 턴';stats[s].turns++;sole(p,'roll',.42)
     out(p,gapTo>1.7?'수비가 떨어진 틈에 돌아섭니다':'수비 반대쪽으로 공을 밟고 돌아섭니다','pattern');return true
   }
   const {q,end,go}=best,soft=dist(p,end)<6.5&&random()<.3+.03*(skill(p,'touch')-11)
   if(go){
     const third=q!==c.passer;if(third)stats[s].pivotThird++
     if(q===c.far)c.far=[c.support,c.passer].find(o=>o&&o!==q&&o!==c.cover)||c.passer
     c.runner=q;c.runX=clamp(Math.max(c.runX,forward(q)+3),3,18);c.runZ=clamp(end.z+q.vz*.4,-7,7);c.stage='return';c.until=clock+1.8
     link(p,q,end,held<.2?'피보 · 원터치 리턴':third?'피보 · 뛰어드는 동료에게':'피보 · 떨궈주기')
   }else{clearPlay();link(p,q,end,'피보 · 뒤로 내주기')}
   if(soft){sole(p,'lay',.5);p.power=.12}
   return true
 }
 // An ordinary pass has found him with a man at his back: that is a pivot's ball too, and those around him know what to do.
 function pinned(p,by){
   const s=p.s,foes=men(1-s);if(!by||by.s!==s||by.i<0||by===p||!isPivot(p)||forward(p)<1.5||Math.abs(p.z)>7.4||hyp(p.vx,p.vz)>3.6||forward(p)-forward(by)<1.5||!foes.length)return false
   const near=nearest(foes,p);if(dist(near,p)>2.3||(near.x-p.x)*p.d<.1||through(p))return false
   const rest=men(s).filter(q=>q!==p&&q!==by).sort((a,b)=>forward(a)-forward(b));if(rest.length<2)return false
   const wing=Math.sign(p.z)||Math.sign(by.z)||1,cover=rest.shift(),far=rest.sort((a,b)=>a.z*wing-b.z*wing)[0],support=rest.find(o=>o!==far)
   play={s,kind:'pivot',receiver:p,passer:by,runner:by,wing,cover,far,support,trail:!!support&&random()<.42,startX:forward(p),stage:'feed',start:clock-.35,until:clock+3.6,runX:clamp(forward(p)+2.8,3,18),runZ:clamp((by.z+p.z)*.5-wing*2.8,-6,6)}
   stats[s].pivotTries++;fed[s].n=feeds(s)+1;fed[s].at=clock;return true
 }
 function beginPlay(p){
   // With nobody up front there is no pivot to play to, whatever the board says.
   const s=p.s,d=p.d,ax=forward(p),focus=pattern(s)==='pivot'&&!slots(s).includes('공격')?'auto':pattern(s)
   if(clock<ready||ax< -15||ax>10||p.i<0||clock-turn<.48)return false
   const mates=sidePlayers(s).filter(q=>q!==p);if(mates.length<3)return false
   const choices=[]
   for(const q of mates){
     const ahead=forward(q)-ax,gap=dist(p,q)
     if(gap<2.6||gap>19)continue
     const as=pivotAs(q),low=/link|false|free/.test(as),pivot=(as||likes(q,'post')>0)&&ahead>(low?1.8:2.7)&&forward(q)>(low?-2:1)&&Math.abs(q.z)<7.2&&hyp(q.vx,q.vz)<4.6
     const para=Math.abs(q.z)>4.2&&ahead<4&&ahead> -6.5&&Math.abs(p.z-q.z)<8.5&&forward(q)<11
     if(!pivot&&!para)continue
     for(const kind of ['pivot','para']){
       if(kind==='pivot'?!pivot:!para)continue
       const end=kind==='pivot'?{x:clamp(q.x+q.vx*.32-d*Math.min(1.3,gap*.11),-18,18),z:clamp((q.z+q.vz*.32)*.92+p.z*.08,-9,9)}:leadPoint(q,.16)
       const laneInfo=readLane(p,end)
       if(laneInfo.margin<(kind==='pivot'?-.2:-.28)||laneInfo.space<.6)continue
       const score=laneInfo.score+random()*1.55+(kind==='pivot'?1.4*likes(q,'post')-.7*Math.max(0,feeds(s)-1)-(as==='run'?.7:0):0)+(focus===kind?3.8:focus==='wing'&&kind==='para'?1.2:focus==='pivot'||focus==='para'?-2.4:0)
       choices.push({kind,receiver:q,end,score})
     }
   }
   const choice=choices.sort((a,b)=>b.score-a.score)[0]
   if(!choice||choice.score<1.35||random()>(focus==='auto'?.3+(choice.kind==='pivot'?.3*likes(choice.receiver,'post'):0):focus==='pivot'?choice.kind==='pivot'?.85:.35:focus==='para'?.7:.2))return false
   const {kind,receiver:q,end}=choice
   const rest=mates.filter(o=>o!==q).sort((a,b)=>forward(a)-forward(b))
   const wing=Math.sign(end.z)||Math.sign(p.z)||1
   const cover=rest.shift(),far=rest.sort((a,b)=>a.z*wing-b.z*wing)[0],support=rest.find(o=>o!==far)
   const runner=kind==='para'||!support||forward(p)>forward(q)-10?p:support
   const startX=forward(q),trail=kind==='pivot'&&!!support&&support!==runner&&random()<(focus==='rotate'?.6:.42)
   play={s,kind,receiver:q,passer:p,runner,wing,cover,far,support,trail,startX,stage:'feed',start:clock,until:clock+4.6,
     runX:clamp(startX+(kind==='para'?8:2.8),ax+3,18),runZ:kind==='para'?wing*8.1:clamp((p.z+q.z)*.5-wing*2.8,-6,6)}
   if(kind==='pivot'){
     // Pick a shoulder with a clear diagonal rather than always crossing the pivot.
     const laneScore=z=>{
       const dest={x:d*clamp(startX+.8,ax+1,17),z}
       return readLane(q,dest).score-.33*dist(runner,dest)-.5*Math.max(0,2.4-Math.abs(z-end.z))
     }
     for(const z of [clamp(end.z-3.4,-7,7),clamp(end.z+3.4,-7,7)]){
       if(laneScore(z)>laneScore(play.runZ))play.runZ=z
     }
   }
   stats[s][kind+'Tries']++;if(kind==='pivot'){fed[s].n=feeds(s)+1;fed[s].at=clock}
   link(p,q,end,kind==='pivot'?'피보 투입':'파라 · 측면 연결')
   return true
 }
 // 컷백. The man out wide takes it to the byline. One team-mate runs across the near post and takes his marker with him, one goes to the far post,
 // and the last one holds his run at the edge of the area, then arrives late for the ball pulled back along the floor.
 const cutAt=[-9,-9],postAt=[-9,-9]
 function beginCut(p,pressure){
   const s=p.s,x=forward(p),w=Math.sign(p.z)||1,side=Math.abs(p.z)
   if(play||free||p.i<0||p.back||p.round||group[s][0].out||clock<ready||clock<cutAt[s]||x<3||x>16||side<2.9||p.info.energy<18)return false
   // Clean through and not too wide: that is a chance of his own.
   if(side<5.2&&through(p))return false
   const mates=sidePlayers(s).filter(q=>q!==p&&q.i>=0&&q.info.energy>14).sort((a,b)=>forward(a)-forward(b)+6*(likes(a,'push')+duty(a,'push')-likes(b,'push')-duty(b,'push')));if(mates.length<3)return false
   // Down the outside of whoever is in the way; two men there and it is not on.
   const line=clamp(side+.9,4.6,7.6),foes=sidePlayers(1-s).filter(q=>{const a=-forward(q)-x;return q.beat<=0&&a>-.4&&a<16-x+2&&Math.abs(q.z-w*(side+(line-side)*clamp(a/(17.4-x),0,1)))<1.5})
   if(foes.length>1||foes[0]&&dist(foes[0],p)<1.7)return false
   const plan=pattern(s),chance=(plan==='wing'?.74:plan==='auto'||plan==='rotate'?.5:.22)+(skill(p,'dribble')-11)*.018+(skill(p,'vision')-11)*.014-(foes.length?.14:0)-(tactic(s)===3?-.06:0)+.1*likes(p,'solo')-.12*Math.max(0,duty(p,'shot'))
   if(random()>chance){cutAt[s]=clock+1.6;return false}
   const cover=mates.length>3?mates.splice(mates.findIndex(q=>q.post<clock),1)[0]:null,far=mates.find(q=>q.post>clock)||mates.reduce((a,b)=>a.z*w<b.z*w?a:b),two=mates.filter(q=>q!==far),runner=two[0],support=two[two.length-1]
   if(!runner||forward(runner)<Math.max(-3,x-9))return false
   cutAt[s]=clock+7
   play={s,kind:'cut',receiver:runner,passer:p,runner,wing:w,cover,far,support:support===runner?null:support,stage:'drive',start:clock,until:clock+5,line,runX:13.1+random()*.9,runZ:w*(.2+random()*1.1)}
   p.solo=clock+.4;decision=held+.2;mode='측면 돌파';out(p,'골라인까지 파고듭니다','carry');return true
 }
 // 파포스트. Hit hard and low across the face of goal, for a team-mate who stands beside the far post and only has to put a foot on it.
 function postMan(p){
   const w=Math.sign(p.z)||1,x=forward(p);if(p.i<0||x<6.5||x>17.8||Math.abs(p.z)<3.3)return null
   const foes=sidePlayers(1-p.s),k=group[1-p.s][0];let best=null
   for(const q of sidePlayers(p.s)){
     if(q===p||q.i<0||q.beat>0)continue
     const gap=dist(p,q);if(gap<4.5||gap>17)continue
     // He has to be there, or two strides away.
     const t=.16+gap/18,at={x:p.d*clamp(forward(q)+q.vx*p.d*t*.7,16.6,18.6),z:-w*clamp(-w*(q.z+q.vz*t*.7),1.75,3)}
     const closing=((at.x-q.x)*q.vx+(at.z-q.z)*q.vz)/Math.max(.1,dist(q,at))
     const reach=q.post>clock?clamp(.55+t*closing,1.7,3.1):1.7
     if(dist(q,at)>reach*(1+bond(p,q,'post'))||-w*q.z<.7)continue
     const len=dist(p,at),clear=Math.min(...foes.map(o=>{const u=clamp(((o.x-p.x)*(at.x-p.x)+(o.z-p.z)*(at.z-p.z))/(len*len),.06,1),e=Math.min(.3,.1+u*len/19);return hyp(o.x+o.vx*e-p.x-u*(at.x-p.x),o.z+o.vz*e-p.z-u*(at.z-p.z))-(u>.9?.25:0)}))
     if(clear<.78||!k.out&&lane(p,at,k)<1.12)continue
     const v=clear-Math.abs(gap-9)*.05;if(!best||v>best.v)best={q,at,v,len}
   }
   return best
 }
 function postBall(p,m){
   const s=p.s,{q,at,len}=m,weak=clamp((20-p.info.p-lift(p)-echo(p,'pass'))/9,.05,2),off=()=>(random()+random()-1)*(.12+len*.035*weak)
   if(play)play=null;ready=clock+.7;postAt[s]=clock+3;stats[s].passes++;stats[s].posts++
   kick(p,at.x+off()*.5,at.z+off(),16.6+.16*skill(p,'power')+random()*1.4,'pass',q,.09);flight.want=at;flight.tap=true
   q.run={x:Math.abs(at.x),z:at.z,fx:Math.abs(at.x),fz:at.z,check:clock,until:clock+1.3};q.next=0
   mode='파포스트';out(p,'→ '+q.name+' · 파포스트로 강하게 깔아 찹니다','pattern')
 }
 // The ball is on him already: a touch, not a kick.
 function tapIn(f){
   const p=f.to,{s,d}=p,r=hyp(20-forward(p),p.z),fin=p.info.f+lift(p)+echo(p,'finish'),near=Math.min(...sidePlayers(1-s).map(q=>dist(p,q)))
   f.tap=false
   if(random()>clamp(.8+(skill(p,'touch')-11)*.018+(fin-11)*.014-(near<.85?.18:0),.4,.97)){f.to=null;out(p,'한 발이 모자랍니다!','miss');mode='파포스트';return false}
   const chance=clamp(.7-.045*r+.018*(fin-11)-(near<.85?.1:0),.2,.88),w=Math.sign(p.z)||1
   stats[s].hits++;stats[s].shots++;stats[s].taps++;stats[s].xg+=chance;assist=f.name;mark(f.by,.12);chain++;if(f.by.i>=0&&f.by!==p)duo(f.by,p).p++
   const g=flight={by:p,name:p.name,x:d*20,z:w*(.95-random()*.75)+(random()+random()-1)*clamp(1.75+(11-fin)*.11+(near<.85?.45:0),.7,2.6),speed:11.5+random()*3.500,age:0,kind:'shot',to:null,loft:.05}
   aim(g);g.rise=Math.pow(random(),3)*1.7+(random()<.07?1.7:0);g.touched=true;owner=null
   p.heading=Math.atan2(g.vx,g.vz)-w*d*.5;p.foot=Math.sign((ball.x-p.x)*Math.cos(p.heading)-(ball.z-p.z)*Math.sin(p.heading))||1;p.prep=0;p.kick=.28;p.power=.55;p.run=null;p.next=0
   mode='파포스트 마무리';out(p,'발만 툭 갖다 댑니다!','shot');return true
 }
 function continueCut(p,pressure){
   const c=play,x=forward(p),r=c.runner
   if(c.stage!=='drive'||p!==c.passer){clearPlay();return false}
   // The man at the far post is waiting and the way across is open: no need to go all the way.
   if(x>8.5&&clock-c.start>.35){const m=postMan(p);if(m&&random()<(x>14?.34:.16)+(skill(p,'vision')-11)*.01+bond(p,m.q,'post')){postBall(p,m);return true}}
   const deepEnough=x>15.4||pressure<1.2&&x>13.2||clock-c.start>3.1&&x>12.5
   if(!deepEnough){
     // Someone has got across in front of him: think again.
     if(sidePlayers(1-p.s).some(q=>q.beat<=0&&-forward(q)-x>.35&&dist(q,p)<1.25)){clearPlay();return false}
     decision=held+.08;return true}
   // Aim at where the late man will be, always behind the ball and in front of goal.
   // A step to either side is often enough to open the angle, and he can run onto it.
   const m=meetPoint(p,r);let end=null,view=null
   for(const ox of [0,-1.3,1])for(const oz of [0,1.2,-1.2,2.3,-2.3]){
     const e={x:p.d*clamp(p.d*m.x+ox,10,Math.min(14.8,x-1.6)),z:clamp(m.z+oz,-3.8,3.8)};if(dist(r,e)>4)continue
     const v=readLane(p,e);v.worth=v.score-.16*hyp(ox,oz)-.1*Math.abs(e.z);if(!view||v.worth>view.worth){view=v;end=e}
   }
   if(view&&view.margin>-.13&&view.space>.8){
     c.stage='cut';c.until=clock+1.6;c.runX=p.d*end.x;c.runZ=end.z;stats[p.s].cuts++;link(p,r,end,'컷백');r.pulled=clock+1.9;r.next=0;return true
   }
   if(forward(c.far)>12.5&&readLane(p,c.far).margin>-.28&&random()<.5){c.stage='cross';c.until=clock+1.6;link(p,c.far,leadPoint(c.far,.3),'반대편 포스트로 낮게 연결');return true}
   if(x<17.8&&clock-c.start<4.4){decision=held+.1;return true}
   clearPlay();return false
 }
 function receivePlay(p,why){
   if(!play)return
   const c=play
   if(why!=='pass'||p.s!==c.s){clearPlay();return}
   if(c.kind==='cut'&&c.stage==='cut'&&p===c.runner){stats[p.s].cutLinks++;clearPlay();mode='컷백 · 논스톱';decision=.07;return}
   if(c.stage==='feed'&&p===c.receiver){
     c.stage='hold'
     p.back=c.kind==='pivot'
     decision=p.back?.3:.48
     mode=p.back?'피보 · 등지기':'파라 · 라인 침투'
     if(p.back){
       // The man who gave it is already running and the way to him is open: first time. Otherwise he stops it under the sole and looks.
       const r=c.runner,path=readLane(p,leadPoint(r,.25)),on=r.vx*p.d>1.8&&path.margin>-.1&&path.space>.8
       if(on&&random()<(pattern(p.s)==='pivot'?.52:.29)+({link:.3,false:.15}[pivotAs(p)]||0)+.2*likes(p,'quick')+(skill(p,'touch')-11)*.03+.12*(p.info.feel?.[r.name]||0)+bond(p,r,'two'))decision=.07
       else if(random()<.6+.04*(skill(p,'touch')-11))sole(p,'stop',.75)
     }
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
   if(c.kind==='cut')return continueCut(p,pressure)
   if(c.kind==='pivot'&&c.stage==='hold')return holdUp(p)
   if(c.stage==='hold'){
     const r=c.runner,d=p.d
     const progressed=(r.x-p.x)*d
     const aligned=progressed>.85&&Math.abs(r.z-p.z)<3.2
     if(!aligned&&held<1.7&&pressure>.8){decision=held+.14;return true}
     const end={x:d*Math.min(18.25,forward(r)+2.55),z:clamp(.5*(r.z+c.runZ),-8.9,8.9)}
     const laneInfo=readLane(p,end)
     if(aligned&&dist(p,end)>1.7&&laneInfo.margin>-.3&&laneInfo.space>.6){
       c.stage='return';c.until=clock+1.8
       link(p,r,end,'파라 · 라인 패스');return true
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
   if(c.kind==='cut'){
     if(p===owner||p===c.passer)return p===owner?null:to(clamp(forward(p)-1.5,8,16),w*5)
     if(p===c.cover)return to(clamp(bx-9,-6,6.5),-w*1.2)
     if(p===c.far)return hyp(18.3-forward(p),-w*2.15-p.z)<1?[18.3,-w*2.15,JOG]:[18.3,-w*2.15,top(p)]
     if(p===c.support)return [Math.min(17.7,Math.max(bx+1.2,12.5)),w*1.35,top(p)]
     // Hold the run on the edge until the ball is nearly at the byline.
     if(bx>13)return [c.runX,c.runZ,top(p)]
     {const hx=clamp(bx-2.6,1.5,9.4),behind=hx-forward(p);return [hx,w*1.4,behind>1.6?top(p):behind>.5?RUN+.6:JOG]}
   }
   if(p===c.cover)return to(clamp(bx-7,-13,4),ball.z*.32)
   if(p===c.far)return bx>4||c.stage==='finish'?[clamp(bx+9,6,17.7),-w*1.95,top(p)]:to(clamp(bx+6,-4,17),-w*5.7)
   if(p===c.runner&&p!==owner){
     if(c.kind==='para'&&clock-c.start<.17)return [forward(p)+1,p.z*.7,6.8]
     if(c.kind==='para'&&Math.abs(p.z-c.runZ)>2.3)return [Math.min(c.runX,forward(p)+3.4),c.runZ,7.5]
     return [c.runX,c.runZ,7.5]
   }
   // The third man: he sets off a moment later, on the other side of the pivot.
   if(c.trail&&p===c.support&&p!==c.runner&&/feed|hold/.test(c.stage)&&clock-c.start>.35)return [clamp(c.startX+4,3,17.4),-(Math.sign(c.runZ)||1)*4.6,top(p)]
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
   if(opening||play||swap||p.back||alreadyTried&&clock>p.solo||held<.22||clock<nextTrick||clock<p.trickAt||forward(p)<-10||forward(p)>16||p.info.energy<17)return
   const rivals=sidePlayers(1-p.s),q=nearest(rivals,p)
   const gap=dist(p,q),ahead=(q.x-p.x)*p.d
   if(gap>3.25||gap<.96||ahead<.35||q.beat>0)return
   alreadyTried=true
   const {ca,energy}=p.info,f=p.info.f+lift(p)+echo(p,'finish'),pass=p.info.p+lift(p)+echo(p,'pass')
   const willingness=clock<p.solo?.92:(.24+.12*asked(p,'free','solo')+(duty(p,'solo')>0?.42:duty(p,'solo')<0?-.34:0)+.15*likes(p,'solo')+(skill(p,'dribble')-11)*.045+(energy-70)*.002)*(1+urge(p,'solo')-urge(p,'calm'))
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
       q.vz-=side*1.1;{const u=hyp(q.vx,q.vz);if(u>5.9){q.vx*=5.9/u;q.vz*=5.9/u}}q.beat=.55;trick.won=true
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
       const carry=carryLoad(p)
       p.solo=clock+1.5-.95*carry;p.next=0;resetTrick();decision=held+.75-.4*carry;return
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
 // f.back: he let such a ball run off his own foot, and it is still a ball played back to him.
 const kickedBack=(p,f)=>!!f&&p.i<0&&(f.back&&f.by===p||f.by.s===p.s&&f.by!==p&&(!f.second||f.played)&&!f.head&&f.kind!=='shot')
 let sideIn=null
 function take(p,why){
 restartMark=null;sideIn=null
 resetTrick();alreadyTried=false;p.run=null;p.next=0
 p.kick=p.prep=0
 if(attack!==p.s||why==='start'){turn=clock;chain=0;assist=null;react()}
 // Hands only inside his own area, six metres out. Beyond that he plays it like everyone else.
 // And never what a team-mate has kicked to him: that he may only play with his feet. A header, or a ball that came off somebody, he can pick up.
 const feet=keeps(p)&&kickedBack(p,flight)
 if(keeps(p)&&forward(p)<-13.9&&!feet){
   if(why!=='restart')goalKick=null
   clearPlay()
   // Hand control is exclusive. Drop the incoming flight before any further collisions.
   owner=p;soles();p.hands=true;flight=null;attack=p.s;held=0;assist=null;chain=0;sync()
   p.dive=p.kick=p.vx=p.vz=0
   stats[p.s].claims++
   decision=tactic(p.s)===2?1.05:1.4
   mode='GK 확보'
   carry(p)
   if(why==='restart')out(p,'상대가 물러날 때까지 기다립니다','hold')
   else{out(p,why==='save'?'슈팅을 품에 안습니다':'공을 안전하게 확보합니다','catch')}
   return
 }
 // The ball is with somebody on the floor: the goal kick is over, whoever took it.
 goalKick=null;if(feet)p.hands=false
 if(why==='steal'){const loser=owner&&owner.s!==p.s&&owner.i>=0?owner:null;p.safe=clock+.75;if(loser)loser.beat=Math.max(loser.beat,.5);stats[p.s].steals++;mark(p,.2);if(p.info)p.info.won=(p.info.won||0)+1;if(owner&&owner.s!==p.s)mark(owner,-.2);else if(flight?.kind==='pass')mark(flight.by,-.14);out(p,random()<.5?'가로채기! 곧바로 역습합니다':'볼 탈취, 전방으로 전환','turn')}
 if(why==='second')out(p,'세컨드 볼을 따냅니다')
 if(why==='pass'&&p===flight?.to&&!play){
   // A poor first touch runs away from the receiver.
   const near=Math.min(...sidePlayers(1-p.s).map(q=>dist(p,q)))
   if(random()<clamp((15-skill(p,'touch'))*.014,.004,.15)*(near<1.8?1.5:.8)){
     const a=Math.atan2(flight.vx,flight.vz)+(random()-.5)*1.6
     kick(p,p.x+Math.sin(a)*2,p.z+Math.cos(a)*2,3.6,'loose');if(feet)flight.back=true;attack=p.s;mode='트래핑 실수';mark(p,-.18);return
   }
 }
 if(why==='pass'){stats[p.s].hits++;if(flight?.by.s===p.s)mark(flight.by,.045);chain++;assist=flight.name;if(chain%3===0)out(p,chain+'회 연속 패스 · 빈틈을 찾습니다')}
 const by=why==='pass'?flight?.by:null
 // Given, and got back on the run: a one-two.
 if(by&&by!==p&&by.s===p.s&&by.i>=0&&p.i>=0){
   const d=duo(by,p);d.p++
   if(gave&&gave.by===p&&gave.to===by&&clock-gave.at<3.4&&forward(p)-gave.x>2.2){d.o++;stats[p.s].oneTwos++;linked={s:p.s,kind:'two',a:by.name,b:p.name,at:clock}}
   gave={by,to:p,at:clock,x:flight.from}
 }else if(why!=='pass')gave=null
 owner=p;attack=p.s;carryStart=forward(p);held=0;p.solo=0;flight=null;soles();sync()
 p.round=null;p.through=-9
 decision=why==='steal'&&20+forward(group[1-p.s][0])>7?.26+random()*.2:why==='pass'&&group[p.s][0].out&&!through(p)?.3+random()*.4:why==='start'?.55:through(p)?.24:why==='steal'?.38+random()*.4:(.55+random()*.75)*(why==='pass'?1-.5*likes(p,'quick'):1)
 if(why==='pass'||why==='second')decision*=1-.27*hurryOf(p)
 if(duty(p,'solo')<0)decision*=.6
 mode=why==='steal'?'역습':why==='start'?'킥오프':'빌드업'
 if(feet){decision=.3+random()*.3;p.safe=clock+.35;p.dive=0;stats[p.s].footed++;mode='GK 발 컨트롤';out(p,'백패스라 손을 못 씁니다. 발로 받습니다','pattern')}
 if(by&&!play&&!free)pinned(p,by)
 receivePlay(p,why)
 if(why==='steal')counter(p)
 if(why==='pass'&&!play&&p.i>=0&&!free){
   const near=Math.min(9,...men(1-p.s).map(q=>dist(p,q)))
   // Nobody has come with the false pivot: he turns and drives at them himself.
   if(pivotAs(p)==='false'&&near>2.3&&forward(p)>-6)p.solo=clock+1.1
   // Time on the ball: he puts his foot on it and looks up.
   else if(near>1.9&&hyp(p.vx,p.vz)<2.7&&decision>.42&&random()<.12+.03*(skill(p,'touch')-11)-.16*told(p.s,'tempo')+(tactic(p.s)===3?.12:0)-.15*likes(p,'quick'))sole(p,'stop',Math.min(1,decision))
 }
 }
 function kickoff(s){
 finishRollingSubs();verdict=null;nextTrick=0;goalKick=null
 clearPlay();ready=clock+.9
 all.forEach(p=>{
 p.slide=null;p.slideT=p.fallT=0;if(p.off){if(!p.gone){p.off.t=99;p.z=13;walkOff(p)}return}
 const i=p.i
 p.x=p.d*[-18.65,-12,-12,-6,-6,p.s===s?-.52:-3.4][i+1]
 p.z=[0,-5,5,-6,6,0][i+1];p.heading=p.d*Math.PI/2;p.vx=p.vz=p.ax=p.az=p.kick=p.prep=p.beat=p.dive=0
 p.goal=p.run=null;p.next=0;p.spot=i;p.still=true;p.restartExit=false
 })
 if(scene?.hurry)scene.p.hands=false
 scene=null;free=false;marks[0]=marks[1]=null
 delay=0;restart=null;hold=null;{const p=group[s][5].off?men(s).at(-1):group[s][5];if(p.i<4){p.x=-.52*p.d;p.z=0}take(p,'start');placeRestart(p,{x:0,z:0},'kickoff')};free=opening=true
 }
 function stop(time,fn,label){clearPlay();resetTrick();restartMark=null;delay=time;restart=fn;owner=null;flight=null;mode=label}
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
 // A stationary restart has a fixed world-space ball position. Move the taker, not the ball.
 function placeRestart(p,at,kind){
   const yaw=kind==='kickoff'?-p.d*Math.PI/2:kind==='corner'?Math.atan2(p.d*12-at.x,-at.z):kind==='kickin'?Math.atan2(p.d*3,-at.z):Math.atan2(p.d*20-at.x,-at.z)
   const side=p.foot||1,offset=.14*side
   restartMark={p,x:at.x,z:at.z,kind,yaw,sx:at.x-.51*Math.sin(yaw)-offset*Math.cos(yaw),sz:at.z-.51*Math.cos(yaw)+offset*Math.sin(yaw),ready:false}
   Object.assign(ball,{x:at.x,z:at.z,y:GROUND})
   p.slide=null;p.slideT=p.fallT=p.leap=p.dive=p.kick=p.prep=p.sweep=p.lean=0;p.back=p.hands=false;p.sole=null;p.move='';p.goal=p.run=null;p.next=0
 }
 function approachRestart(p,m){
   // The taking foot may stand just off the playing surface at a corner or kick-in.
   const gap=hyp(m.sx-p.x,m.sz-p.z)
   if(gap>.12){stride(p,m.sx,m.sz,Math.min(3.4,Math.max(.7,gap*3)));m.ready=false;return}
   p.x=m.sx;p.z=m.sz;p.vx=p.vz=p.ax=p.az=0;face(p,m.yaw);m.ready=true
 }
 function kick(p,x,z,speed,kind,to=null,loft=.2){
   const fixed=restartMark?.p===p?restartMark:null
   // Nobody aims at his own feet: keep the target clear of the standing leg.
   if(kind!=='loose'){const start=fixed||p,gx=x-start.x,gz=z-start.z,g=hyp(gx,gz)||.01;if(g<2.2){x=start.x+gx/g*2.2;z=start.z+gz/g*2.2}}
   if(p.sole)lift1(p);sideIn=null;restartMark=null
   if(fixed)Object.assign(ball,{x:fixed.x,z:fixed.z,y:GROUND})
   const f=flight={by:p,name:p.name,x,z,speed,age:0,kind,to,loft,from:p.x*p.d}
   aim(f)
   if(kind==='loose'||p.hands){
     if(p.hands&&kind==='pass'){
       p.hands=false;p.thrown=true
       p.heading=Math.atan2(f.vx,f.vz);p.kick=.28
     }
     owner=null;return
   }
   if(fixed){
     const yaw=Math.atan2(x-fixed.x,z-fixed.z),side=Math.sign((fixed.x-p.x)*Math.cos(yaw)-(fixed.z-p.z)*Math.sin(yaw))||p.foot||1,offset=.14*side
     const tx=fixed.x-.51*Math.sin(yaw)-offset*Math.cos(yaw),tz=fixed.z-.51*Math.cos(yaw)+offset*Math.sin(yaw),turn=wrap(yaw-p.heading)
     f.fixedSpot={x:fixed.x,z:fixed.z,kind:fixed.kind}
     // Let the body settle into the contact pose without rolling the ball.
     const time=Math.max((kind==='shot'?.24:.16)+Math.abs(turn)/12,hyp(tx-p.x,tz-p.z)/2.5)
     f.wind={fixed:f.fixedSpot,x:p.x,z:p.z,tx,tz,start:p.heading,turn,ticks:Math.max(1,Math.ceil(time/dt)),step:0}
     p.foot=side;p.prep=.001;p.kick=0;p.power=kind==='shot'?1:.62
     free=false
     if(kind==='pass'&&!play)passAndMove(p,to)
     return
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
   if(w.fixed){
     const u=t*t*(3-2*t)
     p.x=w.x+(w.tx-w.x)*u;p.z=w.z+(w.tz-w.z)*u;p.heading=w.start+w.turn*u;p.prep=t
     p.vx=p.vz=p.ax=p.az=0
     Object.assign(ball,{x:w.fixed.x,z:w.fixed.z,y:GROUND})
     if(w.step<w.ticks)return
     aim(f);p.heading=Math.atan2(f.vx,f.vz);p.kick=.28;p.prep=0
     p.restartExit=Math.abs(p.x)>19.42||Math.abs(p.z)>9.75;p.still=false
     f.wind=null;owner=null;return
   }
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
   const opp=men(1-p.s),style=tactic(p.s),keep=told(p.s,'keeper')
   let best=null
   for(const q of men(p.s)){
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
       -Math.abs(len-(keep?keep>0?18:7:style===2||pattern(p.s)==='direct'?17:9))*(keep?.42:.28)-(high?1:0)-(goalKick&&high&&!(keep>0)?1.6:0)+random()*.55
     if(!best||score>best.score)best={q,x,z,high,score,open}
   }
   if(!best){const q=men(p.s).at(-1);best={q,x:p.d*3,z:0,open:0,high:true}}
   if(best.open<(goalKick?2.6:1.8)&&held<(goalKick?8:2.3)){decision=held+.24;return}
   goalKick=null
   const {q,x,z,high}=best
   stats[p.s].passes++;stats[p.s].throws++
   const scatter=high?.85:.36
   kick(p,x+(random()-0.5)*scatter,z+(random()-0.5)*scatter,high?14.5:12,'pass',q,high?1.75:0)
   flight.delivery=high?'throw':'roll'
   mode=high?'GK 롱 스로':'GK 짧은 배급'
   out(p,'→ '+q.name+(high?' · 머리 위로 길게 던집니다':' · 옆으로 굴려 줍니다'),'distribution')
 }
 // Progress is measured toward goal. Lateral shielding never counts as a long carry.
 function carryLoad(p){
   if(p!==owner||p.i<0||free||p.back||carryStart>=0)return 0
   return clamp((forward(p)-carryStart-4)/7,0,1)
 }
 // A dribbler backs himself when there is grass ahead or a single man to beat.
 function goAlone(p,pressure,t){
   if(free||p.i<0||p.info.energy<20)return false
   const load=carryLoad(p)
   if(load>0){
     const outlet=men(p.s).some(q=>q!==p&&q.i>=0&&!q.off&&dist(p,q)>2&&dist(p,q)<12&&forward(q)>forward(p)-1.5&&
       sidePlayers(1-p.s).every(o=>dist(o,q)>1.7&&lane(p,q,o)>.95))
     const flair=clamp(.055*(skill(p,'dribble')-11)+.22*duty(p,'solo')+.12*likes(p,'solo'),-.25,.48)
     if(outlet&&random()<load*(pressure<2.7?.92:.65)*(1-flair)){p.solo=0;return false}
   }
   if(load>.35&&pressure<2.6&&random()<load*.68)return false
   if(clock<p.solo){decision=held+.22;return true}
   const x=forward(p),foes=sidePlayers(1-p.s),room=9.8-Math.abs(p.z)
   if(x<-13||x>16||held>4.2+skill(p,'dribble')*.12)return false
   const front=foes.filter(q=>{const a=forward(q)*-1-x;return a>-.4&&a<8&&Math.abs(q.z-p.z)<3.2+a*.25})
   const taste=(skill(p,'dribble')-p.info.p-lift(p))*.022+(skill(p,'dribble')-11)*.04+(skill(p,'speed')-11)*.018
   const chance=.13+taste+(front.length===0?.42:front.length===1?.16:front.length===2?-.02:-.12)+(x>3?.06:0)+(t===2?.08:t===3?(x<4?duty(p,'solo')>0?0:-.14:.06):0)-(pressure<1.1?.05:0)-(room<1.4?.06:0)-(x<-7?.12:0)+(pattern(p.s)==='wing'&&Math.abs(p.z)>3.8&&x>-6&&duty(p,'solo')>=0?.24:0)+.1*asked(p,'free','solo')+(duty(p,'solo')>0?.3:duty(p,'solo')<0?-.36:0)+.13*likes(p,'solo')
   if(random()>clamp(chance*(1-.53*load),.02,.86))return false
   p.solo=clock+1.1+random()*.7+skill(p,'dribble')*.03;p.next=0;alreadyTried=false
   decision=held+.42;mode=front.length?'1대1 승부':'전진 드리블'
   if(front.length===1)out(p,'직접 몰고 들어갑니다','carry')
   return true
 }
 // Kick-ins near their goal and corners, as told: to the far post, back for a first-time shot, or short.
 const deep=v=>v?.kind==='restart'&&v.x*v.p.d>10.5
 const rehearsed=s=>orders(s)?.set||0
 function setRoles(who){
   const w=Math.sign(who.z||1),l=sidePlayers(who.s).filter(q=>q!==who&&q.i>=0).sort((a,b)=>skill(b,'movement')+b.info.f-skill(a,'movement')-a.info.f)
   return rehearsed(who.s)==='far'?[[l[0],17.5,-w*1.9],[l[1],11.4,-w*.6]]:rehearsed(who.s)==='cut'?[[l[0],10.6,w*.4],[l[1],16.8,-w*1.6]]:[[l[0],Math.min(16.5,forward(who)-3.4),w*6.6]]
 }
 function setPiece(p){
   const how=rehearsed(p.s);if(!how||!p.call||clock-p.call.at>4)return false
   const [q]=p.call.men[0],call=p.call;p.call=null;if(!q||q===p||random()>.86)return false
   const at=how==='far'?{x:p.d*17.6,z:-Math.sign(p.z)*1.7}:meetPoint(p,q),view=readLane(p,at)
   if(how!=='far'&&view.margin<-.35)return false
   const off=spread(p,dist(p,at),2);stats[p.s].passes++
   kick(p,at.x+off(),at.z+off(),how==='far'?13.2:passSpeed(dist(p,at))*off.pace,'pass',q,how==='far'?1.35:.1);flight.want={x:at.x,z:at.z}
   q.cut=how==='short'?-9:clock+2.4;mode=how==='far'?'먼 쪽 골대로':how==='cut'?'뒤로 빼주기':'짧은 연결'
   out(p,'→ '+q.name+' · 약속된 세트피스, '+mode,'pattern');return true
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
 function through(p,but=null){
   if(!but&&free||p.i<0||p.back)return false
   const x=forward(p),run=20-x
   if(x<1||x>18.4)return false
   const load=carryLoad(p)
   return sidePlayers(1-p.s).every(q=>{
     const a=-forward(q)-x
     if(q===but||q.beat>0||a<-.6-load*.85)return true
     // Shoulder to shoulder is a duel, not a clear run.
     if(a<.35)return Math.abs(q.z-p.z)>1.5+.42*load
     // Could he step across before the carrier gets there?
     return Math.abs(q.z-p.z*(1-a/run))>Math.max(1.7,a*.92)
   })
 }
 // One on one with the keeper. Carry it in close, then slot it, go round him or square it.
 function oneOnOne(p,pressure){
   const d=p.d,s=p.s,k=group[1-s][0],x=forward(p),r=hyp(20-x,p.z),out_=20+forward(k),gk=dist(p,k),fin=p.info.f+lift(p)+echo(p,'finish')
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
     // Sometimes all he gets is the man.
     if(inBox(x,p.z)&&gk<2.6&&random()<.12){foul(k,p,'keeper');return}
     if(random()<clamp(.6+(skill(p,'dribble')-11)*.03,.3,.85)){k.beat=1;k.dive=-side}
     decision=held+.06;out(p,'골키퍼까지 제치려 합니다','skill');return
   }
   finish(p,r,pressure,.55,r<4.5?'침착하게 밀어 넣습니다':'구석을 노립니다!')
 }
 // Everything about a shot except the decision to take it. care below 1 is a player with time to pick his spot.
 function finish(p,r,pressure,care,text,empty=false){
   const {s,d,info}=p,fin=info.f+lift(p)+echo(p,'finish'),clear=Math.min(...sidePlayers(1-s).map(q=>lane(p,{x:d*20,z:0},q)))
   const one=care<1,early=p.pulled>clock,set=group[s][0].out&&!one&&pressure>1.3?.58:1,chance=empty?clamp(.98-.022*r,.2,.95):one?clamp(.57-.03*r+.026*(fin-11)-(pressure<1.1?.12:0)+(care<.4?.3:0),.15,.92):clamp(.53-.031*r-.016*Math.abs(p.z)+.024*(fin-11)-(clear<.6?.13:0)-(pressure<1.3?.07:0)+(early?.12:0),.025,.6)
   stats[s].shots++;stats[s].xg+=chance;if(one)stats[s].oneOnOnes++
   const aim=group[1-s][0].z>0?-1:1;
   // Bodies between him and the goal spoil the shot. An open pitch makes it easier.
   const wall=empty||one?2:sidePlayers(1-s).filter(q=>q.i>=0&&-forward(q)>forward(p)+.2&&Math.abs(q.z)<Math.abs(p.z)+4).length
   const error=clamp(1+.2*(wall-2),.7,1.7)*(random()+random()-1)*(1.05+r*.15+(pressure<1.5?.35:0)+(11-fin)*.15+(100-info.energy)*.01)*care*set*(early?.7:1)*(1+.14*likes(p,'hard'))
   const z=empty?(random()+random()-1)*(.25+r*.115)*(1+(11-fin)*.04):(random()<(one?.86:.77)?aim:-aim)*(care<.4?.5:one?1.3:1.24)+error
   kick(p,d*20,z,(empty?15+r*.2:one?15.5:16)+random()*(one?4:empty?3:6)+(empty?0:clamp((skill(p,'power')-11)*.24,-2,2.4)+1.1*likes(p,'hard')),'shot',null,.09+random()*(one?.2:.34))
   flight.one=one
   // Somebody may throw himself in the way while the leg goes back.
   if(!empty&&r<13){const q=sidePlayers(1-s).filter(q=>q.i>=0&&q.beat<=0&&!q.slide&&dist(q,p)>.7&&dist(q,p)<2.3).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(q&&random()<.3*slideCaution(q,p)*(q.info.card===1?.4:1)*(1+.35*tackling(q)+.3*likes(q,'bite')))lunge(q,p,'last')}
   flight.rise=Math.pow(random(),2.45)*(1.87+.055*r+(pressure<1.3?.44:0)-.04*(fin-11))*(empty?.35:one?.72:1)+(early&&random()<.09?1.5:0);flight.empty=empty
   mode='슈팅';out(p,text,'shot')
 }
 // Turns the size of a bond into the scale these choices are weighed on: at its largest a good option is taken about five times more in a hundred.
 const PULL={two:13,feed:17,build:31}
 function choose(p){
 if(opening&&openMatch(p))return
 opening=false
 if(hold&&free&&hold.p===p){if(hold.foul!=='fk'){spotKick(p,hold);return}if(freeKick(p,hold))return}
 if(free&&p.call&&setPiece(p))return
 if(free&&p.i>=0&&forward(p)>11&&Math.abs(p.z)>8.8&&crossFor(p))return
 const {s,d,info}=p,t=tactic(s),opp=men(1-s),dx=20-d*p.x,r=Math.hypot(dx,p.z),nerve=asked(p,'finish','shot')+1.2*duty(p,'shot')+likes(p,'shot'),lane3=told(s,'side'),ord=orders(s)
 const pressure=Math.min(...opp.map(q=>dist(p,q))),goal={x:d*20,z:0}
 // Their keeper is up the pitch: anyone with a clear line has a go, however far out.
 const home=20+forward(group[1-s][0])
 if(p.i>=0&&!free&&home>4.4&&dx>1&&r<37){
   const line=Math.min(...group[1-s].filter(available).map(q=>lane(p,goal,q)))
   if(line>.62&&random()<clamp(1.2-r*.018,.45,1)){finish(p,r,pressure,1,r>14?'빈 골대를 보고 길게 찹니다!':'빈 골대로 밀어 넣습니다!',true);return}
 }
 // On the break, release a better placed runner before committing to the keeper.
 if(!play&&!trick&&!swap&&!p.round&&r>8&&carryLoad(p)>.22&&held>1.05){
   const options=men(s).filter(q=>q!==p&&forward(q)>forward(p)+.8&&dist(q,p)<13&&
     Math.abs(q.z-p.z)>1.6&&opp.every(o=>dist(q,o)>1.65&&lane(p,q,o)>1.05))
   const q=options.sort((a,b)=>dist(a,goal)-dist(b,goal))[0]
   if(q&&dist(q,goal)<r-.8){
     const end=meetPoint(p,q),load=carryLoad(p)
     if(opp.every(o=>lane(p,end,o)>.92)&&random()<clamp(.36+.42*load+.05*(skill(p,'vision')-11)-.18*duty(p,'solo'),.15,.92)){
       const gap=dist(p,end),off=spread(p,gap,pressure)
       stats[s].passes++;kick(p,end.x+off(),end.z+off(),passSpeed(gap)*off.pace,'pass',q,.1);flight.want=end
       mode='역습 연계';out(p,'→ '+q.name+' · 수비를 끌고 옆으로 내줍니다','pass');return
     }
   }
 }
 // 슛 자주: a look at goal is enough.
 if(duty(p,'shot')>0&&!free&&p.i>=0&&dx>1&&r<14.5&&Math.abs(p.z)<8&&random()<clamp(1.12-r*.058,.22,.85)&&Math.min(...opp.map(q=>lane(p,goal,q)))>.17){finish(p,r,pressure,1,r>9?'중거리 슛!':'망설이지 않고 때립니다!');return}
 // No sight of it yet, but near enough: a few steps with the ball to find one, before he thinks of a pass.
 if(duty(p,'shot')>0&&!free&&!p.back&&p.i>=0&&dx>2&&r<20&&held<1.9&&pressure>1.15&&!group[s][0].out){p.solo=clock+.35;p.next=0;decision=held+.16;mode='슛 각을 찾습니다';return}
 if(!play||play.kind==='cut'){const m=clock>postAt[s]?postMan(p):null,over=m&&random()<(pattern(s)==='wing'?.75:.55)+(skill(p,'vision')-11)*.02+bond(p,m.q,'post');if(m&&able(p,m.q,'post'))note(s,'post',over);if(over){postBall(p,m);return}
   // Someone is on his way to the far post: hold it for a moment, if there is time.
   const x=forward(p),w=Math.sign(p.z);if(!m&&!play&&!free&&p.i>=0&&x>5.5&&x<16.5&&Math.abs(p.z)>3.4&&pressure>1.2&&held<2.7&&sidePlayers(s).some(q=>q!==p&&q.post>clock&&forward(q)>x-2.5)){decision=held+.1;mode='반대편을 봅니다';return}}
 if(play?.kind==='cut'){if(continuePlay(p,pressure))return}
 else if(beginCut(p,pressure))return
 // Pulled back to him on the run: hit it first time.
 if(p.pulled>clock&&!free&&p.i>=0&&r<(duty(p,'shot')<0?7:11.5)&&dx>1&&held<.5&&Math.min(...opp.map(q=>lane(p,goal,q)))>.22){finish(p,r,pressure,1,'논스톱으로 때립니다!');return}
 if(through(p)||p.round){oneOnOne(p,pressure);return}
 const afterTurn=play?.stage==='turn'
 if(continuePlay(p,pressure))return
 const clear=Math.min(...opp.map(q=>lane(p,goal,q)))
 // From distance a shot needs a reason: a clean sight of goal, a good long shot, or nobody near.
 const range=skill(p,'long'),eager=r<7?1:clamp(.86-(r-7)*.088+(range-11)*.04+(pressure>2.4?.08:-.05)+(t===3?(r<12?.16:duty(p,'shot')>0?0:-.05):t===2?.04:0)+(group[s][0].out?(r<13&&pressure>1?.9:-.25):0)-Math.abs(p.z)*.02+(r>7?.13*nerve:0)+(duty(p,'shot')>0?.24:duty(p,'shot')<0&&r>4.5?-.42:0)+(r>9?.2*likes(p,'long'):0)+(p.cut>clock?.75:0),.015,.95)*(1+urge(p,'shot'))
 // Straight in from a kick-in does not count: the ball goes to a team-mate, never at goal.
 if(p.i>=0&&!(free&&sideIn===p)&&dx>1&&r<17&&(clear>(duty(p,'shot')>0?.16:.3)||r<4)&&(afterTurn&&r<13.5&&duty(p,'shot')>=0&&random()<.9*(1+urge(p,'shot'))||random()<eager)){finish(p,r,pressure,1,r>10?'중거리 슛!':held<.55?'논스톱 슛!':'골문을 노립니다!');return}
 if(beginSwap(p,pressure))return
 // The keeper with the ball at his feet and somebody coming: long and away.
 if(keeps(p)&&pressure<2.6){const q=men(s).reduce((a,b)=>forward(a)>forward(b)?a:b),end=leadPoint(q,.6);stats[s].passes++;kick(p,end.x+(random()-.5)*2.4,end.z+(random()-.5)*2.4,14,'pass',q,1.6);flight.want=end;mode='GK 롱킥';out(p,'→ '+q.name+' · 발로 길게 걷어 냅니다','distribution');return}
 const six=group[s][0].out,extra=six&&(chain<7||p.i<0)
 if(!extra&&!afterTurn&&goAlone(p,pressure,t))return
 if(!free&&!extra&&!afterTurn&&beginPlay(p))return
 // Patient at the back, direct in the last third.
 const calm=t===3&&d*p.x<4
 let best=-100,target;const could=[]
 // His own passing: bold looks for the ball that breaks a line, careful for the feet that are surely free. Neither waits for what suits the side.
 const bold=duty(p,'pass'),plan=pattern(s),long=plan==='direct'&&bold>=0
 for(const q of group[s]){
 if(q===p||!available(q)||keeps(q))continue
 let gap=dist(p,q),open=Math.min(...opp.map(o=>dist(o,q))),space=Math.min(...opp.map(o=>lane(p,q,o)))
 const gain=(q.x-p.x)*d
 const act=gave&&gave.by===q&&gave.to===p&&q.run&&gain>0?'two':q.run&&gain>0?'feed':pressure<2.2&&forward(p)<3?'build':''
 if(act&&space>.85&&!extra&&able(p,q,act))could.push([act,q])
 let value=(lane3?lane3==='mid'?(Math.abs(q.z)<3.6?1.2:-.3):1.9*clamp(-q.z*d*(lane3==='left'?1:-1)/3.6,-.7,1):0)+.64*(1-.2*bold)*readLane(p,meetPoint(p,q)).score*(.7+.03*skill(p,'vision'))+gain*((t===2?.55:calm&&bold<=0?.44:t===3?.74:.64)+(long?.1:0)+.2*likes(p,'killer')+(gain>0?.26:.1)*bold)+(gap>9?2.4*likes(p,'wide'):0)+Math.min(open,5)*.8+Math.min(space,3)*(1.6-.35*bold)-gap*((t===3?.21:.16)-(long?.07:0)-.05*bold)+(plan==='wing'&&Math.abs(q.z)>4.6&&gain>-3?1.5:0)+(q.info.f+lift(q)-10)*.12+(forward(q)>14&&Math.abs(q.z)<3.4&&open>1?1.5:0)+(q.run&&clock>q.run.check&&gain>0?1.7+1.1*bold:0)+(p.info.feel?.[q.name]||0)+(p.info.chem&&space>.85?(PULL[act]||0)*bond(p,q,act):0)+random()*clamp(5.2-skill(p,'vision')*.24,.5,4.4)-(gap<2?5:0)-(space<.85?5:0)
 // Six against five is patience: the safe ball to the free man, until someone is free in front of goal.
 if(extra){const view=readLane(p,meetPoint(p,q));value=view.score*1.25+Math.min(open,5)*.9+Math.min(space,3)*1.4+clamp(gain,-8,8)*(.35+Math.min(chain,8)*.08)-gap*.1+(forward(q)>8.5&&Math.abs(q.z)<6.5&&open>1.7&&view.margin>-.05?6.5:0)-(view.margin<-.2?1.4:0)-(gap<2.4?4:0)-(space<.95?5:0)+random()*1.2}
 if(value>best){best=value;target=q}
 }
 if(p.i>=0&&!free&&held<2.7&&pressure>1.6&&(!extra||best<3.4&&held<1.4)&&dx>3&&random()<(calm&&duty(p,'solo')<=0?.3:best<3?.8:.44)*(1+.45*duty(p,'solo'))*(1-.8*carryLoad(p))){
 decision=held+.38;mode=pressure>4?'전진 드리블':'볼 운반';return
 }
 for(const [act,q] of could)note(s,act,q===target)
 // Into the path of a man whose runs he knows.
 const q=target,gap=dist(p,q),off=spread(p,gap,pressure),end=meetPoint(p,q),sure=q.run?1-bond(p,q,'feed'):1
 stats[s].passes++;kick(p,end.x+off()*sure,end.z+off()*sure,passSpeed(gap)*off.pace,'pass',q,gap>(long?10:14)&&random()<(long?.5:.36)?1.62:.18)
 flight.want=end
 mode=Math.abs(q.z-p.z)>9?'측면 전환':(q.x-p.x)*d>7?'전진 패스':'연계'
 if(chain===0||mode==='측면 전환'||mode==='전진 패스')out(p,'→ '+q.name+' · '+mode)
 }
 // ---------------------------------------------------------------- movement
 // Players choose a destination a few times a second, then their body has to
 // get there: acceleration falls with speed, braking and turning are limited.
 let scene=null,rolling=null,free=false,opening=false,cueAt=0,shoot=null,restartMark=null
 // After the ball has gone out over the goal line the other side walks back over halfway, and the keeper waits for it.
 let goalKick=null
 const behindBall=s=>sidePlayers(1-s).every(q=>forward(q)<-.2)
 const flow={x:0,z:0}
 const marks=[null,null]
 const hyp=Math.hypot
 // After a turnover nobody reacts on the same frame.
 function react(){for(const p of all){p.run=null;p.next=Math.max(p.next,clock+.16+random()*.24)};marks[0]=marks[1]=null;for(const p of all)p.spot=p.i}
 function drive(p,x,z,cap,arrive=true){
   const dx=x-p.x,dz=z-p.z,l=hyp(dx,dz)||.001,v=hyp(p.vx,p.vz),best=top(p)
   cap=Math.min(cap,best)
   // Hold still until the target has moved far enough to matter.
   // A keeper can adjust by half a step without breaking stance.
   const set=keeps(p)&&attack!==p.s&&!scene&&!free
   const restartAt=set?.23:1.15
   if(arrive&&p.still&&!p.restartExit&&l<restartAt&&cap<=RUN)cap=0
   p.still=arrive&&l<(p.still?restartAt:set?.12:.4)
   let want=arrive?Math.min(cap,Math.sqrt(5.6*Math.max(0,l-.1))):cap
   let ux=dx/l*want,uz=dz/l*want
   for(const q of all){
     if(q===p)continue
     const gx=p.x-q.x,gz=p.z-q.z,g=hyp(gx,gz)||.01,r=p.s===q.s?(p.run||play?1.5:2.9)*(p.info.chem?1+Math.min(0,p.info.chem[q.name]||0):1):.72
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
   const urgent=cap>RUN+.2||keeps(p)||hyp(p.vx,p.vz)>RUN+.7||p===owner&&held>.26&&trick
   const keen=keeps(p)?8.5:urgent?3.93+.12*skill(p,'accel')+(p.goal?.[3]&&attack!==p.s?1.1:0):p===owner?3:1.7,brake=urgent?5.3:p===owner?3.6:1.95
   if(v>.45){
     const tx=p.vx/v,tz=p.vz/v,along=ax*tx+az*tz,across=ax*-tz+az*tx
     const a=clamp(along,-brake,Math.max(.25,keen*(1-v/(best+.5)))),c=clamp(across,-3.91-.09*skill(p,'agility'),3.91+.09*skill(p,'agility'))
     ax=a*tx-c*tz;az=a*tz+c*tx
   }else{const m=hyp(ax,az);if(m>keen){ax*=keen/m;az*=keen/m}}
   const ease=keeps(p)?.7:.34
   p.ax+=(ax-p.ax)*ease;p.az+=(az-p.az)*ease
   if(p.beat>0){p.ax*=.5;p.az*=.5;p.vx*=.955;p.vz*=.955}
   p.vx+=p.ax*dt;p.vz+=p.az*dt
   // Bending a run does not make anyone faster than his legs.
   {const u=hyp(p.vx,p.vz),most=best+.2;if(u>most){p.vx*=most/u;p.vz*=most/u}}
   if(want<.05&&hyp(p.vx,p.vz)<.12)p.vx=p.vz=0
   const ex=p.restartExit?Math.max(19.42,Math.abs(p.x)):19.42,ez=p.restartExit?Math.max(9.75,Math.abs(p.z)):9.75
   p.x=clamp(p.x+p.vx*dt,-ex,ex);p.z=clamp(p.z+p.vz*dt,-ez,ez)
   if(p.restartExit&&Math.abs(p.x)<=19.42&&Math.abs(p.z)<=9.75)p.restartExit=false
 }
 function turnBody(p){
   if(p.kick>=.12)return
   // Facing the camera side once they have arrived.
   if(scene?.style&&scene.pose&&p.s===scene.p.s&&p.i>=0&&hyp(p.vx,p.vz)<1.6){p.heading=wrap(p.heading+clamp(wrap((scene.style.move==='stand'||scene.style.move==='roll'?0:Math.atan2(scene.p.x-p.x,scene.p.z-p.z))-p.heading),-dt*8,dt*8));return}
   const v=hyp(p.vx,p.vz),toBall=Math.atan2(ball.x-p.x,ball.z-p.z),travel=Math.atan2(p.vx,p.vz)
   let yaw=toBall
   // Running home he turns and sprints; near his goal he shuffles facing the ball.
   if(keeps(p))yaw=owner===p?p.d*Math.PI/2:forward(p)>-13.5?Math.atan2(-19*p.d-p.x,-p.z):toBall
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
     const w=f.kind==='loose'?-Math.log(keepRolling())/dt:0,drag=w?(1-Math.exp(-w*t))/(w*t):1
     const x=ball.x+f.vx*t*drag,z=ball.z+f.vz*t*drag
     if(Math.abs(x)>19.6||Math.abs(z)>9.8)break
     const run=Math.max(0,hyp(x-p.x,z-p.z)-.55)
     if(run/Math.max(3.4,.6*top(p)+.5*hyp(p.vx,p.vz))+.1<t)return {x,z,t}
   }
   return null
 }
 // Base positions follow the formation; p.spot lets players swap places.
 function spotAt(s,k,bx,bz){
   const layout=slots(s),role=layout[k],many=layout.filter(v=>v===role).length,pair=many===2,sign=layout.indexOf(role)===k?-1:1,wide=1+.2*told(s,'width')
   if(many===3){
     // Three across: the middle man of a back three drops off, the middle of a midfield three plays between the lines.
     const at=k-layout.indexOf(role)-1,top=!layout.includes('공격')
     const x=role==='수비'?(at?-3.6:-6.4):top?(at?4.6:7.2):at?2.8:.4
     return [clamp(x+.6*bx,-15.4,16.8),clamp(at*(role==='수비'?6.4:7.4)*wide+bz*(at?.1:.34),-8.9,8.9)]
   }
   const x=({수비:-5,미드:2,공격:8.2})[role]+.6*bx
   const z=pair?sign*(role==='수비'?5.1:6.9)*wide+bz*.12:role==='공격'?bz*.42:role==='수비'?bz*.2:-Math.sign(bz||1)*4.6
   return [clamp(x,-15,16.8),clamp(z,-8.9,8.9)]
 }
 // Off-ball attacker: step to whichever nearby spot opens the passing lane.
 function openUp(p,x,z){
   if(!owner||owner.hands||owner.s!==p.s||dist(p,owner)>15)return [x,z]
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
   const mates=sidePlayers(p.s).filter(q=>q.i>=0&&q!==p&&q!==owner&&!q.run&&!anchored(q))
   if(anchored(p)){p.run={x:clamp(x,-15,18),z:clamp(z,-8.7,8.7),fx,fz,check:clock+.3,until:clock+time};p.next=0;return}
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
   const go=(tactic(p.s)===2?1:tactic(p.s)===3?.3:.62)-.3*Math.min(0,told(p.s,'line'))
   sidePlayers(p.s).filter(q=>q.i>=0&&q!==p&&q.info.energy>20&&duty(q,'push')>=0).sort((a,b)=>forward(b)-forward(a)).slice(0,2).forEach((q,n)=>{
     if(random()>(duty(q,'push')>0?Math.max(go,.8):go))return
     q.run={x:Math.min(17.4,Math.max(forward(q),forward(p))+8),z:clamp(n?-Math.sign(p.z||1)*2.2:q.z*.8,-8,8),fx:forward(q)+1,fz:q.z,check:clock+.12,until:clock+2.3};q.next=0
   })
 }
 function passAndMove(p,to){
   if(!to||p.i<0||p.info.energy<22||duty(p,'push')<0||pivotAs(p)==='classic'&&random()<.7)return
   const rotate=pattern(p.s)==='rotate'
   const behind=men(p.s).filter(q=>q!==p&&q!==to&&!q.run&&forward(q)<forward(p)+1)
   // A last defender stays as the outlet unless a team-mate can take over.
   if(!behind.length&&slots(p.s)[p.spot]==='수비'&&forward(p)<3&&duty(p,'push')<=0)return
   const go=random()<=((pattern(p.s)==='rotate'?.74:.5)+.25*likes(p,'run')-.1*asked(p,'free','solo')+(skill(p,'movement')-11)*.025)*(1+urge(p,'run'))+bond(p,to,'two');if(able(p,to,'two'))note(p.s,'go',go);if(!go)return
   const x=forward(p),side=Math.sign(to.z-p.z)||1
   if(!rotate||dist(p,to)>11||forward(to)<x-3){
     startRun(p,Math.min(17.5,x+6+random()*2),clamp(p.z-side*2.2,-8.5,8.5),1.75);return
   }
   // Choose the diagonal with a free return lane. A short check precedes the cut.
   const foes=men(1-p.s),tx=Math.min(17.5,x+5.4)
   const choices=[-side,side].map(sign=>{
     const z=clamp(p.z+sign*3.1,-8.4,8.4),end={x:tx*p.d,z}
     const room=Math.min(4,...foes.map(o=>dist(o,end)))
     return {z,value:readLane(to,end).score+room-(dist(to,end)<2.8?6:0)}
   })
   const tz=choices[0].value>choices[1].value?choices[0].z:choices[1].z
   const leavesDefence=slots(p.s)[p.spot]==='수비'
   startRun(p,tx,tz,1.65)
   p.run.check=clock+.14;p.run.fx=x-.35
   if(leavesDefence||!behind.length){
     const fill=men(p.s).filter(q=>q!==p&&q!==to&&!q.run&&!anchored(q)&&duty(q,'push')===0)
       .sort((a,b)=>dist(a,p)-dist(b,p))[0]
     if(fill&&forward(fill)<x+5){
       fill.run={x:clamp(x-1,-15,7),z:p.z*.76,fx:forward(fill),fz:fill.z,check:clock,until:clock+1.25}
       fill.next=0
     }
   }
 }
 function cues(s){
   if(clock<cueAt||play||!owner||owner.hands||owner.s!==s||held<.25)return
   const spin=pattern(s)==='rotate'
   cueAt=clock+(spin?.29:.36)
   const mates=sidePlayers(s).filter(q=>q.i>=0&&q!==owner&&!q.run&&q.info.energy>20)
   const bx=forward(owner),w=Math.sign(owner.z)||1
   const widePlan=pattern(s)==='wing'
   if(bx>(widePlan?.5:2)&&Math.abs(owner.z)>2.8&&!free&&!swap){
     // Ball wide in the final third: someone goes to the second post and stays there for as long as it is out wide.
     const there=sidePlayers(s).find(q=>q!==owner&&q.post>clock)
     if(there){there.post=clock+1;there.run={x:18.2,z:-w*2.15,fx:forward(there),fz:there.z,check:clock,until:clock+1}}
     else if(mates.length>=2){const far=mates.filter(q=>forward(q)>bx-9&&men(s).some(o=>o!==q&&o!==owner&&forward(o)<bx&&!o.run)&&likes(q,'push')>=0&&duty(q,'push')>=0).map(q=>[hyp(18.2-forward(q),-w*2.15-q.z)+Math.max(0,w*q.z)*.65-4*likes(q,'push')-2*duty(q,'push')-({run:5,classic:2,false:1}[pivotAs(q)]||0),q]).sort((a,b)=>a[0]-b[0])[0]?.[1];if(far){startRun(far,18.2,-w*2.15,1.6);far.run.x=18.2;far.run.check=clock;far.post=clock+1.6;return}}
   }
   if(mates.length<3)return
   // A false pivot comes off the front to meet the ball. If his marker follows there is a hole behind them, and a team-mate is on his way into it.
   const lure=mates.find(q=>pivotAs(q)==='false'&&clock>(q.dropAt||0)&&bx>-13&&bx<7&&forward(q)>bx+4.5)
   if(lure){
     lure.drop=clock+2.6;lure.dropAt=clock+4.6+random()*1.8;lure.next=0;out(lure,'내려오면서 앞을 비웁니다','pattern')
     const r=mates.filter(q=>q!==lure&&duty(q,'push')>=0&&forward(q)>bx-7).sort((a,b)=>dist(a,lure)-dist(b,lure))[0]
     if(r&&random()<.86){r.run={x:clamp(forward(lure)+3.4,4,17),z:clamp(lure.z+(r.z>lure.z?1.3:-1.3),-7,7),fx:forward(r)-.4,fz:r.z,check:clock+.5,until:clock+2.5};r.next=0}
     return
   }
   const late=turn>clock-3&&tactic(s)===2,spread=late&&men(1-s).reduce((a,q)=>a+forward(q),0)/men(1-s).length>-2
   const u=random(),go=spread?.97:late?.85:spin?.74:.58,chem=owner.info.chem
   if(u>go+(chem?Math.max(0,...mates.map(q=>bond(owner,q,'run'))):0)){note(s,'run',false);return}
   // One who holds the front does not go off on random runs. One who lives behind the line goes more often than anyone.
   const pool=mates.filter(m=>!/classic|link|false/.test(pivotAs(m)));if(!pool.length)return
   const q=pool.find(m=>pivotAs(m)==='run'&&random()<.62)||pool.find(m=>duty(m,'push')>0&&random()<.4)||pool.find(m=>likes(m,'run')>0&&random()<.45)||pool[Math.floor(random()*pool.length)],x=forward(q),wide=Math.abs(q.z)>4
   // Somebody he knows has the ball: he goes a little more readily, or a little less.
   {const no=u>go+(chem?bond(owner,q,'run'):0);note(s,'run',!no);if(no)return}
   if(duty(q,'push')<0||likes(q,'push')<0&&random()<.7||slots(s)[q.spot]==='수비'&&duty(q,'push')<1&&random()<(spin?.55:.72))return
   // He goes in behind, never back: from wide across the marker, from the middle out to the side the ball is not on.
   if(pivotAs(q)==='run'&&!wide)startRun(q,Math.max(x+5,bx+9),-w*(1.5+random()*4),1.7)
   else if(wide&&random()<.55)startRun(q,x+7,-Math.sign(q.z)*1.6,1.7)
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
   const back=p=>slots(s)[p.i]==='수비'&&on.x*d>-6&&duty(p,'press')<=0?1.2:0,near=p=>{const l=hyp(gx-on.x,on.z)||1;return back(p)+hyp(p.x-on.x-(gx-on.x)/l*1.5,p.z-on.z+on.z/l*1.5)+(forward(p)>on.x*d+1?2.2:0)-(m?.first===p?1.3:0)+(p.beat>0?2:0)-(duty(p,'press')>0?4.2:duty(p,'press')<0?-3.2:0)-6*urge(p,'press')-(target&&duty(p,'man')===target.name?7:0)}
   const shadow=us.map(p=>[p,duty(p,'man')&&foes.find(q=>q.name===duty(p,'man'))]).filter(v=>v[1]&&v[1]!==target).slice(0,2),busy=p=>shadow.some(v=>v[0]===p)
   // One man may be told to wait up front while the ball is in our half. Never against six, and never while we are a man short.
   const idle=p=>!busy(p)&&duty(p,'back')<0&&dist(p,on)>5,stay=on.x*d<1&&outOf(s)<=outOf(1-s)&&!group[1-s][0].out&&us.length>3?us.filter(idle).sort((a,b)=>forward(b)-forward(a)+3*((m?.stay===b)-(m?.stay===a)))[0]:null
   const free4=us.filter(p=>!busy(p)&&p!==stay),first=(free4.length?free4:us).reduce((a,b)=>!a||near(b)<near(a)?b:a,null),left=free4.filter(p=>p!==first),map=new Map(shadow)
   // The nearest man, but not whoever he is: those who play at the back take the ones nearest our goal, the forward the one farthest from it.
   const rest4=foes.filter(q=>q!==target&&!shadow.some(v=>v[1]===q)).sort((a,b)=>hyp(a.x-gx,a.z)-hyp(b.x-gx,b.z)),lay=slots(s)
   for(const [n,q] of rest4.entries()){
     if(!left.length)break
     const p=left.reduce((a,b)=>{const c=p=>hyp(p.x-q.x,p.z-q.z)-(m?.map.get(p)===q?1.8:0)+3*({수비:n,미드:Math.abs(n-1.5)*.5,공격:Math.max(0,rest4.length-1-n)}[lay[p.i]]||0);return c(a)<c(b)?a:b})
     left.splice(left.indexOf(p),1);map.set(p,q)
   }
   return marks[s]={first,map,until:clock+.3,target,stay}
 }
 // Team line where pressure starts, in the defending side's own direction.
 const pressLine=t=>[2,20,-6,4][t]
 // A defender goes with a runner stride for stride: no easing off near him, no resting between sprints.
 // Getting back behind the ball: how hard he runs is a matter of will as well as legs.
 function defend(p){const g=guardOf(p),u=urge(p,'back');if(u&&g[2]>JOG&&forward(p)>ball.x*p.d+.5)g[2]*=1+u;if(clock-turn<caught(p.s)&&attack!==p.s&&!free)g[2]*=.55;return g}
 // A side that lives on the counter catches the other on the wrong foot, most of all one that has come up to press: seconds before they turn and run.
 const caught=s=>tactic(1-s)===2?.6+1.5*(tactic(s)===1):0
 function guardOf(p){
   const s=p.s,d=p.d
   if(goalKick&&goalKick.s!==s){
     const [x,z]=spotAt(s,p.spot,-7,0),tx=Math.min(x,-2.2);return [tx,z,forward(p)>1?RUN+.9:JOG+.6,true]
   }
   // A man told to hold off does not press because the rest do.
   const bite=duty(p,'press'),side=group[1-s][0].out||outOf(s)>outOf(1-s)?2:power(s)?1:tactic(s),t=side===1&&bite<0&&!power(s)?0:side,{first,map,target,stay}=assignMarks(s),bx=ball.x*d,bz=ball.z
   const rush=owner&&owner.s!==s&&!owner.hands?hyp(owner.vx,owner.vz):0,run=rush>3.2&&owner.vx*d<1.2
   const held4=!!owner?.hands,high=t===1?pressLine(0)+(pressLine(1)-pressLine(0))*legsFor(p):pressLine(t),from=bite>0?Math.max(2,high):bite<0?Math.min(2,high):high,line=clamp(from+7*asked(p,'line','press'),-10,20),tight=(v=>v>0?v*legsFor(p):v)(asked(p,'press','press'))+bite,engaged=!held4&&bx<line+3+4*bite,x0=forward(p)
   const goalX=-20
   if(p===first&&!held4){
     if(!target&&flight){const m=meet(p);if(m)return [m.x*d,m.z,top(p)]}
     const c=target||ball,lead=.16,cx=(c.x+(c.vx||0)*lead)*d,cz=c.z+(c.vz||0)*lead,l=hyp(goalX-cx,cz)||1
     if(run&&bx<line+6+3*bite){
       // Aim ahead of him, a stride goal-side. From behind, make for his inside shoulder.
       const far=dist(p,owner),t2=clamp(far/9,.12,.55),ox=(owner.x+owner.vx*t2)*d,oz=owner.z+owner.vz*t2,m=hyp(goalX-ox,oz)||1
       const g=x0>bx+.2?.55:t===1?.9:1.15,ax=ox+(goalX-ox)/m*g,az=oz-oz/m*g,left=hyp(ax-x0,az-p.z)
       return [ax,az,left<.5?Math.min(top(p),rush+.35):top(p),true]
     }
     if(!engaged)return [Math.min(cx-3.2,line),cz*.62,pace(p,hyp(x0-cx+3.2,p.z-cz*.62))]
     // Close quickly, then slow down and jockey goal-side. Tighten on a trigger.
     const trigger=c.back||flight||held<.35||Math.abs(cz)>7.6||t===1&&bite>=0
     const gap=free?5:trigger?1.1-.15*tight:1.8-.5*tight-(skill(p,'tackle')-11)*.05,tx=cx+(goalX-cx)/l*gap,tz=cz-cz/l*gap
     const e=hyp(tx-x0,tz-p.z)
     return [tx,tz,e>4.5||x0>cx+1?top(p):e>1.8?RUN+.5*tight:2.7+.5*tight]
   }
   if(p===stay){const x=clamp(bx+10,1.5,7),z=clamp(-bz*.3,-4,4);return [x,z,pace(p,hyp(x-x0,z-p.z),.8)]}
   // Told to come straight back: he runs until he is in his place, whatever the ball does.
   const home=duty(p,'back')>0&&clock-turn<7;if(home&&x0>bx-1.4&&hyp(x0-bx,p.z-bz)>2)return [Math.max(-16,bx-4.5),p.z*.7,top(p),true]
   // 전담 마크: wherever he goes, an arm's length away, goal-side and a little towards the ball, so that the pass to him has to go through his marker.
   const his=duty(p,'man')&&map.get(p);if(his&&his.name===duty(p,'man')&&!held4){
     const hx=(his.x+his.vx*.22)*d,hz=his.z+his.vz*.22,gl=hyp(goalX-hx,hz)||1,bl=hyp(bx-hx,bz-hz)||1,off=dist(his,ball)<7?.95:1.35
     const x=hx+(goalX-hx)/gl*off+(bx-hx)/bl*.35,z=hz-hz/gl*off+(bz-hz)/bl*.35,e=hyp(x-x0,z-p.z);return [x,z,e>.8?top(p):Math.max(JOG,hyp(his.vx,his.vz)+.3+e),true]
   }
   // Keep one weak-side player between the runner and the far post.
   if(!held4&&!free&&bx< -6&&Math.abs(bz)>2.9&&first&&p.i>=0){
     const side=Math.sign(bz)
     const runner=men(1-s).filter(o=>o!==target&&o.z*side<-.55&&-forward(o)<-8&&o.beat<=0)
       .sort((a,b)=>hyp(18-forward(a),a.z+2*side)-hyp(18-forward(b),b.z+2*side))[0]
     if(runner){
       const tx=clamp(-forward(runner)+runner.vx*d*.23-.65,-18.45,-9)
       const tz=clamp(runner.z+runner.vz*.2+side*.52,-4.1,4.1)
       const cost=o=>hyp(forward(o)-tx,o.z-tz)-(map.get(o)===runner?1.6:0)
       const cover=men(s).filter(o=>o!==first&&o!==stay&&!o.slide&&!o.fallT&&o.beat<=0&&!duty(o,'man'))
         .reduce((a,b)=>!a||cost(b)<cost(a)?b:a,null)
       if(cover===p){
         const gap=hyp(x0-tx,p.z-tz)
         return [tx,tz,gap>1.35?top(p):Math.min(4.3,gap*4),true]
       }
     }
   }
   // One covering player protects the centre behind the presser, leaving the far side available.
   if(run&&owner&&first&&owner.s!==s&&bx>-13&&bx<8&&!free&&!play&&held>.65&&owner.vx*d< -2.7&&carryLoad(owner)>.08){
     const cx=Math.max(-16,bx-4.3),cz=bz*.55
     const candidates=men(s).filter(o=>o!==first&&o!==stay&&!duty(o,'man')&&!o.slide&&!o.fallT&&o.beat<=0)
     const cost=o=>hyp(forward(o)-cx,o.z-cz)+Math.max(0,forward(o)-bx)
     const cover=candidates.reduce((a,b)=>!a||cost(b)<cost(a)?b:a,null)
     if(cover===p){
       const gap=hyp(x0-cx,p.z-cz)
       return [cx,cz,gap>1.4?top(p):Math.min(top(p),rush+.25),true]
     }
     if(cover&&first.beat<=0&&Math.abs(forward(cover)-cx)<2.5&&Math.abs(cover.z-cz)<2.5){
       const mark=map.get(p)
       if(mark&&forward(mark)>7&&dist(p,mark)<3)return [Math.max(-18,-forward(mark)-1),mark.z*.86,top(p),true]
     }
   }
   // Told to get at them: when the ball is within reach he goes as the second man, and leaves his own.
   if(bite>0&&target&&engaged&&!run&&dist(p,target)<5.6&&dist(p,target)>1.1&&p.info.energy>24&&first.beat<=0){const l=hyp(goalX-bx,bz)||1;return [bx+(goalX-bx)/l*.6,bz-Math.sign(bz-p.z||1)*1.05,top(p)]}
   // Nobody between the ball and our goal: the man best placed leaves his marker and covers.
   if(owner&&owner.s!==s&&bx>-19){
     const gap=x=>{const l=20+bx;return bz*(1-(bx-x)/l)}
     // Two who know each other see it a touch sooner, two who do not get on a touch later.
     const open=Math.min(9,...sidePlayers(s).map(o=>{const a=bx-forward(o);return a<.5?9:Math.abs(o.z-gap(forward(o)))/(1.5+a*.3)}))
     if(p.i===0&&s===0)note(s,'cover',open>1)
     // When the first marker is trailing, send just one spare defender inside.
     const chase=run&&first&&forward(first)>bx-.65&&bx>-14?carryLoad(owner):0
     if(open>.7-.22*chase){
       const cost=o=>{const x=Math.max(-17.5,bx-4.2);return hyp(forward(o)-x,o.z-gap(x))},c=sidePlayers(s).filter(o=>o!==first&&o!==stay).sort((a,b)=>cost(a)-cost(b))[0]
       if(c===p&&open>1-.46*chase-6*bond(first,c,'cover')){const x=Math.max(-17.5,bx-4.2);return [x,gap(x),top(p),true]}
     }
   }
   // 수비 쏠림: everyone but the first man and the shadows leans towards one flank or squeezes the middle. The other side of the pitch is what it costs.
   const lean=told(s,'guard'),flank=lean==='left'?-d:lean==='right'?d:0,tilt=(z,far)=>flank?clamp(z+flank*(1.1+Math.min(far,9)*.14),-8.6,8.6):lean==='mid'?z*.72:z
   if(flank&&target&&!held4&&!run&&bz*flank>3&&bx<9&&p.beat<=0&&p.info.energy>20){
     const second=sidePlayers(s).filter(o=>o!==first&&o!==stay&&!(duty(o,'man')&&map.get(o)?.name===duty(o,'man'))).sort((a,b)=>dist(a,target)-dist(b,target))[0]
     if(second===p&&dist(p,target)<7.5){const l=hyp(goalX-bx,bz)||1,x=bx+(goalX-bx)/l*1.5,z=bz-flank*1.5,e=hyp(x-x0,z-p.z);return [x,z,e>1?top(p):JOG,true]}
   }
   const q=map.get(p)
   // The last man. Of those who play at the back the deepest one stays between the ball and our goal, unless his own man is in behind already.
   if(target&&!held4&&slots(s)[p.i]==='수비'&&!duty(p,'man')&&duty(p,'press')<=0){
     const deep=sidePlayers(s).filter(o=>o!==first&&slots(s)[o.i]==='수비').sort((a,b)=>forward(a)-forward(b))[0]
     if(deep===p&&!sidePlayers(1-s).some(o=>o!==target&&-forward(o)<bx-2)){const x=clamp(bx-5,-16.5,8),z=clamp(tilt(bz*(1-5/(20+bx||1))*.9,3),-6,6),e=hyp(x-x0,z-p.z);return [x,z,e>2.5?top(p):pace(p,e,.95),x0>bx+.3]}
   }
   if(!q)return [clamp(bx-(t===1?4.5:t===2?9:7),-16,t===1?9:4),tilt(bz*.35,4),JOG]
   const qx=forward(q)*-1,l=hyp(goalX-qx,q.z)||1,far=dist(q,flow)
   // Zone: hold a place in the block and pick up whoever comes into it. Close to our own goal everybody marks a man.
   const way=group[1-s][0].out?'mix':outOf(s)>outOf(1-s)?'zone':defence(s)
   if(!held4&&duty(p,'man')!==q.name&&(way==='zone'||way==='mix'&&far>9.5)&&qx>-12.5&&bx>-13){
     const layout=slots(s),role=layout[p.i],same=layout.filter(v=>v===role).length,at=same===1?0:same===2?(layout.indexOf(role)===p.i?-1:1):p.i-layout.indexOf(role)-1
     const zx=clamp(Math.min(bx-1.6,line+1)-({수비:6.2,미드:3,공격:.8})[role],-16.5,12),zz=clamp(tilt(at*(role==='수비'?3.3:4.6)+bz*.46,5),-7.6,7.6)
     // Shift as a unit. The weak side narrows but stays inside the far-post lane.
     const weak=at*bz<0,anchor=weak&&role==='수비'
     const zoneZ=anchor?Math.sign(at)*Math.max(1.45,zz*Math.sign(at)):clamp(zz+(weak?.10:.055)*bz,-7.6,7.6)
     const near=sidePlayers(1-s).filter(o=>o!==target&&hyp(-forward(o)-zx,o.z-zoneZ)<3).sort((a,b)=>forward(b)-forward(a))[0]
     let tx=zx,tz=zoneZ
     if(near){const nx=-forward(near),m=hyp(goalX-nx,near.z)||1;tx=nx+(goalX-nx)/m*1.6;tz=zoneZ+clamp(near.z-near.z/m*1.6-zoneZ,anchor?-1:-1.9,anchor?1:1.9)}
     const e=hyp(tx-x0,tz-p.z)
     return [tx,tz,(x0>bx+.3||home&&x0>tx+.6)&&e>1.5?top(p):pace(p,e,.95),run&&x0>bx+.3||home&&e>1.5]
   }
   // Closest markers stay tight; the weak side drops and pinches towards the middle.
   let gap=clamp(1.45+(far-5)*.19-(skill(p,'tackle')-11)*.05,1.1,4)+(engaged?0:t===2&&bite<=0?2.6:1.3)-(t===1&&bite>=0?.55*legsFor(p):0)-.45*tight+.2*Math.min(0,asked(p,'line','press'));if(bite>0)gap=Math.max(Math.min(.7,gap+.45),gap)
   gap*=1-bond(first,p,'gap')
   if(held4)gap=t===1?1.35:3.2
   let x=qx+(goalX-qx)/l*gap,z=q.z-q.z/l*gap
   z+=(bz*.45-z)*clamp((far-6)*.036,0,.38);if(lean&&far>3)z=flank&&q.z*flank>4?z:tilt(z,far)
   // The same ball to the pivot again and again: his marker reads it and comes round to the front of him.
   {const read=isPivot(q)&&!held4?clamp((feeds(1-s)-1.5)*.28,0,.6):0;if(read){const ux=bx-qx,uz=bz-q.z,u=hyp(ux,uz)||1;x+=ux/u*read*(gap+.7);z+=uz/u*read*(gap+.7)}}
   // One goes to the ball, the other already leans into the way to goal behind him.
   {const b=engaged&&bx>-17?bond(first,p,'cover'):0;if(b){const to=bz*(1-(bx-x)/(20+bx));z+=(to-z)*5*b}}
   if(!held4)x=Math.min(x,bx-1.3)
   x=Math.min(x,held4?(t===1?13:4):line+1)
   if(t===1&&bite>=0&&engaged&&target&&Math.abs(target.z)>6.8&&dist(p,target)<4.6&&dist(p,target)>1.2&&p.info.energy>45){
     // Sideline trap: the nearest cover player doubles up from inside.
     return [target.x*d-.7,target.z-Math.sign(target.z)*1.25,top(p)]
   }
   const e=hyp(x-x0,z-p.z),chasing=hyp(q.vx,q.vz)>3.6
   // His man is in behind: turn and sprint, before the ball gets there.
   if(qx<x0-.7&&e>1.2)return [x,z,top(p),true]
   // The ball has gone past him: get back goal-side with everything he has.
   if(run&&x0>bx+.3&&e>1)return [x,z,top(p),true]
   if(home&&x0>x+.6&&e>1.2)return [x,z,top(p),true]
   if(x0>bx+1.5&&e>3.5)return [x,z,bx<4||x0>bx+6?top(p):RUN]
   // Stay with a man on the move, close enough to touch him.
   if(chasing&&e>.7&&far<9)return [x,z,Math.min(top(p),hyp(q.vx,q.vz)+.6+e*.35),true]
   return [x,z,pace(p,e,chasing?.42:.9)]
 }
 function carryPlan(p){
   const opp=sidePlayers(1-p.s),x=forward(p)
   if(free)return [x,p.z,.6]
   if(p.back)return [x+.2,p.z*.97,.8]
   if(p.sole?.kind==='stop')return [x+.1,p.z,.35]
   if(play?.stage==='finish')return [17.4,p.z*.5,top(p)*.94]
   if(play?.kind==='cut'&&play.stage==='drive'){
     // At the byline he looks up and waits for the late run, unless someone is on him.
     const late=x>14.6&&hyp(forward(play.runner)-play.runX,play.runner.z-play.runZ)>3.4
     return [18.1,play.wing*(x>14?Math.min(play.line,5.6):play.line),late?2.2:top(p)*(.87+.006*skill(p,'dribble'))]
   }
   if(p.round){const k=group[1-p.s][0];return [Math.min(18.9,-forward(k)+1.1),clamp(k.z+p.round.side*1.75,-3.4,3.4),top(p)*.96]}
   // Clean through: straight at goal, cutting inside, faster than an ordinary dribble.
   if(clock<p.through&&held>.12)return [17.8,p.z*.45,top(p)*(.9+.006*skill(p,'dribble'))]
   if(p.burstOut){const b=p.burstOut,l=hyp(b.x-x,b.z-p.z)||1;if(clock<b.until&&l>.8&&!opp.some(r=>r.beat<=0&&dist(r,p)<2.2&&(-forward(r)-x)*(b.x-x)+(r.z-p.z)*(b.z-p.z)>l*.5))return [b.x,b.z,top(p)*(.84+.008*skill(p,'dribble'))];p.burstOut=null}
   // Kill the ball, look up, then go.
   if(held<.26)return [x+p.vx*p.d*.2,p.z+p.vz*.2,WALK]
   const solo=clock<p.solo,way3=p.i<0?0:told(p.s,'side')
   let best=null
   for(let k=-4;k<=4;k++){
     const a=k*.42,ux=Math.cos(a),uz=Math.sin(a),ex=x+ux*3.4,ez=p.z+uz*3.4
     if(Math.abs(ez)>9||ex>18.6)continue
     let room=5
     for(const q of opp){
       const rx=forward(q)*-1-x,rz=q.z-p.z,on=clamp(rx*ux+rz*uz,0,4.2)
       room=Math.min(room,hyp(rx-ux*on,rz-uz*on))
     }
     const v=ux*(solo?2.7:2)+room*(solo?.42:.6)+(x>4?ux*.7:0)-Math.abs(ez)*.035-(x>8?Math.abs(ez)*.07:0)+(p.dir===k?.35:0)+(way3==='mid'?-.07*Math.abs(ez):way3&&x<12?-.075*ez*p.d*(way3==='left'?1:-1):0)
     if(!best||v>best.v)best={v,k,ex,ez,room}
   }
   if(!best)return [Math.min(17,x+1),p.z*.7,JOG]
   p.dir=best.k
   const near=Math.min(...opp.map(q=>dist(p,q)))
   // Close control at speed separates a dribbler from a runner.
   const control=carryLoad(p)*clamp((4-near)/2.5,0,1)*clamp(.15-.012*(skill(p,'dribble')-11),.06,.2)
   const pace=top(p)*(.8+.0105*skill(p,'dribble'))*(1-control)
   const wall=opp.some(q=>q.beat<=0&&dist(p,q)<2.7&&forward(q)*-1>x)
   return [best.ex,best.ez,solo?(wall?2.5:pace):best.room>3?pace:near<2.6?2.35:3.6]
 }
 function attackPlan(p){
   const d=p.d,t=tactic(p.s),bx=flow.x*d,bz=flow.z,i=p.i
   if(owner?.hands){
     let x=[-11,-10,-4,-3,3][i],z=[-6.8,6.8,-4.1,4.1,0][i]
     if(t===2&&i>1)x+=3
     return [x,z,pace(p,hyp(x-forward(p),z-p.z))]
   }
   // The receiver runs for the intended spot until he has read the ball.
   if(flight?.to===p&&flight.want&&(flight.wind||flight.age<.3-.008*skill(p,'vision')))return [flight.want.x*d,flight.want.z,top(p)]
   if(flight?.to===p){const m=meet(p);return m?[m.x*d,m.z,hyp(m.x-p.x,m.z-p.z)>1.6?top(p):RUN]:[flight.x*d,flight.z,top(p)]}
   if(trick?.p===p)return moveTarget(p)
   if(swap&&(p===swap.p||p===swap.q)&&owner===swap.p)return swapTarget(p)
   const combo=combinationTarget(p)
   if(combo)return combo
   if(p===owner)return carryPlan(p)
   if(p.i<0){
     // The keeper stays behind the ball as the spare man: always an angle for the man on it.
     const [x,z]=openUp(p,clamp(Math.min(bx-3,4.5),-15,8.5),clamp(-bz*.3,-4,4))
     return [Math.min(x,9),z,pace(p,hyp(x-forward(p),z-p.z),.5)]
   }
   if(p.run){
     if(clock>p.run.until)p.run=null
     else return clock<p.run.check?[p.run.fx,p.run.fz,JOG]:[p.run.x,p.run.z,top(p)]
   }
   if(isPivot(p)&&duty(p,'push')>=0&&!group[p.s][0].out)return pivotSpot(p)
   // Give the ball carrier a diagonal outlet. Keep the last defender and pivot in place.
   if(owner&&owner.s===p.s&&!flight&&!free&&!play&&!swap&&carryLoad(owner)>.1&&bx<9&&bx>-9){
     const support=men(p.s).filter(q=>q!==owner&&!q.run&&!isPivot(q)&&slots(p.s)[q.i]==='미드'&&duty(q,'push')>=0)
     const cost=q=>Math.abs(forward(q)-bx-2)+Math.abs(Math.abs(q.z-bz)-4)
     if(support.reduce((a,b)=>!a||cost(b)<cost(a)?b:a,null)===p){
       const side=Math.abs(bz)>4?-Math.sign(bz):Math.sign(p.z-bz)||1
       const [x,z]=openUp(p,bx+2.6,clamp(bz+side*4.4,-8,8))
       return [x,z,pace(p,hyp(x-forward(p),z-p.z))]
     }
   }
   let [x,z]=spotAt(p.s,p.spot,bx,bz)
   // A free pivot has drifted into this man's place: they change over, and he goes to the front.
   if(slots(p.s)[p.spot]==='미드'){const q=men(p.s).find(q=>q!==p&&pivotAs(q)==='free');if(q?.roam&&hyp(q.roam.x-x,q.roam.z-z)<4.4)[x,z]=[clamp(bx+7,2,12),-(Math.sign(q.roam.z)||1)*1.3]}
   // Six against five: everyone a few steps higher and wider, to stretch the block.
   if(group[p.s][0].out){const [a,b]=[[7,-7.7],[7,7.7],[14,-4.6],[14,4.6],[10.5,0]][p.spot]||[6,0];x=a-Math.max(0,3-bx)*.8;z=clamp(b+bz*.12,-8.8,8.8)}
   // Told to stay: never ahead of the ball, whatever spot the others have rotated him into. Told to go: at least as high as his own spot.
   const up=duty(p,'push');if(up){const own=spotAt(p.s,p.i,bx,bz)[0];x=up<0?Math.min(x,own,bx-.6)-2.6:Math.max(x,own)+3.1}
   x=clamp(x+2.4*likes(p,'push'),-15.4,17)
   ;[x,z]=openUp(p,x,z)
   const e=hyp(x-forward(p),z-p.z),fast=clock-turn<3.2&&bx>forward(p)
   if(t===2&&up>=0&&clock-turn<3.2&&(up>0||slots(p.s)[p.spot]!=='수비'))return [x+(tactic(1-p.s)===1?4.2:2.2),z,e>2?top(p):RUN]
   return [x,z,pace(p,e,(fast?.55:1)*(owner&&owner.s===p.s&&owner!==p?1-bond(owner,p,'build'):1))]
 }
 function restPlan(p){
   const {kind,p:who}=scene,x=forward(p)
   if(kind==='restart'&&!who)return attack===p.s?attackPlan(p):defend(p)
   if(kind==='goal'){
     if(scene.hurry){
       if(p===who)return scene.got?[0,0,top(p)]:[Math.min(19.4,ball.x*p.d),ball.z,top(p)]
       // Team-mates are already back in their places. The other side takes its time.
       return p.s===who.s?[[-12,-12,-6,-6,-3.4][p.i]??-12,[-5,5,-6,6,2.2][p.i]??0,RUN+1]:[-6-p.i,p.z*.9,WALK]
     }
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
   if(scene.foul)return foulPlan(p,scene)
   if(p===who)return [scene.x*p.d,scene.z,dist(p,scene)>2.5?RUN+.6:JOG]
   let [tx,tz]=p.s===who.s?spotAt(p.s,p.spot,scene.x*p.d,scene.z):[0,0]
   if(p.s===who.s&&deep(scene)&&rehearsed(p.s)){const m=setRoles(who).find(v=>v[0]===p);if(m)return [m[1],m[2],pace(p,hyp(m[1]-x,m[2]-p.z))]}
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
   p.closing=false;p.setForShot=false
   const s=p.s,d=p.d,off=attack===s,bx=ball.x*d,bz=ball.z
   if(p===owner){drive(p,-17.4*d,clamp(p.z,-1.3,1.3),1.45);return}
   // On his line for a penalty, a few steps out for the kick from ten metres.
   const kickAt=!off&&(hold?.foul&&hold.foul!=='fk'&&free?hold:flight?.spot);if(kickAt){
     const x=kickAt.foul==='pen'?-19.55:Math.max(-19.5,Math.min(-18.1,-Math.abs(kickAt.spot.x)-5.6))
     if(!flight||flight.wind){drive(p,x*d,.35*Math.sin(clock*5),2.4,false);return}
     if(flight.age>.05){p.dive=flight.guess;drive(p,x*d,flight.guess*1.35,7,false)}
     return
   }
   // Caught up the pitch: straight back to goal.
   if(20+forward(p)>5.6){drive(p,-18.9*d,clamp(bz*.06,-.8,.8),top(p),false);return}
   if(flight?.kind==='shot'&&!off&&!flight.wind){
     // Reaction time before any dive.
     if(flight.age>.13-.03*grip[s]){
       const t=clamp((p.x-ball.x)/(flight.vx||.01),0,1),z=clamp(ball.z+flight.vz*t,-2.15,2.15)
       if(Math.abs(z-p.z)>.5)p.dive=z>p.z?1:-1
       drive(p,p.x,z,Math.min(5.6,Math.abs(z-p.z)*13),false)
     }else drive(p,p.x,p.z,.3)
     return
   }
   if(p.beat>0){drive(p,p.x,p.z+p.dive*.5,1.2,false);return}
   // Stay on the line between ball and goal centre, further out when play is far away.
   // Against a man clean through, come out to make the goal small, then set.
   const R=hyp(bx+20,bz)||1,alone=!off&&owner&&clock<owner.through,step=alone?clamp(R*.27,1,2.7):clamp(R<7?.75+R*.09:1.3+(R-7)*.075,.8,3)
   let x=-20+(bx+20)/R*step,z=bz/R*step*(alone?1:1.12),cap=alone?(R<8?1.5:3.6):R<12?2.9:1.9
   if(!off&&!free&&bx< -7){
     // Read a low cross only once it leaves the passer. Recover across the goal.
     const cross=flight?.kind==='pass'&&!flight.wind&&Math.abs(flight.vz)>6&&flight.age>.085
     if(cross){
       const lead=clamp((-17-bx)/(flight.vx*d||-.01),0,.19)
       const lateral=bz+flight.vz*(flight.vx*d< -2?lead:.14)
       z=clamp(lateral*.46,-1.45,1.45);x=-18.85;cap=4.6
     }else if(owner&&owner.s!==s&&owner.i>=0&&!owner.back&&R<11.5&&Math.abs(bz)<5.2&&
       (alone||owner.vx*d< -1.1&&through(owner))){
       // A square option keeps the keeper nearer his line. No reading the shot target.
       const outlet=men(owner.s).some(q=>q!==owner&&forward(q)>12&&Math.abs(q.z)<5.5&&
         Math.abs(q.z-owner.z)>2.2&&men(s).every(o=>dist(o,q)>1.5&&lane(owner,q,o)>.95))
       const depth=20+forward(p)
       const choice=closeAngle(Math.max(.65,bx+20),depth,dist(p,ball),dist(owner,ball),-owner.vx*d,!!owner.prep,outlet,grip[s])
       p.closing=choice.rush;p.setForShot=choice.set
       x=-20+choice.target
       z=bz*choice.target/Math.max(.8,bx+20)
       const remaining=hyp(x-forward(p),clamp(z,-1.7,1.7)-p.z)
       cap=Math.min(choice.cap,Math.sqrt(9.4*remaining))
       drive(p,x*d,clamp(z,-1.7,1.7),cap,false)
       return
     }else if(Math.abs(bz)>3.5&&R<10){
       z=clamp(z*1.13,-1.52,1.52);cap=3.7
     }
   }
   const m=!off&&flight?.kind==='loose'&&R<6.5?meet(p):null
   if(m&&m.t<.7&&hyp(m.x*d+20,m.z)<5){x=m.x*d;z=m.z;cap=4.8}
   drive(p,Math.max(x,-19.35)*d,clamp(z,-1.7,1.7),cap)
 }
 // A receiver standing between the marker and the ball keeps it with his body.
 const shielded=({p,m})=>flight.to&&dist(flight.to,m)<dist(p,m)-(skill(p,'strength')-skill(flight.to,'strength'))*.05-.15
 // The scorer runs to open floor, then his celebration owns his body.
 // Fetching the ball: into the net, up into the hands, back to the spot.
 function fetchBall(){
   const c=scene,p=c.p,t=clock-c.at
   if(!c.got){if(t>.9&&(dist(p,ball)<1.5||t>5)){c.got=clock;c.from={...ball};p.hands=true;p.next=0}else return}
   const k=Math.min(1,(clock-c.got)/.35)
   if(!c.down){
     const x=p.x+.42*Math.sin(p.heading),z=p.z+.42*Math.cos(p.heading)
     ball.x=c.from.x+(x-c.from.x)*k;ball.z=c.from.z+(z-c.from.z)*k;ball.y=c.from.y+(1.06-c.from.y)*k
     if(hyp(p.x,p.z)<.9||t>9.4){c.down=clock;p.hands=false;delay=Math.min(delay,.8)}
   }else{const u=Math.min(1,(clock-c.down)/.3);ball.x*=1-u;ball.z*=1-u;ball.y=Math.max(GROUND,ball.y-dt*4)}
 }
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
 // Dances in a row: everyone runs to the place beside the scorer that is nearest to him, and dances once he stands there.
 function lineUp(p){
   const c=scene;c.row??=(()=>{const m=men(p.s).filter(q=>q!==c.p).sort((a,b)=>a.x-b.x),at=[-1.05,1.05,-2.1,2.1].slice(0,m.length).sort((a,b)=>a-b);return new Map(m.map((q,i)=>[q,at[i]]))})()
   const off=c.row.get(p);if(off===undefined)return false
   const base=c.pose?c.p:c,x=base.x+off-p.x,z=base.z-p.z,d=hyp(x,z),want=Math.min(6.4,d*7),k=Math.min(1,dt*12)
   p.ax=p.az=0;p.run=null;p.next=0
   if(d<.05)p.vx=p.vz=0;else{p.vx+=(x/d*want-p.vx)*k;p.vz+=(z/d*want-p.vz)*k}
   p.x=clamp(p.x+p.vx*dt,-19.2,19.2);p.z=clamp(p.z+p.vz*dt,-9.6,9.6)
   p.heading=wrap(p.heading+clamp(wrap((d>.6?Math.atan2(p.vx,p.vz):0)-p.heading),-dt*11,dt*11));p.inRow=!!c.pose&&d<.22
   return true
 }
 function movement(){
   sync()
   // The team shape follows the drift of play, not every touch.
   flow.x+=(ball.x-flow.x)*dt*1.5;flow.z+=(ball.z-flow.z)*dt*1.5
   for(let s=0;s<2;s++){
     cues(s)
     const interceptor=attack!==s&&flight?.kind==='pass'&&!flight.wind&&!flight.delivery&&flight.age>.2
       ?sidePlayers(s).filter(p=>p.beat<=0).map(p=>({p,m:meet(p)})).filter(v=>v.m&&dist(v.p,v.m)<2.6&&v.m.t<flight.total-flight.age+.04&&!shielded(v)).sort((a,b)=>a.m.t-b.m.t)[0]:null
     const chaser=flight?.kind==='loose'?nearest(sidePlayers(s).filter(q=>q.i>=0||forward(q)<9),{x:ball.x+flight.vx*.3,z:ball.z+flight.vz*.3}):null
     for(const p of group[s]){
       if(p.off){if(!p.gone)walkOff(p);continue}
       if(p.changing)continue
       if(restartMark?.p===p){approachRestart(p,restartMark);continue}
       if(p.slide||p.fallT){
         if(p.slide)slideOn(p);else{p.fallT+=dt;const k=Math.max(0,1-4.5*dt);p.vx*=k;p.vz*=k;p.ax=p.az=0;p.x=clamp(p.x+p.vx*dt,-19.4,19.4);p.z=clamp(p.z+p.vz*dt,-9.8,9.8);if(p.fallT>1.75){p.fallT=0;p.next=0}}
         p.kick=Math.max(0,p.kick-dt);p.leap=Math.max(0,(p.leap||0)-dt);p.beat-=dt;continue}
       if(flight?.wind&&flight.by===p)continue
       if(shoot){shootMove(p);turnBody(p);p.kick=Math.max(0,p.kick-dt);p.dive*=.94;continue}
       if(scene?.subs?.some(v=>v.p===p&&v.stage!=='done'))continue
       if(scene?.style&&p===scene.p&&celebrate(p)){p.kick=Math.max(0,p.kick-dt);continue}
       if(scene?.style?.row&&p.i>=0&&p.s===scene.p.s&&p!==scene.p&&clock-scene.at>.45&&lineUp(p)){p.kick=Math.max(0,p.kick-dt);continue}
       if(p.i<0&&(keeps(p)||scene)){p.out?drive(p,clamp(ball.x*p.d-6.4,-15,5)*p.d,0,JOG):scene?.kind==='goal'?drive(p,-18.6*p.d,0,WALK):scene?drive(p,(scene.foul==='pen'&&scene.p.s!==s?-19.55:-18.6)*p.d,clamp((scene.spot||ball).z*.12,-1,1),forward(p)>-14?top(p):JOG):guard(p)}
       else{
         const hot=p===owner||flight?.to===p||p===interceptor?.p||p===chaser||p.run||marks[s]?.first===p||trick?.p===p||swap?.p===p||swap?.q===p||play?.s===s||p.goal?.[3]
         if(clock>=p.next||!p.goal){
           let g
           if(scene)g=restPlan(p)
           else if(hold&&free&&p!==owner&&p.i>=0)g=foulPlan(p,hold)
           else if(p===interceptor?.p)g=[interceptor.m.x*p.d,interceptor.m.z,top(p)]
           else if(p===chaser){const m=meet(p);g=m?[m.x*p.d,m.z,top(p)]:[(ball.x+flight.vx*.4)*p.d,ball.z+flight.vz*.4,top(p)]}
           else g=attack===s?attackPlan(p):defend(p)
           // Sprints come in bursts with recovery between them.
           if(!hot&&g[2]>RUN&&!(scene?.hurry&&p===scene.p)){
             if(clock<p.rest)g=[g[0],g[1],RUN]
             else if(clock>p.burst+2.6){p.burst=clock}
             else if(clock>p.burst+1.7)p.rest=clock+2.2
           }
           p.goal=g;p.next=clock+(hot?.075:.24+random()*.2)*(p.info.chem&&attack!==s&&marks[s]?.first&&marks[s].first!==p?1-bond(marks[s].first,p,'cover'):1)
         }
         const [x,z,cap]=p.goal
         const tired=slots(s)[p.i]!==p.info.pos?.96:1
         drive(p,clamp(x,-18.9,scene?.hurry&&p===scene.p?19.4:18.9)*p.d,clamp(z,-9.55,9.55),cap*tired,!(p.run&&p.post<clock||p===chaser||p.goal[3]||cap>=top(p)*.92&&p===owner))
         const v=hyp(p.vx,p.vz)
         p.info.ran=(p.info.ran||0)+v*dt
         p.info.energy=Math.max(12,p.info.energy-dt*fatigue*(.055+.036*v+.0065*v*v)*clamp(1.33-.03*skill(p,'stamina'),.72,1.3)*(1+.08*(p.info.tipsy||0))*(attack===s?1+.05*told(s,'tempo'):1+.13*asked(p,'press','press')*(asked(p,'press','press')>0?lungs(p):1)+.05*asked(p,'line','press')+.09*duty(p,'press')*(duty(p,'press')>0?lungs(p):1))*(tactic(s)===1?1+(duty(p,'press')<0?.1:.32)*lungs(p):tactic(s)===3?.88:1)*(pattern(s)==='rotate'?1.03:1))
       }
       if(owner?.hands&&owner.s!==s&&p.i>=0){
         const g=dist(p,owner)
         if(g<2.4){const ox=p.x-owner.x,oz=p.z-owner.z,inward=(p.vx*ox+p.vz*oz)/(g*g+.001);if(inward<0){p.vx-=inward*ox;p.vz-=inward*oz}}
       }
       turnBody(p)
       p.kick=Math.max(0,p.kick-dt);p.leap=Math.max(0,(p.leap||0)-dt);p.beat-=dt;p.dive*=.94
     }
     teams[s].slice(5).forEach(q=>q.energy=Math.min(100,q.energy+dt*.35))
   }
   // Bodies cannot overlap.
   for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++){
     const p=all[a],q=all[b],dx=q.x-p.x,dz=q.z-p.z,g=hyp(dx,dz)
     if(p.z>9.8||q.z>9.8||!available(p)||!available(q)||p.slide||q.slide)continue
     if(g<.52&&g>.001){
       // The stronger player holds his ground.
       const share=p.s===q.s?.5:clamp(.5+(skill(q,'strength')-skill(p,'strength'))*.035,.12,.88),k=(.52-g)/g
       if(!(flight?.wind&&flight.by===p)&&restartMark?.p!==p){p.x-=dx*k*share;p.z-=dz*k*share}if(!(flight?.wind&&flight.by===q)&&restartMark?.p!==q){q.x+=dx*k*(1-share);q.z+=dz*k*(1-share)}}
   }
 }
 // The ball is pushed ahead and caught up with, rather than glued to the foot.
 function dribble(p){
   const v=hyp(p.vx,p.vz),h=p.back?p.heading:p.heading
   p.touch=(p.touch+dt*(1.5+v*.36))%1
   const push=p.back?0:Math.min(.42,v*.085)*Math.sin(Math.PI*p.touch)
   const still=p.sole&&p.sole.kind!=='lay',r=still?.33:(p.back?.4:.43)+push,side=still?.13*p.foot:p.back?0:.1*p.foot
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
     attack=s;turn=clock;goalKick={s,at:clock};all.forEach(q=>{q.next=0;q.run=null})
     stop(wait,()=>{p.out=false;take(p,'restart');assist=null},label);scene={kind:'restart',touch:false,p:null,x:p.d*-18.6,z:0,at:clock}
     return
   }
   const at={x:corner?group[s][0].d*19.7:clamp(ball.x,-18.5,18.5),z:w*9.88}
   stop(wait,()=>{Object.assign(ball,{...at,y:GROUND});const w1=deep(spot)&&rehearsed(s)?setRoles(spot.p):null
     take(spot.p,'restart');placeRestart(spot.p,at,corner?'corner':'kickin');assist=null;free=true;decision=.75;if(side&&!corner)sideIn=spot.p
     if(w1){spot.p.call={at:clock,men:w1};w1.forEach(([q,x,z])=>{if(q)q.run={x,z,fx:x,fz:z,check:clock,until:clock+1.5}})}},label)
   attack=s;turn=clock
   const p=nearest(men(s),at)
   const spot=scene={kind:'restart',touch:side,p,x:at.x+(corner?-p.d*.35:0),z:w*9.5,at:clock}
   Object.assign(ball,{...at,y:GROUND})
   all.forEach(p=>{p.next=0;p.run=null})
 }
 // A bench exchange always uses two visible players in separate lanes.
 // Live rolling substitutions are independent of the restart scene; the active
 // slot is unavailable for passes/tackles until the incoming player crosses in.
 const LANE=.42
 const activeSubs=()=>rolling||scene?.subs||null
 const changing=()=>!!activeSubs()?.some(v=>v.stage!=='done')
 function makeSubs(list,live=false){
   const count=[0,0],far=v=>{const p=group[v.s][v.i+1];return -p.x*p.d}
   return [...list].sort((a,b)=>far(a)-far(b)).map(({s,i,inn,swap})=>{
     const p=group[s][i+1],n=count[s]++,x=-p.d*(5.7+n*2.4)
     if(live){p.changing=true;p.goal=p.run=null;p.next=0;p.back=false;p.sole=null;p.move='';p.kick=p.dive=p.prep=p.sweep=p.lean=0}
     return {s,n,p,x,swap,out:p.info,inn,stage:'off',at:clock,clap:0,live,ghost:{x:x-LANE,z:12.6,vx:0,vz:0,ax:0,az:0,heading:Math.PI,info:inn,name:inn.name,kick:0,dive:0,prep:0,power:0,foot:1,lean:0,sweep:0,move:''}}
   })
 }
 function substitute(list){
   list=list.filter(v=>group[v.s][v.i+1]&&available(group[v.s][v.i+1]));if(!list.length)return false
   if(scene?.kind!=='restart'||changing())return false
   scene.subs=makeSubs(list)
   const off=q=>scene.subs.some(v=>v.p===q)
   if(scene.p&&off(scene.p))scene.p=nearest(sidePlayers(scene.p.s).filter(q=>!off(q)),scene)
   if(scene.foul)scene.since=clock;else scene.at=clock
   return true
 }
 function rollingSubstitute(entry){
   const p=group[entry.s]?.[entry.i+1]
   if(!p||!available(p)||changing()||scene||delay>0||hold||free||shoot||play||swap||trick||restartMark||
      men(entry.s).length<4||p.slide||p.fallT||p===owner||p===flight?.by||p===flight?.to||dist(p,ball)<4)return false
   rolling=makeSubs([entry],true);marks[0]=marks[1]=null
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
   v.stage='on';v.at=clock
   for(const key of ['x','z','heading'])[p[key],g[key]]=[g[key],p[key]]
   p.vx=p.vz=p.ax=p.az=g.vx=g.vz=g.ax=g.az=0;g.info=v.out;g.name=v.out.name
   p.goal=p.run=null;p.solo=0;p.beat=0;p.kick=p.prep=p.dive=p.sweep=p.lean=0;p.back=false;p.sole=null;p.move='';p.next=0
   v.swap()
 }
 function substitutions(list=scene?.subs,live=false){
   let busy=false
   for(const v of list||[]){
     const {p,ghost:g}=v
     if(v.stage==='off'){
       const l=stride(p,v.x+LANE,10.2,RUN+.4);stride(g,v.x-LANE,10.85,1.9)
       if(l<.28||(p.z>=10.02&&Math.abs(p.x-v.x)<.65)){v.stage='clap';v.at=clock}
     }else if(v.stage==='clap'){
       stride(p,v.x+LANE,10.23,.65);stride(g,v.x-LANE,10.78,.65);face(p,0);face(g,Math.PI)
       const t=(clock-v.at)/(live?.65:.85);v.clap=Math.sin(Math.PI*clamp(t,0,1))
       if(t>=1){v.clap=0;exchange(v)}
     }else if(v.stage==='on'){
       stride(g,v.x+LANE,13.6,2.2)
       stride(p,v.x-LANE,7.35,top(p)*.9)
       if(p.z<8.3&&g.z>13.1){v.stage='done';p.changing=false;p.goal=p.run=null;p.next=0;g.gone=true;marks[0]=marks[1]=null}
     }
     if(v.stage!=='done')busy=true
   }
   if(!live&&busy){delay=Math.max(delay,.12);if(scene.foul)scene.since=clock;else scene.at=clock}
   return busy
 }
 function advanceRolling(){
   if(rolling&&!substitutions(rolling,true))rolling=null
 }
 function completeSubs(list){
   for(const v of list||[])if(v.stage!=='done'){if(v.stage!=='on')exchange(v);v.p.z=8;v.p.changing=false;v.p.next=0;v.ghost.gone=true;v.stage='done'}
   marks[0]=marks[1]=null
 }
 function skipSubs(){completeSubs(scene.subs)}
 function finishRollingSubs(){if(rolling){completeSubs(rolling);rolling=null}}
 function loose(p){
 clearPlay()
 const keeper=keeps(p)
 const side=Math.sign(ball.z-p.z)||(random()<.5?-1:1)
 kick(p,p.x+p.d*(keeper?2.4:4),ball.z+(keeper?side*5:random()*8-4),keeper?8.5:6,'loose')
 flight.second=true;flight.quiet=clock+(keeper?.32:.5)
 if(keeper){p.kick=0;p.dive=side}
 attack=p.s;assist=null;mode='세컨드 볼'
 }
 /* The ball in the air. Someone may meet it with his head: better headers win more of it and do more with it. */
 function nod(p,x,z,speed,kind,to,loft){
   const f=flight={by:p,name:p.name,x,z,speed,age:0,kind,to,loft,aired:true,high:Math.max(0,ball.y-GROUND),head:true};aim(f);owner=null;p.leap=.42;p.heading=Math.atan2(f.vx,f.vz);p.next=0
   return f
 }
 function airDuel(f){
   f.aired=true
   const near=all.filter(p=>p.i>=0&&available(p)&&p!==f.by&&p.beat<=0&&dist(p,ball)<(f.cross?2.2:1.7));if(!near.length)return false
   const worth=p=>skill(p,'head')+.3*(skill(p,'strength')-11)-2.2*dist(p,ball)+(p===f.to?1.5:0)+random()*7
   const [p]=near.map(q=>[worth(q),q]).sort((a,b)=>b[0]-a[0])[0].slice(1),s=p.s,mine=s===f.by.s,x=forward(p),r=hyp(20-x,p.z)
   if(near.some(q=>q.s!==s)){stats[s].duels++;mark(p,.06)}
   // Most of the time he lets it drop and plays it with his feet.
   if(random()>clamp(.3+(skill(p,'head')-11)*.055+(f.cross?.3:0),.06,.9))return false
   if(play)clearPlay();resetTrick()
   if(mine&&r<8.5&&x>12){
     const h=skill(p,'head'),chance=clamp(.34-.03*r+.026*(h-11),.04,.6),near1=Math.min(...sidePlayers(1-s).map(q=>dist(p,q)))
     stats[s].shots++;stats[s].headers++;stats[s].xg+=chance
     if(f.by.i>=0){assist=f.name;stats[s].hits++}
     const aimAt=(random()<.7?group[1-s][0].z>0?-1:1:random()<.5?-1:1)*1.2+(random()+random()-1)*clamp(1.5+(11-h)*.14+(near1<1.2?.35:0),.5,3),g=nod(p,p.d*20,aimAt,11.5+random()*3+clamp((h-11)*.2,-1,1.8),'shot',null,.1)
     g.rise=.25+random()*random()*2.1;mode='헤더';out(p,'헤더 슛!','shot');return true
   }
   const mates=sidePlayers(s).filter(q=>q!==p&&q.i>=0&&dist(p,q)>2.4&&dist(p,q)<9).map(q=>({q,v:Math.min(4,...sidePlayers(1-s).map(o=>dist(o,q)))-dist(p,q)*.12+random()*clamp(4-(skill(p,'head')-11)*.3,.6,6)})).sort((a,b)=>b.v-a.v)
   if(!mine){stats[s].steals++;mark(p,.12);mark(f.by,-.08);attack=s;turn=clock;chain=0;assist=null;react()}else stats[s].hits++
   const to=mates[0]?.q
   if(!to||!mine&&x<-12&&random()<.5){nod(p,p.x+p.d*7,clamp(p.z+(random()-.5)*7,-9,9),8,'loose',null,.2);flight.second=true;flight.quiet=clock+.35;flight.bounce=ball.y;out(p,'머리로 걷어냅니다','block');mode='세컨드 볼';return true}
   const end=leadPoint(to,.35);stats[s].passes++;nod(p,end.x,end.z,8.5,'pass',to,.35);flight.want=end;assist=null;mode='헤더 패스';out(p,mine?'→ '+to.name+' · 머리로 떨궈 줍니다':'→ '+to.name+' · 머리로 끊어냅니다','pattern');return true
 }
 // A corner or a deep kick-in for someone who is good in the air.
 function crossFor(p){
   const w=Math.sign(p.z)||1,q=sidePlayers(p.s).filter(q=>q!==p&&q.i>=0&&skill(q,'head')>=12.5&&q.info.energy>20).sort((a,b)=>skill(b,'head')-skill(a,'head'))[0]
   if(!q||random()>clamp(.2+(skill(q,'head')-11)*.085,0,.74))return false
   const x=p.d*clamp(forward(q),14.6,16.6),z=clamp(q.z,-2.4,2.4)
   stats[p.s].passes++;stats[p.s].crosses++;kick(p,x+(random()-.5)*(1.6-.05*skill(p,'vision')),z+(random()-.5)*(1.6-.05*skill(p,'vision')),12.4,'pass',q,2.4);flight.want={x,z};flight.cross=true
   q.run={x:Math.abs(x),z,fx:Math.abs(x),fz:z,check:clock,until:clock+1.4};q.next=0
   mode='크로스';out(p,'→ '+q.name+' · 머리를 보고 띄웁니다','pattern');return true
 }
 let verdict=null
 function result(f,kind,z,y){
   verdict={kind,z,y,d:f.by.d,at:clock,name:f.name,pen:f.pen||'',fk:!!f.fk};if(shoot&&!shoot.end){shoot.end=kind;shoot.at=clock}
 }
 function finishShot(f){
   const {s,d}=f.by
   if(!f.line&&ball.x*d>=20){
     const u=(ball.x*d-20)/(d*f.vx)
     const z=ball.z-u*f.vz,y=shotHeight(f,f.age-u)
     const wood=goalPlane(z,y),rises=(y-shotHeight(f,f.age-u-.02))/.02
     const inOff=wood==='post'?offAndIn(1.9-Math.abs(z),Math.sign(z)*f.vz,Math.abs(f.vx),Math):wood==='bar'&&Math.abs(z)<1.75&&offAndIn(2.2-y,rises,Math.abs(f.vx),Math),kind=inOff?'goal':wood
     f.line={z,y,kind};if(inOff){f.line.off=wood;emit(f.name+' · '+(wood==='bar'?'크로스바':'골포스트')+' 맞고…','inoff',s)}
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
   const {kind,z,y,off}=f.line
   result(f,kind,z,y);if(off)verdict.off=off
   if(shoot){if(kind==='goal')Object.assign(ball,{x:d*(20+BALL_R),z,y});stop(99,()=>{},'승부차기');return true}
   if(kind==='goal'){
     stats[s].goals++;if(off)stats[s].inOff=(stats[s].inOff||0)+1;if(f.one)stats[s].oneGoals++;if(f.touched)stats[s].tapGoals++;mark(f.by,1.1);if(assist&&assist!==f.name){const q=group[s].find(q=>q.name===assist);mark(q,.6);if(q?.info)q.info.helped=(q.info.helped||0)+1;if(q&&q.i>=0&&f.by.i>=0){duo(q,f.by).g++;linked={s,kind:'goal',a:q.name,b:f.by.name,at:clock}}}
     {const on=men(1-s).filter(q=>!q.off);on.forEach((q,i)=>{for(let j=i+1;j<on.length;j++)duo(q,on[j]).c++})}
     if(f.pen)stats[s][f.pen+'Goals']++;if(f.fk)stats[s].fkGoals++;evenUp(s)
     sidePlayers(1-s).forEach(q=>mark(q,-.16))
     Object.assign(ball,{x:d*(20+BALL_R),z,y})
     emit('⚽ '+sideName[s]+' 골! '+f.name+(off?' · '+(off==='bar'?'크로스바':'골대')+' 맞고 들어갑니다':'')+(f.pen?' · '+(f.pen==='pen'?'페널티킥':'10m 킥'):f.fk?' · 프리킥':assist&&assist!==f.name?' · 도움 '+assist:''),'goal',s)
     // party(name) picks the celebration; without it the restart is quick.
     // Still two or more behind after scoring: nobody dances. The scorer digs the ball out of the net and runs it back.
     const hurry=!!party&&stats[1-s].goals-stats[s].goals>=2,style=hurry?null:party?.(f.by.name)
     stop(hurry?10:style?style.row?7.6:6.4:2.9,()=>kickoff(1-s),'GOAL')
     scene={kind:'goal',hurry,p:hurry&&f.by.i<0?nearest(men(s),ball):f.by,style,at:clock,pose:0,x:d*clamp(Math.abs(f.by.x)*.55+6,9,15.5),z:clamp(f.by.z*.4+4.2,2.6,6.6)}
   }else{
     stats[s].misses++;mark(f.by,-.1);if(f.by.i>=0)f.by.info.moon=(f.by.info.moon||0)+1
     emit(f.name+' · '+(kind==='high'?'크로스바 위로 벗어납니다':'옆그물 바깥으로 빗나갑니다'),'miss',s)
     deadBall(1-s,false,false,1.45)
   }
   return true
 }
 function settle(){
   if(!verdict)return
   const {kind,d,y,z,at}=verdict,t=clock-at
   if(kind==='goal'){
     const depth=t<.14?BALL_R+(.99-BALL_R)*(1-Math.pow(1-t/.14,2)):.99-.34*(1-Math.exp(-5*(t-.14)))
     // Off the post it runs across the goal, off the bar it drops straight down.
     ball.x=d*(20+depth*(verdict.off?.8:1));ball.z=z*(1-(verdict.off==='post'?.62:.12)*Math.min(t*2,1));ball.y=GROUND+(y-GROUND)*Math.max(0,1-t*t*(verdict.off==='bar'?7:3.1))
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
 if(f.head&&f.kind==='pass')ball.y+=f.high*Math.max(0,1-f.age/f.total)
 if(f.delivery){
   const u=clamp(f.age/f.total,0,1)
   ball.y=f.delivery==='throw'?GROUND+(1.27-GROUND)*(1-u)+4*f.loft*u*(1-u):GROUND+(1.27-GROUND)*Math.pow(Math.max(0,1-u*3),2)
 }
 if(f.kind==='loose'){const q=keepRolling();f.vx*=q;f.vz*=q}
 if(f.kind==='pass'&&ball.y<GROUND+.14){
   const friction=Math.max(0,1-1.8*(1-.7*slick())*dt/Math.max(.001,Math.hypot(f.vx,f.vz)))
   f.vx*=friction;f.vz*=friction
 }
 if(f.kind==='shot'){
   if(finishShot(f)||f.line)return
 }else if(Math.abs(ball.x)>=20){deadBall(1-s,ball.x*d<0,false);return}
 if(Math.abs(ball.z)>10){deadBall(1-s,false,true);return}
 if(f.kind==='pass'&&!f.aired&&f.loft>1.2&&f.age>.3&&f.age>f.total*(f.cross?.82:.66)&&ball.y<2.05&&ball.y>1.13&&airDuel(f))return
 if(f.tap&&f.to?.beat<=0&&dist(f.to,ball)<.98&&(f.to.x-ball.x)*f.vx+(f.to.z-ball.z)*f.vz<9&&tapIn(f))return
 for(const p of all){
 if(f.quiet>clock)break
 if(!available(p)||p.slide||p.fallT||p===f.by&&(f.delivery||f.age<.45)||p.beat>0||f.tap&&p===f.to||p.s===s&&f.kind==='shot')continue
 const l=dist(p,ball),gk=keeps(p),own=gk&&kickedBack(p,f)
 // A pass that is meant for somebody else runs past him, unless it is on its way into his own goal.
 if(own&&f.kind==='pass'&&f.to&&f.to!==p&&f.vx*p.d>-3)continue
 // A keeper has less lateral reach on fast, close shots and while changing direction. Gone the right way for a penalty, he is at full stretch already.
 // Track the closest point during this tick, including the defender's motion.
 const shot=f.kind==='shot'&&!f.spot
 let separation=l
 if(shot){
   const vx=f.vx-p.vx,vz=f.vz-p.vz,dx=ball.x-p.x,dz=ball.z-p.z
   const back=clamp((dx*vx+dz*vz)/(vx*vx+vz*vz+.001),0,dt)
   separation=hyp(dx-vx*back,dz-vz*back)
 }
 const setLow=shot&&gk&&ball.y<.65&&Math.abs(p.vz)<2.2&&f.age<.45
 const reach=gk&&f.kind==='shot'
   ?clamp(.47+(setLow?.105:0)+(f.spot&&f.guess===(Math.sign(ball.z)||1)?.14:0)+.9*f.age-.2*Math.abs(ball.y-1.12)-.025*(Math.hypot(f.vx,f.vz)-17)+(f.spot?.06:.18)*grip[p.s],.35,1.5)
   :own?.72:gk?1.05:p===f.to?1.02:f.kind==='shot'?.44:p.s!==s&&f.kind==='pass'&&f.age<.2?.27:.62
 if(separation>reach||ball.y>(gk&&!own?2.14:1.13))continue
 if(f.kind==='shot'){
 result(f,gk?'save':'block',ball.z,ball.y)
 if(shoot){loose(p);return}
 if(!gk){stats[p.s].blocks++;mark(p,.25);out(p,'몸으로 슛 차단!','block');loose(p);return}
 const record=stats[p.s]
 record.saves++;mark(f.by,.12)
 const speed=Math.hypot(f.vx,f.vz)
 const catchRate=clamp(.82-.38*Math.abs(ball.z-p.z)-.045*(speed-15)-.17*Math.abs(ball.y-1.1)+.1*grip[p.s],.16,.88)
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
 if(f.kind==='loose'&&f.age>f.total+5)take(all.filter(available).reduce((a,b)=>dist(a,ball)<dist(b,ball)?a:b),'recovery')
 }
 /* ---------- slide tackles, fouls and cards ----------
    FIFA futsal rules: direct free kick, or a penalty from six metres inside the area. From a side's sixth foul in a half there is no wall and the kick is from ten metres.
    Two yellows make a red. A side with a man sent off plays one short for two minutes, or until the side with more men scores. */
 const inBox=(x,z)=>{const dx=20-x;return dx<6&&Math.hypot(dx,Math.max(0,Math.abs(z)-1.9))<6}
 // In the defending danger zone, stay on the feet unless the ball is truly available.
 const dangerOf=p=>inBox(forward(p),p.z)?2:forward(p)>9&&hyp(20-forward(p),p.z)<12?1:0
 const slideCaution=(q,p)=>{const zone=dangerOf(p),behind=(q.x-p.x)*p.d<-.2;return zone===2?(behind?.035:.12):zone===1?(behind?.13:.32):1}
 const TWO=960,outOf=s=>group[s].filter(p=>p.off).length
 // He throws himself at the ball. why: 'win' to take it, 'last' because there is nobody behind him, 'late' when he is already beaten.
 function lunge(q,p,why){
   const lead=.26,x=ball.x+p.vx*lead-q.x,z=ball.z+p.vz*lead-q.z,l=hyp(x,z)||1,v=clamp(l/.3,4.8,6.25)
   q.slide={at:clock,p,why,x:x/l,z:z/l,v,done:false};q.slideT=.001;q.heading=Math.atan2(x,z);q.foot=random()<.5?-1:1;q.run=q.goal=null;q.kick=q.prep=0;q.beat=Math.max(q.beat,1.2)
   q.info.energy=Math.max(12,q.info.energy-.5);stats[q.s].slides++
 }
 function slideOn(q){
   const c=q.slide,t=q.slideT=clock-c.at,v=Math.max(0,c.v*(1-t/.62)),p=c.p
   q.vx=c.x*v;q.vz=c.z*v;q.ax=q.az=0;q.x=clamp(q.x+q.vx*dt,-19.42,19.42);q.z=clamp(q.z+q.vz*dt,-9.9,9.9)
   if(!c.done&&t>.07&&t<.56&&!scene&&owner===p&&!p.hands&&!free){
     const foot={x:q.x+c.x*.62,z:q.z+c.z*.62}
     if(dist(foot,ball)<.52||dist(foot,p)<.42||dist(q,p)<.5){c.done=true;judge(q,p,c)}
   }
   if(t>1.15){q.slide=null;q.slideT=0;q.next=0}
 }
 // Leg, ball or thin air. From behind and in despair it is more often the leg.
 function judge(q,p,c){
   const v=hyp(p.vx,p.vz)||1,behind=(c.x*p.vx+c.z*p.vz)/v>.55,edge=(skill(q,'tackle')-skill(p,'dribble'))*.022,bite=tackling(q)+likes(q,'bite')
   const dirty=clamp({win:.12,last:.27,late:.3}[c.why]+(behind?.15:0)+.05*bite-(skill(q,'tackle')-11)*.012-(skill(q,'mind')-11)*.008,.05,.75),clean=clamp({win:.56,last:.4,late:.26}[c.why]-(behind?.1:0)+edge,.08,.72),r=random()
   if(r<dirty){foul(q,p,'slide',behind);return}
   if(r<dirty+clean){
     // Ball first. It runs away from both of them, often out of play.
     if(flight?.wind)flight=null
     resetTrick();clearPlay();p.kick=p.prep=0
     const a=Math.atan2(c.x,c.z)+(random()-.5)*1.5;kick(q,ball.x+Math.sin(a)*4,ball.z+Math.cos(a)*4,6.5+random()*2,'loose')
     flight.second=flight.played=true;flight.quiet=clock+.24;p.beat=Math.max(p.beat,.5);assist=null;mode='세컨드 볼'
     stats[q.s].tackles++;stats[q.s].steals++;q.info.won=(q.info.won||0)+1;mark(q,c.why==='win'?.22:.4);mark(p,-.08)
     out(q,c.why==='win'?'슬라이딩 태클! 공만 정확히 걷어냅니다':'몸을 던진 태클! 마지막에 막아냅니다','slide');return
   }
   p.leap=.42;p.solo=clock+1;p.next=0;out(p,'태클을 뛰어넘습니다','dribble')
 }
 // Pulled, tripped or cut down. The referee decides what it was worth.
 function foul(q,p,how,behind=false){
   const s=p.s,d=p.d,x=forward(p),box=inBox(x,p.z),us=q.s,info=q.info,card=info.card||0
   // Clear through but for this man: an obvious chance to score. Few men behind the ball: a promising attack.
   const chance=how==='keeper'||x>7&&Math.abs(p.z)<5&&through(p,q),goalside=sidePlayers(us).filter(o=>o!==q&&-forward(o)>x+.4).length,promising=x>-9&&goalside<2&&hyp(p.vx,p.vz)>2.6
   // With the keeper still in his way, most referees leave it at a yellow.
   let show=chance?(box&&how!=='pull'||random()<.88?'y':'r'):promising&&!(box&&how!=='pull')?random()<(how==='pull'?.85:.7)?'y':'':how==='slide'&&random()<(behind?.34:.13)?'y':''
   if(!show&&(info.fouls||0)>=2&&random()<.5)show='y'
   if(q.i<0)show=show&&!q.booked?'y':''
   else if(show==='y'&&card===1)show='yr'
   // Below three outfield players there is no match left to play.
   if(show.endsWith('r')&&outOf(us)>=2)show=card?'':'y'
   if(!box)fouls[us]++
   const six=!box&&fouls[us]>=6,kind=box?'pen':six?'ten':'fk'
   const spot=box?{x:d*14,z:0}:six&&!(x>10)?{x:d*10,z:0}:{x:clamp(p.x,-18.8,18.8),z:clamp(p.z,-9.6,9.6)},near=hyp(20-spot.x*d,spot.z)
   info.fouls=(info.fouls||0)+1;stats[us].fouls++;mark(q,-.1);mark(p,.05)
   if(show){if(show!=='yr'){if(q.i<0)q.booked=true;else info.card=show==='r'?2:1}else info.card=2;if(show[0]==='y')stats[us].yellows++;if(show.endsWith('r'))stats[us].reds++;mark(q,show==='y'?-.15:-1)}
   clearPlay();resetTrick();if(flight?.wind)flight=null
   p.kick=p.prep=0;p.round=null;p.through=-9;if(how!=='pull'||random()<.4)p.fallT=.001
   goalKick=null;attack=s;turn=clock;chain=0;assist=null
   const good=o=>o.info.f+lift(o)+.35*skill(o,'power')+(kind==='fk'?.3*skill(o,'long'):0),men=sidePlayers(s).filter(o=>o.i>=0)
   const taker=kind!=='fk'||near<15.5?men.reduce((a,b)=>good(a)-(a.fallT&&kind==='fk'?3:0)>=good(b)-(b.fallT&&kind==='fk'?3:0)?a:b):nearest(men.filter(o=>o!==p||!p.fallT),spot)
   const label={fk:'프리킥',pen:'페널티킥',ten:'10m 프리킥'}[kind]
   const wait=(kind==='fk'?2.7:4.3)+(show?1:0)+(show.endsWith('r')?.9:0)
   const c={kind:'restart',foul:kind,how,behind,touch:false,p:taker,x:spot.x-d*.75,z:spot.z,spot,from:{...ball},at:clock,q,on:p,card:show,s:us,name:q.name,victim:p.name,near,count:fouls[us],smart:how==='pull'}
   if(kind==='fk'&&near<15.5){const w=sidePlayers(us).filter(o=>o!==q||!q.off).sort((a,b)=>dist(a,spot)-dist(b,spot));c.wall=w.slice(0,near<11&&w.length>3?2:near<15.5?1+(w.length>4):1)}
   stop(wait,()=>{
     Object.assign(ball,{...spot,y:GROUND});const o=c.p;o.x=clamp(o.x,c.spot.x-2,c.spot.x+2);take(o,'restart');placeRestart(o,c.spot,kind);assist=null;free=true;hold=c;c.ready=clock;decision=kind==='fk'?.7+random()*.3:.95;o.back=false
     if(kind==='fk'){stats[s].freeKicks++;mode='프리킥'}else mode=label
     emit(sideName[s]+' · '+o.name+', '+(kind==='pen'?'페널티 마크에 공을 놓습니다':kind==='ten'?'10m 지점, 벽이 없습니다':'프리킥을 준비합니다'),'restart',s)
   },label);scene=c;marks[0]=marks[1]=null
   if(show.endsWith('r')){q.off={left:TWO,info,t:0};q.slide=null;q.slideT=q.fallT=q.leap=q.dive=q.kick=q.prep=q.sweep=q.lean=0;q.back=q.hands=false;q.move='';q.sole=null;q.goal=q.run=null;q.vx=q.vz=q.ax=q.az=0}
   all.forEach(o=>{o.next=0;o.run=null})
   emit((q.i<0?'':sideName[us]+' · ')+q.name+' '+({slide:behind?'뒤에서 들어간 태클, 반칙입니다':'태클이 늦었습니다. 반칙입니다',trip:'다리를 걸었습니다. 반칙입니다',pull:'유니폼을 잡아 역습을 끊습니다. 영리한 반칙입니다',keeper:'골키퍼가 넘어뜨렸습니다. 반칙입니다'}[how]),'foul',us)
 }
 /* ---------- a shoot-out ----------
    kickOff the spot, one at a time: the ball on the mark, one man, one keeper, and everybody else on the halfway line. The kick itself is the same as for any penalty in a match.
    spot(s,i) sets one up for the i-th man of side s; shoot tells who takes it and, once it is decided, how it went: goal, save, wide, high, post or bar. */
 function spot(s,i){
   clearPlay();resetTrick();verdict=null;goalKick=null;hold=null;free=false;assist=null;chain=0;attack=s;turn=clock
   // Every kick goes to the same end, so for every other one the match is turned round.
   if(group[s][0].d<0)all.forEach(o=>o.d=-o.d)
   const p=group[s][i+1],k=group[1-s][0],c={kind:'restart',foul:'pen',shoot:true,how:'',touch:false,p,x:13.25,z:0,spot:{x:14,z:0},from:{x:14,z:0,y:GROUND},at:clock-2,q:{},on:p,card:'',s:1-s,name:'',count:0},place=new Map()
   for(const g of [0,1]){let n=0;for(const o of group[g]){if(o.i<0||o===p)continue;place.set(o,[(g?1:-1)*.12,(g?1:-1)*(1.05+n++*.78)])}}
   place.set(group[s][0],[12.6,-8.7]);place.set(k,[19.55,0]);place.set(p,[9.4,.5])
   for(const o of all){const [x,z]=place.get(o);if(o.off&&!o.gone){o.off.t=99;o.z=13;walkOff(o)}if(o.off)continue
     Object.assign(o,{x,z,vx:0,vz:0,ax:0,az:0,kick:0,prep:0,dive:0,leap:0,slide:null,slideT:0,fallT:0,beat:0,round:null,run:null,goal:null,next:0,back:false,out:false,hands:false,thrown:false,through:-9,restartExit:false});o.heading=Math.atan2(14-x,-z)}
   Object.assign(ball,{...c.spot,y:GROUND});shoot={p,k,place,c,at:clock,end:''}
   stop(1.5,()=>{Object.assign(ball,{...c.spot,y:GROUND});take(p,'restart');placeRestart(p,c.spot,'shootout');assist=null;free=true;hold=c;c.ready=clock;decision=.75+random()*.5;p.back=false},'승부차기');scene=c;marks[0]=marks[1]=null
 }
 // Nobody runs in for the rebound. The two who matter do what they always do.
 function shootMove(p){
   const c=shoot
   if(p===c.k&&!c.end){if(scene)drive(p,19.55,.3*Math.sin(clock*5),2.4,false);else guard(p);return}
   const [x,z]=p===c.p&&!c.end?[c.c.x,0]:p===c.p||p===c.k?[p.x,p.z]:c.place.get(p),dx=x-p.x,dz=z-p.z,l=hyp(dx,dz),v=p===c.p&&(hold||flight)?0:l>.12?Math.min(p===c.p?2.4:1.3,l*2.4):0
   const wx=l?dx/l*v:0,wz=l?dz/l*v:0,k=Math.min(1,dt*6);p.vx+=(wx-p.vx)*k;p.vz+=(wz-p.vz)*k;p.ax=p.az=0;p.x+=p.vx*dt;p.z+=p.vz*dt
 }
 // While the whistle has gone: the ball is brought to the spot, and a man sent off is given time to leave.
 function deadTime(){
   const c=scene,t=clock-c.at;if(t<1.1){const k=Math.max(0,1-3*dt);c.from.vx=(c.from.vx||0)*k;return}
   const k=Math.min(1,(t-1.1)/.5);ball.x=c.from.x+(c.spot.x-c.from.x)*k;ball.z=c.from.z+(c.spot.z-c.from.z)*k;ball.y=GROUND+(c.from.y-GROUND)*(1-k)
   const u=clock-(c.since??c.at);if(delay<=0&&u<9&&(c.q.off&&!c.q.gone&&Math.abs(c.q.z)<9.95||c.foul!=='fk'&&u<8&&all.some(p=>p.i>=0&&!p.off&&p!==c.p&&!p.fallT&&c.p.d*p.x>c.p.d*c.spot.x-3)))delay=dt
 }
 function walkOff(p){
   p.off.t=(p.off.t||0)+dt;p.slide=null;p.slideT=p.fallT=p.leap=p.dive=p.kick=p.prep=p.sweep=p.lean=0;p.back=p.hands=false;p.move='';p.sole=null;
   if(p.off.t<.7){p.vx=p.vz=p.ax=p.az=0;return}
   if(p.z<12.6&&p.off.t<14){stride(p,p.off.exitX??=(clamp(p.x,-17,17)),13.4,2.7);p.x=clamp(p.x,-19.4,19.4);return}
   // Whoever comes on for him waits by the line, and is already on the team sheet.
   const t=teams[p.s],i=p.i,pos=slots(p.s)[i],worth=o=>(o.ca||100)-Math.max(0,70-o.energy)*.65+(o.pos===pos?12:0);let j=-1
   t.forEach((o,n)=>{if(n>4&&o.card!==2&&(j<0||worth(o)>worth(t[j])))j=n})
   p.gone=true;p.vx=p.vz=0;p.z=14.5;p.heading=Math.PI
   if(j>0&&t[i]===p.off.info){[t[i],t[j]]=[t[j],t[i]];emit(sideName[p.s]+' · '+t[i].name+' 투입 대기, 2분 뒤 또는 실점하면 들어갑니다','bench',p.s)}
   else if(j<0)p.off.left=Infinity
 }
 function comeOn(p){
   if(p.info.card===2){p.off.left=Infinity;return}
   p.off=null;p.gone=false;p.slide=null;p.slideT=p.fallT=p.leap=p.dive=p.kick=p.prep=p.sweep=p.lean=0;p.x=-p.d*5.7;p.z=9.5;p.vx=p.vz=p.ax=p.az=0;p.goal=p.run=null;p.next=0;p.beat=0;marks[p.s]=null;out(p,'투입, 다시 여섯 명이 됩니다','bench')
 }
 // Playing time only: nothing is served while the ball is dead.
 const serve=()=>{for(const g of group)for(const p of g)if(p.off&&p.gone&&(p.off.left-=1)<=0)comeOn(p)}
 const evenUp=s=>{const c=1-s;if(outOf(c)>outOf(s)){const p=group[c].filter(p=>p.off&&p.off.left<Infinity).sort((a,b)=>a.off.left-b.off.left)[0];if(p){p.off.left=0;if(!p.gone){p.off.t=99;walkOff(p)}}}}
 // Where everyone stands for the kick. Local to each side, attacking to +x.
 function foulPlan(p,c){
   const who=c.p,d=who.d,sx=c.spot.x*d,x=forward(p),go=(tx,tz)=>[tx,tz,pace(p,hyp(tx-x,tz-p.z),.6)]
   if(p===who)return [c.x*d,c.z,dist(p,c)>2.5?RUN+.9:JOG]
   if(c.foul!=='fk'){
     // Everyone else behind the ball, five metres off and out of the area.
     const n=sidePlayers(p.s).filter(o=>o.i>=0&&o!==who).indexOf(p),line=sx-5.5
     return p.s===who.s?go(line-(n>1?1.5:.1),[-2.3,2.3,-6.2,6.2][n]??0):go(-(line-(n>2?1.6:.35)),[0,-4.2,4.2,-8,8][n]??0)
   }
   if(p.s===who.s){const [tx,tz]=spotAt(p.s,p.spot,sx,c.spot.z);return go(tx,tz)}
   const back=-sx,gx=-20,l=hyp(gx-back,c.spot.z)||1,ux=(gx-back)/l,uz=-c.spot.z/l,w=c.wall?c.wall.indexOf(p):-1
   if(w>=0){const r=Math.min(5.1,l-.6),o=(w-(c.wall.length-1)/2)*.58;return go(back+ux*r-uz*o,c.spot.z+uz*r+ux*o)}
   const q=assignMarks(p.s).map.get(p);let tx=q?-forward(q):back-6,tz=q?q.z:c.spot.z*.5;const m=hyp(gx-tx,tz)||1;tx+=(gx-tx)/m*1.5;tz-=tz/m*1.5
   const ox=tx-back,oz=tz-c.spot.z,g=hyp(ox,oz)||1;if(g<5.1){tx=back+ox/g*5.1;tz=c.spot.z+oz/g*5.1}
   return go(Math.max(tx,-19),clamp(tz,-9.3,9.3))
 }
 // One man, one ball, one keeper.
 function spotKick(p,c){
   const {s,d}=p,ten=c.foul==='ten',fin=p.info.f+lift(p)+echo(p,'finish'),r=hyp(20-forward(p),p.z),side=random()<.5?-1:1
   stats[s].shots++;stats[s][ten?'tens':'pens']++;stats[s].xg+=ten?.45:.77
   const z=side*(1.28+random()*.2)+(random()+random()-1)*clamp(ten?.88+(11-fin)*.09:.62+(11-fin)*.05,.25,1.7)
   kick(p,d*20,z,(ten?17.5:16.5)+random()*3+clamp((skill(p,'power')-11)*.24,-2,2.4),'shot',null,.07)
   flight.rise=Math.pow(random(),2)*(ten?1.75:1.55);flight.pen=c.foul;flight.spot=c
   // The keeper picks a side, and the good ones hide theirs better. From ten metres he has time to read it.
   flight.guess=random()<(ten?.66:clamp(.6-(fin-11)*.012,.5,.66))?Math.sign(z)||1:-(Math.sign(z)||1)
   mode=ten?'10m 킥':'페널티킥';out(p,ten?'10m 킥, 골키퍼와 단둘입니다!':'페널티킥, 찹니다!','shot')
 }
 // Close enough for a shot: round the wall, over it, or a pass if there is nothing to aim at.
 function freeKick(p,c){
   const {s,d}=p,x=forward(p),r=hyp(20-x,p.z),foes=sidePlayers(1-s);if(r>15.5||Math.abs(p.z)>(20-x)*1.7+1)return false
   const fin=.5*(p.info.f+skill(p,'long'))
   if(random()>clamp(.86-.05*Math.max(0,r-7)+(skill(p,'long')-11)*.035+.12*asked(p,'finish','shot')+.1*duty(p,'shot'),.12,.93))return false
   const best=[-1.35,-.7,.7,1.35].map(z=>({z,open:Math.min(...foes.map(q=>lane(p,{x:d*20,z},q)))+random()*.25})).sort((a,b)=>b.open-a.open)[0],over=best.open<.62&&random()<.62
   const near=clamp(.34-.02*r+.02*(fin-11),.05,.4);stats[s].shots++;stats[s].fkShots++;stats[s].xg+=near
   kick(p,d*20,best.z+(random()+random()-1)*clamp(.3+r*.055+(11-fin)*.07,.3,2),18+random()*4+clamp((skill(p,'power')-11)*.25,-2,2.4),'shot',null,.08)
   flight.rise=over?1.55+random()*.85:Math.pow(random(),2)*1.9;flight.fk=true;mode='프리킥';out(p,over?'프리킥, 벽 위로 감아 찹니다!':'프리킥을 직접 노립니다!','shot');return true
 }
 // Before anyone tackles: is it worth going to ground, or giving the foul away?
 function defendHard(p){
   const x=forward(p),v=hyp(p.vx,p.vz);if(v<2.4||p.back)return false
   for(const q of sidePlayers(1-p.s)){
     if(q.beat>0||q.slide||q.fallT||q.off||q.i<0)continue
     const g=dist(q,p);if(g>2.4)continue
     const booked=q.info.card===1,care=(booked?.3:1)*(1+.4*tackling(q)+.35*likes(q,'bite')),gap=stats[q.s].goals-stats[p.s].goals,box=inBox(x,p.z)
     if(x>2&&g>.75&&clock>(q.dare||0)&&through(p,q)){
       // Nobody else can stop him. Going to ground may save it, or cost a penalty and more.
       q.dare=clock+.8;if(random()<clamp(.2*slideCaution(q,p)*care*(gap<-2?.6:1),.002,.8)){lunge(q,p,'last');return false}
     }else if(g<1.3&&x>-11&&x<9.5&&v>3.3&&!box&&clock-turn<4.5&&clock>(q.dare||0)&&clock>p.safe){
       // A counter with the back door open: a small foul now is cheaper than a goal later.
       const rest=sidePlayers(q.s).filter(o=>o!==q&&-forward(o)>x+.6).length
       if(rest<2){q.dare=clock+1.1;const full=fouls[q.s]>=5?.2:fouls[q.s]===4?.7:1
         if(random()<clamp((.2+.022*(skill(q,'mind')-11)+.2*told(q.s,'foul')+(rest?0:.12))*full*(booked?.12:1)*(Math.abs(gap)>3?.4:1),0,.75)){foul(q,p,'pull');return true}}
     }else if(g>.95&&g<2.2&&v>3.1&&clock>p.safe&&random()<dt*.17*care*slideCaution(q,p))lunge(q,p,q.beat>-.6&&-forward(q)<x?'late':'win')
   }
   return false
 }
 function step(){
 clock+=dt;soles()
 if(hold&&!free)hold=null
 if(play&&clock>play.until)clearPlay()
 if(delay>0){
   if(scene?.hurry)fetchBall()
   if(verdict&&clock-verdict.at<2.6&&!scene?.got)settle()
   movement();advanceRolling();delay-=dt
   if(rolling)delay=Math.max(delay,.12)
   if(scene?.foul)deadTime()
   if(scene?.subs)substitutions()
   // A restart waits until the taker has actually reached the ball.
   if(scene?.p&&scene.kind==='restart'&&delay<=0&&dist(scene.p,scene)>.75&&clock-(scene.since??scene.at)<(scene.foul?9:4.5))delay=dt
   // The keeper takes a goal kick from his own area, so a keeper who was up the pitch walks back first.
   if(goalKick&&scene?.kind==='restart'&&!scene.p&&delay<=0&&forward(group[goalKick.s][0])>-15&&clock-scene.at<6)delay=dt
   if(delay<=0){const go=restart;scene=null;go()}
   return}
 if(verdict&&clock-verdict.at>2.9)verdict=null
 if(!hold&&!flight?.spot)serve()
 stats[attack].pos++
 movement();advanceRolling()
 // A slide can end the move, or bring the whistle.
 if(delay>0)return
 if(flight?.wind){prepare(flight);return}
 if(flight){travel();return}
 const p=owner
 held+=dt
 if(p.hands){
   carry(p)
   if(held>=decision&&(!goalKick||behindBall(p.s)||held>7))distribute(p)
   return
 }
 if(restartMark?.p===p){
   Object.assign(ball,{x:restartMark.x,z:restartMark.z,y:GROUND})
   if(restartMark.ready&&held>=decision)choose(p)
   return
 }
 if(swap&&swapStep())return
 dribble(p)
 if(!free&&p.i>=0&&held>.2&&defendHard(p))return
 if(!trick&&p.i>=0)tryMove(p)
 if(trick)skillTouch(p)
 if(!p.hands&&held>.28){
 const q=free?null:group[1-p.s].find(q=>q.beat<=0&&available(q)&&!q.slide&&!q.fallT&&dist(q,ball)<(q.i<0?1.1:1.02))
 // Defenders jockey first. A tackle is a separate, less frequent action.
 if(q){
   const bite=tackling(q),hunts=tactic(q.s)===1&&duty(q,'press')>=0,early=tactic(p.s)===2,
   // Against men who let the ball go early there is less for a presser to win.
   press=(hunts&&!early?1+.75*legsFor(q):1)*(tactic(q.s)===1&&early?.5:1)*(1+.42*bite)*(1+.12*asked(q,'press','press')+.32*duty(q,'press'))*(1+urge(q,'press'))
   const power=skill(q,'strength')-skill(p,'strength')
   const exposed=carryLoad(p)*clamp((dist(p,ball)-.44)/.27,0,1)
   const rate=(1+.85*exposed)*(1+.4*likes(q,'bite'))*(p.back?(q.x-p.x)*p.d<.05?.24:.1:trick?0:hyp(p.vx,p.vz)>4.4?.5:.62)*press*(group[p.s][0].out?.4:1)*Math.max(.3,1+(skill(q,'tackle')-11)*.045+power*(p.back?.09:.035))
   if(q.i<0&&random()<dt*2.4){take(q,'steal');return}
   const zone=dangerOf(p),caution=zone===2?.32:zone===1?.58:1,attempt=zone&&q.i>=0?caution+(1-caution)*exposed:1
   if(clock>p.safe&&random()<dt*rate*attempt){
     const win=clamp(.52+(skill(q,'tackle')-skill(p,'dribble'))*.034+power*.022+(q.info.energy-p.info.energy)*.002-.055*bite-.04*likes(q,'bite'),.2,.82)
     const heavy=clamp(1+.3*bite+.3*likes(q,'bite')-(skill(q,'tackle')-11)*.05-(skill(q,'mind')-11)*.035,.4,1.9)*(q.info.card===1?.6:1)*caution
     if(random()<win){
       // The leg first, then the ball: that is still a foul.
       if(q.i>=0&&random()<.1*heavy){foul(q,p,'trip');return}
       take(q,'steal');return}
     // He missed the ball. Now and then he does not miss the leg.
     if(q.i>=0&&random()<.3*heavy){foul(q,p,'trip');return}
     // He flew in and missed: out of the game a little longer.
     q.beat=.7+.3*bite+.2*likes(q,'bite')+(hunts?.4:0)+.2*Math.max(0,asked(q,'press','press'));out(p,'압박을 벗겨냅니다','dribble')
   }
 }}
 if(!trick&&held>=decision)choose(p)
 }
 kickoff(0)
 // After half-time the teams change ends. Every direction comes from p.d, so turning that turns the whole match.
 const secondHalf=(first=1)=>{all.forEach(p=>p.d=-p.d);fouls[0]=fouls[1]=0;kickoff(first)}
 // From the foul until the ball is played, and for a kick from the spot until it is decided, the clock stands still.
 const whistle=()=>scene?.foul?scene:hold&&free?hold:flight?.spot||null
 // Everyone in place at once, for those who do not want to wait.
 function hurryFoul(){
   const c=scene;all.forEach(p=>{p.slide=null;p.slideT=p.fallT=0;if(p.off&&!p.gone){p.off.t=99;p.z=13;walkOff(p)}});if(c.p.off)c.p=nearest(men(c.p.s),c)
   for(const p of all)if(!p.off&&p.i>=0){const [x,z]=foulPlan(p,c);p.x=x*p.d;p.z=z;p.vx=p.vz=0;p.next=0;p.heading=Math.atan2(c.spot.x-p.x,c.spot.z-p.z)}
   c.at=Math.min(c.at,clock-2);delay=Math.min(delay,.1)
 }
 // Playing time, handed out by whoever keeps the match clock.
 const together=n=>{for(const s of [0,1]){const on=men(s).filter(p=>!p.off);on.forEach((p,i)=>{for(let j=i+1;j<on.length;j++)duo(p,on[j]).t+=n})}}
 return {step,pairs,acts,pass(p,q){if(owner!==p)return;const e=meetPoint(p,q);kick(p,e.x,e.z,passSpeed(dist(p,e)),'pass',q,.1);flight.want=e},together,get linked(){return linked},kickoff,secondHalf,spot,get shoot(){return shoot},get clock(){return clock},get keepers(){return [group[0][0],group[1][0]]},get ends(){return group[0][0].d},all,ball,stats,get flight(){return flight},get result(){return verdict},get play(){return play},get party(){return scene?.style?{p:scene.p,style:scene.style,t:scene.pose?clock-scene.pose:-1,since:clock-scene.at}:null},get hurry(){return scene?.hurry?{p:scene.p,got:!!scene.got,down:!!scene.down}:null},skip(){if(scene?.style||scene?.hurry)delay=Math.min(delay,.05);else if(scene?.subs)skipSubs();else if(scene?.foul)hurryFoul()},substitute,rollingSubstitute,finishRollingSubs,get subs(){return activeSubs()},get changing(){return changing()},get rollingSub(){return !!rolling},get subbing(){return !!scene?.subs?.some(v=>v.stage!=='done')},get touch(){return scene?.kind==='restart'&&!(scene.foul&&clock-scene.at<(scene.card?2.9:1.8))},get whistle(){return whistle()},get fouls(){return fouls},short(s){return outOf(s)},benched(s,i){const p=group[s][i+1];return p?.off||null},get mode(){return mode},get attack(){return attack},get restartingKeeper(){return !!goalKick&&!!owner?.hands},get owner(){return owner},get empty(){return !!flight?.empty},get elapsed(){return clock}}
}
