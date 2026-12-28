/* 형제와 사장님. Two things everybody in the club knows: 이준희 is the elder brother of head coach 이건희, and 강민우 runs the barbecue place where 김민주 works part-time.
   Words only. To drop a joke, delete its line. */
const BROS=['이준희','이건희'],SHOP=['강민우','김민주'],bothIn=(l,[a,b])=>l.includes(a)&&l.includes(b)
const shopTalk=o=>folk(SHOP[0],{...o,if:(c,f)=>f.pool.includes(SHOP[1])&&(!o.if||o.if(c,f))&&{y:SHOP[1]}})
BOOK.push(
  folk(BROS[0],{id:'kBro',at:'mid three after',say:[
    'a 코치님이랑 {z} 님 진짜 형제세요? / z 네 / K 그렇다 / b 누가 형이에요? / z 제가요 / K 코치는 나다',
    'z 건희야, 엄마가 이번 명절에 전 부치러 일찍 오래 ^raw / K 여기 올리지 마라 / z 여기가 답이 제일 빨라 ^raw / a 코치님 전도 부치세요? / K 하체로 부친다',
    'z 건희야, 그 풋살화 내 건데 ^raw / K 물려준다고 했다 / z 그건 초등학교 때 얘기고 ^raw / K 기한은 없었다',
    'a 코치님은 훈련 때 형도 안 봐주세요? / K 안 봐준다 / z 어릴 때 게임기 안 빌려준 거 지금 갚고 있습니다 / b 얼마나 남았어요? / z 이자만 내는 중입니다']}),
  folk(BROS[0],{id:'kBroLoss',at:'after',if:lastRes('l'),say:['z 엄마한테 전화 왔다. 오늘 졌냐고 ^raw / K 뭐라고 했나 / z 코치가 문제라고 했지 ^raw / K 형 / a 가족 단톡방 가서 하세요']}),
  folk(BROS[0],{id:'kBroLeg',at:'eve train0',k:'call',rest:9,say:['z 감독님, 건희가 저만 하체를 두 배 시킵니다 ^raw / K 형이라서 봐주는 중이다 / a 봐주는 게 두 배예요? / L 감독님, 집안일이지만 정해 주셔야 할 것 같습니다'],
    quiet:'K 답이 없으시면 세 배다 / z 감독님? ^raw',pick:[['구장에서는 코치 말이 법입니다.','K 들었나 / z 엄마한테 말한다 ^raw / K 두 배만 해라',{know:2}],['형은 한 번만 하시죠.','z 역시 감독님 ^raw / K 그럼 내가 나머지를 한다 / a 코치님이 왜요 / K 집안 몫이다',{mood:.08}],['둘이 같이 하세요. 똑같이요.','z 하나 / K 둘 / a 둘이 속도가 똑같네요 / b 저건 형제가 맞습니다',{mood:.06,know:1}]]}),
  shopTalk({id:'kShop',at:'mid three eve',say:[
    'y 사장님, 오늘 마감 제가 합니까? ^raw / z 너 내일 경기잖아 ^raw / y 사장님도 내일 경기잖아요 ^raw / z ...그럼 누가 하냐 ^raw / a 문은 잠그고 오세요',
    'z 저 이번에 못 갈 수도 있습니다. 가게에 단체 예약이 들어와서요 / y 사장님, 그 단체가 저희 팀입니다 ^raw / z 아 / a 오시는 거네요',
    'y 사장님, 경기 뛰는 시간도 시급 나옵니까? ^raw / z 나도 같이 뛰는데 누가 주냐 ^raw / b 그럼 가게는 지금 누가 봐요? / z ... / y 문에 "경기 중" 붙이고 왔습니다 ^raw',
    'y 3번 테이블 계산이요!! ^raw / a 여기 3번 테이블 없는데요 / y 죄송합니다. 가게 방인 줄 알았습니다 ^raw / z 얼마 나왔는데 ^raw',
    'a {z} 님 가게 가면 서비스 주세요? / z 그럼요 / y 지난번에 계란찜 드렸다가 제가 혼났습니다 ^raw / z 다섯 개를 줬잖아 ^raw']}),
  shopTalk({id:'kShopAfter',at:'after',say:['a {z} 님 어제 뛰고 바로 출근하셨어요? / z 네. 숯불 앞에서 회복 훈련 중입니다 / y 저는 불판 닦으면서 하체 하고 있습니다 ^raw / K 좋다','y 사장님, 저 어제 근육통이라 상추만 씻겠습니다 ^raw / z 나도 상추 씻으려고 했는데 ^raw / a 고기는 누가 구워요?']}),
  shopTalk({id:'kShopCall',at:'mid after',k:'call',rest:9,say:['L 다음 회식 장소 받습니다 / a {z} 님 가게요 / b 저도 {z} 님 가게요 / z 저희 가게로 오시면 저는 그날 일하는 건데요 / y 저도요 ^raw'],
    quiet:'z 답이 없으시니 일단 자리는 빼 두겠습니다',pick:[['사장님은 앉아 계세요. 저희가 굽습니다.','z 불안해서 못 앉아 있습니다 / y 제가 옆에서 볼게요 사장님 ^raw / a 저희 믿으세요 / z 지난번에 불판 두 개 태우셨잖아요',{mood:.1}],['매출은 올려 드려야죠. 거기로 갑니다.','z 감사합니다. 서비스는 없습니다 / y 있습니다 ^raw / z 없다 ^raw',{mood:.08}],['두 사람도 쉬어야죠. 다른 데로 갑니다.','z 감독님... / y 감독님... ^raw / a 두 분 지금 우세요?',{mood:.07}]]}))
