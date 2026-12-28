/* 뒤풀이. Where everybody goes after the match, what happens at the table, and who sings. Rules and words only, no page code.
   한 번의 뒤풀이는 c.last.party 에 남습니다: 1차 장소 → 사건 → (노래방 2차 → 사건) → 영수증.

   사건을 더 넣고 싶으면 NIGHTS 에 한 줄 추가하면 됩니다.
     at  장소(store 편의점, soup 국밥, grill 삼겹살, chicken 치킨, song 노래방, home 귀가), if (c,p)=>조건. {z:이름}을 돌려주면 그 사람 이야기가 됩니다.
     t   상황. {a}{b}는 그날 온 아무나, {z}{y}는 조건이 정한 사람, {m} MOM, {n} 인원, {lv} 오늘 상대
     pick [감독의 선택, 결과, 효과] 또는 [감독의 선택, 확률, [성공 글, 효과], [실패 글, 효과]]. say 는 단톡방에 이어지는 말 (a 할 말 / b 할 말)
   효과: warm 결속력, mood 사기, who {a:개인 사기}, trust 신임, money 운영비, fit 체력, sharp 감각, know 전술 이해도, hype 관중 관심, pal 친해지는 두 사람, pub 단골 */
const PLACES={
  store:{name:['동네 편의점 앞','휴게소 파라솔','구장 앞 편의점'],cost:[2,4,6],mood:.07,warm:2,fit:0,odds:.75,note:'저렴하게 친해지기',item:['컵라면','삼각김밥','1+1 음료','감동란'],
    in:['파라솔 자리를 잡았습니다. 젓가락이 하나 모자랍니다.','의자는 네 개입니다. 먼저 앉은 사람이 오늘의 승자입니다.','사장님이 "또 오셨네" 하셨습니다. 반가운 목소리인지는 모르겠습니다.']},
  soup:{name:['24시 국밥집','원정길 국밥집','시장 국밥 골목'],cost:[9,14,22],mood:.1,warm:3,fit:7,odds:.75,note:'체력 회복, 소소한 결속력',item:['돼지국밥','공깃밥 추가','깍두기 리필','수육 소'],
    in:['국밥집 이모님이 문을 열어 주셨습니다. 말하기 전에 뚝배기부터 올라갑니다.','뜨거운 국물이 나왔습니다. 5분 동안 아무도 말을 안 했습니다.','깍두기 통을 통째로 주셨습니다. 이 팀을 아십니다.']},
  grill:{name:['연탄 삼겹살집','고깃집 단체석','한우집 안쪽 방'],cost:[20,34,68],mood:.24,warm:7,fit:-3,odds:.9,note:'결속력 오름, 회비가 줄어듦',item:['삼겹살','"마지막" 1인분','볶음밥','된장찌개'],
    in:['불판 네 개에 불이 붙었습니다. 첫 점이 익기 전까지는 모두 친절합니다.','단체석이 깔렸습니다. 집게를 잡을 사람을 서로 양보합니다.','연기가 자욱합니다. 유니폼은 내일도 고기 냄새가 날 예정입니다.']},
  chicken:{name:['동네통닭','맥주창고 통닭','경기장 앞 치킨집'],cost:[14,24,40],mood:.16,warm:4,fit:-5,odds:1,note:'전술 토론이 벌어짐',item:['후라이드 반','양념 반','치킨무 리필','생맥주'],
    in:['동네통닭 사장님이 단체석을 붙여 주셨습니다. 치킨무로 대형을 그리기 시작했습니다.','치킨이 나오기도 전에 냅킨 위에 전술이 나왔습니다.','다리는 두 개, 감독은 {n}명입니다.']},
  song:{name:['지하 노래방','원정지 노래방','제일 큰 방 있는 노래방'],cost:[8,12,20],mood:.15,warm:8,fit:-10,odds:1,note:'친밀도 크게 오름, 체력 하락',item:['1시간','서비스 30분','서비스 또 30분','탬버린 대여'],
    in:['방 번호는 7번입니다. 마이크가 두 개, 탬버린은 세 개입니다.','예약 목록이 벌써 열여덟 곡입니다. 여섯 곡은 같은 곡입니다.','문을 열자 옆방에서 우리 팀 응원가가 들립니다. 옆방도 우리 팀이었습니다.']},
  home:{name:['각자 귀가','버스에서 취침','얼음찜질하고 귀가'],cost:[0,0,0],mood:-.02,warm:-1,fit:7,odds:.3,note:'체력 회복',item:['막차','집 냉장고'],
    in:['주차장에서 인사를 세 번씩 하고 헤어졌습니다.','출발 3분 만에 전원 잠들었습니다.','"고생하셨습니다"를 {n}번 듣고 집에 갔습니다.']}}
