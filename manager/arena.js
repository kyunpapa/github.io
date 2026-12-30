// 3D stadium. Colours come from the club crest: deep green, deep red, gold and white.
// What the big screen says above the score: the round and the half, not the seconds, so it is painted a handful of times a match.
const screenLine=()=>typeof tie!=='undefined'&&tie&&onWorld(tie.c)?WORLD_STAGES[tie.c.cupDay.stage]+(so?', 승부차기':k===TOTAL?', 경기 종료':half?', 휴식':k?', '+legName():''):''
// Visual response only. Preserve simulation coordinates and planted feet.
function balancePose(f,h,speed,dt,reset){
 const d=h-(f.lastHeading??h),t=Math.max(.001,dt)
 const brake=Math.min(1,Math.max(0,((f.lastSpeed??speed)-speed)/t-2)/10)
 const turn=Math.max(-1,Math.min(1,Math.atan2(Math.sin(d),Math.cos(d))/t/5))*Math.min(1,speed/2)
 if(reset||f.lastHeading==null){f.stopWeight=f.cutWeight=0;f.gaze=null}
 else if(dt>0){
   f.stopWeight+=(brake-f.stopWeight)*(1-Math.exp(-(brake>f.stopWeight?24:7)*dt))
   f.cutWeight+=(turn-f.cutWeight)*(1-Math.exp(-14*dt))
 }
 f.lastHeading=h;f.lastSpeed=speed
}
function futsalPose(f,guarding,lateral,brace,foot,weight,dt,reset){
 const blend=reset?1:1-Math.exp(-13*dt)
 const target=guarding?Math.max(-1,Math.min(1,lateral/1.65)):0
 f.shuffle=(f.shuffle||0)+(target-(f.shuffle||0))*blend
 f.cover=(f.cover||0)+((guarding?1:0)-(f.cover||0))*blend
 f.shield=weight*brace*(foot<0?-1:1)
 f.slide=weight*(1-brace)*f.shuffle
 f.mark=weight*(1-brace)*f.cover
}
// Limit pan lead during rapid passes and ease closer around the attacking third.
function broadcastFrame(frame,x,z,dx,dz,dt){
 const limit=(v,r)=>Math.max(-r,Math.min(r,v))
 const mix=1-Math.exp(-5*dt)
 frame.x+=(limit(dx*.85,2.4)-frame.x)*mix
 frame.z+=(limit(dz*.55,1.4)-frame.z)*mix
 frame.zoom+=(Math.max(0,Math.min(1,(Math.abs(x)-8)/9))*(1-Math.min(1,Math.abs(z)/13))-frame.zoom)*(1-Math.exp(-2*dt))
}
// Local ankle target in metres. The ball stays entirely under simulation control.
function touchTarget(p,owned,x,y,z,r,speed){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 if(!p.foot||p.sole||p.leap||p.hands||p.thrown&&p.kick>0)return null
 const strike=p.kick>0
 if(strike){
   const t=clamp(1-p.kick/.28,0,1)
   if(t>=.36||y>.48)return null
   const pass=p.power<.9
   return {x:p.foot*(pass?.19:.14),z:.51-r-.17+.26*t,y:.133+.13*t,open:pass?.48:.06,w:Math.cos(t*Math.PI/.72)**2}
 }
 if(!owned||p.back||p.prep||speed<.32||y>.29||z<.19||z>.72||Math.abs(x)>.33)return null
 const phase=(p.touch||0)*Math.PI
 const pulse=Math.max(0,Math.cos(phase*2))**2
 const w=.84*pulse*clamp((.70-z)/.22,0,1)*clamp(speed/1.25,0,1)
 return w<.01?null:{x:clamp(x+.025*p.foot,-.23,.23),y:clamp(y-.045,.095,.17),z:clamp(z-r-.17,.025,.32),open:.09,w}
}
function arena(field){
 const enhanced=new URLSearchParams(location.search).get('motion')!=='0'
 const detail=enhanced&&new URLSearchParams(location.search).get('motion')!=='1'
 const modern=detail&&new URLSearchParams(location.search).get('motion')!=='2'
 const frame={x:0,z:0,zoom:0,attack:0}
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1.57,.1,180),renderer=new T.WebGLRenderer({antialias:true})
 const crisp=matchMedia('(pointer:fine)').matches
 let sharp=Math.min(devicePixelRatio,crisp?2:1.75),slow=0;renderer.setPixelRatio(sharp)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 field.append(renderer.domElement)
 const fillLight=new T.DirectionalLight(0xcde5ff,.58)
 fillLight.position.set(-7,8,-12)
 const level=document.getElementById('renderLevel'),note=document.getElementById('renderNote')
 let mode='auto',economy=false
 const venue=buildVenue(scene,renderer,T,crisp),nets=venue.nets,white=0xffffff,navy=0x1b2c1f
 const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,8)
 const b=(color,x,y,z,w,h,d,geo=box)=>{const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.7}));o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);return o}
 const figure=figures(T,undefined,detail,modern),stride=gait(T),kits=[HOME_KIT,AWAY_KIT],players=[]
 // Share the contact texture across the squad.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32)
 fade.addColorStop(0,'rgba(12,20,25,.36)');fade.addColorStop(1,'rgba(12,20,25,0)')
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
 const groundMap=new T.CanvasTexture(canvas),groundGeo=new T.PlaneGeometry(1.12,.83)
 // Six more bodies, three a side, wait off the pitch for substitutions.
 for(let j=0;j<18;j++){
 const extra=j>=12,side=extra?+(j>=15):+(j>=6),i=extra?j%3:j%6-1,f=figure(scene)
 const label=document.createElement('span');field.append(label);label.className='tag t'+side
 if(enhanced){
   f.contact=new T.Mesh(groundGeo,new T.MeshBasicMaterial({map:groundMap,transparent:true,depthWrite:false}))
   f.contact.rotation.x=-Math.PI/2;f.contact.position.y=.009;f.root.add(f.contact)
 }
 f.root.rotation.y=side?-1.2:1.2
 players.push({...f,phase:j*2.4,side,i,label,worn:'',leanX:0,leanZ:0,px:0,pz:0})
 }
 let roughnessMap
 function kitFinish(){
   if(roughnessMap)return roughnessMap
   const pad=document.createElement('canvas');pad.width=pad.height=512
   const ctx=pad.getContext('2d')
   ctx.fillStyle='#ededed';ctx.fillRect(0,0,512,512)
   for(const [zone,value] of Object.entries(BODY.regions)){
     ctx.fillStyle=zone.startsWith('shoe')?'#858585':zone==='hair'?'#acacac':/^(arm|head|leg)/.test(zone)?'#bbbbbb':'#ededed'
     ctx.fillRect(...BODY.regions[zone])
   }
   roughnessMap=new T.CanvasTexture(pad);roughnessMap.flipY=false
   return roughnessMap
 }
 let lastShadow=-Infinity,lastDraw=-Infinity,windowStart=0,samples=0,slowWindows=0
 function quality(low){
   economy=low
   sharp=Math.min(devicePixelRatio,low?1.15:mode==='high'?2:crisp?2:1.5)
   renderer.setPixelRatio(sharp)
   renderer.shadowMap.enabled=!low
   if(low)scene.remove(fillLight);else scene.add(fillLight)
   for(const f of players){
     f.baseMat??=f.mesh.material
     if(!low)f.matchMat??=new T.MeshStandardMaterial({map:f.baseMat.map,roughness:.92,roughnessMap:kitFinish(),metalness:0,side:T.DoubleSide})
     f.mesh.material=low?f.baseMat:f.matchMat
   }
   venue.surfaceQuality(!low)
   note.textContent=low?'가벼운 효과':'입체 조명 · 표면 질감'
   slow=0;windowStart=samples=slowWindows=0;lastShadow=lastDraw=-Infinity;resize()
 }
 if(modern){
   document.getElementById('renderOptions').hidden=false
   try{const saved=localStorage.getItem('jfc.graphics');if(['auto','low','high'].includes(saved))mode=saved}catch{}
   level.value=mode
   level.onchange=()=>{mode=level.value;try{localStorage.setItem('jfc.graphics',mode)}catch{}quality(mode==='low')}
   quality(mode==='low')
 }
 venue.colours(HOME_KIT.shirt,AWAY_KIT.bib);venue.go('out')
 const podium=trophyStage(T,scene,renderer)
 const ball=b(white,0,.25,0,BALL_R,BALL_R,BALL_R,new T.IcosahedronGeometry(1,2))
 const panels=new T.IcosahedronGeometry(1,0).attributes.position
 const seen=new Set(),patch=new T.CircleGeometry(.34,5),ink=new T.MeshBasicMaterial({color:navy})
 for(let j=0;j<panels.count;j++){
   const n=new T.Vector3().fromBufferAttribute(panels,j)
   const id=n.toArray().join(',')
   if(seen.has(id))continue
   seen.add(id)
   const panel=new T.Mesh(patch,ink);panel.position.copy(n).multiplyScalar(.996)
   panel.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n)
   ball.add(panel)
 }
 ball.castShadow=true
 // A dark rim, so the ball never melts into a white line. From far off the ball is drawn larger than it is.
 const rim=new T.Mesh(new T.IcosahedronGeometry(1.15,2),new T.MeshBasicMaterial({color:0x0c1410,side:T.BackSide}));ball.add(rim);let big=1
 // The other balls lie about only before kick-off.
 const spare=[]
 const shadow=b(0x2c3a24,0,.012,0,.15,.004,.13,orb);shadow.material.transparent=true;shadow.material.opacity=.55
 // A short streak behind a struck ball, so a shot reads as a shot.
 const trail=new T.Mesh(new T.CylinderGeometry(.12,.015,1,10,1,true),new T.MeshBasicMaterial({color:white,transparent:true,opacity:.55,depthWrite:false}))
 trail.visible=false;scene.add(trail);const tail=[],up=new T.Vector3(0,1,0)
 const marker=new T.Mesh(new T.RingGeometry(.62,.72,48),new T.MeshBasicMaterial({color:white,side:T.DoubleSide,transparent:true,opacity:.95}))
 marker.rotation.x=-Math.PI/2;scene.add(marker)
 const arrows=[0x910012,0x26462c].map(color=>{
   const arrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),1,color)
   arrow.visible=false;scene.add(arrow);return arrow
 })
 function drawRun(arrow,p,x,z){
   const dir=new T.Vector3(x-p.x,0,z-p.z),len=dir.length()
   if(len<1.5)return
   arrow.position.set(p.x,.16,p.z);arrow.setDirection(dir.normalize())
   arrow.setLength(len,.8,.68);arrow.visible=true
 }
 const cardOf=new T.Mesh(new T.PlaneGeometry(.3,.42),new T.MeshBasicMaterial({color:'#ffd21f',side:T.DoubleSide}));cardOf.visible=false;scene.add(cardOf)
 let raise=0,rise=0,aside=0,slid=0,cam=0,enabled=true,previous=0,routes=false
 const follow=new T.Vector3(),goal3=new T.Vector3(),hand=new T.Vector3(),lens={on:false,at:new T.Vector3(),to:new T.Vector3()}
 function resize(){if(!field.clientWidth)return;renderer.setSize(field.clientWidth,field.clientHeight,false);camera.aspect=field.clientWidth/field.clientHeight;camera.updateProjectionMatrix()}
 const watcher=new ResizeObserver(resize);watcher.observe(field)
 const mix=(a,b,t)=>a+(b-a)*t,mixTo=(a,b,t)=>a+(b-a)*Math.min(1,t)
 // Use sustained frame intervals, ignoring pauses and background tabs.
 function adapt(now,active){
   if(!active||now-lastDraw>180){windowStart=now;samples=slowWindows=0;return}
   samples++
   const span=now-windowStart
   if(span<1200)return
   const fps=samples*1000/span
   windowStart=now;samples=0
   slowWindows=fps<42?slowWindows+1:0
   if(slowWindows<2)return
   slowWindows=0
   if(sharp>1.25){sharp=1.25;renderer.setPixelRatio(sharp)}
   else if(fps<35&&!economy)quality(true)
 }
 function draw(now,{live,before,alpha,started,scale,quiet,demo,paused}){
 if(!enabled||!field.clientWidth)return
 const mobileAuto=modern&&!crisp&&mode==='auto'
 if(paused&&!crisp&&now-lastDraw<65)return
 if(mobileAuto)adapt(now,!paused&&!quiet&&started&&!demo&&!live.show)
 lastDraw=now
 const dt=Math.min(.06,(now-previous)/1000);previous=now
 const time=dt*scale
 if(!mobileAuto&&!paused){
   slow=dt>.037?slow+1:Math.max(0,slow-.5);if(modern&&mode==='auto'&&!economy&&slow>75)quality(true)
   if((!modern||mode==='auto')&&slow>45&&sharp>1.25){sharp=Math.max(1.25,sharp-.25);slow=-60;renderer.setPixelRatio(sharp);resize()}
 }
 // Refresh shadows at roughly 30 Hz in wide shots. Keep close-ups full rate.
 const limitShadow=mobileAuto&&cam===0&&!live.show&&!live.party&&!live.whistle&&!live.shoot&&!live.subs&&!(live.result&&live.elapsed-live.result.at<1.5)
 renderer.shadowMap.autoUpdate=!limitShadow
 if(!limitShadow||now-lastShadow>=31){renderer.shadowMap.needsUpdate=true;lastShadow=now}
 arrows.forEach(a=>a.visible=false)
 const c=live.play
 if(c&&routes&&started&&live.owner!==undefined&&!quiet){
   if(c.stage!=='finish'&&c.stage!=='turn')drawRun(arrows[0],c.runner,c.runX*c.runner.d,c.runZ)
   const bx=live.ball.x*c.far.d
   drawRun(arrows[1],c.far,c.far.d*Math.min(17.7,Math.max(6,bx+10)),-c.wing*(bx>4?1.95:5.7))
 }
 const outcome=live.result
 if(live.all[0].d)venue.turn(live.all[0].d<0)
 if(live.stats&&venue.size[0]===3)venue.screen({a:live.stats[0].goals,b:live.stats[1].goals,names:['할라피뇨',kits[1].word],crests:[kits[0].seal||'crests/jalapeno.svg',kits[1].crest],line:screenLine()})
 if(live.stats&&!venue.size[0])venue.score(live.stats[0].goals,live.stats[1].goals,[kits[1].bib?'그린':'할라피뇨',kits[1].bib?'레드':kits[1].word])
 venue.tick(now,outcome?.kind==='goal'&&live.elapsed-outcome.at<6||live.party)
 for(const {s,mesh,thread} of nets){
   const hit=outcome?.kind==='goal'&&outcome.d===s
   const age=hit?live.elapsed-outcome.at:0
   mesh.scale.x=hit?1+.28*Math.sin(Math.min(1,age/.5)*Math.PI)*Math.exp(-age*2):1
   thread.color.setHex(hit?0xf4d99f:0xffffff);thread.opacity=hit?.95:.42
 }
 const carrier=live.owner
 marker.visible=!!carrier
 const at=(p,j)=>before?.all[j]&&Math.hypot(p.x-before.all[j].x,p.z-before.all[j].z)<1?{x:mix(before.all[j].x,p.x,alpha),z:mix(before.all[j].z,p.z,alpha)}:p
 const near=before&&Math.hypot(live.ball.x-before.ball.x,live.ball.z-before.ball.z)<2?before.ball:live.ball
 const bx=mix(near.x,live.ball.x,alpha),by=mix(near.y,live.ball.y,alpha),bz=mix(near.z,live.ball.z,alpha)
 if(carrier){const c=at(carrier,live.all.indexOf(carrier));marker.position.set(c.x,.03,c.z)}
 const v=ball.position
 ball.rotation.z-=(bx-v.x)/BALL_R
 ball.rotation.x+=(bz-v.z)/BALL_R
 v.set(bx,by,bz)
 for(let j=0;j<18;j++){
 const player=players[j],{root,body,torso,head,limbs,side,i,label}=player,change=j<12?live.subs?.find(v=>v.p===live.all[j]):live.subs?.find(v=>v.s===side&&v.n===i),p=j<12?live.all[j]:change?.ghost
 player.idle=!p||!!p.gone;if(player.idle){root.visible=false;label.hidden=true;player.fly=null;player.lastHeading=undefined;player.exitWeight=0;continue}if(p.off){player.fly=null;player.lie=0}
 label.classList.toggle('on',carrier===p);const number=i<0?1:p.no??p.info?.no??''
 const worn=p.name+'/'+number+'/'+kits[side].shirt+kits[side].word+(kits[side].back||'')+(p.info?.tipsy??p.tipsy??0);if(player.worn!==worn){player.worn=worn;player.dress({kit:kits[side],gk:i<0,number,name:i<0?'골키퍼':p.name,flush:!!(p.info?.tipsy??p.tipsy)})}
 const cond=i<0?undefined:p.cond??p.info?.cond,shown=cond===undefined||cond===2?'':String(cond);if(label.dataset.cond!==shown)label.dataset.cond=shown
 const booked=String(p.card??p.info?.card??'');if(label.dataset.card!==booked)label.dataset.card=booked
 const heard=!live.show&&p.info?.react&&heardNow(p.info),text=heard?'"'+heard+'"':i<0&&p.hands&&!live.show?'GK · 확보':i<0&&p.out&&!live.show?'GK · 파워플레이':p.move?p.name+' · '+p.move:p.name;player.plain=p.name;if(label.textContent!==text)label.textContent=text
 const spot=at(p,j),step=Math.hypot(spot.x-player.px,spot.z-player.pz);player.px=spot.x;player.pz=spot.z
 root.position.set(spot.x,0,spot.z)
 const speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/5.4),sin=Math.sin(p.heading),cos=Math.cos(p.heading)
 // Split the velocity and acceleration into the body's own directions.
 const ahead=(p.vx*sin+p.vz*cos)/(speed||1),aside=(p.vx*cos-p.vz*sin)/(speed||1)
 const settle=1-Math.exp(-9*dt),push=(p.ax||0)*sin+(p.az||0)*cos,bank=(p.ax||0)*cos-(p.az||0)*sin
 player.leanX+=(T.MathUtils.clamp(push*.036,-.22,.24)-player.leanX)*settle
 player.leanZ+=(T.MathUtils.clamp(-bank*.05,-.3,.3)-player.leanZ)*settle
 const exiting=!!p.off,exitWeight=player.exitWeight=T.MathUtils.lerp(player.exitWeight||0,exiting?1:0,1-Math.exp(-10*time));
 const holding=!!p.hands
 const throwing=i<0&&p.kick>0&&!!p.thrown
 const release=throwing?p.kick/.28:0
 const followThrough=!throwing&&p.kick>0?1-p.kick/.28:0
 const plant=p.prep?Math.min(1,p.prep*3):!throwing&&p.kick>0?Math.min(1,p.kick/.13):0
 const kick=plant*p.power
 root.rotation.y=p.heading
 const guarding=i>=0&&live.attack!==undefined&&live.attack!==side&&speed<3.4&&Math.hypot(p.x-live.ball.x,p.z-live.ball.z)<5
 // Mirror the keeper's short set steps. Fade out as a dive or throw begins.
 const setTarget=modern&&i<0&&!holding&&!throwing&&!p.out&&!player.fly&&!live.show&&live.attack===1-side?
   (p.setForShot?1:p.closing?.34:1-T.MathUtils.smoothstep(Math.hypot(v.x-spot.x,v.z-spot.z),2.5,10)):0
 player.setWeight=T.MathUtils.lerp(player.setWeight||0,setTarget,1-Math.exp(-14*time))
 const readyGK=player.setWeight
 const low=i<0&&!holding&&!p.out?.1+.052*readyGK:guarding?.085:.012
 player.crouch=T.MathUtils.lerp(player.crouch??low,low,settle)
 // Back to goal: low, wide arms, leaning into the man behind him. The sole on the ball: see gait.js.
 player.brace=T.MathUtils.lerp(player.brace||0,p.back?1:0,1-Math.exp(-8*time));const brace=player.brace
 const under=p.sole||(p.move==='발바닥 끌기'&&carrier===p?{kind:'drag'}:null);player.tread=T.MathUtils.lerp(player.tread||0,under&&!(p.prep&&under.kind!=='lay')?1:0,1-Math.exp(-(under?13:9)*time))
 if(under){const a=(v.x-spot.x)/root.scale.x,b=(v.z-spot.z)/root.scale.x,sg=p.foot||1,on=player.foot0??={};on.n=limbs.findIndex(l=>l.sign===sg);on.x=T.MathUtils.clamp(a*cos-b*sin,-.22,.22);on.z=T.MathUtils.clamp(a*sin+b*cos,-.12,.52);on.y=Math.min(.4,(v.y+(2*big-1)*BALL_R)/root.scale.x)}
 const tread=player.tread>.02&&player.foot0?{...player.foot0,w:player.tread}:null
 if(enhanced)balancePose(player,p.heading,speed,time,step>.9||player.actor!==p.name||!!live.show)
 const weight=detail&&i>=0&&!p.leap&&!live.show?(1-plant):0
 futsalPose(player,guarding,p.vx*cos-p.vz*sin,brace,p.foot,weight,time,step>.9||player.actor!==p.name)
 const {shield,slide,mark}=player
 player.actor=p.name
 const freedom=enhanced&&i>=0&&!p.leap&&!live.show?(1-plant)*(1-brace)*(1-player.tread):0
 const stop=freedom?freedom*player.stopWeight:0,cut=freedom?freedom*player.cutWeight:0
 const crouch=player.crouch+.075*brace+.048*stop+.018*Math.abs(cut)+.021*Math.abs(slide)+.014*Math.abs(shield),feint=p.lean||0,ends=p.d||(side?-1:1),sweep=(p.sweep||0)*ends
 // A dive: push off, stretch full length, land on the side, get up. A keeper already holding the ball gets up sooner.
 if(i<0&&Math.abs(p.dive)>.6&&!player.fly)player.fly={t:0,to:Math.sign(p.dive),way:Math.sign(p.dive)*ends}
 let fly=0,way=0,hop=0;if(player.fly){const f=player.fly;f.t+=time*(holding&&f.t>.5?1.5:1);way=f.way;const up=T.MathUtils.smoothstep(f.t,.02,.24),down=1-T.MathUtils.smoothstep(f.t,.68,1.2);fly=up*down;hop=f.t<.5?.24*Math.sin(Math.PI*Math.min(1,f.t/.5)):0;if(f.t>1.2)player.fly=null}
 player.lie=fly
 // He goes along his line, square to the pitch, whichever way he was looking.
 const off=ends*Math.PI/2-p.heading,face=p.heading+Math.atan2(Math.sin(off),Math.cos(off))*fly;root.rotation.y=face
 const gaitNow=stride(player,{speed,ahead,aside,step:Math.min(step,1),dt:time,run,hold:plant>.2?+(p.foot>0):-1,crouch,wide:(crouch>.05?.19:.1)+.018*mark+.025*Math.abs(shield)+.056*readyGK,bank:player.leanZ,lean:player.leanX,heading:face,dx:p.vx/(speed||1),dz:p.vz/(speed||1),time:live.elapsed,sole:tread})
 body.rotation.x-=.12*brace
 const {twist,load,turn}=gaitNow,breath=Math.sin(live.elapsed*2.2+j)
 if(fly){const roll=1.3*fly;body.rotation.x*=1-fly;body.rotation.z+=(way*roll-body.rotation.z)*fly;body.position.y+=(Math.max(.25,.95*Math.cos(roll))+hop-body.position.y)*fly}
 // Up for a header, neck and chest going through the ball.
 player.air=T.MathUtils.lerp(player.air||0,(p.leap||0)/.42,1-Math.exp(-20*time));body.position.y+=.32*player.air
 // The chest turns against the pelvis, more so at speed, and settles over a crouch when marking.
 torso.rotation.z=feint*.82+way*fly*.16-.05*gaitNow.moving*load-player.leanZ*.25
 torso.rotation.x=.04+.13*run+1.5*crouch+kick*(.16*(p.prep||0)-.2*Math.sin(Math.PI*followThrough)*(p.kick>0))+.008*breath+.42*player.air
 torso.rotation.y=feint*.78+(.12+.3*run)*gaitNow.moving*twist*ahead-.22*kick*p.foot*Math.cos(Math.PI*(p.prep||0))
 if(modern&&i<0&&p.closing&&!holding&&!fly)torso.rotation.x+=.08*run
 if(exiting){torso.rotation.x+=.18*exitWeight;torso.rotation.y*=1-exitWeight}
 torso.rotation.y+=.21*cut+.34*shield-.13*slide
 torso.rotation.z-=.09*cut+.095*slide-.075*shield
 if(player.contact)player.contact.material.opacity=1-.74*Math.max(player.air,fly)
 const eye=p.look||v,look=Math.atan2(eye.x-p.x,eye.z-p.z)-root.rotation.y
 head.rotation.y=T.MathUtils.clamp(Math.atan2(Math.sin(look),Math.cos(look)),-1,1)*.78-torso.rotation.y*.6
 if(enhanced){
   const target=head.rotation.y
   player.gaze=player.gaze==null?target:player.gaze+(target-player.gaze)*(1-Math.exp(-19*time))
   head.rotation.y=player.gaze
 }
 head.rotation.x=(carrier===p?.26:.04)-(torso.rotation.x+body.rotation.x)*.62
 if(exiting){head.rotation.x=T.MathUtils.lerp(head.rotation.x,.35,exitWeight);head.rotation.y*=1-exitWeight}
 player.solve(1)
 const scaleBody=root.scale.x,localX=(v.x-spot.x)/scaleBody,localZ=(v.z-spot.z)/scaleBody
 const touch=modern&&i>=0&&!live.show&&!fly&&!sweep&&!tread?
   touchTarget(p,carrier===p,localX*cos-localZ*sin,v.y/scaleBody,localX*sin+localZ*cos,BALL_R*big/scaleBody,speed):null
 // Absorb the touch through the upper body and counterbalance the moving leg.
 if(touch){torso.rotation.x+=.065*touch.w;torso.rotation.y-=p.foot*.085*touch.w}
 if(modern&&!live.show&&!fly&&!holding){
   const recover=1-plant
   head.rotation.x+=recover*(.018*breath+.025*load*run)
   torso.rotation.z+=.022*recover*twist*run
 }

 limbs.forEach(({leg,knee,foot,arm,elbow,sign},n)=>{
   if(fly){const lead=sign===-way,to=(o,k,v)=>o[k]+=(v-o[k])*fly;to(leg.rotation,'x',lead?-.75:.12);to(leg.rotation,'z',sign*(lead?-.16:.3));to(knee.rotation,'x',lead?1.15:.22);to(foot.rotation,'x',.5);to(foot.rotation,'z',0)}
   const sidestep=Math.max(0,sign*sweep);if(sidestep){leg.rotation.z+=sign*sidestep*.63;leg.rotation.x-=sidestep*.63;knee.rotation.x+=sidestep*.47}
   // The kicking leg: hip back and heel up, then the thigh leads, the knee snaps straight through the ball, and the leg follows on. The other foot stays planted.
   if(plant&&sign===p.foot){
     const t=p.prep||0,wind=Math.sin(Math.PI*Math.pow(t,.8)),after=p.kick>0?followThrough:0,swing=Math.sin(Math.PI*Math.min(1,after*1.15))
     const hip=mixTo(-.12,-.42,t)+p.power*(.95*wind-1.02*swing),flex=.3+p.power*(1.25*Math.sin(Math.PI*Math.pow(t,1.25))-.16*swing)
     leg.rotation.x+=plant*(hip-leg.rotation.x);leg.rotation.z+=plant*(sign*(.05+.12*wind*p.power)-leg.rotation.z);knee.rotation.x+=plant*(Math.max(.08,flex)-knee.rotation.x);foot.rotation.x+=plant*(.42*p.power-foot.rotation.x)
     // The swinging foot clears the turf: a little more knee whenever it would scrape.
     for(let n=0;n<18;n++){const a=body.rotation.x+leg.rotation.x,b=a+knee.rotation.x;if(body.position.y-.427*Math.cos(a)-.423*Math.cos(b)-.1*Math.max(0,Math.sin(b+foot.rotation.x))>.1)break;knee.rotation.x+=.1}
   }
   if(touch&&sign===p.foot)player.contactLeg(limbs[n],touch)
   // Arms swing with the opposite leg: driven back with an open elbow, forward and across with a closed one.
   const with1=turn[1-n]*(gaitNow.moving)*Math.max(.35,Math.abs(ahead)),front=Math.max(0,with1)
   arm.rotation.x=.1-(.2+.55*run)*with1-crouch*2.4+sign*kick*.47
   arm.rotation.z=sign*(.13+.09*run+crouch*2.6+kick*.41+Math.abs(feint)*.73+Math.max(0,-sign*player.leanZ)*.9)
   {const wide=Math.max(brace,.34*player.tread);if(wide>.02){arm.rotation.z+=sign*.72*wide;arm.rotation.x+=.3*brace}}
   arm.rotation.y=-sign*(.34*run*front);elbow.rotation.x=-.2-.95*run-(.12+.5*run)*front-crouch*3.2-.35*brace;elbow.rotation.z=0
   arm.rotation.z+=sign*(.26*stop+.3*Math.max(0,-sign*cut))
   // Open the ball-side arm less and use the opposite arm for balance.
   if(touch&&sign!==p.foot)arm.rotation.z+=sign*.21*touch.w
   if(modern&&!fly&&!holding&&i>=0)elbow.rotation.x-=.18*run*run*(1-plant)*front
   const outside=Math.max(0,-sign*shield)
   arm.rotation.x+=.18*stop+.38*outside-.19*mark
   arm.rotation.z+=sign*(.15*mark+.2*Math.max(0,sign*slide)-.32*Math.max(0,sign*shield))
   elbow.rotation.x-=.42*outside+.24*mark
   if(fly&&!(holding&&player.fly?.t>.5)){const to=(o,k,v)=>o[k]+=(v-o[k])*fly;to(arm.rotation,'x',-2.7);to(arm.rotation,'z',sign*(sign===way?.05:.2));to(arm.rotation,'y',0);to(elbow.rotation,'x',-.2)}
   else if(holding){
     arm.rotation.x=-.57;arm.rotation.z=0;arm.rotation.y=-sign*.22;elbow.rotation.x=-1.28
   }else if(throwing){
     arm.rotation.x=-release*(sign===1?1.82:.68)
   }else if(i<0&&!fly&&!p.out){arm.rotation.x-=.12+.15*readyGK;arm.rotation.z+=sign*(.12+.29*readyGK);elbow.rotation.x-=.17*readyGK}
   if(exiting){const w=exitWeight;arm.rotation.x=T.MathUtils.lerp(arm.rotation.x,-1.55,w);arm.rotation.z=T.MathUtils.lerp(arm.rotation.z,sign*.55,w);arm.rotation.y=T.MathUtils.lerp(arm.rotation.y,-sign*.4,w);elbow.rotation.x=T.MathUtils.lerp(elbow.rotation.x,-1.9,w)}
 })
 }
 // A ball smothered on the ground stays in the keeper's hands until he is up.
 const saver=carrier&&carrier.hands&&live.all.indexOf(carrier)%6===0?players[live.all.indexOf(carrier)]:null
 if(saver?.fly&&saver.lie>.02){saver.root.updateMatrixWorld(true);goal3.set(0,0,0);for(const {elbow} of saver.limbs)goal3.add(hand.set(0,-.3,.1).applyMatrix4(elbow.matrixWorld));v.lerp(goal3.multiplyScalar(.5),Math.min(1,saver.lie*1.4))}
 // Celebrations blend over the running pose.
 // High five on the touchline: the hands on the same side meet.
 players.forEach((q,j)=>{
   const v=q.idle?null:live.subs?.find(v=>j<12?v.p===live.all[j]:v.s===q.side&&v.n===q.i)
   if(!v?.clap)return
   for(const {arm,elbow,sign} of q.limbs)if(sign===-1){arm.rotation.x+=(-2.35-arm.rotation.x)*v.clap;arm.rotation.z+=(sign*.12-arm.rotation.z)*v.clap;elbow.rotation.x+=(-.35-elbow.rotation.x)*v.clap}
 })
 const party=demo||live.party,partyAt=party?live.all.indexOf(party.p):-1
 for(let j=0;j<(live.show?18:12);j++){
   if(players[j].idle)continue
   const player=players[j],{body,torso,head,limbs,side,i}=player
   let pose=null
   if(live.show)pose=live.show.pose(j)
   else if(party&&party.t>=0){
     if(j===partyAt)pose=party.style.pose(party.t)
     else if(i>=0&&side===+(partyAt>5)&&(!demo||party.style.row)){
       const p=live.all[j],late=party.t-.35-(j%6)*.07
       if(party.style.row){if(p.inRow)pose=party.style.pose(party.t,(p.x-party.p.x)/1.05)}
       else if(late>0&&Math.hypot(p.vx,p.vz)<1.5)pose=(party.style.join&&party.style.move==='stand'?party.style:CHEER).pose(late)
       else if(late>0&&party.style.move==='fly')pose=party.style.pose(late)
     }
   }
   player.mix=pose?Math.min(1,(player.mix||0)+dt*scale*6.5):0
   if(player.moved&&pose?.z===undefined){player.moved=false;body.position.z=0}
   if(!pose)continue
   // w: how much of the pose shows; legs: how much of that reaches the legs, the rest being left to the walk.
   const w=player.mix*player.mix*(3-2*player.mix)*(pose.w??1),to=(o,key,v)=>{if(v!==undefined)o[key]+=(v-o[key])*w},lw=w*(pose.legs??1),tl=(o,key,v)=>o[key]+=(v-o[key])*lw
   if(!pose.soft){tl(body.position,'y',.93+(pose.y||0));if(pose.z!==undefined){body.position.z=pose.z;player.moved=true}if(pose.pitch!==undefined)body.rotation.x=pose.pitch;else tl(body.rotation,'x',0)
   tl(body.rotation,'z',pose.roll||0);if(pose.yaw!==undefined)body.rotation.y=pose.yaw}
   to(torso.rotation,'x',pose.tx||0);to(torso.rotation,'y',pose.ty||0);to(torso.rotation,'z',pose.tz||0)
   to(head.rotation,'x',pose.hx||0);to(head.rotation,'y',pose.hy||0);head.rotation.z=(pose.hz||0)*w
   for(const {arm,elbow,leg,knee,foot,sign} of limbs){
     const a=pose.arm[sign>0?'L':'R'],l=pose.leg?.[sign>0?'L':'R']
     to(arm.rotation,'x',a[0]);to(arm.rotation,'z',sign*a[1]);to(elbow.rotation,'x',a[2]);arm.rotation.y=-sign*(a[3]||0)*w;elbow.rotation.z=sign*(a[4]||0)*w
     if(l){tl(leg.rotation,'x',l[0]);tl(leg.rotation,'z',sign*l[1]);leg.rotation.y=sign*(l[3]||0)*lw;tl(knee.rotation,'x',l[2]);tl(foot.rotation,'x',l[4]??(pose.y<-.4?.9:-(l[0]+l[2])))}
   }
 }
 for(const q of players)if(!q.mix)q.head.rotation.z=0
 // Going to ground for the ball, and being brought down. Both blend out of the run and back into it.
 for(let j=0;j<12;j++){
   const q=players[j],p=live.all[j];if(q.idle||p?.off||live.show||!(p?.slideT>0||p?.fallT>0))continue
   const {body,torso,head,limbs}=q,smooth=T.MathUtils.smoothstep,slide=p.slideT>0,t=(slide?p.slideT:p.fallT)+(before?alpha*.025:0),side=p.foot||1
   const w=slide?smooth(t,0,.15)*(1-smooth(t,.68,1.13)):smooth(t,0,.3)*(1-smooth(t,1.15,1.74)),to=(o,k,v)=>{o[k]+=(v-o[k])*w}
   if(slide){
     // Leading leg out along the grass, the other folded under, one hand down behind him.
     to(body.position,'y',.27);to(body.rotation,'x',-1.08);to(body.rotation,'y',side*.22);to(body.rotation,'z',-side*.2);to(torso.rotation,'x',.46);to(torso.rotation,'y',-side*.3);to(torso.rotation,'z',0);to(head.rotation,'x',.34);to(head.rotation,'y',0)
     for(const {arm,elbow,leg,knee,foot,sign} of limbs){
       const lead=sign===side
       to(leg.rotation,'x',lead?-.42:-.62);to(leg.rotation,'z',sign*(lead?.05:.34));to(knee.rotation,'x',lead?.05:2.2);to(foot.rotation,'x',lead?-.15:.5);to(foot.rotation,'z',0)
       to(arm.rotation,'x',lead?-.95:.8);to(arm.rotation,'z',sign*(lead?.95:.35));to(arm.rotation,'y',0);to(elbow.rotation,'x',lead?-.45:-.12)
     }
   }else{
     // Forward over the leg, hands first, then a moment on the grass.
     const late=smooth(t,.55,.95)
     to(body.position,'y',.3-.08*late);to(body.rotation,'x',1.36);to(body.rotation,'y',0);to(body.rotation,'z',side*.12+side*.5*late);to(torso.rotation,'x',-.12);to(torso.rotation,'y',0);to(torso.rotation,'z',0);to(head.rotation,'x',-.55+.3*late);to(head.rotation,'y',.5*side*late)
     for(const {arm,elbow,leg,knee,foot,sign} of limbs){
       const hurt=sign===side
       to(leg.rotation,'x',hurt?-.1-1.1*late:.1);to(leg.rotation,'z',sign*.12);to(knee.rotation,'x',hurt?.7+1.1*late:.25);to(foot.rotation,'x',.7);to(foot.rotation,'z',0)
       to(arm.rotation,'x',hurt?-2.5+1.5*late:-2.35);to(arm.rotation,'z',sign*.3);to(arm.rotation,'y',0);to(elbow.rotation,'x',-.5)
     }
   }
 }
 // The card, held over the man it is for.
 {const w=live.whistle,s=w?live.elapsed-w.at:0,q=w?.card&&s>.55&&s<2.7&&!live.show?players[live.all.indexOf(w.q)]:null;cardOf.visible=!!q&&!q.idle
   if(cardOf.visible){const up=Math.min(1,(s-.55)/.22);cardOf.material.color.set(w.card==='r'||w.card==='yr'&&s>1.5?'#d8262c':'#ffd21f');cardOf.position.set(.62,0,0).applyQuaternion(camera.quaternion).add(q.root.position);cardOf.position.y=1.55+.12*Math.sin(Math.PI*up);cardOf.scale.setScalar(.3+.7*up);cardOf.quaternion.copy(camera.quaternion);cardOf.rotateZ(.12*Math.sin(s*5))}}
 podium.tick(live.show?.prize,players,dt)
 follow.lerp(v,1-Math.exp(-3.2*dt))
 if(live.flight&&!live.flight.wind&&!live.show&&Math.abs(v.x)<20.2){
   const shot=live.flight.kind==='shot';trail.material.opacity=shot?.55:.34
   tail.push(v.clone());if(tail.length>9)tail.shift()
   const from=tail[0],len=Math.min(shot?2.6:1.7,from.distanceTo(v));trail.visible=len>.2
   if(trail.visible){const dir=v.clone().sub(from).normalize();trail.position.copy(v).addScaledVector(dir,-len/2);trail.scale.set(1,len,1);trail.quaternion.setFromUnitVectors(up,dir)}
 }else{tail.length=0;trail.visible=false}
 {const more=live.balls||[];while(spare.length<more.length){const o=ball.clone(),s=shadow.clone();scene.add(o,s);spare.push([o,s])}
   spare.forEach(([o,s],n)=>{const q=more[n];o.visible=s.visible=!!q&&q.y>-1;if(!q)return;if(Math.hypot(q.x-o.position.x,q.z-o.position.z)<1){o.rotation.z-=(q.x-o.position.x)/BALL_R;o.rotation.x+=(q.z-o.position.z)/BALL_R}o.position.set(q.x,q.y,q.z);s.position.set(q.x,.012,q.z);s.scale.set(.15,.006,.13)})}
 shadow.position.set(v.x,.012,v.z);shadow.scale.setScalar(1);shadow.scale.set(.15,.006,.13)
 // Broadcast camera: high on the halfway side, panning with play.
 const narrow=camera.aspect<1.25,x=T.MathUtils.clamp(follow.x,-15,15)
 if(modern)broadcastFrame(frame,follow.x,follow.z,v.x-follow.x,v.z-follow.z,dt)
 if(cam===0&&started&&modern){
   const aim=T.MathUtils.clamp(follow.x+frame.x,-17,17),depth=follow.z+frame.z
   // Leave room in front of the ball and keep the far post in view on cutbacks.
   const threat=T.MathUtils.smoothstep(Math.abs(follow.x),9,17)*Math.sign(follow.x)
   frame.attack+=(threat-frame.attack)*(1-Math.exp(-3.8*dt))
   const edge=Math.abs(frame.attack),wide=edge*Math.abs(depth)/10
   camera.position.set(aim*.74+frame.attack*.5,(narrow?20:17)-frame.zoom*1.3+wide*.85,(narrow?27:24)+depth*.14-frame.zoom*1.4+wide)
   camera.lookAt(aim*.85+frame.attack*1.35,.32,depth*(.32-.12*edge)+(narrow?1.2:.8))
 }
 else if(cam===0){if(started){camera.position.set(x*.7,narrow?20:17,narrow?27:24);camera.lookAt(x*.8,0,follow.z*.16+(narrow?1.2:.8))}else{camera.position.set(0,narrow?40:25,narrow?46:29);camera.lookAt(0,0,1.2)}}
 else if(cam===1){camera.position.set(x*.9,8.6,follow.z*.5+13.5);camera.lookAt(x,.4,follow.z*.72)}
 else if(cam===2){camera.position.set(0,narrow?50:37,.1);camera.lookAt(0,0,0)}
 const line=live.subs&&(live.subs.some(v=>v.stage!=='done'&&(!live.rollingSub||v.stage==='clap'||v.stage==='on'&&live.elapsed-v.at<.38)))&&cam!==2?live.subs.filter(v=>v.s===live.subs[0].s):null
 if(line){
   // Cut to the substitution zone. When both sides change, stay close on the first one.
   const xs=line.map(v=>v.x),lo=Math.min(...xs),hi=Math.max(...xs),mid=(lo+hi)/2,room=(hi-lo)*(narrow?.7:.3)
   camera.position.set(mid+Math.max(.6,3.6-room*.5),2.5+room*.12,16.2+room*1.25);camera.lookAt(mid,1.45,9.4)
 }
 // Carrying the ball back after a late goal: stay low and run with him.
 if(live.hurry&&cam===0&&!live.show){camera.position.set(x*.94,narrow?5.4:4.4,follow.z*.6+(narrow?13:10.5));camera.lookAt(x,.9,follow.z*.8)}
 // Penalty framing: keep the approach and follow-through in view even in a wide mobile crop.
 const spotFrame=(p,mark,z)=>{
   const d=p.d,px=T.MathUtils.clamp(p.x*d,mark-4.6,mark-.25),progress=px-(mark-4.6)
   camera.position.set(d*(px-(narrow?7.2:6.8)),narrow?3.15:2.95,z+(narrow?1.2:2.7))
   camera.lookAt(d*(16.1+progress*.20),.64,z*.12)
 }
 // A foul worth a card is seen from close by, and a kick from the spot from behind the taker.
 const wh=live.whistle;if(wh&&cam===0&&!live.show&&!line){
   const s=live.elapsed-wh.at,d=wh.p.d;if(wh.foul!=='fk'&&s>(wh.card?2.8:1.5)){spotFrame(wh.p,wh.spot.x*d,wh.spot.z)}
   else if((wh.card||wh.foul!=='fk')&&s<2.7){const fx=T.MathUtils.clamp(wh.from.x,-18.5,18.5),fz=T.MathUtils.clamp(wh.from.z,-8.5,8.5);camera.position.set(fx*.93+(fx>0?-1.6:1.6),narrow?3.2:2.6,fz+(narrow?9.2:7));camera.lookAt(fx,1.05,fz)}
 }
 if(!line&&cam===3){
   camera.position.set(x-2.4,3.1,follow.z+7.2)
   camera.lookAt(x,.9,follow.z)
 }
 const star=party&&cam!==2&&(demo||live.elapsed-(outcome?.at??0)>=1.39)?players[partyAt].root.position:null
 players.forEach((q,j)=>{
   if(q.idle){q.root.visible=false;q.label.hidden=true;return}
   if(j>=12){q.root.visible=true;return}
   // Keep the shot clear: no opponent between the camera and the scorer.
   const r=q.root.position
   q.root.visible=!star||demo||q.side===+(partyAt>5)||r.z<star.z-.5||Math.abs(r.x-star.x)>3.4
 })
 if(star){
   // Close-up on the scorer, wide enough for the team-mates around him.
   const fresh=!lens.on;lens.on=true
   // A smooth sideline arc around the scorer, ending at eye level.
   const phase=modern?T.MathUtils.smoothstep(party.t,0,3.6):0
   const arc=(star.x>0?-1:1)*phase*.43
   const radius=(narrow?8.4:7)-phase*.8
   const zx=star.x*.93+Math.sin(arc)*radius,zz=star.z+Math.cos(arc)*radius
   if(fresh)lens.at.set(zx,2.7,zz),lens.to.set(star.x,1,star.z)
   lens.at.lerp(goal3.set(zx,2.5-.72*phase,zz),1-Math.exp(-4*dt));lens.to.lerp(goal3.set(star.x,1.02,star.z),1-Math.exp(-7*dt))
   camera.position.copy(lens.at);camera.lookAt(lens.to)
 }else lens.on=false
 if(!star&&cam!==2&&outcome&&['goal','high','wide'].includes(outcome.kind)&&live.elapsed-outcome.at<1.39){
   const push=modern?T.MathUtils.smoothstep(live.elapsed-outcome.at,0,1.39):0
   camera.position.set(outcome.d*(11.2+push*1.15),3.9-.5*push,(outcome.z>0?-1:1)*(5.6-.35*push))
   camera.lookAt(outcome.d*20,.7,0)
 }
 // Penalties: one place to watch from, behind the man on the spot, from his walk to the keeper getting up. A step closer when it is over.
 if(live.shoot&&!live.show&&cam===0)spotFrame(live.shoot.p,14,0)
 // After the whistle the scene brings its own camera, and moves the picture aside for the result.
 const cut=live.show?.cam
 if(cut){
   if(lens.cut!==cut.cut){lens.cut=cut.cut;lens.at.set(...cut.at);lens.to.set(...cut.to)}
   lens.at.lerp(goal3.set(...cut.at),1-Math.exp(-1.7*dt));lens.to.lerp(goal3.set(...cut.to),1-Math.exp(-2.2*dt));camera.position.copy(lens.at);camera.lookAt(lens.to)
 }else lens.cut=''
 rise+=(raise-rise)*(1-Math.exp(-9*dt));if(Math.abs(rise)<.002)rise=0
 // A panel at the right edge: the picture makes room, so that the ball stays in what is left of the pitch.
 slid+=(aside-slid)*(1-Math.exp(-8*dt));if(Math.abs(slid)<.002)slid=0
 const shift=live.show?.shift||(rise||slid?[slid/2,rise]:null)
 if(shift)camera.setViewOffset(field.clientWidth,field.clientHeight,shift[0]*field.clientWidth,shift[1]*field.clientHeight,field.clientWidth,field.clientHeight);else if(camera.view?.enabled)camera.clearViewOffset()
 // Never smaller than a few points across on the screen, however far the camera stands.
 {const away=camera.position.distanceTo(v),px=BALL_R*field.clientHeight/(2*Math.tan(camera.fov*Math.PI/360)*away),want=live.show||live.whistle?1:Math.max(1,Math.min(1.7,2.7/px));big+=(want-big)*(1-Math.exp(-8*dt));ball.scale.setScalar(BALL_R*big);v.y+=(big-1)*BALL_R;shadow.scale.x*=big;shadow.scale.z*=big;rim.visible=big>1.04}
 venue.haze(camera.position.distanceTo(ball.position),ball.position);renderer.render(scene,camera)
 // Names: the men round the ball in full. The rest are faint, without a plate, and give way to any man they would cover.
 if(document.documentElement.classList.contains("noTags"))return
 const width=field.clientWidth,height=field.clientHeight,placed=[],spots=players.filter(q=>q.root.visible).map(q=>{const a=q.root.position.clone();a.y=.95;a.project(camera);return {q,x:(a.x+1)*width/2,y:(1-a.y)*height/2,h:height/(2*Math.tan(camera.fov*Math.PI/360)*camera.position.distanceTo(q.root.position))}});let rank=0;for(let one of [...players].sort((a,b)=>a.root.position.distanceToSquared(v)-b.root.position.distanceToSquared(v))){
 const {root,label,i}=one
 if(!root.visible||live.show?.bare||live.show?.prize&&(live.show.prize.up>.3||players[live.show.prize.man].label===label)){label.hidden=true;continue}
 const pt=root.position.clone();pt.y=2.02;pt.project(camera)
 let ly=(1-pt.y)*height/2,lx=(pt.x+1)*width/2;const overlaps=()=>placed.some(([x,y])=>Math.abs(x-lx)<(width<510?45:50)&&Math.abs(y-ly)<14);if(overlaps())ly-=14
 const talks=label.textContent!==one.plain,close=started&&!live.show?talks||label.classList.contains('on')||rank<(one.close?5:3):true;if(root.visible&&i>=0)rank++;one.close=close;label.classList.toggle('far',!close)
 const covers=!close&&spots.some(o=>o.q!==one&&Math.abs(o.x-lx)<20&&ly-6>o.y-o.h*.95&&ly-14<o.y+o.h*.8)
 label.hidden=pt.z>1||covers||overlaps()||ly<16||Math.abs(pt.x)>.95||Math.abs(pt.y)>.93||(width<510&&i<0&&!label.textContent.startsWith('GK ·'));if(!label.hidden){
   placed.push([lx,ly])
   const tx=Math.round(lx*2)/2,ty=Math.round(ly*2)/2
   if(one.tx!==tx){label.style.left=tx+'px';one.tx=tx}
   if(one.ty!==ty){label.style.top=ty+'px';one.ty=ty}
 }
 }
 }
 resize()
 return {draw,set cam(v){cam=v;previous=0},get cam(){return cam},set routes(v){routes=v},set raise(v){raise=v},set aside(v){aside=v},
  set kits(v){kits[0]=v[0];kits[1]=v[1];venue.colours(kits[0].shirt,kits[1].bib||kits[1].shirt)},
  set ads(v){venue.hang(v)},set gate(v){venue.gate(...v)},get gate(){return venue.size},set thunder(fn){venue.thunder=fn},set place(v){venue.go(v)},get place(){return venue.place},get info(){return renderer.info.render},get memory(){return {...renderer.info.memory}},get parts(){return {camera,renderer,scene,players}},
  set enabled(v){if(modern)document.getElementById('renderOptions').hidden=!v;enabled=v;renderer.domElement.hidden=!v;players.forEach(p=>p.label.hidden=true);if(v)resize()}}
}