/* ---------- on the day ---------- */
EVENTS.push(
  {of:[BROS[0]],pair:BROS,t:'{a} 선수와 {b} 코치가 같은 차로 왔는데 둘 다 말이 없습니다. 내비를 믿느냐 마느냐로 싸웠답니다.',c:[['둘이 패스를 시킨다','pass','말은 안 하는데 서로 어디 있는지는 압니다. {a}, {b} 형제의 패스가 좋아졌습니다.'],['어머님께 전화드린다고 한다','lift','3초 만에 화해했습니다. 지금까지 본 것 중 가장 빠른 공수 전환입니다.']]},
  {of:[SHOP[0]],pair:SHOP,t:'{a} 선수가 "물 좀" 하자 {b} 선수가 "네, 사장님!" 하고 뛰어갔습니다. 여기는 구장입니다.',c:[['여기서는 같은 선수라고 한다','lift','"네, 알겠습니다. 사장님, 물 여기요." 안 고쳐졌습니다. 다들 웃었습니다.'],['오늘은 서로 바꿔 보라고 한다','run','{a} 선수가 물을 날랐고 {b} 선수는 앉아서 받았습니다. 둘 다 생각보다 많이 뛰었습니다.']]},
  {of:[SHOP[0]],t:'고깃집을 하는 {a} 선수가 아이스박스를 들고 왔습니다. 안에 목살이 있습니다.',c:[['경기 전에 조금만 굽는다','feast','조금이 아니었습니다. 사기는 올랐는데 몸이 무겁습니다.'],['끝나고 굽자고 한다','drill','{a} 선수가 아이스박스를 골대 옆에 두고 슈팅 연습을 했습니다. 집중력이 남다릅니다.']]})
Object.assign(FOLKWHY,{강민우:[...FOLKWHY.강민우,'가게에 단체 손님이 안 감','숯이 늦게 와서 가게에 묶임'],김민주:['사장님이 대타를 못 구함','가게 마감 당번','불판 닦는 중'],이준희:['동생만 보내고 본인은 잠듦','어머니 심부름']})
for(const [k,o] of Object.entries({event:{김민주:'앞치마 벗는 중이라고 함',이준희:'"건희 태우고 간다"라고 함'},train:{김민주:'물병을 쟁반에 받쳐 나르는 중',이준희:'동생이 시킨 하체를 하나씩 빼먹는 중'},ready:{김민주:'"주문하시겠어요"가 먼저 나옴',이준희:'코치 지시를 "응, 건희야"로 받음'},after:{김민주:'바로 가게로 출근하는 중',이준희:'차에서 동생 기다리는 중',강민우:'가게 불 피우러 감'},maybe:{김민주:'근무표 확인하고 말한다고 함',이준희:'동생한테 물어보라고 함'}}))Object.assign(FOLKCLAIMS[k],o)
/* ---------- at the table ---------- */
NIGHTS.push(
  {id:'ownShop',at:'grill',if:(c,p)=>p.who.includes(SHOP[0])&&{z:SHOP[0]},t:'오늘 고깃집은 {z} 선수의 가게입니다. 손님으로 앉았는데 주문 벨이 울릴 때마다 일어납니다.',say:'a 사장님 여기 상추요 / z 네, 갑니다 / b 앉으세요. 오늘은 손님이잖아요',pick:[['오늘은 손님이라고 앉혀 둔다','3분 앉아 있다가 옆 테이블 불판을 갈아 주고 왔습니다.',{warm:3,mood:.05,who:{z:.1}}],['집게를 맡긴다','한 점도 안 탔습니다. 다들 말없이 먹었습니다. 이 팀이 조용한 건 처음입니다.',{warm:4,mood:.09}],['서비스를 부탁한다','계란찜이 나왔습니다. 영수증에도 나왔습니다.',{money:-1,mood:.06}]]},
  {id:'shopShift',at:'grill',if:(c,p)=>bothIn(p.who,SHOP)&&{z:SHOP[0],y:SHOP[1]},t:'쉬는 날인 {y} 선수가 어느새 앞치마를 두르고 주문을 받고 있습니다. {z} 사장님은 못 본 척합니다.',say:'y 몸이 먼저 움직였습니다 / z 시급은 안 나온다 / a 사장님 그건 너무하세요',pick:[['앞치마를 벗긴다','{y} 선수가 앉았습니다. 손은 계속 빈 그릇을 쌓고 있습니다.',{warm:3,who:{y:.12}}],['{z} 사장님에게 앞치마를 넘긴다','사장님이 직접 서빙했습니다. {y} 선수가 벨을 다섯 번 눌렀습니다.',{mood:.12,who:{y:.1,z:-.03}}],['그대로 두고 주문한다','목살 4인분이요. 주문이 정확하고 빨랐습니다.',{mood:.05,fit:1}]]},
  {id:'broBite',at:'grill soup chicken',if:(c,p)=>bothIn(p.who,BROS)&&{z:BROS[0]},t:'마지막 한 점을 두고 {z} 선수와 이건희 코치의 젓가락이 동시에 멈췄습니다. 형제끼리는 이걸 30년째 하고 있습니다.',say:'z 건희야 먹어라 / K 형 먹어라 / a 그 사이에 제가 먹었습니다',pick:[['형에게 준다','{z} 선수가 반을 잘라 동생에게 줬습니다. 크기는 달랐습니다.',{warm:4,who:{z:.08}}],['코치에게 준다','이건희 코치가 하체로 간다며 먹었습니다. {z} 선수가 어머니께 문자를 보냈습니다.',{mood:.07}],['한 판 더 시킨다','평화가 왔습니다. 통장은 아닙니다.',{money:-3,warm:3,mood:.06}]]})