const FIRST_PLACES=['store','soup','grill','chicken','home'],OLD_PLACES=['store','soup','chicken','home']
const placeName=(c,k)=>PLACES[k]?.name[c.league]||'',placeCost=(c,k)=>{const v=PLACES[k].cost[c.league];return Math.round(v*((c.pubs?.[k]||0)>=6?.8:1)*(k==='song'&&typeof hasPerk==='function'&&hasPerk(c,'song')?.5:1))}
// Why some are not at the table. Fathers and husbands have a clock at home.
const LEFT_WHY={dad:['애 재우러 갔습니다','"아빠 언제 와" 영상 통화를 받았습니다','분유를 사 가야 합니다'],husband:['통금이 있습니다. 본인이 정한 거랍니다','"한 게임만"이라고 하고 나왔답니다','설거지가 기다립니다'],any:['내일 출근이 6시입니다','막차 시간을 봤습니다','다이어트 중입니다. 어제부터요','화장실에 간다더니 집에 도착했답니다','"먼저 들어가 볼게요"를 카톡으로 했습니다','차를 빼 달라는 전화를 받고 안 돌아왔습니다']}
const DEBATES=[['압박은 앞에서부터 해야지. 숨은 나중에 쉬면 된다니까요.',1],['기다렸다가 한 방입니다. 우리 체력에는 그게 맞아요.',2],['공을 안 뺏기면 안 뛰어도 됩니다. 점유가 답이에요.',3],['욕심내지 말고 고르게 갑시다. 기본이 제일 어렵습니다.',0]]
/* ---------- what happens at the table ---------- */
const NIGHTS=[
  /* 어디서나 */
  {id:'bill',at:'soup grill chicken',t:'계산서가 나왔습니다. {n}명이 동시에 신발 끈을 묶기 시작합니다.',say:'a 저 신발 끈 푸느라 못 봤습니다 / b 찍찍이 신발이시잖아요',pick:[['운영비로 낸다','김선엽 선수가 영수증을 접어 지갑에 넣었습니다. 표정은 안 접혔습니다.',{warm:1}],['가위바위보로 정한다','{a} 선수가 졌습니다. 삼세판을 요구했고, 또 졌습니다.',{refund:1,who:{a:-.12},mood:.05}],['감독이 쏜다','박수가 나왔습니다. 카드는 한 번 거절됐다가 두 번째에 됐습니다. 올해는 이걸로 끝입니다.',{refund:1,trust:3,mood:.06,treat:1}]]},
  {id:'toast',at:'grill chicken',t:'건배사를 할 사람을 찾습니다. 다들 물수건만 봅니다.',say:'a 할라! / b 피뇨! / d 아직도 귀가 울립니다',pick:[['{a} 선수를 시킨다',.6,['"할라!" 하면 "피뇨!"였습니다. 옆 테이블도 따라 했습니다.',{warm:4,mood:.06}],['건배사가 4분을 넘겼습니다. 팔이 먼저 내려갔습니다.',{mood:.03,who:{a:-.05}}]],['이건희 코치에게 맡긴다','"하체!" 한마디로 끝났습니다. 다들 앉은 채로 다리에 힘이 들어갔습니다.',{sharp:3,mood:.03}],['감독이 직접 한다',.5,['짧고 좋았습니다. 세 명이 받아 적었습니다.',{trust:3,mood:.06}],['아재 개그였습니다. 고기가 식었습니다.',{trust:-1,mood:.03}]]]},
  {id:'nextdoor',at:'soup grill chicken',t:'옆 테이블이 동네 축구회였습니다. 눈이 마주쳤습니다.',pick:[['합석한다','연락처를 교환했습니다. 다음 경기에 구경 오겠답니다.',{hype:5,warm:1}],['팔씨름을 신청한다',.5,['{a} 선수가 이겼습니다. 오른팔은 내일 못 씁니다.',{mood:.1,who:{a:.15}}],['{a} 선수가 3초 만에 졌습니다. "준비가 안 됐다"는 말이 30분 이어졌습니다.',{mood:.04,who:{a:-.05}}]],['조용히 먹는다','두 팀 모두 조용히 먹었습니다. 서로를 의식한 조용함이었습니다.',{fit:1}]]},
  {id:'replay',at:'store soup grill chicken',if:(c,p)=>{const l=c.last.goals.filter(g=>g.side===0&&p.who.includes(g.name)&&g.name!==COACH);return l.length&&{z:l[l.length-1].name}},t:'{z} 선수가 오늘 골을 재연합니다. 물컵이 수비수, 간장 종지가 골키퍼입니다.',say:'a {z} 님 재연에서는 수비가 여섯 명이던데요 / z 체감상 그랬습니다',pick:[['끝까지 본다','세 번째 재연에서는 수비수가 여섯 명이었습니다.',{who:{z:.12},mood:.05}],['수비수 역을 맡아 준다','감독이 물컵 대신 제쳐졌습니다. 다들 좋아했습니다.',{trust:1,warm:3}],['놓친 것도 재연시킨다','재연이 40분으로 늘었습니다. 간장이 모자랍니다.',{who:{z:-.05},sharp:3}]]},
  {id:'groupshot',at:'grill chicken soup',if:(c,p)=>p.who.includes('이동현'),t:'이동현 선수가 단체 사진을 찍자고 합니다. 아무도 젓가락을 안 놓습니다.',say:'L 사진 올렸습니다 / a 저 입에 상추 있는데요 / L 전원 있습니다',pick:[['그대로 찍는다','전원 입에 뭐가 있습니다. 좋아요가 평소의 네 배입니다.',{hype:6}],['타이머로 다 같이 찍는다','폰이 넘어져서 천장만 찍혔습니다. 천장이 잘 나왔습니다.',{mood:.05,warm:2}],['음식만 찍는다','팀 계정이 맛집 계정이 됐습니다. 팔로워가 셋 늘었습니다.',{hype:3}]]},
  {id:'whatif',at:'store soup grill chicken',if:c=>c.last.result==='l',t:'"그때 그것만 들어갔어도"가 나왔습니다. 오늘 아홉 번째입니다.',pick:[['같이 아쉬워한다','다 같이 아쉬워하니 조금 이긴 것 같았습니다.',{mood:.1}],['오늘 얘기는 금지한다',.5,['금지하자마자 축구 말고는 할 얘기가 없다는 걸 알았습니다. 그래서 친해졌습니다.',{warm:5}],['금지어가 되자 다들 그 얘기만 하고 싶어졌습니다.',{mood:.02}]],['다음 경기 얘기로 돌린다','냅킨에 그린 작전이 두 장 나왔습니다. 한 장으로는 입을 닦았습니다.',{know:3}]]},
  {id:'loud',at:'soup grill chicken',if:c=>c.last.result==='w',t:'이긴 날이라 목소리가 큽니다. 사장님이 볼륨을 한 번 줄이러 오셨습니다.',pick:[['다 같이 사과하고 조용히 한다','3분 동안 조용했습니다. 신기록입니다.',{mood:.04,pub:1}],['사장님을 모셔 온다','사장님이 앉으셨습니다. 알고 보니 왼발잡이셨습니다.',{pub:2,warm:2}],['응원가를 부른다',.45,['가게 전체가 따라 불렀습니다. 유명한 노래인 줄 알았답니다.',{hype:6,mood:.1}],['옆 테이블이 자리를 옮겼습니다. 두 번이나요.',{mood:.04}]]]},
  {id:'phone',at:'soup grill chicken',if:(c,p)=>{const l=p.who.filter(n=>HUSBANDS.includes(n)&&n!==COACH);return l.length&&{z:l[0]}},t:'{z} 선수의 전화가 울립니다. 화면에 "집"이라고 떴습니다. 테이블이 조용해졌습니다.',say:'z 저 무사히 들어왔습니다 / a 문은 열려 있던가요 / z 비밀번호가 바뀌었습니다',pick:[['다 같이 숨을 참는다','"응, 거의 다 왔어"라고 했습니다. 의자에서 일어난 적이 없습니다.',{warm:4,who:{z:.05}}],['바로 보내 준다','{z} 선수가 뛰었습니다. 오늘 경기에서보다 빨랐습니다.',{who:{z:.16},trust:1,leave:'z'}],['감독이 대신 받는다',.5,['"감독님이 계시면 괜찮다"고 하셨답니다. 10시까지 연장됐습니다.',{trust:3,who:{z:.12}}],['감독도 같이 혼났습니다.',{mood:.08}]]]},
  {id:'newbie',at:'soup grill chicken',if:c=>c.rookies>0,t:'신규 회원이 구석에서 물만 마십니다. 벌써 네 잔째입니다.',pick:[['가운데 자리로 옮겨 준다','이름을 여덟 개 외웠습니다. 두 개는 틀렸습니다.',{warm:5}],['자기소개를 시킨다','"조용히 뛰다 가겠습니다"가 전부였습니다. 오늘 제일 큰 박수가 나왔습니다.',{mood:.07,warm:1}],['그냥 둔다','말없이 계란찜을 다 먹었습니다. 적응한 것 같습니다.',{fit:1}]]},
  {id:'hired',at:'soup grill chicken',if:c=>{const x=(c.last.mercs||[])[0];return x&&{h:mercOf(x.id).name,hid:x.id}},t:'용병 {h} 님이 아직 안 갔습니다. 뒤풀이도 일당에 들어 있는 줄 알았답니다.',pick:[['한 잔 따라 준다','다음에는 깎아 주겠답니다. 얼마인지는 말 안 했습니다.',{merc:8,mood:.03}],['오늘 활약을 칭찬한다','{h} 님이 처음으로 웃었습니다. 회비가 얼마인지 물어봤습니다.',{merc:6,warm:2}],['택시를 불러 준다','택시비를 받고 버스를 탔습니다.',{merc:3,money:-2}]]},
  {id:'noshow',at:'store soup grill chicken',if:c=>{const n=noShowOf(c);return n&&n!==COACH&&{z:n}},t:'오늘 노쇼였던 {z} 선수가 뒤풀이에는 왔습니다. 웃으면서요.',say:'a 경기 시간은 몰랐는데 고기 시간은 아셨네요 / z 우연입니다',pick:[['앉히고 집게를 쥐여 준다','불판 앞에서 두 시간을 보냈습니다. 한 점도 못 먹었습니다.',{mood:.1,who:{z:-.04}}],['노쇼 벌금을 걷는다','바로 입금했습니다. 경기에는 늦어도 입금은 빠릅니다.',{money:3,who:{z:-.05}}],['조용히 의자를 치운다','서서 먹었습니다. 그런데 제일 많이 먹었습니다.',{mood:.08,who:{z:-.12}}]]},
  {id:'carpool',at:'soup grill chicken',t:'집에 가는 차는 두 대, 탈 사람은 아홉 명입니다.',pick:[['집 방향대로 나눈다','한 명이 "다 지나가는 길"이라고 했습니다. 강릉에 삽니다.',{warm:3}],['오늘 많이 뛴 순서로 태운다','다들 스마트워치를 꺼냈습니다. 배터리가 나갔답니다.',{mood:.06}],['다 같이 걷는다','한강 바람이 좋았습니다. 40분째에는 안 좋았습니다.',{warm:5,fit:-3}]]},
  /* 편의점 */
  {id:'ramen',at:'store',t:'컵라면에 물을 붓고 3분을 기다립니다. {a} 선수가 1분 40초에 뚜껑을 열었습니다.',say:'a 저 배에서 라면이 마저 익고 있습니다 / b 3분은 과학이에요',pick:[['말린다','늦었습니다. 이미 절반이 없습니다.',{mood:.05}],['같이 연다','바삭한 라면도 맛있다는 걸 알았습니다. 동의한 사람은 둘입니다.',{pal:'a b',warm:1}],['시간을 재 준다','"3분을 못 기다린다"가 이 팀의 전술적 문제였습니다.',{know:3}]]},
  {id:'chairs',at:'store',t:'의자는 네 개, 사람은 {n}명입니다.',pick:[['돌아가며 앉는다','2분마다 교체했습니다. 오늘 경기 때보다 매끄러웠습니다.',{warm:4}],['제일 많이 뛴 사람부터','다들 자기가 제일 많이 뛰었답니다. 결국 아무도 못 앉았습니다.',{mood:.06}],['서서 먹는다','선 채로 삼각김밥 열네 개. 5분 만에 끝났습니다.',{fit:1}]]},
  {id:'oneplus',at:'store',t:'1+1 음료를 두고 짝을 지어야 합니다.',pick:[['제일 안 친한 둘에게 준다','{a} 선수와 {b} 선수가 말없이 캔을 부딪쳤습니다.',{pal:'a b',warm:2}],['가위바위보를 한다','{n}명이 가위바위보를 했습니다. 음료가 미지근해졌습니다.',{mood:.06}],['감독이 둘 다 마신다','이 장면은 오래 기억될 겁니다. 안 좋은 쪽으로요.',{trust:-2,mood:.03}]]},
  {id:'tuna',at:'store',t:'고양이가 참치 캔 앞에 앉았습니다. 참치 캔은 {a} 선수 것입니다.',pick:[['양보하자고 한다','고양이가 먹고 갔습니다. 고맙다는 말은 없었습니다.',{mood:.08}],['{a} 선수 편을 든다','고양이가 조용히 돌아섰습니다. 모두 마음이 안 좋아졌습니다.',{who:{a:.05},mood:-.02}],['하나 더 산다','사장님이 고양이 이름을 알려 주셨습니다. "점장"이랍니다.',{money:-1,warm:4}]]},
  /* 국밥집 */
  {id:'radish',at:'soup',t:'{a} 선수가 깍두기 국물을 국밥에 부었습니다. {b} 선수가 숟가락을 내려놨습니다.',say:'b 저 아직 충격에서 못 벗어났습니다 / a 한번 해 보시라니까요 / b 차단하겠습니다',pick:[['부어야 맛있다고 한다','{b} 선수가 이 팀에 계속 있어야 하는지 고민합니다.',{who:{a:.1,b:-.06},mood:.04}],['따로 먹어야 한다고 한다','{a} 선수가 자기 뚝배기를 팔로 감쌌습니다.',{who:{b:.1,a:-.06},mood:.04}],['각자 뚝배기를 지키라고 한다','국밥 평화 협정이 맺어졌습니다. 깍두기는 따로 나옵니다.',{warm:4,trust:1}]]},
  {id:'auntie',at:'soup',t:'이모님이 "오늘 이겼어?"라고 물으십니다.',pick:[['사실대로 말한다','"그럼 더 먹어야지" 하시며 고기를 더 넣어 주셨습니다. 이겼어도 졌어도 똑같으셨을 겁니다.',{fit:4,pub:1}],['점수를 조금 바꿔 말한다','{a} 선수가 옆에서 정확한 점수를 말했습니다.',{mood:.07}],['이모님께 전술을 여쭤본다','"일단 뛰어"라고 하셨습니다. 이건희 코치가 고개를 끄덕였습니다.',{know:3,mood:.03}]]},
  {id:'asleep',at:'soup',t:'{a} 선수가 숟가락을 든 채로 잠들었습니다.',say:'a 저 언제부터 잤어요? / b 국물 나오고 2분이요 / a 숟가락은요? / b 끝까지 안 놓으셨어요',pick:[['깨우지 않는다','20분 뒤에 일어나 국물을 마저 마셨습니다. 끊긴 곳이 없었습니다.',{rest:'a',mood:.04}],['사진을 찍는다','다음 주 공지 배경 사진이 정해졌습니다.',{hype:3,who:{a:-.05},mood:.05}],['숟가락을 빼 준다','손이 따라왔습니다.',{mood:.07}]]},
  {id:'seconds',at:'soup',t:'{a} 선수가 조용히 두 그릇째를 시켰습니다. 들켰습니다.',pick:[['다 같이 한 그릇 더','이모님이 솥을 하나 더 여셨습니다.',{money:-4,fit:4}],['모른 척해 준다','{a} 선수가 고개를 숙이고 먹었습니다. 감사의 표시 같습니다.',{who:{a:.12}}],['오늘 뛴 거리와 비교해 준다','짧은 거리에 두 그릇입니다. 연비가 나쁩니다.',{mood:.08}]]},
  /* 삼겹살집 */
  {id:'tongs',at:'grill',t:'집게를 잡은 사람은 오늘도 {a} 선수입니다. 고기는 아직 한 점도 못 먹었습니다.',say:'a 저 오늘 고기 냄새만 먹었습니다 / b 굽는 솜씨가 너무 좋으셔서요 / a 칭찬으로 넘어가지 마세요',pick:[['집게를 넘겨받는다','감독이 세 점을 태웠습니다. 집게는 5분 만에 돌아갔습니다.',{who:{a:.15},trust:1}],['첫 점을 입에 넣어 준다','뜨거웠습니다. 눈물이 감동인지는 알 수 없습니다.',{who:{a:.12},warm:3}],['3분마다 교대시킨다','전술판에서는 안 되던 로테이션이 불판에서는 됩니다.',{know:3,warm:2}]]},
  {id:'lastone',at:'grill',t:'마지막 한 점이 남았습니다. 아무도 안 먹는다고 합니다. 젓가락은 다 들고 있습니다.',pick:[['가위바위보를 시킨다','결승까지 갔습니다. 고기는 그사이에 탔습니다.',{mood:.1}],['2인분을 더 시킨다','이게 세 번째 "마지막"입니다.',{money:-4,warm:5}],['감독이 먹는다','정적이 흘렀습니다. 맛은 있었답니다.',{trust:-2,mood:.03}]]},
  {id:'rice',at:'grill',t:'볶음밥이냐 냉면이냐로 테이블이 반으로 갈렸습니다.',pick:[['볶음밥','눌은밥을 긁는 소리만 들렸습니다. 숟가락이 휘었습니다.',{warm:3,mood:.03}],['냉면','{a} 선수가 식초를 부었고 {b} 선수가 겨자를 부었습니다. 서로 고개를 끄덕였습니다.',{pal:'a b',mood:.03}],['둘 다','김선엽 선수가 계산기를 꺼냈다가 다시 넣었습니다.',{money:-3,mood:.11}]]},
  {id:'legs',at:'grill',if:(c,p)=>p.who.includes(COACH),t:'이건희 코치가 고기를 구우며 하체 이야기를 시작했습니다. 3부 구성이랍니다.',say:'a 저 아직 2부 중간입니다 / K 3부는 내일 전화로 한다 / a 네?',pick:[['1부만 듣는다','1부가 제일 깁니다.',{sharp:3}],['끝까지 듣는다','마지막에 다 같이 스쿼트 열 개. 사장님이 놀라셨습니다.',{sharp:6,fit:-2,warm:2}],['쌈을 싸서 입에 넣어 준다','쌈이 커서 5분을 벌었습니다.',{mood:.12}]]},
  /* 치킨집: 전술 토론은 따로, 나머지는 여기 */
  {id:'drums',at:'chicken',t:'다리는 두 개, 손은 여덟 개입니다.',pick:[['제일 많이 뛴 둘에게 준다','둘이 다리를 들고 단체 사진을 찍었습니다. 트로피처럼 나왔습니다.',{pal:'a b',mood:.04}],['날개도 맛있다고 설득한다','설득당한 사람은 본인뿐이었습니다.',{mood:.07}],['다리만 여덟 개인 메뉴로 바꾼다','평화가 왔습니다. 운영비는 갔습니다.',{money:-3,warm:5}]]},
  /* 귀가 */
  {id:'parking',at:'home',t:'주차장에서 "5분만 더"가 45분째입니다.',say:'a 저희 방금 헤어졌습니다 / b 한 시간 전에 인사했는데요',pick:[['집에 보낸다','다들 시동을 걸었습니다. 창문을 내리고 다시 이야기합니다.',{fit:3}],['같이 서서 떠든다','다리는 아팠지만 웃다가 헤어졌습니다.',{warm:4,fit:-2}],['막차 시간을 알려 준다','세 명이 동시에 뛰었습니다. 오늘 최고 속도입니다.',{sharp:3}]]},
  /* 노래방 */
  {id:'service',at:'song',t:'서비스 시간이 30분 들어왔습니다. 벌써 세 번째입니다.',say:'a 사장님이 저희를 안 보내 주십니다 / b 저희가 안 나가는 건데요',pick:[['감사히 받는다','"진짜 마지막 곡"을 일곱 번 불렀습니다.',{warm:5,fit:-4}],['여기까지 한다','막차를 탔습니다. 전원 탔는지는 확인 중입니다.',{fit:3,trust:1}],['점수 높은 사람만 남긴다','아무도 안 나갔습니다. 다들 자기 점수가 높답니다.',{mood:.08}]]},
  {id:'march',at:'song',if:(c,p)=>p.who.includes(COACH),t:'이건희 코치가 마이크를 잡았습니다. 군가가 네 곡 예약됐습니다.',say:'a 아직도 박자가 머리에서 안 나갑니다 / K 내일 아침에 한 번 더 부른다',pick:[['같이 부른다','네 곡 동안 아무도 못 앉았습니다. 하체 운동이었습니다.',{warm:5,sharp:3,fit:-2}],['우선 예약으로 끼어든다','코치가 말없이 탬버린을 내려놨습니다. 조금 무서웠습니다.',{mood:.09,trust:-1}],['탬버린을 맡는다','감독의 탬버린이 완벽했습니다. 신임이 이상한 곳에서 올랐습니다.',{trust:3,mood:.04}]]},
  {id:'sofa',at:'song',t:'{a} 선수가 소파에서 자고 있습니다. 노래가 끝날 때마다 박수는 칩니다.',pick:[['그대로 둔다','발라드가 자장가가 됐습니다. 두 명이 더 누웠습니다.',{rest:'a',mood:.05}],['마이크를 쥐여 준다','눈을 감은 채로 1절을 완창했습니다. 기억은 못 합니다.',{mood:.12}],['사진을 찍는다','단체 사진에서 제일 편한 얼굴입니다.',{hype:3,mood:.04}]]},
  {id:'ballad',at:'song',t:'{a} 선수가 발라드를 부르다 말을 멈췄습니다. "이 팀이 있어서 좋습니다"랍니다.',say:'a 아까 제가 한 말은 잊어 주세요 / b 녹음했습니다 / d 저는 벨소리로 했습니다',pick:[['어깨를 두드려 준다','다 같이 후렴을 불렀습니다. 가사는 아무도 몰랐습니다.',{warm:8}],['탬버린을 건넨다','울면서 흔들었습니다. 박자는 정확했습니다.',{mood:.12}],['취소 버튼을 누른다','정적이 흘렀습니다. 기계가 "다시 도전하세요"라고 했습니다.',{trust:-2,mood:.05}]]}]
