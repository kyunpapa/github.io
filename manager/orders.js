/* Team and player instructions: what each option is called, the pitch that shows them, and the panel that the match and the career share. */
const ORDER_TABS=[['shape','대형'],['form','형태'],['def','수비'],['att','공격']]
// plan: the choice lives on the plan itself. Everything else sits in plan.orders. The values are what the engine reads.
const ORDERS=[
  {key:'shape',tab:'shape',plan:true,name:'대형',options:()=>FORMATIONS.map((x,i)=>[i,x.name,x.note])},
  {key:'style',tab:'form',plan:true,name:'팀 성향',options:()=>STYLES.map((x,i)=>[i,x[0],x[1]])},
  {key:'width',tab:'form',name:'좌우 폭',options:()=>[[-1,'좁게','붙어서 짧게 주고받습니다. 뺏겨도 금방 에워쌉니다.'],[0,'보통','대형 간격을 그대로 씁니다.'],[1,'넓게','아라가 터치라인까지 벌려 수비를 늘립니다.']]},
  {key:'tempo',tab:'form',name:'패스 템포',options:()=>[[-1,'천천히','공을 세워 두고 봅니다. 체력을 아낍니다.'],[0,'보통','상황에 맞춥니다.'],[1,'빠르게','원터치, 투터치로 돌립니다. 패스 실수가 조금 늡니다.']]},
  {key:'free',tab:'form',name:'자유도',options:()=>[[-1,'약속대로','개인기를 줄이고 주고 뛰기를 반복합니다.'],[0,'보통','반은 약속, 반은 눈치입니다.'],[1,'자유롭게','1대1과 개인기를 마음껏 시도합니다.']]},
  {key:'defence',tab:'def',plan:true,name:'수비 방식',options:()=>DEFENCES},
  {key:'line',tab:'def',name:'수비 라인',options:()=>[[-1,'깊게','자기 진영 10m 안으로 내려섭니다. 뒷공간이 없습니다.'],[0,'하프','팀 성향이 정한 높이를 지킵니다.'],[1,'전방','상대 진영에서부터 막아섭니다. 뒤가 비기 쉽습니다.']]},
  {key:'guard',tab:'def',name:'수비 쏠림',options:()=>[[0,'고루','양쪽을 똑같이 지킵니다.'],['left','왼쪽','왼쪽으로 몰려 둘이서 막습니다. 오른쪽이 빕니다.'],['mid','중앙','가운데로 좁혀 섭니다. 측면을 내줍니다.'],['right','오른쪽','오른쪽으로 몰려 둘이서 막습니다. 왼쪽이 빕니다.']]},
  {key:'press',tab:'def',name:'압박 강도',options:()=>[[-1,'기다리기','거리를 두고 길만 막습니다. 체력을 아낍니다.'],[0,'보통','기회가 보이면 붙습니다.'],[1,'바짝','받는 순간 붙습니다. 체력이 빨리 줄어듭니다.']]},
  {key:'tackle',tab:'def',name:'태클',options:()=>[[-1,'신중하게','발을 아껴서 잘 안 벗겨집니다.'],[0,'보통','확실할 때 발을 뻗습니다.'],[1,'과감하게','자주 뺏으러 갑니다. 벗겨지면 한 명이 빕니다.']]},
  {key:'foul',tab:'def',name:'전술 반칙',options:()=>[[-1,'아끼기','역습을 맞아도 손을 쓰지 않습니다. 카드와 팀 반칙이 줄어듭니다.'],[0,'상황 보고','위험하면 끊습니다. 경고를 받은 선수는 몸을 사립니다.'],[1,'과감하게','역습은 일단 끊고 봅니다. 경고와 여섯 번째 반칙을 조심해야 합니다.']]},
  {key:'lead',tab:'def',name:'이기고 있을 때',options:()=>[[0,'하던 대로','점수와 상관없이 지침을 지킵니다.'],[1,'지키기','앞서는 동안 내려서고, 천천히 돌리고, 확실할 때만 찹니다.']]},
  {key:'pattern',tab:'att',plan:true,name:'공격 전개',options:()=>PATTERNS},
  {key:'side',tab:'att',name:'공격 방향',options:()=>[[0,'고루','빈 곳을 찾아갑니다.'],['left','왼쪽','왼쪽으로 몰아갑니다.'],['mid','중앙','피보에게 자주 넣습니다.'],['right','오른쪽','오른쪽으로 몰아갑니다.']]},
  {key:'finish',tab:'att',name:'마무리',options:()=>[[-1,'확실할 때','골문 앞까지 만들어 갑니다.'],[0,'보통','보이면 찹니다.'],[1,'과감하게','슛을 아끼지 않습니다. 중거리도 찹니다.']]},
  {key:'keeper',tab:'att',name:'골키퍼 배급',options:()=>[[-1,'짧게','옆으로 굴려 뒤에서부터 만듭니다.'],[0,'상황 보고','빈 선수에게 줍니다.'],[1,'길게','하프라인을 넘겨 한 번에 던집니다.']]},
  {key:'set',tab:'att',name:'코너킥과 킥인',options:()=>[[0,'상황 보고','가까운 선수가 정합니다.'],['short','짧게','옆 선수에게 주고 다시 만듭니다.'],['far','먼 쪽 골대','반대쪽 골대로 띄워 밀어 넣습니다.'],['cut','뒤로 빼기','아크 앞으로 빼서 바로 찹니다.']]}]
