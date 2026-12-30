const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8')
const figure=read('figure.js'),tieCode=read('tie.js'),app=read('app.js'),world=read('world.js'),rivals=read('rivals.js'),season=read('season.js'),quick=read('quick.js')
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)}
const testKit=vm.runInNewContext([
  figure.split('function figures(')[0],
  rivals.split('const clubOf=')[0],
  world.split('const WORLD_IDS=')[0],
  season.split('\n').find(l=>l.startsWith('const ourTie=')),
  'const US="jalapeno", worldStars=c=>c.world?.past?.filter(p=>p.reach==="champion").length||0, chestName=c=>"sponsor",backName=c=>"back",crestSrc=id=>id+".svg"',
  tieCode.split('function dress(')[0],
  '({careerKits,HOME_KIT,AWAY_KIT,CAREER_AWAY_KIT,CLUBS,WORLD_CLUBS,CHAMP_KIT,kitClash})'
].join('\n'))
const {careerKits,HOME_KIT,AWAY_KIT,CAREER_AWAY_KIT,CLUBS,WORLD_CLUBS,CHAMP_KIT,kitClash}=testKit
assert.equal(AWAY_KIT.bib,'#e2334f','the casual bib is unchanged')
assert.equal(HOME_KIT.shirt,'#1c4a40')
assert.equal(CAREER_AWAY_KIT.shirt,'#f5f5f0')
assert.equal(CAREER_AWAY_KIT.accent,'#74263a')
assert.equal(CAREER_AWAY_KIT.shorts,'#1c4a40')
assert.equal(CAREER_AWAY_KIT.bib,undefined)
for(const club of CLUBS.flat()){
  const home=careerKits({round:0,days:[[['jalapeno',club.id]]]},club)
  const road=careerKits({round:0,days:[[[club.id,'jalapeno']]]},club)
  assert.equal(road[0].pattern,'awayClub',club.id+' away')
  assert.equal(road[1].shirt,club.kit,club.id+' home colours')
  assert.equal(home[0].pattern,'club',club.id+' home')
  assert(!kitClash(...home),club.id+' home clash')
  assert(!kitClash(...road),club.id+' away clash')
  assert.equal(road[0].word,'sponsor')
  assert.equal(road[0].back,'back')
  assert.equal(careerKits({cupDay:{home:false,id:club.id}},club)[0].pattern,'awayClub')
}
const white={id:'white',kit:'#ffffff',short:'White'}
const clash=careerKits({cupDay:{home:false,id:'white'}},white)
assert.equal(clash[0].pattern,'club','white opponent forces our dark home strip')
assert(!kitClash(...clash))
const champ=careerKits({world:{kit:true,past:[{reach:'champion'}]},cupDay:{world:true,home:true,id:WORLD_CLUBS[3].id}},WORLD_CLUBS[3])
assert.equal(champ[0].shirt,CHAMP_KIT.shirt);assert.equal(champ[0].star,1)
for(const club of WORLD_CLUBS){
  assert(!kitClash(...careerKits({cupDay:{world:true,home:true,id:club.id}},club)),club.id+' world clash')
}
assert.match(figure,/p==='awayClub'&&r==='shirtF'/,'front-only stripes')
assert.match(figure,/if\(road\)c.fillStyle=kit.accent;c.fillRect\(x,y\+15,w,3\)/,'two-colour sock bands')
assert.match(figure,/crest&&\(kit.pattern==='club'\|\|road\)/,'shorts crest')
console.log('PASS: all domestic home/away fixtures, cups, white clash, world kits, champion stars, casual bib')

