/* The small things around a neighbourhood court: a hand-turned scoreboard, coats on the fence, a cat, a street stall, rain and night. */
function courtside(T,{put,paper,words,sign,group,box,tall}){
  const ball=new T.SphereGeometry(1,10,8),rod=new T.CylinderGeometry(1,1,1,8),cone=new T.ConeGeometry(1,1,14),mats={},mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c})
  const solid=(g,geo,c,x,y,z,w,h,d,rx=0,rz=0)=>{const o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o);return o}
  const glow=(g,c,x,y,z,w,h,d)=>{const o=new T.Mesh(box,new T.MeshBasicMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}

  /* The score, turned over by whoever is sitting out. */
  const face=document.createElement('canvas');face.width=512;face.height=256;const chalk=new T.CanvasTexture(face);chalk.colorSpace=T.SRGBColorSpace;chalk.anisotropy=4;let shown=''
  function score(home,away,names){
    const key=[home,away,...names].join();if(key===shown)return;shown=key
    const c=face.getContext('2d'),card=(x,n,col,name)=>{c.fillStyle=col;c.fillRect(x,16,178,170);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,99,178,4);c.fillStyle='#fff';c.font='800 150px "Pretendard Title",system-ui,sans-serif';c.fillText(n,x+89,106);c.fillStyle='#f2efe6';c.font='800 34px "Pretendard Title",system-ui,sans-serif';c.fillText(name,x+89,218,190)}
    c.fillStyle='#22302a';c.fillRect(0,0,512,256);c.textAlign='center';c.textBaseline='middle';card(28,home,'#1f5a45',names[0]);card(306,away,'#a32338',names[1]);c.fillStyle='#f2efe6';for(const y of [78,124]){c.beginPath();c.arc(256,y,9,0,7);c.fill()}chalk.needsUpdate=true
  }
  function scoreboard(g){sign(g,chalk,0,1.28,-12.05,2.1,1.05);put(g,0xd9d4c4,0,1.28,-12.09,2.2,1.15,.05);for(const s of [-1,1])put(g,0x8b6a45,s*.85,.36,-12.1,.07,.75,.07)}
  // Padded coats and track tops hooked on the fence.
  const coat=(col,zip)=>paper(128,160,c=>{c.clearRect(0,0,128,160);c.fillStyle=col;c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;const p=(...v)=>{c.beginPath();v.forEach(([x,q],n)=>n?c.lineTo(x,q):c.moveTo(x,q));c.closePath();c.fill();c.stroke()}
    p([38,26],[20,40],[8,122],[26,128],[38,70]);p([90,26],[108,40],[120,122],[102,128],[90,70]);p([38,24],[90,24],[98,142],[30,142]);c.beginPath();c.ellipse(64,20,22,16,0,0,7);c.fill();c.stroke();c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(64,24,13,9,0,0,7);c.fill()
    c.strokeStyle=zip;c.lineWidth=3;c.beginPath();c.moveTo(64,32);c.lineTo(64,142);c.stroke();c.strokeStyle='rgba(0,0,0,.22)';for(const q of [58,82,106,128]){c.beginPath();c.moveTo(33,q);c.lineTo(95,q);c.stroke()}})
  const wardrobe=['#2a3340:#cfd3d4','#8a8f92:#22282a','#23563a:#f2efe6','#101418:#a32338','#9a5a2c:#f2e2b0'].map(v=>{const m=coat(...v.split(':'));return new T.MeshLambertMaterial({map:m,transparent:true,alphaTest:.4,side:T.DoubleSide})}),hang=new T.PlaneGeometry(1,1.25)
  function clothes(g,z){for(const [x,y,n,s] of [[-9.7,1.42,0,.98],[-8.85,1.4,1,.9],[-3.7,1.44,2,.96],[3.6,1.42,3,1],[9.2,1.4,4,.92]]){const o=new T.Mesh(hang,wardrobe[n]);o.position.set(x,y,z+.06);o.scale.setScalar(s);o.rotation.z=(n%3-1)*.05;g.add(o)}}
  function stuff(g){
    // Cool box, camping chair, a phone on a tripod, spare balls, cones, somebody's slippers.
    put(g,0x3f79a8,-3.1,.22,-11.6,.62,.36,.4);put(g,0xf1f1ec,-3.1,.43,-11.6,.66,.08,.44)
    put(g,0x1f4a40,10.2,.46,-11.7,.55,.05,.5);const b=put(g,0x1f4a40,10.2,.8,-11.95,.55,.62,.05);b.rotation.x=-.2;for(const [a,z] of [[-.25,-.2],[.25,-.2],[-.25,.2],[.25,.2]])put(g,0x9aa19f,10.2+a,.23,-11.7+z,.035,.46,.035)
    for(const a of [-.35,0,.35])solid(g,rod,0x24282a,3.1+a*.7,.58,-11.35+Math.abs(a)*.4,.018,1.2,.018,0,a*.55);put(g,0x111315,3.1,1.24,-11.35,.09,.17,.02)
    for(const [x,z] of [[-10.3,-11.9],[-10.02,-11.7],[9.1,-11.8]])solid(g,ball,x<-10.1?0xf2f2ee:0xf0c53c,x,.13,z,.13,.13,.13)
    for(const [x,z] of [[-21.4,-11.4],[21.4,-11.4],[-21.4,11.2],[21.4,11.2]]){solid(g,cone,0xf07a2a,x,.17,z,.13,.34,.13);put(g,0xf07a2a,x,.02,z,.3,.03,.3)}
    for(const x of [7.95,8.12]){put(g,0x2d5f9a,x,.03,-11.25,.1,.05,.26)}
    // The plastic bag every team brings.
    solid(g,ball,0xe9ecec,-7.95,.15,-11.35,.2,.17,.16)
  }
  const rules=()=>words(512,384,'#f4f2ea',[['구장 이용 안내',256,52,46,'#a01a22'],['공 넘어가면 본인이 주워 오기',256,124,34,'#22282a'],['축구화 말고 풋살화',256,180,34,'#22282a'],['담배는 저 멀리',256,236,34,'#22282a'],['싸우면 둘 다 퇴장',256,292,34,'#22282a'],['- 구장 주인 -',256,346,28,'#6a6f70']])
  const flyer=()=>words(1024,176,'#f0c53c',[['동네통닭',250,90,96,'#a01a22'],['경기 끝나면 여기로',690,92,58,'#22282a']])

  /* A cat that thinks the court is hers. */
  const cat=new T.Group(),fur=0xd8904a,legs=[];cat.visible=false
  solid(cat,ball,fur,0,.27,0,.115,.115,.25);solid(cat,ball,0xf3e6d2,0,.23,.04,.09,.09,.19);solid(cat,ball,fur,0,.4,.27,.105,.095,.1);solid(cat,ball,0xf3e6d2,0,.375,.35,.055,.04,.04)
  for(const s of [-1,1]){solid(cat,cone,fur,s*.06,.5,.26,.035,.08,.035);solid(cat,ball,0x1c1f1e,s*.045,.42,.362,.014,.02,.01);for(const z of [.15,-.15]){const l=new T.Group();l.position.set(s*.065,.2,z);solid(l,rod,fur,0,-.1,0,.026,.2,.026);cat.add(l);legs.push(l)}}
  const tail=new T.Group();tail.position.set(0,.3,-.23);solid(tail,rod,fur,0,.13,-.05,.022,.32,.022,-.35);cat.add(tail)
  const walk={x:-16,way:1,stop:3,rest:0,was:0}
  function prowl(now,cheer){
    const dt=Math.min(.06,(now-walk.was)/1000||0);walk.was=now
    if(cheer){walk.rest=0;walk.stop=4}
    if(walk.rest>0){walk.rest-=dt;if(walk.rest<=0){walk.stop=4+Math.random()*8;if(Math.random()<.4)walk.way*=-1}}else{walk.x+=walk.way*dt*(cheer?4.2:.75);walk.stop-=dt;if(walk.stop<0)walk.rest=3+Math.random()*7;if(Math.abs(walk.x)>19)walk.way=-Math.sign(walk.x)}
    const on=walk.rest<=0,p=now/1000*(cheer?22:7.5);cat.position.set(walk.x,0,-10.75);cat.rotation.y+=((on?walk.way*Math.PI/2:0)-cat.rotation.y)*Math.min(1,dt*6);cat.rotation.x=0
    legs.forEach((l,i)=>l.rotation.x=on?Math.sin(p+(i%3?Math.PI:0))*.55:0);tail.rotation.z=Math.sin(now/1000*1.7)*.35;tail.rotation.x=on?-.5:.1
  }

  /* Across the street: a food stall, a delivery scooter, a bicycle. */
  const lamps=[]
  function street(g){
    const x=8.2,z=-16.9;for(const [a,b] of [[-1.7,-1],[1.7,-1],[-1.7,1],[1.7,1]])put(g,0x8d9593,x+a,1.1,z+b,.06,2.2,.06)
    const top=new T.Mesh(new T.ConeGeometry(2.75,.95,4),new T.MeshLambertMaterial({color:0xe8662b}));top.rotation.y=Math.PI/4;top.position.set(x,2.65,z);top.scale.z=.72;g.add(top)
    for(let i=0;i<9;i++)put(g,i%2?0xf3efe4:0xe8662b,x-1.7+i*.425,2.08,z+1.02,.42,.24,.03);put(g,0xb9bfbe,x,.5,z+.7,3.1,1,.6);put(g,0xe9e4d6,x,1.03,z+.7,3.2,.07,.7)
    sign(g,words(512,128,'#a01a22',[['어묵  떡볶이  컵라면',256,66,50,'#fff3d2']]),x,.52,z+1.02,2.4,.56);for(const a of [-1,0,1])solid(g,rod,0x8a8f8c,x+a*.8,1.17,z+.7,.2,.2,.2)
    lamps.push(glow(g,0xfff0c2,x-.9,1.9,z+.6,.13,.16,.13),glow(g,0xfff0c2,x+.9,1.9,z+.6,.13,.16,.13))
    // The rider stopped to watch.
    const r=-17.6;solid(g,rod,0x1c1f1e,r-.62,.24,-14.3,.24,.12,.24,Math.PI/2);solid(g,rod,0x1c1f1e,r+.62,.24,-14.3,.24,.12,.24,Math.PI/2);put(g,0x2f7d74,r,.46,-14.3,1.1,.26,.3);put(g,0x1c1f1e,r-.12,.72,-14.3,.7,.12,.28);put(g,0x2f7d74,r+.55,.72,-14.3,.12,.62,.34);put(g,0x1c1f1e,r+.52,1.06,-14.3,.05,.05,.66);put(g,0xb3202b,r-.62,1.02,-14.3,.52,.5,.5)
    const w=new T.TorusGeometry(.3,.022,6,20),k=new T.MeshLambertMaterial({color:0x2a2f2d});for(const s of [-.5,.5]){const o=new T.Mesh(w,k);o.position.set(-6.4+s,.32,-13.1);g.add(o)}for(const [a,b,l,t] of [[-6.4,.55,.95,1.35],[-6.62,.5,.55,.5],[-6.05,.6,.62,-.35]])solid(g,rod,0x3b7bbf,a,b,-13.1,.018,l,.018,0,t)
  }
  // The ball nobody has got down since spring.
  const stuck=(g,x,y,z)=>solid(g,ball,0xf0e68a,x,y,z,.13,.13,.13)

  /* What comes down: rain as streaks, everything else as flecks. One draw call either way, moved in the vertex shader. */
  const fall={value:0},lean={value:0},N=900,drops=[],kind=[],spot=()=>[(Math.random()-.5)*56,Math.random()*11,(Math.random()-.5)*34];for(let i=0;i<N;i++){const p=spot();drops.push(...p,...p);kind.push(0,1)}
  const sheet=new T.BufferGeometry();sheet.setAttribute('position',new T.Float32BufferAttribute(drops,3));sheet.setAttribute('end',new T.Float32BufferAttribute(kind,1))
  // The shower follows the picture: a wide one over the whole court, a tight one round the ball on the close cameras.
  const spread={value:1},heart={value:new T.Vector2()},head='uniform float uT,uL,uK;uniform vec2 uC;',wrap='p.x=mod(position.x*uK+(11.-p.y)*uL-uC.x+28.*uK,56.*uK)-28.*uK+uC.x;p.z=mod(position.z*uK-uC.y+17.*uK,34.*uK)-17.*uK+uC.y;'
  const streaks=new T.LineSegments(sheet,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:fall,uL:lean,uK:spread,uC:heart,uF:{value:.42}},vertexShader:'attribute float end;'+head+'void main(){vec3 p=position;p.y=mod(p.y-uT*13.,11.);'+wrap+'p.y+=end*.55;p.x-=end*.55*uL*.28;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uF;void main(){gl_FragColor=vec4(.86,.92,1.,uF);}'}))
  const M=640,at=[],own=[];for(let i=0;i<M;i++){at.push(...spot());own.push(Math.random())}
  const bits=new T.BufferGeometry();bits.setAttribute('position',new T.Float32BufferAttribute(at,3));bits.setAttribute('own',new T.Float32BufferAttribute(own,1))
  const look={uT:fall,uL:lean,uK:spread,uC:heart,uV:{value:1.6},uR:{value:.05},uH:{value:1},uA:{value:new T.Color()},uB:{value:new T.Color()},uS:{value:0}}
  // Flecks turn over as they fall, so petals and leaves blink from broad to thin.
  const flecks=new T.Points(bits,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:look,vertexShader:'attribute float own;uniform float uV,uR,uH;'+head+'varying float vO;varying float vT;void main(){vec3 p=position;vO=own;vT=uT*(1.+own*2.5)+own*40.;p.y=mod(p.y-uT*uV*(.7+own*.6),11.);'+wrap+'p.x+=sin(uT*(.8+own)+position.z*3.)*.45;p.z+=cos(uT*(.6+own)+position.x*2.)*.3;vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=max(1.6,uR*(.7+own*.6)*uH*projectionMatrix[1][1]/-e.z);}',fragmentShader:'uniform vec3 uA,uB;uniform float uS;varying float vO;varying float vT;void main(){vec2 q=gl_PointCoord-.5;float c=cos(vT),s=sin(vT);q=mat2(c,-s,s,c)*q;q.y/=mix(1.,.28+.5*abs(sin(vT*1.7)),uS);float d=length(q);if(d>.5)discard;gl_FragColor=vec4(mix(uA,uB,vO),mix(smoothstep(.5,.15,d),1.,uS)*.95);}'}))
  const rain=new T.Group();rain.add(streaks,flecks);for(const o of rain.children){o.frustumCulled=false;o.visible=false}
  // speed, size in metres, two colours, how flat
  const FLECK={snow:[1.5,.075,'#ffffff','#e8f0f8',0],petal:[1.15,.13,'#ffd3df','#f7a8bf',1],leaf:[1.7,.16,'#c9782c','#8f3f1c',1]}

  return {score,cat,rain,lamps,
    dress(g,inside){scoreboard(g);clothes(g,inside?-12.62:-12.6);stuff(g);sign(g,rules(),12.5,1.75,inside?-12.6:-12.56,1.7,1.28);sign(g,flyer(),inside?17.4:17,1.55,inside?-12.61:-12.57,5,.86);if(inside){stuck(g,-6.8,5.12,-12.5);put(g,0xb98f5c,14.2,.2,-12.2,.6,.4,.45);sign(g,words(256,128,'#f4f2ea',[['분실물',128,66,54,'#22282a']]),14.2,.2,-11.96,.5,.25)}else{stuck(g,3.8,5.9,-12.55);street(g)}},
    aim(x,z,d){spread.value=d<19?.5:1;heart.value.set(x,z)},
    // f: [what, how many, how far the wind carries it]
    weather(f){const [w,n,slant]=f||[];streaks.visible=w==='rain';flecks.visible=!!FLECK[w];lean.value=(slant||0)*(w==='rain'?.28:.55);if(w==='rain')sheet.setDrawRange(0,n*2);else if(w){const [v,r,a,b,s]=FLECK[w];bits.setDrawRange(0,n);look.uV.value=v*(slant>5?1.5:1);look.uR.value=r;look.uA.value.set(a).convertLinearToSRGB();look.uB.value.set(b).convertLinearToSRGB();look.uS.value=s}},
    tick(now,cheer,small){if(streaks.visible||flecks.visible){fall.value=now/1000%1000;look.uH.value=tall()/2}cat.visible=small;if(small)prowl(now,cheer)}}
}
