/* The new manager meets the squad: who he is, what he wants, one rule, two questions from the floor, and what everyone made of it. Rules and words only. */
// How each choice lands. for: tempers (see TEMPERS) and by how much. room: what happened in the room. tag: what they call him afterwards.
const HELLOS=[
  {k:'game',t:'축구 게임에서 열두 번 우승했습니다. 이번이 열세 번째입니다.',for:{joke:2,frank:.5,listen:-1},room:'셋이 웃고 넷이 박수를 쳤다. 한 명이 어느 게임이냐고 진지하게 물었다.',tag:'열두 번 우승한 사람'},
  {k:'short',t:'말은 짧게, 훈련은 길게 하겠습니다. 이상입니다.',for:{frank:2,joke:-1,meal:-.5},room:'자리에 앉으려던 사람이 다시 일어섰다. 미팅이 끝난 줄 알았단다.',tag:'이상입니다'},
  {k:'video',t:'지난 시즌 영상 다 봤습니다. 다들 생각보다 잘하시던데요?',for:{praise:2,listen:.5,frank:-.5},room:'다들 어깨를 폈다가 "생각보다"에서 조금 내렸다.',tag:'영상 다 본 사람'},
  {k:'rice',t:'오늘 저녁은 제가 사겠습니다. 뚝배기 하나씩 하시죠.',for:{meal:2,joke:.5,frank:-.5},room:'뒤에서 졸던 사람이 깼다. 박수가 제일 길었다.',tag:'뚝배기 감독'},
  {k:'new',t:'감독은 처음입니다. 모르면 많이 물어보겠습니다.',for:{listen:2,frank:1,praise:-.5},room:'고개를 끄덕이는 사람이 많았다. 두 명은 벌써 대답할 준비를 했다.',tag:'질문 많은 감독'},
  {k:'past',t:'전 직장은 말씀드릴 수 없습니다. 풋살과는 상관없습니다.',for:{joke:1.5,praise:.5,frank:-1},room:'옆 사람과 귓속말이 시작됐다. 추측이 네 가지 나왔다.',tag:'전 직장 비밀'}]
const GOALS2=[
  {k:'keep',style:3,name:'공을 안 뺏기는 팀',t:'공은 우리 겁니다. 상대는 구경만 하게 합시다.',for:{praise:.5},room:'화이트보드에 동그라미를 스무 개 그렸다. 아무도 안 물어봤지만 다들 적었다.'},
  {k:'press',style:1,name:'끝까지 쫓아가는 팀',t:'앞에서부터 뺏습니다. 숨은 경기 끝나고 쉽니다.',for:{frank:.5,meal:-.5},room:'누가 창문을 열었다. 벌써 숨이 찬단다.'},
  {k:'counter',style:2,name:'한 방에 끝내는 팀',t:'기다렸다가 한 번에 끝냅니다. 다들 배차 간격으로 단련되셨죠?',for:{joke:.5},room:'버스 이야기가 5분 동안 이어졌다. 전술 이야기는 2분이었다.'},
  {k:'fun',style:0,name:'다시 오고 싶은 팀',t:'이기면 좋고, 져도 웃읍시다. 세 번 연속 지면 안 웃겠습니다.',for:{joke:.5,meal:.5,listen:.5},room:'분위기가 풀렸다. 한 명은 너무 풀려서 의자에서 미끄러졌다.'}]
