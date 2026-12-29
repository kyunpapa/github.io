/* 골포스트 맞히기. The late ones line up in front of an empty goal; whoever is left at the end washes the bibs.
   Used after a game among ourselves in a career, and after a casual match, where the phone can go round and everybody kicks for himself. */
OUTICON.scrim='<path d="M8 4 4 6v14h16V6l-4-2a4 4 0 0 1-8 0zM4 11h4M16 11h4M12 11v5"/>'
SEATS.scrim=[[13,50,12],[30,45,12],[17,80,13],[36,76,13],[70,45,12],[87,50,12],[64,76,13],[83,80,13]]
SCENES.scrim=m=>'<rect width="360" height="230" fill="#3b7a47"/>'+dots(6,i=>'<path d="M'+i*60+' 0h30v230h-30z" fill="#40834d"/>')+'<rect width="360" height="34" fill="#26443a"/>'+dots(24,i=>'<path d="M'+i*15.6+' 0v34" stroke="#5f7f70" stroke-width="1.5"/>')+'<path d="M0 34h360" stroke="#dfe9e2" stroke-width="3"/><path d="M180 34v196" stroke="#ffffff80" stroke-width="2.5"/><circle cx="180" cy="142" r="34" fill="none" stroke="#ffffff80" stroke-width="2.5"/>'
  +'<path d="M150 34v-20h60v20" fill="none" stroke="#fff" stroke-width="4"/>'+[['#22b573',88],['#e0533f',272]].map(([k,x])=>'<ellipse cx="'+x+'" cy="146" rx="80" ry="64" fill="'+k+'" opacity=".2"/>').join('')
  +dots(4,i=>'<g transform="translate('+(162+i*12)+' 196)"><path d="M-4-8h8l-1 12h-6z" fill="#f4efe4"/><path d="M-4.500-9.500h9v2.500h-9z" fill="#5a4032"/></g>')+(m.scrim?'<g><rect x="140" y="124" width="80" height="32" rx="16" fill="#101814d9"/><text x="180" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">'+m.scrim.score.join(' : ')+'</text></g>':'')
/* ---------- words ---------- */
const POSTSAY={
  post:['팅! 골포스트입니다. 조끼 빨래 당첨!','골포스트 직격! 세탁기 먼저 돌리세요.'],
  first:['첫 발 크로스바! 바로 탈출입니다.','첫 발에 팅! 크로스바 맞히고 탈출합니다.'],
  goal:['골입니다. 여기서는 실패입니다.','완벽한 골. 본인만 고개를 숙입니다.','구석에 꽂혔습니다. 아무도 박수를 안 칩니다.','들어갔습니다. 다들 안타까워하는 척합니다.','오늘 자체전에서 못 넣은 골이 이제 나옵니다.'],
  nearIn:['골포스트 안쪽 5cm. 하필 골입니다.','들어가면 안 되는데 들어갔습니다.'],
  wide:['옆 코트로 갔습니다. 주워 오는 것도 본인 몫입니다.','공이 주차장 쪽으로 갑니다.','골대와 아직 서먹한 사이입니다.','펜스가 막았습니다. 펜스는 조끼를 안 빱니다.'],
  nearOut:['5cm 옆입니다. 5cm가 조끼 한 바구니입니다.','스쳤다고 주장합니다. 소리가 안 났습니다.'],
  over:['크로스바 위로 떴습니다. 고양이가 피했습니다.','공이 조명 쪽으로 갔습니다.','하체가 너무 좋았습니다.'],
  bar:['팅! 크로스바, 탈출입니다.','크로스바! 두 팔을 들고 퇴근합니다.']}
