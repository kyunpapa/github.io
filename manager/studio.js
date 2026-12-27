/* Turns a photo into a studio profile that sits next to the player portraits. Everything runs on the device. */
const SHOT=480
let shot=null,cutter=null
const addScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error(src));document.head.append(s)})
const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),ms))])
async function personMask(canvas){
  cutter=cutter||(async()=>{
    await Promise.all([addScript('cutout/model.js'),addScript('cutout/selfie_segmentation.js')])
    const files={};for(const [name,data] of Object.entries(CUTOUT_MODEL))files[name]=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))]))
    // The big one is kept in two halves, small enough to be uploaded by hand.
    const half=await Promise.all(['a','b'].map(x=>fetch('cutout/wasm-'+x+'.bin').then(r=>{if(!r.ok)throw Error('wasm '+x);return r.arrayBuffer()})));files['selfie_segmentation_solution_simd_wasm_bin.wasm']=URL.createObjectURL(new Blob(half,{type:'application/wasm'}))
    const s=new SelfieSegmentation({locateFile:f=>files[f]||new URL('cutout/'+f,location.href).href});s.setOptions({modelSelection:0});await s.initialize();return s
  })()
  try{
    const s=await cutter
    return await new Promise((ok,no)=>{s.onResults(r=>{const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;c.getContext('2d').drawImage(r.segmentationMask,0,0,c.width,c.height);ok(c)});s.send({image:canvas}).catch(no)})
  }catch(e){cutter=null;throw e}
}
/* Edges of the person in the mask, and roughly where the head is. */
function measureMask(mask){
  const w=128,h=Math.round(128*mask.height/mask.width),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(mask,0,0,w,h)
  const d=g.getImageData(0,0,w,h).data,rows=[];let count=0
  for(let y=0;y<h;y++){let a=-1,b=-1;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128&&d[(y*w+x)*4]>100){if(a<0)a=x;b=x;count++}rows.push(a<0?null:[a,b])}
  const top=rows.findIndex((r,i)=>r&&r[1]-r[0]>3&&rows[i+1]);if(top<0||count<w*h*.03)return null
  // The head is the first stretch from the top; its width is the widest row before the neck narrows.
  let wide=0,mid=w/2,neck=h
  for(let y=top;y<h;y++){const r=rows[y];if(!r)break;const s=r[1]-r[0];if(s>wide){if(wide&&y-top>wide*1.25)break;wide=s;mid=(r[0]+r[1])/2}neck=y;if(y-top>wide*1.7)break}
  return {top:top/h,x:mid/w,head:Math.min(wide/w,.8)}
}
async function openShot(file){
  const image=await createImageBitmap(file,{imageOrientation:'from-image'}),k=Math.min(1,1024/Math.max(image.width,image.height)),src=document.createElement('canvas')
  src.width=Math.round(image.width*k);src.height=Math.round(image.height*k);src.getContext('2d').drawImage(image,0,0,src.width,src.height);image.close()
  const next={src,cut:null,clean:true,zoom:1,dx:0,dy:0,base:SHOT/Math.min(src.width,src.height),x:src.width/2,y:src.height/2};shot=next
  try{
    const mask=await within(personMask(src),25000),m=measureMask(mask)
    if(m){
      const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(mask,0,0);g.globalCompositeOperation='source-in';g.drawImage(src,0,0);next.cut=c
      // Same framing as the squad photos: head about 44% of the width, a little air above.
      const head=m.head*src.width;next.base=Math.max(SHOT*.44/head,SHOT*.5/src.width);next.x=m.x*src.width;next.y=m.top*src.height+SHOT*.40/next.base
    }
  }catch(e){console.warn('cutout',e)}
  return next
}
function paintShot(canvas){
  const s=shot;if(!s)return;const g=canvas.getContext('2d',{willReadFrequently:true}),W=SHOT;canvas.width=canvas.height=W
  const b=g.createRadialGradient(W*.5,W*.38,W*.05,W*.5,W*.45,W*.8);b.addColorStop(0,'#3b444f');b.addColorStop(.55,'#262d36');b.addColorStop(1,'#161b21');g.fillStyle=b;g.fillRect(0,0,W,W)
  const k=s.base*s.zoom,from=s.cut&&s.clean?s.cut:s.src;g.imageSmoothingQuality='high'
  g.drawImage(from,W/2-s.x*k+s.dx,W/2-s.y*k+s.dy,from.width*k,from.height*k)
  // One grade for every photo: a touch less colour, deeper shadows, soft falloff to the edges.
  const im=g.getImageData(0,0,W,W),d=im.data
  for(let i=0,y=0;y<W;y++)for(let x=0;x<W;x++,i+=4){
    const l=.3*d[i]+.59*d[i+1]+.11*d[i+2],u=x/W-.5,v=y/W-.42,f=1-Math.min(.42,Math.max(0,(u*u+v*v*.8-.08)*1.5)),t=l/255,c=(t*t*(3-2*t)-t)*.35*255,cool=(1-t)*4
    d[i]=(l+(d[i]-l)*.88+c-cool*.6)*f;d[i+1]=(l+(d[i+1]-l)*.88+c)*f;d[i+2]=(l+(d[i+2]-l)*.88+c+cool)*f
  }
  g.putImageData(im,0,0)
}
