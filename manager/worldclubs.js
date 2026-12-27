/* 세계 풋살 챔피언스컵의 해외 일곱 구단: 선수단과 싸우는 방식. 대회에 나갈 때만 불러옵니다 (이름과 전력은 world.js). 실제 구단에서 분위기만 빌린 패러디이고, 선수는 모두 말장난으로 지은 가상 인물입니다.
   edge 는 구단의 장단점, way 는 평소 싸우는 방식. shape 대형, style 0 균형 1 압박 2 역습 3 점유.
   men: [이름, 전체 이름, 포지션, 역할, 능력 가감, 피부, 머리색, 머리 모양, 개인 지침]. 역할 A 에이스, C 주장, Y 유망주, V 베테랑. */
const WORLD_SKIN=['#ffffff','#f1d6bd','#d9ae8a','#b98560','#8f5f42','#6d4630'],WORLD_HAIR=['#17161a','#2b1c14','#4b3020','#7a5230','#c79a52','#8d8a86','#d9d4c8']
const WORLD_MORE={
  sporting:{boss:'perfect',
    note:'세계 최강의 현역 챔피언. 갓 구운 파이처럼 뜨겁게 달려듭니다.',edge:{tck:2,twk:2,sta:1,acc:1,pst:-5,con:-1},
    hint:'전방압박이 강하지만 압박을 벗어나면 수비 뒷공간이 크게 열립니다. 물러서면 계속 맞습니다. 우리도 라인을 올리고 같이 압박하는 편이 낫습니다.',strong:'전방압박, 공수 전환',weak:'수비 뒷공간',
    way:{shape:1,pattern:'rotate',defence:'man',orders:{press:1,line:1,tempo:1,set:'cut'}},
    men:[['칸셀로션','주앙 칸셀로션','수비','','pas+2,dri+2,mar-1',2,1,1],['후벵디저트','후벵 디저트','수비','V','tck+2,pst+3,spd-4',1,2,0],['페르난된장','브루누 페르난된장','미드','C','pas+2,vis+2,lng+2,twk+1',1,2,1],['비티냐옹','비티냐옹','미드','','tch+2,agi+3,str-3',1,1,2],['호날두유','크리스티아누 호날두유','공격','A','fin+3,imp+3,hea+3,twk-3',2,0,1],
      ['페페로니','페페로니 산투스','수비','','str+3,tck+2,con-3',4,0,0],['누누텔라','누누 텔라','미드','','spd+2,sta+2',3,0,2],['고구마스','디오구 고구마스','공격','','str+2,mov+2,dri-2',2,1,0],['에그타르투','에그 타르투','미드','Y','dri+3,acc+2,dec-3',1,3,2],['레앙꼬빵','하파 레앙꼬빵','공격','Y','spd+3,dri+2,dec-3',4,0,2]]},
  parmasan:{boss:'tactician',
    note:'세계대회 3연패 뒤 왕좌를 뺏긴 전 챔피언. 오래 숙성돼 깊습니다.',edge:{pas:3,vis:2,tch:1,dec:1,str:-4,spd:-3},
    hint:'공을 오래 돌리지만 몸싸움과 스피드가 약합니다. 앞에서부터 강하게 압박하거나, 지역수비로 가운데를 막으세요. 내려서서 역습만 노리면 공을 못 만집니다.',strong:'패스, 공간 창출',weak:'몸싸움, 속도',
    way:{shape:0,pattern:'rotate',defence:'zone',orders:{keeper:-1,width:1,set:'short'}},
    men:[['체다르','이반 체다르','수비','','pas+2,vis+1',1,2,0],['카망베르토','카망베르토 디아스','수비','V','pst+3,dec+3,spd-3',1,5,1],['고르곤졸라','마르코 고르곤졸라','미드','A','pas+3,vis+3,tch+2,tck-2',1,1,2],['리코타르','리코 타르','미드','C','twk+3,pas+1,sta+1',2,1,1],['모차렐라몬','라몬 모차렐라몬','공격','','fin+2,tch+2,mov+1',1,2,1],
      ['브리에토','브리에토 가르시아','수비','','mar+2,tck+1',1,3,0],['그라나다노','파블로 그라나다노','미드','','lng+3,pas+1',2,0,0],['에멘탈레스','빅토르 에멘탈레스','공격','','mov+3,fin+1,str-1',1,4,1],['스트링고메스','스트링 고메스','미드','Y','agi+3,dri+3,dec-3,str-2',2,1,2],['크림치즈코','프란 크림치즈코','공격','','str+3,hea+2,agi-2',1,2,0]]},
  barcelonamul:{boss:'possess',
    note:'아름다운 풋살을 추구하는 명문. 공을 조물조물 무치듯 돌립니다.',edge:{pas:3,tch:3,agi:1,str:-4,tck:-3,spd:-1},
    hint:'짧은 패스만 고집합니다. 지역수비로 가운데를 좁히면 길을 잃습니다. 뒤로 물러서서 기다리면 오히려 당합니다.',strong:'짧은 패스, 첫 터치',weak:'몸싸움, 역습 수비',
    way:{shape:5,pattern:'para',defence:'zone',orders:{keeper:-1,tempo:1,width:-1,finish:-1,set:'short'}},
    men:[['피케이크','제라르 피케이크','수비','','pas+2,hea+2,spd-2',1,2,0],['부스케찹','세르히오 부스케찹','수비','C','vis+3,dec+3,pas+2,spd-3',1,0,0],['이니에스타벅스','안드레스 이니에스타벅스','미드','A','tch+3,vis+3,dri+2,pas+2,str-2',0,3,0],['페드리카노','페드리카노','미드','Y','pas+2,sta+2,vis+1,fin-2',1,1,2],['콩나물레스','카를레스 콩나물레스','공격','','mov+3,fin+1,str-2',1,2,1],
      ['푸욜무김치','카를 푸욜무김치','수비','V','tck+4,imp+3,twk+2,pas-2',2,1,2],['시금치아고','시금 치아고','미드','','pas+2,dri+2',3,0,1],['고사리오','마리오 고사리오','공격','','fin+2,acc+1',2,0,0],['도라지르디','도라 지르디','미드','','tck+2,sta+2',1,2,1],['비빔밥티','비빔 밥티','공격','Y','dri+3,agi+2,dec-3',4,0,2]]},
  bapjoeva:{boss:'allout',
    note:'남미 최다 우승팀. 배가 고플수록 슛이 세집니다.',edge:{lng:3,fin:2,str:1,dri:1,mar:-4,pst:-3},
    hint:'슛은 무섭지만 대인 마크가 헐겁습니다. 앞에서 달려들면 돌파당하니, 자리를 지키면서 하던 대로 하는 게 가장 낫습니다.',strong:'중거리 슛, 마무리',weak:'대인 마크, 위치 선정',
    way:{shape:2,pattern:'rotate',defence:'man',orders:{finish:1,free:1,tempo:1,set:'cut'}},
    men:[['카를로스팸','호베르투 카를로스팸','수비','C','lng+4,spd+2,tch-3,mar-2',3,0,0],['카푸치노','마르쿠스 카푸치노','수비','V','sta+3,pas+1,spd+1',3,0,2],['카카오','히카르두 카카오','미드','','spd+2,dri+2,fin+2,tck-2',1,1,1],['둥가래떡','둥 가래떡','미드','','tck+3,twk+2,dri-3',2,2,0],['호나우딩요구르트','호나우딩 요구르트','공격','A','dri+4,tch+3,vis+3,sta-3',4,0,2,{solo:1}],
      ['루시우동','루시 우동','수비','','str+3,tck+2',3,0,0],['주니뉴룽지','주니뉴 룽지','미드','','lng+4,pas+2,acc-2',2,1,1],['아드리아노른자','아드리아 노른자','공격','','lng+3,str+3,con-3',4,0,0,{shot:1}],['밥치스타','주앙 밥치스타','미드','Y','acc+3,dri+2,dec-3',4,0,2],['호나우동','호나 우동','공격','','fin+3,acc+2,sta-3',3,0,0]]},
  magnum:{boss:'freehand',
    note:'이기는 것만큼 관중을 웃기는 데 진심인 팀. 후반에는 조금 녹습니다.',edge:{dri:4,agi:2,tch:1,acc:1,tck:-4,mar:-3,twk:-2,sta:-2},
    hint:'개인 돌파에 능하지만 수비 복귀가 늦습니다. 지역수비로 돌파 길을 막고, 뺏으면 급하지 않게 돌리세요.',strong:'드리블, 개인기',weak:'수비 복귀, 조직력',
    way:{shape:2,pattern:'wing',defence:'man',orders:{free:1,width:1,set:'short'}},
    men:[['알베스크림','다니 알베스크림','수비','V','pas+2,dri+2,spd+1,mar-2',3,0,0],['마르셀로콘','마르셀 로콘','수비','','dri+3,tch+2,mar-2',3,0,2,{push:1}],['빙수티뉴','필리피 빙수티뉴','미드','','lng+3,vis+2',1,1,0],['오스카라멜','오스 카라멜','미드','C','pas+2,twk+4,dec+2',1,2,1],['네이마늘','네이마늘','공격','A','dri+4,agi+3,fin+2,twk-2',2,1,1,{solo:1,back:-1}],
      ['치아구바스켓','치아구 바스켓','수비','','tck+4,mar+3,dri-3',4,0,0],['파우케타르트','루카스 파우케타르트','미드','','dri+2,sta+2',2,0,1],['주니어네이버','비니시우스 주니어네이버','공격','Y','spd+4,acc+3,dri+2,fin-3',5,0,0,{solo:1,back:-1}],['호빙뇨끼','호빙 뇨끼','공격','','dri+3,agi+2,con-3',4,0,0,{back:-1}],['슬러시우','슬러 시우','미드','','spd+1,tch+1',3,0,2]]},
  internet:{boss:'datum',
    note:'전술 분석이 뛰어난 전통 명문. 상대 단톡방까지 읽고 온다는 소문이 있습니다.',edge:{mar:3,dec:2,pas:2,tck:1,dri:-3,sta:-3},
    hint:'세트피스와 대인 마크가 정확하지만 정해진 대로만 움직입니다. 라인을 올려 강하게 압박하면 계산이 늦어집니다.',strong:'세트피스, 대인 마크',weak:'개인 돌파, 후반 체력',
    way:{shape:4,pattern:'direct',defence:'man',orders:{tempo:1,set:'far',tackle:-1}},
    men:[['랜카르바할','다니 랜카르바할','수비','','tck+2,spd+1',1,2,0],['백신토','하신 백신토','수비','C','mar+3,pst+3,dec+1',1,1,0],['공유기예르모','공유 기예르모','미드','A','vis+3,pas+3,dec+2,spd-2',1,2,1],['로그인데스','로그 인데스','미드','','tck+2,sta+2',2,0,1],['다운로드리고','다운 로드리고','공격','','fin+3,mov+2',1,1,1],
      ['방화벽타자르','방화 벽타자르','수비','V','str+3,mar+3,spd-3',2,5,0],['검색알론소','검색 알론소','미드','','lng+3,pas+2,acc-2',1,3,1],['스트리밍고','스트리 밍고','공격','','spd+3,con-3',4,0,2],['와이파이뇨','라울 와이파이뇨','미드','Y','acc+3,agi+2,con-4',2,0,2],['토레스크롤','토레 스크롤','공격','','hea+3,mov+2,tch-2',0,4,1]]},
  nagoya:{boss:'rulebook',
    note:'아시아 최강의 프로 구단이자 우리의 라이벌. 지치는 법을 모릅니다.',edge:{sta:3,twk:3,pas:1,str:-4,fin:-1,hea:-3},
    hint:'많이 뛰고 원터치로 돌립니다. 대신 몸싸움에 약합니다. 라인을 올려 바짝 압박하면 원터치가 흔들립니다. 물러서면 계속 끌려다닙니다.',strong:'활동량, 조직력',weak:'몸싸움, 결정력',
    way:{shape:0,pattern:'para',defence:'mix',orders:{tempo:1,press:1,free:-1,set:'short'}},
    men:[['와사비타케시','와사비 타케시','수비','','tck+3,imp+3,con-1',0,0,0],['온천하루키','온천 하루키','수비','V','pst+3,dec+3,spd-3',0,5,1],['미야자키하야쿠','미야자키 하야쿠','미드','A','spd+3,acc+3,dri+2,str-2',0,0,2],['스즈키오뎅','스즈키 오뎅','미드','C','pas+2,twk+2,sta+2',0,0,1],['다나카마시따','다나카 마시따','공격','','fin+4,mov+2',0,1,1],
      ['우에다사우나','우에다 사우나','수비','','sta+3,mar+1',0,0,0],['나카무라면','나카무 라면','미드','','lng+3,vis+2',0,0,0],['이토모자라','이토 모자라','공격','','mov+3,fin-3,sta+2',0,3,2],['유카타로','유카 타로','미드','Y','agi+3,dri+2,dec-3',0,4,2],['혼다시마','혼다 시마','공격','','lng+3,str+2,spd-2',0,0,1]]}
}
WORLD_CLUBS.forEach(c=>Object.assign(c,WORLD_MORE[c.id]))
const WORLD_ROLES={A:'에이스',C:'주장',Y:'유망주',V:'베테랑'}
// Everybody has something he is good at and something he is not. Nothing goes past 19: the engine keeps its own scale.
const WORLD_BENT={A:{all:1.3},C:{all:.5,dec:1.5,twk:1.5,con:1},Y:{all:-.9,acc:1.5,sta:1,con:-1.5},V:{all:0,dec:1.5,pst:1,sta:-2.5,acc:-1.5}}
function worldSquad(club){
  const r=seeded(club.id+'wfcc');let no=0,ten=0;const spare=mix([2,3,4,5,6,7,8,9,10,11,13,14,16,17,19,20,21,23,27,30,77,88],r).filter(n=>n!==10)
  return club.men.map(([name,full,pos,tag,bent,,,,duty],i)=>{
    const add={};for(const b of bent.split(',')){const m=b.match(/^(\w+)([+-]\d+)$/);add[m[1]]=+m[2]}
    const role=WORLD_BENT[tag]||{all:0},at={};for(const k of AT_KEYS)at[k]=Math.round(limit(club.level+(i<5?.45:-.75)+role.all+(role[k]||0)+(LEAN[pos][k]||0)*.8+(club.edge[k]||0)+(add[k]||0)+(r()+r()-1)*1.6,3,19))
    at.pow=at.lng;at.hea=Math.round(limit((at.str+at.mov)/2+(club.edge.hea||0)+(add.hea||0),3,19));no=tag==='A'&&!ten?(ten=10):spare.pop()
    return {id:-1-i,rival:true,name,full,tag,no,pos,at,raw:at,n:1,tier:0,ca:Math.round(abilityOf(pos,at)),role:pos,roles:[],f:at.fin,p:Math.round(.6*at.pas+.4*at.vis),engine:engineOf(at),energy:100,...(duty?{own:duty}:{})}
  })
}
// What a man looks like: skin and hair for the 3D figure, build, and a drawing for the page.
const WORLD_LOOKS=Object.fromEntries(WORLD_CLUBS.flatMap(c=>c.men.map(([name,,pos,,bent,skin,hair,cut])=>{const h=[...name].reduce((a,x)=>(a*31+x.charCodeAt(0))>>>0,7);return [name,{skin:WORLD_SKIN[skin],hair:WORLD_HAIR[hair],cut,tall:.97+(h>>3)%7*.012,girth:/str\+/.test(bent)?1.07:/str-|agi\+/.test(bent)?.95:1}]})))
const worldFace=(club,man)=>{const i=club.men.findIndex(m=>m[0]===man),m=club.men[i],h=[...man].reduce((a,x)=>(a*33+x.charCodeAt(0))>>>0,5),tone=['#f0c9a6','#e9bd97','#d8a67c','#b67f58','#8c5b3d','#6b442e'][m[5]];return mercFace({name:man,look:{skin:tone,hair:WORLD_HAIR[m[6]],cut:['buzz','part','curly'][m[7]]&&(m[7]===0?['buzz','short'][h%2]:m[7]===1?['part','short'][h%2]:['curly','messy','perm'][h%3]),gear:'none',tint:club.kit,mouth:['smile','flat','grin'][h%3],shirt:club.kit,trim:'#ffffff',glasses:m[3]==='V'&&h%2?1:0}})}
