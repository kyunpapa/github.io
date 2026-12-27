/* 상대 팀 매너와 악연. Every club has a manner mark and a habit or two besides its football, and remembers what happened between us.
   Rules and words only, no page code. 버릇을 바꾸려면 HABITS_OF 만 고치면 됩니다. */
const CLUBHABITS={
  rough:{name:'유독 몸싸움이 거친 팀',tag:'거친 몸싸움',d:-1.3,effect:'태클이 많고 다칠 위험이 커집니다'},
  protest:{name:'심판 판정에 매번 항의하는 팀',tag:'상습 항의',d:-.9,effect:'신경전에 집중력이 조금 흐트러집니다'},
  ringer:{name:'초보팀이라면서 선출을 데려오는 팀',tag:'선출 숨기기',d:-1.1,effect:'가끔 말도 안 되게 잘하는 사람이 한 명 있습니다'},
  hired:{name:'용병이 정회원보다 많은 팀',tag:'용병 군단',d:-.8,effect:'용병을 데려올 때가 많습니다'},
  late:{name:'경기 시작 시간을 안 지키는 팀',tag:'상습 지각',d:-.8,effect:'킥오프가 밀릴 때가 많습니다'},
  rematch:{name:'지면 재매치를 요구하는 팀',tag:'재매치 요구',d:-.6,effect:'이기고 나면 한 판 더 하자고 합니다'},
  sns:{name:'인스타에 이긴 경기만 올리는 팀',tag:'편집된 SNS',d:-.6,effect:'경기 결과를 자기 식으로 올립니다'},
  fair:{name:'물까지 나눠 주는 매너 좋은 팀',tag:'매너 좋은 팀',d:.9,effect:'서로 다칠 일이 적습니다'}}
const HABITS_OF={mara:['sns','rough'],cream:['protest','late'],pulppang:['rematch','hired'],yubu:['fair'],toast:['ringer','late'],
  jeonju:['fair'],gumi:['protest'],daegu:['rough'],gunsan:['rough','rematch'],namdong:['late','sns'],cheongju:['rough','protest'],jecheon:['fair'],eunpyeong:['fair','late'],
  gyeonggi:['protest','rematch'],nowon:['protest','sns'],goyang:['sns','ringer'],gangwon:['rough'],hwaseong:['hired','ringer'],yongin:['rematch','sns']}
const habitsOfClub=id=>HABITS_OF[id]||[],hasHabit=(id,k)=>habitsOfClub(id).includes(k)
const mannerOf=(c,id)=>+limit(4+habitsOfClub(id).reduce((a,k)=>a+CLUBHABITS[k].d,0)+(c?.manners?.[id]||0),.8,5).toFixed(1)
const mannerWord=v=>v>=4.5?'또 만나고 싶은 팀':v>=3.6?'무난한 팀':v>=2.8?'조금 피곤한 팀':v>=2?'마음의 준비가 필요한 팀':'보험이 필요한 팀'
// What other clubs have written about them. [stars, words, who]
const REVIEWS2={
  rough:[[1,'공보다 제 정강이를 더 많이 찼습니다.','상암새벽축구회'],[2,'악수도 세게 합니다. 손이 이틀 부었습니다.','연남공차기회'],[1,'어깨싸움에서 지고 바람에도 졌습니다.','합정불사조'],[2,'보호대 하나 더 챙겨 가세요. 양쪽 다요.','망원조기축구회']],
  protest:[[2,'동전 던지기부터 비디오 판독을 요구했습니다.','성산일요축구단'],[2,'심판이 저희 쪽으로 도망 왔습니다.','마포50대부'],[1,'쉬는 시간에도 항의합니다. 누구한테 하는지는 모르겠습니다.','연남공차기회']],
  ringer:[[1,'"저희 초보예요"라고 했는데 라보나가 나왔습니다.','합정불사조'],[2,'초보 2년 차라던 분 종아리가 제 허벅지입니다.','상암새벽축구회'],[1,'"중학교 때 잠깐"은 국가대표 상비군이었습니다.','성산일요축구단']],
  hired:[[2,'골 넣은 사람 이름을 자기들끼리 물어봅니다.','망원조기축구회'],[3,'절반은 저희 팀에서 뛰어 본 분들이었습니다.','합정불사조'],[2,'단체 사진 찍는데 "누구세요?"가 네 번 나왔습니다.','연남공차기회']],
  late:[[2,'"거의 다 왔어요"를 집에서 보내는 팀입니다.','마포50대부'],[2,'킥오프보다 노을이 먼저 왔습니다.','성산일요축구단'],[1,'도착해서 몸도 풀겠답니다. 저희는 이미 식었습니다.','상암새벽축구회']],
  rematch:[[2,'이겼는데 집에 못 갔습니다.','연남공차기회'],[3,'세 번 이겼는데 네 번째를 하잡니다. 네 번째는 졌습니다.','합정불사조'],[2,'재매치 문자가 명절 인사보다 자주 옵니다.','망원조기축구회']],
  sns:[[2,'5 : 1로 이겼는데 상대 피드에는 1 : 0이 올라왔습니다.','상암새벽축구회'],[3,'사진은 잘 찍습니다. 점수판은 안 찍습니다.','마포50대부'],[2,'"오늘도 승리"라는데 저희랑 비긴 날입니다.','성산일요축구단']],
  fair:[[5,'졌는데 기분이 좋았습니다. 이상한 팀입니다.','합정불사조'],[5,'물도 주고 파스도 주고 골도 주셨습니다.','망원조기축구회'],[4,'넘어지면 상대가 먼저 일으켜 줍니다. 그래서 계속 넘어졌습니다.','연남공차기회']]}
