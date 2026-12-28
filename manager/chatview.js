/* The pages of the group chat: the way in from the office, the room, private words, the people and the case files. Page code for groupchat.js. */
const faceIn=n=>n==='행복한하루'?'<div class="face guest" aria-hidden="true">🌷</div>':member(n)?photo(member(n)):faceOf(career.look)
const textIn=m=>m.k==='d'?'삭제된 메시지입니다':m.k==='p'?'투표: '+m.v.t:m.x
const bubbleIcon='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+ICON.chat+'</svg>',chevron='<svg class="chev" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg>'
const whenIn=(c,t)=>{const now=roomOf(c).now,d=dayAt(now)-dayAt(t);return d<1?clockText(t%DAY):d<2?'어제':(x=>(x.getMonth()+1)+'월 '+x.getDate()+'일')(dateAt(t))}
const badge99=n=>n>99?'99+':n
let pingOn=true;try{pingOn=localStorage.getItem('jfc-ping')!=='off'}catch{}
const setPing=on=>{pingOn=on;try{localStorage.setItem('jfc-ping',on?'on':'off')}catch{}}
/* ---------- ways in ---------- */
const roomLink=c=>{const n=roomUnread(c);return '<a class="post chatPost" href="#chat" aria-label="할라피뇨 단톡방'+(n?', 안 읽은 메시지 '+n+'개':'')+'">'+icon('chat')+(n?'<i>'+count9(n)+'</i>':'')+'</a>'}
const lastWords=c=>[...roomOf(c).log].reverse().find(m=>m.k!=='s')
/* ---------- one message ---------- */
const quipsIn=m=>m.q?.length?'<div class="quips">'+m.q.map(([e,n])=>'<button class="quip'+(m.my===e?' mine':'')+'" data-thumb="'+m.i+'" data-e="'+e+'" aria-label="'+e+' '+n+'명"'+(m.k||m.me?' disabled':'')+'>'+e+' <b>'+n+'</b></button>').join('')+'</div>':''
const pollIn=v=>{const all=Math.max(1,...v.o.map(x=>x[1]));return '<div class="vote"><small>투표</small><b>'+esc(v.t)+'</b><ul>'+v.o.map(([t,n])=>'<li'+(n===all?' class="most"':'')+'><span>'+esc(t)+'</span><em>'+n+'명</em><i style="--v:'+Math.round(100*n/all)+'%"></i></li>').join('')+'</ul></div>'}
function roomRow(c,m,prev){
  const day=!prev||dayAt(prev.t)!==dayAt(m.t)?'<li class="dayLine2"><span>'+dayText(dateAt(m.t))+'</span></li>':''
  if(m.k==='s')return day+'<li class="aside2"><span>'+esc(m.x)+'</span></li>'
  const cont=!day&&prev&&!prev.k&&prev.n===m.n&&!!prev.me===!!m.me&&prev.e===m.e&&m.t-prev.t<3,left=unreadLeft(c,m),time='<time>'+(left?'<i aria-label="안 읽은 사람 '+left+'명">'+left+'</i>':'')+clockText(m.t%DAY)+'</time>'
  const body=m.k==='d'?'<span class="gone">삭제된 메시지입니다</span>':m.k==='p'?pollIn(m.v):'<span'+(m.k==='n'?' class="board"':'')+'>'+(m.k==='n'?'<small>공지</small>':'')+(m.r?'<q><b>'+esc(m.r.n||'감독님')+'에게 답장</b>'+esc(m.r.x)+'</q>':'')+esc(m.x)+'</span>'
  if(m.me)return day+'<li class="mine'+(cont?' cont':'')+'" data-i="'+m.i+'"><div><p>'+time+body+'</p>'+quipsIn(m)+'</div></li>'
  return day+'<li class="'+(cont?'cont':'')+'" data-i="'+m.i+'">'+(cont?'<i class="gapFace"></i>':member(m.n)?'<a href="#chat-dm'+member(m.n).id+'" aria-label="'+m.n+' 님과 개인톡">'+faceIn(m.n)+'</a>':faceIn(m.n))+'<div>'+(cont?'':'<small>'+esc(m.n)+'</small>')+'<p>'+body+time+'</p>'+quipsIn(m)+'</div></li>'
}
const typingRow=n=>'<li class="typing">'+faceIn(n)+'<div><small>'+esc(n)+'</small><p aria-label="'+esc(n)+' 님이 입력 중"><i></i><i></i><i></i></p></div></li>'
/* ---------- the room ---------- */
// from: the oldest message on the page. readTo: where he had read to when he came in. live: what is still to be typed out before his eyes.
let room=null
const PAGE50=50,atEnd=()=>document.body.scrollHeight-document.body.scrollTop-innerHeight<140,toEnd=smooth=>document.body.scrollTo({top:document.body.scrollHeight,behavior:smooth?'smooth':'auto'})
function chatPage(box,at){
  if(at==='people')return peoplePage(box);if(at==='files')return filesPage(box);if(at==='dm')return dmList(box);if(/^dm\d+$/.test(at||''))return dmPage(box,+at.slice(2))
  const c=career,g=roomOf(c),still=matchMedia('(prefers-reduced-motion:reduce)').matches,unread=roomUnread(c);clearTimeout(room?.timer)
  // The newest subject, if he has not seen it, is typed out once he has scrolled down to it.
  const last=g.log.at(-1),tail=last&&!still?g.log.filter(m=>m.e===last.e&&m.i>g.read&&!m.me):[],live=tail.length>1&&tail.length<9?tail:[]
  const shown=g.log.filter(m=>!live.includes(m)),first=shown.findIndex(m=>m.i>g.read),from=Math.max(0,Math.min(shown.length-PAGE50,first<0?1e9:first-6))
  room={c,box,from,readTo:unread&&first>0?g.read:-1,live,shown:g.log.length-live.length,timer:0,sheet:'',folded:false}
  box.innerHTML='<header class="roomTop"><div>'+'<a class="meetBack" href="#office" data-back aria-label="뒤로">'+meetArrow+'</a><h1>할라피뇨 단톡방</h1><small aria-label="참여자 '+roomSize(c)+'명">'+roomSize(c)+'</small><button id="roomMore" aria-label="더보기" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div><nav class="roomMenu" id="roomMenu" hidden></nav><div id="roomPins"></div></header>'
    +'<div id="olderMark"></div><ol class="chat room" id="room"></ol><div id="roomEnd"></div><footer class="roomBar" id="roomBar"></footer>'
  drawRoom();drawPins();drawBar();if(shown.length)readRoom(c,shown.at(-1).i);saveCareer(c)
  $('roomMore').onclick=()=>{const n=$('roomMenu');n.hidden=!n.hidden;$('roomMore').setAttribute('aria-expanded',!n.hidden);if(!n.hidden)drawMenu()}
  // After the shell has put the page at its top, go to where he stopped reading, or to the newest words.
  queueMicrotask(()=>{if(!$('room'))return;const line=box.querySelector('.readTo');if(line)document.body.scrollTop=Math.max(0,line.getBoundingClientRect().top+document.body.scrollTop-innerHeight*.32);else toEnd();watchEnds()})
}
// New words pull the page along until he scrolls away himself.
for(const k of ['touchmove','wheel'])addEventListener(k,()=>{if(room)room.stick=false},{passive:true})
const stillHere=c=>room?.c===c&&career===c&&$('room')?.isConnected&&location.hash==='#chat'
function rowsFrom(c,list,prev){let out='';for(const m of list){if(room.readTo>=0&&m.i>room.readTo&&(!prev||prev.i<=room.readTo))out+='<li class="readTo"><span>여기까지 읽었습니다</span></li>';out+=roomRow(c,m,prev);prev=m}return out}
function drawRoom(){
  const {c,from,live}=room,g=c.gc,list=g.log.filter(m=>!live.includes(m)).slice(from);$('room').innerHTML=(from?'':oldTimes(c))+rowsFrom(c,list,null)+(live.length?typingRow(live[0].n||'이동현'):'')
}
// The seasons whose talk has been let go stand at the very top, in a line or two each.
const oldTimes=c=>{const g=c.gc;return (g.sum||[]).length?'<li class="oldTimes"><b>지난 대화는 정리됐습니다</b>'+g.sum.slice(0,3).map(s=>'<span>'+seasonName(s.s)+', 메시지 '+s.n+'개. 가장 말이 많았던 사람 '+(s.top[0]?.[0]||'')+'</span>').join('')+'<a class="more" href="#chat-files">명대사와 사건 파일</a></li>':''}
function drawPins(){
  const c=room.c,g=c.gc,p=g.pin,s=storyNow(c)
  $('roomPins').innerHTML=(p?'<button class="pinLine" id="pinLine" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/></svg><span>'+esc(p.x)+'</span></button>':'')+(s?'<a class="storyLine" href="#chat-files"><b>'+esc(s.name)+'</b><span>'+esc(s.tease||'다음 소식을 기다리는 중')+'</span><em>'+s.part+' / '+s.of+'</em></a>':'')
  if($('pinLine'))$('pinLine').onclick=e=>e.currentTarget.setAttribute('aria-expanded',e.currentTarget.classList.toggle('open'))
}
function drawMenu(){
  const c=room.c;$('roomMenu').innerHTML='<a href="#chat-people">참여자 '+roomSize(c)+'명</a><a href="#chat-files">사건 파일 '+c.gc.files.length+'개</a><a href="#chat-dm">개인톡</a><button id="pingKey" aria-pressed="'+pingOn+'">새 소식 알림 '+(pingOn?'켜짐':'꺼짐')+'</button>'
  $('pingKey').onclick=()=>{setPing(!pingOn);drawMenu()}
}
let ends=null
function watchEnds(){
  ends?.disconnect();ends=new IntersectionObserver(list=>{for(const e of list){if(!e.isIntersecting||!room)continue;if(e.target.id==='olderMark')older();else playLive()}},{rootMargin:'60px 0px 0px'})
  ends.observe($('olderMark'));ends.observe($('roomEnd'))
}
// Fifty more, without the page jumping.
function older(){
  if(!room.from||!stillHere(room.c))return;const list=$('room'),was=document.body.scrollHeight,top=document.body.scrollTop,to=room.from;room.from=Math.max(0,to-PAGE50)
  const all=room.c.gc.log.filter(m=>!room.live.includes(m)),add=all.slice(room.from,to);if(dayAt(add.at(-1).t)===dayAt(all[to].t))list.querySelector('.dayLine2')?.remove()
  list.insertAdjacentHTML('afterbegin',(room.from?'':oldTimes(room.c))+rowsFrom(room.c,add,null));document.body.scrollTop=top+document.body.scrollHeight-was
}
// Typing, then the words, at the pace of people with one thumb. A tap on the page shows the rest at once.
function playLive(){
  if(!room.live.length||room.playing)return;const c=room.c;room.playing=true;room.stick=true
  const put=()=>{
    clearTimeout(room.timer);if(!stillHere(c)||!room.live.length)return;const m=room.live.shift(),end=room.stick=room.stick||atEnd(),list=$('room'),shown=c.gc.log.filter(x=>x.i<m.i);list.querySelector('.typing')?.remove()
    list.insertAdjacentHTML('beforeend',rowsFrom(c,[m],shown.at(-1)||null));readRoom(c,m.i);if(room.live.length)list.insertAdjacentHTML('beforeend',nextUp())
    if(end)toEnd(true);if(!room.live.length){room.playing=false;clearTimeout(room.timer);saveCareer(c);drawBar();drawPins();if(end)requestAnimationFrame(()=>toEnd(true));return}step2()
  }
  const nextUp=()=>{const n=room.live.find(m=>m.n)?.n;return n&&!room.live[0].me&&room.live[0].k!=='s'?typingRow(room.live[0].n):''}
  const step2=()=>{const m=room.live[0];room.timer=setTimeout(put,m.k==='s'?900:Math.min(1700,520+m.x.length*26))}
  room.rush=()=>{clearTimeout(room.timer);while(room?.live.length&&stillHere(c))put()};if(!$('room').querySelector('.typing'))$('room').insertAdjacentHTML('beforeend',nextUp());step2()
  $('room').onclick=e=>{if(room.live.length&&!e.target.closest('a,button'))room.rush()}
}
// What the manager wrote stands at once; what comes back is played.
function follow(c,before){
  saveCareer(c);const fresh=c.gc.log.filter(m=>m.i>before);if(!fresh.length)return;const mine=[];while(fresh.length&&(fresh[0].me||fresh[0].k==='s'))mine.push(fresh.shift())
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,prev=c.gc.log.filter(m=>m.i<=before).at(-1)||null;if(still){mine.push(...fresh);fresh.length=0}
  $('room').insertAdjacentHTML('beforeend',rowsFrom(c,mine,prev));if(mine.length)readRoom(c,mine.at(-1).i);room.readTo=-1;room.live=fresh;drawPins();drawBar();room.stick=true;toEnd(true);if(fresh.length){room.playing=false;playLive()}
}
/* ---------- the foot of the room ---------- */
const ACTIONS=[['notice','공지','<path d="M4 10v4l11 4V6zM15 8.500a4 4 0 0 1 0 7M7 14.500V19h3v-3.500"/>'],['poll','투표','<path d="M5 20V10M12 20V4M19 20v-7"/>'],['word','한마디','<path d="M4 5h16v11H11l-4.500 4V16H4z"/>'],['meal','회식','<path d="M7 3v8M4.500 3v5a2.500 2.500 0 0 0 5 0V3M7 11v10M17 3c-2 1-3 3.500-3 7h3zM17 10v11"/>'],['dm','개인톡','<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20a7.500 7.500 0 0 1 15 0"/>']]
function drawBar(){
  const el=$('roomBar');if(!el||!room)return;const c=room.c,q=openTalk(c),busy=room.live.length>0
  if(busy&&q){el.innerHTML='<p class="roomHint">대화가 올라오는 중입니다</p>';fitBar();return}
  if(q&&!room.folded&&!room.sheet)el.innerHTML='<div class="roomAsk" role="group" aria-label="감독 답장"><header><b>뭐라고 답할까요?</b><button class="quiet" data-fold>나중에</button></header>'+answersOf(c).map((t,i)=>'<button class="answer2" data-reply="'+i+'">'+esc(t)+'</button>').join('')+'</div>'
  else if(room.sheet)el.innerHTML=sheetOf(c,room.sheet)
  else el.innerHTML=(q?'<button class="answerNow" data-unfold>답장 고르기</button>':'')+'<div class="roomActs">'+ACTIONS.map(([k,t,p])=>'<button data-act2="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'+t+'</button>').join('')+'</div>'
  el.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if('fold' in d){room.folded=true;drawBar()}else if('unfold' in d){room.folded=false;drawBar()}else if('shut' in d){room.sheet='';drawBar()}
    else if(d.act2==='dm')location.hash='chat-dm';else if(d.act2){room.sheet=d.act2;drawBar()}else barDo(c,d)}
  fitBar()
}
const fitBar=()=>{const h=$('roomBar').offsetHeight,end=room.stick||atEnd();room.box.style.setProperty('--barH',h+'px');if(end)toEnd()}
function barDo(c,d){
  const before=c.gc.seq;let ok=false
  if(d.reply!==undefined){const go=openTalk(c)?.picks[+d.reply]?.[2]?.go;ok=!!answerTalk(c,+d.reply);room.go=go}
  else if(d.notice)ok=sendNotice(c,d.notice);else if(d.poll)ok=sendPoll(c,d.poll);else if(d.word)ok=sendWord(c,d.word);else if(d.meal!==undefined){ok=!!supper(c,d.meal);if(ok&&partyOf(c).ev)room.go='party'}
  room.sheet='';if(!ok){drawBar();return}follow(c,before)
  if(room.go){$('roomBar').insertAdjacentHTML('afterbegin','<a class="answerNow" href="#'+room.go+'">'+(room.go==='party'?'뒤풀이에서 일이 벌어졌습니다':'용병 찾으러 가기')+'</a>');room.go='';fitBar()}
}
// The things he can start himself, or the reason why not now.
function sheetOf(c,k){
  const g=c.gc,opt=(attr,t,note='',off=false)=>'<button class="answer2" data-'+attr+(off?' disabled':'')+'>'+esc(t)+(note?'<small>'+esc(note)+'</small>':'')+'</button>',no=t=>'<p class="roomHint">'+t+'</p>'
  let title='',body=''
  if(roomBusy(c)&&k!=='dm')return '<div class="roomAsk"><header><b>'+ACTIONS.find(a=>a[0]===k)[1]+'</b><button class="quiet" data-shut>닫기</button></header>'+no('시즌이 끝났습니다. 다음 시즌이 시작되면 다시 쓸 수 있습니다.')+'</div>'
  if(k==='notice'){title='공지 올리기';body=g.sent.notice===onceKey(c,'n')?no('이번에는 이미 공지를 올렸습니다. 자주 올리면 아무도 안 읽습니다.'):noticesNow(c).map(n=>opt('notice="'+n.k+'"',n.t,n.x)).join('')}
  if(k==='poll'){title='투표 올리기';const l=pollsNow(c);body=l.length?l.map(([id,t])=>opt('poll="'+id+'"',t,g.sent[id]===onceKey(c,id)?'이미 올렸습니다':'',g.sent[id]===onceKey(c,id))).join(''):no('지금은 올릴 투표가 없습니다.')}
  if(k==='word'){title='전원에게 한마디';const w=speechWait(c);body=w?no(w+'라운드 뒤에 다시 할 수 있습니다. 한마디는 아껴야 멋있습니다.'):SPEECHES.map(s=>opt('word="'+s.id+'"',WORDS2[s.id].replace('{goal}',goalText(c)),s.note)).join('')}
  if(k==='meal'){title='회식';const l=c.last
    body=c.phase==='result'?l.supper!==undefined?no('오늘은 '+placeName(c,supperKey(c))+(supperKey(c)==='home'?'했습니다.':'에 다녀왔습니다.'))+(partyOf(c)&&!partyOf(c).over?'<a class="answer2 link" href="#party">뒤풀이 자리로 가기</a>':''):FIRST_PLACES.map(k=>{const cost=placeCost(c,k);return opt('meal="'+k+'"',placeName(c,k),(cost?cost+'만 원, ':'무료, ')+PLACES[k].note,cost>Math.max(0,c.money)&&cost>0)}).join('')+no('운영비 '+won(c.money))
      :c.phase==='train'?'<a class="answer2 link" href="#training" data-dine>오늘 훈련 대신 회식하기<small>장소는 활동 화면에서 고릅니다</small></a>':no(c.phase==='event'?'감독실에서 오늘 일부터 정하고 나면 갈 수 있습니다.':'경기가 코앞입니다. 끝나고 갑시다.')}
  return '<div class="roomAsk"><header><b>'+title+'</b><button class="quiet" data-shut>닫기</button></header>'+body+'</div>'
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-dine]')){trainMode='outing';goingTo={id:'dinner',n:0}}
  const b=e.target.closest?.('[data-thumb]');if(b&&room&&career){if(thumb(career,+b.dataset.thumb,b.dataset.e)){saveCareer(career);redrawRow(+b.dataset.thumb)}return}
  // A tap on somebody's words offers the thumbs.
  const li=e.target.closest?.('.room li[data-i]:not(.mine)');document.querySelectorAll('.picker').forEach(p=>p.remove());if(!li||e.target.closest('a,button')||room?.live.length)return
  const m=career.gc.log.find(x=>x.i===+li.dataset.i);if(!m||m.k)return;li.querySelector('div:not(.face)').insertAdjacentHTML('beforeend','<div class="picker" role="group" aria-label="공감">'+['👍','❤️','😂','🔥','😭'].map(x=>'<button data-thumb="'+m.i+'" data-e="'+x+'" aria-label="'+x+'">'+x+'</button>').join('')+'</div>');clearBar(li)
})
function redrawRow(i){const li=$('room')?.querySelector('li[data-i="'+i+'"]'),m=career.gc.log.find(x=>x.i===i);if(!li||!m)return;li.querySelector('.picker')?.remove();li.querySelector('.quips')?.remove();li.querySelector('div:not(.face)').insertAdjacentHTML('beforeend',quipsIn(m));clearBar(li)}
// Rows must not hide behind the bar at the bottom
function clearBar(li){const over=li.getBoundingClientRect().bottom+10-(document.querySelector('.roomBar')?.getBoundingClientRect().top??innerHeight);if(over>0)document.body.scrollTop+=over}
/* ---------- private words ---------- */
const DM_WAIT=c=>[...MEMBERS].map(p=>({p,why:c.issues.some(i=>!i.vow&&i.who.includes(p.name))?'면담이 필요합니다':spiritOf(c,p.name)<=-.3?'요즘 기운이 없습니다':c.gc.dm[p.name]?'지난 대화: '+c.gc.dm[p.name].at(-1)[1]:'',w:c.issues.some(i=>!i.vow&&i.who.includes(p.name))?3:spiritOf(c,p.name)<=-.3?2:c.gc.dm[p.name]?1:0})).sort((a,b)=>b.w-a.w)
function dmList(box){
  const c=career;roomOf(c);box.innerHTML='<div class="topline">'+back('chat','단톡방')+'</div><h1 class="large">개인톡</h1><p class="under">한 라운드에 한 사람당 한 번씩 이야기할 수 있습니다.</p>'
    +card('','<ul class="firstWords dmList">'+DM_WAIT(c).map(({p,why})=>'<li><a href="#chat-dm'+p.id+'">'+photo(p)+'<div><b>'+p.name+'</b><p>'+esc(why||'대화 없음')+'</p></div>'+(c.talked[p.name]?'<em class="freeTag">보냄</em>':'')+'</a></li>').join('')+'</ul>')
}
let dmPlay=''
function dmPage(box,id){
  const c=career,p=PLAYERS.find(x=>x.id===id);if(!p||!MEMBERS.includes(p)){swapTo('chat-dm');return}
  const g=roomOf(c),n=p.name,list=g.dm[n]||[],i=c.issues.find(x=>x.who.includes(n)),said=c.talked[n],off=roomBusy(c),hold=dmPlay===n&&!matchMedia('(prefers-reduced-motion:reduce)').matches;dmPlay=''
  const row=([me,x,t])=>me?'<li class="mine"><div><p><time>'+whenIn(c,t)+'</time><span>'+esc(x)+'</span></p></div></li>':'<li>'+photo(p)+'<div><small>'+n+'</small><p><span>'+esc(x)+'</span><time>'+whenIn(c,t)+'</time></p></div></li>'
  box.innerHTML='<div class="topline">'+back('chat-dm','개인톡')+'</div><h1 class="large">'+n+'</h1><p class="under">'+(chatKnown(c,n)?habitsOf(c,n):'단톡방에서 몇 마디 더 들어 보면 성향이 보입니다.')+'</p>'
    +card('',list.length?'<ol class="chat">'+(hold?list.slice(0,-1).map(row).join('')+typingRow(n):list.map(row).join(''))+'</ol>':'<p>아직 나눈 이야기가 없습니다.</p>','talk')
    +(i?card('라커룸','<p>'+(i.who.length>1?i.who.filter(x=>x!==n)[0]+' 선수와 사이가 좋지 않습니다.':'불만이 있습니다. '+GRIPES[i.kind].name+'입니다.')+'</p><a class="second full linkBtn" href="#talk-'+i.id+'">면담하러 가기</a>'):'')
    +card('뭐라고 보낼까요?',off?'<p>시즌이 끝나 지금은 보낼 수 없습니다.</p>':said?'<p>이번 라운드에는 이미 이야기했습니다.</p>':'<div class="answers"><button data-dm="praise">"요즘 어때? 잘하고 있다. 힘내라."</button><button data-dm="promise"'+(c.promise[n]||c.hurt[n]?' disabled':'')+'>"다음 경기에 꼭 넣을게. 준비해라."'+(c.promise[n]?'<small>이미 약속했습니다</small>':c.hurt[n]?'<small>부상 중입니다</small>':'<small>안 지키면 크게 실망합니다</small>')+'</button></div>')
  if(hold)setTimeout(()=>{if(box.querySelector('.typing')&&career===c)dmPage(box,id)},1500)
  box.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{if(sendDm(c,n,b.dataset.dm)){dmPlay=n;saveCareer(c);dmPage(box,id)}})
}
/* ---------- who is in there, and what has happened ---------- */
const chatKnown=(c,n)=>(roomOf(c).cnt[n]||0)>=8,habitsOf=(c,n)=>VOICES[n]?.chatRole[0]||chatterOf(c,n).map(k=>CHATTERS[k].name).join(', '),noteOf=(c,n)=>VOICES[n]?.chatRole[1]||CHATTERS[chatterOf(c,n)[0]].note
function peoplePage(box){
  const c=career,g=roomOf(c),l=[...MEMBERS].sort((a,b)=>(g.cnt[b.name]||0)-(g.cnt[a.name]||0)),known=l.filter(p=>chatKnown(c,p.name)).length,rank=MEMBERS.map(p=>p.name).sort((a,b)=>elderBy(b,a))
  box.innerHTML='<div class="topline">'+back('chat','단톡방')+'</div><h1 class="large">참여자 '+roomSize(c)+'명</h1><p class="under">성향을 알아낸 사람 '+known+' / '+MEMBERS.length+'. 스물두 명은 실제 말투를 살짝 빌렸고, 나머지는 커리어마다 새로 정해집니다. 위아래는 깍듯합니다. 형에게는 존댓말, 동생에게는 편한 말입니다. 누구에게나 존댓말인 사람도 있습니다.</p>'
    +card('','<ul class="firstWords">'+l.map(p=>'<li><a href="#chat-dm'+p.id+'">'+photo(p)+'<div><b>'+p.name+(p.name===rank[0]?' <i class="rankTag">최고참</i>':p.name===rank.at(-1)?' <i class="rankTag">막내</i>':'')+'</b><p>'+(chatKnown(c,p.name)?habitsOf(c,p.name)+'. '+noteOf(c,p.name):'아직 파악 중')+'</p></div><small class="cntOf">'+(g.cnt[p.name]||0)+'개</small></a></li>').join('')+'</ul>')
    +card('읽기만 하는 분들','<p>'+RESTING.join(', ')+' 님은 장기 휴면입니다. 알림은 켜 두셨답니다.</p>')
}
function filesPage(box){
  const c=career,g=roomOf(c),s=storyNow(c),done=[...g.files].reverse(),left=STORIES.filter(x=>(!x.only||x.only(c))&&!g.files.some(f=>f.id===x.id)&&g.arc?.id!==x.id).length,top=Object.entries(g.year.by).sort((a,b)=>b[1]-a[1]).slice(0,3),best=[...g.year.best.map(b=>[...b,c.season]),...g.sum.flatMap(x=>x.best.map(b=>[...b,x.s]))].slice(0,8)
  box.innerHTML='<div class="topline">'+back('chat','단톡방')+'</div><h1 class="large">사건 파일</h1><p class="under">단톡방에서 벌어진 일들입니다. 감독님 답장에 따라 결말이 달라집니다.</p>'
    +(s?'<section class="cardbox case going"><small>진행 중, '+s.part+' / '+s.of+'</small><h2>'+esc(s.name)+'</h2><p>'+esc(s.tease||'')+'. 다음 경기가 다가오면 이어집니다.</p></section>':'')
    +done.map(f=>'<section class="cardbox case"><small>'+seasonName(f.s)+'</small><h2>'+esc(STORIES.find(x=>x.id===f.id)?.name||'')+'</h2><p><b>'+esc(f.end[0])+'</b>. '+esc(f.end[1])+'</p></section>').join('')
    +card('','<p>'+(left?'아직 안 열린 사건이 '+left+'개 있습니다.':'모든 사건을 봤습니다. 그래도 단톡방은 조용할 날이 없습니다.')+'</p>')
    +(best.length?card('명대사','<ul class="quotes">'+best.map(([n,x,k,y])=>'<li>"'+esc(x)+'"<small>'+esc(n)+', '+seasonName(y)+', 공감 '+k+'개</small></li>').join('')+'</ul>'):'')
    +(top.length?card(seasonName(c.season)+' 수다왕',facts(top.map(([n,k])=>pair(n,k+'개')))):'')
}
Object.assign(PAGES,{chat:chatPage});CAREER_PAGES.push('chat')
/* ---------- the little notice ---------- */
// Only for what matters, only when the clock has just moved, never over a match or the chat itself.
let pinged=null
ONSTEP.push((c,what)=>{
  if(!/day|event|ready|end/.test(what)||away||!pingOn||c!==career)return;const g=roomOf(c),from=g.pinged||g.read,fresh=g.log.filter(m=>m.i>from&&m.n&&!m.k);g.pinged=g.seq
  const q=openTalk(c),a=g.arc,m=q?g.log.find(x=>x.e===q.o.key&&x.n&&!x.k):a&&fresh.find(x=>x.e.startsWith('story-'+a.id));if(!m||m.i<=from)return
  clearTimeout(pinged);pinged=setTimeout(()=>showPing(c,m,fresh.length-1),700)
})
function showPing(c,m,more){
  if(view!=='career'||career!==c||away||document.querySelector('#ping')||/^#(chat|meeting|term|talk|hire|worldletter|worldwin|worldend)/.test(location.hash)||tiePlaying(c)||document.querySelector('dialog[open]'))return
  document.body.insertAdjacentHTML('beforeend','<a id="ping" href="#chat" role="status">'+faceIn(m.n)+'<div><b>'+esc(m.n)+'</b><span>'+esc(m.x)+'</span></div>'+(more>0?'<em>외 '+badge99(more)+'개</em>':'')+'</a>');const el=$('ping'),gone=()=>el.remove();el.onclick=()=>setTimeout(gone,0);placePing()
  setTimeout(()=>el.classList.add('out'),3000);setTimeout(gone,3400)
}
// Never on top of something to press: under the head of the page if that is free, else just above whatever is docked at the foot.
function placePing(){
  const el=$('ping');if(!el)return;el.style.top='';const box=$(view),head=box?.querySelector('.topline,h1')?.getBoundingClientRect(),dock=[...document.querySelectorAll('.dock,.ctabs')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.getBoundingClientRect()).filter(r=>r.height&&r.top>innerHeight/2),h=el.offsetHeight,first=el.offsetTop
  const spots=[Math.max(first,(head?.bottom||0)+8),Math.max(first,(head?.bottom||0)+8)+h*.6,Math.min(innerHeight,...dock.map(r=>r.top))-h-10]
  const clear=y=>{el.style.top=y+'px';const w=el.offsetWidth,x0=(innerWidth-w)/2;for(let i=0;i<7;i++)for(const v of [.03,.5,.97])if(document.elementsFromPoint(x0+w*(.04+.92*i/6),y+h*v).some(q=>!el.contains(q)&&q.closest('button,a,input,select,summary')))return false;return true}
  if(!spots.some(clear))el.style.top=spots[0]+'px'
}
addEventListener('hashchange',()=>{if(/^#(chat|worldletter|worldwin|worldend)/.test(location.hash))$('ping')?.remove();else setTimeout(placePing,0)})
/* ---------- on the result page ---------- */
// Somebody is already typing tomorrow's first line. Reading the talk here counts as reading it.
