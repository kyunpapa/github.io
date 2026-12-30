/* Career: menu, manager creation, saved games and the manager's office. Saves live on this device. */
const SAVE_KEY='jfc-careers',SLOTS=3,LEAGUE_NOTES=['6팀 10경기, 1위 바로 승격','8팀 14경기, 1위 바로 승격','6팀 15경기, 우승이 최종 목표']
const CAREER_PAGES=['career','manager','load','versus','office','team','member','training','table','league','world','worldletter','worldwin','worldend']
let spare=[],career=null,draftBoss=null,eraseId=null
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function saves(){
  let list=spare
  try{list=JSON.parse(localStorage.getItem(SAVE_KEY))||spare}catch{}
  return (Array.isArray(list)?list:[]).filter(c=>c&&c.id&&typeof c.name==='string').map(c=>({...c,look:cleanLook(c.look),league:LEAGUES[c.league]?c.league:0})).sort((a,b)=>b.at-a.at)
}
function keep(list){spare=list;try{localStorage.setItem(SAVE_KEY,JSON.stringify(list));return true}catch{return false}}
const when=at=>{const d=new Date(at);return (d.getMonth()+1)+'월 '+d.getDate()+'일 저장'}
// Something sits on top of the ladder. What it is, nobody is told until he gets there.
const LOCK='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/></svg>'
const topRung=()=>{const all=saves(),won=all.some(worldChampion);return all.some(c=>c.world?.n)?'<li class="topRung'+(won?' won':'')+'"><i></i><span class="rung"><b>'+WFCC+'</b><span>8팀, 브라질 상파울루'+(won?', 세계 챔피언':'')+'</span></span></li>':'<li class="topRung shut"><i>'+LOCK+'</i><span class="rung"><b aria-label="아직 알 수 없는 대회">???</b></span></li>'}
const ladder=here=>'<ol class="ladder">'+topRung()+[2,1,0].map(i=>'<li'+(i===here?' class="here" aria-current="step"':'')+'><i></i><a href="#league-'+i+'"><b>'+LEAGUES[i]+'</b><span>'+LEAGUE_NOTES[i]+'</span></a></li>').join('')+'</ol>'
// The way back is the page the user came from, under its own name. 'to' is only for when there is none.
const back=(to,text,fixed)=>{const p=fixed?null:cameFrom();return '<a class="back" href="#'+to+'"'+(fixed?'':' data-back')+'><span>'+esc(p?.title||text)+'</span></a>'}

