// 3D stadium. Colours come from the club crest: deep green, deep red, gold and white.
function arena(field){
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1.57,.1,180),renderer=new T.WebGLRenderer({antialias:true})
 const crisp=matchMedia('(pointer:fine)').matches
 renderer.setPixelRatio(Math.min(devicePixelRatio,crisp?2:1.75))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 field.append(renderer.domElement)
 scene.background=new T.Color(0x1c3322)
 scene.fog=new T.Fog(0x1c3322,72,130)
 scene.add(new T.HemisphereLight(0xffffff,0xb99a72,1.75))
 const sun=new T.DirectionalLight(0xfff6e6,2.1);sun.position.set(-9,30,13);scene.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(crisp?2048:1024,crisp?2048:1024);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:16,bottom:-16,near:5,far:60})
 const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,8),mats={}
 function part(parent,color,x,y,z,w,h,d,geo=box){
 const mat=mats[color]??=new T.MeshStandardMaterial({color,roughness:.82})
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 const b=(...a)=>part(scene,...a),white=0xffffff,navy=0x1b2c1f
 // Maple court with a stained D, like an indoor futsal hall. 40 x 20 m, all markings to the laws.
 b(0x26462c,0,-.19,0,70,.28,48)
 const wood=document.createElement('canvas');wood.width=2048;wood.height=1024
 {const c=wood.getContext('2d'),M=51.2;c.fillStyle='#dcb67f';c.fillRect(0,0,2048,1024)
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 for(let y=0;y<1024;y+=8)for(let x=-rnd()*140;x<2048;){const w=90+rnd()*130;c.fillStyle='rgba('+(rnd()<.5?'120,74,28,':'255,232,190,')+(.03+rnd()*.075)+')';c.fillRect(x,y,w-1,7);x+=w}
 c.lineWidth=.08*M*1.15;c.strokeStyle='#fff'
 const X=m=>(m+20)*M,Z=m=>(m+10)*M
 const area=e=>{c.beginPath();c.moveTo(X(20*e),Z(-7.9));c.arc(X(20*e),Z(-1.9),6*M,-Math.PI/2,e>0?Math.PI:0,e>0);c.lineTo(X(14*e),Z(1.9));c.arc(X(20*e),Z(1.9),6*M,e>0?Math.PI:0,Math.PI/2,e>0);c.lineTo(X(20*e),Z(7.9))}
 for(const e of [-1,1]){area(e);c.fillStyle='rgba(38,70,44,.26)';c.fill();area(e);c.stroke()
  for(const d of [14,10]){c.beginPath();c.arc(X(d*e),Z(0),.13*M,0,7);c.fillStyle='#fff';c.fill()}
  for(const w of [-1,1]){c.beginPath();c.arc(X(20*e),Z(10*w),.25*M,0,7);c.stroke();for(const m of [5,10]){c.beginPath();c.moveTo(X(m*e),Z(9.6));c.lineTo(X(m*e),Z(10));c.stroke()}}}
 c.beginPath();c.moveTo(X(0),0);c.lineTo(X(0),1024);c.stroke();c.beginPath();c.arc(X(0),Z(0),3*M,0,7);c.stroke();c.lineWidth*=2;c.strokeRect(0,0,2048,1024)}
 const floorMap=new T.CanvasTexture(wood);floorMap.colorSpace=T.SRGBColorSpace;floorMap.anisotropy=renderer.capabilities.getMaxAnisotropy()
 const court=new T.Mesh(new T.PlaneGeometry(40,20),new T.MeshStandardMaterial({map:floorMap,roughness:.62}))
 court.rotation.x=-Math.PI/2;court.position.y=.004;court.receiveShadow=true;scene.add(court)
 const nets=[]
 for(let s of [-1,1]){
 for(let j of [-1,1]){
 for(let n=0;n<8;n++)b(n%2?0x910012:white,s*20,.1375+n*.275,j*1.9,.13,.275,.13)
 b(white,s*20.7,2.2,j*1.9,1.4,.1,.1)
 }
 for(let n=0;n<13;n++)b(n%2?0x910012:white,s*20,2.2,-1.8+n*.3,.13,.13,.3)
 // Continuous mesh on back, sides and roof, anchored to the posts.
 const mesh=new T.Group();mesh.position.x=s*20;scene.add(mesh)
 const thread=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5})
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
 const floor=b(0x1f3a25,20.71*s,.008,0,1.35,.015,3.68)
 floor.material=new T.MeshBasicMaterial({color:0x1f3a25})
 nets.push({s,mesh,thread,floor})
 b(0x1f3a25,23.4*s,.5,0,.3,1,26)
 for(let j=0;j<5;j++){
 b(0x2f5537,(24.6+j)*s,j*.4,0,1,1+j*.5,32)
 if(s>0)b(j%2?0x355f3e:0x2b5033,0,.35+j*.42,-13.6-j*1.1,58,1+j*.5,1.1)
 }}
 const banner=document.createElement('canvas');banner.width=2048;banner.height=64
 let ctx=banner.getContext('2d');ctx.fillStyle='#910012';ctx.fillRect(0,0,2048,64);ctx.font='800 38px system-ui,sans-serif';ctx.textAlign='center'
 for(let j=0;j<5;j++){ctx.fillStyle=j%2?'#f4d99f':'#ffffff';ctx.fillText(j%2?'할라피뇨 풋볼 클럽':'JALAPEÑO FC',205+409*j,46)}
 const map=new T.CanvasTexture(banner);map.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(46,1.1),new T.MeshBasicMaterial({map}));scene.add(board);board.position.set(0,.56,-12)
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
   g.setIndex(indices);const body=new T.Mesh(g,kitMaterial);body.castShadow=true;parent.add(body)
 }
 const players=[]
 // Six more bodies, three a side, wait off the pitch for substitutions.
 function makeBody(root,side,gk,look){
 const {skin,hair,boot,cut,width,h}=look
 root.scale.set(width,h,Math.sqrt(width))
 const shirt=gk?(side?0x24282c:0xe5b44c):side?0xa30016:0x2c6a3b
 const shorts=gk?shirt:0xf3f1ea,trim=0xf4d99f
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
 head.scale.set(look.face/Math.sqrt(width),1/Math.sqrt(h),1)
 const lock=(x,y,z,w,r,d,tilt=0)=>{oval(head,hair,x,y,z,w,r,d).rotation.z=tilt}
 lock(0,.122,-.048,.122,.113,.097)
 lock(0,.176,0,.129,cut===1?.052:.072,.139)
 if(cut===0||cut===7){
   lock(-.045,.188,.068,.113,.061,.096,.28)
   lock(.081,.171,.055,.063,.054,.095,-.4)
 }
 if(cut===2||cut===7)for(let n=0;n<10;n++){
   const angle=n*Math.PI/5
   lock(Math.cos(angle)*.101,.19+.017*Math.sin(3*angle),Math.sin(angle)*.109,.061,.062,.059)
 }
 if(cut===2)lock(0,.224,0,.113,.079,.121)
 if(cut===3)lock(0,.222,.008,.124,.072,.157)
 if(cut===4){
   lock(0,.22,-.135,.076,.08,.077)
   lock(0,.092,-.091,.116,.108,.066)
 }
 if(cut===5)for(let n=-2;n<=2;n++)lock(n*.043,.16+.015*Math.abs(n),.104,.046,.068,.049,.24)
 if(cut===6)for(let n=-1;n<=1;n++)lock(n*.054,.216,.03,.055,.083-Math.abs(n)*.025,.105,-n*.2)
 if(look.band)oval(head,trim,0,.145,0,.146,.022,.157)
 if(look.beard)lock(0,-.048,.058,.084,.044,.064)
 for(const sign of [-1,1]){
   oval(head,skin,sign*.108,.038,-.002,.018,.039,.024)
   oval(head,hair,sign*.107,.105,-.011,.016,.054,.071)
   oval(head,hair,sign*.046,.061,.119,.015,.008,.006)
   oval(head,hair,sign*.046,.084,.12,.026,.005,.006).rotation.z=sign*.12
   const arm=joint(torso,sign*.223,.454,0),elbow=joint(arm,0,-.305,0)
   oval(arm,shirt,0,-.02,0,.091,.095,.107)
   loft(arm,shirt,[[-.165,.078,.083],[-.05,.089,.098],[.039,.074,.08]])
   loft(arm,trim,[[-.18,.078,.083],[-.159,.08,.085]])
   oval(arm,look.sleeve?shirt:skin,0,-.217,0,.065,.129,.073)
   loft(elbow,look.sleeve?shirt:skin,[[-.256,.038,.04],[-.153,.049,.057],[-.078,.06,.067],[0,.05,.057]])
   const glove=gk?white:skin
   oval(elbow,glove,0,-.296,.013,gk?.072:.045,gk?.11:.087,gk?.078:.058)
   oval(elbow,glove,-sign*.031,-.284,.055,.022,.046,.026)
   loft(elbow,gk?navy:look.tape?white:look.sleeve?trim:skin,[[-.253,.044,.047],[-.22,.045,.046]])
   const leg=joint(body,sign*.102,0,0),knee=joint(leg,0,-.421,0),foot=joint(knee,0,-.421,0)
   oval(leg,skin,0,-.286,.012,.078,.183,.092)
   loft(leg,shorts,[[-.253,.101,.114],[-.161,.104,.132],[-.06,.106,.135],[.036,.086,.113]])
   loft(leg,shirt,[[-.244,.102,.116],[-.23,.103,.119]])
   oval(knee,skin,0,0,.009,.068,.082,.077)
   loft(knee,shirt,[[-.425,.046,.059],[-.29,.045,.058,-.009],[-.165,.069,.085,-.018],[-.108,.074,.082,-.014],[-.045,.063,.071]])
   loft(knee,shorts,[[-.097,.074,.082,-.01],[-.07,.071,.08,-.006]])
   oval(foot,boot,0,-.021,.068,.073,.061,.152)
   oval(foot,boot,0,.006,-.007,.068,.073,.079)
   oval(foot,navy,0,-.065,.066,.073,.021,.156)
   oval(foot,shirt,0,.025,.081,.041,.018,.057)
   for(const g of [arm,elbow,leg,knee,foot])bake(g)
   limbs.push({arm,elbow,leg,knee,foot,sign})
 }
 for(const g of [head,body,torso])bake(g)
 // Squad number on the back, redrawn when a substitute comes on.
 const plate=document.createElement('canvas');plate.width=plate.height=96
 const print=new T.CanvasTexture(plate);print.colorSpace=T.SRGBColorSpace
 const back=new T.Mesh(new T.PlaneGeometry(.27,.27),new T.MeshBasicMaterial({map:print,transparent:true,depthWrite:false}))
 back.position.set(0,.36,-.163);back.rotation.y=Math.PI;torso.add(back)
 return {body,torso,head,limbs,plate,print,back,look,number:null}
 }
 function disposeBody(q){
   if(!q.body)return
   q.body.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
   q.back.material.dispose();q.print.dispose();q.body.removeFromParent()
 }
 function numberKit(q,number){
   if(q.number===number)return
   q.number=number
   const c=q.plate.getContext('2d')
   c.clearRect(0,0,96,96);c.fillStyle='#fff';c.font='800 70px system-ui,sans-serif'
   c.textAlign='center';c.fillText(number,48,74);q.print.needsUpdate=true
 }
 // Use the same mesh and lights for the profile without opening another WebGL context.
 function portrait(canvas,look,side,no){
   const studio=new T.Scene(),root=joint(studio,0,0,0)
   const q=makeBody(root,side,false,look)
   numberKit(q,no)
   for(const {arm,elbow,leg,sign} of q.limbs){
     arm.rotation.z=.18*sign;elbow.rotation.x=-.24;leg.rotation.z=.093*sign
   }
   const key=sun.clone();key.position.set(4,6,7);key.castShadow=false
   studio.add(scene.children[0].clone(),key)
   studio.background=new T.Color(0x1e3026)
   const cam=new T.OrthographicCamera(-1.12,1.12,1.22,-1.22,.1,20)
   cam.position.set(0,1.14,6);cam.lookAt(0,1.14,0)
   const old=renderer.getSize(new T.Vector2())
   const out=canvas.getContext('2d')
   renderer.setSize(448,488,false)
   for(const sign of [-1,1]){
     root.position.x=sign*.49;root.rotation.y=sign<0?.32:Math.PI+.42
     renderer.render(studio,cam)
     const w=renderer.domElement.width/2
     out.drawImage(renderer.domElement,sign<0?0:w,0,w,renderer.domElement.height,sign<0?0:224,0,224,488)
   }
   renderer.setSize(old.x,old.y,false)
   disposeBody(q)
 }
 for(let j=0;j<18;j++){
   const extra=j>=12,root=joint(scene,0,0,0),side=extra?+(j>=15):+(j>=6),i=extra?j%3:j%6-1
   const label=document.createElement('span');field.append(label);label.className='tag t'+side
   root.rotation.y=side?-1.2:1.2
   players.push({root,phase:j*2.4,side,i,label,leanX:0,leanZ:0,px:0,pz:0})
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
 ball.castShadow=true
 const shadow=b(0x7a5a30,0,.012,0,.15,.006,.13,orb)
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
 let cam=0,enabled=true,previous=0,routes=true
 const follow=new T.Vector3(),goal3=new T.Vector3(),lens={on:false,at:new T.Vector3(),to:new T.Vector3()}
 function resize(){if(!field.clientWidth)return;renderer.setSize(field.clientWidth,field.clientHeight,false);camera.aspect=field.clientWidth/field.clientHeight;camera.updateProjectionMatrix()}
 const watcher=new ResizeObserver(resize);watcher.observe(field)
 const mix=(a,b,t)=>a+(b-a)*t
 function draw(now,{live,before,alpha,started,scale,quiet,demo}){
 if(!enabled||!field.clientWidth)return
 const dt=Math.min(.06,(now-previous)/1000);previous=now
 const time=dt*scale
 arrows.forEach(a=>a.visible=false)
 const c=live.play
 if(c&&routes&&started&&live.owner!==undefined&&!quiet){
   if(c.stage!=='finish'&&c.stage!=='turn')drawRun(arrows[0],c.runner,c.runX*c.runner.d,c.runZ)
   const bx=live.ball.x*c.far.d
   drawRun(arrows[1],c.far,c.far.d*Math.min(17.7,Math.max(6,bx+10)),-c.wing*(bx>4?1.95:5.7))
 }
 const outcome=live.result
 for(const {s,mesh,thread,floor} of nets){
   const hit=outcome?.kind==='goal'&&outcome.d===s
   const age=hit?live.elapsed-outcome.at:0
   mesh.scale.x=hit?1+.28*Math.sin(Math.min(1,age/.5)*Math.PI)*Math.exp(-age*2):1
   thread.color.setHex(hit?0xf4d99f:0xffffff);thread.opacity=hit?.95:.53
   floor.material.color.setHex(hit?0x910012:0x1f3a25)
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
 const player=players[j],{root,side,i,label}=player,change=j<12?live.subs?.find(v=>v.p===live.all[j]):live.subs?.find(v=>v.s===side&&v.n===i),p=j<12?live.all[j]:change?.ghost
 player.idle=!p;if(!p){root.visible=false;continue}
 const appearanceSpec=appearance.get(p.name)
 if(player.look!==appearanceSpec){
   disposeBody(player)
   Object.assign(player,makeBody(root,side,i<0,appearanceSpec))
 }
 const {body,torso,head,limbs}=player
 label.classList.toggle('on',carrier===p)
 numberKit(player,i<0?1:p.no??p.info?.no??'')
 const cond=i<0?undefined:p.cond??p.info?.cond,shown=cond===undefined||cond===2?'':String(cond);if(label.dataset.cond!==shown)label.dataset.cond=shown
 const heard=p.info?.react&&heardNow(p.info),text=heard?p.name+' · '+heard:carrier===p&&i<0?'GK · 확보':p.move?p.name+' · '+p.move:p.name;if(label.textContent!==text)label.textContent=text
 const spot=at(p,j),step=Math.hypot(spot.x-player.px,spot.z-player.pz);player.px=spot.x;player.pz=spot.z
 root.position.set(spot.x,0,spot.z)
 const speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/5.4),sin=Math.sin(p.heading),cos=Math.cos(p.heading)
 // Split the velocity and acceleration into the body's own directions.
 const ahead=(p.vx*sin+p.vz*cos)/(speed||1),aside=(p.vx*cos-p.vz*sin)/(speed||1)
 const settle=1-Math.exp(-9*dt),push=(p.ax||0)*sin+(p.az||0)*cos,bank=(p.ax||0)*cos-(p.az||0)*sin
 player.leanX+=(T.MathUtils.clamp(push*.032,-.17,.2)-player.leanX)*settle
 player.leanZ+=(T.MathUtils.clamp(-bank*.036,-.2,.2)-player.leanZ)*settle
 const holding=i<0&&carrier===p
 const throwing=i<0&&p.kick>0
 const release=throwing?p.kick/.28:0
 const followThrough=i>=0&&p.kick>0?1-p.kick/.28:0
 const plant=p.prep?Math.min(1,p.prep*3):i>=0&&p.kick>0?Math.min(1,p.kick/.13):0
 const kick=plant*p.power
 root.rotation.y=p.heading
// Stride length grows with speed, so the feet match the ground covered.
 if(step<.9)player.phase+=(ahead<-.35?-1:1)*2*Math.PI*step/(.72+.42*speed)
 const phase=player.phase,moving=Math.min(1,speed/.7),reach=moving*Math.min(.66,.2+.095*speed)*Math.max(.35,Math.abs(ahead)),shuffle=moving*Math.abs(aside)*.3
 const guarding=i>=0&&live.attack!==undefined&&live.attack!==side&&speed<3.4&&Math.hypot(p.x-live.ball.x,p.z-live.ball.z)<5
 const crouch=i<0&&!holding?.075:guarding?.06:.014
 const breath=Math.sin(live.elapsed*3+j)*.006
 body.position.y=.93-crouch+.042*run*Math.sin(phase)**2+breath
 body.rotation.z=.031*run*Math.sin(phase)+p.dive*.51+player.leanZ
 body.rotation.x=player.leanX
 body.rotation.y=.105*run*Math.sin(phase)
 torso.rotation.z=(p.lean||0)*.82+p.dive*.22
 torso.rotation.x=.05+.13*run+.62*crouch+kick*.09
 torso.rotation.y=(p.lean||0)*.78-.23*run*Math.sin(phase)-.16*kick*p.foot
 const look=Math.atan2(v.x-p.x,v.z-p.z)-root.rotation.y
 head.rotation.y=T.MathUtils.clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.81,.81)*.74
 head.rotation.x=(carrier===p?.28:.06)-torso.rotation.x*.58
 for(let {leg,knee,foot,arm,elbow,sign} of limbs){
   const swing=sign*Math.sin(phase),strike=sign===p.foot?kick:0
   const sweep=(p.sweep||0)*(p.d??(side?-1:1))
   const sidestep=Math.max(0,sign*sweep)
   const bend=.14+crouch*3.4+moving*.1+(.12*moving+run*1.05)*Math.max(0,sign*Math.cos(phase))
   leg.rotation.z=sign*(.045+crouch*1.85+sidestep*.63)+shuffle*Math.sin(phase+(sign>0?0:.9))*Math.sign(aside)*.6
   leg.rotation.x=reach*swing-.38*bend-strike*.94-sidestep*.63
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
   arm.rotation.x=.12-(.12*moving+.55*run)*swing+sign*kick*.47
   arm.rotation.z=sign*(.155+.1*run+kick*.41+Math.abs(p.dive)*1.39+Math.abs(p.lean||0)*.73)
   elbow.rotation.x=-.22-.95*run-.2*swing*run
   arm.rotation.y=0;elbow.rotation.z=0
   if(holding){
     arm.rotation.x=-.57;arm.rotation.z=0;arm.rotation.y=-sign*.22;elbow.rotation.x=-1.28
   }else if(throwing){
     arm.rotation.x=-release*(sign===1?1.82:.68)
   }else if(i<0){arm.rotation.x=-.25;arm.rotation.z+=sign*.22}
 }
 }
 // Celebrations blend over the running pose.
 // High five on the touchline: the hands on the same side meet.
 players.forEach((q,j)=>{
   const v=q.idle?null:live.subs?.find(v=>j<12?v.p===live.all[j]:v.s===q.side&&v.n===q.i)
   if(!v?.clap)return
   for(const {arm,elbow,sign} of q.limbs)if(sign===(j<12?-1:1)){arm.rotation.x+=(-2.35-arm.rotation.x)*v.clap;arm.rotation.z+=(sign*.12-arm.rotation.z)*v.clap;elbow.rotation.x+=(-.35-elbow.rotation.x)*v.clap}
 })
 const party=demo||live.party,partyAt=party?live.all.indexOf(party.p):-1
 for(let j=0;j<12;j++){
   const player=players[j],{body,torso,head,limbs,side,i}=player
   let pose=null
   if(party&&party.t>=0){
     if(j===partyAt)pose=party.style.pose(party.t)
     else if(i>=0&&side===+(partyAt>5)&&!demo){
       const p=live.all[j],late=party.t-.35-(j%6)*.07
       if(late>0&&Math.hypot(p.vx,p.vz)<1.5)pose=(party.style.join&&party.style.move==='stand'?party.style:CHEER).pose(late)
       else if(late>0&&party.style.move==='fly')pose=party.style.pose(late)
     }
   }
   player.mix=pose?Math.min(1,(player.mix||0)+dt*scale*6.5):0
   if(!pose)continue
   const w=player.mix*player.mix*(3-2*player.mix),to=(o,key,v)=>{if(v!==undefined)o[key]+=(v-o[key])*w}
   to(body.position,'y',.93+(pose.y||0));if(pose.pitch!==undefined)body.rotation.x=pose.pitch;else to(body.rotation,'x',0)
   to(body.rotation,'z',pose.roll||0);if(pose.yaw!==undefined)body.rotation.y=pose.yaw
   to(torso.rotation,'x',pose.tx||0);to(torso.rotation,'y',pose.ty||0);to(torso.rotation,'z',pose.tz||0)
   to(head.rotation,'x',pose.hx||0);to(head.rotation,'y',pose.hy||0);head.rotation.z=(pose.hz||0)*w
   for(const {arm,elbow,leg,knee,foot,sign} of limbs){
     const a=pose.arm[sign>0?'L':'R'],l=pose.leg?.[sign>0?'L':'R']
     to(arm.rotation,'x',a[0]);to(arm.rotation,'z',sign*a[1]);to(elbow.rotation,'x',a[2]);arm.rotation.y=-sign*(a[3]||0)*w;elbow.rotation.z=sign*(a[4]||0)*w
     if(l){to(leg.rotation,'x',l[0]);to(leg.rotation,'z',sign*l[1]);to(knee.rotation,'x',l[2]);to(foot.rotation,'x',pose.y<-.4?.9:-(l[0]+l[2]))}
   }
 }
 for(const q of players)if(!q.idle&&!q.mix)q.head.rotation.z=0
 follow.lerp(v,1-Math.exp(-3.2*dt))
 if(live.flight?.kind==='shot'&&!live.flight.wind&&Math.abs(v.x)<20.2){
   tail.push(v.clone());if(tail.length>9)tail.shift()
   const from=tail[0],len=Math.min(2.6,from.distanceTo(v));trail.visible=len>.2
   if(trail.visible){const dir=v.clone().sub(from).normalize();trail.position.copy(v).addScaledVector(dir,-len/2);trail.scale.set(1,len,1);trail.quaternion.setFromUnitVectors(up,dir)}
 }else{tail.length=0;trail.visible=false}
 shadow.position.set(v.x,.012,v.z);shadow.scale.setScalar(1);shadow.scale.set(.15,.006,.13)
 // Broadcast camera: high on the halfway side, panning with play.
 const narrow=camera.aspect<1.25,x=T.MathUtils.clamp(follow.x,-15,15)
 if(cam===0){if(started){camera.position.set(x*.7,narrow?20:17,narrow?27:24);camera.lookAt(x*.8,0,follow.z*.16+(narrow?1.2:.8))}else{camera.position.set(0,narrow?40:25,narrow?46:29);camera.lookAt(0,0,1.2)}}
 else if(cam===1){camera.position.set(x*.9,8.6,follow.z*.5+13.5);camera.lookAt(x,.4,follow.z*.72)}
 else if(cam===2){camera.position.set(0,narrow?50:37,.1);camera.lookAt(0,0,0)}
 const line=live.subs&&(live.subs.some(v=>v.stage!=='done'))&&cam!==2?live.subs.filter(v=>v.s===live.subs[0].s):null
 if(line){
   // Cut to the substitution zone. When both sides change, stay close on the first one.
   const xs=line.map(v=>v.x),lo=Math.min(...xs),hi=Math.max(...xs),mid=(lo+hi)/2,room=(hi-lo)*(narrow?.7:.3)
   camera.position.set(mid+Math.max(.6,3.6-room*.5),2.5+room*.12,16.2+room*1.25);camera.lookAt(mid,1.45,9.4)
 }
 if(!line&&cam===3){
   camera.position.set(x-2.4,3.1,follow.z+7.2)
   camera.lookAt(x,.9,follow.z)
 }
 const star=party&&cam!==2&&(demo||live.elapsed-(outcome?.at??0)>=1.39)?players[partyAt].root.position:null
 players.forEach((q,j)=>{
   if(j>=12){q.root.visible=!q.idle;return}
   // Keep the shot clear: no opponent between the camera and the scorer.
   const r=q.root.position
   q.root.visible=!star||demo||q.side===+(partyAt>5)||r.z<star.z-.5||Math.abs(r.x-star.x)>3.4
 })
 if(star){
   // Close-up on the scorer, wide enough for the team-mates around him.
   const fresh=!lens.on;lens.on=true
   const zx=star.x*.93,zz=star.z+(narrow?8.4:7)
   if(fresh)lens.at.set(zx,2.7,zz),lens.to.set(star.x,1,star.z)
   lens.at.lerp(goal3.set(zx,2.5,zz),1-Math.exp(-4*dt));lens.to.lerp(goal3.set(star.x,1.02,star.z),1-Math.exp(-7*dt))
   camera.position.copy(lens.at);camera.lookAt(lens.to)
 }else lens.on=false
 if(!star&&cam!==2&&outcome&&['goal','high','wide'].includes(outcome.kind)&&live.elapsed-outcome.at<1.39){
   camera.position.set(outcome.d*11.2,3.9,outcome.z>0?-5.6:5.6)
   camera.lookAt(outcome.d*20,.7,0)
 }
 renderer.render(scene,camera)
 const width=field.clientWidth,height=field.clientHeight,placed=[];for(let {root,label,i} of [...players].sort((a,b)=>a.root.position.distanceToSquared(v)-b.root.position.distanceToSquared(v))){
 if(!root.visible){label.hidden=true;continue}
 const pt=root.position.clone();pt.y=2.02*root.scale.y;pt.project(camera)
 label.style.left=(pt.x+1)*50+'%';let ly=(1-pt.y)*height/2,lx=(pt.x+1)*width/2;const overlaps=()=>placed.some(([x,y])=>Math.abs(x-lx)<(width<510?52:56)&&Math.abs(y-ly)<17);if(overlaps())ly-=17;label.style.top=ly+"px"
 label.hidden=overlaps()||ly<16||Math.abs(pt.x)>.95||Math.abs(pt.y)>.93||(width<510&&i<0&&label.textContent!=='GK · 확보');if(!label.hidden)placed.push([lx,ly])
 }
 }
 resize()
 return {draw,portrait,set cam(v){cam=v;previous=0},get cam(){return cam},set routes(v){routes=v},
  set enabled(v){enabled=v;renderer.domElement.hidden=!v;players.forEach(p=>p.label.hidden=true);if(v)resize()}}
}
