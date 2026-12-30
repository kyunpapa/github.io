/* 우승 세레머니. The squad gathers in the centre circle, the captain takes the prize off the table, two false starts, then up it goes.
   The cup is silver with gold trim, the second tier three silver blades holding a ball, the top flight a crowned gold cup.
   The neighbourhood league plays for a dented brass kettle. */
// What has just been won, if anything: read from the result, so it also works the morning after.
const LEAGUE_PRIZE=['kettle','league1','league2']
function trophyOf(c){
  if(c.phase!=='result'||!c.last)return ''
  if(c.last.cup)return c.last.cup.world?c.last.cup.champion?'world':'':c.last.cup.won&&c.last.cup.stage===4?'cup':''
  return !c.po&&c.results.length===c.days.length&&placeOf(c)===1?LEAGUE_PRIZE[c.league]:''
}
const trophyName=(c,kind)=>kind==='world'?'WORLD CHAMPIONS':kind==='cup'?CUP+' 우승':LEAGUES[c.league]+' 우승'
const TROPHY_NOTE={world:'세계 풋살 챔피언스컵입니다. 기내 반입이 되는지는 아직 아무도 모릅니다.',cup:'20팀 가운데 하나만 듭니다. 이름은 오늘 새겨집니다.',kettle:'양은 주전자입니다. 진짜 동네풋살 우승 트로피 맞습니다.',league1:'2부 정상의 은빛 트로피입니다. 지문이 벌써 열한 개입니다.',league2:'대한민국 1부 우승컵입니다. 다들 손부터 씻고 왔습니다.'}
let artNo=0
function trophyArt(kind){
  const id='tr'+(++artNo),grad=(n,a,b,c)=>'<linearGradient id="'+id+n+'" x1="0" x2="1"><stop offset="0" stop-color="'+b+'"/><stop offset=".22" stop-color="'+a+'"/><stop offset=".36" stop-color="'+c+'"/><stop offset=".52" stop-color="'+a+'"/><stop offset=".82" stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient>'
  const g='url(#'+id+'g)',v='url(#'+id+'s)',gold='#8f6413',grey='#66737a'
  const art={
    kettle:'<path d="M30 52C24 14 88 10 90 50" fill="none" stroke="'+gold+'" stroke-width="6" stroke-linecap="round"/><path d="M84 78c12-2 14-18 24-26l5 5c-8 8-10 28-27 34z" fill="'+g+'"/><path d="M28 54h62c10 14 10 34 2 48q-2 4-8 4H34q-6 0-8-4C18 88 18 68 28 54z" fill="'+g+'"/><path d="M36 54c2-12 44-12 46 0z" fill="'+g+'"/><circle cx="59" cy="41" r="4.500" fill="'+gold+'"/><path d="M27 54h64" stroke="'+gold+'" stroke-width="3"/><path d="M36 74q6 7 2 15M72 92q8-2 9-9" fill="none" stroke="'+gold+'" stroke-width="2.500" stroke-linecap="round" opacity=".7"/>',
    // The cup: silver with gold trim, tall handles, a lid with a ball on top, ribbons in the club's colours.
    cup:'<path d="M42 33C18 26 16 56 44 66M78 33c24-7 26 23-2 33" fill="none" stroke="'+g+'" stroke-width="4.500" stroke-linecap="round"/><path d="M28 56l-5 22 5-3 4 5 3-22z" fill="#7a2333"/><path d="M92 56l5 22-5-3-4 5-3-22z" fill="#1fa86a"/><path d="M41 30h38c1 22-2 38-14 44v7h-10v-7C43 68 40 52 41 30z" fill="'+v+'"/><path d="M42 27c2-12 34-12 36 0z" fill="'+v+'"/><circle cx="60" cy="11.500" r="6" fill="'+g+'"/><path d="M60 7.500l3.800 2.800-1.500 4.400h-4.600l-1.500-4.400z" fill="'+gold+'" opacity=".55"/><rect x="38" y="26.500" width="44" height="5" rx="2.500" fill="'+g+'"/><path d="M42.500 48h35l-.8 5H43.300z" fill="'+g+'"/><ellipse cx="60" cy="79" rx="9" ry="3.500" fill="'+g+'"/><path d="M50 84h20l4 9H46z" fill="'+v+'"/><path d="M40 93h40v8H40z" fill="#3a2219"/><path d="M35 101h50v11H35z" fill="#2a1812"/><rect x="48" y="103" width="24" height="7" rx="1.500" fill="'+v+'"/>',
    // The world championship: a stitched globe carried up by three gold ribbons, with an orbit of eight stars for the eight clubs.
    world:'<path d="M46 88C40 72 58 66 50 50M74 88C80 72 62 66 70 50" fill="none" stroke="'+g+'" stroke-width="6.500" stroke-linecap="round"/><path d="M60 90C54 76 66 68 60 52" fill="none" stroke="'+g+'" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="33" r="22" fill="#142a4a"/><path d="M60 11a22 22 0 0 1 0 44c14-8 14-36 0-44z" fill="#0d1d36"/><path d="M52 15c7-4 11 1 15 3 6 1 10 5 9 10-2 6-5 10-8 14-2 5-4 9-7 11-4-2-2-8-4-13-4-5-8-9-9-14 0-5 1-8 4-11z" fill="'+g+'"/><path d="M38.500 28h43M39 40h42M60 11v44" stroke="'+gold+'" stroke-width="1" opacity=".6" fill="none"/><circle cx="60" cy="33" r="22" fill="none" stroke="'+g+'" stroke-width="2.500"/><ellipse cx="60" cy="34" rx="35" ry="9" transform="rotate(-16 60 34)" fill="none" stroke="'+g+'" stroke-width="2.500"/>'+[...Array(8)].map((_,i)=>{const a=(i*45+12)*Math.PI/180,x=35*Math.cos(a),y=9*Math.sin(a),t=-16*Math.PI/180;return '<circle cx="'+(60+x*Math.cos(t)-y*Math.sin(t)).toFixed(1)+'" cy="'+(34+x*Math.sin(t)+y*Math.cos(t)).toFixed(1)+'" r="2.400" fill="#fff3cb"/>'}).join('')+'<path d="M42 86h36l4 8H38z" fill="'+g+'"/><path d="M36 94h48l3 9H33z" fill="#111c30"/><path d="M33 101.500h54v2.500H33z" fill="'+g+'"/><path d="M31 104h58v9H31z" fill="#0b111c"/>',
    // The second tier: three silver blades that carry a ball.
    league1:'<path d="M44 92C54 74 34 62 38 40M76 92C66 74 86 62 82 40" fill="none" stroke="'+v+'" stroke-width="7" stroke-linecap="round"/><path d="M60 94C52 76 68 64 60 46" fill="none" stroke="'+v+'" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="31" r="21" fill="'+v+'"/><path d="M60 21l9.500 7-3.600 11H54.100l-3.600-11zM60 21V10.500M69.500 28l10-3.500M65.900 39l6.200 8.500M54.100 39l-6.200 8.500M50.500 28l-10-3.500" fill="none" stroke="'+grey+'" stroke-width="2" stroke-linejoin="round"/><path d="M60 21l9.500 7-3.600 11H54.100l-3.600-11z" fill="'+grey+'" opacity=".45"/><path d="M40 92h40l3 7H37z" fill="'+v+'"/><path d="M36 99h48l4 13H32z" fill="#16283d"/><rect x="50" y="102.500" width="20" height="6" rx="1.500" fill="'+v+'"/>',
    // The top flight: a fluted gold cup with a crown for a rim and laurel for handles.
    league2:(()=>{let l='';for(const s of [1,-1])for(let i=0;i<8;i++){const a=(-62+i*17)*Math.PI/180,x=60+s*36*Math.cos(a),y=48-29*Math.sin(a),t=s>0?-(90-(-62+i*17))+118:(90-(-62+i*17))-118;l+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="3.400" ry="8" transform="rotate('+t.toFixed(0)+' '+x.toFixed(1)+' '+y.toFixed(1)+')" fill="'+g+'"/>'}return l})()
      +'<path d="M38 24l5.500 6L49 19l5.500 9L60 15l5.500 13L71 19l5.500 11 5.500-6-2 12H40z" fill="'+g+'"/><path d="M39 34h42c2 20-5 34-15 39v9H54v-9C44 68 37 54 39 34z" fill="'+g+'"/><path d="M48 36c0 14 2 26 7 34M60 36v36M72 36c0 14-2 26-7 34" fill="none" stroke="'+gold+'" stroke-width="1.600" opacity=".55"/><path d="M38 33.500h44" stroke="'+gold+'" stroke-width="2.500"/><ellipse cx="60" cy="80" rx="9" ry="3.500" fill="'+g+'"/><path d="M51 84h18l5 8H46z" fill="'+g+'"/><path d="M42 92h36v7H42z" fill="#17191b"/><path d="M40 98.500h40v3H40z" fill="'+g+'"/><path d="M36 101.500h48v11H36z" fill="#17191b"/>'}[kind]
  return '<svg class="trophyArt" viewBox="0 0 120 120" aria-hidden="true"><defs>'+grad('g','#edbf4b','#9c6d16','#fff3cb')+grad('s','#cdd5d9','#7b888f','#ffffff')+'</defs>'+art+'</svg>'
}

/* ---------- the prize itself, in the 3D scene ---------- */
function trophyStage(T,scene,renderer){
  const V2=(x,y)=>new T.Vector2(x,y),made={}
  // Metal needs something to mirror: a small painted hall with bright strips of light, made the first time a prize is shown.
  let hall=null
  const mirror=()=>{if(hall)return hall;const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,128);for(const [o,k] of [[0,'#f4f7ff'],[.3,'#a9b8c4'],[.46,'#7d8c8c'],[.56,'#4c5f55'],[.8,'#33463b'],[1,'#1a2a20']])f.addColorStop(o,k);g.fillStyle=f;g.fillRect(0,0,256,128);g.fillStyle='#fff';for(const x of [18,82,146,210])g.fillRect(x,16,26,20);const l=g.createLinearGradient(0,20,0,122);l.addColorStop(0,'#ffffff');l.addColorStop(.7,'#ffffffd0');l.addColorStop(1,'#ffffff00');g.fillStyle=l;for(const [x,w] of [[4,9],[40,16],[62,5],[108,12],[134,5],[172,17],[196,5],[236,11]])g.fillRect(x,20,w,102);g.fillStyle='#ffdf9c';g.fillRect(110,42,40,9)
    const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;const p=new T.PMREMGenerator(renderer);hall=p.fromEquirectangular(t).texture;t.dispose();p.dispose();return hall}
  const metal=(c,r=.2)=>new T.MeshStandardMaterial({color:c,metalness:.92,roughness:r,envMap:mirror(),envMapIntensity:1.25,emissive:c,emissiveIntensity:.05,side:T.DoubleSide}),solid=(c,r=.45)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:.05,envMap:mirror(),envMapIntensity:.5})
  const GOLD=0xe8b23c,SILVER=0xd3dade,lathe=(pts,m,n=40)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>V2(...p)),n),m)
  const drum=(r1,r2,h,y,m,n=36)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.y=y+h/2;return o},ring=(r,w,y,m)=>{const o=new T.Mesh(new T.TorusGeometry(r,w,8,44),m);o.rotation.x=Math.PI/2;o.position.y=y;return o}
  const pipe=(pts,r,m)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),28,r,9),m)
  const footBall=(r,y,m,ink)=>{const g=new T.Group();g.add(new T.Mesh(new T.IcosahedronGeometry(r,4),m));const p=new T.IcosahedronGeometry(1,0).attributes.position,seen=new Set(),n=new T.Vector3(),z=new T.Vector3(0,0,1);for(let i=0;i<p.count;i++){n.fromBufferAttribute(p,i).normalize();const k=n.toArray().map(v=>v.toFixed(2)).join();if(seen.has(k))continue;seen.add(k);const o=new T.Mesh(new T.CircleGeometry(r*.36,5),ink);o.position.copy(n).multiplyScalar(r*.99);o.quaternion.setFromUnitVectors(z,n);g.add(o)}g.position.y=y;return g}
  const BUILD={
    kettle(){
      const g=new T.Group(),m=metal(0xe3b13a,.27),dark=metal(0x9a6d17,.35)
      g.add(lathe([[0,0],[.15,0],[.19,.03],[.215,.1],[.21,.17],[.17,.235],[.13,.26]],m),lathe([[.135,.258],[.12,.285],[.06,.31],[0,.316]],m))
      const knob=new T.Mesh(new T.SphereGeometry(.025,12,8),dark);knob.position.y=.33;g.add(knob,pipe([[.19,.09,0],[.27,.13,0],[.31,.21,0],[.37,.265,0]],.026,m))
      const bow=new T.Mesh(new T.TorusGeometry(.17,.012,8,28,Math.PI),dark);bow.position.y=.24;bow.scale.y=1.15;g.add(bow)
      // Two dents: it has seen some training sessions.
      const body=g.children[0].geometry.attributes.position;for(let i=0;i<body.count;i++){const x=body.getX(i),y=body.getY(i),z=body.getZ(i);for(const [a,h] of [[2.55,.12],[3.95,.17]]){const d=Math.hypot(x-.2*Math.sin(a),y-h,z-.2*Math.cos(a)),k=Math.max(0,1-d/.085)*.17;body.setX(i,body.getX(i)*(1-k));body.setZ(i,body.getZ(i)*(1-k))}}g.children[0].geometry.computeVertexNormals();g.children[0].rotation.y=g.children[1].rotation.y=Math.PI
      return g
    },
    cup(){
      const g=new T.Group(),s=metal(SILVER,.16),o=metal(GOLD),wood=solid(0x3a2016)
      g.add(drum(.135,.145,.06,0,wood),drum(.105,.115,.05,.06,wood),ring(.112,.006,.112,o))
      const plate=new T.Mesh(new T.BoxGeometry(.11,.034,.006),s);plate.position.set(0,.031,.139);g.add(plate)
      g.add(lathe([[.09,.112],[.07,.13],[.03,.16],[.024,.19],[.036,.21],[.036,.222],[.05,.236],[.1,.275],[.128,.34],[.136,.42],[.134,.5]],s),ring(.036,.011,.204,o),ring(.1315,.008,.37,o),ring(.137,.012,.5,o),lathe([[.13,.503],[.11,.548],[.06,.576],[.02,.585],[.014,.605],[0,.607]],s))
      g.add(footBall(.036,.638,o,solid(0x7d5512)))
      for(const k of [1,-1]){g.add(pipe([[k*.125,.485,0],[k*.2,.52,0],[k*.246,.46,0],[k*.23,.36,0],[k*.16,.29,0],[k*.1,.285,0]],.0115,o))
        const t=new T.Mesh(new T.PlaneGeometry(.036,.2,1,8),new T.MeshStandardMaterial({color:k>0?0x1fa86a:0x7a2333,roughness:.55,side:T.DoubleSide})),p=t.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.sin(p.getY(i)*38));t.geometry.computeVertexNormals();t.position.set(k*.236,.31,.014);t.rotation.z=k*.13;g.add(t)}
      return g
    },
    world(){
      const g=new T.Group(),o=metal(GOLD,.15),navy=solid(0x0f1b30,.22)
      g.add(drum(.15,.165,.05,0,navy),ring(.157,.0065,.052,o),drum(.125,.14,.045,.054,navy),ring(.128,.0065,.1,o),lathe([[.118,.1],[.09,.118],[.05,.135],[.03,.15]],o))
      const plate=new T.Mesh(new T.BoxGeometry(.13,.03,.006),o);plate.position.set(0,.028,.156);plate.rotation.x=-.26;g.add(plate)
      for(let i=0;i<3;i++){const p=(r,a,y)=>[r*Math.sin(a+i*2.0944),y,r*Math.cos(a+i*2.0944)];g.add(pipe([p(.034,0,.13),p(.068,.8,.2),p(.05,1.7,.28),p(.072,2.5,.36),p(.118,3.1,.45)],.0135,o));const tip=new T.Mesh(new T.SphereGeometry(.0135,12,8),o);tip.position.set(...p(.118,3.1,.45));g.add(tip)}
      g.add(footBall(.118,.5,o,navy));const orbit=ring(.178,.0055,.5,o);orbit.rotation.x=Math.PI/2+.32;g.add(orbit)
      for(let i=0;i<8;i++){const a=i*Math.PI/4,b=new T.Mesh(new T.SphereGeometry(.0125,10,8),o),v=new T.Vector3(.178*Math.cos(a),.178*Math.sin(a),0).applyEuler(new T.Euler(Math.PI/2+.32,0,0));b.position.set(v.x,.5+v.y,v.z);g.add(b)}
      return g
    },
    league1(){
      const g=new T.Group(),s=metal(SILVER,.17),navy=solid(0x16283d,.3)
      const foot=[drum(.12,.15,.085,0,navy,6),drum(.098,.118,.028,.085,s,6)];foot.forEach(o=>o.rotation.y=Math.PI/6);g.add(...foot);const plate=new T.Mesh(new T.BoxGeometry(.075,.032,.006),s);plate.position.set(0,.042,.1185);plate.rotation.x=-.3;g.add(plate)
      for(let i=0;i<3;i++){const at=(r,a,y)=>[r*Math.sin(a+i*2.0944),y,r*Math.cos(a+i*2.0944)],o=pipe([at(.072,0,.1),at(.05,.55,.2),at(.044,1.2,.29),at(.078,1.85,.385),at(.112,2.3,.47)],.0185,s);g.add(o);const tip=new T.Mesh(new T.SphereGeometry(.0185,12,8),s);tip.position.set(...at(.112,2.3,.47));g.add(tip)}
      g.add(footBall(.105,.5,s,solid(0x55636b,.35)));return g
    },
    league2(){
      const g=new T.Group(),o=metal(GOLD,.17),stone=solid(0x141618,.18),N=70
      g.add(drum(.135,.14,.055,0,stone),ring(.134,.007,.058,o),drum(.105,.112,.045,.06,stone),ring(.104,.006,.108,o))
      const bowl=lathe([[.085,.108],[.062,.128],[.028,.16],[.024,.19],[.04,.21],[.026,.23],[.06,.255],[.112,.3],[.138,.37],[.144,.45],[.15,.5]],o,N),p=bowl.geometry.attributes.position
      // Fourteen flutes, deepest halfway up the bowl.
      for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=y>.25?.055*Math.sin(Math.PI*Math.min(1,(y-.25)/.25)):0,k=1-d*(.5+.5*Math.cos(14*Math.atan2(x,z)));p.setX(i,x*k);p.setZ(i,z*k)}bowl.geometry.computeVertexNormals();bowl.rotation.y=Math.PI;g.add(bowl,ring(.15,.009,.5,o),ring(.04,.012,.208,o))
      for(let i=0;i<9;i++){const a=i*Math.PI*2/9,c=new T.Mesh(new T.ConeGeometry(.036,.085,4),o);c.position.set(.147*Math.sin(a),.545,.147*Math.cos(a));c.rotation.y=a+Math.PI/4;c.scale.z=.55;const b=new T.Mesh(new T.SphereGeometry(.011,10,8),o);b.position.set(.147*Math.sin(a),.595,.147*Math.cos(a));g.add(c,b)}
      const leaf=new T.SphereGeometry(1,10,8);for(const s of [1,-1]){const at=a=>[s*(.075+.165*Math.cos(a)),.37+.165*Math.sin(a),0];g.add(pipe([-1.25,-.7,-.1,.5,1].map(at),.007,o));for(let i=0;i<9;i++)for(const w of [1,-1]){const a=-1.1+i*.25,l=new T.Mesh(leaf,o),q=at(a);l.scale.set(.0125,.036,.007);l.position.set(q[0]+s*w*.017*Math.cos(a),q[1]+w*.017*Math.sin(a),w*.004);l.rotation.z=s*(a-w*.55);g.add(l)}}
      return g
    }}
  const table=new T.Group(),cloth=new T.Mesh(new T.CylinderGeometry(.25,.3,.6,28,1,true),new T.MeshStandardMaterial({color:0x5b1626,roughness:.9})),top=new T.Mesh(new T.CylinderGeometry(.25,.25,.02,28),new T.MeshStandardMaterial({color:0x6f1d30,roughness:.9}));cloth.position.y=.3;top.position.y=.6;table.add(cloth,top);table.visible=false;scene.add(table)
  // Paper in the club's colours, and barley tea out of the kettle.
  const N=300,bits=new T.InstancedMesh(new T.PlaneGeometry(.075,.045),new T.MeshBasicMaterial({side:T.DoubleSide}),N),col=new T.Color();let dyed='';const dye=l=>{if(dyed===l.join())return;dyed=l.join();l.forEach((h,k)=>{for(let i=k;i<N;i+=5)bits.setColorAt(i,col.set(h))});bits.instanceColor.needsUpdate=true};dye(['#1fd286','#7a2333','#f0c44e','#f4f2ea','#17483a']);bits.frustumCulled=false;bits.visible=false;scene.add(bits)
  const M=46,drops=new T.InstancedMesh(new T.SphereGeometry(.016,6,5),new T.MeshBasicMaterial({color:0xc98f3c}),M);drops.frustumCulled=false;drops.visible=false;scene.add(drops)
  const paper=Array.from({length:N},()=>({})),tea=Array.from({length:M},()=>({t:9})),mat=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),pos=new T.Vector3(),one=new T.Vector3(1,1,1),none=new T.Vector3(0,0,0),hand=new T.Vector3(),mid=new T.Vector3(),tip=new T.Vector3()
  let now=null,shot=0,next=0
  const rain=(p,first)=>{const a=Math.random()*6.283,v=first?1.2+Math.random()*2.6:.4;Object.assign(p,first?{x:(Math.random()-.5)*5.4,y:.3+Math.random()*.4,z:-1.6-Math.random()*1.4,vx:Math.cos(a)*v*.5,vy:4.6+Math.random()*3.4,vz:Math.sin(a)*v*.4}:{x:(Math.random()-.5)*9,y:5.500+Math.random()*2,z:(Math.random()-.6)*6,vx:0,vy:-.6,vz:0},{r:Math.random()*6,w:3+Math.random()*7})}
  return {tick(prize,players,dt){
    if(!prize){if(now){now.visible=false;now=null}table.visible=bits.visible=drops.visible=false;shot=0;return}
const thing=made[prize.kind]??=(()=>{const g=BUILD[prize.kind]();g.scale.setScalar({kettle:1.35,cup:1.18,league1:1.28,league2:1.2,world:1.34}[prize.kind]);g.traverse(o=>o.castShadow=true);scene.add(g);return g})()
    if(now!==thing){if(now)now.visible=false;now=thing}now.visible=table.visible=true;table.position.set(prize.x,0,prize.z+.62)
    if(!prize.held){now.position.set(prize.x,.61,prize.z+.62);now.rotation.set(0,.35,0)}
    else{
      const man=players[prize.man];man.root.updateMatrixWorld(true);mid.set(0,0,0);for(const {elbow} of man.limbs)mid.add(hand.set(0,-.3,.05).applyMatrix4(elbow.matrixWorld));mid.multiplyScalar(.5)
      const k=prize.held;pos.set(mid.x,mid.y-.04,mid.z+.05*(1-prize.up));now.position.lerpVectors(tip.set(prize.x,.61,prize.z+.62),pos,Math.min(1,k));now.rotation.set(0,.35*(1-k)+.12*Math.sin(prize.t*1.3)*prize.up,-.95*(prize.pour||0))
    }
    // Confetti goes up once, then keeps drifting down.
    const top3=prize.kind==='world';dye(top3?['#f0d69c','#d6b46c','#fff3cb','#c79a3c','#f7e7bd']:['#1fd286','#7a2333','#f0c44e','#f4f2ea','#17483a']);cloth.material.color.set(top3?0x101b30:0x5b1626);top.material.color.set(top3?0xd6b46c:0x6f1d30)
    if(prize.burst&&!shot){shot=1;paper.forEach(p=>rain(p,true))}
    bits.visible=!!shot;if(shot)paper.forEach((p,i)=>{p.vy=Math.max(-.85,p.vy-6.5*dt);const drag=Math.exp(-1.3*dt);p.vx*=drag;p.vz*=drag;p.r+=p.w*dt;p.x+=(p.vx+.35*Math.sin(p.r*.7))*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02){if(Math.random()<.35*dt)rain(p);p.y=Math.max(p.y,.012);p.w=0}mat.compose(pos.set(p.x+prize.x,p.y,p.z+prize.z),q.setFromEuler(e.set(p.y<.02?-1.57:p.r,p.y<.02?0:p.r*.6,p.r*.3)),one);bits.setMatrixAt(i,mat)});bits.instanceMatrix.needsUpdate=true
    // The spout points at whoever stands next to the captain.
    const pour=prize.pour>.75;now.updateMatrixWorld(true);if(pour){next+=dt*34;while(next>1){next--;const d=tea.find(d=>d.t>.8);if(!d)break;tip.set(.37,.265,0).applyMatrix4(now.matrixWorld);Object.assign(d,{t:0,x:tip.x,y:tip.y,z:tip.z,vx:.5+Math.random()*.25,vy:-.2,vz:(Math.random()-.5)*.2})}}
    drops.visible=tea.some(d=>d.t<.8);tea.forEach((d,i)=>{d.t+=dt;if(d.t<.8){d.vy-=9.8*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<1.72&&!d.hit&&d.t<.5){d.hit=1;d.vy=1+Math.random();d.vx=(Math.random()-.5)*2}}else d.hit=0;mat.compose(pos.set(d.x||0,d.y||0,d.z||0),q.identity(),d.t<.8?one:none);drops.setMatrixAt(i,mat)});drops.instanceMatrix.needsUpdate=true
  }}
}

