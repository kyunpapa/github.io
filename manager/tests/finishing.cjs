const assert=require('node:assert/strict')
const src=require('fs').readFileSync(__dirname+'/../engine.js','utf8')
const {goalPlane,matchEngine,skillChoice}=Function(src+';return {goalPlane,matchEngine,skillChoice}')()
for(const d of [-1,1]){
  assert.equal(goalPlane(d*1.63,.4),'goal')
  assert.equal(goalPlane(d*1.82,.4),'post')
  assert.equal(goalPlane(d*2.2,.4),'wide')
  assert.equal(goalPlane(d*.2,2.2),'bar')
  assert.equal(goalPlane(d*.2,2.55),'high')
}
assert.notEqual(skillChoice(17,8,2,0,.2),skillChoice(8,17,2,0,.2))
let seed=1234567,events={},moves=new Set()
for(let m=0;m<32;m++){
 const roles=['수비','수비','미드','미드','공격']
 const teams=[0,1].map(()=>roles.map((pos,i)=>({name:'P'+i,pos,f:8+i*2,p:16-i*2,ca:110,energy:100})))
 const sim=matchEngine(teams,()=>roles,s=>(m+s)%4,()=>{},()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(let i=0;i<9600;i++){
   if(i===4800)sim.secondHalf()
   sim.step()
   if(sim.owner?.move)moves.add(sim.owner.move)
   const r=sim.result
   if(!r||r.at!==sim.elapsed)continue
   events[r.kind]=(events[r.kind]||0)+1
   if(r.kind==='goal')assert.ok(Math.abs(sim.ball.x)>20.13)
   if(['post','bar'].includes(r.kind))assert.ok(Math.abs(sim.ball.x)<20)
 }
}
console.log(events,moves)
assert.equal(moves.size,4)
for(const e of ['goal','post','bar','wide','high','save'])assert.ok(events[e]>0,e)