/* ---------- the grudge ---------- */
const foeOf=(c,id)=>(c.foes??={})[id]??={v:0,n:0,log:[]}
const GRUDGES=[[70,'철천지원수','이 경기는 순위와 상관없습니다'],[40,'앙숙','서로 이름만 들어도 목소리가 커집니다'],[18,'신경 쓰이는 사이','좋은 말은 안 나옵니다'],[-14,'그냥 아는 사이','아직 별일은 없습니다'],[-34,'친한 사이','끝나고 같이 커피를 마십니다'],[-999,'형제 구단','유니폼만 다릅니다']]
const grudgeOf=v=>GRUDGES.find(x=>v>=x[0]),grudgeV=(c,id)=>c?.foes?.[id]?.v||0,isDerby=(c,id)=>grudgeV(c,id)>=40
function grudge(c,id,by,text){
  const f=foeOf(c,id),was=grudgeOf(f.v)[1];f.v=Math.round(limit(f.v+by*(by>0?1.8:1.2),-60,100));if(text)f.log=[[c.season,dayText(dateOf(c)),text,Math.sign(by)],...f.log].slice(0,10)
  const now=grudgeOf(f.v)[1];if(now!==was&&f.v>=40&&by>0)tell(c,josa(clubOf(id).name,'과','와')+' '+(now==='앙숙'?'앙숙이':'철천지원수가')+' 됐습니다. 다음 만남은 악연 더비입니다.','bad');else if(now!==was&&f.v<=-15&&by<0)tell(c,josa(clubOf(id).name,'과','와')+' '+(now==='형제 구단'?'형제 구단이':'친한 사이가')+' 됐습니다.','good')
  return f
}
const soil=(c,id,by)=>{(c.manners??={})[id]=+limit((c.manners[id]||0)+by,-1,1).toFixed(2)}
/* ---------- on the pitch ---------- */
// The same all day, however often the squads are drawn up.
function ringerOf(c){const d=c.day,id=rivalOf(c);if(!d||c.phase==='end'||!hasHabit(id,'ringer'))return null;if(d.ring!==undefined)return d.ring;const r=seeded(c.id+id+c.season+'-'+c.round+dayTag(c)+'ring');return d.ring=r()<.55?{i:4+Math.floor(r()*2)*3,up:3}:null}
// Old scores to settle give our men a little extra; a bench that never stops talking takes a little away.
function foeNerve(c,us){const id=rivalOf(c),by=.0024*Math.max(0,grudgeV(c,id))-(hasHabit(id,'protest')?.05:0);if(by)us.forEach(p=>p.keen+=by)}
function foeMatch(c,us,them){
  const id=rivalOf(c),v=grudgeV(c,id),q=ringerOf(c)
  if(v>0)them.forEach(p=>moveMood(p,.0022*v))
  if(q&&them[q.i]){const p=them[q.i];p.at={...p.at};for(const k of AT_KEYS)p.at[k]=Math.min(20,Math.round((p.at[k]||10)+q.up));p.raw=p.at;p.ca=Math.round(abilityOf(p.pos,p.at));p.f=p.at.fin;p.p=Math.round(.6*p.at.pas+.4*p.at.vis);p.engine=engineOf(p.at);p.ringer=true}
}
const roughFoe=c=>{const id=rivalOf(c),safe=c.day?.safe?.5:1;return hasHabit(id,'rough')?2.2*safe:hasHabit(id,'fair')?.6:1}
const FOELINES={rough:['{v} 선수가 공 없이 와서 부딪칩니다. 공은 반대편에 있습니다.','어깨가 부딪치는 소리에 관중석 비둘기가 날아갔습니다.'],protest:['{v} 벤치가 전원 일어났습니다. 아직 아무 일도 없었습니다.','{v} 주장이 심판에게 손목시계를 보여 줍니다. 심판도 시계가 있습니다.'],ringer:['{v}의 "초보" 선수가 등으로 공을 받았습니다. 어디서 배웠답니까.','초보라던 {v} 선수가 심판에게 규정을 설명합니다.'],hired:['{v} 선수들이 서로 "저기요"라고 부릅니다.','{v} 벤치에서 교체를 외쳤는데 두 명이 나옵니다. 이름이 헷갈렸답니다.'],late:['{v} 선수 한 명이 이제 주차장에서 뛰어옵니다.','{v} 골키퍼가 아직 청바지 차림입니다.'],sns:['{v} 벤치에서 촬영 중입니다. 우리 골 장면에는 카메라를 내립니다.','{v} 선수가 넘어지면서 카메라 쪽을 봤습니다.'],rematch:['{v} 벤치에서 벌써 다음 경기 날짜를 묻습니다.'],fair:['{v} 선수가 넘어진 우리 선수를 먼저 일으켜 세웁니다.','{v} 벤치에서 우리 물통까지 채워 놨습니다.'],derby:['오늘은 악연 더비입니다. 킥인 하나에도 양쪽 벤치가 일어납니다.','{v}전입니다. 다들 지난 일을 하나씩 기억하고 있습니다.','서로 악수를 했는데 손을 안 놓습니다. 심판이 떼어 놨습니다.']}
function foeAside(){if(!tie||Math.random()>.4)return '';const id=tie.club.id,l=[...habitsOfClub(id),...(isDerby(tie.c,id)?['derby','derby']:[])];return l.length?pickOne(FOELINES[pickOne(l)]).replaceAll('{v}',tie.club.short):''}
/* ---------- before and after ----------
   [감독의 선택, 결과, 효과] 또는 [감독의 선택, 확률, [성공, 효과], [실패, 효과]]. foe 악연(+면 나빠짐), manner 상대 매너 평점, away 상대 분위기, safe 부상 조심, ring 선출 묶기 */
