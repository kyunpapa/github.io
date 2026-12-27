/* 세계 풋살 챔피언스컵 기간의 말들: 단톡방, 모두의 풋살, 라커룸, 중계.
   형식은 원래 책들과 같습니다 (talkbook.js, feedbook.js, huddlebook.js). 실제로 일어난 일만 말합니다. */
/* ---------- 단톡방 ----------
   at: w0 출국 전, wd 현지에서 쉬는 날, wm 경기 날 아침, wa 경기 다음 날, wh 돌아온 뒤. if 는 w(대회), f(사실)를 받습니다. ?이름 은 정해진 사람입니다. */
const WORLD_TALK=[
  {id:'wNews',at:'w0',top:1,if:(w,f)=>({year:f.year}),say:['* {year}년 '+WFCC+' 출전이 확정됐습니다. / a 저희요? / b 저희 맞아요? / d 번호 잘못 누른 거 아니죠? / K 맞다. 짐 싸라.']},
  {id:'wLeave',at:'w0',top:1,say:['임동균: 브라질 며칠 가는 거예요? / 류상우: 저 연차 이틀밖에 안 남았는데. / 이준희: 무급으로 가야 되나. / S 연차 증빙은 제가 회비 통장 도장으로 찍어 드리겠습니다 / 류상우: 그게 되나요?']},
  {id:'wShop',at:'w0',if:w=>w.tour.includes('강민우')&&w.tour.includes('김민주'),say:['강민우: 가게 문에 "브라질 갑니다" 붙이고 왔습니다 / 김민주: 사장님, 그럼 저도 휴무예요? / 강민우: 너도 명단에 있잖아 / 김민주: 유급이에요? / 강민우: ... / S 회비로는 안 됩니다']},
  {id:'wBro',at:'w0 wd',if:w=>w.tour.includes('이준희'),say:['이준희: 건희야, 엄마가 고추장 싸 놨다고 가져가래 / K 몇 통이냐. / 이준희: 세 통 / a 코치님 저희도 한 숟갈만요 / K 이기면 준다.','이준희: 엄마가 새벽에 보고 계신대. 손 한번 흔들래 / K 경기 중이다. / 이준희: 그럼 입장할 때 / K ...알겠다.']},
  {id:'wList',at:'w0',top:1,say:['a 명단 보셨어요? 저 있어요 / b 저도요 / x 저는 없네요 / a ... / b ... / x 괜찮습니다. {why}','x 감독님 명단에 오타 난 것 같은데요 / a 어디요? / x 제 이름이 없어요 / S 그건 오타가 아닙니다','a 제가 세계대회 명단에 있다고 하니까 어머니가 보이스피싱이라고 하십니다 / b 저희 어머니도요 / K 우리 어머니도 그랬다']},
  {id:'wListRegs',at:'w0',if:w=>w.regs>=7,say:['a 매주 나온 사람들이 다 있네요 / b 출석이 여권이었네 / S 출석부가 처음으로 쓸모 있었습니다']},
  {id:'wListNew',at:'w0',if:w=>w.regs<=4,say:['a 명단에 얼굴이 가물가물한 분이 계시는데요 / b 저도요 / d 저 말씀이세요? / a 아 안녕하세요']},
  {id:'wShopIn',at:'w0',any:1,if:w=>w.tour.includes('강민우')&&!w.tour.includes('김민주'),say:['강민우: 민주야 가게 좀 부탁한다 / 김민주: 사장님 걱정 마세요. 불판은 제가 지킵니다 / 강민우: 계란찜 서비스 하루 열 개까지만 / 김민주: 스무 개요 / 강민우: 열 개']},
  {id:'wShopOut',at:'w0',any:1,if:w=>!w.tour.includes('강민우')&&w.tour.includes('김민주'),say:['김민주: 사장님 저 브라질 가야 해서 2주만 빠지겠습니다 / 강민우: 근무표 다 짰는데 / 김민주: 세계대회예요 / 강민우: ...가게 TV 큰 걸로 바꾼다']},
  {id:'wBroOut',at:'w0',any:1,if:w=>!w.tour.includes('이준희'),say:['이준희: 건희야, 엄마가 왜 너만 가냐고 하신다 / K 명단은 감독님이 짰다 / 이준희: 감독님 번호 알려 달라고 하시는데 / K 알려 드리지 마라']},
  {id:'wHome',at:'w0',say:['x 저는 명단에 없지만 응원하겠습니다 / a 새벽인데 일어나실 수 있어요? / x {why} / b 인정합니다','x 저 대신 우승해 주세요 / a 네 / x 트로피 사진 말고 실물이요 / a 그건 세관이랑 얘기해 볼게요']},
  {id:'wSpam',at:'w0',say:['a 제가 메일 발신인 검색해 봤는데 진짜예요 / b 저는 벌써 비밀번호 바꿨는데요 / a 왜요 / b 스팸인 줄 알고요']},
  {id:'wPass',at:'w0',if:w=>w.events.includes('passport'),say:['a 여권 사진 다시 찍으래요. 귀가 안 보인다고 / b 저는 웃지 말래요. 안 웃었는데요 / d 얼굴이 원래 신나신 듯','L 여권 나온 분 이름 적겠습니다 / a 나왔습니다 / b 나왔습니다 / d 저는 작년에 만료됐는데 이것도 여권인가요 / L 아닙니다']},
  {id:'wRoute',at:'w0',say:['L 비행시간 26시간입니다. 경유 포함입니다 / a 26분이요? / L 시간이요 / b 저 화장실 자주 가는데 복도로 부탁드려요 / d 저도요 / a 저도요']},
  {id:'wBibs',at:'w0',say:['a 조끼 챙겨요? / D 저쪽도 유니폼 있습니다 / a 혹시 모르잖아요 / D ...챙기겠습니다']},
  {id:'wLand',at:'wd',top:1,if:(w,f)=>f.st===1||f.st===0,say:['a 도착. 지금 여기 여름이에요 / x 여기는 영하 8도입니다 / a 반팔 샀어요 / x 저는 핫팩 샀어요 / x 부럽지 않습니다. 조금만 부럽습니다']},
  {id:'wJet',at:'wd',say:['x 지금 거기 몇 시예요? / a 새벽 4시요 / x 왜 안 자요 / a 한국 시간으로는 오후 4시라서요 / b 저도 안 잡니다 / d 저도요 / K 다 자라.']},
  {id:'wFood',at:'wd',say:['a 여기 콩밥이 나와요 / b 콩은 못 피하네요 / a 근데 맛있어요 / b 배신감이 드네요','a 한식당 찾았습니다 / b 경기장보다 먼저 찾으셨네요 / a 순서가 있는 법입니다']},
  {id:'wWash',at:'wd',say:['S 세탁비 영수증 보고 계단으로 내려왔습니다. 마음 정리하느라요 / a 얼마 나왔는데요 / S 손빨래조 모집합니다 / D 제가 조장 하겠습니다 / a 얼굴이 신나 보이시는데요']},
  {id:'wPhoto',at:'wd',by:{},say:['a 프사 바꾼 거 봤어요? {star}랑 찍은 거 / b 손이 어깨에 못 닿았던데요 / z 까치발이었습니다 / a 응원합니다'],if:(w,f)=>f.star&&{star:f.star}},
  {id:'wWork',at:'wd',say:['a 부장님이 중계 보셨대요 / b 뭐라고 하셔요 / a 폼이 회사에서 보던 거랑 다르대요 / b 칭찬이네요 / a 회사에서는 뭐냐는 뜻이었어요','a 저 지금 원격으로 회의 들어왔는데 뒤에서 누가 삼바 춤을 춰요 / b 저예요 / a 화면에 나왔어요 / b 앙코르 있나요']},
  {id:'wBall',at:'wd',say:['a 여기 공은 왜 이렇게 안 튀어요 / D 규격이 맞는 겁니다 / a 그럼 우리 공은요 / D 바람을 두 배 넣은 겁니다 / b 그래서 그렇게 하늘로 갔구나']},
  {id:'wWarm',at:'wd',say:['a 저쪽 몸 푸는 거 봤어요? 선수마다 트레이너가 있던데 / b 우리도 있잖아요 / D 저 한 명입니다 / a 16명이 줄 서서 풀었습니다']},
  {id:'wFlag',at:'wd',say:['a 관중석에 태극기 봤어요? / b 한인회분들이래요 / a "수비해!" 라고 하시던데 / b 그건 우리 코치님이에요']},
  {id:'wSchool',at:'wd',by:{},say:['a 아들이 학교에서 아빠 세계대회 나갔다고 했대요 / b 멋있네요 / a 선생님이 거짓말하면 안 된다고 하셨대요 / d 영상 보내 드리세요'],if:()=>({a:DADS.find(n=>n!==COACH&&member(n)?.on)})},
  {id:'wTable',at:'wd',if:(w,f)=>f.st===2&&f.gp&&{gp:f.gp,pt:f.pt},say:['L 조 순위 {gp}위, 승점 {pt}점입니다 / a 다음 경기 경우의 수 아시는 분 / b 이기면 되는 거 아니에요? / a 그게 제일 어려운 경우의 수인데요','a 조 {gp}위예요. 캡처했습니다 / b 저는 벽지로 깔았습니다 / d 저는 부모님께 보냈는데 답이 "그래 밥은" 입니다']},
  {id:'wKo',at:'wd',top:1,if:(w,f)=>f.st===3,say:['a 우리 4강이에요? / b 네 / a 세계 4강이요? / b 네 / a 저 지난달에 동네에서 {lost}한테 졌는데요 / d 축구는 모르는 거예요 / a 풋살인데요','a 4강 기념으로 한마디씩 하시죠 / b 엄마 / d 부장님 연차 연장 부탁드립니다 / a 그건 전화로 하세요'],vars:()=>({lost:'게스트분'})},
  {id:'wFin',at:'wd',top:1,if:(w,f)=>f.st===4,say:['K 결승이다. 말은 안 길게 한다. 일찍 자라. / a 네 / b 네 / d 네 / K 지금 밤 9시다. 폰 꺼라. / a 폰으로 알람 맞춰야 되는데요 / K ...맞추고 꺼라.']},
  {id:'wTicket',at:'wd',if:(w,f)=>f.st===4,say:['L 항공사에 물어봤는데 귀국편 변경 불가랍니다 / a 결승 끝나고 두 시간 뒤던데요 / L 네 / b 연장 가면요 / L 가지 마세요']},
  {id:'wMorn',at:'wm',say:['a 다들 일어나셨나요 / b 못 잤습니다 / d 저는 잘 잤습니다. 경기장 오는 버스에서요','a 유니폼 입고 조식 먹는 거 저뿐인가요 / b 저는 정강이 보호대까지 했습니다','x 여기 지금 아침 7시예요. 전 직원이 회의실에서 중계 기다립니다 / a 출근하신 거죠? / x 출근은 했습니다']},
  {id:'wMornJ',at:'wm',top:1,if:(w,f)=>f.vs==='nagoya',say:['a 오늘은 설명 필요 없죠? / b 없죠 / d 없습니다 / K 없다. / a 코치님이 먼저 읽으셨네']},
  {id:'wMornB',at:'wm',if:(w,f)=>f.br,say:['a 저쪽 개인기 영상 보지 마세요. 저 봤다가 후회 중입니다 / b 저도 따라 해 봤는데 발목이 이상해요 / D 두 분 저한테 오세요']},
  {id:'wMornF',at:'wm',top:1,if:(w,f)=>f.st===4,say:['x 구장 사장님이 망원유수지에 스크린 거셨어요 / a 지금 거기 몇 도예요 / x 영하 6도요 / a 몇 명 왔어요 / x 스물두 명이요. 어묵은 떨어졌습니다 / b ...이겨야겠네요']},
  {id:'wAft',at:'wa',if:(w,f)=>f.win,say:['x 어제 새벽에 소리 질러서 아랫집에서 올라왔어요 / a 죄송합니다 / x 같이 보셨습니다','a 일어났는데 어제 이긴 거 꿈 아니죠 / b 다리 아프면 꿈 아니에요 / a 그럼 확실히 아니네요']},
  {id:'wAftL',at:'wa',if:(w,f)=>f.loss,say:['a 어제 경기 다시 보신 분 / b 전반만 봤습니다 / d 저는 하이라이트만요. 저쪽 거요 / K 봐라. 두 번 봐라.','x 잘 싸웠어요. 여기 다들 그 얘기예요 / a 진짜요? / x 절반은 유니폼 어디서 사냐고 물어봅니다']},
  {id:'wAftD',at:'wa',if:(w,f)=>f.draw,say:['a 비긴 거 잘한 거죠? / b 세계적인 팀이랑 비긴 거예요 / a 근데 왜 이렇게 억울하죠 / b 그게 잘한 거예요']},
  // 감독에게 묻는 말
  {id:'wAsk1',at:'wd',call:1,say:['a 감독님 내일 오전에 예수상 보러 가도 됩니까 / b 그건 리우에 있어요 / a 멀어요? / b 비행기로 한 시간이요 / a 감독님?'],quiet:'a 답이 없으신 거 보니까 안 되는 거네요 / b 네',pick:[['우승하고 다 같이 가자.','a 캡처했습니다 / b 저도요 / d 단체 티 맞출까요',{mood:.08,all:.03}],['동네 뒷산이나 가자.','a 여기 뒷산이 있나요 / b 감독님 지금 신발 끈 묶고 계십니다',{fit:3}],['잠이나 자라.','a 네 / b 네 / d 이미 누웠습니다',{fit:4}]]},
  {id:'wAsk2',at:'wd',call:1,say:['a 감독님 현지 팬이 사인해 달라는데 사인이 없습니다 / b 이름 쓰면 되죠 / a 결재할 때 쓰는 걸로 했더니 실망하셨어요'],quiet:'a 일단 결재 사인으로 나가고 있습니다',pick:[['오늘 저녁에 단체로 사인 만들자.','a 준비물 네임펜이요 / b 저는 이미 세 개 만들었습니다',{mood:.1}],['결재 사인이 제일 멋있다.','a 그렇죠? / b 날짜까지 쓰셨대요 / a 습관이라서요',{all:.03}]]},
  {id:'wAsk3',at:'wd',call:1,if:(w,f)=>f.st>1,say:['L 감독님 다음 상대 분석 자료 언제 공유할까요. 지금 다들 수영장에 있습니다 / a 물속입니다 / b 폰 방수입니다'],quiet:'L 물 밖으로 나오면 공유하겠습니다',pick:[['지금 바로 올려.','L 올렸습니다 / a 물 묻어서 안 넘어가요 / b 제가 읽어 드릴게요',{know:6}],['한 시간만 더 놀게 둬.','a 감사합니다! / b 감독님 최고 / L 표정 관리하겠습니다',{mood:.12}]]},
  {id:'wAsk4',at:'wh',call:1,if:(w,f)=>f.reach!=='champion',say:['a 감독님 저희 내년에도 갈 수 있을까요 / b 1부에서 또 우승하면요 / a 그게 더 어려운 거 같은데'],quiet:'a 답이 없으신 건 가자는 거죠?',pick:[['간다. 여권 버리지 마라.','a 넵 / b 10년짜리로 만들었습니다 / d 저는 액자에 넣었는데 꺼내겠습니다',{all:.05}],['일단 다음 주 구장부터 잡자.','L 이미 졌습니다 / a 예약 전쟁이요? / L 네',{mood:.05}]]},
  // 돌아온 뒤
  {id:'wOutG',at:'wh',top:1,if:(w,f)=>f.reach==='group',say:['K 그래도 관광할 시간이 이틀 생겼습니다. / a 코치님 울고 계신 거 아니죠 / K 땀이다. / b 저녁 뭐 먹을까요 / K 고기다.']},
  {id:'wOutS',at:'wh',top:1,if:(w,f)=>f.reach==='semi',say:['임동균: 형들 우리 진짜 생각보다 잘하는 거 아니야? / a 나도 그 생각 했어 / b 세계 4강이면 그냥 잘하는 거죠 / K 착각하지 마라. 착각하기 딱 좋을 만큼은 했다.']},
  {id:'wOutR',at:'wh',top:1,if:(w,f)=>f.reach==='runner',say:['K 세계 2위입니다. 근데 다음 주 구장 예약은 실패했습니다. / a 세계 2위인데 구장이 없어요? / L 새벽 6시에 열렸는데 저희가 비행기 안이었습니다 / b 은메달 목에 걸고 갔으면 됐을 텐데']},
  {id:'wOutC',at:'wh',top:1,if:(w,f)=>f.reach==='champion',say:['a 저 아직도 메달 걸고 있어요 / b 저도요. 지금 지하철이에요 / d 옆자리 분이 어디 마라톤이냐고 물어보셨어요 / a 뭐라고 했어요 / d 세계대회요 / a 뭐라셔요 / d 다음 역에서 내리셨어요']},
  {id:'wBack',at:'wh',say:['L 귀국 확인하겠습니다. 다들 집에 도착하셨나요 / a 도착이요 / b 도착했는데 가방이 안 왔어요 / d 저는 가방만 왔습니다. 제 거 아닙니다','a 한국 공기 차갑다 / b 회사 메일 412통 / a 저는 부재중 전화요 / d 폰 다시 끌게요']},
  {id:'wAuto',at:'wh',say:['x 고생하셨습니다. 선물은요? / a 마음이요 / b 열쇠고리 27개 샀습니다 / x 역시']}
]
WORLD_TALK.forEach(e=>{e.k='world';if(!BOOK.some(x=>x.id===e.id))BOOK.push(e)})
const REST_DAY=['wd']
// What is true on this trip, for the words above.
function worldFacts2(c,slot,t,r){
  const w=c.world.cur,l=c.last?.cup?.world?c.last:null,st=w.stage,vs=c.cupDay?.id,tour=w.tour.filter(n=>member(n)?.on),home=c.day?.out?.filter(o=>o.away&&!o.hurt)||[],f={slot,r,t,st,pool:tour,cat:'고양이',me:c.name,year:yearOf(w.s),vs,br:vs&&worldClub(vs).flag==='br',reach:w.reach,rm:roomSize(c),cash:Math.max(0,Math.round(c.money)).toLocaleString('ko-KR')}
  const h=Math.floor(t/60)%24;f.hh=(h<12?'오전 ':'오후 ')+(h%12||12);if(home.length){const x=pickOne(home,r);f.x=x.name;f.why=x.why}
  if(l){f.win=l.result==='w';f.loss=l.result==='l';f.draw=l.result==='d';f.lg=l.score.join(' : ');f.lv=clubOf(l.vs).short}
  if(vs){f.nv=clubOf(vs).short;f.star=(worldSquad(worldClub(vs)).find(p=>p.tag==='A')||{}).name}
  if(w.res.length&&w.res.length<4){const row=worldTable(w,ourGroup(w)).find(x=>x.id===US);f.gp=row.place;f.pt=row.pts}return f
}
function worldPick(c,slot,t,r,{call=false}={}){
  const w=c.world.cur,said=w.said??=[],f=worldFacts2(c,slot,t,r),here=mix(WORLD_TALK.filter(e=>e.at===slot&&!!e.call===call&&(e.any||namesIn(e.say).every(n=>w.tour.includes(n)))&&!said.includes(e.id)),r).sort((a,b)=>(b.top||0)-(a.top||0))
  const used=c.gc.used,order=[...here.filter(e=>e.top),...here.filter(e=>!e.top).sort((a,b)=>(used[a.id]?1:0)-(used[b.id]?1:0))]
  for(const e of order){let got=true;if(e.if){got=e.if(w,f);if(!got)continue}
    const given={},vars={...(e.vars?.()||{})};if(typeof got==='object')for(const k in got)(/^[abdezyx]$/.test(k)?given:vars)[k]=got[k];const need=rolesIn(e.say);if(need.includes('x')){if(!f.x)continue;given.x=f.x;vars.why=f.why}
    if(Object.values(given).some(n=>!n))continue;const talk=castTalk(c,e,f,r,given,vars);if(!talk)continue;talk.f=f;if(!e.call||call)said.push(e.id);return talk}
  return null
}
// The room follows the squad across the sea. Same clock, same rules: talk is made when the game moves on, and only once.
function worldRoom(c,what){
  const g=roomOf(c),r=roomLuck(c,'w'+what),w=c.world.cur,md=w&&!w.over?matchDayAt(c):0,put=(slot,t,most,o)=>{const talk=worldPick(c,slot,Math.max(t,g.now+1),r,o);if(!talk)return null;g.now=Math.max(g.now,Math.min(t,most)-1);const p=putTalk(c,talk,t,most,r);if(p&&o?.call)ask2(c,p);return p}
  if(what==='day'){
    g.key=roomKey(c,'');closeOpen(c,r);trimRoom(c);const eve=(md-1)*DAY,now=Math.max(g.now+5,eve+19*60)
    if(g.held.length)moveOnTo(c,Math.min(now-60,Math.max(...g.held.map(m=>m.t))))
    if(w.stage===0){const from=g.now+30;put('w0',from,now-200);put('w0',from+90,now-170);put('w0',from+200,now-120);if(r()<.7)put('w0',from+300,now-60)}
    else{put('wd',now-300,now-150);if(r()<.75)put('wd',now-170,now-60);if(r()<.55&&!g.open)put('wd',now-40,now-14,{call:true})}
    const x=dayText(dateOf(c))+' '+hourText(hourOf(c))+', '+groundOf(c).name+'. '+clubOf(rivalOf(c)).name+'전. '+WORLD_STAGES[w.stage]+', '+c.day.come.length+'명',m={i:0,n:'이동현',x,t:Math.max(g.now+1,now-10),l:20,e:'pin-'+(++g.ev),k:'n'};addTalk(c,[m]);g.now=Math.max(m.t,now);g.pin={i:m.i,x,n:'이동현'};return
  }
  if(what==='ready'){const now=Math.max(g.now+4,md*DAY+hourOf(c)*60-35);g.key=roomKey(c,'');put('wm',md*DAY+9*60+Math.floor(r()*50),now);if(!w.stage)put('wd',md*DAY+11*60,now);g.now=now;return}
  if(what==='match'){
    const key='m-'+roomKey(c,'');if(g.key===key)return;closeOpen(c,r);g.key=key;const base=md*DAY,list=chatOf(c);addTalk(c,list.map(m=>({i:0,n:m.name,x:m.text,t:base+m.m,l:m.left,e:key,...(m.quip?{q:[m.quip]}:{})})));g.now=Math.max(g.now,base+(list.at(-1)?.m??0)+3);g.mem.on=base;g.pin=null
    const t=base+DAY+9*60+Math.floor(r()*200),talk=c.last.cup.through?worldPick(c,'wa',t,r):null;if(talk)putTalk(c,talk,t,base+DAY+14*60,r,true);trimRoom(c);return
  }
  if(what==='home'){
    closeOpen(c,r);const base=dayAt(g.now)*DAY+2*DAY,now=base+20*60;moveOnTo(c,base-5);g.key=roomKey(c,'home');g.pin=null
    put('wh',base+11*60,now);put('wh',base+13*60,now);put('wh',base+16*60,now-20);if(!g.open)put('wh',now-9,now,{call:true});g.now=Math.max(g.now,now);trimRoom(c)}
}
/* ---------- 경기 직후 단톡방 ---------- */
const WORLD_AFTER={
  w:[['a','이겼어요?'],['a','저희 세계대회에서 이긴 거예요?'],['a','아까 저쪽 선수가 유니폼 바꾸자고 해서 바꿨는데 사이즈가 안 맞아요'],['a','지금 손이 떨려서 오타가 납니다 이ㅣ겼다'],['a','부모님이 전화하셨어요. 진짜 너냐고'],['a','저 다리 풀렸는데 누가 물 좀요'],['a','{v} 벤치가 조용하네요. 우리만 시끄러워요'],['a','관중석에서 "할라!" 하니까 진짜 "피뇨!"가 돌아왔어요']],
  l:[['a','졌는데 관중들이 박수 쳐 주네요'],['a','아쉽다. 진짜 아쉽다'],['a','저쪽 다 끝나고 악수하는데 손이 안 젖어 있어요. 저만 땀이에요'],['a','이걸 매주 하는 사람들이네요. 우리는 일요일만 하는데'],['a','라커룸 조용한 거 처음이에요'],['a','오늘 건 제 잘못입니다'],['a','아니에요 제 잘못이에요']],
  d:[['a','비겼다!! 아 비겼다...'],['a','승점 1점 냉장고에 넣어 둡니다'],['a','저쪽이 더 억울해하네요. 그거면 됐습니다'],['a','한 골만 더 있었으면']],
  home:{w:['여기 새벽인데 아파트 불이 다 켜졌어요','치킨집 사장님이 중계 틀어 주셨어요. 울면서 튀기고 계세요','단체로 연차 냈습니다. 봤으니까 됐습니다'],l:['고생했어요. 여기 다들 박수 쳤어요','이 시간까지 안 잔 거 후회 없습니다','괜찮아요. 국밥은 저희가 사겠습니다'],d:['심장 두 번 멈췄습니다','저 내일 출근 못 합니다. 아니 오늘이네요']},
  coach:{w:['잘했다. 오늘은 칭찬만 한다.','이겼다. 다음 경기 이틀 뒤다. 자라.','봤지? 다리 두 개인 건 똑같다.'],l:['고개 들어라. 여기서 뛴 것만 해도 된 거다. 근데 다음엔 이긴다.','졌다. 핑계 없다. 물 마시고 누워라.','분하면 됐다. 안 분하면 관광객이다.'],d:['안 졌다. 근데 안 이겼다. 다음에 이긴다.','한 골이 모자랐다. 하체다.']},
  nagoya:{w:[['a','한일전 이겼다'],['b','오늘은 라면 먹고 자도 되죠'],['K','된다.']],l:[['a','하필 한일전을'],['b','저 오늘 폰 끕니다'],['K','켜라. 도망가지 마라.']]},
  pens:{w:[['a','승부차기 보신 분'],['b','저는 등 돌리고 있었어요'],['d','저는 벤치 밑에 있었습니다'],['a','다 못 봤네. 저도 못 봤습니다']],l:[['a','승부차기는 운이에요'],['b','맞아요'],['a','근데 다음에는 연습하고 올게요']]},
  through:[['a','저희 4강이에요'],['b','세계에서 네 팀 남았는데 그중에 우리가 있다고요?'],['L','네. 숙소 연장하겠습니다']],
  final:[['a','결승이래요'],['b','누가요'],['a','우리가요'],['b','...누가요?'],['K','우리가.']],
  champ:[['a','우승'],['b','우승'],['d','우승'],['K','우승이다.'],['a','세계 우승이요'],['x','여기 망원유수지인데 다들 울고 있습니다. 지나가던 분도요']],
  out:[['a','이제 집에 가는 거죠'],['b','네'],['a','이상하네요. 집에 가고 싶었는데']],
  hat:[['a','{m} 형 오늘 몇 골이에요'],['b','셌는데 손가락이 모자랐어요']],goal:[['a','{m} 골 들어갈 때 저 해설위원처럼 소리 질렀어요'],['b','들렸어요. 관중석까지요']]}
