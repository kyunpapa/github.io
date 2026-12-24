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
 const nets=[]
 for(let s of [-1,1]){
 mark(0,s*10,40,.13);mark(20*s,0,.13,20);mark(14*s,0,.11,12);ring(15*s,.16)
 for(let j of [-1,1]){
 mark(17*s,j*6,6,.11)
 b(white,s*20,1.1,j*1.9,.14,2.2,.14)
 b(white,s*20.7,2.2,j*1.9,1.4,.1,.1)
 }
 b(white,s*20,2.2,0,.14,.14,3.9)
 // Continuous mesh on back, sides and roof, anchored to the posts.
 const mesh=new T.Group();mesh.position.x=s*20;scene.add(mesh)
 const thread=new T.LineBasicMaterial({color:0xd9f3ff,transparent:true,opacity:.53})
 const points=[]
 function line(...v){points.push(...v)}
 for(let j=0;j<=14;j++){
   const z=-1.9+j*3.8/14
   line(1.4*s,0,z,1.4*s,2.2,z,1.4*s,2.2,z,0,2.2,z)
 }
 for(let j=0;j<=8;j++){
   const y=j*2.2/8
   line(1.4*s,y,-1.9,1.4*s,y,1.9)
   for(let z of [-1.9,1.9])line(0,y,z,1.4*s,y,z)
 }
 for(let j=1;j<=5;j++){
   const x=s*1.4*j/5
   line(x,2.2,-1.9,x,2.2,1.9)
   for(let z of [-1.9,1.9])line(x,0,z,x,2.2,z)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
 mesh.add(new T.LineSegments(geom,thread))
 const floor=b(0x142b3d,20.71*s,.008,0,1.35,.015,3.68)
 floor.material=new T.MeshBasicMaterial({color:0x142b3d})
 nets.push({s,mesh,thread,floor})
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
 // Elliptical cross-sections in joint-local space. Bake static pieces per joint.
 const kitMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.85})
 function joint(parent,x,y,z){
   const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 function loft(parent,color,rows){
   const n=14,points=[],indices=[]
   for(let k=0;k<rows.length;k++){
     const [y,w,d,z=0]=rows[k]
     for(let i=0;i<n;i++){
       const a=i*Math.PI*2/n
       points.push(w*Math.cos(a),y,z+d*Math.sin(a))
       if(k){const l=(k-1)*n+i,r=(k-1)*n+(i+1)%n;indices.push(l,l+n,r,r,l+n,r+n)}
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals()
   return part(parent,color,0,0,0,1,1,1,g)
 }
 function bake(parent){
   const positions=[],normals=[],colors=[],indices=[]
   for(const mesh of [...parent.children]){
     if(!mesh.isMesh)continue
     mesh.updateMatrix()
     const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrix)
     const offset=positions.length/3,c=mesh.material.color
     positions.push(...geometry.attributes.position.array);normals.push(...geometry.attributes.normal.array)
     for(let i=0;i<geometry.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
     for(const idx of geometry.index.array)indices.push(offset+idx)
     parent.remove(mesh);geometry.dispose()
   }
   const g=new T.BufferGeometry()
   for(const [key,arr] of Object.entries({position:positions,normal:normals,color:colors}))g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
   g.setIndex(indices);parent.add(new T.Mesh(g,kitMaterial))
 }
 const players=[]
 for(let j=0;j<12;j++){
 const root=joint(scene,0,0,0),side=+(j>=6),i=j%6-1,gk=i<0
 const shirt=gk?(side?0x39a8ff:0xffb721):side?0xe83933:0x94ee36
 const shorts=side?0x1a2236:0x103830,trim=side?0xffeee1:0x17322b
 const skin=[0xe0a37b,0xc98862,0xeeb993,0xd3956c][j%4]
 const hair=[0x201b1c,0x33251e,0x171719][j%3]
 const boot=[0xf6f1de,0x172232,0xff7239,0x8ddbef][j%4]
 const limbs=[],body=joint(root,0,.93,0),torso=joint(body,0,0,0),head=joint(torso,0,.69,.025)
 const oval=(parent,color,x,y,z,w,h,d)=>part(parent,color,x,y,z,w,h,d,orb)
 // Pelvis, fitted jersey and shoulder line
 loft(body,shorts,[[-.09,.14,.107],[-.035,.19,.143],[.085,.17,.127],[.123,.158,.119]])
 loft(torso,shirt,[[.06,.18,.136],[.105,.194,.144],[.152,.182,.134],[.21,.168,.127],[.37,.209,.145,.009],[.466,.233,.14],[.508,.223,.119],[.559,.114,.093],[.57,.076,.08]])
 oval(torso,trim,0,.555,0,.115,.027,.102)
 oval(torso,skin,0,.597,.007,.078,.105,.081)
 oval(torso,trim,.099,.401,.139,.034,.04,.011)
 oval(torso,white,.099,.401,.151,.021,.023,.006)
 // Chin, jaw, brow, scalp and hairline
 loft(head,skin,[[-.075,.016,.025,.069],[-.06,.069,.079,.04],[-.007,.102,.106,.022],[.063,.113,.121,.008],[.137,.117,.119],[.2,.08,.095],[.218,.014,.014]])
 oval(head,skin,0,.023,.126,.018,.03,.021)
 oval(head,0x934f40,0,-.017,.123,.031,.005,.004)
 oval(head,hair,0,.13,-.039,.124,.12,.11)
 oval(head,hair,0,.177,-.003,.132,.071+(j%3)*.012,.145)
 if(j%3!==0)oval(head,hair,.045,.178,.072,.097,.065,.083).rotation.z=.25
 if(j%3===2)oval(head,hair,-.06,.151,.087,.071,.048,.046)
 for(const sign of [-1,1]){
   oval(head,skin,sign*.108,.038,-.002,.018,.039,.024)
   oval(head,hair,sign*.107,.105,-.011,.016,.054,.071)
   oval(head,hair,sign*.046,.061,.119,.015,.008,.006)
   oval(head,hair,sign*.046,.084,.12,.026,.005,.006).rotation.z=sign*.12
   const arm=joint(torso,sign*.223,.454,0),elbow=joint(arm,0,-.305,0)
   oval(arm,shirt,0,-.02,0,.091,.095,.107)
   loft(arm,shirt,[[-.165,.078,.083],[-.05,.089,.098],[.039,.074,.08]])
   loft(arm,trim,[[-.18,.078,.083],[-.159,.08,.085]])
   oval(arm,skin,0,-.217,0,.065,.129,.073)
   loft(elbow,skin,[[-.256,.038,.04],[-.153,.049,.057],[-.078,.06,.067],[0,.05,.057]])
   const glove=gk?white:skin
   oval(elbow,glove,0,-.296,.013,gk?.072:.045,gk?.11:.087,gk?.078:.058)
   oval(elbow,glove,-sign*.031,-.284,.055,.022,.046,.026)
   loft(elbow,gk?navy:white,[[-.253,.044,.047],[-.22,.045,.046]])
   const leg=joint(body,sign*.102,0,0),knee=joint(leg,0,-.421,0),foot=joint(knee,0,-.421,0)
   oval(leg,skin,0,-.286,.012,.078,.183,.092)
   loft(leg,shorts,[[-.253,.101,.114],[-.161,.104,.132],[-.06,.106,.135],[.036,.086,.113]])
   loft(leg,shirt,[[-.244,.102,.116],[-.23,.103,.119]])
   oval(knee,skin,0,0,.009,.068,.082,.077)
   loft(knee,side?0xf3f0e9:shirt,[[-.425,.046,.059],[-.29,.045,.058,-.009],[-.165,.069,.085,-.018],[-.108,.074,.082,-.014],[-.045,.063,.071]])
   loft(knee,shorts,[[-.097,.074,.082,-.01],[-.07,.071,.08,-.006]])
   oval(foot,boot,0,-.021,.068,.073,.061,.152)
   oval(foot,boot,0,.006,-.007,.068,.073,.079)
   oval(foot,navy,0,-.065,.066,.073,.021,.156)
   oval(foot,shirt,0,.025,.081,.041,.018,.057)
   for(const g of [arm,elbow,leg,knee,foot])bake(g)
   limbs.push({arm,elbow,leg,knee,foot,sign})
 }
 for(const g of [head,body,torso])bake(g)
 oval(root,0x155641,.045,.031,-.05,.37,.015,.265)
 const label=document.createElement('button');field.append(label);label.className='tag '+(side?'red':'lime')
 label.onclick=()=>{if(i>=0)inspectPlayer(P.find(x=>x.name===state().all[j].name).id)}
 root.rotation.y=side?-1.2:1.2
 players.push({root,body,torso,head,phase:j*2.4,limbs,side,i,label})
 }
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
 const shadow=b(0x193f32,0,.06,0,.17,.013,.125,orb)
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
 const outcome=live.result
 for(const {s,mesh,thread,floor} of nets){
   const hit=outcome?.kind==='goal'&&outcome.d===s
   const age=hit?live.elapsed-outcome.at:0
   mesh.scale.x=hit?1+.28*Math.sin(Math.min(1,age/.5)*Math.PI)*Math.exp(-age*2):1
   thread.color.setHex(hit?0x72ffae:0xd9f3ff);thread.opacity=hit?.95:.53
   floor.material.color.setHex(hit?0x16bd76:0x142b3d)
 }
 const carrier=live.owner
 marker.visible=!!carrier
 if(carrier)marker.position.set(carrier.x,.065,carrier.z)
 const v=ball.position
 ball.rotation.z-=(live.ball.x-v.x)/BALL_R
 ball.rotation.x+=(live.ball.z-v.z)/BALL_R
 v.set(live.ball.x,live.ball.y,live.ball.z)
 for(let j=0;j<12;j++){
 const player=players[j],{root,body,torso,head,limbs,side,i,label}=player,p=live.all[j]
 label.style.color=carrier===p?"#ffed7b":"";const text=carrier===p&&i<0?'GK · 확보':p.move?p.name+' · '+p.move:p.name;if(label.textContent!==text)label.textContent=text
 root.position.set(p.x,0,p.z)
 const pos=root.position,velocity=p,speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/5)
 const holding=i<0&&carrier===p
 const throwing=i<0&&p.kick>0
 const release=throwing?p.kick/.28:0
 const followThrough=i>=0&&p.kick>0?1-p.kick/.28:0
 const plant=p.prep?Math.min(1,p.prep*3):i>=0&&p.kick>0?Math.min(1,p.kick/.13):0
 const kick=plant*p.power
 root.rotation.y=p.heading
 player.phase+=Math.min(19*dt,(5+speed*1.65)*time)*Math.min(1,speed*2)
 const phase=player.phase
 const crouch=i<0&&!holding?.075:.017
 const breath=Math.sin(live.elapsed*3+j)*.006
 body.position.y=.93-crouch+.042*run*Math.sin(phase)**2+breath
 body.rotation.z=.031*run*Math.sin(phase)+p.dive*.51
 body.rotation.y=.105*run*Math.sin(phase)
 torso.rotation.z=(p.lean||0)*.82+p.dive*.22
 torso.rotation.x=.07+.21*run+.62*crouch+kick*.09
 torso.rotation.y=(p.lean||0)*.78-.23*run*Math.sin(phase)-.16*kick*p.foot
 const look=Math.atan2(v.x-p.x,v.z-p.z)-root.rotation.y
 head.rotation.y=T.MathUtils.clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.81,.81)*.74
 head.rotation.x=(carrier===p?.28:.06)-torso.rotation.x*.58
 for(let {leg,knee,foot,arm,elbow,sign} of limbs){
   const swing=sign*Math.sin(phase),strike=sign===p.foot?kick:0
   const sweep=(p.sweep||0)*(side?-1:1)
   const sidestep=Math.max(0,sign*sweep)
   const bend=.21+crouch*3.4+run*(.2+.85*Math.max(0,sign*Math.cos(phase)))
   leg.rotation.z=sign*(.053+crouch*1.85+sidestep*.63)
   leg.rotation.x=.61*run*swing-.38*bend-strike*.94-sidestep*.63
   knee.rotation.x=bend*(1-strike)+sidestep*.47
   foot.rotation.x=-.72*(leg.rotation.x+knee.rotation.x)+.22*run*Math.max(0,swing)
   if(plant){
     const kicking=sign===p.foot
     // Flex the knee on the backswing, extend through the ball, then recover.
     const wind=Math.sin(Math.PI*p.prep),through=Math.sin(Math.PI*followThrough)
     const hip=kicking?-.38+p.power*(.83*wind-.54*through):-.105
     const flex=kicking?.38+p.power*(.78*wind-.25*through):.21
     leg.rotation.x+=plant*(hip-leg.rotation.x)
     leg.rotation.z=sign*.045
     knee.rotation.x+=plant*(flex-knee.rotation.x)
     foot.rotation.x=-hip-flex+.05
   }
   arm.rotation.x=.19-.57*run*swing+sign*kick*.47
   arm.rotation.z=sign*(.155+.1*run+kick*.41+Math.abs(p.dive)*1.39+Math.abs(p.lean||0)*.73)
   elbow.rotation.x=-.38-.66*run-.23*swing*run
   arm.rotation.y=0
   if(holding){
     arm.rotation.x=-.57;arm.rotation.z=0;arm.rotation.y=-sign*.22;elbow.rotation.x=-1.28
   }else if(throwing){
     arm.rotation.x=-release*(sign===1?1.82:.68)
   }else if(i<0){arm.rotation.x=-.25;arm.rotation.z+=sign*.22}
 }
 }
 follow.lerp(v,1-Math.exp(-6*dt))
  shadow.position.set(v.x,.06,v.z)
 const broadcast=cam===0&&k>0,offset=broadcast?follow.x*.35:0
 if(cam===0)camera.position.set(offset,34-Math.abs(offset)*.97,30-Math.abs(offset)*.72)
 else if(cam===1)camera.position.set(follow.x*.68,14,19+follow.z*.55)
 else camera.position.set(0,41,.1)
 camera.lookAt(cam===1?follow.x*.75:offset,0,cam===1?follow.z*.72:broadcast?follow.z*.17:.8)
 if(cam===3){
   const x=T.MathUtils.clamp(follow.x,-17,17)
   camera.position.set(x-3,4.65,follow.z+7.9)
   camera.lookAt(x,.87,follow.z)
 }
 if(cam!==2&&outcome&&['goal','high','wide'].includes(outcome.kind)&&live.elapsed-outcome.at<1.39){
   camera.position.set(outcome.d*10.8,5.1,outcome.z>0?-6.5:6.5)
   camera.lookAt(outcome.d*20,.7,0)
 }
 renderer.render(scene,camera)
 const width=field.clientWidth,height=field.clientHeight,placed=[];for(let {root,label,i} of [...players].sort((a,b)=>a.root.position.distanceToSquared(v)-b.root.position.distanceToSquared(v))){
 const pt=root.position.clone();pt.y=2.02;pt.project(camera)
 label.style.left=(pt.x+1)*50+'%';let ly=(1-pt.y)*height/2,lx=(pt.x+1)*width/2;const overlaps=()=>placed.some(([x,y])=>Math.abs(x-lx)<(width<510?32:47)&&Math.abs(y-ly)<17);if(overlaps())ly-=17;label.style.top=ly+"px"
 label.hidden=overlaps()||ly<16||Math.abs(pt.x)>.95||Math.abs(pt.y)>.93||(width<510&&i<0&&label.textContent!=='GK · 확보');if(!label.hidden)placed.push([lx,ly])
 }
 }
 function display(){$('routes').hidden=!enabled;field.classList.toggle('live',enabled);renderer.domElement.hidden=!enabled;players.forEach(p=>p.label.hidden=!enabled);$('mode').textContent=enabled?'3D · '+['중계','볼 추적','탑뷰','선수 근접'][cam]:'2D 전술판';$('dim').textContent=enabled?'2D 전환':'3D 전환';$('cam').disabled=!enabled;resize();dirty=true}
 $('cam').onclick=()=>{cam=(cam+1)%4;display()}
 $('dim').onclick=()=>{enabled=!enabled;display();paint2D()}
 new T.TextureLoader().load('green.svg',texture=>{
 texture.colorSpace=T.SRGBColorSpace
 const logo=new T.Mesh(new T.PlaneGeometry(5.55,5.55),new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.52,depthWrite:false}))
 logo.rotation.x=-Math.PI/2;logo.position.y=.041;scene.add(logo);dirty=true
 })
 display();sync();frame=requestAnimationFrame(draw);return {sync}
}
try{stadium=arena()}catch(e){console.warn(e);$('mode').textContent='2D 전술판 · 3D는 WebGL 필요';$('dim').hidden=$('cam').hidden=true}
