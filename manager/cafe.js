/* 모두의 풋살 카페의 살림: the cover, the pictures that go with a post, ranks, notices, the stamp for coming by, and the results on the board.
   Everything is drawn here, nothing is loaded. It reads the career and writes one thing only: how often the manager had his card stamped. */
/* ---------- the pictures ---------- */
const ART={
  ball:'<circle cx="32" cy="33" r="17" fill="#f4f6f2"/><path d="m32 25 7.200 5.200-2.800 8.500h-8.800l-2.800-8.500z" fill="#27332d"/><path d="M32 25v-8.600M39.200 30.200l8-3.200M36.400 38.700l5 7M27.600 38.700l-5 7M24.800 30.200l-8-3.200" stroke="#27332d" stroke-width="2" fill="none"/><path d="M12 54h40" stroke="#ffffff40" stroke-width="2"/>',
  shoe:'<path d="M12 40c0-6 2-13 5-17l8 4c3 5 9 9 17 10 7 1 11 3 11 8H12z" fill="#ff8a5c"/><path d="M12 45h41v3a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2z" fill="#f4f6f2"/><path d="m27 29 5-4M31 33l5-4M36 36l4-4" stroke="#f4f6f2" stroke-width="2.200"/>',
  vest:'<path d="M20 14h7c1 5 9 5 10 0h7l3 9c-4 2-5 6-4 11v16H21V34c1-5 0-9-4-11z" fill="#c6f04a"/><path d="M27 14c1 7 9 7 10 0" fill="none" stroke="#33401a" stroke-width="2"/><path d="M29 30h6v3l-3.400 9H28l3.300-8.600H29z" fill="#33401a"/>',
  bowl:'<path d="M12 32h40c0 11-8 18-20 18s-20-7-20-18z" fill="#e8e4da"/><path d="M15 32c4-5 30-5 34 0z" fill="#d9763f"/><path d="M24 24c-3-4 3-5 0-9M33 23c-3-4 3-5 0-9M42 24c-3-4 3-5 0-9" fill="none" stroke="#ffffff8c" stroke-width="2.200" stroke-linecap="round"/><path d="M26 50h12v3H26z" fill="#cfcabd"/>',
  cup:'<path d="M18 20h28l-3.500 32a3 3 0 0 1-3 2.600H24.500a3 3 0 0 1-3-2.600z" fill="#f4f6f2"/><path d="M16 14h32v7H16z" fill="#5b4033"/><path d="M19.500 30h25l-1.300 12H20.800z" fill="#c98a4b"/><path d="m29 14 2-8 6 1" fill="none" stroke="#ff8a7c" stroke-width="2.400"/>',
  glove:'<path d="M21 52V37l-6-7c-2-3 2-6 4.500-3.500L23 30V16c0-4 5-4 5 0v-3c0-4 5-4 5 0v3c0-4 5-4 5 0v4c0-4 5-3.500 5 0v20c0 5-2 9-4 12z" fill="#f0bf70"/><path d="M21 46h19v6H21z" fill="#7a2130"/>',
  phone:'<rect x="20" y="10" width="24" height="44" rx="4" fill="#26312c" stroke="#e9ece8" stroke-width="2"/><rect x="24" y="17" width="11" height="6" rx="3" fill="#ffffff52"/><rect x="29" y="26" width="11" height="6" rx="3" fill="#1fd286"/><rect x="24" y="35" width="8" height="6" rx="3" fill="#ffffff52"/><text x="26" y="50" font-size="7" font-weight="700" fill="#ffd66b">1</text>',
  rain:'<path d="M12 33c2-12 11-18 20-18s18 6 20 18c-3-3-7-3-10 0-3-3-7-3-10 0-3-3-7-3-10 0-3-3-7-3-10 0z" fill="#5fa8ff"/><path d="M32 33v15c0 5 7 5 7 0" fill="none" stroke="#e9ece8" stroke-width="2.400" stroke-linecap="round"/><path d="m14 42-3 7M22 44l-3 7M48 42l-3 7" stroke="#9fc8ff" stroke-width="2" stroke-linecap="round"/>',
  board:'<rect x="10" y="14" width="44" height="36" rx="3" fill="#1d6a47" stroke="#cfa66a" stroke-width="3"/><path d="M32 16v32M32 26a6 6 0 1 1 0 12 6 6 0 0 1 0-12" fill="none" stroke="#ffffff8c" stroke-width="1.500"/><circle cx="19" cy="24" r="2.600" fill="#ffd66b"/><circle cx="19" cy="41" r="2.600" fill="#ffd66b"/><path d="M22 24c10 0 12 14 22 13m-4-4 4 4-4 4" fill="none" stroke="#ffd66b" stroke-width="2"/><path d="m44 21 4 4m0-4-4 4" stroke="#ff9c8f" stroke-width="2"/>',
  paper:'<path d="M12 15h34v35H16a4 4 0 0 1-4-4z" fill="#ece9df"/><path d="M46 24h6v22a4 4 0 0 1-6 3.500z" fill="#cfcabd"/><path d="M16 20h26v4H16z" fill="#2b332f"/><path d="M16 28h12v11H16z" fill="#2f8f61"/><path d="M31 29h11M31 34h11M31 39h11M16 44h26" stroke="#8b8f88" stroke-width="1.800"/>',
  court:'<path d="M4 46 18 27h28l14 19z" fill="#2b9360"/><path d="M4 46 18 27h28l14 19zM32 27v19M25 36.500c0-3 14-3 14 0s-14 3-14 0" fill="none" stroke="#ffffffb8" stroke-width="1.500"/><path d="M12 27V10M52 27V10" stroke="#aab5ae" stroke-width="2"/><path d="M8 8h8v5H8zM48 8h8v5h-8z" fill="#fff3c4"/>',
  mask:'<path d="M12 22c8 4 32 4 40 0 1 12-3 22-11 22-5 0-6-5-9-5s-4 5-9 5c-8 0-12-10-11-22z" fill="#8f7bd0"/><path d="M18 29c3-3 8-2 9 2-3 2-7 2-9-2zM46 29c-3-3-8-2-9 2 3 2 7 2 9-2z" fill="#1b1826"/>',
  pals:'<circle cx="23" cy="23" r="7" fill="#e2b464"/><circle cx="42" cy="25" r="6" fill="#ff9c8f"/><path d="M10 50c0-10 5-16 13-16s13 6 13 16z" fill="#1fd286"/><path d="M38 50c0-5-1-9-3-12 2-2 4-3 7-3 7 0 11 6 11 15z" fill="#5fa8ff"/><path d="M50 10v10M45 15h10" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>'}
