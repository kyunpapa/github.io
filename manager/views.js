// Squad list and player pages.
// Exact numbers are for the manager of the real club alone. Five taps on the FM27 mark of the first screen show or hide them on this device.
let insider=(()=>{try{return localStorage.getItem('jfc-insider')==='1'}catch{return false}})()
function setInsider(on){insider=on;try{on?localStorage.setItem('jfc-insider','1'):localStorage.removeItem('jfc-insider')}catch{}}
// Half stars, five stars at most. Each step is the least ability that earns it. One yardstick for everybody, from the neighbourhood to the world:
// five stars are for the aces of the world championship (their best men stand between 157 and 173).
const STAR_STEPS=[0,80,90,99,108,118,128,138,147,157],rating=ca=>STAR_STEPS.filter(v=>Math.round(ca)>=v).length/2
const stars=ca=>'<span class="stars" role="img" aria-label="별 5개 중 '+rating(ca)+'개" style="--n:'+rating(ca)+'"></span>'
// A change since the start: up in green, down in coral.
const delta=(v,tag='small')=>v?'<'+tag+' class="'+(v>0?'good':'bad')+'">'+(insider?(v>0?'+':'−')+Math.abs(v):'<i class="ic '+(v>0?'up':'down')+'" role="img" aria-label="'+(v>0?'늘었음':'떨어졌음')+'"></i>')+'</'+tag+'>':''
// On the match page: numbers for the manager of the real club and for as long as this is his private draft, stars for everybody else.
const draftPage=/claude/.test(location.hostname+document.referrer+[...(location.ancestorOrigins||[])].join())
const sheetLevel=ca=>insider||draftPage?String(Math.round(ca)):'★'+rating(ca)
const level=ca=>insider?'<b>'+Math.round(ca)+'</b>':stars(ca)
// Potential is a range: the sure part in gold, the hoped-for part paler.
const potStars=(lo,hi)=>'<span class="pot" role="img" aria-label="포텐셜 별 '+rating(lo)+'개에서 '+rating(hi)+'개"><i class="stars" style="--n:'+rating(hi)+'"></i><i class="stars" style="--n:'+rating(lo)+'"></i></span>'
const habitChips=p=>p.habits?.length?'<ul class="habits">'+p.habits.map(k=>'<li><b>'+HABITS[k][0]+'</b><small>'+HABITS[k][1]+'</small></li>').join('')+'</ul>':'<p class="hint">아직 정하지 않았습니다.</p>'
const grade=v=>v===null?'lo':v>=15?'hi':v>=12?'up':v<=8?'lo':''
const cell=(p,key)=>{const s=shown(p,key);return '<span class="v '+(s.masked?'lo':grade(s.value))+'">'+s.text+'</span>'}
const formText=p=>p.form===null||!p.n?['–','','최근 네 경기일 출전 없음']:p.form>.045?['상승','up1','시즌 평균보다 공격포인트가 많음']:p.form<-.045?['하락','dn1','시즌 평균보다 공격포인트가 적음']:['유지','','시즌 평균과 비슷함']
let sortKey='name',sortDir=1,posFilter='전체',query='',selected=0
const COLS=[
  ['name','선수',p=>+p.no],['ca','능력',p=>p.ca],['pos','포지션',p=>p.pos,p=>posTag(p.pos)],['role','추천 역할',p=>p.role],
  ...['fin','pas','dri','tck','vis','twk','sta'].map(key=>[key,NAME_OF[key],p=>p.at?.[key]??0,p=>cell(p,key)]),
  ['n','경기',p=>p.n],['g','골',p=>p.g],['a','도움',p=>p.a],['win','승률',p=>p.n?p.w/p.n:-1,p=>p.n?pct(p.w/p.n):'–'],['form','최근 폼',p=>p.form??-9,p=>{const [t,c]=formText(p);return '<span class="'+c+'">'+t+'</span>'}]]
