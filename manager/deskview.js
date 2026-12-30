/* The manager's office. One screen and a bit: the next match, what is waiting for an answer, who is here, how the club stands.
   Anything that can wait is one tap away, not on the page. */
let deskOpen='',foeOpen=false,foeJust=false
// Where the round stands: the day's event, then training, then the match.
const deskSteps=(c,at,note)=>'<section class="deskDay"><ol class="steps3" aria-label="이번 라운드 순서">'+(onWorld(c)?worldSteps(c):['오늘의 일','훈련','경기']).map((t,i)=>'<li class="'+(i<at?'done':i===at?'here3':'')+'"'+(i===at?' aria-current="step"':'')+'><i aria-hidden="true">'+(i<at?'<svg viewBox="0 0 16 16"><path d="m3.500 8.300 3 3 6-6.600"/></svg>':i+1)+'</i>'+t+(i<at?'<span class="srOnly">끝남</span>':'')+'</li>').join('')+'</ol>'+(note?'<p class="dayNote" tabindex="-1">'+esc(note)+(at===2&&c.day.outing?' <a href="#outing">사진 보기</a>':'')+'</p>':'')+'</section>'
/* The picture of the office: the lines of the court lie under the two crests, and VS stands in the centre circle. Each half has a breath of its team's colour. */
const kitOf=id=>id===US?'#1fd286':clubOf(id).kit
const COURT='<svg class="courtLines" viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M180-10v190M-1 24h20c26 14 40 34 40 61s-14 47-40 61H-1M361 24h-20c-26 14-40 34-40 61s14 47 40 61h20"/><circle cx="180" cy="85" r="38"/></g><g fill="currentColor"><circle cx="82" cy="85" r="2.5"/><circle cx="278" cy="85" r="2.5"/></g></svg>'
/* ---------- the next match, with what is known about the other side folded away under it ---------- */
function deskMatch(c,{vs,h,a,rank,playing}){
  const abroad=onWorld(c)
  const club=clubOf(vs),sky=weatherOf(c),home=h===US,crowd=crowdOf(c),boss=MINDS[bossOf(vs).kind].name
  const where=c.po?(c.po.direction==='down'?'잔류':'승격')+' 플레이오프':abroad?'<a href="#world">'+worldSeal()+'WFCC '+WORLD_STAGES[c.cupDay.stage]+'</a>':c.cupDay?.pre?'연습경기 '+(c.cupDay.n+1)+' / '+PRE.n:c.cupDay?'<a href="#cup">'+CUP+' '+CUP_ROUNDS[c.cupDay.stage]+'</a>':(c.round+1)+'라운드 / '+c.days.length,side=id=>'<div>'+crest(id)+'<p><b>'+clubName(id)+'</b>'+(rank(id)?'<small>'+rank(id)+'</small>':'')+'</p></div>'
  return '<section class="cardbox deskMatch'+(abroad?' wMatch':'')+'"'+(abroad?'':' style="--k0:'+kitOf(h)+';--k1:'+kitOf(a)+'"')+'>'+(abroad?globeArt():COURT)+'<p class="round"><span>'+where+'</span><em>'+(abroad?c.cupDay.stage>2?'단판 승부':'중립 경기':c.cupDay?.stage===4?'단판 승부':home?'홈':'원정')+'</em></p><div class="pairUp">'+side(h)+(playing?'<strong>'+$('score').textContent+'</strong>':'<i>VS</i>')+side(a)+'</div>'
    +'<ul class="line3"><li>'+PARTS[moodOf(c).part]+' '+(groundOf(c).inside?'':sky.name+' ')+sky.temp+'도</li><li>'+groundOf(c).name+'</li><li>관중 '+crowd+'명</li></ul>'
    +'<details class="foeFold"'+(deskOpen===vs?' open':'')+'><summary><span><b>상대 분석</b>'+boss+', '+STYLES[club.play][0]+'</span>'+chevron+'</summary>'+deskScout(c,vs,crowd)+'</details></section>'
}
function deskScout(c,vs,crowd){
  if(isWorld(vs))return worldScout(c,vs)
  const club=clubOf(vs),q=scoutOf(c,vs),lv=staffOf(c,'analyst'),five=bestFive(q.squad,FORMATIONS[shapeOf(vs)].roles,p=>p.ca).slice(0,5),news=foeNow(c,'pre')
  return '<div class="crew say">'+photo(member(STAFF[2].who))+'<div><small>'+staffName('analyst')+'</small><p>"'+q.say+'"</p></div></div><div class="brief">'+facts([pair('감독',MINDS[bossOf(vs).kind].name),pair('스타일',STYLES[club.play][0]),pair('대형',q.shape),pair('핵심 선수',q.key.name),pair('키퍼',keeperWord(vs)),pair('강점',q.strong.map(x=>x.name).join(', ')),pair('약점',q.weak.map(x=>x.name).join(', '))])+pitchOf(FORMATIONS[shapeOf(vs)].roles.map((x,i)=>lv>1?five[i].name:x),q.shape,'상대 대형 '+q.shape)+'</div><p class="hint">'+club.note+'</p>'+keeperLine(vs)
    +foeLine(c,vs)+(hireOpen(c)?huntLine(c):'')+(news?.x.done&&!foeJust?'<p class="hint">'+esc(news.t)+' '+esc(news.x.done.t)+'</p>':'')+(gradeNow(c)?'':'<p class="hint">구경 오는 사람: '+watchersOf(crowd)+'</p>')+'<a class="more" href="#club-'+vs+'">구단 보고서</a>'
}
/* ---------- what is waiting for him ----------
   Only things he can act on, the most pressing first. */
