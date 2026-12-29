/* 대결방 채팅. A round button floats at the right thumb in the room, at the picking of sides and in the match alike; a card opens where it was. While the card is shut, what the other one says stands beside the button for a moment. Nothing is kept: it goes when the room goes. */
const VS_CHIPS={room:['안녕하세요','준비됐습니다','잠시만요','살살 합시다','커피 내기 맞죠?'],play:['나이스!','아깝다','어이쿠','커피 준비하세요','방금 연습한 겁니다','인정합니다'],done:['좋은 경기였습니다','한 판 더?','커피 잘 마실게요','이건 무효입니다']}
{const el=document.createElement('section');el.id='vsTalk';el.hidden=true;el.setAttribute('aria-label','상대 감독과 채팅');el.innerHTML='<header><h2>채팅</h2><button id="vsTalkShut" aria-label="채팅 닫기"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><ol id="vsTalkLog" aria-live="polite"></ol><div class="chips" id="vsChips"></div><form id="vsTalkForm"><input id="vsTalkText" maxlength="'+VS_TALK+'" autocomplete="off" enterkeyhint="send" placeholder="메시지 입력" aria-label="메시지"><button class="primary">보내기</button></form>';document.body.append(el)
 const f=document.createElement('button');f.id='vsFab';f.hidden=true;f.type='button';document.body.append(f)
 const p=document.createElement('button');p.id='vsPop';p.hidden=true;p.type='button';document.body.append(p)
 // In the simulated landscape fallback the OS keyboard is still portrait. A top-layer
 // dialog is not transformed with the game, so text entry remains upright and usable.
 const c=document.createElement('dialog');c.id='vsCompose';c.setAttribute('aria-labelledby','vsComposeTitle');c.innerHTML='<header><h2 id="vsComposeTitle">메시지 입력</h2><button class="quiet" id="vsComposeClose" type="button">닫기</button></header><p>가로 키보드는 기기 화면 회전 잠금을 해제한 뒤 사용할 수 있습니다.</p><form id="vsComposeForm"><input id="vsComposeText" maxlength="'+VS_TALK+'" autocomplete="off" enterkeyhint="send" placeholder="메시지 입력" aria-label="메시지"><button class="primary" type="submit">보내기</button></form>';document.body.append(c)}
