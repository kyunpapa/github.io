/* 선수 케미 on the page: the lines between the five on the board, the row under it, the sheet for two, the places where it is told. What it is and how it grows is in bond.js. */
let bondShown=true,bondPick=null
try{bondShown=localStorage.getItem('jfc-bonds')!=='off'}catch{}
const bondSwitch=on=>{bondShown=on;document.documentElement.dataset.bonds=on?'on':'off'};bondSwitch(bondShown)
/* ---------- which lines, and where ---------- */
// At most four. The best and the worst come first, then whoever plays near each other. With one man chosen, his own come before the rest.
function bondLines(c,pts,pick=null){
  const wide=Math.max(...pts.map(p=>p.x))-Math.min(...pts.map(p=>p.x))||1,tall=Math.max(...pts.map(p=>p.y))-Math.min(...pts.map(p=>p.y))||1,all=[]
  pts.forEach((a,i)=>pts.slice(i+1).forEach(b=>{
    if(!bondMan(a.name)||!bondMan(b.name))return;const v=bondOf(c,a.name,b.name).c,t=bondTier(v);if(!t[1])return
    const far=Math.hypot((a.x-b.x)/wide,(a.y-b.y)/tall),mine=pick===a.name||pick===b.name
    if(t[1]==='used'&&far>.95&&!mine)return
    all.push({a,b,v,t,mine,w:({best:100,off:92,good:80,used:50})[t[1]]+v/20-34*far+(mine?200:0)})}))
  return all.sort((x,y)=>y.w-x.w).slice(0,4)
}
// A gentle curve from the edge of one marker to the edge of the other, bent to whichever side has fewer men in the way.
// name: where the lettering under each marker is, and how large the board is.
function bondPath(l,pts,r,name){
  const {a,b}=l,dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,others=pts.filter(p=>p!==a&&p!==b),mid=q=>({x:(a.x+b.x)/2-dy*q,y:(a.y+b.y)/2+dx*q})
  // What it costs to bend that far: every step of the way over another man, or over a name, counts against it.
  const cost=q=>{const m=mid(q);let n=Math.abs(q)*9;for(let i=1;i<20;i++){const t=i/20,x=(1-t)**2*a.x+2*t*(1-t)*m.x+t*t*b.x,y=(1-t)**2*a.y+2*t*(1-t)*m.y+t*t*b.y
    for(const o of others)if(Math.hypot(o.x-x,o.y-y)<r+4)n+=8
    for(const o of pts)if(Math.abs(o.x-x)<name.w&&y>o.y+name.a&&y<o.y+name.z)n+=.8+4*(1-Math.abs(o.x-x)/name.w)
    if(x<4||y<4||x>name.W-4||y>name.H-4)n+=5}return n}
  const m=mid([.16,-.16,.3,-.3,.45,-.45,.62,-.62].map(q=>[cost(q),q]).sort((x,y)=>x[0]-y[0])[0][1])
  const edge=(p,to)=>{const k=Math.hypot(to.x-p.x,to.y-p.y)||1;return [p.x+(to.x-p.x)/k*r,p.y+(to.y-p.y)/k*r].map(v=>v.toFixed(1)).join(' ')}
  return len<2*r?'':'M'+edge(a,m)+'Q'+m.x.toFixed(1)+' '+m.y.toFixed(1)+' '+edge(b,m)
}
function bondDraw(c,pts,r,name,pick=null){
  return bondLines(c,pts,pick).map(l=>{const d=bondPath(l,pts,r,name),at=l.a.name+'|'+l.b.name
    return d?'<g class="bondLine is-'+l.t[1]+(pick?l.mine?' mine':' dim':'')+'" data-bond="'+at+'" data-pos="'+l.a.pos+'|'+l.b.pos+'" role="button" tabindex="0" aria-label="'+l.a.name+', '+l.b.name+', '+l.t[2]+' '+Math.round(l.v)+'. 자세히 보기"><path class="hit" d="'+d+'"/><path class="line" d="'+d+'"/></g>':''}).join('')
}
/* ---------- the board on the tactics page ---------- */
// Two of them can be on the page at once, the club's and the match's: each knows what it was drawn from.
const bondArts=new Map();let bondArtAt=0
const ART_NAMES={w:23,a:12,z:28,W:320,H:190}
function bondLayer(c,pts,r){
  if(bondPick&&!pts.some(p=>p.name===bondPick))bondPick=null
  bondArts.set(++bondArtAt,{c,pts,r});bondArts.delete(bondArtAt-8);return '<g class="bonds" data-art="'+bondArtAt+'">'+bondDraw(c,pts,r,ART_NAMES,bondPick)+'</g>'
}
// What the lines mean: always the two good ones, the others only while there is one on the board.
function bondKey(c,pts){
  const on=new Set(bondLines(c,pts).map(l=>l.t[1]))
  return BOND_TIERS.filter(t=>t[1]&&(/best|good/.test(t[1])||on.has(t[1]))).map(t=>'<i class="is-'+t[1]+'"><svg viewBox="0 0 26 8" aria-hidden="true"><path d="M1 4h24"/></svg>'+t[3]+'</i>').join('')
}
const bondRowHtml=(c,pts)=>'<b>선수 케미</b><span class="bondKey k'+new Set(bondLines(c,pts).map(l=>l.t[1]).concat('best','good')).size+'">'+bondKey(c,pts)+'</span><input type="checkbox" role="switch" data-bonds aria-label="선수 케미 선 보기"'+(bondShown?' checked':'')+'>'
function bondBar(c,men,shape){
  const f=FORMATIONS[shape],pts=SPOTS[f.name].map(([x,y],i)=>({x:y,y:x,name:men[i].name,pos:f.roles[i]})),none=!bondLines(c,pts).length
  return '<label class="switch bondRow">'+bondRowHtml(c,pts)+'</label>'+(none?'<p class="bondNone">아직 선으로 이어진 조합이 없습니다. 함께 뛰고 패스를 주고받으면 생깁니다.</p>':'')
}
/* ---------- the board beside the match ---------- */
// Only while the match stands still. On the pitch the men should be watched, not the lines.
let bondBoardAt=''
function bondBoard(){
  const board=$('board'),row=$('bondRow'),on=!!tie&&!desk&&!running&&k<TOTAL&&replay===null&&!so,old=board.querySelector('svg.bonds')
  row.hidden=!on;if(!on){old?.remove();bondBoardAt='';return}
  const c=tie.c,w=board.clientWidth,h=board.clientHeight,f=FORMATIONS[planOf(0).shape],spots=SPOTS[f.name],els=[...board.querySelectorAll('button.token')];if(!w||!h||els.length<5)return
  const pts=els.map((el,i)=>{const b=el.children[0];return {x:spots[i][0]/100*w,y:subsY(spots[i][1])/100*h-el.offsetHeight/2+b.offsetTop+b.offsetHeight/2,name:boardPlayer(0,i).name,pos:f.roles[i],r:b.offsetWidth/2,gone:!!(k&&sim.benched(0,i))}}).filter(p=>!p.gone)
  const pick=picked!==null&&picked<5?boardPlayer(0,picked).name:null,now=[w,h,pick,...pts.map(p=>p.name+Math.round(p.x)+','+Math.round(p.y))].join()
  if(old&&bondBoardAt===now)return;bondBoardAt=now;old?.remove()
  board.insertAdjacentHTML('afterbegin','<svg class="bonds" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'">'+bondDraw(c,pts,pts[0].r+2,{w:46,a:pts[0].r,z:pts[0].r+52,W:w,H:h},pick)+'</svg>')
  if(!row.firstChild)row.innerHTML='<label class="bondChip"><input type="checkbox" role="switch" data-bonds aria-label="선수 케미 선 보기"><span aria-hidden="true">케미</span></label>';row.querySelector('input').checked=bondShown
}
if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(tie&&!running)bondBoard()}).observe($('board'))
/* ---------- two of them, close up ---------- */
const BOND_SAY={two:'원투패스 타이밍 개선',run:'상호 침투 반응 향상',post:'파포스트 위치 선정 개선',feed:'침투 패스 판단과 정확도 개선',build:'빌드업 때 받아 주는 움직임 개선',cover:'한 명이 나가면 뒤를 덮는 반응 향상',gap:'수비 간격 유지 개선'}
const BOND_OFF={two:'원투패스 타이밍이 조금 어긋남',run:'침투 타이밍이 조금 어긋남',post:'파포스트 호흡이 조금 어긋남',feed:'침투 패스가 조금 어긋남',build:'받아 주러 오는 게 조금 늦음',cover:'수비 커버가 조금 늦음',gap:'수비 간격이 조금 벌어짐'}
const BOND_COACH={
  best:['얘네 둘은 눈빛만 봐도 압니다. 가끔 저도 모르는 전술을 씁니다.','둘이 따로 훈련하는 거 아닙니까?','오늘은 두 분이 같은 팀인 게 다행입니다.'],
  good:['말 안 해도 알아서 들어갑니다. 저는 할 일이 줄었습니다.','둘이 같이 넣으면 편합니다. 하체만 조금 더 하면 됩니다.','패스는 잘 주고받는데 회비는 왜 안 주고받습니까?'],
  used:['이제 서로 이름은 안 틀립니다. 여기서부터입니다.','발은 맞기 시작했습니다. 같이 더 뛰게 해 주세요.'],
  '':['아직은 서로 공 달라는 소리만 합니다.','같이 몇 경기 뛰어 봐야 압니다. 지금은 모릅니다.'],
  off:['둘이 합쳐서 한 명 몫은 해줘야 합니다.','둘 사이로 공이 자주 지나갑니다. 아무도 안 잡습니다.'],
  pub:['사석에선 그렇게 친하다던데 경기장에선 어색하네요.','술자리에선 월드클래스입니다. 공만 있으면 서먹합니다.']}
