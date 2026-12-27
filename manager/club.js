// Team flavour: nicknames, reading the attendance list, and the result picture.

/* ---------- nicknames ---------- */
// 시트의 '별명' 칸에 적은 별명. 여기 있으면 자동 별명 대신 씁니다. 예: '임동균':'우리 구단주'
const NICKNAMES={
}
// Teasing, but always about the record. Each title goes to the one player it fits best, top to bottom.
// [title, who can have it, how well it fits, why]
const TITLES=[
  [p=>'골 욕심 '+p.g+'인분',p=>p.g>=15,p=>p.g,p=>p.g+'골로 팀 내 최다'],
  [()=>'승률 버스 기사',p=>p.n>=10&&p.w/p.n>=.6,p=>p.w/p.n,p=>'승률 '+Math.round(100*p.w/p.n)+'%'],
  [()=>'공격수 밥그릇 뺏는 수비수',p=>p.pos==='수비'&&p.a>=8,p=>p.a,p=>'수비수인데 '+p.a+'도움'],
  [()=>'공격수 조기퇴근 담당',p=>p.pos==='수비'&&p.n>=10,p=>-p.ga/p.n,p=>'출전 경기 평균 '+(p.ga/p.n).toFixed(2)+'실점'],
  [()=>'수비는 부업',p=>p.pos==='수비'&&p.g>=6,p=>p.g,p=>'수비수인데 '+p.g+'골'],
  [()=>'하프라인 출입국 심사관',p=>p.pos==='미드'&&p.n>=10,p=>-p.ga/p.n,p=>'출전 경기 평균 '+(p.ga/p.n).toFixed(2)+'실점'],
  [()=>'본인은 안 넣는 택배 기사',p=>p.n>=10&&p.a>=4&&p.a>p.g,p=>p.a/p.n,p=>p.n+'경기 '+p.a+'도움, 골은 '+p.g],
  [()=>'가끔 와서 골만 챙기는 사람',p=>p.n<10&&p.g>=2,p=>p.g/p.n,p=>p.n+'경기만 나와서 '+p.g+'골'],
  [()=>'혼자 북 치고 장구 치고',p=>Math.min(p.g,p.a)>=5,p=>Math.min(p.g,p.a)+(p.g+p.a)/100,p=>p.g+'골 '+p.a+'도움'],
  [()=>'패스 버튼 고장',p=>p.g>=5&&p.a<=1,p=>p.g-5*p.a,p=>p.g+'골, 도움은 '+p.a],
  [()=>'수비 복귀 미정',p=>p.pos==='미드'&&p.g>=6,p=>p.g,p=>'미드인데 '+p.g+'골'],
  [p=>p.days+'일 나와서 '+p.days+'일 다 한 건',p=>p.days>=2&&p.days<=3&&p.scoring===p.days,p=>p.days,p=>'나온 '+p.days+'일 모두 공격포인트'],
  [()=>'출석만큼은 월드클래스',p=>p.days>=7,p=>p.days+p.n/100,p=>p.days+'일 출석, '+p.n+'경기'],
  [()=>'뛰는 건 1등, 넣는 건 다음에',p=>p.n>=40&&p.pos==='공격'&&p.g>0,p=>p.n,p=>p.n+'경기 '+p.g+'골'],
  [p=>p.n+'경기째 골 알레르기',p=>p.g===0&&p.a>=4,p=>p.n,p=>p.n+'경기 0골, 도움은 '+p.a],
  [()=>'골만 빼고 다 하는 공격수',p=>p.pos==='공격'&&p.g===0&&p.n>=20,p=>p.n,p=>p.n+'경기 0골'],
  [()=>'골키퍼 앞에서 양보하는 남자',p=>p.a>=5&&p.g<=2,p=>p.a,p=>p.g+'골 '+p.a+'도움'],
  [()=>'골도 도움도 딱 반만',p=>p.g===p.a&&p.g>=2,p=>p.g,p=>p.g+'골 '+p.a+'도움'],
  [()=>'수비하다 심심해서 도움',p=>p.pos==='수비'&&p.a>=5,p=>p.a,p=>'수비수인데 '+p.a+'도움'],
  [()=>'공보다 발이 먼저',p=>p.pos==='수비'&&p.n>=30,p=>p.raw.tck,()=>'태클'],
  [()=>'골문 앞 불심검문',p=>p.pos==='수비'&&p.n>=30,p=>p.raw.mar,()=>'마크'],
  [()=>'화장실까지 따라가는 마크맨',p=>p.pos==='수비',p=>p.raw.mar,()=>'마크'],
  [()=>'공 압류 집행관',p=>p.role==='볼 위닝 미드필더',p=>p.raw.tck,()=>'볼 위닝 미드필더'],
  [()=>'아직 예열 중',p=>p.n<=12,p=>-p.n,p=>'출전 '+p.n+'경기']]
