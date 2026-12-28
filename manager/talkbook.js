/* 단톡방 대사집. Everything the group chat can talk about, apart from the lines right after a match (chat.js).
   대사를 더 넣고 싶으면 이 파일만 고치면 됩니다.

   대화 한 줄은 "역할 할 말", 줄과 줄 사이는 " / " 입니다.
     a b d e : 그날 뽑힌 아무나 (서로 다른 사람)      K 이건희, L 이동현, D 이도원, S 김선엽
     z y x  : 조건이 정해 준 사람                    *  시스템 안내      me 감독
     "정체불명: 할 말" 처럼 쌍점이 붙으면 단톡방 밖의 사람입니다.
   줄 끝 표시: ^del 삭제된 메시지, ^gap 몇 시간 뒤, ^re 맨 처음 말에 답장, ^👍5 이모지 반응
   say 여러 개는 같은 상황의 다른 대사입니다. "존댓말¦반말" 이면 그 사람 말투에 맞는 쪽을 씁니다.

   상황 하나: {id, at:언제, k:종류, by:{a:'성향'}, if:(c,f)=>조건, say:[...], re:분위기, pick:[감독 답장...]}
     at   after 경기 다음 날, mid 주중, three 사흘 전, eve 전날, train0 훈련 전, train1 훈련 뒤, day 경기 당일, end 시즌 끝
     k    daily 일상, match 경기, squad 선수단, call 감독이 답할 일
     re   다른 사람들이 거드는 말의 분위기: any w l plan food sad, 없으면 거들지 않음
     pick [감독 답장, 그 뒤의 대화, 효과]. 효과는 groupchat.js의 roomEffect를 보세요.
   "님"은 그대로 쓰면 됩니다. 나이순으로 형님, 형, 이름으로 바뀌고 형은 말을 놓습니다(manners.js). 적힌 그대로 두려면 줄 끝에 ^raw. */

/* ---------- 채팅 성향 20가지 ---------- */
// say: how much he writes. Every career deals them anew. The few that belong to a real member are in folks.js.
const CHATTERS={
  notice:{name:'공지무새',note:'감독보다 먼저 공지합니다.',say:1.3,re:{any:['공지에 올려 뒀습니다','정리해서 다시 올리겠습니다','자세한 건 제가 먼저 공지했습니다'],plan:['제가 30분 전에 먼저 공지했습니다','감독님 공지 전에 제 공지부터 봐 주세요'],w:['승리 공지 올렸습니다. 필독입니다'],l:['패배 공지는 안 올리겠습니다'],food:['메뉴 공지 올리겠습니다. 댓글로 인원수요']}},
  lurk:{name:'읽씹형',note:'읽었습니다. 답은 없습니다.',say:.25,re:{any:['ㅇ','네','ㅇㅇ'],w:['ㅋ'],l:['...'],plan:['ㅇ']}},
  sleep:{name:'잠수형',note:'경기 당일에야 나타납니다.',say:.3,re:{any:['방금 봤습니다. 무슨 얘기예요?','살아 있습니다','알림 꺼 놔서 이제 봅니다'],plan:['내일 봅시다. 아마도요','저 아직 이 방에 있었네요']}},
  cash:{name:'총무형',note:'회비와 입금과 대관에 집착합니다.',say:1.1,re:{any:['그거 회비로 하신 거예요?','영수증 주세요','입금 먼저 부탁드립니다'],food:['1인당 얼마예요?','선입금 받습니다'],w:['이겼으니까 회비도 시원하게 부탁드립니다'],l:['졌어도 회비는 나갑니다'],plan:['대관료 생각해서라도 다 와 주세요']}},
  feast:{name:'회식무새',note:'경기보다 뒤풀이입니다.',say:1.2,re:{any:['그래서 밥은 어디서 먹어요?','고기 얘기인 줄 알고 들어왔습니다','메뉴만 정해 주세요'],food:['저 이미 자리 잡았습니다','2인분부터 된대요. 저 혼자 됩니다'],w:['이겼으니까 소고기죠?'],l:['진 날은 국물입니다'],plan:['끝나고 메뉴에 따라 참석하겠습니다']}},
  tactic:{name:'전술충',note:'전술 영상을 보냅니다. 깁니다.',say:1.1,re:{any:['이거 보시면 답 나옵니다 (18분짜리 영상)','하프 스페이스 얘기 좀 해도 될까요','유럽에서는 이럴 때 이렇게 안 합니다'],w:['제가 보낸 영상 보셨죠?'],l:['영상 3분 40초부터 보시면 이유가 나옵니다'],plan:['대형 그려 왔습니다. 화살표 색깔별로요']}},
  emoji:{name:'이모티콘형',note:'모든 대답이 👍입니다.',say:.9,re:{any:['👍','👍👍','🙏','😂'],w:['🔥🔥🔥','🏆'],l:['😇','🫠'],plan:['👍','🙆'],food:['🍖','🍚👍'],sad:['🙏','🫂']}},
  late:{name:'뒷북형',note:'공지에 있는 걸 다시 묻습니다.',say:1,re:{any:['근데 그게 언제예요?','방금 들어왔는데 요약 좀요','저 지난주 얘기인 줄 알았어요'],plan:['몇 시라고요?','장소가 어디예요? 위에 안 보여서요'],food:['밥 먹는 거예요? 언제요?'],w:['근데 이겼어요?'],l:['근데 누구랑 했어요?']}},
  flake:{name:'불참빌런',note:'참석을 누르고 사라집니다.',say:.8,re:{any:['저 그날은 좀 봐야 할 것 같아요','일단 참석인데 확정은 아닙니다'],plan:['참석 눌렀습니다. 지금은요','갑자기 일이 생길 것 같은 예감이 듭니다'],food:['밥은 확정입니다'],w:['다음 주도 이 기세로 가시죠. 저는 상황 보고요'],l:['다음엔 제가 꼭. 아마 꼭']}},
  mood:{name:'분위기메이커',note:'싸움이 나면 드립을 칩니다.',say:1.5,re:{any:['ㅋㅋㅋㅋㅋ 이 방 왜 이래요','자 다들 심호흡 한번 하고요','이 방 알림을 못 끄는 이유'],w:['지금 이 방 온도 40도','다들 목소리 낮추세요. 옆방 들려요'],l:['괜찮아요. 우리 얼굴로는 이겼습니다','슬픈 사람 손. 안아 드림'],sad:['제가 기프티콘 쏩니다. 물은 셀프입니다'],food:['저 오늘 고기 뒤집는 연습하고 갑니다']}},
  essay:{name:'장문충',note:'새벽에 반성문을 씁니다.',say:.9,re:{any:['길게 써도 될까요? 이미 썼습니다','제 생각은 이렇습니다. 첫째... (전체 보기)'],w:['오늘의 승리는 단순한 승리가 아니었습니다. 먼저... (전체 보기)'],l:['먼저 고개 숙여 사과드립니다. 1. 저의 위치 선정... (전체 보기)'],plan:['참석합니다. 다만 세 가지 말씀드릴 것이 있습니다']}},
  ace:{name:'조용한 에이스',note:'잘하는데 말이 없습니다.',say:.35,re:{any:['네','괜찮습니다','ㅎㅎ'],w:['수고하셨습니다'],l:['제가 더 뛰겠습니다'],plan:['갑니다']}},
  ride:{name:'카풀무새',note:'늘 태워 줄 사람을 찾습니다.',say:1,re:{any:['혹시 합정 쪽 지나가시는 분?','저는 조수석만 있으면 됩니다'],plan:['참석이요. 태워 주시면요','누구 차 비어요?'],food:['2차 장소까지 태워 주실 분?'],w:['승리의 카풀 모집합니다'],l:['집까지 말없이 태워 주실 분']}},
  gear:{name:'장비충',note:'모든 원인은 신발입니다.',say:1.1,re:{any:['그거 신발 때문입니다','밑창이 문제예요','신상 나왔는데 보셨어요? (링크)'],w:['오늘 새 깔창이었습니다. 우연일까요'],l:['깔창 바꾸면 달라집니다'],plan:['새 신발 길들이러 갑니다']}},
  sunny:{name:'긍정왕',note:'무슨 일이든 오히려 좋습니다.',say:1.2,re:{any:['좋은데요?','오히려 좋습니다','다 잘될 겁니다'],w:['역시 될 줄 알았습니다'],l:['점수 빼고 다 좋았습니다','다음 경기가 더 기대되네요'],plan:['비가 와도 좋습니다. 시원하잖아요'],sad:['더 좋은 일이 오려나 봅니다'],food:['뭘 먹어도 맛있을 예정입니다']}},
  touchy:{name:'예민보스',note:'농담에도 진지합니다.',say:.9,re:{any:['그거 저한테 하시는 말씀이세요?','농담인 건 아는데 조금 그렇네요','마침표가 차갑네요'],w:['근데 아까 저 들으라고 하신 거죠?'],l:['저 때문이라는 거죠?'],plan:['시간 저한테만 안 물어보신 것 같은데요']}},
  hype:{name:'설레발형',note:'1승만 해도 우승 얘기를 합니다.',say:1.3,re:{any:['이거 완전 우승 각인데요','우리 영화 나오면 제 역은 누가 하죠'],w:['트로피 놓을 자리 재 놨습니다','이 기세면 연말에 시청 앞입니다'],l:['우승 팀도 지는 날이 있습니다. 각본입니다'],plan:['이번에 이기면 우승 확정 아닌가요?']}},
  excuse:{name:'변명형',note:'원인은 항상 바깥에 있습니다.',say:1,re:{any:['제 잘못은 아닌데요','그날 공이 유난히 둥글었습니다'],w:['오늘은 핑계 댈 게 없네요. 어색합니다'],l:['잔디가 짧았습니다','공이 평소보다 둥글었습니다'],plan:['길이 막힐 것 같아서 미리 말씀드립니다']}},
  pun:{name:'아재개그형',note:'아무도 안 웃습니다. 계속합니다.',say:1.1,re:{any:['풋살은 풋풋할 때 하는 겁니다','제 유머에는 오프사이드가 없습니다'],w:['이긴 이유요? 이기적이라서요'],l:['진 건 진짜로 집니다. 진지하게요'],plan:['참석합니다. 참 석연치 않지만요'],food:['고기는 고기서 고기죠']}},
  stat:{name:'기록집착형',note:'도움 하나에 잠을 못 잡니다.',say:1,re:{any:['제 기록 하나 확인 부탁드립니다','도움은 언제 반영되나요?'],w:['기록 올라오면 제 이름부터 검색합니다'],l:['졌어도 기록은 기록이니까요'],plan:['출석 체크는 몇 시 기준이에요?']}}}

