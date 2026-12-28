/* 용병. People from round the neighbourhood who play far too well for their day jobs. They are invented; the names are puns.
   Rules and words only, no page code. Money is in units of 10,000 won. */
// How the first message can sound. Everyone has two that work on him and one that ends the conversation.
const APPROACH={
  money:['돈 얘기부터','일당은 섭섭하지 않게 챙겨 드립니다.',['오, 얼마요?','일당도 있어요?']],
  meal:['밥으로','끝나고 밥은 저희가 삽니다. 고기도 됩니다.',['뭐 먹는데요?','밥은 집에서 먹는데… 메뉴는요?']],
  praise:['칭찬으로','동네에서 제일 잘하신다고 들었습니다.',['누가요?','에이, 옛날 얘기죠.']],
  dare:['자극하기','이번 상대가 좀 셉니다. 부담되시면 괜찮고요.',['부담이요?','얼마나 센데요?']],
  honest:['솔직하게','솔직히 뛸 사람이 모자랍니다. 한 번만 도와주세요.',['많이 급하신가 보네요.','몇 명이나 빠졌는데요?']],
  joke:['농담으로','공 하나 차실래요? 공값은 저희가 냅니다.',['공값이 얼마나 한다고요.','ㅋ']],
  brief:['짧게','{when}. 되시나요?',['누구시죠?','아, 풋살이요?']]}
