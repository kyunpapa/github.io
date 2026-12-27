/* 유부남과 아빠: the squad has eight married men, three of them with children. Only they get these lines, and nobody else's excuses land on them. */
const DADS=['이건희','류상우','임동균'],HUSBANDS=['나호상','이건희','이준희','최두헌','김승환','류상우','유승헌','임동균']
// Reasons to stay away that depend on who is at home.
const SINGLE_WHY=['소개팅','여자친구 눈치'],DAD_WHY=['아기 재우는 중','애가 신발을 숨김','키즈카페 당번','애랑 같이 낮잠','놀이터에서 못 빠져나옴'],HUSBAND_WHY=['결혼기념일을 어제 앎','장 보러 끌려감','이번 달 외출권 소진','처가 방문','분리수거하러 나갔다 잡힘','가구 조립 중']
const homeOf=n=>DADS.includes(n)?'dad':HUSBANDS.includes(n)?'husband':''
// Words for one day: the first who fits takes a line, so nobody shares one.
const MIDWEEK=['수요일인 줄 몰랐음','내일 출근','야근이 이제 끝남','평일은 무리','컵이 뭔지 몰랐음','반차를 다 씀','수요일은 분리수거 날']
function excusesFor(names,r,extra=[]){
  const common=[...mix(extra,r).slice(0,4),...mix(EXCUSES,r)],own={dad:mix([...DAD_WHY,...DAD_WHY,...HUSBAND_WHY.slice(1)].filter((x,i,l)=>l.indexOf(x)===i),r),husband:mix(HUSBAND_WHY,r),'':mix(SINGLE_WHY,r)},used=new Set(),out={}
  for(const n of names){const k=homeOf(n),his=typeof FOLKWHY==='undefined'?null:FOLKWHY[n],list=his&&r()<.4?his[Math.floor(r()*his.length)]:r()<(k?.5:.07)?own[k].find(x=>!used.has(x)):null;out[n]=list||common.find(x=>!used.has(x))||common[0];used.add(out[n])}
  return out
}
const HOME_CLAIMS={
  event:{husband:['"한 게임만"이라 하고 나옴','설거지 끝내고 출발','외출권 쓰고 나옴','음식물 쓰레기 들고 나옴'],dad:['애 재우고 뒤꿈치 들고 나옴','카시트 떼고 카풀 받는 중','물티슈 들고 출발','애가 문 앞을 막고 있음']},
  train:{husband:['귀가 시간 계산하는 중','집에 인증 사진 보내는 중'],dad:['가방에서 장난감 나옴','애 안던 자세로 공 안는 중','육아보다 쉽다고 함']},
  ready:{husband:['연장전은 없냐고 물어봄','끝나는 시간 두 번 확인'],dad:['애 이름으로 골 예고','여기가 제일 조용하다고 함']},
  after:{husband:['뒤풀이 허락받는 중','꽃집 문 닫았나 검색 중'],dad:['애 깰까 봐 차에서 대기 중','키즈카페로 연장전 감']},
  maybe:{husband:['허락받는 중','결재 올리고 대기 중','장바구니부터 채운다고 함'],dad:['애 낮잠에 달렸다고 함','허락받는 중, 두 분한테']}}
// Some of them, not all, and the same ones all day.
function homeClaims(list,key,day){
  const used=new Set();for(const x of list){const k=homeOf(x.name),r=seeded(day+key+x.name+'home');if(!k||r()>.45)continue
    const q=mix(k==='dad'?[...HOME_CLAIMS[key].dad,...HOME_CLAIMS[key].husband]:HOME_CLAIMS[key].husband,r).find(t=>!used.has(t));if(q){used.add(q);x.text=q}}
  return list
}
// {a} has to be one of them, and has to be here.
const FAMILY=[
  {of:'dad',t:'{a} 선수가 애를 데리고 왔습니다.',at:0,c:[['벤치 감독으로 임명한다','lift','꼬마 감독님이 전원에게 "뛰어!"라고 했습니다. 모두 뛰었습니다.'],['번갈아 가며 놀아 준다','feast','사기는 올랐는데, 경기보다 숨이 찹니다.']]},
  {of:'dad',t:'{a} 선수가 세 시간밖에 못 잤답니다. 애가 새벽에 일어났습니다.',c:[['차에서 10분 재운다','rest','다 같이 누웠습니다. 전원 체력이 회복됐습니다.'],['오늘은 육아에서 해방이라고 한다','star','{a} 선수의 눈빛이 맑아졌습니다. 자유의 눈입니다.']]},
  {of:'husband',t:'{a} 선수가 외출 시간을 90분 받아 왔답니다.',c:[['경기부터 빨리 시작한다','fire','모두 서두릅니다. 상대도 덩달아 뜁니다.'],['90분 동안 슛만 시킨다','drill','{a} 선수가 시계를 보며 슛을 찼습니다. 정확해졌습니다.']]},
  {of:'husband',t:'{a} 선수가 오늘이 결혼기념일인 걸 방금 알았습니다.',c:[['다 같이 꽃집을 찾는다','calm','꽃은 구했습니다. 모두 자기 일처럼 안도했습니다.'],['골 넣고 영상을 보내라고 한다','star','{a} 선수가 오늘 꼭 넣어야 한답니다. 이유는 다들 압니다.']]},
  {of:'husband',t:'유부남들이 벤치에 모여 회의를 합니다. 의장은 {a} 선수입니다.',at:0,c:[['회의에 참석한다','lift','안건은 "다음 주에도 나오는 법"이었습니다. 박수가 나왔습니다.'],['몸이나 풀라고 한다','run','{a}, {b} 선수가 전력으로 뛰었습니다. 뛸 때가 제일 자유롭답니다.']]}]
