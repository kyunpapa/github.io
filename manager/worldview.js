/* Pages of the world championship: the hub with tables and bracket, and the pieces that the office, the result page and the menu borrow.
   Everything reads from c.world; nothing here decides anything. */
const landOf=id=>id===US?'대한민국':worldClub(id).land,shortOf=id=>id===US?'할라피뇨':worldClub(id).short
const worldCup=c=>worldNow(c)||c.world?.cur||null
/* ---------- the office on tour ---------- */
const worldWhere=c=>c.cupDay.stage===0&&c.phase==='event'?'출국 전':'상파울루'
const worldSteps=c=>c.cupDay.stage===0?['출국 준비','현지 훈련','경기']:['오늘의 일','훈련','경기']
const worldRank=(c,id)=>{const w=c.world.cur,g=w.groups.findIndex(x=>x.includes(id));return flagFor(id)+(w.res.length&&w.stage<3?GROUP_NAMES[g]+' '+worldTable(w,g).find(r=>r.id===id).place+'위':landOf(id))}
function worldScout(c,vs){
  const club=worldClub(vs),q=scoutOf(c,vs),lv=staffOf(c,'analyst'),five=bestFive(q.squad,FORMATIONS[shapeOf(vs)].roles,p=>p.ca).slice(0,5),met=worldMet(c,vs)
  return '<div class="crew say">'+photo(member(STAFF[2].who))+'<div><small>'+staffName('analyst')+'</small><p>"'+club.hint+'"</p></div></div><div class="brief">'+facts([pair('등급',club.rank),pair('감독',MINDS[bossOf(vs).kind].name),pair('대형',q.shape),pair('핵심 선수',q.key.name),pair('키퍼',keeperWord(vs)),pair('강점',club.strong),pair('약점',club.weak)])+pitchOf(FORMATIONS[shapeOf(vs)].roles.map((x,i)=>lv>1?five[i].name:x),q.shape,'상대 대형 '+q.shape)+'</div><p class="hint">'+club.note+(met.length?' 지난 만남은 '+met.map(m=>m[0]+' : '+m[1]).join(', ')+'입니다.':'')+'</p>'+keeperLine(vs)+'<a class="more" href="#club-'+vs+'">구단 보고서</a>'
}
const WORLD_CLAIMS={
  event:['여권 유효 기간 확인 중','캐리어에 풋살화만 두 켤레','회사에 뭐라고 할지 고민 중','면세점 목록 작성 중','짐 다 쌌다고 함, 안 쌌음','멀티탭 챙기는 중','가족에게 허락 재확인 중','비행기 창가 자리 협상 중','목베개 빌리는 중','포르투갈어로 "패스" 검색 중','캐리어 무게 재는 중, 24.8kg','컵라면 개수 세는 중','사직서 말고 연차 신청서 쓰는 중','유니폼 빨아서 말리는 중','환전 얼마나 할지 물어보는 중','벌써 공항이라고 함'],
  train:['시차와 싸우는 중','호텔 조식 세 접시째','복도에서 볼 트래핑하다 혼남','방 카드키를 방에 두고 나옴','한국 시간으로 살고 있음','로비 와이파이 앞에서 안 움직임','현지 물갈이 조심하는 중','아레나 천장 높이 감탄 중','공이 우리 거랑 다르다고 함','선크림 발라 달라고 함','통역 앱이랑 싸우는 중','침대에서 스트레칭 중','셔틀버스 앞자리 확보','아이스박스 담당','물구나무로 시차 적응 중','이어폰 끼고 집중하는 척'],
  ready:['몸 다 풀었다고 함','애국가 1절 연습 중','관중석 보고 말수가 줄어듦','화장실 세 번째','테이핑에 진심','유니폼에 국기 만지는 중','카메라 위치 확인 중','상대 몸 푸는 거 보고 옴','물부터 다 마심','심호흡 중','떨린다는 말을 네 번 함','안 떨린다는 말을 일곱 번 함','신발 끈 다시 묶는 중','가족에게 중계 주소 보내는 중','전광판에 나온 자기 얼굴 찾는 중','파이팅 구호 정하는 중'],
  after:['얼음 구하러 감','유니폼 교환하고 후회 중','호텔까지 말이 없음','하이라이트 돌려 보는 중','파스 나눠 붙이는 중','한국에 전화하는 중','내일 뭐 먹을지 정하는 중','아직 숨이 참','상대 선수 이름 외우는 중','벌써 잠듦','빨래 순번 정하는 중','그 장면 얘기 여섯 번째','근육통을 자랑하는 중','다음 상대 영상 보는 중','버스에서 사진 정리 중','발톱 하나를 보냈다고 함'],
  home:['단체 관람 자리 맡는 중','알람 네 개 맞춤','회사 화장실에서 볼 예정','치킨 예약 완료','애들 재우고 합류 예정','단톡방에서 감독하는 중','응원 도구 제작 중','베란다 응원 금지 공지 받음','현수막 글씨 쓰는 중','연차 못 쓴 걸 아직 후회 중','중계 화면 두 개 켜 둠']}