const colsNow=()=>insider?COLS:COLS.filter(c=>!(c[0] in NAME_OF))
function squadPage(){
  $('squad').innerHTML='<div class="head"><h1>선수단</h1><div class="seg" role="group" aria-label="포지션">'+['전체','공격','미드','수비'].map(x=>'<button data-pos="'+x+'" aria-pressed="'+(x===posFilter)+'">'+x+'</button>').join('')+'</div><input type="search" id="query" placeholder="이름 검색" aria-label="이름 검색"></div><div class="scroll"><table><thead></thead><tbody></tbody></table></div><p class="note">능력은 감독의 평가와 2026년 기록으로 매겼습니다. 별 다섯 개가 최고입니다. 기준일 '+RECORD_DATE+'</p>'
  $('query').value=query;$('query').oninput=e=>{query=e.target.value.trim();squadRows()}
  $('squad').querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{posFilter=b.dataset.pos;$('squad').querySelectorAll('[data-pos]').forEach(x=>x.setAttribute('aria-pressed',x===b));squadRows()})
  squadRows()
}
function squadRows(){
  const table=$('squad').querySelector('table'),get=COLS.find(c=>c[0]===sortKey)[2]
  table.tHead.innerHTML='<tr>'+colsNow().map(([key,title])=>'<th'+(key==='name'?' class="name"':'')+(key===sortKey?' aria-sort="'+(sortDir<0?'descending':'ascending')+'"':'')+'><button data-sort="'+key+'">'+title+(key===sortKey?'<i class="ic '+(sortDir<0?'down':'up')+'"></i>':'')+'</button></th>').join('')+'</tr>'
  table.tHead.querySelectorAll('button').forEach(b=>b.onclick=()=>{const key=b.dataset.sort;sortDir=key===sortKey?-sortDir:['name','pos','role'].includes(key)?1:-1;sortKey=key;squadRows();table.tHead.querySelector('[data-sort="'+key+'"]').focus()})
  const list=P.filter(p=>(posFilter==='전체'||p.pos===posFilter)&&p.name.includes(query)).sort((a,b)=>b.on-a.on||sortDir*(typeof get(a)==='string'?get(a).localeCompare(get(b),'ko'):get(a)-get(b))||b.ca-a.ca)
  table.tBodies[0].innerHTML=list.map(p=>'<tr data-id="'+p.id+'">'+colsNow().map(([key,,value,draw])=>key==='name'?'<td class="name"><a href="#player-'+p.id+'"><i>'+p.no+'</i>'+p.name+'</a></td>':'<td>'+(draw?draw(p):key==='ca'?(p.on?level(p.ca):'–'):value(p))+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+COLS.length+'">이름이 일치하는 선수가 없습니다.</td></tr>'
  table.tBodies[0].onclick=e=>{const r=e.target.closest('[data-id]');if(r&&!e.target.closest('a'))location.hash='player-'+r.dataset.id}
}
// Five sides, no figures: the shape says what kind of player he is. `was` draws a dashed line for how he began.
function pentagon(at,was){
  const of=(a,keys)=>keys.reduce((s,k)=>s+(a[k]??11),0)/keys.length,axes=AREAS.map(([name,keys])=>({name,v:of(at,keys),w:was?of(was,keys):0})),best=Math.max(...axes.map(a=>a.v))
  const R=104,point=(i,r)=>{const a=i*Math.PI*2/5-Math.PI/2;return [170+Math.cos(a)*r,134+Math.sin(a)*r]},line=f=>axes.map((a,i)=>point(i,f(a)).map(x=>x.toFixed(1)).join()).join(' '),size=v=>R*Math.max(.1,Math.min(1,(v-5)/13))
  return '<svg class="pentagon" viewBox="0 0 340 262" role="img" aria-label="능력 분포. '+axes.filter(a=>a.v===best).map(a=>a.name).join(', ')+' 쪽이 가장 좋습니다">'
    +[1,.75,.5,.25].map(f=>'<polygon class="ring" points="'+line(()=>R*f)+'"/>').join('')+axes.map((_,i)=>'<line class="ring" x1="170" y1="134" x2="'+point(i,R)[0].toFixed(1)+'" y2="'+point(i,R)[1].toFixed(1)+'"/>').join('')
    +'<polygon class="shape" points="'+line(a=>size(a.v))+'"/>'+(was&&axes.some(a=>Math.abs(a.v-a.w)>.2)?'<polygon class="was" points="'+line(a=>size(a.w))+'"/>':'')
    +axes.map((a,i)=>{const [x,y]=point(i,size(a.v));return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4"/>'}).join('')
    +axes.map((a,i)=>{const [x,y]=point(i,R+16);return '<text x="'+x.toFixed(0)+'" y="'+(y+(i?6:2)).toFixed(0)+'" text-anchor="'+(i===0?'middle':i<3?'start':'end')+'"'+(a.v===best?' class="top"':'')+'>'+a.name+'</text>'}).join('')+'</svg>'
}
const strongest=(at,n=3)=>ATTRIBUTES.filter(a=>a[0] in at).sort((a,b)=>at[b[0]]-at[a[0]]).slice(0,n).map(a=>a[1]).join(', ')
function report(p){
  const known=ATTRIBUTES.filter(([key])=>key in p.at).map(a=>[a[1],p.at[a[0]]]).sort((a,b)=>b[1]-a[1])
  const good=known.slice(0,4)
  const list=(title,items,none)=>'<h2>'+title+'</h2><ul class="report">'+(items.length?items.map(x=>'<li>'+x[0]+(insider?' '+x[1]:'')+'</li>').join(''):'<li>'+none+'</li>')+'</ul>'
  return list('강점',good,'')+(!p.footL&&!p.footR?'':'<p class="note" style="margin:0">왼발 '+p.footL+', 오른발 '+p.footR+' (5점 만점, 본인 입력)</p>')
}
function playerPage(id){
  selected=id
  const p=P[id],group=name=>'<div><h2>'+name+'</h2>'+ATTRIBUTES.filter(a=>a[2]===name).map(([key,title,,why])=>'<div class="attr"><span>'+title+'<small>'+(p.at&&!(key in p.at)?'아직 모름, 평균으로 계산':p.told?'감독 평가':why)+'</small></span>'+cell(p,key)+'</div>').join('')+'</div>'
  const row=(a,b)=>'<div class="attr"><span>'+a+'</span><b>'+b+'</b></div>',[form,,formWhy]=formText(p)
  $('player').innerHTML='<div class="pager"><a class="back" href="#squad" data-back><span>선수단</span></a><span class="gap"></span><button class="quiet" data-go="player-'+(id+28)%29+'" aria-label="이전 선수"><i class="ic back"></i>이전</button><button class="quiet" data-go="player-'+(id+1)%29+'" aria-label="다음 선수">다음<i class="ic next"></i></button></div>'+
  '<section class="card">'+photo(p)+'<div><h1>'+p.name+'<span>'+p.no+'</span></h1>'+(nick(p)?'<p class="nick">'+nick(p)+'<small>'+nameTags[p.name].why+'</small></p>':'')+'<p>'+posTag(p.pos)+p.role+'</p>'+(p.on?stars(p.ca):'')+'</div>'+
  (p.on&&insider?'<dl><div><dt>현재 능력(CA)</dt><dd>'+p.ca+'<small> / 200</small></dd></div></dl>':'')+'</section>'+
  '<div class="photo"><button class="quiet" id="changePhoto">사진 바꾸기</button><button class="quiet" id="resetPhoto">기본 사진으로</button><small id="photoNote">'+photoNote(p)+'</small><input type="file" id="upload" accept="image/png,image/jpeg,image/webp" aria-label="선수 사진" hidden></div>'+
  (p.on?(insider?'<section class="cols">'+group('기술')+group('정신')+group('신체')+'</section>':'')+'<section class="pair"><div><h2>능력 분포</h2>'+pentagon(p.at)+'</div><div>'+report(p)+'<h2>선호하는 플레이</h2>'+habitChips(p)+'<h2>역할 적합도</h2>'+p.roles.map(r=>'<div class="role"><span>'+r.name+'</span>'+(insider?'<b>'+r.score.toFixed(1)+'</b>':'')+'<i style="--w:'+r.score*5+'%"></i></div>').join('')+'</div><div><h2>2026 시즌 기록</h2>'+(!p.n?'<p class="note">아직 풋살 경기 기록이 없습니다.</p></div></section>':'<div class="rows">'+
    row('경기',p.n)+row('골',p.g)+row('도움',p.a)+row('경기당 공격포인트',((p.g+p.a)/p.n).toFixed(2))+row('승·무·패',p.w+'·'+p.d+'·'+p.l)+row('승률',pct(p.w/p.n))+row('출전 경기 평균 실점',(p.ga/p.n).toFixed(2))+row('공격포인트를 올린 날',p.scoring+'일')+row('MOM',p.mom+'회')+row('최근 폼',form)+'</div><p class="note">'+formWhy+'. 기준일 '+RECORD_DATE+'</p></div></section>')
  :'<p class="note">'+(RESTING.includes(p.name)?'장기 휴면 회원입니다. 다시 나오면 바로 뛸 수 있게 자리는 비워 두었습니다.':'아직 풋살 경기 기록이 없어 능력치를 매기지 않았습니다.')+'</p>')
  $('player').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>swapTo(b.dataset.go))
  $('changePhoto').onclick=()=>$('upload').click()
  $('upload').onchange=e=>savePhoto(e.target.files[0],id)
  $('resetPhoto').onclick=()=>{for(const key of photoKeys(p))try{localStorage.removeItem(key)}catch{};temporary.set(id,null);playerPage(id)}
}
/* Photos stay in this browser. */
const temporary=new Map(),photoKeys=p=>[p.name,OLD_NAMES[p.name]].filter(Boolean).map(n=>'jfc-photo-'+n)
function savedPhoto(p){
  if(temporary.has(p.id))return temporary.get(p.id)
  for(const key of photoKeys(p))try{const v=localStorage.getItem(key);if(v&&/^data:image\//.test(v))return v}catch{}
  return null
}
const photoNote=p=>savedPhoto(p)?'이 브라우저에만 저장된 사진입니다.':'AI로 만든 가상 사진입니다.'
function photo(p){
  if(p.merc)return mercFace(mercOf(p.merc))
  const own=savedPhoto(p),x=[130,360,582,802,1028][p.id%5],y=[145,370,597,817,1033,1250][Math.floor(p.id/5)]
  return '<div class="face" role="img" aria-label="'+p.name+' 사진" style="background-image:url('+(own||'faces.png?v=13')+');'+(own?'background-size:cover;background-position:center':'background-size:584.18% auto;background-position:'+100*(x-98)/949+'% '+100*(y-98)/1178+'%')+'"></div>'
}
async function savePhoto(file,id){
  if(!file)return
  try{
    const image=await createImageBitmap(file),s=Math.min(image.width,image.height),c=document.createElement('canvas');c.width=c.height=320
    c.getContext('2d').drawImage(image,(image.width-s)/2,(image.height-s)/2,s,s,0,0,320,320);image.close()
    const data=c.toDataURL('image/jpeg',.86);temporary.set(id,data)
    let kept=true;try{localStorage.setItem('jfc-photo-'+P[id].name,data)}catch{kept=false}
    playerPage(id);if(!kept)$('photoNote').textContent='저장 공간이 없어 이 창을 닫으면 사라집니다.'
  }catch{$('photoNote').textContent='이 파일은 열 수 없습니다. PNG, JPG, WebP 사진을 골라 주세요.'}
}
/* ---------- the way back ---------- */
// Every page visited, in order: where it was scrolled to, what was pressed there and what it is called. Going back finds it as it was left.
let trail=[],spot=0,swapping=false,byHand=null
try{history.scrollRestoration='manual'}catch{}
const swapTo=h=>{swapping=true;location.replace('#'+h)}
const PAGE_NAMES={home:'처음으로',squad:'선수단',match:'경기'}
const cameFrom=()=>{const p=trail[spot-1];return p&&!/^(match|manager|outing)$/.test(p.hash)?p:null}
function stepBack(){
  const from=spot,p=trail[spot-1];history.back()
  // Some viewers keep the history to themselves; then the page is opened again by hand.
  setTimeout(()=>{if(spot===from&&trail[from-1]===p){byHand=from-1;location.replace('#'+(p.hash||'home'))}},450)
}
addEventListener('click',e=>{
  const b=e.target.closest?.('[data-back]');if(b&&cameFrom()){e.preventDefault();stepBack();return}
  const a=e.target.closest?.('a[href^="#"]'),r=a||e.target.closest?.('[data-member],[data-id]')?.querySelector('a[href^="#"]')
  if(r&&trail[spot]&&!r.closest('.tabbar,.topline'))trail[spot].press=[r.getAttribute('href'),[...document.querySelectorAll('a[href="'+r.getAttribute('href')+'"]')].indexOf(r)]
},true)
addEventListener('keydown',e=>{if(e.key==='Tab'||e.key.startsWith('Arrow'))document.documentElement.classList.add('keys')},true)
addEventListener('pointerdown',()=>document.documentElement.classList.remove('keys'),true)
// Notes where we are. Returns the page as it was left when the user came back to it.
function step(hash){
  if(trail[spot])trail[spot].y=pageY()
  let at=null;try{at=byHand??history.state?.spot??null}catch{};const known=at!==null&&trail[at]&&trail[at].hash===hash
  if(known)spot=at;else{if(trail.length&&!swapping)spot++;trail.length=spot;trail[spot]={hash,y:0}}
  try{if(!known||byHand!==null)history.replaceState({spot},'')}catch{}
  swapping=false;byHand=null;return known?trail[spot]:null
}
function settleIn(old){
  const box=$(view),h=box.querySelector('h1');trail[spot].title=PAGE_NAMES[view]||(trail[spot].hash==='office'?'감독실':'')||h?.textContent.trim()||''
  toY(old?old.y:0);if(!old?.press)return
  const a=[...document.querySelectorAll('a[href="'+old.press[0]+'"]')][old.press[1]],row=a?.closest('tr,li')||a;if(!row)return
  const q=row.getBoundingClientRect();if(q.bottom<60||q.top>innerHeight-120)row.scrollIntoView({block:'center'})
  row.classList.add('wasHere');setTimeout(()=>row.classList.remove('wasHere'),1400);a.focus({preventScroll:true})
}
function route(){
  const hash=location.hash.slice(1),old=step(hash),m=hash.match(/^player[-/](\d+)$/),next=m&&P[+m[1]]?'player':CAREER_PAGES.includes(hash.split('-')[0])?'career':['squad','match'].includes(hash)?hash:'home'
  if(vsHold(next))return
  if(view==='match'&&next!=='match'&&running)pause()
  view=next;document.documentElement.dataset.view=next
  setFull(sideways.matches&&view==='match')
  for(const id of ['home','career','match','squad','player'])$(id).hidden=id!==view
  document.querySelectorAll('[data-view]').forEach(a=>a.dataset.view===(view==='match'?'match':'squad')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  if(view==='home')homePage();if(view==='career')careerPage(hash);if(view==='squad')squadPage();if(view==='player')playerPage(+m[1])
  if(view!=='career')wfccSkin();if(view!=='match')turnPage($(view));settleIn(old);clockAt=performance.now()
}
addEventListener('hashchange',route)