// The actual substitution board renderer, run with a minimal DOM. Verify the preview changes names and
// condition/energy together while the live team still contains the old player. Cancel and actual swap are tested.
const mkEl=()=>({dataset:{},style:{setProperty(k,v){this[k]=v}},children:[],classList:{values:new Set(),toggle(k,v){v?this.values.add(k):this.values.delete(k)}},setAttribute(k,v){this[k]=v},querySelector(){return this},closest(){return true}})
const tokens=Array.from({length:5},()=>{const n=mkEl();n.children=Array.from({length:6},mkEl);return n})
const gk=mkEl(),board=mkEl(),bench=mkEl(),pick=mkEl(),els={board,bench,pick,brief:mkEl(),desk:mkEl(),tab0:mkEl(),tab1:mkEl(),panel:mkEl(),aiRow:mkEl(),ai:mkEl(),restCard:mkEl()}
board.querySelectorAll=s=>s==='.token'?[...tokens,gk]:s==='button i'?tokens.map(t=>t.children[0]):s==='button'?tokens:[]
board.querySelector=s=>s==='.token.gk'?gk:null
const benchBars=new Map()
const benchButtons=()=>Array.from((bench.innerHTML||'').matchAll(/<button[^>]*data-i="(\d+)"[^>]*>[\s\S]*?<\/button>/g),m=>[Number(m[1]),m[0]])
bench.querySelectorAll=s=>s==='u'?benchButtons().map(([i])=>{if(!benchBars.has(i)){const bar=mkEl();bar.parentElement={dataset:{i:String(i)}};benchBars.set(i,bar)}return benchBars.get(i)}):[]
const roles=['공격','미드','미드','미드','수비']
const teams=[0,1].map(s=>Array.from({length:9},(_,i)=>({id:s*100+i,name:'Player'+s+'-'+i,no:i+1,pos:roles[i%5],ca:100+i,cond:i%5,energy:i>=5?100:50+i,at:{}})))
const context={teams,TEAM:['홈','원정'],desk:0,picked:null,waiting:[],k:200,steps:200,TOTAL:9600,replay:null,half:false,quickTab:'',tie:null,aiCoral:false,vs:null,insider:false,draftPage:false,lastSwap:null,sim:{changing:false,elapsed:25,benched:()=>null},planOf:()=>({shape:0}),planNow:()=>({}),FORMATIONS:[{name:'1-3-1',roles}],SPOTS:{'1-3-1':[[50,10],[20,50],[50,50],[80,50],[50,80]]},STYLE:[],STYLES:[['균형']],styleOf:()=>0,CONDITIONS:[{name:'0',lift:0},{name:'1',lift:0},{name:'2',lift:0},{name:'3',lift:0},{name:'4',lift:0}],editable:()=>true,subsY:x=>x,sheetLevel:v=>String(v),keenTag:p=>'keen'+p.id,keenSay:()=>'',rating:()=>2,posTag:x=>x,arrow:()=>'',keeperDay:()=>0,orderPanel:()=>'',foeBrief:()=>'',legs:p=>p.energy,tokenColor:x=>String(x),energyColor:x=>String(x),$ : id=>els[id],slots:()=>roles,renderShout(){},renderEffect(){},renderNext(){},renderAdvice(){},renderThumb(){},drawCoach(){},drawQuick(){},drawRest(){},bondBoard(){},fitSubs(){},tired:()=>'',log(){},vsAsk:()=>false,giveCards(){},pows:[],powers:[false,false],ARROW:'',ATTRIBUTES:[],stars:()=>"★",hasMark:()=>false,moodName:()=>"보통",phone:{matches:true},running:false,resting:()=>false,suggest:()=>null,console}
vm.createContext(context)
vm.runInContext([
 between(app,'const queuedAt=','function drawCoach('),
 between(app,'function choose(','// Three a side'),
 between(app,'function renderDesk(','function tired('),
 between(app,'function energy(','function render('),
 between(quick,'const QUICK=','const QUICK_NAME='),
 between(quick,'const quickLeg=','// Rebuilt only'),
 'function render(){renderDesk()}'
].join('\n'),context)
const run=s=>vm.runInContext(s,context)
const benchButton=i=>benchButtons().find(([j])=>i===j)?.[1]||''
const benchName=i=>benchButton(i).match(/<b>([^<]+)/)?.[1]
const visibleNames=()=>[...tokens.map(t=>t.children[1].textContent),...benchButtons().map(([i])=>benchName(i))]
const assertRoster=()=>assert.deepEqual(visibleNames().sort(),teams[0].map(p=>p.name).sort(),'everyone appears once on projected pitch or bench')
const quickCards=()=>run('quickTab="subs";quickHtml()')
const quickButton=(html,i)=>Array.from(html.matchAll(/<button[^>]*data-qman="(\d+)"[^>]*>[\s\S]*?<\/button>/g)).find(m=>Number(m[1])===i)?.[0]||''
const quickName=(html,i)=>quickButton(html,i).match(/<b>([^<]+)/)?.[1]
run('render()')
const old=teams[0][0],old2=teams[0][1],inn=teams[0][5],inn2=teams[0][6],alt=teams[0][7]
assert.equal(tokens[0].children[1].textContent,old.name)
run('queueSub(0,teams[0][0],teams[0][5]);queueSub(0,teams[0][1],teams[0][6])')
assert.equal(teams[0][0],old)
assert.equal(teams[0][1],old2)
assert.equal(tokens[0].children[1].textContent,inn.name)
assert.equal(tokens[0].children[0].textContent,inn.no)
assert.equal(tokens[0].children[2].innerHTML,'투입 대기')
assert.equal(tokens[0].children[3].dataset.cond,inn.cond)
assert.equal(tokens[0].children[4].innerHTML,String(inn.ca))
assert.equal(tokens[0].children[5].innerHTML,'')
assert.equal(tokens[0].children[0].style['--e'],'100%')
assert.equal(tokens[1].children[1].textContent,inn2.name)
assert.equal(benchName(5),old.name)
assert.equal(benchName(6),old2.name)
assert.match(benchButton(5),/교체 아웃 대기/)
assert.match(benchButton(5),/aria-disabled="true"/)
assert.equal(benchBars.get(5).style['--e'],'50%')
assert.equal(benchBars.get(6).style['--e'],'51%')
assertRoster()
let q=quickCards();assert.equal(quickName(q,0),inn.name);assert.equal(quickName(q,5),old.name);assert.match(quickButton(q,5),/아웃 대기/);assert.match(quickButton(q,5),/aria-disabled="true"/);assert.equal(quickName(q,1),inn2.name);assert.equal(quickName(q,6),old2.name)
run('quickTab="";choose(5)');assert.equal(context.picked,null,'cannot select outgoing player before actual substitution')
assert.match(pick.innerHTML,new RegExp(old.name+' → '+inn.name))
run('choose(0);choose(7)')
assert.equal(tokens[0].children[1].textContent,alt.name)
assert.equal(benchName(5),inn.name)
assert.equal(benchName(7),old.name)
assertRoster()
run('recall(0)')
assert.equal(tokens[0].children[1].textContent,old.name)
assert.equal(tokens[1].children[1].textContent,old2.name)
assert.equal(tokens[0].children[0].style['--e'],'50%')
assert.equal(benchName(5),inn.name)
assert.equal(benchName(6),inn2.name)
assert.equal(benchBars.get(5).style['--e'],'100%')
assertRoster()
run('queueSub(0,teams[0][0],teams[0][5]);trade(waiting[0]);render()')
assert.equal(teams[0][0],inn)
assert.equal(teams[0][5],old)
assert.equal(benchName(5),old.name)
assert.doesNotMatch(benchButton(5),/aria-disabled="true"|교체 아웃 대기/)
assertRoster()
run('choose(5)');assert.equal(context.picked,5,'outgoing player is selectable again when actually on the bench');run('choose(5)')
assert.equal(tokens[0].children[1].textContent,inn.name)
assert(!tokens[0].classList.values.has('leaving'))
assert.notEqual(tokens[0].children[2].innerHTML,'투입 대기')
assert.match(app,/if\(k!==clock2\.over\(\)&&waiting\.length&&sim\.ballOut&&!sim\.changing\)bringOn\(\)/)
console.log('PASS: pitch and bench reciprocal previews, no duplicates, energy, landscape quick panel, candidate replacement, cancel, actual trade and re-entry')
