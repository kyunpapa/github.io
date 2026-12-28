/* The cup page: how far we are, the draw round by round, and the rules in three lines. */
const cupSwitch=(c,on)=>c.cup?'<nav class="seg wide" aria-label="대회"><a href="#table"'+(on==='table'?' aria-current="page"':'')+'>리그</a><a href="#cup"'+(on==='cup'?' aria-current="page"':'')+'>컵</a></nav>':''
// One tie: played, or still to come.
const cupRow=m=>{const [h,a,x,y,p]=m,on=x!==undefined,w=on?cupWinner(m):'';return '<li class="'+(h===US||a===US?'mine':'')+'"><b class="'+(on&&w!==h?'gone':'')+'">'+clubName(h)+'</b>'+crest(h)+'<strong>'+(on?x+' : '+y+(p?'<small>승부차기 '+p[0]+' : '+p[1]+'</small>':''):'vs')+'</strong>'+crest(a)+'<b class="'+(on&&w!==a?'gone':'')+'">'+clubName(a)+'</b></li>'}
const cupDay4=(c,s)=>{const d=dateOf({...c,po:null,cupDay:null},cupRound(c,s)-.5);return d}
let cupSeen=null
function cupPage(box){
  const c=career,q=c.cup;if(!q){swapTo('table');return}
  const at=Math.min(q.at,4),s=cupSeen??(q.draw?q.at:q.stages.length-1),ties=q.stages[s]||(s===q.at?q.draw:null),d=cupDay4(c,s)
  const path=q.stages.map((l,i)=>[i,l.find(m=>m.includes(US))]).filter(x=>x[1]).map(([i,m])=>{const home=m[0]===US,us=home?[m[2],m[3]]:[m[3],m[2]],p=m[4]&&(home?m[4]:[m[4][1],m[4][0]]),win=cupWinner(m)===US;return '<li><small>'+CUP_ROUNDS[i]+'</small>'+crest(home?m[1]:m[0])+'<b>'+clubName(home?m[1]:m[0])+'</b><strong class="'+(win?'good':'bad')+'">'+(win?'승 ':'패 ')+us.join(':')+(p?' (승부차기 '+p.join(':')+')':'')+'</strong></li>'})
  const next=q.draw?.find(m=>m.includes(US)),word=q.won?'우승했습니다. 우승컵에 할라피뇨를 새기고 있습니다.':q.out!==null?(q.out===4?'준우승. 우승컵을 가까이서 보기는 했습니다.':CUP_ROUNDS[q.out]+'에서 멈췄습니다. 내년에 다시 뽑습니다.'):next?CUP_ROUNDS[q.at]+' 상대는 '+clubName(next.find(x=>x!==US))+'입니다.':'우리는 16강부터 나갑니다.'
  box.innerHTML=pageTop('리그')+'<p class="under">'+CUP+', 20팀 단판 승부</p>'+cupSwitch(c,'cup')
    +card('','<div class="podiumCard">'+trophyArt('cup')+'<div><b>'+(q.won?'우승':q.out!==null?cupReach(q):next?q.at?CUP_ROUNDS[q.at]+' 진출':'예선부터 시작':'16강 직행')+'</b><span>'+word+'</span></div></div>'+(path.length?'<ul class="days cupPath">'+path.join('')+'</ul>':''),'prize')
    +'<div class="seg wide" role="group" aria-label="라운드">'+CUP_ROUNDS.map((t,i)=>'<button data-cup="'+i+'" aria-pressed="'+(i===s)+'"'+(i>at?' disabled':'')+'>'+t+'</button>').join('')+'</div>'
    +card('',(q.stages[s]?'':'<p class="under">'+dayText(d)+(s===4?', '+GROUNDS[2]:', 아래 리그 팀 홈')+'</p>')+(ties?'<ul class="others">'+ties.map(cupRow).join('')+'</ul>':'<p>추첨 전입니다.</p>')+(q.at===0&&s===0?'<p class="hint">나머지 12팀은 16강부터 나옵니다.</p>':''))
    +card('대회 안내',facts([pair('참가','동네풋살, FK리그2, FK리그1 전부'),pair('비기면','바로 승부차기'),pair('홈','아래 리그 팀'),pair('결승',GROUNDS[2]+', 단판'),pair('상금',CUP_PRIZE[0]+'만 원부터 '+CUP_PRIZE[4]+'만 원까지')]))+tabbar('table')
  box.querySelectorAll('[data-cup]').forEach(b=>b.onclick=()=>{cupSeen=+b.dataset.cup;const y=pageY();cupPage(box);toY(y);cupSeen=null})
}
// Cup nights in the calendar, each before the league round that follows.
function cupDates(c,round){
  const q=c.cup;if(!q)return ''
  return CUP_ROUNDS.map((t,i)=>{
    if(cupRound(c,i)!==round)return '';const m=(q.stages[i]||(i===q.at?q.draw:null)||[]).find(m=>m.includes(US));if(!m)return ''
    const o=m[0]===US?m[1]:m[0],d=cupDay4(c,i),on=m[2]!==undefined,us=m[0]===US?[m[2],m[3]]:[m[3],m[2]],w=on&&cupWinner(m)===US
    return '<li class="cupLine'+(c.cupDay?.stage===i&&!on?' now':'')+'"><time>'+(d.getMonth()+1)+'.'+d.getDate()+'</time>'+crest(o)+'<div><a href="#club-'+o+'">'+clubName(o)+'</a><small>컵 '+t+(i<4?', '+(m[0]===US?'홈':'원정'):'')+'</small></div><strong class="'+(on?w?'good':'bad':'')+'">'+(on?(w?'승 ':'패 ')+us.join(':'):'')+'</strong></li>'}).join('')
}
Object.assign(PAGES,{cup:cupPage});CAREER_PAGES.push('cup')
