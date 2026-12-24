// Check the animation's local foot coordinates against the outgoing ball velocity.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../engine.js','utf8')
const matchEngine=Function(src+';return matchEngine')()
let seed=55783,counts={shot:0,pass:0,back:0,side:0,left:0,right:0}
const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
for(let i=0;i<6;i++){
 const roles=['수비','수비','미드','미드','공격']
 const teams=[0,1].map(s=>roles.map((pos,j)=>({name:s+'-'+j,pos,ca:120,p:12,f:13,energy:100})))
 const sim=matchEngine(teams,()=>roles,s=>(s+i)%4,()=>{},rng)
 for(let k=0;k<9600;k++){
   if(k===4800){
     const score=sim.stats.map(s=>s.goals)
     sim.secondHalf()
     assert.deepEqual(sim.stats.map(s=>s.goals),score)
     assert.equal(sim.owner.s,1)
     assert.ok(sim.all.every(p=>p.x*p.d<0))
   }
   assert.equal(sim.direction(0),k<4800?1:-1)
   assert.equal(sim.direction(1),-sim.direction(0))
   const wasPreparing=!!sim.flight?.wind
   sim.step()
   const f=sim.flight
   if(!wasPreparing||f?.wind)continue
   assert.ok(f&&f.age===0)
   if(f.kind==='shot')assert.ok(f.vx*sim.direction(f.by.s)>0)
   const p=f.by,dx=sim.ball.x-p.x,dz=sim.ball.z-p.z
   const sin=Math.sin(p.heading),cos=Math.cos(p.heading)
   assert.ok(Math.abs(sin*f.vz-cos*f.vx)<1e-7&&sin*f.vx+cos*f.vz>0)
   assert.ok(Math.abs(dx*sin+dz*cos-.51)<1e-6)
   assert.ok(Math.abs(dx*cos-dz*sin-.14*p.foot)<1e-6)
   assert.ok(Math.abs(f.vx*(f.z-sim.ball.z)-f.vz*(f.x-sim.ball.x))<1e-7)
   counts[f.kind]++;counts[p.foot===1?'right':'left']++
   if(p.d*sin<-.2)counts.back++
   if(Math.abs(cos)>.85)counts.side++
 }
}
console.log(counts)
assert.ok(Object.values(counts).every(n=>n>0))
