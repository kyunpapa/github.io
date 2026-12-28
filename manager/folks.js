/* 실제 멤버들. What the club told us about a few of its own: how they write, what they are known for, what happens when they are around.
   Everybody else keeps the habits that each career deals out. To add somebody, give him a line in FOLKS and a few talks below.
   실제 이야기를 살짝 빌린 농담입니다. 본인이 싫다고 하면 그 줄만 지우면 됩니다. */
const FOLKS={강민우:['tank','flake'],김승환:['bet','hype'],이도원:['fire','gear'],박용근:['pint','feast'],김민하:['busan','pun'],이장우:['blurt','emoji'],서세원:['two','excuse'],임동균:['kids','late']}
// own: these belong to somebody and are never dealt to anybody else.
Object.assign(CHATTERS,{
  tank:{own:true,name:'탱커형',note:'놀림을 혼자 다 맞습니다. 체력이 아주 깁니다.',say:1.2,re:{any:['또 저예요?','네, 제가 그랬습니다. 뭐든요','맞습니다. 더 하세요','저 아직 체력 남았습니다'],plan:['이번엔 진짜 갑니다. 캡처하세요','저 온다에 거시는 분 있어요?'],w:['오늘은 왜 안 놀리세요. 불안하게'],l:['제 탓으로 하시죠. 익숙합니다'],food:['제가 구울게요. 그럼 좀 덜 놀리실 거죠'],sad:['저를 보고 웃으세요. 다들 그럽니다']}},
  bet:{own:true,name:'내기형',note:'모든 대화가 내기로 끝납니다.',say:1.4,re:{any:['커피 걸고 하실 분','저는 반대쪽에 걸겠습니다','이거 내기하면 재밌겠는데요','배당 얼마예요?'],plan:['첫 골 누가 넣나 커피 한 잔 받습니다','지각하는 사람 맞히기, 참가비는 커피 한 잔입니다'],w:['이긴다에 건 사람 저뿐이죠?','오늘 배당이 아주 좋았습니다'],l:['진다에 건 사람 누구예요. 솔직히 말해요'],food:['계산은 사다리 타기로 하시죠','가위바위보로 몰아주기 어때요'],sad:['다음에는 웃는다에 걸겠습니다']}},
  fire:{own:true,name:'열정맨',note:'글자에서 파이팅 소리가 납니다.',say:1.2,re:{any:['파이팅입니다!!','좋습니다!! 갑시다!!','오늘도 힘냅시다!!'],plan:['제일 먼저 가서 골대 잡고 있겠습니다!!','몸 풀고 오세요!! 저는 지금 풀고 있습니다!!'],w:['이게 우리입니다!!!','목이 안 나옵니다!! 기뻐서요!!'],l:['고개 드세요!! 다음 경기 있습니다!!'],food:['많이 드세요!! 다 근육입니다!!'],sad:['제가 옆에 있습니다!!']}},
  pint:{own:true,name:'한잔형',note:'모든 이야기가 맥주로 끝납니다.',say:1.2,re:{any:['그 얘기는 한잔하면서 하시죠','저는 500으로 주세요','이럴 때 딱 한 잔인데'],plan:['경기 끝나고 어디서 마셔요?','물통에 물 넣어 가겠습니다. 물이요'],w:['이긴 날은 축하주죠'],l:['진 날은 위로주죠','이런 날 마시라고 있는 겁니다'],food:['안주 좋네요','거기 생맥주 돼요?'],sad:['나오세요. 제가 한잔 사겠습니다']}},
  busan:{own:true,name:'청개구리형',note:'다들 찬성하면 반대합니다. 고향이 부산이라 사투리가 가끔 나옵니다.',say:1.1,re:{any:['나는 반대','왜 다 같은 말만 하냐','맞나','그건 네 생각이고'],plan:['나는 안 간다. 간다','내 간다. 자리 하나 빼놔라'],w:['질 줄 알았는데','오늘 좀 치네'],l:['나는 이긴 줄 알았다','개안타. 담에 이기면 된다'],food:['나는 그거 말고 다른 거','돼지국밥이면 간다'],sad:['밥은 먹었냐']}},
  blurt:{own:true,name:'뻘드립형',note:'가끔 나타나서 아무도 안 물어본 말을 합니다.',say:.6,re:{any:['저 방금 계란 깠는데 쌍란입니다','비둘기는 무릎이 어디예요?','저만 지금 양말 짝짝이예요?','엘리베이터에 저 혼자인데 정원 초과래요','오늘 구름 하나가 저를 따라옵니다','지우개는 왜 지우개 가루를 못 지워요?'],w:['이긴 김에 말씀드리면 저 머리 잘랐습니다'],l:['근데 골대는 누가 칠해요?'],plan:['공도 전날에는 쉬나요?'],food:['단무지는 왜 노란색이에요?'],sad:['저 지금 붕어빵 사러 가는데 몇 마리 드실래요']}},
  two:{own:true,name:'두 집 살림형',note:'평일에는 다른 팀에서 뜁니다.',say:1,re:{any:['그 얘기 다른 팀에서도 나왔는데요. 아, 아닙니다','저 지금 운동 중이라 이따 볼게요','저는 프리랜서라 지금도 가능합니다'],plan:['주말은 할라피뇨입니다. 의심하지 마세요','유니폼 색 안 헷갈리게 챙기겠습니다'],w:['역시 우리 팀이 최고입니다. 진심입니다'],l:['다른 팀에서는... 아닙니다'],food:['이번 주 회식 세 번째입니다. 팀이 둘이라서요'],sad:['저 이 팀 사랑합니다. 주말마다요']}},
  kids:{own:true,name:'육아형',note:'문장이 중간에 끊깁니다. 애가 깼습니다.',say:.9,re:{any:['지금 애 재우는 중이라 작게 치겠습니다','잠깐만요 애가','한 손으로 치는 중입니다'],plan:['첫째 데리고 갑니다','결재 났습니다. 90분입니다'],w:['애한테 영상 보여 줬더니 박수 쳤습니다'],l:['집에 가면 2경기 시작입니다'],food:['포장 되나요? 식구가 늘 예정이라서요'],sad:['저는 애 안고 응원하겠습니다']}}})