/* ---------- in the match ---------- */
// One made it and the other scored: the bench has something to say.
const KINGOAL={bro:['형제가 합작했습니다. 하이파이브는 안 합니다. 집에서도 안 합니다.','형제 골입니다. 가족 단톡방에 먼저 올라갑니다.'],serve:['사장님이 차려 주고 알바생이 넣었습니다. 메뉴는 골입니다.','사장님 도움, 알바생 골. 오늘은 시급이 오를 것 같습니다.'],carry:['알바생이 나르고 사장님이 넣었습니다. 주문 나왔습니다.','알바생 도움에 사장님 골입니다. 마감은 사장님이 하기로 했습니다.'],
  pals:['친구가 주고 친구가 넣었습니다. 부르지도 않았는데 거기 있었습니다.','친구끼리 합작한 골입니다. 저녁은 넣은 쪽이 삽니다.','친구 골입니다. 고맙다는 말은 안 합니다. 등만 한 대 쳤습니다.'],desk:['회사 동료 합작 골입니다. 보고도 결재도 필요 없었습니다.','직장에서 맞춘 호흡이 여기서 나왔습니다. 야근 수당은 없습니다.']}
const kinGoal=(who,help)=>{const k=bothIn([who,help],BROS)?'bro':isPal(who,help)?'pals':bothIn([who,help],DESK)?'desk':who===SHOP[1]&&help===SHOP[0]?'serve':who===SHOP[0]&&help===SHOP[1]?'carry':'';return k?pickOne(KINGOAL[k]):''}
/* ---------- 응원 팀, 전 회장님, 무리수, 더블체크 ----------
   강민우 was president of the club in 2026 and supports Chelsea; 이도원 supports Manchester United and is the one who checks twice that everybody knows when to be where;
   나호상 supports Tottenham and suffers for it; 최정주 goes for the joke even when it is a bad idea, and is quick to say sorry.
   Nothing here says how a real club has played: only how its supporter feels about it. */
const PREZ='강민우',UNITED='이도원',SPURS='나호상',PUNNER='최정주'
Object.assign(CHATTERS,{
  spurs:{own:true,name:'토트넘 팬형',note:'주말이 지나면 말수가 줄어듭니다. 이유는 묻지 않습니다.',say:.9,re:{any:['저는 괜찮습니다. 단련돼 있습니다','그 정도는 아무것도 아닙니다. 저 토트넘 팬입니다','월요일에는 작게 말해 주세요'],plan:['이기는 축구가 보고 싶습니다. 제가 뛰어서라도요','내일은 제 주말을 구해 주세요'],w:['이기는 기분이 이런 거였죠','이 팀 응원하길 잘했습니다. 이 팀이요'],l:['괜찮습니다. 저는 익숙합니다','지는 주말은 제가 선배입니다. 물부터 드세요'],food:['축구 안 틀어 주는 집이면 갑니다'],sad:['저도 월요일마다 그렇습니다. 지나갑니다']}},
  muri:{own:true,name:'무리수형',note:'던지고 나서 생각합니다. 사과는 아주 빠릅니다.',say:1.2,re:{any:['방금 하나 떠올랐는데 참겠습니다','이건 아니었나 봅니다. 죄송합니다','무리수 하나만 던져도 될까요','참으려고 했는데 손이 먼저 쳤습니다'],plan:['내일 드립은 세 개까지만 준비하겠습니다'],w:['이겼으니까 하나만 봐주세요'],l:['오늘은 조용히 있겠습니다. 하나 있긴 합니다'],food:['고기 앞에서는 안 하겠습니다. 아마도요'],sad:['웃겨 드리고 싶은데 지금 있는 게 다 별로입니다']}}})
