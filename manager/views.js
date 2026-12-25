// Squad list and player pages.
const rating=ca=>Math.max(1,Math.min(10,Math.round((ca-40)/14)))/2
const stars=ca=>'<span class="stars" role="img" aria-label="별 5개 중 '+rating(ca)+'개" style="--n:'+rating(ca)+'"></span>'
const grade=v=>v===null?'lo':v>=15?'hi':v>=12?'up':v<=8?'lo':''
const cell=(p,key)=>{const s=shown(p,key);return '<span class="v '+(s.masked?'lo':grade(s.value))+'">'+s.text+'</span>'}
const formText=p=>p.form===null||!p.n?['–','','최근 네 경기일 출전 없음']:p.form>.045?['상승','up1','시즌 평균보다 공격포인트가 많음']:p.form<-.045?['하락','dn1','시즌 평균보다 공격포인트가 적음']:['유지','','시즌 평균과 비슷함']
let sortKey='name',sortDir=1,posFilter='전체',query='',selected=0
const COLS=[
  ['name','선수',p=>+p.no],['ca','CA',p=>p.ca],['pos','포지션',p=>p.pos],['role','추천 역할',p=>p.role],
  ...['fin','pas','dri','tck','vis','twk','sta'].map(key=>[key,NAME_OF[key],p=>p.at?.[key]??0,p=>cell(p,key)]),
  ['n','경기',p=>p.n],['g','골',p=>p.g],['a','도움',p=>p.a],['win','승률',p=>p.n?p.w/p.n:-1,p=>p.n?pct(p.w/p.n):'–'],['form','최근 폼',p=>p.form??-9,p=>{const [t,c]=formText(p);return '<span class="'+c+'">'+t+'</span>'}]]
