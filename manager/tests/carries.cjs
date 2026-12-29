// Compare two builds with the same fixtures. A carry ends on loss or release.
const fs=require('node:fs')
const engine=Function(fs.readFileSync(process.argv[2]||__dirname+'/../engine.js','utf8')+';return matchEngine')()
const n=+(process.argv[3]||32)
const totals={games:n,goals:0,shots:0,passes:0,runs:0,challenged:0,runShots:0,runGoals:0,deep:0,deepGoals:0}
for(let i=0;i<n;i++){
 let seed=44321+17*i
 const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const roles=['수비','수비','미드','미드','공격']
 const teams=[0,1].map(s=>roles.map((pos,j)=>({name:s+'-'+j,pos,ca:120,p:12,f:13,energy:100})))
 const sim=engine(teams,()=>roles,s=>(s+i)%4,()=>{},rng)
 let last,start,run,deep,near,oldFlight
 const shots=new Map()
 for(let k=0;k<9600;k++){
   if(k===4800){sim.secondHalf();last=null}
   const p=sim.owner
   if(p!==last){last=p;start=p&&p.d*p.x;run=deep=near=false}
   if(p&&p.i>=0&&start<0&&!sim.flight){
     const x=p.d*p.x
     if(!near)near=sim.all.some(q=>q.s!==p.s&&q.i>=0&&!q.off&&Math.hypot(q.x-p.x,q.z-p.z)<1.6)
     if(!run&&x-start>=10){run=true;totals.runs++;if(near)totals.challenged++}
     if(!deep&&x-start>=16){deep=true;totals.deep++}
   }
   const f=sim.flight
   if(f!==oldFlight&&f?.kind==='shot'){totals.shots++;if(run&&f.by===last){shots.set(f,deep);totals.runShots++}}
   oldFlight=f
   const before=sim.stats[0].goals+sim.stats[1].goals
   sim.step()
   const goals=sim.stats[0].goals+sim.stats[1].goals-before
   totals.goals+=goals
   if(goals&&shots.has(f)){totals.runGoals++;if(shots.get(f))totals.deepGoals++}
 }
 totals.passes+=sim.stats[0].passes+sim.stats[1].passes
}
console.log(totals)