// These two were given a habit later than the rest. Nobody else's is dealt anew because of it.
const LATEFOLK={[SPURS]:['spurs','mood'],[PUNNER]:['muri','pun']}
const presOf=c=>yearOf(c.season)===2027?'작년':'2026년',two2=n=>String(n).padStart(2,'0')
// The gathering before the next match: ten minutes to the hour. The other time is the slip of the finger the club still laughs about.
const gather=c=>{const d=dateOf(c),h=hourOf(c);return {dd:(d.getMonth()+1)+'/'+d.getDate(),gp:groundOf(c).name,gt:two2(h-1)+':50',lt:two2(h+1)+':50',lx:two2(h+1)+':49'}},inSeason=f=>f.month<5||f.month>6
BOOK.push(
  /* 이도원 */
  {id:'kCheck',at:'eve',k:'squad',rest:3,if:c=>gather(c),say:[
    'D 내일 {dd} {gp} {gt} 집합입니다!! 지각 체크는 {lt}부터 할게요!! / a 두 시간 봐주시는 거예요? / b 그럼 저는 {lx}에 가겠습니다 / D {gt}입니다!! 손이 미끄러졌습니다!! 늦지 마세요!!',
    'D 내일 {gt} {gp} 집합, 한 번 더 확인드립니다!! / a 아까 공지에 있던데요 / D 더블체크입니다!! / b 그럼 세 번째 확인은 누가 해요? / D 그것도 저입니다!!',
    'a 내일 몇 시 집합이에요? / D {gt}입니다!! 벌써 세 번 올렸습니다!! / a 트레이너님만 믿고 안 읽었습니다 / D 그럼 네 번째입니다!! {gt}입니다!!']},
  {id:'kCheckCold',at:'eve',k:'squad',rest:5,if:c=>isCold(c)&&gather(c),say:['D 내일 {gt} 집합입니다!! 날씨가 떨어졌으니 따뜻하게 입고 오시고 늦지마세ㅕ요!! / a 세ㅕ요? / D 손이 얼었습니다!! / b 장갑부터 끼세요']},
  {id:'kThanks',at:'after',k:'squad',rest:7,say:['L 어제도 집합 확인은 이도원 트레이너가 다 했습니다 / a 감사합니다 / b 감사합니다 / D 별말씀을요!! 그럼 다음 주 집합은!! / a 벌써요?']},
  {id:'kUnited',at:'mid',k:'daily',rest:6,if:(c,f)=>inSeason(f)&&hereIs(PREZ,f),say:[
    'D 맨유는 돌아옵니다!! / z 작년에도 들었습니다 / D 올해도 말씀드립니다!! / a 첼시는요? ^raw / z 저희는 조용히 응원합니다 / b 지금 유니폼 입고 계시잖아요',
    'a {z} 님 파란 목도리 하고 오셨던데요 / D 빨간 게 더 따뜻합니다!! / z 색이랑 상관없습니다 / b 두 분은 같은 편으로 뛰셔도 돼요? / K 같은 편이다. 할라피뇨다']},
  /* 셋이 모이면 */
  {id:'kEpl',at:'mid three',k:'daily',rest:5,if:(c,f)=>inSeason(f)&&hereIs(PREZ,f,SPURS),say:[
    'D 다들 주말에 맨유 경기 보셨습니까!! / z 저는 첼시 봤습니다 / y 저는 일찍 잤습니다 / a 토트넘도 하지 않았어요? / y 그래서 일찍 잤습니다',
    'a 저희 팀이 프리미어리그 팀이면 어디 같아요? / D 맨유입니다!! / z 첼시입니다 ^raw / y 토트넘만 아니면 됩니다 / K 망원유수지다',
    'L 회식 자리 배치입니다. 첼시 테이블, 맨유 테이블 / a {y} 님은요? / L 회복 테이블입니다 / y 감사합니다. 거기 앉겠습니다',
    'z {y} 님, 첼시로 오세요. 자리 있습니다 / y 그건 선 넘으셨습니다 / D 맨유도 있습니다!! / y 저 그냥 아플게요']},
  /* 나호상 */
  folk(SPURS,{id:'kSpurs',at:'mid three',if:(c,f)=>inSeason(f),say:[
    'a {z} 님 주말에 축구 보셨어요? / z 봤는데 안 봤습니다 / b 토트넘이요? / z 그 단어는 수요일부터 써 주세요',
    'a 요즘 스트레스 어떻게 푸세요? / z 풋살이요 / a 그럼 어디서 받으세요? / z 토트넘이요 / b 축구로 받아서 풋살로 푸시네요',
    'z 저 오늘부터 축구 끊습니다 / a 토트넘 다음 경기 언제예요? / z 토요일 밤 11시 반이요 / b 바로 나오시네요',
    'a {z} 님 요즘 말씀이 없으시네요 / b 토트넘 팬이시잖아요 / a 아 / z 다들 그 "아"를 하시더라고요']}),
  folk(SPURS,{id:'kSpursWon',at:'after',rest:7,if:lastRes('w'),say:['z 이기는 축구가 이렇게 좋은 거였네요 / a {z} 님 지금 우세요? / z 응원하는 팀이 이긴 게 오랜만이라서요 / b 저희가 더 잘하겠습니다']}),
  folk(SPURS,{id:'kSpursLost',at:'after',rest:7,if:lastRes('l'),say:['a 어제 너무 아쉬웠습니다 / z 괜찮습니다. 저는 지는 주말에 단련돼 있습니다 / b 위로가 되네요 / z 토트넘 얘기는 아니었습니다 / a 아무도 안 했는데요']}),
  /* 강민우 */
  folk(PREZ,{id:'kPrez',at:'mid three',rest:6,if:c=>({pr:presOf(c)}),say:[
    'a {pr} 회장님, 조끼 어디 있는지 아세요? / z 저 이제 평회원입니다 / b 인수인계는 하셨죠? / z 조끼가 있다는 것까지는 했습니다',
    'L {pr} 회의록 정리했습니다 / a 뭐라고 적혀 있어요? / L "회장님 불참"이 제일 많습니다 / z 위임하고 있었습니다',
    'a 회장님! / z 네 / b 아직도 대답하시네요 / z 습관입니다. 안 그래야 하는데요',
    'a {z} 님이 회장님이셨어요? / b 네. 2026년이요 / a 업적이 뭐예요? / z 아무도 안 나갔습니다 / b 그거 큰 겁니다']}),
  /* 최정주 */
  folk(PUNNER,{id:'kMom',at:'after',k:'match',rest:2,if:(c,f)=>!!f.mom&&f.mom!==PUNNER&&f.pool.includes(f.mom)&&{y:f.mom},say:[
    'z 어제의 우리 팀 엄마, {y}..! ^raw / y 저 아들인데요 / z MOM이시잖아요. Mom으로 좀 꾸며봤읍니다 ^raw / * 14초 동안 답이 없습니다. / z 죄송.. ^raw',
    'z 어제 경기 엄마 발표하겠습니다. {y} 님입니다 ^raw / a 또 엄마예요? / z MOM이니까요 / y 그럼 다들 밥은 먹고 다니세요 / z 받아 주신 분은 처음입니다',
    'a 어제 MOM 누구예요? / z {y} 님이요. 저희 엄마요 / y 그렇게 부르지 말아 주세요 / z 네, 어머님 ^raw']}),
  folk(PUNNER,{id:'kMomSelf',at:'after',k:'match',rest:2,if:(c,f)=>f.mom===PUNNER,say:['a 어제 MOM {z} 님이에요 / b 그럼 {z} 님이 엄마네요 / z 제가 당하니까 이상하네요 / a 이제 아셨죠? / z 죄송합니다. 다음에 또 하겠습니다']}),
  folk(PUNNER,{id:'kMuri',at:'mid three eve',rest:4,say:[
    'z 저희 팀이 왜 강한지 아세요? / a 왜요? / z 할라피노(No) 패배니까요 / K 하체 열 개 / z 네, 죄송합니다',
    'z 골대가 왜 골대인지 아세요? / a 모르겠는데요 / z 골이 대기하는 곳이라서요 / * 21초 동안 답이 없습니다. / z 이번 건 제가 좀 무리했습니다',
    'z 수비수가 제일 좋아하는 계절이 뭘까요 / a 뭔데요? / z 아직 답을 못 정했습니다 / b 완성하고 올려 주세요',
    'a {z} 님, 방금 그건 무리수예요 / z 무리수는 원래 끝이 없습니다 / b 그래서 걱정입니다 / z 소수점 아래까지 준비했습니다',
    'L {z} 님 드립 심의 결과입니다. 다섯 건 중 한 건 통과입니다 / z 어떤 게 통과됐어요? / L "죄송합니다"요']}))
