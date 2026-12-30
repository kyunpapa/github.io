/* The match players: one human body with bones, dressed by painting a small picture per player. Mesh and light map live in body.js. */
const mixHex=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const lightHex=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return (.3*v[0]+.59*v[1]+.11*v[2])/255}
// The club's own shirt: dark green, burgundy stripes edged in white, white collar and cuffs, black shorts, white socks.
const HOME_KIT={shirt:'#1c4a40',second:'#74263a',trim:'#ffffff',shorts:'#17191b',socks:'#f1f2ee',pattern:'club',ink:'#ffffff',word:'',crest:'red.svg',gk:'#e8b33a'}
// Among ourselves both sides wear it, and one side pulls a training bib over the top.
const AWAY_KIT={...HOME_KIT,bib:'#e2334f',gk:'#6cb7d8'}
// The real away strip is separate from the red training bib. All colours are painted on the same 512px match texture.
const CAREER_AWAY_KIT={...HOME_KIT,shirt:'#f5f5f0',second:'#1c4a40',accent:'#74263a',trim:'#1c4a40',shorts:'#1c4a40',socks:'#f5f5f0',pattern:'awayClub',ink:'#1c4a40'}
// pattern, second colour, shorts, socks, and a lighter change shirt for clubs too close to our dark green
const CLUB_KITS={
  sporting:['hoops','#f3f5f0','#f3f5f0','#0f7a45'],parmasan:['band','#c8d62b','#2f1147','#4b1f6f'],barcelonamul:['stripes','#8e1b3a','#141f45','#1c2f63'],bapjoeva:['sash','#1c1a19','#1c1a19','#e2661a'],magnum:['pin','#1d1a14','#1d1a14','#e8b81f'],internet:['half','#16232d','#16232d','#5bb4e5'],nagoya:['stripes','#1b1718','#1b1718','#c21f2b'],
  mara:['stripes','#e5a13a','#1c1214','#b3151b'],cream:['half','#5a2a4a','#f6ecdf','#c05a7c'],pulppang:['hoops','#f3dcae','#5a2c10','#d9721c'],yubu:['plain','#8a4d20','#2b1a10','#f0c98a'],toast:['band','#fff3d2','#6b3f12','#c79a12'],
  jeonju:['sash','#f1c33c','#24382a','#b8411c'],gumi:['pin','#24406e','#16243f','#5d95d6','#5d95d6'],daegu:['stripes','#f0a63a','#2a1712','#c4431d'],gunsan:['band','#e8e2d6','#1b2a44','#a5181c'],namdong:['half','#123a58','#f2f2ee','#1c5f8f'],
  cheongju:['hoops','#f1cfd0','#6d2836','#c0566a'],jecheon:['sash','#9fc37a','#e9e4ee','#6b4a86'],eunpyeong:['hoops','#e8eef2','#1d3f5e','#2a6fa8'],
  gyeonggi:['band','#ffffff','#ffffff','#a31621'],nowon:['pin','#27356b','#27356b','#f3f1e6','#f3f1e6'],goyang:['band','#3a3340','#3a3340','#e6b7a0','#e6b7a0'],gangwon:['sash','#e9d3a4','#3a2410','#8b5a1e'],hwaseong:['half','#2a1c34','#2a1c34','#c2561d'],yongin:['stripes','#e0a21f','#2c123a','#6a2c86']}
const clubKit=(club,useChange=true)=>{const [pattern,second,shorts,socks,change]=CLUB_KITS[club.id]||['plain',club.kit,'#1b1d20',club.kit],shirt=(useChange&&change)||club.kit,light=lightHex(shirt)>.55;return {shirt,second,trim:second===shirt?'#f4d99f':second,shorts,socks,pattern,ink:light?'#1b1d20':'#ffffff',word:club.short,crest:'crests/'+club.id+'.svg',gk:lightHex(shirt)>.4?'#3c4a55':'#9fd06b'}}

