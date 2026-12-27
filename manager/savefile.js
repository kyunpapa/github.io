/* A career as a file: out through the phone's share sheet or as a download, back in on another phone.
   What comes in was not necessarily written by us, so it is checked before it is ever shown. */
const FILE_MARK='jalapeno-fc-manager',FILE_MAX=3e6
let swapIn=null,loadNote=''
const roundOfSave=c=>LEAGUES[c.league]+' '+seasonName(c.season)+(c.over?', 임기 종료':c.days?', '+Math.min((c.round||0)+1,c.days.length)+'라운드':'')
const saveName=c=>('할라피뇨FC '+c.name+' '+yearOf(c.season)+'시즌 '+Math.min((c.round||0)+1,c.days?.length||1)+'라운드').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎ _-]/g,'')+'.txt'
const saveText=c=>'할라피뇨 FC 매니저 세이브 파일입니다. 게임의 불러오기 화면에서 이 파일을 고르세요.\n'+JSON.stringify({mark:FILE_MARK,v:1,at:Date.now(),save:c})
/* ---------- out ---------- */
async function sendSave(c){
  const {unsaved,...clean}=c,file=new File([saveText(clean)],saveName(c),{type:'text/plain'})
  // On a phone the share sheet can put it in Files or straight into a chat. A plain .txt is what every browser lets through.
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return 'shared'}catch(e){if(e.name==='AbortError')return ''}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);return 'saved'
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
function placeSave(c){leaveTie();if(career?.id===c.id)career=null;c.at=Date.now();const ok=keep([c,...saves().filter(x=>x.id!==c.id)]);swapIn=null;loadNote=ok?c.name+' 감독의 커리어를 불러왔습니다.':'이 브라우저에서는 저장이 막혀 있어 불러올 수 없습니다.'}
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
  box.querySelectorAll('[data-send]').forEach(b=>b.onclick=async()=>{const c=saves().find(x=>x.id===b.dataset.send);if(!c)return;const r=await sendSave(c);if(r&&view==='career'&&/^#load/.test(location.hash)){loadNote=r==='saved'?'세이브 파일을 내려받았습니다.':'세이브 파일을 내보냈습니다.';loadPage(box)}})
  if($('takeFile'))$('takeFile').onclick=()=>$('saveFile').click()
  if($('saveFile'))$('saveFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;await takeSave(f);loadPage(box);box.querySelector('[data-stay],.fileNote')?.focus?.()}
  box.querySelectorAll('[data-stay]').forEach(b=>b.onclick=()=>{swapIn=null;loadPage(box)})
  box.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{placeSave(swapIn);loadPage(box)})
}