const DUTIES=[
  {key:'push',name:'위치',options:[[-1,'뒤에 남기','공격 때도 뒤를 지킵니다.'],[0,'보통','대형대로 움직입니다.'],[1,'앞으로','공격 때 더 올라갑니다.']]},
  {key:'shot',name:'슛',options:[[-1,'아끼기','확실할 때만 찹니다.'],[0,'보통','보이면 찹니다.'],[1,'자주','먼 거리에서도 찹니다.']]},
  {key:'solo',name:'돌파',options:[[-1,'간결하게','받으면 바로 내줍니다.'],[0,'보통','틈이 보이면 갑니다.'],[1,'과감하게','1대1을 피하지 않습니다.']]},
  {key:'pass',name:'패스',options:[[-1,'안전하게','확실히 비어 있는 동료에게만 줍니다.'],[0,'보통','상황에 맞게 줍니다.'],[1,'찔러주기','기회가 보이면 전진 패스를 시도합니다.']]},
  {key:'press',name:'압박',options:[[-1,'기다리기','거리를 두고 길목을 막습니다.'],[0,'보통','기회가 보이면 붙습니다.'],[1,'달라붙기','상대가 공을 잡으면 적극적으로 달라붙습니다.']]},
  {key:'back',name:'수비 복귀',options:[[-1,'전방 대기','공을 빼앗겨도 앞에 남아 역습을 기다립니다.'],[0,'보통','팀이 내려설 때 함께 내려옵니다.'],[1,'즉시 복귀','공을 빼앗기면 빠르게 수비에 가담합니다.']]}]
// What kind of pivot. Not an ability of his: where he waits, when he goes and what he does with his back to goal. The words after it are what it asks of him.
const PIVOTS=[
  [0,'자동','선수에게 가장 맞는 역할로 움직입니다.',''],
  ['classic','정통','맨 앞에서 수비를 등지고 버팁니다. 동료가 뛰어들 때까지 기다렸다가 내줍니다.','몸싸움, 퍼스트 터치'],
  ['link','연계형','조금 내려와 공을 받고, 뛰는 동료에게 원터치로 내줍니다.','패스, 판단력'],
  ['run','침투형','수비 뒤로 자주 뛰고, 옆에서 공격하면 먼 쪽 골대로 먼저 갑니다.','주력, 골 결정력'],
  ['false','가짜','내려오면서 수비를 끌어냅니다. 비워 둔 앞자리로 동료가 뛰어듭니다.','위치 선정, 오프 더 볼'],
  ['free','자유형','좌우를 돌아다니며 수비가 없는 곳을 찾습니다. 빈자리는 동료가 채웁니다.','드리블, 지구력']]