// For whoever is left when the records change.
const SPARE={공격:['골대와 썸 타는 중','오프사이드 없는 게 다행','슈팅은 자신감'],미드:['공 어디 갔어 담당','중원의 교통체증','패스 받을 준비만 완료'],수비:['뒷문 비밀번호 까먹음','일단 걷어내고 생각','라인 올리면 불안한 남자']}
const nameTags=(()=>{
  const out={},left=PLAYERS.filter(p=>p.on&&p.n)
  // Nothing on the record sheet yet: the manager's word is all there is.
  PLAYERS.filter(p=>p.on&&!p.n).forEach((p,i)=>out[p.name]={text:['기록보다 빠른 소문','첫 줄을 기다리는 기록지','아직 베일에 싸인 신상'][i%3],why:'공식 풋살 기록 없음'})
  for(const [title,fits,score,why] of TITLES){
    const p=left.filter(fits).sort((a,b)=>score(b)-score(a)||b.n-a.n)[0]
    if(p){out[p.name]={text:title(p),why:why(p)};left.splice(left.indexOf(p),1)}
  }
  const used={}
  for(const p of left){const list=SPARE[p.pos],i=used[p.pos]=(used[p.pos]??-1)+1;out[p.name]={text:list[i%list.length],why:p.role}}
  for(const [name,text] of Object.entries(NICKNAMES))if(text)out[name]={text,why:'직접 지은 별명'}
  return out
})()
const nick=p=>nameTags[p.name]?.text||''

