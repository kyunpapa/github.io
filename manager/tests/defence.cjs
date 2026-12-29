// Paired trials with identical rosters, initial random seeds and tactical matchups.
const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=Function(fs.readFileSync(process.argv[2]||__dirname+'/../engine.js','utf8')+';return matchEngine')()
const n=Number(process.argv[3]||48)
const totals=Object.fromEntries('goals shots saves catches parries oneOnOnes oneGoals posts taps tapGoals passes oneTwos'.split(' ').map(k=>[k,0]))
let blocks=0,press=0,set=0,advanced=0
for(let i=0;i<n;i++){
 let seed=44321+17*i
 const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const roles=['수비','수비','미드','미드','공격']
 const teams=[0,1].map(s=>roles.map((pos,j)=>({name:s+'-'+j,pos,ca:120,p:12,f:13,energy:100})))
 const sim=engine(teams,()=>roles,s=>(s+i)%4,(_,kind)=>{if(kind==='block')blocks++},rng)
 for(let k=0;k<9600;k++){
  if(k===4800)sim.secondHalf()
  sim.step()
  for(const keeper of sim.keepers){
   if(keeper.closing){press++;if(20+keeper.d*keeper.x>2.5)advanced++}
   if(keeper.setForShot)set++
  }
  if(k%10===0)for(const p of sim.all)assert(Number.isFinite(p.x+p.z+p.vx+p.vz))
 }
 for(const a of sim.stats){
   assert.equal(a.saves,a.catches+a.parries)
   for(const key in totals)totals[key]+=a[key]
 }
}
console.log({games:n,...totals,blocks,closingFrames:press,beyond250cm:advanced,setFrames:set})
if(!process.argv[2])assert(press>0&&advanced>0&&set>0)
