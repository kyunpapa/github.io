/* 세계 풋살 챔피언스컵: 해외 원정에서 벌어지는 일. 말과 작은 규칙만 있고 화면 코드는 없습니다.
   하나: {id, at:언제(home 출국 전, there 현지, ko 준결승부터, final 결승 전날), say:[[누구, 말]...], t:설명, c:[[선택지, 결과, 효과]...]}
     누구  K 이건희 코치, L 이동현, D 이도원, S 김선엽, a b d 원정 온 선수, 그 밖에는 이름 그대로
     효과  mood 오늘 분위기, all 전원 사기, who {a:개인 사기}, fit 체력, sharp 경기 감각, warm 결속력, know 전술 이해도, money 운영비(만 원), away 상대 사기
   한 경기에 하나만 묻습니다. 나머지 이야기는 단톡방과 게시판(worldtalk.js)에서 흘러갑니다. 어떤 답도 선수를 집에 돌려보내지 않습니다. */
const WORLD_EVENTS=[
  {id:'passport',at:'home',first:1,say:[['K','감독님 큰일 났습니다. 여권 없는 사람이 6명입니다.']],t:'',c:[
    ['긴급 발급 방법을 알아본다','구청이 문을 열기 전에 여섯 명이 줄을 섰습니다. 증명사진은 모두 눈을 감았습니다. 전원 출국합니다.',{warm:4,fit:-3}],
    ['코치에게 맡긴다','이건희 코치가 여섯 명을 직접 끌고 다녀왔습니다. 말은 없었고, 여권은 나왔습니다.',{all:.03,warm:2}],
    ['일단 참석 투표부터 한다','참석 16명, 여권 10개. 투표 결과를 본 여섯 명이 알아서 구청으로 뛰었습니다.',{mood:.1,warm:3}]]},
  {id:'leave',at:'home',say:[['임동균','브라질 며칠 가는 거예요?'],['류상우','저 연차 이틀밖에 안 남았는데.'],['이준희','무급으로 가야 되나.']],t:'',c:[
    ['회사에 보낼 공문을 써 준다','구단 직인이 없어서 회비 통장 도장을 찍었습니다. 부장님들이 의외로 응원하셨답니다.',{all:.05,warm:3}],
    ['다녀와서 같이 혼나자고 한다','같이 혼날 사람이 생기자 다들 마음이 편해졌습니다.',{mood:.12,warm:4}],
    ['우승하면 다 해결된다고 한다','아무도 믿지 않았는데 훈련 강도가 올라갔습니다.',{sharp:5,mood:.05}]]},
  {id:'dutyfree',at:'home',say:[],t:'{a} 선수가 출국 전부터 귀국 면세 한도를 물어보고 있습니다.',c:[
    ['트로피는 신고 대상인지 알아본다','세관에서 "그런 문의는 처음"이라고 했습니다. 선수단이 갑자기 진지해졌습니다.',{mood:.12,all:.03}],
    ['면세점은 한 시간만 준다','한 시간 뒤 전원 모였습니다. 이런 건 경기장에서 보고 싶었습니다.',{warm:3}]]},
  {id:'seat',at:'home',say:[],t:'비행기 좌석이 나왔습니다. 가운데 자리가 열한 개입니다. 비행은 스물여섯 시간입니다.',c:[
    ['나이순으로 복도 자리를 준다','형들이 감동했습니다. 막내들은 서로의 어깨에서 잤습니다.',{warm:5,fit:-2}],
    ['무릎 상태순으로 준다','복도 자리 신청자가 열여섯 명이었습니다. 진단은 이도원 트레이너가 했습니다.',{fit:3}],
    ['가위바위보','진 {a} 선수가 스물여섯 시간 동안 창밖을 못 봤습니다. 이긴 {b} 선수는 잠만 잤습니다.',{mood:.08,who:{a:-.05,b:.1}}]]},
  {id:'bagweight',at:'home',say:[['S','수하물이 21kg 초과입니다. 원인은 컵라면입니다.']],t:'',c:[
    ['컵라면을 사수한다','공 가방을 손에 들고 탔습니다. 컵라면은 무사합니다.',{all:.05,money:-6}],
    ['공을 사수한다','컵라면은 공항에서 전원이 나눠 먹었습니다. 출국 전부터 배가 부릅니다.',{warm:4,fit:-2}]]},
  {id:'boss',at:'home',say:[['이준희','부장님이 어디 가냐고 물어보셔서 세계대회 간다고 했습니다.'],['임동균','뭐라고 하셔?'],['이준희','재밌네, 하고 결재해 주셨습니다. 안 믿으신 것 같습니다.']],t:'',c:[
    ['그대로 두라고 한다','결재는 결재입니다. 중계 화면에 잡히면 그때 생각하기로 했습니다.',{mood:.12}],
    ['대회 공문을 보내 드린다','부장님이 회의실에서 중계를 틀겠다고 하셨답니다. 책임이 무거워졌습니다.',{sharp:4,all:.03}]]},
  {id:'jetlag',at:'there',first:2,say:[],t:'{a} 선수가 한국 시간에 맞춰 새벽 4시에 기상했습니다. 복도에서 혼자 몸을 풀고 있습니다.',c:[
    ['다 같이 일찍 일어나 산책한다','새벽의 상파울루는 조용했습니다. 전원이 한국 시간으로 움직이기로 했습니다.',{warm:4,sharp:3}],
    ['커튼을 치고 다시 재운다','{a} 선수가 세 시간을 더 잤습니다. 이번에는 아무도 못 깨웠습니다.',{fit:6}],
    ['낮에 햇볕을 쬐게 한다','이도원 트레이너의 처방입니다. 다들 광합성을 하고 왔습니다.',{fit:4,mood:.04}]]},
  {id:'luggage',at:'there',say:[],t:'{a} 선수의 풋살화가 다른 나라로 배송됐습니다. 현재 위치는 포르투갈입니다.',c:[
    ['{b} 선수의 예비 신발을 빌린다','사이즈가 5mm 작습니다. 첫 터치가 오히려 섬세해졌다고 합니다.',{who:{a:.12},warm:3}],
    ['현지 시장에서 새로 산다','형광 주황색밖에 없었습니다. {a} 선수가 멀리서도 잘 보입니다.',{money:-9,who:{a:.2}}],
    ['포르투갈 구단에 찾아 달라고 한다','스포르팅 치킨파이 직원이 정말로 찾아 줬습니다. 경기 날 아침에 도착했습니다.',{all:.03}]]},
  {id:'food',at:'there',say:[],t:'브라질까지 왔지만 선수 세 명이 한식당 위치를 검색하고 있습니다.',c:[
    ['다 같이 봉헤치루 한식당에 간다','사장님이 "망원동이요?" 하고 되물으셨습니다. 김치찌개가 계속 나왔습니다.',{fit:5,all:.05,money:-14}],
    ['슈하스코를 먹인다','고기가 끝없이 나왔고, 아무도 초록색 카드를 뒤집지 않았습니다.',{mood:.16,fit:-3,money:-18}],
    ['가져온 컵라면으로 버틴다','호텔 로비에서 라면 냄새가 났습니다. 다른 팀 선수 두 명이 다가왔습니다.',{warm:4,mood:.05}]]},
  {id:'laundry',at:'there',say:[['S','호텔 세탁비가 유니폼값보다 비쌉니다.']],t:'총무가 욕조에 물을 받기 시작했습니다.',c:[
    ['전원 세탁조에 편성한다','한 명이 빨고 한 명이 짜고 한 명이 말렸습니다. 조직력이 여기서 나왔습니다.',{warm:6,fit:-2}],
    ['세탁비를 낸다','유니폼에서 처음으로 다림질 자국이 났습니다. 김선엽 분석관이 영수증을 오래 봤습니다.',{money:-16,mood:.05}],
    ['이도원 운영진에게 물어본다','베이킹소다 비율을 알려 주고 사라졌습니다. 조끼까지 하얘졌습니다.',{warm:3,all:.03}]]},
  {id:'photo',at:'there',say:[],t:'{star}와 사진을 찍은 {a} 선수가 경기 전부터 프로필 사진을 변경했습니다.',c:[
    ['경기 끝나고 바꾸라고 한다','{a} 선수가 사진을 내렸습니다. 눈빛이 조금 억울합니다.',{sharp:4,who:{a:-.04}}],
    ['나도 한 장 찍어 달라고 한다','감독과 {star}가 나란히 섰습니다. 저쪽이 먼저 어깨동무를 했습니다.',{mood:.14}],
    ['이기고 유니폼을 받아 오라고 한다','{a} 선수의 목표가 생겼습니다.',{who:{a:.25},all:.02}]]},
  {id:'family',at:'there',say:[['{f} 선수 아내','여보, 거기까지 갔으면 우승은 하고 와.']],t:'영상 통화가 스피커폰이었습니다. 라커룸이 조용해졌습니다.',c:[
    ['전원 집에 전화하게 한다','열여섯 통의 전화 가운데 열네 통이 "언제 와"였습니다.',{all:.07,warm:2}],
    ['"들으셨죠?"라고만 한다','작전 지시가 필요 없어졌습니다.',{sharp:4,mood:.06}],
    ['우승하면 다음 원정도 보내 주시냐고 묻는다','대답은 없었고 통화가 끊겼습니다. {f} 선수가 갑자기 몸을 풉니다.',{who:{f:.25},mood:.05}]]},
  {id:'snore',at:'there',say:[],t:'방 배정이 문제입니다. {a} 선수와 같은 방을 쓴 {b} 선수가 욕실에서 잤습니다.',c:[
    ['{a} 선수에게 독방을 준다','벌인지 상인지 아무도 모릅니다. 양쪽 방 모두 잘 잤습니다.',{fit:6,money:-8}],
    ['귀마개를 단체로 산다','이도원 트레이너가 열여섯 쌍을 나눠 줬습니다. 아침 집합 방송도 아무도 못 들었습니다.',{fit:4,sharp:-2}],
    ['코 고는 사람끼리 묶는다','한 방에서 화음이 났습니다. 나머지 열네 명이 푹 잤습니다.',{fit:5,mood:.05}]]},
  {id:'press',at:'there',say:[['현지 기자','선수들의 본업이 모두 따로 있다는 게 사실입니까?']],t:'기자가 {a} 선수에게 마이크를 내밀었습니다.',c:[
    ['사실대로 말하게 한다','"월요일에 출근합니다"가 현지 신문 1면에 실렸습니다. 관중석에 응원하는 사람이 늘었습니다.',{all:.05,mood:.08}],
    ['프로라고 말하게 한다','{a} 선수가 "프로 직장인"이라고 답했습니다. 거짓말은 아닙니다.',{mood:.12}],
    ['감독이 대신 나선다','"풋살이 부업이 아니라 회사가 부업입니다." 선수단이 뒤에서 고개를 저었습니다.',{who:{a:.05},all:.03}]]},
  {id:'kids',at:'there',say:[],t:'숙소 앞 골목에서 동네 아이들이 공을 찹니다. 한 판 하자고 손짓합니다.',c:[
    ['다섯 명만 나가 본다','6 대 2로 졌습니다. 상대는 열한 살이었습니다. 발재간을 세 개 배워 왔습니다.',{sharp:6,fit:-4,mood:.08}],
    ['공을 선물하고 들어온다','아이들이 다음 경기에 할라피뇨 깃발을 들고 왔습니다.',{all:.06}]]},
  {id:'supporters',at:'there',say:[],t:'상파울루 한인회에서 떡볶이 30인분을 보내왔습니다. 메모에 "맵게 해 주세요"라고 적혀 있습니다.',c:[
    ['경기 전에 다 같이 먹는다','속이 든든해졌습니다. 조금 지나치게 든든합니다.',{mood:.2,fit:-3}],
    ['절반만 먹고 절반은 상대 팀에 보낸다','상대 벤치에서 물을 찾는 소리가 들렸습니다. 좋은 뜻이었습니다.',{warm:2,mood:.1}],
    ['이기고 먹기로 한다','라커룸 한가운데에 냄비를 두고 나갔습니다. 다들 그것만 생각합니다.',{sharp:4,all:.03}]]},
  {id:'mosquito',at:'there',say:[['D','어젯밤 물린 자국이 전부 합쳐서 마흔한 군데입니다. 한 사람한테 스물여섯 군데입니다.']],t:'{a} 선수입니다.',c:[
    ['모기장을 구해 온다','{a} 선수가 "귀빈 같다"며 좋아했습니다.',{fit:4,money:-3}],
    ['{a} 선수를 방 한가운데에 재운다','나머지 전원이 한 번도 안 물렸습니다. 수비왕감입니다.',{fit:5,who:{a:-.08}}]]},
  {id:'pitch',at:'there',say:[],t:'공식 훈련장은 우리 차례가 45분뿐입니다. 앞 팀이 정리하느라 15분을 썼습니다.',c:[
    ['몸풀기를 버스에서 마친다','통로에서 열여섯 명이 스트레칭했습니다. 기사님도 따라 했습니다.',{sharp:6}],
    ['앞 팀 정리를 도와준다','저쪽 코치가 전술판을 두고 갔습니다. 물론 바로 돌려줬습니다. 조금 보기는 했습니다.',{know:8}],
    ['호텔 주차장에서 찬다','익숙합니다. 이게 원래 우리 훈련장입니다.',{warm:4,sharp:3}]]},
  {id:'doping',at:'there',say:[['대회 관계자','소변 검사 대상자는 {a} 선수입니다.']],t:'{a} 선수가 어제 마신 것을 하나씩 떠올리고 있습니다. 쌍화탕, 비타민 음료, 헛개차입니다.',c:[
    ['성분표를 모아 제출한다','쌍화탕 성분표를 번역하는 데 두 시간이 걸렸습니다. 결과는 깨끗합니다.',{warm:3}],
    ['정정당당하게 다녀오라고 한다','한 시간 반 뒤에 돌아왔습니다. 긴장해서 안 나왔답니다. 결과는 깨끗합니다.',{mood:.1}]]},
  {id:'remote',at:'there',say:[['이장우','한국 시간으로 오전 9시 회의가 있는데 여기는 밤 9시입니다.']],t:'회의가 끝나는 시간과 취침 시간이 같습니다.',c:[
    ['로비를 회의실로 내준다','유니폼 위에 셔츠를 걸치고 회의에 들어갔습니다. 배경 화면은 사무실입니다.',{who:{이장우:.2},warm:3}],
    ['카메라를 끄라고 한다','자는 숨소리가 그대로 나갔답니다. 아무도 뭐라고 하지 않았답니다.',{fit:3,mood:.08}]]},
  {id:'semi',at:'ko',first:1,say:[['K','여기까지 왔으면 숙소부터 하루 더 잡아야 합니다. 조별리그 끝나고 갈 줄 알고 어제까지만 예약했습니다.']],t:'',c:[
    ['운영비로 연장한다','카드가 한 번에 통과됐습니다. 모두 박수를 쳤습니다.',{money:-20,fit:4,all:.03}],
    ['여덟 명씩 두 방에 모인다','수학여행이 됐습니다. 새벽 두 시까지 웃음소리가 났습니다.',{warm:8,fit:-3}],
    ['조직위에 부탁한다','"4강 팀이 왜 방이 없습니까"라는 답이 왔습니다. 방은 나왔습니다.',{mood:.1}]]},
  {id:'fever',at:'ko',say:[['L','한국에서 단톡방 초대 요청이 340건 왔습니다. 전부 친구라고 합니다.']],t:'',c:[
    ['전원 받지 않는다','27명이면 충분합니다.',{warm:5}],
    ['응원방을 따로 만든다','알림을 꺼 뒀는데도 폰이 뜨거워졌습니다.',{all:.06}]]},
  {id:'eve',at:'final',first:1,say:[['K','감독님 내일 경기 끝나면 바로 공항 가야 됩니다. 호텔 하루 더 잡을 예산이 없습니다.']],t:'',c:[
    ['짐을 미리 싸 두게 한다','로비에 가방 열여섯 개가 줄을 섰습니다. 준비는 끝났습니다.',{sharp:4,warm:3}],
    ['이기면 상금으로 하루 더 묵자고 한다','선수단이 처음으로 상금액을 검색했습니다.',{all:.07,mood:.06}],
    ['공항에서 자면 된다고 한다','다들 망원유수지 벤치보다는 낫다고 합니다.',{warm:7}]]},
  {id:'eve2',at:'final',say:[['임동균','내일 끝나고 단체 사진은 어디서 찍어요?'],['K','이기면 시상대, 지면 게이트 앞이다.']],t:'',c:[
    ['시상대 자리부터 정해 둔다','키 순서로 섰다가 나이 순서로 바꿨습니다. 결국 도착한 순서로 정했습니다.',{warm:6,mood:.06}],
    ['내일 일은 내일 생각하자고 한다','전원 열 시에 불을 껐습니다. 아무도 못 잤습니다.',{fit:3,all:.03}]]}
]
// Words that name a man are for trips he is on. When he was not picked, somebody who was says them instead (c.event.sub). The four of the staff are always there.
const namesIn=x=>{const t=typeof x==='string'?x:JSON.stringify(x);return MEMBERS.map(p=>p.name).filter(n=>t.includes(n)&&!STAFF.some(s=>s.who===n))}
const worldEvent=id=>WORLD_EVENTS.find(e=>e.id===id),worldCoach='이건희 코치'
// One question before each match. What has been asked on this trip is not asked again, and what was asked on earlier trips waits till last.
function pickWorldEvent(c,r){
  const w=c.world.cur,st=w.stage,seen=c.world.seen,slot=st===0?'home':st===4?'final':'there',fit=e=>!w.events.includes(e.id)&&(e.at===slot||e.at==='ko'&&st===3),list=WORLD_EVENTS.filter(fit);if(!list.length)return null
  const fresh=list.filter(e=>!seen.includes(e.id)),now=fresh.filter(e=>e.first).sort((a,b)=>(a.at==='ko'?-1:0)-(b.at==='ko'?-1:0)||a.first-b.first)[0],pool=fresh.length?fresh:list
  const e=st===3&&now?.at==='ko'?now:st===1&&now||st!==1&&st!==3&&now||pickOne(pool.filter(x=>st!==3||x.at==='ko'||fresh.length<4),r)||pickOne(pool,r)
  const men=mix(c.day.come.filter(n=>n!==COACH&&!e.say.some(([k])=>k===n)),r),dads=men.filter(n=>HUSBANDS.includes(n)),[a,b,d]=men,f=dads[0]||a,vs=worldSquad(worldClub(c.cupDay.id)),star=(vs.find(p=>p.tag==='A')||vs[0]).name
  w.events.push(e.id);c.world.seen=[...seen.filter(x=>x!==e.id),e.id];const spare=men.slice(3).filter(n=>n!==f),away=namesIn(e).filter(n=>!c.day.come.includes(n)),sub=Object.fromEntries(away.map((n,i)=>[n,spare[i%spare.length]]));return {wfcc:e.id,a,b,d,f,star,...(away.length?{sub}:{})}
}
const fillWorld=(c,t)=>{for(const n in c.event.sub||{})t=t.replaceAll(n,c.event.sub[n]);return t.replace(/\{(a|b|d|f|star)\}/g,(_,k)=>c.event[k])}
const worldName=(c,k)=>({K:worldCoach,L:'이동현 운영진',D:'이도원 트레이너',S:'김선엽 분석관'})[k]||(['a','b','d'].includes(k)?c.event[k]:fillWorld(c,k))
function worldEventOf(c){const e=worldEvent(c.event.wfcc)||WORLD_EVENTS[0];return {text:fillWorld(c,e.t),say:e.say.map(([k,x])=>[worldName(c,k),fillWorld(c,x)]),choices:e.c.map(x=>fillWorld(c,x[0]))}}
function answerWorld(c,n,r=Math.random){
  const e=worldEvent(c.event.wfcc)||WORLD_EVENTS[0],[,text,x]=e.c[n]||e.c[0],say=fillWorld(c,text),d=c.day,st=c.world.cur.stage
  worldEffect(c,x);d.note=(st===0?say+' 그리고 스물여섯 시간 뒤, 상파울루에 도착했습니다.':say);c.phase='train';c.world.cur.log.push({st,id:e.id,n});stepped(c,'event',e.id);return d.note
}
// Nothing out here can empty the squad: legs and moods move a little, nobody is sent home.
function worldEffect(c,x={}){
  const d=c.day;if(x.mood)d.mood+=x.mood;if(x.away)d.away=(d.away||0)+x.away;if(x.all)MEMBERS.forEach(p=>cheer(c,p.name,x.all));if(x.warm)c.warm=limit((c.warm||0)+x.warm,-6,24)
  if(x.fit)d.come.forEach(n=>c.fit[n]=Math.round(limit(fitOf(c,n)+x.fit,60,100)));if(x.sharp)d.come.forEach(n=>c.sharp[n]=Math.round(limit(sharpOf(c,n)+x.sharp,30,100)));if(x.know)c.know=c.know.map((v,i)=>i===c.plan.style?Math.min(100,v+x.know):v)
  if(x.money)enter(c,x.money>0?'원정 수입':'원정 경비',x.money);for(const k in x.who||{}){const n=c.event?.sub?.[k]||c.event?.[k]||k;if(member(n)?.on)cheer(c,n,x.who[k])}
}
/* ---------- 훈련 대신: 상파울루에서 ---------- */
const WORLD_OUTINGS=[
  {id:'wPark',name:'이비라푸에라 공원',note:'나무 그늘에서 몸 풀기',x:{fit:8,mood:.1,warm:3},say:['{a} 선수가 조깅하던 할머니에게 추월당했습니다.','코코넛 하나를 열여섯 명이 나눠 마셨습니다. 빨대는 하나였습니다.'],by:['체력 +8','분위기 오름','결속력 오름']},
  {id:'wGrill',name:'슈하스코 회식',note:'고기로 뭉치기',cost:18,x:{mood:.26,warm:8,fit:-4},say:['고기 굽는 사람이 따로 있다는 사실에 이건희 코치가 어쩔 줄 몰라 했습니다.','{a} 선수가 "마지막 한 점"을 여섯 번 먹었습니다.'],by:['분위기 크게 오름','결속력 크게 오름','체력 -4']},
  {id:'wVideo',name:'호텔 방 전력 분석',note:'상대 영상 같이 보기',x:{know:14,sharp:4,fit:4},say:['김선엽 분석관이 상대 버릇을 정리한 종이를 돌렸습니다. 뒷면은 영수증입니다.','{b} 선수가 분석 중에 잠들었는데, 꿈에서 막았다고 합니다.'],by:['전술 이해도 +14','경기 감각 +4','체력 +4']},
  {id:'wPool',name:'호텔 수영장 회복',note:'지친 다리 되살리기',x:{fit:15,sharp:-2,mood:.05},say:['{a} 선수가 튜브를 챙겨 왔습니다. 풋살화는 안 챙겨 온 그 가방에서 나왔습니다.','이도원 트레이너가 물속에서 걷기를 시켰습니다. 절반은 떠다녔습니다.'],by:['체력 +15','경기 감각 -2']}]
// Goes through the same door as an evening out at home, so the page that shows it is the same one.
function worldOuting(c,id,r=Math.random){
  const o=WORLD_OUTINGS.find(x=>x.id===id);if(!o||c.phase!=='train'||!onWorld(c)||o.cost>Math.max(0,c.money))return null;const crowd=mix(c.day.come,r),[a,b]=crowd,by=[...o.by];if(o.cost){spend(c,'원정 경비',o.cost);by.unshift('운영비 -'+o.cost+'만 원')}
  worldEffect(c,o.x);const text=o.say.map(t=>t.replace('{a}',a).replace('{b}',b)),m={id:o.id,s:c.season,r:roundNo(c),day:dayText(dateOf(c)),t:o.name,text,who:crowd.slice(0,6),by}
  c.memories=[m,...c.memories].slice(0,24);c.day.trained=o.name+'. '+text[0];c.day.outing=o.id;c.phase='ready';stepped(c,'ready');return m
}