// The talk under the result: true to the score, the stage and the scorer.
function worldChat(c){
  const l=c.last,q=l.cup,r=seeded(c.id+'wt'+c.season+dayTag(c)),come=mix(c.day.come.filter(n=>n!==COACH),r),home=c.day.out.filter(o=>o.away).map(o=>o.name),lines=[],W=WORLD_AFTER,res=l.result,m=l.mom?.side===0&&member(l.mom.name)?l.mom.name:null,n=Object.values(l.goals.filter(g=>g.side===0).reduce((a,g)=>(a[g.name]=(a[g.name]||0)+1,a),{}));let i=0
  const fillIt=t=>t.replace('{m}',m||'').replace('{v}',clubOf(l.vs).short),talk=list=>{const who={K:COACH,L:'이동현',x:home[0]};for(const [k,t] of list){who[k]??=come[i++%come.length];if(who[k])lines.push([who[k],fillIt(t)])}}
  if(q.champion)talk(W.champ);else{mix(W[res],r).slice(0,3).forEach(x=>talk([x]))}
  if(l.pens)talk(W.pens[res]);if(l.vs==='nagoya'&&res!=='d')talk(W.nagoya[res]);else lines.push([COACH,pickOne(W.coach[res],r)])
  if(m&&Math.max(0,...n)>2)talk(W.hat);else if(m&&l.goals.some(g=>g.side===0&&g.name===m)&&r()<.6)talk(W.goal)
  if(q.through&&q.stage===2)talk(W.through);if(q.through&&q.stage===3)talk(W.final);if(q.out)talk(W.out);if(home.length&&!q.champion)lines.push([pickOne(home,r),pickOne(W.home[res],r)])
  let t=hourOf(c)*60+115+Math.floor(r()*15);return lines.slice(0,12).map(([name,text],k)=>{t+=k?Math.floor(r()*3):0;const x={name,text,m:t,at:clockText(t),left:Math.max(0,Math.round(12-k-r()*2))};if(r()<.3)x.quip=[pickOne(QUIP,r),3+Math.floor(r()*14)];return x})
}
/* ---------- 모두의 풋살 ----------
   언제: w0 출국 전, wpre 현지 경기 전, wnow 경기 직후, wend 대회가 끝난 뒤 */
