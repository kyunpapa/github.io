/* 공지. What is new, told the way a game master would. It comes up once on the first screen for every new notice; the link under the modes brings it back. */
const GM_NOTE={id:'2026-12-29-v4.0.1-fixes2',day:'2026년 12월 29일',title:'v4.0.1 · 경기 안정화 업데이트',
  hi:'감독님, 경기 중 불편했던 부분과 동네 풋살 룰을 손봤습니다.',
  parts:[
    ['이번 업데이트',[['골포스트 맞히기','세로 골포스트를 맞히면 벌칙 당첨, 크로스바를 맞히면 탈출합니다.'],['경기 판정','위험 지역에서는 무리한 태클을 줄이고, 퇴장 선수는 머리를 감싸며 경기장 밖으로 나갑니다. 페널티킥과 코너킥 등 세트피스의 공 위치를 바로잡았습니다.'],['감독석','가로 경기 알림을 작은 반투명 표시로 정리하고, 전술 항목의 간격을 줄였습니다. 대결 채팅 입력과 전송 후 화면 크기 문제를 개선했습니다.']]],
    ['모바일 감독석 개선',[['경기','양 팀 스코어보드와 반투명 경기 설정 버튼을 정리했습니다. 기본 배속은 1.25배입니다.'],['교체','체력 링은 초록, 노랑, 빨강으로 표시합니다. 경기 감각은 따로 확인할 수 있습니다. 일시정지 중 교체와 경기 중 안전한 교체를 개선했습니다.'],['기록','전체, 요약, 공격, 수비, GK로 기록을 분류했습니다.']]],
    ['경기장에서 달라진 점',[
      ['골레이로','1대1에서 슈팅 각을 좁힙니다. 터치가 길면 더 나오고, 옆으로 패스할 길이 열려 있으면 골문을 지킵니다.'],
      ['수비','한 명이 압박하면 동료가 중앙을 막고 반대편 골대로 뛰어드는 선수를 따라갑니다.'],
      ['공격','피보에게 패스한 선수가 빈 공간으로 돌아 들어갑니다. 측면에서는 반대편 골대를 노려 보세요.']]],
    ['감독석에서 확인하세요',[
      ['경기 기록','원투패스, 발바닥 교차, 피보 리턴, 파포스트 패스와 함께 슈팅 차단, 캐칭, 쳐내기를 확인할 수 있습니다.'],
      ['선수 동작','급정지와 방향 전환, 등지기, 드리블과 슈팅 때의 발동작을 다듬었습니다.'],
      ['중계 화면','야간 조명과 유니폼 질감을 개선했습니다. 공격 때는 골문까지, 골을 넣으면 세레머니까지 카메라가 따라갑니다.']]]],
  bye:'경기 화면에서 그래픽 품질을 고를 수 있습니다. 선수 디테일은 고화질과 근접 시점으로, 휴대폰이 뜨거워지면 절전으로 즐겨 주세요.'}
const gmSeen=()=>{try{return localStorage.getItem('jfc-gmnote')===GM_NOTE.id}catch{return true}}
function openNote(){
  const d=$('gmNote'),n=GM_NOTE
  d.innerHTML='<header><img src="'+crestSrc('jalapeno')+'" alt="" width="44" height="44"><div><small>GM 할라피뇨</small><h2 id="gmTitle" tabindex="-1" autofocus>'+n.title+'</h2></div><span class="gmTag">공지</span></header>'
    +'<div class="gmBody"><time>'+n.day+'</time><p>'+n.hi+'</p>'+n.parts.map(([t,l])=>'<h3>'+t+'</h3><dl>'+l.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>').join('')+'<p class="gmBye">'+n.bye+'</p></div>'
    +'<footer><button class="primary" id="gmOk">확인했습니다</button></footer>'
  $('gmOk').onclick=()=>d.close();if(!d.open)d.showModal();d.querySelector('.gmBody').scrollTop=0
}
// However it is put away, it has been read, and the word about the stars (touch.js) with it.
$('gmNote').addEventListener('close',()=>{try{localStorage.setItem('jfc-gmnote',GM_NOTE.id);localStorage.setItem('jfc-notice',STARWORD)}catch{};$('noteDot').hidden=true})
$('gmNote').addEventListener('click',e=>{if(e.target===$('gmNote'))$('gmNote').close()})
$('homeNote').onclick=openNote
// Only on the first screen, a moment after it stands, and never on top of something else.
let gmTimer=0
function noteCall(){
  clearTimeout(gmTimer);const isNew=!gmSeen();$('noteDot').hidden=!isNew
  if(isNew)gmTimer=setTimeout(()=>{if(view==='home'&&!document.querySelector('dialog[open]'))openNote()},650)
}