/* ---------- shell: large title pages with a tab bar ---------- */
const TAB_ICONS={
  office:'<path d="M5 4h14v17H5zM9 2.5h6V6H9zM8.5 11h7M8.5 15h5"/>',
  team:'<path d="M8.5 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5.5-3a3.5 3.5 0 0 1-7 0Z"/>',
  training:'<path d="M9.5 4h5l5 16h-15zM7.8 10h8.4M6.3 15h11.4M2.5 20h19"/>',
  news:'<path d="M10.500 4.500c4.200 0 7.500 2.700 7.500 6.200s-3.300 6.200-7.500 6.200c-.9 0-1.800-.1-2.600-.4L4.300 18.500l.9-3.200C3.800 14.200 3 12.500 3 10.700c0-3.500 3.300-6.200 7.500-6.200Z"/><path d="M7.300 10.800h.01M10.500 10.800h.01M13.700 10.800h.01M20 9.500c.7.900 1 2 1 3.200 0 1.500-.6 2.900-1.600 3.900l.5 2.700-2.700-1.200"/>',
  menu:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
  table:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H3.5C3.5 9 5 11 7.5 11M17 5.5h3.5C20.5 9 19 11 16.5 11M12 14v4M8 20.5h8"/>'}
const TABS=[['office','감독실'],['team','선수단'],['training','훈련'],['table','리그'],['news','소식'],['menu','메뉴']]
let tabWas=0
const tabbar=on=>{const i=TABS.findIndex(t=>t[0]===on),from=tabWas;tabWas=i;return '<nav class="ctabs pillbar'+(from===i?'':' slide')+'" aria-label="커리어" style="--n:'+TABS.length+';--i:'+i+';--from:'+from+'">'+TABS.map(([id,t])=>[id,id==='table'&&worldNow(career)?'대회':t]).map(([id,t])=>id==='news'?'<button type="button" class="newsTab" aria-haspopup="true" aria-expanded="false"'+(id===on?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+TAB_ICONS[id]+'</svg>'+t+(newsCount(career)?'<i class="newDot"><span class="sr">새 소식 있음</span></i>':'')+'</button>':'<a href="#'+id+'"'+(id===on?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+TAB_ICONS[id]+'</svg>'+t+'</a>').join('')+'</nav>'}
const pageTop=title=>'<div class="topline"><a class="who" href="#boss" aria-label="감독 프로필">'+faceOf(career.look)+'</a></div><h1 class="large">'+title+'</h1>'
/* 소식: the group chat, the café and the letters, on a small card over the bar. */
const NEWS=[['chat','chat','단톡방',c=>roomUnread(c)],['feed','cafe','카페',c=>feedNew(c)],['inbox','bell','알림함',c=>unread(c)]],newsCount=c=>c?NEWS.reduce((a,x)=>a+(x[3](c)||0),0):0
let newsAt=0
function newsPop(on,byKey){
  const old=$('newsPop'),tab=$('career').querySelector('.newsTab'),bar=tab?.closest('.pillbar');if(old&&!on){old.remove();if(bar){bar.classList.remove('asking');tab.setAttribute('aria-expanded','false');const at=[...bar.children].findIndex(x=>x.matches('[aria-current]'));if(at>=0)bar.style.setProperty('--i',at)}return}
  if(!on||old||!tab||!career)return;newsAt=Date.now()
  const r=tab.getBoundingClientRect(),el=document.createElement('nav');el.id='newsPop';el.setAttribute('aria-label','소식')
  el.innerHTML=NEWS.map(([id,i,t,n])=>{const k=n(career)||0;return '<a href="#'+id+'"'+(k?' aria-label="'+t+', 새 소식 '+k+'개"':'')+'>'+icon(i)+'<span>'+t+'</span>'+(k?'<i>'+count9(k)+'</i>':'')+'</a>'}).join('')
  document.body.append(el);const w=el.offsetWidth,left=bound(r.left+r.width/2-w/2,12,innerWidth-w-12);el.style.left=left+'px';el.style.bottom=Math.round(innerHeight-bar.getBoundingClientRect().top+10)+'px';el.style.setProperty('--tip',Math.round(r.left+r.width/2-left)+'px')
  bar.classList.remove('slide');bar.classList.add('asking');bar.style.setProperty('--i',[...bar.children].indexOf(tab));tab.setAttribute('aria-expanded','true');if(byKey)el.querySelector('a').focus()
}
document.addEventListener('click',e=>{const tab=e.target.closest?.('.newsTab');if(tab)return newsPop(!$('newsPop'),e.detail===0);if($('newsPop')){const a=e.target.closest?.('#newsPop a');if(a&&a.getAttribute('href')!==location.hash)return;
  // The click that ends a slide along the bar lands on the bar itself.
  if(Date.now()-newsAt<350&&e.target.closest?.('.pillbar'))return;newsPop(false)}})
document.addEventListener('keydown',e=>{const el=$('newsPop');if(!el)return;if(e.key==='Escape'){newsPop(false);$('career').querySelector('.newsTab')?.focus()}else if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();const l=[...el.children],i=l.indexOf(document.activeElement);l[(i+(e.key==='ArrowDown'?1:l.length-1)+(i<0&&e.key==='ArrowUp'?1:0))%l.length].focus()}})
addEventListener('hashchange',()=>newsPop(false));addEventListener('resize',()=>newsPop(false))
// Nobody needs to know it is thirty.
const count9=n=>n>9?'9+':n
const card=(title,body,cls='',link='')=>'<section class="cardbox '+cls+'">'+(title?'<header><h2>'+title+'</h2>'+link+'</header>':'')+body+'</section>'
const PAGES={office:officePage,team:teamPage,member:memberPage,training:trainingPage,table:tablePage,league:(box,at)=>leaguePage(box,LEAGUES[at]?+at:0)}

function careerPage(hash){
  const [page,at]=hash.split('-'),box=$('career');box.dataset.page=page;document.documentElement.dataset.page=page
  if(page==='manager')return managerPage(box)
  // Another page may have stood here in the meantime, so it is drawn afresh.
  if(page==='versus'){vsDrawn='';return versusPage(box)}
  if(page==='load')return loadPage(box)
  if(page==='cloud')return JFCCloud.page()
  if(PAGES[page]||/^world/.test(page)){
    career=career||saves().find(x=>!x.over)||saves()[0]||null
    if(!career){swapTo('career');return}
    ready(career);if(!career.days){openSeason(career);saveCareer(career)}
    wfccSkin()
    if(needsWorld(career,page)&&!worldHere()){const c=career;return worldWait(box,()=>{if(career===c&&view==='career'&&location.hash.slice(1)===hash)careerPage(hash)})}
    return PAGES[page](box,at)
  }
  wfccSkin();const n=saves().length
  box.innerHTML='<div class="topline">'+back('home','처음으로',true)+'</div><h1 class="large">커리어</h1><p class="lead">할라피뇨 FC 감독이 되어 세 리그를 올라갑니다.</p>'+ladder(career?career.league:0)+(canInstall()&&!n?'<div class="addHome">'+installRow()+'</div>':'')+labCard()
    +'<div class="foot"><button class="primary" id="newCareer">새 커리어 시작</button><button class="second" id="loadCareer">불러오기</button></div>'
  $('newCareer').onclick=()=>{draftBoss=null;location.hash='manager'}
  $('loadCareer').onclick=()=>location.hash='load';wireLab(box)
}
function managerPage(box){
  draftBoss=draftBoss||{name:'',mode:'cast',look:{who:0}}
  box.innerHTML='<div class="topline">'+back('career','뒤로')+'</div><h1 class="large">감독 만들기</h1><div class="hero" id="hero"><i></i><div id="bossNow"></div><canvas id="bossShot" width="480" height="480" aria-label="프로필 미리보기. 끌어서 위치를 옮깁니다" hidden></canvas><button id="pickShot">사진 고르기</button><p id="working" role="status" hidden>인물을 따는 중…</p></div>'
    +'<input type="file" id="shotFile" accept="image/*" hidden>'
    +'<label class="nameField" for="bossName"><span>감독 이름</span><input id="bossName" maxlength="10" autocomplete="off" enterkeyhint="done" placeholder="10자까지" aria-describedby="nameNote"></label><p class="fieldNote" id="nameNote" role="alert"></p>'
    +'<div class="seg wide modes" role="group" aria-label="감독 모습"><button data-mode="cast">기본 감독</button><button data-mode="photo">내 사진</button></div>'
    +'<div id="photoTools"><div id="tune" hidden><label for="zoom">크기</label><input type="range" id="zoom" min="0.6" max="2.2" step="0.01"><div class="tuneRow"><button class="second" id="again">다른 사진</button><button class="second" id="clean">배경 정리</button></div></div><p class="hint" id="shotNote">얼굴이 정면으로 나온 상반신 사진이 가장 잘 나옵니다. 사진은 이 기기 밖으로 나가지 않습니다.</p></div>'
    +'<div id="castTools"><div class="people" id="people" role="group" aria-label="감독"></div></div>'
    +'<div class="foot stick"><button class="primary" id="sign">이 감독으로 시작</button></div>'
  const name=$('bossName');name.value=draftBoss.name
  name.oninput=()=>{draftBoss.name=name.value;$('nameNote').textContent='';name.removeAttribute('aria-invalid')}
  name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)name.blur()}
  $('people').innerHTML=BOSSES.map(([,label],i)=>'<button data-key="who" data-v="'+i+'"><span class="face shot"></span><span>'+label+'</span></button>').join('')
  $('people').onclick=e=>{const b=e.target.closest('[data-key]');if(b){draftBoss.look={...draftBoss.look,[b.dataset.key]:+b.dataset.v};drawLooks()}}
  box.querySelector('.modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){draftBoss.mode=b.dataset.mode;$('nameNote').textContent='';drawMode()}}
  $('pickShot').onclick=$('again').onclick=()=>$('shotFile').click()
  $('shotFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return
    $('working').hidden=false;$('pickShot').hidden=true;$('sign').disabled=true;let failed=false
    try{await openShot(file)}catch(err){console.warn(err);failed=true}
    if(!$('working'))return
    $('working').hidden=true;$('sign').disabled=false;$('nameNote').textContent='';drawMode()
    if(failed)$('shotNote').textContent='이 파일은 열 수 없습니다. JPG나 PNG 사진을 골라 주세요.'
  }
  $('zoom').oninput=()=>{shot.zoom=+$('zoom').value;paintShot($('bossShot'))}
  $('clean').onclick=()=>{shot.clean=!shot.clean;drawMode()}
  let grip=null;const pad=$('bossShot')
  pad.onpointerdown=e=>{grip={x:e.clientX,y:e.clientY,dx:shot.dx,dy:shot.dy};pad.setPointerCapture(e.pointerId)}
  pad.onpointermove=e=>{if(!grip)return;const k=SHOT/pad.clientWidth,lim=v=>Math.max(-SHOT*.6,Math.min(SHOT*.6,v));shot.dx=lim(grip.dx+(e.clientX-grip.x)*k);shot.dy=lim(grip.dy+(e.clientY-grip.y)*k);paintShot(pad)}
  pad.onpointerup=pad.onpointercancel=()=>grip=null
  $('sign').onclick=sign;drawMode()
}
function drawMode(){
  const photo=draftBoss.mode==='photo';document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===draftBoss.mode))
  $('photoTools').hidden=!photo;$('castTools').hidden=photo;$('bossNow').hidden=photo;$('bossShot').hidden=!photo||!shot;$('pickShot').hidden=!photo||!!shot;$('hero').classList.toggle('empty',photo)
  if(!photo)return drawLooks()
  $('tune').hidden=!shot
  if(shot){$('zoom').value=shot.zoom;$('clean').hidden=!shot.cut;$('clean').setAttribute('aria-pressed',shot.clean);$('clean').textContent=shot.clean?'원래 배경 쓰기':'배경 정리하기';$('shotNote').textContent=(shot.cut?'':'인물을 자동으로 따지 못해 원본 배경을 씁니다. ')+'사진을 끌어서 위치를 맞추세요. 사진은 이 기기 밖으로 나가지 않습니다.';paintShot($('bossShot'))}
}
function drawLooks(){
  const look=draftBoss.look,now=$('bossNow'),old=now.querySelector('img:last-child'),next=document.createElement('div')
  if(!old||!old.src.endsWith(bossFile(look))){
    next.innerHTML=bossArt(look);const img=next.firstChild
    // Swap only when the new portrait is ready, so the circle is never empty.
    const swap=()=>{now.querySelectorAll('img').forEach(q=>q!==img&&q.remove());img.style.opacity=''}
    if(old){img.style.opacity=0;now.append(img);img.decode().then(swap,swap)}else now.append(img)
  }
  document.querySelectorAll('#people button').forEach(b=>b.setAttribute('aria-pressed',look[b.dataset.key]===+b.dataset.v))
  document.querySelectorAll('#people .face').forEach((f,i)=>f.style.backgroundImage='url('+bossFile({...look,who:i})+')')
}
function sign(){
  const name=draftBoss.name.trim(),list=saves()
  if(draftBoss.mode==='photo'&&!shot){$('nameNote').textContent='사진을 고르거나 기본 감독을 선택해 주세요.';return}
  if(!name){$('nameNote').textContent='감독 이름을 적어 주세요.';$('bossName').setAttribute('aria-invalid','true');$('bossName').focus();return}
  if(list.filter(x=>!x.over).length>=SLOTS){$('nameNote').textContent='저장 칸 '+SLOTS+'개가 다 찼습니다. 불러오기에서 하나를 지워 주세요.';$('nameNote').scrollIntoView({block:'center'});return}
  leaveTie();career=newCareer(name,cleanLook(draftBoss.mode==='photo'?{photo:$('bossShot').toDataURL('image/jpeg',.86)}:draftBoss.look))
  meetReady(career);career.unsaved=!keep([career,...list]);draftBoss=null;shot=null;swapTo('meeting')
}
function loadPage(box){
  const list=saves()
  box.innerHTML='<div class="topline">'+back('career','뒤로')+'</div><h1 class="large">불러오기</h1><p class="lead">이 기기에 저장된 커리어입니다. '+SLOTS+'개까지 저장됩니다.</p><ul class="saves">'
    +list.map(c=>'<li>'+(swapIn?.id===c.id?swapAsk(c):eraseId===c.id?'<div class="sure"><p><b>'+esc(c.name)+'</b> 감독의 커리어를 지울까요? 되돌릴 수 없습니다.</p><div><button class="second" data-keep>그대로 두기</button><button class="wipe" data-wipe="'+c.id+'">지우기</button></div></div>'
      :'<button class="save" data-open="'+c.id+'">'+faceOf(c.look)+'<span><b>'+esc(c.name)+' 감독</b><small>'+LEAGUES[c.league]+' '+seasonName(c.season)+''+(whereNow(c)?', '+whereNow(c):'')+(worldChampion(c)?', 세계 챔피언':'')+'</small><small>'+when(c.at)+'</small></span></button><div class="saveTools"><button data-send="'+c.id+'" aria-label="'+esc(c.name)+' 감독 커리어를 파일로 내보내기">내보내기</button><button data-erase="'+c.id+'" aria-label="'+esc(c.name)+' 감독 커리어 지우기">지우기</button></div>')+'</li>').join('')
    +'</ul>'+(list.length?'':'<p class="none">저장된 커리어가 없습니다.</p>')+(loadNote?'<p class="fileNote" role="status" tabindex="-1">'+esc(loadNote)+'</p>':'')+fileCard()+card('클라우드 저장','<p class="hint">동일한 계정으로 다른 기기에 저장한 커리어를 불러올 수 있습니다.</p><a class="second full" href="#cloud">클라우드 저장 연동</a>')+(list.filter(x=>!x.over).length<SLOTS?'<div class="foot"><button class="second" id="newCareer">새 커리어 시작</button></div>':'')
  loadNote='';wireFiles(box)
  if($('newCareer'))$('newCareer').onclick=()=>{draftBoss=null;location.hash='manager'}
  box.querySelector('.saves').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset
    if(d.open){if(career?.id!==d.open){leaveTie();career=saves().find(c=>c.id===d.open)};location.hash='office'}
    else if(d.erase){swapIn=null;eraseId=d.erase;loadPage(box);box.querySelector('[data-keep]').focus()}
    else if('keep' in d){eraseId=null;loadPage(box)}
    else if(d.wipe){const ok=keep(saves().filter(c=>c.id!==d.wipe));if(ok&&typeof JFCCloud!=='undefined')JFCCloud.detach(d.wipe);if(career?.id===d.wipe){leaveTie();career=null};eraseId=null;loadPage(box)}
  }
}
// A trial run of the manager's own is never written down.
function saveCareer(c){if(c.lab)return;c.at=Date.now();c.unsaved=!keep([c,...saves().filter(x=>x.id!==c.id)]);savedMark(!c.unsaved);if(!c.unsaved&&typeof JFCCloud!=='undefined')JFCCloud.changed(c)}
const face=c=>'<div class="strip">'+faceOf(c.look)+'<div><b>'+esc(c.name)+' 감독</b><small>'+LEAGUES[c.league]+' '+seasonName(c.season)+'</small></div></div>'
const sidesOf=(c,l=c.last)=>l.home?[US,l.vs]:[l.vs,US]
const badge=(id,note)=>'<div>'+crest(id)+'<b>'+clubName(id)+'</b>'+(note?'<small>'+note+'</small>':'')+'</div>'
const again=(box,fn)=>{saveCareer(career);fn(box)}
/* ---------- small parts ---------- */
const fitWord=v=>v>=80?'좋음':v>=60?'보통':v>=45?'지침':'탈진'
// One scale for stamina and sharpness: green from 80, yellow from 60, red below.
const tone=v=>v>=80?'good':v>=60?'warn':'bad'
// Better or worse than at the start, said beside the name.
const trendMark=v=>v?'<span class="rise '+(v>0?'good':'bad')+'"><svg viewBox="0 0 16 16" role="img" aria-label="능력 '+(v>0?'상승':'하락')+'"><path d="'+(v>0?'M3.5 12.5l9-9M5.5 3.5h7v7':'M3.5 3.5l9 9M12.500 5.500v7h-7')+'"/></svg>'+(insider?Math.abs(v):'')+'</span>':''
const spiritTone=v=>v>=.15?'good':v>-.15?'':v>-.5?'warn':'bad'
const meter=(v,t='')=>'<i class="meter '+t+'" style="--v:'+Math.round(v)+'%"></i>'
const sign1=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)
const dayState=(c,n)=>c.hurt[n]?['부상','bad']:c.ban[n]?['출전 정지','bad']:c.phase==='result'||c.phase==='end'?['','']:tipsyNames(c).includes(n)?[c.day.tipsy.eased?'해장함':'숙취','warn']:c.day.come.includes(n)?onWorld(c)?['원정','good']:['참석','good']:onWorld(c)?['한국','']:['불참','']
// near: only the places round our own.
function standings(c,upto,near=false,tier=c.league){
  const t=tier===c.league?table(c,upto):divisionTable(c,tier),last=t.length,up=tier<2,begun=t.some(r=>r.n),at=Math.max(0,Math.min(t.findIndex(r=>r.id===US)-1,last-3)),seen=i=>!near||i>=at&&i<at+3
  return '<table class="standing"><thead><tr><th>순위</th><th>팀</th><th>경기</th><th>득실</th><th>승점</th></tr></thead><tbody>'+t.map((r,i)=>{if(!seen(i))return ''
    const d=r.gf-r.ga,zone=!begun?'':i===0?'up':(i===1&&up||i===last-2&&tier>0)?'po':i===last-1&&tier>0?'down':''
    return '<tr class="'+(r.id===US?'us ':'')+zone+'"><td>'+(begun?i+1:'–')+'</td><td>'+crest(r.id)+'<span>'+clubName(r.id)+'</span></td><td>'+r.n+'</td><td>'+sign1(d)+'</td><td><b>'+r.pts+'</b></td></tr>'
  }).join('')+'</tbody></table>'+(near?'':'<p class="zones">'+RULES[tier].join(', ')+'</p>')
}
/* ---------- office ---------- */
function officePage(box){
  const c=career;if(c.meet&&!c.meet.done){swapTo('meeting');return}
  wfccSkin();if(needsWorld(c)&&!worldHere())return worldWait(box,()=>{if(career===c&&view==='career')officePage(box)})
  if(c.phase==='result')return resultPage(box,c)
  if(c.over){swapTo('term');return}
  if(c.phase==='end')return endPage(box,c)
  const vs=rivalOf(c),[h,a]=ourTie(c),t=table(c),rank=id=>onWorld(c)?worldRank(c,id):c.cupDay?LEAGUES[leagueOf(c,id)]:c.results.length&&!c.po?1+t.findIndex(r=>r.id===id)+'위':'',playing=tiePlaying(c)
  const at=c.phase==='event'?0:c.phase==='train'?1:2
  // The next thing to do waits at the foot of the page: the day's event first, then training, then the match.
  let foot='',note=''
  if(playing)foot='<a class="primary" href="#match">경기로 돌아가기</a>'
  else if(at===0){const e=eventOf(c);foot='<div class="eventAsk" id="eventAsk"><h2>오늘의 일<small>하나를 고르면 훈련으로 넘어갑니다</small></h2>'+(e.text?'<p>'+esc(e.text)+'</p>':'')+(e.say||[]).map(([n,x])=>'<p class="askLine"><b>'+esc(n)+'</b>"'+esc(x)+'"</p>').join('')+'</div>'+e.choices.map((x,i)=>'<button class="second" data-answer="'+i+'">'+esc(x)+'</button>').join('')}
  else if(at===1){note=c.day.note;foot='<a class="second" href="#training" data-go="outing">활동하기</a><a class="primary" href="#training" data-go="drill">훈련 정하기</a>'}
  else{note=c.day.trained;foot='<button class="second withIcon" id="quick"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="full" d="M3.500 7v10l8-5zM12.500 7v10l8-5z"/></svg>빠른 결과</button><button class="primary withIcon" id="direct"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path class="full" d="M10 8.300v7.400l6-3.700z"/></svg>경기 입장</button>'}
  const todo=deskTodo(c,playing)
  box.innerHTML=pageTop('감독실')+'<p class="under">'+dayText(dateOf(c))+' '+hourText(hourOf(c))+', '+(onWorld(c)?worldWhere(c):LEAGUES[c.league]+' '+seasonName(c.season))+'</p>'
    +deskSteps(c,at,note)+deskMatch(c,{vs,h,a,rank,playing})+(playing?'':preNote(c))+deskTodoCard(c,todo,!playing&&at===0?'급한 일은 없습니다. 아래 "오늘의 일"만 정하면 됩니다.':!playing&&at===1?'급한 일은 없습니다. 오늘 훈련만 정하면 됩니다.':'')
    +(c.unsaved?card('','<p class="caution">이 브라우저에서는 저장이 막혀 있어, 창을 닫으면 사라집니다.</p>'):'')
    +deskSquad(c,at,todo)+deskClub(c)+cupShelf(c)+newsCard(chatLine2(c)+feedLine2(c))
    +(foot?'<div class="foot dock'+(playing?'':at?' two':' two asking')+'"'+(at||playing?'':' role="group" aria-labelledby="eventAsk"')+'>'+foot+'</div>':'')+tabbar('office')
  foeJust=foeOpen=false
  box.querySelector('.foeRow')?.addEventListener('toggle',e=>{foeOpen=e.target.open})
  box.querySelector('.foeFold').ontoggle=e=>{deskOpen=e.target.open&&vs}
  box.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{answerEvent(c,+b.dataset.answer);again(box,officePage);box.querySelector('.dayNote')?.focus({preventScroll:true})})
  box.querySelectorAll('[data-go]').forEach(a=>a.onclick=()=>{trainMode=a.dataset.go;goingTo=null})
  wireFoe(box,c,()=>{foeJust=true;officePage(box)});wirePre(box,c,()=>{officePage(box);toY(0)})
  if($('direct'))$('direct').onclick=()=>beginTie(c)
  if($('quick'))$('quick').onclick=async()=>{
    if(!await askFirst({title:'빠른 결과로 끝낼까요?',text:clubName(vs)+'전을 직접 지휘하지 않고 결과만 봅니다. 끝난 경기는 되돌릴 수 없습니다.',yes:'결과 보기'})||career!==c||!box.querySelector('.dock')||c.phase!=='ready')return
    box.querySelector('.dock').innerHTML='<p class="ticker" role="status"></p>'
    const el=box.querySelector('.ticker');await quickTie(c,(time,s)=>{el.textContent=time+'  할라피뇨 '+s[0]+' : '+s[1]+' '+clubOf(vs).short})
    if(view==='career'){location.hash==='#office'?officePage(box):location.hash='office';toY(0)}
  }
}
/* ---------- squad ---------- */
let teamPos='전체',teamSort='ca',teamUp=false,teamHere=false
// The report stays as he left it, open or shut.
const reportShut=v=>{try{if(v!==undefined)localStorage.setItem('jfc-report',v?'shut':'open');return localStorage.getItem('jfc-report')==='shut'}catch{return !!v}}
// Who can be picked today: nobody hurt, banned or away.
const canCome=(c,n)=>!c.hurt[n]&&!c.ban[n]&&(c.phase==='result'||c.phase==='end'||c.day.come.includes(n))
const TEAM_COLS=[['fit','체력'],['sharp','감각'],['spirit','사기'],['ca','능력']]
function teamPage(box){
  const c=career,areas=compare(c)
  const rows=MEMBERS.filter(p=>teamPos==='전체'||p.pos===teamPos).map(p=>{const q=careerPlayer(c,p.name);return {p,ca:q.ca,up:q.ca-p.ca,fit:fitOf(c,p.name),sharp:sharpOf(c,p.name),spirit:spiritOf(c,p.name)}}).sort((x,y)=>(y[teamSort]-x[teamSort])*(teamUp?-1:1)||y.ca-x.ca),here=rows.filter(x=>canCome(c,x.p.name)),gone=rows.filter(x=>!canCome(c,x.p.name))
  flipOrder=[...here,...teamHere?[]:gone].map(x=>x.p.id)
  const line=({p,ca,up,fit,sharp,spirit})=>{const [s,k]=dayState(c,p.name);return '<tr data-member="'+p.id+'"><td><a href="#member-'+p.id+'">'+photo(p)+'<span><b>'+p.name+trendMark(up)+'</b><small>'+posTag(p.pos)+(inTrouble(c,p.name)?'<em class="warn">면담</em>':s?'<em class="'+k+'">'+s+'</em>':'')+'</small></span></a></td><td class="'+tone(fit)+'">'+Math.round(fit)+'%'+meter(fit,tone(fit))+'</td><td class="'+tone(sharp)+'">'+sharp+'%'+meter(sharp,tone(sharp))+'</td><td class="'+spiritTone(spirit)+'">'+spiritName(spirit)+'</td><td>'+level(ca)+'</td></tr>'}
  box.innerHTML=pageTop('선수단')
    +'<details class="cardbox teamReport"'+(reportShut()?'':' open')+'><summary><h2>팀 리포트</h2><span>'+[...areas].sort((a,b)=>a.rank-b.rank||(b.us-b.avg)-(a.us-a.avg)).filter((x,i,l)=>!i||i===l.length-1).map((x,i)=>'<em>'+(i?'약점 ':'강점 ')+x.name+' <b>'+x.rank+'위</b></em>').join('')+'</span>'+chevron+'</summary><ul class="areas">'+areas.map(x=>'<li><span>'+x.name+'</span><i style="--v:'+limit((x.us-6)*10,4,100)+'%;--m:'+limit((x.avg-6)*10,4,100)+'%"></i><b>'+x.of+'팀 중 '+x.rank+'위</b></li>').join('')+'</ul><p class="hint">세로 선은 리그 평균입니다.</p><div class="crew say coachSay">'+photo(member(COACH))+'<div><small>'+coachName+'</small><p>'+reportLine(areas)+'</p></div></div></details>'
    +'<div class="teamBar"><div class="seg wide" role="group" aria-label="포지션">'+['전체','공격','미드','수비'].map(x=>'<button data-pos="'+x+'" aria-pressed="'+(x===teamPos)+'">'+x+'</button>').join('')+'</div></div>'
    +'<label class="switch hereOnly"><span><b>참석 가능 선수만 보기</b></span><small>'+here.length+' / '+rows.length+'명</small><input type="checkbox" role="switch" id="hereOnly"'+(teamHere?' checked':'')+'></label>'
    +'<table class="roster"><thead><tr><th>선수</th>'+TEAM_COLS.map(([k,t])=>'<th'+(k===teamSort?' aria-sort="'+(teamUp?'ascending':'descending')+'"':'')+'><button data-sort="'+k+'">'+t+(k===teamSort?'<i aria-hidden="true">'+(teamUp?'↑':'↓')+'</i>':'')+'</button></th>').join('')+'</tr></thead><tbody>'
    +here.map(line).join('')+(gone.length&&!teamHere?'<tr class="goneRow"><th colspan="5" scope="colgroup">'+(c.phase==='result'||c.phase==='end'?'뛸 수 없는 선수':onWorld(c)?'원정에 없는 선수':'오늘 못 오는 선수')+' '+gone.length+'명</th></tr>'+gone.map(line).join(''):'')+'</tbody></table>'+tabbar('team')
  box.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{teamPos=b.dataset.pos;const y=pageY();teamPage(box);toY(y)})
  box.querySelector('.teamReport').ontoggle=e=>reportShut(!e.target.open)
  $('hereOnly').onchange=e=>{teamHere=e.target.checked;const y=pageY();teamPage(box);toY(y);$('hereOnly').focus({preventScroll:true})}
  box.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{teamUp=teamSort===b.dataset.sort&&!teamUp;teamSort=b.dataset.sort;const y=pageY();teamPage(box);toY(y);box.querySelector('[data-sort="'+teamSort+'"]').focus({preventScroll:true})})
  box.querySelector('tbody').onclick=e=>{const r=e.target.closest('[data-member]');if(r&&!e.target.closest('a'))location.hash='member-'+r.dataset.member}
}
/* ---------- one player ---------- */
let said1=''
// Age, ceiling and the years: how this player is likely to go on.
function growthCard(c,p,q){
  const age=ageOf(c,p.name),g=glimpse(c,p.name),path=[...(c.path[p.name]||[]),q.ca],now=q.ca-(c.path[p.name]?.at(-1)??p.ca),A=26,B=46,W=300,H=96
  // What the calendar alone does to body, technique and head, added up year by year.
  const line=key=>{let v=0;return Array.from({length:B-A+1},(_,i)=>{const y=v;v+=yearly(A+i,key);return y})},all=[['몸','sta','var(--coral)'],['기술','pas','var(--ink)'],['머리','dec','var(--act)']].map(([t,k,col])=>[t,line(k),col])
  const lo=Math.min(...all.flatMap(a=>a[1])),hi=Math.max(...all.flatMap(a=>a[1])),X=a=>(a-A)/(B-A)*W,Y=v=>8+(hi-v)/(hi-lo)*(H-16),at=limit(Math.floor(age/10)*10+(age%10<4?2:age%10<7?5:8),A,B)
  const chart='<svg class="ageing" viewBox="0 0 '+W+' '+(H+20)+'" role="img" aria-label="에이징 커브. 지금 '+ageBand(age)+', '+stageOf(age)+'"><line x1="'+X(at)+'" x2="'+X(at)+'" y1="0" y2="'+H+'"/>'+all.map(([t,l,col])=>'<polyline style="stroke:'+col+'" points="'+l.map((v,i)=>X(A+i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')+'"/>').join('')+all.map(([t,l,col])=>'<circle style="fill:'+col+'" cx="'+X(at)+'" cy="'+Y(l[at-A]).toFixed(1)+'" r="4"/>').join('')+[[26,'20대 후반','start'],[35,'30대 중반','middle'],[46,'40대 중반','end']].map(([a,t,p])=>'<text x="'+X(a)+'" y="'+(H+16)+'" text-anchor="'+p+'">'+t+'</text>').join('')+'</svg><p class="key">'+all.map(([t,,col])=>'<span><i style="background:'+col+'"></i>'+t+'</span>').join('')+'</p>'
  const most=Math.max(...path),least=Math.min(...path)-8
  return card('성장','<dl class="vitals flat three"><div><dt>나이</dt><dd>'+ageBand(age)+'</dd></div><div><dt>시기</dt><dd>'+stageOf(age)+'</dd></div><div><dt>올해</dt><dd class="'+(now>0?'good':now<0?'bad':'')+'">'+(insider?(now>0?'+':now<0?'−':'')+Math.abs(now):now>0?'상승':now<0?'하락':'그대로')+'</dd></div></dl>'
    +'<div class="potential"><span>포텐셜</span>'+potStars(g.lo,g.hi)+'<p>'+coachName+'의 눈으로는 '+outlook(c,p.name)+'.</p></div>'
    +(path.length>2?'<ol class="path">'+path.map((v,i)=>'<li style="--h:'+Math.round(12+88*(v-least)/(most-least))+'%">'+(insider?'<b>'+v+'</b>':'')+'<i></i><small>'+(i===path.length-1?'지금':"'"+String(yearOf(c.season-path.length+2+i)).slice(2))+'</small></li>').join('')+'</ol>':'')
    +'<h3>에이징 커브</h3>'+chart+'<p class="hint">훈련을 하지 않을 때 나이만으로 변하는 정도입니다. 몸은 훈련과 출전으로 늦출 수 있습니다.</p>')
}
// Four short pages instead of a long one. Which opens first depends on what he came for: from the training pages it is the training.
const PERSON_TABS=[['main','개요'],['duty','지침'],['train','훈련'],['record','기록']],TAB_FROM={training:'train',growth:'train',medical:'train',tactics:'duty'}
let flipTab=null
function personTab(){const at=trail[spot]||{};at.tab??=flipTab||TAB_FROM[trail[spot-1]?.hash]||'main';flipTab=null;return at.tab}
function memberPage(box,id){
  const c=career,p=PLAYERS[+id];if(!p||!p.on){swapTo('team');return}
  const n=p.name,q=careerPlayer(c,n),g=c.grow[n]||{},st=c.stats[n]||{n:0,g:0,mom:0,marks:[]},avg=averageMark(c,n),f=focusOf(c,n),fit=fitOf(c,n),sharp=sharpOf(c,n),sp=spiritOf(c,n),[state,kind]=dayState(c,n),tab=personTab(),duties=dutyCount(c.plan,n),trouble=inTrouble(c,n)
  const attrs=group=>'<div><h3>'+group+'</h3>'+ATTRIBUTES.filter(a=>a[2]===group).map(([k,t])=>{const now=q.at[k]??11,was=p.at[k]??11,up=now-was;return '<p><span>'+t+'</span><b class="'+(now>=15?'hi':now>=12?'md':now<=8?'lo':'')+'">'+now+'</b>'+(up?delta(up,'em'):(g[k]||0)>=.3?'<em class="near">성장 중</em>':'<em></em>')+'</p>'}).join('')+'</div>'
  box.innerHTML='<div class="topline">'+back('team','선수단')+flipKeys(p.id)+'</div><section class="person">'+photo(p)+'<div><h1>'+n+trendMark(q.ca-p.ca)+'</h1><p>'+posTag(p.pos)+p.role+'</p><p class="nickname">'+nick(p)+'</p></div><strong><small>능력</small>'+(insider?q.ca:stars(q.ca))+'</strong></section>'
    +'<dl class="vitals"><div><dt>체력</dt><dd class="'+tone(fit)+'">'+Math.round(fit)+'%<small>'+fitWord(fit)+'</small></dd></div><div><dt>경기 감각</dt><dd class="'+tone(sharp)+'">'+sharp+'%<small>'+(sharp>=80?'날카로움':sharp>=60?'보통':'무뎌짐')+'</small></dd></div><div><dt>사기</dt><dd class="'+spiritTone(sp)+'">'+spiritName(sp)+'</dd></div><div><dt>상태</dt><dd class="'+kind+'">'+(c.hurt[n]?c.hurt[n].what+'<small>'+c.hurt[n].n+'라운드</small>':state||'대기')+'</dd></div></dl>'
    +'<div class="seg wide personTabs" role="tablist" aria-label="선수 정보">'+PERSON_TABS.map(([k,t])=>'<button role="tab" data-ptab="'+k+'" aria-selected="'+(k===tab)+'" aria-pressed="'+(k===tab)+'">'+t+(k==='duty'&&duties?'<i>'+duties+'</i>':k==='main'&&trouble&&tab!=='main'?'<i class="hot" aria-label="면담 요청">!</i>':'')+'</button>').join('')+'</div>'
    +(tab==='duty'?'<section class="cardbox orders"><header><h2>개인 지침</h2></header>'+dutyRows(c.plan,n,null)+(dutyCount(c.plan,n)?'<button class="second full" data-undo>모두 보통으로 되돌리기</button>':'')+'<p class="hint">이 선수가 어느 자리에서 뛰든 지킵니다. 자리마다 정하려면 <a href="#tactics">전술</a>에서 포지션 지침을 쓰세요.</p></section>'
    :tab==='train'?card('개인 훈련','<p>팀 훈련에 나온 날 추가로 합니다. 강하게 하면 빨리 늘지만 더 지치고 다치기 쉽습니다.</p><div class="chips2" role="group" aria-label="집중할 것">'+FOCUS.map(([k,t])=>'<button data-focus="'+k+'" aria-pressed="'+(f.key===k)+'">'+t+'</button>').join('')+'</div><div class="seg wide" role="group" aria-label="강도">'+EFFORT.map((x,i)=>'<button data-effort="'+i+'" aria-pressed="'+(f.load===i)+'">'+x.name+'</button>').join('')+'</div><p class="hint">'+(f.load?focusKeys(c,n).map(k=>NAME_OF[k]).join(', '):'개인 훈련을 쉬고 체력을 아낍니다.')+'</p>')+growthCard(c,p,q)
    :tab==='record'?card('이번 시즌','<dl class="vitals flat"><div><dt>출전</dt><dd>'+st.n+'</dd></div><div><dt>골</dt><dd>'+st.g+'</dd></div><div><dt>MOM</dt><dd>'+st.mom+'</dd></div><div><dt>평점</dt><dd>'+(avg?avg.toFixed(1):'–')+'</dd></div><div><dt>도움</dt><dd>'+(st.as||0)+'</dd></div><div><dt>탈취</dt><dd>'+(st.tk||0)+'</dd></div><div><dt>참석</dt><dd>'+(c.att[n]||0)+'</dd></div><div><dt>지원</dt><dd>'+(c.help[n]||0)+'</dd></div></dl>'+(st.marks.length?'<div class="form" role="img" aria-label="최근 평점 '+st.marks.slice(-6).join(', ')+'">'+st.marks.slice(-6).map(m=>'<span class="'+(m>=7?'good':m<6?'bad':'')+'" style="--h:'+limit((m-4)*17,8,100)+'%">'+m.toFixed(1)+'</span>').join('')+'</div>':''))+oddMine(c,n)
    :issueCard({issues:c.issues.filter(i=>i.who.includes(n))},'면담 요청')+card('능력',pentagon(realOf(c,n),p.at)+'<p class="key five5"><span>강점은 '+strongest(q.at)+'</span></p>'+(q.ca!==p.ca?'<p class="hint">점선은 처음 능력입니다.</p>':''))+card('특성',habitChips(p))+card('한마디','<p id="talkNote">'+(said1||(c.promise[n]?'다음 경기 출전을 약속해 둔 상태입니다.':sp<=-.4?'요즘 기운이 없습니다.':'한 라운드에 한 번 이야기할 수 있습니다.'))+'</p><div class="pair2"><button class="second" data-talk="praise"'+(c.talked[n]?' disabled':'')+'>격려한다</button><button class="second" data-talk="promise"'+(c.talked[n]||c.promise[n]||c.hurt[n]?' disabled':'')+'>출전을 약속한다</button></div>')+(insider?card('능력치','<div class="abilities">'+attrs('기술')+attrs('정신')+attrs('신체')+'</div>'):''))+tabbar('team')
  box.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>{said1=talk(c,n,b.dataset.talk);saveCareer(c);redraw();said1=''})
  const redraw=()=>{const y=pageY();memberPage(box,id);toY(y)}
  box.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{trail[spot].tab=b.dataset.ptab;redraw();box.querySelector('[data-ptab="'+b.dataset.ptab+'"]').focus({preventScroll:true})})
  wireDuty(box,()=>c.plan,n,(key,v)=>{saveCareer(c);redraw();if(key)box.querySelector('[data-do="'+key+'"][data-v="'+v+'"]')?.focus({preventScroll:true})})
  box.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{c.focus[n]={...focusOf(c,n),key:b.dataset.focus};saveCareer(c);redraw()})
  box.querySelectorAll('[data-effort]').forEach(b=>b.onclick=()=>{c.focus[n]={...focusOf(c,n),load:+b.dataset.effort};saveCareer(c);redraw()})
}
/* ---------- training ---------- */
let plan1={id:'attack',load:null},handed=''
// What the head coach would do today, with his reason. The manager still decides.
function coachCard(c,now){
  const a=adviceOf(c),t=TRAINING.find(x=>x.id===a.id)
  return card('','<div class="crew coach">'+photo(member(COACH))+'<div><small>'+coachName+'</small><p>'+esc(a.text)+'</p></div></div>'+(now===a.id?'<p class="hint">추천대로 '+t.name+' 훈련을 골랐습니다.</p>':'<button class="second full" id="heed">'+t.name+' 훈련으로 바꾸기</button>'))
}
function trainingPage(box){
  if(career.phase==='train'&&trainMode==='outing')return outingChoice(box)
  const c=career,open=c.phase==='train',load=plan1.load??c.load??1,x=impact(c,plan1.id,load),risk=x.risk<.005?['없음','good']:x.risk<.05?['낮음','good']:x.risk<.14?['보통','']:x.risk<.28?['높음','warn']:['매우 높음','bad']
  const grow=!x.t.keys.length?['없음','']:load===2?['빠름','good']:load?['보통','']:['느림',''],line=(t,v,k)=>'<li><span>'+t+'</span><b class="'+k+'">'+v+'</b></li>'
  box.innerHTML=pageTop('훈련')+'<p class="under">'+(open?'오늘 '+c.day.come.length+'명이 나왔습니다. 훈련 하나를 고르세요.':c.phase==='event'?'오늘의 사건을 먼저 정하면 훈련할 수 있습니다.':c.phase==='ready'?'오늘 훈련은 끝났습니다. '+esc(c.day.trained):'다음 라운드에 훈련할 수 있습니다.')+'</p>'+(open?modeSwitch():'')
    +(open?coachCard(c,plan1.id):'')+(open?card('팀 훈련','<div class="sessions" role="group" aria-label="훈련 종류">'+TRAINING.map(t=>'<button data-session="'+t.id+'" aria-pressed="'+(t.id===plan1.id)+'"><b>'+t.name+'</b><small>'+t.note+'</small></button>').join('')+'</div><div class="seg wide" role="group" aria-label="강도">'+LOADS.map((l,i)=>'<button data-load="'+i+'" aria-pressed="'+(i===load)+'">'+l.name+'</button>').join('')+'</div>'
      +'<h3>예상 효과</h3><ul class="impact">'+line('성장',grow[0],grow[1])+line('체력',sign1(x.fit),x.fit>0?'good':x.fit<=-10?'warn':'')+line('경기 감각',sign1(x.sharp),x.sharp>0?'good':'')+line('사기',x.mood>.05?'오름':x.mood<-.03?'내림':'그대로',x.mood>.05?'good':x.mood<-.03?'warn':'')+line('전술 이해도',x.know?'+'+x.know:'그대로',x.know?'good':'')+line('부상 위험',risk[0],risk[1])+'</ul>'+(x.t.keys.length?'<p class="hint">'+x.t.keys.map(k=>NAME_OF[k]).join(', ')+' 능력치가 오릅니다.</p>':'')):'')
    +card('전술 이해도','<ul class="areas">'+STYLES.map(([n],i)=>'<li><span>'+n+(i===c.plan.style?' <em>사용 중</em>':'')+'</span><i style="--v:'+c.know[i]+'%;--m:-9%"></i><b>'+c.know[i]+'%</b></li>').join('')+'</ul><p class="hint">같은 전술로 뛰거나 경기 준비 훈련을 하면 오르고, 높을수록 선수들이 더 잘 움직입니다.</p>')
    +card('개인 훈련','<p>'+(handed||'선수마다 집중할 것과 강도를 정합니다.')+'</p><button class="second full" id="delegate">'+coachName+'에게 맡기기</button><ul class="works">'+MEMBERS.map(p=>({p,f:focusOf(c,p.name),fit:fitOf(c,p.name)})).sort((a,b)=>b.p.ca-a.p.ca).map(({p,f,fit})=>'<li><a href="#member-'+p.id+'"><b>'+p.name+'</b><span>'+FOCUS.find(q=>q[0]===f.key)[1]+', '+EFFORT[f.load].name+'</span><small class="'+tone(fit)+'">체력 '+Math.round(fit)+'%</small></a></li>').join('')+'</ul>')
    +(open?'<div class="foot dock"><button class="primary" id="goTrain">'+x.t.name+' 훈련, '+x.l.name+'</button></div>':'')+tabbar('training')
  wireMode(box);handed='';const redraw=()=>{const y=pageY();trainingPage(box);toY(y)}
  box.querySelectorAll('[data-session]').forEach(b=>b.onclick=()=>{plan1.id=b.dataset.session;redraw();box.querySelector('[data-session="'+plan1.id+'"]').focus({preventScroll:true})})
  box.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{plan1.load=+b.dataset.load;redraw();box.querySelector('[data-load="'+plan1.load+'"]').focus({preventScroll:true})})
  if($('heed'))$('heed').onclick=()=>{plan1.id=adviceOf(c).id;redraw();$('goTrain').focus({preventScroll:true})}
  $('delegate').onclick=()=>{delegate(c);handed=coachName+'가 정했습니다. 지친 선수는 쉬고, 나머지는 자기 역할을 훈련합니다.';saveCareer(c);redraw()}
  if($('goTrain'))$('goTrain').onclick=()=>{train(c,plan1.id,load);plan1.load=null;saveCareer(c);location.hash='office'}
}
/* ---------- league ---------- */
const leagueLinks=(c,own=c.league)=>'<ul class="works plain">'+[2,1,0].filter(i=>i!==own).map(i=>'<li><a class="more" href="#league-'+i+'">'+LEAGUES[i]+' 순위표</a><small>'+TIERS[i].size+'팀</small></li>').join('')+'</ul>'
function movementCard(outcome,title){
  if(!outcome?.moves?.length)return ''
  const rows=outcome.moves.map(m=>'<li><b>'+clubName(m.id)+' · '+(m.to>m.from?'승격':'강등')+(m.how==='playoff'?' (PO)':'')+'</b><small class="'+(m.to>m.from?'good':'bad')+'">'+LEAGUES[m.from]+' → '+LEAGUES[m.to]+'</small></li>').join('')
  const po=(outcome.playoffs||[]).filter(m=>m.played).map(m=>'<li><b>'+clubName(m.low)+' · '+clubName(m.high)+'</b><small>'+((m.score||[]).length?m.score.join(':')+(m.pens?' (PK '+m.pens.join(':')+')':'')+' · ':'')+clubName(m.winner)+' 승리</small></li>').join('')
  return card(title,'<ul class="works plain">'+rows+'</ul>'+(po?'<h3>승강 플레이오프</h3><ul class="works plain">'+po+'</ul>':''))
}