function deskTodo(c,playing){
  const l=[],add=(w,href,pic,t,s,tag='',k='')=>l.push({w,href,pic,t,s,tag,k}),ic=n=>'<i class="ic2">'+icon(n)+'</i>'
  const q=openTalk(c);if(q){const m=roomOf(c).log.find(m=>m.i===q.o.i);add(5,'chat',m&&m.n?faceIn(m.n):ic('chat'),'단톡방 답장 대기',m?textIn(m):'감독님 답장이 필요합니다','답장','go')}
  const hot=c.issues.filter(i=>!i.vow);if(hot.length){const i=hot.reduce((a,b)=>b.heat>a.heat?b:a),names=[...new Set(hot.flatMap(i=>i.who))];add(2+2*i.heat,hot.length>1?'room':'talk-'+i.id,faceIn(i.who[0]),'면담 요청'+(hot.length>1?' '+hot.length+'건':''),names.slice(0,3).join(', ')+(names.length>3?' 외 '+(names.length-3)+'명':'')+(hot.length>1?'':', '+issueName(i)),(i.who.length>1?COLD:HEATS)[i.heat],i.heat>2?'hot':i.heat>1?'warm':'')}
  if(hireOpen(c)&&!playing){
    const hires=hiresOf(c),gone=hires.filter(x=>x.state==='gone'),leaks=leaksOf(c),big=bigNight(c),room=callsLeft(c)>0&&hires.length-gone.length<mercRoom(c),h=huntOf(c)
    if(gone.length)add(6,room?'mercs':'hire-'+gone[0].id,mercFace(mercOf(gone[0].id)),'용병이 안 나왔습니다',mercOf(gone[0].id).name+' 선수 노쇼. '+(room?'다른 사람을 찾을 수 있습니다':'있는 인원으로 가야 합니다'),'노쇼','hot')
    else if(!hires.length&&room&&(shortHanded(c)||big))add(leaks.some(x=>x.bad)?5:3,'mercs',leaks[0]?faceIn(leaks[0].name):ic('staff'),leaks.length?'핵심 선수 '+leaks.length+'명 공백':'중요한 경기입니다',leaks.length?leaks.slice(0,4).map(x=>x.name).join(', ')+(leaks.length>4?' 외 '+(leaks.length-4)+'명':''):'용병을 한 명 부를 수 있습니다','용병 찾기','warm')
    if(h?.state==='after')add(4,'hire-'+h.id,mercFace(mercOf(h.id)),clubName(h.club)+'도 용병 구함',mercOf(h.id).name+' 선수에게 연락 중','경쟁 중','warm')
  }
  const news=playing?null:foeNow(c,c.phase==='result'?'post':'pre');if(news&&(c.phase==='ready'||c.phase==='result')&&(!news.x.done||foeJust))l.push({w:7,news})
  const offers=c.phase==='result'?[]:c.spon?.offers||[];if(offers.length){const s=sponsorOf(offers[0].id);add(1,'sponsor',ic('hand'),'스폰서 제안 '+offers.length+'건',s.name+', '+s.deal,'','')}
  return l.sort((x,y)=>y.w-x.w)
}
const foeRow=(c,q)=>'<li'+(q.x.done?'':' class="need"')+'><details class="foeRow"'+(foeJust||foeOpen?' open':'')+'><summary>'+crestOf(q.id)+'<p><b>상대 팀 소식</b><span>'+esc(q.t)+'</span></p>'+(q.x.done?chevron:'<em class="go">선택</em>')+'</summary>'+foeCard(c,c.phase==='result'?'post':'pre')+'</details></li>'
const deskTodoCard=(c,l,none='')=>{// Counted and lit is only what needs a choice of his. The rest can wait and says so by keeping quiet.
  const n=l.filter(x=>x.news?!x.news.x.done:x.tag).length;return '<section class="cardbox todo"><header><h2>지금 할 일</h2>'+(n?'<i class="count">'+n+'</i>':'')+'</header>'+(l.length?'<ul>'+l.map(x=>x.html||(x.news?foeRow(c,x.news):'')||'<li'+(x.tag?' class="need"':'')+'><a href="#'+x.href+'">'+x.pic+'<p><b>'+esc(x.t)+'</b><span>'+esc(x.s)+'</span></p>'+(x.tag?'<em class="'+x.k+'">'+x.tag+'</em>':chevron)+'</a></li>').join('')+'</ul>':'<p class="nothing">'+(none||'급한 일은 없습니다. 바로 진행하셔도 됩니다.')+'</p>')+'</section>'}
