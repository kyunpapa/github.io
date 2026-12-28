/* The page of the first meeting. The photo is the manager's own view of the container: his knees, a stove, and ten of them looking back. */
const MEET_PIC='meet-room.webp?v=1'
addEventListener('hashchange',()=>{if(location.hash==='#manager')new Image().src=MEET_PIC})
const POPS=[['...','음','?'],['?','오','음...'],['ㅋㅋ','👏','오!','👍']]
// Where the heads are in the photo, in percent. The last one, arms folded in the padded coat, is never impressed.
const HEADS=[[33,15],[56,17],[78,15],[12,29],[45,29.500],[70,30],[91,27],[20,44],[55,43],[81,43]]
// Some of them react to what was just said, as the whole squad feels about it.
function meetScene(c,pop){
  const m=c.meet,r=seeded(c.id+m.at+'pop'),names=mix(MEMBERS.map(p=>p.name),r),loud=pop?mix(HEADS.slice(0,9).map((_,i)=>i),r).slice(0,5):[]
  const say=(i,t,d)=>'<i class="pop'+(HEADS[i][0]>70?' left':'')+'" style="left:'+HEADS[i][0]+'%;top:'+HEADS[i][1]+'%;--d:'+d+'">'+t+'</i>'
  return '<figure class="meetRoom"><img src="'+MEET_PIC+'" width="1254" height="1254" alt="난로를 켠 컨테이너 안에서 감독을 바라보는 할라피뇨 FC 선수들. 벽에 감독님 환영합니다 현수막이 걸려 있다.">'
    +'<div class="pops" aria-hidden="true">'+loud.map((i,d)=>say(i,pickOne(POPS[moodAfter(likedBy(c,names[d]))],r),d)).join('')+(pop?say(9,'...',loud.length+3):'')+'</div>'
    +'<figcaption aria-live="polite">'+lines2(roomSaid(m))+'</figcaption></figure>'
}
// Two sentences stand on two lines.
const lines2=t=>{const l=esc(t).split(/(?<=[.?!]) (?=\S)/);return l.length===2?l.map(x=>'<span>'+x+'</span>').join(''):l.join(' ')}
const meetHead=(c,left,right)=>{const at=c.meet.done?4:Math.min(3,Math.max(0,c.meet.at-1));return '<header class="meetTop"><div>'+left+'<h1>첫 미팅</h1>'+right+'</div><ol aria-label="미팅 순서">'
  +MEET_STEPS.map((t,i)=>'<li class="'+(c.meet.at&&i<at?'done':c.meet.at&&i===at?(c.meet.at===4?'on half':'on'):'')+'"'+(i===at?' aria-current="step"':'')+'>'+t+'</li>').join('')+'</ol></header>'}