/* ---------- 상황 ---------- */
const lastRes=(...k)=>(c,f)=>k.includes(f.res),winRun=n=>(c,f)=>f.run>=n,lossRun=n=>(c,f)=>f.run<=-n
const oneOf=(list,f)=>{const l=list.filter(n=>f.pool.includes(n));return l.length?{z:pickOne(l,f.r)}:false}
// The last game among ourselves: a buyer and a drinker of coffee, and the one who took the bibs home.
const someOf=(l,f,r=f.r)=>pickOne((x=>x.length?x:l)(l.filter(n=>n!==COACH&&!STAFF_CHAT[n]&&f.pool.includes(n))),r)
function scrimCast(c,f){const l=c.scrim?.last;if(!l)return false;const z=someOf(l.drinkers,f),y=someOf(l.buyers,f);return z&&y&&z!==COACH&&y!==COACH&&{z,y,sc:l.names[0]+' '+l.score[0]+' : '+l.score[1]+' '+l.names[1],tw:l.names[l.won],tl:l.names[1-l.won],dn:l.drinkers.length}}
function bibCast(c,f){const l=c.scrim?.last;return !!l?.wash&&l.wash!==THEBOSS&&l.wash!=='이도원'&&{z:l.wash,bb:l.bibs,kk:l.kicks,nn:l.netted}}
const foeIs=k=>(c,f)=>!!f.nv&&hasHabit(rivalOf(c),k)
const freshBibs=c=>{const l=c.scrim?.last;return !!l?.wash&&c.gc.mem.k-l.mk===1}
const BOOK=[
  /* 경기 다음 날 */
  {id:'stairs',at:'after',k:'daily',re:'any',say:['a 지하철 계단에서 난간 잡고 내려오는 중입니다 / b 저는 뒤로 내려왔어요 / d 저는 아직 위에 있습니다','a 알람 끄려고 팔 뻗다가 쥐 났습니다 / b 발로 끄세요 / a 발이 더 아파요','a 회사 계단 내려가는데 뒤에 줄 섰습니다 / b 몇 층인데요 / a 2층이요']},
  {id:'video',at:'after',k:'match',re:'any',say:['L 어제 경기 영상 올라왔습니다 / a 제 실수한 부분만 편집 가능한가요? / L 그러면 영상이 4분밖에 안 남는데요','L 영상 업로드했습니다. 화질은 480p입니다 / a 제 얼굴이 네모예요 / L 초상권 보호입니다','L 영상 조회 수 9회입니다 / a 저 네 번 봤어요 / b 저 다섯 번이요 / L 계산이 맞네요']},
  {id:'lostbox',at:'after mid',k:'daily',say:['D 구장 분실물입니다. 물통 2, 양말 1, 무릎 보호대 왼쪽 / a 양말 제 거예요 / D 구멍 위치 말씀해 보세요 / a ...엄지 쪽이요 / D 본인 확인됐습니다','D 물통 주인 찾습니다. 겉에 "물"이라고 적혀 있습니다 / a 제 거예요 / b 제 건데요 / D 안에 뭐 들었는지 먼저 말하는 분 드립니다 / a 물이요 / b 물이요']},
  {id:'vests',at:'after mid',k:'daily',if:c=>!freshBibs(c),say:['D 조끼 빨래 인증 부탁드립니다. 이번 당번 {a} 님 / a (세탁기 앞에서 찍은 사진) / D 조끼가 안 보이는데요 / a 지금 보니까 이불이네요','a 조끼 다 빨았습니다 / D 고생하셨습니다. 몇 장이에요? / a 14장이요 / D 15장인데요 / a ...저 지금 입고 있네요']},
  {id:'limp',at:'after',k:'daily',re:'any',say:['a 회사에서 절뚝거리니까 팀장님이 산재 되냐고 물어보셨습니다 / b 뭐라고 했어요 / a 취미라고요 / b 더 걱정하시겠네','a 회의하다 일어나는데 "아이고" 소리가 났습니다 / b 의자에서요? / a 저한테서요']},
  {id:'split',at:'after',k:'daily',if:(c,f)=>f.supper&&{m:f.supper[0],p:f.supper[1]},say:['S 어제 {m} {p}만 원 나왔습니다. 운영비로 처리했습니다 / a 저 물밖에 안 마셨는데요 / S 운영비라니까요 / a 그래도 알아 두시라고요','S 어제 {m} 영수증 확인 중입니다. 마지막에 아이스크림 누가 넣었어요? / a 👍 / S 엄지 말고 이름이요']},
  {id:'clinic',at:'after mid',k:'daily',re:'sad',say:['a 정형외과 왔는데 대기실에 {b} 님 계시네요 / b 모른 척하기로 했잖아요 / a 선생님이 저희 단체냐고 물어보셨어요','a 물리치료 받는데 옆 침대에서 아는 코골이 소리가 납니다 / b 저 아닙니다 / a 어떻게 아셨어요']},
  {id:'watch',at:'after',k:'daily',say:['a 시계가 어제 제 운동 강도를 "위험"이라고 했습니다 / b 몇 분 뛰었는데요 / a 6분이요','a 스마트워치가 어제 "산책을 마칠까요?"라고 물었습니다 / b 경기 중에요? / a 네. 전력 질주할 때요']},
  {id:'dishes',at:'after',k:'daily',if:(c,f)=>oneOf(HUSBANDS,f),say:['z 어제 늦게 들어가서 오늘 설거지 당번입니다 / a 며칠이요? / z 기간은 안 정해 주셨습니다','z 집에 "한 게임만"이라고 하고 나갔는데 영상이 올라왔네요 / L 내릴까요? / z 이미 보셨습니다']},
  {id:'dadshoe',at:'after mid',k:'daily',if:(c,f)=>oneOf(DADS,f),say:['z 애가 제 축구화에 인형을 재워 놨습니다 / a 잘 자던가요 / z 냄새 때문에 인형이 일어났습니다','z 애가 골대 그려 왔는데 저만 골대 밖에 있습니다 / a 관찰력이 좋네요 / b 사실주의네요']},
  {id:'dadlost',at:'after',k:'match',if:(c,f)=>f.res==='l'&&oneOf(DADS,f),say:['z 애가 "아빠 또 졌어?"라고 물어봤습니다 / a 뭐라고 하셨어요 / z 아빠는 양보했다고요 / b 저도 그렇게 말하겠습니다']},
  {id:'groupshot',at:'after',k:'daily',re:'any',say:['a 단체 사진에서 제가 배경이네요 / b 산인 줄 알았어요 / a 산 맞습니다. 오늘부터','a 단체 사진 누가 찍었어요? 제 발만 나왔는데요 / L 발이 제일 잘 나와서요']},
  {id:'bgm',at:'after',k:'match',if:(c,f)=>f.goals>0&&f.goals<4&&{n:f.goals},say:['L 하이라이트 배경 음악 추천받습니다 / a 비장한 걸로요 / b 웅장한 걸로요 / d 우리 골이 {n}개인데 음악이 더 길겠네요']},
  {id:'flex',at:'after',k:'match',if:lastRes('w'),re:'w',say:['a 회사에서 어제 이겼다고 하니까 "축구요?" 하길래 "풋살이요" 했더니 "아..." 하셨습니다 / b 그 "아"가 제일 아프죠','a 출근길에 {lg}라고 혼잣말했습니다 / b 옆 사람이 뭐래요 / a 자리를 바꿨습니다','a 어제 이긴 거 아직 아무한테도 말 안 했습니다 / b 왜요 / a 물어봐 주기를 기다리는 중입니다']},
  {id:'nightessay',at:'after',k:'match',by:{a:'essay'},hour:'dawn',if:lastRes('l'),re:'l',say:['a 잠이 안 와서 씁니다. {lv}전을 돌아보면 첫째, 저의 판단이 늦었고 둘째, 발이 늦었고 셋째, 집에도 늦었습니다. 넷째는... (전체 보기) / b 읽다가 출근했습니다 ^gap / d 저는 퇴근길에 마저 읽겠습니다','a 새벽이라 조금 길게 적겠습니다... (전체 보기) / b 스크롤을 세 번 내렸는데 아직 전반전이에요 ^gap / a 서론입니다']},
  {id:'ceiling',at:'after',k:'match',if:(c,f)=>f.gap<=-3,say:['a (아무 말 없이 천장 사진) / b ... / d 👍 / b 이럴 때 엄지는 아니에요','a {lg} / b 숫자만 보내지 마세요 / a 혼자 보고 있기가 힘들어서요']},
  {id:'drawn',at:'after',k:'match',if:lastRes('d'),say:['a 어제 {lg}, 이긴 걸로 치면 안 되나요 / b 누가 쳐 줘요 / a 저희끼리요 / d 그럼 이긴 걸로요']},
  {id:'sorryred',at:'after',k:'match',if:(c,f)=>f.red&&{z:f.red},say:['z 어제 퇴장당한 사람입니다. 다음 경기는 응원석에서 뵙겠습니다 / a 응원은 살살 부탁드려요 / z 목소리로는 태클 안 하겠습니다']},
  {id:'momtreat',at:'after',k:'match',if:(c,f)=>f.mom&&{z:f.mom,mk:f.momMark},say:['a {z} 님 어제 MOM인데 커피 안 쏘세요? / z 평점 {mk}점에 커피값이 들어 있는 줄 몰랐습니다 / b 라떼까지는 해 주셔야죠 / z 점수를 깎아 주세요','a 어제 {z} 님 평점 {mk}점이요 / z 부끄럽습니다 / b 프로필 사진 그 점수로 바꾸셨던데요 / z 부끄러운 거랑 자랑하는 건 다릅니다']},
  {id:'hiredhero',at:'after',k:'match',if:(c,f)=>f.hero&&{q:f.hero.name,j:f.hero.job},say:['a 어제 {q} 님 골 넣고 바로 출근하셨대요 / b 무슨 일 하시는데요 / a {j}요 / b 우리 중에 제일 성실하시네']},
  {id:'foehero',at:'after',k:'match',if:(c,f)=>f.foe&&{q:f.foe.name,j:f.foe.job},say:['a 어제 상대편 {q} 님한테 먼저 연락한 사람 없어요? / b 감독님 폰에 있을걸요 / a 골 먹고 나서 생각났습니다']},
  {id:'coachloss',at:'after',k:'match',if:lastRes('l'),say:['K 어제 진 거, 오늘 하체로 푼다 / a 저 어제 풀타임이었는데요 / K 그럼 상체다','K 다들 뭐 하냐 / a 쉬는데요 / K 상대는 안 쉰다 / b 상대도 쉬고 있을걸요 / K 그럼 지금이 기회다']},
  {id:'coachwin',at:'after',k:'match',if:lastRes('w'),say:['K 어제는 어제다. 스쿼트해라 / a 하루만 좋아하면 안 되나요 / K 5분 준다','K 이긴 다음 날이 제일 위험하다 / a 왜요? / K 치킨을 시킨다 / b 누구세요 저희 집에 계세요?']},

  /* 주중 일상 */
  {id:'lunch',at:'mid three',k:'daily',re:'food',say:['a 다들 점심 뭐 드세요 / b 제육이요 / d 제육이요 / e 제육이요 / a 팀 이름 바꿔야 할 것 같습니다','a 구내식당에 할라피뇨 나왔습니다 / b 우리 팀이네 / a 맵지도 않고 시큼합니다 / b 우리 팀 맞네']},
  {id:'newshoes',at:'mid three',k:'daily',by:{a:'gear'},say:['a 풋살화 세 켤레 중에 골라 주세요 (사진 세 장) / b 다 똑같은데요 / a 밑창이 다릅니다 / b 밑창 사진은 없는데요','a 새 신발 왔습니다. 무게가 198g이래요 / b 양말이 더 무겁겠네 / a 양말도 새로 샀습니다']},
  {id:'dadjoke',at:'mid three eve',k:'daily',by:{a:'pun'},say:['a 세상에서 제일 착한 잔디는? / a 인자한 조잔디 / * {hn}명이 읽었습니다. / a 인조잔디... / d 👍','a 축구화가 웃으면 뭐라고 하는지 아세요? / b 하지 마세요 / a 풋 / * 이후 세 시간 동안 대화가 없었습니다.','a 골키퍼가 제일 싫어하는 음식은? / b 저 지금 회의 중이라 나중에 볼게요 / a 골뱅이 / b 나중에 볼게요']},
  {id:'wrongboss',at:'mid three',k:'daily',say:['a 부장님, 말씀하신 자료 송부드립니다. 확인 부탁드립니다 / b 확인했습니다. 3페이지 오타 있네요 / a 죄송합니다. 방을 잘못 / d 결재했습니다','a 네 팀장님, 지금 들어가고 있습니다 / b 어디로요? / a 아 / d 회사 힘내세요']},
  {id:'wronghome',at:'mid eve',k:'daily',if:(c,f)=>oneOf(HUSBANDS,f),say:['z 대파 한 단이랑 두부 맞지? / a 두부는 부침용이에요? / z 방을 잘못 들어왔습니다 / b 그래서 부침용이에요?']},
  {id:'market',at:'mid',k:'daily',say:['a 중고 거래로 보호대 사려고 연락했더니 {b} 님이시네요 / b 네고 안 됩니다 / a 거의 새것 맞아요? / b 거의 안 뛰었거든요']},
  {id:'gym',at:'mid after',k:'daily',say:['a 헬스장 등록했습니다. 하체로 세 달이요 / K 잘했다 / b 지난번에도 세 달 끊으셨잖아요 / a 그때는 세 번 갔습니다. 이번엔 네 번이 목표입니다','a 저 어제 스쿼트 했습니다 / K 몇 개 / a 앉았는데 아직 못 일어났습니다 / K 하나네']},
  {id:'insomnia',at:'mid',k:'daily',hour:'dawn',say:['a 안 주무시는 분 / b 자는데요 / a 답장은 누가 하시는 거예요 / b 저도 그게 궁금합니다','a (어두워서 아무것도 안 보이는 사진) / b 예술이네요 ^gap / a 주머니에서 눌렸습니다 / b 제목은 "월요일"로 합시다']},
  {id:'clip',at:'mid three',k:'match',by:{a:'tactic'},say:['a 이거 꼭 보세요. 수비 전환 영상입니다 (24분) / b 다 봤습니다 / a 올린 지 2분 됐는데요 / b 배속으로요','a (전술 영상 링크) / d 요약 좀요 / a 압박은 다 같이 한다 / d 영상이 40분인데요 / a 앞에 인사가 깁니다']},
  {id:'dues',at:'mid',k:'daily',if:(c,f)=>[0,1,2,6,7,8].includes(f.month)&&{half:f.month<6?'상반기':'하반기'},say:['S {half} 회비 미납자 세 분 계십니다 / a 개인톡 부탁드립니다 / S 개인톡 세 번 드렸습니다','S {half} 회비 미납자 두 분입니다. 이름은 안 말씀드리겠습니다 / a 힌트만요 / S 지금 힌트 달라고 하신 분 / a 방금 입금했습니다']},
  {id:'sender',at:'mid after',k:'daily',say:['S 방금 "죄송합니다"로 5천 원 입금하신 분 누구세요 / a 저요. 물통 값입니다 / D 그거 만 이천 원인데요 / a 그래서 죄송하다고 썼습니다','S 입금자명 "비밀"로 보내신 분, 저도 비밀로 안 받겠습니다 / a 저요 / S 비밀이 짧네요']},
  {id:'shrink',at:'mid after',k:'daily',say:['a 유니폼 건조기 돌리면 안 되는 거였나요 / D 안 됩니다 / a 조카가 생겼으면 좋겠네요']},
  {id:'pollpoll',at:'mid three',k:'daily',say:['L 투표 올렸습니다. "투표를 몇 시에 올릴까요?" / a 지금이요 / L 그건 보기에 없습니다']},
  {id:'eyesonly',at:'mid three',k:'daily',say:['L 공지 확인 부탁드립니다 / L 읽은 사람 {hn}명, 답한 사람 0명입니다 ^gap / a 눈으로 답했습니다 / b 저도 눈으로요']},
  {id:'alive',at:'mid three',k:'daily',by:{b:'lurk'},say:['a {b} 님 살아 계세요? / * {b} 님이 읽었습니다. / a 살아 계시네요','a {b} 님 프로필 바꾸셨네요 / b ㅇ / a 말도 하셨어']},
  {id:'coffeebet',at:'mid three',k:'daily',say:['a 저 다음 경기 5km 넘게 뛰면 커피 사 주실 분 / b 집에서부터 재는 거죠? / a 어떻게 아셨어요']},
  {id:'dream',at:'mid after',k:'daily',re:'any',say:['a 꿈에서 해트트릭했습니다 / b 누가 패스했는데요 / a {b} 님이요 / b 꿈 맞네요','a 어젯밤 꿈에 감독님이 나왔습니다 / b 뭐라고 하셨는데요 / a 꿈에서도 후보라고요']},
  {id:'samepos',at:'mid',k:'daily',say:['a 프로 경기 보는데 저랑 똑같은 선수가 있더라고요 / b 어디가요 / a 등번호요']},
  {id:'groundcat',at:'mid after',k:'daily',if:(c,f)=>!c.league&&{cat:f.cat},say:['a 구장 앞 지나가는데 {cat}가 골대를 지키고 있습니다 / b 실점 몇이래요 / a 0이요 / K 영입해라','a 오늘 {cat}가 처음으로 저한테 왔습니다 / b 배고팠나 보네요 / a 제가 참치를 들고 있긴 했습니다']},
  {id:'checkup',at:'mid',k:'daily',re:'sad',say:['a 건강검진에서 "운동 부족" 나왔습니다 / b 매주 뛰시잖아요 / a 그래서 의사 선생님께 영상을 보여 드렸습니다 / b 뭐라세요 / a "운동 부족이네요"']},
  {id:'exit',at:'mid three',k:'daily',say:['* {a} 님이 나갔습니다. / b ? / d 무슨 일이에요 / * {b} 님이 {a} 님을 초대했습니다. / a 알림 끄려다가 나가기를 눌렀습니다 / b 나가려다가 알림 끄신 적은 없으시고요?']},
  {id:'voice',at:'mid after',k:'daily',say:['a (음성 메시지 0:07) / b 바람 소리랑 "아 몰라"가 들리는데요 / a 삭제하겠습니다 / d 이미 벨소리로 저장했습니다']},
  {id:'sticker',at:'mid',k:'daily',say:['a (새로 산 이모티콘) / b 또 사셨어요? / a 이번 건 풋살하는 토끼예요 / d 토끼가 {a} 님보다 빠르네요']},
  {id:'pocket',at:'mid eve',k:'daily',say:['a ㅁㄴㅇㄹㅎㅗ / b 네? / a 고양이가 눌렀습니다 / b 고양이 안 키우시잖아요 / a 그럼 저네요']},
  {id:'archive',at:'mid after',k:'daily',by:{a:'stat'},say:['a 어플에 제 도움이 하나 빠진 것 같습니다 / L 확인해 보겠습니다 / L 보내 주신 영상이 재작년 건데요 ^gap / a 재작년 것도 빠졌어요?']},
  {id:'navi',at:'mid three',k:'daily',if:c=>!c.league,say:['a 구장 답사 왔습니다. "망원유수지" 찍었는데 유수지만 있네요 / b 주차장 지나서요 / a 지금 물이 보입니다 / b 더 가시면 안 됩니다']},
  {id:'rename',at:'mid three',k:'daily',if:(c,f)=>({rn:pickOne(['무릎 보호 협회','일요일 실종자 모임','국밥 원정대','조끼 세탁소','파스 공동 구매방'],f.r)}),say:['* {a} 님이 단톡방 이름을 "{rn}"(으)로 바꿨습니다. / b 누구세요 / * 이동현 님이 단톡방 이름을 되돌렸습니다. / L 공지입니다. 이름 바꾸지 마세요 / * {d} 님이 단톡방 이름을 "공지"(으)로 바꿨습니다. / * 이동현 님이 단톡방 이름을 되돌렸습니다.']},
  {id:'flu',at:'mid three',k:'daily',re:'sad',say:['a 감기 걸려서 누워 있습니다 / b 어디 아픈 데는 없으시고요? / a 감기요 / d 👍 / a 엄지 누르지 마세요']},
  {id:'parcel',at:'mid',k:'daily',say:['a 집에 택배가 왔는데 조끼 15장입니다 / D 제가 {a} 님 주소로 시켰습니다 / a 왜요? / D 빨래 당번이시잖아요']},
  {id:'askai',at:'mid',k:'daily',re:'any',say:['a 인공지능한테 우리 팀 전력을 물어봤습니다 / b 뭐래요 / a "자료를 찾을 수 없습니다"래요 / d 정확하네']},
  {id:'famous',at:'mid',k:'daily',if:c=>c.league>0,say:['a 편의점에서 누가 저를 알아봤습니다 / b 뭐라고 하는데요 / a "어제도 오셨죠?"라고요','a 구단 버스에 제 자리 이름표 붙여 주세요 / D 붙였습니다 / a "소화기"라고 적혀 있던데요 / D 네. 거기가 자리입니다']},
  {id:'comment',at:'mid after',k:'daily',if:c=>c.league>1,say:['a 기사 댓글에 제 이름이 있었습니다 / b 뭐라고요 / a "누구?"요','a 저 인터뷰 연습하고 있습니다. "팀이 먼저입니다" / b 인터뷰 요청 왔어요? / a 연습부터 하는 겁니다']},
  {id:'hall',at:'mid',k:'daily',if:c=>(c.hall||[]).some(h=>h.s<c.season)&&(()=>{const h=c.hall.find(h=>h.s<c.season),a=pickOne(h.list);return a?{z:a.who,aw:AWARDS.find(x=>x.id===a.id).name}:false})(),say:['a 작년 {aw} 누구였죠? / z 접니다 / a 아 맞다 / z 물어보신 분이 세 번째입니다']},
  {id:'dormant',at:'mid',k:'daily',if:()=>RESTING.length>0&&{z:RESTING[0]},say:['a 휴면 회원분들도 이 방 보고 계시죠? / * 휴면 회원 한 분이 이모티콘을 보냈습니다. / b 작년에 보내신 거랑 같은 거네요 / a 건강하시네']},

  /* 사흘 전 */
  {id:'scout',at:'three',k:'match',re:'plan',if:(c,f)=>f.scout,say:['S {nv} 분석 올립니다. 강점은 {st}, 조심할 선수는 {ks} / a 약점은요? / S {wk} 쪽입니다 / b 우리 약점은요? / S 그건 파일이 커서 안 올라갑니다','S {nv} 핵심은 {ks} 선수입니다 / a 제가 맡겠습니다 / S 상대가 좋아하겠네요 / a 네? / S 아닙니다']},
  {id:'skyrain',at:'three',k:'match',re:'plan',if:(c,f)=>f.rain&&!f.inside,say:['a 경기 날 {sky} 온대요 / K 온다 / a {sky}요? / K 우리가','a 경기 날 {sky} 예보인데 우천 취소 되나요 / L 우천 취소는 없습니다 / a 그럼 우산 쓰고 뛰어도 되나요 / L 한 손은 비워 두세요']},
  {id:'skyclear',at:'three',k:'match',if:(c,f)=>!f.rain&&!f.inside,say:['a 경기 날 맑음이랍니다 / b 핑계 하나 사라졌네요 / a 아직 바람이 남았습니다']},
  {id:'wantpos',at:'three',k:'squad',if:(c,f)=>oneOf(MEMBERS.filter(p=>p.pos!=='공격').map(p=>p.name),f),say:['z 저 이번엔 공격수로 뛰어 보고 싶습니다 / a 저번엔 수비가 적성이라면서요 / z 적성과 꿈은 다릅니다','z 감독님 저 공격수 되나요 / * 감독님이 읽었습니다. / z 되는 걸로 알겠습니다 / a 안 되는 걸로 압시다']},
  {id:'underdog',at:'three',k:'match',re:'plan',if:(c,f)=>f.edge<-.4,say:['a {nv} 전력표 보신 분 / b 안 봤습니다. 볼 필요 없습니다 / a 자신 있으신 거예요? / b 보면 못 잘 것 같아서요']},
  {id:'favourite',at:'three',k:'match',re:'plan',if:(c,f)=>f.edge>.4,say:['a 이번 상대는 해볼 만하지 않아요? / b 그 말 하지 말라고 공지에 있지 않나요 / a 취소합니다. 무서운 팀입니다']},
  {id:'standing',at:'three mid',k:'match',re:'plan',if:(c,f)=>f.table,say:['a 지금 우리 {pl}위 맞죠? / L 네. 승점 {pts}점입니다 / b 1위랑 몇 점 차예요 / L {up}점이요 / d 버스 한 정거장이네','a 순위표 캡처해서 보내 주실 분 / L (사진) {pl}위, {pts}점 / a 확대가 안 되네요 / L 확대해도 {pl}위입니다']},
  {id:'leader',at:'three mid',k:'match',re:'w',if:(c,f)=>f.top&&{pts:f.top},say:['a 우리 1위인 거 저만 알아요? / b 매일 세 번씩 말씀하셔서 다 압니다 / a 지금도 1위예요']},
  {id:'wednesday',at:'three eve',k:'match',if:(c,f)=>f.cup,say:['a 수요일 밤인 거 다들 아시죠 / b 회식이라고 하고 나옵니다 / d 저는 회식을 빠지고 나옵니다 / a 회사마다 사정이 있네요']},
  {id:'groups',at:'three',k:'match',if:(c,f)=>f.close,say:['L 경우의 수 정리했습니다 (사진 4장) / a 그냥 이기면 된다고 해 주세요 / L 그냥 이기면 됩니다']},

  /* 경기 전날 */
  {id:'kitbag',at:'eve',k:'match',say:['D 내일 유니폼 챙기세요. 저번처럼 회사 체육대회 티 안 됩니다 / a 색은 비슷했잖아요 / D 등에 "화합"이라고 적혀 있었습니다','D 내일 정강이 보호대 확인합니다 / a 잡지 넣어도 되나요 / D 몇 년 치인데요 / a 두껍습니다. 작년 거요']},
  {id:'carpool',at:'eve day',k:'daily',by:{a:'ride'},say:['a 태워 주실 분 / b 어디서요 / a 지금 계신 곳으로 제가 가겠습니다 / b 그럼 그냥 구장으로 가세요','a 카풀 구합니다. 조용히 타고 가겠습니다 / b 저번에 노래 신청하셨잖아요 / a 두 곡만요']},
  {id:'toofew',at:'eve',k:'squad',re:'plan',if:(c,f)=>f.cn<12&&f.away.length&&{z:pickOne(f.away,f.r)},say:['L 내일 {cn}명입니다. 한 분만 더요 / a 숨은 인원 없나요 / b {z} 님 온라인이신데요 / * {z} 님이 오프라인이 되었습니다.']},
  {id:'toomany',at:'eve',k:'squad',if:(c,f)=>f.cn>14,say:['L 내일 {cn}명 옵니다 / a 벤치가 모자라겠네요 / b 저는 서서 응원하겠습니다 / a 뛰셔야죠 / b 그럼 앉겠습니다']},
  {id:'bedtime',at:'eve',k:'daily',say:['K 내일 경기다. 지금 자라 / a 지금 {hh}시인데요 / K 그래서 자라는 거다 / b 넵','K 내일 늦는 사람은 두 바퀴다 / a 감독님도요? / K 감독님은 세 바퀴다 / b 감독님 여기 계신데요 / K 안다']},
  {id:'permit',at:'eve',k:'daily',if:(c,f)=>oneOf(HUSBANDS,f),say:['z 내일 외출 결재 올렸습니다 / a 결과는요 / z "검토 중"입니다 / b 보완 서류로 설거지 추천합니다','z 내일 갑니다. 단, 5시까지입니다 / a 신데렐라예요? / z 신데렐라는 자정이었어요. 부럽습니다']},
  {id:'ramen',at:'eve',k:'daily',say:['a 경기 전날 라면 먹어도 되나요 / K 안 된다 / a 이미 / K 국물은 / a 이미']},
  {id:'earlybird',at:'eve',k:'match',if:(c,f)=>f.hour<=8,say:['L 내일 오전 {hour}시입니다 / a 오전이요? / b {hour}시요? / d 내일이요? / L 네. 오전 {hour}시, 내일입니다']},
  {id:'nightowl',at:'eve',k:'match',if:(c,f)=>f.hour>=20,say:['L 내일 밤 {hh2}시입니다 / a 저 그 시간에 자는데요 / b 저는 그 시간에 일어나는데요 / L 두 분이 만나시면 딱 맞겠네요']},
  {id:'bigone',at:'eve three',k:'match',re:'plan',if:(c,f)=>f.big,say:['a 저 벌써 긴장됩니다 / b 몇 시간 남았는데요 / a 긴장을 나눠서 하려고요 / K 긴장할 시간에 자라','a 큰 경기 전에는 뭘 먹어야 하나요 / b 먹던 거요 / a 치킨이요? / b 그건 오늘은 참으세요']},
  {id:'alarms',at:'eve',k:'daily',if:(c,f)=>f.hour<=10,say:['a 알람 일곱 개 맞췄습니다 / b 저는 {a} 님한테 전화해 달라고 부탁했어요 / a 저도 {b} 님한테 부탁하려고 했는데요']},

  /* 훈련 전 */
  {id:'moan',at:'train0',k:'squad',say:['a 오늘 훈련 세게 하나요? / K 세게 한다 / a 저 오늘 참관만 해도 되나요 / K 뛰면서 참관해라','a 오늘 훈련 몇 시간이에요 / K 될 때까지 / a 그럼 저녁은 언제 먹어요 / K 될 때까지']},
  {id:'petition',at:'train0',k:'squad',if:(c,f)=>f.tired>2&&{n:f.tired},say:['a 다리가 아직 지난 경기에 있습니다 / b 저는 허리까지 거기 있어요 / d 회복 훈련 청원합니다 ^👍{n}','D 체력 바닥난 분이 {n}명입니다 / a 저 포함이죠? / D 맨 위에 있습니다']},
  {id:'whereis',at:'train0',k:'squad',if:(c,f)=>f.excuse,say:['L 오늘 {cn}명입니다 / a {z} 님은요? / L "{why}"랍니다 / b 👍','a {z} 님 오늘 왜 안 오세요? / z {why}입니다 / a 저번에도 비슷한 거였잖아요 / z 시리즈입니다']},
  {id:'bibs',at:'train0',k:'daily',say:['D 조끼 나눠 드립니다. 번호 없는 건 냄새로 구분하세요 / a 이거 제 거네요 / b 어떻게 알아요 / a 알고 싶지 않았는데 알겠습니다']},
  {id:'meatplea',at:'train0',k:'daily',by:{a:'feast'},say:['a 오늘 훈련 대신 고기 어떠세요 / b 찬성 / d 찬성 / K 먹고 뛴다 / a 취소하겠습니다']},

  /* 훈련 뒤 */
  {id:'grew',at:'train1',k:'squad',if:(c,f)=>f.up&&{z:f.up},say:['a 오늘 {z} 님 몸놀림 뭐예요 / z 비결 알려 드릴까요 / a 네 / z 신발 끈을 묶었습니다 / b 그동안은요?','K 오늘 {z} 좋았다 / z 감사합니다 / K 내일도 그렇게 해라 / z 내일은 장담 못 합니다']},
  {id:'dAttack',at:'train1',k:'squad',if:(c,f)=>f.drill==='attack',say:['D 오늘 철망 넘긴 공은 본인이 주워 왔는지 확인합니다 / a 주웠습니다 / b 저는 못 넘겨서 해당 없습니다']},
  {id:'dPass',at:'train1',k:'squad',if:(c,f)=>f.drill==='pass',say:['a 오늘 패스만 이백 번 한 것 같아요 / b 저한테는 아홉 번 왔습니다 / a 세셨어요? / b 네']},
  {id:'dGuard',at:'train1',k:'squad',if:(c,f)=>f.drill==='guard',say:['a 수비 훈련하고 나니까 사람만 보면 막고 싶습니다 / b 지하철에서 그러시면 안 돼요 / a 방금 사과드렸습니다']},
  {id:'dRun',at:'train1',k:'squad',if:(c,f)=>f.drill==='run',say:['a 오늘 체력 훈련 누가 정했어요 / b 감독님이요 / a 좋은 훈련이었습니다 / b 감독님 이 방에 계십니다 / a 알고 쓴 겁니다']},
  {id:'dMatch',at:'train1',k:'squad',if:(c,f)=>f.drill==='match',say:['a 오늘 맞춰 본 거 경기 때 기억할 자신 있는 분 / b 뭘 맞췄죠? / d 👍']},
  {id:'dRest',at:'train1',k:'squad',if:(c,f)=>f.drill==='rest',say:['a 스트레칭하다가 잠들었습니다 / b 코 고신 분이 {a} 님이셨구나 / a 깊은 스트레칭이었습니다']},
  {id:'floor',at:'train1',k:'squad',if:(c,f)=>f.load===2&&f.drill,re:'l',say:['a 집에 왔는데 현관에서 못 일어나고 있습니다 / b 저는 아직 구장이에요. 누워 있습니다 / D 문 잠그겠습니다']},
  {id:'oDinner',at:'train1',k:'daily',if:(c,f)=>f.outing==='dinner',say:['a (고기 사진) / b (같은 고기 사진) / d (방금 그 고기 사진) / a 각도가 다르잖아요','a 저 오늘 고기만 구웠습니다 / b 덕분에 잘 먹었습니다 / a 저도 먹고 싶었습니다']},
  {id:'oPicnic',at:'train1',k:'daily',if:(c,f)=>f.outing==='picnic',say:['a 야유회 사진 정리했습니다. 80장입니다 / b 눈 뜬 사진은요 / a 9장입니다']},
  {id:'oPepe',at:'train1',k:'daily',if:(c,f)=>f.outing==='pepe',say:['a 페퍼론치노 다녀온 분들은 왜 말이 없어요 / b 말할 힘이 없습니다 / d 타자도 지금 턱으로 칩니다']},
  {id:'oSoccer',at:'train1',k:'daily',if:(c,f)=>f.outing==='soccer',say:['a 열한 명이 뛰니까 공 볼 일이 없네요 / b 저는 두 번 만졌습니다 / a 스로인 포함이죠? / b 네']},
  {id:'oSauna',at:'train1',k:'daily',if:(c,f)=>f.outing==='sauna',say:['a 사우나에서 {b} 님 등 밀어 드렸습니다 / b 저 아니었는데요 / a 그럼 누구시죠']},
  {id:'oBowling',at:'train1',k:'daily',if:(c,f)=>f.outing==='bowling',say:['a 볼링공은 왜 손으로 던져요 / b 발로 차 보셨잖아요 / a 발가락이 부었습니다']},
  {id:'oRecruit',at:'train1',k:'daily',if:(c,f)=>f.outing==='recruit',say:['L 신규 회원 문의가 왔습니다. "잘하시는 분들이에요?" / a 뭐라고 답하셨어요 / L "분위기가 좋습니다"라고요']},
  /* 상대 팀의 매너. 버릇은 rivalry.js의 HABITS_OF 에서 옵니다. */
  {id:'mRough',at:'three eve',k:'match',if:foeIs('rough'),say:['a {nv}전 정강이 보호대 있으신 분? / b 저는 무릎까지 있습니다 / d 저는 헬멧 알아보는 중입니다','D {nv}전 대비해서 파스 두 통 샀습니다 / a 이기러 가는 거죠? / D 돌아오러 가는 겁니다']},
  {id:'mProtest',at:'three eve',k:'match',if:foeIs('protest'),say:['a {nv}전 심판분 누구세요? / L 비밀로 해 달라고 하셨습니다 / b 이해합니다','L {nv} 쪽에서 킥인 위치 측정기를 가져온답니다 / a 그런 게 있어요? / L 줄자입니다']},
  {id:'mRinger',at:'three eve',k:'match',if:foeIs('ringer'),say:['L {nv} 소개 글에 "즐겁게 차는 초보팀"이라고 적혀 있습니다 / a 즐거운 건 맞겠죠 / b 저희만 안 즐거울 것 같은데요','a {nv} 명단에 "초보, 왼발 조금 씀"이라고 있네요 / b 조금이 제일 무서워요']},
  {id:'mHired',at:'three eve',k:'match',if:foeIs('hired'),say:['L {nv} 단톡방 인원이 9명인데 정회원은 세 명이랍니다 / a 나머지는요? / L 모집 중이랍니다. 매주요','a {nv}전에 아는 얼굴 나올 것 같은데요 / b 작년에 저희 용병이셨던 분이요? / a 재작년엔 상대였고요']},
  {id:'mLate',at:'three eve',k:'match',if:foeIs('late'),say:['L {nv}에는 킥오프를 30분 일찍 알려 뒀습니다 / a 천재세요? / b 저희한테도 그렇게 알려 주신 거 아니죠? / L ...','a {nv}가 또 늦으면 저 짜장면 시킵니다 / b 두 그릇이요']},
  {id:'mSns',at:'three eve',k:'match',if:foeIs('sns'),say:['L {nv} 계정 보니까 올해 전승입니다 / a 순위표는 아니던데요 / L 이긴 것만 올려서요','a {nv} 피드에 저희랑 한 경기는 왜 없어요? / b 저희가 이겼으니까요 / a 아']},
  {id:'mRematch',at:'three eve',k:'match',if:foeIs('rematch'),say:['a {nv} 이기면 집에 늦게 간다고 말씀드리고 나와야 합니다 / b 이기기 전에 핑계부터 만드시네요','L {nv}가 재매치 날짜를 벌써 물어봅니다 / a 아직 첫 매치도 안 했는데요']},
  {id:'mFair',at:'three eve',k:'match',if:foeIs('fair'),say:['a {nv}전은 마음이 편하네요 / b 거기 너무 착해서 태클하면 제가 나쁜 사람 같아요 / d 원래 나쁘게 태클하시잖아요','L {nv}에서 간식 뭐 좋아하냐고 물어보셨습니다 / a 이기고 싶은데 마음이 약해지네요']},
  {id:'mDerby',at:'three eve',k:'match',rest:2,if:(c,f)=>f.nv&&isDerby(c,rivalOf(c)),say:['a 다음이 {nv}네요 / b 네 / d 다들 말수가 줄었어요 / K 그날만은 하체에 힘 빼지 마라','L {nv}전 참석 투표 10분 만에 마감됐습니다 / a 평소에도 이러시지 / b 평소에는 원한이 없어서요']},
  {id:'mPosted',at:'after mid',k:'match',rest:1,if:c=>c.last?.foes?.post&&!c.last.foes.post.won&&c.last.score[0]>c.last.score[1]&&{po:c.last.foes.post.big.replace(/^.*? (\d+ : \d+) .*$/,'$1')},say:['a {lv} 계정 보셨어요? "{po}"라고 올렸던데요 / b 저희 거기 있었는데 다른 경기 같네요 / L 캡처해 뒀습니다','L {lv} 게시물에 저희 팬이 댓글 다셨습니다. "그 뒤도 올려 주세요" / a 우리 팬이 있어요? / L 저희 어머니입니다']},
  {id:'mShin',at:'after mid',k:'match',rest:1,if:c=>c.last?.foes?.k==='rough',say:['a 정강이에 {lv} 엠블럼 찍힌 것 같아요 / b 유니폼 교환을 그렇게 하셨네요']},
  {id:'mPro',at:'after mid',k:'match',rest:1,if:c=>c.last?.foes?.k==='ringer'&&{w:c.last.foes.z},say:['a {lv} {w} 님 검색하니까 기사가 나옵니다 / b 초보라면서요 / a 2011년 기사니까 초보로 돌아가셨나 봐요']},
  {id:'mAgain',at:'after mid',k:'match',rest:1,if:c=>c.last?.foes?.k==='rematch',say:['L {lv}에서 재매치 문자가 네 통 왔습니다 / a 답장하셨어요? / L 하나 했더니 네 통이 된 겁니다']},
  /* 스폰서 */
  {id:'sDad',at:'scrim',k:'daily',rest:.1,if:()=>({z:'임동균'}),say:['z 장인어른 가게가 유니폼 가슴에 붙었습니다 / a 이제 못하면 명절이 무섭겠네요 / z 감독님, 저 선발이죠?','L 1호 스폰서는 삼성정육점입니다 / z 제가 소개했습니다 / a 소개가 아니라 가족이시잖아요 / b 형수님께 감사드립니다']},
  {id:'sSign',at:'scrim',k:'daily',rest:.1,if:c=>{const d=dealsOn(c).at(-1);return d&&{sn:d.s.name,sl:SLOTNAME[d.slot]}},say:['L 새 스폰서 {sn} 계약했습니다. {sl}에 붙습니다 / a 우리가 스폰서를 받는 팀이었어요? / b 저도 방금 알았습니다','L {sn}에서 후원해 주시기로 했습니다 / a 왜요? / L 저도 그걸 여쭤봤습니다','L {sl}에 {sn} 들어갑니다 / a 제 번호보다 크게요? / L 돈을 내신 쪽이 큽니다','S {sn} 후원금 들어왔습니다 / a 회식하시죠 / S 방금 들어왔다고 했습니다']},
  {id:'sBeef',at:'after mid',k:'daily',rest:.4,if:(c,f)=>c.spon?.beefK===c.gc.mem.k&&c.spon.beef&&{z:'임동균'},say:['a 소고기 잘 받았습니다. 장인어른께 감사하다고 전해 주세요 / z 전했더니 두 골 넣으라고 하십니다 / a 고기가 질겨졌습니다','a 소고기 한 근이면 몇 인분이에요? / b 혼자 먹으면 1인분이요 / z 아껴 드세요. 다음 명절까지입니다']},
  {id:'sWings',at:'after',k:'match',rest:1,if:c=>c.last?.result==='w'&&hasPerk(c,'wings'),say:['a 이겨서 치킨 두 마리 왔는데 저희 열 명이 넘습니다 / b 다리 네 개로 어떻게 합니까 / d 골 넣은 사람부터요','a 망원날개통닭 사장님이 "또 이겼어요?"라고 하셨습니다 / b 기쁜 표정이었나요? / a 계산하는 표정이었습니다']},
  {id:'sOil',at:'after mid',k:'match',rest:1,if:(c,f)=>hasPerk(c,'oil')&&f.mom&&{z:f.mom},say:['z 엔진오일 교체권 받았습니다 / a 차 바꾸실 때 됐네요 / z 교체권 받으려고 차를 사는 건 좀','z MOM 받고 엔진오일까지 받았습니다 / a 저는 무릎에 넣을 오일이 필요합니다']},
  /* 자체전. 결과와 이름은 모두 실제 기록에서 옵니다. at:'scrim' 은 groupchat.js가 직접 부릅니다. */
  {id:'oScrim',at:'scrim',k:'daily',rest:.1,if:(c,f)=>scrimCast(c,f),say:['L 오늘 자체전 {sc}, {tw} 팀 승리입니다. 커피는 {tl} 팀이 삽니다 / z 잘 마시겠습니다 / y 제일 작은 걸로 시키신 거 맞죠? / z 사이즈 업 했습니다','y 커피 {dn}잔 들고 걸어오는데 팔이 두 개더라고요 / z 제 거 휘핑은요? / y 직접 얹으세요','z 진 팀이 사 준 커피는 왜 더 맛있을까요 / y 제 돈 맛입니다 / z 다음에도 부탁드립니다','y 저희가 봐준 겁니다 / z 커피값 내고 봐주는 분은 처음 봅니다 / a 다음에는 식사로 봐주세요','S 커피값은 운영비 처리 안 됩니다 / y 알고 있습니다 / S 방금 영수증 보내셨잖아요 / y 손이 미끄러졌습니다','z 얼음만 남았는데 아직도 기분이 좋습니다 / y 그 얼음도 저희가 산 겁니다','y 다음 자체전은 제가 팀 나누겠습니다 / z 그러면 커피 종류만 바뀔 것 같은데요 / a 이번엔 디저트도 겁시다','y 라떼 시킨 분 자수하세요. 통일하기로 했잖아요 / a 방금 입가에 거품 묻은 분 봤습니다 / z 저 아닙니다. 수염입니다']},
  {id:'oGold',at:'scrim',k:'daily',rest:.1,if:(c,f)=>c.scrim.last.gold&&c.scrim.last.gold!==COACH&&{...scrimCast(c,f),z:c.scrim.last.gold},say:['y 골든골은 좀 너무하셨어요 / z 저도 들어갈 줄 몰랐습니다 / y 그 말이 더 너무하네요','z 골든골이 커피 {dn}잔이 됐습니다 / y 그 골 5초 전으로 돌아가고 싶습니다 / a 저는 커피 마시기 전으로요','a {z} 님 골든골 세레머니가 왜 월드컵이었죠 / z 커피가 걸려 있었습니다 / y 제 카드도 걸려 있었습니다']},
  {id:'bibsWash',at:'scrim',k:'daily',rest:.1,if:bibCast,say:['D 오늘 조끼는 {z} 님입니다. {bb}장이요 / z 골대가 저를 피했습니다 / a 경기 때는 그렇게 잘 맞히시더니요','a 저 오늘 골포스트 맞히고 태어나서 제일 크게 소리 질렀습니다 / z 저는 조끼 {bb}장 안고 조용히 갔습니다','z 조끼 {bb}장 받았습니다. 냄새도 같이요 / D 섬유유연제는 두 번 넣으세요 / z 세 번 넣겠습니다','z 저 다음부터 30분 일찍 오겠습니다 / a 그 말은 조끼가 마르면 잊으시던데요','a {z} 님 차시는데 골키퍼가 없는데도 안 들어가고 안 맞고 신기했어요 / z 저도 신기했습니다 / D 조끼는 문 앞에 두고 갑니다','D 세탁 인증 사진 기다리겠습니다 / z 아직 집에도 못 갔습니다 / D 천천히 하세요. 오늘 안으로요','z 골포스트 맞히는 연습을 해 오겠습니다 / a 일찍 오는 연습이 더 빠를 것 같은데요 / z 그건 어렵습니다','z 총 {kk}번 차서 제가 남았습니다 / a 끝까지 남는 사람이 원래 주인공이에요 / z 주인공은 보통 빨래 안 하던데요']},
  {id:'bibsSelf',at:'scrim',k:'daily',rest:.1,if:(c,f)=>c.scrim.last.wash==='이도원'&&{z:'이도원',bb:c.scrim.last.bibs},say:['z 조끼 담당이 조끼를 빨게 됐습니다 / a 원래 하시던 일이잖아요 / z 이번엔 벌입니다. 느낌이 다릅니다','a 오늘 조끼는 이도원 님이 빠십니다 / b 규칙 만드신 분이 걸렸네요 / z 규칙은 규칙입니다. {bb}장 가져갑니다']},
  {id:'bibsNet',at:'scrim',k:'daily',rest:.1,if:(c,f)=>c.scrim.last.netted>0&&bibCast(c,f),say:['z 저 골은 {nn}개나 넣었는데요 / D 골은 빨래입니다 / z 그 규칙 누가 만들었어요 / a 지각 안 한 사람들이요','a {z} 님 아까 골 넣고 왜 우셨어요 / z 골포스트를 노렸습니다 / D 조끼 {bb}장입니다','z 골대 안으로 {nn}번 넣고 조끼 빠는 사람은 저밖에 없을 겁니다 / a 경기 때 그렇게 해 주세요']},
  {id:'bibsSeer',at:'scrim',k:'daily',rest:.1,if:(c,f)=>c.scrim.last.hit&&bibCast(c,f),say:['D 감독님이 {z} 님 고르시는 거 봤습니다 / z 저를 못 믿으신 거예요? / a 제일 믿으신 거죠','a 감독님 예상이 적중했습니다 / z 저는 왜 상처받았죠 / D 조끼는 문 앞에 두고 갑니다']},
  {id:'bibsBoss',at:'scrim',k:'daily',rest:.1,if:(c,f)=>({bb:c.scrim.last.bibs}),say:['D 감독님, 조끼 {bb}장 문 앞에 두고 갑니다 / a 라벤더 향으로 부탁드려요 / b 저는 다음부터 일찍 오겠습니다. 죄송해서요','a 감독님이 조끼 빠시는 팀은 저희밖에 없을 겁니다 / b 이게 리더십이죠 / D 뒤집어서 빨아 주세요','D 감독님 댁 세탁기 몇 kg예요? / a 그걸 왜 여쭤보세요 / D 조끼가 {bb}장이라서요']},
  {id:'bibsNone',at:'scrim',k:'daily',rest:.1,if:(c,f)=>({bb:c.scrim.last.bibs}),say:['D 오늘 지각자가 0명입니다. 시계를 두 번 확인했습니다 / a 그럼 조끼는요? / D 규칙에 없는 일이라 감독님께 드렸습니다','a 오늘 다들 왜 일찍 왔어요? 무섭게 / b 저도 와서 놀랐습니다 / D 조끼 {bb}장은 감독님 차에 실어 뒀습니다']},
  {id:'bibsProof',at:'after mid',k:'daily',rest:1,if:(c,f)=>freshBibs(c)&&bibCast(c,f),say:['D 조끼 빨래 인증 부탁드립니다. 이번엔 {z} 님입니다 / z (세탁기 앞에서 찍은 사진) / D 조끼가 안 보이는데요 / z 지금 보니까 이불이네요','z 조끼 다 빨았습니다 / D 몇 장이에요? / z 한 장 모자랍니다 / a ...저 지금 입고 있네요','z 조끼가 분홍색이 됐습니다 / D 흰 양말이랑 같이 빠셨어요? / z 빨간 양말이요 / a 다음 팀 이름은 정해졌네요','D {z} 님 조끼 언제 되나요? / z 지금 탈수 중입니다 / D 아까도 탈수 중이셨어요 / z 물이 많은 조끼입니다']},
  {id:'bibsProof2',at:'after mid',k:'call',rest:1,if:c=>freshBibs(c)&&c.scrim.last.wash===THEBOSS&&{bb:c.scrim.last.bibs},say:['D 감독님, 조끼 세탁 인증 부탁드립니다 / a 감독님은 좀 봐드리죠 / D 규칙은 규칙입니다'],quiet:'D 제가 댁으로 찾아뵙겠습니다',pick:[['(빨랫줄에 널린 조끼 {bb}장 사진)','D 확인했습니다. 향이 여기까지 납니다 / a 저희 팀에서 제일 잘 빠셨어요',{mood:.07,trust:1}],['분홍색이 됐다. 미안하다.','a 저희 이제 분홍 팀이네요 / b 오히려 잘 어울립니다',{mood:.05}],['지각은 했지만 빨래는 못 한다.','D 다음 자체전 때 두 배로 드리겠습니다 / a 이자가 붙네요',{trust:-1}]]},
  {id:'postDrill',at:'mid',k:'daily',say:['a 골포스트 맞히는 연습 중입니다 / b 슛 연습은요? / a 그건 급하지 않습니다','a 저 요즘 일찍 오잖아요 / D 골포스트를 못 맞히시니까요 / a 이유가 중요합니까','a 커피 내기 지면 원두는 제가 고르는 거 맞죠? / b 사는 사람이 왜 골라요 / a 마지막 자존심입니다','a 골포스트랑 골이랑 뭐가 더 어려워요? / b 지각한 날은 골포스트, 경기 날은 골이요 / d 저는 둘 다요']},

  /* 경기 당일 */
  {id:'elevator',at:'day',k:'daily',say:['a 거의 다 왔습니다 / b 어디쯤인데요? / a 엘리베이터요 / b 구장에 엘리베이터가 없는데요?','a 5분 뒤 도착입니다 / b 30분 전에도 5분이라고 하셨는데요 / a 그때부터 5분 뒤입니다']},
  {id:'parking',at:'day',k:'daily',say:['a 주차장 만차입니다 / b 저는 자리 찾았어요 / a 어디요? / b 집이요. 버스 탔습니다']},
  {id:'wrongpitch',at:'day',k:'daily',say:['a 저 도착했는데 아무도 없네요 / b 어느 구장이세요 / a 지난달에 온 데요 / b 거기 아닙니다']},
  {id:'firstin',at:'day',k:'daily',by:{b:'lurk'},say:['a 저 1등인 줄 알았는데 {b} 님이 계시네요 / b ㅇ / a 언제 오셨어요 / b 아까']},
  {id:'shoesize',at:'day',k:'daily',say:['a 축구화 두고 왔습니다 / b 여분 270 있어요 / a 저 285요 / b 발가락 접으면 됩니다']},
  {id:'wetday',at:'day',k:'match',if:(c,f)=>f.rain&&!f.inside,say:['a {sky} 오는데 하나요? / K 한다 / a 많이 오는데요 / K 많이 한다']},
  {id:'coldday',at:'day',k:'match',if:(c,f)=>f.temp<=1&&!f.inside,say:['a 영하인데 반바지 맞나요 / b 저는 내복 입었습니다 / d 저는 내복만 입었습니다','a 손이 얼어서 답장이 느립니다 / b 그럼 왜 답장하세요 / a 다들 아셔야 할 것 같아서요']},
  {id:'hotday',at:'day',k:'match',if:(c,f)=>f.temp>=28&&!f.inside&&{tp:f.temp},say:['a 오늘 {tp}도래요 / b 물 2리터 얼려 갑니다 / d 저는 저를 얼리고 싶습니다']},
  {id:'mart',at:'day',k:'daily',re:'food',say:['a 편의점인데 뭐 사 갈까요 / b 이온음료요 / d 바나나요 / e 집에 가고 싶어요 / a 그건 안 파네요']},
  {id:'sorryabsent',at:'day',k:'squad',if:(c,f)=>f.excuse,say:['z 죄송합니다. 오늘 못 갑니다. 사유는 "{why}"입니다 / a 사유가 매번 새롭네요 / b 모아서 책 내셔도 되겠어요']},
  {id:'whereall',at:'day',k:'match',say:['L 곧 시작합니다. 다들 어디세요 / a 구장이요 / b 구장이요 / d 이불이요','L 몸 풀기 시작합니다 / a 저 아직 주차장이요 / b 저도 주차장이요 / a 저 {b} 님 보이는데요. 앉아 계시네요']},
  {id:'arrows',at:'day',k:'match',by:{a:'tactic'},say:['a 오늘 전술 정리했습니다 (그림) / b 화살표가 서른 개인데요 / a 그대로 움직이시면 됩니다 / b 저는 몇 번 화살표예요?']},
  {id:'mercday',at:'day',k:'match',if:(c,f)=>f.hired&&{q:f.hired.name,j:f.hired.job},say:['a 오늘 {q} 님 오신다면서요 / b 뭐 하시는 분인데요 / L {j}요 / b 우리보다 바쁘시네']},
  {id:'foeday',at:'day',k:'match',if:(c,f)=>f.foeNow&&{q:f.foeNow.name,j:f.foeNow.job},say:['a 상대 쪽에 {q} 님 나온대요 / b 아는 분이에요? / a {j} 하시는 분이요 / b 인사는 하고 공은 주지 맙시다']},

  /* 연승과 연패 */
  {id:'kleague',at:'after mid three',k:'match',by:{a:'hype'},if:winRun(2),re:'w',say:['a 이 정도면 K리그 가도 되는 거 아니에요? / b 일단 다음 주 인원부터 채우죠 / d 저 다음 주 불참입니다','a 유니폼에 별 달 자리 남겨 둘까요 / b 별은 우승하면 다는 거예요 / a 미리 달면 싸대요']},
  {id:'socks',at:'after three eve',k:'match',if:winRun(3),say:['a {rn}연승 중이라 양말 안 빨고 있습니다 / b 그래서 요즘 수비가 안 붙는군요 / D 그건 반칙입니다']},
  {id:'vow',at:'after mid',k:'match',if:(c,f)=>f.run>=2&&!c.gc.mem.vow&&{goal:f.run+2},say:['a 공약 하나씩 거시죠. 저는 {goal}연승하면 삭발합니다 / b 이미 짧으시잖아요 / a 그럼 {b} 님은요 / b {goal}연승하면 반바지로 출근합니다 / d 캡처했습니다'],mem:(c,cast,v)=>{c.gc.mem.vow={n:cast.b,goal:v.goal}}},
  {id:'whichone',at:'after mid',k:'squad',if:lossRun(2),say:['a 요즘 뭐가 문제일까요 / b 전술이요 / d 체력이요 / e 저요 / a 솔직한 분이 한 명 계시네요']},
  {id:'suspects',at:'after mid',k:'squad',if:lossRun(2),say:['a 패인 분석 회의 하겠습니다. 용의자는 잔디, 바람, 심판 / b 심판 없었는데요 / a 그래서 제일 수상합니다']},
  {id:'hush',at:'mid three',k:'squad',if:lossRun(3),say:['L 다음 경기 일정 올립니다 / * {hn}명이 읽었습니다. ^gap / L ...다들 계시죠? / d 👍']},

  /* 달력 */
  {id:'m1',at:'mid three',k:'daily',if:(c,f)=>f.month===0,say:['a 새해 목표 적어 주세요. 저는 출석 20번입니다 / b 작년 목표가 뭐였죠 / a 출석 20번이요']},
  {id:'m2',at:'mid after',k:'daily',if:(c,f)=>f.month===1,say:['a 설에 큰집에서 제 풋살 영상 틀었습니다 / b 반응은요 / a 할머니가 "넘어진 애가 너냐"고 하셨습니다']},
  {id:'m3',at:'mid three',k:'daily',if:(c,f)=>f.month===2,say:['a 재채기하다가 허리에 담 왔습니다 / b 봄이네요 / d 우리한테는 그게 봄 소식이죠']},
  {id:'m4',at:'mid three',k:'daily',if:(c,f)=>f.month===3,say:['a 벚꽃 보러 왔습니다 (사진) / b 사람이 없네요 / a 저 혼자 왔다는 뜻입니다']},
  {id:'m5',at:'mid after',k:'daily',if:(c,f)=>f.month===4,say:['a 어버이날에 골 영상을 보내 드렸습니다 / b 답장 왔어요? / a "밥은 먹었니"요']},
  {id:'m6',at:'mid three',k:'daily',if:(c,f)=>f.month===5,say:['a 모기가 저만 뭅니다 / b 제일 느리게 움직이시잖아요 / a 모기한테도 마크당하네']},
  {id:'m7',at:'mid three',k:'daily',re:'food',if:(c,f)=>f.month===6,say:['a 복날인데 삼계탕 드신 분 / b 저요 / d 저요 / K 나는 닭가슴살 먹었다 / a 그건 매일 드시잖아요']},
  {id:'m8',at:'mid after',k:'daily',if:(c,f)=>f.month===7,say:['a 휴가 왔는데 해변에서 풋살하는 분들이 있네요 / b 끼셨어요? / a 심판 봐 드리고 있습니다']},
  {id:'m9',at:'mid three',k:'daily',if:(c,f)=>f.month===8,say:['a 명절에 전 부치다가 손목 나갔습니다 / b 발로 하는 운동이라 다행이네요 / D 진단서는 제가 받아 두겠습니다']},
  {id:'m10',at:'mid after',k:'daily',if:(c,f)=>f.month===9,say:['a 단풍 보러 산에 왔는데 내려갈 때 무릎이 안 접힙니다 / b 굴러오세요 / a 여기 초등학생들이 저를 추월했습니다']},
  {id:'m11',at:'mid three',k:'daily',if:(c,f)=>f.month===10,say:['a 이번 주에 김장입니다 / b 몇 포기요 / a 마흔이요 / K 하체 운동이다']},
  {id:'m12',at:'mid after',k:'daily',re:'food',if:(c,f)=>f.month===11,say:['a 송년회 장소 추천받습니다 / b 고깃집이요 / d 고깃집이요 / a 투표할 필요가 없네요']},

  /* 감독이 답할 일 */
  {id:'feud',at:'after mid eve train0',k:'call',if:(c,f)=>f.feud&&{z:f.feud.who[0],y:f.feud.who[1],fk:FEUDS[f.feud.kind].name,issue:f.feud.id},say:['z 오늘은 {y} 님이랑 다른 차 타고 가겠습니다 / y 네 / a 여기 {rm}명 다 보고 있습니다','z 누구라고는 안 하겠습니다. {fk} 얘기입니다 / y 이름을 쓰시죠 / z 안 쓰겠습니다 / a (팝콘 이모티콘)','y {z} 님 글에 하트 누른 거 실수입니다 / z 알고 있습니다 / a 두 분 다 폰 내려놓으세요'],pick:c=>feudPicks(c),quiet:'a 감독님 읽으셨는데요 / b 다들 못 본 걸로 합시다'},
  {id:'gripe',at:'after mid eve train0',k:'call',if:(c,f)=>f.gripe&&{z:f.gripe.who[0],gs:f.gripe.said[0],issue:f.gripe.id},say:['z {gs} / a ... / b 여기 단톡방이에요','z 단톡방에 써도 되는지 모르겠는데요 / z {gs} / a 이미 쓰셨어요'],pick:c=>gripePicks(c),quiet:'z 역시 답이 없으시네요 / a 감독님 바쁘신가 봐요'},
  {id:'dropout',at:'eve',k:'call',rest:3,if:(c,f)=>f.canDrop&&{z:f.canDrop},pre:{gone:'z',why:'갑자기 출근'},say:['z 죄송합니다. 내일 갑자기 출근해야 할 것 같습니다 / a 헐 그럼 그 자리 누가 서요? / b 저 지난주에 거기 섰습니다 / d 저는 지지난주에 섰습니다','z 죄송합니다. 내일 못 갑니다. 회사에서 "잠깐만"이라고 합니다 / a 그 "잠깐만"이 제일 길던데요 / b 내일 몇 명이죠? / L 이제 {cn1}명입니다'],
    pick:[['내가 용병 구해 볼게.','a 오 / b 혹시 저번에 그분이요? / L 연락처 정리해 두겠습니다',{call:1,mood:.04,go:'mercs'}],['돌아가면서 10분씩 보자.','a 타이머는 제가 맡겠습니다 / b 저는 앞 10분이요 / d 저도 앞 10분이요',{p:.6,ok:['L 순번표 올렸습니다. 불만 없으시죠? / a 없습니다. 지금은요',{mood:.1,trust:1}],no:['a 근데 왜 제가 두 번이에요 / L 이름이 두 번 적혔네요 / a 운명이네요',{mood:-.03}]}],['일단 내일 모여서 얘기하자.','a 네 / b 모이면 얘기할 시간이 없던데요 / d 👍',{mood:-.02}],['{z}한테 따로 연락해 볼게.','* 감독님이 {z} 님에게 전화했습니다.',{p:.45,ok:['z 회사에 말했습니다. 내일 갑니다 ^🔥9 / a 뭐라고 하셨는데요 / z 집안일이라고요. 틀린 말은 아니잖아요',{back:'z',who:{z:.2}}],no:['z 죄송합니다. 정말 안 되겠습니다. 다음 주에 두 배로 뛰겠습니다 / a 감독님 전화 받으신 게 어디예요',{who:{z:.08}}]}]],quiet:'a 감독님? / b 읽으셨는데 / L 일단 {cn1}명으로 준비하겠습니다'},
  {id:'backtalk',at:'mid after train0',k:'call',once:1,if:(c,f)=>f.run<0||c.trust<55,say:['a 근데 우리 감독 전술 진짜 이상하지 않냐 / a 그 앞에 거 봤어? ^del / b 님 여기 본방 / a 아 / a 감독님 안녕하세요','a 솔직히 감독님 지시 이해한 사람 있어요? 난 없음 ^del / b 읽었습니다 / d 저도요 / a 비가 오려나 봅니다'],
    pick:[['나도 그렇게 생각한다.','a ? / b 감독님? / d 이분 진짜시네',{all:.05,who:{a:.15},trust:-1}],['훈련 때 보자.','a 유언은 어디에 남기면 되나요 / b 공지에 고정해 드릴게요 / K 내가 데려간다',{p:.6,ok:['a 저 지금 자진해서 뛰고 있습니다 (사진)',{mood:.06}],no:['a 농담이었는데요... / b 분위기 좀 식었네요',{who:{a:-.15},mood:-.05}]}],['어떤 부분이 이상한데?','a 어... 교체 타이밍이요? / b 의외로 진지하네 / d 저도 하나 말해도 돼요?',{know:3,who:{a:.1},trust:2}],['(못 본 척한다)','a 감독님 읽음 뜬 거 보셨어요? / b 네 / a 이 침묵이 제일 무섭습니다',{who:{a:-.05},later:['mid eve','a 감독님 저번 그 메시지요 / b 왜 다시 꺼내세요 / a 못 자겠어서요']}]],quiet:'a 이 침묵이 제일 무섭습니다'},
  {id:'duescall',at:'mid',k:'call',once:1,if:(c,f)=>[0,1,2,6,7,8].includes(f.month),say:['S 감독님, 회비 미납자 명단 공지에 올릴까요? / a 저는 아니죠? / S 맨 위에 계십니다 / a 올리지 말죠'],
    pick:[['올립시다. 규칙은 규칙이다.','S (공지) 미납자 명단 / a 이름이 굵은 글씨예요 / S 5분 만에 입금됐습니다',{trust:2,who:{a:-.12},money:2}],['개인톡 한 번만 더 해 주세요.','S 네 번째 개인톡 보냅니다 / a 정이 많으시네요 / S 네 번째는 이모티콘 없이 보냈습니다',{who:{a:.05,S:-.03}}],['이번엔 내가 낼게.','S 감독님... / a 감독님... / b 다음 달은 저도 부탁드립니다',{all:.06,trust:-1}],['(못 본 척한다)','S 읽으신 걸로 압니다',{trust:-1}]],quiet:'S 읽으신 걸로 압니다'},
  {id:'newkit',at:'mid three',k:'call',once:1,if:c=>c.season>0,say:['D 내년 유니폼 시안 세 개입니다. 감독님이 골라 주세요 / D 1번 지금 그대로, 2번 전체 고추 무늬, 3번 검정 / a 2번은 비행기에서도 보이겠네요'],
    pick:[['1번. 전통은 지키는 거다.','D 네 / a 안전하네요 / b 고추 무늬 기대했는데',{mood:.03}],['2번. 멀리서도 보여야지.','a 진짜요? / b 상대가 웃다가 못 뛸 것 같습니다 / D 발주합니다. 취소 안 됩니다',{all:.05,hype:4,later:['mid','D 고추 무늬 시제품 나왔습니다 (사진) / a 잠옷 아니에요? / b 이미 주문했습니다. 잠옷으로요']}],['3번. 날씬해 보인다.','a 찬성합니다 / b 강력히 찬성합니다 / d 이유는 안 묻겠습니다',{all:.04}],['투표로 정하자.','* 투표 결과, 1번 9표, 2번 9표, 3번 9표 / D ... / a 민주주의네요',{trust:1}]],quiet:'D 그럼 1번으로 하겠습니다'},
  {id:'poster',at:'three mid',k:'call',rest:8,say:['L 홍보 포스터 문구 후보입니다. 감독님 골라 주세요 / a 저는 "맵다"요 / b "안 맵다"가 더 솔직하지 않나요'],
    pick:[['"작아도 맵습니다"','L 바로 인쇄합니다 / a 키 얘기는 아니죠?',{hype:5}],['"무료입니다"','L 원래 무료인데요 / a 그러니까 좋은 거죠 / b 아저씨 두 분 확보했습니다',{hype:3,mood:.03}],['"선수 모집 중. 진심."','L 진심이 느껴집니다 / a 조금 급해 보이기도 하고요',{hype:2,all:.02}],['네가 알아서 해라. 믿는다.','L 감동입니다 / L 제 사진으로 하겠습니다 / a 잠깐만요',{who:{L:.2},hype:1}]],quiet:'L 그럼 제 사진으로 하겠습니다'},
  {id:'crisis',at:'after mid three',k:'call',rest:4,if:lossRun(2),say:['a 감독님, 저희 뭐부터 바꾸면 될까요 / b 저는 신발 바꿨습니다 / d 저는 마음가짐이요 / a 감독님 말씀 기다립니다'],
    pick:[['전술부터 다시 맞추자.','a 넵 / K 칠판 닦아 놨다 / b 저 필기구 가져갈게요',{know:5,mood:-.02}],['이번 주는 푹 쉬자. 진심이다.','a 진짜요? / b 캡처했습니다 / K 나는 뛴다',{fit:5,mood:.06}],['괜찮다. 우리 이러다 이긴다.','a 근거는요? / b 묻지 맙시다. 좋았는데',{p:.6,ok:['d 저 갑자기 힘이 납니다 / a 저도요. 왜죠',{all:.08}],no:['d 저번에도 그러셨던 것 같은데요 / a 쉿',{all:-.03}]}],['다 내 탓이다. 고개 들어라.','a 감독님... / b 저 지금 버스에서 울어요 / d 저도 조금은 제 탓입니다',{all:.06,trust:-2}]],quiet:'a 감독님도 답을 모르시나 봐요'},
  {id:'treat',at:'after mid',k:'call',rest:8,if:(c,f)=>f.run>=2&&!c.gc.mem.treat&&{goal:f.run+2},say:['a 감독님, {goal}연승하면 뭐 해 주세요? / b 저는 소고기로 알고 있습니다 / d 저도 그렇게 들었습니다 / a 아무도 말 안 했는데요'],
    pick:[['소고기 산다.','a 캡처 / b 캡처 / d 캡처 / S 운영비에서요? / a 총무님 조용히요',{all:.1,vow:'beef'}],['내가 벤치에서 춤춘다.','a 안 보고 싶은데 보고 싶습니다 / b 연승 멈춰야 하나요',{all:.06,vow:'dance'}],['연승은 그 자체로 상이다.','a 네... / b 멋있는 말인데 배가 안 부르네요',{all:-.02,trust:1}],['(읽고 답하지 않는다)','a 읽으셨다 / b 소고기네요. 부정 안 하셨잖아요',{all:.02}]],quiet:'b 소고기네요. 부정 안 하셨잖아요'},
  {id:'amistarter',at:'eve train0',k:'call',rest:4,if:(c,f)=>f.sitter&&{z:f.sitter},say:['z 감독님, 저 내일 선발인가요? / a 단톡방에서 물어보시네 / b 용기 있으시다','z 감독님, 유니폼 다림질해 놨습니다. 그냥 말씀드리는 거예요 / a 누가 봐도 선발 물어보는 거잖아요'],
    pick:[['내일 뛴다. 준비해라.','z 넵!!!!!! / a 느낌표가 여섯 개예요 / z 하나는 실수입니다',{promise:'z',who:{z:.25}}],['훈련 때 보고 정한다.','z 지금 구장입니다 / a 훈련 시작하려면 두 시간 남았는데요',{who:{z:.06},learn:'z'}],['벤치도 전술이다.','z 네... / a 오늘 {z} 님한테 잘해 줍시다',{who:{z:-.12},trust:1}],['(읽고 답하지 않는다)','z 읽음 표시가 사라졌습니다 / z 저는 괜찮습니다 / a 안 괜찮아 보여요',{who:{z:-.18}}]],quiet:'z 저는 괜찮습니다 / a 안 괜찮아 보여요'},
  {id:'latefee',at:'mid three',k:'call',once:1,say:['a 지각비 제도 어떠세요? 10분에 천 원이요 / b 저를 겨냥하신 거네요 / d {b} 님은 연회원권으로 하시죠 / S 저는 찬성입니다'],
    pick:[['좋다. 오늘부터다.','S 통장 만들었습니다 / b 벌써요? / a 준비된 총무',{trust:1,who:{b:-.06},later:['after mid','S 지각비가 3만 원 모였습니다 / b 그중 2만 원이 접니다 / S 감사합니다. 우수 고객님',{money:3}]}],['돈보다 조끼 빨래로 하자.','D 강력히 찬성합니다 / b 차라리 돈으로 하겠습니다',{mood:.05,who:{D:.1}}],['늦어도 오는 게 어디냐.','b 감독님... / a 이러면 다 늦어요 / d 저 내일부터 늦겠습니다',{all:.04,trust:-1}],['그럼 나부터 내야겠네.','a ? / b 감독님이 제일 늦으셨던 거 다들 아는구나',{all:.05}]],quiet:'a 감독님이 답이 없으시니 통과된 걸로 하겠습니다'},
  {id:'fewwords',at:'day',k:'call',rest:2,if:(c,f)=>f.big||f.run<=-2||f.edge<-.5,say:['a 감독님, 오늘 한마디만 해 주세요 / b 짧게요 / d 저번엔 하프타임까지 하셨어요'],
    pick:[['이기고 고기 먹자.','a 🔥 / b 🔥 / d 고기는 이겨야만 먹나요?',{mood:.14}],['다치지만 마라.','a 감독님... / b 저 이미 다쳤는데요 / d 마음이요?',{mood:.08,trust:1}],['상대도 일요일에 나온 사람들이다.','a 그 말이 제일 힘이 됩니다 / b 갑자기 안 무서워졌어요',{mood:.1}],['지면 걸어서 집에 간다.','a 원래 걸어서 가는데요 / b 저는 카풀이요 / a 이제 아니래요',{p:.5,ok:['K 좋다. 그 정신이다 / a 🔥',{mood:.2}],no:['a 긴장돼서 물을 다 마셨습니다',{mood:-.06}]}]],quiet:'a 감독님은 말보다 눈빛이시지 / b 단톡방인데요'},
  {id:'punban',at:'mid three',k:'call',once:1,by:{a:'pun'},say:['a 우유가 넘어지면? 아야 / b 투표 올립니다. "{a} 님 개그 금지" / * 찬성 14, 반대 1 / a 반대 1은 저 아닙니다 / d 그럼 누구세요'],
    pick:[['일주일에 하나만 허락한다.','a 감사합니다. 엄선하겠습니다 / b 일요일마다 각오하겠습니다',{who:{a:.12},mood:.03}],['반대 1이 나다.','a 감독님 ㅠㅠ / b 충격적인데요 / d 이 팀의 미래가 보입니다',{who:{a:.3},all:-.01}],['금지. 전원 찬성으로 바꿔라.','a 말도 안 돼. 말은 원래 안 되지만 / b 마지막까지',{who:{a:-.15},all:.03}],['나도 하나 있다. 소가 웃으면? 우하하','* {hn}명이 읽었습니다. / a 스승님',{who:{a:.25},trust:-1}]],quiet:'a 침묵은 동의로 알겠습니다. 다음 문제 / b 안 돼'},
  {id:'friendly',at:'mid',k:'call',once:1,if:c=>!c.league,say:['L 옆 동네 회사 팀에서 연습 경기 하자고 연락 왔습니다 / a 잘해요? / L 유니폼에 스폰서가 세 개입니다 / b 우리는 얼룩이 세 개인데'],
    pick:[['하자. 배울 게 있겠지.','L 일정 잡았습니다 / a 어제 했는데 2대 7이었습니다 ^gap / b 배움이 컸습니다',{sharp:4,fit:-4,know:3}],['정중히 거절하자.','L "일정이 바빠서"라고 보냈습니다 / a 우리 바빠요? / L 마음이요',{mood:.02}],['지는 팀이 밥 사기로 하자.','a 그럼 져야겠네 / b 사는 쪽이에요 / a 아 / L 상대가 취소했습니다 ^gap',{mood:.06}],['우리 유니폼 얼룩부터 지우고.','D 빨래 당번 {a} 님 / a 갑자기요?',{mood:.03,who:{a:-.04}}]],quiet:'L 답이 늦어서 다른 팀이랑 한답니다'},

  /* 시즌 끝 */
  {id:'eAwards',at:'end',k:'squad',if:(c,f)=>f.award,say:['L 올해 시상 결과입니다. {aw}, {z} 님 / z 감사합니다. 이 영광을 저에게 돌립니다 / a 다른 사람한테 돌려야죠 / z 돌려 봤는데 다시 왔습니다']},
  {id:'eUp',at:'end',k:'match',if:(c,f)=>f.verdict==='up',say:['a 우리 진짜 올라가요? / L 네. 서류에 도장 찍혔습니다 / b 저 회사에 말해도 돼요? / K 말해라. 크게 / d 이제 상대가 다 무섭겠네요']},
  {id:'eChamp',at:'end',k:'match',if:(c,f)=>f.verdict==='champion',say:['a 저희 대한민국 1등이에요? / L 네 / a 다시 한번만요 / L 네 / b 저 지금 지하철인데 서서 울고 있습니다 / K 울어도 된다. 오늘은']},
  {id:'eStay',at:'end',k:'match',if:(c,f)=>f.verdict==='stay',say:['a 올해 {pl}위로 끝났습니다 / b 내년엔 {pl}위보다 위로요 / d 밑으로는 안 되나요 / b 안 됩니다','a 한 해 동안 고생하셨습니다 / b 무릎이 제일 고생했습니다 / d 무릎한테 전해 드릴게요']},
  {id:'eDown',at:'end',k:'match',if:(c,f)=>f.verdict==='down',say:['a 내려가는 건 처음이네요 / b 경치는 똑같을 거예요 / K 다시 올라간다. 끝']},
  {id:'eEssay',at:'end',k:'daily',by:{a:'essay'},hour:'dawn',say:['a 올 한 해를 돌아보며 몇 자 적습니다. 1월은 추웠습니다... (전체 보기) / b 지금 4월까지 읽었습니다 ^gap / d 저는 결말부터 봤습니다. 감동적이네요']},
  {id:'eDues',at:'end',k:'daily',say:['S 운영비 결산입니다. 남은 돈 {cash}만 원 / a 고기 몇 인분이죠? / S 공지에서 고기로 환산하지 말아 주세요']},
  {id:'eVote',at:'end',k:'squad',say:['a 감독님 연임 투표 다들 정했어요? / b 감독님 이 방에 계세요 / a 존경합니다 / d 저도 존경합니다. 늦게 말해서 죄송합니다','a 투표함은 누가 만들어요? / D 라면 상자에 구멍 뚫었습니다 / b 라면은요? / D 증거를 없앴습니다']}]

