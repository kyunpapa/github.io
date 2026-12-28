/* The club menu: everything a manager looks after between matches. Each entry opens a page that does or shows something real. */
const ICON={
  chat:'<path d="M4 5h16v11H11l-4.5 4V16H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
  paper:'<path d="M4 5h12.500v14H6a2 2 0 0 1-2-2zM16.500 9H20v8a2 2 0 0 1-2 2h-1.500M7 8.500h6.500M7 12h6.500M7 15.500h4"/>',
  board:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16M9.5 3v3h5V3M9.5 21v-3h5v3"/><circle cx="12" cy="12" r="2.2"/>',
  report:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 17v-3M12 17v-6M15 17v-4"/>',
  cone:'<path d="M9.5 4h5l5 16h-15zM7.8 10h8.4M6.3 15h11.4M2.5 20h19"/>',
  cross:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  coin:'<rect x="3" y="6" width="18" height="12.5" rx="2.5"/><circle cx="12" cy="12.2" r="2.6"/><path d="M6.5 9.5v0M17.5 15v0"/>',
  staff:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.4-4 2.7-6 6-6s5.6 2 6 6M15.5 5.700a3 3 0 0 1 0 5.600M17 14c2.3.5 3.7 2.4 4 5.5"/>',
  me:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500c.5-4.6 3.4-7 7.5-7s7 2.4 7.5 7"/>',
  hand:'<path d="M3 12.5 7 8l5 2.500L17 8l4 4.500M7 16l3 2.5 2-1.5 2 1.5 3-2.5"/>',
  cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500C3.5 9 5 11 7.5 11M17 5.500h3.500C20.5 9 19 11 16.5 11M12 14v4M8 20.500h8"/>',
  sun:'<path d="M4 20h16M12 20V9M12 9C9 5 5 6 4 9c3-1 5-1 8 0zM12 9c3-4 7-3 8 0-3-1-5-1-8 0zM12 9c-2 1-4 3-4 6M12 9c2 1 4 3 4 6"/>',
  eye:'<circle cx="7" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><path d="M11 14c.6-.6 1.4-.6 2 0M4 12l2-6h2.500M20 12l-2-6h-2.5"/>',
  find:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  globe:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 2.500 4 5.500 4 8.500s-1 6-4 8.500c-3-2.500-4-5.500-4-8.500s1-6 4-8.500z"/>',
  shield:'<path d="M12 3 4.5 5.500v6c0 4.5 3 7.5 7.5 9.5 4.5-2 7.5-5 7.5-9.500v-6z"/>',
  star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.900L12 16.900l-5.2 2.8 1-5.900L3.5 9.700l5.9-.8z"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M18.4 5.600l-2.1 2.100M7.7 16.300l-2.1 2.1"/>',
  load:'<path d="M12 15.500V4M7.500 8.500 12 4l4.500 4.500M4.500 19.500h15"/>',
  help:'<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.600a2.400 2.400 0 1 1 3.500 2.100c-.8.400-1.200.9-1.200 1.800M12 16.500v.01"/>',
  door:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M7 7h2M7 10h2M15 7h2M15 10h2M9 14.500v.01M15 14.500v.01"/>',
  card:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.3-1.700 1.400-2.500 3-2.500s2.700.8 3 2.500M14.500 10h3.500M14.500 13.500h3.500"/>',
  ballot:'<path d="M4 13h16v7.500H4zM8 13V4h8v9M10.300 8.300l1.300 1.400 2.300-2.700"/>',
  photo:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 17 5-4 3.500 2.500L16 12l4.500 4"/>',
  save:'<path d="M12 3.500v11M7.5 10.5 12 15l4.5-4.500M4.5 19.500h15"/>',
  book:'<path d="M12 6.500C10 5 7 4.5 3.5 5v13.500c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500zM12 6.500V20"/>',
  out:'<path d="M10 4H5v16h5M14 8l4 4-4 4M9 12h9"/>',
  chart:'<path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6"/>',megaphone:'<path d="M4 10v4h3l9 5V5L7 10zM19 9.500c1 1.5 1 3.5 0 5"/>'}
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>'
const rowLink=(to,i,name,value='',kind='')=>'<li><a href="#'+to+'">'+icon(i)+'<span>'+name+'</span>'+(value!==''?'<small class="'+kind+'">'+value+'</small>':'')+'</a></li>'
const listCard=(title,rows)=>'<section class="group"><h2>'+title+'</h2><ul class="links">'+rows.join('')+'</ul></section>'
const pair=(a,b,k='')=>'<li><span>'+a+'</span><b class="'+k+'">'+b+'</b></li>',facts=rows=>'<ul class="facts">'+rows.join('')+'</ul>'
const inner=(title,to='menu',text='메뉴')=>'<div class="topline">'+back(to,text)+'</div><h1 class="large">'+title+'</h1>'
const unread=c=>Math.min(c.news.length,Math.max(0,(c.sent||0)-(c.read||0)))
const signed=v=>(v>0?'+':v<0?'-':'')+Math.abs(Math.round(v))
const trustKind=v=>v>=62?'good':v>=42?'':v>=22?'warn':'bad'
const nobody=text=>'<p class="under">'+text+'</p>'

