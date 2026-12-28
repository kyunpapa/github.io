/* Asking a hired man to play: the list, his day, the conversation, and the little book of everyone met. Page code for mercs.js. */
/* ---------- a drawn face: they come as they are, straight from work ---------- */
const HATS={
  helmet:(l)=>'<path d="M27 43c-2-22 9-32 23-32s25 10 23 32c-3-5-6-8-9-9H36c-3 1-6 4-9 9z" fill="'+l.trim+'"/><path d="M46 11.300c2.700-.4 5.300-.4 8 0V34h-8z" fill="#fff" opacity=".85"/><path d="M29 36c12-5 30-5 42 0l1 5c-14-5-30-5-44 0z" fill="#1d2a2e"/><path d="M28 45l5 22M72 45l-5 22" stroke="#1d2a2e" stroke-width="2.400" fill="none"/>',
  hard:(l)=>'<path d="M29 34c0-15 9-23 21-23s21 8 21 23z" fill="'+l.hat+'"/><path d="M45 11.500h10V34H45z" fill="#000" opacity=".1"/><path d="M24 34.500c8-4 44-4 52 0v3.500c-14-2.500-38-2.500-52 0z" fill="'+l.hat+'"/><path d="M24 37c14-2.500 38-2.500 52 0v1c-14-2.500-38-2.500-52 0z" fill="#000" opacity=".22"/>',
  cap:(l)=>'<path d="M30 35c-1-15 8-23 20-23s21 8 20 23z" fill="'+l.hat+'"/><path d="M34 34.500c10-3 32-3 45 3-10 1.500-33 1-45 0z" fill="#000" opacity=".38"/><path d="M34 33.500c10-3 32-3 45 3-10 .5-33 0-45 0z" fill="'+l.hat+'"/><circle cx="50" cy="24" r="4.500" fill="'+l.trim+'"/>',
  taxi:(l)=>'<path d="M28 32c-3-10 6-19 22-19s25 9 22 19c-6-2-13-3-22-3s-16 1-22 3z" fill="'+l.hat+'"/><path d="M30 31c10-3 30-3 40 0v5c-10-3-30-3-40 0z" fill="#4b525b"/><path d="M34 36c9-3 23-3 32 0-7 3.500-25 3.500-32 0z" fill="#0e1012"/><path d="M50 18.500l2 4 4 .5-3 3 .800 4-3.800-2-3.800 2 .8-4-3-3 4-.5z" fill="#e6c25f"/>',
  post:(l)=>'<path d="M29 33c-1-13 8-21 21-21s22 8 21 21z" fill="'+l.shirt+'"/><path d="M29 30h42v4H29z" fill="'+l.trim+'"/><path d="M32 34c10-2.500 26-2.500 36 0-8 5-28 5-36 0z" fill="#7d2019"/><path d="M44 18h12v8H44zl6 4.500 6-4.500" fill="#fff" stroke="#c23a2e" stroke-width="1"/>',
  chef:()=>'<path d="M32 33V22c-7-1-8-12 2-13 3-6 13-7 16-3 4-4 13-2 15 3 10 1 10 12 3 13v11z" fill="#fbfaf6"/><path d="M32 27.500h36V34H32z" fill="#ece8dd"/><path d="M42 12v12M50 11v13M58 12v12" stroke="#d9d4c6" stroke-width="1.300"/>',
  paper:(l)=>'<path d="M29 34l5-16c10-4 22-4 32 0l5 16c-13-3-29-3-42 0z" fill="#f3efe4"/><path d="M29 34c13-3 29-3 42 0l-1-4c-12-3-28-3-40 0z" fill="#d8d1bf"/><path d="M38 21l2-3M46 26l3-2M58 21l2 3M52 19l3-1" stroke="'+l.tint+'" stroke-width="1.600" stroke-linecap="round"/>',
  visor:(l)=>'<path d="M29 31c12-5 30-5 42 0v4.500c-12-4-30-4-42 0z" fill="'+l.shirt+'"/><path d="M31 35c12-4 26-4 38 0 4 1 6 3 7 5-16-4-36-4-52 0 1-2 3-4 7-5z" fill="#a42a1d"/>',
  towel:()=>'<path d="M29.500 33c12-6 29-6 41 0v-6c-12-6-29-6-41 0z" fill="#fbfaf5"/><path d="M30 31.500c12-5 28-5 40 0" stroke="#c9443a" stroke-width="1.600" fill="none"/><path d="M69 29c5-2 8 0 9 3-3 1-6 1-9-.5zM69 31c4 1 6 4 6 7-3-1-6-3-6.500-6z" fill="#f1eee4"/>',
  party:(l)=>'<path d="M50 1l11 24c-7-2.500-15-2.500-22 0z" fill="'+l.trim+'"/><path d="M45 12l12 4M42 19l16 4" stroke="#d964a4" stroke-width="3"/><circle cx="50" cy="3" r="3.500" fill="#fff"/>',
  headset:()=>'<path d="M29 44C27 20 38 13 50 13s23 7 21 31" stroke="#0f0f10" stroke-width="2.600" fill="none"/><rect x="26" y="41" width="6" height="11" rx="3" fill="#0f0f10"/><path d="M29 51c1 8 6 11 13 11" stroke="#0f0f10" stroke-width="1.800" fill="none"/><circle cx="42.500" cy="62" r="2" fill="#0f0f10"/>'}
