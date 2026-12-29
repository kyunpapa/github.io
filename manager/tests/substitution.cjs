const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return matchEngine')()
const roles=['수비','수비','미드','미드','공격']
const totals={kickin:0,corner:0,goalout:0,liveRejected:0,foulRejected:0,goalRejected:0,clap:0,entered:0}
const modes={'킥인':'kickin','코너킥':'corner','골키퍼 재개':'goalout'}
for(let trial=0;trial<48;trial++){
  let seed=123145+trial*9821
  const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const teams=[0,1].map(s=>Array.from({length:9},(_,i)=>({id:s*100+i,name:s+'-'+i,pos:roles[i%5],ca:120,p:12,f:13,energy:100})))
  const sim=engine(teams,()=>roles,s=>(s+trial)%4,()=>{},rng)
  assert.equal(sim.rollingSubstitute,undefined,'live substitution entry point must not be available')
  {
    const side=trial%2,target=Object.keys(modes)[trial%3]
    // Drive an actual free ball across the selected boundary, rather than relying on a rare random corner.
    const owner=sim.owner,mate=sim.all.find(q=>q.s===owner.s&&q.i>=0&&q!==owner)
    sim.pass(owner,mate)
    for(let n=0;n<150&&sim.flight?.wind;n++)sim.step()
    assert.ok(sim.flight&&!sim.flight.wind)
    const entry={s:side,i:0,inn:teams[side][5],swap(){assert.fail('live swap')}}
    assert.equal(sim.substitute([entry]),false);totals.liveRejected++
    const f=sim.flight,d=f.by.d
    Object.assign(f,{kind:'loose',vx:target==='킥인'?0:target==='코너킥'?-d*12:d*12,vz:target==='킥인'?12:0,loft:0})
    Object.assign(sim.ball,{x:target==='킥인'?0:target==='코너킥'?-d*19.99:d*19.99,z:target==='킥인'?9.99:5})
    sim.step()
    assert.equal(sim.mode,target);assert.ok(sim.ballOut)
    let accepted=false,done=false,exchanges=0,start,p,out,inn,sawClap=false
    for(let step=0;step<30000;step++){
      if(!accepted){
        const candidates=sim.all.filter(q=>q.s===side&&q.i>=0&&!q.off)
        for(const q of candidates){
          const i=q.i,j=5,old=teams[side][i],incoming=teams[side][j]
          const entry={s:side,i,inn:incoming,swap(){
            assert.equal(teams[side][i],old)
            assert.ok(sim.subs[0].ghost.z>=9.9,'outgoing must have crossed line before registration')
            assert.ok(sim.ballOut,'identity must change during the out-of-bounds restart')
            ;[teams[side][i],teams[side][j]]=[teams[side][j],teams[side][i]]
            exchanges++
          }}
          if(!sim.ballOut){
            assert.equal(sim.substitute([entry]),false,'no changes during live play, goals or fouls')
            assert.equal(teams[side][i],old)
            const kind=sim.whistle?'foulRejected':sim.party||sim.hurry||sim.mode==='GOAL'?'goalRejected':'liveRejected'
            totals[kind]++
          }else if(sim.mode===target&&sim.substitute([entry])){
            assert.equal(exchanges,0,'request must not swap immediately')
            accepted=true;start=sim.elapsed;p=q;out=old;inn=incoming;totals[modes[target]]++;break
          }
        }
      }
      sim.step()
      if(accepted){
        const v=sim.subs?.[0]
        if(v?.stage==='clap'){sawClap=true;assert.equal(p.info,out);assert.ok(v.ghost.z>=10,'incoming waits off pitch')}
        if(v?.stage==='off'){assert.equal(p.info,out);assert.equal(exchanges,0)}
        if(exchanges){assert.equal(p.info,inn);assert.equal(exchanges,1)}
        if(sim.changing){assert.ok(sim.ballOut,'restart stays stopped during animation');assert.equal(sim.owner,null)}
        if(!sim.changing&&exchanges===1){assert.ok(sawClap);assert.equal(p.changing||false,false);assert.ok(p.z<9.8);done=true;break}
        assert.ok(sim.elapsed-start<20,'exchange must complete')
      }
    }
    assert.ok(accepted&&done,'substitution must complete: '+trial+'/'+target)
    totals.clap++;totals.entered++
    // Continue into play and ensure the restart still works after the change.
    for(let n=0;n<600&&sim.ballOut;n++)sim.step()
    assert.equal(sim.ballOut,false,'play must resume after the exchange')
  }
}
// A natural match exercises live play, goal celebrations and foul restarts without a boundary crossing.
{
  let seed=89233
  const rng=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const teams=[0,1].map(s=>Array.from({length:9},(_,i)=>({id:s*100+i,name:s+'-'+i,pos:roles[i%5],ca:120,p:12,f:13,energy:100})))
  const sim=engine(teams,()=>roles,s=>s,()=>{},rng)
  const entry={s:0,i:0,inn:teams[0][5],swap(){assert.fail('invalid swap')}}
  for(let n=0;n<40000;n++){
    if(!sim.ballOut){
      assert.equal(sim.substitute([entry]),false)
      const kind=sim.whistle?'foulRejected':sim.party||sim.hurry||sim.mode==='GOAL'?'goalRejected':'liveRejected'
      totals[kind]++
    }
    sim.step()
    if(totals.goalRejected&&totals.foulRejected&&totals.liveRejected>100)break
  }
}
assert.ok(totals.liveRejected>0&&totals.foulRejected>0&&totals.goalRejected>0)
assert.equal(totals.entered,48)
// Verify the actual match tick, not only the engine's defensive guard.
const app=fs.readFileSync(__dirname+'/../app.js','utf8')
assert.match(app,/if\(k!==clock2\.over\(\)&&waiting\.length&&sim\.ballOut&&!sim\.changing\)bringOn\(\)/)
assert.doesNotMatch(app,/rollingSubs\(|rollingSubstitute\(/)
console.log(totals)