// at: the 21 abilities in the order of ABILITY_KEYS. work: [day, from, to, what, when it applies]. ask: his question and three answers [text, how it lands, his reply, what was promised].
const MERCS=[
  {id:'nal',name:'호날동',photo:'merc-nal.jpg?v=3',num:77,pos:'공격',tier:3,fee:9,job:'배달 라이더',ride:'오토바이로 12분',line:'콜 하나 끝낼 때마다 윗몸일으키기 서른 개',
   at:[20,18,20,14,16,16,7,7,18,14,12,16,10,18,18,16,18,16,14,16,20],habits:['shoot','power'],love:['money','praise'],hate:'joke',clue:'일당은 받아야 뛴답니다. 웃기려고 하면 바로 끊는답니다.',trait:['콜 잡는 남자','비가 오면 배달 콜이 몰려서 잘 안 옵니다.'],flake:.08,
   work:[['일',11,14,'점심 콜'],['*',17,21,'저녁 콜'],['*',8,22,'우천 배달 폭주','rain']],
   say:{money:'좋습니다. 저는 프로라서 일당은 받습니다. 배달도 프로고요.',praise:'들으셨구나. 맞습니다.',joke:'저는 공 가지고 농담 안 합니다.'},
   ask:['저 풀타임 맞죠? 벤치에 앉으면 다리가 식어서요.',[['끝까지 뛰시면 됩니다.',.2,'그럼 됐습니다. 물은 제가 챙겨 갑니다. 탄산은 치워 주세요.','start'],['컨디션 보고 정하겠습니다.',-.08,'제 컨디션은 항상 최고입니다만.'],['교체는 본인이 정하세요.',.1,'좋습니다. 안 나옵니다.','start']]],
   yes:'가겠습니다. 헬멧 벗고 바로 뜁니다.',no:'죄송합니다. 지금 콜이 세 개 겹쳤습니다.',ghost:'(배달 중 상태로 바뀜)',flakeSay:'죄송합니다. 가는 길에 콜이 떴는데 거리가 너무 좋았습니다.',win:'당연한 결과입니다. 다음에도 부르세요. 풀타임으로요.',loss:'저는 넣을 만큼 넣었습니다. 다음엔 더 넣겠습니다.',
   look:{skin:'#e6b58e',hair:'#1f1a18',cut:'short',gear:'helmet',tint:'#23b7a4',mouth:'flat',shirt:'#22343a',trim:'#23b7a4'}},
  {id:'mash',name:'이매시',photo:'merc-mash.jpg?v=4',num:30,pos:'공격',tier:3,fee:9,job:'감자탕집 사장',ride:'걸어서 9분',line:'말은 없는데 공이 발에서 안 떨어짐',
   at:[18,17,13,19,19,19,5,4,16,19,11,19,13,18,18,12,16,18,19,9,7],habits:['dribble','through','place'],love:['brief','meal'],hate:'praise',clue:'말이 길면 읽지 않는답니다. 칭찬하면 도망간답니다.',trait:['단답형','답장이 세 글자를 넘으면 기분이 좋은 겁니다.'],flake:.03,
   work:[['일',11,15,'점심 장사'],['수',17,22,'저녁 장사']],
   say:{brief:'ㅇㅇ 됨',meal:'감자탕이면 감',praise:'…끊을게요'},
   ask:['저 왼쪽?',[['왼쪽이든 오른쪽이든 편한 데요.',.2,'ㅇㅋ'],['설명드리자면 저희 전술이 말이죠, 일단 전방에서…',-.18,'네…'],['오른쪽에서 안으로요.',.16,'굿']]],
   yes:'감',no:'장사함',ghost:'(1이 사라짐. 답 없음)',flakeSay:'단체 손님 40명. 미안',win:'재밌었음',loss:'다음엔 이김',
   look:{skin:'#efc6a0',hair:'#2a211c',cut:'messy',gear:'towel',tint:'#b8452f',mouth:'flat',shirt:'#e9e2d3',apron:'#8d2f22'}},
  {id:'son',name:'손흥만',photo:'merc-son.jpg?v=2',num:70,pos:'공격',tier:3,fee:8,job:'손세차장 사장',ride:'차로 15분',line:'인사를 먼저 하고, 양발로 찹니다',
   at:[19,19,17,15,17,17,9,8,18,15,11,15,18,17,17,17,19,18,15,11,9],habits:['run','shoot'],love:['honest','joke'],hate:'money',clue:'돈 얘기를 먼저 꺼내면 서운해한답니다. 웃음이 많답니다.',trait:['웃는 얼굴','오면 다들 따라 웃습니다. 팀 분위기가 좋아집니다.'],flake:.02,lift:.14,
   work:[['*',9,17,'세차 예약','dry'],['*',9,12,'매장 정리','wet']],
   say:{honest:'아이고, 많이 힘드시겠어요. 제가 뭐라도 도와드려야죠!',joke:'ㅋㅋㅋㅋ 공값 내주시면 가야죠!',money:'돈 얘기부터 하시면 제가 서운합니다ㅎㅎ'},
   ask:['혹시 끝나고 다 같이 사진 찍어도 될까요?',[['당연하죠. 가운데 서세요.',.18,'감사합니다! 셔츠 다려 갈게요!'],['저희가 다섯 명은 눈을 감습니다.',.2,'ㅋㅋㅋ 그럼 여섯 장 찍죠!'],['바로 해산합니다.',-.14,'아… 네, 바쁘시니까요.']]],
   yes:'네! 꼭 가겠습니다! 불러 주셔서 감사합니다!',no:'정말 죄송해요. 세차 예약을 미룰 수가 없어요. 다음엔 꼭이요!',ghost:'(이모티콘만 하나 옴. 거절 같다)',flakeSay:'죄송합니다! 손님 차에서 물이 새서요… 다음에 두 번 뛰겠습니다!',win:'너무 행복했습니다! 다음에도 불러 주세요!',loss:'제가 더 잘했어야 했는데요. 다음엔 꼭 이기겠습니다.',
   look:{skin:'#f0c9a6',hair:'#1b1614',cut:'part',gear:'none',tint:'#4a93d6',mouth:'grin',shirt:'#e9f1f7',apron:'#2f74b5',suds:1}},
  {id:'bak',name:'임박해',photo:'merc-bak.jpg?v=2',num:29,pos:'공격',tier:3,fee:8,job:'마트 마감 할인 담당',ride:'뛰어서 6분',line:'반값 스티커를 들고 뛰면 아무도 못 잡음',
   at:[18,16,17,14,17,19,7,7,18,14,10,14,11,16,18,16,20,20,18,13,11],habits:['run','dribble'],love:['dare','brief'],hate:'honest',clue:'급한 사람 좋아하고, 급한 사정은 싫어한답니다. 승부욕이 있답니다.',trait:['마감 본능','경기가 저녁이면 마트 마감과 겹칩니다.'],flake:.06,
   work:[['*',18,22,'마감 할인'],['일',13,15,'시식 코너']],
   say:{dare:'센 팀이요? 좋네요. 몇 분 만에 끝내면 됩니까?',brief:'됩니다. 끊죠. 바빠서요.',honest:'저까지 급해지게 하지 마세요. 저는 원래 급합니다.'},
   ask:['저 뒤에서부터 뛰어도 됩니까? 앞이 좁으면 답답해서요.',[['운동장 다 쓰세요.',.2,'진작 그렇게 말씀하시지.'],['여기는 풋살장입니다.',-.05,'아. 그럼 두 걸음이면 끝이네요.'],['뛰기 전에 몸부터 푸세요.',-.12,'저는 풀려 있는 상태로 삽니다.']]],
   yes:'3분 뒤 출발합니다. 아니, 지금 했습니다.',no:'안 됩니다. 지금 고등어가 반값입니다.',ghost:'(통화 중 상태가 40분째)',flakeSay:'정육 코너가 갑자기 1+1을 걸었습니다. 저도 어쩔 수가 없었습니다.',win:'생각보다 오래 걸렸네요. 또 부르세요.',loss:'시간이 모자랐습니다. 10분만 더 있었어도.',
   look:{skin:'#e2ae86',hair:'#1a1614',cut:'buzz',gear:'visor',tint:'#e8a92f',mouth:'smile',shirt:'#d8402f',apron:'#f6d44a'}},
  {id:'won',name:'호나운진',photo:'merc-won.jpg?v=2',num:49,pos:'미드',tier:3,fee:8,job:'레크리에이션 강사',ride:'지하철로 25분',line:'웃으면서 제치는데 당하는 쪽도 웃게 됨',
   at:[17,18,16,20,20,20,4,4,16,20,7,16,13,13,20,13,17,20,20,11,7],habits:['dribble','wide'],love:['joke','meal'],hate:'dare',clue:'심각한 사람 옆에는 안 앉는답니다. 노는 자리는 안 빠진답니다.',trait:['분위기 메이커','오는 순간 팀 사기가 크게 오릅니다.'],flake:.09,lift:.26,
   work:[['일',10,13,'체육대회 진행'],['수',9,12,'어르신 교실']],
   say:{joke:'하하하하! 공값 대신 웃음값 받을게요!',meal:'고기요? 노래방은요? 마이크 제가 가져갈게요!',dare:'에이, 무섭게 왜 그러세요. 저는 재밌으려고 차요.'},
   ask:['경기 전에 박수 게임 한 번 해도 되죠?',[['전원 참가시키겠습니다.',.22,'최고다! 상대 팀도 같이요!'],['딱 한 번만요.',.1,'한 번이 세 번이죠!'],['저희는 진지한 팀입니다.',-.2,'어우, 벌써 어깨가 굳네요.']]],
   yes:'갑니다갑니다! 짝짝짝 준비해 두세요!',no:'아이고, 그날 회갑 잔치 사회를 봐야 해서요!',ghost:'(춤추는 이모티콘 하나. 읽고 답 없음)',flakeSay:'회갑 잔치가 2부로 넘어갔어요! 앙코르가 끝이 없네요!',win:'다 같이 만세 삼창! 다음에도 놀아요!',loss:'졌어도 웃었으면 이긴 거예요! 아니, 진 거긴 한데!',
   look:{skin:'#ecc19b',hair:'#3a2c24',cut:'curly',gear:'party',tint:'#d964a4',mouth:'grin',shirt:'#5a50c8',trim:'#ffd24a'}},
  {id:'dan',name:'계지단',photo:'merc-dan.jpg?v=2',num:55,pos:'미드',tier:3,fee:8,job:'김밥집 계란지단 담당',ride:'걸어서 14분',line:'지단도 패스도 두께가 일정함',
   at:[15,17,15,19,20,18,9,9,15,19,15,19,15,17,19,13,13,13,17,16,16],habits:['touch','through'],love:['brief','honest'],hate:'dare',clue:'도발에는 절대 안 넘어간답니다. 넘어가면 큰일 난답니다.',trait:['새벽형 인간','새벽에 지단을 부쳐서 오전 경기는 빠듯합니다.'],flake:.03,
   work:[['*',5,10,'새벽 지단 작업'],['수',11,14,'점심 포장']],
   say:{brief:'네. 됩니다.',honest:'빈자리는 채워야죠. 김밥도 하나 빠지면 터집니다.',dare:'그런 말씀은 안 하시는 게 좋습니다.'},
   ask:['공은 땅으로 다니는 겁니까, 하늘로 다니는 겁니까?',[['땅으로 다닙니다.',.2,'좋습니다. 저와 맞겠습니다.'],['가끔 하늘로도 갑니다.',.02,'가끔은 괜찮습니다.'],['공이 가고 싶은 데로 갑니다.',-.14,'…생각해 보겠습니다.']]],
   yes:'가겠습니다. 김밥 열 줄 싸 가겠습니다.',no:'그 시간에는 불 앞에 있습니다.',ghost:'(프로필 문구가 "불 조절 중"으로 바뀜)',flakeSay:'지단이 찢어졌습니다. 다시 부쳐야 합니다. 면목 없습니다.',win:'좋은 두께의 경기였습니다.',loss:'간이 덜 됐습니다. 다음에 맞추겠습니다.',
   look:{skin:'#e9bd96',hair:'#4a423c',cut:'short',gear:'chef',tint:'#e6b53c',mouth:'flat',shirt:'#f7f5ef',trim:'#d9d4c6'}},
  {id:'hol',name:'홀안도',photo:'merc-hol.jpg?v=2',num:36,pos:'공격',tier:2,fee:7,job:'고깃집 홀 담당',ride:'자전거로 11분',line:'쟁반 여섯 개를 들고 헤딩도 함',
   at:[20,17,20,9,13,11,5,5,20,6,12,15,13,20,19,18,20,19,9,20,20],habits:['box','power'],love:['meal','dare'],hate:'brief',clue:'짧은 메시지는 주문인 줄 안답니다. 밥 얘기에 눈이 커진답니다.',trait:['대식가','뒤풀이가 있어야 다음에도 옵니다.'],flake:.05,
   work:[['*',17,23,'저녁 홀'],['일',11,14,'점심 홀']],
   say:{meal:'몇 인분까지 됩니까? 아, 저 혼자요.',dare:'센 사람 좋습니다. 부딪히면 재밌습니다.',brief:'네? 주문이신가요?'},
   ask:['공은 앞으로 주실 거죠? 저는 가지러 안 갑니다.',[['골대 앞으로 배달하겠습니다.',.2,'그럼 제가 받아서 넣겠습니다. 간단하네요.'],['내려와서 받아 주시면 좋죠.',-.14,'내려가면 배고픕니다.'],['주는 대로 받으세요.',-.02,'그건 직원 식사 때 듣는 말인데요.']]],
   yes:'갑니다. 밥 먹고 갑니다. 끝나고 또 먹습니다.',no:'예약이 여덟 팀입니다. 불판을 못 떠납니다.',ghost:'(사진 한 장: 고기 굽는 중)',flakeSay:'단체 손님이 냉면을 스무 그릇 시켰습니다. 못 갑니다.',win:'배고픕니다. 좋은 뜻입니다.',loss:'배고픕니다. 나쁜 뜻입니다.',
   look:{skin:'#eec4a0',hair:'#201a17',cut:'part',gear:'headset',tint:'#7c4a34',mouth:'smile',shirt:'#23211f',apron:'#6e2c22'}},
  {id:'deok',name:'김덕배',photo:'merc-deok.jpg?v=2',num:71,pos:'미드',tier:2,fee:7,job:'도배 기사',ride:'트럭으로 18분',line:'벽지도 크로스도 한 번에 붙음',
   at:[15,19,18,20,17,14,9,9,15,20,12,19,14,17,17,16,12,12,11,15,12],habits:['wide','through','long'],love:['brief','money'],hate:'praise',clue:'띄워 주면 정색한답니다. 할 말만 하면 온답니다.',trait:['무뚝뚝','표정으로는 알 수 없지만 좋아하는 중입니다.'],flake:.02,
   work:[['수',8,18,'아파트 시공']],
   say:{brief:'됨. 주소.',money:'일당이면 가야지. 도배도 일당인데.',praise:'됐고. 용건.'},
   ask:['현장이 좁나? 넓나?',[['풋살장이라 좁습니다.',.12,'그럼 풀칠 없이 바로 붙이면 되겠네.'],['와서 재 보시죠.',.18,'줄자 챙겨 간다.'],['형님 실력이면 어디든요!',-.12,'그런 말 안 해도 간다.']]],
   yes:'간다. 풀은 두고 간다.',no:'천장 붙이는 중이다. 손 못 뗀다.',ghost:'(벽 사진만 한 장 옴)',flakeSay:'장판이 울었다. 다시 깔아야 한다. 미안하다.',win:'잘 붙었다.',loss:'들떴다. 다음에 다시 붙이자.',
   look:{skin:'#edc29e',hair:'#2b221d',cut:'short',gear:'paper',tint:'#8fa7b5',mouth:'flat',shirt:'#7d97a8',apron:'#e7dfcf'}},
  {id:'ban',name:'반다익',photo:'merc-ban.jpg?v=2',num:34,pos:'수비',tier:2,fee:7,job:'벽돌 쌓는 조적공',ride:'차로 20분',line:'서 있기만 해도 벽',
   at:[9,10,13,13,13,9,17,19,9,12,19,17,16,18,17,13,14,13,10,19,19],habits:['simple'],love:['praise','meal'],hate:'dare',clue:'벽 앞에서 큰소리치면 메아리만 온답니다. 일 잘한다는 말에 약하답니다.',trait:['걸어 다니는 벽','급하게 뛰는 걸 본 사람이 없습니다.'],flake:.02,
   work:[['수',7,17,'담장 공사']],
   say:{praise:'벽은 쌓는 사람이 잘 쌓아야죠. 감사합니다.',meal:'미디엄으로 부탁드립니다. 이름은 이래도요.',dare:'벽한테 그런 말 해 봐야 메아리만 옵니다.'},
   ask:['제 옆에 서는 분은 말을 많이 합니까?',[['쉬지 않고 떠듭니다.',.12,'좋습니다. 저는 듣는 쪽입니다.'],['필요한 말만 합니다.',.18,'오, 벽 두 개네요.'],['아무도 안 섭니다.',-.08,'혼자 쌓는 건 두 배 받습니다.']]],
   yes:'가겠습니다. 장갑은 두고 가겠습니다.',no:'시멘트가 굳는 중입니다. 못 떠납니다.',ghost:'(읽음 표시만 벽처럼 서 있다)',flakeSay:'비 소식에 담장을 덮으러 왔습니다. 죄송합니다.',win:'뚫린 데 없이 마감됐습니다.',loss:'한 장이 비었습니다. 제 탓입니다.',
   look:{skin:'#d9a57d',hair:'#1c1715',cut:'short',gear:'hard',tint:'#b8643c',mouth:'smile',shirt:'#a94f2d',trim:'#f3c33c',hat:'#f3c33c'}},
  {id:'ming',name:'김밍재',photo:'merc-ming.jpg?v=2',num:33,pos:'수비',tier:2,fee:7,job:'철거업체 대표',ride:'덤프트럭으로 22분',line:'상대 공격을 만들기 전에 철거함',
   at:[8,9,13,13,12,11,19,18,10,11,18,15,13,15,16,17,18,16,12,18,17],habits:['rough'],love:['dare','meal'],hate:'joke',clue:'센 상대라고 하면 장갑부터 낀답니다. 농담은 설명해 줘야 한답니다.',trait:['선 철거 후 보고','일단 달려들고 봅니다. 가끔 혼자 앞에 나가 있습니다.'],flake:.04,
   work:[['수',7,16,'철거 현장'],['일',7,9,'새벽 견적']],
   say:{dare:'센 팀이요? 어디부터 부수면 됩니까?',meal:'국밥 세 그릇이면 오전, 다섯 그릇이면 풀타임입니다.',joke:'웃긴 겁니까? 웃을 준비를 하겠습니다.'},
   ask:['앞으로 튀어 나가도 됩니까? 가만히 서 있으면 병이 납니다.',[['다 부수고 오세요.',.2,'시원시원하시네. 갑니다.'],['뒤는 저희가 막겠습니다.',.16,'그럼 저는 앞을 막겠습니다. 아니, 부수겠습니다.'],['자리만 지켜 주세요.',-.18,'철거하는 사람한테 자리를 지키라뇨.']]],
   yes:'가겠습니다. 안전모 쓰고 갑니다.',no:'건물 하나가 아직 안 무너졌습니다. 못 갑니다.',ghost:'(공사장 소음이 녹음된 음성 메시지 3초)',flakeSay:'건물이 생각보다 튼튼합니다. 오늘은 여기 있어야겠습니다.',win:'깔끔하게 철거됐습니다.',loss:'덜 부쉈습니다. 다음에 마저 하겠습니다.',
   look:{skin:'#e0ad84',hair:'#1a1614',cut:'buzz',gear:'hard',tint:'#5b6670',mouth:'flat',shirt:'#e2762b',trim:'#f1ede2',hat:'#f1ede2'}},
  {id:'song',name:'박지송',photo:'merc-song.jpg?v=2',num:31,pos:'미드',tier:2,fee:5,job:'우체국 집배원',ride:'우체국 오토바이로 10분',line:'하루 3만 보. 경기 날은 쉬는 날',
   at:[12,11,12,15,15,13,17,17,18,15,17,17,20,18,18,20,17,17,15,12,10],habits:['run','simple'],love:['honest','praise'],hate:'money',clue:'돈 얘기를 하면 봉투를 돌려준답니다. 사정을 말하면 온답니다.',trait:['지치지 않음','후반에도 전반처럼 뜁니다.'],flake:.01,
   work:[['수',8,18,'우편 배달']],
   say:{honest:'필요한 곳에 가는 게 제 일입니다.',praise:'아닙니다. 저는 그냥 많이 뛸 뿐입니다.',money:'돈 때문에 뛰는 건 아닙니다. 등기도 정성으로 보냅니다.'},
   ask:['제가 뭘 하면 팀에 도움이 되겠습니까?',[['많이 뛰어 주세요.',.18,'그건 자신 있습니다.'],['상대 에이스를 맡아 주세요.',.2,'주소지까지 따라가겠습니다.'],['골을 넣어 주세요.',-.02,'필요하면 그것도 배달하겠습니다.']]],
   yes:'가겠습니다. 한 바퀴 돌고 바로 가겠습니다.',no:'배달할 편지가 남았습니다. 죄송합니다.',ghost:'(부재중 안내 스티커 사진이 옴)',flakeSay:'등기 한 통이 주인을 못 찾았습니다. 찾아 드리고 가면 늦을 것 같습니다.',win:'다 같이 뛴 덕분입니다.',loss:'제가 한 걸음 모자랐습니다.',
   look:{skin:'#e7b78f',hair:'#221b17',cut:'short',gear:'post',tint:'#cc4436',mouth:'smile',shirt:'#c23a2e',trim:'#f1d48a'}},
  {id:'com',name:'배컴',photo:'merc-com.jpg?v=2',num:32,pos:'미드',tier:2,fee:6,job:'컴퓨터 수리점 사장',ride:'차로 16분',line:'오른발 각도까지 최적화',
   at:[14,20,18,20,17,11,11,11,13,19,14,17,16,17,19,18,13,11,11,13,13],habits:['long','wide'],love:['praise','money'],hate:'honest',clue:'정밀하다는 말을 제일 좋아한답니다. 급하다고 하면 껐다 켜 보라고 한답니다.',trait:['오른발 장인','멀리서 차면 휘어서 들어갑니다.'],flake:.03,
   work:[['수',10,20,'매장 영업'],['일',13,17,'출장 수리']],
   say:{praise:'제가 좀 정밀하긴 합니다. 윈도우도, 프리킥도요.',money:'출장비 별도입니다. 견적서 보내 드릴게요.',honest:'급한 고객님이 제일 무섭습니다. 껐다 켜 보셨어요?'},
   ask:['프리킥은 제가 차도 되겠습니까?',[['전부 맡기겠습니다.',.22,'좋습니다. 바람만 확인하고 가겠습니다.'],['가위바위보로 정합니다.',-.1,'확률에 맡기는 건 제 방식이 아닙니다.'],['반반 어떠세요?',.04,'듀얼 코어군요. 좋습니다.']]],
   yes:'일정에 추가했습니다. 백업도 했습니다.',no:'고객님 컴퓨터가 파란 화면입니다. 못 갑니다.',ghost:'(자동 응답: 지금은 영업시간이 아닙니다)',flakeSay:'업데이트가 87%에서 멈췄습니다. 자리를 못 비웁니다.',win:'정상 작동했습니다.',loss:'오류가 있었습니다. 다음 버전에서 고치겠습니다.',
   look:{skin:'#f0caa8',hair:'#2c231e',cut:'part',gear:'none',tint:'#4e6fd0',mouth:'smile',shirt:'#e8ebf2',glasses:1,trim:'#4e6fd0'}},
  {id:'ssal',name:'모쌀라',photo:'merc-ssal.jpg?v=2',num:66,pos:'공격',tier:2,fee:7,job:'쌀국수집 사장',ride:'스쿠터로 13분',line:'면 삶는 40초 안에 왕복 역습 가능',
   at:[18,14,15,14,15,17,8,8,17,14,10,14,14,15,15,17,19,18,17,14,9],habits:['run','place'],love:['honest','meal'],hate:'dare',clue:'사정이 어려우면 국물부터 떠 준답니다. 시비조로 말하면 고수를 산처럼 올린답니다.',trait:['육수 장인','이웃 일이라면 육수 불을 줄이고라도 옵니다.'],flake:.03,
   work:[['수',17,21,'저녁 장사'],['일',5,9,'육수 끓이기']],
   say:{honest:'이웃이 어렵다는데 가야죠. 국물도 나눠 먹어야 맛있습니다.',meal:'밥이요? 쌀국수도 밥입니다. 제가 가져갈게요.',dare:'겁은 없는데 그런 말투는 별로네요. 고수 많이 드릴까요?'},
   ask:['중요한 질문입니다. 고수 넣으세요, 빼세요?',[['듬뿍 넣어 주세요.',.18,'믿을 만한 팀이네요.'],['반반 됩니까?',.1,'고수를 반만요? 재밌는 분이네.'],['비누 맛 나서 뺍니다.',-.12,'…알겠습니다. 따로 담아 드릴게요. 마음도 따로요.']]],
   yes:'갈게요. 육수 불만 끄고 바로 갑니다.',no:'지금 육수가 열두 시간째입니다. 못 떠나요.',ghost:'(김이 모락모락 나는 쌀국수 사진이 옴)',flakeSay:'단체 손님이 면 사리를 서른 개 추가했어요. 죄송합니다.',win:'국물까지 싹 비운 기분이네요!',loss:'면이 좀 불었습니다. 다음엔 제때 건지겠습니다.',
   look:{skin:'#e4b38b',hair:'#1d1815',cut:'short',gear:'towel',tint:'#6aa06f',mouth:'smile',shirt:'#f2ecdc',apron:'#4e8a57',stache:1}},
  {id:'cha',name:'차범군',photo:'merc-cha.jpg?v=2',num:61,pos:'공격',tier:2,fee:6,job:'카센터 사장',ride:'견인차로 14분',line:'시동이 한 번에 걸리는 타입',
   at:[17,17,20,12,14,16,8,7,17,11,11,15,16,18,17,18,18,17,11,18,17],habits:['power','run'],love:['dare','honest'],hate:'brief',clue:'인사 없는 메시지는 안 받는답니다. 승부 얘기엔 시동이 걸린답니다.',trait:['붐','한번 속도가 붙으면 브레이크가 안 듣습니다.'],flake:.04,
   work:[['수',9,19,'정비 예약'],['*',8,12,'배터리 방전 출동','cold']],
   say:{dare:'센 팀? 허허, 엔진 소리부터 들려줘야겠구먼.',honest:'사람이 없으면 차가 안 굴러가지. 내가 가야겠네.',brief:'요즘 사람들은 말이 짧아. 인사부터 해야지.'},
   ask:['내가 좀 거칠게 달리는데 괜찮겠나?',[['마음껏 달리세요.',.2,'좋아. 밟아 보자고.'],['안전 운전 부탁드립니다.',.06,'허허, 안전벨트는 매고 뛰지.'],['저희 구장은 시속 30입니다.',-.08,'그럼 나는 걸어 다니라는 건가.']]],
   yes:'가겠네. 기름은 만땅이야.',no:'리프트에 차가 세 대 떠 있어. 못 내려가.',ghost:'(엔진 소리 동영상이 하나 옴)',flakeSay:'터널에서 차가 퍼졌다네. 견인하러 가야 해. 미안허이.',win:'붐! 좋은 주행이었어.',loss:'엔진이 덜 데워졌어. 다음엔 예열하고 오겠네.',
   look:{skin:'#dba982',hair:'#7d7670',cut:'part',gear:'cap',tint:'#3b6db3',mouth:'grin',shirt:'#2c4f86',trim:'#e6e9ee',hat:'#2c4f86'}},
  {id:'mod',name:'모두리',photo:'merc-mod.jpg?v=2',num:44,pos:'미드',tier:1,fee:5,job:'모범택시 기사',ride:'택시로 8분',line:'골목도 패스 길도 다 외움',
   at:[11,16,13,18,18,15,11,10,13,19,13,19,17,18,17,15,11,11,15,9,7],habits:['through','drop'],love:['honest','meal'],hate:'joke',clue:'손님이 솔직하면 미터기를 끈답니다. 농담하는 손님은 내려 준답니다.',trait:['베테랑','나이는 비밀이고 시야는 비밀이 아닙니다.'],flake:.02,
   work:[['*',22,24,'심야 운행'],['일',7,9,'공항 손님']],
   say:{honest:'솔직해서 좋네요. 목적지까지 모시겠습니다.',meal:'기사식당이면 제가 압니다. 제육이 두껍습니다.',joke:'손님, 농담은 내리고 하시죠.'},
   ask:['지름길로 갈까요, 안전한 길로 갈까요?',[['지름길로 부탁드립니다.',.16,'꽉 잡으세요. 한 번에 찌르겠습니다.'],['기사님 믿고 가겠습니다.',.2,'그 말이 제일 좋습니다.'],['내비 켜 주세요.',-.16,'저는 내비보다 오래됐습니다.']]],
   yes:'빈 차 등 끄고 가겠습니다.',no:'장거리 손님입니다. 부산이요. 죄송합니다.',ghost:'(예약 등이 켜져 있다)',flakeSay:'공항 손님이 여권을 두고 왔답니다. 유턴 중입니다.',win:'무사히 도착했습니다. 요금은 받았고요.',loss:'길이 좀 막혔습니다. 다음엔 돌아가지 않겠습니다.',
   look:{skin:'#e8bd98',hair:'#8d857c',cut:'short',gear:'taxi',tint:'#3a4048',mouth:'flat',shirt:'#f4f3ee',tie:'#23262b',hat:'#23262b',glasses:1}},
  {id:'ma',name:'내일마',photo:'merc-ma.jpg?v=2',num:80,pos:'공격',tier:1,fee:6,job:'미용실 원장',ride:'킥보드로 15분',line:'오늘 할 일도 내일, 내일 할 일도 내일마',
   at:[16,15,13,17,19,20,4,4,15,17,6,12,9,9,13,12,17,18,20,7,7],habits:['dribble'],love:['joke','praise'],hate:'brief',clue:'웃기거나 띄워 주면 온답니다. 짧게 말하면 예약 손님인 줄 안답니다.',trait:['내일의 사나이','약속을 해도 가끔 내일 옵니다.'],flake:.2,
   work:[['일',12,19,'주말 예약'],['수',11,14,'펌 손님']],
   say:{joke:'ㅋㅋㅋ 원장님 웃겼다. 앞머리 서비스 드려요.',praise:'머리도 발재간도 제가 이 동네 원톱이죠.',brief:'어머, 예약은 네이비 바지 입은 분께… 아, 풋살이요?'},
   ask:['경기 사진 찍어 주는 분 있죠? 각도가 중요해서요.',[['왼쪽 얼굴로 찍겠습니다.',.22,'뭘 좀 아시네. 드라이하고 갈게요.'],['이동현 운영진이 찍습니다.',.12,'그분 머리 제가 한번 봐야겠어요.'],['경기에 집중하시죠.',-.14,'집중하면 앞머리가 갈라져요.']]],
   yes:'갈게요! 내일 봬요! 내일 맞죠?',no:'그날은 안 되고 그다음 날은 돼요. 아, 경기가 끝났겠네요.',ghost:'(머리 자르는 중이라는 셀카가 옴)',flakeSay:'어머, 내일이 오늘이었어요? 저는 내일인 줄 알고요!',win:'제 머리 봤어요? 끝까지 안 무너졌어요!',loss:'졌지만 머리는 이겼어요.',
   look:{skin:'#f2ceaf',hair:'#c98bb4',cut:'perm',gear:'none',tint:'#b06fc4',mouth:'grin',shirt:'#2a2430',trim:'#c98bb4'}}]