// Which picture somebody would have taken: by what the title is about, else by the kind of post. Half of them have none.
const ARTWORDS=[[/풋살화|신발|축구화|양말/,'shoe'],[/조끼/,'vest'],[/국밥|치킨|맥주|고기|김밥|라면|회식|식당/,'bowl'],[/커피/,'cup'],[/골키퍼|키퍼|장갑|GK/,'glove'],[/단톡|투표|읽씹|채팅/,'phone'],[/비 |우산|눈이|장마|추운|추워/,'rain'],[/전술|대형|2-2|압박|숫자/,'board'],[/구장|잔디|코트/,'court'],[/풋살공|공을|공이/,'ball']],ARTKIND={분석:'board',프리뷰:'board',속보:'paper',구인:'pals',용병:'pals',후기:'court',직관:'court',목격:'court'}
const artFor=m=>(ARTWORDS.find(([k])=>k.test(m.h+' '))||[])[1]||ARTKIND[m.b]||(m.b==='익명'&&m.i%3===0?'mask':'')
const artOf=(k,cls='snap')=>'<svg class="'+cls+' t-'+k+'" viewBox="0 0 64 64" aria-hidden="true">'+ART[k]+'</svg>'
/* The cover: a court by the river after work. Floodlights, the fence, two bibs somebody forgot, and the ball. */
const cafeArt=()=>{let w='';for(const [x,h,n] of [[0,46,3],[34,62,4],[66,40,3],[104,54,4],[232,48,3],[268,66,4],[306,42,3],[346,58,4]]){w+='<path class="flat" d="M'+x+' '+(138-h)+'h'+(n*9)+'v'+h+'h-'+(n*9)+'z"/>';for(let i=0;i<n*4;i++)if((x*7+i*13)%5<2)w+='<path class="lit" d="M'+(x+3+(i%n)*8.500)+' '+(145-h+Math.floor(i/n)*10)+'h3.500v4h-3.500z"/>'}
  return '<svg class="cafeArt" viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="cfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--n1)"/><stop offset="1" stop-color="var(--n2)"/></linearGradient><pattern id="cfNet" width="9" height="9" patternUnits="userSpaceOnUse"><path d="m0 0 9 9M9 0 0 9" stroke="#fff" stroke-opacity=".2" stroke-width=".8"/></pattern></defs><path fill="url(#cfSky)" d="M0 0h400v250H0z"/>'+w
    +'<path class="turf" d="M-60 250 52 172h296l112 78z"/><path class="chalk" d="M-30 246 62 177h276l92 69M200 177v73M158 211c0-13 84-13 84 0s-84 13-84 0"/><path d="M0 120h400v54H0z" fill="url(#cfNet)"/><path class="rail" d="M0 120h400M0 174h400M52 112v62M126 112v62M200 112v62M274 112v62M348 112v62"/>'
    +'<path class="beam" d="M108 44 16 250h190zM298 44 200 250h190z"/><path class="mast" d="M108 44v130M298 44v130"/><path class="lamp" d="M94 30h28v14H94zM284 30h28v14h-28z"/><path d="M101 30v14M108 30v14M115 30v14M291 30v14M298 30v14M305 30v14M94 37h28M284 37h28" stroke="#0004" stroke-width="1"/>'
    +'<path d="M226 118h8c1 4 7 4 8 0h8l2 7-4 3v18h-20v-18l-4-3z" fill="#c6f04a"/><path d="M255 118h8c1 4 7 4 8 0h8l2 7-4 3v18h-20v-18l-4-3z" fill="#ff8a7c"/><ellipse cx="284" cy="226" rx="24" ry="5" fill="#0005"/><g transform="translate(252 175) scale(1)">'+ART.ball.replace(/<path d="M12 54h40"[^>]*>/,'')+'</g></svg>'}