/* 감독실에서 답한 일에 대한 반응. The words follow what the manager chose there: z and y are the two it was about, x the one who was missing. */
const ACTED={
  bring:['x 저 지금 감독님 차 타고 가고 있습니다 / a 회사 일은요? / x 차에서 합니다'],calm:['a 오늘 분위기 왜 이렇게 평화로워요 / b 불안하네요'],
  lift:['a 아까 그거 저만 웃겼어요? / b 저 아직도 웃는 중이에요','a 오늘 감독님 기분 좋으신 듯 / b 저희 뭐 잘못했나요?'],shame:['a 실명 공개는 좀 세지 않았나요 / S 효과는 있었습니다 / a 네. 저한테도요'],
  feast:['a 훈련 전에 먹는 게 제일 맛있습니다 / K 뛸 때 후회한다 / a 벌써 후회 중입니다'],drill:['z 저 아까부터 슛만 하고 있습니다 / a 몇 개 들어갔어요 / z 슛만 하고 있습니다'],
  fire:['a 저 지금 심장 소리가 들립니다 / b 그거 제 폰 진동이에요'],study:['z 영상 다시 보니까 제가 생각보다 느리네요 / a 저희는 실시간으로 알고 있었습니다'],
  pass:['z 오늘 패스 괜찮지 않았어요? / y 받는 사람이 좋았죠'],rest:['a 푹 쉬니까 사람이 착해지네요 / b 평소에는요? / a 못 쉰 상태죠'],
  strict:['a 규정이 하나 늘었네요 / b 저 내일 두 시간 일찍 가겠습니다'],star:['a {z} 님 지금 어깨 때문에 문을 옆으로 지나가십니다 / z 봐 주셨군요'],
  humble:['z 저 혼자 더 하고 갑니다 / D 불은 끄고 가세요'],run:['z 다리에 감각이 없습니다 / y 저는 다리가 없습니다'],guard:['z 오늘 태클 연습했습니다 / a 식탁에서는 하지 마세요'],
  duel:['y 아까 그거 다시 하면 안 되나요 / z 안 됩니다 / y 삼세판이잖아요'],soup:['z 콩나물국밥이 저를 살렸습니다 / a 국밥집에 감사패 보냅시다'],water:['z 저 오늘부로 술 끊습니다 / a 이 방에서 그 말 검색하면 많이 나옵니다'],
  nap:['z 잠깐 눈 붙였는데 저녁이네요 / a 코 고는 소리에 저희도 같이 쉬었습니다'],tease:['z 다들 사진 지워 주세요 / a 어떤 거요? / z 여러 개예요?'],fine:['z 벌금 냈습니다. 영수증 되나요 / S 됩니다. 항목은 "반성"으로 하겠습니다'],sweat:['z 땀 빼고 왔습니다 / a 반경 2미터는 비워 뒀습니다']}