const hereIs=(n,f,y)=>f.pool.includes(n)&&(!y||f.pool.includes(y))?{z:n,...(y?{y}:{})}:false
const folk=(n,o)=>({k:'squad',rest:5,...o,if:(c,f)=>{const g=hereIs(n,f);if(!g)return false;const x=o.if?o.if(c,f):true;return x&&{...g,...(typeof x==='object'?x:{})}}})
BOOK.push(
  /* 강민우 */
  folk('강민우',{id:'fSure',at:'eve three',say:['a {z} 님 이번 경기 오시죠? / z 갑니다 / b 지금 이 대화 캡처했습니다 / z 이번엔 진짜예요 / * {d} 님이 캡처 사진을 공지로 등록했습니다.','a {z} 님이 참석을 누르셨습니다 / b 그럼 확정은 {cn}명이네요 / z 저 포함이죠? / b 따로 셉니다','z 저 참석이요 / a 네, 미정으로 적겠습니다 / z 참석이라니까요 / a 그래서 미정이요']}),
  folk('강민우',{id:'fTank',at:'mid after three',say:['a 오늘 비 오는 거 {z} 님 때문이죠? / z 네, 제가 했습니다 / b 인정이 빠르시네 / z 이게 편합니다','a 심심한데 뭐 재밌는 거 없나요 / b {z} 님 계시잖아요 / z 저 아직 아무 말도 안 했는데요 / a 그래서요','a {z} 님은 왜 화를 안 내세요? / z 제 포지션이 원래 앞에서 맞는 겁니다 / b 우리 팀에서 제일 단단하네','a 어제 저희 집 정수기가 고장 났는데요 / b {z} 님이네요 / z 죄송합니다. 제가 갔었나 봅니다']}),
  folk('강민우',{id:'fAway',at:'eve',if:(c,f)=>f.away.includes('강민우'),say:['L 내일 불참 명단입니다. 맨 위는 {z} 님입니다 / a 놀랍지 않네요 / z 이번엔 미리 말했잖아요 / K 발전했다','a {z} 님 내일 못 오신대요 / b 속보인가요? / a 아니요, 정기 소식입니다']}),
  folk('강민우',{id:'fCame',at:'day train1',if:(c,f)=>c.day?.come.includes('강민우'),say:['L 출석 확인합니다. {z} 님 오셨습니다 / a 사진으로 부탁드립니다 / L (사진) / b 합성 아니에요?','a {z} 님이 저보다 먼저 와 계신데요 / b 시계 확인해 보세요 / z 저도 놀랐습니다']}),
  /* 김승환 */
  folk('김승환',{id:'fOdds',at:'three eve',say:['z 첫 골 누가 넣나, 커피 한 잔씩 걸까요 / a 저는 {b} 님이요 / b 저도 저요 / z 본인한테 거는 분은 배당이 낮습니다','z {nv}전 몇 대 몇 보세요? 맞히면 커피 제가 삽니다 / a 3 : 1이요 / b 5 : 0이요 / z 희망을 적는 칸은 따로 있습니다','z 지각하는 사람 맞히기 받습니다. 참가비는 커피 한 잔 / a 저는 {b} 님이요 / b 저도 저요 / z 이건 내기가 아니라 자수네요']}),
  folk('김승환',{id:'fLadder',at:'mid after',say:['z 사다리 타기 하실 분 / a 뭐 걸고요 / z 그건 타고 나서 정하겠습니다','a {z} 님 지금 뭐 하세요 / z 엘리베이터 두 대 중에 뭐가 먼저 오나 내기 중입니다 / a 누구랑요 / z 저랑요. 졌습니다','z 내일 비 온다에 커피 한 잔 / a 저는 안 온다요 / b 저는 우산 두고 나온다요 / z 그건 확정이라 안 받습니다']}),
  folk('김승환',{id:'fScrimBet',at:'mid three',if:c=>(c.scrim?.n||0)>0,say:['z 자체전 또 언제 해요 / a 풋살이 하고 싶으신 거예요, 커피가 드시고 싶으신 거예요 / z 심장이 뛰고 싶습니다','z 저번 자체전 커피 아직도 맛이 기억납니다 / a 이기셨어요? / z 결과는 중요하지 않습니다. 걸었다는 게 중요합니다']}),
  /* 이도원 */
  {id:'fDawn',at:'eve three',k:'squad',rest:6,hour:'dawn',say:['D 좋은 아침입니다!! 파이팅!! / a 지금 새벽인데요 / D 그래서 파이팅입니다!! ^gap / b 저 이거 알람인 줄 알고 일어났습니다']},
  {id:'fStairs',at:'mid after',k:'squad',rest:6,say:['D 저 지금 계단 뛰어 올라가고 있습니다!! / a 몇 층이요? / D 회사요!! 엘리베이터 점검이래요!! / b 그건 그냥 출근이에요','D 오늘 턱걸이 하나 늘었습니다!! / a 몇 개예요? / D 하나입니다!! / b 어제는 0개였던 거네요 / D 두 배도 아니고 무한대입니다!!']},
  {id:'fVoice',at:'day train1',k:'squad',rest:6,say:['D 오늘 목 상태 좋습니다!! / a 목이 왜요 / D 응원은 목으로 합니다!! / b 저는 귀마개 챙기겠습니다','D 다들 할 수 있습니다!! / a 뭘요? / D 뭐든요!! / b 그럼 저 집에 가도 돼요? / D 그건 못 합니다!!']},
  /* 박용근 */
  folk('박용근',{id:'fPint',at:'mid after',say:['z 여기 생맥주 4천 원입니다 (사진) / a 지금 오후 세 시인데요 / z 그래서 4천 원입니다','a {z} 님 물통 색이 왜 노래요 / z 보리차입니다 / b 거품이 있는데요 / z 세게 흔들었습니다','z 오늘은 안 마십니다 / a 갑자기 왜요 / z 아직 낮이라서요','a {z} 님 취미가 뭐예요? / z 풋살이요 / b 풋살 다음에 하는 거요 / z 그건 특기입니다']}),
  folk('박용근',{id:'fHome',at:'eve',say:['K 내일 경기다. 오늘은 마시지 마라 / z 넵 / a {z} 님 지금 어디세요 / z 집입니다 (사진) / b 사진에 메뉴판이 보이는데요','K {z} 어디냐 / z 집에 가는 길입니다 / K 어디서 출발했냐 / z ... / a 거기가 중요한 거죠']}),
  /* 김민하 */
  folk('김민하',{id:'fBusan',at:'mid three after',rest:14,say:['a 오늘 왜 이렇게 춥죠 / z 이기 추운 기가 / b 부산은 안 추워요? / z 부산도 춥다. 말을 안 할 뿐이지','a {z} 님 서울말 한번 해 보세요 / z 지금 하고 있는데요 / b 지금이요? / z 와, 이상하나?','a 점심에 돼지국밥 먹었습니다 / z 어데서요 / a 홍대요 / z 그거는 국밥이 아이고 국에 밥 만 겁니다','a {z} 님, 바다 보고 싶을 때 어떻게 하세요? / z 한강 간다 / a 비슷해요? / z 물이다 아이가']}),
  folk('김민하',{id:'fPep',at:'after',rest:10,if:lastRes('l'),say:['a 어제 너무 아쉽네요 / z 개안타. 졌으니까 이제 이길 차례다 / b 저번에도 그러셨잖아요 / z 줄이 좀 기네']}),
  folk('김민하',{id:'fTalk',at:'day train1',rest:12,say:['a 오늘 수비할 때 말 좀 많이 해 주세요 / z 마! / a 그거 하나예요? / z 그 안에 다 있다','z 오늘 좀 치자 / a 네? 누구를요? / z 잘하자는 말이다 / b 통역 감사합니다']}),
  /* 이장우 */
  folk('이장우',{id:'fBlurt',at:'mid three after',say:['z 저 방금 계란 깠는데 쌍란입니다 / * 40분 동안 아무도 답하지 않았습니다. / a 축하드립니다','a 이번 주 대형은 어떻게 할까요 / b 2-2가 좋을 것 같습니다 / z 근데 펭귄도 무릎이 있대요 / a ...네? / b 2-2로 하겠습니다','z 버스 옆자리에 저희 유니폼 입은 분이 앉아 계세요 / a 진짜요? 누구예요? / z 창문에 비친 저네요','z 혹시 지금 다들 숨 쉬고 계세요? / a 네 / b 네 / z 저도요','a 회비 공지 확인 부탁드립니다 / z 저희 동네 고양이가 오늘 저한테 윙크했습니다 / a 회비는요 / z 한쪽 눈이 아픈 거였습니다']}),
  folk('이장우',{id:'fLateLaugh',at:'after mid',say:['z ㅋㅋㅋㅋㅋㅋ / a 왜요? / z 지난주에 {b} 님이 하신 말 이제 이해했습니다 / b 제가 뭐라고 했는데요 / z 저도 다시 봐야 돼요']}),
  /* 이준희 */
  folk('이준희',{id:'fAge',at:'mid three',rest:9,say:['a {z} 님 몇 년생이세요? / z 30대 후반과 40대 초반 사이입니다 / b 본인 얘기인데 범위가 있어요? / z 세기 시작하면 무릎이 압니다','L 회원 정보 정리 중입니다. {z} 님 출생 연도가 비어 있습니다 / z 네 맞습니다 / L 채워 주셔야 하는데요 / z 비워 두는 게 맞습니다']}),
  /* 서세원 */
  folk('서세원',{id:'fTwo',at:'mid after three',say:['a {z} 님 어제 다른 팀 유니폼 입고 계시던데요 / z 빨래가 안 말라서요 / b 경기를 뛰고 계시던데요 / z 말리는 중이었습니다','a {z} 님 할라피뇨 사랑하세요? / z 그럼요 / a 평일 팀은요? / z 거기는 그냥 친구입니다 / b 다들 그렇게 말합니다','L {z} 님 애정도 조사 결과 43%입니다 / z 주말 기준으로 다시 재 주세요 / L 주말 기준 44%입니다','z 저 이번 주 벌써 세 번 뛰었습니다 / a 우리 경기는 아직 안 했는데요 / z ... / b 방금 다들 들으셨죠']}),
  folk('서세원',{id:'fFree',at:'mid',say:['a 평일 낮 두 시에 풋살하실 분 계세요? 농담입니다 / z 저 됩니다 / a 농담이었는데요 / z 저는 아닙니다','a 월요일 출근하기 싫네요 / z 저는 월요일에 풋살합니다 / b 이 방에서 나가 주세요']}),
  /* 임동균 */
  folk('임동균',{id:'fCrib',at:'mid after',say:['z 아기 침대 조립했는데 나사가 네 개 남습니다 / a 원래 남는 거예요? / b 설명서는 보셨어요? / z 첫째가 설명서에 공룡을 그렸습니다','z 곧 애가 둘이 됩니다 / a 축하드립니다!! / b 이제 2 대 2네요 / z 수비 숫자가 안 맞습니다. 하나는 기어다니는 게 다행입니다','z ㅁㄴㅇㄹㅎㅎㅎ / a {z} 님? / z 첫째입니다 / b 아빠보다 답장이 빠르시네']}),
  folk('임동균',{id:'fFirst',at:'eve three',say:['z 이번에 첫째 데리고 갑니다 / a 포지션이 어디예요? / z 골대 뒤 간식 담당입니다 / K 선발이다','z 둘째 나오면 당분간 바쁠 것 같습니다 / a 얼마나요? / z 한 20년이요 / b 그 뒤에 뵙겠습니다','a {z} 님 이번 주 오실 수 있어요? / z 첫째 낮잠에 달렸습니다 / a 우리 팀 전력이 낮잠에 달렸네요']}),
  folk('임동균',{id:'fScout',at:'day train1',if:c=>c.day?.come.includes('임동균'),say:['a 오늘 벤치에 꼬마 감독님 오셨던데요 / z 첫째입니다 / a 저한테 "아저씨 뛰어"라고 하셨어요 / z 저한테도 그럽니다']}),
  /* 비공식 기록이 만드는 이야기 */
  ...[
    ['late',45,['L 비공식 지각 누적 중간 집계입니다. 1위 {z} 님, {v} / z 그걸 왜 세고 계세요 / L 연말에 상 드리려고요','a {z} 님 올해 늦은 시간 다 합치면 {v}이래요 / b 그 시간이면 구장을 몇 번 왔다 갔겠네 / z 그래서 온 겁니다']],
    ['moon',3,['L {z} 님, 구장 밖으로 나간 슛이 올해 {v}입니다 / z 세지 마세요 / a 옆 건물 옥상에서 한 개 봤습니다','a 오늘 별이 유난히 밝네요 / b 저거 {z} 님 슛 아니에요? / z 아직 안 내려왔습니까']],
    ['glove',2,['z 저 다음 경기 몸풀기 때 골대에 안 서겠습니다 / a 그 말 올해 {v}째 하셨어요 / z 매번 지켰는데 매번 서 있네요']],
    ['ride',5,['a {z} 님, 올해 {v}이래요 / b 이 정도면 노선 번호를 받아야 하는데요 / z 기름값부터 받겠습니다','a {z} 님 내일 몇 시에 출발하세요? / b 저도 타도 돼요? / d 저도요 / z 버스를 살까 합니다']],
    ['purse',40000,['S {z} 님 올해 사비로 쓰신 게 {v}입니다 / z 어떻게 아셨어요? / S 저는 돈 얘기는 다 압니다 / a 구단주님이라고 불러 드려야겠네요']],
    ['bail',3,['a {z} 님이 "다음 주엔 꼭"이라고 하신 게 올해 {v}째입니다 / z 다음 주엔 꼭 갑니다 / a 방금 하나 늘었습니다']],
    ['loud',8,['a 어제 우리 경기 못 봤는데 소리는 들었습니다 / b 어디 계셨는데요 / a 집이요. {z} 님 목소리였습니다 / z 창문 닫으세요']],
    ['ghost',4,['L {z} 님, 읽고 답 없으신 게 올해 {v}입니다 / * {z} 님이 읽었습니다. / a 하나 늘었습니다']],
    ['run',2,['a {z} 님 올해 기록이 {v}입니다 / b 많이 뛰셨네요 / a 네. 그게 답니다 / z 뒷부분은 안 읽으셔도 되는데요']],
    ['beer',50,['S 뒤풀이 출석부입니다. {z} 님, {v} / a 경기 출석부 아니고요? / S 경기 출석부는 그렇게 안 나옵니다']]
  ].map(([k,least,say])=>({id:'odd-'+k,at:'mid three',k:'squad',rest:5,if:c=>{const x=typeof oddLead==='function'&&c.results?.length>3&&oddLead(c,k,least);return x&&x.n!==COACH&&!STAFF_CHAT[x.n]&&{z:x.n,v:x.text}},say})),
  {id:'galaAfter',at:'only',k:'squad',if:c=>{const w=c.galas?.[0]&&grandOf(c.galas[0]);return w&&w.k>1&&w.n!==COACH&&!STAFF_CHAT[w.n]&&{z:w.n,gk:w.k}},say:['L 송년회 시상식 사진 올렸습니다. {z} 님이 {gk}관왕입니다 / z 자랑할 데가 없는 상입니다 / a 이력서에 쓰세요 / b 저는 벌써 내년 상을 준비하고 있습니다','L 명예의 전당 올라왔습니다 / a {z} 님 {gk}관왕 축하드립니다 / z 집에서 무슨 상이냐고 물어봅니다 / b 뭐라고 하셨어요? / z 공로상이라고 했습니다']},
  {id:'galaPlain',at:'only',k:'squad',say:['L 송년회 시상식 사진 올렸습니다 / a 저는 아무것도 못 받았는데요 / L 제일 좋은 겁니다 / b 받은 사람 입장에서 맞는 말입니다']})
