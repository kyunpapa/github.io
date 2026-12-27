/* The WFCC arena in São Paulo. The same boxes, the same light and the same crowd as every other ground (venue.js), on a blue court with the championship's own mark.
   It grows with the tournament: more people and more light from the groups to the last four, and gold everywhere for the final.
   Built the first time it is needed, taken down again with drop() once the squad has flown home. */
function worldHall(T,{scene,group,paper,put,lines,box,crisp}){
  const g=group(),gold=new T.Group(),semi=new T.Group();g.add(gold,semi)
  const small=!crisp,NAVY='#0b111c',DEEP='#111c30',GOLD='#d6b46c',SOFT='#f0d69c',font=z=>'800 '+z+'px "Pretendard Title",system-ui,sans-serif'
  const own=[],keep=t=>(own.push(t),t),plane=(w,h,m)=>new T.Mesh(keep(new T.PlaneGeometry(w,h)),keep(m)),at=(o,x,y,z,ry=0,rx=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,0);return o}
  let r0=5;const rnd=()=>(r0=(r0*16807)%2147483647)/2147483647
  /* ---------- the court ---------- */
  const emblem=new Image();let stage=-1,crestReady=false
  const court=keep(paper(2048,1024,()=>{})),paintCourt=()=>{
    const c=court.image.getContext('2d'),M=51.2,X=m=>(m+20)*M,Z=m=>(m+10)*M,last=stage===4,q=c.createLinearGradient(0,0,0,1024);q.addColorStop(0,'#235f9f');q.addColorStop(.5,'#2b70b6');q.addColorStop(1,'#235f9f');c.fillStyle=q;c.fillRect(0,0,2048,1024)
    // Planks under the paint, and the lamps on top of it.
    r0=5;for(let y=0;y<1024;y+=16){c.fillStyle='rgba(6,20,44,.1)';c.fillRect(0,y,2048,1);for(let x=-rnd()*200;x<2048;x+=160+rnd()*180){c.fillStyle='rgba('+(rnd()<.5?'8,28,58,':'180,215,255,')+(.015+rnd()*.035)+')';c.fillRect(x,y,150,15)}}
    for(let i=0;i<5;i++)for(const y of [270,760]){const x=230+i*398,w=c.createRadialGradient(x,y,8,x,y,200);w.addColorStop(0,'rgba(235,246,255,.16)');w.addColorStop(1,'rgba(235,246,255,0)');c.fillStyle=w;c.fillRect(x-200,y-200,400,400)}
    lines(c,M,X,Z,'rgba(11,24,48,.42)','#f6f9fc')
    c.fillStyle='rgba(11,24,48,.42)';c.beginPath();c.arc(1024,512,3*M-5,0,7);c.fill()
    if(last){c.strokeStyle=GOLD;c.lineWidth=9;c.beginPath();c.arc(1024,512,3*M-16,0,7);c.stroke()}
    if(crestReady)c.drawImage(emblem,1024-2.52*M,512-2.52*M,5.04*M,5.04*M)
    c.save();c.globalAlpha=.3;c.fillStyle='#eaf3ff';c.textAlign='center';c.textBaseline='middle';c.font=font(58);c.fillText('SÃO PAULO',X(-9.6),Z(8.35));c.fillText('FUTSAL',X(9.6),Z(8.35));c.restore();court.needsUpdate=true}
  emblem.onload=()=>{crestReady=true;paintCourt()};emblem.src='crests/wfcc.svg'
  const floor=plane(40,20,new T.MeshLambertMaterial({map:court}));at(floor,0,.004,0,0,-Math.PI/2);floor.receiveShadow=true;g.add(floor)
  const wood=keep(paper(1024,512,(c)=>{c.fillStyle='#c79a63';c.fillRect(0,0,1024,512);for(let y=0;y<512;y+=16)for(let x=-rnd()*150;x<1024;){const w=110+rnd()*150;c.fillStyle='rgba('+(rnd()<.5?'96,56,20,':'255,228,184,')+(.04+rnd()*.1)+')';c.fillRect(x,y,w-1.5,15);x+=w}}));wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(5,4)
  const apron=plane(84,58,new T.MeshLambertMaterial({map:wood}));at(apron,0,-.02,4,0,-Math.PI/2);apron.receiveShadow=true;g.add(apron)
  const rim=keep(paper(1024,64,c=>{c.fillStyle=NAVY;c.fillRect(0,0,1024,64);c.fillStyle=GOLD;c.fillRect(0,58,1024,3);c.textAlign='center';c.textBaseline='middle';c.fillStyle=SOFT;c.font=font(30);c.fillText('WORLD FUTSAL CHAMPIONS CUP',512,31)})),band=new T.MeshLambertMaterial({map:rim})
  for(const [z,t] of [[-10.95,0],[10.95,0]]){const o=plane(40,1.5,band);at(o,0,.006,z,0,-Math.PI/2);o.receiveShadow=true;g.add(o)}
  /* ---------- the boards ---------- */
  const board=keep(paper(2048,72,()=>{}));board.wrapS=T.RepeatWrapping;const maps=[]
  const led=(x,z,w,turn,shift)=>{const m=keep(board.clone());m.repeat.set(w/30,1);m.offset.x=shift;m.needsUpdate=true;const o=plane(w,.95,new T.MeshBasicMaterial({map:m}));at(o,x,.5,z,turn);g.add(o);put(g,0x05080e,x+(turn?Math.sign(x)*.12:0),.5,z-(turn?0:.12),turn?.18:w,1.04,turn?w:.18);maps.push(m)}
  led(0,-12.5,46,0,0);led(-23.6,0,24,Math.PI/2,.2);led(23.6,0,24,-Math.PI/2,.6)
  // Who pays for the neighbourhood club has paid for this as well. It is on the contract somewhere.
  function ads(list){
    const paid=(list||[]).slice(0,3).map(s=>[s.name,s.col,s.ink]),all=[['WFCC',NAVY,SOFT],...(paid[0]?[paid[0]]:[['망원유수지',DEEP,'#fff']]),['SÃO PAULO '+(typeof career!=='undefined'&&career?.season?yearOf(career.season):''),DEEP,'#ffffff'],...(paid[1]?[paid[1]]:[]),['WORLD FUTSAL CHAMPIONS CUP',NAVY,GOLD],...(paid[2]?[paid[2]]:[])]
    const c=board.image.getContext('2d'),w=2048/all.length;all.forEach(([t,bg,k],i)=>{c.fillStyle=bg;c.fillRect(i*w,0,w+1,72);c.fillStyle='rgba(214,180,108,.8)';c.fillRect(i*w,69,w+1,3);c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;let z=42;do c.font=font(z);while(c.measureText(t).width>w-34&&--z>16);c.fillText(t,(i+.5)*w,35)});board.needsUpdate=true;maps.forEach(m=>m.needsUpdate=true)}
  /* ---------- seats ---------- */
  const seats=[],tone=[0x1b2a45,0x223556];for(let j=0;j<(small?6:7);j++){const o=put(g,tone[j%2],0,.32+j*.23,-14-j*.98,50,.64+j*.46,.98);o.receiveShadow=true;for(let x=-24.4;x<24.6;x+=small?.82:.68)seats.push([x+(rnd()-.5)*.12,.64+j*.46,-13.9-j*.98,0])}
  for(const s of [-1,1])for(let j=0;j<5;j++){put(g,tone[j%2],s*(25.3+j*.98),.32+j*.23,-.6,.98,.64+j*.46,25);for(let z=-12;z<11.4;z+=small?.92:.76)seats.push([s*(25.2+j*.98),.64+j*.46,z+(rnd()-.5)*.12,-s*Math.PI/2])}
  put(g,0x3a4d70,0,1.02,-13.42,50,.06,.06);for(const s of [-1,1])put(g,0x3a4d70,s*24.7,1.02,-.6,.06,.06,25)
  // The upper tier is a painting: thousands of heads, thinner in the early rounds.
  const tier=keep(paper(2048,384,()=>{})),paintTier=()=>{const c=tier.image.getContext('2d'),full=[.5,.6,.72,.88,1][stage]??.6;r0=9;c.fillStyle='#101a2c';c.fillRect(0,0,2048,384);const col=['#1c4a40','#74263a','#e8e2d2','#c9ced6','#3d4a60','#5d6b84','#a98f5c','#8b3140','#2f5f9a','#d9b24a']
    for(let y=8,j=0;y<384;y+=19,j++){c.fillStyle=j%2?'#16233a':'#1a2943';c.fillRect(0,y+9,2048,10);for(let x=(j%2)*7;x<2048;x+=14.5){if(rnd()>full*.94)continue;const h=y+(rnd()-.5)*3,dim=.42+rnd()*.42;c.globalAlpha=dim;c.fillStyle=col[rnd()*col.length|0];c.fillRect(x+1,h+5,10,9);c.fillStyle='#c79a78';c.beginPath();c.arc(x+6,h+2,3.300,0,7);c.fill();c.fillStyle='#211a18';c.fillRect(x+2.700,h-1.800,6.600,3)}}
    c.globalAlpha=1;const q=c.createLinearGradient(0,0,0,384);q.addColorStop(0,'rgba(8,13,24,.82)');q.addColorStop(.5,'rgba(8,13,24,.32)');q.addColorStop(1,'rgba(8,13,24,.1)');c.fillStyle=q;c.fillRect(0,0,2048,384);tier.needsUpdate=true}
  const high=new T.MeshBasicMaterial({map:tier,fog:false}),upper=(w,x,z,ry,rep,shift)=>{const m=keep(tier.clone());m.wrapS=T.RepeatWrapping;m.repeat.set(rep,1);m.offset.x=shift;m.needsUpdate=true;tierMaps.push(m);const o=plane(w,9.5,new T.MeshBasicMaterial({map:m,fog:false})),h=new T.Group();o.rotation.x=-.62;o.position.y=8;h.add(o);h.position.set(x,0,z);h.rotation.y=ry;g.add(h)},tierMaps=[]
  upper(72,0,-24.2,0,1,0);for(const s of [-1,1])upper(44,s*33.6,-1.5,-s*Math.PI/2,.62,s>0?.3:.1)
  // The front of the upper tier, with a line of light that turns to gold.
  const edge=keep(new T.MeshBasicMaterial({color:0x9fb6da,fog:false}));put(g,0x0d1626,0,4.1,-20.95,72,1.5,.3);for(const s of [-1,1])put(g,0x0d1626,s*30.3,4.1,-1.5,.3,1.5,44)
  const glow=(x,y,z,w,h,d)=>{const o=new T.Mesh(box,edge);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o)};glow(0,4.72,-20.76,72,.07,.05);for(const s of [-1,1])glow(s*30.1,4.72,-1.5,.05,.07,44)
  const ring=keep(paper(2048,64,c=>{c.fillStyle='#0d1626';c.fillRect(0,0,2048,64);c.textAlign='center';c.textBaseline='middle';const t=['WFCC','SÃO PAULO','WORLD FUTSAL CHAMPIONS CUP','BRASIL'];t.forEach((x,i)=>{c.fillStyle=i%2?'#dfe8f6':SOFT;c.font=font(36);c.fillText(x,256+i*512,34)})}));at(g.add(plane(56,1.05,new T.MeshBasicMaterial({map:ring,fog:false})))&&g.children.at(-1),0,4.05,-20.72)
  const roof=plane(110,70,new T.MeshBasicMaterial({color:0x070b14,fog:false}));at(roof,0,17,-8,0,Math.PI/2);g.add(roof);const wall=plane(110,18,new T.MeshBasicMaterial({color:0x0a101c,fog:false}));at(wall,0,8,-29.5);g.add(wall);for(const s of [-1,1]){const w=plane(80,18,wall.material);at(w,s*40,8,0,-s*Math.PI/2);g.add(w)}
  // Two rows of lamps under the roof.
  const lamp=keep(new T.MeshBasicMaterial({color:0xf4f8ff,fog:false}));for(const z of [-16.5,-19.5])for(let i=-5;i<6;i++){const o=new T.Mesh(box,lamp);o.position.set(i*6,14.6,z);o.scale.set(3.4,.14,.5);g.add(o)}
  /* ---------- the big screen ---------- */
  const screen=keep(paper(1024,448,()=>{})),shown={key:''},cube=new T.Group();cube.position.set(0,10.8,-17.8);cube.rotation.x=.16;g.add(cube)
  {const o=plane(11.4,5,new T.MeshBasicMaterial({map:screen,fog:false}));cube.add(o);const b=new T.Mesh(box,keep(new T.MeshBasicMaterial({color:0x04070d,fog:false})));b.scale.set(11.9,5.5,.5);b.position.z=-.3;cube.add(b);for(const x of [-4,4]){const p=new T.Mesh(box,b.material);p.scale.set(.12,5,.12);p.position.set(x,4.5,-.2);cube.add(p)}}
  const pics={},picOf=src=>{if(!src)return null;const p=pics[src]??=(()=>{const i=new Image();i.onload=()=>{shown.key='';face(shown.v)};i.src=src;return i})();return p.complete&&p.naturalWidth?p:null}
  // v: {a, b, names, crests, line}
  function face(v){
    if(!v)return;const key=JSON.stringify(v);shown.v=v;if(shown.key===key)return;shown.key=key;const c=screen.image.getContext('2d'),q=c.createLinearGradient(0,0,0,448);q.addColorStop(0,'#101b30');q.addColorStop(1,'#0a111e');c.fillStyle=q;c.fillRect(0,0,1024,448);c.strokeStyle=stage===4?SOFT:GOLD;c.lineWidth=8;c.strokeRect(6,6,1012,436)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=SOFT;c.font=font(40);c.fillText(v.line,512,52);v.crests.forEach((s,i)=>{const p=picOf(s),x=i?842:182;if(p)c.drawImage(p,x-88,104,176,176);c.fillStyle='#fff';let z=46;do c.font=font(z);while(c.measureText(v.names[i]).width>320&&--z>20);c.fillText(v.names[i],x,334)})
    c.fillStyle='#fff';c.font=font(150);c.fillText(v.a+' : '+v.b,512,204);c.fillStyle='#8fa3c4';c.font=font(30);c.fillText('WFCC ARENA, SÃO PAULO',512,398);screen.needsUpdate=true}
  /* ---------- flags ---------- */
  const flagMap={},flagOf=k=>flagMap[k]??=(()=>{const t=keep(paper(192,128,()=>{})),cv=t.image;cv.addEventListener('painted',()=>t.needsUpdate=true);paintFlag(cv.getContext('2d'),k,192,128);return t})(),hung=[],waved=[],cloth=keep(new T.PlaneGeometry(1,1,8,1)),pole=keep(new T.CylinderGeometry(.02,.02,1,5)),stick=keep(new T.MeshLambertMaterial({color:0xcfd4dc}))
  // All eight clubs' countries hang from the roof; the two that play are waved in the stand.
  ;['kr','br','es','pt','jp'].forEach((k,i)=>{for(const s of [0,1]){const o=plane(3,2,new T.MeshBasicMaterial({map:flagOf(k),fog:false,side:T.DoubleSide}));at(o,(s?1:-1)*(8.6+i*4),8.3,-20.4);g.add(o);hung.push(o)}})
  function wave(k,x0,n){for(let i=0;i<n;i++){const h=new T.Group(),m=new T.MeshBasicMaterial({map:flagOf(k),side:T.DoubleSide}),o=new T.Mesh(cloth.clone(),m),p=new T.Mesh(pole,stick);keep(m);keep(o.geometry);o.scale.set(1.7,1.12,1);o.position.set(.86,1.35,0);p.scale.y=2.2;p.position.y=.9;h.add(o,p);const j=1+i%4;h.position.set(x0+i*2.3+rnd(),1.7+j*.46,-14.4-j*.98);h.userData={ph:rnd()*6,o};g.add(h);waved.push(h)}}
  const fly=(us,them)=>{waved.splice(0).forEach(h=>{g.remove(h);h.userData.o.geometry.dispose();h.userData.o.material.dispose()});const n=[2,3,3,5,6][stage]??3;wave(us,-22,n);wave(them,8,n)}
  /* ---------- the benches ---------- */
  for(const s of [-1,1]){const x=s*6.2;put(g,0x18243c,x,.44,-11.75,3.6,.08,.5);put(g,0x24375c,x,.95,-12.02,3.6,.7,.07);put(g,0x24375c,x,2,-11.95,3.9,.06,.8);for(const e of [-1.85,1.85])put(g,0xb9c4d6,x+e,1,-12.1,.06,2,.06);for(let i=0;i<4;i++)put(g,0xcfe4f2,x-2.3-i*.13,.13,-11.7,.07,.26,.07)}
  /* ---------- what only the later rounds have ---------- */
  const beam=keep(new T.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide,fog:false,blending:T.AdditiveBlending})),cone=keep(new T.ConeGeometry(2.6,16,20,1,true));for(const [x,t] of [[-17,.34],[-6,.12],[6,-.12],[17,-.34]]){const o=new T.Mesh(cone,beam);o.position.set(x,8.6,-14.5);o.rotation.z=t;semi.add(o)}
  {const m=keep(new T.MeshStandardMaterial({color:0xd6b46c,metalness:.55,roughness:.35,emissive:0x5a3f10,emissiveIntensity:.5})),bar=(x,y,z,w,h,d)=>{const o=new T.Mesh(box,m);o.position.set(x,y,z);o.scale.set(w,h,d);gold.add(o)};bar(0,1.04,-12.42,46,.08,.12);for(const s of [-1,1]){bar(s*23.5,1.04,0,.12,.08,24);bar(s*6,8.05,-17.55,.18,5.700,.18)}
   const sash=keep(paper(256,1024,c=>{const q=c.createLinearGradient(0,0,256,0);q.addColorStop(0,'#a37a2c');q.addColorStop(.5,'#f0d69c');q.addColorStop(1,'#a37a2c');c.fillStyle=q;c.fillRect(0,0,256,1024);c.fillStyle=NAVY;c.save();c.translate(128,512);c.rotate(-Math.PI/2);c.textAlign='center';c.textBaseline='middle';c.font=font(150);c.fillText('FINAL',0,8);c.restore()}));for(const x of [-27,27]){const o=plane(1.9,7.4,new T.MeshBasicMaterial({map:sash,fog:false}));at(o,x,9,-20.3);gold.add(o)}
   const step=put(gold,0x0f1a2e,0,.05,-11.2,5.4,.1,1.6);step.receiveShadow=true}
  const api={group:g,seats,
    // How far the tournament has come, and whose colours are in the stand.
    set({at:n=0,flags=['kr','br'],sponsors=[]}={}){const again=stage!==n;stage=n;if(again){paintCourt();paintTier();tierMaps.forEach(m=>m.needsUpdate=true)}semi.visible=n>2;gold.visible=n===4;edge.color.set(n===4?0xf0d69c:n===3?0xd6b46c:0x9fb6da);fly(...flags);ads(sponsors);shown.key=''},
    face,posts:()=>stage===4?[0xffffff,0xd6b46c]:[0xffffff,0x1f4f8f],part:()=>[.72,.8,.86,.95,1][stage]??.8,
    light:()=>stage===4?[0xfff3da,2.150]:stage===3?[0xfffaf0,2.05]:[0xf6f9ff,1.95],
    tick(now,cheer){const t=now/1000;maps.forEach((m,i)=>m.offset.x=(i*.25+now/46000)%1);for(const h of waved){h.rotation.z=Math.sin(t*(cheer?4.6:2.1)+h.userData.ph)*(cheer?.5:.26);const p=h.userData.o.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(t*6+p.getX(i)*5+h.userData.ph)*.09*(p.getX(i)+.5));p.needsUpdate=true}},
    drop(){scene.remove(g);g.traverse(o=>{if(o.isMesh&&o.geometry!==box)o.geometry.dispose?.()});own.forEach(x=>x.dispose?.());own.length=waved.length=0}}
  return api
}