/* ---------- 기억 ----------
   지난 일을 다시 꺼내는 대화. Each needs a fact the season has really produced; groupchat.js keeps the facts, and what is not on record is never said. */
const RECALLS=[
  {id:'rDry',say:['a {z} 님 {rv}전 이후로 골이 없네요 / z 그때 {dn2}경기 치 넣었습니다 / b 지금 {dn}경기째인데요?','a {z} 님, {rv}전 {rg}골 넣고 어디 가셨어요 / z 저장해 둔 겁니다 / b {dn}경기째 저장 중이시네요'],if:(c,f)=>{const n=recallOne(c,f,(m,n)=>m.g&&m.g.s===c.season&&m.g.n>1&&m.dry>2);if(!n)return false;const m=c.gc.mem.men[n];return {z:n,rv:clubOf(m.g.vs).short,rg:m.g.n,dn:m.dry,dn2:Math.max(2,m.dry-1)}}},
  {id:'rHot',say:['a {z} 님 {hn3}경기 연속 골입니다 / z 저도 무섭습니다 / b 만지지 마세요. 부정 타요','L {z} 님 {hn3}경기 연속 득점 중입니다 / z 말하지 말아 주세요 / a 이제 멈추겠네'],if:(c,f)=>{const n=recallOne(c,f,m=>m.hot>2);return n&&{z:n,hn3:c.gc.mem.men[n].hot}}},
  {id:'rMom',say:['a {z} 님 올해 MOM만 {mn}번째예요 / z 그런가요? / b 모르는 척이 제일 얄밉습니다'],if:(c,f)=>{const l=Object.entries(c.stats).filter(([n,s])=>s.mom>1&&f.pool.includes(n)).sort((a,b)=>b[1].mom-a[1].mom);return l.length&&{z:l[0][0],mn:l[0][1].mom}}},
  {id:'rMiss',say:['a {z} 님 {mi}경기째 못 봤습니다 / b 실존 인물 맞죠? / a 프로필 사진은 있어요','L {z} 님 {mi}경기 연속 불참 중이십니다 / z 이번엔 진짜 갑니다 / a 그 말도 여러 번째라 적어 두겠습니다'],if:(c,f)=>{const n=recallOne(c,f,m=>m.miss>2,1);return n&&{z:n,mi:c.gc.mem.men[n].miss}}},
  {id:'rBack',say:['a {z} 님 오랜만에 나오셨던데요 / z {bk}경기 만이었습니다 / b 유니폼 색 안 바뀐 거 보고 놀라셨죠'],if:(c,f)=>{const n=recallOne(c,f,m=>m.back>2);return n&&{z:n,bk:c.gc.mem.men[n].back+1}}},
  {id:'rIron',say:['L {z} 님 올해 {at}경기 전부 나오셨습니다 / a 집이 구장이에요? / z 집에서 구장이 더 가깝습니다 / b 네?'],if:(c,f)=>{const all=c.results.length;const n=all>4&&recallOne(c,f,(m,n)=>(c.att[n]||0)>=all&&!m.miss);return n&&{z:n,at:c.att[n]}}},
  {id:'rWash',say:['D {z} 님 올해 조끼만 {wn}번째입니다 / z 세제 회사에서 연락 올 것 같습니다 / a 지각은 몇 번인데요 / z 그건 세지 맙시다','a {z} 님 손에서 섬유유연제 향이 나요 / z 올해 {wn}번 빨았습니다 / a 그 정도면 전공이네요'],if:(c,f)=>{const l=Object.entries(c.washed||{}).filter(([n,k])=>k>1&&f.pool.includes(n)).sort((a,b)=>b[1]-a[1]);return l.length&&{z:l[0][0],wn:l[0][1]}}},
  {id:'rCoffee',say:['S {z} 님 지금까지 커피 내기 {cn}번 지셨습니다 / z 카페에서 저를 이름으로 부릅니다 / a 좋은 단골이시네요'],if:(c,f)=>{const l=Object.entries(c.scrim?.coffee||{}).filter(([n,k])=>k>2&&n!==COACH&&f.pool.includes(n)).sort((a,b)=>b[1]-a[1]);return l.length&&{z:l[0][0],cn:l[0][1]}}},
  {id:'rPost',say:['a {z} 님은 골포스트를 한 번에 맞히시더라고요. {pn}번이나요 / z 지각을 많이 하면 늡니다 / a 존경할 뻔했습니다'],if:(c,f)=>{const l=Object.entries(c.scrim?.first||{}).filter(([n,k])=>k>1&&f.pool.includes(n)).sort((a,b)=>b[1]-a[1]);return l.length&&{z:l[0][0],pn:l[0][1]}}},
  {id:'rWonVs',at:'three eve',say:['a {nv}, 저번에 우리가 {vg}로 이겼던 팀 맞죠? / b 네. 그래서 그쪽이 벼르고 있답니다 / a 괜히 이겼네','a {nv}전 저번 점수 기억나시는 분 / L {vg}입니다 / a 이긴 건 다들 기억하시네요'],if:(c,f)=>f.met&&f.met.r==='w'&&{vg:f.met.g}},
  {id:'rLostVs',at:'three eve',say:['a {nv}, 저번에 {vg}로 졌던 팀이네요 / b 저는 기억이 안 납니다 / a 저장된 영상 보내 드릴까요 / b 기억났습니다','K {nv}한테 {vg}로 졌다. 나는 안 잊었다 / a 저는 잊으려고 노력했는데요 / K 다시 외워라'],if:(c,f)=>f.met&&f.met.r==='l'&&{vg:f.met.g}},
  {id:'rDrewVs',at:'three eve',say:['a {nv}랑 저번에 {vg}로 비겼죠 / b 이번엔 결판을 냅시다 / d 저번에도 그 말 하고 비겼습니다'],if:(c,f)=>f.met&&f.met.r==='d'&&{vg:f.met.g}},
  {id:'rRace',say:['L 득점 순위입니다. {z} {g1}골, {y} {g2}골 / z 아직 멀었습니다 / y 거의 다 왔습니다 / a 두 분 말투가 이미 결승전이네요'],if:(c,f)=>{const l=Object.entries(c.goals).filter(([n])=>member(n)?.on&&n!==COACH).sort((a,b)=>b[1]-a[1]);return l.length>1&&l[0][1]>3&&l[0][1]-l[1][1]<2&&!feudingWith(c,l[0][0],l[1][0])&&{z:l[0][0],y:l[1][0],g1:l[0][1],g2:l[1][1]}}},
  {id:'rBlank',say:['a {z} 님 올해 첫 골은 언제쯤 나올까요 / z {pn}경기 동안 준비했습니다 / b 준비 운동이 기네요'],if:(c,f)=>{const n=recallOne(c,f,(m,n)=>member(n).pos==='공격'&&(c.stats[n]?.n||0)>5&&!c.goals[n]);return n&&{z:n,pn:c.stats[n].n}}},
  {id:'rBest',say:['a 저 아직도 {bv}전 {bg} 생각합니다 / b 저는 배경 화면이에요 / d 저는 비밀번호입니다 / a 방금 말씀하셨는데요'],if:(c,f)=>{const b=c.gc.mem.best;return b&&b.s===c.season&&f.cnt-b.k>1&&{bv:clubOf(b.vs).short,bg:b.g}}},
  {id:'rWorst',say:['a {bv}전 {bg} 얘기 이제 해도 되나요 / b 아직요 / d 저는 괜찮아졌습니다 / b 저는 아직이요'],if:(c,f)=>{const b=c.gc.mem.worst;return b&&b.s===c.season&&f.cnt-b.k>1&&{bv:clubOf(b.vs).short,bg:b.g}}},
  {id:'rPeace',say:['a {z} 님이랑 {y} 님 요즘 같이 다니시네요 / z 그냥 방향이 같습니다 / y 네. 방향이요 / b 저번엔 다른 차 타고 가셨잖아요'],if:(c,f)=>{const p=c.gc.mem.peace;return p&&f.cnt-p.k>0&&f.cnt-p.k<5&&!feudingWith(c,...p.who)&&{z:p.who[0],y:p.who[1]}}},
  {id:'rHired',say:['a {q} 님 요즘 뭐 하세요? 저번에 우리랑 뛰었던 / b {j} 하시죠 / a 저 거기 가면 할인되나요 / b 일당 받고 오신 분한테 그걸 물어봐요?'],if:(c,f)=>{const h=c.gc.mem.hired;return h&&f.cnt-h.k>1&&{q:mercOf(h.id).name,j:mercOf(h.id).job}}},
  {id:'rVowDone',at:'after mid',must:1,say:['a {goal}연승입니다. {z} 님 반바지 출근 언제예요? / z 회사에 규정이 있어서요 / b 캡처 있습니다 / z ...내일 출근 사진 올리겠습니다'],if:(c,f)=>{const v=c.gc.mem.vow;return v&&f.run>=v.goal&&{z:v.n,goal:v.goal}},done:c=>{c.gc.mem.vow=null}},
  {id:'rVowGone',at:'after mid',say:['a {z} 님 반바지 출근은 없던 일이 됐네요 / z 아쉽습니다 / b 표정이 밝으신데요'],if:(c,f)=>{const v=c.gc.mem.vow;return v&&f.run<=0&&f.pool.includes(v.n)&&{z:v.n}},done:c=>{c.gc.mem.vow=null}},
  {id:'rBeef',at:'after mid',must:1,say:['a 감독님, {goal}연승입니다. 소고기요 / b 캡처 다시 올립니다 (사진) / S 운영비에서 {bc}만 원 나갔습니다 ^gap / a 한우였습니다 / d 감독님 표정 봤어요? 웃고 계시는데 눈이'],if:(c,f)=>{const v=c.gc.mem.treat;return v&&v.k==='beef'&&f.run>=v.goal&&{goal:v.goal,bc:[15,30,60][c.league]}},done:(c,v)=>{c.gc.mem.treat=null;spend(c,'연승 소고기',v.bc);MEMBERS.forEach(p=>cheer(c,p.name,.12))}},
  {id:'rDance',at:'after mid',must:1,say:['a {goal}연승입니다. 감독님 춤 영상 올립니다 (0:14) / b 저장 / d 저장 / K 하체가 좋다'],if:(c,f)=>{const v=c.gc.mem.treat;return v&&v.k==='dance'&&f.run>=v.goal&&{goal:v.goal}},done:c=>{c.gc.mem.treat=null;MEMBERS.forEach(p=>cheer(c,p.name,.08));c.hype=limit(c.hype+4,0,100)}},
  {id:'rTreatGone',at:'after mid',say:['a 연승 끊겼네요. {tw} 얘기는요? / b 다음에요 / d 감독님이 제일 아쉬워하시네요. 아닌가'],if:(c,f)=>{const v=c.gc.mem.treat;return v&&f.run<=0&&{tw:v.k==='beef'?'소고기':'감독님 춤'}},done:c=>{c.gc.mem.treat=null}},
  {id:'rCautions',at:'three eve',say:['D {z} 님 경고 두 장입니다. 한 장만 더 받으면 한 경기 쉽니다 / z 저 이제 말도 살살 하겠습니다 / a 태클을 살살 하셔야죠'],if:(c,f)=>{const n=Object.keys(c.cautions||{}).find(n=>c.cautions[n]%3===2&&f.pool.includes(n));return n&&{z:n}}}]