const BEFORE={
  late:[{t:'{vi} 아직 안 왔습니다. "거의 다 왔습니다"라는 답이 세 번째입니다.',c:[['몸을 풀며 기다린다','25분 뒤에 도착했습니다. 우리만 땀이 났다가 식었다가 다시 났습니다.',{sharp:4,fit:-3}],['몰수승을 주장한다','"규정 몇 조요?"라는 질문에 아무도 답을 못 했습니다. 대신 기세는 올랐습니다.',{mood:.12,foe:9}],['늦은 만큼 음료수를 받는다','이온 음료 한 박스를 받았습니다. 이 정도면 매주 늦어도 됩니다.',{fit:4,foe:-5}]]},
    {t:'킥오프 시간인데 {v} 선수는 네 명입니다. 나머지는 "주차 중"이랍니다.',c:[['네 명일 때 시작하자고 한다','심판이 웃었습니다. 진심이었는데요.',{mood:.08,foe:5}],['주차를 도와준다','이도원 선수가 수신호를 했습니다. 다섯 대를 한 번에 세웠습니다.',{foe:-8,mood:.05}],['기다리는 동안 세트피스를 맞춘다','코너킥 세 가지를 외웠습니다. 이름은 "주차 1, 2, 3"입니다.',{know:4}]]}],
  ringer:[{t:'"저희 초보예요"라던 {v}의 {z} 선수가 몸을 풉니다. 공이 발에서 안 떨어집니다.',ring:1,c:[['두 명을 붙이기로 한다','{z} 선수가 "저한테 왜 이러세요"라고 했습니다. 본인이 제일 잘 압니다.',{ring:1}],['어느 학교를 나왔는지 물어본다','"그냥 동네에서요"라고 했습니다. 종아리는 그렇게 말하지 않습니다.',{mood:.1}],['우리도 초보라고 한다','서로 웃었습니다. 둘 다 안 믿었습니다.',{mood:.05,foe:-4}]]}],
  rough:[{t:'{v} 선수들이 몸풀기로 어깨부터 부딪칩니다. 소리가 납니다.',c:[['정강이 보호대를 두 겹 채운다','걸음이 조금 로봇 같지만 안전합니다.',{safe:1}],['우리도 세게 가자고 한다','다들 목을 돌렸습니다. 두 명은 그러다 담이 왔습니다.',{mood:.12,foe:6}],['이건희 코치를 앞에 세운다','악수만 했는데 상대 두 명이 손을 털었습니다.',{away:-.12}]]}],
  protest:[{t:'킥오프 전인데 {v} 벤치가 벌써 심판과 이야기 중입니다. 동전이 마음에 안 든답니다.',c:[['진영을 양보한다','양보했더니 그쪽 진영도 마음에 안 든답니다.',{foe:-4,mood:.05}],['신경 끄고 몸을 푼다','10분을 더 풀었습니다. 오늘 준비는 완벽합니다.',{sharp:4}],['우리도 하나 항의해 본다','항의할 게 없어서 날씨를 항의했습니다.',{mood:.09,foe:3}]]}],
  hired:[{t:'{v} 선수들이 서로 자기소개를 하고 있습니다. 정회원은 세 명이랍니다.',c:[['손발이 안 맞을 테니 압박한다','벌써 두 명이 같은 자리에 서 있습니다.',{away:-.12}],['이름표를 빌려준다','고맙다며 받았습니다. 이름을 두 개 쓴 사람도 있습니다.',{foe:-7,mood:.06}],['괜찮은 사람 연락처를 받아 둔다','명함을 두 장 받았습니다. 한 장은 우리 단골 용병입니다.',{hype:3,foe:3}]]}],
  sns:[{t:'{v} 계정에 "오늘도 승리 예정"이라는 글이 올라왔습니다. 킥오프까지 한 시간 남았습니다.',c:[['캡처해서 라커룸에 붙인다','다들 한 번씩 보고 나갔습니다. 신발 끈을 두 번씩 묶습니다.',{mood:.14,foe:5}],['좋아요를 누른다','바로 삭제됐습니다. 3초 걸렸습니다.',{mood:.06,away:-.05}],['"승리 예정"을 그대로 돌려준다','양쪽 계정에 같은 글이 올라왔습니다. 관중이 늘 것 같습니다.',{hype:5,foe:4}]]}],
  rematch:[{t:'{vi} 인사 대신 "지는 쪽이 재매치 신청하기"를 제안합니다.',c:[['좋다고 한다','악수를 했습니다. 상대가 달력을 꺼냈습니다.',{mood:.06,foe:2}],['한 번에 끝내자고 한다','다들 고개를 끄덕였습니다. 집에 가고 싶은 마음은 하나입니다.',{sharp:3,mood:.05}],['못 들은 척한다','세 번 더 말했습니다.',{foe:3}]]}],
  fair:[{t:'{vi} 물 두 박스를 내려놓고 갔습니다. 같이 마시잡니다.',c:[['고맙게 받는다','시원했습니다. 미안해서 태클을 못 하겠다는 의견이 나왔습니다.',{fit:3,foe:-8}],['우리 귤을 나눠 준다','귤껍질을 같이 까면서 날씨 이야기를 했습니다.',{mood:.08,foe:-10}],['방심하지 말라고 한다','다들 물을 마시면서 고개를 끄덕였습니다.',{sharp:3,foe:-3}]]}],
  derby:[{t:'{v} 버스가 우리 주차 자리에 섰습니다. 우연은 아닌 것 같습니다.',c:[['앞을 막고 세운다','경기가 끝나야 나갈 수 있습니다. 서로요.',{mood:.12,foe:7}],['정중하게 빼 달라고 한다',.5,['"아, 죄송합니다"라는 말이 나왔습니다. 양쪽 다 놀랐습니다.',{foe:-12,trust:1}],['창문이 3cm 내려갔다가 다시 올라갔습니다.',{mood:.08,foe:6}]],['이건희 코치에게 맡긴다','코치가 버스 옆에서 스쿼트를 시작했습니다. 버스가 움직였습니다.',{mood:.1,away:-.08}]]},
    {t:'{v} 벤치에 "지난번 일 잊지 않았다"라고 적힌 종이가 붙어 있습니다.',c:[['우리도 하나 적어 붙인다','"저희도요"라고 적었습니다. 글씨는 우리가 더 예쁩니다.',{mood:.11,foe:5}],['무슨 일이었는지 물어본다','양쪽 다 정확히 기억하는 사람이 없었습니다. 그래도 화는 났습니다.',{mood:.08,foe:-6}],['경기로 답하자고 한다','라커룸이 조용해졌습니다. 좋은 쪽으로요.',{sharp:5,mood:.06}]]}]}