EVENTS.push(
  {of:[SPURS],t:'{a} 선수가 멍하니 앉아 있습니다. 새벽에 토트넘 경기를 봤답니다. 결과는 아무도 묻지 않습니다.',c:[['말없이 어깨를 두드린다','lift','"감독님, 오늘 우리는 이기죠?" 다들 웃었고 {a} 선수도 조금 웃었습니다.'],['그 마음을 공에 담으라고 한다','drill','{a} 선수의 슛이 평소보다 셌습니다. 골키퍼가 무슨 일 있느냐고 물었습니다.']]},
  {of:[UNITED],t:'{a} 선수가 명단을 들고 인원을 셉니다. 집합 시간 10분 전인데 벌써 세 번째입니다.',c:[['같이 센다','lift','둘이 셌는데 숫자가 다릅니다. 다시 보니 감독을 빼고 셌습니다.'],['오늘은 앉아서 쉬라고 한다','rest','{a} 선수가 앉았다가 30초 만에 일어났습니다. "한 명이 화장실에 있습니다!!" 그래도 나머지는 푹 쉬었습니다.']]},
  {of:[PREZ],t:'상대 팀이 {a} 선수를 보고 "회장님"이라고 불렀습니다. 2026년에 회장이었습니다.',c:[['회장님께 한 말씀 부탁한다','lift','"평회원으로 열심히 하겠습니다." 말은 짧았고 박수는 길었습니다.'],['조끼를 나눠 달라고 한다','humble','{a} 선수가 조끼를 나눠 줬습니다. 회장일 때도 이건 직접 했답니다.']]},
  {of:[PUNNER],t:'작전 회의 중에 {a} 선수가 손을 들었습니다. "오늘은 골 때리게 이기시죠." 3초 동안 조용했습니다.',c:[['웃어 준다','lift','{a} 선수가 "하나 더 있는데요"라고 했습니다. 다들 서둘러 몸을 풀러 나갔습니다.'],['골로 보여 달라고 한다','star','"네, 죄송합니다." 사과는 빨랐고 눈빛은 진지했습니다.']]})
Object.assign(FOLKWHY,{[PREZ]:[...FOLKWHY[PREZ],'새벽까지 첼시 경기를 봄'],[SPURS]:['새벽 축구를 보고 못 일어남','축구를 잠시 쉬고 싶다고 함','주말의 충격이 아직 남음'],[PUNNER]:['드립 사과문 작성 중','늦잠, 변명은 준비 중']})
for(const [k,o] of Object.entries({event:{[SPURS]:'토트넘 얘기 금지라고 함',[PUNNER]:'드립 세 개 준비했다고 함',[UNITED]:'명단 들고 인원 세 번째 세는 중'},train:{[SPURS]:'공에 화풀이하는 중',[PUNNER]:'방금 드립에 사과하고 다니는 중'},ready:{[SPURS]:'"우리는 이기죠?"라고 물어봄',[PUNNER]:'파이팅 구호로 말장난하는 중'},after:{[SPURS]:'토트넘 경기 시간 확인 중',[PUNNER]:'"엄마" 뽑는 중',[UNITED]:'다음 주 집합 시간 벌써 공지함'},maybe:{[SPURS]:'새벽 경기 결과에 달렸다고 함',[PUNNER]:'"갈까 말까 말까말까"라고 답함'}}))Object.assign(FOLKCLAIMS[k],o)
NIGHTS.push(
  {id:'eplTable',at:'grill chicken',if:(c,p)=>[PREZ,SPURS,UNITED].every(n=>p.who.includes(n))&&{z:PREZ,y:SPURS},t:'가게 텔레비전에서 축구가 나옵니다. {z} 선수는 첼시, 이도원 선수는 맨유, {y} 선수는 채널을 돌리고 싶어 합니다.',say:'y 사장님, 혹시 야구는 안 하나요 / z 조금만 더 보시죠 / a {y} 님 눈 감고 계시는데요',pick:[['그냥 본다','{z} 선수와 이도원 선수가 번갈아 일어났습니다. {y} 선수는 묵묵히 고기를 구웠습니다. 제일 잘 구웠습니다.',{warm:4,mood:.07}],['채널을 돌려 준다','바둑이 나왔습니다. {y} 선수가 제일 집중해서 봤습니다.',{who:{y:.14},mood:.04}],['오늘 우리 경기 영상을 튼다','{n}명이 조용히 봤습니다. 옆 테이블도 같이 봤습니다. 박수가 조금 나왔습니다.',{know:2,mood:.06}]]},
  {id:'punRound',at:'grill soup chicken store',if:(c,p)=>p.who.includes(PUNNER)&&{z:PUNNER},t:'{z} 선수가 숟가락을 마이크처럼 들었습니다. 다들 말리려고 했지만 늦었습니다.',say:'z 오늘의 엄마를 발표하겠습니다 / a 하지 마세요 / b 벌써 일어나셨어요',pick:[['끝까지 듣는다','네 개를 했고 하나가 웃겼습니다. {z} 선수는 세 번 사과했습니다.',{warm:4,mood:.08,who:{z:.1}}],['한 개만 허락한다','고르는 데 7분이 걸렸습니다. 고른 게 제일 별로였습니다.',{mood:.1}],['{a} 선수에게 심사를 맡긴다','{a} 선수가 옐로카드를 들었습니다. {z} 선수가 깨끗이 인정했습니다.',{mood:.07,who:{z:.04,a:.04}}]]})
