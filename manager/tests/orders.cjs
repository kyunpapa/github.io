const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return matchEngine')()
const roles=['수비','수비','미드','미드','공격']
function trial(orders){
 let shots=0,passes=0,progress=0
 for(let i=0;i<8;i++){
  let seed=300+i
  const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const teams=[0,1].map(s=>roles.map((pos,j)=>({name:s+'-'+j,pos,ca:120,p:12,f:13,energy:100,orders})))
  const sim=engine(teams,()=>roles,()=>0,()=>{},rng)
  for(let tick=0;tick<3600;tick++){
   if(tick===1800)sim.secondHalf()
   const wind=sim.flight?.wind
   sim.step()
   const f=sim.flight
   if(!wind||!f||f.wind)continue
   if(f.kind==='pass'){passes++;progress+=f.by.d*(f.x-sim.ball.x)}
   if(f.kind==='shot')shots++
  }
 }
 return {shots,passes,forward:progress/passes}
}
const low=trial({shoot:-1}),high=trial({shoot:1}),short=trial({pass:-1}),direct=trial({pass:1})
console.log({low,high,short,direct})
assert.ok(high.shots>low.shots)
assert.ok(direct.forward>short.forward)