function menuPage(box){
  const c=career,hurt=Object.keys(c.hurt).length,grown=MEMBERS.filter(p=>careerPlayer(c,p.name).ca>p.ca).length,r=recordOf(c),n=unread(c)
  box.innerHTML=pageTop('메뉴')+'<p class="under">할라피뇨 FC, '+dayText(dateOf(c))+'</p><a class="saveTop" href="#save">'+icon('save')+'<span><b>세이브 파일 내보내기</b>'+(c.unsaved?'자동 저장이 막혀 있습니다':'자동 저장 중')+', 마지막 백업 '+(c.filed?clockNow(c.filed):'없음')+'</span>'+chevron+'</a>'
    // Four short lists instead of one long one. A pill is a count of what he has not seen; everything else on the right is a state, in plain words.
    +listCard('소식',[rowLink('chat','chat','할라피뇨 단톡방',roomUnread(c)?badge99(roomUnread(c)):'',roomUnread(c)?'badge':''),rowLink('inbox','mail','받은 편지함',n?badge99(n):'',n?'badge':''),rowLink('feed','paper','모두의 풋살',feedNew(c)?'NEW':'',feedNew(c)?'badge fresh':'')])
    +listCard('팀',[rowLink('tactics','board','전술',FORMATIONS[c.plan.shape].name+' '+STYLES[c.plan.style][0]),rowLink('report','report','팀 전력 보고서','전력 '+(1+powerRank(c).findIndex(x=>x.id===US))+'위'),rowLink('growth','cone','육성 허브',grown?grown+'명 성장':''),rowLink('room','door','라커룸',c.issues.length?'면담 '+c.issues.length+'건':moodOfRoom(c).t,c.issues.length?'warn':''),rowLink('medical','cross','메디컬 센터',hurt?'부상 '+hurt+'명':'이상 없음',hurt?'bad':''),rowLink('mercbook','card','용병 수첩',Object.values(c.mercs||{}).filter(x=>x.met).length+' / '+MERCS.length)])
    +listCard('대회',[rowLink('fixtures','cal','경기 일정',c.po?'플레이오프':onWorld(c)?'WFCC '+WORLD_STAGES[c.cupDay.stage].replace('조별리그 ',''):c.cupDay?.pre?'연습경기':c.cupDay?'컵 '+CUP_ROUNDS[c.cupDay.stage]:(Math.min(c.round+1,c.days.length))+' / '+c.days.length),rowLink('cup','cup',CUP,cupReach(c.cup),c.cup?.won?'good':''),...(c.world?.n?[rowLink('world','globe',WFCC,worldNow(c)?'진행 중':REACH[c.world.past[0]?.reach]||'',worldNow(c)?'fresh2':c.world.past[0]?.reach==='champion'?'good':'')]:[])])
    +listCard('운영',[rowLink('money','coin','재정',won(c.money),c.money<0?'bad':''),rowLink('sponsor','megaphone','스폰서',c.spon?.offers.length?'제안 '+c.spon.offers.length+'건':dealsOn(c).length?dealsOn(c).length+'곳':'',c.spon?.offers.length?'fresh2':''),rowLink('staff','staff','스태프',STAFF.length+'명'),rowLink('album','photo','추억 앨범',c.memories.length?c.memories.length+'장':'')])
    +listCard('감독',[rowLink('boss','me','감독 프로필과 경력',r.n?r.w+'승 '+r.d+'무 '+r.l+'패':''),rowLink('trust','hand','운영진의 신임과 요청',trustName(c.trust),trustKind(c.trust)),rowLink('term','ballot','연임 여론',c.over?'임기 종료':worldOwed(c)?'':c.phase==='end'?'투표할 때입니다':'찬성 '+pollOf(c).by[2]+' / '+MEMBERS.length,c.phase==='end'&&!c.over&&!worldOwed(c)?'fresh2':''),rowLink('odds','chart','비공식 기록실',(x=>x?oddById('late').icon+' '+x.n:'')(oddLead(c,'late'))),rowLink('trophies','cup','트로피와 업적',Object.keys(c.done).length+' / '+medalsShown(c).length),rowLink('holiday','sun','휴가')])
    +listCard('검색',[...(c.phase==='end'?[]:[rowLink('club-'+rivalOf(c),'eye','다음 상대 스카우트',clubName(rivalOf(c)))]),rowLink('clubs','shield','구단 찾기'),rowLink('players','find','선수 검색')])
    +listCard('게임',[rowLink('notice','book',yearOf(c.season)+' 운영 안내'),rowLink('settings','gear','설정'),rowLink('load','load','저장된 커리어 불러오기'),rowLink('hall','star','명예의 전당'),'<li><button id="menuHelp">'+icon('help')+'<span>설명서</span></button></li>',rowLink('home','out','처음 화면으로')])+tabbar('menu')
  $('menuHelp').onclick=()=>$('help').click()
}
function inboxPage(box){
  const c=career,fresh=unread(c)
  box.innerHTML=inner('받은 편지함')+(c.news.length?card('','<ul class="news letters">'+c.news.map((n,i)=>'<li class="'+n.kind+(i<fresh?' new':'')+'"><small>'+seasonName(n.s)+', '+roundText(n.r)+'</small>'+esc(n.text)+'</li>').join('')+'</ul>'):nobody('아직 받은 소식이 없습니다.'))+tabbar('menu')
  if(fresh){c.read=c.sent;saveCareer(c)}
}
const pitchOf=(names,shape,note)=>'<div class="mini" role="img" aria-label="'+note+'">'+SPOTS[shape].map(([x,y],i)=>'<span style="left:'+x+'%;top:'+y+'%"><i></i>'+names[i]+'</span>').join('')+'<span style="left:50%;top:93%"><i class="gk"></i>골키퍼</span></div>'
let told2=''
function tacticsPage(box){
  const c=career,f=FORMATIONS[c.plan.shape],ok=c.phase==='ready'||c.phase==='train'||c.phase==='event',pool=[...c.day.come.map(n=>careerPlayer(c,n)).map(p=>({...p,energy:fitOf(c,p.name)})),...mercsHere(c)].map(p=>({...p,cond:c.day.cond[p.name]??2})),value=p=>p.ca+9.5*CONDITIONS[p.cond].lift-Math.max(0,70-p.energy)*.65,five=ok&&pool.length>4?bondFive(bestFive(bondWear(c,pool),f.roles,value),f.roles,value).slice(0,5):[]
  const names=five.length?five:null
  box.innerHTML=inner('전술')+(told2?'<div class="crew coach told2">'+photo(member(COACH))+'<div><small>'+coachName+'</small><p>'+esc(told2)+'</p></div></div>':'')+'<section class="cardbox orders" id="brief2">'+orderPanel(c.plan,{names,bonds:names?c:null,know:c.know,coach:c.phase!=='end'})+'</section>'
    +(names?'<p class="hint">선수 이름은 오늘 나온 선수로 짠 추천 선발입니다. 전담 마크와 파워플레이는 경기 중에 정합니다.</p>':'')+tabbar('menu')
  const again=()=>{saveCareer(c);const y=pageY();tacticsPage(box);toY(y)}
  wireOrders($('brief2'),{draw:again,set(key,v,onPlan){if(key==='shape')reshape(c.plan,v);else if(onPlan)c.plan[key]=v;else c.plan.orders={...c.plan.orders,[key]:v};told2='';again()},pivot(i,v){setPivot(c.plan,i,names?.[i]?.name,v);again()},post:i=>openDuty(i,{plan:()=>c.plan,team:()=>five,done:again}),seat(){five.forEach((p,i)=>seatDuty(c.plan,p.name,i));again()},advise(){const a=coachOrders(c);c.plan.orders={...a.orders};told2=a.say+' ('+ordersText(a.orders)+')';again();toY(0)}})
}
function reportPage(box){
  const c=career,areas=compare(c),order=[...areas].sort((a,b)=>a.rank-b.rank),power=powerRank(c),all=MEMBERS.map(p=>careerPlayer(c,p.name)),by=pos=>all.filter(p=>p.pos===pos).sort((a,b)=>b.ca-a.ca)
  box.innerHTML=inner('팀 전력 보고서')
    +card('','<p class="lede">'+josa(order[0].name,'이','가')+' 가장 강하고, '+josa(order.at(-1).name,'이','가')+' 가장 약합니다.</p>'+'<ul class="areas">'+areas.map(x=>'<li><span>'+x.name+'</span><i style="--v:'+limit((x.us-6)*10,4,100)+'%;--m:'+limit((x.avg-6)*10,4,100)+'%"></i><b>'+x.of+'팀 중 '+x.rank+'위</b></li>').join('')+'</ul><p class="hint">세로 선은 리그 평균입니다.</p>')
    +card('리그 전력 순위','<ol class="power">'+power.map((x,i)=>'<li class="'+(x.id===US?'us':'')+'"><small>'+(i+1)+'</small>'+crest(x.id)+'<b>'+clubName(x.id)+'</b><strong>'+level(x.v)+'</strong></li>').join('')+'</ol><p class="hint">포지션에 필요한 능력치를 상위 8명으로 평균 낸 값입니다.</p>')
    +card('포지션별 선수층',['공격','미드','수비'].map(pos=>{const l=by(pos);return '<h3>'+posTag(pos)+l.length+'명</h3><p class="depth">'+l.slice(0,4).map(p=>'<a href="#member-'+p.id+'">'+p.name+' '+level(p.ca)+'</a>').join('')+'</p>'}).join(''))+tabbar('menu')
}
function growthPage(box){
  const c=career,list=MEMBERS.map(p=>{const q=careerPlayer(c,p.name),g=c.grow[p.name]||{},best=Object.entries(g).sort((a,b)=>b[1]-a[1])[0];return {p,q,up:q.ca-p.ca,best,sum:Object.values(g).reduce((a,b)=>a+b,0)}}).sort((a,b)=>b.up-a.up||b.sum-a.sum),coach=staffOf(c,'coach')
  box.innerHTML=inner('육성 허브')+card('',facts([pair('성장한 선수',list.filter(x=>x.up>0).length+'명'),pair('가장 많이 성장',list[0].up?list[0].p.name+(insider?' +'+list[0].up:''):'아직 없음',list[0].up?'good':''),pair('능력이 떨어진 선수',list.filter(x=>x.up<0).length+'명'),pair('메인 코치',COACH+', '+coach+'단계')])+'<p class="hint">별은 코치가 본 포텐셜입니다. 진한 별까지는 확실하고, 옅은 별은 기대치입니다. 코치 단계가 오르면 더 정확해집니다. 새 게임을 시작하면 포텐셜이 모두 바뀝니다.</p>'+'<a class="more" href="#training">훈련 정하기</a>')
    +card('선수별 성장','<ul class="works growth">'+list.map(x=>{const f=focusOf(c,x.p.name);return '<li><a href="#member-'+x.p.id+'"><b>'+x.p.name+'</b><span>'+(x.best&&x.best[1]>=.3?NAME_OF[x.best[0]]+' 성장 중':FOCUS.find(q=>q[0]===f.key)[1])+'</span><small>'+(insider?x.q.ca:'')+delta(x.up,'em')+potStars(...Object.values(glimpse(c,x.p.name)))+'</small></a></li>'}).join('')+'</ul>')+tabbar('menu')
}
function medicalPage(box){
  const c=career,hurt=Object.entries(c.hurt),tired=MEMBERS.filter(p=>!c.hurt[p.name]&&fitOf(c,p.name)<75).sort((a,b)=>fitOf(c,a.name)-fitOf(c,b.name)),lv=staffOf(c,'physio')
  box.innerHTML=inner('메디컬 센터')+card('부상자',hurt.length?'<ul class="works">'+hurt.map(([n,h])=>'<li><a href="#member-'+member(n).id+'"><b>'+n+'</b><span>'+h.what+'</span><small class="bad">'+h.n+'라운드</small></a></li>').join('')+'</ul>':'<p>다친 선수가 없습니다.</p>')
    +card('쉬어야 할 선수',tired.length?'<ul class="works">'+tired.map(p=>{const f=fitOf(c,p.name),hard=focusOf(c,p.name).load===2;return '<li><a href="#member-'+p.id+'"><b>'+p.name+'</b><span>'+(hard?'개인 훈련이 너무 셉니다':f<55?'이번 경기는 쉬는 게 좋습니다':'강한 훈련은 피하세요')+'</span><small class="'+tone(f)+'">체력 '+Math.round(f)+'%</small></a></li>'}).join('')+'</ul>'+'<button class="second full" id="ease">지친 선수 개인 훈련 쉬게 하기</button>':'<p>모두 뛸 준비가 됐습니다.</p>')
    +card('트레이너','<div class="crew say">'+photo(member(STAFF[1].who))+'<div><small>'+staffName('physio')+', '+lv+'단계</small><p>'+STAFF[1].gives[lv-1]+'</p></div></div><a class="more" href="#staff">스태프 보기</a>')+tabbar('menu')
  if($('ease'))$('ease').onclick=()=>{tired.forEach(p=>c.focus[p.name]={...focusOf(c,p.name),load:0});saveCareer(c);$('ease').textContent='쉬게 했습니다';$('ease').disabled=true}
}
function fixturesPage(box){
  const c=career
  const row=(d,i)=>{const m=d.find(x=>x.includes(US)),o=m.find(x=>x!==US),r=c.results[i]?.find(x=>x[0]===US||x[1]===US),us=r&&(r[0]===US?[r[2],r[3]]:[r[3],r[2]]),w=us&&(us[0]>us[1]?['승','good']:us[0]<us[1]?['패','bad']:['무','']),day=dateOf({...c,po:null,cupDay:null},i),sky=weatherOf(c,i)
    return '<li'+(i===c.round&&!r&&!c.cupDay?' class="now" aria-current="date"':'')+'><time>'+(day.getMonth()+1)+'.'+day.getDate()+'</time>'+crest(o)+'<div><a href="#club-'+o+'">'+clubName(o)+'</a><small>'+(m[0]===US?'홈':'원정')+(r?'':i<=c.round+1?', '+sky.text+' '+sky.temp+'도':'')+'</small></div><strong class="'+(w?w[1]:'')+'">'+(r?w[0]+' '+us.join(':'):'')+'</strong></li>'+cupDates(c,i+1)}
  box.innerHTML=inner('경기 일정')+'<p class="under">'+LEAGUES[c.league]+' '+seasonName(c.season)+', 리그는 일요일, 컵은 수요일</p>'+card('','<ul class="dates">'+preRows(c)+c.days.map(row).join('')+(c.world?.cur?worldDates(c):'')+'</ul>')+yearCard(c)+soccerCard(c)+scrimCard(c)+tabbar('menu')
}
function moneyPage(box){
  const c=career,b=c.bills[0],book=Object.entries(c.book).sort((a,z)=>z[1]-a[1]),sum=book.reduce((a,x)=>a+x[1],0),list=l=>'<ul class="facts">'+l.map(([n,v])=>pair(n,signed(v)+'만 원',v>0?'good':'bad')).join('')+'</ul>'
  box.innerHTML=inner('재정')+card('','<p class="big purse">'+won(c.money)+purseMark(c)+'</p><p class="under">운영비 잔액, 계좌 관리 김선엽'+(purseTrend(c)?'. 옆의 작은 숫자는 지난 경기일과 비교한 금액입니다':'')+'</p>')
    +(b?card(roundText(b.r)+' 정산',list(b.rows)+'<p class="total"><span>합계</span><b class="'+(b.net<0?'bad':'good')+'">'+signed(b.net)+'만 원</b></p>'):'')
    +(book.length?card('이번 시즌',list(book)+'<p class="total"><span>합계</span><b class="'+(sum<0?'bad':'good')+'">'+signed(sum)+'만 원</b></p>'):card('','<p>첫 경기가 끝나면 정산 내역이 나옵니다.</p>'))
    +'<p class="hint">1월과 7월에 회비가 들어오고 구장 예약비가 먼저 나갑니다. 위 리그로 가면 입장 수입과 후원이 생깁니다. 모은 돈으로 스태프를 교육 보낼 수 있습니다.</p>'+tabbar('menu')
}
function staffPage(box){
  const c=career
  box.innerHTML=inner('스태프')+'<p class="under">운영비 '+won(c.money)+'. 모두 우리 선수라 급여는 없습니다.</p>'+STAFF.map(s=>{const n=staffOf(c,s.id),cost=HIRE[n];return card('','<div class="crew">'+photo(member(s.who))+'<div><small>'+s.job+'</small><h2>'+s.who+'</h2><p>'+s.does+' '+n+'단계, '+s.gives[n-1]+'</p></div><span class="pips" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></div>'+(n<3?'<button class="second full" data-hire="'+s.id+'"'+(c.money<cost?' disabled':'')+'>'+(n+1)+'단계 교육 보내기'+', '+cost+'만 원</button><p class="hint">'+s.gives[n]+(c.money<cost?'. '+Math.ceil(cost-c.money)+'만 원 모자랍니다':'')+'</p>':'<p class="hint">최고 단계입니다.</p>'))}).join('')+tabbar('menu')
  box.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{if(hire(c,b.dataset.hire)){medals(c);saveCareer(c);const y=pageY();staffPage(box);toY(y)}})
}
let answered=''
function trustPage(box){
  const c=career,wait=askWait(c),at=c.results.length?placeOf(c):0
  box.innerHTML=inner('운영진의 신임')+card('','<p class="big '+trustKind(c.trust)+'">'+trustName(c.trust)+'</p>'+'<div class="gauge" role="img" aria-label="신임 '+Math.round(c.trust)+'점"><i style="width:'+Math.round(c.trust)+'%"></i></div>'+facts([pair('이번 시즌 목표',goalText(c)),pair('현재 순위',at?at+'위':'시작 전',at?(at<=goalOf(c)?'good':'warn'):''),pair('운영비',won(c.money),c.money<0?'bad':'')])+'<p class="hint">이기면 오르고 지면 내려갑니다. 목표를 채우면 시즌이 끝날 때 크게 오릅니다.</p>')
    +committeeCard()+card('운영진에 요청','<p id="answered" role="status">'+(answered||(onWorld(c)?'운영진도 전부 브라질에 와 있습니다. 돌아가서 요청해 주세요.':wait?wait+'라운드 뒤에 다시 요청할 수 있습니다.':'세 라운드에 한 번 요청할 수 있습니다.'))+'</p><ul class="asks">'+REQUESTS.map(q=>{const p=askChance(c,q.id);return '<li><button data-ask="'+q.id+'"'+(wait||seasonShut(c)?' disabled':'')+'><b>'+q.name+'</b><span>'+q.by+' 운영진. '+q.note+'</span><small>가능성 '+(p>.75?'높음':p>.45?'반반':'낮음')+'</small></button></li>'}).join('')+'</ul>')+tabbar('menu')
  answered=''
  box.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{answered=ask(c,b.dataset.ask);saveCareer(c);const y=pageY();trustPage(box);toY(y)})
}
const KIND={champion:'우승',up:'승격',stay:'잔류',down:'강등'}
function bossPage(box){
  const c=career,r=recordOf(c),l=cleanLook(c.look),tops=Object.entries(c.ever).sort((a,b)=>b[1][1]-a[1][1]||b[1][0]-a[1][0]).slice(0,5)
  box.innerHTML='<div class="topline">'+back('menu','메뉴')+'</div><section class="bossCard">'+faceOf(c.look)+'<div><h1>'+esc(c.name)+'</h1><p>'+(l.photo?'할라피뇨 FC 감독':BOSSES[l.who][1])+'</p><p>'+LEAGUES[c.league]+' '+seasonName(c.season)+'</p></div>'+(worldChampion(c)?champSeal(c):'')+'</section>'
    +(c.meet?.words?card('선수들이 부르는 이름','<p class="lede">"'+c.meet.tag+'"</p>'+facts([pair('우리 팀은',GOALS2.find(x=>x.k===c.meet.way).name),pair('규칙',RULES2.find(x=>x.k===c.rule).name)]),'','<a class="more" href="#meeting">첫 미팅 다시 보기</a>'):'')
    +card('통산 기록',facts([pair('경기',r.n),pair('승 / 무 / 패',r.w+' / '+r.d+' / '+r.l),pair('승률',r.n?Math.round(100*r.w/r.n)+'%':'–'),pair('득점 / 실점',r.gf+' / '+r.ga),pair('리그 우승',c.titles.length+'회'),pair('컵 우승',(c.cups||[]).length+'회'),...(c.world?.n?[pair('세계대회',c.world.n+'회 출전, '+worldTally(c)),...(worldChampion(c)?[pair('세계대회 우승',worldStars(c)+'회','good')]:[])]:[]),pair('승격',c.past.filter(p=>p.kind==='up').length+'회')]))
    +card('시즌별 경력',c.past.length?'<ul class="career">'+[...c.past].reverse().map(p=>'<li><small>'+seasonName(p.season)+'</small><div><b>'+LEAGUES[p.league]+' '+p.place+'위</b><span>'+p.w+'승 '+p.d+'무 '+p.l+'패'+(p.top?', 득점왕 '+p.top.name+' '+p.top.n+'골':'')+(p.cup?', 컵 '+p.cup:'')+'</span></div><strong class="'+(p.kind==='down'?'bad':p.kind==='stay'?'':'good')+'">'+KIND[p.kind]+'</strong></li>').join('')+'</ul>':'<p>첫 시즌을 마치면 기록이 남습니다.</p>')
    +(tops.length?card('나의 선수들','<ul class="works">'+tops.map(([n,e])=>'<li><a href="#member-'+member(n)?.id+'"><b>'+n+'</b><span>'+e[0]+'경기'+(e[2]?', MOM '+e[2]+'회':'')+'</span><small>'+e[1]+'골</small></a></li>').join('')+'</ul>'):'')+tabbar('menu')
}
function trophiesPage(box){
  const c=career,ups=c.past.filter(p=>p.kind==='up')
  const shelf=[...(c.world?.past||[]).filter(p=>p.reach==='champion').map(p=>['world',WFCC+' 우승',seasonName(p.s)]),...(c.cups||[]).map(t=>['cup',CUP+' 우승',seasonName(t.season)]),...c.titles.map(t=>[LEAGUE_PRIZE[t.league],LEAGUES[t.league]+' 우승',seasonName(t.season)+'']),...ups.filter(p=>p.place!==1).map(p=>['shield',LEAGUES[p.league+1]+' 승격',seasonName(p.season)+''])]
  box.innerHTML=inner('트로피와 업적')+card('진열장',shelf.length?'<ul class="shelf">'+shelf.map(([i,a,b])=>'<li>'+(i==='shield'?icon(i):trophyArt(i))+'<b>'+a+'</b><small>'+b+'</small></li>').join('')+'</ul>':'<p>아직 비어 있습니다. 동네풋살 우승부터 시작입니다.</p>')
    +(worldChampion(c)?perksCard(c):'')+(c.hall.length?card('역대 시상',c.hall.map(h=>'<h3>'+seasonName(h.s)+'</h3><ul class="facts">'+h.list.map(a=>pair(AWARDS.find(x=>x.id===a.id).name,a.who+', '+a.v)).join('')+'</ul>').join('')):'')
    +card('업적 '+Object.keys(c.done).length+' / '+medalsShown(c).length,'<ul class="medals">'+medalsShown(c).map(([id,name,note])=>'<li class="'+(c.done[id]?'on':'')+'">'+icon('star')+'<div><b>'+name+'</b><span>'+note+'</span></div><small>'+(c.done[id]||'')+'</small></li>').join('')+'</ul>')+tabbar('menu')
  if($('kitPick'))$('kitPick').onclick=e=>{const b=e.target.closest('[data-kit]');if(!b)return;c.world.kit=b.dataset.kit==='1';saveCareer(c);const y=pageY();trophiesPage(box);toY(y)}
}
// Time off: the assistant answers the phone, trains, picks the side and plays the matches.
let away=false
async function goAway(rounds,note){
  const c=career;away=true
  try{
    for(let i=0;i<rounds&&away&&c.phase!=='end';){
      if(c.phase==='result'){moveOn(c);continue}
      if(c.phase==='event')answerEvent(c,Math.random()*2|0)
      if(c.phase==='train'){delegate(c);const tired=c.day.come.filter(n=>fitOf(c,n)<74).length;train(c,tired>c.day.come.length*.4?'rest':pickOne(['attack','pass','guard','match']),1)}
      if(c.phase==='ready'){await quickTie(c,()=>{});const l=c.last;note(roundText(roundNo(c))+' '+clubName(l.vs)+' '+l.score.join(' : '),l.result);i++}
      if(i<rounds||c.phase==='end')if(c.phase==='result')moveOn(c)
    }
  }finally{away=false;saveCareer(c)}
}
function holidayPage(box){
  const c=career,left=c.phase==='end'?0:c.days.length-c.round
  box.innerHTML=inner('휴가')+card('',c.phase==='end'?'<p>시즌이 끝났습니다. 연임 투표를 앞두고 휴가를 가면 표가 떨어집니다.</p>':onWorld(c)?'<p>세계대회 중에는 자리를 비울 수 없습니다. 다들 연차를 쓰고 왔습니다.</p>':tiePlaying(c)?'<p>경기가 진행 중입니다. 경기를 마치고 떠나세요.</p>':'<p class="lede">자리를 비우는 동안 '+coachName+'가 훈련과 경기를 맡습니다.</p><p>선발과 전술은 지금 정해 둔 대로 갑니다. 중간에 돌아올 수 있습니다.</p><div class="answers">'+[[1,'한 경기만 쉰다'],[3,'세 경기 쉰다'],[99,'시즌이 끝날 때까지 쉰다']].filter(x=>x[0]===1||left>1).map(([n,t])=>'<button data-away="'+n+'">'+t+'</button>').join('')+'</div>')+'<div id="postcards"></div>'+tabbar('menu')
  box.querySelectorAll('[data-away]').forEach(b=>b.onclick=async()=>{
    leaveTie();box.querySelector('.cardbox').innerHTML='<p class="lede" role="status" id="awayNote">'+coachName+'가 팀을 맡고 있습니다.</p><button class="second full" id="comeBack">지금 돌아가기</button>'
    $('comeBack').onclick=()=>{away=false;$('comeBack').disabled=true};const cards=$('postcards');cards.innerHTML='<section class="cardbox"><h2>'+coachName+'의 문자</h2><ul class="works plain" id="texts"></ul></section>'
    await goAway(+b.dataset.away,(t,w)=>{const u=$('texts');if(u)u.insertAdjacentHTML('beforeend','<li><b>'+t+'</b><small class="'+(w==='w'?'good':w==='l'?'bad':'')+'">'+(w==='w'?'승':w==='l'?'패':'무')+'</small></li>')})
    if($('awayNote')){$('awayNote').textContent=c.phase==='end'?'시즌이 끝났습니다.':'휴가가 끝났습니다. 현재 '+placeOf(c)+'위입니다.';$('comeBack').outerHTML='<a class="second full linkBtn" href="#office">감독실로</a>'}
  })
}
function clubsPage(box){
  const c=career
  box.innerHTML=inner('구단 찾기')+(c.world?.n?card(WFCC,'<ul class="clubs find">'+WORLD_CLUBS.map(x=>'<li><a href="#club-'+x.id+'">'+crest(x.id)+'<div><b>'+x.name+'</b><span>'+x.land+' '+x.town+', '+STYLES[x.play][0]+' 전술</span></div></a></li>').join('')+'</ul>'):'')+[2,1,0].map(i=>card(LEAGUES[i],'<ul class="clubs find">'+CLUBS[i].map(x=>'<li><a href="#club-'+x.id+'">'+crest(x.id)+'<div><b>'+x.name+'</b><span>'+STYLES[x.play][0]+' 전술'+(c.roster.includes(x.id)&&c.results.length?', 현재 '+(1+table(c).findIndex(r=>r.id===x.id))+'위':'')+', 매너 '+mannerOf(c,x.id).toFixed(1)+(isDerby(c,x.id)?', 앙숙':'')+'</span></div></a></li>').join('')+'</ul>')).join('')+tabbar('menu')
}
function clubPage(box,id){
  const c=career,club=clubOf(id);if(!club||isWorld(id)&&!c.world?.n){swapTo('clubs');return}
  if(isWorld(id))return worldClubPage(box,club)
  const s=scoutOf(c,id),lv=staffOf(c,'analyst'),next=c.phase!=='end'&&rivalOf(c)===id,met=c.results.flat().filter(r=>r.includes(id)&&r.includes(US)),spots=['수비','수비','미드','미드','공격'],five=bestFive(s.squad,FORMATIONS[shapeOf(id)].roles,p=>p.ca).slice(0,5)
  box.innerHTML='<div class="topline">'+back('clubs','뒤로')+'</div><section class="clubHead">'+crest(id)+'<div><h1>'+club.name+'</h1><p>'+club.note+'</p></div></section>'
    +card(next?'다음 상대 보고서':'스카우트 보고서','<p class="lede">"'+s.say+'"</p>'+facts([pair('감독',MINDS[bossOf(id).kind].name),pair('스타일',STYLES[club.play][0]),pair('대형',s.shape),pair('평소 지침',ordersText(ordersOf(id))||'없음'),pair('공격 전개',PATTERNS.find(x=>x[0]===attackOf(id))[1]),pair('수비 방식',DEFENCES.find(x=>x[0]===defenceFor(id))[1]),pair('핵심 선수',s.key.name+posTag(s.key.pos)),...(next&&huntOf(c)?.state==='signed'?[pair('용병',foeMerc(c).name+posTag(foeMerc(c).pos),'warn')]:next&&huntOf(c)?.state==='after'?[pair('용병','섭외 중','warn')]:[])])+'<div class="twoCol"><div><h3>강점</h3>'+s.strong.map(x=>'<p>'+x.name+'</p>').join('')+'</div><div><h3>약점</h3>'+(lv?s.weak.map(x=>'<p>'+x.name+'</p>').join(''):'<p class="under0">전력분석관이 있으면 볼 수 있습니다</p>')+'</div></div>')
    +card('예상 선발',lv>1?pitchOf(five.map(p=>p.name),s.shape,'예상 선발'):'<p>전력분석관이 2단계가 되면 상대 선발을 예상합니다.</p>'+(lv>1?'':'<a class="more" href="#staff">스태프 보기</a>'))
    +mannerCard(c,id)+grudgeCard(c,id)
    +(met.length?card('상대 전적','<ul class="works plain">'+met.map(r=>{const us=r[0]===US?[r[2],r[3]]:[r[3],r[2]];return '<li><b>'+(r[0]===US?'홈':'원정')+'</b><small class="'+(us[0]>us[1]?'good':us[0]<us[1]?'bad':'')+'">'+us.join(' : ')+'</small></li>'}).join('')+'</ul>'):'')
    +(lv>2?card('핵심 선수 '+s.key.name,pentagon(s.key.at)+'<p class="key five5"><span>강점은 '+strongest(s.key.at)+'</span></p>'):'')
    +card('선수단','<ul class="works plain squad">'+[...s.squad].sort((a,b)=>b.ca-a.ca).map(p=>'<li><i>'+p.no+'</i><b>'+p.name+'</b><span>'+posTag(p.pos)+'</span><small>'+level(p.ca)+'</small></li>').join('')+'</ul>')+tabbar('menu')
}
let seek='',seekPos='전체'
function playersPage(box){
  box.innerHTML=inner('선수 검색')+'<label class="nameField"><span>이름</span><input id="seek" type="search" autocomplete="off" placeholder="선수나 구단"></label><div class="seg wide" role="group" aria-label="포지션">'+['전체','공격','미드','수비'].map(x=>'<button data-seek="'+x+'" aria-pressed="'+(x===seekPos)+'">'+x+'</button>').join('')+'</div><div id="found"></div>'+tabbar('menu')
  const c=career,all=[...MEMBERS.map(p=>({...careerPlayer(c,p.name),to:'member-'+p.id,club:US})),...CLUBS.flat().flatMap(x=>rivalSquad(x).map(p=>({...p,to:'club-'+x.id,club:x.id})))].sort((a,b)=>b.ca-a.ca)
  const draw=()=>{const l=all.filter(p=>(seekPos==='전체'||p.pos===seekPos)&&(p.name.includes(seek)||clubName(p.club).includes(seek)));$('found').innerHTML=l.length?card(l.length+'명','<ul class="works squad">'+l.slice(0,40).map(p=>'<li><a href="#'+p.to+'">'+crest(p.club)+'<b>'+p.name+'</b><span>'+posTag(p.pos)+(p.club===US?'할라피뇨':clubOf(p.club).short)+'</span><small>'+stars(p.ca)+'</small></a></li>').join('')+'</ul>'):nobody('찾는 선수가 없습니다.')}
  $('seek').value=seek;$('seek').oninput=e=>{seek=e.target.value.trim();draw()}
  box.querySelectorAll('[data-seek]').forEach(b=>b.onclick=()=>{seekPos=b.dataset.seek;box.querySelectorAll('[data-seek]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});draw()
}
function hallPage(box){
  const all=career?.lab?[career]:saves(),seasons=all.flatMap(c=>(c.past||[]).map(p=>({...p,name:c.name,look:c.look}))),rank={champion:300,up:150,stay:0,down:-80},best=seasons.map(p=>({...p,pt:p.league*200+rank[p.kind]+p.w*6-p.place*8})).sort((a,b)=>b.pt-a.pt).slice(0,8),ever={}
  for(const c of all)for(const [n,e] of Object.entries(c.ever||{})){const t=ever[n]??=[0,0,0];e.forEach((v,i)=>t[i]=(t[i]||0)+v)}
  const top=i=>Object.entries(ever).filter(x=>x[1][i]).sort((a,b)=>b[1][i]-a[1][i]).slice(0,5),list=(i,u)=>'<ol class="power">'+top(i).map(([n,e],j)=>'<li><small>'+(j+1)+'</small><b>'+n+'</b><strong>'+e[i]+u+'</strong></li>').join('')+'</ol>'
  const kings=all.flatMap(c=>(c.world?.past||[]).filter(p=>p.reach==='champion').map(p=>({...p,name:c.name,look:c.look})))
  box.innerHTML=inner('명예의 전당')+(kings.length?card('세계 챔피언','<ul class="career kings">'+kings.map(p=>'<li>'+faceOf(cleanLook(p.look))+'<div><b>'+esc(p.name)+' 감독</b><span>'+yearOf(p.s)+' '+WFCC+', '+p.w+'승 '+p.d+'무 '+p.l+'패</span></div><strong class="good">우승</strong></li>').join('')+'</ul>','kingCard'):'')+(best.length?card('최고의 시즌','<ul class="career">'+best.map(p=>'<li><small>'+seasonName(p.season)+'</small><div><b>'+esc(p.name)+' 감독</b><span>'+LEAGUES[p.league]+' '+p.place+'위, '+p.w+'승 '+p.d+'무 '+p.l+'패</span></div><strong class="'+(p.kind==='down'?'bad':p.kind==='stay'?'':'good')+'">'+KIND[p.kind]+'</strong></li>').join('')+'</ul>'):card('','<p>시즌을 마치면 이곳에 이름이 올라갑니다.</p>'))
    +(top(1).length?card('통산 득점',list(1,'골')):'')+(top(2).length?card('통산 MOM',list(2,'회')):'')+(top(0).length?card('통산 출전',list(0,'경기')):'')+'<p class="hint">이 기기에 저장된 모든 커리어를 합친 기록입니다.</p>'+tabbar('menu')
}
function settingsPage(box){
  const c=career,seg=(id,list,on)=>'<div class="seg wide" role="group" id="'+id+'">'+list.map(([v,t])=>'<button data-v="'+v+'" aria-pressed="'+(String(v)===String(on))+'">'+t+'</button>').join('')+'</div>'
  box.innerHTML=inner('설정')+card('경기장',seg('setVenue',[['out','야외 잔디'],['in','실내 코트']],venue)+'<p class="hint">구장 규모는 리그를 따라갑니다. 지금은 '+groundOf(c).name+'입니다. 동네풋살에서는 그날 잡힌 구장을 따라 자동으로 바뀝니다.</p>')
    +card('경기 시간',seg('setLen',[[5,'전후반 5분'],[10,'10분'],[15,'15분'],[20,'20분']],halfMinutes)+'<p class="hint" id="lenNote"></p>')+card('재생 속도',seg('setPace',[[1,'1×'],[1.5,'1.5×'],[2,'2×'],[5,'5×']],speed))
    +card('선수 이름표',seg('setTag',[['on','켜기'],['off','끄기']],tagsOn?'on':'off'))+card('소리',seg('setSnd',[['on','켜기'],['off','끄기']],soundOn?'on':'off')+'<p class="hint">휘슬, 공, 발소리, 관중과 주변 소리입니다. 휴대폰이 무음 모드면 켜도 안 들립니다.</p>')+card('선수 외침',seg('setVox',[['on','켜기'],['off','끄기']],voicesOn?'on':'off')+'<p class="hint">공을 달라고 부르거나 골을 넣고 지르는 소리입니다.</p>')
    +card('단톡방 알림',seg('setPingKey',[['on','켜기'],['off','끄기']],pingOn?'on':'off')+'<p class="hint">감독님 답이 필요하거나 사건이 터졌을 때만 화면 위에 잠깐 뜹니다.</p>')+card('저장','<p>'+(c.unsaved?'이 브라우저에서는 저장이 막혀 있습니다.':'진행 상황은 이 기기에 자동으로 저장됩니다. 마지막 저장은 '+when(c.at).replace(' 저장','')+'입니다.')+'</p><a class="more" href="#save">세이브 파일 내보내기</a>'+(canInstall()?'<div class="addHome">'+installRow()+'</div>':'')+'')+(c.lab?'':labCard())+tabbar('menu')
  wireLab(box);const lock=k>0&&k<TOTAL,note=()=>$('lenNote').textContent=lock?'경기 중에는 바꿀 수 없습니다.':$('real').textContent+' 걸립니다.';note()
  const wire=(id,fn)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;fn(b.dataset.v);settingsPage(box)}
  wire('setVenue',v=>setVenue(v));wire('setLen',v=>{if(!lock)setLength(+v)});wire('setPace',v=>setSpeed(+v));wire('setTag',v=>setTags(v==='on'));wire('setSnd',v=>setSound(v==='on'));wire('setVox',v=>setVoices(v==='on'));wire('setPingKey',v=>setPing(v==='on'))
}
const MENU_PAGES={menu:menuPage,inbox:inboxPage,tactics:tacticsPage,report:reportPage,growth:growthPage,medical:medicalPage,fixtures:fixturesPage,money:moneyPage,staff:staffPage,trust:trustPage,boss:bossPage,trophies:trophiesPage,holiday:holidayPage,clubs:clubsPage,club:clubPage,players:playersPage,hall:hallPage,settings:settingsPage,save:savePage}
Object.assign(PAGES,MENU_PAGES);CAREER_PAGES.push(...Object.keys(MENU_PAGES))