const FIRST_FAMILY=EVENTS.length;EVENTS.push(...FAMILY)
const familyHere=(c,e)=>e.pair&&!e.pair.every(n=>c.day.come.includes(n))?[]:!e.of?c.day.come:c.day.come.filter(n=>(Array.isArray(e.of)?e.of:e.of==='dad'?DADS:HUSBANDS).includes(n))
// H is a husband, F a father; both have to be on the pitch today.
TALK.push(
  ['cup',[['a','내일 출근인 사람 손'],['b','✋'],['d','✋'],['a','회사도 컵대회면 좋겠다. 지면 집에 가게']]],
  ['cup',[['a','수요일에 90분 뛴 사람은 저뿐인가요'],['b','30분 뛰셨어요'],['a','체감이요']]],
  ['cupw',[['a','다음 라운드 상대 누구예요?'],['b','탁구공한테 물어보세요']]],
  ['cupw',[['a','회사에 "컵대회 때문에" 라고 반차 써도 되나요'],['b','저는 이미 썼어요'],['a','팀장님이 뭐래요?'],['b','무슨 컵이냐고. 라면이냐고']]],
  ['cupl',[['a','이제 리그에 집중할 수 있게 됐습니다'],['b','져서 좋은 점 1번'],['a','2번은 없습니다']]],
  ['cupl',[['a','우승컵 모양 물통은 어디서 파나요'],['b','5천 원이요. 매년 우승 가능합니다']]],
  ['giant',[['a','저 팀 월급 받고 뛰는 거 아니에요?'],['b','우리는 회비 내고 뛰는데요'],['a','돈 내는 쪽이 간절하죠']]],
  ['giant',[['a','상대 팀 버스 기사님이 우리 응원하셨어요'],['b','일찍 퇴근하실 줄 알았나 봐요']]],
  ['cupwin',[['a','우승컵에 라면 끓여도 되나요'],['b','들어가긴 하는데요'],['K','손대지 마라. 닦아 놨다']]],
  ['cupwin',[['a','우승컵 어젯밤에 누가 가져갔어요?'],['b','저요. 옆에 두고 잤습니다'],['d','저는 다음 주 예약이요']]],
  ['kettle',[['a','주전자에 뭐 넣을까요'],['b','막걸리요'],['d','보리차요'],['K','보리차로 시작해서 막걸리로 끝낸다']]],
  ['kettle',[['a','주전자 어디 두죠?'],['b','저희 집은 안 됩니다. 라면 끓일 거예요'],['a','그게 용도 아닌가요']]],
  ['pens',[['a','승부차기 때 눈 뜬 사람?'],['b','공 찬 사람도 감았을걸요']]],
  ['any',[['H','저 이제 들어가 봐야 합니다'],['a','아직 안 끝났는데요'],['H','제 경기는 끝났습니다']]],
  ['any',[['a','다음 주도 나오시죠?'],['H','결재 올려 보겠습니다'],['b','반려되면 말씀하세요. 탄원서 써 드릴게요']]],
  ['any',[['F','집에 가면 후반전 시작입니다'],['a','거긴 교체가 없죠?'],['F','선발 고정입니다']]],
  ['any',[['a','오늘 체력 왜 이렇게 좋으세요?'],['F','애 안고 계단 오르면 됩니다'],['b','하체 훈련이 매일이시네']]],
  ['w',[['H','오늘 이긴 거 집에도 말했습니다'],['a','뭐라세요?'],['H','올 때 우유 사 오래요']]],
  ['l',[['F','집에 가서 애한테는 이겼다고 할 겁니다'],['a','점수 물어보면요?'],['F','그때는 낮잠 시간입니다']]],
  ['l',[['H','오늘은 집에 가도 져야 합니다'],['a','거긴 이기면 안 되는 경기죠'],['b','배우고 갑니다']]])
