/* 모두의 풋살, the page: three ways to sort, a dense list, one post open at a time. And the single line in the office. Page code for feed.js. */
let feedTab='hot',feedAt=null,feedWas=null
const FEEDTABS=[['hot','인기글'],['new','최신글'],['us','우리 팀 언급']]
const flame='<svg class="flame" viewBox="0 0 16 16" aria-label="인기" role="img"><path d="M8.300 1c.4 2.300 3.900 3.700 3.900 7.700A4.200 4.200 0 0 1 8 13.900a4.200 4.200 0 0 1-4.200-4.200c0-1.900 1-3 1.700-4 .3 1 .8 1.500 1.300 1.700C6.500 5 7 2.700 8.300 1z"/></svg>'
const ourName=t=>esc(t).replace(/할라피뇨/g,'<em>할라피뇨</em>')
// The little N never stands on a line of its own.
const titleOf=(h,fresh)=>{const w=h.lastIndexOf(' ')+1;return fresh?ourName(h.slice(0,w))+'<span class="keep">'+ourName(h.slice(w))+'<i class="fresh" aria-label="새 글">N</i></span>':ourName(h)}
// 인기글 shows what is hot, not everything there is.
const feedList=(c,tab)=>tab==='new'?[...feedOf(c).items].reverse():tab==='us'?feedMine(c).reverse():feedHot(c).slice(0,15).map(x=>x[0])
function feedRow(c,m,hot,fresh){
  const q=feedLikes(c,m),on=m.i===feedAt
  return '<li'+(on?' class="open"':'')+' data-post="'+m.i+'"><button aria-expanded="'+on+'"'+(on?' aria-controls="post'+m.i+'"':'')+'><p>'+(hot.has(m.i)?flame:'')+'<small>['+m.b+']</small> '+titleOf(m.h,fresh)+'</p><div><span>'+esc(m.n)+'</span><span>'+feedAgo(c,m.t)+'</span><span>추천 '+q.u+'</span><span>댓글 '+q.r+'</span></div></button>'
    +(on?'<div class="postBody" id="post'+m.i+'"><p>'+ourName(m.x).replace(/\n/g,'<br>')+'</p><h3>베스트 댓글</h3><ul>'+m.c.map(([n,t,,own],i)=>'<li><b>'+esc(n)+(own?'<i>글쓴이</i>':'')+'</b><p>'+ourName(t)+'</p><small>추천 '+q.c[i]+'</small></li>').join('')+'</ul></div>':'')+'</li>'
}
function feedPage(box,at){
  const c=career,d=feedOf(c),news=feedNew(c)
  // What was new when he came in stays marked until he leaves the page.
  if(news||!feedWas||feedWas.c!==c.id||feedWas.seq!==d.seq){feedWas={c:c.id,seq:d.seq,from:feedSeen(c)};saveCareer(c)}
  if(at!==undefined&&at!==''){feedAt=+at;feedTab=feedHot(c).slice(0,15).some(x=>x[0].i===feedAt)?'hot':'new';history.replaceState(history.state,'','#feed')}
  const hot=new Set(feedHot(c).slice(0,4).map(x=>x[0].i)),l=feedList(c,feedTab)
  box.innerHTML='<div class="topline">'+back('menu','메뉴')+'</div><h1 class="large">모두의 풋살</h1><p class="under">전국 풋살인들의 소통 공간</p>'
    +'<div class="seg wide feedTabs" role="group" aria-label="글 고르기">'+FEEDTABS.map(([k,t])=>'<button data-feed="'+k+'" aria-pressed="'+(k===feedTab)+'">'+t+'</button>').join('')+'</div>'
    +(l.length?'<ul class="postList">'+l.map(m=>feedRow(c,m,hot,m.i>feedWas.from)).join('')+'</ul>':nobody('아직 할라피뇨 얘기가 없습니다. 이기면 달라집니다.'))+'<p class="hint">가상의 커뮤니티입니다. 글은 게임 날짜가 지나갈 때 올라옵니다.</p>'+tabbar('menu')
  box.querySelectorAll('[data-feed]').forEach(b=>b.onclick=()=>{feedTab=b.dataset.feed;feedAt=null;const y=pageY();feedPage(box);toY(y);box.querySelector('[data-feed="'+feedTab+'"]').focus({preventScroll:true})})
  box.querySelector(".postList")?.addEventListener('click',e=>{
    const b=e.target.closest('button'),li=b?.closest('[data-post]');if(!li)return
    // The line under the finger stays where it is, whatever closes above it.
    const i=+li.dataset.post,was=b.getBoundingClientRect().top;feedAt=feedAt===i?null:i;feedPage(box);const n=box.querySelector('[data-post="'+i+'"]>button');toY(pageY()+n.getBoundingClientRect().top-was);n.focus({preventScroll:true})
  })
  if(at!==undefined&&at!=='')box.querySelector('[data-post="'+feedAt+'"]')?.scrollIntoView({block:'center'})
}
Object.assign(PAGES,{feed:feedPage});CAREER_PAGES.push('feed')