const mercOf=id=>MERCS.find(m=>m.id===id),mercNamed=n=>MERCS.find(m=>m.name===n),TIERS3=['','동네 고수','고수','전설']
// As a player on the pitch. Numbers below nought keep him apart from the members.
const mercPlayer=m=>{const at=Object.fromEntries(ABILITY_KEYS.map((k,i)=>[k,m.at[i]]));return {id:-200-MERCS.indexOf(m),merc:m.id,name:m.name,no:m.num,pos:m.pos,at,raw:at,n:1,tier:0,ca:Math.round(abilityOf(m.pos,at)),role:m.job,roles:[],f:at.fin,p:Math.round(.6*at.pas+.4*at.vis),engine:engineOf(at),likes:likesOf(m.habits),habits:m.habits,energy:100}}
const mercCA=m=>m.ca??=mercPlayer(m).ca

/* ---------- who is about, and what his day looks like ---------- */
const mercDay=c=>c.id+c.season+'-'+c.round+dayTag(c)
const recOf=(c,id)=>(c.mercs??={})[id]??={bond:0,met:0,g:0,w:0,love:[],hate:0}
const bondWord=v=>v>=75?'형 동생':v>=50?'단골 용병':v>=25?'아는 사이':v>0?'얼굴 아는 사이':v<0?'서먹함':'처음'
// Five numbers in the book on any one night. People who enjoyed it last time are easier to find, legends are not.
function marketOf(c){
  const r=seeded(mercDay(c)+'market'),need=leaksOf(c).map(x=>x.pos),out=bookedOut(c).map(x=>x.id)
  return MERCS.filter(m=>!out.includes(m.id)).map(m=>({m,v:r()*[0,1.15,1,.72][m.tier]+(c.mercs?.[m.id]?.bond||0)*.006+(need.includes(m.pos)?.22:0)+(m.tier>2?c.league*.08:0)+(wantedBy(c,m.id)||lostTo(c,m.id)?9:0)})).sort((a,b)=>b.v-a.v).slice(0,5).map(x=>x.m)
}
// His working day against ours: an hour to get there, two on the pitch.
function scheduleOf(c,m){
  const day='일월화수목금토'[dateOf(c).getDay()],h=hourOf(c),w=weatherOf(c),wet=w.rain,cold=w.temp<=2
  const jobs=m.work.filter(([d,,,,when])=>(d==='*'||d===day)&&(!when||when==='rain'&&wet||when==='wet'&&wet||when==='dry'&&!wet||when==='cold'&&cold)).map(([,from,to,what])=>({from,to,what})).sort((a,b)=>a.from-b.from)
  const over=j=>Math.min(j.to,h+2)-Math.max(j.from,h-1),hit=jobs.filter(j=>over(j)>0),most=Math.max(0,...hit.map(over)),state=!hit.length?'free':most>1.4?'busy':'tight'
  return {jobs,h,state,what:[...hit].sort((a,b)=>over(b)-over(a))[0]?.what||'',word:{free:'가능',tight:'빠듯함',busy:'근무 시간'}[state]}
}
const mercFee=(c,m)=>Math.max(1,Math.round(m.fee*[1,1.8,3.2][c.league]*(1-Math.min(.35,Math.max(0,c.mercs?.[m.id]?.bond||0)*.004))*(c.mercs?.[m.id]?.owe?.5:1)))
// Why tonight: the best men who are missing, hurt, worn out or unwell.
function leaksOf(c){
  if(!c.day)return []
  const best=MEMBERS.map(p=>careerPlayer(c,p.name)).sort((a,b)=>b.ca-a.ca).slice(0,5),sick=tipsyNames(c)
  return best.map(p=>{const o=c.day.out.find(x=>x.name===p.name),cond=c.day.cond[p.name]??2,why=o?o.hurt?'부상, '+o.why:'불참, '+o.why:sick.includes(p.name)&&!c.day.tipsy.eased?'숙취':cond<1?'컨디션 최악':cond<2?'컨디션 나쁨':fitOf(c,p.name)<60?'체력 바닥':'';return why?{name:p.name,pos:p.pos,why,bad:!!o||cond<1}:null}).filter(Boolean)
}
const shortHanded=c=>leaksOf(c).filter(x=>x.bad).length>2
const bigNight=c=>!!(c.po||c.cupDay&&c.cupDay.stage>1||c.round+1>=c.days.length-1&&placeOf(c)<4)

