/* 비공식 기록실 and the evening in December: the table of things nobody asked to be counted, the envelopes, the hall of fame. */
const oddRow=(a,x,top,i)=>'<li'+(i?'':' class="top1"')+'>'+photo(member(x.n))+'<div><b>'+x.n+'</b><i class="meter" style="--v:'+Math.max(6,Math.round(100*x.v/top))+'%"></i></div><strong>'+x.text+'</strong></li>'
let oddSpan='now'
function oddsPage(box){
  const c=career,all=oddSpan==='all',lists=ODDS.map(a=>[a,oddList(c,a.id,all).slice(0,3)]),old=(c.galas||[]).filter(g=>g.at>=g.list.length)
  box.innerHTML=inner('비공식 기록실')+'<p class="under">리그가 안 세는 것만 셉니다. 연말 송년회에서 1위에게 상을 줍니다.</p><div class="seg wide" role="group" aria-label="기간"><button data-span="now" aria-pressed="'+!all+'">'+seasonName(c.season)+'</button><button data-span="all" aria-pressed="'+all+'">통산</button></div>'
    +lists.map(([a,l])=>'<section class="cardbox oddBox"><header><i aria-hidden="true">'+a.icon+'</i><div><h2>'+a.name+'</h2><small>'+a.by+'</small></div></header>'+(l.length?'<ol class="oddTop">'+l.map((x,i)=>oddRow(a,x,l[0].v,i)).join('')+'</ol>':'<p class="under0">아직 기록이 없습니다.</p>')+'</section>').join('')
    +bondTops(c,all)
    +(old.length?card('역대 명예의 전당','<ul class="links bare">'+old.map(g=>{const w=grandOf(g);return '<li><a href="#gala-'+g.s+'"><span>'+seasonName(g.s)+'</span><small>'+(w.k>1?w.n+' '+w.k+'관왕':'수상자 '+g.list.length+'명')+'</small></a></li>'}).join('')+'</ul>'):'')+tabbar('menu')
  box.querySelectorAll('[data-span]').forEach(b=>b.onclick=()=>{oddSpan=b.dataset.span;const y=pageY();oddsPage(box);toY(y)})
}
// On the result page: what went into the other book tonight.
const oddToday=c=>{const l=c.odd?.s===c.season?c.odd.today:[];return l.length?card('오늘의 비공식 기록','<ul class="oddNews">'+l.map(x=>'<li><i aria-hidden="true">'+oddById(x.k).icon+'</i><p><b>'+x.n+'</b> '+esc(x.t)+'</p></li>').join('')+'</ul><a class="more" href="#odds">비공식 기록실</a>'):''}
const oddMine=(c,n)=>{const l=ODDS.map(a=>[a,oddValue(c,a.id,n)]).filter(x=>x[1]>0);return l.length?card('비공식 기록',facts(l.map(([a])=>{const first=oddList(c,a.id)[0]?.n===n;return pair(a.icon+' '+a.name,oddText(c,a.id,n)+(first?'<em class="firstTag">1위</em>':''))}))):''}
/* ---------- the evening ---------- */
const SEASONEND=c=>galaOpen(c)?'<a class="second" href="#'+(worldOwed(c)?'worldletter">시상식 건너뛰기':'term">연임 투표로')+'</a><a class="primary" id="onward" href="#gala">송년회 시상식 열기</a>':''
function galaCard(c){
  const g=galaOf(c);if(!g)return '';if(galaOpen(c))return '<section class="cardbox galaDoor"><small>12월, 할라피뇨 FC 송년회</small><h2>비공식 시상식</h2><p>'+g.list.length+'개의 상이 봉투에 들어 있습니다. 누가 받을지 맞혀 보세요.</p><p class="galaIcons" aria-hidden="true">'+g.list.map(a=>'<i>'+oddById(a.id).icon+'</i>').join('')+'</p></section>'
  const w=grandOf(g);return card('송년회 시상식','<p class="lede">'+(w.k>1?w.n+' 선수가 '+w.k+'관왕입니다.':g.list.length+'개 상의 주인이 모두 달랐습니다.')+'</p><a class="more" href="#gala">'+seasonName(g.s)+' 명예의 전당</a>')
}
const bulbs=[...Array(15)].map((_,i)=>{const x=12+i*24,y=17+15*Math.abs(Math.sin(x/120*Math.PI));return '<circle cx="'+x+'" cy="'+y+'" r="3.600" fill="'+['#ffd98a','#f6f0dc','#f0a35e'][i%3]+'"/>'}).join('')
const curtain=[0,1,2,3].map(i=>'<path d="M'+i*22+' 0h22v230q-11-8-22 0z" fill="'+(i%2?'#1d5a45':'#17493a')+'"/><path d="M'+(360-i*22)+' 0h-22v230q11-8 22 0z" fill="'+(i%2?'#1d5a45':'#17493a')+'"/>').join('')
const stageArt=(year,lit)=>'<svg viewBox="0 0 360 230" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="360" height="230" fill="#0f1f1b"/><path d="M180 -30 70 206h220z" fill="#fff3cf" opacity="'+(lit?.2:.09)+'"/>'+curtain+'<path d="M0 12q60 34 120 6t120 0 120-6" fill="none" stroke="#0009" stroke-width="1.500"/>'+bulbs+'<path d="M0 196h360v34H0z" fill="#6d4a30"/><path d="M0 196h360v5H0z" fill="#8f6543"/><ellipse cx="180" cy="203" rx="96" ry="10" fill="#fff3cf" opacity="'+(lit?.28:.12)+'"/><text x="180" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#f3dfae">'+year+' 할라피뇨 FC 송년회</text></svg>'
let onStage=null,drum=0
const hostSays=t=>'<div class="crew host">'+photo(member('이동현'))+'<div><small>사회, 이동현</small><p>'+esc(t)+'</p></div></div>'
function galaPage(box,s){
  const c=career,now=galaOf(c),g=s?(c.galas||[]).find(x=>x.s===+s):now||(c.galas||[])[0];if(!g||s&&g.at<g.list.length&&g!==now){swapTo('odds');return}
  if(onStage&&onStage.g!==g)onStage=null
  if(g.at>=g.list.length&&!onStage)return famePage(box,c,g)
  const i=onStage?onStage.i:g.at,a=g.list[i],o=oddById(a.id),[w]=a.top,won=onStage,names=nominees(c,g,i),of=g.list.length,[say,back2]=speechOf(c,g,i)
  box.innerHTML='<div class="topline">'+back('office','시즌 결과',true)+'<button class="quiet" id="allOpen">'+(won?'':'한 번에 열기')+'</button></div><section class="galaStage'+(won?' lit':'')+'">'+stageArt(seasonName(g.s).replace(' 시즌',''),won)+'<div>'+(won?photo(member(w[0])):'<i class="bigIcon" aria-hidden="true">'+o.icon+'</i>')+'</div></section>'
    +'<section class="after"><p class="under">'+(i+1)+' / '+of+(won?', '+o.icon+' '+o.name:', '+o.by+' 1위')+'</p><h1 class="large">'+(won?w[0]:o.name)+'</h1>'+(won?'<p class="galaMark">'+w[1]+'</p>':'')+'</section>'
    +(won?'<p class="guessed '+(won.hit?'hit':'')+'" role="status">'+(won.pick?won.hit?'맞혔습니다. 선수들을 잘 아시네요.':won.pick+' 선수는 아니었습니다.':'')+'</p><section class="cardbox speech"><blockquote>'+photo(member(w[0]))+'<p>'+esc(say)+'</p></blockquote><p class="chose">'+esc(back2)+'</p></section>'
        +(a.why.length?card('심사 기록','<ul class="proof">'+[...new Set(a.why)].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'):'')
        +(a.top.length>1?card('아깝게 놓친 사람','<ul class="nearly">'+a.top.slice(1).map(([n,v])=>'<li>'+photo(member(n))+'<b>'+n+'</b><span>'+v+'</span></li>').join('')+'</ul>'):'')
        +'<div class="foot dock low"><button class="primary" id="nextPrize">'+(g.at<of?'다음 상, '+oddById(g.list[g.at].id).name:'명예의 전당 보기')+'</button></div>'
      :hostSays(STAGE[a.id][0])+card('누가 받을까요?','<div class="nominees">'+names.map(n=>'<button data-name="'+n+'">'+photo(member(n))+'<b>'+n+'</b></button>').join('')+'</div><p class="hint">한 명을 고르면 봉투를 엽니다.'+(i?' 지금까지 '+g.hits+'명 맞혔습니다.':'')+'</p>'))
  const redo=()=>{galaPage(box,s);toY(0)}
  if(won)$('allOpen').remove();else $('allOpen').onclick=()=>{openRest(c);saveCareer(c);onStage=null;redo()}
  if($('nextPrize'))$('nextPrize').onclick=()=>{onStage=null;redo()}
  box.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>{
    if(drum)return;const pick=b.dataset.name,x=openEnvelope(c,pick);if(!x)return;saveCareer(c);onStage={g,i,pick,hit:x.hit}
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){redo();return}
    // The host takes his time with the envelope.
    const all=[...box.querySelectorAll('[data-name]')];all.forEach(q=>q.setAttribute('aria-pressed',q===b));box.querySelector('.nominees').classList.add('rolling');$('allOpen').disabled=true;let k=0
    drum=setInterval(()=>{if(!b.isConnected){clearInterval(drum);drum=0;return}all.forEach((q,j)=>q.classList.toggle('glow',j===k%all.length));if(++k>8){clearInterval(drum);drum=0;redo()}},150)})
}
function famePage(box,c,g){
  const w=grandOf(g),now=g===galaOf(c),n=g.list.length
  box.innerHTML='<div class="topline">'+(now?back('office','시즌 결과',true):back('odds','비공식 기록실'))+'</div><h1 class="large">'+seasonName(g.s)+'<br>명예의 전당</h1>'
    +(w.k>1?'<section class="cardbox grand">'+photo(member(w.n))+'<div><small>올해의 할라피뇨</small><b>'+w.n+'</b><span>'+w.k+'관왕</span></div></section>':'')
    +'<ul class="fame">'+g.list.map(a=>{const o=oddById(a.id),[p,v]=a.top[0];return '<li>'+photo(member(p))+'<i aria-hidden="true">'+o.icon+'</i><small>'+o.name+'</small><b>'+p+'</b><span>'+v+'</span></li>'}).join('')+'</ul>'
    +(now&&g.said.some(Boolean)?card('','<p class="lede">'+n+'명 중 '+g.hits+'명을 맞혔습니다.</p><p>'+(g.hits>7?'선수단이 조금 무서워합니다. 신임이 올랐습니다.':g.hits>2?'선수들을 꽤 잘 알고 계십니다. 신임이 조금 올랐습니다.':'내년에는 단톡방을 조금 더 자주 보시면 좋겠습니다.')+'</p>'):'')
    +(now&&c.awards?.length?card('특전 시상','<ul class="awards">'+c.awards.map(a=>'<li>'+photo(member(a.who))+'<div><small>'+a.name+'</small><b>'+a.who+'</b><span>특전: '+a.gift+'</span></div><strong>'+a.v+'</strong></li>').join('')+'</ul>'):'')
    +(now&&!c.term?.votes?'<div class="foot dock low">'+(worldOwed(c)?'<a class="primary" href="#worldletter">시즌 마무리하기</a>':'<a class="primary" href="#term">연임 투표 준비하기</a>')+'</div>':tabbar('menu'))
}
Object.assign(PAGES,{odds:oddsPage,gala:galaPage});CAREER_PAGES.push('odds','gala')