const RULES2=[
  {k:'late',name:'늦으면 골포스트',t:'늦은 사람끼리 골대를 맞힙니다. 크로스바는 탈출, 골포스트 또는 마지막까지 남으면 조끼 빨래입니다. 저도 늦으면 찹니다.',for:{frank:1,joke:-.5},room:'시계를 보는 사람이 다섯, 눈을 피하는 사람이 여덟이었다.',does:'참석하는 사람이 조금 늘고, 자체전 지각자가 줄어듭니다'},
  {k:'all',name:'온 사람은 다 뛴다',t:'온 사람은 1분이라도 뜁니다. 약속합니다.',for:{listen:1,praise:.5},room:'벤치 쪽에서 박수가 터졌다. 이렇게 큰 소리는 처음 들었단다.',does:'못 뛴 선수가 더 서운해합니다. 뛴 후보는 신납니다'},
  {k:'best',name:'잘하는 사람이 뛴다',t:'실력대로 뜁니다. 저를 설득하지 말고 공을 설득하세요.',for:{frank:1,praise:.5,listen:-1},room:'난로 소리만 들렸다. 누가 스트레칭을 시작했다.',does:'벤치의 불만이 줄어듭니다'},
  {k:'supper',name:'뒤풀이도 경기다',t:'경기는 빠져도 뒤풀이는 안 됩니다. 농담 아닙니다.',for:{meal:2,joke:.5,frank:-.5},room:'메뉴 투표가 바로 올라왔다. 구단 역사상 처음으로 참여율 100%.',does:'뒤풀이 효과가 커집니다. 숙취도 늘어납니다'}]
