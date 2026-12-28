/* Pages for the dressing room: who is unhappy, and the talk itself. */
const heatTag=i=>'<em class="heat h'+(i.vow?0:i.heat)+'">'+(i.vow?'약속 중':(i.who.length>1?COLD:HEATS)[i.heat])+'</em>'
const issueName=i=>i.who.length>1?FEUDS[i.kind].name:GRIPES[i.kind].name
const pairFaces=i=>'<span class="faces">'+i.who.map(n=>photo(member(n))).join('')+'</span>'
const issueRow=(c,i)=>'<li><a href="#talk-'+i.id+'">'+pairFaces(i)+'<div><b>'+i.who.join(', ')+'</b><span>'+issueName(i)+'</span></div>'+heatTag(i)+'</a></li>'
// What it costs to leave it alone.
const harmOf=i=>i.vow?'약속을 지키는지 지켜보고 있습니다.':i.who.length>1?['','함께 뛰면 호흡이 조금 어긋납니다.','경기 중 서로에게 패스를 아낍니다.','서로 패스를 거의 안 합니다. 한 명은 안 나올 수도 있습니다.'][i.heat]:['','경기력이 조금 떨어집니다.','경기력과 사기가 떨어집니다.','경기력이 크게 떨어지고, 아예 안 나올 수도 있습니다.'][i.heat]
const issueCard=(c,title='라커룸')=>c.issues.length?card(title,'<ul class="issues">'+c.issues.map(i=>issueRow(c,i)).join('')+'</ul>','','<a class="more" href="#room">라커룸</a>'):''
const moodOfRoom=c=>{const v=vibeOf(c).all;return {v,t:v>=85?'아주 좋음':v>=72?'좋음':v>=58?'보통':v>=45?'가라앉음':'나쁨',k:v>=72?'good':v>=58?'':v>=45?'warn':'bad'}}
let spoken=''
function roomPage(box){
  const c=career,m=moodOfRoom(c),wait=speechWait(c),low=MEMBERS.filter(p=>spiritOf(c,p.name)<=-.35&&!inTrouble(c,p.name)).slice(0,4),top=[...MEMBERS].sort((a,b)=>spiritOf(c,b.name)-spiritOf(c,a.name))[0]
  box.innerHTML=inner('라커룸')+card('','<p class="big '+m.k+'">'+m.t+'</p>'+vibeBars(vibeOf(c))+facts([pair('불만과 불화',c.issues.length?c.issues.length+'건':'없음',c.issues.length?'warn':'good'),pair('지금까지 풀어 준 일',(c.healed||0)+'건'),pair('분위기 메이커',top.name)]))
    +card('면담이 필요한 선수',c.issues.length?'<ul class="issues">'+c.issues.map(i=>issueRow(c,i)+'<li class="harm">'+harmOf(i)+'</li>').join('')+'</ul><p class="hint">한 라운드에 한 번씩 이야기할 수 있습니다. 회식, 야유회, 사우나, 볼링을 함께해도 풀릴 수 있습니다.</p>':'<p>지금은 조용합니다. 조용할 때 회식을 하면 오래갑니다.</p>')
    +card('팀 미팅','<p id="spoken" role="status">'+(spoken||(wait?wait+'라운드 뒤에 다시 할 수 있습니다.':'전원 앞에서 한마디 합니다. 세 라운드에 한 번입니다.'))+'</p><ul class="asks">'+SPEECHES.map(s=>'<li><button data-speech="'+s.id+'"'+(wait||c.phase==='end'?' disabled':'')+'><b>'+s.t+'</b><span>'+s.note+'</span></button></li>').join('')+'</ul>')
    +(low.length?card('기운 없는 선수','<ul class="issues">'+low.map(p=>'<li><a href="#member-'+p.id+'"><span class="faces">'+photo(p)+'</span><div><b>'+p.name+'</b><span>사기 '+spiritName(spiritOf(c,p.name))+'</span></div></a></li>').join('')+'</ul>'):'')
    +(c.duos.length?card('단짝','<ul class="issues">'+c.duos.map(d=>'<li>'+pairFaces({who:d})+'<div><b>'+d.join(', ')+'</b><span>'+(isPal(...d)?'원래 친구입니다. 서로를 더 잘 찾습니다.':'함께 뛰면 서로를 더 잘 찾습니다.')+'</span></div></li>').join('')+'</ul>'):'')
    +(c.peace.length?card('지난 일','<ul class="news letters">'+c.peace.map(p=>'<li><small>'+seasonName(p.s)+', '+roundText(p.r)+'</small>'+esc(p.text)+'</li>').join('')+'</ul>'):'')+tabbar('menu')
  spoken=''
  box.querySelectorAll('[data-speech]').forEach(b=>b.onclick=()=>{spoken=speech(c,b.dataset.speech);saveCareer(c);const y=pageY();roomPage(box);toY(y)})
}
let heard=null
function talkPage(box,id){
  const c=career,i=c.issues.find(x=>x.id===+id)||(heard?.i.id===+id?heard.i:null);if(!i){swapTo('room');return}
  const h=heard?.i===i&&heard.on===roundKey(c)?heard:null,two=i.who.length>1,over=!c.issues.includes(i),p=member(i.who[0]),miss=(c.missed||{})[p.name]||[],away=i.who.filter(n=>!c.day.come.includes(n))
  const line=(n,t,j)=>'<li class="'+(two&&j?'right':'')+'">'+photo(member(n))+'<div><small>'+n+'</small><p>'+esc(t)+'</p></div></li>',more=c.issues.some(x=>x!==i&&!heardToday(c,x)&&!x.vow)
  const known=two?'':'<p class="hint">'+(c.known?.[p.name]?'대화법: '+TEMPERS[temperOf(c,p.name)][0]+'. '+TEMPERS[temperOf(c,p.name)][1]:'대화법을 아직 모릅니다.'+(miss.length?' 안 통한 것: '+miss.map(k=>TEMPERS[k][0]).join(', ')+'.':' 이야기해 보면 알게 됩니다.'))+'</p>'
  box.innerHTML='<div class="topline">'+back('room','라커룸')+'</div><h1 class="large">'+(two?i.who.join(', '):p.name+' 면담')+'</h1><p class="under">'+issueName(i)+' '+(over?'<em class="heat h0">풀림</em>':heatTag(i))+'</p>'
    +card('','<ul class="talkline">'+i.said.map((t,j)=>line(i.who[j],t,j)).join('')+(h?'<li class="me"><div><p>'+esc(h.did)+'</p></div></li>'+(h.a.quote?line(i.who[0],h.a.text,0):''):'')+'</ul>'+(h&&!h.a.quote?'<p class="lede told">'+esc(h.a.text)+'</p>':'')+(h?'<ul class="gains">'+h.a.by.map(x=>'<li class="'+(/나빠|안 풀|운영비/.test(x)?'off':'')+'">'+x+'</li>').join('')+'</ul>'+(h.a.note?'<p class="hint">'+h.a.note+'</p>':''):''),'talkcard')
    +(over?'':i.vow?(h?'':card('','<p>'+(i.kind==='bench'?'다음에 나온 경기에서 뛰게 해 주면 됩니다.':'다음 훈련을 강하게 하지 않으면 됩니다.')+'</p>'))
      :heardToday(c,i)?card('','<p>오늘은 여기까지입니다. 다음 라운드에 다시 이야기할 수 있습니다.</p><p class="hint">'+harmOf(i)+'</p>')
      :card('어떻게 할까요?','<div class="answers">'+waysOf(c,i).map(w=>'<button data-way="'+w.k+'"'+(w.cost&&w.cost>c.money?' disabled':'')+'>'+w.t+(w.cost?'<small>'+w.cost+'만 원</small>':'')+'</button>').join('')+'</div>'+known+'<p class="hint">'+(away.length?away.join(', ')+' 선수는 오늘 안 나와서 전화로 이야기합니다. ':'')+harmOf(i)+'</p>'))
    +(h?'<div class="foot dock"><a class="primary" href="#'+(more?'room':'office')+'">'+(more?'다음 면담 보기':'감독실로')+'</a></div>':'')+tabbar('menu')
  box.querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>{const w=waysOf(c,i).find(x=>x.k===b.dataset.way),a=counsel(c,i.id,w.k);if(!a)return;heard={i,a,did:w.t,on:roundKey(c)};medals(c);saveCareer(c);talkPage(box,id);box.querySelector('.talkcard .gains').scrollIntoView({block:'center',behavior:'smooth'})})
}
Object.assign(PAGES,{room:roomPage,talk:talkPage});CAREER_PAGES.push('room','talk')