function figures(T,ready,detail=false,modern=false){
  // Paint once per kit change. Keep the centre clear for numbers and crests.
  function fabric(c,key){
    const [x,y,w,h]=R[key]
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
    const g=c.createLinearGradient(0,0,w,0)
    for(const [u,a] of [[0,.28],[.09,.13],[.27,0],[.73,0],[.91,.13],[1,.28]])g.addColorStop(u,'rgba(6,14,23,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='rgba(255,255,255,.055)';c.lineWidth=.75;c.beginPath()
    for(let i=-h;i<w;i+=4){c.moveTo(i,0);c.lineTo(i+h*.42,h)}
    c.stroke()
    for(let side=0;side<2;side++){
      c.save()
      if(side){c.translate(w,0);c.scale(-1,1)}
      c.strokeStyle='rgba(255,255,255,.24)';c.lineWidth=1
      c.beginPath();c.moveTo(.065*w,0);c.quadraticCurveTo(.14*w,.45*h,.07*w,h);c.stroke()
      for(const [v,dx,dy] of [[.21,.29,-.15],[.64,.32,.12],[.81,.43,-.09],[.93,.25,-.06]]){
        const a=h*(v+.025*side),b=w*dx,d=h*dy
        c.beginPath();c.moveTo(0,a);c.quadraticCurveTo(.48*b,a+d*.65,b,a+d)
        c.quadraticCurveTo(.4*b,a+d*.65+4,0,a+7);c.fillStyle='rgba(3,9,20,.20)';c.fill()
        c.beginPath();c.moveTo(0,a-1);c.quadraticCurveTo(.48*b,a+d*.65-1,b,a+d);c.strokeStyle='rgba(255,255,255,.13)';c.stroke()
      }
      c.restore()
    }
    c.restore()
  }
  const raw=Uint8Array.from(atob(BODY.mesh),c=>c.charCodeAt(0)).buffer,J=BODY.joints,R=BODY.regions
  const read=(name)=>{const [n,m,p,q,u,s,w,x]=BODY.parts[name];return {n,p:new Int16Array(raw,p,n*3),q:new Int8Array(raw,q,n*3),u:new Uint16Array(raw,u,n*2),s:new Uint8Array(raw,s,n*4),w:new Uint8Array(raw,w,n*4),x:new Uint16Array(raw,x,m)}}
  const cuts=[0,1,2,3].map(h=>{
    const list=['shirt','shorts','shoe','leg','sock','arm','head','eye',...h<3?['hair'+h]:[]].map(read),N=list.reduce((a,v)=>a+v.n,0),pos=new Float32Array(N*3),nor=new Float32Array(N*3),uv=new Float32Array(N*2),si=new Uint8Array(N*4),sw=new Uint8Array(N*4),idx=[];let at=0
    for(const v of list){
      for(let i=0;i<v.n*3;i++){pos[at*3+i]=v.p[i]/16000;nor[at*3+i]=v.q[i]/127}
      for(let i=0;i<v.n*2;i++)uv[at*2+i]=v.u[i]/65535
      si.set(v.s,at*4);sw.set(v.w,at*4);for(const i of v.x)idx.push(at+i);at+=v.n
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
    g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setIndex(idx);return g
  })
  // In the model the arms and legs stand apart; in the game a joint at rest hangs straight down.
  const V=(q,s=1)=>new T.Vector3(q[0]*s,q[1],q[2]),down=new T.Vector3(0,-1,0)
  const rest=(at,to)=>new T.Matrix4().compose(at,to?new T.Quaternion().setFromUnitVectors(down,to.clone().sub(at).normalize()):new T.Quaternion(),new T.Vector3(1,1,1)).invert()
  const hip=new T.Vector3(0,J.hip[1],0),neck=V(J.neck),binds=[rest(hip),rest(hip),rest(neck)]
  for(const s of [1,-1])binds.push(rest(V(J.shoulder,s),V(J.elbow,s)),rest(V(J.elbow,s),V(J.hand,s)),rest(V(J.hip,s),V(J.knee,s)),rest(V(J.knee,s),V(J.ankle,s)),rest(V(J.ankle,s)))
  // A sweatband: a strip laid close around the head and hair, with one short white mark over the brow.
  const eyes=(()=>{const e=read('eye');let y=0;for(let i=0;i<e.n;i++)y+=e.p[i*3+1]/16000;return y/e.n})(),BANDED=['함동지','승현욱'],bands={},bandOf=k=>bands[k]??=(()=>{
    const N=44,cz=neck.z+.012,lean=z=>(z-cz)*.1,skull=new T.Mesh(cuts[k],new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),from=new T.Vector3(),way=new T.Vector3();skull.updateMatrixWorld()
    const reach=(t,y)=>{way.set(-Math.sin(t),0,-Math.cos(t));from.set(Math.sin(t)*.4,y+lean(Math.cos(t)*.09),cz+Math.cos(t)*.4);ray.set(from,way);const h=ray.intersectObject(skull)[0];return h?.4-h.distance:.08}
    const low=eyes+.041,rows=[[low,-.004],[low+.001,.0022],[low+.015,.003],[low+.029,.0022],[low+.03,-.004]],pos=[],col=[],idx=[]
    for(const [y,out] of rows){const o=Array.from({length:N},(_,i)=>reach(i/N*Math.PI*2,y)),soft=o.map((v,i)=>Math.max(v,(o[(i+1)%N]+o[(i+N-1)%N])/2));for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,d=soft[i%N]+out;pos.push(Math.sin(t)*d-neck.x,y+lean(Math.cos(t)*.09)-neck.y,Math.cos(t)*d+cz-neck.z)}}
    for(let r=0;r<rows.length-1;r++)for(let i=0;i<N;i++){const q=r*(N+1)+i;idx.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
    const strip=new T.Mesh(g,new T.MeshLambertMaterial({color:'#34363d',side:T.DoubleSide})),d=reach(0,low+.015),mark=new T.Mesh(new T.PlaneGeometry(.024,.0055),new T.MeshLambertMaterial({color:'#f4f4f2',side:T.DoubleSide}));mark.position.set(-neck.x,low+.015+lean(.09)-neck.y,d+cz-neck.z+.0045);strip.add(mark);strip.castShadow=true;return strip})()
  // A shaved head has no hair of its own: the stubble is painted on the scalp, following the head in three dimensions so the hairline comes out clean.
  const SHAVED=['류상우'];let scalp=null;const stubble=()=>{
    if(scalp)return scalp;const [hx,hy,hw,hh]=R.head,v=read('head'),cv=document.createElement('canvas');cv.width=hw;cv.height=hh;const k=cv.getContext('2d'),im=k.createImageData(hw,hh),cz=neck.z+.012
    const line=f=>f>.38?.004+.07*Math.min(1,(f-.38)/.36):f>-.2?.004-.012*(.38-f)/.58:-.008-.082*Math.min(1,(-.2-f)/.45)
    for(let t=0;t<v.x.length;t+=3){
      const q=[0,1,2].map(j=>{const i=v.x[t+j];return [v.u[i*2]/65535*512-hx,v.u[i*2+1]/65535*512-hy,v.p[i*3]/16000,v.p[i*3+1]/16000,v.p[i*3+2]/16000]}),[a,b,c]=q,area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(area)<1e-6)continue
      const lo=j=>Math.max(0,Math.floor(Math.min(a[j],b[j],c[j]))-1),hi=(j,m)=>Math.min(m-1,Math.ceil(Math.max(a[j],b[j],c[j]))+1)
      for(let y=lo(1);y<=hi(1,hh);y++)for(let x=lo(0);x<=hi(0,hw);x++){
        const w1=((x+.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+.5-a[1]))/area,w2=((b[0]-a[0])*(y+.5-a[1])-(x+.5-a[0])*(b[1]-a[1]))/area,w0=1-w1-w2;if(Math.min(w0,w1,w2)<-.12)continue
        const at=j=>a[j]*w0+b[j]*w1+c[j]*w2,X=Math.abs(at(2)),Y=at(3)-eyes,Z=at(4)-cz,edge=(Y-line((Z-.026)/.09))/.012,ear=Math.abs(Z+.008)<.034?(X-.077)/.004:-1,d=Math.max(0,Math.min(1,edge))*(Y<.03?Math.max(0,Math.min(1,1-ear)):1),n=(y*hw+x)*4,grain=.9+.2*((x*7919+y*104729)%97/97)
        if(d*226*grain>im.data[n+3]){im.data[n]=17;im.data[n+1]=19;im.data[n+2]=24;im.data[n+3]=Math.min(255,d*226*grain)}
      }}
    k.putImageData(im,0,0);return scalp=cv}
  // Glasses, set in front of the eyes: thin round wire, or a clear oval frame.
  const BESPECTACLED={김민주:{color:'#8d7a55',thick:.0014,tall:1},박용근:{color:'#dfe6e8',thick:.0022,tall:.76},류상우:{color:'#15161a',thick:.0026,tall:1}},frames={},glasses=who=>{
    const look=BESPECTACLED[who];let frame=frames[who];if(!frame){const e=read('eye'),q=[0,0,0,0];let n=0,front=-9;for(let i=0;i<e.n;i++){const x=e.p[i*3]/16000-neck.x,z=e.p[i*3+2]/16000;if(x>0){q[0]+=x;n++}front=Math.max(front,z)}
      const x=q[0]/n,y=eyes-neck.y-.003,z=front-neck.z+.011,wire=new T.MeshLambertMaterial({color:look.color});frame=frames[who]=new T.Group()
      const put=(g,px,py,pz)=>{const m=new T.Mesh(g,wire);m.position.set(px,py,pz);frame.add(m);return m},rod=(l)=>new T.CylinderGeometry(look.thick*.93,look.thick*.93,l,5)
      for(const k of [-1,1]){const ring=put(new T.TorusGeometry(.0215,look.thick,5,22),k*x,y,z);ring.scale.y=look.tall;ring.rotation.y=k*.16;const arm=put(rod(.085),k*(x+.0285),y+.004,z-.045);arm.rotation.set(Math.PI/2,0,-k*.13)}
      put(rod(Math.max(.006,2*x-.043)),0,y+.003,z+.003).rotation.z=Math.PI/2}
    return frame.clone()}
  const long=(a,b)=>V(J[a]).distanceTo(V(J[b]))
  /* Build: the same body, wider or narrower round its own bones. Worked out once per haircut and build, on the body as it was modelled. */
  const at3=q=>[q[0],q[1],q[2]],SEG={3:['shoulder','elbow',1,.85],4:['elbow','hand',1,.5],8:['shoulder','elbow',-1,.85],9:['elbow','hand',-1,.5],5:['hip','knee',1,1],6:['knee','ankle',1,.7],10:['hip','knee',-1,1],11:['knee','ankle',-1,.7]},builds={}
  const buildOf=(k,girth)=>{const t=(girth-1)*1.5;if(!detail&&Math.abs(t)<.012)return cuts[k];return builds[k+'/'+girth]??=(()=>{
    const g=cuts[k].clone(),p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let dx=0,dz=0,dy=0
      for(let j=0;j<4;j++){const w=sw.getComponent(i,j),b=si.getComponent(i,j);if(!w)continue
        if(b<2){const belly=Math.exp(-(((y-1.06)/.16)**2)),wide=.55+.5*belly,deep=.7+(z>0?1.1:.3)*belly;dx+=w*x*t*wide;dz+=w*(z-.01)*t*(t>0?deep:.8)}
        else if(SEG[b]){const [from,to,s,much]=SEG[b],a=at3(J[from]),e=at3(J[to]),d=[(e[0]-a[0])*s,e[1]-a[1],e[2]-a[2]],o=[a[0]*s,a[1],a[2]],l=d[0]**2+d[1]**2+d[2]**2,f=((x-o[0])*d[0]+(y-o[1])*d[1]+(z-o[2])*d[2])/l,r=[x-o[0]-d[0]*f,y-o[1]-d[1]*f,z-o[2]-d[2]*f];if(modern&&f>0&&f<1){
          // Taper the relaxed muscle back to the joint at each end.
          const bulge=(from==='hip'?.088:from==='knee'?.112:from==='shoulder'?.064:.036)*Math.sin(Math.PI*f)**2*(1.35-.7*f)
          dx+=w*r[0]*bulge;dy+=w*r[1]*bulge;dz+=w*r[2]*bulge
        }
        dx+=w*r[0]*t*much;dy+=w*r[1]*t*much;dz+=w*r[2]*t*much}}
      if(detail){
        // A slightly fuller shoulder and a relaxed shirt hem, leaving the joints intact.
        const chest=Math.exp(-(((y-1.40)/.115)**2)),hem=Math.exp(-(((y-1.02)/.058)**2))
        const trunk=Math.max(0,1-(Math.abs(x)/.315)**4)
        dx+=x*trunk*(.066*chest+.052*hem)
        dz+=(z-.01)*trunk*(.045*chest+.07*hem)
      }
      p.setXYZ(i,x+dx,y+dy,z+dz)}
    p.needsUpdate=true;return g})()}
  const light=new Image();let lit=false;const all=[];light.onload=()=>{lit=true;all.forEach(f=>f.again());ready?.()};light.src=BODY.paint
  const crests={},crestOf=src=>{if(!src)return null;const c=crests[src]??=(()=>{const i=new Image();i.onload=()=>all.forEach(f=>f.src===src&&f.again());i.src=src;return i})();return c.complete&&c.naturalWidth?c:null}
  const SKIN=['#ffffff','#f4ddc9','#fff3e6','#e8c6a8'],HAIR=['#241b18','#17161a','#3a271c','#2b201c'],DYED={강민우:'#d8a552',유무완:'#e3ba62',내일마:'#38281f',차범군:'#6f6a64',모두리:'#7a746c',박건해:'#6b4029',함동지:'#17161a',김경환:'#17161a',이도원:'#17161a',김민하:'#17161a',김민주:'#17161a',김선엽:'#17161a',이동현:'#17161a',이성주:'#17161a',승현욱:'#1f1917',이건희:'#17161a',이준희:'#17161a',박용근:'#17161a',나호상:'#17161a',임동균:'#17161a',이지행:'#17161a',최두헌:'#2b201c',최정주:'#1d1a1a',이장우:'#17161a'},BOOTS=['#f4f4f2','#23262a','#e0523a','#3f79d8','#f0cd4a']

  // Atlas landmarks of this mesh. Draw beneath the baked occlusion and glasses.
  function portrait(c,seed){
    c.save();c.translate(128,249)
    const shade=(x,y,w,h,color)=>{
      c.save();c.translate(x,y);c.scale(w,h)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,color);g.addColorStop(1,'rgba(106,49,35,0)')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    const arch=1+(seed%4)*.45
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      shade(12,13,9,9,'rgba(186,78,58,.21)')
      shade(9,-2,9,5,'rgba(71,34,26,.29)')
      c.fillStyle='rgba(41,29,24,.82)';c.beginPath()
      c.moveTo(3,-5);c.quadraticCurveTo(10,-8-arch,16,-5)
      c.quadraticCurveTo(11,-6-arch*.6,3,-3.5);c.fill()
      c.fillStyle='#482f26';c.beginPath();c.ellipse(8.8,0,1.8,2.2,0,0,Math.PI*2);c.fill()
      c.fillStyle='#ffefd7';c.fillRect(8,-1.3,.9,.9)
      shade(2.9,19,2.4,1.6,'rgba(58,28,19,.46)')
      c.restore()
    }
    shade(0,27,8,3.8,'rgba(158,61,52,.39)')
    c.strokeStyle='rgba(78,36,32,.64)';c.lineWidth=1
    c.beginPath();c.moveTo(-6,26);c.quadraticCurveTo(0,27,6,26);c.stroke()
    shade(0,31,6,2,'rgba(88,47,34,.22)')
    c.restore()
  }
  function paint(c,o){
    const {kit,gk,number,name,seed}=o,fill=(r,col)=>{c.fillStyle=col;c.fillRect(...R[r])},shirt=gk?kit.gk:kit.shirt,second=gk?mixHex(kit.gk,'#000000',.12):kit.second,ink=gk?(lightHex(shirt)>.55?'#1b1d20':'#ffffff'):kit.ink,shorts=gk?mixHex(kit.gk,'#000000',.25):kit.shorts,socks=gk?kit.gk:kit.socks,trim=gk?ink:kit.trim
    c.globalCompositeOperation='source-over';c.fillStyle='#888';c.fillRect(0,0,512,512)
    for(const r of ['shirtF','shirtB','sleeveF','sleeveB'])fill(r,shirt)
    for(const r of ['shirtF','shirtB']){
      const [x,y,w,h]=R[r];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=second
      const p=gk?'plain':kit.pattern
      if(p==='stripes')for(let i=-4;i<5;i++){if(i%2)c.fillRect(x+w/2+(i-.5)*w/9,y,w/9,h)}
      if(p==='club')for(let i=-3;i<=3;i++){const m=x+w/2+i*25;c.fillStyle=kit.edge||'#e9e6e0';c.fillRect(m-4.9,y,9.8,h);c.fillStyle=second;c.fillRect(m-3.9,y,7.8,h)}
      // Two heritage stripes, front only: green, a white gap, then burgundy; the back stays white for shirt numbers.
      if(p==='awayClub'&&r==='shirtF'){const m=x+w*.22;c.fillStyle=second;c.fillRect(m,y,w*.09,h);c.fillStyle=kit.accent;c.fillRect(m+w*.105,y,w*.075,h)}
      if(p==='pin')for(let i=-6;i<7;i++)c.fillRect(x+w/2+i*w/12-1,y,2,h)
      if(p==='hoops')for(let i=0;i<4;i++)c.fillRect(x,y+h*(.2+i*.22),w,h*.11)
      if(p==='band')c.fillRect(x,y+h*.36,w,h*.17)
      if(p==='half')c.fillRect(r==='shirtF'?x:x+w/2,y,w/2,h)
      if(p==='sash'){const f=r==='shirtF'?1:-1;c.translate(x+w/2,y+h/2);c.rotate(f*.72);c.fillRect(-w,-h*.075,w*2,h*.15)}
      c.restore()
    }
    if(!gk&&kit.pattern==='half')fill('sleeveF',shirt)
    if(!gk&&kit.pattern==='club')for(const r of ['sleeveF','sleeveB']){const [x,y,w,h]=R[r];for(let i=0;i<4;i++){const m=x+11+i*22;c.fillStyle=kit.edge||'#e9e6e0';c.fillRect(m-4.3,y,8.6,h);c.fillStyle=second;c.fillRect(m-3.3,y,6.6,h)}}
    // A bib leaves the sleeves and the hem of the shirt showing.
    const bib=!gk&&kit.bib;if(bib)for(const r of ['shirtF','shirtB']){const [x,y,w,h]=R[r];c.fillStyle=bib;c.beginPath();c.moveTo(x+w*.27,y);c.lineTo(x+w*.73,y);c.quadraticCurveTo(x+w*.74,y+h*.2,x+w*.86,y+h*.3);c.lineTo(x+w,y+h*.34);c.lineTo(x+w,y+h*.79);c.lineTo(x,y+h*.79);c.lineTo(x,y+h*.34);c.lineTo(x+w*.14,y+h*.3);c.quadraticCurveTo(x+w*.26,y+h*.2,x+w*.27,y);c.fill();c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x,y+h*.775,w,2.5)}
    const road=!gk&&kit.pattern==='awayClub'
    for(const r of ['sleeveF','sleeveB']){const [x,y,w,h]=R[r];c.fillStyle=trim;c.fillRect(x,y+h-9,w,9);if(road){c.fillStyle=kit.accent;c.fillRect(x,y+h-3,w,3)}}
    if(detail)for(const r of ['shirtF','shirtB','sleeveF','sleeveB'])fabric(c,r)
    c.strokeStyle=trim;c.lineWidth=(kit.pattern==='club'&&!gk)||road?9:6;c.beginPath();c.moveTo(48,0);c.quadraticCurveTo(84,25,120,0);c.moveTo(218,4);c.lineTo(286,4);c.stroke();if(road){c.strokeStyle=kit.accent;c.lineWidth=2;c.stroke()}
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic'
    const outline=!gk&&!bib&&['hoops','band','sash','half','club','pin'].includes(kit.pattern),write=(t,x,y)=>{if(outline){c.lineWidth=7;c.lineJoin='round';c.strokeStyle=kit.shirt;c.strokeText(t,x,y)}c.fillText(t,x,y)}
    c.font='800 84px "Pretendard Title",system-ui,sans-serif';write(number,252,122);c.font='800 17px "Pretendard Title",system-ui,sans-serif';write(name,252,48)
    if(kit.back&&!gk){c.font='800 '+(kit.back.length>6?14:16)+'px "Pretendard Title",system-ui,sans-serif';write(kit.back,252,146)}
    c.font='800 '+(kit.word.length>6?14:kit.word.length>5?17:21)+'px "Pretendard Title",system-ui,sans-serif';if(kit.word)write(kit.word,84,90);else if(bib){c.font='800 46px "Pretendard Title",system-ui,sans-serif';write(number,84,104)}
    const crest=crestOf(kit.crest);if(crest&&!bib)try{c.drawImage(crest,kit.word?102:96,kit.word?42:38,kit.word?22:28,kit.word?22:28)}catch{}
    if(kit.star&&!bib){c.fillStyle='#f0c95a';for(let n=0;n<kit.star;n++){const x=(kit.word?113:110)+(n-(kit.star-1)/2)*10,y=kit.word?36:31;c.beginPath();for(let i=0;i<10;i++){const r=i%2?2.200:5.200,a=i*Math.PI/5;c.lineTo(x+r*Math.sin(a),y-r*Math.cos(a))}c.closePath();c.fill()}}
    fill('shortsF',shorts);fill('shortsB',shorts)
    if(!gk){c.fillStyle=road?kit.accent:lightHex(shorts)>.6?shirt:trim;const edge=road?5:4;for(const r of ['shortsF','shortsB']){const [x,y,w,h]=R[r];c.fillRect(x,y,edge,h);c.fillRect(x+w-edge,y,edge,h)}}
    if(detail)for(const r of ['shortsF','shortsB'])fabric(c,r)
    if(crest&&(kit.pattern==='club'||road)&&!gk)try{c.drawImage(crest,356,284,17,17)}catch{}
    fill('sockF',socks);fill('sockB',socks);for(const r of ['sockF','sockB']){const [x,y,w]=R[r];if(socks===trim||kit.pattern==='club'&&!gk){c.fillStyle='#d9dbd6';c.fillRect(x,y+9,w,2)}else{c.fillStyle=trim;c.fillRect(x,y+7,w,5);if(road)c.fillStyle=kit.accent;c.fillRect(x,y+15,w,3)}}
    const boot=BOOTS[seed%5];for(const r of ['shoeO','shoeI']){const [x,y,w,h]=R[r];fill(r,boot);c.fillStyle=boot==='#23262a'?'#d9d9d6':'#26282b';c.fillRect(x,y+h-10,w,10);c.save();c.translate(x+w*.42,y+h*.55);c.rotate(-.5);c.fillStyle=lightHex(boot)>.6?'#23262a':'#f4f4f2';c.fillRect(-3,-16,5,30);c.fillRect(6,-16,5,30);c.restore()}
    const abroad=typeof WORLD_LOOKS!=='undefined'?WORLD_LOOKS[name]:null,skin=abroad?.skin||SKIN[(seed>>3)%4];for(const r of ['head','legF','legB','armF','armB'])fill(r,skin);if(o.flush)fill('head',mixHex(skin,'#ff7f74',.5));if(SHAVED.includes(name))c.drawImage(stubble(),R.head[0],R.head[1])
    if(modern)portrait(c,seed)
    if(gk)for(const r of ['armF','armB']){const [x,y,w,h]=R[r];c.fillStyle='#ffffff';c.fillRect(x,y+h*.6,w,h*.4)}
    const hair=abroad?.hair||DYED[name]||HAIR[(seed>>5)%4],[hx,hy,hw,hh]=R.hair;fill('hair',hair)
    for(let i=0;i<64;i++){c.fillStyle=i%2?'rgba(255,225,190,.09)':'rgba(0,0,0,.22)';c.fillRect(hx+(i*37%hw),hy,1.6,hh)}
    if(lit){
      c.globalCompositeOperation='multiply';c.drawImage(light,0,0);c.globalCompositeOperation='source-over'
      // Gloves cover painted skin, so lift them back to white.
      if(gk){c.globalCompositeOperation='screen';for(const r of ['armF','armB']){const [x,y,w,h]=R[r];c.fillStyle='#8f9296';c.fillRect(x,y+h*.6,w,h*.4)}c.globalCompositeOperation='source-over'}
    }
  }
  return function(parent){
    const bones=Array.from({length:13},()=>new T.Bone()),[body,torso,head,armL,elbowL,legL,kneeL,footL,armR,elbowR,legR,kneeR,footR]=bones,root=new T.Group();parent.add(root);root.add(body);body.position.set(0,J.hip[1],0);body.add(torso);torso.add(head);head.position.set(neck.x,neck.y-hip.y,neck.z)
    const limbs=[];for(const [s,arm,elbow,leg,knee,foot] of [[1,armL,elbowL,legL,kneeL,footL],[-1,armR,elbowR,legR,kneeR,footR]]){
      torso.add(arm);arm.position.set(s*J.shoulder[0],J.shoulder[1]-hip.y,J.shoulder[2]);arm.add(elbow);elbow.position.y=-long('shoulder','elbow');body.add(leg);leg.rotation.order='XZY';leg.position.set(s*J.hip[0],0,0);leg.add(knee);knee.position.y=-long('hip','knee');knee.add(foot);foot.position.y=-long('knee','ankle');limbs.push({arm,elbow,leg,knee,foot,sign:s})
    }
    const pad=document.createElement('canvas');pad.width=pad.height=512;const map=new T.CanvasTexture(pad);map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=4
    const mesh=new T.SkinnedMesh(cuts[0],new T.MeshLambertMaterial({map,side:T.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);mesh.bind(new T.Skeleton(bones,binds),new T.Matrix4())
    let last=null,strap=null,specs=null
    const f={root,body,torso,head,limbs,mesh,src:null,again(){if(last)f.dress(last)},dress(o){last=o;f.src=o.kit.crest;let h=7;for(const ch of o.name)h=(h*31+ch.charCodeAt(0))>>>0;const abroad=typeof WORLD_LOOKS!=='undefined'?WORLD_LOOKS[o.name]:null,[tall,girth]=abroad?[abroad.tall,abroad.girth]:typeof PHYSIQUE!=='undefined'&&PHYSIQUE[o.name]||[.965+(h>>7)%8*.01,1],t=(girth-1)*1.5;mesh.geometry=buildOf(abroad?abroad.cut:SHAVED.includes(o.name)?3:h%3,girth);head.scale.set(1+t*.3,1,1+t*.3);for(const l of [0,1])limbs[l].arm.position.x=limbs[l].sign*J.shoulder[0]*(1+t*.55);if(BANDED.includes(o.name)){strap??=bandOf(h%3).clone();head.add(strap)}else strap?.removeFromParent();specs?.removeFromParent();if(BESPECTACLED[o.name])head.add(specs=glasses(o.name));root.scale.setScalar(tall);paint(pad.getContext('2d'),{...o,seed:h>>>2});map.needsUpdate=true}}
    all.push(f);return f
  }
}