const pivotOf=id=>PIVOTS.find(x=>x[0]===(id||0))||PIVOTS[0]
// The places up front in this shape, and what counts for the man in one of them: his own word first, then the place's.
const frontOf=plan=>FORMATIONS[plan.shape].roles.map((r,i)=>r==='공격'?i:-1).filter(i=>i>=0)
const pivotNow=(plan,i,name)=>name&&plan.men?.[name]?.pivot||postsOf(plan)[i]?.pivot||0
// What he will really play as when left to himself. Two of a kind up front share the work: the second does something else (`pivotAs` in the engine).
function realPivot(plan,i,names){const own=j=>plan.pattern==='rotate'?'free':names?.[j]?.engine?.fit,mine=own(i),j=frontOf(plan).find(j=>j<i);return mine&&j!==undefined&&(pivotNow(plan,j,names?.[j]?.name)||own(j))===mine?mine==='run'?'link':'run':mine}
const setPivot=(plan,i,name,v)=>giveDuty(plan,name&&plan.men?.[name]?.pivot?name:i,'pivot',v)
// Half the pitch, attacking to the right: the pivot, the man on his back, and a team-mate.
function pivotArt(id){
  const run=(d,cls='')=>{const n=d.match(/-?[\d.]+/g).map(Number),[cx,cy,x,y]=n.slice(-4),a=Math.atan2(y-cy,x-cx),h=s=>(x-Math.cos(a+s)*9).toFixed(1)+' '+(y-Math.sin(a+s)*9).toFixed(1);return '<path class="run '+cls+'" d="'+d+'M'+h(.5)+'L'+x+' '+y+'L'+h(-.5)+'"/>'}
  const man=(x,y,t,cls='')=>'<g class="man2 '+cls+'"><circle cx="'+x+'" cy="'+y+'" r="'+(t?13:9)+'"/>'+(t?'<text class="role" x="'+x+'" y="'+(y+3.8)+'">'+t+'</text>':'')+'</g>',foe=(x,y)=>'<circle class="foe" cx="'+x+'" cy="'+y+'" r="8"/>'
  const S={
    classic:foe(243,58)+run('M96 92Q150 70 202 62')+run('M96 78Q170 14 262 26','soft')+man(84,90)+man(221,60,'피보'),
    link:foe(206,60)+run('M222 58Q198 50 184 58','soft')+run('M92 92Q120 80 148 66')+run('M96 78Q170 10 256 28','soft')+man(80,90)+man(166,62,'피보'),
    run:foe(214,58)+run('M212 84Q244 96 278 74','soft')+run('M96 30Q180 22 264 60')+man(82,30)+man(196,80,'피보'),
    false:foe(222,58)+run('M236 66Q206 78 182 74','soft')+run('M120 30Q190 14 254 40','soft')+man(106,32)+man(66,86)+man(164,70,'피보')+'<circle class="roam" cx="266" cy="50" r="15"/>',
    free:foe(228,60)+run('M178 40Q206 16 240 22','soft')+run('M178 80Q206 106 240 98','soft')+man(76,60)+man(166,60,'피보')+'<circle class="roam" cx="166" cy="60" r="24"/>'}
  return '<svg viewBox="0 0 320 120" role="img" aria-label="'+pivotOf(id)[1]+' 피보의 움직임. 오른쪽으로 공격합니다"><rect class="turf" width="320" height="120" rx="12"/><g class="lines"><path d="M16 12H304V108H16M304 22A40 38 0 0 0 264 60A40 38 0 0 0 304 98M304 46h7v28h-7M16 38A22 22 0 0 1 16 82"/></g>'+S[id||'classic']+'</svg>'
}
// fit: the kind that suits the man best. note: a word on whose instruction this is.
function pivotRow({now,fit,real=fit,note='',name='피보 역할',attr,can=true}){
  const [,t,say,needs]=pivotOf(now),best=real&&pivotOf(real)
  return '<div class="order pivotRow"><p><b>'+name+'</b><span>'+(note||(now?say:'선수에게 맞는 역할로 움직입니다.'+(best?' 지금은 '+best[1]+' 피보입니다.':'')))+'</span></p>'+(now||best?'<div class="court2 half">'+pivotArt(now||real)+'</div>':'')+'<div class="chips3" role="group" aria-label="'+name+'">'+PIVOTS.map(([id,x])=>'<button '+attr+' data-v="'+(id||'')+'" aria-pressed="'+((now||0)===id)+'"'+(can?'':' disabled')+'>'+x+(fit&&id===fit?'<small>추천</small>':'')+'</button>').join('')+'</div>'+(needs?'<small class="needs">중요한 능력치: '+needs+'</small>':'')+'</div>'
}
const FUTSAL={수비:'픽소',미드:'아라',공격:'피보'}
const ordersText=o=>ORDERS.filter(x=>!x.plan&&o?.[x.key]).map(x=>x.name+' '+x.options().find(v=>same(v[0],o[x.key]))[1]).join(', ')
const orderValue=(plan,o)=>o.plan?plan[o.key]:plan.orders?.[o.key]??0
const same=(a,b)=>String(a)===String(b)