/* ---------- singers ---------- */
const GENRES=['발라드','90년대 댄스곡','트로트','록 발라드','만화 주제가','애국가 4절까지','팝송, 가사는 느낌대로','듀엣곡 혼자 두 역할']
const SINGS=[[95,['천장에서 폭죽 소리가 났습니다. 옆방에서도 박수가 들립니다.','사장님이 문을 열고 들어오셨습니다. 앙코르랍니다.'],{warm:6,mood:.12,who:{s:.25}}],[82,['후렴에서 다 같이 일어났습니다. 앉을 때는 부축이 필요했습니다.','생각보다 잘 불렀습니다. 본인이 제일 놀랐습니다.'],{warm:5,mood:.08,who:{s:.12}}],[65,['음정은 없었지만 진심이 있었습니다.','1절은 좋았습니다. 2절은 시작하지 말았어야 했습니다.'],{warm:5,mood:.07}],[0,['기계가 점수를 한참 고민했습니다.','옆방에서 노크를 했습니다. 괜찮으시냐고요.'],{warm:6,mood:.1,who:{s:-.02}}]]
/* ---------- people getting closer ---------- */
const pairKey=(a,b)=>[a,b].sort().join('|')
// Enough evenings together and two of them become inseparable.
function closer(c,a,b,v){
  if(!a||!b||a===b)return '';const k=pairKey(a,b),p=c.pals??={};p[k]=(p[k]||0)+v;if(p[k]<4||madeDuos(c)>4||c.duos.some(d=>d.includes(a)&&d.includes(b))||c.issues.some(i=>i.who.includes(a)&&i.who.includes(b)))return ''
  delete p[k];c.duos.push([a,b]);tell(c,josa(a,'과','와')+' '+b+' 선수가 단짝이 됐습니다. 함께 뛰면 호흡이 더 빨리 맞습니다.','good');return josa(a,'과','와')+' '+b+' 선수가 단짝이 됐습니다.'
}
/* ---------- the evening ---------- */
const partyOf=c=>c.last?.party||null
const partyR=(c,x)=>seeded(c.id+'party'+c.season+'-'+c.results.length+dayTag(c)+x)
const tableOf=(c,p)=>p.who.filter(n=>n!==COACH)
function partyGo(c,k,r=Math.random){
  const l=c.last,place=PLACES[k];if(!l||l.supper!==undefined||!place||k==='song')return null;const cost=placeCost(c,k);if(cost&&cost>Math.max(0,c.money))return null
  // The regulars of the round table: whoever has no clock at home, and always the coach.
  const come=c.day.come,home=k==='home',keen=c.rule==='supper'?.5:1,gone=[];for(const n of come){if(home||n===COACH)continue;const q=DADS.includes(n)?.42:HUSBANDS.includes(n)?.28:.1;if(r()<q*keen&&come.length-gone.length>6)gone.push([n,pickOne(LEFT_WHY[DADS.includes(n)?'dad':HUSBANDS.includes(n)?'husband':'any'],r)])}
  const who=come.filter(n=>!gone.some(g=>g[0]===n)),late=k!=='home'&&noShowOf(c),p=l.party={at:k,who:late&&r()<.5?[...who,late]:who,gone,stops:[],log:[],ev:null,ids:[],bill:0,sum:{},over:false}
  l.supper=k;if(cost){spend(c,'뒤풀이',cost);p.bill=cost;c.fed=(c.fed||0)+1}
  stopAt(c,p,k,r);if(!home)gone.forEach(([n])=>c.fit[n]=limit(fitOf(c,n)+4,30,100));mercsFed(c,cost);if(home&&!p.ev)p.over=true;partyChat(c,k,r);stepped(c,'supper');return p
}
function stopAt(c,p,k,r){
  const place=PLACES[k],n=(c.pubs??={})[k]=((c.pubs[k])||0)+1;(c.went??={})[k]=(c.went[k]||0)+1;p.stops.push({k,t:pickOne(place.in,r).replace('{n}',p.who.length),n,cost:k==='home'?0:p.bill})
  partyFx(c,p,{mood:place.mood*(c.rule==='supper'?1.3:1),warm:place.warm,fit:place.fit},{},r)
  // Sitting next to each other all evening does something to people.
  const t=mix(tableOf(c,p),r);if(k==='song')for(let i=0;i+1<t.length&&i<6;i+=2){const w=closer(c,t[i],t[i+1],2);p.near=[...(p.near||[]),[t[i],t[i+1]]];if(w)p.log.push({w})}else if(k!=='home'&&t.length>1){closer(c,t[0],t[1],1);p.near=[[t[0],t[1]]]}
  const again=k==='home'?0:n;if(again===3)p.log.push({w:placeName(c,k)+', 세 번째 방문입니다. 이제 얼굴을 기억하십니다. 서비스가 나왔습니다.'}),partyFx(c,p,{warm:2},{},r)
  if(again===6)p.log.push({w:placeName(c,k)+' 단골이 됐습니다. 앞으로 조금 깎아 주신답니다.'})
  if(again===10)p.log.push({w:placeName(c,k)+' 벽에 팀 사진이 걸렸습니다. 사장님이 다음 경기에 구경 오신답니다.'}),partyFx(c,p,{hype:8},{},r)
  if(k==='song')p.ev={id:'mic',cast:{},vars:{},singers:[...mix(tableOf(c,p),r).slice(0,3),'감독님'],songs:mix(GENRES,r).slice(0,4)};else if(r()<place.odds||k!=='home'&&(moaner(c,p,r)||rivals2(c,p)))p.ev=nightEvent(c,p,k,r)
}
// Somebody at the table has something on his chest: a grievance already known, or an afternoon on the bench.
function moaner(c,p,r){
  const told=p.told||[],i=c.issues.find(i=>i.who.length<2&&!i.vow&&i.who[0]!==COACH&&!told.includes(i.who[0])&&p.who.includes(i.who[0])&&i.asked!==roundKey(c));if(i)return {z:i.who[0],issue:i.id,kind:i.kind,q:i.said[0]}
  const sat=(c.last.sat||[]).filter(n=>n!==COACH&&!told.includes(n)&&p.who.includes(n)&&!inTrouble(c,n)&&!c.promise[n]);return sat.length&&!(c.nights||[]).slice(-3).includes('moan')&&seeded(c.id+roundKey(c)+'sat')()<.5?{z:sat[0],kind:'bench',q:pickOne(GRIPES.bench.say,r)}:null
}
const rivals2=(c,p)=>c.issues.find(i=>i.who.length>1&&!i.vow&&i.who.every(n=>p.who.includes(n))&&i.asked!==roundKey(c))
function nightEvent(c,p,k,r){
  const cast=given=>{const t=mix(tableOf(c,p).filter(n=>!Object.values(given).includes(n)&&member(n)),r);return {a:t[0],b:t[1],d:t[2],...given}}
  if(k!=='home'){
    const m=moaner(c,p,r);if(m&&(m.issue?r()<.75:true)){const {z,issue,kind,q}=m,bench=kind==='bench'||kind==='merc';return {id:'moan',cast:cast({z}),vars:{q,issue,bench}}}
    const f=rivals2(c,p);if(f&&r()<.85)return {id:'feud',cast:cast({z:f.who[0],y:f.who[1]}),vars:{issue:f.id,why:FEUDS[f.kind].name}}
  }
  if(k==='chicken'&&!p.ids.includes('debate')&&r()<.82){const now=c.plan.style,other=pickOne([0,1,2,3].filter(i=>i!==now),r),id=nextFoe(c),s=id&&scoutOf(c,id);return {id:'debate',cast:cast({}),vars:{s1:now,s2:other,q1:DEBATES.find(x=>x[1]===now)[0],q2:DEBATES.find(x=>x[1]===other)[0],nv:id?clubOf(id).short:'',wk:s?s.weak[0].name:''}}}
  const used=c.nights||[],fits=NIGHTS.filter(e=>e.at.split(' ').includes(k)&&!p.ids.includes(e.id)).map(e=>{const g=e.if?e.if(c,p):{};return g?{e,g:g===true?{}:g}:null}).filter(Boolean).filter(x=>!Object.values(x.g).some(v=>v===COACH))
  const list=fits.filter(x=>!used.includes(x.e.id)),own=(list.length?list:fits);if(!own.length)return null
  // What only this evening could bring comes before what could happen anywhere.
  const v=own.map(x=>[x,r()**(1/((x.e.if?1.8:1)*(x.e.at.split(' ').length<2?1.6:1)))]).sort((a,b)=>b[1]-a[1])[0][0],given={},vars={};for(const q in v.g)(/^[zy]$/.test(q)?given:vars)[q]=v.g[q]
  return {id:v.e.id,cast:cast(given),vars}
}
// The club we meet next, if the calendar already knows.
function nextFoe(c){if(onWorld(c))return null;if(c.cupDay?.pre&&c.cupDay.n<PRE.n-1)return c.pre.foes[c.cupDay.n+1].id;const d=c.days?.[c.cupDay?c.round:c.round+1];const m=!c.po&&d?.find(x=>x.includes(US));return m?m.find(x=>x!==US):null}
/* ---------- what the manager can do ---------- */
const partyWords=(c,p,ev,t)=>t.replace(/\{(\w+)\}/g,(x,k)=>ev.cast[k]??{n:p.who.length,lv:clubOf(c.last.vs).short,m:c.last.mom?.name||'',s1:STYLES_KO[ev.vars.s1],s2:STYLES_KO[ev.vars.s2]}[k]??ev.vars[k]??x)
const STYLES_KO=['균형','압박','역습','점유']
function eventNow(c,p=partyOf(c)){
  const ev=p?.ev;if(!ev)return null;const w=t=>partyWords(c,p,ev,t)
  if(ev.id==='mic')return {ev,kind:'mic',t:'첫 곡은 누구에게 맡길까요?',picks:ev.singers.map((n,i)=>[n,ev.songs[i]])}
  if(ev.id==='moan'){const b=ev.vars.bench,i=ev.vars.issue&&c.issues.find(x=>x.id===ev.vars.issue);return {ev,kind:'moan',t:w(b?'{z} 선수가 술기운에 자신의 출전 시간에 대한 불만을 털어놓기 시작했습니다.':'{z} 선수가 술기운에 그동안 쌓인 '+(i?GRIPES[i.kind].name:'이야기')+'을 털어놓기 시작했습니다.'),q:ev.vars.q,picks:moanPicks(c,ev).map(k=>[!b&&MOANS[k].other||MOANS[k].t,k])}}
  if(ev.id==='feud')return {ev,kind:'feud',t:w('{z}, {y} 선수가 테이블 양 끝에 앉았습니다. {why} 이후로 말을 안 합니다. 가운데 {a} 선수만 땀을 흘립니다.'),picks:FEUDTABLE.map(x=>[x.t])}
  if(ev.id==='debate')return {ev,kind:'debate',t:w('냅킨 위에 치킨무로 대형이 그려졌습니다. {a} 선수와 {b} 선수의 목소리가 커집니다.'),talk:[[ev.cast.a,ev.vars.q1],[ev.cast.b,ev.vars.q2]],picks:[[w('{a} 선수 말이 맞다. {s1}이다.')],[w('{b} 선수 말이 맞다. {s2}이다.')],['치킨무를 직접 옮겨 본다'],...(ev.vars.nv?[['다음 상대 얘기로 돌린다']]:[])]}
  const e=NIGHTS.find(e=>e.id===ev.id);if(!e)return null;return {ev,e,kind:'night',t:w(e.t),picks:e.pick.filter(x=>!(x[2]?.treat&&c.treated===c.season)).map(x=>[w(x[0])])}
}
const MOANS={
  listen:{t:'일단 끝까지 들어준다',ok:['50분을 들었습니다. {z} 선수가 "말하니까 풀리네요"라고 했습니다. 고기는 다 식었습니다.','고개를 스무 번 끄덕였습니다. {z} 선수가 마지막에 웃었습니다.'],no:['듣다가 졸았습니다. {z} 선수가 봤습니다. 옆 사람도 봤습니다.','다 듣고 나니 불만이 두 개 더 있었습니다.']},
  frank:{t:'전술적인 이유를 설명한다',other:'솔직하게 이유를 말한다',ok:['물컵으로 자리를 하나씩 짚어 줬습니다. {z} 선수가 "그럼 이해됩니다"라고 했습니다.','숨김없이 말했습니다. {z} 선수가 잔을 들었습니다.'],no:['설명에 물컵이 여섯 개 필요했습니다. {z} 선수는 자기 컵이 없는 걸 발견했습니다.','{z} 선수가 "그건 술 깨고 다시 듣겠습니다"라고 했습니다.']},
  start:{t:'다음 경기 선발을 약속한다',ok:['{z} 선수가 새끼손가락을 내밀었습니다. 테이블 전체가 증인입니다.'],no:[]},
  joke:{t:'건배로 넘긴다',ok:['{z} 선수가 안 웃으려다가 콧바람이 나왔습니다. 풀렸습니다.'],no:['잔은 부딪쳤는데 눈은 안 마주쳤습니다.']},
  praise:{t:'꼭 필요한 선수라고 말한다',ok:['{z} 선수의 어깨가 5cm 올라갔습니다. 방금 한 말을 세 번 더 시켰습니다.'],no:['{z} 선수가 "아까 옆 사람한테도 그러셨잖아요"라고 했습니다.']},
  meal:{t:'제일 맛있는 한 점을 앞에 놔 준다',ok:['{z} 선수가 말을 멈추고 먹었습니다. 그걸로 끝이었습니다.'],no:['먹으면서도 불만은 계속됐습니다. 발음만 안 좋아졌습니다.']},
  flee:{t:'계산하는 척 자리를 피한다',ok:['12분 만에 돌아오니 {z} 선수가 웃고 있었습니다. 옆 사람이 다 들어줬답니다.'],no:['계산대 앞에 12분 서 있었습니다. 계산은 이미 끝나 있었습니다. {z} 선수가 다 봤습니다.','계산하는 척하다가 진짜로 다시 계산했습니다. {z} 선수는 그대로입니다.']}}