function tablePage(box,at){
  if(worldNow(career)&&at!=='league')return worldPage(box)
  const c=career,line=(d,i)=>{const m=d.find(x=>x.includes(US)),o=m.find(x=>x!==US),r=c.results[i]?.find(x=>x[0]===US||x[1]===US),us=r&&(r[0]===US?[r[2],r[3]]:[r[3],r[2]]),w=us&&(us[0]>us[1]?['승','good']:us[0]<us[1]?['패','bad']:['무',''])
    return '<li'+(i===c.round&&!r?' class="cur"':'')+'><small>'+(i+1)+'R</small>'+crest(o)+'<b>'+clubName(o)+'</b><small>'+(m[0]===US?'홈':'원정')+'</small><strong class="'+(w?w[1]:'')+'">'+(r?w[0]+' '+us.join(':'):'')+'</strong></li>'}
  const top=Object.entries(c.stats).filter(([,s])=>s.g).sort((a,b)=>b[1].g-a[1].g).slice(0,5)
  box.innerHTML=pageTop('리그')+'<p class="under">'+LEAGUES[c.league]+' '+seasonName(c.season)+'</p>'+cupSwitch(c,'table')+card('순위표',standings(c),'','<a class="more" href="#league-'+c.league+'">구단 소개</a>')
    +card('다른 리그',leagueLinks(c))+movementCard(c.phase==='end'?recordDomestic(c):c.domesticOutcome?.season===c.season?c.domesticOutcome:c.lastMovement,c.phase==='end'||c.domesticOutcome?.season===c.season?'이번 시즌 승강 결과':'지난 시즌 승강 결과')+card('우리 일정','<ul class="days">'+c.days.map(line).join('')+'</ul>')+raceCard(c)+tabbar('table')
}
// The evening after: what the chat says, and where everyone goes.
const ENDINGS={
  champion:['대한민국 제패!','동네풋살에서 시작한 할라피뇨 FC가 1부 리그 정상에 올랐습니다.'],
  up:['승격!','다음 시즌은 {next}에서 뜁니다.'],stay:['잔류','다음 시즌에도 {now}에서 다시 도전합니다.'],down:['강등','다음 시즌은 {next}에서 다시 시작합니다.']}