const bondFace=n=>member(n)?photo(member(n)):mercNamed(n)?mercFace(mercNamed(n)):''
function openBond(c,a,b,pos){
  const r=bondOf(c,a,b),t=bondTier(r.c),e=bondEdge(r.c),v=Math.round(r.c),name=bondName(c,a,b),[pa,pb]=pos||[bondPos(a),bondPos(b)],acts=e?bondActs(pa,pb):[],say=BOND_COACH[r.f-r.c>=25?'pub':t[1]],line=say[Math.floor(seeded(pairKey(a,b)+roundKey(c))()*say.length)],box=$('bond')
  const count=(n,u,x)=>'<li><span>'+n+'</span><b>'+x+'<small>'+u+'</small></b></li>',y=r.y?.s===c.season?r.y:{}
  box.innerHTML='<header><h2 id="bondTitle">선수 케미</h2><button class="quiet" id="bondClose">닫기</button></header><div class="bondBody"><div class="bondTwo">'+[a,b].map((n,i)=>(i?'<i aria-hidden="true">×</i>':'')+'<figure>'+bondFace(n)+'<figcaption>'+n+'</figcaption></figure>').join('')+'</div>'
    +'<p class="bondTier is-'+t[1]+'">'+t[2]+(name?'<em>'+name+'</em>':'')+'</p>'
    +'<div class="bondBar is-'+t[1]+'"><p><span>호흡</span><b>'+v+' / 100</b></p><i style="--v:'+v+'%"></i></div><div class="bondBar friend"><p><span>친분</span><b>'+Math.round(r.f)+' / 100</b></p><i style="--v:'+Math.round(r.f)+'%"></i></div>'
    +'<ul class="bondFacts">'+count('동반 출전','경기',r.n)+count('상호 패스','회',r.p)+count('합작 득점','골',r.g)+count('원투패스','회',r.o)+(r.w?count('동반 무실점','경기',r.w):'')+(r.m?count('함께 뛴 시간','분',r.m):'')+'</ul>'
    +(r.n&&(c.season>1||r.n!==y.n)?'<p class="hint">이번 시즌 '+(y.n||0)+'경기, 합작 '+(y.g||0)+'골</p>':'')
    +'<h3>활성 효과</h3>'+(acts.length?'<ul class="bondActs'+(e<0?' off':'')+'">'+acts.map(x=>'<li>'+(e<0?BOND_OFF:BOND_SAY)[x]+'</li>').join('')+'</ul><p class="hint">둘이 함께 뛰는 동안, 둘 사이에서만 적용됩니다.</p>':'<p class="hint">아직 없습니다. 호흡이 50을 넘으면 생깁니다.</p>')
    +'<div class="crew say">'+photo(member(COACH))+'<div><small>'+coachName+'</small><p>"'+line+'"</p></div></div></div>'
  $('bondClose').onclick=()=>box.close();if(!box.open)box.showModal();box.querySelector('.bondBody').scrollTop=0
}
$('bond').addEventListener('click',e=>{if(e.target===$('bond'))$('bond').close()})
const bondHome=()=>tie?.c||career
document.addEventListener('click',e=>{
  const at=e.target.closest?.('[data-bond]');if(at&&bondHome()){openBond(bondHome(),...at.dataset.bond.split('|'),at.dataset.pos?.split('|'));return}
  // A tap on a man of the drawn board: his lines come forward. Another tap lets go.
  const man=e.target.closest?.('.man2[data-who]');if(man&&bondShown){
    bondPick=bondPick===man.dataset.who?null:man.dataset.who;const svg=man.closest('svg');svg.querySelectorAll('.man2').forEach(x=>x.classList.toggle('on',!!bondPick&&x.dataset.who===bondPick))
    const g=svg.querySelector('.bonds'),x=bondArts.get(+g?.dataset.art);if(x)g.innerHTML=bondDraw(x.c,x.pts,x.r,ART_NAMES,bondPick)}
})
document.addEventListener('keydown',e=>{const at=(e.key==='Enter'||e.key===' ')&&e.target.closest?.('[data-bond]');if(at){e.preventDefault();e.stopPropagation();at.dispatchEvent(new MouseEvent('click',{bubbles:true}))}},true)
document.addEventListener('change',e=>{if(e.target.dataset?.bonds===undefined||e.target===document.documentElement)return;bondSwitch(e.target.checked);try{localStorage.setItem('jfc-bonds',bondShown?'on':'off')}catch{}})
/* ---------- told during the match, after it, and in the record room ---------- */
const BOND_CHEER=['{a} {b}, 역시 호흡이 좋습니다!','말하지 않아도 알아서 들어갑니다. {a} {b}입니다.','{a} {b}, 이 조합은 망원유수지에서 이미 검증됐습니다.','{a} {b}, 쳐다보지도 않고 줬습니다. 거기 있을 줄 알았답니다.']
let bondHeard={sim:null,n:0,x:null}
function bondAside(){
  const x=sim.linked;if(bondHeard.sim!==sim)bondHeard={sim,n:0,x:null};if(!x||x===bondHeard.x)return;bondHeard.x=x
  if(!tie||x.s||bondHeard.n>1||bondOf(tie.c,x.a,x.b).c<70||Math.random()>(x.kind==='goal'?.4:.1))return
  bondHeard.n++;log(pickOne(BOND_CHEER).replace('{a}',josa(x.a,'과','와')).replace('{b}',x.b),'aside')
}
const bondItem=(a,b,text,gist='')=>'<li><button data-bond="'+a+'|'+b+'"><span class="faces">'+bondFace(a)+bondFace(b)+'</span><span><b>'+a+', '+b+'</b>'+(gist?'<small>'+gist+'</small>':'')+'</span><strong>'+text+'</strong></button></li>'
function bondFold(c){
  const l=(c.last?.rise||[]).filter(x=>x[0].split('|').every(bondMan));if(!l.length)return ''
  const [a,b]=l[0][0].split('|');return foldRow('bond','선수 케미',a+', '+b+' 호흡 상승','<ul class="bondList">'+l.map(([q,up,v])=>{const [a,b]=q.split('|');return bondItem(a,b,Math.round(v)+'<em>+'+up+'</em>',bondTier(v)[2])}).join('')+'</ul>')
}
const BOND_BOOK=[['best','🤝','영혼의 단짝','경기 호흡 최고 조합',v=>Math.round(v)+''],['goal','⚽','환상의 콤비','합작 득점 최고 조합',v=>v+'골'],['pub','🍻','회식 전용 듀오','친분은 높은데 호흡은 낮은 조합',v=>'차이 '+Math.round(v)]]
const bondTops=(c,all)=>BOND_BOOK.map(([k,i,name,by,text])=>{const l=bondTop(c,k,all);return '<section class="cardbox oddBox"><header><i aria-hidden="true">'+i+'</i><div><h2>'+name+'</h2><small>'+by+'</small></div></header>'+(l.length?'<ul class="bondList">'+l.map(x=>bondItem(x.a,x.b,text(x.v),bondName(c,x.a,x.b)||bondTier(x.r.c)[2])).join('')+'</ul>':'<p class="under0">아직 기록이 없습니다.</p>')+'</section>'}).join('')
