/* The group chat after a match. Single lines, and short exchanges in which people answer each other. What was said lately is not said again.
   {m} man of the match, {s} a scorer, {h} somebody hung over, {o} someone who stayed away, {v} the opponent, {g} the score, {w} last night's place. */
const SAY={
  w:['{m} 오늘 미쳤다 ㄷㄷ','이 맛에 일요일을 버립니다','{v} 단톡방 조용하겠네ㅋㅋ','오늘 영상 언제 올라와요?? 빨리요','{m} 다음 주에 밥 사라','이겼으니까 다음 주도 나갑니다','오늘 져줬으면 큰일 날 뻔했다','집 가는 길에 노래가 절로 나옴','이긴 날은 무릎이 안 아픔','방금 엘리베이터에서 혼자 웃음','승리의 샤워하고 왔습니다','오늘은 계단도 두 칸씩 올라감','집에 오면서 하이라이트 머릿속으로 네 번 봄','{v} 상대로 이 정도면 우리 좀 센 듯','집에서 왜 혼자 웃냐고 물어봄','오늘 우리 좀 잘하지 않았어요?','저 오늘 도움 있었습니다. 제 기억에는요','{g} 캡처해서 배경 화면 했습니다','이 멤버 리멤버'],
  W:['{g} 이거 축구 점수 맞아요?','{v} 오늘 집에 걸어갔을 듯','중간에 점수판 숫자가 모자랄 뻔','골 넣은 사람 손 들어 봐요. 안 넣은 사람이 빠르겠다','오늘은 저도 넣을 뻔했습니다'],
  l:['신발이 문제였습니다','심판이 누구였죠? 아 없었지','{v} 잘하네... 인정','다음 주는 진짜 일찍 자고 온다','전반까지는 좋았다','저는 뛰었습니다. 다리가 안 뛰었습니다','오늘 하이라이트는 도착할 때까지였다','말 걸지 마세요. 물 마시는 중입니다','경기 말고 분위기는 이겼습니다','축구화가 저를 배신했습니다','지하철에서 자꾸 그 장면 생각남','오늘 건 비공식으로 하죠','다들 고생했어요ㅠㅠ','집 와서 바로 누웠습니다. 천장이 하얗네요','{v}한테 한 수 배웠습니다. 수업료가 비싸네요','다음 주 상대는 좀 살살 해 주시겠죠','집 가는 길이 왜 이렇게 멀지','오늘 바람이 저쪽 편이었음'],
  L:['오늘 단톡방 하루 쉴까요','{g}... 전화번호인 줄','점수는 기억하지 맙시다. 건강만 기억합시다','하프타임에 집에 갔어야 했다','구장 고양이도 후반에 고개 돌림'],
  d:['비긴 건 안 진 겁니다','마지막에 하나만 넣었으면...','승점 1점도 점수다','다들 무승부 표정이네요','{m} 아니었으면 졌다','이긴 것 같기도 하고 진 것 같기도 하고','샤워하면서 계속 생각남. 그거 들어갔어야 하는데','비기면 밥은 누가 사나요','양 팀 다 집에 가서 아쉬워하는 중'],
  any:['제 물통 누가 가져갔어요?','양말 한 짝 찾습니다. 흰색이고 발가락 쪽에 구멍 있어요','무릎에 파스 세 장 붙였습니다','주차비 정산합니다. 인당 천 원','내일 계단 어떻게 내려가지','저 안경 구장에 두고 온 것 같아요','누가 제 가방에 돌 넣었어요?','에어팟 한쪽 발견. 귀지 상태로 주인 찾습니다','방금 앉았는데 못 일어나겠습니다','종아리가 따로 숨을 쉽니다','차에서 고무 알갱이가 계속 나와요','조카가 왜 게처럼 걷냐고 물어봄','내일 회의인데 목소리가 안 나옵니다','지금 냉장고 앞에 서서 먹는 중','택시 기사님이 비 왔냐고 물어보심. 땀입니다','무릎 보호대 자국이 문신처럼 남음','오늘 단체 사진 저만 눈 감았네요','구장 고양이가 저만 피합니다','편의점 1+1 음료 마신 사람 저한테 천 원씩','발톱 하나가 색이 다른데 정상인가요','신발장에서 냄새난다고 신발이랑 같이 쫓겨남','다음 주 날씨 벌써 봤습니다. 맑음입니다','파스 냄새로 지하철 한 칸 비웠습니다','오늘 만 보 넘음. 그중 절반은 공 주우러','저 아직 주차장인데 차를 못 찾겠어요','누가 제 슬리퍼 신고 갔는데 두 짝 다 왼발이에요','오늘 칼로리 소모: 850. 방금 먹은 거: 1,900'],
  out:['몇 대 몇이에요??','다음엔 진짜 갑니다','오늘 못 가서 죄송합니다. 이겼죠?','영상 봤는데 제 자리가 비어 보이더라고요','저 없으니까 어땠어요. 솔직하게','알람 다섯 개 다 끄고 잤습니다','지금 일어났습니다. 다들 어디세요?','마음은 구장에 있었습니다','단톡방으로 풀타임 소화했습니다','저 빼고 단체 사진 찍으셨네요. 합성해 주세요','저도 오늘 뛰었습니다. 버스 놓쳐서','다음 주는 제가 두 명 몫 하겠습니다','늦잠 잤다고 솔직하게 말하면 봐주시나요','양말까지 신었다가 다시 누웠습니다','오늘 밥은 어디로 가세요? 그것만 갈게요'],
  rain:['공이 물을 먹어서 볼링공인 줄','신발에서 아직도 물이 나옵니다','우천 취소 없다고 한 사람 나와 보세요','수영복 입고 왔어야 했다'],snow:['눈싸움이랑 풋살이랑 반반이었음','하얀 공 가져온 사람 누구예요','발가락 열 개 다 있는지 확인했습니다'],
  night:['막차 끊겼어요. 태워 주실 분?','집에 왔는데 다 자고 있네','내일 출근이라는 게 안 믿김'],cold:['손이 얼어서 답장이 느립니다','입김으로 전술 지시함'],hot:['땀으로 2kg 빠졌습니다. 물로 3kg 찜','유니폼 짜니까 한 컵 나옴','에어컨 앞에서 녹는 중'],
  cw:['이겼다. 끝. 다음 주도 이긴다','수고했다. 단백질 챙겨 먹고 자라','오늘 몸싸움 안 밀렸다. 그거면 됐다','이겼다고 풀어지지 마라. 월요일은 하체다','잘했다. 칭찬은 여기까지','이긴 날 먹는 고기가 제일 맛있다. 닭가슴살로 먹어라','상대도 잘했다. 우리가 더 잘했을 뿐이다','오늘 뛴 거리만큼 물 마셔라','이 정도로 만족하면 여기까지다. 나는 아니다','승리는 오늘 밤 12시까지만 즐긴다'],cl:['졌다. 핑계는 없다. 다음 주에 갚는다','오늘 진 건 오늘만 분하자. 내일 하체 한다','영상 봤다. 할 말은 운동장에서 한다','고개 숙이지 마라. 목 다친다','다음 주 30분 일찍 모인다. 이유는 알 거다','진 건 진 거다. 밥은 먹고 자라','나는 지금 팔굽혀펴기 중이다. 너희는?','한 번 넘어진 거다. 일어나면 끝이다','상대가 센 게 아니다. 우리가 덜 뛰었다','울지 마라. 땀이라고 해 줄 테니까'],cd:['비겼다. 이긴 것도 진 것도 아니라 잠이 안 온다','1점 챙겼다. 다음엔 3점이다','무승부는 연장전이다. 다음 주가 연장전이다','비긴 날은 국밥도 반만 먹는다','한 걸음만 더 뛰었으면 이겼다. 그 한 걸음 내일 뛴다','반은 했다. 나머지 반은 다음 주에 한다'],cx:['못 가서 미안하다. 혼자 뛰고 있었다','나 없이도 잘했네. 다음 주엔 내가 있다','못 갔지만 집에서 스쿼트 100개 했다. 마음은 같이 뛰었다','영상 봤다. 내 자리 비어 있더라. 다음 주에 채운다','일이 있었다. 핑계는 아니다. 다음 주에 두 배로 뛴다'],ch:['어제 마신 놈들 다음 주 한 바퀴 더 뛴다','술도 체력이다. 근데 체력이 먼저다','해장은 하체다','술은 이기고 마시는 거다. 오늘은 술이 이겼더라','물 2리터 마시고 자라. 명령이다','토요일에 마실 힘 있으면 일요일에 뛸 힘도 있다'],
  goal:['내 골 봤어요? 아무도 말을 안 하길래','제 골 영상 따로 잘라 주실 분. 앞에 10초 포함해서요','왼발이었습니다. 다들 못 보신 것 같아서'],red:['다음 주는 응원석에서 뵙겠습니다. 응원도 거칠게 합니다','심판님 번호 아시는 분? 사과하려고요','저 공 찼는데요. 공이 거기 없었을 뿐입니다','빨간색은 원래 제 색이 아닙니다'],yellow:['경고 한 장은 명함 같은 거라고 배웠습니다','살짝 스쳤는데 세 바퀴 구르시던데요','태클은 완벽했습니다. 공 빼고요'],hurt:['저 병원 갑니다. 다들 조심하세요','의사 선생님이 풋살하지 말래서 병원 옮기려고요','X-ray 찍었습니다. 뼈는 잘생겼답니다'],
  feuda:['{o} 님 저 비어 있었는데요','{o} 님한테 하는 말은 아닌데, 패스는 앞으로 주는 겁니다','오늘은 {o} 님이랑 다른 차 타고 갑니다'],feudb:['{o} 님 저도 비어 있었습니다','네','저한테 하는 말 같은데요','👍'],feudx:['둘이 개인 톡으로 하세요','싸우지 말고 국밥이나 먹읍시다','여기 본방입니다. 다 보고 있습니다','팝콘 가져왔습니다'],
  sulk:['저는 오늘도 조끼만 갰습니다','...','오늘 저 온 거 아는 사람?','저 단톡방 잠깐 나갔다 오겠습니다. 바람 쐬러요'],duo:['{o} 님이랑 저랑 오늘 호흡 미쳤다','{o} 님 다음 주도 같은 팀 합시다'],outing:['어제 먹은 고기가 아직 안 내려갔습니다','훈련 대신 놀았는데 왜 제가 더 힘들죠']}