/* ---------- 연재 사건 ----------
   Stories told over several weeks, one at a time. Each part ends on a question; what the manager answers decides the end.
   eps: {at, say, pick, quiet, tease}. end(flag) gives [이름, 한 줄] for the case file. flag는 감독이 고른 번호, 안 고르면 -1. */
const STORIES=[
  {id:'ball',name:'사라진 3번 공',eps:[
    {at:'after mid three',tease:'3번 공을 본 사람이 있습니다',say:['D 공이 세 개여야 하는데 두 개입니다 / a 저번에 세 개 맞았어요? / D 네. 3번 공이 없습니다 / b 3번이 제일 잘 굴러갔는데 / D 마지막으로 만진 분 자수하세요 / * {hn}명이 읽었습니다.']},
    {at:'mid three eve',tease:'트렁크 속 둥근 물체의 정체',say:['D 3번 공 제보 받습니다 / a 저 {b} 님 트렁크에서 둥근 걸 봤습니다 / b 수박입니다 / a 이 계절에요? / d 사진 있습니다 (흐린 사진) / b 이건 제 머리인데요'],pick:[['트렁크 열어 보자.','b 저를 못 믿으시는 거네요 / b 네. 열겠습니다. 수박입니다 (사진) / a ...죄송합니다',{who:{b:-.12}}],['수박 맞다. 믿어 주자.','b 감독님... / a 그럼 공은 어디 갔죠',{who:{b:.2}}],['현상금 건다. 커피 한 잔.','a 라떼 되나요? / d 지금부터 수색 들어갑니다',{mood:.05}],['공 새로 사자.','S 3만 원입니다 / D 3번은 다시 안 돌아오겠네요',{money:-3,who:{D:-.05}}]],quiet:'D 감독님도 용의선상에 올리겠습니다'},
    {at:'after mid three',say:['L 찾았습니다. 구장 뒤 {cat} 집에 있습니다 / D 왜 거기 / L 안고 자고 있어서 못 뺐습니다 (사진) / a 3번 공 은퇴시킵시다 / D 고양이한테 장기 대여로 처리하겠습니다 ^❤️17']}],
    end:f=>f===0?['고양이에게 장기 대여','트렁크에는 진짜 수박이 있었습니다. 사과는 수박으로 했습니다.']:f===3?['공이 네 개가 된 날','새 공을 산 다음 날 3번을 찾았습니다. 고양이가 안고 있었습니다.']:['고양이에게 장기 대여','3번 공은 은퇴했습니다. 지금은 베개입니다.']},
  {id:'tree',name:'의문의 입금자 "나무"',eps:[
    {at:'mid after',tease:'나무는 또 입금할까요',fx:{money:5},say:['S 통장에 5만 원이 들어왔습니다. 입금자명이 "나무"입니다 / a 나무요? / S 회원 중에 나무 님은 안 계십니다 / b 저 아닙니다 / d 저도 아닙니다 / S 아니라고 하신 분부터 적고 있습니다']},
    {at:'mid three',tease:'나무에서 숲으로, 그다음은',fx:{money:3},say:['S 또 들어왔습니다. 이번엔 "숲"입니다 / a 자라고 있네 / b 다음은 산이겠는데요 / S 감독님, 찾아야 할까요?'],pick:[['끝까지 찾자.','S 은행에 문의했습니다. 메모가 하나 있답니다 / a 뭐라고요 / S 다음에 알려 준답니다',{trust:1}],['그냥 고맙다고 공지 올리자.','L (공지) 나무 님, 감사합니다 / a 숲 님도요 / * 익명의 하트가 하나 달렸습니다.',{all:.05}],['혹시 나일지도 모른다.','S 감독님 이체 내역 볼까요? / a 감독님 비밀번호 아시는 분이 있네 / S 농담입니다',{mood:.04}],['세금 문제 아닌가?','S 갑자기 무섭습니다 / a 나무가 세무서예요?',{mood:-.02}]],quiet:'S 일단 "숲"으로 장부에 적었습니다'},
    {at:'after mid',fx:{money:4},say:['S "산" 님이 4만 원 보내셨습니다. 메모가 있습니다 / S "이사 와서 못 나가지만 영상은 매주 봅니다. 음료수 드세요" / a ... / b 작년에 이사 간 그분이네 / K 다음에 얼굴 보러 간다 ^😭14']}],
    end:f=>f===0?['산이 된 사람','끝까지 찾았더니 이사 간 옛 회원이었습니다. 그날 음료수는 유난히 시원했습니다.']:['산이 된 사람','정체는 이사 간 옛 회원. 영상 조회 수 한 개는 늘 그분이었습니다.']},
  {id:'flower',name:'행복한하루 님은 누구인가',eps:[
    {at:'mid after three',tease:'꽃 사진은 내일도 올까요',say:['* 행복한하루 님이 들어왔습니다. / 행복한하루: 좋은 아침입니다. 오늘도 웃는 하루 되세요 (꽃 사진) / a 누구세요 / b 누가 초대했어요? / L 저 아닙니다 / d 저도 아닌데요']},
    {at:'mid three eve',tease:'행복한하루 님의 정체',say:['행복한하루: 환절기입니다. 무릎 조심하세요 (꽃 사진) / a 솔직히 좀 좋은데요 / b 저 매일 저장하고 있습니다 / L 감독님, 내보낼까요?'],pick:[['정체부터 여쭤보자.','L 실례지만 누구신지요 / 행복한하루: 총무입니다^^ / S 총무는 전데요 / a 총무가 두 명이에요?',{mood:.04}],['그냥 두자. 꽃이 예쁘다.','a 감독님 취향 확인 / 행복한하루: 감사합니다^^ (장미 사진)',{all:.04}],['구장으로 초대하자.','L 일요일에 오실래요? / 행복한하루: 저 매주 가는데요^^ / a ?',{hype:4,mood:.04}],['내보내자. 규칙은 규칙이다.','* 행복한하루 님을 내보냈습니다. / a 아침이 조용하네요 / b 꽃이 없으니까 허전합니다',{mood:-.06}]],quiet:'행복한하루: 다들 바쁘시군요^^ (국화 사진)'},
    {at:'after mid',alt:{3:'L 행복한하루 님 정체 알았습니다. 옆 코트 조기축구 총무님이셨습니다 / a 우리가 내보낸 분이요? / * 이동현 님이 행복한하루 님을 초대했습니다. / 행복한하루: 저도 이 방이 그리웠습니다^^ (꽃다발 사진) / b 저 지금 왜 눈물이'},fx:{hype:5},say:['L 행복한하루 님 정체 알았습니다. 옆 코트 조기축구 총무님입니다 / a 방을 잘못 들어오신 거네요 / 행복한하루: 첫날 알았는데 재밌어서 안 나갔습니다^^ / b 명예 회원으로 합시다 / D 조끼 하나 빼 놓겠습니다']}],
    end:f=>f===3?['돌아온 총무님','내보냈다가 다시 초대했습니다. 꽃 사진은 두 배로 옵니다.']:['명예 회원 1호','옆 코트 총무님이었습니다. 아침 꽃 사진은 지금도 옵니다.']},
  {id:'secret',name:'감독님만 모르는 방',eps:[
    {at:'mid three',tease:'토요일에 무슨 일이 있을까요',say:['a 그럼 감독님한테는 비밀로 하고 토요일에 모이는 걸로 / a ? ^del / b 여기 본방이에요 / a 아 / d 감독님 안녕하세요. 날씨가 좋네요'],pick:[['(못 본 척한다)','a 못 보신 것 같죠? / b 읽음 떴는데요 / a 못 보신 걸로 합시다',{mood:.02}],['토요일? 나도 시간 된다.','a 아 네 / b 감독님은 토요일에 쉬셔야죠 / d 꼭이요. 꼭 쉬세요',{mood:.03}],['무슨 비밀?','a 비밀은 아니고요 / a 비밀입니다',{mood:.02}],['다음부턴 방 확인하고 써라.','a 넵 / b 이게 더 무섭네요',{trust:1,mood:-.02}]],quiet:'a 감독님 답이 없으신 게 더 무섭습니다'},
    {at:'mid three eve',tease:'케이크에 적힌 글씨',say:['a 감독님 혹시 케이크 좋아하세요? 아무 이유 없이 여쭤봅니다 / b {a} 님 / a 왜요. 아무 이유 없다니까요 / d 다들 연기 수업 좀 받읍시다']},
    {at:'after mid',fx:{all:.1,mood:.05},say:['L 감독님 부임 {days}일째입니다 / * 케이크 사진. "감독님 1년만 더"라고 적혀 있습니다. / a 글자 더 넣으면 추가 요금이래서요 / b 원래는 "오래오래"였습니다 / K 먹고 뛴다 ^🎂19']}],
    end:f=>f===3?['들킨 깜짝 파티','다들 조심했지만 케이크 가게 영수증이 단톡방에 올라왔습니다.']:['감독님 1년만 더','추가 요금이 아까워 짧게 적은 케이크. 맛은 있었습니다.']},
  {id:'socks40',name:'양말 40켤레 공동 구매',eps:[
    {at:'mid three',tease:'양말은 잘 오고 있을까요',say:['a 풋살 양말 공구합니다. 40켤레부터 반값이에요 / b 사람은 27명인데요 / a 발은 54개잖아요 / d 듣고 보니 그러네']},
    {at:'mid after',tease:'아동용 양말 40켤레의 운명',say:['a 양말 도착했습니다 / b 오 / a 전부 아동용입니다 / d 귀엽긴 하네요 / a 감독님 어떡하죠'],pick:[['근처 어린이 축구교실에 드리자.','a 연락해 보겠습니다 / b 갑자기 좋은 사람들이 된 느낌',{hype:4,trust:1}],['다 같이 신어 보자.','a 발가락 두 개 들어갔습니다 / b 저는 팔에 꼈어요 / K 근성으로 신는다',{all:.07}],['환불부터 알아봐라.','a "개봉 후에는 어렵습니다"래요 / S 운영비는 안 됩니다 / a 제 월급이...',{who:{a:-.12}}],['손에 끼면 골키퍼 장갑이다.','a 천재신데요 / b 공이 다 새는데요',{mood:.06}]],quiet:'a 일단 제 방에 쌓아 두겠습니다'},
    {at:'mid three after',alt:{0:'L 축구교실에서 영상이 왔습니다 / * 아이들이 양말을 신고 "할라피뇨 파이팅!"을 외칩니다. / a 저 지금 회사 화장실입니다 / b 왜요 / a 눈에 뭐가 들어가서요 ^❤️21',2:'S {a} 님 양말값 저희가 나눠 내기로 했습니다 / a 네? / S 1인당 1,480원입니다 / a 저 이 팀 못 떠나겠습니다'},say:['a 양말 처리했습니다 / b 어떻게요? / a 조끼 넣는 주머니로 쓰기로 했습니다. 딱 맞습니다 / D 최고의 장비입니다']}],
    end:f=>f===0?['할라피뇨 파이팅','양말 40켤레는 축구교실로 갔습니다. 응원단이 생겼습니다.']:f===1?['발가락 두 개','아무도 못 신었지만 단체 사진은 역대급이었습니다.']:f===2?['1인당 1,480원','양말값은 다 같이 나눠 냈습니다. 총무가 처음 웃었습니다.']:['조끼 주머니 40개','아동용 양말은 조끼 주머니로 다시 태어났습니다.']},
  {id:'tv',name:'할라피뇨TV',eps:[
    {at:'mid after',tease:'모르는 구독자 두 명',say:['L 유튜브 채널 열었습니다. 구독자 4명입니다 / a 저 구독했습니다 / b 저도요 / L 그럼 모르는 두 분은 누구시죠 / d 한 분은 제 동생입니다 / L 한 분은요?']},
    {at:'mid three',tease:'범인은 아이디에 흔적을 남겼습니다',if:(c,f)=>{const n=pickOne(f.pool.filter(n=>n!==COACH),f.r);return {z:n,no:member(n).no}},say:['L 첫 댓글 달렸습니다. "{no}번 빼고 다 느리네요" / a {no}번이면 {z} 님이잖아요 / z 저 아닙니다. 계정도 없어요 / b 프로필 사진이 {z} 님 차 번호판인데요 / z 우연입니다'],pick:[['{z}, 맞는 말 했네.','z 감독님... 사실 접니다 / a 자백했다',{who:{z:.15},all:-.01}],['댓글은 고정하자.','L 고정했습니다 / a {z} 님 유명해지셨네 / z 저 아니라니까요',{mood:.06}],['반박 댓글 달자. "{no}번도 느려요"','a 달았습니다. 좋아요 11개 / z 누구예요. 열한 명 누구예요',{mood:.08,who:{z:-.08}}],['신경 쓰지 마라. 뛰어라.','K 그렇다 / L 네. 다음 영상 올리겠습니다',{sharp:2}]],quiet:'L 댓글은 그냥 두겠습니다. 유일한 댓글이라서요'},
    {at:'after mid three',fx:{hype:7},say:['L 조회 수 2만 나왔습니다 / a 우리 경기가요? / L 아니요. {cat}가 하품하는 영상이요 / b 우리는요? / L 뒤에 지나가십니다. 0:04에요 ^😂20']}],
    end:f=>f===2?['0:04의 주인공들','2만 명이 고양이를 봤습니다. 댓글 전쟁은 아직 진행 중입니다.']:['0:04의 주인공들','조회 수 2만. 주인공은 고양이고, 우리는 뒤에 지나갑니다.']},
  {id:'diet',name:'감량 내기',eps:[
    {at:'mid after three',tease:'제일 먼저 치킨을 먹는 사람은',if:(c,f)=>{const l=mix(f.pool.filter(n=>n!==COACH),f.r);return l.length>1&&!feudingWith(c,l[0],l[1])&&{z:l[0],y:l[1]}},keep:'z y',say:['z 저 오늘부터 살 뺍니다 / y 저도요. 내기하시죠 / z 지는 사람이 조끼 빨래 한 달 / y 콜 / a 증인 하겠습니다 / b 저는 치킨집 앞에서 잠복하겠습니다']},
    {at:'mid three eve',tease:'저울은 거짓말을 하지 않습니다',keep:'z y',say:['a 제보입니다. {z} 님 어제 동네통닭에서 목격됐습니다 / z 냄새만 맡았습니다 / a 포장 봉투 두 개는요 / z 냄새가 많이 났습니다 / y 감독님, 판정 부탁드립니다'],pick:[['증거 불충분. 계속해라.','z 역시 / y 이의 있습니다',{who:{z:.1,y:-.06}}],['{z} 실격. 조끼 한 달.','z 항소하겠습니다 / D 조끼 문 앞에 두고 갈게요 / y 👍',{who:{z:-.1,y:.1}}],['둘 다 불러라. 같이 먹자.','z 네? / y 네? / a 내기가 5분 만에 끝났네요',{duo:'z y',mood:.05}],['{y}는 어제 뭐 먹었는데?','y ... / z 왜 말이 없으시죠 / a 반전이다',{mood:.08}]],quiet:'a 판정이 없으므로 내기는 계속됩니다'},
    {at:'after mid',keep:'z y',alt:{2:'a 감량 내기 결과 나왔습니다 / b 누가 이겼어요 / a 둘 다 2kg 쪘습니다 / z 우정의 무게입니다 / y 맞습니다'},say:['a 감량 내기 최종 결과입니다 / a {z} 님 0.3kg 감량, {y} 님 0.3kg 감량 / z 무승부네요 / y 양말 벗고 다시 재죠 / D 조끼는 반반 나눠 빠세요']}],
    end:f=>f===2?['우정의 무게 2kg','둘 다 쪘습니다. 대신 단짝이 됐습니다.']:f===1?['항소 중','실격 판정에 불복해 조끼 15장과 함께 항소했습니다.']:['0.3kg 무승부','양말을 벗고 다시 재자는 요구는 받아들여지지 않았습니다.']},
  {id:'fridge',name:'냉장고가 생겼다',eps:[
    {at:'mid three',tease:'냉장고는 어디로 갈까요',say:['a 저 마트 경품에 당첨됐습니다 / b 뭔데요 / a 냉장고요 / d ?????? / a 근데 응모할 때 이름을 "할라피뇨FC"로 썼습니다 / S 구단 자산입니다']},
    {at:'mid three eve',tease:'잠긴 냉장고와 사라진 이온음료',say:['D 냉장고 배송 왔습니다. 어디에 둘까요 / a 저희 집이요 / D 구단 자산입니다 / b 컨테이너 문보다 큽니다 / D 감독님?'],pick:[['컨테이너에 넣어라. 문을 떼자.','K 내가 뗀다 / D 뗐습니다 / a 근데 문은 어디 갔어요 / K 붙이는 건 못 한다',{all:.05,fit:2}],['당첨된 {a}한테 주자.','a 감독님 ㅠㅠ / S 구단 자산이... / a 음료수는 제가 채워 오겠습니다',{who:{a:.3,S:-.05}}],['팔아서 운영비로 쓰자.','S 역시 감독님 / a 제 냉장고... / b 제 냉장고라고는 안 하셨잖아요',{money:18,who:{a:-.15}}],['구장 앞에 두고 나눔 냉장고 하자.','a 멋있는데요 / L 이거 기사 나갑니다 / S 전기료는요',{hype:7,money:-2}]],quiet:'D 일단 비 안 맞게 비닐 씌워 놨습니다'},
    {at:'after mid',alt:{1:'a 냉장고에 이온음료 채워 왔습니다. 스무 병입니다 / b 최고의 투자였네요 / S 장부에 "감동"으로 적겠습니다 ^👍18',2:'S 냉장고 판 돈으로 공이랑 조끼 새로 샀습니다 / D 새 조끼 냄새 맡아 보세요 / a 냄새가 안 나요 / b 어색하네요',3:'L 나눔 냉장고에 누가 김치를 넣고 갔습니다 / a 우리가 나눔받는 거예요? / b 맛있습니다 / d 벌써 드셨어요?'},say:['D 냉장고에 이온음료 열두 병 넣어 놨는데 세 병 남았습니다 / a 저는 두 병이요 / b 저는 한 병이요 / d 저는 냄새만 맡았습니다 / D 그럼 여섯 병은요? / * {hn}명이 읽었습니다.']}],
    end:f=>f===1?['이온음료 스무 병','양보했더니 매주 음료수가 옵니다.']:f===2?['냄새 없는 조끼','냉장고는 조끼 15장이 됐습니다.']:f===3?['김치가 들어왔다','나누려고 뒀는데 받기만 합니다. 이번 달은 총각김치입니다.']:['여섯 병의 행방','이온음료 여섯 병은 아직 못 찾았습니다. 범인은 이 방에 있습니다.']},
  {id:'debt',name:'돌고 도는 3만 원',eps:[
    {at:'mid after',tease:'3만 원의 끝에는 누가 있을까요',keep:'a b d',say:['a 작년에 제가 3만 원 빌려드린 분, 이제 말씀하셔도 됩니다 / b 저요. 죄송합니다. 근데 저도 {d} 님한테 3만 원 빌려드렸어요 / d 저는 회비 대신 내 드린 게 있는데 그게 누구였더라']},
    {at:'mid three eve',keep:'a b d',say:['d 기억났습니다. 제가 회비 대신 내 드린 분이 {a} 님이에요 / a 저요? / S 잠깐만요. 계산해 보겠습니다 / S 아무도 아무한테도 빚이 없습니다 ^gap / b 그럼 작년부터 미안했던 건요 / d 그건 못 돌려드립니다'],pick:[['그 3만 원으로 커피 마시자.','S 그 3만 원이 없다니까요 / a 감독님이 사시는 걸로 알겠습니다',{mood:.05}],['앞으로 돈 거래는 총무 통해서.','S 드디어 / a 무서운 시대가 열렸네',{trust:2,who:{S:.12}}],['미안했던 건 이자로 치자.','b 그럼 제가 제일 많이 냈네요 / a 받은 걸로 하겠습니다',{duo:'a b',mood:.04}],['나한테 빌린 사람은 없지?','* {hn}명이 읽었습니다. / a 날씨가 좋네요',{mood:.06}]],quiet:'S 이 안건은 종결 처리하겠습니다'}],
    end:f=>f===2?['미안함의 이자','돈은 원래 없었고, 남은 건 우정이었습니다.']:['0원 정산','세 사람이 1년 동안 서로 미안해했습니다. 빚은 없었습니다.']},
  {id:'spy',name:'상대 단톡방 잠입',eps:[
    {at:'three eve',tease:'상대는 알고 있었을까요',keep:'a',if:(c,f)=>!f.cup&&{},say:['a 저 지금 {nv} 단톡방에 잘못 초대된 것 같습니다 / b 나오세요 / d 잠깐만요. 뭐라고들 해요? / a 라인업 얘기하는데요 / b 나오시라니까요 / d 아니 잠깐만요'],pick:[['당장 나와라. 정정당당하게.','a 나왔습니다. "좋은 경기 합시다" 하고요 / b 멋있었다',{trust:2,mood:.05}],['라인업만 보고 나와.','a (흔들린 캡처) / b 하나도 안 보이는데요 / a 손이 떨려서요',{know:4,trust:-2}],['인사하고 있어 봐라.','a 안녕하세요 했더니 다들 반겨 주시네요 / b 그쪽 방이 더 따뜻한 거 아니에요?',{mood:.05,away:.05}],['우리 방 링크를 보내라.','a 그쪽 세 명이 들어왔습니다 / L 내보냈습니다 / a 한 분은 꽃 사진을 보내셨어요',{mood:.08}]],quiet:'a 지금 40분째 있습니다. 여기 재밌네요'},
    {at:'after mid',keep:'a',if:(c,f)=>f.res&&{},alt:{0:'a 상대 팀 주장한테 메시지 왔습니다. "그날 바로 나가셔서 놀랐습니다. 다음에 밥 한번 하시죠" / b 우리가 산대요? / a 그쪽이요 / d 정정당당 만세'},say:['a 상대 팀 방에서 아직 안 나온 거 이제 알았습니다 / b 뭐래요? / a "그동안 감사했습니다. 처음부터 알고 있었어요" / d 그럼 그 라인업은 / a 가짜였답니다 ^😂19']}],
    end:f=>f===0?['정정당당 만세','바로 나왔더니 상대 팀이 밥을 샀습니다.']:f===1?['가짜 라인업','상대는 처음부터 알고 있었습니다. 우리만 몰랐습니다.']:['명예 회원','상대 단톡방에서 명예 회원이 됐습니다. 아직 알림이 옵니다.']},
  {id:'cat',name:'구장 고양이 이름 짓기',only:c=>!c.league,eps:[
    {at:'mid after three',tease:'고양이는 이름을 마음에 들어 할까요',say:['L 구장 고양이 이름 투표하겠습니다 / a "국밥"이요 / b "주심"이요. 항상 보고만 있잖아요 / d "회비"요. 불러도 안 오니까요 / L 감독님이 정해 주세요'],pick:[['국밥이로 하자.','a 이모님 보고 계십니까 / L 확정입니다',{cat:'국밥이',mood:.04}],['주심이가 딱이다.','b 이제 우리도 심판이 있습니다 / L 확정입니다',{cat:'주심이',mood:.04}],['회비가 좋겠다.','S 찬성합니다. 매일 부르겠습니다 / a 회비야~ / S 이 방에서 제일 듣기 좋은 말입니다',{cat:'회비',mood:.04}],['3번 타자. 별명은 3번이.','a 야구인데요 / b 그래서 좋은데요 / L 확정입니다',{cat:'3번이',mood:.03}]],quiet:'L 답이 없으셔서 "감독님"으로 정하겠습니다. 줄여서 "감독이"요',miss:{cat:'감독이'}},
    {at:'mid three eve',tease:'옆 코트에서는 뭐라고 부를까요',say:['a 구장 왔는데 "{cat}!" 하고 불렀더니 / b 왔어요? / a 옆 코트 아저씨가 돌아보셨습니다 / d 고양이는요 / a 하품했습니다']},
    {at:'after mid three',say:['L 충격적인 소식입니다. 옆 코트 팀은 {cat}를 "단장님"이라고 부른답니다 / a 직급이 있었네 / b 저희는 그냥 이름 불렀는데요 / K 다음부터 인사해라 ^😂16']}],
    end:()=>['단장님이라 불린 고양이','우리는 이름으로, 옆 팀은 직함으로 부릅니다. 둘 다 안 옵니다.']}]

