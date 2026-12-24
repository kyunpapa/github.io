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
 const limbs=[]
 part(root,shirt,0,1.18,0,.58,.66,.39)
 part(root,navy,0,.82,0,.56,.24,.4)
 part(root,skin,0,1.74,0,.239,.285,.245,orb)
 part(root,0x241c22,0,1.89,-.03,.253,.178,.25,orb)
 for(let sign of [-1,1]){
 part(root,navy,sign*.09,1.75,.22,.037,.045,.025,orb)
 const arm=new T.Group(),leg=new T.Group();root.add(arm,leg);arm.position.set(.37*sign,1.42,0);leg.position.set(.15*sign,.78,0)
 part(arm,shirt,0,-.1,0,.2,.26,.3);part(arm,skin,0,-.39,.05,.16,.36,.19)
 part(leg,navy,0,-.12,0,.235,.24,.32);part(leg,skin,0,-.31,0,.18,.18,.2)
 part(leg,shirt,0,-.52,0,.19,.3,.22);part(leg,0x102134,0,-.7,.055,.22,.15,.36)
 limbs.push({arm,leg,sign})
 }
 part(root,0x14533f,0,.035,0,.57,.018,.42,orb)
 const label=document.createElement('button');field.append(label);label.className='tag '+(side?'red':'lime')
 label.onclick=()=>{if(i>=0)inspectPlayer(teams[side][i].id)}
 players.push({root,limbs,side,i,label,to:new T.Vector3(),from:new T.Vector3()})
 }
 const ball=b(white,0,.25,0,.255,.255,.255,new T.IcosahedronGeometry(1,1))
 const shadow=b(0x193f32,0,.06,0,.29,.02,.22,orb)
 let cam=0,enabled=true,last=-1,begin=0,duration=1,frame,dirty=true
 function resize(){if(!field.clientWidth)return;renderer.setSize(field.clientWidth,field.clientHeight,false);camera.aspect=field.clientWidth/field.clientHeight;camera.updateProjectionMatrix();dirty=true}
 new ResizeObserver(resize).observe(field)
 function sync(){
 if(k!==last){last=k;begin=performance.now();duration=timer?+$('speed').value:1100}
 players.forEach(({root,side:s,i,label,to,from})=>{
 let list=slots(s),role=list[i],sign=s?-1:1
 let x=({수비:-12,미드:-6,공격:-2.5})[role],z=list.filter(v=>v==role).length==1?0:list.indexOf(role)==i?-5:5
 if(k){x+=active===s?6:-2;z+=Math.sin(k*1.7+i+s)*1.4}
 if(action&&s===active&&action.to===i){x=action.shot?11:6;z*=.69}
 if(i<0){x=-18.6;z=k?Math.sin(k+s)*.93:0}
 to.set(x*sign,0,z);if(!k)root.position.copy(to);from.copy(root.position)
 label.textContent=i<0?'GK':teams[s][i].name
 })
 dirty=true
 }
 function draw(now){
 frame=requestAnimationFrame(draw)
 if(!enabled||$('game').hidden||!field.clientWidth)return
 let u=Math.min(1,Math.max(0,(now-begin)/duration))
 if(!dirty&&u>=1)return
 dirty=u<1
 const at=(s,i)=>players[s*6+i+1].root.position
 for(let {root,from,to,limbs,side} of players){
 root.position.lerpVectors(from,to,1-(1-u)**2)
 root.rotation.y=side?-1.15:1.15
 for(let {leg,arm,sign} of limbs){leg.rotation.x=Math.sin(u*4*Math.PI)*sign*.64;arm.rotation.x=-leg.rotation.x*.85}
 }
 let v=ball.position
 v.set(0,.26,0)
 if(action&&k){
 let {side:s,from,to,shot,goal}=action,sign=s?-1:1
 v.copy(at(s,from)).lerp(at(s,to),Math.min(1,u*1.8));v.x+=sign*.6;v.y=.26+.23*Math.sin(Math.min(1,u*1.8)*Math.PI)
 if(shot&&u>.56){let q=(u-.56)/.44;v.lerp(new T.Vector3(sign*(goal?20.65:19.8),goal?.5:.27,goal?1.17:3.2),q);v.y+=Math.sin(q*Math.PI)*1.45}
 }
 shadow.position.set(v.x,.06,v.z)
 if(cam===0)camera.position.set(0,34,30)
 else if(cam===1)camera.position.set(v.x*.68,14,19+v.z*.55)
 else camera.position.set(0,41,.1)
 camera.lookAt(cam===1?v.x*.75:0,0,cam===1?v.z*.72:0.8)
 renderer.render(scene,camera)
 const placed=[];for(let {root,label,i} of players){
 const pt=root.position.clone();pt.y=2.13;pt.project(camera)
 label.style.left=(pt.x+1)*50+'%';let ly=(1-pt.y)*field.clientHeight/2,lx=(pt.x+1)*field.clientWidth/2;while(placed.some(([x,y])=>Math.abs(x-lx)<(field.clientWidth<510?32:47)&&Math.abs(y-ly)<17))ly-=17;placed.push([lx,ly]);label.style.top=ly+"px"
 label.hidden=Math.abs(pt.x)>.95||Math.abs(pt.y)>.93||(field.clientWidth<510&&i<0)
 }
 }
 function display(){field.classList.toggle('live',enabled);renderer.domElement.hidden=!enabled;players.forEach(p=>p.label.hidden=!enabled);$('mode').textContent=enabled?'3D · '+['중계','볼 추적','탑뷰'][cam]:'2D 전술판';$('dim').textContent=enabled?'2D 전환':'3D 전환';$('cam').disabled=!enabled;resize();dirty=true}
 $('cam').onclick=()=>{cam=(cam+1)%3;display()}
 $('dim').onclick=()=>{enabled=!enabled;display()}
 display();sync();frame=requestAnimationFrame(draw);return {sync}
}
try{stadium=arena()}catch(e){console.warn(e);$('mode').textContent='2D 전술판 · 3D는 WebGL 필요';$('dim').hidden=$('cam').hidden=true}