// Questions from the floor. who: a fixed player, a group, or anyone. Each answer: words, tempers, what the one who asked thinks, extra effects, and the room.
const ASKS=[
  {k:'park',q:'감독님, 차 어디에 세우셨어요? 거기 단속 나오는데.',a:[['자전거 타고 왔습니다.',{joke:1},1,{},'다들 헬멧 자국을 확인했다.'],['잠깐 나갔다 오겠습니다.',{joke:1.5,frank:.5},1,{},'3분 뒤에 돌아왔다. 손에 딱지는 없었다.'],['운영비로 처리하겠습니다.',{frank:-1,joke:.5},0,{money:-3},'김선엽 선수가 조용히 수첩을 꺼냈다.']]},
  {k:'dues',who:'김선엽',q:'회비는 감독님도 내십니까?',a:[['당연히 냅니다. 지금 보내겠습니다.',{praise:1,frank:1},2,{money:12,trust:3},'입금 알림이 울렸다. 박수가 나왔다.'],['저는 재능으로 내겠습니다.',{joke:1.5},-1,{},'"재능은 계좌로 안 들어옵니다"라는 답이 돌아왔다.'],['감독은 일당 받는 거 아니었습니까?',{joke:1,frank:-1},-2,{trust:-2},'난로 위 주전자가 대신 대답했다.']]},
  {k:'shoes',who:'승현욱',q:'저 풋살화가 아직 없는데, 운동화 신고 와도 되나요?',a:[['됩니다. 공은 신발을 안 봅니다.',{praise:1.5,listen:.5},2,{},'신발 자랑하려던 사람이 조용해졌다.'],['다음 주까지 사 오세요. 미끄러지면 다칩니다.',{frank:1},1,{},'단톡방에 신발 추천이 열네 개 올라왔다.'],['제 걸 빌려드리죠. 285입니다.',{joke:1.5},1,{},'신어 봤다. 발이 하나 더 들어간다.']]},
  {k:'number',q:'등번호 바꿀 수 있나요? 세 번째 여쭤보는 겁니다.',a:[['이번 주 안에 답을 드리겠습니다.',{listen:1.5},1,{},'"그 말도 세 번째"라는 말이 뒤에서 들렸다.'],['그 번호가 제일 잘 어울립니다.',{praise:1.5,joke:.5},1,{},'본인도 갑자기 그런 것 같다고 한다.'],['골 넣으면 바꿔 드리죠.',{frank:1,joke:.5},0,{},'열 명이 동시에 바꾸고 싶은 번호를 적었다.']]},
  {k:'baby',who:'dads',q:'아기 낮잠이 두 시인데, 경기 시간을 맞춰 주실 수 있습니까?',a:[['벤치 옆에 유모차 자리를 만들겠습니다.',{listen:1.5,joke:.5},2,{},'아빠 셋이 눈빛을 교환했다. 연대가 시작됐다.'],['아기한테 여섯 시도 되는지 물어봐 주세요.',{joke:1.5},1,{},'"옹알이로 답했습니다"라고 한다. 된다는 뜻이란다.'],['경기가 먼저입니다.',{frank:1,listen:-1},-2,{},'아빠 셋이 창밖을 봤다.']]},
  {k:'drink',who:'강민우',q:'경기 전날 술은 몇 시까지 됩니까?',a:[['열 시까지입니다. 열 시 1분은 안 됩니다.',{frank:1,joke:.5},0,{},'"아홉 시 59분에 두 잔은요?"라는 질문이 이어졌다.'],['이기면 무제한입니다.',{joke:1,meal:1},2,{},'승리에 대한 의지가 갑자기 높아졌다.'],['마신 만큼 뛰면 됩니다.',{frank:1.5,meal:-.5},-1,{},'머릿속으로 계산하는 소리가 들렸다.']]},
  {k:'photo',who:'이동현',q:'어플에 감독님 프로필을 올려야 하는데, 이 사진 맞습니까? 눈을 감고 계셔서요.',a:[['생각하는 표정입니다. 올려 주세요.',{joke:1.5},1,{},'벌써 올라갔다. 좋아요가 네 개다.'],['다시 찍죠. 지금요.',{frank:.5,praise:.5},1,{},'단체 사진이 됐다. 또 눈을 감았다.'],['선수들 사진부터 잘 나오게 해 주세요.',{praise:1.5,listen:.5},1,{},'여기저기서 "저요"라는 소리가 났다.']]},
  {k:'noshow',who:'이동현',q:'감독님, 저희는 노쇼에 엄격합니다. 감독님도 예외가 없는데 괜찮으십니까?',a:[['명단 맨 위에 저부터 적어 두세요.',{praise:1,frank:.5},2,{trust:2},'이미 적혀 있었다. 연필로.'],['구장에 텐트 치고 자겠습니다.',{joke:1.5},1,{},'텐트 칠 자리를 두 명이 추천했다. 한 자리는 골대 안이다.'],['한 번은 봐주시죠.',{meal:.5,frank:-1},-2,{trust:-2},'방 온도가 2도 내려갔다. 난로는 켜져 있었다.']]},
  {k:'squat',who:'이건희',q:'하체는 하십니까?',a:[['매일 백 개 합니다.',{frank:1,praise:.5},2,{},'코치가 처음으로 고개를 끄덕였다. 0.5cm 정도였다.'],['마음으로 합니다.',{joke:1.5},-1,{},'코치의 눈썹이 올라갔다. 다른 사람들은 고개를 숙이고 웃었다.'],['오늘부터 코치님께 배우겠습니다.',{listen:1.5,praise:.5},2,{},'월요일 새벽 여섯 시로 약속이 잡혔다. 취소는 안 된단다.']]},
  {k:'last',q:'지난 감독님은 왜 그만두셨는지 들으셨어요?',a:[['안 묻겠습니다. 저는 오래 있겠습니다.',{praise:.5,listen:1},1,{trust:1},'"그분도 그렇게 말했는데"라는 혼잣말이 들렸다.'],['혹시 여러분 때문입니까?',{joke:1.5,frank:.5},0,{},'스물일곱 명이 동시에 신발 끈을 묶었다.'],['들었습니다. 그래서 왔습니다.',{frank:1.5,joke:.5},1,{},'무슨 뜻인지 아무도 모르지만 멋있었단다.']]},
  {k:'yell',q:'골 넣으면 세리머니는 자유입니까?',a:[['자유입니다. 대신 10초 안에 끝내 주세요.',{joke:1,listen:.5},1,{},'벌써 셋이 짝을 지어 연습한다.'],['넣고 나서 물어보세요.',{frank:1.5,joke:.5},-1,{},'질문한 사람이 천천히 앉았다.'],['저한테 와서 안기면 됩니다.',{joke:1,praise:1},1,{},'질문한 사람이 천천히 뒤로 갔다.']]},
  {k:'club',q:'저희 팀 이름이 왜 할라피뇨인지는 아십니까?',a:[['작아도 맵다. 맞습니까?',{praise:1.5,frank:.5},1,{trust:2},'합격이라는 소리가 들렸다. 시험이었나 보다.'],['피자 먹다가 지은 거 아닙니까?',{joke:1.5,meal:1},0,{},'창단 멤버 두 명이 놀란 얼굴로 서로를 봤다.'],['모릅니다. 알려 주시죠.',{listen:1.5},1,{},'설명이 17분 걸렸다. 사람마다 내용이 달랐다.']]}]