/* ---------- 감독의 말 ---------- */
// 공지. [버튼, 올라가는 글, 효과, 선수들 반응]
const NOTICES=[
  {k:'early',t:'30분 일찍 모이기',x:'내일은 30분 일찍 모입니다. 몸 풀고 시작합시다.',fx:{sharp:2,mood:-.02},on:'event train',say:['a 30분이요? / b 넵 / d 평소보다 30분이요, 원래보다 30분이요? / L 원래요 / d 아','a 확인 / b 확인 / d 저 원래 30분 늦으니까 딱 맞겠네요']},
  {k:'vest',t:'조끼 챙기기',x:'조끼는 각자 챙깁시다. 냄새나면 빨아 옵시다.',fx:{who:{D:.08}},on:'event train ready',say:['D 감사합니다 감독님 / a 제 조끼는 냄새 안 납니다 / b 옆에 있는 사람 말을 들어 봐야죠']},
  {k:'thanks',t:'고생했다고 말하기',x:'다들 고생 많았습니다. 푹 쉽시다.',fx:{all:.03},on:'result event',say:['a 감독님도요 / b 🙏 / d 저 벌써 쉬고 있었습니다','* {hn}명이 읽었습니다. ^gap / a 답장이 없는 건 다들 쉬고 있어서 그런 겁니다']},
  {k:'phone',t:'답장 좀 해 달라고 하기',x:'공지를 읽었으면 답장 하나씩만 부탁합니다.',fx:{},on:'event train ready result',say:['* {hn}명이 읽었습니다. ^gap / a 👍 / * 그 뒤로 아무도 답하지 않았습니다.','a 넵 / b 넵 / d 넵 / e 넵 / a 갑자기 군대 같네요']}]
