/* Manners and grudges on the page: the line under the fixture, the card before and after a match, their account, the club's reviews. */
const starBar=v=>'<span class="stars5" role="img" aria-label="5점 만점에 '+v.toFixed(1)+'점"><i style="width:'+v*20+'%"></i></span>'
const grudgeKind=v=>v>=40?'bad':v>=18?'warn':v<=-15?'good':''
function foeLine(c,id){const m=mannerOf(c,id),v=grudgeV(c,id),g=grudgeOf(v)[1];return '<a class="foeLine" href="#club-'+id+'">'+(v>=40?'<b class="derby">악연 더비</b>':'')+'<span>매너 '+starBar(m)+' '+m.toFixed(1)+'</span>'+(v>=18||v<=-15?'<span class="'+grudgeKind(v)+'">'+g+'</span>':'')+'</a>'}
const crestOf=id=>'<img src="'+crestSrc(id)+'" alt="" width="40" height="40">'
function foeCard(c,when){
  const q=foeNow(c,when);if(!q||when==='pre'&&c.phase!=='ready')return '';const d=q.x.done
  return '<section class="cardbox foeCard" data-foe="'+when+'">'+(q.post?'<p class="happens">'+esc(q.t)+'</p>'+snsPost(c,q):'<div class="foeHead">'+crestOf(q.id)+'<div><small>'+(when==='pre'?'킥오프 전, 상대 팀 소식':'경기 뒤, 상대 팀 소식')+'</small><p class="happens">'+esc(q.t)+'</p></div></div>')
    +(d?'<p class="chose">'+esc(d.a)+'</p><p class="came">'+esc(d.t)+'</p>'+byChips(d.by):'<div class="nightPicks">'+q.c.map((x,i)=>'<button class="answer2" data-foepick="'+i+'">'+esc(q.w(x[0]))+'</button>').join('')+'</div>')+'</section>'
}
// Their account, the way it looks on a phone. What really happened is printed underneath.
function snsPost(c,q){
  const x=q.post,gone=q.x.gone,h=x.big.match(/^(.*?) (\d+) : (\d+) (.*)$/),us=clubOf(q.id)
  return '<figure class="sns'+(gone?' gone2':'')+'"><header>'+crestOf(q.id)+'<b>'+q.club.name.replace(/ /g,'_').toLowerCase()+'</b></header><div class="snsPic" style="--kit:'+us.kit+'">'+(h?'<div class="snsScore"><span>'+crestOf(q.id)+esc(h[1])+'</span><strong>'+h[2]+' : '+h[3]+'</strong><span>'+crestOf(US)+esc(h[4])+'</span></div>':'<strong>'+esc(x.big)+'</strong>')+(gone?'<em>삭제된 게시물입니다</em>':'')+'</div><figcaption><small>좋아요 '+x.likes+'개</small><p><b>'+q.club.short+'</b> '+esc(x.cap)+'</p>'+x.com.map(([n,t])=>'<p><b>'+n+'</b> '+esc(t)+'</p>').join('')+'</figcaption></figure><p class="factCheck">※ '+esc(x.note)+'</p>'
}
function wireFoe(box,c,draw){box.querySelectorAll('[data-foepick]').forEach(b=>b.onclick=()=>{if(foePick(c,b.closest('[data-foe]').dataset.foe,+b.dataset.foepick)){medals(c);saveCareer(c);const y=pageY();draw();toY(y)}})}
/* ---------- on the club's own page ---------- */
function mannerCard(c,id){
  const m=mannerOf(c,id),ks=habitsOfClub(id),r=seeded(id+'rev'),list=mix(ks.flatMap(k=>REVIEWS2[k]),r).slice(0,3)
  return card('매너 평점','<div class="mannerTop"><strong>'+m.toFixed(1)+'</strong><div>'+starBar(m)+'<p>'+mannerWord(m)+'</p></div></div><ul class="habits">'+ks.map(k=>'<li><b>'+CLUBHABITS[k].name+'</b><span>'+CLUBHABITS[k].effect+'</span></li>').join('')+'</ul><h3>다른 팀이 남긴 후기</h3><ul class="reviews2">'+list.map(([s,t,w])=>'<li>'+starBar(s)+'<p>'+esc(t)+'</p><small>'+w+'</small></li>').join('')+'</ul>')
}
function grudgeCard(c,id){
  const f=c.foes?.[id],v=f?.v||0,g=grudgeOf(v)
  return card('우리와의 사이','<p class="grudgeNow '+grudgeKind(v)+'">'+g[1]+'<small>'+g[2]+'</small></p><div class="grudgeBar" role="img" aria-label="'+g[1]+'"><i style="left:'+((v+60)/160*100).toFixed(1)+'%"></i></div><div class="grudgeEnds"><span>형제 구단</span><span>철천지원수</span></div>'
    +(f?.log.length?'<ul class="grudgeLog">'+f.log.slice(0,6).map(([s,day,t,k])=>'<li class="'+(k>0?'worse':'better')+'"><small>'+seasonName(s)+' '+day.replace(/ .요일$/,'')+'</small><p>'+esc(t)+'</p></li>').join('')+'</ul>':'<p class="hint">아직 기억할 만한 일이 없습니다. 크게 이기거나 지거나, 매너로 부딪치면 여기에 남습니다.</p>')+(v>=40?'<p class="hint">악연이 깊으면 우리도 상대도 더 세게 뛰고 관중이 늘어납니다. 이기면 사기가 크게 오릅니다.</p>':''))
}
