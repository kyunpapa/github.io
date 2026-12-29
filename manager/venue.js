/* Where the match is played. Indoors or outdoors, at three sizes: a caged neighbourhood court with nobody watching,
   a town gym with one small stand, and a full arena. Each is built the first time it is needed. */
const VENUES={out:'야외 잔디',in:'실내 코트'}
function buildVenue(scene,renderer,T,crisp){
  const box=new T.BoxGeometry(),mats={},groups={},both=new T.Group();scene.add(both)
  const group=()=>{const g=new T.Group();g.visible=false;scene.add(g);return g}
  const mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c}),put=(g,c,x,y,z,w,h,d)=>{const o=new T.Mesh(box,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
  const paper=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(crisp?8:4,renderer.capabilities.getMaxAnisotropy());return t}
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  // All markings to the laws of the game, on whichever floor. X and Z turn metres into pixels.
  function lines(c,M,X,Z,area,ink){
    c.lineWidth=.092*M;c.strokeStyle=ink
    const D=e=>{c.beginPath();c.moveTo(X(20*e),Z(-7.9));c.arc(X(20*e),Z(-1.9),6*M,-Math.PI/2,e>0?Math.PI:0,e>0);c.lineTo(X(14*e),Z(1.9));c.arc(X(20*e),Z(1.9),6*M,e>0?Math.PI:0,Math.PI/2,e>0);c.lineTo(X(20*e),Z(7.9))}
    for(const e of [-1,1]){if(area){D(e);c.fillStyle=area;c.fill()}D(e);c.stroke()
      for(const d of [14,10]){c.beginPath();c.arc(X(d*e),Z(0),.13*M,0,7);c.fillStyle=ink;c.fill()}
      for(const w of [-1,1]){c.beginPath();c.arc(X(20*e),Z(10*w),.25*M,e>0?(w>0?Math.PI:Math.PI/2):(w>0?-Math.PI/2:0),e>0?(w>0?1.5*Math.PI:Math.PI):(w>0?0:Math.PI/2));c.stroke();for(const m of [5,10]){c.beginPath();c.moveTo(X(m*e),Z(9.6));c.lineTo(X(m*e),Z(10));c.stroke()}}}
    c.beginPath();c.moveTo(X(0),Z(-10));c.lineTo(X(0),Z(10));c.stroke();c.beginPath();c.arc(X(0),Z(0),3*M,0,7);c.stroke();c.beginPath();c.arc(X(0),Z(0),.13*M,0,7);c.fillStyle=ink;c.fill();c.strokeRect(X(-20),Z(-10),40*M,20*M)
  }
  // Turf is painted for 52 by 30 metres. A smaller court shows the middle of it, so the lines keep their true size.
  const trim=(map,w,h)=>{map.repeat.set(w/52,h/(1184/2048*52));map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2);return map}
  // Shared tileable bump maps; never consume the match or stadium random stream.
  let rich=false
  const floors=[],grainMaps={}
  function grain(wood){
    const key=wood?'wood':'grass'
    if(grainMaps[key])return grainMaps[key]
    let seed=401
    const bytes=new Uint8Array(128*128*4)
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const n=seed>>>24,i=(y*128+x)*4
      bytes[i]=bytes[i+1]=bytes[i+2]=wood?125+28*Math.sin(y*Math.PI/4+.8*Math.sin(x*Math.PI/32))+n*.095:n
      bytes[i+3]=255
    }
    const tex=new T.DataTexture(bytes,128,128)
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(wood?8:19,wood?5:11)
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
    return grainMaps[key]=tex
  }
  function surface(f){
    const wood=f.rough<.7
    if(rich)f.pbr??=new T.MeshStandardMaterial({map:f.base.map,color:f.base.color,roughness:wood?.44:.94,bumpMap:grain(wood),bumpScale:wood?.008:.027})
    const next=rich?f.pbr:f.base
    next.color.copy(f.m.material.color);f.m.material=next;turfs[f.index]=next
  }
  function surfaceQuality(on){rich=on;floors.forEach(surface)}
  const ground=(g,map,w,h,y,rough)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;g.add(m);const f={m,base:m.material,rough,index:turfs.length};turfs.push(m.material);floors.push(f);if(rich)surface(f);return m},turfs=[]

  /* ---------- outdoor turf ---------- */
  // Worn artificial turf: no mowing stripes, a brighter grain and black rubber crumb. Used by both neighbourhood courts.
  const paintTurf=(stripes,ink)=>paper(2048,1184,(c,W,H)=>{
    const M=W/52,X=m=>(m+26)*M,Z=m=>(m+15)*M;c.fillStyle=stripes?'#4a8a38':'#4d7d42';c.fillRect(0,0,W,H)
    if(stripes)for(let i=0;i<20;i++){c.fillStyle=i%2?'#4f9140':'#437f34';c.fillRect(X(-25+i*2.5),0,2.5*M+1,H)}
    // Worn and lush patches, then the grain of the blades.
    for(let i=0;i<150;i++){const x=rnd()*W,y=rnd()*H,r=40+rnd()*150,q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rnd()<.5?'rgba(160,170,80,.075)':'rgba(16,60,20,.085)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)}
    const tile=document.createElement('canvas');tile.width=tile.height=256;const t=tile.getContext('2d');for(let i=0;i<5200;i++){t.strokeStyle=rnd()<.5?'rgba(18,52,14,'+(.1+rnd()*.2)+')':'rgba(190,220,120,'+(.05+rnd()*.15)+')';t.lineWidth=.9;const x=rnd()*256,y=rnd()*256;t.beginPath();t.moveTo(x,y);t.lineTo(x+(rnd()-.5)*3,y-2-rnd()*4);t.stroke()}
    c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H);if(!stripes){for(let i=0;i<9000;i++){c.fillStyle='rgba(20,24,18,'+(.08+rnd()*.2)+')';c.fillRect(rnd()*W,rnd()*H,1.4,1.4)}for(let x=1;x<12;x++){c.fillStyle='rgba(12,30,10,.16)';c.fillRect(x*W/12,0,1.5,H)}}lines(c,M,X,Z,null,ink)})
  function park(){const g=group(),far=new T.Group();g.far=far;g.add(far)
  put(g,0x6d6a62,0,-.2,-20,120,.3,80)
  // Fence, trees and flats behind the stand: any park court on the edge of a Korean city.
  const net=paper(128,128,(c)=>{c.clearRect(0,0,128,128);c.strokeStyle='rgba(30,70,46,.95)';c.lineWidth=3;for(let i=-128;i<256;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i+128,128);c.moveTo(i+128,0);c.lineTo(i,128);c.stroke()}});net.wrapS=net.wrapT=T.RepeatWrapping
  const fence=(x,z,w,turn)=>{const m=net.clone();m.repeat.set(w/1.1,5/1.1);m.needsUpdate=true;const f=new T.Mesh(new T.PlaneGeometry(w,5),new T.MeshBasicMaterial({map:m,transparent:true,side:T.DoubleSide,depthWrite:false}));f.position.set(x,2.5,z);f.rotation.y=turn;far.add(f);for(let k=0;k<=w/4;k++){const s=-w/2+k*4;put(far,0x2b5b3c,x+(turn?0:s),2.5,z+(turn?s:0),.1,5,.1)}for(const y of [.05,5])put(far,0x2b5b3c,x,y,z,turn?.08:w,.08,turn?w:.08)}
  fence(0,-18.6,64,0);fence(-32,-3,32,Math.PI/2);fence(32,-3,32,Math.PI/2)
  const leaf=new T.IcosahedronGeometry(1,1),trees=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),110),m4=new T.Matrix4(),q=new T.Quaternion(),col=new T.Color();let n=0
  for(let i=0;i<36;i++){const x=-62+i*3.55+rnd()*2,z=-24-rnd()*8,h=3.2+rnd()*2.6;for(let k=0;k<3;k++){m4.compose(new T.Vector3(x+(k-1)*1.1+rnd()*.8,h+(k===1?1.3:0)+rnd()*.5,z+rnd()),q.setFromEuler(new T.Euler(rnd()*3,rnd()*3,0)),new T.Vector3(1.5+rnd()*.9,1.4+rnd()*.8,1.5+rnd()*.7));trees.setMatrixAt(n,m4);trees.setColorAt(n++,col.setHSL(.25+rnd()*.06,.34+rnd()*.1,.22+rnd()*.12))}if(i%2)put(g,0x5a4632,x,1.5,z,.35,3.4,.35)}
  trees.count=n;g.add(trees)
  const flats=paper(256,512,(c)=>{c.fillStyle='#d9d6cc';c.fillRect(0,0,256,512);for(let y=0;y<26;y++)for(let x=0;x<8;x++){c.fillStyle=rnd()<.2?'#a9bccb':'#7b909f';c.fillRect(8+x*31,8+y*19.4,24,10);c.fillStyle='#c4c0b4';c.fillRect(8+x*31,18+y*19.4,24,3)}})
  g.day=flats;g.night=paper(256,512,(c)=>{c.fillStyle='#1b2430';c.fillRect(0,0,256,512);for(let y=0;y<26;y++)for(let x=0;x<8;x++){c.fillStyle=rnd()<.42?(rnd()<.6?'#ffdf9e':'#dfe9f2'):'#141b25';c.fillRect(8+x*31,8+y*19.4,24,10)}})
  for(const [x,z,w,h] of [[-46,-66,13,40],[-28,-74,12,48],[-9,-70,14,38],[12,-78,12,52],[30,-68,14,42],[50,-74,13,46]]){const b=new T.Mesh(box,g.flats??=new T.MeshLambertMaterial({map:flats}));b.position.set(x,h/2-2,z);b.scale.set(w,h,7);g.add(b)}
  for(const [x,z] of [[-24,-17.8],[24,-17.8]]){put(g,0x9aa19f,x,5.5,z,.24,11,.24);put(g,0xe9ece8,x,11,z+.2,2.6,1.1,.3)}
  // A roof edge out of view throws the long diagonal shade across the near half.
  const dir=new T.Vector3(-17,24,9).normalize(),up=14/dir.y,shape=new T.Shape([[-30,-13],[30,-3.5],[30,-30],[-30,-30]].map(([x,z])=>new T.Vector2(x+dir.x*up,z-dir.z*up))),roof=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}))
  roof.rotation.x=-Math.PI/2;roof.position.y=14;roof.castShadow=true;g.add(roof);g.roof=roof;return g}

  /* ---------- indoor hall ---------- */
  function hall(){const g=group()
  const wood=paper(2048,1024,(c)=>{const M=51.2;c.fillStyle='#d6ae76';c.fillRect(0,0,2048,1024)
    for(let y=0;y<1024;y+=8)for(let x=-rnd()*140;x<2048;){const w=90+rnd()*130;c.fillStyle='rgba('+(rnd()<.5?'120,74,28,':'255,232,190,')+(.03+rnd()*.085)+')';c.fillRect(x,y,w-1,7);x+=w}
    // Soft reflections of the ceiling lights on the varnish
    for(let i=0;i<5;i++)for(const y of [300,720]){const x=250+i*390,q=c.createRadialGradient(x,y,10,x,y,190);q.addColorStop(0,'rgba(255,248,230,.17)');q.addColorStop(1,'rgba(255,248,230,0)');c.fillStyle=q;c.fillRect(x-200,y-200,400,400)}
    lines(c,M,m=>(m+20)*M,m=>(m+10)*M,'rgba(38,84,58,.34)','#fff')})
  ground(g,wood,40,20,.004,.5);const apron=put(g,0x2c5a43,0,-.19,0,70,.28,48);apron.receiveShadow=true
  const wall=paper(1024,256,(c)=>{const q=c.createLinearGradient(0,0,0,256);q.addColorStop(0,'#1a2420');q.addColorStop(.55,'#2b3a34');q.addColorStop(1,'#22302a');c.fillStyle=q;c.fillRect(0,0,1024,256);c.fillStyle='rgba(255,255,255,.03)';for(let x=0;x<1024;x+=32)c.fillRect(x,0,2,256);for(let i=0;i<8;i++){const x=64+i*128,k=c.createRadialGradient(x,26,2,x,26,60);k.addColorStop(0,'rgba(255,250,232,.55)');k.addColorStop(1,'rgba(255,250,232,0)');c.fillStyle=k;c.fillRect(x-64,0,128,90);c.fillStyle='#fffbea';c.fillRect(x-26,20,52,9)}})
  const back=new T.Mesh(new T.PlaneGeometry(80,18),new T.MeshBasicMaterial({map:wall,fog:false}));back.position.set(0,8,-21);g.add(back);for(const s of [-1,1]){const w=back.clone();w.scale.x=.62;w.position.set(s*36,8,0);w.rotation.y=-s*Math.PI/2;g.add(w)}return g}

  /* ---------- neighbourhood courts ---------- */
  const words=(w,h,bg,rows)=>paper(w,h,(c)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';for(const [t,x,y,size,k] of rows){c.fillStyle=k;c.font='800 '+size+'px "Pretendard Title",system-ui,sans-serif';c.fillText(t,x,y)}})
  const sign=(g,map,x,y,z,w,h,turn=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}));o.position.set(x,y,z);o.rotation.y=turn;g.add(o);return o}
  // Things people leave by the bench: bags, bottles, a spare ball, a ball net.
  function bench(g,x,z){
    put(g,0x8b6a45,x,.44,z,3.4,.07,.42);for(const s of [-1.5,1.5])put(g,0x2a2f2d,x+s,.21,z,.08,.42,.36)
    for(const [dx,c,w,h] of [[-2.3,0x26323f,.62,.34],[-3,0x7a2430,.5,.3],[2.4,0x1f4a40,.66,.36],[3.15,0x3b3b3b,.46,.32]]){const b=put(g,c,x+dx,h/2,z+.05,w,h,.34);b.castShadow=true}
    for(let i=0;i<5;i++)put(g,i%2?0xbfe0ee:0xe9f1f2,x+1.95+i*.13-.3,.13,z+.5+(i%2)*.1,.07,.26,.07)
  }
  const near=courtside(T,{put,paper,words,sign,group,box,tall:()=>renderer.domElement.height});scene.add(near.cat,near.rain)
  // Six places on the fence for whoever pays. Shared by both neighbourhood courts, empty until a sponsor comes.
  const SLOTS3=[-3.4,3.4,-10,10,-16.4,16.4],banners=SLOTS3.map(()=>paper(1024,192,()=>{})),frames=[]
  const banner=(g,z)=>SLOTS3.forEach((x,i)=>{const o=sign(g,banners[i],x,3.66,z,5.9,1.1);o.visible=false;const b=put(g,0x2a2f2d,x,3.66,z-.03,6.05,1.25,.03);b.visible=false;frames.push([i,o,b])})
  // The neighbours have put up a banner of their own: only at home, and only once the world championship has been won.
  const kingCloth=paper(2048,190,()=>{}),kingSigns=[];let kingKey=''
  const kingSign=(g,z)=>{const o=sign(g,kingCloth,0,2.62,z+.05,12.4,1.15);o.visible=!!kingKey;kingSigns.push(o);for(const x of [-6.25,6.25]){const r=put(g,0xd9d4c6,x,2.62,z,.06,1.35,.05);r.visible=!!kingKey;kingSigns.push(r)}}
  function kings(){
    const l=typeof homeKings==='function'?homeKings():[],key=l.join();if(key===kingKey)return;kingKey=key;for(const o of kingSigns)o.visible=!!key;if(!key)return
    const c=kingCloth.image.getContext('2d'),F='Pretendard Title,Apple SD Gothic Neo,Malgun Gothic,Noto Sans KR,sans-serif';c.fillStyle='#fbfaf4';c.fillRect(0,0,2048,190);c.fillStyle='#1c3f8f';c.fillRect(0,0,2048,12);c.fillRect(0,178,2048,12);c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#d2232a';c.font='800 104px '+F;c.fillText('경축',170,100);c.fillStyle='#14306f';c.font='800 78px '+F;c.fillText('할라피뇨 FC 세계 풋살 챔피언스컵 우승',1010,98);c.fillStyle='#d2232a';c.font='800 50px '+F;const y=l.slice(-3).join(', ');c.fillText(y,1830,72);c.fillStyle='#333';c.font='700 38px '+F;c.fillText('망원동 이웃 일동',1830,128);kingCloth.needsUpdate=true
  }
  let plain=null
  function cage(){const g=group();plain??=trim(paintTurf(false,'rgba(246,248,240,.9)'),46,26);ground(g,plain,46,26,.008,1);put(g,0x24482d,0,-.1,20,90,.2,16.2).receiveShadow=true
    // Mesh fence right behind the lines, padded at the foot, with a net above it.
    const net=paper(64,64,c=>{c.clearRect(0,0,64,64);c.strokeStyle='rgba(28,74,50,1)';c.lineWidth=4;c.strokeRect(0,0,64,64)});net.wrapS=net.wrapT=T.RepeatWrapping
    const wall=(x,z,w,turn)=>{const m=net.clone();m.repeat.set(w/.42,6/.42);m.needsUpdate=true;const f=new T.Mesh(new T.PlaneGeometry(w,6),new T.MeshBasicMaterial({map:m,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}));f.position.set(x,3,z);f.rotation.y=turn;g.add(f)
      for(let k=0;k<=w/3.8;k++){const s=-w/2+k*3.8;const o=put(g,0x23563a,x+(turn?0:s),3,z+(turn?s:0),.11,6,.11);o.castShadow=true}for(const y of [2.4,6])put(g,0x23563a,x,y,z,turn?.08:w,.08,turn?w:.08);put(g,0x1d3f2d,x,.4,z,turn?.14:w,.8,turn?w:.14)}
    wall(0,-12.7,45.6,0);wall(-22.8,0,25.4,Math.PI/2);wall(22.8,0,25.4,Math.PI/2)
    bench(g,-6.2,-11.75);bench(g,6.2,-11.75)
    sign(g,words(1024,128,'#17191b',[['JALAPEÑO FC  2016-2026',512,66,64,'#ffffff']]),-15.6,1.55,-12.58,8.6,1.08)
    // Pavement, a vending machine, bicycles' rack and a floodlight on each side.
    for(const x of [-21.5,21.5]){put(g,0x8d9593,x,5.4,-13.6,.22,10.8,.22);const o=new T.Mesh(box,new T.MeshBasicMaterial({color:0xe9ece8}));o.position.set(x,10.8,-13.4);o.scale.set(2.2,.9,.3);g.add(o);near.lamps.push(o)}
    near.dress(g,false);banner(g,-12.5);kingSign(g,-12.52)
    put(g,0xb02a2f,-20.9,1,-14.4,1.15,2,.8);put(g,0xdfe7ea,-20.9,1.25,-13.98,.9,1.1,.04);put(g,0x2d5f9a,-22.2,1,-14.4,1.15,2,.8);put(g,0xe3ebed,-22.2,1.25,-13.98,.9,1.1,.04)
    return g}
  function shed(){const g=group();plain??=trim(paintTurf(false,'rgba(246,248,240,.9)'),46,26);ground(g,plain,46,26,.008,1);put(g,0x24482d,0,-.1,20,90,.2,16.2).receiveShadow=true
    // The red steel shed we actually play in: ribbed panels, black columns and braces, a black ball net in front.
    const panel=paper(1024,512,(c,W,H)=>{const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,'#7e1219');q.addColorStop(.45,'#b81f28');q.addColorStop(1,'#a01a22');c.fillStyle=q;c.fillRect(0,0,W,H)
      for(let y=0;y<H;y+=9){c.fillStyle='rgba(60,4,8,.3)';c.fillRect(0,y,W,2);c.fillStyle='rgba(255,150,140,.09)';c.fillRect(0,y+3,W,1.5)}
      c.fillStyle='#8c151d';c.fillRect(0,150,W,20);c.fillStyle='rgba(40,0,4,.45)';c.fillRect(0,170,W,5);for(const x of [0,W/2]){c.fillStyle='#93161f';c.fillRect(x,0,54,H);c.fillStyle='rgba(40,0,4,.5)';c.fillRect(x+54,0,7,H)}
      c.strokeStyle='rgba(104,14,20,1)';c.lineWidth=11;c.beginPath();c.moveTo(W/2+60,175);c.lineTo(W,H);c.moveTo(W,175);c.lineTo(W/2+60,H);c.stroke()
      c.strokeStyle='rgba(16,14,15,.42)';c.lineWidth=1.2;for(let x=0;x<W;x+=12.8){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=12.8){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
      c.fillStyle='#17191a';c.fillRect(0,H-26,W,26);c.fillRect(250,0,9,H)})
    panel.wrapS=T.RepeatWrapping
    const wall=(x,z,w,turn)=>{const m=panel.clone();m.repeat.set(w/15,1);m.needsUpdate=true;const o=new T.Mesh(new T.PlaneGeometry(w,7.5),new T.MeshBasicMaterial({map:m}));o.position.set(x,3.75,z);o.rotation.y=turn;g.add(o)}
    wall(0,-12.7,45.6,0);wall(-22.8,0,25.4,Math.PI/2);wall(22.8,0,25.4,-Math.PI/2)
    const roof=new T.Mesh(new T.PlaneGeometry(46,40),new T.MeshBasicMaterial({color:0x211f20}));roof.rotation.x=Math.PI/2;roof.position.set(0,7.5,-32.7);g.add(roof)
    bench(g,-6.2,-11.9);bench(g,6.2,-11.9)
    sign(g,words(1024,150,'#1a1b1d',[['JALAPEÑO FC',512,54,58,'#ffffff'],['2016-2026',512,112,36,'#e8cd94']]),-15.4,2.4,-12.6,7.6,1.12);near.dress(g,true);banner(g,-12.5);kingSign(g,-12.52)
    return g}

  /* ---------- goals, boards, stands and the crowd ---------- */
  const nets=[],tube=new T.CylinderGeometry(.045,.045,1,10),posts=[new T.MeshStandardMaterial({color:0xffffff,roughness:.35}),new T.MeshStandardMaterial({color:0xb3202b,roughness:.35})]
  for(const s of [-1,1]){
    const bar=(m,x,y,z,len,turn,wide=1.45)=>{const o=new T.Mesh(tube,posts[m]);o.position.set(x,y,z);o.scale.set(wide,len,wide);if(turn==='z')o.rotation.x=Math.PI/2;else if(turn==='x')o.rotation.z=Math.PI/2;o.castShadow=true;both.add(o)}
    for(const j of [-1,1]){for(let n=0;n<8;n++)bar(n%2,s*20,.1375+n*.275,j*1.9,.275);bar(0,s*20.45,2.2,j*1.9,.9,'x',.7);bar(0,s*21.35,.06,j*1.9,.06,'x',.7)}
    for(let n=0;n<13;n++)bar(n%2,s*20,2.2,-1.8+n*.3,.3,'z')
    const mesh=new T.Group();mesh.position.x=s*20;both.add(mesh)
    const thread=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.42}),pts=[],line=(...v)=>pts.push(...v),depth=y=>1.35-.45*y/2.2
    for(let j=0;j<=22;j++){const z=-1.9+j*3.8/22;line(1.35*s,0,z,.9*s,2.2,z,.9*s,2.2,z,0,2.2,z)}
    for(let j=0;j<=13;j++){const y=j*2.2/13,d=depth(y);line(d*s,y,-1.9,d*s,y,1.9);for(const z of [-1.9,1.9])line(0,y,z,d*s,y,z)}
    for(let j=1;j<=7;j++){const x=s*1.35*j/7,top=Math.min(2.2,(1.35-Math.abs(x))/.45*2.2);if(Math.abs(x)<=.9)line(x,2.2,-1.9,x,2.2,1.9);for(const z of [-1.9,1.9])line(x,0,z,x,Math.abs(x)<=.9?2.2:top,z)}
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));mesh.add(new T.LineSegments(geom,thread));nets.push({s,mesh,thread})
  }
  // The strip round the bigger grounds: the club's own words first, then the sponsors.
  const OWN=[['JALAPEÑO FC','#163c2b','#ffffff'],['할라피뇨 풋볼 클럽','#163c2b','#f4d99f'],['FM27','#163c2b','#ffffff'],['동네에서 1부까지','#163c2b','#f4d99f']]
  const strip=(c,W,H,list)=>{const w=W/list.length;list.forEach(([t,bg,k],i)=>{c.fillStyle=bg;c.fillRect(i*w,0,w+1,H);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(i*w,H-6,w+1,6);c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;let z=44;do c.font='800 '+z+'px "Pretendard Title",system-ui,sans-serif';while(c.measureText(t).width>w-40&&--z>20);c.fillText(t,(i+.5)*w,H/2-2)})}
  const board=paper(2048,72,(c,W,H)=>strip(c,W,H,OWN))
  board.wrapS=T.RepeatWrapping
  const ads=group(),low=group(),high=group()
  const led=(x,z,w,turn,shift)=>{const m=board.clone();m.repeat.set(w/28,1);m.offset.x=shift;m.needsUpdate=true;const o=new T.Mesh(new T.PlaneGeometry(w,.95),new T.MeshBasicMaterial({map:m}));o.position.set(x,.5,z);o.rotation.y=turn;ads.add(o);const b=put(ads,0x20292a,x-(turn?Math.sign(x)*-.12:0),.5,z-(turn?0:.12),turn?.18:w,1.02,turn?w:.18);b.castShadow=true;return m}
  const boards=[led(0,-12.2,46,0,0),led(-23.4,0,24,Math.PI/2,.2),led(23.4,0,24,-Math.PI/2,.6)]
  // Where people can be, for each size of ground: x, height, z, turn, and which way they stand.
  const SIT=0,ROAR=1,STAND=2,row=(g,j,w,x0,x1)=>{const o=put(g,j%2?0x747872:0x80847d,(x0+x1)/2,.3+j*.21,-13.9-j*.95,x1-x0,.6+j*.42,.95);o.receiveShadow=true;const l=[];for(let x=x0+.6;x<x1-.3;x+=w)l.push([x+(rnd()-.5)*.12,.6+j*.42,-13.8-j*.95,0]);return l}
  const gym=[],full=[];for(let j=0;j<3;j++)gym.push(...row(low,j,.72,-15,15))
  put(low,0x5c6660,0,.95,-16.35,30,1.9,.12);for(const s of [-1,1])put(low,0x5c6660,s*15.05,.75,-14.9,.1,1.5,2.9)
  for(let j=0;j<6;j++)full.push(...row(high,j,.66,-25,25))
  for(const s of [-1,1])for(let j=0;j<4;j++){put(high,j%2?0x747872:0x80847d,s*(25+j*.95),.3+j*.21,0,.95,.6+j*.42,22);for(let z=-10.4;z<10.6;z+=.7)full.push([s*(24.9+j*.95),.6+j*.42,z+(rnd()-.5)*.12,-s*Math.PI/2])}
  // Thin crowds gather round the halfway line; the ends fill last.
  const order=l=>{l.forEach(s=>{s[4]=rnd()<.17?ROAR:SIT;s[5]=Math.abs(s[0])*.035+rnd()});return l.sort((a,b)=>a[5]-b[5])};order(gym);order(full)
  const yard=[],wallside=[];for(const x of [-8.6,-9.4,9.3,-3.1,.4,1.2,10.1,-14.2,4.4,-10.3,13.2,-2.3,-15,2.1,8.4,-7.7,5.2,11,-.6,-13.3,3.2,-11.6,-4.2,12.2,-5.2,6.4,-16,7.3,-12.4,14,-1.4,-17,-18,-6.3,-19,-19.8,18.4,19.2,20,-20.6])yard.push([x,.02,-13.45-rnd()*.7,(rnd()-.5)*.7,STAND])
  for(const x of [-11.4,11.3,-1.7,1.9,-12.1,15.6,-17.6,2.6,-2.4,16.3,-18.4,21,-12.9,-19.2,1.4,-20,-21,-17,20.3,-14,15,-16.2,-13.5,-20.6])wallside.push([x,.02,-12.2,(rnd()-.5)*.6,STAND])
  const dugout=[-6.2,6.2].flatMap((x,b)=>[-1.1,-.35,.6].map(d=>[x+d,.47,-11.72,0,SIT,0,b]))
  const join=list=>{const p=[],nn=[],cc=[],ix=[];let at=0;for(const [geo,m,c] of list){const k=geo.clone().applyMatrix4(m),a=k.attributes.position,co=new T.Color(c);p.push(...a.array);nn.push(...k.attributes.normal.array);for(let i=0;i<a.count;i++)cc.push(co.r,co.g,co.b);for(const i of (k.index?.array||Array.from({length:a.count},(_,i)=>i)))ix.push(at+i);at+=a.count}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(nn,3));o.setAttribute('color',new T.Float32BufferAttribute(cc,3));o.setIndex(ix);return o}
  const tr=(x,y,z,w,h,d,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(w,h,d)),cyl=new T.CylinderGeometry(1,.82,1,6,1,true),limb=new T.CylinderGeometry(1,.82,1,4,1,true),lid=new T.ConeGeometry(1,1,6,1,true),ball=new T.SphereGeometry(1,6,4)
  const clock={value:0},jump={value:0},alive=(m)=>{m.onBeforeCompile=s=>{s.uniforms.uT=clock;s.uniforms.uJ=jump;s.vertexShader='uniform float uT;uniform float uJ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*3.7+instanceMatrix[3].z*5.1;float h=max(0.,sin(uT*(5.+sin(ph)*1.4)+ph));transformed.y+=h*(.02+.34*uJ);transformed.x+=sin(uT*.9+ph)*.02*position.y;\n#endif')};return m}
  // Three kinds of supporter: sitting, on their feet with the arms up, and just standing by to watch.
  const kinds=[
    [join([[cyl,tr(0,.36,0,.2,.52,.13),'#fff'],[lid,tr(0,.66,0,.2,.08,.13),'#fff'],[limb,tr(-.24,.36,.04,.06,.44,.07,-.35),'#fff'],[limb,tr(.24,.36,.04,.06,.44,.07,-.35),'#fff']]),join([[ball,tr(0,.76,.01,.105,.135,.12),'#b98a69'],[ball,tr(0,.81,-.02,.115,.115,.125),'#241d1b'],[box,tr(0,.08,.2,.36,.14,.5),'#39414a'],[box,tr(0,-.2,.4,.3,.5,.13),'#39414a']])],
    [join([[cyl,tr(0,.66,0,.2,.54,.13),'#fff'],[lid,tr(0,.97,0,.2,.08,.13),'#fff'],[limb,tr(-.27,1.02,.02,.055,.34,.06,0,.35),'#fff'],[limb,tr(.27,1.02,.02,.055,.34,.06,0,-.35),'#fff']]),join([[ball,tr(0,1.06,.01,.105,.135,.12),'#b98a69'],[ball,tr(0,1.11,-.02,.115,.115,.125),'#2a211d'],[box,tr(0,.2,0,.3,.42,.2),'#39414a'],[limb,tr(-.34,1.3,.02,.042,.26,.045,0,.2),'#b98a69'],[limb,tr(.34,1.3,.02,.042,.26,.045,0,-.2),'#b98a69']])],
    [join([[cyl,tr(0,1.12,0,.2,.58,.13),'#fff'],[lid,tr(0,1.45,0,.2,.08,.13),'#fff'],[limb,tr(-.23,1.1,.03,.055,.56,.065,-.06,-.1),'#fff'],[limb,tr(.23,1.1,.03,.055,.56,.065,-.06,.1),'#fff']]),join([[ball,tr(0,1.57,.01,.105,.135,.12),'#b98a69'],[ball,tr(0,1.62,-.02,.115,.115,.125),'#2a211d'],[box,tr(-.09,.42,0,.14,.86,.17),'#39414a'],[box,tr(.09,.42,0,.14,.86,.17),'#39414a'],[box,tr(-.09,.04,.05,.13,.08,.27),'#e4e2da'],[box,tr(.09,.04,.05,.13,.08,.27),'#e4e2da']])]]
  const m4b=new T.Matrix4(),qb=new T.Quaternion(),yb=new T.Vector3(0,1,0),MOST=[700,140,48]
  const bodies=kinds.map(([cloth,skin],k)=>[cloth,skin].map(g=>{const m=new T.InstancedMesh(g,alive(new T.MeshLambertMaterial({vertexColors:true})),MOST[k]);m.setColorAt(0,new T.Color());m.frustumCulled=false;m.castShadow=k===STAND;both.add(m);return m}))
  const casual=['#e8e6df','#cfd3d4','#3c4650','#5c6a74','#8a8f8c','#2d3338','#b9a98c','#6f7f94','#a9b7a6','#7c5c4a']
  let mood={},size=0,fans=3,tint=['#1c4a40','#e2334f'],turned=false
  function crowd(){
    let r=11;const n=()=>(r=(r*16807)%2147483647)/2147483647,c=new T.Color(),grey=new T.Color(0x6c706c),at=[0,0,0]
    const seats=size===3?grand.seats.slice(0,Math.round(grand.seats.length*grand.part())).concat(dugout):size===0?[...dugout,...(place==='in'?wallside:yard).slice(0,fans)]:size===1?gym.slice(0,Math.round(gym.length*Math.min(1,fans/320))):full.slice(0,Math.round(full.length*Math.min(1,fans/1000)))
    for(const [x,y,z,turn,kind,,b] of seats){
      const i=at[kind];if(i>=MOST[kind])continue;at[kind]++
      const s=.94+n()*.14;m4b.compose(new T.Vector3(x,y,z),qb.setFromAxisAngle(yb,turn+(n()-.5)*.5),new T.Vector3(s,s,s));for(const m of bodies[kind])m.setMatrixAt(i,m4b)
      const v=n(),loyal=[.12,.28,.44,.5][size],side=x>7+n()*8?tint[1]:tint[0];c.set(b!==undefined?tint[turned?1-b:b]:v<loyal?side:v<loyal+.08?'#f4f2ea':casual[n()*casual.length|0]);if(v<loyal&&b===undefined)c.lerp(grey,.2)
      const dim=size?.55+n()*.35:.8+n()*.2;bodies[kind][0].setColorAt(i,c.multiplyScalar(dim));bodies[kind][1].setColorAt(i,c.setScalar(size?.8:1))
    }
    // Whoever stands outside in the wet has brought an umbrella.
    let u=0;if(!size&&place==='out'&&mood.wet&&mood.look!=='drizzle')for(const [x,y,z,,kind] of seats)if(kind===STAND&&u<40){m4b.compose(new T.Vector3(x+.1,y+2,z),qb.identity(),new T.Vector3(1,1,1));shade.setMatrixAt(u,m4b);shade.setColorAt(u++,c.set(['#2d5f9a','#a32338','#e9e6da','#23563a','#20262a','#e0a63a'][n()*6|0]))}
    shade.count=u;shade.visible=u>0;if(u){shade.instanceMatrix.needsUpdate=true;shade.instanceColor.needsUpdate=true}
    bodies.forEach((p,k)=>p.forEach(m=>{m.count=at[k];m.visible=at[k]>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}))
  }
  const shade=new T.InstancedMesh(new T.ConeGeometry(.62,.3,10,1,true),new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),40);shade.setColorAt(0,new T.Color());shade.visible=false;shade.frustumCulled=false;both.add(shade)
  const colours=(home,away)=>{tint=[home,away];crowd()}
  // list: what sponsor.js hands over, [{name,sub,col,ink}]. The biggest contract hangs in the middle.
  const hang=list=>{
    kings()
    if(cast){cast.sponsors=list;if(size===3)grand.set(cast)}
    banners.forEach((t,i)=>{const s=list[i],c=t.image.getContext('2d');if(!s)return;bannerArt(c,1024,192,s);t.needsUpdate=true});for(const [i,o,b] of frames)o.visible=b.visible=!!list[i]
    const paid=list.map(s=>[s.name,s.col,s.ink]);strip(board.image.getContext('2d'),2048,72,paid.length?[OWN[0],...paid.slice(0,2),OWN[2],...paid.slice(2,5)]:OWN);board.needsUpdate=true;boards.forEach(m=>m.needsUpdate=true)}
  // The people on the benches change over with the ends.
  const turn=v=>{if(turned!==v){turned=v;crowd()}}

  let boom=null;const still=matchMedia('(prefers-reduced-motion:reduce)').matches
  const hemi=new T.HemisphereLight(0xffffff,0x888888,1),sun=new T.DirectionalLight(0xffffff,2);scene.add(hemi,sun);sun.castShadow=true;sun.shadow.mapSize.set(crisp?2048:1536,crisp?2048:1536);sun.shadow.radius=crisp?4:3;sun.shadow.bias=-.0007;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-25,right:25,top:17,bottom:-17,near:2,far:70})
  const dark=new T.Color(0x18211d),night3=new T.Color(0x070b14)
  // A single light cookie across the pitch; feather each pool before the touchline.
  const cookie=document.createElement('canvas');cookie.width=512;cookie.height=256
  const paintLight=cookie.getContext('2d')
  for(const x of [88,256,424])for(const y of [74,182]){
    const beam=paintLight.createRadialGradient(x,y,2,x,y,112)
    beam.addColorStop(0,'rgba(232,244,255,.90)');beam.addColorStop(.52,'rgba(216,235,255,.41)')
    beam.addColorStop(1,'rgba(212,234,255,0)')
    paintLight.fillStyle=beam;paintLight.fillRect(x-112,y-112,224,224)
  }
  const spill=new T.Mesh(new T.PlaneGeometry(44,23),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(cookie),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.07
  }))
  spill.position.y=.010;spill.rotation.x=-Math.PI/2;spill.visible=false;scene.add(spill)
  let place='',tubes=0,air=null,bolt=0,next=0,snowy=null
  const fade=(a,b,d)=>paper(16,256,(c)=>{const q=c.createLinearGradient(0,0,0,256);q.addColorStop(0,a);q.addColorStop(.6,b);q.addColorStop(1,d);c.fillStyle=q;c.fillRect(0,0,16,256)}),airs={}
  const build={
    out0:()=>{const p=groups.park||=park();return [p,cage()]},in0:()=>[shed()],
    out1:()=>{const p=groups.park||=park(),t=group();ground(t,groups.turf||=paintTurf(true,'rgba(246,248,240,.92)'),52,30,.006,.95);return [p,groups.lawn||=t]},in1:()=>[hall()]}
  const sets={}
  /* The hall of the world championship comes in a file of its own (worldhall.js). Until that has arrived the biggest ground we have will do. */
  let grand=null,cast=null
  const sink=()=>{if(!grand)return;grand.drop();grand=null}
  function show(){
    for(const l of Object.values(sets))for(const g of l)g.visible=false;if(grand)grand.group.visible=false
    if(size===3){
      if(!grand){grand=worldHall(T,{scene,group,paper,put,lines,box,crisp});order(grand.seats)}
      grand.set(cast||{});grand.group.visible=true;ads.visible=low.visible=high.visible=false;posts.forEach((m,i)=>m.color.set(grand.posts()[i]));air=null;scene.background=night3;scene.fog=new T.Fog(0x0b111c,80,150);near.weather(null);turfs.forEach(m=>m.color.setRGB(1,1,1));frost(0)
      const [c,k]=grand.light();hemi.color.set(0xffffff);hemi.groundColor.set(0x5f86b8);hemi.intensity=1.5;sun.color.set(c);sun.intensity=k;sun.position.set(-6,30,10);sun.shadow.radius=crisp?4:3;tubes=bolt=next=0;crowd();return}
    const key=(place==='in'?'in':'out')+(size?1:0),set=sets[key]||=build[key](),out=place==='out',small=!size
    for(const g of set)g.visible=true;if(small)kings()
    if(groups.park)groups.park.far.visible=!small
    ads.visible=!small;low.visible=size===1;high.visible=size===2
    posts[0].color.set(small?0xc22630:0xffffff);posts[1].color.set(small?0xc22630:0xb3202b)
    air=out?lightOf(mood.part,mood.look):null;const night=!!air?.night
    scene.background=out?airs[air.sky.join()]??=fade(...air.sky):dark;scene.fog=out?new T.Fog(new T.Color(air.fog[0]),air.fog[1],air.fog[2]):new T.Fog(0x18211d,70,130)
    if(groups.park){groups.park.roof.visible=out&&air.roof;groups.park.flats.map=night?groups.park.night:groups.park.day}
    const lamps=!!air?.lamps;near.lamps.forEach((o,i)=>o.material.color.set(lamps?(o.scale.x>1?0xffffff:0xffe2a0):o.scale.x>1?0xd9dedb:0xefe6cf));near.weather(air?.fall)
    // Wet turf goes dark, dry heat bleaches it, and snow settles in patches the brooms have missed.
    turfs.forEach(m=>out?m.color.setRGB(...air.floor):m.color.setRGB(1,1,1));frost(out?air.cover:0)
    if(out){hemi.color.set(air.hemi[0]);hemi.groundColor.set(air.hemi[1]);hemi.intensity=air.hemi[2];sun.color.set(air.sun[0]);sun.intensity=air.sun[1];sun.position.set(...air.sun[2]);sun.shadow.radius=(crisp?4:3)*(air.soft?1.8:1)}
    else if(small){hemi.color.set(0xf4f8ff);hemi.groundColor.set(0x8a5a52);hemi.intensity=1.75;sun.color.set(0xffffff);sun.intensity=1.7;sun.position.set(-5,30,9)}
    else{hemi.color.set(0xffffff);hemi.groundColor.set(0xb99a72);hemi.intensity=1.6;sun.color.set(0xfff8ea);sun.intensity=2;sun.position.set(-7,30,11)}
    if(!out)sun.shadow.radius=crisp?4:3
    tubes=out?0:sun.intensity;bolt=0;next=0
    crowd()
  }
  // Snow lies thin on the lines people keep running over, thicker at the edges.
  function frost(k){
    if(!k){if(snowy)snowy.visible=false;return}
    if(!snowy){const map=paper(1024,592,(c,W,H)=>{c.clearRect(0,0,W,H);for(let i=0;i<1700;i++){const x=rnd()*W,y=rnd()*H,edge=Math.max(Math.abs(x/W-.5),Math.abs(y/H-.5))*2,r=6+rnd()*(12+edge*30),q=c.createRadialGradient(x,y,0,x,y,r),a=.05+edge*edge*.3;q.addColorStop(0,'rgba(248,251,255,'+a+')');q.addColorStop(1,'rgba(248,251,255,0)');c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)}
        for(let i=0;i<5200;i++){c.fillStyle='rgba(250,252,255,'+(.2+rnd()*.5)+')';c.fillRect(rnd()*W,rnd()*H,1+rnd()*1.6,1+rnd()*1.2)}})
      snowy=new T.Mesh(new T.PlaneGeometry(52,30),new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}));snowy.rotation.x=-Math.PI/2;snowy.position.y=.016;snowy.receiveShadow=true;scene.add(snowy)}
    snowy.scale.set(size?1:46/52,size?1:26/30,1);snowy.material.opacity=Math.min(1,k*1.5);snowy.visible=true
  }
  // Thick air keeps its distance: d is how far the camera stands from the ball.
  function haze(d,at){if(place!=='out')return;near.aim(at.x,at.z,d);const t=air?.thick;if(!t)return;d=Math.max(7,Math.min(56,d));const f=scene.fog;f.near+=(d*t[0]-f.near)*.12;f.far+=(d*t[1]+6-f.far)*.12}
  function go(v){place=v==='in'||size===3?'in':'out';show()}
  // How big a ground, and how many came: 0 neighbourhood court, 1 town gym, 2 arena.
  // mood: played under the lights, in rain or in snow.
  // more: for the world championship only, how far it has come and which flags are flown.
  function gate(level,n,m={},more=null){
    if(level===3&&typeof worldHall!=='function'){level=2;place='in'}
    if(level!==3&&grand&&!(typeof career!=='undefined'&&worldNow(career)))sink()
    if(level===3){cast=more;size=level;fans=n;mood=m;place='in';show();return}
    if(size===level&&fans===n&&mood.part===m.part&&mood.look===m.look)return;size=level;fans=n;mood=m;if(place)show()}
  return {surfaceQuality,screen(v){if(size===3)grand.face(v)},nets,go,gate,haze,colours,hang,turn,get place(){return place},get size(){return [size,fans,mood]},score:near.score,set thunder(fn){boom=fn},tick(now,cheer){
    spill.visible=rich&&size!==3&&(place==='in'||!!air?.lamps)
    if(spill.visible)spill.material.opacity=place==='in'?.048:air?.night?.085:.052
    clock.value=now/1000;jump.value+=((cheer?1:.05)-jump.value)*.06;near.tick(now,cheer,!size);
    // One tube in the shed has been about to go for years.
    if(!size&&tubes){const f=now%23000;sun.intensity=tubes*(f<700&&Math.sin(now/19)*Math.sin(now/47)>.25?.72:1)}
    // One soft flash every ten to twenty seconds, never a flicker, and none at all for people who asked for less motion.
    if(air?.flash&&!still){if(!next)next=now+4000+Math.random()*6000;if(now>next){bolt=now;next=now+10000+Math.random()*11000;boom?.()}if(bolt){const f=(now-bolt)/520;hemi.intensity=air.hemi[2]*(f<1?1+.9*(1-f)*(1-f):1);if(f>=1)bolt=0}}
    if(size===3)grand?.tick(now,cheer);if(size===2)boards.forEach((m,i)=>m.offset.x=(i*.25+now/42000)%1)}}
}