const AFTERS={
  rough:[{t:'끝나고 보니 정강이에 신발 자국이 세 개입니다. 전부 {v} 신발입니다.',c:[['정중하게 항의한다',.5,['주장이 직접 와서 고개를 숙였습니다. 파스도 한 장 줬습니다.',{foe:-10,manner:.2}],['"이게 풋살이죠"라는 답이 왔습니다.',{foe:9,manner:-.1}]],['자국을 사진으로 남긴다','발 사이즈까지 나왔습니다. 270입니다.',{mood:.06,foe:5}],['이건희 코치를 보낸다','5분 뒤에 어깨동무를 하고 돌아왔습니다. 하체 이야기를 했답니다.',{foe:-8,mood:.04}]]}],
  protest:[{t:'{vi} 아직도 심판을 안 보내 줍니다. 전반 3분 킥인 이야기입니다.',c:[['심판을 구해 온다','심판이 우리 쪽으로 뛰어왔습니다. 오늘 제일 빨랐습니다.',{trust:2,foe:5}],['옆에서 같이 들어 준다','20분을 들었습니다. 듣다 보니 조금은 맞는 말이었습니다.',{foe:-9}],['먼저 뒤풀이로 간다','돌아보니 아직도 손을 휘젓고 있습니다. 상대는 이제 경비 아저씨입니다.',{mood:.07}]]}],
  ringer:[{t:'{v}의 {z} 선수가 선수 출신으로 밝혀졌습니다. 본인은 "중학교 때 잠깐"이랍니다.',ring:1,c:[['사인을 받는다','유니폼에 받았습니다. 직업란에는 "초보"라고 적었습니다.',{mood:.08,foe:-6}],['동네 운영진 방에 올린다','비슷한 제보가 여섯 건 더 나왔습니다.',{foe:11,manner:-.3}],['연락처를 물어본다','"우리 팀도 초보입니다"라고 하니 웃으면서 번호를 줬습니다.',{hype:4,foe:4}]]}],
  hired:[{t:'{v} 단체 사진을 찍는데 "누구세요?"가 네 번 나왔습니다.',c:[['같이 찍어 준다','사진에는 우리 선수가 다섯 명 있습니다. 아무도 눈치 못 챘습니다.',{mood:.1,foe:-7}],['정회원을 찾아본다','세 명 중 한 명은 오늘 처음 나왔답니다.',{mood:.06,foe:3}],['용병들에게 우리 명함을 준다','두 명이 회비를 물어봤습니다.',{hype:4,foe:6}]]}],
  late:[{t:'{vi} 늦게 시작한 만큼 더 뛰자고 합니다. 구장 시간은 끝났습니다.',c:[['단호하게 거절한다','불이 꺼졌습니다. 구장 관리인이 우리 편이었습니다.',{foe:4,trust:1}],['다음엔 30분 일찍 부르기로 한다','진짜 시간은 우리만 압니다.',{foe:-4,mood:.06}],['5분만 더 뛰어 준다','5분이 20분이 됐습니다. 역시 시간 개념이 다릅니다.',{fit:-4,foe:-10}]]}],
  rematch:[{t:'{vi} 재매치를 요구합니다. 오늘은 몸이 덜 풀렸답니다.',lost:1,c:[['지금 한 판 더 한다','again'],['다음 주에 보자고 한다','다음 주, 그다음 주, 매주 연락이 올 예정입니다.',{foe:3}],['이긴 날로 남겨 둔다','답장 없이 읽기만 했습니다. 그게 제일 아프답니다.',{mood:.08,foe:7}]]}],
  fair:[{t:'{vi} 골대를 같이 옮겨 주고 쓰레기까지 주웠습니다.',c:[['음료수를 산다','자판기 앞에서 서로 자기가 내겠다고 5분을 싸웠습니다. 제일 훈훈한 싸움입니다.',{money:-1,foe:-12}],['우리도 같이 줍는다','구장이 오기 전보다 깨끗합니다. 관리인이 사진을 찍었습니다.',{trust:2,foe:-9}],['두 팀이 같이 사진을 찍는다','섞여 서니 누가 이겼는지 모르겠습니다.',{hype:5,foe:-8}]]}],
  derby:[{t:'{v} 주장과 눈이 마주쳤습니다. 서로 먼저 안 피합니다. 1분째입니다.',c:[['악수를 청한다',.55,['상대가 웃어 버렸습니다. 생각보다 이가 고릅니다.',{foe:-18}],['손을 잡았는데 서로 안 놓습니다. 3분이 지났습니다.',{foe:5,mood:.06}]],['끝까지 버틴다','이겼습니다. 눈이 말라서 눈물이 났을 뿐입니다.',{mood:.1,foe:7}],['다음에 보자고 한다','"언제요?"라고 바로 물었습니다. 진심인 것 같습니다.',{foe:3,hype:4}]]}]}