const postWord=(k,g,n)=>pickOne(k.kind==='bar'&&g.tries[n]===1?POSTSAY.first:k.kind==='goal'?Math.abs(k.x)>.8?POSTSAY.nearIn:POSTSAY.goal:k.kind==='wide'?Math.abs(k.x)<1.2?POSTSAY.nearOut:POSTSAY.wide:POSTSAY[k.kind])
const postFace=n=>n===THEBOSS?(career?faceOf(career.look):''):photo(member(n))
// Two short sounds of its own, since the court only plays while a match is on.
function postSound(kind){
  if(!soundOn||soundCtx?.state!=='running')return;const t=soundCtx.currentTime,tone=(f,v,d,type='sine',to=f)=>{const o=soundCtx.createOscillator(),g=soundCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(soundCtx.destination);o.start(t);o.stop(t+d+.02)}
  if(kind==='kick')tone(150,.32,.09,'triangle',62);else if(kind==='post'||kind==='bar'){tone(1240,.16,.9);tone(1873,.09,.6);tone(3110,.05,.3);tone(210,.2,.07,'triangle',120)}else if(kind==='goal')tone(320,.05,.18,'triangle',180)
}
/* ---------- the goal, seen from the spot ---------- */
const PX=x=>180+92*x,PY=y=>172-104*y
const postArt=()=>'<svg viewBox="0 0 360 252" aria-hidden="true"><rect width="360" height="252" fill="#16241f"/>'+dots(5,i=>'<rect x="'+(i*78-10)+'" y="'+(40+i%2*16)+'" width="60" height="110" fill="#1b2d27"/>')+dots(25,i=>'<path d="M'+i*15+' 30v120" stroke="#ffffff10"/>')+'<path d="M0 30h360M0 150h360" stroke="#ffffff1c" stroke-width="2"/>'
  +[24,336].map(x=>'<path d="M'+x+' 8v142" stroke="#5d6f67" stroke-width="4"/><rect x="'+(x-13)+'" y="4" width="26" height="9" rx="2" fill="#f7f3df"/>').join('')+'<path d="M0 150h360v102H0z" fill="#2f6b3d"/><path d="M0 150h360v16H0z" fill="#2a6137"/><path d="M0 172h360" stroke="#ffffffa0" stroke-width="3"/>'
  +'<g stroke="#ffffff3a" stroke-width="1">'+dots(13,i=>'<path d="M'+(PX(-1)+i*15.3)+' '+PY(1)+'L'+(PX(-.86)+i*13.2)+' 160"/>')+dots(7,i=>'<path d="M'+(PX(-1)+i*2.100)+' '+(PY(1)+i*14.6)+'H'+(PX(1)-i*2.100)+'"/>')+'</g>'
  +'<g class="postFrame"><path class="pL" d="M'+PX(-1)+' 172V'+PY(1)+'"/><path class="pR" d="M'+PX(1)+' 172V'+PY(1)+'"/><path class="pB" d="M'+(PX(-1)-3.5)+' '+PY(1)+'H'+(PX(1)+3.5)+'"/></g>'
  +'<g class="postAim" style="display:none"><path d="M0 0-8 14H8z"/></g><g class="postRing"><circle r="9"/></g><ellipse class="postShade" cx="180" cy="238" rx="13" ry="4"/><g class="postBall"><circle r="13" fill="#fff"/><path d="m0-5 4.800 3.500-1.800 5.600h-6L-4.800-1.500zM0-13v5M12.400-4 7-2M7.600 10.500 4.500 6M-7.600 10.500-4.500 6M-12.400-4-7-2" fill="#1c2722" stroke="#1c2722" stroke-width="2"/></g></svg>'