/* ---------- what each of them made of it ---------- */
const bestNames=c=>MEMBERS.map(p=>[p.name,caOf(c,p.name)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
// How much one player liked what was said so far. Half of it is how he likes to be spoken to, half is what it means for him.
function likedBy(c,n){
  const m=c.meet,t=temperOf(c,n),p=member(n),at=k=>p.at[k]??11,feel=o=>o?.for?.[t]||0,rank=bestNames(c).indexOf(n)
  const h=HELLOS.find(x=>x.k===m.hello),g=GOALS2.find(x=>x.k===m.way),u=RULES2.find(x=>x.k===m.rule)
  let v=(seeded(c.id+n+'first')()-.5)*1.2+feel(h)+feel(g)+feel(u)
  if(g)v+={keep:(at('pas')+at('tch')-26)*.22,press:(at('sta')-11.500)*.4,counter:(at('spd')+at('acc')-23)*.18,fun:at('imp')>14?-.6:.4}[g.k]
  if(u)v+={late:p.days>5?.6:p.days<4?-.8:0,all:rank>13?.8:rank<5?-.9:0,best:rank<9?.8:rank>17?-1:0,supper:n==='강민우'?1:DADS.includes(n)?-1.2:HUSBANDS.includes(n)?-.5:.2}[u.k]
  for(const x of m.asked||[]){if(x.pick===undefined)continue;const a=askOf(x)[x.pick];v+=.8*(a[1][t]||0)+(x.who===n?a[2]:0);if(x.k==='baby'&&DADS.includes(n)&&x.who!==n)v+=.6*a[2]}
  return v
}
const askOf=x=>ASKS.find(q=>q.k===x.k).a
const moodAfter=v=>v>=1.7?2:v>=-.1?1:0,AFTERWORD=['팔짱','지켜봄','마음 열림']
// Two questions: one from someone in particular, one from anybody.
function drawAsks(c,r=Math.random){
  const [x,y]=[r()<.4?ASKS.find(q=>q.k==='noshow'):mix(ASKS.filter(q=>q.who),r)[0],mix(ASKS.filter(q=>!q.who),r)[0]],used=x.who==='dads'?pickOne(DADS,r):x.who
  return mix([{k:x.k,who:used},{k:y.k,who:pickOne(MEMBERS.map(p=>p.name).filter(n=>n!==used&&n!==COACH),r)}],r)
}
/* Lines. First what fits the man and the choice, then what fits his mood. Nobody repeats what another has said. */
const LINES={
  keepUp:['드디어 패스할 이유가 생겼네요.','공 안 뺏기는 건 자신 있습니다. 리모컨도 안 뺏깁니다.'],keepDown:['저는 공을 오래 갖고 있으면 불안해집니다.','공이 저를 싫어하는데 괜찮을까요?'],
  pressUp:['뛰는 건 자신 있습니다. 어디로 뛰는지만 알려 주세요.','숨 안 차는 비결이요? 안 멈추면 됩니다.'],pressDown:['쫓아가기는 하겠습니다. 전반 10분까지요.','저는 마음으로 쫓아가겠습니다.','심폐소생술 하실 줄 아는 분 계시죠?'],
  counterUp:['한 번에 뛰는 건 제 전공입니다.','출발 신호만 크게 외쳐 주세요.'],counterDown:['제가 도착하면 경기가 끝나 있을 것 같습니다.','저는 기다리는 쪽을 맡겠습니다.'],
  funUp:['이런 팀을 찾고 있었습니다. 3년째 여기 있었네요.','웃으면서 집에 간 게 언제였더라.'],funDown:['저는 이겨야 웃음이 나옵니다.','져도 웃자고요? 연습해 보겠습니다.'],
  lateDown:['그날은 버스가 늦었습니다. 매주요.','조끼 세제는 어떤 걸 쓰면 됩니까?','다음 주부터 일찍 오겠습니다. 다다음 주일 수도 있습니다.'],lateUp:['저는 늘 30분 먼저 옵니다. 이제야 알아주시네요.','드디어 정의가 실현됩니다.'],
  allUp:['저 오늘부터 축구화 두 켤레 챙깁니다.','1분이면 됩니다. 1분 안에 보여 드리겠습니다.','부모님께 오셔도 된다고 말씀드렸습니다.'],allDown:['그럼 저는 언제 쉽니까?'],
  bestUp:['좋습니다. 숨길 게 없습니다.','공은 이미 설득됐습니다.'],bestDown:['저는 공이랑 아직 어색한 사이입니다.','실력대로면… 조끼 접는 실력도 쳐 주십니까?','벤치에 방석 하나 놔도 되죠?'],
  supperUp:['감독님, 존경합니다. 벌써요.','저는 뒤풀이에서 다친 적이 한 번도 없습니다.'],supperDad:['집에 말해 보겠습니다. 결과는 단톡방에 올리겠습니다.','"경기"라고 하면 나갈 수 있습니다. 뒤풀이라고만 안 하시면요.','포장도 됩니까?'],
  joke2:['처음엔 걱정했는데 웃겨서 합격입니다.','오랜만에 회의에서 안 졸았습니다.'],frank2:['돌려 말 안 하셔서 좋습니다.','할 말만 하시네요. 저랑 맞습니다.'],listen2:['끝까지 들어 주셔서 감사합니다.','제 말에 고개 끄덕여 주신 감독님은 처음입니다.'],praise2:['저 잘한다고 하신 거 맞죠? 녹음할걸.','감독님 보는 눈이 있으십니다.'],meal2:['밥 사 주는 사람은 나쁜 사람이 아닙니다.','배부르니까 믿음이 갑니다.'],
  up:['느낌이 좋습니다. 근거는 없습니다.','오늘부터 감독님 편입니다. 상황 봐서요.','집에 가서 자랑했습니다. 아무도 안 물어봤지만요.','다음 경기 휴가 냈습니다. 휴일인데도요.','이번엔 뭔가 다릅니다. 저번에도 그랬지만요.','감독님 번호 저장했습니다. 하트는 아직 안 붙였습니다.','저 방금 유니폼 다렸습니다.','박수 칠 때 손바닥이 아팠습니다. 진심이었나 봅니다.','단톡방 알림 켰습니다. 2년 만입니다.','의자가 불편했는데 끝까지 앉아 있었습니다. 그 정도입니다.'],
  mid:['일단 지켜보겠습니다. 제일 앞자리에서요.','나쁘지 않습니다. 제가 할 수 있는 최고의 칭찬입니다.','회비만 안 오르면 됩니다.','반은 이해했고 반은 추웠습니다.','저는 원래 표정이 이렇습니다.','첫인상은 7점입니다. 10점 만점인지는 비밀입니다.','말씀 중에 난로를 보고 있었습니다. 듣긴 들었습니다.','주차 자리만 안 겹치면 좋겠습니다.','전 감독님도 처음엔 좋았습니다.','커피는 믹스가 좋습니다. 참고해 주세요.','경기 두 번만 보고 말씀드리겠습니다.','질문하려고 했는데 끝났습니다.','의자가 모자라서 서 있었습니다. 다리 운동이 됐습니다.','이름은 외웠습니다. 감독님 이름이요.'],
  down:['제 마음을 얻으려면 패스를 주세요.','메모하려고 펜을 꺼냈다가 넣었습니다.','저는 말보다 다음 주 날씨가 궁금합니다.','박수는 쳤습니다. 손이 시려서요.','집에 오는 길에 라디오를 껐습니다. 생각이 많아서요.','한 달만 두고 보겠습니다. 두 달일 수도 있습니다.','오늘 한 말씀, 캡처는 못 했습니다.','저는 원래 뒤늦게 좋아하는 편입니다.']}
const OWN={
  이건희:['합격 여부는 스쿼트 보고 말씀드리겠습니다.','말은 됐고, 월요일에 봅시다.','목소리에 하체 힘이 없습니다. 고치면 됩니다.'],
  이도원:['화이트보드 펜은 제자리에 꽂아 주세요. 그것만 지키시면 됩니다.','의자 다 접고 가 주신 감독님은 처음입니다.','조끼 개수부터 세겠습니다. 감독님 것까지 스물여덟 장입니다.'],
  이동현:['감독님도 투표 꼭 눌러 주세요. 저희는 노쇼에 엄격합니다.','투표 올렸습니다. "감독님 첫인상." 익명 아닙니다.','미팅 영상 올렸습니다. 조회 수 27입니다.','회의록에는 "좋았음"이라고 적었습니다.'],
  김선엽:['회비 통장은 제가 계속 관리합니다. 그것만 확인하고 싶었습니다.','난로 기름값은 운영비로 처리했습니다.','영수증은 꼭 챙겨 주세요. 부탁입니다.'],
  강민우:['어제 마셔서 반만 들었습니다. 들은 반은 좋았습니다.','해장하면서 들었는데 국물처럼 시원했습니다.','의자가 자꾸 돌아서 집중이 어려웠습니다. 제 의자만요.'],
  승현욱:['저 오늘 처음 왔는데, 여기 맞게 온 거죠?','다들 메모하시길래 저도 했습니다. 점심 메뉴를요.','모르는 말이 많았지만 느낌은 알겠습니다.'],
  이지행:['뒤에서 조용히 듣고 있었습니다. 공 잡으면 말하겠습니다.','공 달라는 말씀이시죠? 알겠습니다.']}
function firstWords(c){
  const m=c.meet,used=new Set(),r=seeded(c.id+'words'),out=[],take=list=>{const x=mix((list||[]).filter(t=>!used.has(t)),r)[0];if(x)used.add(x);return x},rank=bestNames(c)
  for(const n of mix(MEMBERS.map(p=>p.name),r)){
    const v=likedBy(c,n),lv=moodAfter(v),up=lv===2,p=member(n),at=k=>p.at[k]??11,own=[]
    if(OWN[n]&&r()<(n===COACH?1:.85))own.push(OWN[n])
    if(m.rule==='supper')own.push(DADS.includes(n)||HUSBANDS.includes(n)&&!up?LINES.supperDad:up?LINES.supperUp:0)
    if(m.rule==='late'&&(p.days<4&&!up||p.days>5&&lv))own.push(p.days<4?LINES.lateDown:LINES.lateUp)
    if(m.rule==='all'&&(rank.indexOf(n)>13&&lv||rank.indexOf(n)<5&&!up))own.push(rank.indexOf(n)>13?LINES.allUp:LINES.allDown)
    if(m.rule==='best'&&(rank.indexOf(n)<9&&lv||rank.indexOf(n)>15&&!up))own.push(rank.indexOf(n)<9?LINES.bestUp:LINES.bestDown)
    const fit={keep:at('pas')+at('tch')>28?1:at('pas')+at('tch')<24?-1:0,press:at('sta')>13?1:at('sta')<12?-1:0,counter:at('spd')+at('acc')>25?1:at('spd')+at('acc')<21?-1:0,fun:at('imp')>14?-1:up?1:0}[m.way]
    if(fit>0&&lv)own.push(LINES[m.way+'Up']);if(fit<0&&!up)own.push(LINES[m.way+'Down'])
    const h=HELLOS.find(x=>x.k===m.hello),t=temperOf(c,n);if(up&&(h?.for[t]||0)>1)own.push(LINES[t+'2'])
    let text;for(const list of OWN[n]&&own[0]===OWN[n]?own:mix(own.filter(Boolean),r))if(text=take(list))break
    out.push({n,lv,text:text||take([LINES.down,LINES.mid,LINES.up][lv])||take(LINES.mid)||take(LINES.up)||'...'})
  }
  return out.sort((a,b)=>b.lv-a.lv)
}
/* ---------- the meeting itself ---------- */
const MEET_STEPS=['인사','방향','규칙','질문','반응']
const meetReady=(c,r=Math.random)=>c.meet={at:0,hellos:mix(HELLOS,r).slice(0,3).map(x=>x.k),asked:drawAsks(c,r)}
// at: 0 before it starts, 1 hello, 2 direction, 3 rule, 4 and 5 questions, 6 over.
function meetSay(c,k){
  const m=c.meet;if(m.done)return
  if(m.at===0)m.at=1
  else if(m.at===1){const x=HELLOS.find(h=>h.k===k);m.hello=k;m.at=2}
  else if(m.at===2){const x=GOALS2.find(h=>h.k===k);m.way=k;m.at=3}
  else if(m.at===3){const x=RULES2.find(h=>h.k===k);m.rule=k;m.at=4}
  else if(m.at<6){m.asked[m.at-4].pick=+k;if(++m.at===6)meetOver(c)}
}
// One step back takes the last answer back too. Nothing has been settled before the end.
function meetBack(c){const m=c.meet;if(m.done||!m.at)return;m.at--;if(m.at>3)delete m.asked[m.at-4].pick;else delete m[['','hello','way','rule'][m.at]]}
// What the room did after the last answer.
function roomSaid(m){
  if(!m.at)return '구장 주차장 옆 컨테이너. 온 사람은 '+MEMBERS.length+'명, 의자는 '+(MEMBERS.length-3)+'개.'
  if(m.at===1)return '박수가 짧고 컸다. 의자는 세 개가 모자랐다.'
  if(m.at>4){const x=m.asked[m.at-5];return askOf(x)[x.pick][4]}
  return [HELLOS,GOALS2,RULES2][m.at-2].find(x=>x.k===m[['hello','way','rule'][m.at-2]]).room
}
function meetOver(c){
  const m=c.meet,g=GOALS2.find(x=>x.k===m.way),ex=m.asked.map(x=>askOf(x)[x.pick][3]);m.done=true
  m.words=firstWords(c);m.tag=HELLOS.find(x=>x.k===m.hello).tag;c.rule=m.rule
  c.plan.style=g.style;c.know[g.style]=Math.min(100,c.know[g.style]+15)
  m.trust=ex.reduce((a,x)=>a+(x.trust||0),0)+(m.rule==='late'?2:0);c.trust=limit(c.trust+m.trust,0,100)
  m.money=0;for(const x of ex)if(x.money){m.money+=x.money;x.money>0?enter(c,'감독 회비',x.money):spend(c,'주차 위반 과태료',-x.money)}
  // What he now knows of them: those who were won over showed how they like to be spoken to.
  const open=m.words.filter(w=>w.lv===2);m.known=open.slice(0,3).map(w=>w.n);m.known.forEach(n=>(c.known??={})[n]=true)
  m.words.forEach(w=>cheer(c,w.n,limit(likedBy(c,w.n)*.075,-.2,.32)))
  tell(c,'첫 미팅을 마쳤습니다. 마음을 연 선수 '+open.length+'명, 감독님 별명은 "'+m.tag+'"입니다.','good')
}
// No speech: a line in the group chat instead.
function meetSkip(c){c.meet={done:true,skip:true};tell(c,'첫 미팅은 단톡방 인사로 대신했습니다. 읽은 사람 27명, 답한 사람 4명입니다.')}