/* ---------- 위아래 ---------- */
// Who comes first is a matter of age, and only of age. The lines are written as they are said (^raw) where the words are the joke; {a!} calls him by his first name.
const seniors=(c,f)=>f.pool.filter(n=>n!==COACH&&!STAFF_CHAT[n]&&!inTrouble(c,n)).sort((a,b)=>elderBy(b,a)-elderBy(a,b)||(a<b?-1:1))
// z one of the oldest there, y the youngest, a b d in between. None of them of an age with z.
function rungs(c,f,{top=3,peers=0,last=0}={}){
  const l=seniors(c,f),z=pickOne(l.slice(0,top).filter(n=>elderBy(n,l[0])>-5),f.r),y=last||f.r()<.4?l.at(-1):pickOne(l.slice(-6).filter(n=>elderBy(n,l.at(-1))<3),f.r)||l.at(-1);if(!z||!y||elderBy(z,y)<4)return null
  const mid=mix(l.filter(n=>n!==y&&elderBy(z,n)>0&&elderBy(n,y)>0),f.r);if(mid.length<3)return null
  const out={z,y,a:mid[0],b:mid[1],d:mid[2]}
  if(peers){const year=mid.find(n=>mid.filter(m=>m!==n&&!elderBy(n,m)).length>1),same=year&&mid.filter(m=>!elderBy(year,m));if(!same)return null;[out.a,out.b,out.d]=same}
  return out
}
const yearApart=(c,f)=>{const o=rungs(c,f);if(!o)return null;const l=seniors(c,f).filter(n=>n!==o.z&&n!==o.y&&elderBy(o.z,n)>1);for(const a of mix(l,f.r)){const b=l.find(n=>elderBy(a,n)===1);if(b)return {...o,a,b}}return null}
BOOK.push(
  {id:'rankHello',at:'mid eve',k:'daily',cast:rungs,say:['y 형님들 안녕하십니까 ^raw / z 어 왔냐 ^raw / a 어 ^raw / b 왔어? ^raw / y 네 형님. 네 형님. 네 형님 ^raw','y 형님들 식사하셨습니까 ^raw / z 아직 ^raw / y 그럼 저도 아직입니다 ^raw / a 방금 먹는 사진 올렸잖아 ^raw / y 그건 연습이었습니다 형님 ^raw']},
  {id:'rankThanks',at:'after',k:'match',cast:rungs,say:['z 어제 다들 고생했다 ^raw / a 고생하셨습니다 형님 ^raw / b 고생하셨습니다 형님 ^raw / d 고생하셨습니다 형님 ^raw / y 고생하셨습니다 형님 ^raw / z 알림 좀 끄자 ^raw / a 네 형님 ^raw / b 네 형님 ^raw','z 다들 잘 들어갔냐 ^raw / y 네 형님 잘 들어가셨습니까 ^raw / a 네 형님 잘 들어가셨습니까 ^raw / b 네 형님 잘 들어가셨습니까 ^raw / z 이러다 아침 되겠다 ^raw']},
  {id:'rankJoke',at:'mid',k:'daily',cast:rungs,say:['z 풋살화가 왜 두 짝인지 아냐 ^raw / * 17초 동안 답이 없습니다. / z 한 짝이면 외로워서 ^raw / y ㅋㅋㅋㅋㅋㅋㅋㅋ 역시 형님 ^raw / a 이게 웃겨요? ^del / z {a!}, 방금 뭐 지웠냐 ^raw / a 존경한다고 썼습니다 형님 ^raw','z 골키퍼가 제일 싫어하는 노래가 뭐게 ^raw / a 모르겠습니다 형님 ^raw / z 빈 골대 ^raw / y ㅋㅋㅋㅋㅋㅋ 메모했습니다 형님 ^raw / b 그런 노래가 있어요? ^raw / a 있어. 방금 생겼어 ^raw']},
  {id:'rankSlip',at:'mid three',k:'daily',cast:rungs,say:['y 형 뭐 해 ^del / y 형님 뭐 하십니까 ^raw / z 봤다 ^raw / y 손가락이 먼저 나갔습니다 형님 ^raw / a 손가락 관리 다시 하자 ^raw / y 네 형님 ^raw','a ㅇㅇ ^raw / a 아 형님 죄송합니다. 동생 방인 줄 알았습니다 ^raw / z ㅇㅇ ^raw / b 형님이 더 무섭습니다 ^raw']},
  {id:'rankSeat',at:'eve day',k:'squad',cast:rungs,say:['y 제 차 조수석은 형님 자리입니다 ^raw / z 나는 뒤가 편하다 ^raw / y 그럼 뒤를 비우겠습니다 ^raw / z 혼자 뒤에 앉으면 택시잖아 ^raw / y 어디로 모실까요 ^raw','a 제 차에 한 자리 있습니다 ^raw / b 저요 ^raw / z 나도 ^raw / b 저는 걷고 싶어졌습니다 ^raw / z 비 온다는데 ^raw / b 비를 좋아합니다 형님 ^raw']},
  {id:'rankWater',at:'train0 day',k:'daily',cast:rungs,say:['L 물 당번 정하겠습니다 / y 제가 들고 가겠습니다 ^raw / z 무거운데 같이 들어라 ^raw / a 누구랑요? ^raw / z 너 ^raw / a 네 형님 ^raw','L 아이스박스 옮겨 주실 분 / y 가고 있습니다 ^raw / a 저도 가고 있습니다 ^raw / z 나도 간다 ^raw / y 형님은 앉아 계십시오 ^raw / a 형님은 앉아 계십시오 ^raw / z 나 아직 멀쩡하다 ^raw']},
  {id:'rankRound',at:'mid three',k:'squad',cast:yearApart,say:['b 한 살 차이면 반올림해서 친구 아닙니까 ^raw / a 반올림하지 마라 ^raw / z 그럼 나는 너희 둘이랑 친구냐 ^raw / a 아닙니다 형님 ^raw / b 반올림 취소하겠습니다 ^raw','a 물은 나이순으로 마시자 ^raw / b 한 살 차이인데 물맛이 다릅니까 ^raw / a 달라 ^raw / z 그럼 내가 먼저네 ^raw / a 드십시오 형님 ^raw / b 물맛이 다르네요 ^raw']},
  {id:'rankPeers',at:'mid eve',k:'squad',cast:(c,f)=>rungs(c,f,{peers:1}),say:['a 동갑끼리 방 하나 팔까 ^raw / b 좋다. 우리만 모여도 한 팀은 나와 ^raw / d 조끼는 누가 빨아 ^raw / z 여기 그 방 아니다 ^raw / a 죄송합니다 형님 ^raw / b 죄송합니다 형님 ^raw / d 조끼는 제가 빨겠습니다 형님 ^raw','a 동갑 중에 누가 제일 형인지 정하자 ^raw / b 골 많이 넣은 사람 ^raw / d 회비 먼저 낸 사람 ^raw / a 그럼 우리 다 동생이네 ^raw / z 내가 형이다 ^raw / b 그건 알고 있습니다 형님 ^raw']},
  {id:'rankPay',at:'day',k:'daily',cast:rungs,say:['z 오늘 커피는 내가 산다 ^raw / y 잘 마시겠습니다 형님 ^raw / a 잘 마시겠습니다 형님 ^raw / b 잘 마시겠습니다 형님 ^raw / S 현재 {cn}잔입니다 / z 읽은 사람만 ^raw / a 전원 읽었습니다 형님 ^raw','z 오늘 물은 내가 사 간다 ^raw / y 형님 제가 사겠습니다 ^raw / z 됐다 ^raw / y 제가 사겠습니다 ^raw / z 두 번 말렸으면 됐다 ^raw / y 잘 마시겠습니다 형님 ^raw']},
  {id:'rankGoal',at:'after',k:'match',cast:(c,f)=>{const o=rungs(c,f),l=seniors(c,f),z=(c.last?.goals||[]).filter(g=>g.side===0).map(g=>g.name).find(n=>o&&l.indexOf(n)>=0&&![o.a,o.b,o.y].some(m=>elderBy(n,m)<1));return z&&f.res==='w'?{...o,z}:null},say:['y {z} 님 골 보셨습니까 / a 보다가 눈물이 났습니다 / z 발에 맞고 들어간 거다 ^raw / b 발이 이미 거기 계셨습니다 ^raw / z 발한테 존댓말 하지 마라 ^raw','a {z} 님 골 영상 저장했습니다 / y 저는 배경 화면으로 했습니다 / z 다음 경기도 이렇게 넣으면 어떡하냐 ^raw / b 배경 화면을 바꾸겠습니다 형님 ^raw']},
  {id:'rankMiss',at:'after mid',k:'match',cast:(c,f)=>{const o=rungs(c,f);return o&&c.last&&f.pool.includes(o.z)&&!c.last.goals.some(g=>g.name===o.z)?o:null},say:['a {z} 님 어제 그 슛은 들어간 거나 다름없습니다 / b 골대가 결례를 했습니다 ^raw / z 하늘로 갔는데 ^raw / y 하늘이 받았습니다 형님 ^raw']},
  {id:'rankCoach',at:'train0 eve',k:'squad',if:(c,f)=>f.pool.includes(COACH)||f.slot==='eve',cast:(c,f)=>{const o=rungs(c,f);return o&&elderBy(o.z,COACH)>0&&elderBy(COACH,o.y)>0?{...o,a:o.y,y:o.a}:null},say:['K 하체 안 한 사람 손들어라 / z 나 ^raw / K 형님은 앉아 계십시오 / a 코치님 방금 존댓말 하셨어요? ^raw / K 너는 스쿼트 열 개 추가다 / a 네 코치님 ^raw','K 내일 버피 서른 개다 / z 건희야 ^raw / K 형님은 열 개만 하십시오 / a 저도 형님 옆에 서겠습니다 ^raw / K 거기는 마흔 개 자리다']},
  {id:'rankHelp',at:'mid three',k:'daily',cast:rungs,say:['z 이거 투표가 안 눌린다 ^raw / y 바로 전화드리겠습니다 형님 ^raw / a 제가 먼저 걸었습니다 ^raw / b 저는 형님 댁 앞입니다 ^raw / z 눌렀다 ^raw / y 역시 형님 ^raw','z 사진은 어떻게 올리는 거냐 ^raw / a 아래에 더하기 누르시면 됩니다 형님 ^raw / z (바닥 사진) ^raw / y 구도가 좋습니다 형님 ^raw / b 바닥이 살아 있습니다 형님 ^raw']},
  {id:'rankKid',at:'mid',k:'daily',cast:(c,f)=>rungs(c,f,{last:1}),say:['y 저도 후배 생기면 좋겠습니다 ^raw / z 작년에도 그 말 했잖아 ^raw / y 올해는 진심입니다 형님 ^raw / a 후배 생기면 뭐 하게 ^raw / y 물을 같이 들겠습니다 ^raw']},
  {id:'rankPitch',at:'eve train0',k:'call',rest:9,cast:rungs,say:['a 어제 제가 "형님, 뒤에 사람 있으십니다"라고 말하는 동안 형님이 공을 뺏기셨습니다 ^raw / z 뒤에, 까지만 해라 ^raw / a 형님께 어떻게 그럽니까 ^raw / L 감독님이 정해 주시죠. 경기 중 존댓말, 어떻게 할까요'],
    quiet:'a 일단 "형님!"까지만 하겠습니다 ^raw',pick:[['구장 안에서는 전부 반말로 하자.','a 해 보겠습니다. {z!}, 뒤! ^raw / z ... ^raw / a 죄송합니다 형님 ^raw / y 저는 입이 안 떨어집니다 ^raw / z 아니다. 해라. 경기 때는 그게 맞다 ^raw',{know:2,mood:.06}],['존댓말은 지키되 더 빨리 하자.','a 연습하겠습니다. 뒤님! ^raw / z 뒤님은 누구냐 ^raw / b 신규 회원인 줄 알았습니다 ^raw',{mood:.08}],['딱 한 글자만 허락한다. "뒤".','a 뒤 ^raw / b 뒤 ^raw / y 뒤 ^raw / z 깔끔하네 ^raw / y 요 ^gap ^raw',{know:1,mood:.07}]]})
