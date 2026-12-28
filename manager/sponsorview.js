/* Fame and sponsors on the page: the letters, the shirt and the fence with the names on them. */
// One banner, drawn the same way on the page and on the fence in the ground.
function bannerArt(c,W,H,s){
  const f=(z,w=800)=>c.font=w+' '+z+'px "Pretendard Title",system-ui,sans-serif';c.fillStyle=s.col;c.fillRect(0,0,W,H);c.fillStyle=s.ink;c.globalAlpha=.16;c.fillRect(0,0,W,H*.055);c.fillRect(0,H*.945,W,H*.055);c.globalAlpha=1
  c.textAlign='center';c.textBaseline='middle';let z=H*.46;do f(z);while(c.measureText(s.name).width>W*.86&&(z-=2)>20);c.fillText(s.name,W/2,H*.41);let y=H*.17;do f(y,600);while(c.measureText(s.sub).width>W*.8&&(y-=1)>12);c.globalAlpha=.85;c.fillText(s.sub,W/2,H*.76);c.globalAlpha=1
  c.fillStyle='rgba(0,0,0,.4)';for(const [x,v] of [[.018,.1],[.982,.1],[.018,.9],[.982,.9]]){c.beginPath();c.arc(W*x,H*v,H*.032,0,7);c.fill()}
}
const bannerHtml=(s,k='')=>'<div class="banner2 '+k+'" style="--bg:'+s.col+';--fg:'+s.ink+'"><b>'+s.name+'</b><span>'+s.sub+'</span></div>'
// The club shirt from the front and from behind, with whatever has been sold on it.
function shirtArt(c){
  const chest=chestName(c),back=backName(c),body='M34 18 52 8q8 9 24 9t24-9l18 10 22 26-16 17-9-7v92H37V54l-9 7L12 44z',stripes=[0,1,2,3,4].map(i=>'<path d="M'+(44+i*16)+' 6v144" stroke="#e9e6e0" stroke-width="7"/><path d="M'+(44+i*16)+' 6v144" stroke="#74263a" stroke-width="5.500"/>').join('')
  const one=(x,in2,id)=>'<g transform="translate('+x+' 6)"><clipPath id="'+id+'"><path d="'+body+'"/></clipPath><g clip-path="url(#'+id+')"><path d="M0 0h152v160H0z" fill="#1c4a40"/>'+stripes+'</g><path d="'+body+'" fill="none" stroke="#0c211c" stroke-width="2.500"/>'+in2+'</g>',ad=(t,y)=>'<text x="76" y="'+y+'" text-anchor="middle" font-size="'+Math.min(17,Math.floor(92/t.length*1.080))+'" font-weight="800" fill="#fff" stroke="#1c4a40" stroke-width="4" paint-order="stroke" stroke-linejoin="round">'+t+'</text>',gap=(y,t)=>'<rect x="38" y="'+(y-15)+'" width="76" height="21" rx="5" fill="#0c211caa" stroke="#ffffff80" stroke-dasharray="4 4"/><text x="76" y="'+y+'" text-anchor="middle" font-size="11" fill="#fff">'+t+'</text>'
  return '<svg class="shirts" viewBox="0 0 320 172" role="img" aria-label="유니폼 가슴 '+(chest||'비어 있음')+', 등판 '+(back||'비어 있음')+'">'+one(0,'<image href="crests/jalapeno.svg" x="88" y="34" width="21" height="21"/>'+(chest?ad(chest,82):gap(82,'가슴 자리')),'fs')+one(166,'<text x="76" y="96" text-anchor="middle" font-size="56" font-weight="800" fill="#fff" stroke="#1c4a40" stroke-width="6" paint-order="stroke">7</text>'+(back?ad(back,122):gap(121,'등판 자리')),'bs')+'</svg>'
}
const perText=o=>[o.cash?'연간 '+o.cash+'만 원':'',o.per?'경기당 '+o.per+'만 원':''].filter(Boolean).join(', ')
// What this shop gives apart from the money.
const gift=s=>({beef:'설과 추석에 소고기',wings:'이기면 치킨 두 마리',camera:'촬영 장비, 전술 이해도와 관중 관심 오름',oil:'우리 선수가 MOM이면 엔진오일 교체권',clinic:'다친 선수 회복이 한 라운드 빨라짐',song:'노래방 2차 반값',lunch:'원정 도시락, 체력 회복',sauna:'경기 뒤 체력 회복',insure:'다칠 때마다 보험금 6만 원',shoes:'풋살화 지원, 경기 감각 오름',coffee:'경기 날마다 커피, 사기 오름',water:'물 무제한, 체력 회복'}[s.perk]||'')
let spoke2=''
function sponsorPage(box){
  const c=career,q=sponOf(c),v=fameOf(c),on=dealsOn(c),next=SPONSORS.filter(s=>s.fame>v&&!on.some(d=>d.id===s.id)).slice(0,3),level=FAMES.findIndex(x=>x===FAMES.findLast(x=>v>=x[0])),up=FAMES[level+1],room=boardRoom(c),used=inSlot(c,'board').length
  box.innerHTML=inner('스폰서')+card('','<div class="fameTop"><div><small>우리 명성</small><b>'+fameName(v)+'</b></div><strong>'+v+'</strong></div><i class="meter wide" style="--v:'+v+'%"></i><p class="hint">'+(up?up[0]-v+'만큼 더 쌓으면 "'+up[1]+'"입니다. ':'')+'이기고, 올라가고, 입소문이 날수록 오릅니다.</p>')
    +(spoke2?'<p class="partyNews" role="status">'+esc(spoke2)+'</p>':'')
    +q.offers.map(o=>{const s=sponsorOf(o.id),w=wantOf(c,s),taken=s.slot!=='board'&&inSlot(c,s.slot)[0];return '<section class="cardbox offer">'+bannerHtml(s)+'<p class="ownerSays">"'+esc(s.say)+'"<small>'+(s.family?s.family+' 선수 장인어른':s.kind+' 사장님')+'</small></p>'+facts([pair('후원금',perText(o)||'없음'),...(gift(s)?[pair('같이 받는 것',gift(s))]:[]),pair('이름이 붙는 곳',SLOTNAME[s.slot]),pair('사장님 부탁',w.t)])+(taken?'<p class="caution">'+taken.s.name+' 자리입니다. 계약하면 '+(used<room?'광고판으로 옮깁니다.':'기존 계약이 끝납니다.')+'</p>':'')
      +(noRoom(c,s)?'<p class="caution">광고판 자리가 꽉 찼습니다.</p>':'')+'<button class="primary full" data-sign="'+s.id+'"'+(noRoom(c,s)?' disabled':'')+'>계약하기</button><div class="pair2"><button class="second" data-ask="'+s.id+'"'+(o.asked?' disabled':'')+'>조금 더 불러 본다</button><button class="second" data-no="'+s.id+'">이번엔 거절</button></div></section>'}).join('')
    +card('지금 붙어 있는 이름',shirtArt(c)+'<div class="fence2">'+(boardAds(c).map(s=>bannerHtml(s,'mini4')).join('')||'<p class="under0">펜스가 비어 있습니다. 바람은 잘 통합니다.</p>')+'</div><p class="hint">경기장 광고판 '+used+' / '+room+'. 직접 지휘하는 경기에서 유니폼과 펜스에 그대로 보입니다.</p>')
    +(on.length?card('올해 계약','<ul class="deals">'+on.map(d=>{const w=wantOf(c,d.s);return '<li><div><b>'+d.s.name+'</b><small>'+SLOTNAME[d.slot]+(q.years[d.id]>1?', '+q.years[d.id]+'년째':'')+'</small></div><p>'+[perText(d),gift(d.s)].filter(Boolean).join(', ')+'</p><div class="want'+(w.ok?' ok':'')+'"><span>'+w.t+'</span><b>'+(w.ok?'지킴':w.v+' / '+w.n)+'</b></div><i class="meter wide" style="--v:'+Math.round(w.v/w.n*100)+'%"></i></li>'}).join('')+'</ul><p class="hint">부탁을 지키면 다음 해에 더 좋은 조건으로 이어집니다. 못 지키면 시즌이 끝나고 떠날 수 있습니다.</p>'):'')
    +(q.done.length&&c.phase==='end'?card('사장님들의 결정','<ul class="deals">'+q.done.map(d=>'<li><div><b>'+sponsorOf(d.id).name+'</b><small class="'+(d.ok?'good':'')+'">'+(d.ok||sponsorOf(d.id).family?'재계약':'계약 종료')+'</small></div><p>'+esc(d.t)+'</p></li>').join('')+'</ul>'):'')
    +(next.length?card('명성을 더 쌓으면','<ul class="deals later2">'+next.map(s=>'<li><div><b>'+s.name+'</b><small>명성 '+s.fame+'</small></div><p>'+s.deal+'</p></li>').join('')+'</ul>'):'')+tabbar('menu')
  const again=t=>{spoke2=t||'';saveCareer(c);const y=pageY();sponsorPage(box);toY(spoke2?0:y);spoke2=''}
  box.querySelectorAll('[data-sign]').forEach(b=>b.onclick=()=>{const s=sponsorOf(b.dataset.sign),out=signSponsor(c,s.id);if(out)again((s.family?'도장을 찍자마자 고기 세 근이 먼저 도착했습니다.':josa(s.name,'과','와')+' 계약했습니다. '+SLOTNAME[s.slot]+'에 이름이 붙습니다.')+(out.length?' '+out.join(' '):''))})
  box.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{const x=haggle(c,b.dataset.ask);if(x)again(x.text)})
  box.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>again(refuseSponsor(c,b.dataset.no)))
}
// The result page knows what came of it today.
const sponsorNews=c=>(c.last.spon||[]).length?card('스폰서 소식','<ul class="sponNews">'+c.last.spon.map(([id,t])=>{const s=sponsorOf(id);return '<li><b style="--bg:'+(s?.col||'#444')+';--fg:'+(s?.ink||'#fff')+'">'+(s?.name||'')+'</b><p>'+esc(t)+'</p></li>'}).join('')+'</ul>','','<a class="more" href="#sponsor">스폰서</a>'):''
Object.assign(PAGES,{sponsor:sponsorPage});CAREER_PAGES.push('sponsor')