const CHEERS_BACK={praise:['a 감독님... / b 저도 고맙습니다 / d 이 분위기 뭐죠. 좋은데요','a 👍 / b 저 방금 캡처했습니다. 힘들 때 보려고요'],scold:['a ... / b 넵 / d 정신 차리겠습니다','* {hn}명이 읽었습니다. ^gap / a 다들 말이 없네요 / K 뛰러 간다'],goal:['a 가 봅시다 / b 목표 확인했습니다 / d 프로필 문구로 바꿨습니다']}
/* 개인톡. How each kind of man writes back. */
const DM_BACK={
  cheer:{frank:['네. 군더더기 없어서 좋네요','알겠습니다. 뛰겠습니다'],listen:['말씀해 주셔서 감사해요. 사실 좀 처져 있었습니다','들어 주셔서 감사합니다'],joke:['감독님 이모티콘 쓰실 줄 아셨어요?','ㅋㅋㅋ 힘나네요. 왜죠'],praise:['저 이거 캡처해도 되나요','한 번만 더 말해 주시면 안 돼요?'],meal:['감사합니다. 근데 밥은 언제...','힘났습니다. 배는 고픕니다']},
  promise:{frank:['네. 지켜보겠습니다','말씀하신 겁니다'],listen:['정말요? 준비하겠습니다','기다린 보람이 있네요'],joke:['유니폼 입고 자겠습니다','저 지금 거실에서 뛰고 있습니다'],praise:['역시 저를 알아보시는군요','후회 안 하실 겁니다'],meal:['그날 아침은 든든하게 먹겠습니다','도시락 싸 갈게요']}}
const INTRO=['* 이동현 님이 {me} 님을 초대했습니다. / L 새 감독님 오셨습니다. 다들 인사해 주세요 / a 안녕하세요!! / b 반갑습니다 감독님 / d 👋 / K 하체부터 시작하시죠 / e 감독님 이 방 알림은 끄시는 걸 추천드립니다 / L 끄시면 안 됩니다']