/* ---------- on the day ---------- */
const FIRST_FOLK=EVENTS.length
EVENTS.push(
  {of:['김승환'],t:'{a} 선수가 내기를 걸어왔습니다. "오늘 세 골 넣으면 제가 커피 삽니다. 못 넣으면 감독님이 사세요."',c:[['받아들인다','bet','악수를 했습니다. {b} 선수가 증인입니다. {a} 선수의 눈이 처음으로 반짝였습니다.'],['내기는 자체전에서 하자고 한다','calm','{a} 선수가 바로 자체전 날짜를 물어봤습니다.']]},
  {of:['임동균'],t:'{a} 선수가 첫째 손을 잡고 왔습니다. 첫째가 공을 안 놓습니다.',c:[['시축을 부탁한다','lift','공이 2미터를 굴렀습니다. 오늘 제일 큰 박수가 나왔습니다.'],['벤치에서 간식을 맡긴다','rest','간식이 절반 남았습니다. 다들 하나씩 얻어먹고 기운을 차렸습니다.']]},
  {of:['서세원'],t:'{a} 선수가 평일에 다른 팀에서 세 번 뛰고 왔습니다. 애정이 식은 것 아니냐는 말이 나옵니다.',c:[['그 팀 전술을 물어본다','study','{a} 선수가 작전판에 그려 줬습니다. {b} 선수가 제일 열심히 봤습니다.'],['서운한 척한다','star','"제 마음은 주말에 있습니다." {a} 선수가 오늘 증명하겠답니다.']]},
  {of:['이도원'],t:'{a} 선수의 파이팅 소리에 옆 코트 경기가 멈췄습니다.',c:[['한 번 더 시킨다','fire','옆 코트까지 같이 외쳤습니다. 상대 팀도 덩달아 불타오릅니다.'],['목을 아끼라고 한다','calm','{a} 선수가 속삭이면서 파이팅을 했습니다. 그것도 꽤 컸습니다.']]},
  {of:['강민우'],t:'{a} 선수가 참석을 눌렀고, 정말로 왔습니다. 다들 시계와 {a} 선수를 번갈아 봅니다.',c:[['기립 박수를 친다','star','"저 원래 이런 사람입니다." 믿는 사람은 없었지만 {a} 선수의 어깨는 올라갔습니다.'],['인증 사진을 찍는다','lift','사진이 3초 만에 단톡방에 올라갔습니다. 합성이라는 의견이 있었습니다.']]},
  {of:['박용근'],t:'{a} 선수의 가방에서 병따개가 나왔습니다. 정강이 보호대는 안 나왔습니다.',c:[['병따개를 맡아 준다','humble','{a} 선수가 경기에 집중합니다. 끝나고 돌려받기 위해서입니다.'],['뒤풀이 장소를 맡긴다','lift','{a} 선수가 3초 만에 다섯 곳을 불렀습니다. 영업시간까지 외웁니다.']]},
  {of:['김민하'],t:'{a} 선수가 상대 팀을 보고 "마, 할 만하네"라고 했습니다. 상대가 들었습니다.',c:[['한 번 더 말하라고 한다','fire','"마! 할 만하다고!" 양 팀이 모두 불타오릅니다.'],['통역해 준다','lift','"잘 부탁드린다는 뜻입니다." 아무도 안 믿었지만 다들 웃었습니다.']]},
  {of:['이장우'],t:'작전 회의 중에 {a} 선수가 "근데 골대는 왜 하얀색이에요?"라고 물었습니다.',c:[['다 같이 고민한다','lift','5분 동안 의견이 일곱 개 나왔습니다. 작전은 못 정했습니다. 분위기는 최고입니다.'],['작전판을 넘긴다','study','{a} 선수가 그린 작전이 의외로 말이 됩니다. {b} 선수가 사진을 찍었습니다.']]},
  {of:['이준희'],t:'신규 회원이 {a} 선수에게 몇 년생이냐고 물었습니다. 라커룸이 조용해졌습니다.',c:[['대신 대답해 준다','lift','"30대 후반과 40대 초반 사이." 범위로 답한 사람은 처음이랍니다. 다들 웃었습니다.'],['뛰는 걸로 보여 주라고 한다','run','{a}, {b} 선수가 전력으로 뛰었습니다. 몇 년생인지는 여전히 모릅니다.']]})