/* ---------- their account ---------- */
// Every note under a post is true: it is worked out from the match that was played. half and first come from the goals themselves.
function postOf(c,r){
  const l=c.last,[us,them]=l.score,[hu,ht]=l.half||[0,0],first=l.goals[0]?.side,v=clubOf(l.vs).name,short=clubOf(l.vs).short,score=(a,b)=>v+' '+a+' : '+b+' 할라피뇨 FC',o=[]
  // The last moment at which they were ahead, if there ever was one.
  let a=0,b=0,led=null;for(const g of l.goals){g.side?b++:a++;const t=clockIn(g.at),m=t&&[0,Math.floor(t.s/60)];if(b>a&&m)led={a,b,t:t.plus?(t.s>(l.brk||0)?'후반':'전반')+' 추가시간':+m[1]>=(l.brk||0)/60?'후반 '+Math.max(1,+m[1]-Math.round((l.brk||0)/60)+1)+'분':'전반 '+(+m[1]+1)+'분'}}
  if(us>them){
    if(led&&!(ht>hu)&&!(led.b===1&&!led.a&&first===1))o.push({big:score(led.b,led.a),cap:'오늘의 하이라이트',note:led.t+' 기준 결과로 확인됩니다.',ask:'"그 뒤로는요?"라고 댓글을 단다',w:8})
    if(ht>hu)o.push({big:score(ht,hu),cap:'집중력의 승리',note:'전반전 결과만 게시한 것으로 확인됩니다.',ask:'"후반전은요?"라고 댓글을 단다',w:9})
    if(first===1&&!(ht>hu))o.push({big:score(1,0),cap:'선제골의 짜릿함',note:'경기는 그 뒤로도 계속된 것으로 확인됩니다.',ask:'"그다음은요?"라고 댓글을 단다',w:6})
    if(them)o.push({big:them+'골 폭발',cap:'공격력은 리그 최고',note:'우리 득점 '+us+'골은 사진 밖에 있는 것으로 확인됩니다.',ask:'"몇 대 몇이었어요?"라고 댓글을 단다',w:3})
    o.push({big:'오늘도 승리!',cap:'이 맛에 풋살합니다',note:'지난여름 사진으로 확인됩니다. 다들 반팔입니다.',ask:'"안 추우세요?"라고 댓글을 단다',w:isCold(c)?2:0},{big:'오늘의 MVP는 국밥',cap:'먹으려고 뛰는 거죠',note:'경기가 있었다는 언급은 없습니다.',ask:'"경기는요?"라고 댓글을 단다',w:1.5},{big:'잘 싸웠다',cap:'결과보다 과정',note:'결과는 댓글로도 안 알려 줍니다.',ask:'"과정이 '+us+' : '+them+'이었죠"라고 댓글을 단다',w:1.5})
  }else if(us<them){
    o.push({big:score(them,us),cap:'완벽한 하루',note:'사진 14장이 모두 같은 골로 확인됩니다.',won:1,w:3});if(them-us===1)o.push({big:score(them,us),cap:'압도적인 경기력',note:'한 골 차 경기였습니다.',won:1,w:4});if(them-us>2)o.push({big:score(them,us),cap:'상대 팀도 고생하셨습니다',note:'우리 선수들 표정이 확대되어 있습니다.',won:1,w:4})
  }else o.push({big:score(them,us),cap:'사실상 승리',note:'비긴 경기로 확인됩니다.',ask:'"사실상이 무슨 뜻이에요?"라고 댓글을 단다',w:3},...(ht>hu?[{big:score(ht,hu),cap:'전반을 지배했다',note:'전반전 결과만 게시한 것으로 확인됩니다.',ask:'"후반전은요?"라고 댓글을 단다',w:9}]:[]))
  let at=r()*o.reduce((a,x)=>a+x.w,0);const x=o.find(x=>(at-=x.w)<0)||o[0],squad=rivalSquad(clubOf(l.vs));return {...x,likes:12+Math.floor(r()*60),com:[[pickOne(squad,r).name,pickOne(['🔥🔥🔥','우리 팀 최고','주장님 멋있어요','다음에도 부탁드려요'],r)],[pickOne(squad.slice(4),r).name,pickOne(['저는 왜 안 나왔어요?','점수는 왜 지우셨어요?','형 이거 내려요','사진 보정 좀 해 주세요'],r)]],short}
}
const POSTPICKS=x=>x.won?[['축하 댓글을 단다','"오늘은 졌습니다. 다음에 갚겠습니다." 상대가 하트를 눌렀습니다.',{foe:-9,trust:1}],['캡처해서 라커룸에 붙인다','다음에 만날 때까지 안 떼기로 했습니다.',{foe:8,mood:.03}],['우리 표정만 가려 달라고 한다','이모티콘으로 가려 줬습니다. 전부 우는 얼굴입니다.',{mood:.07,foe:3}]]
  :[[x.ask,.55,['베스트 댓글이 됐습니다. 게시물은 4분 뒤에 사라졌습니다.',{mood:.12,hype:4,foe:7,manner:-.1}],['댓글이 지워졌습니다. 우리 계정도 차단됐습니다.',{mood:.06,foe:9,manner:-.1}]],['조용히 좋아요를 누른다','제일 무서운 좋아요였답니다. 상대 주장이 "오해입니다"라고 메시지를 보냈습니다.',{mood:.05,foe:-4}],['우리 계정에 전체 결과를 올린다','점수판만 크게 올렸습니다. 이동현 선수의 역대 최다 좋아요입니다.',{hype:6,foe:5}]]