function squadPage(){
  $('squad').innerHTML='<div class="head"><h1>선수단</h1><div class="seg" role="group" aria-label="포지션">'+['전체','공격','미드','수비'].map(x=>'<button data-pos="'+x+'" aria-pressed="'+(x===posFilter)+'">'+x+'</button>').join('')+'</div><input type="search" id="query" placeholder="이름 검색" aria-label="이름 검색"></div><div class="scroll"><table><thead></thead><tbody></tbody></table></div><p class="note">능력치는 공개 기록으로 계산한 팀 내 상대평가입니다. 11점이 팀 평균이고, 출전이 30경기보다 적으면 범위로 표시합니다. 기준일 '+RECORD_DATE+'</p>'
  $('query').value=query;$('query').oninput=e=>{query=e.target.value.trim();squadRows()}
  $('squad').querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{posFilter=b.dataset.pos;$('squad').querySelectorAll('[data-pos]').forEach(x=>x.setAttribute('aria-pressed',x===b));squadRows()})
  squadRows()
}
function squadRows(){
  const table=$('squad').querySelector('table'),get=COLS.find(c=>c[0]===sortKey)[2]
  table.tHead.innerHTML='<tr>'+COLS.map(([key,title])=>'<th'+(key==='name'?' class="name"':'')+(key===sortKey?' aria-sort="'+(sortDir<0?'descending':'ascending')+'"':'')+'><button data-sort="'+key+'">'+title+(key===sortKey?'<i class="ic '+(sortDir<0?'down':'up')+'"></i>':'')+'</button></th>').join('')+'</tr>'
  table.tHead.querySelectorAll('button').forEach(b=>b.onclick=()=>{const key=b.dataset.sort;sortDir=key===sortKey?-sortDir:['name','pos','role'].includes(key)?1:-1;sortKey=key;squadRows();table.tHead.querySelector('[data-sort="'+key+'"]').focus()})
  const list=P.filter(p=>(posFilter==='전체'||p.pos===posFilter)&&p.name.includes(query)).sort((a,b)=>!!b.n-!!a.n||sortDir*(typeof get(a)==='string'?get(a).localeCompare(get(b),'ko'):get(a)-get(b))||b.ca-a.ca)
  table.tBodies[0].innerHTML=list.map(p=>'<tr data-id="'+p.id+'">'+COLS.map(([key,,value,draw])=>key==='name'?'<td class="name"><a href="#player-'+p.id+'"><i>'+p.no+'</i>'+p.name+'</a></td>':'<td>'+(draw?draw(p):key==='ca'?(p.n?'<b>'+p.ca+'</b>'+stars(p.ca):'–'):value(p))+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+COLS.length+'">이름이 일치하는 선수가 없습니다.</td></tr>'
  table.tBodies[0].onclick=e=>{const r=e.target.closest('[data-id]');if(r&&!e.target.closest('a'))location.hash='player-'+r.dataset.id}
}
function radar(p){
  const at=p.at,avg=(...ks)=>ks.reduce((a,x)=>a+at[x],0)/ks.length
  const axes=[['득점',avg('fin','lng')],['침투',at.mov],['드리블',avg('dri','tch')],['패스',at.pas],['시야',avg('vis','dec')],['팀워크',at.twk],['수비',avg('tck','mar','pst')],['지구력',at.sta]]
  const point=(i,r)=>{const a=i*Math.PI/4-Math.PI/2;return [170+Math.cos(a)*r,150+Math.sin(a)*r]},ring=r=>axes.map((_,i)=>point(i,r).map(v=>v.toFixed(1)).join()).join(' ')
  return '<svg class="radar" viewBox="0 0 340 300" role="img" aria-label="'+axes.map(([n,v])=>n+' '+v.toFixed(0)).join(', ')+'">'+[27.5,60.5,110].map((r,i)=>'<polygon points="'+ring(r)+'" fill="'+(i===2?'var(--soft)':'none')+'" stroke="var(--line)"/>').reverse().join('')+
    '<polygon points="'+axes.map(([,v],i)=>point(i,v*5.5).map(x=>x.toFixed(1)).join()).join(' ')+'" fill="var(--red)" fill-opacity=".22" stroke="var(--redInk)" stroke-width="2.5" stroke-linejoin="round"/>'+
    axes.map(([n],i)=>{const [x,y]=point(i,130);return '<text x="'+x.toFixed(0)+'" y="'+(y+4).toFixed(0)+'" text-anchor="middle">'+n+'</text>'}).join('')+'</svg>'
}
function report(p){
  const known=ATTRIBUTES.filter(([key])=>key in p.at).map(a=>[a[1],p.at[a[0]]]).sort((a,b)=>b[1]-a[1])
  const good=known.slice(0,4)
  const list=(title,items,none)=>'<h2>'+title+'</h2><ul class="report">'+(items.length?items.map(x=>'<li>'+x[0]+' '+x[1]+'</li>').join(''):'<li>'+none+'</li>')+'</ul>'
  return list('강점',good,'')+(!p.footL&&!p.footR?'':'<p class="note" style="margin:0">왼발 '+p.footL+', 오른발 '+p.footR+' (5점 만점, 본인 입력)</p>')
}
function playerPage(id){
  selected=id
  const p=P[id],group=name=>'<div><h2>'+name+'</h2>'+ATTRIBUTES.filter(a=>a[2]===name).map(([key,title,,why])=>'<div class="attr"><span>'+title+'<small>'+(why||(p.at&&key in p.at?'직접 입력':'기록 없음, 추정 범위'))+'</small></span>'+cell(p,key)+'</div>').join('')+'</div>'
  const row=(a,b)=>'<div class="attr"><span>'+a+'</span><b>'+b+'</b></div>',[form,,formWhy]=formText(p)
  $('player').innerHTML='<div class="pager"><button class="quiet" data-go="squad"><i class="ic back"></i>선수단</button><span class="gap"></span><button class="quiet" data-go="player-'+(id+28)%29+'" aria-label="이전 선수"><i class="ic back"></i>이전</button><button class="quiet" data-go="player-'+(id+1)%29+'" aria-label="다음 선수">다음<i class="ic next"></i></button></div>'+
  '<section class="card">'+photo(p)+'<div><h1>'+p.name+'<span>'+p.no+'</span></h1>'+(nick(p)?'<p class="nick">'+nick(p)+'<small>'+nameTags[p.name].why+'</small></p>':'')+'<p>'+p.pos+', '+p.role+'</p>'+(p.n?stars(p.ca):'')+'</div>'+
  (p.n?'<dl><div><dt>현재 능력(CA)</dt><dd>'+p.ca+'<small> / 200</small></dd></div></dl>':'')+'</section>'+
  '<div class="photo"><button class="quiet" id="changePhoto">사진 바꾸기</button><button class="quiet" id="resetPhoto">기본 사진으로</button><small id="photoNote">'+photoNote(p)+'</small><input type="file" id="upload" accept="image/png,image/jpeg,image/webp" aria-label="선수 사진" hidden></div>'+
  '<form id="figureForm"><canvas id="figurePreview" width="448" height="488" aria-label="선수의 앞모습과 뒷모습"></canvas><div><h2>3D 선수 외형</h2><small>가상 외형 · '+appearance.get(p.name).style+'</small>'+
  '<label>키 <input type="number" name="heightCm" min="120" max="230" step="0.1" inputmode="decimal" placeholder="미입력"> cm</label>'+
  '<label>몸무게 <input type="number" name="weightKg" min="30" max="200" step="0.1" inputmode="decimal" placeholder="미입력"> kg</label>'+
  '<button type="button" class="quiet" id="figureReset">초기화</button><button class="primary">저장</button></div>'+
  '<small id="figureNote" role="status">이 기기의 3D 외형에만 적용됩니다. 경기 능력치는 그대로 유지됩니다.</small></form>'+
  (p.n?'<section class="cols">'+group('기술')+group('정신')+group('신체')+'</section><section class="pair"><div><h2>능력 분포</h2>'+radar(p)+'</div><div>'+report(p)+'<h2>역할 적합도</h2>'+p.roles.map(r=>'<div class="role"><span>'+r.name+'</span><b>'+r.score.toFixed(1)+'</b><i style="--w:'+r.score*5+'%"></i></div>').join('')+'</div><div><h2>2026 시즌 기록</h2><div class="rows">'+
    row('경기',p.n)+row('골',p.g)+row('도움',p.a)+row('경기당 공격포인트',((p.g+p.a)/p.n).toFixed(2))+row('승·무·패',p.w+'·'+p.d+'·'+p.l)+row('승률',pct(p.w/p.n))+row('출전 경기 평균 실점',(p.ga/p.n).toFixed(2))+row('공격포인트를 올린 날',p.scoring+'일')+row('MOM',p.mom+'회')+row('최근 폼',form)+'</div><p class="note">'+formWhy+'. 기준일 '+RECORD_DATE+'</p></div></section>'
  :'<p class="note">아직 풋살 경기 기록이 없어 능력치를 매기지 않았습니다. 첫 경기 기록이 올라오면 평가할 수 있습니다.</p>')
  $('player').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>location.hash=b.dataset.go)
  appearance.editor(p)
  $('changePhoto').onclick=()=>$('upload').click()
  $('upload').onchange=e=>savePhoto(e.target.files[0],id)
  $('resetPhoto').onclick=()=>{for(const key of photoKeys(p))try{localStorage.removeItem(key)}catch{};temporary.set(id,null);playerPage(id)}
}
/* Photos stay in this browser. */
const temporary=new Map(),photoKeys=p=>[p.name,OLD_NAMES[p.name]].filter(Boolean).map(n=>'jfc-photo-'+n)
function savedPhoto(p){
  if(temporary.has(p.id))return temporary.get(p.id)
  for(const key of photoKeys(p))try{const v=localStorage.getItem(key);if(v&&/^data:image\//.test(v))return v}catch{}
  return null
}
const photoNote=p=>savedPhoto(p)?'이 브라우저에만 저장된 사진입니다.':'AI로 만든 가상 사진입니다.'
function photo(p){
  const own=savedPhoto(p),x=[130,360,582,802,1028][p.id%5],y=[145,370,597,817,1033,1250][Math.floor(p.id/5)]
  return '<div class="face" role="img" aria-label="'+p.name+' 사진" style="background-image:url('+(own||'faces.png')+');'+(own?'background-size:cover;background-position:center':'background-size:584.18% auto;background-position:'+100*(x-98)/949+'% '+100*(y-98)/1178+'%')+'"></div>'
}
async function savePhoto(file,id){
  if(!file)return
  try{
    const image=await createImageBitmap(file),s=Math.min(image.width,image.height),c=document.createElement('canvas');c.width=c.height=320
    c.getContext('2d').drawImage(image,(image.width-s)/2,(image.height-s)/2,s,s,0,0,320,320);image.close()
    const data=c.toDataURL('image/jpeg',.86);temporary.set(id,data)
    let kept=true;try{localStorage.setItem('jfc-photo-'+P[id].name,data)}catch{kept=false}
    playerPage(id);if(!kept)$('photoNote').textContent='저장 공간이 없어 이 창을 닫으면 사라집니다.'
  }catch{$('photoNote').textContent='이 파일은 열 수 없습니다. PNG, JPG, WebP 사진을 골라 주세요.'}
}
function route(){
  const hash=location.hash.slice(1),m=hash.match(/^player[-/](\d+)$/),next=m&&P[+m[1]]?'player':hash==='squad'?'squad':'match'
  if(view==='match'&&next!=='match'&&running)pause()
  view=next;document.documentElement.dataset.view=next
  setFull(sideways.matches&&view==='match')
  for(const id of ['match','squad','player'])$(id).hidden=id!==view
  document.querySelectorAll('[data-view]').forEach(a=>a.dataset.view===(view==='match'?'match':'squad')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  if(view==='squad')squadPage();if(view==='player')playerPage(+m[1])
  scrollTo(0,0);clockAt=performance.now()
}
addEventListener('hashchange',route)
