const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const season=read('season.js'),rivals=read('rivals.js'),cup=read('cup.js'),pre=read('preseason.js')
new vm.Script(season+"\n;\n"+read("afterparty.js"))
const cut=(str,a,b)=>str.slice(str.indexOf(a),str.indexOf(b,str.indexOf(a)+a.length))
const code=[rivals.split('/* Crests')[0],season.split('/* ---------- squads')[0],
cut(season,'function fixtures(','/* ---------- a new career'),
cut(season,'function openSeason(','// Every new game'),
cut(season,'function moveOn(','// The strongest five'),
cup.split('\n').find(l=>l.startsWith('const leagueOf=')),
cup.split('\n').find(l=>l.startsWith('function shootOut(')),cut(pre,'function preFoes(','function preDay('),
`({US,TIERS,CLUBS,initialDivisions,validDivisions,domesticReady,domesticIds,domesticClubs,fixtures,table,domesticStandingsOf,divisionTable,recordDomestic,playoffFor,leagueOf,openSeason,nextSeason,moveOn,endSeason,preFoes,seeded})`].join('\n')
const env={PLAYERS:[],ready:c=>{api.domesticReady(c);return c},freshSeason(){},halfYear(){},markYear(){},openCup(){},openPre(){},openDay(c){c.phase='event'},onWorld:()=>false,closeYear(){},closeSeason(){},cupNight(){},dateOf:()=>new Date(),tell(){},console}
const api=vm.runInNewContext(code,env),{US,TIERS,CLUBS,initialDivisions,validDivisions,domesticReady,fixtures,table,divisionTable,recordDomestic,playoffFor,leagueOf,openSeason,nextSeason,moveOn,seeded,preFoes}=api
const plain=o=>JSON.parse(JSON.stringify(o))
const all=[US,...CLUBS.flat().map(x=>x.id)].sort()
function verify(c){
  assert(validDivisions(c.divisions))
  assert.deepEqual(plain(c.divisions.flat().sort()),plain(all))
  assert.equal(c.divisions.findIndex(d=>d.includes(US)),c.league)
  assert.equal(c.roster.length,TIERS[c.league].size-1)
  assert.deepEqual(plain(c.roster.slice().sort()),plain(c.divisions[c.league].filter(id=>id!==US).sort()))
  assert.equal(c.days.length,(TIERS[c.league].size-1)*TIERS[c.league].legs)
  for(const day of c.days)assert.deepEqual(plain(day.flat().sort()),plain(c.divisions[c.league].slice().sort()))
  for(let i=0;i<3;i++)for(const id of c.divisions[i])assert.equal(leagueOf(c,id),i)
}
function make(league,id='sim'+league){
  const c={id,league,season:1,goals:{},titles:[],divisions:initialDivisions(league),news:[]}
  openSeason(c,seeded(id));verify(c);return c
}
function rank(c,place){
  const order=c.roster.slice();order.splice(place-1,0,US)
  const rating=id=>order.indexOf(id)
  c.results=c.days.map(day=>day.map(([h,a])=>[h,a,...(rating(h)<rating(a)?[4,1]:[1,4])]))
  c.round=c.days.length-1;c.phase='result';c.cupDay=null;c.last=null;c.po=null;c.goals={}
  assert.equal(table(c).findIndex(r=>r.id===US)+1,place)
}
function checkMovement(c,outcome){
  assert(validDivisions(outcome.next))
  assert.deepEqual(plain(outcome.next.flat().sort()),plain(all))
  const moves=outcome.moves,expected=[]
  for(let l=0;l<3;l++)for(const id of c.divisions[l]){const to=outcome.next.findIndex(d=>d.includes(id));if(to!==l)expected.push(id+':'+l+'>'+to)}
  assert.deepEqual(plain(moves.map(x=>x.id+':'+x.from+'>'+x.to).sort()),plain(expected.sort()))
  assert.equal(new Set(moves.map(x=>x.id)).size,moves.length)
  for(let i=0;i<2;i++){
    const low=outcome.tables[i],high=outcome.tables[i+1],po=outcome.playoffs[i]
    assert(outcome.next[i+1].includes(low[0].id),'lower champion must promote')
    assert(outcome.next[i].includes(high.at(-1).id),'upper last must relegate')
    assert.equal(po.low,low[1].id);assert.equal(po.high,high.at(-2).id)
    assert(outcome.next[i+1].includes(po.winner))
    assert(outcome.next[i].includes(po.winner===po.low?po.high:po.low))
  }
}
for(let league=0;league<3;league++){
 const n=TIERS[league].size
 for(let place=1;place<=n;place++)for(const won of [true,false]){
  const c=make(league,'rank-'+league+'-'+place+'-'+won)
  rank(c,place)
  const expectedPo=league<2&&place===2?'up':league>0&&place===n-1?'down':null
  const should=playoffFor(c);assert.equal(should?.direction||null,expectedPo)
  if(expectedPo){
    const adj=league+(expectedPo==='up'?1:-1),r=divisionTable(c,adj,true)
    assert.equal(should.id,expectedPo==='up'?r.at(-2).id:r[1].id)
  }
  moveOn(c)
  if(expectedPo){assert.equal(c.po.direction,expectedPo);assert.equal(c.po.id,should.id);c.po.won=won;c.last={po:true,score:won?[3,1]:[1,3]};moveOn(c)}
  assert.equal(c.phase,'end')
  const target=place===1&&league<2||expectedPo==='up'&&won?league+1:league>0&&place===n||expectedPo==='down'&&!won?league-1:league
  assert.equal(c.verdict.kind,target>league?'up':target<league?'down':place===1&&league===2?'champion':'stay')
  const o=recordDomestic(c);checkMovement(c,o);assert.equal(o.next.findIndex(d=>d.includes(US)),target)
  assert.deepEqual(plain(recordDomestic(c)),plain(o),'idempotent')
  nextSeason(c,seeded(c.id+'next'));assert.equal(c.league,target);verify(c)
  assert.deepEqual(plain(c.divisions),plain(o.next));assert.equal(c.lastMovement.season,1)
 }
}
const stay=make(0,'stays');rank(stay,3);const champ=table(stay)[0].id;moveOn(stay);nextSeason(stay,seeded('second'));assert(!stay.roster.includes(champ),'AI champion leaves even when user stays')
console.log('PASS: all league places, automatic exchange and both outcomes of attacking/defensive playoffs')
for(let i=0;i<3;i++){
 const c=make(i,'legacy'+i),old=plain(c.roster),days=plain(c.days)
 delete c.divisions;domesticReady(c);verify(c);assert.deepEqual(plain(c.roster),old);assert.deepEqual(plain(c.days),days)
 assert.equal(new Set(preFoes(c,seeded('pre')).map(f=>f.id)).size,3)
}
const legacy=make(0,'legacy-po');rank(legacy,2);legacy.po={id:CLUBS[1][6].id,won:true};legacy.verdict={kind:'up',place:2,po:{id:legacy.po.id,won:true}};legacy.phase='end';const oldOutcome=recordDomestic(legacy);checkMovement(legacy,oldOutcome);assert.equal(oldOutcome.playoffs[0].high,legacy.po.id)
console.log('PASS: existing save migration, original calendars, legacy playoff and preseason participants')
const c=make(0,'long-career'),leagueOne=divisionTable(c,1)
assert(leagueOne.every(r=>r.n===0))
for(let n=0;n<25;n++){
 const l=c.league,place=1+(n*7+3)%TIERS[l].size
 rank(c,place)
 for(let i=0;i<3;i++)assert.deepEqual(plain(divisionTable(c,i,true)),plain(divisionTable(JSON.parse(JSON.stringify(c)),i,true)))
 moveOn(c);if(c.phase!=='end'){c.po.won=n%2===0;c.last={po:true,score:c.po.won?[2,1]:[1,2]};moveOn(c)}
 const o=c.domesticOutcome;checkMovement(c,o);nextSeason(c,seeded('season'+n));verify(c);assert.equal(new Set(preFoes(c,seeded('pre'+n)).map(f=>f.id)).size,3)
}
console.log('PASS: 25 seasons, save/reload deterministic AI standings, complete 20-team pyramid, no duplicate or missing clubs')