/* Exchanges. Each is [when, lines], a line is [who, words]. a, b, d: any three who played. K the coach, D 이도원, L 이동현, S 김선엽. Tags are read by chatFacts. */
const TALK=[
  // last night
  ['tipsy',[['h','저 오늘 뛴 거 맞죠?'],['a','뛰었어요. 반대쪽으로'],['h','아']]],
  ['tipsy',[['h','저 이제 술 끊습니다'],['a','지난달에도 끊으셨는데'],['b','다음 주 토요일 {w} 콜?'],['h','콜']]],
  ['tipsy',[['a','오늘 {h} 님 근처만 가면 안주 생각이 났습니다'],['h','죄송합니다'],['b','저는 따라 취했어요']]],
  ['tipsy',[['h','어제 {w} 계산 누가 했어요?'],['a','{h} 님이요. 크게 외치면서 내셨대요'],['h','...얼마요?'],['a','모르는 게 나아요']]],
  ['tipsy',[['a','{h} 님 후반에 왜 벤치에 인사하셨어요?'],['h','누가 부르는 줄 알았어요'],['b','아무도 안 불렀습니다']]],
  ['tipsy',[['h','제가 골대를 두 개 봤거든요'],['a','원래 두 개예요'],['h','한쪽에요']]],
  ['tipsyGoal',[['h','다들 보셨죠? 숙취 골'],['a','어떻게 넣었어요?'],['h','기억이 안 나요. 영상 좀']]],
  ['tipsyGoal',[['a','{h} 님은 앞으로 마시고 오는 걸로 합시다'],['K','안 된다'],['h','넵']]],
  ['tipsy w',[['a','술 마시고 이기는 팀이 있다?'],['b','상대가 더 마셨나 봅니다'],['h','저 혼자 두 명 몫 마셨습니다']]],
  ['tipsy l',[['a','오늘 패인 분석했습니다'],['b','뭔데요'],['a','토요일이요']]],
  // the result
  ['w',[['a','오늘 MOM {m} 인정합니까'],['b','인정'],['d','인정'],['a','본인은요?'],['m','저도 인정합니다']]],
  ['w',[['a','{m} 님 사인 하나 받아 둘걸'],['m','지금도 됩니다'],['b','지금 받으면 가격 떨어질 때 후회함']]],
  ['w',[['a','{v}에서 재경기 하자는데요?'],['b','이긴 사람은 기억이 안 납니다'],['K','한다. 또 이긴다']]],
  ['w',[['a','오늘 승리 요인 뭐라고 생각하세요'],['b','저의 존재'],['d','상대의 부재']]],
  ['W',[['a','골 몇 개 들어갔는지 아시는 분'],['L','어플에 입력하다가 손가락 쥐 났습니다'],['b','행복한 쥐네요']]],
  ['W',[['a','이 정도면 프로 테스트 봐야 하지 않나'],['b','프로틴 테스트요?'],['a','그것도 좋고요']]],
  ['l',[['a','오늘 누구 잘못인지 투표 만들까요'],['b','익명으로요?'],['a','네'],['d','그럼 저부터 저 찍겠습니다']]],
  ['l',[['a','졌지만 잘 싸웠다'],['b','잘 싸웠나요?'],['a','졌지만']]],
  ['l',[['o','저 갔으면 이겼죠?'],['a','아니요'],['b','아니요'],['d','아니요']]],
  ['L',[['a','영상 올리지 마세요'],['L','이미 올렸습니다'],['a','조회 수는요'],['L','27이요. 우리 다 봤네요']]],
  ['L',[['a','오늘 점수 뭐였죠'],['b','그런 경기는 없었습니다'],['L','어플에 있습니다'],['b','없었습니다']]],
  ['d',[['a','비겼으면 상대랑 반반 치킨인가요'],['b','뼈는 저쪽 주고 순살은 우리가'],['d','이겼네']]],
  ['d',[['a','마지막 그거 들어갔으면'],['b','그만하세요. 세 번째입니다'],['a','들어갔으면...']]],
  ['clean',[['a','오늘 무실점입니다 여러분'],['b','골키퍼님 손 괜찮으세요?'],['d','저희가 다 막아서 할 일 없으셨을걸요'],['b','영상 보고 말씀하세요']]],
  ['comeback',[['a','아까 지고 있을 때 집에 갈 뻔'],['b','저는 신발 벗었다가 다시 신었어요'],['K','포기한 사람 이름 적어 놨다']]],
  ['thrown',[['a','우리 이기고 있지 않았어요?'],['b','있었죠'],['d','과거형이 슬프네']]],
  ['close w',[['a','마지막 5분 심박수 180 찍음'],['b','저 벤치였는데 170이요'],['d','다들 병원 가 보세요']]],
  ['close l',[['a','한 골 차면 사실상 비긴 거죠'],['b','사실상 진 겁니다'],['a','네']]],
  ['hat',[['a','{m} 님 공 집에 가져가셔야죠. 해트트릭인데'],['D','그 공 구단 자산입니다'],['m','하루만 데리고 자겠습니다'],['D','월요일까지 반납이요']]],
  ['hat',[['a','{m} 님 세 골 실화예요?'],['m','네 번째는 양보했습니다'],['b','빗나간 걸 양보라고 하는구나']]],
  ['late',[['a','종료 직전 골 때 저 옆 사람 안았거든요'],['b','누구요?'],['a','모르는 분이요']]],
  ['streak',[['a','우리 지금 연승 중인 거 알아요?'],['b','말하지 마요 부정 탑니다'],['d','저 양말 안 빨고 있습니다'],['a','그건 빠세요']]],
  ['slump',[['a','고사 한번 지낼까요'],['b','돼지머리는 누가 사 와요'],['S','운영비로는 편육까지 됩니다']]],
  ['slump',[['a','유니폼 색이 문제 아닐까요'],['b','저번엔 신발이라면서요'],['a','하나씩 지우는 중입니다']]],
  ['first w',[['a','첫 승이다!!!!!'],['b','캡처했습니다'],['d','저 울어요'],['K','울 시간에 스쿼트 해라']]],
  ['top',[['a','순위표 맨 위에 우리 있음'],['b','거꾸로 든 거 아니죠?'],['L','확인했습니다. 진짜입니다']]],
  ['bottom',[['a','순위표에서 우리 찾기 쉽네요'],['b','맨 밑이라서요?'],['a','밑에서 보면 맨 위입니다']]],
  ['po w',[['a','승격이라고요???'],['b','저 회사에 말해도 돼요?'],['K','울어도 된다. 오늘만']]],
  // money, kit, courts
  ['any',[['S','회비 아직 안 내신 두 분, 이름은 안 부르겠습니다'],['a','저 아니죠?'],['b','저 아니죠?'],['S','찾았습니다']]],
  ['any',[['S','"맛있게드세요"로 입금하신 분 누구세요'],['a','저요. 습관이에요'],['S','덕분에 배부릅니다']]],
  ['any',[['D','조끼 이번 주 빨래 당번 누구죠'],['a','저번 주에 제가 했습니다'],['b','저저번 주에 제가 했습니다'],['D','그럼 아무도 안 한 거네요']]],
  ['any',[['D','공 하나가 모자랍니다'],['a','철망 밖에 있어요'],['D','왜 안 주웠어요'],['a','개가 물고 있어서요']]],
  ['any',[['D','펌프 가져가신 분'],['a','저요. 자전거에 썼습니다'],['D','돌려주세요'],['a','자전거요?']]],
  ['any',[['L','다음 경기 투표 올렸습니다'],['a','참석'],['b','참석'],['d','미정'],['L','{d} 님은 태어날 때부터 미정이셨나요']]],
  ['any',[['L','아직 투표 안 하신 분 11명입니다'],['a','읽은 사람은 25명인데요'],['L','그게 더 슬픕니다']]],
  ['any',[['L','제 도움 하나 빠졌다는 분, 다섯 번째 문의입니다'],['a','저 말고도 있어요?'],['L','다섯 번 다 {a} 님이세요']]],
  // nonsense
  ['any',[['a','저 오늘 몇 점이에요'],['b','10점'],['a','오'],['b','100점 만점에']]],
  ['any',[['a','오늘 제 드리블 보신 분'],['b','공은 봤습니다'],['d','저도 공만 봤어요']]],
  ['any',[['a','다들 집 도착했어요?'],['b','도착'],['d','도착'],['a','저는 구장이에요. 다들 왜 저 두고 갔어요']]],
  ['any',[['a','누구 차에 제 가방 있어요'],['b','저 어제 산 차인데 냄새나는 가방 하나 있네요'],['a','제 거 맞네요']]],
  ['any',[['a','축구화 추천 좀요'],['b','신발 탓 아니에요'],['d','신발 탓 아닙니다'],['a','추천만요...']]],
  ['any',[['a','저 살 빠진 것 같지 않아요?'],['b','어디가요'],['d','유니폼이 늘어난 거예요']]],
  ['any',[['a','내일 연차 쓰신 분?'],['b','저요'],['d','저요'],['a','우리 회사원 팀 아니고 연차 팀이네']]],
  ['any',[['a','(오늘 골 장면 영상)'],['b','이거 저번 달 거잖아요'],['a','그때가 좋았죠']]],
  ['any',[['a','제 프사 바꿨는데 아무도 모르네요'],['b','등만 나왔는데 어떻게 알아요'],['a','등이 멋있잖아요']]],
  ['any',[['a','풋살 말고 족구로 전향할까 봐요'],['b','족구는 발로 해요'],['a','아']]],
  ['any',[['a','스트레칭하면서 뚝 소리 났는데 괜찮은 건가요'],['b','어디서요'],['a','세 군데요'],['d','오케스트라네']]],
  ['any',[['a','아까 상대가 저보고 선출이냐던데요'],['b','선거에 출마하셨어요?'],['a','ㅋㅋㅋㅋㅋ 나가겠습니다']]],
  ['any',[['a','다음 생엔 풋살공으로 태어나고 싶다'],['b','지금도 자주 차이잖아요'],['d','헐']]],
  ['any',[['a','엄마가 점수 물어보셔서 이겼다고 했습니다'],['b','진짜요?'],['a','엄마한테는 항상 이겼습니다']]],
  ['any',[['a','저 오늘 11km 뛰었대요'],['b','시계 고장 났네요'],['d','집에서 구장까지 포함이겠죠'],['a','왕복이요']]],
  ['any',[['a','왜 제가 말하면 조용해져요?'],['b','👍'],['a','엄지 말고 말로 해요']]],
  // weather, guests, season
  ['rain',[['a','빨래 돌렸는데 세탁기에서 구장이 나왔습니다'],['b','인조잔디 심으셨네'],['D','그거 모아 오시면 구장 수리합니다']]],
  ['rain',[['a','비 오면 취소하는 팀도 있대요'],['K','그런 팀은 없다'],['a','넵']]],
  ['hot',[['a','아이스크림 쏘실 분'],['b','진 사람이요'],['d','더위한테 다 졌는데요']]],
  ['cold',[['a','핫팩 어디 붙였냐면 엉덩이요'],['b','저 앉아 있는 데 떨어져 있던 게 그거였어요?'],['a','죄송합니다']]],
  ['snow',[['a','라인이 안 보여서 다 인이라고 했습니다'],['b','그래서 공이 주차장까지 갔구나']]],
  ['inside',[['a','실내는 메아리가 있어서 좋네요'],['b','"패스"라고 외치면 세 번 들려요'],['d','그래도 안 주던데요']]],
  ['early',[['a','오전 경기 끝나고 아직도 점심이 안 됐다니'],['b','하루가 두 개네요'],['d','저는 이제 잡니다. 하루 하나로 할게요']]],
  ['merc',[['a','오늘 온 {q} 님 뭐 하시는 분이에요?'],['L','직업란에 "{j}"라고 쓰셨던데요'],['b','저도 이직할까 봐요']]],
  ['merc',[['S','{q} 님 일당 보냈습니다'],['a','저도 용병으로 재등록하면 안 되나요'],['S','회비부터 내시고요']]],
  ['merc w',[['a','{q} 님 번호 아시는 분?'],['L','감독님만 아십니다'],['b','감독님 폰 비밀번호 아시는 분?']]],
  ['merc l',[['a','{q} 님이 말없이 짐 싸서 가셨어요'],['b','일당은 받고 가셨죠?'],['a','그건 제일 먼저 챙기셨어요']]],
  ['mercg',[['a','{q} 님 골 들어갈 때 저도 모르게 박수 쳤어요'],['b','우리 팀인데 당연히 쳐야죠'],['a','아 맞다 우리 팀이지']]],
  ['mercg',[['a','{q} 님 정식 가입하시면 안 되나'],['S','회비 말씀드렸더니 일당 받는 쪽이 좋으시대요'],['b','계산이 빠르시네']]],
  ['mercx',[['a','{q} 님 오신다고 하지 않았어요?'],['L','"{j}" 바쁜 날이래요'],['b','공지에 이름까지 올렸는데...']]],
  ['guest',[['a','오늘 게스트분 누구 지인이에요?'],['b','저는 {d} 님 지인인 줄'],['d','저는 {b} 님 지인인 줄'],['a','그럼 누구세요...']]],
  ['guest',[['a','게스트분 너무 잘하시던데 가입 안 하신대요?'],['b','저희 회비 듣고 생각해 보신대요'],['S','할부 됩니다']]],
  ['rookie',[['a','신규 회원님 단톡방 적응되세요?'],['b','알림 끄는 법부터 여쭤보셨습니다'],['a','적응 끝나셨네']]],
  ['crowd',[['a','오늘 관중석에서 제 이름 불렀어요'],['b','"나와"까지 들으셨어야죠']]],
  ['alone',[['a','오늘 관중 한 분 계셨던 거 아시죠'],['b','그분 길 물어보러 오셨대요'],['d','끝까지 보셨잖아요'],['b','길을 못 찾으셔서요']]],
  ['pre',[['a','연습경기라 살살 뛰었는데 왜 이렇게 힘들죠'],['b','살살 뛴 거 맞아요?'],['a','겨울에 찐 만큼은 뛰었습니다']]],
  ['pre',[['a','오늘 건 기록 안 남는 거 맞죠?'],['b','네 연습경기요'],['a','다행이다'],['d','저희가 기억합니다']]],
  ['prew',[['a','이 기세면 개막전도'],['b','연습경기 우승 트로피는 없나요'],['S','없습니다. 물값은 있습니다']]],
  ['prel',[['a','연습에서 져야 액땜입니다'],['b','작년에도 그러셨는데'],['a','작년에도 액땜은 확실했습니다']]],
  ['month',[['a','단톡방 사진첩 정리했는데 절반이 국밥이에요'],['b','나머지 절반은요'],['a','하늘이요. 영상 담당이 넘어져서']]]]
