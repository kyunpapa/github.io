// Deterministic movement checks for the three 6-a-side formations.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(require('node:path').join(__dirname,'../engine.js'),'utf8')
const engine=Function(source+';return matchEngine')()
const results={}
for(const focus of ['pivot','para']){
 const totals={pivotTries:0,paraTries:0,turns:0,pivotLinks:0,paraLinks:0,farPost:0}
 for(const layout of ['수비 수비 미드 미드 공격','수비 수비 미드 공격 공격','수비 미드 미드 공격 공격']){
  const roles=layout.split(' ')
  let seed=12064
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const teams=[0,1].map(()=>roles.map((pos,i)=>({name:'P'+i,pos,f:12,p:11,ca:110,energy:100})))
  const sim=engine(teams,()=>roles,()=>0,()=>{},random,()=>focus)
  for(let i=0;i<9600;i++){
   if(i===4800)sim.secondHalf()
   sim.step()
   const c=sim.play
   if(!c)continue
   assert.equal(c.s,sim.attack)
   assert.notEqual(c.cover,c.runner)
   assert.notEqual(c.far,c.cover)
   if(c.stage==='hold'){
     assert.equal(sim.owner,c.receiver)
     assert.equal(c.receiver.back,c.kind==='pivot')
   }
   if(c.kind==='para'){
     assert.equal(c.runner,c.passer)
     assert.ok(c.runZ*c.wing>7)
     if(c.stage==='finish')assert.equal(sim.owner,c.runner)
   }
  }
  for(const a of sim.stats){
    for(const kind of ['para','pivot']){
      assert.ok(a[kind+'Tries']>=a[kind+'Receptions'])
      assert.ok(a[kind+'Receptions']>=a[kind+'Links'])
    }
    for(const key in totals)totals[key]+=a[key]
  }
 }
 results[focus]=totals
}
console.log(results)
assert.ok(results.pivot.pivotTries>results.para.pivotTries)
assert.ok(results.para.paraTries>results.pivot.paraTries)
assert.ok(results.pivot.turns&&results.pivot.pivotLinks&&results.para.paraLinks)