// Three goals today, or the manager pays.
function settleBet(c){
  const b=c.day?.bet;if(!b)return;const n=c.last.score[0],won=n>=b.goals;delete c.day.bet
  if(won){cheer(c,b.n,.12);c.day.come.forEach(x=>cheer(c,x,.05));if(typeof jot==='function')jot(c,'purse',b.n,c.day.come.length*4500,'감독과의 세 골 내기에서 짐');tell(c,n+'골을 넣었습니다. '+b.n+' 선수가 커피 '+c.day.come.length+'잔을 삽니다. 졌는데 제일 신났습니다.','good')}
  else{cheer(c,b.n,.18);tell(c,'세 골을 못 넣었습니다. 감독이 커피를 샀습니다. '+b.n+' 선수가 컵을 기념으로 가져갔습니다.')}
  c.last.bet={n:b.n,won}
}
ONSTEP.unshift((c,what)=>{if(what==='match')settleBet(c)
  if(what==='gala'&&c.gc){const g=roomOf(c),r=seeded(c.id+'gala'+c.season),t=pickTalk(c,'end',g.now+40,r,{only:'galaAfter'})||pickTalk(c,'end',g.now+40,r,{only:'galaPlain'});if(t)putTalk(c,t,g.now+40,g.now+90,r)}})