/* ---------- 친구와 회사 동료 ----------
   이성주 and 이장우 are friends, 임동균 and 함동지 are friends, 박용근 and 유승헌 work at the same company. PALS and DESK stand in players.js.
   Friends of the same age talk plainly to each other; the two from the office stay polite, out of habit. */
const [LEES,DONGS]=PALS,duoTalk=(pair,o)=>folk(pair[0],{...o,if:(c,f)=>f.pool.includes(pair[1])&&(!o.if||o.if(c,f))&&{y:pair[1]}})
BOOK.push(
  /* 이성주, 이장우 */
  duoTalk(LEES,{id:'kLees',at:'mid three eve',say:[
    'a {z} 님이랑 {y} 님 형제세요? 두 분 다 이씨라서요 / z 친구입니다 / y 친구입니다 / b 대답이 동시에 나오는데요 / K 진짜 형제는 저렇게 안 맞는다',
    'y 성주야, 문어는 심장이 세 개래 ^raw / z 그걸 왜 지금 말해 ^raw / y 너한테 제일 먼저 말하는 거야 ^raw / a 저희도 다 봤습니다',
    'y 성주야, 어디야? ^raw / z 네 옆 ^raw / y 아 ^raw / a 두 분 지금 같이 계세요? / z 네. 옆에 앉아서 저한테 톡을 보내네요',
    'a {z} 님은 {y} 님 말을 어떻게 다 알아들으세요? / z 반만 듣습니다 / a 나머지 반은요? / z 본인도 모릅니다 / y 맞습니다']}),
  duoTalk(LEES,{id:'kLeesAfter',at:'after',say:['z 장우야, 내가 뛰면 앞에 주라고 ^raw / y 줬잖아 ^raw / z 내가 지나간 다음에 줬잖아 ^raw / y 네가 너무 빨랐던 거지 ^raw / a 싸우는 줄 알았는데 칭찬으로 끝났네요','y 성주야, 어제 내가 찬 거 봤어? ^raw / z 어느 쪽으로 찬 거? ^raw / y 위로 ^raw / z 봤지. 한참 봤지 ^raw / b 저도 한참 봤습니다']}),
  /* 임동균, 함동지 */
  duoTalk(DONGS,{id:'kDongs',at:'mid three eve',say:[
    'a {z} 님, {y} 님, 이름에 다 "동"이 들어가네요 / z 그래서 친구입니다 ^raw / y 그래서는 아닙니다 ^raw / L 단톡방에서 "동"을 검색하면 세 명이 나옵니다 / b 한 명은 누구예요? / L 접니다',
    'z 동지야, 나 애 재우고 나갈게. 10분만 ^raw / y 그 10분 지난주에도 들었다 ^raw / z 이번엔 진짜야 ^raw / y 두 바퀴 돌고 있을게 ^raw',
    'y 동균아, 참석 눌렀냐? ^raw / z 결재 중이야 ^raw / a {y} 님이 집에 대신 말씀해 주시면 안 돼요? / y 제 이름이 나오면 더 안 됩니다',
    'a 두 분은 언제부터 친구셨어요? / y 기억이 안 납니다 / z 저도요 / b 그 정도면 진짜 친구네요']}),
  duoTalk(DONGS,{id:'kDongsCall',at:'eve train0',k:'call',rest:9,say:['y 감독님, 저 동균이랑 같은 조로 넣어 주세요. 친구입니다 ^raw / z 저는 상관없습니다 ^raw / y 야 ^raw'],
    quiet:'y 답이 없으시니 그냥 옆에 서 있겠습니다',pick:[['같은 조로 넣겠습니다.','y 감사합니다 / z 감사합니다 / a {z} 님은 상관없으시다면서요',{mood:.08}],['다른 조로 넣겠습니다. 그래야 둘 다 뜁니다.','y 동균아, 봐주지 마라 ^raw / z 너나 봐주지 마 ^raw / K 훈련이 저절로 된다',{know:2}],['가위바위보로 정하세요.','y 이겼습니다 / z 졌습니다 / a 이긴 사람이 같은 조예요, 다른 조예요? / y 그건 안 정했습니다',{mood:.06}]]}),
  /* 박용근, 유승헌 */
  duoTalk(DESK,{id:'kDesk',at:'mid three',say:[
    'a 두 분은 회사에서 무슨 얘기 하세요? / z 풋살 얘기요 / a 그럼 여기서는요? / y 회사 얘기요 / b 언제 쉬세요?',
    'z 내일 뵙겠습니다 ^raw / y 네, 내일 뵙겠습니다 ^raw / a 내일 경기 없는데요? / y 회사에서요 ^raw / b 아',
    'z 내일 회의 10시로 바뀌었습니다 / y 네, 확인했습니다 ^raw / a 저도 가야 돼요? / z 방을 잘못 썼습니다. 회사 얘기입니다 / b 저는 벌써 참석 눌렀는데요',
    'a {y} 님, {z} 님 회사에서도 저래요? / y 회사에서는 아주 조용하십니다 ^raw / z 아꼈다가 여기서 다 쓰는 겁니다']}),
  duoTalk(DESK,{id:'kDeskAfter',at:'after',say:['z 오늘 회사 계단을 뒤로 내려갔습니다 / y 저도요. 둘이 똑같이 내려왔습니다 / a 회사 분들이 뭐래요? / z 무슨 훈련이냐고요 / K 하체다']}),
  duoTalk(DESK,{id:'kDeskCall',at:'after mid',k:'call',rest:9,say:['z 감독님, 이번 회사 회식이 저희 뒤풀이랑 같은 날입니다 / y 저도 같은 회식입니다 ^raw / a 그럼 두 분이 한꺼번에 빠지시네요 / z 정해 주시면 따르겠습니다 ^raw'],
    quiet:'z 답이 없으셔서 일단 둘 다 간다고 했습니다',pick:[['회사 먼저 가세요. 저희는 매주 봅니다.','z 1차만 하고 오겠습니다 / y 저는 {z} 님만 따라가겠습니다 / a 그럼 두 분은 2차부터네요',{mood:.06}],['회사 회식을 이쪽으로 옮기시죠.','z 물어봤더니 할라피뇨가 뭐냐고 하십니다 / y 매운 거라고 했습니다 / a 틀린 말은 아니네요',{mood:.1}],['풋살도 업무라고 해 보세요.','y 결재 올렸습니다 / z 반려됐습니다 / a 회사가 일이 빠르네요',{mood:.07}]]}))