/* ---------- who is here ---------- */
function deskSquad(c,at,todo){
  if(onWorld(c)&&at<2)return worldParty(c)
  const r=rollOf(c),find=hireOpen(c)&&callsLeft(c)>0&&!todo.some(x=>x.href==='mercs')?'<a class="more" href="#mercs">용병 찾기</a>':'',hired=hiresOf(c).filter(x=>x.state!=='gone')
  const helpers=hired.length&&hireOpen(c)?'<p class="helpers">용병 '+hired.map(x=>'<a href="#hire-'+x.id+'">'+mercOf(x.id).name+'</a> '+hiredWord(x)).join(', ')+'</p>':''
  if(at<2)return card('오늘 인원',rollBar(r)+helpers+(find?'<p class="ends">'+find+'</p>':''),'deskRoll','<a class="more" href="#attend">출석 보기</a>')
  const roles=FORMATIONS[c.plan.shape].roles,five=bondFive(bestFive(squads(c)[0],roles,worth),roles,worth).slice(0,5),tired=c.day.come.filter(n=>fitOf(c,n)<70),face=p=>{const m=member(p.name);return m?photo(m):mercNamed(p.name)?mercFace(mercNamed(p.name)):photo(p)}
  return card(coachName+' 추천 선발','<ul class="picks5">'+five.map((p,i)=>'<li'+(p.energy<70?' class="low"':'')+'>'+face(p)+'<b>'+p.name+'</b><small>'+posTag(roles[i])+arrow(p)+'</small></li>').join('')+'</ul>'+'<p class="hint gkDay">우리 골키퍼'+arrow({cond:keeperDay(c)})+'컨디션 '+CONDITIONS[keeperDay(c)].name+'</p>'+(tired.length?'<p class="caution">지친 선수: '+tired.join(', ')+'</p>':'')+helpers+'<p class="ends"><a class="more" href="#attend">'+(onWorld(c)?'원정 '+r.come.length+'명, 한국에서 응원 '+c.day.out.filter(o=>o.away).length+'명':'<span class="here">참석 '+r.come.length+'명</span><span class="gone">불참 '+r.no.length+'명</span>')+'</a>'+find+'</p>','deskFive','<a class="more" href="#team">선수단</a>')
}
/* ---------- the club at a glance, and what people are saying ---------- */
function deskClub(c){
  const v=vibeOf(c),k=trendOf(c,v),[t,path]=TRENDS[k],old=vibeSeen?.id===c.id?vibeSeen.v:null;vibeSeen={id:c.id,v}
  return '<section class="cardbox deskClub"><a class="vibe3" href="#room" aria-label="선수단 분위기, 라커룸 보기"><header><h2>선수단 분위기</h2><em class="trend '+k+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>'+t+'</em></header>'+vibeBars(v,old).replace('팀 사기','사기').replace('평균 체력','체력')+'<p>'+gossipOf(c,v)+'</p></a>'
    +'<ul class="gate">'+[['trust','시즌 목표',goalText(c),''],['trust','신임',trustName(c.trust),trustKind(c.trust)],['money','운영비',won(c.money),c.money<0?'bad':'',purseMark(c)]].map(([to,a,b,q,m=''])=>'<li><a href="#'+to+'"><small>'+a+'</small><span class="'+q+'">'+b+'</span>'+m+'</a></li>').join('')+'</ul></section>'
}
// How the purse moved since the last match day, small beside what is in it.
const purseMark=c=>{const d=purseTrend(c);return d?'<em class="'+(d>0?'good':'bad')+'" aria-label="지난 경기일보다 '+won(Math.abs(d))+' '+(d>0?'늘었습니다':'줄었습니다')+'">'+signed(d)+'</em>':''}
// The one trophy that is not kept in the locker room.
const cupShelf=c=>{const p=(c.world?.past||[]).filter(x=>x.reach==='champion');return p.length?'<section class="cardbox cupShelf"><a href="#trophies">'+trophyArt('world')+'<p><b>'+WFCC+'</b><span>'+[...p].reverse().map(x=>yearOf(x.s)).join(', ')+' 우승. 지문 금지라고 적혀 있지만 이미 늦었습니다.</span></p>'+chevron+'</a></section>':''}
const chatLine2=c=>{const m=lastWords(c),n=roomUnread(c);return m?'<a href="#chat" aria-label="할라피뇨 단톡방'+(n?', 안 읽은 메시지 '+n+'개':'')+'">'+faceIn(m.n)+'<p><b>단톡방</b><span>'+(m.n?m.n+' ':'')+esc(textIn(m))+'</span></p>'+(n?'<i class="count">'+count9(n)+'</i>':chevron)+'</a>':''}
const feedLine2=c=>{const f=feedTop(c),n=f?feedNew(c):0;return f?'<a href="#feed" aria-label="모두의 풋살'+(n?', 새 글 '+n+'개':'')+'"><i class="ic2">'+flame+'</i><p><b>모두의 풋살</b><span>'+ourName(f.h)+'</span></p>'+(n?'<i class="count dimmed">'+count9(n)+'</i>':chevron)+'</a>':''}
const newsCard=rows=>rows?'<section class="cardbox deskNews">'+rows+'</section>':''