const WORLD_POSTS=(()=>{
  const L=[],w=(id,cat,n,at,when,h,x,r,o={})=>L.push({k:'us',id,cat,n,at,if:when||0,h,x,r:r.map(s=>{const i=s.indexOf(': ');return [s.slice(0,i),s.slice(i+2)]}),rest:1,once:f=>id+'@'+f.key,hot:1.6,...o})
  w('wfGo','속보','풋살통신','w0',f=>f.first,['망원유수지 동호회, 세계대회 진출'],['FK리그1 우승팀 할라피뇨 FC가 브라질 상파울루에서 열리는 '+WFCC+'에 나갑니다.\n선수 전원이 직장인입니다.\n오타 아닙니다. 두 번 확인했습니다.'],['망원동지단: !!!!!!!!','은평구불주먹: 저기 유수지에서 조끼 입고 차던 그 팀 맞음?','마포구팩트폭격기: 세 경기 하고 오겠네요','+망원동지단: 캡처했습니다','*: 연차는 어떻게 한대요'],{top:9,hot:2.4,fight:1})
  w('wfAgain','속보','풋살통신','w0',f=>!f.first,['할라피뇨 FC, {n}번째 세계대회 출전'],['망원유수지의 그 팀이 또 갑니다.\n조 추첨 결과 {grp}에서 {foes} 구단을 만납니다.\n여권은 이번에는 모두 있다고 합니다.'],['망원동지단: 여권 확인 좋습니다','축구는즐겁게: 한 번은 우연이라던 분들 어디 가셨나요 ㅎㅎ','마포구팩트폭격기: 여기 있습니다','*: 연차가 남아 있는 게 신기하다'],{top:9,hot:2.2})
  w('wfAsk','질문','*','w0',f=>f.first,['동호회도 세계대회 나갈 수 있나요?'],['저희도 매주 일요일에 차는데요.\n신청서 같은 게 있나요?\n회비로 되나요?'],['상암동무리뉴: 1부 리그 우승하시면 됩니다. 간단합니다','글쓴이: 아...','두아이아빠: 저도 방금 신청서 찾아봤습니다','*: 저희는 구장 예약부터 져요'],{top:5})
  w('wfMet','자유','*','w0',f=>f.first,['저 팀 저번에 저희랑 매치했던 팀인데요?'],['작년에 망원에서 했습니다. 저희가 이겼던 것 같은데요.\n그럼 저희는 뭔가요?'],['은평구불주먹: 그쪽도 여권 준비하시죠','한강러너: 그날 할라피뇨가 숙취였다는 데 겁니다','글쓴이: 맞아요 다들 물만 드셨어요','*: 저희한테도 졌는데 저희는 세계 몇 위인가요'],{top:6})
  w('wfBoss','자유','*','w0 wpre',0,['쟤네 감독 본업 따로 있다던데'],['우리 회사 옆 건물에서 봤습니다.\n점심시간에 혼자 냅킨에 전술 그리고 계시던데요.'],['망원동지단: 저도 봤습니다. 냅킨 주워 왔습니다','상암동무리뉴: 사진 올려 주세요. 연구 목적입니다','+망원동지단: 김치찌개 국물이 묻어서 측면이 안 보입니다','*: 세계 무대에 냅킨으로 나간 남자'],{top:3})
  w('wfNext','질문','*','w0 wpre',0,['다음 주 일요일에 저 팀이랑 매치 잡혀 있는데 취소해야 하나요?'],['예약금도 냈습니다.\n지금 브라질에 있는 거 맞죠?\n단톡방에 물어보니까 "일단 투표해 볼게요"라고 하시네요.'],['축구는즐겁게: 투표를 한다고요? ㅋㅋㅋ','두아이아빠: 결승 가면 못 옵니다. 응원하세요','글쓴이: 예약금은요?','망원동지단: 세계 {rank}이랑 매치 잡은 거 자랑하시는 거죠'],{top:4})
  w('wfList','속보','풋살통신','w0',0,['할라피뇨 FC, 세계대회 최종 명단 {tn}명 발표'],['수비 {t0}명, 미드 {t1}명, 공격 {t2}명입니다.\n{listw}\n이번 시즌 참석률 100%인 대회는 처음이라고 합니다.'],['망원동지단: 명단 액자로 만들었습니다','상암동무리뉴: 제 예상 명단과 두 명 다릅니다. 감독이 틀렸습니다','마포구팩트폭격기: 예상 명단 어제 올리셨으면 믿어 드렸을 텐데','*: 전원 직장인 맞죠? 회사는 괜찮은가요'],{top:7,hot:2})
  w('wfGroup','분석','상암동무리뉴','w0',0,['{grp} 분석. 할라피뇨가 살아남는 법'],['상대는 {foes}.\n솔직히 셋 다 우리보다 셉니다.\n하지만 저 셋 중에 망원유수지에서 뛰어 본 팀은 없습니다.'],['은평구불주먹: 경기를 망원에서 하는 게 아니잖아요','글쓴이: 마음가짐 얘기입니다','마포구팩트폭격기: 전술가라더니 정신력 얘기를 하시네','*: 3패 예상합니다. 그래도 새벽에 볼 겁니다'])
  w('wfYard','자유','*','wpre',0,['지금 망원유수지 상황'],['구장 사장님이 벽에 빔을 쏘셨습니다.\n경기까지 {when} 남았는데 벌써 의자가 없습니다.\n포장마차 어묵은 리필 두 번 됐습니다.'],['망원동지단: 자리 하나만 맡아 주세요','*: 옆 코트에서 풋살하던 분들도 멈추고 보고 있음','두아이아빠: 애들 데리고 가도 되나요','글쓴이: 이미 애들이 앞자리입니다'],{top:2})
  w('wfVs','프리뷰','상암동무리뉴','wpre',0,['{nvn}, 정말 못 이길 팀인가'],['{nvland} {nvtown}의 팀입니다. 별명은 "{nvalias}".\n강점은 {strong}. 약점은 {weak}.\n약점이 있긴 있습니다. 찾는 데 사흘 걸렸습니다.'],['마포구팩트폭격기: 그 약점, 다른 팀도 다 압니다','은평구불주먹: {ace} 막을 사람 있음?','+상암동무리뉴: 셋이 붙으면 됩니다','축구는즐겁게: 이름이 너무 맛있어 보여요 ㅎㅎ'],{top:4})
  w('wfEve','속보','풋살통신','wpre',f=>f.st===4,['세계대회 결승 진출, 그러나 귀국 항공편 변경 불가'],['할라피뇨 FC가 {nvn|과/와} 결승을 치릅니다.\n경기 종료 두 시간 뒤 비행기입니다.\n구단 관계자는 "연장전은 곤란하다"고 밝혔습니다.'],['망원동지단: 결승이라고요 결승!!','한강러너: 공항까지 뛰어가면 됩니다. 4km예요','*: 세계 챔피언이 이코노미 가운데 자리로 귀국할 수도 있음','마포구팩트폭격기: ...오늘은 응원하겠습니다','+망원동지단: 팩폭님?'],{top:9,hot:3,fight:1})
  w('wfSemi','자유','두아이아빠','wpre',f=>f.st===3,['애들 재우고 4강 보실 분'],['새벽에 거실에서 음소거로 봅니다.\n지난 경기에는 소리를 질렀다가 애가 깼는데, 애도 소리를 질렀습니다.'],['망원동지단: 가족이 하나 됐네요','축구는즐겁게: 음소거 응원 화이팅입니다 ㅎㅎ','*: 저희 집은 아내가 더 크게 지릅니다'],{top:5})
  w('wfWinJ','속보','풋살통신','wnow',f=>f.win&&f.vs==='nagoya',['할라피뇨 FC, 일본 챔피언 격파'],['나고야 온천스를 {g|으로/로} 꺾었습니다.\n{hero}\n경기 뒤 이건희 코치는 "설명 끝"이라는 말만 남겼습니다.'],['망원동지단: 오늘은 말이 필요 없습니다','은평구불주먹: 형들 오늘 진짜 멋있었다','마포구팩트폭격기: 인정합니다. 오늘만요','*: 온천은 우리가 갔네'],{top:9,hot:2.8})
  w('wfWin','속보','풋살통신','wnow',f=>f.win&&f.vs!=='nagoya'&&!f.champion,['할라피뇨 FC, {lvn} 잡았다'],['{stn} 결과 {g}.\n{hero}\n현지 중계진이 팀 이름을 세 번 물어봤습니다.'],['망원동지단: 저 지금 베란다에 있습니다. 소리 지르려고요','상암동무리뉴: 후반 라인 높이가 좋았습니다. 제가 제안했던 그 높이입니다','마포구팩트폭격기: 운도 실력이라고 하겠습니다','*: 저 팀 진짜 뭐임?'],{top:9,hot:2.6})
  w('wfPens','자유','*','wnow',f=>f.pens&&f.win,['승부차기 보다가 물컵 두 개 깼습니다'],['승부차기 {pens}.\n마지막 키커 나올 때 저는 화장실에 있었습니다.\n변기에 앉아서 이겼습니다.'],['두아이아빠: 저는 이불 속이요','한강러너: 심박수 178 찍혔습니다. 달린 것보다 높네요','은평구불주먹: 보라고 만든 게 아님 승부차기는'],{top:7})
  w('wfLoss','자유','망원동지단','wnow',f=>f.loss&&!f.out,['졌지만 아직 안 끝났습니다'],['{lvn}전 {g}.\n조별리그는 세 경기입니다.\n아직 남았습니다. 저도 남아 있습니다.'],['축구는즐겁게: 끝까지 같이 봐요 ㅎㅎ','마포구팩트폭격기: 경우의 수 계산기 돌리는 소리가 여기까지 들립니다','*: 잘 싸웠는데 왜 눈물이 나지'],{top:7})
  w('wfDraw','자유','은평구불주먹','wnow',f=>f.draw,['{lvn|이랑/랑} 비겼다. 이게 무슨 일이냐'],['{g}.\n저쪽은 이걸로 밥 먹고 사는 사람들이고 우리는 밥 먹으려고 내일 출근하는 사람들임.\n이건 이긴 거다.'],['마포구팩트폭격기: 비긴 겁니다','글쓴이: 이긴 거라고','상암동무리뉴: 승점 1점, 내용은 3점이었습니다','*: 형 진정해'],{top:7,fight:1})
  w('wfSee','직관','*','wnow',0,['브라질에서 한국말로 수비하라고 소리 지르는 팀 봤습니다'],['상파울루 출장 왔다가 표가 있길래 들어갔습니다.\n관중 {fans}명 중에 한국말 알아듣는 사람이 저밖에 없었던 것 같습니다.\n"야 뒤에! 뒤에!" 하는데 저도 뒤를 봤습니다.'],['망원동지단: 부럽습니다. 진심으로요','두아이아빠: 사진 없나요?','글쓴이: 소리 지르느라 못 찍었습니다','*: 출장비로 직관이라니'],{top:3})
  w('wfWhy','분석','상암동무리뉴','wnow',f=>f.win,['세계적인 전술가도 설명하지 못한 할라피뇨의 움직임'],['{lvn} 감독이 경기 뒤 이렇게 말했습니다.\n"왼쪽 선수가 왜 거기 있었는지 우리도 모른다."\n제가 설명드리겠습니다. 저도 모릅니다.'],['은평구불주먹: 그냥 길 잃은 거 아님?','글쓴이: 길을 잃는 것도 전술이 될 수 있습니다','마포구팩트폭격기: 오늘 처음으로 솔직하시네요','*: 우리 팀도 저렇게 움직이는데 왜 지지'],{top:4})
  w('wfHero','자유','*','wnow',f=>!!f.s1,['{s1} 저 선수 우리 동네 사람임'],['같은 엘리베이터 타는 분입니다.\n오늘 {s1g}골 넣는 거 보고 소름 돋았습니다.\n내일부터 먼저 인사하려고요.'],['망원동지단: 몇 동이세요','글쓴이: 그건 비밀입니다','축구는즐겁게: 음료수 하나 드리세요 ㅎㅎ','*: 재활용 버리실 때 사인받으세요'],{top:3})
  w('wfOut','자유','망원동지단','wnow',f=>f.out,['여기까지입니다. 고생하셨습니다'],['{lvn}전 {g}.\n{stn}에서 멈췄습니다.\n망원유수지에서 상파울루까지, 저는 충분히 멀리 갔다고 생각합니다.'],['마포구팩트폭격기: 오늘은 아무 말 안 하겠습니다','+은평구불주먹: 그게 제일 큰 칭찬이네','축구는즐겁게: 덕분에 한 달이 즐거웠어요','두아이아빠: 애들이 할라피뇨 유니폼 사 달랍니다'],{top:9,hot:2.4})
  w('wfChamp','속보','풋살통신','wnow',f=>f.champion,['할라피뇨 FC, 세계 챔피언'],['결승에서 {lvn|을/를} {g}{penst}, 끝내 꺾었습니다.\n망원유수지에서 시작한 동호회가 세계 정상에 올랐습니다.\n기사 쓰면서 손이 떨리는 건 처음입니다.'],['망원동지단: 저 지금 유수지입니다. 다들 껴안고 있습니다. 모르는 분들입니다','마포구팩트폭격기: 졌습니다. 제가요','상암동무리뉴: 제 냅킨이 도움이 됐기를 바랍니다','두아이아빠: 애가 "아빠도 동호회 해?" 하고 물어봅니다','은평구불주먹: 형들... 진짜로 했네'],{top:12,hot:4,fight:1})
  w('wfChamp2','질문','*','wnow wend',f=>f.champion||f.reach==='champion',['세계 챔피언이랑 매치하려면 어디에 신청하나요'],['저희 팀 실력은 중하입니다.\n구장은 저희가 잡겠습니다.\n이길 생각은 없고 악수만 하고 싶습니다.'],['망원동지단: 단톡방 투표에 올려 드리겠다고 합니다','글쓴이: 진짜요?','한강러너: 참석 4명이라던데요','*: 세계 챔피언도 인원이 안 모이는구나'],{top:6})
  w('wfHome','목격','*','wend',0,['인천공항에서 할라피뇨 봤습니다'],['짐 찾는 곳에서 공 가방을 서로 네 거라고 하고 있었습니다.\n{home1}\n한 분은 바로 회사로 가신다고 합니다.'],['망원동지단: 아 공항 갈걸','두아이아빠: 바로 회사라니 진짜 직장인 맞네','*: 면세점 봉투는요?','글쓴이: 컵라면이 들어 있었습니다. 다시 가져온 것 같습니다'],{top:6})
  w('wfWinner','속보','풋살통신','wend',f=>f.reach!=='champion',[WFCC+' 우승은 {champ}'],['{champ|이/가} 정상에 올랐습니다.\n할라피뇨 FC는 {reachw|으로/로} 대회를 마쳤습니다.'],['상암동무리뉴: 예상했습니다. 끝나고 나니까요','망원동지단: 내년에는 저 자리에 우리가 있습니다','마포구팩트폭격기: 1부 우승부터 다시 하셔야죠'],{top:5})
  w('wfWork','자유','*','wend',0,['우리 팀 대리님이 그 할라피뇨 선수였음'],['연말에 갑자기 연차를 몰아 쓰시길래 여행 가시는 줄 알았습니다.\n어제 출근하셨는데 정강이에 멍이 다섯 개입니다.\n회의 시간에 아무도 업무 얘기를 안 했습니다.'],['은평구불주먹: 결재 올릴 때 사인받으면 되겠네','두아이아빠: 부장님 반응이 궁금합니다','글쓴이: 부장님이 먼저 사진 찍자고 하셨습니다'],{top:4})
  return L
})()
function worldFeedFacts(c){
  const w=c.world.cur,l=c.last?.cup?.world?c.last:null,g=ourGroup(w),f={c,key:w.seed+w.stage,st:w.stage,stn:l?WORLD_STAGES[l.cup.stage]:WORLD_STAGES[w.stage],n:w.n,first:w.n===1,grp:GROUP_NAMES[g],foes:w.groups[g].filter(x=>x!==US).map(x=>clubOf(x).short).join(', '),tn:w.tour.length,...Object.fromEntries(LINES3.map((p,i)=>['t'+i,w.tour.filter(n=>member(n).pos===p).length])),listw:(w.regs??6)>=7?'매주 나온 선수들이 대부분 이름을 올렸습니다.':(w.regs??6)<=4?'출석보다 실력을 봤다는 평가입니다.':'실력과 출석을 반반씩 봤다는 평가입니다.',rank:w.res.length>2?'4강팀':'대회 출전팀',reach:w.reach,mk0:c.season+'-w'+w.stage,when:w.stage?'세 시간':'네 시간'}
  if(!w.over&&c.phase!=='result'&&c.cupDay){const v=worldClub(c.cupDay.id);Object.assign(f,{nv:v.short,nvn:v.name,nvland:v.land,nvtown:v.town,nvalias:v.alias,strong:v.strong,weak:v.weak,ace:(worldSquad(v).find(p=>p.tag==='A')||{}).name})}
  if(l){const by={};l.goals.forEach(x=>{if(x.side===0&&member(x.name))by[x.name]=(by[x.name]||0)+1});const s=Object.entries(by).sort((a,b)=>b[1]-a[1])[0]
    Object.assign(f,{vs:l.vs,lv:clubOf(l.vs).short,lvn:clubName(l.vs),g:l.score.join(' : '),win:l.result==='w',loss:l.result==='l',draw:l.result==='d',out:l.cup.out,champion:l.cup.champion,fans:l.fans.toLocaleString('ko-KR'),penst:l.pens?', 승부차기 '+l.pens.join(' : '):''});if(l.pens)f.pens=l.pens.join(' : ');if(s){f.s1=s[0];f.s1g=s[1]}f.hero=s?s[0]+' 선수가 '+(s[1]>1?s[1]+'골을':'골을')+' 넣었습니다.':'골은 자책골이나 다름없었지만 골은 골입니다.'}
  if(w.over){f.champ=clubName(w.champ);f.reachw=REACH[w.reach];f.home1=w.reach==='champion'?'트로피는 기내 담요에 싸여 있었습니다.':'다들 까맣게 탔습니다. 한 분만 하얬습니다. 골키퍼라고 합니다.'}
  return f
}
function worldFeed(c,what){
  const slot={day:c.world.cur.stage?'wpre':'w0',ready:'wpre',match:'wnow',home:'wend'}[what];if(!slot)return;const now=roomOf(c).now,r=seeded(c.id+'wf'+c.world.cur.seed+c.world.cur.stage+what),n={day:c.world.cur.stage?2:5,ready:1,match:4,home:4}[what],span={day:c.world.cur.stage?20*60:50*60,ready:6*60,match:9,home:26*60}[what]
  const f=worldFeedFacts(c),list=WORLD_POSTS.filter(p=>p.at.split(' ').includes(slot)).map(p=>[p,(p.top||1)+r()*3]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);feedAdd(c,list,f,slot,Array.from({length:n},()=>now-1-Math.floor(r()*span)),r)
}
/* ---------- 라커룸 ---------- */
const WORLD_HUDDLE={
  wFirst:{name:'첫 국제대회',like:'joke',lines:['야, 우리 진짜 브라질 왔다.','여권에 도장 찍혔지? 그럼 이제 공 차자.'],when:x=>x.st===0},
  wJapan:{name:'한일전',like:'fire',lines:['오늘은 그냥 한일전이다. 설명 끝.','오늘은 전술판 안 편다. 다들 알잖아.'],when:x=>x.vs==='nagoya'},
  wBrazil:{name:'브라질 구단전',like:'calm',lines:['개인기 따라 하지 말고 하던 거 하자.','저쪽이 춤추면 우리는 걷어내자. 그게 우리 춤이다.'],when:x=>x.br},
  wParma:{name:'팔마산 치즈전',like:'sure',lines:['쟤네도 다리 두 개다.','치즈도 오래 두면 굳는다. 끝까지 뛰자.'],when:x=>x.vs==='parmasan'},
  wData:{name:'인터넷 FS전',like:'joke',lines:['저쪽은 우리를 다 분석했다. 우리도 우리를 모르는데.','연결 끊기게 계속 움직이자.'],when:x=>x.vs==='internet'},
  wNamul:{name:'바르셀로나물전',like:'calm',lines:['공은 저쪽이 갖는다. 골대는 우리가 갖자.','서두르지 마라. 나물도 기다려야 맛이 든다.'],when:x=>x.vs==='barcelonamul'},
  wLions:{name:'현역 세계 챔피언전',like:'cheer',lines:['세계 최강이라고? 우리 집 근처에서 만났으면 그냥 형이다.','저 팀 이긴 적 없는 팀이 세상에 거의 전부다. 부담 갖지 마라.'],when:x=>x.vs==='sporting'},
  wSemi:{name:'세계대회 준결승',like:'fire',lines:['여기까지 온 게 기적이라고? 기적 한 번만 더 일으키자.','네 팀 남았다. 그중에 우리가 제일 많이 웃었다. 끝까지 웃자.'],when:x=>x.st===3},
  wFinal:{name:'세계대회 결승',like:'fire',lines:['망원유수지에서 공 차던 우리가 여기까지 왔다.','지금 망원유수지에 사람들이 모여 있다. 보여 주자.'],when:x=>x.st===4},
  wWork:{name:'결승 특별 질문',like:'joke',lines:['내일 출근하는 사람 손 들어봐.'],when:x=>x.st===4}}