EVENTS.push(
  {of:[LEES[1]],pair:[LEES[1],LEES[0]],t:'{a} 선수가 {b} 선수에게 구름 얘기를 10분째 하고 있습니다. {b} 선수는 고개만 끄덕입니다. 둘은 친구입니다.',c:[['둘이 짝지어 패스를 시킨다','pass','말은 반만 통하는데 패스는 다 통합니다. {a}, {b} 선수의 호흡이 좋아졌습니다.'],['옆에 앉아서 같이 듣는다','lift','토끼 모양 구름이었습니다. 감독도 고개를 끄덕였습니다.']]},
  {of:[DONGS[0]],pair:DONGS,t:'{a} 선수가 신발 끈을 묶는 동안 {b} 선수가 옆에서 기다립니다. 세 번째 풀렸습니다. 친구라서 기다려 주는 겁니다.',c:[['둘이 같이 뛰고 오라고 한다','run','나란히 두 바퀴를 뛰었습니다. 아무도 먼저 힘들다고 하지 않아서 둘 다 힘듭니다.'],['둘이 1대1을 시킨다','drill','친구끼리는 봐주지 않습니다. 무승부였는데 둘 다 자기가 이겼다고 합니다.']]},
  {of:[DESK[0]],pair:DESK,t:'{a}, {b} 선수가 나란히 도착했습니다. 회사 동료입니다. 첫인사가 "고생하셨습니다"입니다. 아직 시작도 안 했습니다.',c:[['퇴근은 경기가 끝나고 하라고 한다','lift','둘이 동시에 시계를 봤습니다. 직장인의 눈빛입니다.'],['오늘 작전 회의를 맡긴다','study','안건 세 개에 결론이 하나 나왔습니다. 3분 걸렸습니다. 회사에서도 이랬으면 좋겠답니다.']]})
Object.assign(FOLKWHY,{[LEES[0]]:['장우가 깨워 준다고 했음','장우 말을 반만 들어서 날짜를 놓침'],[LEES[1]]:[...FOLKWHY[LEES[1]],'성주한테 말했으니 다 아는 줄 앎'],[DONGS[1]]:['동균이 차를 얻어 타려다 놓침','동균이가 내일이라고 했음'],[DESK[0]]:[...FOLKWHY[DESK[0]],'회사 일이 안 끝남'],[DESK[1]]:['회사 일이 안 끝남','동료한테 붙잡혀 야근 중']})
for(const [k,o] of Object.entries({
  event:{[LEES[0]]:['장우 태우고 가는 중',LEES[1]],[DONGS[1]]:['동균이 집 앞에서 대기 중',DONGS[0]],[DESK[1]]:'회사에서 바로 오는 중'},
  train:{[LEES[0]]:['장우 얘기 들으면서 뛰는 중',LEES[1]],[DONGS[1]]:['동균이 신발 끈 기다리는 중',DONGS[0]],[DESK[1]]:['동료랑 눈인사만 하고 뛰는 중',DESK[0]]},
  ready:{[LEES[0]]:['장우한테 작전 통역해 줌',LEES[1]],[DONGS[1]]:['동균이랑 주먹 부딪힘',DONGS[0]],[DESK[1]]:'"잘 부탁드립니다"라고 회의처럼 인사함'},
  after:{[LEES[0]]:['장우 짐까지 챙기는 중',LEES[1]],[DONGS[1]]:['동균이랑 누가 더 뛰었나 따지는 중',DONGS[0]],[DESK[1]]:['"내일 회사에서 봬요"라고 인사함',DESK[0]]},
  maybe:{[LEES[0]]:'장우한테 물어보고 정한다고 함',[DONGS[1]]:'동균이 가면 간다고 함',[DESK[1]]:'회사 일정부터 본다고 함'}}))Object.assign(FOLKCLAIMS[k],o)
