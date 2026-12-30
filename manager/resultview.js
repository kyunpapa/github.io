/* The evening after the match: the score and what it brought in one card, then what waits for an answer, where it leaves the table,
   the first words in the group chat. Everything that was reported sits below in one line each, and opens in place. */
const opened=new Set();let openFor=''
const foldRow=(k,t,gist,body,mark='')=>body?'<li><details class="foldRow"'+(opened.has(k)?' open':'')+' data-fold="'+k+'"><summary><b>'+t+(mark?'<i class="'+mark+'" aria-hidden="true"></i>':'')+'</b><span>'+gist+'</span>'+chevron+'</summary><div>'+body+'</div></details></li>':''
const others3=n=>n>1?' 외 '+(n-1)+'건':''
/* ---------- the score, the scorers, the best man, the takings ---------- */
function scoreCard(c,{h,a,s,p}){
  const l=c.last,left=l.home?0:1,mom=l.mom&&(member(l.mom.name)&&l.mom.side===0?photo(member(l.mom.name)):l.mom.side===0&&mercNamed(l.mom.name)?mercFace(mercNamed(l.mom.name)):crest(l.vs))
  const list=side=>{const m=new Map();l.goals.filter(g=>g.side===side).forEach(g=>m.set(g.name,[...(m.get(g.name)||[]),g.at]));return '<ul>'+[...m].map(([n,t])=>'<li>'+n+' <small>'+t.join(', ')+'</small></li>').join('')+'</ul>'}
  return '<section class="cardbox fixture scoreTop"><div class="versusRow">'+badge(h)+'<strong>'+s[0]+' : '+s[1]+(p?'<small>승부차기 '+p[0]+' : '+p[1]+'</small>':c.last.cup?.extra?'<small>연장 끝에</small>':'')+'</strong>'+badge(a)+'</div>'+(l.goals.length?'<div class="scored">'+list(left)+list(1-left)+'</div>':'')
    +(l.mom?'<div class="mom">'+mom+'<div><b>'+l.mom.name+'</b><span>MOM, '+((l.mom.side===0&&(nick({name:l.mom.name})||mercNamed(l.mom.name)&&'용병, '+mercNamed(l.mom.name).job))||clubName(l.vs))+'</span></div><strong>'+l.mom.mark+'</strong></div>':'')
    +(l.fans===undefined?'':'<ul class="gate"><li><small>관중</small>'+l.fans+'명</li><li><small>정산</small><span class="'+(l.net<0?'bad':'good')+'">'+signed(l.net)+'만 원</span></li><li><a href="#trust"><small>신임</small><span class="'+(l.trust<0?'bad':l.trust?'good':'')+'">'+trustName(c.trust)+(l.trust?' '+signed(l.trust):'')+'</span></a></li></ul>')+'</section>'
}
/* ---------- what waits for him tonight ---------- */
function eveningTodo(c){
  const l=deskTodo(c,false),k=supperKey(c),p=partyOf(c),soup='<i class="ic2">'+placeIcon('soup')+'</i>'
  if(!k&&!onWorld(c))l.push({w:6.500,html:'<li><details class="foeRow"'+(opened.has('supper')?' open':'')+' data-fold="supper"><summary>'+soup+'<p><b>뒤풀이</b><span>어디로 갈지 정합니다</span></p><em class="go">고르기</em></summary>'+supperCard(c)+'</details></li>'})
  else if(p&&!p.over)l.push({w:9,href:'party',pic:soup,t:'뒤풀이 진행 중',s:p.ev?'일이 벌어졌습니다':placeName(c,p.stops.at(-1).k)+'에 있습니다',tag:p.ev?'사건':'돌아가기',k:p.ev?'hot':'go'})
  return l.sort((x,y)=>y.w-x.w)
}
/* ---------- the table, only the part round us ---------- */
function rankCard(c){
  const l=c.last,move=l.before-l.after;if(l.cup||!l.others.length)return ''
  return card('순위','<p class="moved">'+(c.results.length<2?'현재 '+l.after+'위':move>0?'<em class="good">'+move+'계단 올라</em> '+l.after+'위':move<0?'<em class="bad">'+-move+'계단 내려가</em> '+l.after+'위':'그대로 '+l.after+'위')+'</p>'+standings(c,undefined,true),'rankNear','<a class="more" href="#table">전체 순위</a>')
}
/* ---------- the first two lines of the chat; the rest is read in the room ---------- */
function chatTaste(c){
  const list=chatOf(c),n=roomUnread(c),two=list.slice(0,2);if(!two.length)return ''
  return '<section class="cardbox talk taste"><header><h2>할라피뇨 단톡방</h2>'+(n?'<i class="count">'+count9(n)+'</i>':'')+'</header><ol class="chat">'+two.map(m=>'<li>'+photo(member(m.name))+'<div><small>'+m.name+'</small><p><span>'+esc(m.text)+'</span><time>'+m.at+'</time></p>'+(m.quip?'<em class="quip">'+m.quip[0]+' <b>'+m.quip[1]+'</b></em>':'')+'</div></li>').join('')+'</ol><a class="wideLink" href="#chat">'+(list.length>2?'이어서 보기':'단톡방 열기')+chevron+'</a>'+feedLine2(c)+'</section>'
}
/* ---------- the reports, one line each ---------- */
function reportFolds(c){
  const l=c.last,abroad=!!l.cup?.world,odd=!abroad&&!l.pre&&c.odd?.s===c.season?c.odd.today:[],bad=c.news.filter(n=>n.s===c.season&&n.r===roundNo(c)&&n.kind==='bad'),k=abroad?null:supperKey(c),p=partyOf(c),post=foeNow(c,'post'),huddle=huddleNoteOf(c),mercs=l.mercs||[],m0=mercs[0]&&mercOf(mercs[0].id),g=l.others[0]
  const crew=(l.helper?'<div class="crew say">'+photo(member(l.helper.name))+'<div><small>오늘의 서포터즈</small><p>'+l.helper.name+' 선수가 '+l.helper.did+'.</p></div></div>':'')+['physio','press'].map(id=>'<div class="crew say">'+photo(member(STAFF.find(s=>s.id===id).who))+'<div><small>'+staffName(id)+'</small><p>'+esc(crewLine(c,id))+'</p></div></div>').join('')+(gradeNow(c)||l.fans===undefined?'':'<p class="hint">구경꾼은 '+watchersOf(l.fans)+'</p>')
  const rows=[
    foldRow('bad','확인할 소식',bad[0]?esc(bad[0].text)+others3(bad.length):'',bad.length?'<ul class="news">'+bad.map(n=>'<li class="bad">'+esc(n.text)+'</li>').join('')+'</ul>':'','dotBad'),
    k?p?'<li><a class="foldLink" href="#party"><b>뒤풀이</b><span>'+p.stops.map(s=>placeName(c,s.k)).join(', ')+'</span>'+chevron+'</a></li>':'<li><p class="foldLink"><b>뒤풀이</b><span>'+placeName(c,k)+'</span></p></li>':'',
    foldRow('foe','상대 팀 소식',post?.x.done&&!foeJust?esc(post.t):'',post?.x.done&&!foeJust?foeCard(c,'post'):''),
    foldRow('learn','달라진 선수',l.learnt[0]?l.learnt[0].name+' '+NAME_OF[l.learnt[0].key]+(l.learnt.length>1?' 외 '+(l.learnt.length-1)+'명':''):'',l.learnt.length?'<ul class="works plain">'+l.learnt.map(x=>'<li><b>'+x.name+'</b><span>'+NAME_OF[x.key]+'</span><small class="'+(x.up===false?'bad':'good')+'">'+(x.up===false?'내림':'오름')+'</small></li>').join('')+'</ul>':''),
    bondFold(c),
    foldRow('merc',mercs.length?'용병 후기':'상대 용병',m0?m0.name+(mercs[0].mark?', 평점 '+mercs[0].mark:''):l.foe?mercOf(l.foe.id).name:'',hiredCard(c)),
    foldRow('odd','비공식 기록',odd[0]?odd[0].n+' '+esc(odd[0].t):'',abroad||l.pre?'':oddToday(c)),
    foldRow('crew','스태프 보고',esc(crewLine(c,'physio')),crew),
    foldRow('spon','스폰서 소식',(l.spon||[])[0]?esc(l.spon[0][1]):'',sponsorNews(c)),
    abroad?foldRow('games','다른 경기','결과 '+l.others.length+'경기',l.others.length?'<ul class="others">'+worldNow(c).res.at(-1).filter(m=>m.h!==US&&m.a!==US).map(worldRow).join('')+'</ul>':''):foldRow('games',l.cup?CUP_ROUNDS[l.cup.stage]+' 다른 경기':'다른 경기',!g?'':l.cup?'결과 '+l.others.length+'경기':clubName(g[0])+' '+g[2]+' : '+g[3]+' '+clubName(g[1])+(l.others.length>1?' 외':''),g?'<ul class="others">'+(l.cup?l.others.map(cupRow).join(''):l.others.map(([x,y,m,n])=>'<li><b>'+clubName(x)+'</b>'+crest(x)+'<strong>'+m+' : '+n+'</strong>'+crest(y)+'<b>'+clubName(y)+'</b></li>').join(''))+'</ul>':''),
    foldRow('huddle','경기 전 집합',huddle?huddle.replace(/<[^>]+>/g,'').replace(/^[^"]*"/,'"'):'',huddle)
  ].join('')
  return '<section class="cardbox folds"><h2>경기 뒤 소식</h2><ul>'+rows+'</ul></section>'
}
function resultPage(box,c){
  const l=c.last,[h,a]=sidesOf(c),s=l.home?l.score:[l.score[1],l.score[0]],p=l.pens&&(l.home?l.pens:[l.pens[1],l.pens[0]]),won=l.pens?l.pens[0]>l.pens[1]:l.score[0]>l.score[1],draw=!l.pens&&l.score[0]===l.score[1]
  const abroad=!!l.cup?.world,lastDay=!c.po&&!c.cupDay&&c.round+1===c.days.length,prize=trophyOf(c),q=c.cup,cupNext=!c.po&&!c.cupDay&&!lastDay&&q&&q.at<5&&c.round+1>=cupRound(c,q.at)&&q.draw.some(m=>m.includes(US)),here=c.id+'-'+c.season+'-'+c.round+'-'+(l.cup?.stage??'')+(l.pre||'')
  if(openFor!==here){openFor=here;opened.clear()}
  box.innerHTML='<h1 class="large outcome '+(won?'good':draw?'':'bad')+'">'+(abroad?worldTitle(c):prize?(l.cup?'우승!':'리그 우승!'):l.po?(c.po?.direction==='down'?(won?'잔류 확정!':'강등 확정'):(won?'승격 확정!':'승격 실패')):l.cup?(won?CUP_ROUNDS[l.cup.stage+1]+' 진출!':l.cup.stage===4?'준우승':'컵 탈락'):draw?'무승부':won?'승리!':'패배')+'</h1>'
    +scoreCard(c,{h,a,s,p})
    +(prize?card('','<div class="podiumCard">'+trophyArt(prize)+'<div><b>'+trophyName(c,prize)+'</b><span>'+TROPHY_NOTE[prize]+'</span></div></div><button class="primary full" id="liftIt">트로피 들어 올리기</button>','prize'):'')
    +deskTodoCard(c,eveningTodo(c))+(l.pre?preNote(c):'')+rankCard(c)+(abroad?worldAfter(c):l.cup?'<section class="cardbox deskNews"><a href="#cup"><i class="ic2">'+icon('cup')+'</i><p><b>'+CUP+'</b><span>'+(!l.cup.won?'이번 시즌 도전은 여기까지입니다':l.cup.stage===4?'이번 시즌 우승팀입니다':'다음은 '+CUP_ROUNDS[l.cup.stage+1]+'입니다')+'</span></p>'+chevron+'</a></section>':'')+chatTaste(c)+reportFolds(c)
    +'<div class="foot dock low"><button class="primary" id="onward">'+(abroad?worldNext(c):c.po?'시즌 결과 보기':lastDay?(playoffFor(c)?'승강 플레이오프로':'시즌 결과 보기'):l.pre?l.pre<PRE.n?'다음 연습경기로':'리그 개막전으로':c.cupDay?'리그로 돌아가기':cupNext?CUP+' '+CUP_ROUNDS[q.at]+'으로':'다음 라운드로')+'</button></div>'
  foeJust=false
  box.querySelectorAll('[data-fold]').forEach(d=>d.addEventListener('toggle',()=>opened[d.open?'add':'delete'](d.dataset.fold)))
  box.querySelectorAll('[data-supper]').forEach(b=>b.onclick=()=>{if(partyGo(c,b.dataset.supper)){saveCareer(c);swapTo('party')}})
  wireFoe(box,c,()=>{foeJust=true;resultPage(box,c)})
  if($('liftIt'))$('liftIt').onclick=()=>liftAgain(c)
  $('onward').onclick=()=>{if(l.cup?.champion){location.hash='worldwin';return}leaveTie();moveOn(c);saveCareer(c);officePage(box);toY(0)}
}