/* ---------- the conversation ---------- */
const CALLS=3,mercRoom=c=>onWorld(c)?0:c.league&&!c.cupDay?1:2,hiresOf=c=>c.day?.mercs||[],callsLeft=c=>CALLS-(c.day?.calls||0)
const hireOpen=c=>['event','train','ready'].includes(c.phase)
// The scene is the evening before: '내일 오전 10시'.
const whenText=c=>'내일 '+hourText(hourOf(c))
function openLines(c,m){const r=seeded(mercDay(c)+m.id+'open'),love=pickOne(m.love,r);return mix([love,...mix(Object.keys(APPROACH).filter(k=>k!==love),r).slice(0,3)],r)}
const lineOf=(c,k)=>APPROACH[k][1].replace('{when}',whenText(c))
function startHeart(c,m){const s=scheduleOf(c,m).state;return [0,.28,.17,.06][m.tier]+.2*(seeded(mercDay(c)+m.id+'day')()-.5)+recOf(c,m.id).bond*.004+{free:.08,tight:-.05,busy:-.26}[s]+(bigNight(c)?m.love.includes('dare')?.15:.05:0)+c.league*.03}
const heartWord=v=>v>=.8?'거의 넘어옴':v>=.6?'솔깃함':v>=.4?'관심 조금':v>=.2?'시큰둥':'철벽'
// First message. It costs one of tonight's three calls whatever comes back.
function mercText(c,id,k){
  const m=mercOf(id),d=c.day;if(!m||!hireOpen(c)||callsLeft(c)<1||(d.talks??={})[id]||hiresOf(c).length>=mercRoom(c)||lostTo(c,id)||bookedOut(c).some(x=>x.id===id))return null
  d.calls=(d.calls||0)+1;const rec=recOf(c,id),r=Math.random,love=m.love.includes(k),hate=m.hate===k,leak=shortHanded(c)
  const t=d.talks[id]={step:'ask',heart:startHeart(c,m)+(love?.2:hate?-.32:0)+(k==='honest'&&leak&&!hate?.06:0),log:[[1,lineOf(c,k)]]}
  if(love&&!rec.love.includes(k))rec.love.push(k);if(hate)rec.hate=1
  if(rec.owe&&!hate){t.heart+=.12;t.log.push([0,'지난번 노쇼는 정말 죄송했습니다. 이번엔 반값에 뛰겠습니다.'])}
  t.log.push([0,m.say[k]||pickOne(APPROACH[k][2],r)])
  if(t.heart<.03){t.step='no';t.log.push([0,r()<.4?m.ghost:m.no]);return t}
  const s=scheduleOf(c,m);if(s.state!=='free'&&!hate)t.log.push([0,s.state==='busy'?'근데 그 시간에 '+josa(s.what,'이','가')+' 있는데요.':s.what+' 끝나고 바로 가면 빠듯하긴 한데…'])
  t.log.push([0,m.ask[0]]);return t
}
function mercReply(c,id,n){
  const m=mercOf(id),t=c.day.talks?.[id];if(t?.step!=='ask')return null;const [text,by,back,flag]=m.ask[1][n]
  t.heart+=.85*by;if(flag)t.flag=flag;t.step='deal';t.log.push([1,text],[0,back]);if(wantedBy(c,id))openBids(c,m,t);return t
}
// Money talks last. What he asks, less, more, or the same with a meal on top.
function offersOf(c,m){const f=mercFee(c,m);return [{k:'ask',fee:f,t:'부르신 대로 '+f+'만 원'},{k:'low',fee:Math.max(0,Math.round(f*.6)),t:'조금만 깎아 주세요, '+Math.max(0,Math.round(f*.6))+'만 원'},{k:'meal',fee:f+[2,4,8][c.league],t:'일당에 뒤풀이까지, '+(f+[2,4,8][c.league])+'만 원'},{k:'high',fee:Math.round(f*1.5),t:'섭섭지 않게 '+Math.round(f*1.5)+'만 원'}]}
function mercDeal(c,id,k,r=Math.random){
  const m=mercOf(id),t=c.day.talks?.[id],o=offersOf(c,m).find(x=>x.k===k);if(t?.step!=='deal'||!o||o.fee>Math.max(0,c.money))return null
  const likes=x=>m.love.includes(x),bond=recOf(c,id).bond
  t.heart+={ask:0,low:(likes('money')?-.32:m.hate==='money'?-.05:-.2)+bond*.002,meal:likes('meal')?.2:.07,high:likes('money')?.26:m.hate==='money'?.02:.14}[k]
  t.log.push([1,o.t+' 어떠세요?']);const luck=r(),p=limit(t.heart,.03,.97)
  if(luck<p){t.step='yes';t.fee=o.fee;t.log.push([0,m.yes]);signMerc(c,m,t)}
  else if(luck<p+.14){t.step='more';t.fee=Math.round(o.fee*1.3)+1;t.log.push([0,'음… '+t.fee+'만 원이면 바로 갑니다.'])}
  else{t.step='no';t.log.push([0,r()<.3?m.ghost:m.no])}
  return t
}
// One last counter-offer.
function mercMore(c,id,ok){
  const m=mercOf(id),t=c.day.talks?.[id];if(t?.step!=='more'||ok&&t.fee>Math.max(0,c.money))return null
  if(ok){t.step='yes';t.log.push([1,'좋습니다. '+t.fee+'만 원으로 하시죠.'],[0,m.yes]);signMerc(c,m,t)}else{t.step='no';t.log.push([1,'그건 좀 어렵겠습니다.'],[0,'그럼 다음에 봬요.'])}
  return t
}
function signMerc(c,m,t){
  (c.day.mercs??=[]).push({id:m.id,fee:t.fee,flag:t.flag||'',state:'sure',job:scheduleOf(c,m).state});tell(c,'용병 '+m.name+'('+m.job+') 섭외 완료. 일당 '+t.fee+'만 원입니다.','good')
  if(c.phase==='ready')mercsArrive(c)
}
// On the day itself some of them do not turn up. Paid on arrival.
function mercsArrive(c,r=Math.random){
  closeHunt(c)
  for(const h of hiresOf(c)){
    if(h.state!=='sure')continue;const m=mercOf(h.id),rec=recOf(c,m.id),wet=weatherOf(c).rain
    if(r()<Math.max(0,m.flake+(h.job==='busy'?.17:h.job==='tight'?.06:0)+(wet&&m.work.some(w=>w[4]==='rain')?.1:0)-Math.max(0,rec.bond)*.0015)){h.state='gone';rec.bond=limit(rec.bond-4,-20,100);rec.ns=(rec.ns||0)+1;rec.owe=1;tell(c,'용병 '+josa(m.name,'이','가')+' 못 온답니다. "'+m.flakeSay+'" 노쇼 명단에 올렸습니다.','bad');continue}
    h.state='here';rec.owe=0;h.energy=h.job==='busy'?78:h.job==='tight'?90:100;c.day.cond[m.name]=r()<.3?4:r()<.75?3:2;spend(c,'용병비',h.fee);if(m.lift)c.day.mood+=m.lift
  }
}
const mercsHere=c=>hiresOf(c).filter(h=>h.state==='here').map(h=>({...mercPlayer(mercOf(h.id)),energy:h.energy}))
/* ---------- afterwards ---------- */
// What he thought of it decides whether he picks up next time.
function mercsAfter(c,squad,length){
  const l=c.last,won=l.pens?l.pens[0]>l.pens[1]:l.score[0]>l.score[1],lost=l.pens?!won:l.score[0]<l.score[1]
  foeAfter(c);l.mercs=hiresOf(c).filter(h=>h.state==='here').map(h=>{
    const m=mercOf(h.id),p=squad.find(p=>p.name===m.name),share=p?limit((p.minutes||0)/length,0,1):0,g=l.goals.filter(x=>x.side===0&&x.name===m.name).length,rec=recOf(c,m.id),was=rec.bond,sour=h.flag==='start'&&share<.55
    rec.met++;rec.g+=g;if(won)rec.w++;rec.bond=limit(rec.bond+(sour?-18:share<.12?-6:9)+(won?6:lost?-1:2)+Math.min(6,g*2),-20,100)
    return {id:m.id,g,share,mark:p&&hasMark(p)?matchMark(p).toFixed(1):'',up:Math.round(rec.bond-was),text:sour?'끝까지 뛴다고 하지 않으셨나요. 벤치가 참 시원하더군요.':share<.12?'몸만 풀다 갑니다. 일당은 잘 받았습니다.':lost?m.loss:won?m.win:'비겼네요. 다음엔 결판을 냅시다.'}})
}

// Supper counts, and for one of them it counts most.
function mercsFed(c,cost){for(const x of c.last?.mercs||[]){const rec=recOf(c,x.id);rec.bond=limit(rec.bond+(cost?x.id==='hol'?12:4:0),-20,100)}}
/* ---------- on the pitch ---------- */
// They know the game but not our plan, and nobody has told them the room is in a mood.
function lendTo(c,us){
  for(const p of mercsHere(c)){p.duty=c.plan.men?.[p.name];const e=p.energy;freshen(p,c.day.cond[p.name]??3);p.keen=.4;p.edge=p.keen+knowEdge(Math.min(60,c.know[c.plan.style]));moveMood(p,.6*c.day.mood);p.energy=e;p.tipsy=0;setLift(p);us.push(p)}
  return us
}
const manNamed=n=>P.find(p=>p.name===n)||(mercNamed(n)?mercPlayer(mercNamed(n)):null)