// Four ways out, and the one this man would listen to is among them.
function moanPicks(c,ev){const right=temperOf(c,ev.cast.z),mid=ev.vars.bench?'start':['listen','frank'].includes(right)?'joke':right;return ['listen','frank',mid,'flee']}
const FEUDTABLE=[
  {t:'둘 사이에 가서 앉는다',p:.55,ok:['감독 어깨너머로 이야기하다가, 감독이 화장실에 간 사이에 풀었습니다.'],no:['두 사람이 감독에게만 말을 겁니다. 양쪽 귀가 다 바쁩니다.']},
  {t:'계란찜 하나를 둘 앞에 놓는다',p:.6,ok:['{z} 선수가 반을 갈라 {y} 선수 쪽으로 밀었습니다. 화해입니다.'],no:['계란찜 가운데에 선이 생겼습니다. 아주 반듯합니다.']},
  {t:'둘에게 건배사를 같이 시킨다',p:.45,big:true,ok:['한 명이 "할라!" 했고, 3초 뒤에 "피뇨!"가 나왔습니다. 다들 일어났습니다.'],no:['동시에 서로 다른 말을 했습니다. 잔이 공중에서 멈췄습니다.']},
  {t:'못 본 척한다',p:.18,ok:['둘이 알아서 풀었습니다. 가운데 {a} 선수가 제일 고생했습니다.'],no:['{a} 선수가 물을 여섯 잔 마셨습니다. 둘은 그대로입니다.']}]
