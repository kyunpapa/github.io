/* Match audio update. */
const GM_NOTE={id:'2026-12-30-v4.0.2',day:'2026년 12월 30일',title:'v4.0.2 · 경기장 사운드 업데이트',
  hi:'감독님, 망원에서 세계 무대까지 경기장 소리를 새롭게 준비했습니다.',
  parts:[
    ['경기장 효과음',[['야외 구장','패스와 슈팅, 골망, 휘슬, 벤치 환호를 새롭게 만들었습니다.'],['세계대회','만원 관중의 함성, 실내 잔향, 풋살화 마찰음을 추가했습니다.']]],
    ['결정적인 순간',[['우승','동네풋살의 양은 주전자부터 세계대회 우승컵까지 대회별 세리머니 소리를 적용했습니다.'],['승부차기','키커가 준비할 때 관중석이 조용해지고, 성공과 선방에 따라 반응이 달라집니다.']]]],
  bye:'경기 설정에서 효과음을 끄고 켤 수 있습니다. 감독님, 이번에도 우승까지 가봅시다!'}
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