/* ---------- the pitch, attacking to the right ---------- */
function orderArt(plan,tab,names,bonds=null){
  const v=k=>orderValue(plan,ORDERS.find(o=>o.key===k)),X=x=>160+x*7.2,Y=z=>95+z*8,f=FORMATIONS[plan.shape],w=1+.2*v('width')
  const line=limit([2,14,-6,4][plan.style]+7*v('line'),-13,15),back=tab==='def'?line-8:0
  const men=SPOTS[f.name].map(([a,b],i)=>({x:tab==='def'?back+(50-b)*.27:(50-b)*.36,z:(a-50)/30*6.4*(tab==='def'?v('guard')==='mid'?.5:.8:w)+(tab==='def'?({left:-2.4,right:2.4})[v('guard')]||0:0),r:f.roles[i],i}))
  const arrow=(x1,z1,x2,z2,cls='',bend=0)=>{const mx=(X(x1)+X(x2))/2,my=(Y(z1)+Y(z2))/2+bend*8,a=Math.atan2(Y(z2)-my,X(x2)-mx),q=(d,s)=>(X(x2)-Math.cos(a+s)*d).toFixed(1)+' '+(Y(z2)-Math.sin(a+s)*d).toFixed(1);return '<path class="run '+cls+'" d="M'+X(x1).toFixed(1)+' '+Y(z1).toFixed(1)+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+X(x2).toFixed(1)+' '+Y(z2).toFixed(1)+'M'+q(9,.5)+'L'+X(x2).toFixed(1)+' '+Y(z2).toFixed(1)+'L'+q(9,-.5)+'"/>'}
  const chev=(x,z,n,cls)=>[...Array(n)].map((_,i)=>'<path class="'+cls+'" style="opacity:'+(1-i*.24)+'" d="M'+(X(x)+i*7)+' '+(Y(z)-5)+'l5 5-5 5"/>').join('')
  let under='',over=''
  if(tab==='form'){
    const r=[9,0,17][v('free')+1];if(r)under+=men.map(m=>'<circle class="roam" cx="'+X(m.x)+'" cy="'+Y(m.z)+'" r="'+(r+11)+'"/>').join('')
    men.forEach(m=>{over+=chev(m.x+2.3,m.z,v('tempo')+2,'pace')})
    if(v('width')){const zs=men.map(m=>m.z),lo=Math.min(...zs),hi=Math.max(...zs);over+=v('width')>0?arrow(-15,-1,-15,lo,'soft')+arrow(-15,1,-15,hi,'soft'):arrow(-15,-8,-15,-3,'soft')+arrow(-15,8,-15,3,'soft')}
    if(plan.style===1)under+='<rect class="hot" x="'+X(6)+'" y="15" width="'+(X(20)-X(6))+'" height="160"/>';if(plan.style===2)over+=arrow(-3,-3,9,-3.6,'')+arrow(-3,3,9,3.6,'')
  }
  if(tab==='def'){
    under+='<rect class="hot" x="'+X(-20)+'" y="15" width="'+(X(line)-X(-20))+'" height="160"/><path class="wall" d="M'+X(line)+' 18V172"/>'
    for(const z of [-5.5,0,5.5])over+=chev(line+.6,z,v('press')+2,'bite')
    if(plan.defence!=='man')under+=men.map(m=>'<ellipse class="zone" cx="'+X(m.x)+'" cy="'+Y(m.z)+'" rx="25" ry="23"/>').join('')
    if(plan.defence!=='zone')men.forEach((m,i)=>{if(plan.defence==='mix'&&i%2)return;const x=Math.min(18,m.x+4.6),z=limit(m.z*1.25,-8.6,8.6);under+='<path class="tie" d="M'+X(m.x)+' '+Y(m.z)+'L'+X(x)+' '+Y(z)+'"/><circle class="foe" cx="'+X(x)+'" cy="'+Y(z)+'" r="6"/>'})
  }
  if(tab==='att'){
    const s=v('side');if(s)under+='<rect class="lane" x="'+X(-6)+'" y="'+Y(s==='left'?-10:s==='mid'?-3.3:3.3)+'" width="'+(X(20)-X(-6))+'" height="53"/>'
    const r=[6,9,13][v('finish')+1];under+='<path class="range" d="M'+X(20)+' '+Y(-r*.86)+'A'+r*7.2+' '+r*7.4+' 0 0 0 '+X(20)+' '+Y(r*.86)+'"/>'
    over+={auto:arrow(-1,-6,6,-6.4)+arrow(-1,6,6,6.4),pivot:arrow(1,-5,11,-.8)+arrow(12.4,.8,5,5,'soft'),para:arrow(1,-7.4,14,-8.4)+arrow(-7,-4,0,-7,'soft'),rotate:arrow(-6,-4.6,2,-6.6,'',-2)+arrow(4,-6,11,-1,'',-2)+arrow(11,1.4,2,6,'',2),wing:arrow(2,6.4,14,7.6)+arrow(14.6,7.2,17,2.6,'soft'),direct:arrow(-8,2,12,-.6,'',-4)}[plan.pattern]
    const g=v('keeper');over+=g<0?arrow(-18,1,-11,5.4,'throw'):g>0?arrow(-18,0,5,3.4,'throw',5):arrow(-18,1,-6,4.4,'throw')
    const c=v('set');if(c)over+='<circle class="spotball" cx="'+X(19.6)+'" cy="'+Y(-9.7)+'" r="4"/>'+(c==='far'?arrow(19.4,-9,18,2.4,'corner',0):c==='cut'?arrow(19.2,-9.2,10.6,-1,'corner'):arrow(19,-9.4,14.4,-8.6,'corner'))
  }
  const token=m=>{const n=names?.[m.i],t=n?n.name:FUTSAL[m.r];return '<g class="man2'+(bonds&&n&&bondPick===n.name?' on':'')+'"'+(bonds&&n?' data-who="'+n.name+'"':'')+'><circle cx="'+X(m.x)+'" cy="'+Y(m.z)+'" r="11"/><text x="'+X(m.x)+'" y="'+(Y(m.z)+(n?4.6:3.8))+'"'+(n?'':' class="role"')+'>'+(n?n.no:t)+'</text>'+(n?'<text class="label" x="'+X(m.x)+'" y="'+(Y(m.z)+25)+'">'+t+'</text>':'')+'</g>'}
  return '<svg viewBox="0 0 320 190" role="img" aria-label="'+f.name+' 대형과 '+ORDER_TABS.find(t=>t[0]===tab)[1]+' 지침을 보여주는 코트. 오른쪽으로 공격합니다"><rect class="turf" width="320" height="190" rx="12"/><g class="lines"><rect x="16" y="15" width="288" height="160"/><path d="M160 15V175M16 '+Y(-7.4)+'A43 45 0 0 1 '+X(-14)+' '+Y(-1.6)+'V'+Y(1.6)+'A43 45 0 0 1 16 '+Y(7.4)+'M304 '+Y(-7.4)+'A43 45 0 0 0 '+X(14)+' '+Y(-1.6)+'V'+Y(1.6)+'A43 45 0 0 0 304 '+Y(7.4)+'M16 '+Y(-1.9)+'h-7V'+Y(1.9)+'h7M304 '+Y(-1.9)+'h7V'+Y(1.9)+'h-7"/><circle cx="160" cy="95" r="22"/></g>'+under+(bonds?bondLayer(bonds,men.map(m=>({x:X(m.x),y:Y(m.z),name:names[m.i].name,pos:m.r})),12.5,25):'')+men.map(token).join('')+'<g class="man2 keep"><circle cx="'+X(-17.8)+'" cy="95" r="9"/></g>'+over+'</svg>'
}
/* ---------- the panel ---------- */
let orderTab='shape'
// names: the five on the pitch, so each place can say who stands there. A tap on a place opens its instructions. can: whether this side may be told anything now.
function orderPanel(plan,{can=true,names=null,know=null,power=null,coach=false,bonds=null}={}){
  const row=o=>{const now=orderValue(plan,o),l=o.options();return '<div class="order"><p><b>'+o.name+'</b><span>'+(l.find(x=>same(x[0],now))||l[0])[2]+(o.key==='style'&&know?' 이해도 '+know[plan.style]+'%.':'')+'</span></p><div class="seg'+(l.length>4?' many':'')+'" role="group" aria-label="'+o.name+'">'+l.map(([v,t])=>'<button data-order="'+o.key+'" data-v="'+v+'" aria-pressed="'+same(v,now)+'"'+(can?'':' disabled')+'>'+t+'</button>').join('')+'</div></div>'}
  const own=names?.filter(p=>dutyCount(plan,p.name)).length,men=orderTab==='shape'?'<div class="order"><p><b>포지션 지침</b><span>선수를 바꿔도 그 자리에 남습니다.</span></p><div class="men">'+FORMATIONS[plan.shape].roles.map((at,i)=>{const p=names?.[i],n=p?dutyCount(plan,p.name):0;return '<button data-post="'+i+'"'+(can?'':' disabled')+'><b>'+(p?p.name:postName(plan.shape,i))+posTag(at)+'</b><small>'+(p?postName(plan.shape,i)+(p.pos!==at?' (원래 '+p.pos+')':'')+'. ':'')+(dutyText(plan,i,2)||(n?'':'지침 없음'))+(n?'<em>개인 지침 '+n+'개</em>':'')+'</small></button>'}).join('')+'</div>'+(own&&can?'<button class="second full" data-seat>개인 지침을 모두 자리로 옮기기</button>':'')+'</div>':''
  const front=orderTab==='att'?frontOf(plan):[],pivots=orderTab!=='att'?'':front.length?front.map(i=>{const p=names?.[i];return pivotRow({now:pivotNow(plan,i,p?.name),fit:p?.engine?.fit,real:realPivot(plan,i,names),name:front.length>1?(p?p.name:postName(plan.shape,i))+' 역할':'피보 역할'+(p?', '+p.name:''),attr:'data-pivot="'+i+'"',can})}).join(''):'<div class="order"><p><b>피보 역할</b><span>이 대형에는 고정 피보가 없습니다. 셋이 돌아가며 앞으로 나갑니다.</span></p></div>'
  const keeper=power&&orderTab==='att'?'<div class="order"><p><b>골키퍼</b><span>'+(power.on?'골키퍼까지 여섯 명이 공격합니다. 뺏기면 골대가 비어 있습니다.':'지고 있을 때 골키퍼를 올려 여섯 명으로 공격할 수 있습니다.')+'</span></p><div class="seg" role="group" aria-label="골키퍼">'+[[0,'골문 지키기'],[1,'파워플레이']].map(([x,t])=>'<button data-power="'+x+'" aria-pressed="'+(power.on===!!x)+'"'+(can&&power.live?'':' disabled')+'>'+t+'</button>').join('')+'</div></div>':''
  return '<div class="seg orderTabs" role="group" aria-label="지침 종류">'+ORDER_TABS.map(([id,t])=>'<button data-otab="'+id+'" aria-pressed="'+(id===orderTab)+'">'+t+'</button>').join('')+'</div><div class="court2">'+orderArt(plan,orderTab,orderTab==='shape'?names:null,orderTab==='shape'?bonds:null)+'</div>'+(bonds&&orderTab==='shape'?bondBar(bonds,names,plan.shape):'')
    +(coach?'<button class="second full" data-advise>'+coachName+' 추천 지침 받기</button>':'')+ORDERS.filter(o=>o.tab===orderTab).map(o=>row(o)+(o.key==='pattern'?pivots:'')).join('')+men+keeper
}
// Any change to a plan goes through here: set(key, value, onPlan).
function wireOrders(box,{set,draw,post,seat,power,advise,pivot}){
  box.onclick=e=>{
    const b=e.target.closest('button');if(!b||!box.contains(b))return
    const {otab,order,v}=b.dataset,again=q=>box.querySelector(q)?.focus({preventScroll:true})
    if(otab){orderTab=otab;draw();again('[data-otab="'+otab+'"]')}
    else if(order){const o=ORDERS.find(x=>x.key===order);set(order,v!==''&&!isNaN(v)?+v:v,!!o.plan);again('[data-order="'+order+'"][data-v="'+v+'"]')}
    else if(b.dataset.pivot){pivot?.(+b.dataset.pivot,v||0);again('[data-pivot="'+b.dataset.pivot+'"][data-v="'+v+'"]')}
    else if(b.dataset.post)post(+b.dataset.post)
    else if('seat' in b.dataset)seat()
    else if('power' in b.dataset)power?.(b.dataset.power==='1')
    else if('advise' in b.dataset)advise?.()
  }
}
/* ---------- one place, one player ---------- */
// A place keeps its instructions whoever stands there (plan.posts, by formation); a player takes his own along wherever he plays (plan.men). Where both speak, his own count.
// In everything below, who is either the number of a place or the name of a player.
const postsOf=plan=>plan.posts?.[plan.shape]||{},dutyOf=(plan,who)=>typeof who==='number'?postsOf(plan)[who]:plan.men?.[who]
function setDuty(plan,who,d){
  const empty=!d||!Object.keys(d).length
  if(typeof who==='number'){const l={...postsOf(plan),[who]:d};if(empty)delete l[who];plan.posts={...plan.posts,[plan.shape]:l}}
  else{plan.men={...plan.men,[who]:d};if(empty)delete plan.men[who]}
}
function postName(shape,i){
  const f=FORMATIONS[shape],at=SPOTS[f.name],l=[0,1,2,3,4].filter(j=>f.roles[j]===f.roles[i]).sort((a,b)=>at[a][0]-at[b][0])
  return (l.length>1?(l.length>2?['왼쪽 ','가운데 ','오른쪽 ']:['왼쪽 ','오른쪽 '])[l.indexOf(i)]:'')+f.roles[i]
}
// A formation used for the first time takes over what was said to the places most like its own: the same role, the nearest spot.
function reshape(plan,shape){
  const old=plan.posts?.[plan.shape],from=plan.shape;plan.shape=shape
  if(!old||shape===from||plan.posts[shape])return
  const a=FORMATIONS[from],b=FORMATIONS[shape],A=SPOTS[a.name],B=SPOTS[b.name],l={},pairs=[]
  for(const i in old)b.roles.forEach((r,j)=>{if(r===a.roles[i])pairs.push([Math.hypot(A[i][0]-B[j][0],A[i][1]-B[j][1]),i,j])})
  const used={};for(const [,i,j] of pairs.sort((x,y)=>x[0]-y[0]))if(!used[i]&&!l[j]){used[i]=1;l[j]={...old[i]}}
  plan.posts={...plan.posts,[shape]:l}
}
// What each man has to keep in mind now. team: the squad list, the five on the pitch first.
function handDuties(plan,team){team.forEach((p,i)=>{const d={...(i<5?postsOf(plan)[i]:null),...plan.men?.[p.name]};p.duty=Object.keys(d).length?d:undefined})}
// His own instructions stay behind for whoever plays there next.
function seatDuty(plan,name,i){const d=plan.men?.[name];if(!d)return;setDuty(plan,i,{...postsOf(plan)[i],...d});setDuty(plan,name,null)}
// Who marks whom only holds for one evening.
function dropMarks(plan){
  const l=d=>Object.fromEntries(Object.entries(d||{}).map(([k,v])=>{const {man,...rest}=v;return [k,rest]}).filter(x=>Object.keys(x[1]).length))
  plan.men=l(plan.men);plan.posts=Object.fromEntries(Object.entries(plan.posts||{}).map(([k,v])=>[k,l(v)]))
}
// most: how many are named before the rest is only counted.
function dutyText(plan,who,most=9){const d=dutyOf(plan,who);if(!d)return '';const l=[d.pivot?pivotOf(d.pivot)[1]+' 피보':'',...DUTIES.map(o=>d[o.key]?o.name+' '+o.options.find(x=>x[0]===d[o.key])[1]:''),d.man?d.man+' 전담':''].filter(Boolean);return l.slice(0,most).join(', ')+(l.length>most?' 외 '+(l.length-most)+'개':'')}
const dutyCount=(plan,who)=>Object.values(dutyOf(plan,who)||{}).filter(Boolean).length
const giveDuty=(plan,who,key,v)=>{const d={...dutyOf(plan,who),[key]:v};if(!v)delete d[key];setDuty(plan,who,d)}
// other: the player who stands in that place, or the place the player stands in, as they may have something to say as well.
// SIDE: the instruction to the whole side that speaks about the same thing. Where the two pull apart, his own is the one that counts (`asked` in the engine), and the sheet says so.
const SIDE={shot:'finish',solo:'free',press:'press'}
const overSide=(plan,o,now)=>{const t=now&&ORDERS.find(x=>x.key===SIDE[o.key]),v=t&&plan.orders?.[t.key];return v&&v*now<0?' 팀 지침 "'+t.name+' '+t.options().find(x=>x[0]===v)[1]+'"보다 먼저입니다.':''}
// Only for a man who plays up front, or a place there.
function pivotDuty(plan,who,d,o2,other){
  const post=typeof who==='number',place=post?who:other,name=post?other:who,p=typeof member==='function'&&name?member(name)||(typeof teams!=='undefined'?teams.flat().find(q=>q.name===name):null):null
  if(place!==null&&place!==undefined?FORMATIONS[plan.shape].roles[place]!=='공격':p?.pos!=='공격')return ''
  const too=o2.pivot,note=too&&post?name+' 선수는 개인 지침이 먼저입니다 ('+pivotOf(too)[1]+').':too&&!d.pivot?'포지션 지침을 따릅니다 ('+pivotOf(too)[1]+').':''
  return pivotRow({now:d.pivot||0,fit:(typeof career!=='undefined'&&career&&p&&typeof careerPlayer==='function'&&member(name)?careerPlayer(career,name):p)?.engine?.fit,note,attr:'data-do="pivot"'})
}
const dutyRows=(plan,who,foes,other=null)=>{const d=dutyOf(plan,who)||{},post=typeof who==='number',o2=other!==null&&dutyOf(plan,other)||{},word=(o,v)=>o.options.find(x=>x[0]===v)[1];return pivotDuty(plan,who,d,o2,other)+DUTIES.map(o=>{const now=d[o.key]||0,too=o2[o.key];return '<div class="order"><p><b>'+o.name+'</b><span>'+(too&&post?other+' 선수는 개인 지침이 먼저입니다 ('+word(o,too)+').':too&&!now?'포지션 지침을 따릅니다 ('+word(o,too)+').':o.options.find(x=>x[0]===now)[2]+overSide(plan,o,now))+'</span></p><div class="seg" role="group" aria-label="'+o.name+'">'+o.options.map(([v,t])=>'<button data-do="'+o.key+'" data-v="'+v+'" aria-pressed="'+(v===now)+'">'+(!v&&too&&!post?'자리대로':t)+'</button>').join('')+'</div></div>'}).join('')
  +(foes?'<div class="order"><p><b>전담 마크</b><span>'+(d.man&&foes.includes(d.man)?d.man+' 선수만 끝까지 따라다닙니다.':'한 명을 맡기면 끝까지 따라다닙니다.')+'</span></p><div class="chips3">'+['',...foes].map(n=>'<button data-do="man" data-v="'+n+'" aria-pressed="'+((foes.includes(d.man)?d.man:'')===n)+'">'+(n||'없음')+'</button>').join('')+'</div></div>':'')}