const CUTS={
  short:'<path d="M30 42c-3-19 7-29 20-29s23 10 20 29c-2-5-3-9-5-12-9 1-21 1-30 0-2 3-3 7-5 12z"/>',buzz:'<path d="M31 39c-2-17 7-25 19-25s21 8 19 25c-2-5-3-8-6-10-8-1.500-18-1.500-26 0-3 2-4 5-6 10z"/>',
  part:'<path d="M30 43c-4-20 6-31 21-31 14 0 23 10 19 31-2-6-3-9-6-12-10 0-18-3-24-8-1 6-5 8-7 11-1 3-2 5-3 9z"/>',messy:'<path d="M29 44c-5-14-1-22 4-25-1-3 3-6 6-5 3-4 10-5 14-3 5-2 12 1 13 5 5 2 9 12 5 28-2-5-3-8-5-11-3 2-7 1-9-1-3 3-9 3-12 0-3 3-8 2-10 1-2 3-4 6-6 11z"/>',
  curly:'<path d="M29 46c-6-4-6-11-3-14-2-6 2-12 7-12 2-6 9-8 13-6 4-4 13-3 15 2 6 0 11 5 9 11 5 4 4 14-1 19-1-6-2-10-5-13-4 2-8 1-10-1-4 3-9 2-12 0-3 2-6 2-8 1-3 3-4 8-5 13z"/>',
  perm:'<path d="M28 58c-8-3-8-12-4-15-5-5-3-13 3-15 0-8 7-13 13-12 4-6 15-6 19-1 7-1 13 5 12 12 6 2 8 10 4 15 4 4 3 13-4 16 0-9 0-17-4-24-5 1-9-1-11-3-4 4-11 4-15 1-3 3-6 4-9 3-3 6-4 14-4 23z"/>'}