const QUIP=['ㅋㅋㅋㅋ','👍','ㅠㅠ','🔥','❤️','ㄷㄷ']
const tagOf=t=>{let h=7;for(const ch of t)h=(h*31+ch.charCodeAt(0))>>>0;return h%46656}
// The facts of the match that people would talk about.
function chatFacts(c){
  const l=c.last,f=new Set(['any']),ours=l.goals.filter(g=>g.side===0),gap=l.score[0]-l.score[1],w=weatherOf(c),gr=groundOf(c),mood=moodOf(c),h=hourOf(c)
  f.add(l.result);if(gap>=4)f.add('W');if(gap<=-4)f.add('L');if(Math.abs(gap)===1)f.add('close');if(l.result==='w'&&!l.score[1])f.add('clean')
  let at=0,low=0,high=0;for(const g of l.goals){at+=g.side?-1:1;low=Math.min(low,at);high=Math.max(high,at)}if(l.result==='w'&&low<0)f.add('comeback');if(l.result!=='w'&&high>0)f.add('thrown')
  if(l.mom?.side===0&&ours.filter(g=>g.name===l.mom.name).length>2)f.add('hat');const last=l.goals.at(-1);if(last&&last.side===0&&gap===1&&(lateGoal(l,last)||/^(2[6-9]|[3-9]\d)/.test(String(last.at))))f.add('late')
  // Added time decided it, one way or the other.
  if(last&&Math.abs(gap)<2&&clockIn(last.at)?.plus&&clockIn(last.at).s>(l.brk||0))f.add('et:'+(last.side?'l':gap===1?'w':'d'))
  const run=[];for(const day of [...c.results].reverse()){const m=day.find(x=>x[0]===US||x[1]===US);if(!m)break;run.push(Math.sign(m[0]===US?m[2]-m[3]:m[3]-m[2]))}
  if(l.pre){f.add('pre');f.add('pre'+l.result)}
  if(l.cup){f.add('cup');f.add(l.cup.won?'cupw':'cupl');if(l.cup.up>0&&l.cup.won)f.add('giant');if(l.cup.stage===4&&l.cup.won)f.add('cupwin');if(l.pens)f.add('pens')}
  else if(run.length>2&&run.slice(0,3).every(v=>v>0))f.add('streak');if(!l.cup&&run.length>2&&run.slice(0,3).every(v=>v<0))f.add('slump');if(l.result==='w'&&recordOf(c).w===1)f.add('first')
  if(!l.po&&!l.cup&&!c.league&&c.results.length===c.days.length&&placeOf(c)===1)f.add('kettle')
  if(!l.po&&!l.cup&&c.results.length>2){const p=placeOf(c);if(p===1)f.add('top');if(p===TIERS[c.league].size)f.add('bottom')}if(l.po)f.add('po')
  // What only this match had: its sky, what the manager said before it, and what the other bench did.
  if(!gr.inside&&mood.look)f.add('sky:'+mood.look);const pep=c.day.huddle;if(pep&&!pep.skip&&pep.by==='boss')f.add('pep:'+pep.k);for(const b of l.bench||[])f.add('foe:'+b[0])
  if(mood.wet)f.add(mood.wet);if(gr.inside)f.add('inside');if(!gr.inside&&w.temp>=27)f.add('hot');if(!gr.inside&&w.temp<=1)f.add('cold');if(h>=19&&!c.league)f.add('night');if(h<=10)f.add('early')
  if(c.day.guests?.n)f.add('guest');if(c.rookies)f.add('rookie');if(c.league===0&&l.fans===1)f.add('alone');if(l.fans>300)f.add('crowd');if(c.round%4===3)f.add('month')
  if(noShowOf(c))f.add('noshow')
  if(l.mercs?.length){f.add('merc');if(l.mercs.some(x=>x.g))f.add('mercg')}else if(hiresOf(c).some(x=>x.state==='gone'))f.add('mercx')
  const out=tipsyNames(c);if(out.length){f.add('tipsy');if(ours.some(g=>out.includes(g.name)))f.add('tipsyGoal')}
  return f
}
// Kept with the result, so a talk with the players afterwards does not rewrite what was said.
const chatOf=c=>c.last.chat??=c.last.cup?.world&&typeof worldChat==='function'?worldChat(c):chatFor(c)
function chatFor(c){
  const l=c.last,r=seeded(c.id+'t'+c.season+'-'+c.results.length+dayTag(c)),f=chatFacts(c),come=c.day.come,m=l.mom&&l.mom.side===0&&member(l.mom.name)?l.mom.name:null,tipsy=tipsyNames(c),said=new Set([COACH]),heard=new Set(c.heard||[]),fresh=[]
  const hired=(l.mercs||[]).find(x=>x.g)||l.mercs?.[0]||hiresOf(c).find(x=>x.state==='gone'),guest=hired&&mercOf(hired.id),scorers=[...new Set(l.goals.filter(g=>g.side===0&&member(g.name)).map(g=>g.name))],off=c.day.out.filter(o=>!o.hurt&&o.name!==COACH).map(o=>o.name),hot=tipsy.find(n=>scorers.includes(n))||tipsy[0],lines=[]
  const words=(t,own={})=>t.replace(/\{(\w)\}/g,(_,k)=>own[k]??({m,v:clubOf(l.vs).short,g:l.score.join(' : '),w:c.day.tipsy?.where||'한강 치맥',h:hot,q:guest?.name,j:guest?.job})[k]??'')
  const can=t=>(!l.pre||!PRE_HUSH.test(t))&&(m||!t.includes('{m}'))&&(hot||!t.includes('{h}')),take=list=>{const ok=list.filter(can),q=mix(ok.filter(t=>!heard.has(tagOf(t))),r)[0]??mix(ok,r)[0];if(q){heard.add(tagOf(q));fresh.push(tagOf(q))}return q}
  const who=list=>{const q=mix(list.filter(n=>!said.has(n)),r)[0];if(q)said.add(q);return q},say=(name,key,own)=>{const t=name&&take(SAY[key]);return t?[name,words(t,own)]:null},add=(...x)=>lines.push(...x.filter(Boolean))
  // Somebody opens a subject and others answer. Everyone in it is a different person.
  const wed=come.filter(n=>HUSBANDS.includes(n)&&n!==COACH&&!said.has(n)),dads=wed.filter(n=>DADS.includes(n))
  const talk=want=>{
    const fits=TALK.filter(([tag,t])=>tag.split(' ').every(x=>f.has(x))&&want(tag)&&t.every(([k,s])=>can(s)&&(k!=='m'||m)&&(k!=='h'||hot)&&(k!=='o'||off.length)&&(k!=='K'||come.includes(COACH))&&(k!=='H'||wed.length)&&(k!=='F'||dads.length)))
    const pick=mix(fits.filter(([,t])=>!heard.has(tagOf(t[0][1]))),r)[0];if(!pick)return false
    heard.add(tagOf(pick[1][0][1]));fresh.push(tagOf(pick[1][0][1]))
    const own={m,h:hot,K:COACH,D:'이도원',L:'이동현',S:'김선엽',H:mix(wed,r)[0],F:mix(dads,r)[0]},busy=new Set([COACH]),id=lines.length+1;pick[1].forEach(([k,s])=>{if(own[k])busy.add(own[k]);if(s.includes('{m}'))busy.add(m);if(s.includes('{h}'))busy.add(hot)})
    const free=mix(come.filter(n=>!busy.has(n)),r).sort((x,y)=>said.has(x)-said.has(y));for(const k of ['a','b','d'])if(pick[1].some(([q,s])=>q===k||s.includes('{'+k+'}'))){own[k]=free.shift();said.add(own[k])}if(off.length)own.o=pick[0]==='noshow'?noShowOf(c):pickOne(off,r)
    if(['a','b','d'].some(k=>k in own&&!own[k]))return false
    lines.push(...pick[1].map(([k,s])=>[own[k],words(s,own),id]));return true}
  const res=f.has('W')?'W':f.has('L')?'L':l.result,us=come.filter(n=>n!==m),led=come.includes(COACH),flow=typeof flowMatch==='function'?flowMatch(c,f,r):null
  // First what each of them has to say in his own way (voices.js), as it is written there.
  if(flow?.length)add(...flow.map(([n,t])=>[n,t,0,t]))
  else{add(say(who(us),res),say(who(us),l.result));add(say(COACH,led?(tipsy.length&&r()<.6?'ch':'c'+l.result):'cx'))}
  // What is brewing in the dressing room comes before the jokes.
  const quarrel=c.issues.find(i=>i.who.length>1&&!i.vow),lonely=c.issues.find(i=>i.who.length<2&&i.kind==='bench'&&!i.vow),pal=c.duos.find(d=>d.every(n=>come.includes(n)))
  if(quarrel){const [a,b]=quarrel.who,x=us.find(n=>!quarrel.who.includes(n)&&n!==COACH);[a,b,x].forEach(n=>said.add(n));add(say(a,'feuda',{o:b}),say(b,'feudb',{o:a}),x&&say(x,'feudx'))}
  else if(lonely){said.add(lonely.who[0]);add(say(lonely.who[0],'sulk'))}
  else if(pal&&l.result==='w'&&r()<.5){pal.forEach(n=>said.add(n));add(say(pal[0],'duo',{o:pal[1]}))}
  // One exchange about today, one about nothing in particular. The rarer the occasion, the likelier it is talked about.
  const plain=['any','w','l','d'],rare=t=>t.split(' ').some(x=>!plain.includes(x));if(tipsy.length)talk(t=>t.includes('tipsy'));if((!tipsy.length||r()<.35)&&(!flow||r()<.6))talk(rare)||talk(t=>t!=='any')
  const hurt=Object.keys(c.hurt).find(n=>c.day.out.some(o=>o.name===n&&o.fresh));if(hurt)add(say(hurt,'hurt'))
  const sent=l.cards?.r[0],warned=l.cards?.y.find(n=>!said.has(n));if(sent){said.add(sent);add(say(sent,'red'))}else if(warned&&r()<.55){said.add(warned);add(say(warned,'yellow'))}
  if(off.length&&r()<.7&&lines.length<(flow?13:9)){const n=who(off);add(say(n,'out'))}
  const shy=scorers.find(n=>n!==m&&!said.has(n));if(shy&&r()<.4){said.add(shy);add(say(shy,'goal'))}
  const air=['rain','snow','hot','cold','night'].filter(k=>f.has(k));if(air.length&&r()<.6)add(say(who(us),pickOne(air,r)));if(['dinner','picnic','bowling'].includes(c.day.outing)&&r()<.6)add(say(who(us),'outing'))
  if(lines.length<8)talk(t=>t==='any');while(lines.length<6||lines.length<8&&r()<.4){const x=say(who(us)||pickOne(us,r),'any');if(!x)break;add(x)}
  c.heard=[...(c.heard||[]),...fresh].slice(-220)
  const list=lines.slice(0,flow?16:12),st={};list.forEach((x,i)=>{if(x[3])return;const same=y=>y&&x[2]&&y[2]===x[2]?y[0]:null;x[3]=mind(x[0],x[1],{prev:same(list[i-1]),next:same(list[i+1])},r,st[x[2]||'n'+i]??={said:0});if(typeof accent==='function')x[3]=accent(x[0],x[3][0],r,x[3][1]);else x[3]=x[3][0]});let t=hourOf(c)*60+110+Math.floor(r()*20);return list.map(([name,,,text],i)=>{t+=i&&list[i-1][0]!==name?Math.floor(r()*3):0;const q={name,text,m:t,at:clockText(t),left:Math.max(0,Math.round(11-i*(11/list.length)-r()*2))};if(r()<.24)q.quip=[pickOne(QUIP,r),2+Math.floor(r()*9)];return q})
}
const clockText=t=>{const h=Math.floor(t/60)%24;return (h<12?'오전 ':'오후 ')+(h%12||12)+':'+String(t%60).padStart(2,'0')}
