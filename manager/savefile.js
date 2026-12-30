/* A career as a file: out through the phone's share sheet or as a download, back in on another phone.
   What comes in was not necessarily written by us, so it is checked before it is ever shown. */
const FILE_MARK='jalapeno-fc-manager',FILE_MAX=3e6
let swapIn=null,loadNote=''
const roundOfSave=c=>LEAGUES[c.league]+' '+seasonName(c.season)+(whereNow(c)?', '+whereNow(c):'')
const saveName=c=>('할라피뇨FC '+c.name+' '+yearOf(c.season)+'시즌 '+(worldNow(c)?'세계대회':c.cupDay?.pre?'연습경기':Math.min((c.round||0)+1,c.days?.length||1)+'라운드')).replace(/[^0-9A-Za-z가-힣ㄱ-ㅎ _-]/g,'')+'.txt'
const saveText=c=>'할라피뇨 FC 매니저 세이브 파일입니다. 게임의 불러오기 화면에서 이 파일을 고르세요.\n'+JSON.stringify({mark:FILE_MARK,v:1,at:Date.now(),save:c})
/* ---------- out ---------- */
// Inside Claude the page may not download by itself, it has to ask the app around it. Everywhere else the browser does it.
const hostFiles=window.claude?.use?.('downloads')?.catch?.(()=>null)
async function giveFile(file,share=true){
  if(window.claude?.use){
    const d=await Promise.race([hostFiles,new Promise(r=>setTimeout(()=>r(null),6000))]);if(!d)return 'blocked'
    try{await d.save({filename:file.name,data:file});return 'saved'}catch(e){return e?.code==='declined'||e?.code==='rate_limited'?'':'blocked'}
  }
  if(share&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return 'shared'}catch(e){if(e.name==='AbortError')return ''}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);return 'saved'
}
const BLOCKED='이 화면에서는 파일을 내보낼 수 없습니다. 크롬이나 사파리에서 열고 다시 눌러 주세요.'
async function sendSave(c){
  const {unsaved,...clean}=c,file=new File([saveText(clean)],saveName(c),{type:'text/plain'})
  // On a phone the share sheet can put it in Files or straight into a chat. A plain .txt is what every browser lets through.
  return giveFile(file)
}
// 저장하기. Opening the page writes the career down on this device; the file is for the day the device lets him down.
const clockNow=at=>{const d=new Date(at);return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
let fileSaid=''
function savePage(box){
  const c=career;saveCareer(c);const ok=!c.unsaved&&!c.lab,old=!c.filed||Date.now()-c.filed>14*864e5
  box.innerHTML=inner('세이브 파일 내보내기')+'<section class="cardbox saveNow'+(ok?'':' off')+'" role="status">'+icon(ok?'save':'cross')+'<div><b>'+(ok?'이 기기에 자동 저장됐습니다':c.lab?'시험용 커리어는 저장하지 않습니다':'이 브라우저에서는 저장이 막혀 있습니다')+'</b><span>'+(ok?clockNow(c.at)+', '+roundOfSave(c):c.lab?'시험을 끝내면 사라집니다.':'아래에서 파일로 백업해 주세요.')+'</span></div></section>'
    +(c.lab?'':card('파일로 백업하기','<p>평소에는 자동으로 저장됩니다. 다만 앱을 지우거나 인터넷 기록을 지우면 이 기기의 저장은 사라집니다. 파일로 백업해 두면 다른 기기에서도 이어서 할 수 있습니다.</p><button class="primary full" id="fileNow">세이브 파일 내보내기</button><p class="hint'+(old&&!fileSaid?' warnHint':'')+'" id="fileWhen">'+(fileSaid||(c.filed?'마지막 백업 '+clockNow(c.filed):'마지막 백업 없음'))+'</p>')+'<a class="more" href="#load">백업 파일 불러오기</a>')+tabbar('menu')
  fileSaid='';if($('fileNow'))$('fileNow').onclick=async()=>{const r=await sendSave(c);if(!r)return;if(r==='blocked'){$('fileWhen').textContent=BLOCKED;$('fileWhen').classList.add('warnHint');return}c.filed=Date.now();fileSaid=r==='saved'?'파일을 내려받았습니다. 다운로드 폴더에 있습니다.':'파일을 보냈습니다. 파일 앱이나 나와의 채팅에 두면 안전합니다.';if(view==='career'&&location.hash==='#save')savePage(box);else saveCareer(c)}
}
/* ---------- in ---------- */
const plainAll=(x,deep=0)=>deep<24&&(x===null||typeof x==='number'||typeof x==='boolean'||(typeof x==='string'?x.length<4e5&&!/[<>]/.test(x):Array.isArray(x)?x.every(v=>plainAll(v,deep+1)):typeof x==='object'&&Object.entries(x).every(([k,v])=>!/[<>"'&]/.test(k)&&k!=='__proto__'&&plainAll(v,deep+1))))
function readSave(text){
  let d=null;try{d=JSON.parse(text.slice(text.indexOf('{')))}catch{return null}
  const c=d?.save,whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
  if(d?.mark!==FILE_MARK||!c||typeof c!=='object'||!plainAll(c))return null
  if(!/^[\w-]{4,24}$/.test(c.id)||typeof c.name!=='string'||!c.name.trim()||c.name.length>10||!whole(c.league,0,2)||!whole(c.season,1,99)||!['event','train','ready','result','end'].includes(c.phase))return null
  const known=id=>id===US||!!clubOf(id);if(!Array.isArray(c.roster)||!c.roster.every(known)||!Array.isArray(c.days)||!c.days.flat(2).every(known))return null
  c.look=cleanLook(c.look);try{ready(c);table(c)}catch{return null}
  delete c.unsaved;return c
}
function placeSave(c){leaveTie();if(career?.id===c.id)career=null;c.at=Date.now();const ok=keep([c,...saves().filter(x=>x.id!==c.id)]);if(ok&&typeof JFCCloud!=='undefined')JFCCloud.detach(c.id);swapIn=null;loadNote=ok?c.name+' 감독의 커리어를 불러왔습니다.':'이 브라우저에서는 저장이 막혀 있어 불러올 수 없습니다.'}
async function takeSave(file){
  loadNote='';swapIn=null;const c=file.size>FILE_MAX?null:readSave(await file.text().catch(()=>''))
  if(!c){loadNote='할라피뇨 FC 매니저의 세이브 파일이 아니거나 내용이 깨졌습니다. 내보낸 .txt 파일을 그대로 골라 주세요.';return}
  const l=saves(),same=l.find(x=>x.id===c.id)
  if(same){swapIn=c;return}
  if(!c.over&&l.filter(x=>!x.over).length>=SLOTS){loadNote='저장 칸 '+SLOTS+'개가 다 찼습니다. 하나를 지운 다음 다시 불러와 주세요.';return}
  placeSave(c)
}
/* ---------- on the load page ---------- */
const swapAsk=c=>'<div class="sure"><p>이 기기에도 <b>'+esc(c.name)+'</b> 감독의 커리어가 있습니다. 파일로 바꾸면 지금 것은 사라집니다.</p><ul class="twoSaves"><li><small>이 기기</small>'+roundOfSave(c)+'</li><li><small>파일</small>'+roundOfSave(swapIn)+'</li></ul><div><button class="second" data-stay>그대로 두기</button><button class="wipe" data-swap>파일로 바꾸기</button></div></div>'
const fileCard=()=>card('다른 기기에서 이어 하기','<p class="hint">커리어 옆의 내보내기로 파일을 만들고, 새 기기나 홈 화면 앱의 이 화면에서 불러오면 됩니다.</p><button class="second full" id="takeFile">세이브 파일 불러오기</button><input type="file" id="saveFile" accept=".txt,.json,text/plain,application/json" hidden>','fileCard')
function wireFiles(box){
  box.querySelectorAll('[data-send]').forEach(b=>b.onclick=async()=>{const c=saves().find(x=>x.id===b.dataset.send);if(!c)return;const r=await sendSave(c);if(r&&view==='career'&&/^#load/.test(location.hash)){loadNote=r==='blocked'?BLOCKED:r==='saved'?'세이브 파일을 내려받았습니다.':'세이브 파일을 내보냈습니다.';loadPage(box)}})
  if($('takeFile'))$('takeFile').onclick=()=>$('saveFile').click()
  if($('saveFile'))$('saveFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;await takeSave(f);loadPage(box);box.querySelector('[data-stay],.fileNote')?.focus?.()}
  box.querySelectorAll('[data-stay]').forEach(b=>b.onclick=()=>{swapIn=null;loadPage(box)})
  box.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{placeSave(swapIn);loadPage(box)})
}