// The day the side went up a class: what it was before, what it is now, and who came on most.
const LEAPS={1:['동네 티를 벗었습니다','동네에서 넘어지고 까지면서 배운 것이 몸에 남았습니다. 이제 FK리그2에서 뛸 만합니다.'],2:['1부에서 통하는 팀이 됐습니다','2부에서 깨지고, 다치고, 다시 뛴 시간이 전부 실력이 됐습니다.'],3:['이제 세계와 겨룹니다','망원유수지에서 시작해 대한민국 정상까지 왔습니다. 진 경기, 다친 무릎, 빤 조끼가 전부 실력이 됐습니다.'],late:['버틴 보람이 있습니다','지고 배우고를 되풀이한 시간이 한꺼번에 실력으로 나왔습니다.']}
function leapCard(c){
  const l=c.leap;if(!l||l.s!==c.season)return ''
  const [title,text]=LEAPS[l.late?'late':l.to],best=i=>l.list.map(x=>x[i]).sort((a,b)=>b-a).slice(0,8).reduce((a,b)=>a+b)/8,show=v=>insider?'<b>'+Math.round(v)+'</b>':stars(v),row=(name,a,b)=>'<li><b>'+name+'</b><span>'+show(a)+'<i class="ic up" aria-label="에서"></i>'+show(b)+'</span></li>'
  return card(title,'<p>'+text+'</p><ul class="leap">'+row('팀 평균',best(1),best(2)).replace('<li>','<li class="all">')+l.list.slice(0,5).map(x=>row(...x)).join('')+'</ul><p class="hint">다른 선수들도 함께 늘었습니다. 많이 뛴 선수일수록 더 늘었습니다.</p>','leapCard')
}
function endPage(box,c){
  const v=c.verdict,[title,text]=ENDINGS[v.kind],to=v.kind==='up'?c.league+1:v.kind==='down'?c.league-1:c.league,r=v.row
  const cell=(a,b)=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>'
  box.innerHTML=(c.world?.cur?.s===c.season&&c.world.cur.over?worldBack(c):'')+'<section class="ending '+v.kind+'">'+crest(US)+'<h1>'+title+'</h1><p>'+text.replace('{next}',LEAGUES[to]).replace('{now}',LEAGUES[c.league])+'</p></section>'+leapCard(c)
    +card('시즌 정리','<dl class="season">'+cell('최종 순위',v.place+'위')+cell('전적',r.w+'승 '+r.d+'무 '+r.l+'패')+cell('득점 : 실점',r.gf+' : '+r.ga)+(v.top?cell('팀 내 득점왕',v.top.name+' '+v.top.n+'골'):'')+(v.po?cell('플레이오프',v.po.won?'승리':'패배'):'')+(cupReach(c.cup)?cell(CUP,cupReach(c.cup)):'')+(v.goal?cell('운영진 목표',v.goal+(v.met?' 달성':' 실패')):'')+(v.prize?cell('상금',won(v.prize)):'')+(c.titles.length?cell('통산 리그 우승',c.titles.length+'회'):'')+'</dl>')+galaCard(c)+(galaOf(c)?'':prizeCard(c))
    +card('최종 순위표',standings(c))+movementCard(recordDomestic(c),'이번 시즌 전체 리그 승강 결과')+(galaOpen(c)?'<div class="foot dock low two">'+SEASONEND(c)+'</div>':worldOwed(c)?'<div class="foot dock low"><a class="primary" id="onward" href="#worldletter">시즌 마무리하기</a></div>':'<div class="foot dock low"><p class="dockNote">'+(c.term?.votes?'투표는 끝났습니다.':'다음 시즌에도 맡을지는 선수들이 투표로 정합니다.')+'</p><a class="primary" id="onward" href="#term">'+(c.term?.votes?'투표 결과 보기':'연임 투표 준비하기')+'</a></div>')
}
function leaguePage(box,i){
  const c=career,clubs=domesticIds(c,i).map(id=>id===US?{id,name:'할라피뇨 FC',note:'우리 팀. 작아도 맵다'}:clubOf(id))
  box.innerHTML='<div class="topline">'+back('career','뒤로')+'</div><h1 class="large">'+LEAGUES[i]+'</h1><p class="under">'+(c?seasonName(c.season)+' · ':'')+RULES[i].join('. ')+'</p>'+(c?card('순위표',standings(c,undefined,false,i)):'')+card('참가 구단','<ul class="clubs">'+clubs.map(x=>'<li>'+crest(x.id)+'<div><b>'+x.name+'</b><span>'+x.note+'</span></div></li>').join('')+'</ul>')+(c?card('다른 리그',leagueLinks(c,i))+tabbar('table'):'')
}