NIGHTS.push(
  {id:'whyFlip',at:'grill',if:(c,p)=>bothIn(p.who,LEES)&&{z:LEES[0],y:LEES[1]},t:'{y} 선수가 고기를 보다가 "근데 왜 뒤집어요?"라고 물었습니다. 다들 {z} 선수를 봅니다. 친구라서 통역 담당입니다.',say:'z 저도 가끔 모릅니다 / y 이번 건 진짜 궁금한 건데요 / a 저도 갑자기 궁금해졌습니다',pick:[['{z} 선수에게 통역을 맡긴다','"배고프다는 뜻입니다." 맞았습니다.',{warm:4,mood:.08}],['진지하게 답해 준다','양쪽이 골고루 익으라고요. {y} 선수가 감동했습니다.',{mood:.04,who:{y:.12}}],['다 같이 고민한다','고민하는 동안 고기가 탔습니다. 이제 왜 뒤집는지 다들 압니다.',{mood:.1}]]},
  {id:'oldDays',at:'grill soup chicken store',if:(c,p)=>bothIn(p.who,DONGS)&&{z:DONGS[0],y:DONGS[1]},t:'{z} 선수와 {y} 선수가 옛날 얘기를 시작했습니다. 같은 날 얘기인데 내용이 다릅니다.',say:'z 그날 비 왔잖아 ^raw / y 눈 왔지 ^raw / a 두 분 같은 날 얘기 맞아요?',pick:[['{z} 선수 말을 믿는다','{y} 선수가 사진을 찾아냈습니다. 사진 속 날씨는 맑았습니다.',{warm:4,mood:.07}],['{y} 선수 말을 믿는다','{z} 선수가 깨끗이 인정했습니다. 인정이 너무 빨라서 {y} 선수가 불안해합니다.',{warm:3,mood:.05,who:{y:.08}}],['친구를 위해 건배한다','둘이 동시에 잔을 들었습니다. 이건 기억이 같았습니다.',{mood:.09}]]},
  {id:'twoHands',at:'grill chicken',if:(c,p)=>bothIn(p.who,DESK)&&{z:DESK[0],y:DESK[1]},t:'{z} 선수와 {y} 선수가 서로 두 손으로 잔을 받습니다. 회사 버릇이 나왔습니다. 옆 사람들도 따라서 두 손이 됐습니다.',say:'z 습관입니다 / y 저도 습관입니다 / a 저는 왜 두 손이죠?',pick:[['오늘은 한 손으로 받으라고 한다','{z} 선수가 한 손으로 받다가 반을 흘렸습니다. 두 손에는 이유가 있었습니다.',{warm:3,mood:.06}],['회사 얘기 금지를 선언한다','둘이 7분 동안 조용했습니다. 그다음에 풋살 얘기가 나왔습니다.',{mood:.08}],['건배사를 부탁한다','"다음 경기도 잘 부탁드립니다." 다들 앉은 채로 고개를 숙였습니다.',{warm:4,mood:.07}]]})
/* ---------- 한 단계 올라선 뒤 ----------
   The first weeks after the side went up a class (leap in growth.js): they notice it themselves, and nobody quite believes it. Told once a season, before anything else. */
const leapt=(c,from,to)=>!!c.leap&&c.leap.s===c.season-1&&(!to||c.leap.to===to)&&c.round>=from&&c.round<from+4
RECALLS.push(
  folk('이동현',{id:'rLeap1',at:'after mid three eve',must:1,once:1,if:c=>leapt(c,0,1),say:['z FK리그2 프로필에 경력을 적으래요 / a 뭐라고 적으셨어요? / z 망원유수지 7년 / b 그게 제일 센 경력이죠']}),
  folk('김선엽',{id:'rLeap2',at:'after mid three eve',must:1,once:1,if:c=>leapt(c,0,2),say:['a 저희 이제 1부 선수예요? / z 네. 회비는 그대로입니다 / b 연봉은요? / z 회비가 그대로입니다']}),
  folk('이도원',{id:'rLeap',at:'after mid three eve',must:1,once:1,if:c=>leapt(c,1),say:[
    'a 저만 느끼나요? 요즘 공이 발에 붙어요 / b 저도요 / d 저는 공이 아니라 껌이 붙었습니다 / K 붙었으면 뛰어라',
    'a 작년 영상 봤는데 저희 진짜 못했네요 / b 그때도 잘한다고 생각했어요 / d 그때 이긴 게 더 대단한 거 아니에요?',
    'z 작년에 다친 무릎이 요즘 안 아픕니다 / a 나은 거예요? / z 익숙해진 겁니다']}))
