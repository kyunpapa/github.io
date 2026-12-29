const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../arena.js','utf8')
const pose=Function(src+';return balancePose')()
for(const fps of [30,60,120]){
 const f={},dt=1/fps
 pose(f,Math.PI-.001,5,dt,true)
 pose(f,-Math.PI+.001,5,dt,false)
 assert(Math.abs(f.cutWeight)<.01)
 for(let j=1;j<=fps/2;j++)pose(f,4*j*dt,5-10*j*dt,dt,false)
 assert(Math.abs(f.stopWeight-.8)<.001)
 assert(f.cutWeight>0&&f.cutWeight<1)
 for(let j=0;j<fps;j++)pose(f,2,0,dt,false)
 assert(f.stopWeight<.001&&f.cutWeight<.001)
 pose(f,0,5,0,true)
 assert.equal(f.cutWeight+f.stopWeight,0)
}
const futsal=Function(src+';return futsalPose')()
for(const sign of [-1,1]){
 const f={}
 futsal(f,true,sign*3,0,sign,1,.016,true)
 assert.equal(f.slide,sign);assert.equal(f.mark,1)
 futsal(f,false,0,1,sign,1,.016,false)
 assert.equal(f.shield,sign);assert.equal(f.mark,0)
 futsal(f,true,2,1,sign,0,.016,false)
 assert.equal(Math.abs(f.shield)+Math.abs(f.mark)+Math.abs(f.slide),0)
}
const pan=Function(src+';return broadcastFrame')()
for(const fps of [30,60,120]){
 const f={x:0,z:0,zoom:0}
 for(let i=0;i<3*fps;i++)pan(f,19,0,40,-20,1/fps)
 assert(f.x<=2.4&&f.x>2.39&&f.z>=-1.4&&f.z<-1.39&&f.zoom>.99&&f.zoom<=1)
 for(let i=0;i<3*fps;i++)pan(f,0,0,0,0,1/fps)
 assert(Math.abs(f.x)+Math.abs(f.z)+f.zoom<.003)
}
const contact=Function(src+';return touchTarget')()
for(const foot of [1,-1]){
 const p={foot,touch:0,kick:0,power:.62}
 const at=(extra={},owned=true,z=.43)=>contact({...p,...extra},owned,.1*foot,.158,z,.135,3)
 const d=at()
 assert(d.w>.8&&d.x*foot>0&&Math.abs(d.z+.17+.135-.43)<.001)
 for(const skip of [{sole:{}},{prep:.1},{hands:true},{leap:1},{back:true},{touch:.5}])assert.equal(at(skip),null)
 assert.equal(at({},false),null);assert.equal(at({},true,.85),null)
 const pass=at({kick:.28},false),shot=at({kick:.28,power:1},false)
 assert(pass.open>shot.open&&pass.w===1&&shot.x*foot>0)
 assert(at({kick:.23},false).w<pass.w)
 assert.equal(at({kick:.14},false),null)
}
