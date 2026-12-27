/* The letter that starts it, the record of a champion, and the true ending. All three can be skipped, and none of them changes a career that is not ready for it. */
const noMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
let sceneTimer=0
const quietScene=()=>{clearTimeout(sceneTimer);sceneTimer=0}
addEventListener('hashchange',quietScene)
/* ---------- the invitation ---------- */
let letter=null
const letterLines=c=>{const w=c.world;return w.owed?.late&&!w.n?['대한민국 정상에 올랐던 할라피뇨 FC.','편지는 그때 이미 와 있었습니다. 관리실 우편함에.']:!w.n?['대한민국 정상에 오른 할라피뇨 FC.','그들의 도전은 여기서 끝나는 듯했습니다.']:w.past[0]?.reach==='champion'?['세계 챔피언이 다시 대한민국 정상에 올랐습니다.','우편함에 낯익은 봉투가 있습니다.']:['다시, 대한민국 정상에 오른 할라피뇨 FC.','이번에는 다들 우편함부터 열어 봤습니다.']}
const sayRow=(n,x)=>'<li>'+photo(member(n))+'<p><b>'+(n===COACH?coachName:n)+'</b><span>'+esc(x)+'</span></p></li>'
function letterPage(box){
  const c=career
  if(letter?.id===c.id&&worldNow(c)&&/^(draw|named)$/.test(letter.step))return letter.step==='draw'?drawPage(box,c):namedPage(box,c)
  if(!worldOwed(c)){letter=null;swapTo('office');return}
  if(letter?.id!==c.id||/^(draw|named)$/.test(letter.step))letter=c.world.draft?.length?{id:c.id,step:'pick',pick:'go',open:true}:{id:c.id,step:noMotion()?'mail':'dark',open:noMotion()}
  if(letter.step==='pick'){quietScene();return pickPage(box,c)}
  quietScene();const lines=letterLines(c),go=(step,open)=>{letter.step=step;letter.open=!!open;letterPage(box);toY(0)}
  if(letter.step==='dark'){
    box.innerHTML='<section class="wDark" id="wDark"><button class="quiet" id="skipScene">건너뛰기</button><div>'+lines.map((t,i)=>'<p style="--d:'+(.7+i*2.6)+'s">'+t+'</p>').join('')+'</div></section>'
    $('skipScene').onclick=()=>go('mail',true);$('wDark').onclick=e=>{if(!e.target.closest('button'))go('mail')};sceneTimer=setTimeout(()=>go('mail'),7200);return
  }
  const d=worldDate(c,0),again2=c.world.n>0,intro=again2?['감독님 또 왔습니다.',c.world.past[0]?.reach==='champion'?'올해는 저희가 지키러 가는 거랍니다.':'이번에는 스팸 아닌 거 압니다.']:['감독님 이거 스팸메일 아닌 것 같습니다.','브라질이랍니다.']
  box.innerHTML='<section class="wLetter">'+globeArt()+(letter.open?'<article class="mail open">':'<button class="mail" id="openMail">')+worldSeal()+'<dl><div><dt>발신</dt><dd>WFCC Organizing Committee</dd></div><div><dt>제목</dt><dd><b>Official Invitation</b><br>World Futsal Champions Cup</dd></div></dl>'
    +(letter.open?'<p class="mailText">'+(again2&&c.world.past[0]?.reach==='champion'?'세계 챔피언':'대한민국 챔피언')+' 할라피뇨 FC의 '+WFCC+' 출전을 공식 초청합니다.</p><ul class="mailFacts"><li>개최지 <b>브라질 '+WORLD_CITY+'</b></li><li>참가 <b>8개 구단</b></li><li>개막 <b>'+(d.getMonth()+1)+'월 '+d.getDate()+'일</b></li></ul></article>':'<span class="mailTap">새 메일이 도착했습니다. 눌러서 읽기</span></button>')
    +(letter.open?'<ul class="wSay">'+intro.map(x=>sayRow(COACH,x)).join('')+'</ul>':'')+'</section>'
    +(letter.open?'<div class="foot dock low wGo"><button class="second" data-go2="ask">일단 선수들에게 물어본다</button><button class="primary" data-go2="go">세계대회에 도전한다</button></div>':'')
  if($('openMail'))$('openMail').onclick=()=>go('mail',true)
  box.querySelectorAll('[data-go2]').forEach(b=>b.onclick=()=>{letter.pick=b.dataset.go2;go('pick',true)})
}
// What the squad says to it, and the draw. The tournament has been opened and saved by now: whoever leaves here finds himself in the office, packing.
function drawPage(box,c){
  const w=c.world.cur,first=w.n===1,ours=w.groups[ourGroup(w)].filter(id=>id!==US),r=seeded(w.seed+'drawn'),men=mix(w.tour.filter(n=>n!==COACH),r),foe=worldClub(worldFoe({...w,stage:0})),big=[...ours].sort((a,b)=>levelOf(b)-levelOf(a))[0]
  const lines=first?[[COACH,'첫 상대는 '+clubName(foe.id)+'입니다. 한일전입니다.'],[men[0],'온천에 아이스크림에 치즈면 여행 코스 아니에요?'],[men[1],'그럼 할라피뇨는 뭔데요?'],[COACH,'매운맛이다. 가자.']]
    :[[COACH,'첫 상대는 '+clubName(foe.id)+'입니다. 제일 센 팀은 '+clubName(big)+'고요.'],[men[0],'지난번에도 이름만 듣고 배고팠는데요.'],[COACH,'먹으러 가는 거 아니다. 이기고 먹는다.']]
  box.innerHTML='<section class="wLetter">'+globeArt()+'<h1 class="large">조 추첨 결과</h1><p class="under">'+WFCC+(first?'':', '+w.n+'번째 출전')+'</p><div class="wDraw">'+w.groups.map((g,k)=>'<div class="cardbox'+(g.includes(US)?' ours':'')+'"><h2>'+GROUP_NAMES[k]+'</h2><ul>'+g.map((id,i)=>'<li class="'+(id===US?'mine':'')+'" style="--d:'+(.15+(k*4+i)*.12).toFixed(2)+'s">'+crest(id)+'<b>'+clubName(id)+'</b>'+flagFor(id)+'</li>').join('')+'</ul></div>').join('')+'</div>'
    +'<ul class="wSay">'+lines.map(([n,x])=>sayRow(n,x)).join('')+'</ul></section><div class="foot dock low"><a class="primary" href="#office">출국 준비하기</a></div>'
}
/* ---------- the record of a champion ---------- */
// Everything counted here comes out of the career itself. What was never counted is not shown.
function championFacts(c){
  const r=recordOf(c),w=c.world.cur,ever=Object.entries(c.ever||{}).filter(([n])=>member(n)),top=(i,u)=>{const l=ever.filter(x=>x[1][i]>0).sort((a,b)=>b[1][i]-a[1][i]||b[1][0]-a[1][0])[0];return l?l[0]+' '+l[1][i]+u:null}
  const mvp=w.champ===US?w.mvp||worldBest(c,w):null,from=yearOf(1),to=yearOf(c.season),as=top(3,'도움')
  return [['재임 기간',c.season+'시즌 ('+(from===to?from:from+'~'+to)+')'],['총 경기',r.n+'경기'],['승 / 무 / 패',r.w+' / '+r.d+' / '+r.l],['승률',r.n?Math.round(100*r.w/r.n)+'%':null],['총 득점',r.gf+'골'],['총 실점',r.ga+'골'],['최다 득점',top(1,'골')],['최다 도움',as&&as+(c.asFrom>1?' ('+yearOf(c.asFrom)+'년부터)':'')],['최다 출전',top(0,'경기')],['세계대회 MVP',mvp?.[1]===US?mvp[0]:null]].filter(x=>x[1])
}
function cabinetOf(c){
  const n=(l,f)=>l.filter(f).length,now=c.phase==='result'&&c.last?.cup?.champion?1:0
  return [['world',WFCC,worldStars(c)+now],['league2',LEAGUES[2],n(c.titles,t=>t.league===2)],['league1',LEAGUES[1],n(c.titles,t=>t.league===1)],['kettle',LEAGUES[0],n(c.titles,t=>t.league===0)],['cup',CUP,(c.cups||[]).length]].filter(x=>x[2])
}
function winPage(box){
  const c=career,fresh=c.phase==='result'&&!!c.last?.cup?.champion;if(!fresh&&!worldChampion(c)){swapTo('trophies');return}
  const p=c.world.past.find(x=>x.reach==='champion'),year=yearOf(fresh?c.season:p.s),stars3=Math.min(3,worldStars(c)+(fresh?1:0)),firstTime=fresh&&!worldChampion(c)
  box.innerHTML='<section class="wWin">'+globeArt()+'<img class="wCrest" src="crests/jalapeno-s'+stars3+'.svg" alt="금빛 별이 붙은 할라피뇨 FC 엠블럼"><small>'+WFCC_EN+' '+year+'</small><h1>WORLD<br>CHAMPIONS</h1><div class="wBoss">'+faceOf(c.look)+'<p><b>'+esc(c.name)+'</b><span>할라피뇨 FC 감독</span></p></div>'
    +'<ul class="wCups">'+cabinetOf(c).map(([k,t,n])=>'<li>'+trophyArt(k)+'<b>'+t+'</b><small>'+n+'회</small></li>').join('')+'</ul>'
    +'<dl class="wFacts">'+championFacts(c).map(([a,b],i)=>'<div style="--d:'+(1.5+i*.12).toFixed(2)+'s"><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl></section>'
    +'<div class="foot dock low'+(firstTime?'':' two')+'">'+(firstTime?'<a class="primary" href="#worldend">다음</a>':'<a class="second" href="#worldend">엔딩 보기</a><button class="primary" id="wOn">'+(fresh?'한국으로 돌아가기':'돌아가기')+'</button>')+'</div>'
  if($('wOn'))$('wOn').onclick=()=>{if(fresh)finishWorld(c);location.hash='office'}
}
// The final has been won and read: only now does the career move on. Doing it twice does nothing.
function finishWorld(c){if(c.phase==='result'&&c.last?.cup?.champion){leaveTie();moveOn(c);saveCareer(c)}}
/* ---------- the true ending ---------- */
const trueLines=[['모든 것은 망원유수지에서 시작되었습니다.'],['누군가는 야근 때문에 오지 못했고,','누군가는 육아 때문에 늦었습니다.','누군가는 풋살화를 두고 왔습니다.'],['그래도 우리는 매주 모였습니다.'],['그리고 마침내,','세계 정상에 올랐습니다.']]
// Four yes, seven no, everybody else undecided, whatever the size of the squad.
const nextPoll=(n=MEMBERS.length)=>{const yes=Math.min(4,n),no=Math.min(7,n-yes);return [yes,no,n-yes-no]}
let scene=0
function endingPage(box){
  const c=career;if(!(c.phase==='result'&&c.last?.cup?.champion)&&!worldChampion(c)){swapTo('office');return}
  scene=0;endingScene(box,c)
}
function endingScene(box,c){
  quietScene();const last=trueLines.length+3,next=ms=>{sceneTimer=setTimeout(()=>{if(location.hash!=='#worldend')return;scene++;endingScene(box,c)},ms)},skip='<button class="quiet" id="skipScene">건너뛰기</button>'
  const wrap=(inside,cls='')=>{box.innerHTML='<section class="wDark '+cls+'" id="wDark">'+skip+'<div>'+inside+'</div></section>'
    $('skipScene').onclick=()=>{scene=last;endingScene(box,c)};$('wDark').onclick=e=>{if(!e.target.closest('button')){scene++;endingScene(box,c)}};toY(0)}
  if(scene<trueLines.length){const l=trueLines[scene];wrap(l.map((t,i)=>'<p style="--d:'+(.5+i*1.7)+'s">'+t+'</p>').join(''));return next(3600+l.length*1700)}
  if(scene===trueLines.length){wrap('<img class="wCrest" src="crests/jalapeno-s'+Math.max(1,Math.min(3,worldStars(c)+(c.phase==='result'?1:0)))+'.svg" alt=""><h1><small>JALAPEÑO FC</small>WORLD CHAMPIONS</h1>','gold');return next(6200)}
  if(scene===trueLines.length+1){
    const [y,n,m]=nextPoll(),row=(d,who,x,extra='')=>'<li style="--d:'+d+'s">'+photo(member(who))+'<p><b>'+(who===COACH?coachName:who)+'</b><span>'+x+'</span>'+extra+'</p></li>'
    wrap('<ul class="wSay last">'+row(1.8,COACH,'다음 주 일요일 망원유수지 8시입니다.<br>참석 투표 부탁드립니다.','<span class="wPoll"><i>참석 <b>'+y+'명</b></i><i>불참 <b>'+n+'명</b></i><i>미정 <b>'+m+'명</b></i></span>')+row(4.4,'류상우','저 다음 주 불참입니다.')+row(6.2,'임동균','조끼 누구한테 있냐?')+row(8,COACH,'공도 하나 없어졌습니다.')+'</ul>');return next(11800)
  }
  if(scene===trueLines.length+2){wrap('<p class="theEnd" style="--d:1.200s">THE END.</p>');return next(4600)}
  finishWorld(c)
  box.innerHTML='<section class="wDark done"><div><img class="wCrest" src="'+crestSrc(US)+'" alt=""><p class="theEnd">THE END.</p><p>'+esc(c.name)+' 감독의 커리어는 그대로 이어집니다.</p></div></section><div class="foot dock low wGo"><a class="second" href="#home">메인 화면으로</a><a class="second" href="#hall">명예의 전당 보기</a><a class="primary" href="#office">커리어 계속하기</a></div>'
}
Object.assign(PAGES,{worldletter:letterPage,worldwin:winPage,worldend:endingPage})