/* ---------- attendance list ---------- */
const SURNAMES='김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민류나진지엄채원천방공현함변염여추도소석선설마길연위표명기반라왕금옥육인맹제모탁국어은편용'
const FILLER=/^(이번주|오늘|내일|모레|토요일|일요일|월요일|화요일|수요일|목요일|금요일|풋살|경기|구장|장소|시간|회비|인원|정원|명단|투표|참석자|참가자|선착순|대기자?|용병|게스트|신입|공지|주차|유니폼|조끼|오전|오후|저녁|이상|이하|예정|확정|미정|감사|안녕|하세요|합니다|부탁|드려요|주장|총무|지각|늦참)/
const TEAM_WORDS=[/그린|초록|녹색|green|\bA\s*팀|팀\s*A\b|1\s*팀|팀\s*1/i,/레드|빨강|빨간|적색|red\b|\bB\s*팀|팀\s*B\b|2\s*팀|팀\s*2/i]
// Reads whatever people paste from the group chat. A name counts wherever it appears; team and absence words apply to the line, or to the lines under them.
function readRoll(text,players=PLAYERS,old=OLD_NAMES){
  const found=new Map(),unknown=[],known=players.flatMap(p=>[p.name,old[p.name]].filter(Boolean).map(n=>[n,p]))
  const given={};players.forEach(p=>(given[p.name.slice(1)]??=[]).push(p))
  let team=null,out=false
  for(const raw of text.normalize('NFC').split(/\n+/)){
    let line=raw.trim();if(!line)continue
    const colour=TEAM_WORDS.findIndex(r=>r.test(line)),absent=/불참|못\s?(감|가|나|옴)|결석|미참|안\s?(감|가요|옴)/.test(line),here=/참석|참가|출석/.test(line)&&!absent
    const hits=[]
    for(const [n,p] of known)if(line.includes(n)){hits.push(p);line=line.replace(n,' ')}
    const odd=[]
    for(let word of line.replace(/[^가-힣\s]/g,' ').split(/\s+/)){
      word=word.replace(/(님|씨|형|이형)$/,'')
      if(word.length<2||word.length>4||FILLER.test(word)||/팀$|그린|레드|초록|빨강|빨간|불참|참석|참가|출석/.test(word))continue
      if(given[word]?.length===1){hits.push(given[word][0]);continue}
      if(word.length!==3||!SURNAMES.includes(word[0]))continue
      const near=players.filter(p=>p.name.length===3&&[...p.name].filter((c,i)=>c!==word[i]).length===1)
      odd.push({text:word,guess:near.length===1?near[0]:null})
    }
    if(!hits.length&&!odd.length){
      // A heading: it holds for the lines that follow.
      if(colour>=0){team=colour;out=false}else if(absent)out=true;else if(here){out=false;team=null}
      continue
    }
    const side=colour>=0?colour:team
    if(colour>=0)team=colour
    for(const p of hits)if(out||absent)found.set(p,-1);else if(!(found.get(p)>=0))found.set(p,side)
    if(!out&&!absent)odd.forEach(o=>{if(!unknown.some(u=>u.text===o.text))unknown.push({...o,side})})
  }
  const going=[...found].filter(([,s])=>s!==-1)
  return {players:going.filter(([p])=>p.on),benched:going.filter(([p])=>!p.on).map(([p])=>p),absent:[...found].filter(([,s])=>s===-1).map(([p])=>p),unknown,hasTeams:going.some(([,s])=>s===0||s===1)}
}
// Splits players into two even sides: equal numbers, similar ability, each position shared out.
function balance(list,fixed=[[],[]],random=Math.random){
  const cost=t=>{
    const best=t.map(x=>x.map(p=>p.ca).sort((a,b)=>b-a)),mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1)
    let c=Math.abs(mean(best[0].slice(0,5))-mean(best[1].slice(0,5)))+.6*Math.abs(mean(best[0])-mean(best[1]))+40*Math.max(0,Math.abs(t[0].length-t[1].length)-1)
    for(const pos of ['공격','미드','수비'])c+=5*Math.max(0,Math.abs(t[0].filter(p=>p.pos===pos).length-t[1].filter(p=>p.pos===pos).length)-1)
    return c
  }
  let best=null,low=Infinity
  for(let round=0;round<12;round++){
    const free=list.filter(p=>!fixed.flat().includes(p)).map(p=>[random(),p]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),t=fixed.map(x=>[...x])
    for(const p of free)t[t[0].length<=t[1].length?0:1].push(p)
    let now=cost(t)
    for(let i=0;i<260;i++){
      const a=t[0][Math.floor(random()*t[0].length)],b=t[1][Math.floor(random()*t[1].length)]
      if(!a||!b||!free.includes(a)||!free.includes(b))continue
      const i0=t[0].indexOf(a),i1=t[1].indexOf(b);t[0][i0]=b;t[1][i1]=a
      const next=cost(t);if(next<=now)now=next;else{t[0][i0]=a;t[1][i1]=b}
    }
    if(now<low){low=now;best=t}
  }
  return best
}

