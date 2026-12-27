/* On to the home screen. A link in a chat opens inside the chat app, which keeps its own saves, and on an iPhone
   the installed app keeps its own as well. So: a real browser first, then the home screen, then the career. */
const PLACE=(()=>{
  const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,android=/Android/.test(ua)
  const chat=/KAKAOTALK/i.test(ua)?'카카오톡':/Instagram/i.test(ua)?'인스타그램':/FBAN|FBAV/.test(ua)?'페이스북':/NAVER\(inapp/i.test(ua)?'네이버 앱':/ Line\//i.test(ua)?'라인':/; wv\)/.test(ua)?'이 앱':''
  const v=+(ua.match(/Version\/(\d+)/)||[])[1]||0
  return {ios,android,chat,kakao:/KAKAOTALK/i.test(ua),samsung:/SamsungBrowser/.test(ua),safari:ios&&!chat&&!/CriOS|FxiOS|EdgiOS|Whale|DuckDuckGo/.test(ua),dots:v>=26,app:navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,framed:self!==top}
})()
let askInstall=null
addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e;drawInstall()})
addEventListener('appinstalled',()=>{askInstall=null;PLACE.done=true;drawInstall();if($('install').open)$('install').close()})
const canInstall=()=>(PLACE.ios||PLACE.android)&&!PLACE.app&&!PLACE.framed&&!PLACE.done
const ICO={dots:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.400"/>',share:'<path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500v10h13v-10H17"/>',add:'<path d="M4 4h16v16H4zM12 8.500v7M8.500 12h7"/>',menu:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.400"/>',lines:'<path d="M4 7h16M4 12h16M4 17h16"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7.500"/>'}
const stepIco=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[k]+'</svg>'
const stepList=l=>'<ol class="addSteps">'+l.map(([k,t,n])=>'<li>'+stepIco(k)+'<p><b>'+t+'</b>'+(n?'<span>'+n+'</span>':'')+'</p></li>').join('')+'</ol>'
/* ---------- the sheet ---------- */
function installBody(){
  const own=saves().length
  if(PLACE.chat)return ['게임은 '+(PLACE.ios?'사파리':'크롬')+'에서 열어 주세요','<p>'+PLACE.chat+' 안에서는 저장이 따로 돼서, 다음에 열면 하던 커리어가 안 보일 수 있습니다.</p>'
    +(PLACE.kakao?'<button class="primary full" id="goOut">'+(PLACE.ios?'사파리로':'크롬으로')+' 열기</button><p class="hint">'+(PLACE.ios?'안 열리면 화면 아래 공유 버튼을 누르고 Safari를 고르세요.':'안 열리면 오른쪽 위 메뉴에서 다른 브라우저로 열기를 누르세요.')+'</p>'
      :'<p>화면 구석의 메뉴에서 '+(PLACE.ios?'Safari로':'다른 브라우저로')+' 열기를 누르거나, 주소를 복사해 '+(PLACE.ios?'사파리':'크롬')+'에 붙여 넣어 주세요.</p><button class="primary full" id="copyUrl">주소 복사</button>')]
  const list=PLACE.ios?[...(PLACE.dots&&PLACE.safari?[['dots','주소창 옆 점 세 개를 누릅니다'],['share','공유를 누릅니다','공유 버튼이 바로 보이면 그걸 누르세요.']]:[['share','공유 버튼을 누릅니다',PLACE.safari?'화면 아래에 있습니다. 안 보이면 점 세 개 안에 있습니다.':'주소창 옆에 있습니다.']]),['add','홈 화면에 추가를 누릅니다','목록을 아래로 내리면 있습니다.'],['ok','웹 앱으로 열기를 켜 둔 채 추가를 누릅니다','스위치가 안 보이면 그냥 추가를 누르면 됩니다.']]
    :PLACE.samsung?[['lines','오른쪽 아래 메뉴를 누릅니다'],['add','현재 페이지 추가를 누르고 홈 화면을 고릅니다'],['ok','추가를 누릅니다']]
    :[['menu','오른쪽 위 점 세 개를 누릅니다'],['add','홈 화면에 추가를 누릅니다'],['ok','설치를 누릅니다']]
  return ['홈 화면에 설치하기','<p>주소창 없이 큰 화면으로 하고, 하던 커리어도 안전하게 남습니다.</p>'+(askInstall?'<button class="primary full" id="putIt">설치하기</button>':stepList(list))
    +(PLACE.ios?own?'<p class="caution">설치한 앱에는 지금 커리어가 옮겨 가지 않습니다. 먼저 세이브 파일로 내보내고, 앱에서 불러오세요.</p><a class="second full" href="#load" id="carry">세이브 파일로 옮기기</a>':'<p class="hint">설치한 앱에서 커리어를 시작하세요. 사파리에서 한 커리어는 앱에 안 나옵니다.</p>':'')]
}
function openInstall(){
  const d=$('install'),[t,b]=installBody();d.innerHTML='<header><h2 id="installTitle" tabindex="-1" autofocus>'+t+'</h2><button class="quiet" data-shut>닫기</button></header><div class="addBody">'+b+'</div>'
  d.querySelector('[data-shut]').onclick=()=>d.close();if(!d.open)d.showModal()
  if($('goOut'))$('goOut').onclick=()=>{const u=location.href.split('#')[0];location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(u);if(PLACE.android)setTimeout(()=>{if(!document.hidden)location.href='intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end'},1500)}
  if($('copyUrl'))$('copyUrl').onclick=async e=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);e.target.textContent='복사했습니다'}catch{e.target.textContent=location.href.split('#')[0].replace('https://','')}}
  if($('putIt'))$('putIt').onclick=async()=>{const p=askInstall;askInstall=null;p.prompt();const r=await p.userChoice.catch(()=>null);if(r?.outcome!=='accepted')openInstall()}
  if($('carry'))$('carry').onclick=()=>d.close()
}
/* ---------- where it is offered: the first screen, and before a new career ---------- */
const installRow=()=>'<button class="addRow" data-install>'+stepIco(PLACE.chat?'share':'add')+'<span><b>'+(PLACE.chat?(PLACE.ios?'사파리로':'크롬으로')+' 열어 주세요':'홈 화면에 설치하기')+'</b><small>'+(PLACE.chat?PLACE.chat+' 안에서는 저장이 따로 됩니다':PLACE.ios?'커리어는 설치한 앱에서 시작하세요':'앱처럼 큰 화면으로, 저장도 안전하게')+'</small></span></button>'
function drawInstall(){
  const at=$('addHome');if(!at)return;at.hidden=!canInstall();at.innerHTML=at.hidden?'':installRow()
}
document.addEventListener('click',e=>{if(e.target.closest('[data-install]'))openInstall()})
drawInstall()
// Straight from the chat: say it once, before anybody starts something he will lose.
if(PLACE.chat&&canInstall())addEventListener('load',()=>setTimeout(()=>{if(!document.querySelector('dialog[open]'))openInstall()},900),{once:true})
/* ---------- kept on the phone: opens at once, and without a signal ---------- */
try{navigator.storage?.persist?.().catch(()=>{})}catch{}
if('serviceWorker' in navigator&&!PLACE.framed&&/github\.io$|^localhost$|^127\./.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