const cafeSeal=()=>'<svg class="cafeSeal" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 6h40a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H34L22 62V52H12a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8z" fill="#f4f6f2"/><circle cx="32" cy="29" r="16" fill="#137a50"/><path d="m32 21.500 7 5.100-2.700 8.200h-8.600L25 26.600z" fill="#f4f6f2"/><path d="M32 21.500V13M39 26.600l7.800-2.600M36.300 34.800l4.800 6.900M27.700 34.800l-4.800 6.900M25 26.600 17.200 24" stroke="#f4f6f2" stroke-width="2.200"/></svg>'
/* ---------- the members ---------- */
const CAFE_GRADES=['새싹','벤치','교체','선발','주장'],STAMPS=[0,3,8,16,30]
const CAFE_KNOWN={풋살통신:'기자',상암동무리뉴:'전술가',망원동지단:'주장',신촌축구왕:'선발',마포구총무:'운영진',심판보실분:'운영진',왕년엔선출:'선발',은평구불주먹:'주장',마포구팩트폭격기:'선발',풋린이입니다:'새싹',첫글입니다:'새싹','3년차초보':'새싹',벤치지박령:'벤치',골키퍼아님:'벤치'}
const cafeGrade=n=>/^(익명|ㅇㅇ)$/.test(n)?'':CAFE_KNOWN[n]||CAFE_GRADES[Math.floor(seeded('cafe'+n)()*4)]
const gradeTag=g=>g?'<i class="gr g'+Math.max(-1,CAFE_GRADES.indexOf(g))+'">'+g+'</i>':''
// Views, members and who is on just now: made up, but the same every time one looks, and more as the years go by.
const cafeViews=(m,q)=>Math.round((q.u*9+q.r*5)*(1+seeded('v'+m.i+m.n)()))
const cafeCrowd=c=>{const k=(c.gc?.mem?.k||0),r=seeded('on'+c.id+k);return {all:128400+c.season*1730+k*41,on:180+Math.floor(r()*260)}}
/* 출석 도장. One per match day. It gives nothing but a better word beside the name. */
const stampKey=c=>c.season+'-'+(c.gc?.mem?.k||0)+(onWorld(c)?'w'+c.world.cur.stage:'')
const stampOf=c=>feedOf(c).stamp||{n:0,key:'',at:0},stamped=c=>stampOf(c).key===stampKey(c)
const myGrade=n=>{let g=0;STAMPS.forEach((x,i)=>{if(n>=x)g=i});return g}
function stampCard(c){if(stamped(c))return false;const d=feedOf(c),was=stampOf(c),r=seeded(c.id+stampKey(c)+'line');d.stamp={n:was.n+1,key:stampKey(c),at:20+Math.floor(r()*900)};return myGrade(was.n+1)>myGrade(was.n)}
/* ---------- the notices on top ---------- */
const CAFE_NOTES=[
  {i:'n1',b:'필독',h:'조끼는 빨아서 반납해 주세요',n:'마포구총무',x:'지난달 대여 조끼 열두 벌 중 일곱 벌이 돌아왔습니다.\n두 벌은 젖어 있었고, 한 벌은 다른 팀 조끼였습니다.\n냄새로 누군지 압니다. 자수하시면 묻지 않겠습니다.'},
  {i:'n2',b:'공지',h:'글쓰기 전에 읽어 주세요',n:'심판보실분',x:'1. 저격은 감독과 팀까지만 합니다.\n2. 구인 글의 실력은 솔직하게 적어 주세요. "중하"라고 쓰고 선출이 오면 서로 민망합니다.\n3. 노쇼는 기록에 남습니다. 마음에도 남습니다.\n4. 진 날에는 글을 쓰기 전에 물을 한 잔 드세요.'}]