function worldRoll(c){
  const at=c.phase==='event'||c.phase==='train'||c.phase==='ready'?c.phase:'after',r=seeded(c.world.cur.seed+'roll'+c.world.cur.stage+at),words=mix(WORLD_CLAIMS[at],r),far=mix(WORLD_CLAIMS.home,r),order=n=>MEMBERS.findIndex(p=>p.name===n)
  return {here:[...c.day.come].sort((a,b)=>order(a)-order(b)).map((name,i)=>({name,text:words[i%words.length]})),crew:c.day.out.filter(o=>o.crew).map(o=>({name:o.name,text:o.why})),rest:c.day.out.filter(o=>!o.away&&!o.crew).map(o=>({name:o.name,text:o.why,hurt:true})),far:c.day.out.filter(o=>o.away).map((o,i)=>({name:o.name,text:c.hurt[o.name]?o.why+', TV로 응원':c.world.cur.stage?far[i%far.length]:o.why}))}
}
function worldParty(c){
  const r=worldRoll(c);return card('원정 선수단','<div class="wParty">'+r.here.map(x=>photo(member(x.name))).join('')+'</div><p>'+r.here.length+'명이 '+(c.cupDay.stage===0&&c.phase==='event'?'비행기를 탑니다. ':'상파울루에 있습니다. ')+(r.rest.length?r.rest.map(x=>x.name).join(', ')+' 선수는 이번 경기에 못 나옵니다. ':'')+(r.crew.length?r.crew.map(x=>x.name).join(', ')+' 선수는 스태프로 함께 왔습니다. ':'')+r.far.length+'명은 한국에서 새벽 중계를 봅니다.</p>','','<a class="more" href="#attend">명단 보기</a>')
}
function worldAttend(box){
  const c=career,r=worldRoll(c),list=(t,l)=>l.length?card(t+' '+l.length+'명','<ul class="rollList">'+l.map(x=>'<li><a href="#member-'+member(x.name).id+'">'+photo(member(x.name))+'<b>'+x.name+'</b><span'+(x.hurt?' class="bad"':'')+'>'+esc(x.text)+'</span></a></li>').join('')+'</ul>'):''
  box.innerHTML=inner('원정 명단','office','감독실')+'<p class="under">'+WFCC+' '+WORLD_STAGES[c.cupDay.stage]+'. 등록 선수 '+c.world.cur.tour.length+'명입니다.</p>'+list('출전 가능',r.here)+list('출전 불가',r.rest)+list('스태프로 동행',r.crew)+list('한국에서 응원',r.far)+tabbar('office')
}
/* ---------- a day off instead of training ---------- */
function worldOutings(box){
  const c=career,o=goingTo&&WORLD_OUTINGS.find(x=>x.id===goingTo.id),poor=o&&(o.cost||0)>Math.max(0,c.money)
  box.innerHTML=pageTop('훈련')+'<p class="under">'+c.day.come.length+'명이 상파울루에 있습니다. 훈련 대신 활동을 하나 할 수 있습니다. 운영비 '+won(c.money)+'</p>'+modeSwitch()
    +'<div class="outings" role="group" aria-label="활동">'+WORLD_OUTINGS.map(x=>'<button data-out="'+x.id+'" aria-pressed="'+(o===x)+'">'+outIcon(x.id)+'<span><b>'+x.name+'</b><small>'+x.note+'</small></span></button>').join('')+'</div>'
    +(o?card(o.name,'<p>'+[o.cost?o.cost+'만 원':'무료',...o.by].join(', ')+'</p>'+(poor?'<p class="caution">운영비가 모자랍니다.</p>':''),'picks')+'<div class="foot dock"><button class="primary" id="goOut"'+(poor?' disabled':'')+'>'+o.name+'</button></div>':'')+tabbar('training')
  wireMode(box)
  box.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>{goingTo={id:b.dataset.out,n:0};const y=pageY();worldOutings(box);toY(y);box.querySelector('.picks')?.scrollIntoView({block:'nearest',behavior:'smooth'})})
  if($('goOut'))$('goOut').onclick=()=>{if(worldOuting(c,goingTo.id)){goingTo=null;trainMode='drill';saveCareer(c);swapTo('outing')}}
}
/* ---------- a match, a table, the bracket ---------- */
function worldRow(m){
  const on=m.x!==undefined,ko=on&&(m.ko||m.pens),w=on?ko?worldWinner(m):m.x>m.y?m.h:m.x<m.y?m.a:'':'',side=(id,last)=>{const b='<b class="'+(w&&w!==id?'gone':'')+'">'+shortOf(id)+flagFor(id)+'</b>';return last?crest(id)+b:b+crest(id)}
  return '<li class="'+(m.h===US||m.a===US?'mine':'')+'">'+side(m.h)+'<strong>'+(on?m.x+' : '+m.y+(m.pens?'<small>승부차기 '+m.pens[0]+' : '+m.pens[1]+'</small>':m.et?'<small>연장</small>':''):'vs')+'</strong>'+side(m.a,true)+'</li>'
}
function groupTable(w,g){
  const rows=worldTable(w,g),by=rows.filter(r=>r.by),done=w.res.length>2
  return '<table class="standing wTable"><thead><tr><th>순위</th><th>구단</th><th>경기</th><th>득실</th><th>승점</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(r.id===US?'us ':'')+(i<2?'up':'')+'"><td>'+r.place+'</td><td>'+crest(r.id)+'<span>'+clubName(r.id)+'</span>'+flagFor(r.id)+'</td><td>'+r.n+'</td><td>'+sign1(r.gf-r.ga)+'</td><td><b>'+r.pts+'</b></td></tr>').join('')+'</tbody></table>'
    +(by.length?'<p class="hint">'+by.map(r=>clubName(rows[r.place-2].id)+', '+clubName(r.id)+' 순서는 '+r.by+(r.by==='추첨'?'으로':'로')+' 정했습니다.').join(' ')+'</p>':done?'':w.res.length?'':'<p class="hint">각 조 1, 2위가 준결승에 나갑니다.</p>')
}
const sidesOfTie=(w,i)=>i<2?w.semis?.[i]||null:w.final||(w.semis&&w.res.length>3?w.res[3].map(worldWinner):null)
function bracket(w){
  const names=[['A조 1위','B조 2위'],['B조 1위','A조 2위'],['준결승 1 승자','준결승 2 승자']]
  const tieBox=(i,title)=>{const ids=sidesOfTie(w,i),m=i<2?w.res[3]?.[i]:w.res[4]?.[0],win=m&&worldWinner(m),row=(id,k)=>{const gone=win&&win!==id;return id?'<li class="'+(id===US?'mine ':'')+(gone?'gone':'')+'">'+crest(id)+'<b>'+shortOf(id)+'</b>'+(m?'<strong>'+(m.h===id?m.x:m.y)+(m.pens?'<small>('+(m.h===id?m.pens[0]:m.pens[1])+')</small>':'')+'</strong>':flagFor(id))+'</li>':'<li class="blank"><i></i><b>'+names[i][k]+'</b></li>'}
    return '<div class="wTie'+(i>1?' last':'')+'"><small>'+title+(m?.et&&!m.pens?', 연장':'')+'</small><ul>'+row(ids?.[0],0)+row(ids?.[1],1)+'</ul></div>'}
  return '<div class="wTree">'+tieBox(0,'준결승 1')+tieBox(1,'준결승 2')+'<svg viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0v17h100V0M100 17v17"/></svg>'+tieBox(2,'결승')+(w.champ?'<div class="wChamp">'+trophyArt('world')+'<div><small>우승</small><b>'+clubName(w.champ)+'</b></div></div>':'')+'</div>'
}
const worldHero=(c,w,line)=>'<section class="wHero">'+globeArt()+worldSeal()+'<div><small>'+WFCC_EN+'</small><h2>'+WORLD_CITY+' '+yearOf(w.s)+'</h2><p>'+line+'</p></div></section>'
/* ---------- the hub ---------- */
let worldTab=''
const WORLD_TABS=[['group','조별리그'],['ko','토너먼트'],['men','기록']]
function worldPage(box){
  const c=career,w=worldCup(c);if(!w){swapTo('office');return}
  const now=!!worldNow(c),tab=worldTab||(now&&w.stage>2||!now?'ko':'group'),mine=ourGroup(w),vs=now?worldFoe(w):null,past=c.world.past.slice(now?0:1)
  const line=now?WORLD_STAGES[w.stage]+(c.phase==='result'?' 종료':', 상대는 '+clubName(vs)):'할라피뇨 FC '+REACH[w.reach]
  const groupCard=g=>card(GROUP_NAMES[g],groupTable(w,g)+'<ul class="others wGames">'+w.days.map((d,i)=>{const m=d.filter(x=>x.g===g);return '<li class="dayHead">'+(i+1)+'차전</li>'+m.map(x=>worldRow(w.res[i]?.find(r=>r.h===x.m[0]&&r.a===x.m[1]||r.h===x.m[1]&&r.a===x.m[0])||{h:x.m[0],a:x.m[1]})).join('')}).join('')+'</ul>')
  const men=Object.entries(w.men).sort((a,b)=>b[1].g-a[1].g||b[1].as-a[1].as||b[1].n-a[1].n),top=worldScorers(c,w).slice(0,8)
  const body={group:()=>groupCard(mine)+groupCard(1-mine),
    ko:()=>card('',bracket(w))+(w.semis?'':'<p class="hint">조별리그가 끝나면 대진이 정해집니다. 비기면 연장전, 그래도 비기면 승부차기입니다. 3, 4위전은 없습니다.</p>'),
    men:()=>(top.length?card('득점 순위','<ol class="power">'+top.map(([n,g,id],i)=>'<li class="'+(id===US?'us':'')+'"><small>'+(i+1)+'</small>'+crest(id)+'<b>'+n+'</b><strong>'+g+'골</strong></li>').join('')+'</ol>'):card('득점 순위','<p>첫 경기가 끝나면 나옵니다.</p>'))
      +(men.length?card('우리 선수 기록','<table class="roster wMen"><thead><tr><th>선수</th><th>경기</th><th>골</th><th>도움</th><th>평점</th></tr></thead><tbody>'+men.map(([n,q])=>'<tr><td><a href="#member-'+member(n).id+'">'+photo(member(n))+'<span><b>'+n+'</b><small>'+posTag(member(n).pos)+(q.mom?'<em>MOM '+q.mom+'</em>':'')+'</small></span></a></td><td>'+q.n+'</td><td>'+q.g+'</td><td>'+q.as+'</td><td>'+(q.k?(q.mk/q.k).toFixed(1):'–')+'</td></tr>').join('')+'</tbody></table><p class="hint">세계대회 기록은 리그 기록과 따로 남습니다.</p>'):'')}[tab]()
  box.innerHTML=(now?pageTop('대회'):inner('세계대회'))+worldHero(c,w,line)+'<div class="seg wide" role="group" aria-label="보기">'+WORLD_TABS.map(([k,t])=>'<button data-wtab="'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</div>'+body
    +(past.length?card('지난 대회','<ul class="career">'+past.map(p=>'<li><small>'+seasonName(p.s)+'</small><div><b>'+REACH[p.reach]+'</b><span>'+p.w+'승 '+p.d+'무 '+p.l+'패'+(p.reach==='champion'?'':', 우승 '+clubName(p.champ))+'</span></div>'+(p.reach==='champion'?'<strong class="good">우승</strong>':'')+'</li>').join('')+'</ul>'):'')
    +(now?'<a class="more" href="#table-league">'+LEAGUES[c.league]+' 최종 순위</a>':'')+tabbar(now?'table':'menu')
  box.querySelectorAll('[data-wtab]').forEach(b=>b.onclick=()=>{worldTab=b.dataset.wtab;const y=pageY();worldPage(box);toY(y);box.querySelector('[data-wtab="'+worldTab+'"]').focus({preventScroll:true})})
}
addEventListener('hashchange',()=>{if(!/^#(world|table)$/.test(location.hash))worldTab=''})
/* ---------- under the final whistle ---------- */
function worldTitle(c){const q=c.last.cup,g=c.last.score;return q.stage===4?q.won?'세계 챔피언!':'준우승':q.stage===3?q.won?'결승 진출!':'4강에서 멈춤':q.out?'조별리그 탈락':q.stage===2?'4강 진출!':g[0]>g[1]?'승리!':g[0]<g[1]?'패배':'무승부'}
function worldAfter(c){
  const q=c.last.cup,w=worldCup(c),g=ourGroup(w),word=q.stage<3?q.out?GROUP_NAMES[g]+' '+q.place+'위로 대회를 마칩니다.':q.stage===2?GROUP_NAMES[g]+' '+q.place+'위. 준결승 상대는 '+clubName(w.semis.find(m=>m.includes(US)).find(x=>x!==US))+'입니다.':'지금 '+GROUP_NAMES[g]+' '+q.place+'위입니다.':''
  return card(q.stage<3?GROUP_NAMES[g]+' 순위':'대진표',(word?'<p>'+word+'</p>':'')+(q.stage<3?groupTable(w,g):bracket(w)),'wAfter','<a class="more" href="#world">대회 전체</a>')
}
const worldNext=c=>{const q=c.last.cup;return q.champion?'세계 챔피언의 기록':q.out?'한국으로 돌아가기':q.stage===2?'준결승으로':q.stage===3?'결승으로':'조별리그 '+(q.stage+2)+'차전으로'}
/* ---------- home again ---------- */
const BACK_WORDS={group:[COACH,'그래도 관광할 시간이 이틀 생겼습니다.'],semi:['임동균','형들 우리 진짜 생각보다 잘하는 거 아니야?'],runner:[COACH,'세계 2위입니다. 근데 다음 주 구장 예약은 실패했습니다.'],champion:[COACH,'세계 1위입니다. 구장 예약은 이번에도 실패했습니다.']}
function worldBack(c){
  const w=c.world.cur,p=c.world.past.find(x=>x.n===w.n),[who,x]=BACK_WORDS[w.reach];if(!p)return ''
  return '<section class="cardbox wBack">'+globeArt()+'<header><h2>'+WFCC+'</h2><strong>'+REACH[w.reach]+'</strong></header><p>'+p.w+'승 '+p.d+'무 '+p.l+'패, '+p.gf+'득점 '+p.ga+'실점'+(w.reach==='champion'?'':'. 우승은 '+clubName(w.champ))+'</p><blockquote>'+photo(member(who))+'<p><b>'+(who===COACH?coachName:who)+'</b>"'+x+'"</p></blockquote><div class="ends"><a class="more" href="#world">대진과 기록</a>'+(w.reach==='champion'?'<a class="more" href="#worldwin">챔피언의 기록</a>':'')+'</div></section>'
}
/* ---------- in the calendar, in the club finder, in the cabinet ---------- */
const worldDates=c=>worldRows(c).map(x=>{const d=worldDate(c,x.i);return '<li class="cupLine wLine'+(worldNow(c)?.stage===x.i&&!x.us?' now" aria-current="date':'')+'"><time>'+(d.getMonth()+1)+'.'+d.getDate()+'</time>'+crest(x.id)+'<div><a href="#club-'+x.id+'">'+clubName(x.id)+'</a><small>WFCC '+WORLD_STAGES[x.i]+'</small></div><strong class="'+(x.us?x.won>0?'good':x.won<0?'bad':'':'')+'">'+(x.us?(x.won>0?'승 ':x.won<0?'패 ':'무 ')+x.us.join(':'):'')+'</strong></li>'}).join('')
function worldClubPage(box,club){
  const c=career,id=club.id,s=scoutOf(c,id),lv=staffOf(c,'analyst'),next=!!worldNow(c)&&c.phase!=='result'&&rivalOf(c)===id,met=worldMet(c,id),way=club.way,five=bestFive(s.squad,FORMATIONS[shapeOf(id)].roles,p=>p.ca).slice(0,5),full=p=>club.men.find(m=>m[0]===p.name)
  box.innerHTML='<div class="topline">'+back('clubs','뒤로')+'</div><section class="clubHead">'+crest(id)+'<div><h1>'+club.name+'</h1><p class="wPlace">'+flagSvg(club.flag)+club.land+' '+club.town+', '+club.alias+'</p><p>'+club.note+'</p></div></section>'
    +card(next?'다음 상대 보고서':'스카우트 보고서','<p class="lede">"'+club.hint+'"</p>'+facts([pair('등급',club.rank),pair('감독',MINDS[bossOf(id).kind].name),pair('스타일',STYLES[club.play][0]),pair('대형',s.shape),pair('평소 지침',ordersText(ordersOf(id))||'없음'),pair('공격 전개',PATTERNS.find(x=>x[0]===attackOf(id))[1]),pair('수비 방식',DEFENCES.find(x=>x[0]===defenceFor(id))[1]),pair('강점',club.strong),pair('약점',club.weak)]))
    +card('예상 선발',lv>1?pitchOf(five.map(p=>p.name),s.shape,'예상 선발'):'<p>전력분석관이 2단계가 되면 상대 선발을 예상합니다.</p>')
    +(met.length?card('상대 전적','<ul class="works plain">'+met.map(([x,y,p])=>'<li><b>'+WFCC+'</b><small class="'+(x>y||p&&p[0]>p[1]?'good':x<y||p?'bad':'')+'">'+x+' : '+y+(p?' (승부차기 '+p.join(' : ')+')':'')+'</small></li>').join('')+'</ul>'):'')
    +card('선수단','<ul class="works plain squad wSquad">'+[...s.squad].sort((a,b)=>b.ca-a.ca).map(p=>'<li>'+worldFace(club,p.name)+'<b>'+full(p)[1]+'</b><span>'+posTag(p.pos)+(WORLD_ROLES[p.tag]?'<em>'+WORLD_ROLES[p.tag]+'</em>':'')+'</span><small>'+level(p.ca)+'</small></li>').join('')+'</ul><p class="hint">모두 이름만 비슷한 가상의 선수입니다.</p>')+tabbar('menu')
}
const champSeal=c=>champBadge(worldStars(c),yearOf(c.world.past.find(p=>p.reach==='champion').s))
function perksCard(c){
  const on=!!c.world.kit,shirt=(a,b,stripe)=>'<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M16 4 4 10l4 11 5-2v21h22V19l5 2 4-11-12-6a8 8 0 0 1-16 0z" fill="'+a+'"/>'+(stripe?'<path d="M17 14h4v26h-4zM27 14h4v26h-4z" fill="'+b+'"/>':'<path d="M16 4a8 8 0 0 0 16 0l3 1.500a11 11 0 0 1-22 0zM13 36h22v4H13z" fill="'+b+'"/><path d="m24 16 1.500 3.100 3.400.4-2.500 2.300.7 3.400-3.100-1.700-3.100 1.700.7-3.400-2.500-2.300 3.400-.4z" fill="'+b+'"/>')+'</svg>'
  return card('세계 챔피언의 특전','<div class="kitPick" id="kitPick" role="group" aria-label="경기에 입을 유니폼"><button data-kit="0" aria-pressed="'+!on+'">'+shirt('#5c0f22','#c9a24d',true)+'<b>기본 유니폼</b></button><button data-kit="1" aria-pressed="'+on+'">'+shirt('#13233f','#d6b46c')+'<b>챔피언 유니폼</b></button></div><ul class="works plain"><li><b>엠블럼 위 골드 스타</b><span>'+Math.min(3,worldStars(c))+'개</span></li><li><b>감독실 WFCC 우승컵</b><span>전시 중</span></li><li><b>망원유수지 우승 현수막</b><span>걸려 있음</span></li></ul><p class="hint">상대 유니폼과 색이 겹치면 기본 유니폼을 입습니다.</p><a class="more" href="#worldwin">챔피언의 기록</a>','perks')
}
Object.assign(PAGES,{world:worldPage})
