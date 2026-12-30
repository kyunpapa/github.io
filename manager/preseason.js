/* 연습경기: three friendlies before the league starts, so that nobody walks into the first round cold. They stand on a day of their own (c.cupDay with `pre`), like a cup night: no points, no goals in the books, no suspensions, no money to speak of. What stays is what they are for: match sharpness, knowing the plan, and legs that have run. */
const PRE={n:3,at:[7,4,2],hurt:.35}
// Nobody talks of points or places when there are none to be had.
const PRE_HUSH=/승점|순위|리그|라운드|승격|강등|꼴찌|선두/
const onPre=c=>!!c?.cupDay?.pre
// First somebody we should beat, then somebody like us, last somebody from higher up.
function preFoes(c,r=Math.random){
  const own=domesticClubs(c,c.league).sort((a,b)=>a.level-b.level),up=c.league<2?domesticClubs(c,c.league+1):null,weak=c.league?domesticClubs(c,c.league-1).sort((a,b)=>a.level-b.level)[0]:own[0]
  const strong=up?[...up].sort((a,b)=>a.level-b.level)[(up.length>>1)+Math.floor(r()*2)]:own.at(-1),candidates=own.filter(x=>x!==weak&&x!==strong),suitable=candidates.filter(x=>x.level<=strong.level),rest=suitable.length?suitable:candidates,like=rest[Math.max(0,Math.floor(rest.length/2)-(r()<.5?1:0))]
  const home=r()<.5;return [weak,like,strong].map((x,i)=>({id:x.id,home:i%2?!home:home}))
}
function preDay(c,n){const f=c.pre.foes[n];return {pre:true,n,stage:n-PRE.n,id:f.id,home:f.home,grade:c.league}}
function openPre(c,r=Math.random){c.pre=null;if(!PRE.n)return;c.pre={s:c.season,foes:preFoes(c,r),res:[]};c.cupDay=preDay(c,0)}
// The next one, or the league. What was said about the last friendly ends with it.
function preOn(c,r=Math.random){const n=c.cupDay.n+1;c.last=null;c.cupDay=n<PRE.n?preDay(c,n):null;openDay(c,r)}
function preSkip(c,r=Math.random){if(!onPre(c)||c.phase==='result')return;c.pre.cut=c.cupDay.n;c.cupDay=null;c.last=null;openDay(c,r)}
const preName=n=>'연습경기 '+(n+1)+'차전'
// How ready they are: the plan, and the sharpness of the eight who play most.
function preForm(c){const v=MEMBERS.map(p=>sharpOf(c,p.name)).sort((a,b)=>b-a).slice(0,8);return {know:c.know[c.plan.style],sharp:Math.round(v.reduce((a,b)=>a+b,0)/v.length)}}
// After the whistle: drinks are paid, people talk, and that is all.
function settlePre(c){
  const l=c.last,g=l.score,w=g[0]>g[1],d=g[0]===g[1],was=c.money;l.fans=crowdOf(c);l.result=w?'w':d?'d':'l';l.trust=0
  const rows=[spend(c,'음료와 간식',3)];c.bills=[{s:c.season,r:roundNo(c),vs:l.vs,rows,net:Math.round((c.money-was)*10)/10},...c.bills].slice(0,6);l.net=c.bills[0].net
  c.hype=limit(c.hype+(w?2:d?.5:-1),0,100);c.pre?.res.push([...g])
}
/* ---------- on the page ---------- */
function preNote(c){
  if(!onPre(c))return '';const f=preForm(c),bar=(t,v)=>'<li><span>'+t+'</span><i style="--v:'+v+'%"></i><b>'+v+'%</b></li>'
  return '<section class="cardbox preNote"><p>승패는 순위와 개인 기록에 남지 않습니다. 개막 전에 몸과 전술을 맞추는 경기입니다.</p><ul>'+bar('전술 이해도',f.know)+bar('주전 경기 감각',f.sharp)+'</ul>'+(c.phase==='result'?'':'<button class="quiet" id="preSkip">남은 연습경기 건너뛰기</button>')+'</section>'
}
function wirePre(box,c,draw){const b=box.querySelector('#preSkip');if(b)b.onclick=async()=>{if(await askFirst({title:'바로 개막할까요?',text:'남은 연습경기를 하지 않고 1라운드로 갑니다. 경기 감각과 전술 이해도는 지금 그대로입니다.',yes:'개막하기'})&&career===c&&onPre(c)&&c.phase!=='result'){leaveTie();preSkip(c);saveCareer(c);draw()}}}
function preRows(c){
  if(!c.pre||c.pre.s!==c.season)return ''
  return c.pre.foes.map((f,i)=>{const r=c.pre.res[i],w=r&&(r[0]>r[1]?['승','good']:r[0]<r[1]?['패','bad']:['무','']),on=onPre(c)&&c.cupDay.n===i&&!r,cut=!r&&c.pre.cut!==undefined&&i>=c.pre.cut,d=dateOf({...c,po:null,cupDay:null},i-PRE.n)
    return '<li class="preLine'+(on?' now':'')+'"'+(on?' aria-current="date"':'')+'><time>'+(d.getMonth()+1)+'.'+d.getDate()+'</time>'+crest(f.id)+'<div><a href="#club-'+f.id+'">'+clubName(f.id)+'</a><small>'+preName(i)+', '+(f.home?'홈':'원정')+'</small></div><strong class="'+(w?w[1]:'')+'">'+(r?w[0]+' '+r.join(':'):cut?'취소':'')+'</strong></li>'}).join('')
}