let vsTalkOn=false,vsPopTimer=0,vsSaidAt=0,vsFitFrame=0,vsRestoreTimer=0,vsFocusHeight=0
const vsRoot=document.documentElement
const vsTurned=()=>vsRoot.classList.contains('turned')
const vsViewport=()=>{const v=window.visualViewport,h=v?.height||innerHeight,top=v?.offsetTop||0;return {h,top,kb:Math.max(0,Math.round(Math.max(innerHeight,vsRoot.clientHeight)-h-top))}}
function vsScheduleFit(){
  cancelAnimationFrame(vsFitFrame);vsFitFrame=requestAnimationFrame(vsTalkFit)
}
function vsReleaseBox(){
  clearTimeout(vsRestoreTimer)
  // Keep the rotated game and its chat panel the same size during the keyboard dismissal animation.
  vsRestoreTimer=setTimeout(()=>{for(const v of ['--turned-width','--turned-height','--turned-left'])vsRoot.style.removeProperty(v);vsScheduleFit()},500)
}
function vsComposeOpen(){
  if(!vsTalkOn||!vsTurned())return
  const c=$('vsCompose'),i=$('vsComposeText'),main=$('vsTalkText')
  if(c.open)return
  clearTimeout(vsRestoreTimer)
  vsRoot.style.setProperty('--turned-width',document.body.offsetWidth+'px');vsRoot.style.setProperty('--turned-height',document.body.offsetHeight+'px');vsRoot.style.setProperty('--turned-left',innerWidth+'px')
  vsRoot.classList.add('vsComposing');main.blur();i.value=main.value;c.showModal();i.focus({preventScroll:true});vsScheduleFit()
}
function vsComposeEnd(sent=false){
  const c=$('vsCompose'),i=$('vsComposeText'),main=$('vsTalkText')
  if(!c.open&&!vsRoot.classList.contains('vsComposing'))return
  main.value=sent?'':i.value;i.blur();if(c.open)c.close()
  vsRoot.classList.remove('vsComposing');main.blur();vsReleaseBox();vsScheduleFit()
}
function vsResetKeyboard(){
  const el=$('vsTalk');el.classList.remove('typing');el.style.removeProperty('--kb');el.style.removeProperty('--vs-visible');vsFocusHeight=0;vsScheduleFit()
}
// How much of the foot of the page is taken: the two cards and the tabs in a match, the bench, or the buttons under the final score.
function vsFoot(){
  if(!vs)return 0;const el=['dock','thumb','tabs'].map(id=>$(id)||document.querySelector('.'+id)),tops=[...el,...document.querySelectorAll('#finale:not([hidden]) button')].filter(e=>e?.checkVisibility?.()??e?.offsetHeight).map(e=>e.getBoundingClientRect()).filter(r=>r.height&&r.bottom>innerHeight-130&&r.top>innerHeight*.45).map(r=>r.top)
  return document.documentElement.classList.contains('full')||innerWidth>innerHeight&&innerHeight<=500?62:tops.length?Math.max(0,innerHeight-Math.min(...tops)):0
}
function vsFab(){
  const f=$('vsFab'),n=vsR?.unread||0,on=!!vsR?.mate&&/^#(versus|match)$/.test(location.hash);document.documentElement.classList.toggle('vsFabOn',on);f.hidden=!on||vsTalkOn;if(!on){$('vsPop').hidden=true;return}
  const foot=Math.round(vsFoot())+'px';if(f.dataset.foot!==foot){f.dataset.foot=foot;document.documentElement.style.setProperty('--vsFoot',foot)}
  if(f.dataset.n!==String(n)){f.dataset.n=n;f.innerHTML=bubbleIcon+(n?'<i>'+count9(n)+'</i>':'');f.setAttribute('aria-label','채팅'+(n?', 안 읽은 말 '+n+'개':''))}
}
function vsTalkOpen(on){
  vsTalkOn=on&&!!vsR?.mate;$('vsTalkLog').dataset.at='';if(vsTalkOn){vsR.unread=0;$('vsPop').hidden=true;if(typeof openMore==='function')openMore(false);if(typeof closeQuick==='function')closeQuick();if(typeof closeYell==='function')closeYell()}else{vsComposeEnd();document.activeElement?.closest?.('#vsTalk')&&document.activeElement.blur();vsResetKeyboard()}
  vsTalkDraw();vsFab();if(vsTalkOn&&!vsTurned()&&matchMedia('(pointer:fine)').matches)$('vsTalkText').focus({preventScroll:true})
}
addEventListener('resize',()=>{vsFab();if(vsTalkOn)vsScheduleFit()})
function vsTalkDraw(){
  const R=vsR,el=$('vsTalk');if(!R?.mate&&vsTalkOn){vsTalkOn=false;vsComposeEnd();$('vsTalkText').blur();vsResetKeyboard()}el.hidden=!vsTalkOn;if(!R)$('vsPop').hidden=true;if(!vsTalkOn)return
  const log=R.talk||[],kind=vs?k>0&&k===TOTAL?'done':vs.rest?'room':'play':'room',html=log.length?log.map((m,i)=>'<li class="'+(m.me?'mine':m.sys?'sys':'')+'">'+(m.me||m.sys||log[i-1]&&!log[i-1].me&&!log[i-1].sys?'':'<b>'+esc(m.n)+'</b>')+'<span>'+esc(m.t)+'</span></li>').join(''):'<li class="sys"><span>'+esc(R.mate.n)+' 감독에게 말을 걸어 보세요. 대화는 저장되지 않습니다.</span></li>'
  vsTalkFit();const ol=$('vsTalkLog');if(ol.dataset.now!==html){ol.dataset.now=html;ol.innerHTML=html;ol.scrollTop=1e6;ol.dataset.at=''}
  const at=el.clientWidth+'x'+el.clientHeight+(vs?1:0);if(ol.dataset.at!==at){ol.dataset.at=at;ol.scrollTop=1e6}
  if(el.dataset.kind!==kind){el.dataset.kind=kind;$('vsChips').innerHTML=VS_CHIPS[kind].map(t=>'<button type="button">'+t+'</button>').join('')}
}
// During a match the card ends where the picture ends, so that the pitch stays in sight. With the keyboard up there is only room for the last words and the line being typed.
function vsTalkFit(){
  const el=$('vsTalk'),i=$('vsTalkText'),root=vsRoot,turned=vsTurned(),full=root.classList.contains('full'),v=vsViewport(),focus=document.activeElement===i&&!turned
  i.readOnly=turned
  // Never infer the rotated panel's height from a portrait boundingClientRect.
  // Native landscape uses the actual available visual viewport; CSS-turned uses its own containing block.
  const typing=focus&&(v.kb>64||vsFocusHeight-v.h>64)
  el.classList.toggle('typing',typing);el.style.setProperty('--kb',typing?v.kb+'px':'0px')
  el.style.setProperty('--vs-visible',Math.floor(v.h)+'px')
  const r=vs&&!full&&!typing&&!turned&&innerHeight>innerWidth&&$('field')?.getBoundingClientRect(),f=r&&r.bottom<innerHeight-150?r:null
  el.classList.toggle('low',!!f)
  if(f)el.style.setProperty('--room',Math.min(Math.floor(v.h)-16,Math.max(214,Math.round(innerHeight-f.bottom)))+'px');else el.style.removeProperty('--room')
  const c=$('vsCompose');if(c.open){c.style.setProperty('--compose-top',Math.floor(v.top)+'px');c.style.setProperty('--compose-h',Math.floor(v.h)+'px');c.style.setProperty('--compose-kb',v.kb+'px')}
  $('vsTalkLog').scrollTop=$('vsTalkLog').scrollHeight
}
const vsLog=m=>{const l=vsR.talk??=[];l.push(m);if(l.length>40)l.shift()}
function vsSpeak(text){
  const t=vsLine(text),me=vsR?.me;if(!t||!me||!vsR.mate||Date.now()-vsSaidAt<500)return false;vsSaidAt=Date.now()
  me.saidN=(me.saidN||0)+1;me.said=[...(me.said||[]),[me.saidN,t]].slice(-3);vsLog({me:1,t});vsTell();vsTalkDraw();return true
}
// With every word from the other device. Somebody new in the room starts with an empty page.
function vsListen(d){
  const R=vsR;if(R.talkOf!==d.id){if(R.talkOf){R.talk=[];R.unread=0}R.talkOf=d.id;R.talkSeen=0;if(R.me.said?.length){R.me.said=[];R.me.saidN=0}}
  const l=vsNews(d.c,R.talkSeen);if(!l.length)return;R.talkSeen=l.at(-1)[0];l.forEach(m=>vsLog({n:R.mate.n,t:m[1]}))
  if(vsTalkOn)vsTalkDraw();else{R.unread=(R.unread||0)+l.length;const p=$('vsPop');p.innerHTML='<b>'+esc(R.mate.n)+'</b><span>'+esc(l.at(-1)[1])+'</span>';p.hidden=false;clearTimeout(vsPopTimer);vsPopTimer=setTimeout(()=>p.hidden=true,4200);vsFab()}
}
$('vsPop').onclick=()=>vsTalkOpen(true);$('vsTalkShut').onclick=()=>vsTalkOpen(false);$('vsFab').onclick=()=>vsTalkOpen(true)
// Other parts of the page come and go under it (a tab, the bench, the end of the match), so it looks where it stands now and then.
setInterval(()=>{if(vsR||!$('vsFab').hidden)vsFab()},300)
$('vsChips').onclick=e=>{const b=e.target.closest('button');if(b&&vsSpeak(b.textContent)&&vs&&!vs.rest&&k<TOTAL)vsTalkOpen(false)}
$('vsTalkText').onclick=()=>{if(vsTurned())vsComposeOpen()}
$('vsTalkText').onfocus=()=>{if(!vsTurned()){vsFocusHeight=vsViewport().h;vsScheduleFit()}}
$('vsTalkText').onblur=vsResetKeyboard
$('vsTalkForm').onsubmit=e=>{e.preventDefault();const i=$('vsTalkText');if(vsTurned()){vsComposeOpen();return}if(vsSpeak(i.value)){i.value='';i.blur();vsResetKeyboard();vsTalkDraw()}}
$('vsComposeForm').onsubmit=e=>{e.preventDefault();const i=$('vsComposeText');if(vsSpeak(i.value)){vsComposeEnd(true);vsResetKeyboard();vsTalkDraw()}}
$('vsComposeClose').onclick=()=>vsComposeEnd()
$('vsCompose').oncancel=e=>{e.preventDefault();vsComposeEnd()}
for(const id of ['vsTalkText','vsComposeText'])$(id).onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&(e.isComposing||e.keyCode===229))e.preventDefault();if(e.key==='Escape'){if(id==='vsComposeText')vsComposeEnd();else vsTalkOpen(false)}}
addEventListener('hashchange',()=>{if(vsTalkOn&&!/^#(versus|match)$/.test(location.hash))vsTalkOpen(false);else if(vsTalkOn)vsTalkDraw()})
// The phone's keyboard covers what stands at the foot of the page, so the sheet stands on top of it.
{const v=window.visualViewport;if(v){v.addEventListener('resize',vsScheduleFit);v.addEventListener('scroll',vsScheduleFit)}}
