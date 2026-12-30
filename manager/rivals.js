/* Leagues and clubs of the career. Local clubs are kitchen puns; FK clubs keep the real region with a made-up name. */
const LEAGUES=['동네풋살','FK리그2','FK리그1']
const RULES=[['1위 자동 승격','2위 승격 플레이오프'],['1위 자동 승격','2위 승격 플레이오프','7위 잔류 플레이오프','8위 동네풋살로 강등'],['1위 우승','5위 잔류 플레이오프','6위 FK리그2로 강등']]
/* short: name in the commentary. kit: shirt colour. play: 0 균형, 1 압박, 2 역습, 3 점유. level: average ability on the 1-20 scale.
   edge: what the squad is good or bad at. Clubs stand strongest first.
   할라피뇨 are the underdogs: a middling side among the locals, and every rung above is a class higher. */
const CLUBS=[
  [
    {id:'mara',name:'레알 마라탕',short:'마라탕',kit:'#b3151b',note:'우승 후보. 맵게 압박하고 끝까지 안 식음',play:1,level:14.4,edge:{sta:2,fin:1},squad:'옥수면 고수진 백목희 숙주원 분모자 정마라 청경채 한도초'},
    {id:'cream',name:'크림에이터즈 FC',short:'크림',kit:'#c05a7c',note:'발끝이 부드러운 예술파. 멋없는 골은 안 넣음',play:3,level:13.9,edge:{pas:2,tch:2,tck:-2},squad:'고해상 배경우 서예술 류색채 표지안 신래어 포토섭 한붓'},
    {id:'pulppang',name:'리버풀빵',short:'풀빵',kit:'#d9721c',note:'겉은 바삭, 역습은 뜨거움. 방심하면 입천장 다침',play:2,level:13.5,edge:{acc:2,spd:2,pas:-1},squad:'반죽호 천원만 구운겸 노릇한 국화영 오븐석 팥대장 슈크림'},
    {id:'yubu',name:'유부투스',short:'유부',kit:'#8a4d20',note:'속이 꽉 찬 수비. 대신 발이 느림',play:0,level:13,edge:{tck:3,mar:3,spd:-3},squad:'조림식 밥알찬 단무진 우엉재 김말이 초대리 참기름 유부남'},
    {id:'toast',name:'토스트넘',short:'토스트',kit:'#c79a12',note:'아침엔 강한데 후반 되면 눅눅해짐',play:1,level:12.4,edge:{sta:-5,acc:1},squad:'식빵만 양배추 계란호 치즈훈 버터진 설탕수 케첩준 잼있나'}
  ],
  [
    {id:'jeonju',name:'전주비빔풋살구단',short:'전주',kit:'#b8411c',note:'재료가 잘 섞인 팀. 어디로 와도 고루 강함',play:3,level:15.1,edge:{pas:1,twk:2},squad:'고추장 나물희 돌솥밥 참기룡'},
    {id:'gumi',name:'구미 반도체 FS',short:'구미',kit:'#24406e',note:'패스 오차 0.1나노. 한 명 빠지면 라인이 멈춤',play:3,level:14.8,edge:{pas:2,vis:2,str:-2},squad:'공정한 나노준 전류진 웨이퍼'},
    {id:'daegu',name:'대구 찜통 FS',short:'대구',kit:'#c4431d',note:'더위에 단련된 체력. 숨 막히는 압박',play:1,level:14.5,edge:{sta:3,fin:-1},squad:'한여름 땀범석 온도계 부채왕'},
    {id:'gunsan',name:'군산 짬뽕 FS',short:'군산',kit:'#a5181c',note:'국물이 진한 역습. 뒤끝도 얼큰함',play:2,level:14.2,edge:{fin:2,mar:-1},squad:'홍합찬 오징호 면발장 불맛준'},
    {id:'namdong',name:'인천남동 칼퇴클럽',short:'남동',kit:'#1c5f8f',note:'퇴근 속도 그대로 역습. 연장은 거부함',play:2,level:13.9,edge:{acc:3,sta:-3},squad:'정시퇴 육시땡 연차왕 반차민'},
    {id:'cheongju',name:'청주 삼겹 FS',short:'청주',kit:'#c0566a',note:'세 겹 수비. 뒤집을 때를 기다림',play:0,level:13.7,edge:{str:3,mar:2,agi:-2},squad:'상추쌈 목살진 마늘찬 껍데기'},
    {id:'jecheon',name:'제천 약초클럽',short:'제천',kit:'#6b4a86',note:'다쳐도 금방 낫는 팀. 화려하진 않음',play:0,level:13.6,edge:{sta:2,dri:-2},squad:'인삼수 당귀남 감초연 황기석'},
    {id:'eunpyeong',name:'서울은평 등산회',short:'은평',kit:'#2a6fa8',note:'경기보다 끝나고 막걸리가 진심',play:0,level:13.3,edge:{sta:3,spd:-2},squad:'정상석 하산길 오이찬 막걸리'}
  ],
  [
    {id:'gyeonggi',name:'경기 광역버스 FS',short:'경기',kit:'#a31621',note:'1부 최강. 배차 간격만큼 정확한 패스',play:3,level:15.8,edge:{pas:2,dec:2},squad:'입석금 환승구 종점만 배차진'},
    {id:'nowon',name:'노원 문제집 FS',short:'노원',kit:'#27356b',note:'상대 분석이 만점. 같은 실수를 두 번 안 함',play:0,level:15.3,edge:{dec:3,vis:1},squad:'정답률 수능왕 일타강 오답노'},
    {id:'goyang',name:'고양이풋살클럽',short:'고양',kit:'#3a3340',note:'착지가 완벽한 순발력. 기분파',play:2,level:15,edge:{agi:4,twk:-2},squad:'냥냥권 추르만 꼬리찬 박스왕'},
    {id:'gangwon',name:'강원 감자 FS',short:'강원',kit:'#8b5a1e',note:'포슬포슬해 보여도 몸싸움은 돌덩이',play:1,level:14.7,edge:{str:4,agi:-1},squad:'강판석 옹심이 감자진 찐감진'},
    {id:'hwaseong',name:'화성인 FS',short:'화성',kit:'#c2561d',note:'지구인이 예측 못 하는 드리블',play:2,level:14.5,edge:{dri:3,twk:-1},squad:'외계호 비행접 안테나 중력권'},
    {id:'yongin',name:'용인 롤러코스터 FS',short:'용인',kit:'#6a2c86',note:'잘하는 날과 못하는 날의 낙차가 큼',play:1,level:14.2,edge:{fin:2,con:-4},squad:'급하강 안전바 비명수 대기줄'}
  ]
]
const clubOf=id=>CLUBS.flat().find(c=>c.id===id)||(typeof worldClub==='function'?worldClub(id):undefined)
/* Crests are drawn as files in crests/, lettering included. */
// World champions wear a gold star over the crest, up to three.
const starsOn=()=>typeof career!=='undefined'&&career?.world?Math.min(3,worldStars(career)):0
const crestSrc=id=>'crests/'+id+(id==='jalapeno'&&starsOn()?'-s'+starsOn():'')+'.svg'
const crest=id=>'<img class="crest" src="'+crestSrc(id)+'" alt="">'
