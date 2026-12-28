/* First screen. The latest career is one tap away; the two modes sit under the thumb. */
function homePage(){
  const on=!tie&&sim&&k>0&&!document.documentElement.classList.contains('over'),c=(career&&!career.over&&!career.lab?career:null)||saves().find(x=>!x.over),el=$('resume')
  $('casualNote').textContent=on?'진행 중 '+$('score').textContent+', '+$('time').textContent:'멤버끼리 팀을 나눠 한 경기'
  if(typeof noteCall==='function')noteCall()
  el.hidden=!c;wfccSkin();if(career?.lab){leaveTie();career=null}
  // One world champion on this device, and the front page says so.
  {const w=anyChampion();$('worldMark').hidden=!w;if(w)$('worldMark').innerHTML='<i class="goldStar" aria-hidden="true"></i>WORLD CHAMPIONS<small>'+esc(w.name)+' 감독</small>'}
  if(c){career=c;ready(c);el.innerHTML=faceOf(c.look)+'<div><b>이어하기</b><span>'+esc(c.name)+' 감독, '+LEAGUES[c.league]+' '+whereNow(c)+'</span>'+homePeek(c)+'</div>'+(c.days&&!['end'].includes(c.phase)?crest(c.phase==='result'?c.last.vs:rivalOf(c)):'')}
}
// Five quick taps on the mark: exact numbers on or off, for the manager of the real club.
{const mark=document.querySelector('#home h1'),show=()=>mark.textContent=insider?'FM27 관리자':'FM27';let taps=[];show()
 mark.onclick=()=>{const t=Date.now();taps=[...taps.filter(x=>t-x<2500),t];if(taps.length>4){taps=[];setInsider(!insider);show()}}}
$('homeHelp').onclick=()=>$('help').click()
document.querySelector('.mode.casual').onclick=()=>leaveTie()
// The talk that goes on without him is the other reason to come back.
function homePeek(c){const m=lastWords(c),n=roomUnread(c);return m&&n?'<small class="homePeek"><i>'+badge99(n)+'</i><em>'+esc((m.n||'감독님')+': '+textIn(m))+'</em></small>':''}