/* ---------- and what comes of it ---------- */
function partyFx(c,p,x,cast,r=Math.random){
  if(!x)return [];const by=[],add=(t,k)=>by.push([t,k]),sum=(k,v)=>p.sum[k]=(p.sum[k]||0)+v,each=v=>p.who.forEach(n=>{if(member(n)?.on)c.fit[n]=limit(fitOf(c,n)+v,30,100)})
  if(x.mood){p.who.forEach(n=>member(n)?.on&&cheer(c,n,x.mood));sum('mood',x.mood);add(x.mood>.15?'사기 크게 오름':x.mood>0?'사기 오름':'사기 내림',x.mood>0)}
  if(x.warm){c.warm=limit((c.warm||0)+x.warm*.6,-6,20);sum('warm',x.warm);add(x.warm>5?'결속력 크게 오름':x.warm>0?'결속력 오름':'결속력 내림',x.warm>0)}
  if(x.fit){each(x.fit);sum('fit',x.fit);add(x.fit>0?'체력 회복':'체력 하락',x.fit>0)}
  if(x.rest&&cast[x.rest]){c.fit[cast[x.rest]]=limit(fitOf(c,cast[x.rest])+12,30,100);add(cast[x.rest]+' 체력 회복',true)}
  if(x.sharp){p.who.forEach(n=>member(n)?.on&&(c.sharp[n]=Math.round(limit(sharpOf(c,n)+x.sharp,20,100))));add('경기 감각 오름',true)}
  for(const k in x.who||{}){const n=k==='s'?cast.s:cast[k];if(member(n)?.on){cheer(c,n,x.who[k]);if(Math.abs(x.who[k])>.04)add(n+(x.who[k]>0?' 기분 좋음':' 서운함'),x.who[k]>0)}}
  if(x.trust){c.trust=limit(c.trust+x.trust,0,100);add(x.trust>0?'신임 오름':'신임 내림',x.trust>0)}
  if(x.know){const [s,v]=Array.isArray(x.know)?x.know:[c.plan.style,x.know];c.know[s]=Math.min(100,c.know[s]+v);add(STYLES_KO[s]+' 이해도 오름',true)}
  if(x.hype){c.hype=limit(c.hype+x.hype,0,100);add('관중 관심 오름',true)}
  if(x.refund&&p.bill){enter(c,'뒤풀이 비용 돌려받음',p.bill);add('운영비 +'+p.bill+'만 원',true);p.bill=0}
  if(x.money){if(x.money<0&&c.money+x.money<0){add('운영비가 모자라 외상',false);c.trust=limit(c.trust-1,0,100)}else{x.money<0?spend(c,'뒤풀이 추가',-x.money):enter(c,'뒤풀이 벌금',x.money);if(x.money<0)p.bill-=x.money;add('운영비 '+(x.money>0?'+':'')+x.money+'만 원',x.money>0)}}
  if(x.treat)c.treated=c.season;if(x.pub){const k=p.stops.at(-1)?.k;c.pubs[k]=(c.pubs[k]||0)+x.pub;add('단골에 가까워짐',true)}
  if(x.merc&&p.ev?.vars.hid){const q=recOf(c,p.ev.vars.hid);q.bond=limit(q.bond+x.merc,-20,100);add('용병과 친해짐',true)}
  if(x.pal){const [a,b]=x.pal.split(' ').map(k=>cast[k]),w=closer(c,a,b,2);if(a&&b)add(a+', '+b+' 친밀도 오름',true);if(w)p.log.push({w})}
  if(x.leave){p.who=p.who.filter(n=>n!==cast[x.leave]);p.gone.push([cast[x.leave],'집에서 전화가 왔습니다'])}
  return by
}
// One answer. Returns what the page shows: the words and, in words too, what it did.
function partyPick(c,n,r=Math.random){
  const p=partyOf(c),q=eventNow(c,p);if(!q||!q.picks[n])return null
  const {ev,kind}=q,w=t=>partyWords(c,p,ev,t);let text='',by=[],score,say=q.e?.say,good=true
  if(kind==='mic'){
    // The machine is generous, except when it is not.
    const s=ev.singers[n],boss=s==='감독님';score=Math.min(100,Math.round(52+48*Math.sqrt(r())*(.75+.25*r())));const row=SINGS.find(x=>score>=x[0]);text=(boss?'감독님':s+' 선수')+'의 '+ev.songs[n]+', '+score+'점. '+pickOne(row[1],r)
    by=partyFx(c,p,{...row[2],...(boss?{who:undefined,trust:score>=82?3:1}:{})},{s},r);if(!boss){const m=pickOne(tableOf(c,p).filter(x=>x!==s),r);if(m){const x=closer(c,s,m,2);by.push([s+', '+m+' 친밀도 오름',true]);if(x)p.log.push({w:x})}}
    const best=c.song;if(!best||score>best.v)c.song={n:s,v:score,s:c.season,g:ev.songs[n]};p.song={n:s,v:score,g:ev.songs[n]}
    say=boss?(score>=82?'a 감독님 노래 실력을 왜 숨기셨어요 / b 전술보다 노래가 먼저 떠오를 것 같습니다':'a 감독님 '+score+'점 캡처했습니다 / b 이 방에서만 보겠습니다. 이미 다 봤지만요'):score>=95?'a {s} 님 '+score+'점 실화예요? / s 기계가 고장 난 것 같습니다 / b 겸손까지 100점':score<65?'a {s} 님 '+score+'점이었습니다 / s 그 방 기계가 이상했습니다 / b 다른 분들은 멀쩡하던데요':'a {s} 님 노래 아직도 귀에 남아 있습니다 / s 좋은 뜻이죠? / a ...네';ev.cast.s=s
  }else if(kind==='moan'){
    const way=q.picks[n][1],z=ev.cast.z;(p.told??=[]).push(z);const i=ev.vars.issue&&c.issues.find(x=>x.id===ev.vars.issue),m=MOANS[way],right=temperOf(c,z)===way;if(i)i.asked=roundKey(c)
    if(way==='start'){c.promise[z]='start';if(i&&i.kind==='bench')i.vow=true;cheer(c,z,.32);text=w(m.ok[0])+' 다음 경기에 선발로 나와야 지킨 것입니다.';by=[[z+' 기분 좋음',true],['선발 약속',true]];say='z 다음 경기 선발입니다. 감독님이 약속하셨습니다 / a 술 드시고 하신 말씀인데요 / z 녹음했습니다'}
    else{
      const chance=way==='flee'?.25:(right?.9:.45)-(i?[0,0,.06,.14][i.heat]:0),ok=r()<chance;good=ok;text=w(pickOne(ok?m.ok:m.no,r))
      if(ok){cheer(c,z,.26);c.solved=(c.solved||0)+1;by.push([z+' 기분 좋음',true]);if(right&&way!=='flee'){(c.known??={})[z]=true;by.push(['대화법 알아냄: '+TEMPERS[way][0],true])}if(i){resolved(c,i,duoText(i)+'의 '+GRIPES[i.kind].name+'이 뒤풀이에서 풀렸습니다.');by.push(['불만 해소',true])}}
      else{cheer(c,z,way==='flee'?-.16:-.05);by.push([z+' 서운함',false]);if(i&&i.heat<3&&(way==='flee'||r()<.3)){i.heat++;by.push(['불만이 커짐',false])}else if(!i&&(way==='flee'?r()<.7:r()<.25)&&raise(c,'bench',[z],r))by.push(['면담을 원함',false])}
      if(way==='flee')c.trust=limit(c.trust-1,0,100)
      say=ok?'z 아까 제가 말이 많았죠 / a 네. 근데 다들 후련했습니다 / z 저도요':way==='flee'?'z 감독님 계산대에서 뭐 하셨어요? / a 카드가 무거우셨나 봐요':'z 아까 한 말은 술 때문이 아닙니다 / a 더 무섭네요'
    }
  }else if(kind==='feud'){
    const f=c.issues.find(x=>x.id===ev.vars.issue),m=FEUDTABLE[n],ok=r()<m.p-(f?[0,0,.06,.14][f.heat]:0);good=ok;text=w(pickOne(ok?m.ok:m.no,r));if(f)f.asked=roundKey(c)
    if(ok&&f){c.solved=(c.solved||0)+1;f.who.forEach(x=>cheer(c,x,.22));resolved(c,f,duoText(f)+'가 뒤풀이에서 화해했습니다.');by=[['불화 해소',true],...partyFx(c,p,{warm:m.big?7:4},{},r)];closer(c,ev.cast.z,ev.cast.y,2);say='z 지금 {y} 님이랑 같은 택시입니다 / a 같은 방향이세요? / y 반대 방향입니다'}
    else{if(f&&n!==3&&f.heat<3&&r()<.3){f.heat++;by.push(['사이가 더 나빠짐',false])}else by.push(['아직 안 풀림',false]);say='a 아까 가운데 앉았던 사람입니다. 목이 아픕니다 / b 양쪽 다 보느라고요?'}
  }else if(kind==='debate'){
    const {s1,s2,nv,wk}=ev.vars,{a,b}=ev.cast
    if(n<2){const s=n?s2:s1,me=n?b:a,it=n?a:b;text=me+' 선수가 냅킨을 접어 지갑에 넣었습니다. '+it+' 선수는 치킨무를 먹어 버렸습니다.';by=partyFx(c,p,{know:[s,n?8:7],who:{a:n?-.05:.12,b:n?.12:-.05}},ev.cast,r);say=n?'b 감독님이 제 전술 채택하셨습니다 / a 술자리 채택은 무효입니다':'a 역시 감독님은 아십니다 / b 다음 치킨집에서 다시 붙죠'}
    else if(n===2){const ok=r()<.55;good=ok;text=ok?'"아, 이거네"라는 말이 세 번 나왔습니다. 그중 한 번은 진심이었습니다.':'옮기던 치킨무를 '+a+' 선수가 먹었습니다. 대형에 구멍이 났습니다.';by=[...partyFx(c,p,{know:[s1,ok?5:2]},ev.cast,r),...partyFx(c,p,ok?{know:[s2,5],trust:2}:{mood:.08},ev.cast,r)];say='a 아까 냅킨 누가 가져가셨어요? / b 입 닦았는데요 / a 그게 다음 경기 전술이었습니다'}
    else{text='김선엽 분석관이 휴대폰을 꺼냈습니다. "'+josa(nv,'은','는')+' '+wk+' 쪽이 약합니다." 냅킨에 크게 적어 뒀습니다.';by=partyFx(c,p,{know:3,sharp:3},ev.cast,r);say='S '+nv+' 분석 자료 올립니다. 양념이 조금 묻었습니다 / a 제일 중요한 데 묻었는데요'}
  }else{
    const x=q.e.pick.filter(x=>!(x[2]?.treat&&c.treated===c.season))[n];if(typeof x[1]==='number'){good=r()<x[1];const [t,fx]=good?x[2]:x[3];text=w(t);by=partyFx(c,p,fx,ev.cast,r)}else{text=w(x[1]);by=partyFx(c,p,x[2],ev.cast,r)}
  }
  p.log.push({q:q.t,a:kind==='mic'?null:q.picks[n][0],t:text,by,score,good});p.ids.push(ev.id);c.nights=[...(c.nights||[]),ev.id].slice(-12);p.ev=null;if(p.at==='home')p.over=true
  if(say)partySay(c,say,ev.cast,r)
  // The room at the karaoke has one more thing in store.
  if(kind==='mic'&&r()<.7)p.ev=nightEvent(c,p,'song',r)
  medals(c);stepped(c,'supper');return p.log.at(-1)
}
const canSing=c=>{const p=partyOf(c);return !!p&&!p.over&&!p.ev&&p.at!=='home'&&p.at!=='song'&&placeCost(c,'song')<=Math.max(0,c.money)}
function partySong(c,r=Math.random){
  const p=partyOf(c);if(!canSing(c))return null;const cost=placeCost(c,'song');spend(c,'노래방 2차',cost);p.bill+=cost;p.at='song'
  // Half of the husbands who had stayed now look at the time.
  for(const n of [...p.who])if(n!==COACH&&p.who.length>5&&r()<(DADS.includes(n)?.7:HUSBANDS.includes(n)?.5:.22)){p.who=p.who.filter(x=>x!==n);p.gone.push([n,pickOne(['1차까지만이라고 했습니다. 정말이었습니다','노래방 앞에서 사라졌습니다','"화장실만"이라고 하고 택시를 탔습니다','내일의 자신을 위해 먼저 갔습니다'],r)])}
  stopAt(c,p,'song',r);partyChat(c,'song',r);stepped(c,'supper');return p
}
function partyEnd(c){const p=partyOf(c);if(p&&!p.ev)p.over=true;return p}
// Nobody waited for the manager: whatever was going on sorted itself out, not always well.
function partySettle(c,r=Math.random){
  const p=partyOf(c);if(!p||p.over)return;const ev=p.ev;if(ev&&(ev.id==='moan'||ev.id==='feud')){cheer(c,ev.cast.z,-.06);const i=c.issues.find(x=>x.id===ev.vars.issue);if(i&&i.heat<3&&r()<.3)i.heat++}
  p.ev=null;p.over=true
}
// The old call: a place, by name or by its number in older saves.
const supper=(c,k,r=Math.random)=>partyGo(c,typeof k==='number'?OLD_PLACES[k]:k,r)
const supperKey=c=>{const k=c.last?.supper;return typeof k==='number'?OLD_PLACES[k]:k}
/* ---------- what the chat hears ---------- */
const TABLETALK={
  store:['a 컵라면 물 붓고 3분인데 2분에 먹은 사람 누구예요 / b 저요. 바삭합니다','a 파라솔 자리 하나 남았습니다 / o 저 지금 가면 있어요? / a 방금 b 님이 다리 올리셨습니다','a (삼각김밥 포장 뜯다가 김 찢어진 사진) / b 실력이 거기서 나옵니다','a 바나나우유 마지막 하나 제가 샀습니다 / b 저 지금 냉장고 앞인데요 / a 압니다','a 편의점 앞에서 {n}명이 스트레칭하니까 사장님이 나와 보셨어요 / b 체조 모임인 줄 아셨대요'],
  soup:['a (깍두기 사진) / o 저 지금 가면 있어요? / a 깍두기는 있어요','a 국물 한 입 먹고 다들 말이 없어졌습니다 / b 말하면 식어요','a 이모님이 저희 보고 배구팀이냐고 하셨습니다 / b 키 작은 배구팀이요?','a 뚝배기에 혀 데었습니다 / b 매번 데시잖아요 / a 매번 맛있잖아요','a 공깃밥 뚜껑 열다가 제 이름 부르는 소리 들었어요 / b 추가 주문하는 소리였습니다'],
  grill:['a 고기 굽는 사람 따로 있고 먹는 사람 따로 있습니다 / b (빈 접시 사진)','a (연기 때문에 아무것도 안 보이는 사진) / o 뭐예요 이거 / a 저희입니다','a 상추 리필 여섯 번째입니다 / b 고기는요? / a 그건 회비라서요','a 제가 구운 고기를 왜 다 b 님이 드세요 / b 식을까 봐요','a 옷에 고기 냄새 배었는데 이대로 지하철 탑니다 / o 옆자리 비겠네요 / a 앉아서 갑니다'],
  chicken:['a 맥주 짠 하는 소리 단톡방까지 들리죠? / b 경기 복기하는데 다들 자기만 잘했대요 / o 부럽다...','a 치킨무가 모자랍니다. 전술판이 커져서요 / b 우측 윙 누가 드셨어요','a 다리 드신 분 자수하세요 / b (뼈만 있는 사진)','a 양념이냐 후라이드냐로 20분째입니다 / b 반반 시키면 되잖아요 / a 그 반을 두고 싸웁니다','a 사장님이 서비스로 똥집 주셨습니다 / o 아직 남았어요? / a 사진은 남았습니다'],
  song:['a (탬버린 소리만 나는 영상) / o 거기 어디예요 / b 7번 방이요 / o 자는데 깼습니다','a 이 방 서비스 시간이 정규 시간보다 깁니다 / b 사장님이 저희 팬이래요 / a 아까는 아니셨어요','a 목이 안 나옵니다. 문자로 하겠습니다 / b 방금까지 부르고 계셨는데요','a 예약 목록 누가 지웠어요? / b 같은 노래가 여섯 번 있길래요 / a 그거 다 저예요','a 마이크 하나 안 돌려주시는 분 있습니다 / b 조금만요. 이 부분이 중요합니다','a 간주 점프 누른 사람 나오세요 / b 간주에서 춤추시길래 위험해 보였습니다','a 탬버린 치는데 박자가 저만 맞아요 / b 혼자 다른 노래 하고 계십니다'],
  home:['a 주차장에서 5분만 얘기하자던 분들 아직 거기죠? / b 네. 45분 됐습니다','a 집 도착했습니다 / b 저는 아직 신발 벗는 중입니다. 20분째요','a 다들 잘 들어가셨어요? / b 네. 근데 제 가방이 안 들어왔습니다 / a 그거 제가 메고 왔네요','a 씻고 누웠는데 다리가 아직 뛰고 있습니다 / b 경기 때 그렇게 뛰시지'],
  bus:['a 버스에서 코 고는 분 녹음했습니다 / b 지우세요','a 휴게소에서 {n}명 내렸는데 한 명 덜 탔습니다 / b 저 여기 있어요 / a 그럼 누구지','a 창가 자리 분들 유리에 머리 자국 났습니다 / b 전술 생각하다 그랬습니다. 눈 감고요']}