const stepNo=n=>'<span class="stepNo" aria-label="다섯 단계 중 '+n+'단계"><b>0'+n+'</b> / 05</span>'
const meetArrow='<i class="ic back" aria-hidden="true"></i>'
function meetPage(box){
  const c=career,m=c?.meet;if(!m||m.skip){swapTo('office');return}
  if(m.done)return meetAfter(box,c)
  const ask=m.at>3?m.asked[m.at-4]:null,q=ask&&ASKS.find(x=>x.k===ask.k),say=t=>'<li>'+photo(member(COACH))+'<div><small>'+coachName+'</small><p>'+t+'</p></div></li>'
  const row=(k,t,note='')=>({k,t,note}),pick=m.at===1?['첫인사를 골라 주세요',m.hellos.slice(0,3).map(k=>row(k,HELLOS.find(x=>x.k===k).t))]
    :m.at===2?['어떤 팀을 만들까요?',GOALS2.map(x=>row(x.k,x.t,x.name+', '+STYLES[x.style][0]+' 전술'))]
    :m.at===3?['규칙은 딱 하나만',RULES2.map(x=>row(x.k,x.t,x.does))]
    :q?[esc(q.q),q.a.map((a,i)=>row(i,a[0]))]:null
  box.innerHTML=meetHead(c,m.at?'<button class="meetBack" id="meetBack" aria-label="이전 답 다시 고르기">'+meetArrow+'</button>':'',m.at?stepNo(Math.min(4,m.at)):'<button class="quiet" id="meetSkip">단톡방 인사로 대신하기</button>')+meetScene(c,m.at>1)
    +(pick?'<section class="meetPick">'+(q?'<div class="asker">'+photo(member(ask.who))+'<div><small>'+(ask.who===COACH?coachName:ask.who+' 선수')+'의 질문</small><h2>'+pick[0]+'</h2></div></div>':'<h2>'+pick[0]+'</h2>')
      +pick[1].map((x,i)=>'<button class="meetRow" data-meet="'+x.k+'"><em aria-hidden="true">0'+(i+1)+'</em><span>'+lines2(x.t)+(x.note?'<small>'+x.note+'</small>':'')+'</span></button>').join('')+'</section>'
      :'<ul class="talkline">'+say('다들 앉읍시다. 늦게 온 세 명은 서서 듣습니다. 다리 운동입니다.')+say('이 팀 규칙은 원래 하나입니다. 온다고 했으면 온다. 노쇼는 없습니다. 감독님께 박수.')+'</ul><div class="foot dock low"><button class="primary" id="meetGo">앞으로 나가기</button></div>')
  const show=()=>{saveCareer(c);meetPage(box);toY(0)},step=k=>{meetSay(c,k);if(m.done)medals(c);show()}
  if($('meetGo'))$('meetGo').onclick=()=>step();if($('meetSkip'))$('meetSkip').onclick=()=>{meetSkip(c);saveCareer(c);swapTo('office')}
  if($('meetBack'))$('meetBack').onclick=()=>{meetBack(c);show()}
  // The chosen row lights up for a moment before the room answers.
  const rows=[...box.querySelectorAll('[data-meet]')];rows.forEach(b=>b.onclick=()=>{if(rows.some(x=>x.classList.contains('picked')))return;b.classList.add('picked');setTimeout(()=>{if(career===c&&b.isConnected)step(b.dataset.meet)},260)})
}
/* ---------- what they said on the way out ---------- */
function meetAfter(box,c){
  const m=c.meet,by=[2,1,0].map(lv=>m.words.filter(w=>w.lv===lv)),fresh=!m.read,g=GOALS2.find(x=>x.k===m.way),rule=RULES2.find(x=>x.k===m.rule),cls=['come','maybe','no'];m.read=true
  const rest=PLAYERS.filter(p=>RESTING.includes(p.name))
  box.innerHTML=meetHead(c,fresh?'':'<a class="meetBack" href="#boss" data-back aria-label="뒤로">'+meetArrow+'</a>',stepNo(5))+meetScene(c,fresh)
    +'<h2 class="meetDone">'+(fresh?'미팅이 끝났습니다':'그날의 반응')+'</h2>'
    +card('','<div class="rollBar" role="img" aria-label="'+by.map((l,i)=>AFTERWORD[2-i]+' '+l.length+'명').join(', ')+'">'+by.map((l,i)=>l.length?'<i class="'+cls[i]+'" style="flex-grow:'+l.length+'"></i>':'').join('')+'</div><ul class="rollKey" aria-hidden="true">'+by.map((l,i)=>'<li><i class="'+cls[i]+'"></i>'+AFTERWORD[2-i]+' '+l.length+'명</li>').join('')+'</ul><p class="rollSay">오늘부터 감독님 별명은 "'+m.tag+'"입니다.<small>단톡방 투표, 참여 '+(MEMBERS.length-4)+'명</small></p>','roll')
    +by.map((l,i)=>l.length?card(AFTERWORD[2-i]+' '+l.length+'명','<ul class="firstWords">'+l.map(w=>'<li><a href="#member-'+member(w.n).id+'">'+photo(member(w.n))+'<div><b>'+w.n+(m.known.includes(w.n)?'<em class="tierTag">대화법: '+TEMPERS[temperOf(c,w.n)][0]+'</em>':'')+'</b><p>"'+esc(w.text.replace(/"/g,"'"))+'"</p></div></a></li>').join('')+'</ul>','','<em class="heat h'+[0,1,2][i]+'">'+['사기 오름','그대로','사기 내림'][i]+'</em>'):'').join('')
    +card('미팅으로 정해진 것',facts([pair('방향',g.name),pair('전술',STYLES[g.style][0]+', 이해도 +15'),pair('규칙',rule.name),...(m.trust?[pair('운영진 신임',(m.trust>0?'+':'')+m.trust,m.trust>0?'good':'bad')]:[]),...(m.money?[pair('운영비',signed(m.money)+'만 원',m.money>0?'good':'bad')]:[])])+'<p class="hint">'+rule.does+'.</p>')
    +(rest.length?card('장기 휴면','<ul class="firstWords asleep">'+rest.map((p,i)=>'<li><div class="row">'+photo(p)+'<div><b>'+p.name+'</b><p>'+['단톡방에서 읽었습니다. 답은 아직 없습니다.','이모티콘을 하나 보냈습니다. 작년에도 같은 거였습니다.'][i%2]+'</p></div></div></li>').join('')+'</ul>'):'')
    +(fresh?'<div class="foot dock low"><a class="primary" href="#office">감독실로</a></div>':tabbar('menu'))
  if(fresh)saveCareer(c)
}
Object.assign(PAGES,{meeting:meetPage});CAREER_PAGES.push('meeting')
