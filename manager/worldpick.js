/* 명단 발탁: twenty-seven want to go, fourteen can. The pages between the invitation and the draw. The rules are in world.js, nothing is decided here. */
let pickPos='전체',pickSort='ca'
const PICK_SORTS=[['ca','능력'],['att','출석'],['g','골']]
// The list as it stands is kept in the career, so a page that was closed opens with the same seats taken.
function draftOf(c){const w=worldOf(c),fit=tourFit(c);w.draft=[...new Set(Array.isArray(w.draft)?w.draft:[])].filter(n=>fit.includes(n)).slice(0,tourSize(c));return w.draft}
const pickRow=(c,p)=>({p,ca:caNow(c,p.name),att:c.att?.[p.name]||0,g:c.goals?.[p.name]||0,n:c.stats?.[p.name]?.n||0,hurt:c.hurt[p.name]?.n>2?c.hurt[p.name]:null})
const pickNote=x=>x.hurt?x.hurt.what+'로 못 갑니다':'출석 '+x.att+'번'+(x.g?', '+x.g+'골':'')
const POWER=[[92,'최정예'],[78,'탄탄함'],[60,'무난함'],[0,'모험']],LOYAL=[[7,'아주 좋음'],[5,'좋음'],[0,'서운함']],wordOf=(l,v)=>l.find(x=>v>=x[0])[1]
const pickAsk=q=>q.left>0?q.left+'명 더 뽑아야 합니다':q.short.length?q.short.map(p=>p+' '+(TOUR_MIN-q.by[p])+'명').join(', ')+'이 모자랍니다. 다른 자리와 바꿔 주세요':'다 뽑았습니다. 발표하면 바꿀 수 없습니다'
const cabin=(c,l,size)=>'<ol class="cabin">'+Array.from({length:size},(_,i)=>{const n=l[i];return '<li>'+(n?'<button data-out="'+n+'" aria-label="'+n+' 빼기">'+photo(member(n))+'<b>'+n+'</b></button>':'<span aria-label="빈자리 '+(i+1)+'"><i>'+(i+1)+'</i></span>')+'</li>'}).join('')+'</ol>'
const seatTally=(c,q)=>'<ul class="lines3">'+LINES3.map(p=>'<li class="'+(q.short.includes(p)?'low':'')+'">'+posTag(p)+'<b>'+q.by[p]+'명</b></li>').join('')+'</ul><dl class="weigh"><div><dt>전력</dt><dd>'+(q.by.수비+q.by.미드+q.by.공격>9?wordOf(POWER,q.power):'고르는 중')+'</dd>'+meter(q.power,'')+'</div><div><dt>의리</dt><dd>'+q.regs+' / '+REGULARS+'명</dd>'+meter(q.regs*100/REGULARS,'')+'</div></dl><p class="hint">전력은 상위 10명 기준, 의리는 올해 제일 자주 나온 '+REGULARS+'명 기준입니다. 자주 나온 선수를 많이 데려가면 사기가 오릅니다.</p>'
function pickPage(box,c){
  const size=tourSize(c),fit=tourFit(c).length,again=c.world.n>0,ask=letter.pick==='ask'
  const intro=again?'이번에도 '+fit+'명이 다 간답니다. 자리는 또 '+size+'개입니다.':ask?'투표 올렸더니 3분 만에 '+fit+'명 전원 참석입니다. 처음 있는 일입니다. 그런데 자리는 '+size+'개입니다.':'단톡방에 말했더니 '+fit+'명이 다 여권 사진부터 올립니다. 그런데 자리는 '+size+'개입니다.'
  box.innerHTML='<div class="topline">'+back('office','감독실',true)+'</div><h1 class="large">명단 발탁</h1><ul class="wSay">'+sayRow(COACH,intro)+'</ul><section class="cardbox plane"><header><h2>상파울루행</h2><span id="seatNo"></span></header><div id="seats"></div><div id="tally"></div></section>'
    +'<div class="seg wide" role="group" aria-label="포지션">'+['전체',...LINES3].map(x=>'<button data-ppos="'+x+'" aria-pressed="'+(x===pickPos)+'">'+x+'</button>').join('')+'</div><div class="pickSort" role="group" aria-label="정렬"><span>정렬</span>'+PICK_SORTS.map(([k,t])=>'<button data-psort="'+k+'" aria-pressed="'+(k===pickSort)+'">'+t+'</button>').join('')+'</div>'
    +'<ul class="pool" id="pool"></ul><p class="hint">코치, 트레이너, 분석관, 홍보를 맡은 선수는 뽑지 않아도 스태프로 함께 갑니다. 대신 경기에는 못 뜁니다.</p><div class="foot dock low wPick"><p class="dockNote" id="pickAsk" role="status"></p><button class="second" id="pickAuto">코치 추천</button><button class="primary" id="pickGo"></button></div>'
  const paint=()=>{
    const l=draftOf(c),q=tourCheck(c,l),full=q.left<1;$('seatNo').textContent=l.length+' / '+size;$('seats').innerHTML=cabin(c,l,size);$('tally').innerHTML=seatTally(c,q);$('pickAsk').textContent=pickAsk(q);$('pickGo').textContent=size+'명 발표';$('pickGo').disabled=!q.ok
    box.querySelectorAll('[data-pick]').forEach(b=>{const on=l.includes(b.dataset.pick);b.setAttribute('aria-pressed',on);b.classList.toggle('full',full&&!on)})
    box.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>flip(b.dataset.out))
  },flip=n=>{const l=draftOf(c),i=l.indexOf(n);if(i>=0)l.splice(i,1);else if(l.length<size)l.push(n);else{$('pickAsk').textContent='자리가 다 찼습니다. 한 명을 먼저 빼 주세요';return}saveCareer(c);paint()}
  const pool=()=>{
    const rank=MEMBERS.map(p=>[p.name,caNow(c,p.name)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),rows=MEMBERS.filter(p=>pickPos==='전체'||p.pos===pickPos).map(p=>pickRow(c,p)).sort((a,b)=>!!a.hurt-!!b.hurt||b[pickSort]-a[pickSort]||b.ca-a.ca)
    $('pool').innerHTML=rows.map(x=>'<li><button data-pick="'+x.p.name+'"'+(x.hurt?' disabled':'')+'>'+photo(x.p)+'<span><b>'+x.p.name+(STAFF.some(s=>s.who===x.p.name)?'<em>'+STAFF.find(s=>s.who===x.p.name).title+'</em>':'')+'</b><small>'+posTag(x.p.pos)+pickNote(x)+'</small></span>'+'<span class="able">'+level(x.ca)+'<small>팀 '+(rank.indexOf(x.p.name)+1)+'위</small></span><i class="tick" aria-hidden="true"></i></button></li>').join('');box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>flip(b.dataset.pick));paint()
  }
  box.querySelectorAll('[data-ppos]').forEach(b=>b.onclick=()=>{pickPos=b.dataset.ppos;box.querySelectorAll('[data-ppos]').forEach(x=>x.setAttribute('aria-pressed',x===b));pool()})
  box.querySelectorAll('[data-psort]').forEach(b=>b.onclick=()=>{pickSort=b.dataset.psort;box.querySelectorAll('[data-psort]').forEach(x=>x.setAttribute('aria-pressed',x===b));pool()})
  // The coach keeps whoever the manager has already chosen as long as there is room for a fair list, and only fills the rest.
  $('pickAuto').onclick=()=>{const l=draftOf(c),r=seeded(c.id+c.season+'list');c.world.draft=l.length<size?fillTour(c,l,r):pickTour(c,r);saveCareer(c);paint();$('pickAsk').textContent=l.length&&l.length<size?coachName+'가 남은 자리를 채웠습니다. 바꿔도 됩니다':coachName+'의 추천입니다. 본인은 '+(c.world.draft.includes(COACH)?'눈치껏 넣었답니다':'뺐답니다')}
  $('pickGo').onclick=()=>{const l=draftOf(c);if(!tourValid(c,l))return;openWorld(c,Math.random,l);letter={id:c.id,step:'named',pick:letter.pick};saveCareer(c);wfccSkin();namedPage(box,c);toY(0)}
  pool()
}
function fillTour(c,kept,r){
  const out=[...kept],size=tourSize(c),want=[...pickTour(c,r),...tourBest(c)].filter(n=>!out.includes(n)),line=p=>out.filter(n=>member(n).pos===p).length
  for(const p of LINES3)for(const n of [...new Set(want)])if(line(p)<TOUR_MIN&&out.length<size&&member(n).pos===p&&!out.includes(n))out.push(n)
  for(const n of want)if(out.length<size&&!out.includes(n))out.push(n)
  return out
}
/* ---------- the list is read out ---------- */
function namedLines(c){
  const w=c.world.cur,t=w.tour,r=seeded(w.seed+'named'),inn=n=>t.includes(n),q=tourCheck(c,t),said=new Set([COACH]),out=[],say=(n,x)=>{if(n&&!said.has(n)){said.add(n);out.push([n,x])}},rank=tourBest(c),gone=rank.filter(n=>!inn(n)&&!STAFF.some(s=>s.who===n)),low=[...rank].reverse().find(inn)
  out.push([COACH,inn(COACH)?'제 이름이 있습니다. 하체부터 준비하겠습니다.':'저는 명단에 없습니다. 벤치에서 소리 지르는 게 제 일입니다.'])
  if(inn('강민우')&&inn('김민주'))say('강민우','가게 문에 "브라질 갑니다" 붙이겠습니다.');else if(inn('강민우'))say('김민주','사장님 다녀오세요. 가게는 제가 지킵니다.');else if(inn('김민주'))say('강민우','우리 알바생이 세계대회에 나갑니다. 유급 휴가 줍니다.')
  if(inn('이준희'))say('이준희',inn(COACH)?'건희야, 엄마가 둘 다 간다고 우신다.':'건희야, 이번에는 형이 선수고 네가 짐꾼이다.')
  if(low&&member(low).ca<89)say(low,pickOne(['저요? 진짜 저요? 동명이인 아니고요?','저를요? 왜요? 아니, 갑니다.'],r))
  say(mix(t.filter(n=>!said.has(n)&&!STAFF.some(s=>s.who===n)),r)[0],pickOne(['여권 어디 있지. 여권부터 찾겠습니다.','엄마한테 먼저 전화하고 오겠습니다.','회사에 뭐라고 하죠? 진짜로 뭐라고 하죠?','브라질이요? 저 반바지 하나밖에 없는데.'],r))
  if(gone[0])say(gone[0],pickOne(['괜찮습니다. 진짜 괜찮습니다. 여권은 그냥 꺼내 본 겁니다.','저 없이 되겠어요? ...되겠네요. 다녀오세요.'],r))
  say(mix(gone.filter(n=>!said.has(n)),r)[0],pickOne(['새벽 알람 맞췄습니다. 우승하고 오세요.','공항까지는 제가 태워 드립니다. 거기까지만요.'],r))
  out.push([COACH,q.regs>=7?'일요일마다 나온 사람들이 갑니다. 이게 맞습니다.':q.regs<=4?'못 가는 사람들 얼굴 보고 왔습니다. 이기고 와야 합니다.':'명단은 나왔습니다. 이제 이기면 됩니다.']);return out
}
function namedPage(box,c){
  const w=c.world.cur;let i=0
  box.innerHTML='<section class="wLetter">'+globeArt()+'<h1 class="large">최종 명단</h1><p class="under">'+WFCC+', 할라피뇨 FC '+w.tour.length+'명</p>'+LINES3.map(p=>{const l=tourBest(c).filter(n=>w.tour.includes(n)&&member(n).pos===p);return l.length?'<div class="cardbox calledUp"><h2>'+p+' '+l.length+'명</h2><ul>'+l.map(n=>'<li style="--d:'+(.15+i++*.14).toFixed(2)+'s">'+photo(member(n))+'<b>'+n+'</b></li>').join('')+'</ul></div>':''}).join('')
    +'<ul class="wSay">'+namedLines(c).map(([n,x])=>sayRow(n,x)).join('')+'</ul></section><div class="foot dock low"><button class="primary" id="toDraw">조 추첨 결과 보기</button></div>'
  $('toDraw').onclick=()=>{letter.step='draw';drawPage(box,c);toY(0)}
}