const WORLD_ANSWERS={
  wFirst:{good:['저 아직도 비행기 안인 것 같아요.','형 저 엄마한테 전화하고 와도 돼요?','와... 진짜 왔네. 가시죠.'],mid:['시차 때문에 지금 새벽 6시예요.','사진부터 찍으면 안 될까요?'],bad:['그 말 들으니까 갑자기 다리가 떨려요.','저 지금 실감 나서 토할 것 같습니다.']},
  wJapan:{good:['설명 들었습니다.','오늘은 무릎 안 아픕니다.','네. 끝.'],mid:['저 온천 좋아하는데요. 오늘은 말 안 하겠습니다.','일단 뛰겠습니다.'],bad:['부담이 너무 큰데요.','지면 저 한국 못 가는 거죠?']},
  wBrazil:{good:['걷어내는 건 자신 있습니다.','저희가 언제 개인기를 했나요.','네, 하던 거요. 뛰는 거요.'],mid:['하던 게 뭐였더라...','하나만 따라 해 보면 안 돼요?'],bad:['저 어제 연습했는데요, 그 개인기.','저쪽 몸 푸는 거 보고 이미 졌어요.']},
  wParma:{good:['맞네. 두 개네요.','세어 봤습니다. 두 개 맞습니다.','그럼 해볼 만하네요.'],mid:['근데 저쪽 다리가 더 긴 것 같은데요.','두 개인데 네 개처럼 움직여요.'],bad:['다리 개수 문제가 아닌 것 같습니다.','3연패 했던 팀이라면서요...']},
  wData:{good:['저도 제가 어디로 갈지 모릅니다.','와이파이 끊듯이 끊겠습니다.'],mid:['제 자료도 있을까요? 궁금하네.','단톡방도 봤다는데 진짜예요?'],bad:['저 어제 폰 비밀번호 바꿨어요.','분석당하는 거 처음이라 떨려요.']},
  wNamul:{good:['기다리는 건 자신 있습니다. 매주 기다립니다.','오면 끊겠습니다.'],mid:['저 콩나물 좋아하는데요.','공 한 번은 만져 보고 싶은데요.'],bad:['계속 뛰기만 하면 저 죽어요.','공 못 잡으면 짜증 날 것 같아요.']},
  wLions:{good:['그 말 믿고 갑니다.','형이면 봐주지 말아야죠.'],mid:['그 형 어제 해트트릭 했던데요.','사인은 끝나고 받겠습니다.'],bad:['저희 집 근처에는 안 계셨으면 좋겠어요.','부담 갖지 말라니까 더...']},
  wSemi:{good:['한 번 더 가죠.','기적 두 번이면 실력입니다.','저 연차 연장했습니다. 가시죠.'],mid:['기적은 예약제가 아니잖아요.','일단 물 좀 마실게요.'],bad:['여기까지만 해도 저는 만족하는데요.','다리가 말을 안 들어요, 형.']},
  wFinal:{good:['눈물 나니까 빨리 나가요.','유수지 가서 자랑할 겁니다.','오늘 다 쓰고 가겠습니다.','저 여기서 안 지고 싶습니다.'],mid:['저 지금 아무 말도 안 들려요.','네. 네. 네.'],bad:['유수지 얘기 하지 마세요. 지금 울면 안 돼요.','사람들이 모였다고요? 갑자기 더 떨리네.']},
  wWork:{good:['저요. 그래서 오늘 이기고 휴가 받을 겁니다.','저요. 부장님도 보고 계십니다.','손 들었습니다. 두 손 다 들었습니다.','(열한 명이 손을 들었다)'],mid:['저 내일 화상회의요.','비행기에서 내리면 바로 회사예요.'],bad:['왜 지금 그 얘기를 하세요.','잊고 있었는데요.']}}
