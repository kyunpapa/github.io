/* 가로 전체화면의 빠른 지휘: team orders in one tap and a change in two, on a panel at the right edge while the match goes on beside it.
   It uses the same functions as the upright screen, so both always show the same plan. */
// What is asked for in each tab, with words short enough for one line. Everything else stays in the tactics tab.
const QUICK=[['shape','대형',['shape','style','width','tempo','free']],['def','수비',['defence','line','guard','press','tackle','foul','lead']],['att','공격',['pattern','side','finish','keeper','set']],['subs','교체',[]]]
const QUICK_NAME={defence:'방식',line:'라인',guard:'쏠림',press:'압박',foul:'반칙',lead:'앞설 때',style:'성향',width:'폭',tempo:'템포',pattern:'전개',side:'방향',keeper:'키퍼',set:'세트피스'},QUICK_WORD={'상황 보고':'상황','먼 쪽 골대':'먼 쪽','뒤로 빼기':'뒤로'}
let quickTab='',quickOrders='def',quickKey='',quickTimer=0
const quickOpen=()=>!!quickTab
function openQuick(tab){
  if(!document.documentElement.classList.contains('full'))return
  if(aiCoral||tie)desk=0;if(vs)desk=vs.side;closeYell();openMore(false);quickTab=tab;if(tab!=='subs')quickOrders=tab;quickKey='';picked=null
  $('sidePanel').hidden=false;document.documentElement.classList.add('quickOn');render()
}
function closeQuick(){
  if(!quickTab)return;const from=quickTab;quickTab='';quickKey='';$('sidePanel').hidden=true;$('quickSay').hidden=true;document.documentElement.classList.remove('quickOn');if(stage)stage.aside=0
  if(from==='subs'&&picked!==null){picked=null;render()}
}
// The choice explains itself once, over the pitch, and is gone again.
function quickSay(text){const el=$('quickSay');el.textContent=text;el.hidden=false;clearTimeout(quickTimer);quickTimer=setTimeout(()=>el.hidden=true,2600)}
const quickLeg=(p,cls='')=>'<i class="leg'+cls+'" data-leg="'+p.id+'" style="--e:'+Math.round(legs(p))+'%;--c:'+energyColor(legs(p))+'"></i>'
function quickHtml(){
  const can=editable(),plan=planNow(desk),a=teams[desk],roles=slots(desk),tabs='<div class="seg quickTabs" role="group" aria-label="빠른 지휘">'+QUICK.map(([id,t])=>'<button data-qtab="'+id+'" aria-pressed="'+(id===quickTab)+'">'+t+'</button>').join('')+'</div>'
  const head='<header>'+tabs+'<button class="round" data-qplay aria-label="'+(running?'일시정지':'계속하기')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(running?'<path d="M8 5.5v13M16 5.5v13"/>':'<path class="fill" d="M8 5.2v13.6L19 12z"/>')+'</svg></button><button class="round" data-qclose aria-label="빠른 지휘 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>'
  if(quickTab!=='subs'){
    return head+'<div class="quickRows">'+QUICK.find(q=>q[0]===quickTab)[2].map(key=>{const o=ORDERS.find(x=>x.key===key),now=orderValue(plan,o),l=o.options();return '<div class="qrow'+(l.length>4?' tall':'')+'"><b>'+(QUICK_NAME[key]||o.name)+'</b><div class="seg n'+l.length+'" role="group" aria-label="'+o.name+'">'+l.map(([v,t])=>'<button data-qorder="'+key+'" data-v="'+v+'" aria-pressed="'+same(v,now)+'"'+(can?'':' disabled')+'>'+(QUICK_WORD[t]||t)+'</button>').join('')+'</div></div>'}).join('')+'</div>'
  }
  // Show the same projected swap as the main board. The actual match lineup changes only at a stoppage.
  const mine=waiting.filter(w=>w.s===desk),tip=!mine.length&&picked===null?suggest(desk):null,need=picked!==null&&picked<5?roles[picked]:null,order=['공격','미드','수비']
  const strip=picked!==null?'<p><b>'+previewPlayer(desk,picked).name+'</b> '+(picked<5?'대신 들어갈 선수를 고르세요.':'투입할 자리를 고르세요.')+'</p>':mine.length?'<p><small>교체 대기</small><b>'+mine.map(w=>w.out.name+' → '+w.inn.name).join(', ')+'</b></p><button data-qrecall>취소</button>':tip?'<p><small>추천 교체</small><b>'+tip.out.name+' → '+tip.inn.name+'</b></p><button data-qtake>'+(k&&!resting()?'교체 예약':'바로 교체')+'</button>':'<p>나갈 선수를 먼저 고르세요.</p>'
  const man=(p,i,cls)=>{const due=i<5?queuedAt(desk,i):queuedBenchAt(desk,i),out=i>=5&&due;return '<button class="qman'+cls+(due?' due':'')+(!out&&need&&p.pos===need&&i>4?' fit':'')+'" data-qman="'+i+'" aria-pressed="'+(picked===i&&!out)+'"'+(out?' aria-disabled="true" title="교체 완료 후 다시 투입할 수 있습니다."':'')+(can&&p.card!==2&&!(i<5&&k&&sim.benched(desk,i)?.left===Infinity)?'':' disabled')+'><span><b>'+p.name+'</b>'+arrow(p)+'</span><span>'+(due?(out?'아웃 대기':'투입 대기'):posTag(i<5?roles[i]:p.pos))+keenTag(p)+'<small>'+sheetLevel(p.ca)+'</small></span>'+quickLeg(p)+'</button>'}
  return head+'<div class="quickStrip'+(picked!==null?' choosing':'')+'">'+strip+'</div><div class="quickMen"><div class="on" role="group" aria-label="포메이션">'+a.slice(0,5).map((_,i)=>man(boardPlayer(desk,i),i,'')).join('')+'</div><div class="off" role="group" aria-label="벤치">'+a.slice(5).map((_,n)=>[benchPlayer(desk,n+5),n+5]).sort(([p],[q])=>order.indexOf(p.pos)-order.indexOf(q.pos)||q.ca-p.ca).map(([p,i])=>man(p,i,'')).join('')+'</div></div>'
}
// Rebuilt only when something other than tired legs has changed, so a tap never lands on a button that has just been replaced.
function drawQuick(){
  const keys=$('quickKeys'),live=k<TOTAL&&replay===null&&(!show||half);keys.hidden=!live
  if(!quickTab)return;if(!live){closeQuick();return}
  const box=$('sidePanel'),html=quickHtml(),key=html.replace(/style="--e:[^"]*"/g,'');box.dataset.tab=quickTab
  if(key!==quickKey){const list=box.querySelector('.off')||box.querySelector('.quickRows'),y=list?.scrollTop||0,same=quickKey&&box.dataset.was===quickTab;quickKey=key;box.innerHTML=html;box.dataset.was=quickTab;const now=box.querySelector('.off')||box.querySelector('.quickRows');if(now&&same)now.scrollTop=y}
  else for(const p of teams[desk]){const el=box.querySelector('[data-leg="'+p.id+'"]');if(el){el.style.setProperty('--e',Math.round(legs(p))+'%');el.style.setProperty('--c',energyColor(legs(p)))}}
  if(stage)stage.aside=(box.offsetWidth+16)/$('field').clientWidth
}
$('sidePanel').onclick=e=>{
  // The button may be gone by the time the tap reaches the pitch underneath.
  e.stopPropagation();const b=e.target.closest('button');if(!b||b.getAttribute('aria-disabled')==='true')return;const d=b.dataset
  if(d.qtab)openQuick(d.qtab)
  else if('qclose' in d)closeQuick()
  else if('qplay' in d)toggle()
  else if(d.qorder){const o=ORDERS.find(x=>x.key===d.qorder),v=d.v!==''&&!isNaN(d.v)?+d.v:d.v,l=o.options().find(x=>same(x[0],v));setOrder(d.qorder,v,!!o.plan);quickSay(o.name+' '+l[1]+'. '+l[2])}
  else if('qtake' in d)takeAdvice()
  else if('qrecall' in d)recall()
  else if(d.qman){
    const i=+d.qman,was=picked;choose(i)
    if(was!==null&&was!==i&&picked===null)quickSay(k&&!resting()&&(was>4||i>4)?'공이 나가면 교체합니다.':was>4||i>4?'교체했습니다.':'자리를 바꿨습니다.')
  }
}
$('quickKeys').onclick=e=>{const b=e.target.closest('button');if(b)openQuick(b.dataset.quick==='subs'?'subs':quickOrders)}
// A tap on the pitch puts the panel away.
$('field').addEventListener('click',e=>{if(quickTab&&!e.target.closest('#sidePanel,#quickKeys,.hudBar,#skip'))closeQuick()})
addEventListener('keydown',e=>{if(e.key==='Escape')closeQuick()})