function wireDuty(box,plan,who,done){
  const clear=box.querySelector('[data-undo]');if(clear)clear.onclick=()=>{setDuty(plan(),who,null);done()}
  box.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>{const {do:key,v}=b.dataset;giveDuty(plan(),who,key,key==='man'||key==='pivot'?v:+v);done(key,v)})}
/* ---------- 이건희 코치's plan for the next opponent ---------- */
function coachOrders(c){
  const club=clubOf(rivalOf(c)),weak=scoutOf(c,club.id).weak.map(x=>x.name||x)
  return [
    weak.includes('체력')?{orders:{tempo:1,press:1},say:'체력이 약한 팀이다. 숨 쉴 틈을 안 준다.'}:weak.includes('수비')?{orders:{finish:1,set:'cut'},say:'수비가 헐겁다. 보이면 찬다.'}:{orders:{set:'far',width:1},say:'특별한 건 없다. 그럼 기본으로 이긴다. 먼 쪽 골대 비워 둘 거다. 거기다.'},
    {orders:{tempo:1,keeper:1,width:1},say:'앞에서부터 무는 팀이다. 세워 두면 물린다. 빨리, 길게 넘긴다.'},
    {orders:{width:1,line:-1,set:'cut'},say:'내려서서 기다리는 팀이다. 넓게 벌리고 뒤로 빼서 때린다. 뒷문은 잠근다.'},
    {orders:{press:1,line:1,tackle:1},say:'공을 돌리게 두면 하루 종일 돌린다. 앞에서 뺏는다.'}][club.play]
}
// What a rival is told follows how the club plays, plus a habit or two of its own.
function ordersOf(id){
  if(clubOf(id)?.way)return {...clubOf(id).way.orders}
  const r=seeded(id+'orders'),o={...[{},{press:1},{keeper:1,tempo:1},{tempo:-1,keeper:-1}][clubOf(id).play]};if(r()<.5)o.width=r()<.6?1:-1
  o.set=pickOne([0,'short','far','cut'],r);o.side=pickOne([0,0,'left','mid','right'],r);if(r()<.3)o.finish=1;if(typeof hasHabit==='function'){if(hasHabit(id,'rough')){o.tackle=1;o.press=1}else if(hasHabit(id,'fair'))o.tackle=-1}return o
}
