/* 대결방 채팅. A sheet from below that opens over the room, the picking of sides and the match alike; while it is shut, what the other one says floats by for a moment. Nothing is kept: it goes when the room goes. */
const VS_CHIPS={room:['안녕하세요','준비됐습니다','잠시만요','살살 합시다','커피 내기 맞죠?'],play:['나이스!','아깝다','어이쿠','커피 준비하세요','방금 연습한 겁니다','인정합니다'],done:['좋은 경기였습니다','한 판 더?','커피 잘 마실게요','이건 무효입니다']}
{const el=document.createElement('section');el.id='vsTalk';el.hidden=true;el.setAttribute('aria-label','상대 감독과 채팅');el.innerHTML='<header><h2>채팅</h2><button class="quiet" id="vsTalkShut">닫기</button></header><ol id="vsTalkLog" aria-live="polite"></ol><div class="chips" id="vsChips"></div><form id="vsTalkForm"><input id="vsTalkText" maxlength="'+VS_TALK+'" autocomplete="off" enterkeyhint="send" placeholder="메시지 입력" aria-label="메시지"><button class="primary">보내기</button></form>';document.body.append(el)
 const p=document.createElement('button');p.id='vsPop';p.hidden=true;p.type='button';document.body.append(p)}
let vsTalkOn=false,vsPopTimer=0,vsSaidAt=0
const vsTalkKey=()=>!vsR?.mate?'':'<button class="vsTalkKey" data-vsact="talk" aria-label="채팅'+(vsR.unread?', 안 읽은 말 '+vsR.unread+'개':'')+'">'+bubbleIcon+(vsR.unread?'<i>'+count9(vsR.unread)+'</i>':'')+'</button>'
function vsTalkOpen(on){
  vsTalkOn=on&&!!vsR?.mate;if(vsTalkOn){vsR.unread=0;$('vsPop').hidden=true;if(typeof openMore==='function')openMore(false)}else document.activeElement?.closest?.('#vsTalk')&&document.activeElement.blur()
  vsTalkDraw();vsTalkMark();if(vsTalkOn&&matchMedia('(pointer:fine)').matches)$('vsTalkText').focus()
}
addEventListener('resize',()=>{if(vsTalkOn)vsTalkFit()})
// The little number on the button.
const vsTalkMark=()=>{if(vs)vsBar();else if(vsR)vsRedraw()}
function vsTalkDraw(){
  const R=vsR,el=$('vsTalk');if(!R?.mate&&vsTalkOn)vsTalkOn=false;el.hidden=!vsTalkOn;if(!R)$('vsPop').hidden=true;if(!vsTalkOn)return
  const log=R.talk||[],kind=vs?k>0&&k===TOTAL?'done':vs.rest?'room':'play':'room',html=log.length?log.map((m,i)=>'<li class="'+(m.me?'mine':m.sys?'sys':'')+'">'+(m.me||m.sys||log[i-1]&&!log[i-1].me&&!log[i-1].sys?'':'<b>'+esc(m.n)+'</b>')+'<span>'+esc(m.t)+'</span></li>').join(''):'<li class="sys"><span>'+esc(R.mate.n)+' 감독에게 말을 걸어 보세요. 대화는 저장되지 않습니다.</span></li>'
  vsTalkFit();const ol=$('vsTalkLog');if(ol.dataset.now!==html){ol.dataset.now=html;ol.innerHTML=html;ol.scrollTop=1e6}
  if(el.dataset.kind!==kind){el.dataset.kind=kind;$('vsChips').innerHTML=VS_CHIPS[kind].map(t=>'<button type="button">'+t+'</button>').join('')}
}
// During a match the sheet ends where the picture ends, so that the pitch stays in sight. With the keyboard up there is only room for the last words and the line being typed.
function vsTalkFit(){const el=$('vsTalk'),f=vs&&innerHeight>innerWidth&&$('field')?.getBoundingClientRect();el.classList.toggle('low',!!f);if(f)el.style.setProperty('--room',Math.max(214,Math.round(innerHeight-f.bottom))+'px')}
const vsLog=m=>{const l=vsR.talk??=[];l.push(m);if(l.length>40)l.shift()}
function vsSpeak(text){
  const t=vsLine(text),me=vsR?.me;if(!t||!me||!vsR.mate||Date.now()-vsSaidAt<500)return false;vsSaidAt=Date.now()
  me.saidN=(me.saidN||0)+1;me.said=[...(me.said||[]),[me.saidN,t]].slice(-3);vsLog({me:1,t});vsTell();vsTalkDraw();return true
}
// With every word from the other device. Somebody new in the room starts with an empty page.
function vsListen(d){
  const R=vsR;if(R.talkOf!==d.id){if(R.talkOf){R.talk=[];R.unread=0}R.talkOf=d.id;R.talkSeen=0;if(R.me.said?.length){R.me.said=[];R.me.saidN=0}}
  const l=vsNews(d.c,R.talkSeen);if(!l.length)return;R.talkSeen=l.at(-1)[0];l.forEach(m=>vsLog({n:R.mate.n,t:m[1]}))
  if(vsTalkOn)vsTalkDraw();else{R.unread=(R.unread||0)+l.length;const p=$('vsPop');p.innerHTML='<b>'+esc(R.mate.n)+'</b><span>'+esc(l.at(-1)[1])+'</span>';p.hidden=false;clearTimeout(vsPopTimer);vsPopTimer=setTimeout(()=>p.hidden=true,4200);setTimeout(vsTalkMark)}
}
$('vsPop').onclick=()=>vsTalkOpen(true);$('vsTalkShut').onclick=()=>vsTalkOpen(false);$('vsSay2').onclick=()=>vsTalkOpen(true)
$('vsChips').onclick=e=>{const b=e.target.closest('button');if(b&&vsSpeak(b.textContent)&&vs&&!vs.rest&&k<TOTAL)vsTalkOpen(false)}
$('vsTalkForm').onsubmit=e=>{e.preventDefault();const i=$('vsTalkText');if(vsSpeak(i.value))i.value=''}
$('vsTalkText').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&e.isComposing)e.preventDefault();if(e.key==='Escape')vsTalkOpen(false)}
addEventListener('hashchange',()=>{if(vsTalkOn&&!/^#(versus|match)$/.test(location.hash))vsTalkOpen(false);else if(vsTalkOn)vsTalkDraw()})
// The phone's keyboard covers what stands at the foot of the page, so the sheet stands on top of it.
{const v=window.visualViewport,up=()=>{const kb=Math.max(0,Math.round(innerHeight-v.height-v.offsetTop)),el=$('vsTalk');el.style.setProperty('--kb',kb+'px');el.classList.toggle('typing',kb>120);$('vsTalkLog').scrollTop=1e6};if(v){v.addEventListener('resize',up);v.addEventListener('scroll',up)}}