// The lines go under the match talk with the hour they were written; the room picks up whatever is new.
function partySay(c,line,cast,r){
  const l=c.last,list=chatOf(c),off=c.day.out.filter(o=>!o.hurt&&member(o.name)),us=mix(tableOf(c,l.party).filter(n=>member(n)),r),who={K:COACH,L:'이동현',D:'이도원',S:'김선엽',o:off.length?pickOne(off,r).name:null,...cast};let t=Math.max(hourOf(c)*60+190,...list.filter(m=>m.late).map(m=>m.m+4))+Math.floor(r()*20)
  for(const k of 'abd')if(!who[k]||!member(who[k]))who[k]=us.find(n=>!Object.values(who).includes(n))||us[0];if(!who.o)who.o=us.at(-1);if(who.s==='감독님')delete who.s
  const rows=line.split(' / ').map(x=>[who[x[0]],x.slice(2).replace('{n}',l.party.who.length).replace(/\{(\w)\}/g,(m,k)=>who[k]||'감독님').replace(/\b([ab]) 님/g,(m,k)=>who[k]+' 님')]);if(rows.some(x=>!x[0]))return
  const st={said:0};rows.forEach((x,i)=>x[2]=mind(x[0],x[1],{prev:rows.slice(0,i).findLast(y=>y[0]!==x[0])?.[0],next:rows.slice(i+1).find(y=>y[0]!==x[0])?.[0]},r,st));if(typeof accent==='function')rows.forEach(x=>x[2]=[accent(x[0],x[2][0],r,x[2][1])]);rows.forEach(x=>x[2]=x[2][0])
  rows.forEach(([name,,text])=>{t+=Math.floor(r()*4);list.push({name,text,m:t,at:clockText(t),left:Math.floor(r()*5),late:true})});l.chat=list
}
function partyChat(c,k,r){const used=c.tables||[],l=k==='home'&&c.league===1?TABLETALK.bus:TABLETALK[k],t=mix(l,r).sort((a,b)=>used.indexOf(tagOf(a))-used.indexOf(tagOf(b)))[0];c.tables=[...used.filter(x=>x!==tagOf(t)),tagOf(t)].slice(-24);partySay(c,t,{},r)}
/* ---------- the week after ---------- */
// The warmth of an evening wears off; what two of them have become to each other stays.
ONSTEP.push((c,what)=>{if(what==='day'&&c.warm)c.warm=Math.abs(c.warm)<.6?0:+(c.warm*.66).toFixed(2);if(what==='end')partySettle(c)})
MEDALS.push(['pub10','벽에 걸린 사진','한 가게에 열 번 간다',c=>Object.values(c.pubs||{}).some(v=>v>=10)],['sing95','팡파레','노래방에서 95점을 넘긴다',c=>(c.song?.v||0)>=95],['heart3','술자리 상담가','뒤풀이에서 불만이나 불화를 세 번 푼다',c=>(c.solved||0)>2])
