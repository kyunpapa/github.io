/* 모두의 풋살, the page: three ways to sort, a dense list, one post open at a time. And the single line in the office. Page code for feed.js. */
let feedTab='hot',feedAt=null,feedWas=null
const FEEDTABS=[['hot','인기글'],['new','최신글'],['us','우리 팀 언급']]
const flame='<svg class="flame" viewBox="0 0 16 16" aria-label="인기" role="img"><path d="M8.300 1c.4 2.300 3.900 3.700 3.900 7.700A4.200 4.200 0 0 1 8 13.900a4.200 4.200 0 0 1-4.200-4.200c0-1.900 1-3 1.700-4 .3 1 .8 1.500 1.300 1.700C6.500 5 7 2.700 8.300 1z"/></svg>'
const ourName=t=>esc(t).replace(/할라피뇨/g,'<em>할라피뇨</em>')
// The little N never stands on a line of its own.
const titleOf=(h,fresh)=>{const w=h.lastIndexOf(' ')+1;return fresh?ourName(h.slice(0,w))+'<span class="keep">'+ourName(h.slice(w))+'<i class="fresh" aria-label="새 글">N</i></span>':ourName(h)}
// 인기글 shows what is hot, not everything there is. A board narrows either of them down.
const FEEDBOARDS=[['전체'],['자유','자유','잡담','질문'],['분석','분석','프리뷰'],['구인','구인','용병'],['후기','후기','정보','직관','목격'],['소식','속보','루머'],['익명','익명']]
let feedBoard='전체'
const onBoard=m=>feedBoard==='전체'||FEEDBOARDS.find(b=>b[0]===feedBoard).includes(m.b,1)
const feedList=(c,tab)=>(tab==='new'?[...feedOf(c).items].reverse():tab==='us'?feedMine(c).reverse():feedHot(c).map(x=>x[0])).filter(onBoard).slice(0,tab==='hot'&&feedBoard==='전체'?15:99)
const paras=t=>'<p>'+ourName(t).replace(/\n/g,'<br>')+'</p>'
function feedRow(c,m,hot,fresh,rank){
  const q=feedLikes(c,m),on=m.i===feedAt,art=artFor(m)
  return '<li'+(on?' class="open"':'')+' data-post="'+m.i+'"><button aria-expanded="'+on+'"'+(on?' aria-controls="post'+m.i+'"':'')+'>'+(rank?'<strong class="pNo'+(rank<4?' first3':'')+'">'+rank+'</strong>':'')+'<span class="postMain"><span class="postTitle"><i class="cat k-'+m.b+'">'+m.b+'</i>'+(hot.has(m.i)&&!rank?flame:'')+titleOf(m.h,fresh)+' <b class="cnt" aria-label="댓글 '+q.r+'개">['+q.r+']</b></span><span class="postMeta"><span>'+esc(m.n)+gradeTag(cafeGrade(m.n))+'</span><span>'+feedAgo(c,m.t)+'</span><span>조회 '+cafeViews(m,q).toLocaleString('ko-KR')+'</span><span>추천 '+q.u+'</span></span></span>'+(art?artOf(art):'')+'</button>'
    +(on?'<div class="postBody" id="post'+m.i+'">'+(art?artOf(art,'photoBig'):'')+paras(m.x)+'<p class="likes"><span>추천 '+q.u+'</span></p><h3>베스트 댓글</h3><ul>'+m.c.map(([n,t,,own],i)=>'<li><b>'+esc(n)+gradeTag(cafeGrade(n))+(own?'<i>글쓴이</i>':'')+'</b><p>'+ourName(t)+'</p><small>추천 '+q.c[i]+'</small></li>').join('')+'</ul></div>':'')+'</li>'
}
const noteRow=m=>{const on=m.i===feedAt;return '<li class="note'+(on?' open':'')+'" data-post="'+m.i+'"><button aria-expanded="'+on+'"><span class="postMain"><span class="postTitle"><i class="cat k-note">'+m.b+'</i>'+m.h+'</span></span></button>'+(on?'<div class="postBody">'+paras(m.x)+'<p class="by">'+m.n+gradeTag(cafeGrade(m.n))+'</p></div>':'')+'</li>'}
// The manager's own card: name, grade, and the stamp of the day.
function cafeCard(c){
  const s=stampOf(c),g=myGrade(s.n),next=STAMPS[g+1],done=stamped(c),from=STAMPS[g]
  return '<section class="cafeMe">'+faceOf(c.look)+'<div><b>'+esc(c.name)+gradeTag(CAFE_GRADES[g])+'</b><small>'+(next?'도장 '+(next-s.n)+'개 더 찍으면 '+CAFE_GRADES[g+1]+' 등업':'최고 등급입니다. 조끼 색을 고를 수 있습니다')+'</small>'+(next?'<span class="stamps" role="img" aria-label="도장 '+s.n+'개">'+Array.from({length:Math.min(14,next-from)},(_,i)=>'<i'+(i<s.n-from?' class="on"':'')+'></i>').join('')+'</span>':'')+'</div><button id="stampMe"'+(done?' disabled':'')+'>'+(done?'<b>'+s.at+'번째</b>출석 완료':'<b>출석</b>도장 찍기')+'</button></section>'
}
function feedPage(box,at){
  const c=career,d=feedOf(c),news=feedNew(c)
  // What was new when he came in stays marked until he leaves the page.
  if(news||!feedWas||feedWas.c!==c.id||feedWas.seq!==d.seq){feedWas={c:c.id,seq:d.seq,from:feedSeen(c)};saveCareer(c)}
  if(at!==undefined&&at!==''){feedAt=+at;feedBoard='전체';feedTab=feedHot(c).slice(0,15).some(x=>x[0].i===feedAt)?'hot':'new';history.replaceState(history.state,'','#feed')}
  const has=b=>b[0]==='전체'||d.items.some(m=>b.includes(m.b,1));if(!has(FEEDBOARDS.find(b=>b[0]===feedBoard)))feedBoard='전체'
  const hot=new Set(feedHot(c).slice(0,4).map(x=>x[0].i)),l=feedList(c,feedTab),n=cafeCrowd(c),ranked=feedTab==='hot'&&feedBoard==='전체'
  box.innerHTML='<div class="topline">'+back('menu','메뉴')+'</div><header class="cafe">'+cafeArt()+'<div>'+cafeSeal()+'<h1 class="large">모두의 풋살</h1><p>전국 풋살인들의 소통 공간</p><ul><li>회원 <b>'+n.all.toLocaleString('ko-KR')+'</b></li><li class="on">접속 중 <b>'+n.on+'</b></li></ul></div></header>'
    +cafeCard(c)+scoreStrip(c)
    +'<div class="cafeTabs" role="group" aria-label="글 고르기">'+FEEDTABS.map(([k,t])=>'<button data-feed="'+k+'" aria-pressed="'+(k===feedTab)+'">'+t+'</button>').join('')+'</div><div class="boards" role="group" aria-label="게시판">'+FEEDBOARDS.filter(has).map(([b])=>'<button data-board="'+b+'" aria-pressed="'+(b===feedBoard)+'">'+b+'</button>').join('')+'</div>'
    +'<ul class="postList">'+(feedTab!=='us'&&feedBoard==='전체'?CAFE_NOTES.map(noteRow).join(''):'')+l.map((m,i)=>feedRow(c,m,hot,m.i>feedWas.from,ranked?i+1:0)).join('')+'</ul>'+(l.length?'':nobody(feedTab==='us'?'아직 할라피뇨 얘기가 없습니다. 이기면 달라집니다.':'이 게시판은 조용합니다.'))+'<p class="hint">가상의 커뮤니티입니다. 글은 게임 날짜가 지나갈 때 올라옵니다.</p>'+tabbar('menu')
  const again=(sel,y=pageY())=>{const x=box.querySelector('.boards').scrollLeft;feedPage(box);toY(y);box.querySelector('.boards').scrollLeft=x;box.querySelector(sel)?.focus({preventScroll:true})}
  box.querySelectorAll('[data-feed]').forEach(b=>b.onclick=()=>{feedTab=b.dataset.feed;feedAt=null;again('[data-feed="'+feedTab+'"]')})
  box.querySelectorAll('[data-board]').forEach(b=>b.onclick=()=>{feedBoard=b.dataset.board;feedAt=null;again('[data-board="'+feedBoard+'"]')})
  if(!stamped(c))$('stampMe').onclick=()=>{const up=stampCard(c);saveCareer(c);again('.cafeMe');box.querySelector('.cafeMe').classList.add('thump');if(up)box.querySelector('.cafeMe small').textContent='등업했습니다! 이제 '+CAFE_GRADES[myGrade(stampOf(c).n)]+' 멤버입니다'}
  box.querySelector('.postList').addEventListener('click',e=>{
    const b=e.target.closest('button'),li=b?.closest('[data-post]');if(!li)return
    // The line under the finger stays where it is, whatever closes above it.
    const i=li.dataset.post,key=/^n/.test(i)?i:+i,was=b.getBoundingClientRect().top;feedAt=feedAt===key?null:key;again('[data-post="'+i+'"]>button');const n=box.querySelector('[data-post="'+i+'"]>button');toY(pageY()+n.getBoundingClientRect().top-was)
  })
  if(at!==undefined&&at!=='')box.querySelector('[data-post="'+feedAt+'"]')?.scrollIntoView({block:'center'})
}
Object.assign(PAGES,{feed:feedPage});CAREER_PAGES.push('feed')
