/* Before kick-off: both teams on one court, seen from behind our own goal (or from the touchline when the phone lies on its side).
   The court is painted for the size of the screen; the players stand on it through the same perspective. */
const LINE={len:40,wide:20,goal:3,area:6,circle:3,mark:10}
// A flat court laid back: x runs across, y away from us. The far edge is `far` times as wide as the near one.
function courtView(w,h,lying){
  const far=lying?.86:.735,top=lying?22:30,foot=lying?20:26,side=lying?10:5,W=w-2*side,H=h-top-foot,mid=w/2
  const wide=y=>W*(far+(1-far)*y),deep=v=>(1/(1-v+far*v)*far-far)/(1-far)
  // From a place on the court to the screen: along 0 is their goal line, 1 is ours; across 0 to 1; up in metres.
  const at=(along,across,up=0)=>{const u=lying?1-along:across,v=lying?across:along,y=deep(v),s=wide(y);return [mid+(u-.5)*s,top+y*H-up*s*(lying?.0215:.0265)]}
  return {w,h,W,H,top,mid,lying,wide,at,far,side}
}
let grain=null
function grassGrain(){
  if(grain)return grain;const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),d=g.createImageData(160,160),r=seeded('grass')
  for(let i=0;i<d.data.length;i+=4){const v=r();d.data[i]=d.data[i+1]=d.data[i+2]=v>.5?255:0;d.data[i+3]=Math.abs(v-.5)*46}
  g.putImageData(d,0,0);return grain=c
}
function paintCourt(canvas,V){
  const dpr=Math.min(3,devicePixelRatio||1),{w,h,at,lying}=V;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const g=canvas.getContext('2d');g.scale(dpr,dpr)
  const M=(x,z,up=0)=>at(x/LINE.len,z/LINE.wide,up),path=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))},arc=(x,z,r,a,b,n=44)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return M(x+r*Math.cos(t),z+r*Math.sin(t))})
  const near=lying?[M(40,20),M(0,20)]:[M(40,0),M(40,20)],back=lying?[M(40,0),M(0,0)]:[M(0,0),M(0,20)],[a,b]=back,[d,c]=near,slab=lying?9:12
  const round=(l,r)=>{g.beginPath();l.forEach((p,i)=>{const q=l[(i+1)%l.length],o=l[(i+l.length-1)%l.length];if(!i){const m=Math.hypot(q[0]-p[0],q[1]-p[1]);g.moveTo(p[0]+(q[0]-p[0])*r/m,p[1]+(q[1]-p[1])*r/m)}const n=l[(i+2)%l.length];g.arcTo(q[0],q[1],n[0],n[1],r)});g.closePath()}
  // Shadow on the floor, then the edge of the slab.
  g.save();g.shadowColor='#000000c0';g.shadowBlur=26*dpr;g.shadowOffsetY=12*dpr;g.fillStyle='#07180e';round([a,b,[c[0],c[1]+slab],[d[0],d[1]+slab]],9);g.fill();g.restore()
  const edge=g.createLinearGradient(0,d[1]-8,0,d[1]+slab);edge.addColorStop(0,'#1c6a36');edge.addColorStop(.5,'#0f4322');edge.addColorStop(1,'#082614');g.fillStyle=edge;round([[a[0],a[1]+4],[b[0],b[1]+4],[c[0],c[1]+slab],[d[0],d[1]+slab]],9);g.fill()
  // Turf: mown in bands, brighter in the middle, a little darker far away.
  g.save();round([a,b,c,d],8);g.clip()
  const N=lying?16:16;for(let i=0;i<N;i++){path([M(i*40/N,0),M(i*40/N,20),M((i+1)*40/N,20),M((i+1)*40/N,0)]);g.fillStyle=i%2?'#1c6a31':'#155726';g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=.6;g.stroke()}
  const p=g.createPattern(grassGrain(),'repeat');p.setTransform(new DOMMatrix().scale(1/dpr*1.4,1/dpr*1.4));g.globalCompositeOperation='overlay';g.fillStyle=p;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'
  const [mx,my]=M(20,10),glow=g.createRadialGradient(mx,my,10,mx,my,Math.max(V.W,V.H)*.62);glow.addColorStop(0,'#7dff9a24');glow.addColorStop(.5,'#0000');glow.addColorStop(1,'#00100899');g.fillStyle=glow;g.fillRect(0,0,w,h)
  const haze=g.createLinearGradient(0,V.top,0,V.top+V.H);haze.addColorStop(0,'#02140b66');haze.addColorStop(.35,'#02140b00');g.fillStyle=haze;g.fillRect(0,0,w,h)
  // Lines, thinner with distance: each is stroked twice, a soft glow and a clean line.
  const strokes=[[M(20,0),M(20,20)],arc(20,10,LINE.circle,0,6.2832)]
  for(const e of [0,1]){const X=x=>e?40-x:x,s=e?-1:1,z0=10-LINE.goal/2,z1=10+LINE.goal/2,turn=(z,from,to)=>Array.from({length:23},(_,i)=>{const t=from+(to-from)*i/22;return M(X(LINE.area*Math.cos(t)),z+LINE.area*Math.sin(t))})
    strokes.push([...turn(z0,-Math.PI/2,0),...turn(z1,0,Math.PI/2)]);for(const z of [0,20])strokes.push(Array.from({length:9},(_,i)=>{const t=i/8*Math.PI/2;return M(X(1.1*Math.cos(t)),z+(z?-1:1)*1.1*Math.sin(t))}))}
  g.lineJoin='round';g.lineCap='round'
  for(const l of strokes){const y=l.reduce((q,x)=>q+x[1],0)/l.length,k=.75+.5*(y-V.top)/V.H;path(l);g.save();g.shadowColor='#9dffc4aa';g.shadowBlur=7*dpr;g.strokeStyle='#d9ffe6b0';g.lineWidth=1.7*k;g.stroke();g.restore();g.strokeStyle='#e9fff0a8';g.lineWidth=1.2*k;g.stroke()}
  for(const [x,r] of [[20,.2],[LINE.area,.13],[LINE.mark,.13],[40-LINE.area,.13],[40-LINE.mark,.13]]){path(arc(x,10,r,0,6.2832,14));g.fillStyle='#e4ffedcc';g.fill()}
  g.restore()
  // The rim catches the light.
  const rim=g.createLinearGradient(0,V.top,0,V.top+V.H);rim.addColorStop(0,'#5cc98a');rim.addColorStop(1,'#8ff0b8');round([a,b,c,d],8);g.save();g.shadowColor='#3df09a66';g.shadowBlur=9*dpr;g.strokeStyle=rim;g.lineWidth=2.4;g.stroke();g.restore()
  goalFrame(g,M,0,V);if(!lying)goalFrame(g,M,40,V);else goalFrame(g,M,40,V)
}
// A goal in metres: mouth on the line, net sloping back to the ground behind it.
function goalFrame(g,M,x,V){
  const out=x?1:-1,z0=10-LINE.goal/2,z1=10+LINE.goal/2,up=V.lying?2.4:2.3,deepIn=V.lying?1.2:x?.9:1,P=(k,z,u)=>M(x+out*k*deepIn,z,u),line=l=>{g.beginPath();l.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b))}
  const mouth=[P(0,z0,0),P(0,z0,up),P(0,z1,up),P(0,z1,0)],rear=[P(1,z0,0),P(.55,z0,up),P(.55,z1,up),P(1,z1,0)],mixP=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  g.save();g.lineJoin='round';g.lineCap='round';line([mouth[0],mouth[1],rear[1],rear[2],mouth[2],mouth[3],rear[3],rear[0]]);g.closePath();g.fillStyle='#04120b5c';g.fill()
  g.strokeStyle='#e8f4ec70';g.lineWidth=.8;const net=(p,q,r,s,n,m)=>{for(let i=0;i<=n;i++){line([mixP(p,s,i/n),mixP(q,r,i/n)]);g.stroke()}for(let i=0;i<=m;i++){line([mixP(p,q,i/m),mixP(s,r,i/m)]);g.stroke()}}
  // Sides, roof, back.
  net(mouth[0],mouth[1],rear[1],rear[0],3,5);net(mouth[3],mouth[2],rear[2],rear[3],3,5);net(rear[1],mouth[1],mouth[2],rear[2],12,2);net(rear[0],rear[1],rear[2],rear[3],12,5)
  const posts=(l,w)=>{line(l);g.shadowColor='#0009';g.shadowBlur=5;g.shadowOffsetY=2;g.strokeStyle='#f7fbf8';g.lineWidth=w;g.stroke();g.shadowColor='#0000';g.strokeStyle='#b9c7bf';g.lineWidth=w*.3;g.stroke()}
  const w=x||V.lying?3.2:2.7;if(x&&!V.lying){posts(mouth,w*.9);posts(rear,w)}else{posts(rear,w*.55);posts(mouth,w)}
  g.restore()
}
// How far down the picture each line of players stands, and how big they are drawn there.
const STAND={tall:{gk:.055,수비:.175,미드:.297,공격:.419},small:{gk:0,수비:.092,미드:.236,공격:.38}},STAND_OURS={tall:{gk:.91,수비:.8,미드:.668,공격:.537},small:{gk:1,수비:.855,미드:.7,공격:.548}}
function standOn(box){
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return
  const lying=document.documentElement.classList.contains('lying'),V=courtView(w,h,lying);paintCourt(box.querySelector('canvas'),V)
  const small=!lying&&V.H<400;box.classList.toggle('noKeeper',small)
  box.querySelectorAll('.man').forEach(el=>{
    const s=+el.dataset.s,role=el.dataset.role,c=+el.dataset.c;let x,y,k
    if(lying){const along=role==='gk'?.036:{수비:.132,미드:.288,공격:.433}[role],p=V.at(s?along:1-along,c);[x,y]=p;y-=4;k=(.86+.14*c)*limit(V.H/6.3,28,44)}
    else{const f=(s?STAND:STAND_OURS)[small?'small':'tall'][role];y=V.top+f*V.H;x=V.mid+(c-.5)*V.wide(f)*.98;k=limit(V.H*(small?.082:.0745),22,54)*(.93+.13*f)}
    el.style.left=x.toFixed(1)+'px';el.style.top=y.toFixed(1)+'px';el.style.setProperty('--z',(k*(role==='gk'?.8:1)).toFixed(1)+'px')
  })
}
let courtWatch=null
function lineup(){
  cancelPreview();if(aiCoral)aiPick();introduced=true
  const side=s=>{
    const roles=slots(s),five=teams[s].slice(0,5)
    return '<div class="man keeper s'+s+'" data-s="'+s+'" data-role="gk" data-c=".5" style="--d:0"><i>GK</i></div>'+five.map((p,i)=>{
      const row=roles.map((r,j)=>r===roles[i]?j:-1).filter(j=>j>=0),at=(row.indexOf(i)+.5)/row.length,own=s&&tie?p.merc?p:null:manNamed(p.name)
      return '<div class="man s'+s+'" data-s="'+s+'" data-role="'+roles[i]+'" data-c="'+(row.length>1?.5+(at-.5)*1.04*(s?-1:1):.5)+'" style="--d:'+(i+1)+'">'+(own?photo(own):'<i>'+p.no+'</i>')+'<b>'+(own?'<small>'+p.no+'</small>':'')+p.name+arrow(p)+'</b>'+(p.name===COACH?'<em>코치</em>':own?.merc?'<em class="hired">용병</em>':'')+'</div>'}).join('')}
  const team=s=>'<div class="club s'+s+'"><img src="'+(s?tie?tie.src:'red.svg':tie?crestSrc('jalapeno'):'green.svg')+'" alt=""><b>'+TEAM[s]+'</b><span>'+FORMATIONS[planOf(s).shape].name+' '+STYLES[styleOf(s)][0]+'</span></div>'
  const el=$('lineup');el.innerHTML='<h2 id="lineupTitle">오늘의 선발<small>'+skyWords()+'</small></h2>'+team(1)+'<div class="turf"><canvas aria-hidden="true"></canvas>'+side(1)+side(0)+'</div>'+team(0)+'<button class="primary" id="whistle"><span>바로 킥오프<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg></span></button>'
  el.showModal();const box=el.querySelector('.turf');courtWatch?.disconnect();standOn(box);courtWatch=new ResizeObserver(()=>standOn(box));courtWatch.observe(box)
  clearTimeout(introTimer);introTimer=setTimeout(()=>el.close(),7000)
}
