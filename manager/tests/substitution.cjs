const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return matchEngine')()
const roles=['수비','수비','미드','미드','공격']
const totals={rolling:0,stopped:0,clap:0,entered:0}
for(let trial=0;trial<12;trial++){
  let seed=123145+trial*9821
  const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const teams=[0,1].map(s=>Array.from({length:9},(_,i)=>({id:s*100+i,name:s+'-'+i,pos:roles[i%5],ca:120,p:12,f:13,energy:100})))
  const sim=engine(teams,()=>roles,s=>(s+trial)%4,()=>{},rng)
  for(let round=0;round<4;round++){
    const side=round%2,rolling=round<2
    let accepted=false,done=false,exchanges=0,start,p,out,inn,sawClap=false
    for(let step=0;step<14000;step++){
      if(!accepted){
        const candidates=sim.all.filter(q=>q.s===side&&q.i>=0&&!q.off&&q!==sim.owner&&q!==sim.flight?.by&&q!==sim.flight?.to)
        for(const q of candidates){
          const i=q.i,j=5+round,old=teams[side][i],incoming=teams[side][j]
          const entry={s:side,i,inn:incoming,swap(){
            assert.equal(teams[side][i],old)
            assert.ok(sim.subs[0].ghost.z>=9.9,'outgoing must have crossed line before registration')
            ;[teams[side][i],teams[side][j]]=[teams[side][j],teams[side][i]]
            exchanges++
          }}
          if(rolling?sim.rollingSubstitute(entry):(sim.touch&&sim.substitute([entry]))){accepted=true;start=sim.elapsed;p=q;out=old;inn=incoming;break}
        }
      }
      sim.step()
      if(accepted){
        const v=sim.subs?.[0]
        if(v?.stage==='clap'){sawClap=true;assert.equal(p.info,out);assert.ok(v.ghost.z>=10,'incoming waits off pitch')}
        if(v?.stage==='off'){assert.equal(p.info,out);assert.equal(exchanges,0);if(rolling)assert.notEqual(sim.owner,p)}
        if(exchanges){assert.equal(p.info,inn);assert.equal(exchanges,1)}
        if(!sim.changing&&exchanges===1){assert.ok(sawClap);assert.equal(p.changing||false,false);assert.ok(p.z<9.8);done=true;break}
        assert.ok(sim.elapsed-start<20,'exchange must complete')
      }
    }
    assert.ok(accepted&&done,'substitution must complete: '+trial+'/'+round)
    totals[rolling?'rolling':'stopped']++;totals.clap++;totals.entered++
  }
}
console.log(totals)
