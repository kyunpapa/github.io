/* The pages of the vote on the manager: rounds before it, the count itself, and what comes after. Page code for term.js. */
const TERM_STEPS=['만나기','공약','한마디','개표','결과'],TERM_AT={talk:0,pledge:1,speech:2,count:3,after:4}
const termHead=(at,left='',right='')=>'<header class="meetTop"><div>'+left+'<h1>연임 투표</h1>'+right+'</div><ol aria-label="투표 순서">'+TERM_STEPS.map((t,i)=>'<li class="'+(i<at?'done':i===at?'on':'')+'"'+(i===at?' aria-current="step"':'')+'>'+t+'</li>').join('')+'</ol></header>'
const POLL_CLS=['no','maybe','come'],pollBar=by=>{const o=[2,1,0];return '<div class="rollBar" role="img" aria-label="'+o.map(s=>STANCES[s][1]+' '+by[s]+'명').join(', ')+'">'+o.map(s=>by[s]?'<i class="'+POLL_CLS[s]+'" style="flex-grow:'+by[s]+'"></i>':'').join('')+'</div><ul class="rollKey" aria-hidden="true">'+o.map(s=>'<li><i class="'+POLL_CLS[s]+'"></i>'+STANCES[s][1]+' '+by[s]+'명</li>').join('')+'</ul>'}
const forecast=by=>by[2]>=NEEDED+5?['넉넉합니다. 이제 말실수만 안 하면 됩니다.','good']:by[2]>=NEEDED?['겨우 넘깁니다. 한두 명만 돌아서도 모릅니다.','good']:by[2]+by[1]*.5>=NEEDED?['아직 모릅니다. 고민 중인 선수들이 정합니다.','warn']:['위험합니다. 짐을 싸 둔 사람이 있다는 소문이 돕니다.','bad']
const stanceTag=s=>'<em class="stance s'+s+'">'+STANCES[s][1]+'</em>'
// The room as a photo, with what is on people's minds floating above it. Four photos: before the vote a side that will keep him or one that will not, and after it he stays or goes.
// The heads are places on the photo as it is shown (skin.css crops it), one list for before and one for after.
const VOTE_PIC={good:'다들 웃고 있다.',bad:'다들 표정이 굳어 있다.',won:'감독님 한 번 더 현수막 아래에서 모두 손뼉을 친다.',lost:'현수막은 떨어지고 모두 눈을 피한다.'}
const SEAT_HEADS=[[19.1,21.8],[69.6,23.1],[10.4,33.3],[41.2,33.4],[89.1,33.1],[25.5,46.6],[50.5,47.4],[89.6,46.9]],VOTE_HEADS=[[12,3.8],[35.4,5.3],[57,5.6],[79,7.9],[29,18],[64,17.6],[11.7,30.7],[44,30.3],[85.6,29],[24.600,41.2],[58,42.2],[89,40.8]]
function termScene(c,text,mood){
  const r=seeded(c.id+c.season+text),pic=c.over?'lost':c.term?.votes?c.term.won?'won':'lost':pollOf(c).by[2]>=NEEDED?'good':'bad',done=/won|lost/.test(pic),heads=done?SEAT_HEADS:VOTE_HEADS,pops=mood===undefined?[]:mix(heads.map((_,i)=>i),r).slice(0,5)
  return '<figure class="meetRoom boxRoom'+(done?' done':'')+'"><img src="vote-'+pic+'.webp" width="941" height="1672" alt="라면 상자 투표함 앞에 모인 할라피뇨 FC 선수들. '+VOTE_PIC[pic]+'"><div class="pops" aria-hidden="true">'+pops.map((i,d)=>'<i class="pop'+(heads[i][0]>70?' left':'')+'" style="left:'+heads[i][0]+'%;top:'+heads[i][1]+'%;--d:'+d+'">'+pickOne(POPS[mood],r)+'</i>').join('')+'</div><figcaption aria-live="polite">'+lines2(text)+'</figcaption></figure>'
}
let counting=0
/* ---------- before the vote ---------- */
function termPage(box,id){
  clearTimeout(counting);const c=career
  if(c.phase!=='end')return pollPage(box,c)
  if(worldOwed(c)){swapTo('worldletter');return}
  const t=termReady(c);if(id)return visitPage(box,c,+id)
  if(t.votes)return t.step==='count'?countPage(box,c):c.over?overPage(box,c):stayPage(box,c)
  const draw={talk:hubPage,pledge:pledgePage,speech:lastWord}[t.step];draw(box,c)
}
const goTerm=(box,c)=>{saveCareer(c);termPage(box);toY(0)}
function pollRows(c,list,link){return '<ul class="firstWords poll">'+list.map(x=>{const w=whyOf(c,x.n),done=c.term?.met?.[x.n],in1=photo(member(x.n))+'<div><b>'+x.n+'</b><p>'+w.text+(done?', '+(done.ok?'마음을 풀었음':'이야기가 잘 안 됐음'):'')+'</p></div>'+stanceTag(x.s);return '<li>'+(link?'<a href="#term-'+member(x.n).id+'">'+in1+'</a>':'<div class="row">'+in1+'</div>')+'</li>'}).join('')+'</ul>'}
// Those who can still be moved come first.
const pollOrder=l=>[...l].sort((a,b)=>Math.abs(a.v+.1)-Math.abs(b.v+.1))
function hubPage(box,c){
  const t=c.term,p=pollOf(c),f=forecast(p.by),fresh=!t.did.length&&!Object.keys(t.met).length,old=c.pledge,s=t.said
  const caption=fresh?'시즌이 끝나고 컨테이너에 투표함이 놓였다. 라면 상자에 구멍을 뚫은 것이다.':t.left?'선수들이 난로 앞에서 귓속말을 한다. 아직 '+t.left+'번 더 만날 수 있다.':'할 수 있는 건 다 했다. 라면 상자가 기다린다.'
  box.innerHTML=termHead(0)+termScene(c,caption,p.by[2]>=NEEDED?2:p.by[0]>p.by[2]?0:1)
    +card('지금 분위기',pollBar(p.by)+'<p class="rollSay '+f[1]+'">'+f[0]+'<small>'+NEEDED+'표면 안심입니다. 동수면 연임입니다.</small></p>','roll')
    +(old&&old.k&&old.kept!==undefined?card('작년 공약','<p class="lede">"'+pledgeOf(old.k).t+'"</p><p class="'+(old.kept?'good':'bad')+'">'+(old.kept?'지켰습니다. 다들 기억합니다.':'못 지켰습니다. 다들 캡처해 뒀습니다.')+'</p>'):'')
    +(s?card('방금 한 일','<p class="lede" id="saidNow">'+esc(s.text)+'</p><p class="hint">찬성 '+s.was[2]+'명에서 '+s.now[2]+'명, 반대 '+s.was[0]+'명에서 '+s.now[0]+'명</p>'):'')
    +card('다 같이','<ul class="asks">'+APPEALS.map(a=>{const done=t.did.includes(a.k),poor=a.cost>Math.max(0,c.money);return '<li><button data-appeal="'+a.k+'"'+(done||!t.left||a.cost&&poor?' disabled':'')+'><b>'+a.t+'</b><span>'+a.note+'</span><small>'+(done?'했음':a.cost?poor?'운영비 부족':a.cost+'만 원':'무료')+'</small></button></li>'}).join('')+'</ul>','','<em class="chance">남은 기회 '+t.left+'번</em>')
    +card('한 명씩 만나기','<p class="hint first">이름을 누르면 이야기할 수 있습니다. 첫마디에 그 사람 성격이 보입니다.</p>'+pollRows(c,pollOrder(p.list),true))
    +'<div class="foot dock low"><button class="primary" id="termNext">'+(t.left?'이쯤에서 공약 발표하기':'공약 발표하기')+'</button></div>'
  box.querySelectorAll('[data-appeal]').forEach(b=>b.onclick=()=>{if(!appeal(c,b.dataset.appeal))return;saveCareer(c);termPage(box);$('saidNow').scrollIntoView({block:'center'})})
  $('termNext').onclick=()=>{t.said=null;t.step='pledge';goTerm(box,c)}
}
function visitPage(box,c,id){
  const p=PLAYERS.find(x=>x.id===id),t=c.term;if(!p||!MEMBERS.includes(p)||t.step!=='talk'){swapTo('term');return}
  const n=p.name,m=meetOf(c,n),d=t.met[n],s=stanceOf(leanOf(c,n)),say=x=>'<li>'+photo(p)+'<div><small>'+n+'</small><p>'+esc(x)+'</p></div></li>'
  box.innerHTML='<div class="topline">'+back('term','연임 투표')+'</div><h1 class="large">'+n+'</h1><p class="under">'+(d?stanceTag(d.was)+(d.now!==d.was?' → '+stanceTag(d.now):''):stanceTag(s))+' '+(d?'':whyOf(c,n).text)+'</p>'
    +card('','<ul class="talkline">'+say(m.open)+(m.why?say(d?d.why:m.why):'')+(d?'<li class="me"><div><p>'+esc(d.did)+'</p></div></li>':'')+'</ul>'+(d?'<p class="lede told" id="visitTold">'+esc(d.text)+'</p><ul class="gains"><li class="'+(d.ok?'':'off')+'">'+(d.ok?'마음이 크게 기울었음':d.k==='meal'?'밥값만큼은 풀렸음':'조금 멀어짐')+'</li>'+(d.ok?'<li>대화법 알아냄: '+TEMPERS[d.k][0]+'</li>':'')+'</ul>':''),'talkcard')
    +(d?'<div class="foot dock low"><a class="primary" href="#term">'+(t.left?'돌아가기, 남은 기회 '+t.left+'번':'돌아가기')+'</a></div>'
      :'<section class="meetPick"><h2>어떻게 이야기할까요?</h2>'+m.ways.map((w,i)=>{const poor=w.cost>Math.max(0,c.money);return '<button class="meetRow" data-pitch="'+w.k+'"'+(!t.left||w.cost&&poor?' disabled':'')+'><em aria-hidden="true">0'+(i+1)+'</em><span>'+lines2(w.t)+(w.cost?'<small>'+(poor?'운영비 부족':w.cost+'만 원')+'</small>':'')+'</span></button>'}).join('')+'</section><p class="hint center">'+(t.left?(c.known?.[n]?'대화법: '+TEMPERS[temperOf(c,n)][0]+'. ':'')+'이야기하면 기회 한 번을 씁니다. 남은 기회 '+t.left+'번':'기회를 다 썼습니다.')+'</p>')
  box.querySelectorAll('[data-pitch]').forEach(b=>b.onclick=()=>{b.classList.add('picked');setTimeout(()=>{if(career!==c||!b.isConnected||!visit(c,n,b.dataset.pitch))return;saveCareer(c);visitPage(box,c,id);$('visitTold').scrollIntoView({block:'center',behavior:'smooth'})},220)})
}
function pledgePage(box,c){
  const t=c.term,p=pollOf(c)
  box.innerHTML=termHead(1,'<button class="meetBack" id="termBack" aria-label="선수 만나기로 돌아가기">'+meetArrow+'</button>')+termScene(c,'다음 시즌 공약을 말할 차례다. 이동현 운영진이 녹음 버튼을 눌렀다.',1)
    +'<section class="meetPick"><h2>공약은 하나만 겁니다</h2>'+PLEDGES.map((x,i)=>'<button class="meetRow" data-pledge="'+x.k+'"><em aria-hidden="true">0'+(i+1)+'</em><span>'+lines2(x.t)+'<small>'+x.does+'.</small></span></button>').join('')+'</section><p class="hint center">연임하면 다음 투표 때 공약을 지켰는지 확인합니다.</p>'+card('지금 분위기',pollBar(p.by),'roll')
  $('termBack').onclick=()=>{t.step='talk';goTerm(box,c)}
  box.querySelectorAll('[data-pledge]').forEach(b=>b.onclick=()=>{b.classList.add('picked');setTimeout(()=>{if(career!==c||!b.isConnected)return;t.pledge=b.dataset.pledge;t.step='speech';goTerm(box,c)},240)})
}
function lastWord(box,c){
  const t=c.term,p=pollOf(c),f=forecast(p.by)
  box.innerHTML=termHead(2,'<button class="meetBack" id="termBack" aria-label="공약 다시 고르기">'+meetArrow+'</button>')+termScene(c,'다들 볼펜을 하나씩 받았다. 마지막으로 한마디 할 시간이다.',p.by[2]>=NEEDED?2:1)
    +'<section class="meetPick"><h2>마지막 한마디</h2>'+SPEECH3.map((x,i)=>'<button class="meetRow" data-last="'+x.k+'"><em aria-hidden="true">0'+(i+1)+'</em><span>'+lines2(x.t)+'<small>'+x.note+'</small></span></button>').join('')+'</section><p class="hint center">고르면 바로 투표가 시작됩니다. 되돌릴 수 없습니다.</p>'+card('공약 발표 뒤 분위기',pollBar(p.by)+'<p class="rollSay '+f[1]+'">'+f[0]+'</p>','roll')
  $('termBack').onclick=()=>{t.step='pledge';t.pledge=null;goTerm(box,c)}
  const rows=[...box.querySelectorAll('[data-last]')];rows.forEach(b=>b.onclick=()=>{if(rows.some(x=>x.classList.contains('picked')))return;b.classList.add('picked');setTimeout(()=>{if(career!==c||!b.isConnected)return;castVotes(c,b.dataset.last);t.open=0;goTerm(box,c)},260)})
}
/* ---------- the count ---------- */
const MARKS={yes:'<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M31 8C16 7 7 18 8 31c1 13 11 22 24 21 13-1 21-11 20-24C51 16 42 8 27 9"/></svg>',no:'<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M12 11c12 12 24 25 37 38M48 12C37 23 24 36 11 49"/></svg>',void:'<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M18 21c2-15 26-13 24 1-1 8-12 8-12 17M30 50v1"/></svg>'},VOTE_WORD={yes:'찬성',no:'반대',void:'무효'}
function countPage(box,c){
  new Image().src='vote-'+(c.term.won?'won':'lost')+'.webp'
  const t=c.term,still=matchMedia('(prefers-reduced-motion:reduce)').matches,all=t.votes.length;if(still)t.open=all
  box.innerHTML=termHead(3)+'<p class="countSay" id="countSay" role="status">'+esc(t.room)+'</p><div class="tally"><div class="yes"><small>찬성</small><b id="nYes">0</b></div><i>:</i><div class="no"><small>반대</small><b id="nNo">0</b></div></div><ol class="pips27" id="pips" aria-hidden="true">'+t.votes.map(()=>'<li></li>').join('')+'</ol><div class="paper" id="paper"></div><p class="hint center" id="voidSay"></p><div class="foot dock low"><button class="second" id="countAll">끝까지 바로 보기</button></div>'
  const alive=()=>career===c&&box.contains($('paper')),pips=[...$('pips').children]
  const show=()=>{
    const l=t.votes.slice(0,t.open),n=v=>l.filter(x=>x.v===v).length,last=l.at(-1);$('nYes').textContent=n('yes');$('nNo').textContent=n('no');l.forEach((x,i)=>pips[i].className=x.v);$('voidSay').textContent=n('void')?'무효 '+n('void')+'표':''
    $('paper').innerHTML=last?'<div class="ballot '+last.v+(t.open%2?' odd':'')+'"><small>'+t.open+'번째 표</small>'+MARKS[last.v]+'<b class="sr">'+VOTE_WORD[last.v]+'</b><p>'+esc(last.note)+'</p></div>':'<div class="ballot shut"><small>이도원 운영진이 라면 상자를 흔듭니다</small></div>'
  }
  const end=()=>{const w=t.won;$('countSay').textContent=t.yes+' 대 '+t.no+(t.void?', 무효 '+t.void+'표. ':'. ')+(w?t.yes===t.no?'동수입니다. 규정대로 연임입니다.':'연임입니다.':'연임하지 못했습니다.');$('countSay').className='countSay done '+(w?'good':'bad');box.querySelector('.tally').classList.add(w?'won':'lost');$('countAll').className='primary';$('countAll').textContent='결과 받아들이기';$('countAll').onclick=()=>{t.step='after';goTerm(box,c)}}
  // Slower and slower as the box empties.
  const tick=()=>{if(!alive())return;if(t.open>=all){saveCareer(c);end();return}t.open++;show();if(t.open===Math.round(all*.5))$('countSay').textContent='절반을 열었습니다. 이건희 코치가 팔짱을 낍니다.';if(t.open===all-3)$('countSay').textContent='세 장 남았습니다. 난로 소리만 들립니다.';if(t.open===all-1)$('countSay').textContent='마지막 한 장입니다.';counting=setTimeout(tick,t.open>=all-1?2000:t.open>all-5?1500:t.open<10?620:900)}
  show();$('countAll').onclick=()=>{clearTimeout(counting);t.open=all;show();saveCareer(c);end()}
  if(t.open>=all)end();else counting=setTimeout(tick,1900)
}
/* ---------- afterwards ---------- */
const wordsCard=(c,title,v)=>{const l=c.term.words.out.filter(x=>x.v===v);return l.length?card(title,'<ul class="firstWords">'+l.map(x=>'<li><a href="#member-'+member(x.n).id+'">'+photo(member(x.n))+'<div><b>'+x.n+'</b><p>'+esc(x.text)+'</p></div></a></li>').join('')+'</ul>'):''}
const muteLine=c=>c.term.words.mute.length?'<p class="hint center">'+c.term.words.mute.join(', ')+' 선수는 말없이 박수만 쳤습니다.</p>':''
function stayPage(box,c){
  const t=c.term,p=pledgeOf(t.pledge)
  box.innerHTML=termHead(4)+termScene(c,'감독이 다시 앉았다. 의자가 삐걱거렸고, 모두 익숙했다.',2)
    +'<h2 class="meetDone">'+t.yes+' 대 '+t.no+', 연임입니다</h2>'+card('다음 시즌 공약','<p class="lede">"'+p.t+'"</p><p class="hint">'+p.does+'. 진행 상황은 메뉴의 연임 여론에서 볼 수 있습니다.</p>')
    +wordsCard(c,'투표가 끝나고','yes')+wordsCard(c,'괜히 말이 많은 사람들','no')
    +muteLine(c)+'<div class="foot dock low"><button class="primary" id="onward">'+seasonName(c.season+1)+' 시작</button></div>'
  $('onward').onclick=()=>{nextSeason(c);saveCareer(c);swapTo('office');toY(0)}
}
function overPage(box,c){
  const o=c.over,r=recordOf(c),top=Object.entries(c.ever).sort((a,b)=>b[1][1]-a[1][1])[0],best=Math.max(c.league,...c.past.map(p=>p.league)),healed=c.healed||0
  box.innerHTML='<div class="topline">'+back('home','처음으로',true)+'</div>'+termScene(c,'현수막 한쪽이 떨어졌다. 아무도 다시 붙이지 않았다.')
    +'<section class="gameOver"><small>'+o.yes+' 대 '+o.no+'</small><h1>게임 오버</h1><p>'+esc(c.name)+' 감독의 임기가 '+seasonName(o.s)+'으로 끝났습니다.</p></section>'
    +'<section class="cardbox legacy">'+faceOf(c.look)+'<div><h2>'+esc(c.name)+' 감독이 남긴 것</h2><p>'+(c.meet?.tag?'선수들은 "'+esc(c.meet.tag)+'"라고 불렀습니다.':'이름은 단톡방에 남았습니다.')+'</p></div>'+facts([pair('맡은 시즌',c.past.length+'번'),pair('통산',r.w+'승 '+r.d+'무 '+r.l+'패'),pair('가장 높이 간 리그',LEAGUES[best]),pair('리그 우승',c.titles.length+'회'),pair('컵 우승',(c.cups||[]).length+'회'),...(top?.[1][1]?[pair('가장 많이 넣은 선수',top[0]+' '+top[1][1]+'골')]:[]),pair('풀어 준 불만',healed+'건')])+'<a class="more" href="#boss">시즌별 경력</a></section>'
    +card('그 뒤','<p>'+laterOf(c)+'</p>')+wordsCard(c,'찬성했던 사람들','yes')+wordsCard(c,'반대했던 사람들','no')
    +muteLine(c)+'<div class="foot dock low two"><a class="second" href="#load">다른 커리어</a><button class="primary" id="again2">새 감독으로 시작</button></div>'
  $('again2').onclick=()=>{draftBoss=null;location.hash='manager'}
}
/* ---------- during the season: how it would go today ---------- */
function pollPage(box,c){
  const p=pollOf(c),f=forecast(p.by),early=c.results.length<2,k=c.pledge?.k&&pledgeOf(c.pledge.k),fed=c.fed||0,left=MEMBERS.filter(x=>(c.att[x.name]||0)>3&&!(c.stats[x.name]?.n)).map(x=>x.name)
  const now=k&&{all:left.length?'아직 못 뛴 선수: '+left.slice(0,4).join(', ')+(left.length>4?' 외 '+(left.length-4)+'명':''):'지금까지는 지키고 있습니다',feast:'지금까지 '+fed+'번, 앞으로 '+Math.max(0,8-fed)+'번',win:goalText(c)+', 현재 '+(c.results.length?placeOf(c)+'위':'시작 전'),peace:'남은 불만과 불화 '+c.issues.filter(i=>!i.vow).length+'건'}[k.k]
  box.innerHTML=inner('연임 여론')+'<p class="under">시즌이 끝나면 선수 '+MEMBERS.length+'명이 감독 연임을 투표합니다. 지면 임기가 끝납니다.</p>'
    +card('오늘 투표한다면',pollBar(p.by)+'<p class="rollSay '+(early?'':f[1])+'">'+(early?'아직 이릅니다. 다들 첫인상으로 고릅니다.':f[0])+'<small>성적, 출전 시간, 사기, 안 풀린 불만을 봅니다.</small></p>','roll')
    +(k?card('약속한 공약','<p class="lede">"'+k.t+'"</p><p class="hint">'+now+'</p>'):'')
    +card('선수별 생각',pollRows(c,pollOrder(p.list).sort((a,b)=>a.s-b.s),false))
    +((c.terms||[]).length?card('지난 투표',facts([...c.terms].reverse().map(x=>pair(seasonName(x.s),x.yes+' 대 '+x.no,'good')))):'')+tabbar('menu')
}
Object.assign(PAGES,{term:termPage});CAREER_PAGES.push('term')