// 강민우 says yes a little more often than he comes, and when somebody has not turned up it is often him.
const SHY={강민우:-.13}
const flakeOf=(e,out,r)=>e.need==='x'&&out.includes('강민우')&&/눌러 놓고|10분 전/.test(e.t)&&r()<.6?'강민우':null
Object.assign(THIRST,{박용근:6})
const FOLKWHY={강민우:['참석을 누른 기억이 없음','일어났더니 경기가 끝남','내일인 줄 알았음'],김승환:['내기에 져서 벌칙 수행 중'],박용근:['어제 2차까지 감','해장국집에서 못 나옴'],김민하:['부산 내려감','본가에서 붙잡힘'],이장우:['버스를 탔는데 반대편 종점','구름 구경하다 늦음'],서세원:['다른 팀 경기와 겹침','어제 다른 팀에서 풀타임','다른 팀 유니폼을 챙겨 옴'],임동균:['첫째가 신발을 숨김','둘째 맞이 준비','애가 안 놔줌']}
const FOLKCLAIMS={
  event:{강민우:'진짜 가는 중이라며 사진 보냄',김승환:'지각자 맞히기 내기 모집 중',이도원:'이미 구장, 불 켜는 중',박용근:'해장하고 간다고 함',김민하:'"내 간다" 네 글자 남김',이장우:'버스에서 구름 세는 중',서세원:'다른 팀 유니폼 벗는 중',임동균:'첫째 신발 신기는 중'},
  train:{강민우:'왔다고 세 번 확인받음',김승환:'크로스바 맞히기에 커피 거는 중',이도원:'제일 먼저 와서 두 바퀴째',박용근:'물통에 든 건 보리차라고 함',김민하:'"마" 한마디로 공 달라고 함',이장우:'골대가 왜 하얀지 고민 중',서세원:'몸은 이미 풀려 있음, 어제부터',임동균:'벤치에 첫째 앉히는 중'},
  ready:{강민우:'"저 오늘 있습니다"라고 함',김승환:'첫 골 내기 마감 중',이도원:'파이팅 열두 번째',박용근:'뒤풀이 장소부터 물어봄',김민하:'"가입시더" 하고 먼저 나감',이장우:'공한테 인사하는 중',서세원:'"마음은 주말에 있다"고 함',임동균:'첫째한테 하이파이브 받는 중'},
  after:{강민우:'오늘 온 거 기록됐냐고 확인',김승환:'딴 커피 세는 중',이도원:'"다음 주도 파이팅" 벌써 외침',박용근:'생맥주 되는 집 검색 중',김민하:'국밥집 앞에서 기다림',이장우:'오늘 이긴 거냐고 물어봄',서세원:'내일 다른 팀 경기 있다고 함',임동균:'애 깨기 전에 귀가'},
  maybe:{강민우:'참석 눌렀다 뺐다 세 번째',김승환:'동전 던져서 정한다고 함',박용근:'오늘 밤에 달렸다고 함',김민하:'"함 보고" 라고만 함',이장우:'고양이 사진으로 답함',서세원:'두 팀 일정 비교 중',임동균:'첫째 낮잠에 달렸다고 함'}}
