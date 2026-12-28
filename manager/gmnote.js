/* 공지. What is new, told the way a game master would. It comes up once on the first screen for every new notice; the link under the modes brings it back. */
const GM_NOTE={id:'2026-12-28d',day:'2026년 12월 28일',title:'업데이트 안내',
  hi:'감독님들 안녕하세요. GM 할라피뇨입니다. 이번에 바뀐 내용을 짧게 안내드립니다.',
  parts:[
    ['새로 생겼습니다',[
      ['실시간 대결','각자 폰으로 한 판 붙습니다. 채팅도 됩니다. 진 감독이 커피를 삽니다.'],
      ['연습경기','시즌 전에 세 번 찹니다. 지면 액땜입니다. 새 시즌부터 시작합니다.'],
      ['선수 케미','같이 뛸수록 호흡이 맞습니다. 전술판의 선을 눌러 보세요.'],
      ['피보 역할','다섯 가지입니다. 전술의 공격 탭에서 고릅니다.'],
      ['발바닥 교차','동료와 엇갈리며 공을 놓아주고 자리를 바꿉니다.']]],
    ['더 좋아졌습니다',[
      ['승부차기','국내 컵과 플레이오프도 한 명씩 다 찹니다. 심장은 각자 챙겨 주세요.'],
      ['수비','수비수가 이제 수비를 합니다.'],
      ['체력','선수마다 다릅니다. 무리한 압박은 후반에 티가 납니다.'],
      ['경기 화면','경기장은 크게, 공은 작게 바꿨습니다.'],
      ['연임 투표','민심에 따라 회의장 풍경이 달라집니다.'],
      ['별 기준','새로 맞췄습니다. 선수 능력은 그대로입니다.']]],
    ['규칙을 바로잡았습니다',[
      ['백패스','골키퍼가 손을 못 씁니다. 발로 받습니다.'],
      ['킥인','바로 넣는 골은 무효라 우리 편에게 패스만 합니다.']]]],
  bye:'하던 커리어는 그대로 이어집니다. 서버는 대결용으로 하나 생겼습니다. 무료입니다.'}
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
