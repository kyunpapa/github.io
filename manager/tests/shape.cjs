const fs=require('node:fs'),assert=require('node:assert/strict')
const create=Function(fs.readFileSync(process.argv[2]||__dirname+'/../engine.js','utf8')+';return matchEngine')()
const roles=['수비','수비','미드','미드','공격']
for(const plan of ['pivot','rotate','wing','auto']){
 const sum=Object.fromEntries('goals passes oneTwos swaps pivotLinks posts taps farPost'.split(' ').map(k=>[k,0]))
 let n=0,shift=0
 for(let i=0;i<8;i++){
  let seed=8293+i*911
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const teams=[0,1].map(s=>roles.map((pos,j)=>({name:s+'-'+j,pos,ca:120,p:12,f:13,energy:100})))
  const sim=create(teams,()=>roles,()=>0,()=>{},random,()=>plan,1,null,undefined,()=>i%2?'zone':'man')
  for(let k=0;k<9600;k++){
   if(k===4800)sim.secondHalf()
   sim.step()
   if(k%20)continue
   for(const p of sim.all)assert(Number.isFinite(p.x+p.z))
   if(i%2&&sim.owner&&Math.abs(sim.owner.z)>4){
    const block=sim.all.filter(p=>p.i>=0&&p.s!==sim.owner.s&&!p.off)
    shift+=block.reduce((a,p)=>a+p.z,0)/block.length*Math.sign(sim.owner.z);n++
   }
  }
  for(const team of sim.stats)for(const k in sum)sum[k]+=team[k]
 }
 console.log(plan,JSON.stringify(sum),'zoneShift',+(shift/n).toFixed(2))
}