// line: who is in it. byHand(n): he taps for himself. Calls end(g) once, when somebody is left with the bibs.
function postPlay(host,{line,byHand,end,bibs=15}){
  const g=postStart(line),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let timer=0,frame=0,over=false,busy=false,aim=null,saved=null
  host.innerHTML='<div class="postGame"><div class="postStage">'+postArt()+'<div class="postWho" aria-hidden="true"></div></div><p class="postSay" role="status"></p><div class="postKick"></div><ol class="postLine" style="--n:'+(line.length<5?line.length:line.length<7?3:4)+'"></ol><div class="postActs"></div></div>'
  const q=s=>host.querySelector(s),ball=q('.postBall'),shade=q('.postShade'),ring=q('.postRing'),mark=q('.postAim'),alive=()=>host.isConnected&&!!q('.postGame')
  const put=(x,y,s,a=0)=>ball.setAttribute('transform','translate('+x+' '+y+') scale('+s+') rotate('+a+')'),home=()=>{put(180,226,1);shade.style.opacity=1;ring.classList.remove('on');host.querySelectorAll('.postFrame path').forEach(p=>p.classList.remove('hit'))}
  const row=()=>{const now=postTurn(g);q('.postLine').innerHTML=line.map(n=>{const free=g.out.includes(n),w=g.wash===n,safe=!!g.wash&&!w&&!free;return '<li class="'+(w?'wash':free||safe?'free':n===now?'on':'')+'">'+postFace(n)+'<b>'+n+'</b><small>'+(w?'조끼 당첨':free?'탈출':safe?'면제':n===now?'차례':g.tries[n]?g.tries[n]+'번 실패':'대기')+'</small></li>'}).join('')}
  const say=t=>{q('.postSay').textContent=t}
  const fly=(k,done)=>{
    const tx=PX(k.x),ty=PY(k.y),t0=performance.now(),D=k.kind==='over'?520:430,rise=k.y>.5?26:14;postSound('kick');shade.style.opacity=.25
    if(still){put(tx,ty,.55);postSound(k.kind);return done()}
    const step=t=>{if(!alive())return;const u=Math.min(1,(t-t0)/D),v=1-(1-u)**1.6;put(180+(tx-180)*v,226+(ty-226)*v-rise*Math.sin(Math.PI*v),1-.45*v,u*420);if(u<1){frame=requestAnimationFrame(step);return}postSound(k.kind);done();rest(k,tx,ty)};frame=requestAnimationFrame(step)
  }
  // Off the post it comes back; into the net it drops; past it, it keeps going.
  const rest=(k,tx,ty)=>{const t0=performance.now(),hit=k.kind==='post'||k.kind==='bar',dx=hit?(k.kind==='bar'?20:-Math.sign(k.x)*-46):k.kind==='goal'?0:k.x*34,dy=hit?70:k.kind==='goal'?Math.max(0,160-ty):k.kind==='over'?-40:10
    const step=t=>{if(!alive())return;const u=Math.min(1,(t-t0)/420);put(tx+dx*u,ty+dy*(hit?u*u:u),.55+(hit?.22*u:-.12*u),420+u*200);if(u<1)frame=requestAnimationFrame(step)};frame=requestAnimationFrame(step)}
  const land=k=>{
    const n=postTurn(g);postKick(g,k.kind);if(k.kind==='post'||k.kind==='bar'){q(k.kind==='bar'?'.pB':k.x<0?'.pL':'.pR').classList.add('hit');ring.setAttribute('transform','translate('+PX(k.x)+' '+PY(k.y)+')');ring.classList.add('on')}
    say((line.length>1?n+(n===THEBOSS?', ':' 선수, '):'')+postWord(k,g,n));row();busy=false;later(g.wash?1500:g.round>1||g.kicks>4?950:1250)
  }
  const kick=k=>{if(busy||over)return;busy=true;stopAim();q('.postKick button')?.setAttribute('disabled','');fly(k,()=>land(k))}
  const later=ms=>{clearTimeout(timer);timer=setTimeout(()=>alive()&&next(),still?Math.max(ms,900):ms)}
  // The arrow sweeps across the goal, reaching the crossbar or side posts.
  const startAim=()=>{mark.style.display='';const t0=performance.now()-Math.random()*900,T=Math.max(1700,2500-g.round*120);aim={x:0,y:1};const step=t=>{if(!alive()||!aim)return;const a=(t-t0)/T*Math.PI*2;aim.x=1.5*Math.sin(a);aim.y=.25+.75*Math.cos(a)**2;mark.setAttribute('transform','translate('+PX(aim.x)+' '+PY(aim.y)+')');aim.f=requestAnimationFrame(step)};aim.f=requestAnimationFrame(step)}
  const stopAim=()=>{if(aim)cancelAnimationFrame(aim.f);aim=null;mark.style.display='none'}
  const shoot=()=>{if(!aim||busy)return;const {x,y}=aim,tol=.1+.02*Math.min(5,g.round-1),off=Math.abs(x)-1;kick(Math.abs(off)<=tol?{kind:'post',x:Math.sign(x),y}:Math.abs(x)<1-tol&&Math.abs(y-1)<=tol?{kind:'bar',x,y:1}:{kind:off<0?'goal':'wide',x,y})}
  const acts=()=>{const n=postTurn(g),mine=n&&byHand(n);q('.postKick').innerHTML=over?'':(mine?'<button class="primary" data-kick>'+(n===THEBOSS?'차기':n+' 선수 차기')+'</button>':'');q('.postActs').innerHTML=over?'':'<button class="quiet" data-skip>건너뛰기</button>'}
  function next(){
    if(over)return;if(g.wash){finish();return}
    home();row();acts();const n=postTurn(g),who=q('.postWho');// He is named on the button when he kicks for himself, and the arrow needs the room.
    who.innerHTML=byHand(n)?'':postFace(n)+'<b>'+n+'</b>'
    if(byHand(n)){startAim();say(g.kicks||line.length<2?n+(n===THEBOSS?' 차례입니다.':' 선수 차례입니다.')+' 화살표가 크로스바에 올 때 누르세요.':'화살표가 크로스바에 올 때 누르세요. 양쪽 골포스트는 조끼 당첨입니다.')}
    else later2()
  }
  const later2=()=>{clearTimeout(timer);timer=setTimeout(()=>alive()&&kick(rollKick(aimOf(postTurn(g)),g.round)),still?500:g.kicks>5?420:650)}
  function finish(){if(over)return;over=true;clearTimeout(timer);cancelAnimationFrame(frame);stopAim();row();acts();if(saved!==g.wash){saved=g.wash;end(g)}}
  host.onclick=e=>{if(!q('.postGame'))return;if(e.target.closest('[data-skip]')){if(over)return;clearTimeout(timer);cancelAnimationFrame(frame);stopAim();if(!g.wash)postRun(g);finish()}else if(e.target.closest('[data-kick],.postStage'))shoot()}
  row();if(g.wash)later(700),say('혼자 늦었습니다. 상대가 없으니 맞힐 필요도 없습니다.');else{say(line.length+'명이 줄을 섰습니다. 크로스바는 탈출, 골포스트는 즉시 당첨입니다.');home();later(1100)}
}
/* ---------- after a game among ourselves ---------- */
const washWords=['조끼를 안고 말없이 걸어갑니다.','"섬유유연제는 뭐 쓰세요?"를 네 명이 물었습니다.','다음 주에는 제일 먼저 오겠다고 합니다. 지난번에도 들었습니다.','조끼 냄새를 맡고 잠시 멈췄습니다.','세탁기에 이름을 붙여 줬답니다.']
function bibsCard(box){
  const c=career,b=c.bibs,l=c.scrim?.last;if(!l)return
  const host=document.createElement('section');host.className='cardbox bibs';box.querySelector('.after').insertAdjacentElement('afterend',host)
  const done=()=>{const w=l.wash,boss=w===THEBOSS,n=c.scrim.wash[w]||0
    host.innerHTML='<h2>조끼 빨래</h2><div class="washer">'+postFace(w)+'<div><small>조끼 '+l.bibs+'장</small><b>'+w+'</b></div></div><p>'+(boss?l.late.length?'감독님이 조끼 빨래에 당첨됐습니다. 선수들이 처음으로 다 같이 박수를 쳤습니다.':'지각자가 한 명도 없었습니다. 규칙에 없는 일이라 조끼는 감독님이 가져갑니다.':w+' 선수가 '+(l.kicks?l.kicks+'번의 킥 끝에 ':'')+'당첨됐습니다. '+washWords[(c.scrim.n+w.length)%washWords.length])+'</p>'
      +(l.hit!==undefined&&!boss?'<p class="hint">'+(l.hit?'감독님 예상이 맞았습니다. 지금까지 '+c.scrim.seen+'번 맞혔습니다.':'감독님 예상은 빗나갔습니다.')+'</p>':'')+(n>1?'<p class="hint">조끼 빨래 통산 '+n+'번째입니다.</p>':'')}
  const dock=box.querySelector('.foot.dock');if(!b){if(l.wash)done();else host.remove();return}
  if(!b.line.length){closeBibs(c,null);saveCareer(c);done();return}
  const why=n=>n===THEBOSS?'감독실에서 전술을 짜다 늦었습니다':(x=>x.m+'분, '+x.why)(l.late.find(x=>x.n===n)),start=()=>{host.innerHTML='<h2>골포스트 맞히기</h2><div class="postHost"></div>';postPlay(host.querySelector('.postHost'),{line:b.line,byHand:n=>n===THEBOSS,bibs:l.bibs,end:g=>{if(career===c&&c.bibs){closeBibs(c,g);saveCareer(c);const y=pageY();dock.hidden=false;done();toY(y);host.scrollIntoView({block:'nearest'})}}})}
  const ask=()=>{
    host.innerHTML='<h2>오늘 지각한 '+b.line.length+'명</h2><p>크로스바를 맞히면 탈출, 골포스트를 맞히거나 끝까지 남으면 조끼 '+l.bibs+'장을 빱니다.'+(b.line.includes(THEBOSS)?' 감독님도 늦어서 같이 찹니다.':'')+' 누가 남을까요?</p><div class="lateList" role="group" aria-label="조끼를 빨 것 같은 사람">'+b.line.map(n=>'<button data-guess="'+n+'" aria-pressed="'+(b.guess===n)+'"'+(n===THEBOSS?' disabled':'')+'>'+postFace(n)+'<span><b>'+n+'</b><small>'+why(n)+'</small></span></button>').join('')+'</div><button class="primary wide2" data-line>'+(b.guess?b.guess+' 선수에게 걸고 시작':'골포스트 맞히기 시작')+'</button>'
    host.querySelectorAll('[data-guess]').forEach(x=>x.onclick=()=>{b.guess=b.guess===x.dataset.guess?null:x.dataset.guess;saveCareer(c);const y=pageY();ask();toY(y)});host.querySelector('[data-line]').onclick=start
  }
  // One thing at a time: the way out in the bar at the bottom comes back when the bibs have an owner.
  dock.hidden=true;ask()
}
// Leaving the ground before the end: they settle it without him.
addEventListener('hashchange',()=>{if(career?.bibs&&!/^#(outing|sign)/.test(location.hash)){settleBibs(career);saveCareer(career)}})
const topOf=o=>Object.entries(o||{}).sort((a,b)=>b[1]-a[1])[0]
function scrimCard(c){const q=c.scrim,buy=topOf(q?.coffee),w=topOf(q?.wash),one=topOf(q?.first);return card('자체전 기록',q?.n?facts([pair('치른 경기',q.n+'번'),pair('커피를 가장 많이 산 사람',buy?buy[0]+' '+buy[1]+'번':'없음'),pair('조끼를 가장 많이 빤 사람',w?w[0]+' '+w[1]+'번':'없음'),pair('한 번에 탈출',one?one[0]+' '+one[1]+'번':'없음'),...(q.boss?[pair('감독이 빤 횟수',q.boss+'번')]:[])]):'<p>훈련 대신 자체전을 하면 커피 내기와 조끼 빨래 기록이 남습니다.</p>')}
/* ---------- after a casual match ---------- */
let bibLine=[],bibHand=false,bibLast=null
const casualBuyer=()=>{const [a,b]=sim.stats.map(s=>s.goals);return a===b?null:vs?esc(vs.names[a>b?1:0])+' 감독':TEAM[a>b?1:0]}
const wagerLine=()=>{const l=casualBuyer();return '<div class="wager"><p>'+(l?'<b>커피는 '+l+josa(l,'이','가').slice(l.length)+' 삽니다.</b>':vs?'<b>비겼습니다. 커피는 한 판 더 붙어서 정하세요.</b>':'<b>비겼습니다. 커피도 골포스트로 정하세요.</b>')+(bibLast?'<span>'+(l?'':'커피와 ')+'조끼 빨래는 '+bibLast+'</span>':'')+'</p>'+(vs?'':'<button data-fin="bibs">'+(bibLast?'다시 정하기':'조끼 빨래 정하기')+'</button>')+'</div>'}
// The same, in one line, for the picture that goes to the real chat.
const wagerText=()=>{const l=casualBuyer();return [l?'커피는 '+l:'',bibLast?(l?'':'커피와 ')+'조끼 빨래는 '+bibLast:''].filter(Boolean).join(', ')}
function openBibGame(){bibLine=[];bibPick();$('bibDialog').showModal()}
function bibPick(){
  const all=teams.flat().filter(p=>MEMBERS.some(m=>m.name===p.name)),box=$('bibBody')
  box.innerHTML='<p>지각한 사람을 두 명 이상 고르세요. 크로스바를 맞히면 탈출, 골포스트를 맞히거나 끝까지 남으면 조끼를 빱니다.</p><div class="lateList names" role="group" aria-label="지각한 사람">'+all.map(p=>'<button data-late="'+p.name+'" aria-pressed="'+bibLine.includes(p.name)+'">'+photo(member(p.name))+'<b>'+p.name+'</b></button>').join('')+'</div>'
    +'<div class="seg wide" role="group" aria-label="차는 방법"><button data-hand="0" aria-pressed="'+!bibHand+'">자동으로</button><button data-hand="1" aria-pressed="'+bibHand+'">폰 돌려 가며 직접</button></div>'
    +'<div class="bibFoot"><button data-any>무작위 5명</button><button class="primary" data-go'+(bibLine.length<2?' disabled':'')+'>'+(bibLine.length<2?'두 명부터 시작':bibLine.length+'명 시작')+'</button></div>'
  const again=()=>{const y=box.scrollTop;bibPick();box.scrollTop=y}
  box.onclick=e=>{const b=e.target.closest('button');if(!b||box.querySelector('.postGame'))return;const d=b.dataset
    if(d.late){bibLine=bibLine.includes(d.late)?bibLine.filter(n=>n!==d.late):[...bibLine,d.late];again()}else if(d.hand){bibHand=d.hand==='1';again()}
    else if('any' in d){bibLine=mix(all.map(p=>p.name),Math.random).slice(0,5);again()}else if('go' in d)bibRun()}
}
function bibRun(){
  const box=$('bibBody'),line=mix(bibLine,Math.random);box.innerHTML='<div class="postHost"></div>';box.scrollTop=0
  postPlay(box.firstChild,{line,byHand:()=>bibHand,end:g=>{
    bibLast=g.wash;box.innerHTML='<div class="washer big">'+postFace(g.wash)+'<div><small>오늘의 조끼 빨래</small><b>'+g.wash+'</b></div></div><p>'+(g.kicks?g.kicks+'번의 킥 끝에 정해졌습니다. ':'')+(g.goals[g.wash]?(g.goals[g.wash]>1?'골은 '+g.goals[g.wash]+'개나 넣었습니다.':'골은 하나 넣었습니다.')+' 소용없습니다.':pickOne(washWords))+'</p><div class="bibFoot"><button data-more>다시 하기</button><button class="primary" data-end>확인</button></div>'
    box.querySelector('[data-more]').onclick=e=>{e.stopPropagation();bibPick()};box.querySelector('[data-end]').onclick=e=>{e.stopPropagation();$('bibDialog').close()}
    const w=$('finale').querySelector('.wager');if(w)w.outerHTML=wagerLine()}})
}