/* ---------- the results board ----------
   Last round's scores, or who meets whom if nothing has been played yet. [home, away, x, y, pens] */
function cafeScores(c){
  const w=worldNow(c);if(w){const l=w.res.at(-1);return l?{t:'WFCC '+WORLD_STAGES[w.res.length-1]+' 결과',l:l.map(m=>[m.h,m.a,m.x,m.y,m.pens])}:{t:'WFCC '+WORLD_STAGES[0]+' 대진',l:w.days[0].map(x=>x.m)}}
  const n=c.results?.length||0;if(n)return {t:LEAGUES[c.league]+' '+n+'라운드 결과',l:c.results.at(-1)};return c.days?.[0]?{t:LEAGUES[c.league]+' 1라운드 대진',l:c.days[0]}:null
}
// Ours first, then the closest look at everybody else's.
const scoreStrip=c=>{const s=cafeScores(c);if(!s||!s.l?.length)return '';const l=[...s.l].sort((a,b)=>b.includes(US)-a.includes(US)),side=(id,g,o)=>'<span'+(g>o?' class="won"':'')+'>'+crest(id)+'<b>'+(id===US?'할라피뇨':clubOf(id).short)+'</b>'+(g===undefined?'':'<em>'+g+'</em>')+'</span>'
  return '<section class="scoreBoard" aria-label="'+s.t+'"><h2>'+s.t+'</h2><ul>'+l.map(m=>'<li'+(m.includes(US)?' class="ours"':'')+'>'+side(m[0],m[2],m[3])+side(m[1],m[3],m[2])+'</li>').join('')+'</ul></section>'}