// About half the time they say what everybody expects them to say.
// [text, name]: only said while that other man is on the list as well.
function folkClaims(list,key,day){for(const x of list){let t=FOLKCLAIMS[key]?.[x.name];if(Array.isArray(t))t=list.some(q=>q.name===t[1])?t[0]:'';if(t&&seeded(day+key+x.name+'folk')()<.55)x.text=t}return list}
/* ---------- 뒤풀이 ---------- */
const atTable=n=>(c,p)=>p.who.includes(n)&&{z:n}
NIGHTS.push(
  {id:'toast',at:'store grill chicken',if:atTable('박용근'),t:'{z} 선수가 건배사를 시작했습니다. 벌써 네 번째입니다.',say:'a 건배사가 경기보다 깁니다 / z 마지막 한 번만요 / b 그 말도 네 번째입니다',pick:[['끝까지 듣는다','마지막 건배사가 제일 좋았습니다. 내용을 기억하는 사람은 없습니다.',{warm:5}],['3초 안에 하라고 한다','"할라!" "피뇨!" 끝났습니다. 박수가 더 컸습니다.',{mood:.08,who:{z:.06}}],['감독이 이어받는다','감독의 건배사는 전술 이야기였습니다. 잔이 다 식었습니다.',{know:3,mood:-.02}]]},
  {id:'paper',at:'soup grill chicken',if:atTable('김승환'),t:'{z} 선수가 계산을 두고 가위바위보를 하잡니다.',say:'z 저 오늘 심장 뛰는 소리 들으셨어요? / a 경기 때보다 크게요',pick:[['전원 참가시킨다',.5,['{a} 선수가 졌습니다. 운영비가 굳었습니다.',{money:6,who:{a:-.04,z:.08}}],['감독이 졌습니다. 지갑에서 영수증만 나왔습니다.',{mood:.14,trust:1}]],['{z} 선수와 감독만 붙는다',.5,['감독이 이겼습니다. {z} 선수가 "삼세판"을 외쳤습니다.',{who:{z:.06},mood:.08}],['졌습니다. {z} 선수가 영수증을 액자에 넣겠답니다.',{who:{z:.15},mood:.06}]],['오늘은 나눠서 낸다','{z} 선수가 제일 아쉬워했습니다. 김선엽 선수는 편안해 보입니다.',{who:{z:-.03},trust:1}]]},
  {id:'burnt',at:'soup grill',if:atTable('강민우'),t:'뭔가 타는 냄새가 납니다. 다들 {z} 선수를 봅니다. 불 옆에는 {a} 선수가 앉아 있습니다.',say:'z 저 물 마시고 있었는데요 / b 물 마시는 게 수상했습니다',pick:[['{z} 선수 편을 든다','{z} 선수가 감동했습니다. 1분 뒤 다시 놀림받았습니다.',{who:{z:.15}}],['같이 {z} 선수를 본다','"네, 제가 그랬습니다." 모두 쓰러졌습니다.',{warm:5,mood:.06}],['범인을 찾는다','{a} 선수가 집게를 슬쩍 내려놨습니다.',{mood:.07}]]},
  {id:'phone',at:'soup grill chicken',if:atTable('임동균'),t:'{z} 선수의 전화가 울립니다. 화면에 첫째 사진이 떴습니다.',say:'a 첫째가 저한테 "삼촌 졌지?"라고 했습니다 / z 관찰력이 좋습니다',pick:[['다 같이 인사한다','{n}명이 화면에 손을 흔들었습니다. 첫째가 놀라서 끊었습니다.',{mood:.12}],['조용히 하라고 한다','2분간 식당 전체가 조용했습니다. 사장님도 숨을 참으셨습니다.',{warm:4}],['집에 보내 준다','{z} 선수가 남은 고기를 포장해 갔습니다. 첫째 몫이랍니다.',{leave:'z',trust:1,mood:.03}]]},
  {id:'port',at:'song',if:atTable('김민하'),t:'{z} 선수가 예약 버튼을 눌렀습니다. 부산 노래만 다섯 곡입니다.',say:'a 저 부산 안 살아 봤는데 고향 생각이 났습니다 / z 다 그렇다',pick:[['어깨동무를 한다','전주부터 떼창이었습니다. 한강이 잠깐 바다처럼 보였습니다.',{warm:8,fit:-3}],['한 곡만 하자고 한다','"그라믄 제일 긴 걸로 하께요." 8분짜리였습니다.',{mood:.09}],['사투리로 불러 달라고 한다','{z} 선수가 "원래 사투리다"라고 했습니다. 맞는 말이었습니다.',{mood:.1,who:{z:.06}}]]})
/* ---------- on stage in December ---------- */
const OWNSPEECH={
  강민우:['오늘은 왔습니다. 박수 주세요.','참석해 주신 것만으로 감사합니다.'],김승환:['제가 받는다에 커피 세 잔 걸었습니다. 감사합니다.','본인한테 거는 건 무효입니다.'],이도원:['감사합니다!! 내년에도!! 파이팅!!','소감 2초, 신기록입니다.'],박용근:['술을 좋아하는 게 아닙니다. 여러분을 좋아하는 겁니다. 술도 좋아합니다.','잔 들고 올라오셨네요.'],김민하:['상 같은 거 안 받아도 되는데. 빨리 주소.','손이 먼저 나오셨습니다.'],이장우:['여기 콘센트가 열네 개입니다. 감사합니다.','세고 계셨어요?'],이준희:['나이순으로 주는 상인 줄 알았습니다.','그래서 몇 년생이신데요?'],서세원:['어제 다른 팀 송년회도 다녀왔습니다. 여기 고기가 더 맛있습니다.','거기서도 그렇게 말씀하셨죠?'],임동균:['애가 깨기 전에 짧게 하겠습니다. 감사합니다.','지금 전화 오는데요.']}