/* ---------- who stands where, and when ---------- */
const PODIUM=[[1.02,-.12],[-1.02,-.12],[1.95,.3],[-1.95,.3],[.52,-1.15],[-.56,-1.2],[1.5,-1],[-1.55,-1.05],[0,-1.9]],HUDDLE=[[.84,-.1],[-.84,-.1],[1.42,.28],[-1.42,.28],[.44,-1.05],[-.47,-1.1],[1.22,-.95],[-1.25,-1],[0,-1.9]]
// Turns the scene after the whistle into the prize-giving. The rest of the bench comes running too.
function beginPodium(kind){
  const S=show,ours=S.men.filter(m=>m.s===0),five=teams[0].slice(0,5),boss=ours.find(m=>m.n&&five[m.n-1]?.name===COACH)||S.star&&S.star.s===0&&S.star||ours.find(m=>m.n)
  S.trophy=kind;S.won=0;S.men.forEach(m=>m.mood=m.s?-1:1);S.star=boss;S.cap=boss;S.lift=0;S.out=0
  // After penalties the beaten side is still standing in the centre circle. They have gone to their bench by the time the table is carried in.
  if(so)S.men.filter(m=>m.s).forEach((m,i)=>{const [x,z]=benchSpot(m);m.x=x+(m.x-x)*.25+i*.3;m.z=z+1.6+i%3*.7})
  S.sub=teams[0].slice(5,8).map((p,i)=>({p,x:benchOf(0)+(i-1)*1.1,z:-10.300,vx:0,vz:0,heading:0,s:0,n:6+i,r:.2+i*.28,mood:1,ax:0,az:0}))
  const crew=[...ours.filter(m=>m!==boss),...S.sub],free=(innerWidth>innerHeight?PODIUM:HUDDLE).slice(0,crew.length),spill=free[0];boss.spot=[0,0]
  // Everyone takes the free place nearest to him.
  crew.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)).forEach(m=>{const i=free.reduce((b,p,j)=>Math.hypot(p[0]-m.x,p[1]-m.z)<Math.hypot(free[b][0]-m.x,free[b][1]-m.z)?j:b,0);m.spot=free.splice(i,1)[0];m.under=m.spot===spill})
  podiumCard()
}
const crewOf=S=>S.sub?[...S.men,...S.sub]:S.men
const podiumAim=m=>{const S=show;if(m.s)return S.t<1.6+m.r?null:(m.off??=Math.hypot(m.x-benchSpot(m)[0],m.z-benchSpot(m)[1]),[...benchSpot(m),Math.min(3.2,Math.max(1.4,m.off/6))]);if(S.t<1.5+m.r*.5&&m.n<6)return null;m.run??=Math.hypot(m.spot[0]-m.x,m.spot[1]-m.z);return [...m.spot,Math.min(5.8,Math.max(1.4,m.run/2.3))]}
// Seconds since he reached for it: on the table until .7, two feints, up at 3.3.
const RISE=[[0,0],[.7,0],[1.15,.05],[1.45,.42],[1.75,.05],[2.1,.05],[2.4,.45],[2.7,.05],[2.95,.05],[3.35,1]],curve=(l,t)=>{for(let i=1;i<l.length;i++)if(t<l[i][0]){const [a,x]=l[i-1],[b,y]=l[i],u=(t-a)/(b-a);return x+(y-x)*u*u*(3-2*u)}return l.at(-1)[1]}
function podiumState(){
  const S=show,t=S.lift?S.t-S.lift:0,up=(S.lift?curve(RISE,t):0)*(S.trophy!=='kettle'&&t>6.500&&t<10.400?1-.2*Math.max(0,Math.sin((t-6.500)*4.83)):1),pour=S.trophy==='kettle'&&t>8?curve([[8,0],[8.6,1],[11.4,1],[12,0]],Math.max(8,t)):0
  return {kind:S.trophy,x:0,z:0,man:S.men.indexOf(S.cap),t,up,pour,held:S.lift?Math.min(1,Math.max(0,(t-.35)/.45)):0,burst:t>3.2}
}
function stepPodium(){
  const S=show;if(!S.lift&&S.t>3.4&&(S.men.concat(S.sub).every(m=>m.s||m.left<.3)||S.t>8))S.lift=S.t
  const t=S.lift?S.t-S.lift:0;for(const [at,key] of [[1.36,'feint1'],[2.32,'feint2']])if(t>=at&&!S[key]){S[key]=true;if(audible())court.podiumFeint(S.trophy)}if(t>3.2&&!S.cheered){S.cheered=true;podiumCard();if(audible())court.podiumLift(S.trophy)}
}
function podiumPose(m,j){
  const S=show,t=S.t+m.r*3,a=S.lift?S.t-S.lift:0,w=(hz,o=0)=>Math.sin((t*hz+o)*Math.PI*2),slow=Math.hypot(m.vx,m.vz)<.5
  if(m.s)return m.home||!slow?{soft:true,tx:.12,hx:.36,arm:{L:HIP,R:HIP}}:{soft:true,tx:.7,hx:.1,arm:{L:[-1.02,.1,-.12],R:[-1.02,.1,-.12]}}
  if(S.t<1.7&&m.n<6)return CHEER.pose(t)
  if(!slow)return m.r<.6?{soft:true,hx:-.1,arm:{L:[-2.55,.16+.16*w(2.2),-.35],R:[-2.55,.16+.16*w(2.2),-.35]}}:null
  if(m===S.cap){
    if(!S.lift)return {soft:true,tx:.06,hx:.3,arm:{L:[-.2,.2,-.5],R:[-.2,.2,-.5]}}
    const {up,pour}=podiumState(),k=up,reach=Math.min(1,a/.5),hold=[-1.02*reach-1.86*k,.02+.1*k,-.62+.5*k,.1*(1-k)]
    return {soft:true,tx:.2*(1-k)*reach-.06*k,hx:.22*(1-k)-.28*k,tz:-.16*pour,arm:{L:hold,R:hold},y:0}
  }
  if(!S.lift||a<.6)return m.n%2?{soft:true,arm:{L:[-1.15,.05+.12*w(2.4),-.9,.55],R:[-1.15,.05+.12*w(2.4),-.9,.55]}}:{soft:true,tx:.05,hy:-.3*Math.sign(m.spot[0]),arm:{L:HIP,R:HIP}}
  // The one under the spout.
  const wet=podiumState().pour,near=m.under
  if(near&&wet>.3)return {soft:true,tx:.16,hx:.2,tz:.1*w(3),arm:{L:[-2.5,.3,-1.9],R:[-2.5,.3,-1.9]}}
  // Crouch with every feint, jump when it finally goes up.
  if(a<3.25){const b=curve(RISE,a);return {y:-.16*(1-b)-.02,tx:.42*(1-b),hx:-.25,arm:{L:[-.9-1.2*b,.35,-.5],R:[-.9-1.2*b,.35,-.5]},leg:{L:[-.5*(1-b),.14,.95*(1-b)],R:[-.5*(1-b),.14,.95*(1-b)]}}}
  const c=(a*.55+m.r*2)%4;return a<9||c<2.4?CHEER.pose(t):m.r<.5?{soft:true,hx:-.12,tz:.06*w(.8),arm:{L:[-2.7,.35+.22*w(1.3),-.25],R:[-.1,.2,-.4]}}:{soft:true,arm:{L:[-1.15,.05+.12*w(2.4),-.9,.55],R:[-1.15,.05+.12*w(2.4),-.9,.55]}}
}
function podiumCamera(wide){
  const S=show,a=S.lift?S.t-S.lift:0
  if(S.t<2){const m=S.cap;return {cut:'star',at:[m.x*.9,1.9,m.z+(wide?6.4:9)],to:[m.x,1.02,m.z]}}
  if(!S.lift||a<3)return {cut:'table',at:wide?[1.8-S.t*.1,1.75,5.6]:[1.2-S.t*.08,1.75,9.6],to:[0,1.2,0]}
  const o=(a-3)*.16;return {cut:'lift',at:wide?[Math.sin(o)*3.4,1.5+.05*Math.min(a,12),6.9*Math.cos(o*.5)]:[Math.sin(o)*3,1.5,(11.4-Math.min(1.2,(a-3)*.12))*Math.cos(o*.4)],to:[0,wide?1.55:1.75,0]}
}
/* ---------- the words over the picture ---------- */
let podiumFrom=''
function podiumCard(){
  let el=$('podium');if(!el){el=document.createElement('div');el.id='podium';$('field').append(el);el.onclick=e=>{if(!e.target.closest('button'))return;if(podiumFrom){podiumFrom='';location.hash=show?.trophy==='world'?'worldwin':'office'}else{closePodium();if(show?.trophy==='world'){location.hash='worldwin';return}if(k===TOTAL)openFinale()}}}
  const S=show,up=S?.cheered,c=tie.c;el.hidden=false;el.classList.toggle('up',!!up)
  document.documentElement.classList.add('ceremony')
  el.innerHTML=(up?'<div role="status"><small>'+(S.trophy==='world'?WFCC_EN+' '+yearOf(c.season):seasonName(c.season))+'</small><b>'+trophyName(c,S.trophy)+'</b></div>':'<div></div>')+'<button class="'+(up?'primary':'glass')+'">'+(up?S.trophy==='world'?'세계 챔피언의 기록':podiumFrom?'감독실로':'결과 보기':'건너뛰기')+'</button>'
}
function closePodium(){const el=$('podium');if(el)el.hidden=true;document.documentElement.classList.remove('ceremony')}
// From the result page: back onto the pitch for one more lift, also after a match that was played on paper.
function liftAgain(c){
  const kind=trophyOf(c);if(!kind)return
  if(!tie||tie.c!==c||k!==TOTAL){beginTie(c);k=TOTAL;sim.stats.forEach((s,i)=>s.goals=c.last.score[i]);running=false}
  podiumFrom='office';closeFinale();location.hash='match';setTab('game');if(flat&&stage){finaleBack='flat';setCamera(0)}
  startShow('full');beginPodium(kind);render()
}
addEventListener('hashchange',()=>{if(location.hash!=='#match'){closePodium();podiumFrom=''}})
