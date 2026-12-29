// Run with: node manager/tests/keeper.cjs [game count]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const engine = Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return matchEngine')()
const games = Number(process.argv[2] || 16)
const counts = {games, claims:0, releases:0, immediateLoss:0, interceptions:0, shots:0, goals:0, catches:0, parries:0, rolls:0, throws:0}
for(let game=0;game<games;game++){
  let seed=1234567+77*game
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const roles=['수비','수비','미드','미드','공격']
  const teams=[0,1].map(()=>roles.map((pos,i)=>({name:'P'+i,pos,f:12,p:11,ca:110,energy:100})))
  const sim=engine(teams,()=>roles,s=>s?game%4:Math.floor(game/4)%4,()=>{},random)
  let release=null,held=0
  for(let frame=0;frame<9600;frame++){
    if(frame===4800){sim.secondHalf();release=null;held=0}
    const before=sim.owner,hadBallInHands=before?.hands
    sim.step()
    const after=sim.owner
    if(after?.i===-1&&after.hands){
      if(after!==before)counts.claims++
      assert.equal(sim.mode,'GK 확보')
      // Goal kicks allow a seven-second retreat and an outlet check until eight seconds.
      assert.ok(++held<=(sim.restartingKeeper?332:110),'Keeper failed to distribute')
      assert.equal(sim.ball.y,1.27)
      assert.ok(Math.hypot(sim.ball.x-after.x,sim.ball.z-after.z)<.6)
    }
    if(before?.i===-1&&hadBallInHands&&before!==after){
      assert.equal(after,null,'An opponent stripped the ball from the keeper')
      assert.ok(held>=40)
      held=0
      assert.ok(['GK 짧은 배급','GK 롱 스로'].includes(sim.mode))
      counts[sim.mode==='GK 짧은 배급'?'rolls':'throws']++
      counts.releases++
      release={frame,s:before.s}
    }
    if(after&&release){
      if(after.s!==release.s){
        counts.interceptions++
        if(frame-release.frame<=8)counts.immediateLoss++
      }
      release=null
    }
  }
  for(const stats of sim.stats){
    assert.equal(stats.saves,stats.catches+stats.parries)
    for(const k of ['shots','goals','catches','parries'])counts[k]+=stats[k]
  }
}
console.log(counts)
assert.equal(counts.immediateLoss,0)
for(const key of ['catches','parries','rolls','throws'])assert.ok(counts[key]>0,key)