/* ---------- one thing at a time ---------- */
const foeR=(c,x)=>seeded(c.id+'foe'+c.season+'-'+c.round+dayTag(c)+x)
function rivalBefore(c){
  const d=c.day,id=rivalOf(c),r=foeR(c,'pre'),ks=habitsOfClub(id);if(d.pre!==undefined)return;d.pre=null
  let k=isDerby(c,id)&&r()<.6?'derby':r()<.55?pickOne(ks,r):null;const ring=ringerOf(c);if(ring&&r()<.75)k='ringer';if(k==='ringer'&&!ring)k=ks.find(x=>x!=='ringer')||null;if(!k)return
  const l=BEFORE[k],i=Math.floor(r()*l.length);d.pre={k,i,z:ring?rivalSquad(clubOf(id))[ring.i].name:''}
}
function rivalAfter(c){
  const l=c.last,id=l.vs,r=foeR(c,'post'),ks=habitsOfClub(id),lost=l.score[0]>l.score[1],used=c.day.pre?.k,v=grudgeV(c,id)
  let pool=ks.filter(k=>k!=='rematch'||lost).filter(k=>k!=='ringer'||c.day.ring).map(k=>[k,k==='sns'?2.4:k==='rematch'?2:k===used?.4:1]);if(v>=40)pool.push(['derby',1.2])
  if(!pool.length||r()>(ks.includes('sns')?.9:.72))return;let at=r()*pool.reduce((a,x)=>a+x[1],0);const k=pool.find(x=>(at-=x[1])<0)?.[0]||pool[0][0]
  l.foes={k,id,z:c.day.ring?rivalSquad(clubOf(id))[c.day.ring.i].name:'',...(k==='sns'?{post:postOf(c,r)}:{i:Math.floor(r()*AFTERS[k].length)})}
}
// What stands on the card right now: the words, the ways to answer, and the answer once given.
function foeNow(c,when){
  const x=when==='pre'?c.day?.pre:c.last?.foes;if(!x)return null;const id=when==='pre'?rivalOf(c):x.id,club=clubOf(id),w=t=>t.replaceAll('{vi}',josa(club.name,'이','가')).replaceAll('{v}',club.short).replaceAll('{z}',x.z||'')
  if(x.post)return {x,id,club,post:x.post,t:josa(club.name,'이','가')+' SNS에 경기 결과를 게시했습니다.',c:POSTPICKS(x.post),w}
  const e=(when==='pre'?BEFORE:AFTERS)[x.k]?.[x.i];return e?{x,id,club,t:w(e.t),c:e.c,w}:null
}
function foePick(c,when,n,r=Math.random){
  const q=foeNow(c,when);if(!q||q.x.done||!q.c[n])return null;const x=q.c[n],p={who:[...c.day.come],sum:{},log:[],stops:[],bill:0,ev:null};let text=x[1],fx=x[2]||{}
  if(typeof x[1]==='number')[text,fx]=r()<x[1]?x[2]:x[3]
  if(text==='again'){
    const win=r()<limit(.52+.12*scoutOf(c,q.id).edge,.2,.85),a=1+Math.floor(r()*3),s=win?[a+1,Math.floor(r()*a)]:[Math.floor(r()*a),a+1]
    ;[text,fx]=win?['10분을 더 뛰어 '+s.join(' : ')+'로 또 이겼습니다. 이번에는 잔디가 안 맞았답니다.',{mood:.1,hype:4,fit:-7,foe:8}]:['10분을 더 뛰어 '+s.join(' : ')+'로 졌습니다. 상대는 이 점수만 SNS에 올렸습니다.',{mood:-.05,fit:-7,foe:5}]
  }
  const {foe=0,manner=0,away=0,safe,ring,mood,...rest}=fx,by=[]
  // Before a match the mood belongs to the day; after it, to the men.
  if(mood){if(when==='pre'){c.day.mood+=mood;by.push(['분위기 오름',true])}else by.push(...partyFx(c,p,{mood},{},r))}
  by.push(...partyFx(c,p,rest,{},r));if(away){c.day.away=(c.day.away||0)+away;by.push(['상대가 주춤함',true])}if(safe){c.day.safe=true;by.push(['다칠 위험 줄어듦',true])}if(ring&&c.day.ring){c.day.ring.up=1.2;by.push(['선출 견제 준비',true])}
  if(manner)soil(c,q.id,manner);if(foe){grudge(c,q.id,foe,q.w(typeof x[1]==='number'||x[1]==='again'?x[0]+'. '+text:x[0]+'. '+text).slice(0,90));by.push([foe>0?'악연 깊어짐':'악연 풀림',foe<0])}
  q.x.done={a:q.w(x[0]),t:q.w(text),by};if(q.post)q.x.gone=/사라졌/.test(text);return q.x.done
}
/* ---------- the clock ---------- */
ONSTEP.push((c,what)=>{
  if(onWorld(c))return
  if(what==='ready'&&c.phase==='ready')rivalBefore(c)
  if(what==='match'){
    const l=c.last,id=l.vs,f=foeOf(c,id),v=f.v,gap=l.score[0]-l.score[1],hurt=c.day.out.some(o=>o.fresh);f.n++
    if(v>=40&&gap){MEMBERS.forEach(p=>cheer(c,p.name,gap>0?.08:-.05));if(gap>0)c.hype=limit(c.hype+3,0,100)}
    // Being beaten stays in the mind longer than beating somebody.
    const by=(gap<0?4+2*Math.max(0,-gap-2):gap>0?1:0)+(hasHabit(id,'rough')?2:hasHabit(id,'fair')?-4:0)+(hurt&&hasHabit(id,'rough')?5:0)+(l.cup&&gap<0?6:0)+(l.foe?.g?3:0)+(l.cards?.r[0]?3:0);grudge(c,id,by,gap<-2?l.score.join(' : ')+'로 크게 졌다':gap>2?l.score.join(' : ')+'로 크게 이겼다':hurt&&hasHabit(id,'rough')?'우리 선수가 다쳤다':'');rivalAfter(c)
  }
  if(what==='end')for(const id in c.foes||{})c.foes[id].v=Math.round(c.foes[id].v*.85)
})
MEDALS.push(['derby1','악연 청산','앙숙을 이긴다',c=>!!c.last&&c.last.score[0]>c.last.score[1]&&(c.last.wasFoe||0)>=40],['pals2','형제 구단','상대 팀과 형제 구단이 된다',c=>Object.values(c.foes||{}).some(f=>f.v<=-35)])