function mercFace(m){
  // One with a picture of his own shows it instead of the drawing.
  if(m.photo)return '<div class="face" role="img" aria-label="'+m.name+' 사진" style="background-image:url('+m.photo+');background-size:cover;background-position:center"></div>'
  const l=m.look,dark='color-mix(in srgb,'+l.skin+' 78%,#5a2f1a)',line='#241a16',brow='color-mix(in srgb,'+l.hair+' 85%,#000)'
  const eyes=l.mouth==='grin'?'<path d="M38 46.500q3.500-4 7 0M55 46.500q3.500-4 7 0" stroke="'+line+'" stroke-width="2.200" stroke-linecap="round" fill="none"/>':'<ellipse cx="41.500" cy="46" rx="2" ry="2.500" fill="'+line+'"/><ellipse cx="58.500" cy="46" rx="2" ry="2.500" fill="'+line+'"/>'
  const mouth={grin:'<path d="M42 57q8 9 16 0z" fill="#7c2b26"/><path d="M43.500 57.500h13l-1 1.800h-11z" fill="#fff"/>',smile:'<path d="M43.500 57.500q6.500 5 13 0" stroke="#7c3a2c" stroke-width="2.200" stroke-linecap="round" fill="none"/>',flat:'<path d="M44.500 59h11" stroke="#7c3a2c" stroke-width="2.200" stroke-linecap="round"/>'}[l.mouth]
  return '<div class="face doodle" role="img" aria-label="'+m.name+' 그림"><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="'+l.tint+'"/><circle cx="50" cy="46" r="40" fill="#fff" opacity=".13"/>'
    +(l.suds?'<g fill="#fff" opacity=".7"><circle cx="16" cy="30" r="6"/><circle cx="86" cy="24" r="4"/><circle cx="80" cy="40" r="7"/><circle cx="22" cy="48" r="3.500"/></g>':'')
    +'<path d="M10 101c1-17 16-24 40-24s39 7 40 24z" fill="'+l.shirt+'"/>'+(l.trim&&!l.apron?'<path d="M24 80l8 21h6l-6-23zM76 80l-8 21h-6l6-23z" fill="'+l.trim+'" opacity=".9"/>':'')
    +(l.apron?'<path d="M35 101V86q15 5 30 0v15z" fill="'+l.apron+'"/><path d="M36 87l3-10M64 87l-3-10" stroke="'+l.apron+'" stroke-width="3.600"/>':'')
    +'<path d="M42 64h16v13c-3 6-13 6-16 0z" fill="'+dark+'"/>'+(l.tie?'<path d="M47 81h6l-1 4 3 16H45l3-16z" fill="'+l.tie+'"/>':'')
    +'<circle cx="31" cy="48" r="4.500" fill="'+dark+'"/><circle cx="69" cy="48" r="4.500" fill="'+dark+'"/><path d="M32 38c0-12 8-18 18-18s18 6 18 18v10c0 13-9 21-18 21s-18-8-18-21z" fill="'+l.skin+'"/>'
    +'<g fill="'+l.hair+'">'+CUTS[l.cut]+'</g><path d="M37.500 40.500q4-2.500 8-.5M54.500 40q4-2 8 .5" stroke="'+brow+'" stroke-width="2.400" stroke-linecap="round" fill="none"/>'+eyes
    +'<path d="M50 48.500l-1.800 4.500h3" stroke="'+dark+'" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+mouth+(l.stache?'<path d="M41 56.500q4.500-4 9-1.500 4.500-2.500 9 1.500-5 1.500-9 .3-4 1.200-9-.3z" fill="'+l.hair+'"/>':'')
    +(l.glasses?'<g fill="#ffffff22" stroke="#1b1d20" stroke-width="1.800"><rect x="35" y="41" width="13" height="10" rx="4"/><rect x="52" y="41" width="13" height="10" rx="4"/><path d="M48 45.500h4" fill="none"/></g>':'')
    +(HATS[l.gear]?.(l)||'')+'</svg></div>'
}
/* ---------- small pieces ---------- */
const HIRE_STEPS=['찾기','일정','연락','답장','합류'],hireSteps=at=>'<ol class="hireSteps" aria-label="섭외 단계">'+HIRE_STEPS.map((t,i)=>'<li class="'+(i<at?'done':i===at?'on':'')+'"'+(i===at?' aria-current="step"':'')+'>'+t+'</li>').join('')+'</ol>'
const tierTag=m=>'<em class="tierTag t'+m.tier+'">'+TIERS3[m.tier]+'</em>',freeTag=s=>'<em class="freeTag '+s.state+'">'+s.word+'</em>'
const hiredWord=h=>h.state==='sure'?'합류 확정':h.state==='here'?'도착':'못 옴'
const answerWord=(c,m)=>{const h=hiresOf(c).find(x=>x.id===m.id),t=c.day.talks?.[m.id];return h?hiredWord(h):!t?'':t.step==='no'?'거절':'대화 중'}
const interest=t=>'<div class="interest"><small>관심</small><span class="pips" aria-hidden="true">'+[.2,.4,.6,.8,.97].map((v,i)=>'<i'+(t.heart>=v-.2&&(i===0||t.heart>=[0,.2,.4,.6,.8][i])?' class="on"':'')+'></i>').join('')+'</span><b>'+heartWord(t.heart)+'</b>'+(insider?'<small>성공률 '+Math.round(100*limit(t.heart,.03,.97))+'%</small>':'')+'</div>'
// The other side is on the phone as well.
function huntLine(c){
  const h=huntOf(c);if(!h||h.state==='lost'&&!h.done)return ''
  const m=mercOf(h.id),club=clubName(h.club);if(h.state==='gone')return '<p class="hint">'+club+' 용병 '+josa(m.name,'은','는')+' 노쇼입니다.</p>';if(h.state==='lost')return ''
  return '<a class="huntRow" href="#hire-'+m.id+'">'+mercFace(m)+'<div><b>'+(h.state==='after'?club+'도 용병을 찾는 중':'상대 용병 '+m.name)+'</b><span>'+(h.state==='after'?m.name+' 선수에게 연락했다는 제보. 먼저 잡으면 못 데려갑니다.':posTag(m.pos)+m.job+'. '+club+' 유니폼을 입고 나옵니다.')+'</span></div><em class="freeTag '+(h.state==='after'?'tight':'busy')+'">'+(h.state==='after'?'경쟁 중':'상대 팀')+'</em></a>'
}
/* ---------- finding one ---------- */
const NEED={공격:'앞이 비었습니다. 넣을 줄 아는 사람으로 부릅시다.',미드:'가운데가 비었습니다. 공을 돌릴 사람이 필요합니다.',수비:'뒤가 비었습니다. 벽이 필요합니다. 진짜 벽이면 더 좋습니다.'}
function mercsPage(box){
  const c=career;if(!c.day||!hireOpen(c)){swapTo('office');return}
  calling=null;const leaks=leaksOf(c),worst=leaks.find(x=>x.bad)||leaks[0],hires=hiresOf(c).filter(x=>x.state!=='gone'),left=callsLeft(c),full=hires.length>=mercRoom(c),asked=Object.keys(c.day.talks||{}).map(mercOf),list=[...asked,...marketOf(c).filter(m=>!asked.includes(m))]
  box.innerHTML=inner('용병 찾기','office','감독실')+hireSteps(0)
    +'<div class="crew say coachSay">'+photo(member(COACH))+'<div><small>'+coachName+'</small><p>'+(full?'자리는 다 찼습니다. 이제 훈련합시다.':worst?NEED[worst.pos]:bigNight(c)?'큰 경기입니다. 부를 수 있으면 부릅시다.':'지금 인원으로도 됩니다. 그래도 물어보는 건 공짜입니다.')+'</p></div></div>'
    +card('','<ul class="gate"><li><small>남은 연락</small>'+left+'번</li><li><small>용병 자리</small>'+hires.length+' / '+mercRoom(c)+'</li><li><small>운영비</small><span class="'+(c.money<5?'bad':'')+'">'+won(c.money)+'</span></li></ul>')
    +card('오늘 연락되는 사람','<ul class="hireList">'+list.map(m=>{const s=scheduleOf(c,m),w=answerWord(c,m);return '<li><a href="#hire-'+m.id+'"'+(w==='거절'||w==='못 옴'?' class="off"':'')+'>'+mercFace(m)+'<div><b>'+m.name+tierTag(m)+'</b><span>'+posTag(m.pos)+m.job+'</span><small>'+(recOf(c,m.id).owe?'지난번 노쇼, 이번엔 반값 ':bondWord(recOf(c,m.id).bond)+', 일당 ')+mercFee(c,m)+'만 원</small>'+(wantedBy(c,m.id)&&!w?'<small class="rush">'+clubName(wantedBy(c,m.id))+'도 연락 중</small>':'')+'</div>'+(lostTo(c,m.id)&&w!=='거절'?'<em class="freeTag busy">상대 팀</em>':w?'<em class="freeTag '+(w==='거절'||w==='못 옴'?'busy':'free')+'">'+w+'</em>':freeTag(s))+'</a></li>'}).join('')+'</ul>')
    +(bookedOut(c).length?card('다른 팀이 먼저 데려간 사람','<ul class="hireList booked">'+bookedOut(c).map(x=>{const m=mercOf(x.id);return '<li><div class="row">'+mercFace(m)+'<div><b>'+m.name+'</b><span>오늘은 '+clubName(x.club)+'에서 뜁니다</span></div></div></li>'}).join('')+'</ul>'):'')
    +listCard('기록',[rowLink('mercbook','book','용병 수첩',Object.values(c.mercs||{}).filter(x=>x.met).length+' / '+MERCS.length)])+tabbar('office')
}
/* ---------- his day ---------- */
const span=(a,b)=>hourText(a)+' ~ '+hourText(b)
function dayLine(s){
  const from=5,to=24,at=h=>(limit(h,from,to)-from)/(to-from)*100
  return '<div class="dayLine" role="img" aria-label="경기 '+span(s.h,s.h+2)+(s.jobs.length?', '+s.jobs.map(j=>j.what+' '+span(j.from,j.to)).join(', '):', 일 없음')+'">'+s.jobs.map(j=>'<i class="job" style="left:'+at(j.from)+'%;width:'+(at(j.to)-at(j.from))+'%"></i>').join('')+'<i class="game" style="left:'+at(s.h)+'%;width:'+(at(s.h+2)-at(s.h))+'%"></i>'+[6,12,18,24].map(h=>'<small style="left:'+at(h)+'%">'+h+'시</small>').join('')+'</div>'
}
const DAYSAY={free:'경기 시간에 일이 없습니다.',tight:'일과 살짝 겹칩니다. 조금 지친 채로 올 수 있습니다.',busy:'한창 일할 시간입니다. 설득이 어렵고, 와도 지쳐 있습니다.'}
function hireCard(box,c,m){
  const s=scheduleOf(c,m),rec=recOf(c,m.id),p=mercPlayer(m),knew=[...rec.love.map(k=>APPROACH[k][0])],w=answerWord(c,m),stop=w?'':lostTo(c,m.id)?'이미 상대 팀으로 갔습니다':bookedOut(c).some(x=>x.id===m.id)?'오늘은 다른 팀에서 뜁니다':hiresOf(c).filter(x=>x.state!=='gone').length>=mercRoom(c)?'용병 자리가 다 찼습니다':callsLeft(c)<1?'오늘 연락은 다 썼습니다':''
  box.innerHTML='<div class="topline">'+back('mercs','용병 찾기')+'</div>'+hireSteps(1)+'<section class="person">'+mercFace(m)+'<div><h1>'+m.name+'</h1><p>'+posTag(m.pos)+m.job+'</p><p class="nickname">"'+m.line+'"</p></div><strong><small>능력</small>'+level(p.ca)+'</strong></section>'
    +card('일정 확인','<p class="lede">'+freeTag(s)+' '+dayText(dateOf(c))+'</p>'+dayLine(s)+facts([pair('우리 경기',span(s.h,s.h+2)),...s.jobs.map(j=>pair(j.what,span(j.from,j.to))),pair('오는 길',m.ride)])+'<p class="hint">'+DAYSAY[s.state]+'</p>')
    +(wantedBy(c,m.id)?card('섭외 경쟁','<p>'+clubName(wantedBy(c,m.id))+'도 '+m.name+' 선수를 찾고 있습니다. 대화가 잘되면 두 팀이 일당으로 겨룹니다. 놓치면 상대편으로 나옵니다.</p>'):'')
    +card('어떤 사람인가','<ul class="traits"><li><b>'+m.trait[0]+'</b><span>'+m.trait[1]+'</span></li><li><b>동네 소문</b><span>'+m.clue+'</span></li>'+(knew.length?'<li><b>통했던 말</b><span>'+knew.join(', ')+'</span></li>':'')+'</ul>'+facts([pair('사이',bondWord(rec.bond)),pair('같이 뛴 경기',rec.met?rec.met+'경기 '+rec.g+'골':'없음'),...(rec.ns?[pair('노쇼',rec.ns+'번','bad')]:[]),pair('부르는 값',mercFee(c,m)+'만 원'+(rec.owe?', 반값':''))]))
    +card('능력',pentagon(p.at)+'<p class="hint center">강점은 '+strongest(p.at)+'</p>'+habitChips(p))
    +'<div class="foot dock"><button class="primary" id="callHim"'+(stop?' disabled':'')+'>'+(stop||'연락하기')+'</button></div>'+tabbar('office')
  $('callHim').onclick=()=>{calling=m.id;hirePage(box,m.id);toY(0)}
}
/* ---------- the conversation ---------- */
let calling=null,replyTimer=0
const askedAside=t=>/^\(.*\)$/.test(t)
const bubble=(m,[me,text])=>me?'<li class="me"><div><p>'+esc(text)+'</p></div></li>':askedAside(text)?'<li class="aside"><span>'+esc(text.slice(1,-1))+'</span></li>':'<li>'+mercFace(m)+'<div><small>'+m.name+'</small><p>'+esc(text)+'</p></div></li>'
function hirePage(box,id){
  clearTimeout(replyTimer);const c=career,m=mercOf(id);if(!m||!c.day||!hireOpen(c)){swapTo('office');return}
  const t=c.day.talks?.[id];if(!t&&calling!==id)return hireCard(box,c,m)
  const h=hiresOf(c).find(x=>x.id===id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(t&&still)t.shown=t.log.length
  const shown=t?Math.min(t.shown||0,t.log.length):0,waiting=t&&shown<t.log.length,step=!t?'open':waiting?'wait':t.step
  const poor=x=>x>Math.max(0,c.money),btn=(k,text,note='',off=false)=>'<button data-say="'+k+'"'+(off?' disabled':'')+'>'+esc(text)+(note?'<small>'+note+'</small>':'')+'</button>'
  const choices=step==='open'?card('뭐라고 보낼까요?','<div class="answers">'+openLines(c,m).map(k=>btn(k,'"'+lineOf(c,k)+'"',APPROACH[k][0])).join('')+'</div><p class="hint">첫 메시지를 보내면 오늘 연락 한 번을 씁니다. '+m.clue+'</p>')
    :step==='ask'?card('뭐라고 답할까요?','<div class="answers">'+m.ask[1].map((a,i)=>btn(i,'"'+a[0]+'"')).join('')+'</div>')
    :step==='deal'?card('일당은 얼마로 할까요?','<div class="answers">'+offersOf(c,m).map(o=>btn(o.k,o.t,poor(o.fee)?'운영비 부족':'',poor(o.fee))).join('')+'</div><p class="hint">운영비 '+won(c.money)+'. 일당은 경기장에 도착하면 나갑니다.</p>')
    :step==='bid'?card('섭외 경쟁 '+t.bid.round+' / 3','<div class="bids"><div><small>'+sideName(t.bid.club)+'</small><b>'+t.bid.them+'만 원</b></div><i>:</i><div class="us"><small>우리</small><b>'+(t.bid.last?t.bid.last+'만 원':'아직')+'</b></div></div><div class="answers">'+bidsOf(c,m).map(o=>btn(o.k,'"'+o.t+'"',o.poor?'운영비 부족':o.k==='plea'?'평소 일당 '+o.fee+'만 원, 한 번에 결정':o.k==='jump'?'크게 불러 기선 제압':'',o.poor)).join('')+'</div><p class="hint">운영비 '+won(c.money)+'. 관심이 높을수록 말로도 넘어옵니다.</p>')
    :step==='more'?card(t.fee+'만 원을 부릅니다','<div class="answers">'+btn('yes','"좋습니다. '+t.fee+'만 원으로 하시죠."',poor(t.fee)?'운영비 부족':'',poor(t.fee))+btn('no','"그건 좀 어렵겠습니다."')+'</div>')
    :step==='yes'&&h?'<section class="cardbox hiredPass is-'+h.state+'"><small>'+(h.state==='gone'?'합류 취소':h.state==='here'?'경기장 도착':'합류 확정')+'</small>'+mercFace(m)+'<b>'+m.name+'</b><p>'+dayText(dateOf(c))+' '+hourText(hourOf(c))+', '+groundOf(c).name+'</p>'+facts([pair('일당',h.fee+'만 원'+(h.state==='gone'?', 안 냄':'')),pair('역할',posTag(m.pos)),...(h.flag?[pair('약속','끝까지 뛰게 하기')]:[]),pair('걱정',h.state==='gone'?'노쇼 명단 등재, 다음엔 반값':h.job==='busy'?'일하다 와서 지침':m.flake>.1?'가끔 안 나타남':h.job==='tight'?'조금 늦을 수 있음':'없음')])+'</section>'
    :step==='no'?card('','<p class="lede told">'+(t.beaten?clubName(t.beaten)+' 쪽으로 갔습니다.':'이번에는 안 되겠습니다.')+'</p><p class="hint">'+(t.beaten?'이번 경기에는 상대편으로 나옵니다. ':'')+(recOf(c,id).hate?'그 말은 '+m.name+'에게 안 통합니다. ':'')+'다음 경기에는 다시 연락할 수 있습니다.</p>'):''
  const more=callsLeft(c)>0&&hiresOf(c).filter(x=>x.state!=='gone').length<mercRoom(c)
  box.innerHTML='<div class="topline">'+back('mercs','용병 찾기')+'</div>'+hireSteps(step==='open'?2:step==='yes'?4:3)
    +'<header class="chatHead">'+mercFace(m)+'<div><h1>'+m.name+'</h1><p id="hireState">'+(step==='wait'?'답장 기다리는 중':step==='open'?m.job:step==='yes'?'같이 뜁니다':step==='no'?'대화 끝':'대화 중')+'</p></div></header>'
    +card('',(t&&!/^(yes|no)$/.test(step)&&step!=='wait'?interest(t):'')+'<ul class="talkline dm" id="dm" aria-live="polite">'+(t?t.log.slice(0,shown).map(x=>bubble(m,x)).join(''):'<li class="aside"><span>'+(recOf(c,id).met?'지난번 이후 첫 메시지입니다':'처음 연락하는 번호입니다')+'</span></li>')+'</ul>','dmBox')
    +choices+(step==='yes'||step==='no'?'<div class="foot dock'+(more?' two':'')+'">'+(more?'<a class="second" href="#mercs">'+(step==='yes'?'한 명 더 찾기':'다른 사람 찾기')+'</a>':'')+'<a class="primary" href="#office">감독실로</a></div>':'')+tabbar('office')
  box.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.say,done=step==='open'?mercText(c,id,k):step==='ask'?mercReply(c,id,+k):step==='deal'?mercDeal(c,id,k):step==='bid'?mercBid(c,id,k):mercMore(c,id,k==='yes');if(!done)return
    if(step==='more'&&k==='no')done.shown=done.log.length;medals(c);saveCareer(c);hirePage(box,id);$('dm').lastElementChild?.scrollIntoView({block:'center'})
  })
  if(waiting)play(box,c,m,t,shown)
}
// Sent, read, typing, answered: one line after another at the pace of a chat. A tap shows the rest at once.
function play(box,c,m,t,from){
  const list=$('dm'),alive=()=>list.isConnected&&career===c,see=()=>list.lastElementChild.scrollIntoView({block:'nearest',behavior:'smooth'})
  const finish=()=>{if(!alive())return;clearTimeout(replyTimer);t.shown=t.log.length;saveCareer(c);const y=pageY();hirePage(box,m.id);toY(y);const next=box.querySelector('.answers,.hiredPass,.told');next?.closest('.cardbox').scrollIntoView({block:/^(yes|no)$/.test(t.step)?'center':'end',behavior:'smooth'})}
  const later=(f,ms)=>replyTimer=setTimeout(()=>alive()&&f(),ms)
  const line=i=>{
    if(i>=t.log.length)return later(finish,350)
    const [me,text]=t.log[i];t.shown=i
    if(me){list.insertAdjacentHTML('beforeend',bubble(m,t.log[i]));const p=list.lastElementChild.querySelector('div');p.insertAdjacentHTML('beforeend','<small class="unread">1</small>');see();t.shown=i+1;return later(()=>{p.querySelector('.unread').remove();line(i+1)},900)}
    const last=i===t.log.length-1&&/^(yes|no|more)$/.test(t.step)
    later(()=>{
      if(askedAside(text)){list.insertAdjacentHTML('beforeend',bubble(m,t.log[i]));see();t.shown=i+1;return later(()=>line(i+1),900)}
      list.insertAdjacentHTML('beforeend','<li class="typing">'+mercFace(m)+'<div><small>'+m.name+'</small><p aria-label="입력 중"><i></i><i></i><i></i></p></div></li>');see()
      later(()=>{list.lastElementChild.outerHTML=bubble(m,t.log[i]);see();t.shown=i+1;line(i+1)},Math.min(1700,650+text.length*22))
    },last?1500:i>from+1?500:300)
  }
  list.onclick=finish;line(from)
}
/* ---------- afterwards ---------- */
function hiredCard(c){
  const f=c.last.foe,list=c.last.mercs||[],foe=f?card('상대 용병','<ul class="talkline"><li>'+mercFace(mercOf(f.id))+'<div><small>'+mercOf(f.id).name+', '+clubName(f.club)+(f.g?', '+f.g+'골':'')+'</small><p>'+esc(f.text)+'</p></div></li></ul>'):'';if(!list.length)return foe
  return foe+card('용병 후기','<ul class="talkline">'+list.map(x=>{const m=mercOf(x.id);return '<li>'+mercFace(m)+'<div><small>'+m.name+(x.mark?', 평점 '+x.mark:'')+(x.g?', '+x.g+'골':'')+'</small><p>'+esc(x.text)+'</p></div></li>'}).join('')+'</ul><ul class="gains">'+list.map(x=>'<li class="'+(x.up<0?'off':'')+'">'+mercOf(x.id).name+(x.up<0?' 서운해함':x.up>9?' 많이 친해짐':' 친해짐')+'</li>').join('')+'</ul>','','<a class="more" href="#mercbook">용병 수첩</a>')
}
function mercBook(box){
  const c=career,met=MERCS.filter(m=>c.mercs?.[m.id]?.met).sort((a,b)=>c.mercs[b.id].bond-c.mercs[a.id].bond),rest=MERCS.filter(m=>!met.includes(m))
  box.innerHTML=inner('용병 수첩')+'<p class="under">같이 뛴 사람 '+met.length+'명. 친해지면 일당이 싸지고 약속도 잘 지킵니다.</p>'
    +(met.length?card('같이 뛴 사람','<ul class="hireList book">'+met.map(m=>{const r=c.mercs[m.id];return '<li><div class="row">'+mercFace(m)+'<div><b>'+m.name+tierTag(m)+'</b><span>'+posTag(m.pos)+m.job+'</span><small>'+r.met+'경기 '+r.w+'승 '+r.g+'골'+(r.ns?', 노쇼 '+r.ns+'번':'')+(r.love.length?', 통한 말 '+r.love.map(k=>APPROACH[k][0]).join(', '):'')+'</small></div><em class="freeTag '+(r.bond<0?'busy':'free')+'">'+bondWord(r.bond)+'</em></div></li>'}).join('')+'</ul>'):'')
    +(rest.length?card('아직 못 만난 사람','<ul class="unknown">'+rest.map(m=>'<li><i>?</i><span>'+m.job+'</span></li>').join('')+'</ul>'):'')+tabbar('menu')
}
Object.assign(PAGES,{mercs:mercsPage,hire:hirePage,mercbook:mercBook});CAREER_PAGES.push('mercs','hire','mercbook')
