function arena(){
 const T=THREE,field=$('field'),scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1.57,.1,180),renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 field.append(renderer.domElement)
 scene.background=new T.Color(0x111b29)
 scene.add(new T.HemisphereLight(0xffffff,0x859cbd,1.75))
 const sun=new T.DirectionalLight(0xfff4dc,2.05);sun.position.set(-12,28,14);scene.add(sun)
 const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,8),mats={}
 function part(parent,color,x,y,z,w,h,d,geo=box){
 const mat=mats[color]??=new T.MeshStandardMaterial({color,roughness:.82})
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 const b=(...a)=>part(scene,...a),white=0xf5ffff,navy=0x142039
 b(0x203445,0,-.19,0,64,.28,44)
 for(let i=0;i<16;i++)b(i%2?0x218062:0x25785c,i*2.5-18.75,-.06,0,2.5,.12,20)
 function mark(x,z,w,d){b(white,x,.013,z,w,.024,d)}
 mark(0,0,.1,20)
 function ring(x,r){let o=new T.Mesh(new T.RingGeometry(r-.11,r,64),new T.MeshBasicMaterial({color:white,side:T.DoubleSide}));o.rotation.x=-Math.PI/2;o.position.set(x,.03,0);scene.add(o)}
 ring(0,3);ring(0,.18)
 for(let s of [-1,1]){
 mark(0,s*10,40,.13);mark(20*s,0,.13,20);mark(14*s,0,.11,12);ring(15*s,.16)
 for(let j of [-1,1]){
 mark(17*s,j*6,6,.11)
 b(white,s*20,1.1,j*1.9,.14,2.2,.14)
 b(white,s*20.7,2.2,j*1.9,1.4,.1,.1)
 }
 b(white,s*20,2.2,0,.14,.14,3.9)
 for(let j=-6;j<=6;j++)b(0xadccde,s*21.4,1.1,j*.31,.035,2.2,.035)
 for(let j=0;j<=7;j++)b(0xadccde,s*21.4,j*.31,0,.035,.035,3.8)
 b(navy,23*s,.55,0,.3,1.2,26)
 for(let j=0;j<5;j++){
 b(0x24364b,(24+j)*s,j*.4,0,1,1+j*.5,32)
 b(j%2?0x334869:0x263955,0,.35+j*.38,-13-j,56,1+j*.5,1)
 }}
 const banner=document.createElement('canvas');banner.width=2048;banner.height=64
 let ctx=banner.getContext('2d');ctx.fillStyle='#111c30';ctx.fillRect(0,0,2048,64);ctx.font='bold 41px sans-serif';ctx.textAlign='center'
 for(let j=0;j<5;j++){ctx.fillStyle=j%2?'#ffffff':'#b6f963';ctx.fillText(j%2?'FUTSAL   /   6 × 6':'JALAPEÑO FC',205+409*j,48)}
 const map=new T.CanvasTexture(banner);map.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(46,1.45),new T.MeshBasicMaterial({map}));scene.add(board);board.position.set(0,.7,-11.7)
 const players=[]
 for(let j=0;j<12;j++){
 const root=new T.Group(),side=+(j>=6),i=j%6-1,shirt=i<0?(side?0x59bfff:0xffcc19):side?0xff5039:0x9bf82e,skin=[0xe6aa80,0xc5805b,0xf3c292][j%3]
 scene.add(root)
 const limbs=[],body=new T.Group();root.add(body)
 part(body,shirt,0,1.18,0,.58,.66,.39)
 part(body,navy,0,.82,0,.56,.24,.4)
 part(body,skin,0,1.74,0,.239,.285,.245,orb)
 part(body,0x241c22,0,1.89,-.03,.253,.178,.25,orb)
 for(let sign of [-1,1]){
 part(body,navy,sign*.09,1.75,.22,.037,.045,.025,orb)
 const arm=new T.Group(),leg=new T.Group();body.add(arm,leg);arm.position.set(.37*sign,1.42,0);leg.position.set(.15*sign,.78,0)
 part(arm,shirt,0,-.1,0,.2,.26,.3);part(arm,skin,0,-.39,.05,.16,.36,.19)
 part(leg,navy,0,-.12,0,.235,.24,.32);part(leg,skin,0,-.31,0,.18,.18,.2)
 const knee=new T.Group();leg.add(knee);knee.position.y=-.37
 part(knee,shirt,0,-.15,0,.19,.3,.22);part(knee,0x102134,0,-.33,.055,.22,.15,.36)
 limbs.push({arm,leg,sign,knee})
 }
 part(root,0x14533f,0,.035,0,.57,.018,.42,orb)
 const label=document.createElement('button');field.append(label);label.className='tag '+(side?'red':'lime')
 label.onclick=()=>{if(i>=0)inspectPlayer(P.find(x=>x.name===label.textContent).id)}
 root.rotation.y=side?-1.2:1.2;players.push({root,body,phase:j*2.4,velocity:new T.Vector3(),limbs,side,i,label,to:new T.Vector3(),from:new T.Vector3()})
 }
 const ball=b(white,0,.25,0,.255,.255,.255,new T.IcosahedronGeometry(1,1))
 const shadow=b(0x193f32,0,.06,0,.29,.02,.22,orb)
 const marker=new T.Mesh(new T.RingGeometry(.77,.89,40),new T.MeshBasicMaterial({color:0xffef79,side:T.DoubleSide}))
 marker.rotation.x=-Math.PI/2;scene.add(marker)
 const arrows=[0xffde67,0x70e1ff].map(color=>{
   const arrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),1,color)
   arrow.visible=false;scene.add(arrow);return arrow
 })
 function drawRun(arrow,p,x,z){
   const dir=new T.Vector3(x-p.x,0,z-p.z),len=dir.length()
   if(len<1.5)return
   arrow.position.set(p.x,.16,p.z);arrow.setDirection(dir.normalize())
   arrow.setLength(len,.8,.68);arrow.visible=true
 }
 let cam=0,enabled=true,frame,dirty=true,previous=0
 const follow=new T.Vector3()
 function resize(){if(!field.clientWidth)return;renderer.setSize(field.clientWidth,field.clientHeight,false);camera.aspect=field.clientWidth/field.clientHeight;camera.updateProjectionMatrix();dirty=true}
 new ResizeObserver(resize).observe(field)
 function sync(){dirty=true}
 function draw(now){
 frame=requestAnimationFrame(draw)
 if(!enabled||$('game').hidden||!field.clientWidth||!dirty)return
 dirty=false
 const dt=Math.min(.06,(now-previous)/1000);previous=now
 const live=state(),time=dt*(replay!==null?.7:+$('speed').value)
 arrows.forEach(a=>a.visible=false)
 const c=live.play
 if(c&&$('routes').getAttribute('aria-pressed')==='true'){
   if(c.stage!=='finish'&&c.stage!=='turn')drawRun(arrows[0],c.runner,c.runX*c.runner.d,c.runZ)
   const bx=live.ball.x*c.far.d
   drawRun(arrows[1],c.far,c.far.d*Math.min(17.7,Math.max(6,bx+10)),-c.wing*(bx>4?1.95:5.7))
 }
 const carrier=live.owner
 marker.visible=!!carrier
 if(carrier)marker.position.set(carrier.x,.065,carrier.z)
 const v=ball.position
 v.set(live.ball.x,live.ball.y,live.ball.z)
 for(let j=0;j<12;j++){
 const player=players[j],{root,body,limbs,side,i,label}=player,p=live.all[j]
 label.style.color=carrier===p?"#ffed7b":"";const text=carrier===p&&i<0?'GK · 확보':p.name;if(label.textContent!==text)label.textContent=text
 root.position.set(p.x,0,p.z)
 const pos=root.position,velocity=p,speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/5)
 const holding=i<0&&carrier===p
 const throwing=i<0&&p.kick>0
 const kick=i<0?0:Math.sin(Math.PI*p.kick/.28)
 const release=throwing?p.kick/.28:0
 let yaw=speed>.7&&i>=0?Math.atan2(p.vx,p.vz):Math.atan2(v.x-p.x,v.z-p.z)
 if(p.back)yaw=side?Math.PI/2:-Math.PI/2
 if(holding||throwing||kick>.25)yaw=side?-Math.PI/2:Math.PI/2
 let angle=yaw-root.rotation.y
 if(k)root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-9*time))
 player.phase+=Math.min(19*dt,(5+speed*1.65)*time)*Math.min(1,speed*2)
 const phase=player.phase
 body.position.y=.072*run*Math.pow(Math.sin(phase),2)
 body.rotation.z=.032*run*Math.sin(phase)+p.dive*.66
 body.rotation.x=run*.085
 for(let {leg,knee,arm,sign} of limbs){
 const swing=sign*Math.sin(phase),strike=sign===1?kick:0
 leg.rotation.x=.66*run*swing-strike*1.04
 knee.rotation.x=.05+.82*run*Math.max(0,sign*Math.cos(phase))*(1-strike)
 arm.rotation.x=-.63*run*swing-.14+sign*kick*.51
 arm.rotation.z=sign*(.1+.13*run+kick*.29+Math.abs(p.dive)*1.3)
 if(holding){
   arm.rotation.x=-1.25
   arm.rotation.y=-sign*.41
   arm.rotation.z=0
 }else{
   arm.rotation.y=0
   if(throwing)arm.rotation.x=-release*(sign===1?1.96:.97)
 }
 }
 }
 follow.lerp(v,1-Math.exp(-6*dt))
  shadow.position.set(v.x,.06,v.z)
 const broadcast=cam===0&&k>0,offset=broadcast?follow.x*.35:0
 if(cam===0)camera.position.set(offset,34-Math.abs(offset)*.97,30-Math.abs(offset)*.72)
 else if(cam===1)camera.position.set(follow.x*.68,14,19+follow.z*.55)
 else camera.position.set(0,41,.1)
 camera.lookAt(cam===1?follow.x*.75:offset,0,cam===1?follow.z*.72:broadcast?follow.z*.17:.8)
 renderer.render(scene,camera)
 const width=field.clientWidth,height=field.clientHeight,placed=[];for(let {root,label,i} of [...players].sort((a,b)=>a.root.position.distanceToSquared(v)-b.root.position.distanceToSquared(v))){
 const pt=root.position.clone();pt.y=2.13;pt.project(camera)
 label.style.left=(pt.x+1)*50+'%';let ly=(1-pt.y)*height/2,lx=(pt.x+1)*width/2;const overlaps=()=>placed.some(([x,y])=>Math.abs(x-lx)<(width<510?32:47)&&Math.abs(y-ly)<17);if(overlaps())ly-=17;label.style.top=ly+"px"
 label.hidden=overlaps()||ly<16||Math.abs(pt.x)>.95||Math.abs(pt.y)>.93||(width<510&&i<0&&label.textContent!=='GK · 확보');if(!label.hidden)placed.push([lx,ly])
 }
 }
 function display(){$('routes').hidden=!enabled;field.classList.toggle('live',enabled);renderer.domElement.hidden=!enabled;players.forEach(p=>p.label.hidden=!enabled);$('mode').textContent=enabled?'3D · '+['중계','볼 추적','탑뷰'][cam]:'2D 전술판';$('dim').textContent=enabled?'2D 전환':'3D 전환';$('cam').disabled=!enabled;resize();dirty=true}
 $('cam').onclick=()=>{cam=(cam+1)%3;display()}
 $('dim').onclick=()=>{enabled=!enabled;display();paint2D()}
 new T.TextureLoader().load('green.svg',texture=>{
 texture.colorSpace=T.SRGBColorSpace
 const logo=new T.Mesh(new T.PlaneGeometry(5.55,5.55),new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.52,depthWrite:false}))
 logo.rotation.x=-Math.PI/2;logo.position.y=.041;scene.add(logo);dirty=true
 })
 display();sync();frame=requestAnimationFrame(draw);return {sync}
}
try{stadium=arena()}catch(e){console.warn(e);$('mode').textContent='2D 전술판 · 3D는 WebGL 필요';$('dim').hidden=$('cam').hidden=true}