Object.assign(HUDDLE_SPECIAL,Object.fromEntries(Object.entries(WORLD_HUDDLE).map(([k,v])=>[k,{name:v.name,like:v.like,lines:v.lines}])));Object.assign(HUDDLE_REPLIES,WORLD_ANSWERS)
Object.assign(HUDDLE_TWIST,{wFirst:q=>.06+.2*q.joker,wJapan:q=>.3*q.drive+.12,wBrazil:q=>.05+.2*q.nerve,wParma:q=>.1+.15*q.faith,wData:q=>.05+.2*q.joker,wNamul:q=>.05+.15*q.team,wLions:q=>.12*q.faith+.05,wSemi:q=>.24*q.drive+.08,wFinal:q=>.26*q.team+.16*q.drive-.12*q.tense,wWork:q=>.12+.4*q.joker-(q.home?.05:0)})
// Before the last match there are two: the solemn one, and the question everybody was afraid of.
function worldHuddle(c,r){
  const w=c.world.cur,vs=c.cupDay.id,x={st:w.stage,vs,br:worldClub(vs).flag==='br'},on=k=>WORLD_HUDDLE[k].when(x),keys=x.st===4?['wFinal','wWork']:x.st===3?['wSemi']:[['wFirst','wJapan'].filter(on).sort((a,b)=>w.n>1&&a==='wFirst'?1:-1)[0]||Object.keys(WORLD_HUDDLE).find(on)].filter(Boolean)
  if(x.st===0&&x.vs==='nagoya'&&w.n===1)keys.splice(0,1,'wFirst','wJapan')
  return keys.map(k=>{const b=WORLD_HUDDLE[k],i=huddleLine(c,k,b.lines,r);return {k,name:b.name,i,line:b.lines[i],like:b.like,star:true}})
}
/* ---------- 중계석 ---------- */
const WORLD_ASIDES=['현지 해설자가 "할라페뇨"라고 읽었다가 스스로 고칩니다. 아직도 틀렸습니다.','벤치에서 한국말이 들립니다. 통역이 옮기기를 포기했습니다.','관중석 한쪽에서 "수비해!"가 들립니다. 한인회입니다.','전광판에 선수 직업이 나왔습니다. "과장"을 어떻게 옮길지 회의 중입니다.','LED 보드에 정육점 광고가 지나갑니다. 관중이 고기를 찾습니다.','상대 벤치가 태블릿으로 우리를 분석합니다. 우리 벤치는 냅킨을 폅니다.','할라피뇨 물병에 이름표가 붙어 있습니다. 집에서 가져온 것 같습니다.','심판이 시계를 봅니다. 할라피뇨 벤치도 시계를 봅니다. 저쪽은 비행기 시간입니다.','서울은 지금 아침입니다. 출근길에 보고 계신 분들, 내릴 역을 확인해 주세요.','응원석에서 누가 부부젤라 대신 냄비를 치고 있습니다.','카메라가 코치를 비춥니다. 무릎에 파스를 네 장 붙이고 있습니다.','현지 기자가 할라피뇨의 대형을 받아 적다가 펜을 내려놓았습니다.']
let toldWorld=[];const worldAside=()=>{const l=WORLD_ASIDES.filter(t=>!toldWorld.includes(t)),t=pickOne(l.length?l:WORLD_ASIDES);toldWorld=[...toldWorld,t].slice(-9);return t}