/* ---------- result picture ---------- */
let cardFont=null
function loadCardFont(){
  return cardFont??=Promise.all([['600','SemiBold'],['800','ExtraBold']].map(([weight,file])=>new FontFace('Pretendard Card','url(pretendard-'+file+'.woff2)',{weight}).load().then(f=>document.fonts.add(f)))).catch(()=>{})
}
const loadImage=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})
// The best rating wins, with a nudge for the winning side.
function manOfMatch(teams,stats){
  const win=Math.sign(stats[0].goals-stats[1].goals)
  let best=null
  teams.forEach((t,s)=>t.forEach(p=>{if(!hasMark(p))return;const v=matchMark(p)+(win===(s?-1:1)?.25:0);if(!best||v>best.v)best={p,s,v}}))
  return best
}
const byScorer=(goals,s)=>{const m=new Map();goals.filter(g=>g.side===s).forEach(g=>m.set(g.name,[...(m.get(g.name)||[]),g.at]));return [...m]}
async function drawCard({teams,stats,goals,names,crests=['green.svg','red.svg'],wager=''}){
  await loadCardFont()
  const c=document.createElement('canvas'),W=c.width=1080,H=c.height=1350,g=c.getContext('2d'),GREEN='#17382a',RED='#6e0f1d',BONE='#f2ecdf',DIM='#f2ecdfb8'
  const font=(size,bold)=>g.font=(bold?800:600)+' '+size+'px "Pretendard Card",-apple-system,"Apple SD Gothic Neo",sans-serif'
  const text=(t,x,y,size,{bold,align='left',color=BONE,max}={})=>{font(size,bold);let s=size;while(max&&g.measureText(t).width>max&&s>18)font(--s,bold);g.fillStyle=color;g.textAlign=align;g.fillText(t,x,y)}
  g.textBaseline='alphabetic';g.fillStyle=GREEN;g.fillRect(0,0,W,H)
  text('JALAPEÑO FC FM27',64,96,34,{bold:true});const d=new Date();text(d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'.',W-64,96,30,{align:'right',color:DIM})
  g.strokeStyle='#f2ecdf40';g.lineWidth=3;g.beginPath();g.moveTo(64,132);g.lineTo(W-64,132);g.stroke()
  const crest=await Promise.all(crests.map(s=>loadImage(s).catch(()=>null)))
  crest.forEach((i,s)=>{const x=s?W-64-190:64;if(i)g.drawImage(i,x,190,190,190);text(names[s],x+95,432,34,{bold:true,align:'center',max:220})})
  text(stats[0].goals+' : '+stats[1].goals,W/2,346,190,{bold:true,align:'center',max:560})
  text(stats[0].goals===stats[1].goals?'무승부':names[stats[0].goals>stats[1].goals?0:1]+' 승리',W/2,432,34,{align:'center',color:DIM});if(wager)text(wager,W/2,478,27,{align:'center',max:620})
  // scorers
  const lists=[0,1].map(s=>byScorer(goals,s)),rows=Math.min(5,Math.max(1,lists[0].length,lists[1].length))
  const under=wager?504:484;g.beginPath();g.moveTo(64,under);g.lineTo(W-64,under);g.stroke()
  lists.forEach((l,s)=>{
    const x=s?W-64:64,align=s?'right':'left'
    if(!l.length)text('득점 없음',x,552,32,{align,color:DIM})
    l.slice(0,l.length>5?4:5).forEach(([n,at],i)=>{text(n+(at.length>1?' '+at.length+'골':''),x,552+i*84,38,{bold:true,align});text(at.slice(0,5).join(', ')+(at.length>5?' 외':''),x,588+i*84,25,{align,color:DIM,max:440})})
    if(l.length>5)text('외 '+(l.length-4)+'명',x,552+4*84,34,{align,color:DIM})
  })
  // man of the match, on the red half of the picture
  const top=1350-392;g.fillStyle=RED;g.fillRect(0,top,W,392)
  const m=manOfMatch(teams,stats)
  if(m){
    text('MOM',64,top+82,34,{bold:true});text(m.p.name,64,top+176,88,{bold:true})
    text(nick(m.p),64,top+232,40,{max:640});text(matchMark(m.p).toFixed(1),W-64,top+186,132,{bold:true,align:'right'});text('평점',W-64,top+232,30,{align:'right',color:DIM})
  }
  const share=stats[0].pos/(stats[0].pos+stats[1].pos||1),line=[['슈팅',stats[0].shots,stats[1].shots],['점유율',Math.round(share*100)+'%',Math.round(100-share*100)+'%'],['탈취',stats[0].steals,stats[1].steals]]
  g.beginPath();g.moveTo(64,top+276);g.lineTo(W-64,top+276);g.stroke()
  line.forEach(([n,a,b],i)=>{const x=64+(W-128)*(i+.5)/3;text(a+' : '+b,x,top+326,38,{bold:true,align:'center'});text(n,x,top+362,26,{align:'center',color:DIM})})
  return c
}
