/* Neighbourhood life around the match: who stopped to watch, where everyone goes to eat, and what the commentator notices. Words and small rules, no page code. */
// Kick-off depends on when the court was free.
// Plan A at Mangwon: ten in the morning in the cold months, eight in summer.
function hourOf(c,round=nowRound(c)){if(round>=WORLD_AT)return round-WORLD_AT>3?18:round-WORLD_AT>2?20:[19,20,19][round-WORLD_AT];const r=seeded(c.id+'h'+c.season+'-'+round)();if(round%1)return c.cupDay?.stage===4?19:pickOne([19,20,21],()=>r);if(!c.league){const m=dateOf(c,round).getMonth();if(!groundOf(c,round).planB)return m>9||m<3?10:8}return pickOne((variedFrom(c,round)?[[6,7,9,12,14,16,17,18,19,20,21,22],[11,14,16,17,18,19,20],[14,17,18,19,20]]:[[17,19,20,21,22],[15,18,19],[19,20]])[c.league],()=>r)}
const hourText=h=>(h<12?'오전 ':h>=20?'밤 ':h>=18?'저녁 ':'오후 ')+(h>12?h-12:h)+'시'
function moodOf(c){const w=weatherOf(c);return moodFrom(partOf(hourOf(c),dateOf(c).getMonth()),groundOf(c).inside?'clear':w.look)}
// skyWant: what was asked for in the match settings; empty means whatever comes.
let skyWant={},skyNow=null
const casualMood=()=>{skyNow??=drawSky(skyWant);return moodFrom(skyNow.part,skyNow.look)}

/* The first people through the gate, one by one. */
const WATCHERS=['산책하던 할아버지','줄넘기하던 꼬마','꼬마의 동생','치킨 배달 기사님','옆 코트에서 진 아저씨','강아지 산책 나온 학생','구장 알바생','막차를 놓친 회사원','포장마차 사장님','자칭 전직 국가대표','학원 끝난 중학생','응원봉을 잘못 들고 온 분','길을 물어보러 온 분','상대 팀 친구인데 우리를 응원하는 분']
const watchersOf=n=>n<1?'아무도 없음':WATCHERS.slice(0,Math.min(n,3)).join(', ')+(n>3?' 외 '+(n-3)+'명':'')

/* What the commentator sees when the ball is not doing much. where: out, in. need: night, rain, snow. */
const ASIDES=[
  ['구장 고양이가 터치라인을 따라 걷습니다. 부심인 줄 알았습니다.'],['벤치에서 누가 과자 봉지를 뜯었습니다. 세 명이 돌아봅니다.'],['점수판 담당이 잠깐 졸았습니다.'],['누가 "나이스!"를 외쳤는데 어느 팀인지 모르겠습니다.'],
  ['핸드폰 삼각대가 넘어졌습니다. 후반 영상은 하늘만 나올 예정입니다.'],['물통 주인을 찾습니다. 다들 자기 거라고 합니다.'],['벤치에서 신발 끈을 묶고 있습니다. 5분째입니다.'],['옆 코트 공이 굴러 들어왔습니다. 정중히 차서 돌려줍니다.'],
  ['감독이 뭐라고 외쳤는데 아무도 못 들었습니다.'],['벤치에서 저녁 메뉴 투표가 열렸습니다. 국밥이 앞섭니다.'],['구장 사장님이 다음 팀 왔다고 손짓합니다.'],['누군가 무릎에서 소리가 났습니다. 다들 못 들은 척합니다.'],
  ['어묵 냄새가 넘어옵니다. 집중력이 흔들립니다.','out'],['지나가던 할아버지가 "거기서 때려야지!"라고 하십니다.','out'],['배달 오토바이가 멈춰 서서 구경합니다. 음식이 식고 있습니다.','out'],['아파트 10층에서 누가 박수를 쳤습니다.','out'],
  ['형광등 하나가 깜빡입니다. 작년부터 저랬습니다.','in'],['천장에 낀 공은 아직 그대로입니다. 봄부터 있었습니다.','in'],['철판 벽에 공이 맞았습니다. 옆 건물에서 항의가 올 것 같습니다.','in'],['분실물 상자에 짝 없는 장갑이 하나 늘었습니다.','in'],
  ['조명에 나방이 모였습니다. 관중보다 많습니다.','out','night'],['불 꺼진 집이 하나둘 늘어납니다. 내일은 월요일입니다.','out','night'],
  ['비 때문에 공이 안 튑니다. 몇 명은 원래 안 튀었다고 합니다.','out','rain'],['우산 쓴 관중이 우산으로 응원합니다.','out','rain'],['눈이 옵니다. 하얀 양말이 안 보이기 시작합니다.','out','snow']]
const MISSES={out:['공이 철망에 걸렸습니다. 막내가 올라갑니다.','공이 포장마차 앞까지 굴러갔습니다. 사장님이 던져 주십니다.','공이 주차장으로 넘어갔습니다. "본인이 주워 오기" 규칙이 적용됩니다.','철망이 출렁입니다. 구장 사장님이 쳐다봅니다.'],in:['철판 벽이 "쿵" 하고 울립니다.','공이 철골 위에 앉을 뻔했습니다.','그물에 걸린 공을 셋이서 흔듭니다.','공이 분실물 상자에 들어갔습니다. 덩크입니다.']}
const HALVES=['하프타임입니다. 물 마시러 간 한 명이 안 옵니다.','하프타임입니다. 작전 회의 대신 귤을 까먹습니다.','하프타임입니다. 바닥에 누운 사람이 네 명입니다.','하프타임입니다. "후반엔 진짜 뛴다"는 말이 나왔습니다.']
let toldAsides=[]
function asideFor(place,mood){const l=ASIDES.map((a,i)=>i).filter(i=>!toldAsides.includes(i)&&(!ASIDES[i][1]||ASIDES[i][1]===place)&&(!ASIDES[i][2]||(ASIDES[i][2]==='night'?mood.night:mood.wet===ASIDES[i][2])));const i=pickOne(l);toldAsides=[...toldAsides,i].slice(-11);return ASIDES[i][0]}

/* 이건희 코치. He speaks at half-time, before training and in the chat: few words, no excuses. */
const TALKS={
  up:['이기고 있다. 근데 아직 안 끝났다.','좋다. 후반에 두 골 더 넣고 집에 간다.','물 마시고 바로 나간다. 앉으면 못 일어난다.','잘하고 있다. 칭찬은 여기까지.'],
  down:['고개 들어. 후반에 뒤집으면 된다.','변명은 끝나고 듣는다. 일단 뛴다.','한 골이면 분위기 넘어온다. 내가 넣는다.','힘들다? 상대도 힘들다. 그럼 우리가 이긴다.'],
  even:['비기려고 일요일에 일어난 거 아니다.','먼저 넣는 놈이 이긴다. 우리가 먼저 넣는다.','공 차고 구경하지 마라. 바로 뛴다.','간격 좁혀라. 서로 등은 맡기고 뛴다.']}
const coachTalk=gap=>coachName+': "'+pickOne(TALKS[gap>0?'up':gap<0?'down':'even'])+'"'
// His pick for today's session follows the state of the squad, then the next opponent.
function adviceOf(c){
  const n=c.day.come.length||1,tired=c.day.come.filter(x=>fitOf(c,x)<72),low=c.day.come.reduce((a,x)=>a+spiritOf(c,x),0)/n,s=scoutOf(c,rivalOf(c)),vs=clubOf(rivalOf(c)).short
  const sick=tipsyNames(c);if(sick.length&&!c.day.tipsy.eased)return {id:'rest',text:'술 냄새 나는 사람이 '+sick.length+'명입니다. 정신력으로 될 일이 아닙니다. 가볍게 땀 빼고 물 먹이겠습니다.'}
  if(tired.length>=Math.max(3,n*.3))return {id:'rest',text:'지친 사람이 '+tired.length+'명입니다. 쉴 때 쉬는 것도 실력입니다. 저는 안 지쳤습니다.'}
  if(low<-.35)return {id:'rest',text:'분위기 무겁습니다. 말은 필요 없고, 고기 먹으러 갑시다. 제가 굽겠습니다.'}
  if(c.know[c.plan.style]<45)return {id:'match',text:'전술 이해도 '+c.know[c.plan.style]+'%. 머리로 안 되면 몸으로 외웁니다. 될 때까지 합시다.'}
  const a=s.strong[0]?.name||s.strong[0]
  return [{id:'guard',text:josa(vs,'은','는')+' '+a+' 쪽이 셉니다. 피할 생각 없습니다. 정면으로 막습니다.'},{id:'attack',text:vs+' 상대로 작전은 하나입니다. 먼저 넣고, 또 넣습니다.'},{id:'pass',text:'패스는 말없이 믿고 주는 겁니다. 믿음이 생길 때까지 돌립시다.'},{id:'run',text:'후반에 걷는 사람이 보입니다. 오늘은 토할 때까지 뜁니다. 제가 앞장섭니다.'}][(c.round+c.season)%4]
}

/* What the coach makes of the five ranks of the team report: the best of them, the worst, and what to do about it. One line, his own way of talking. */
const COVER={
  수비:{패스:'공을 안 뺏기는 게 최선입니다.',공격:'먹는 만큼 더 넣으면 됩니다. 단, 라인은 내립시다.',드리블:'앞에서 공을 오래 쥐고 있는 것도 수비입니다.',체력:'못 막으면 한 발 더 뛰어서 막읍시다.'},
  공격:{패스:'한 번 더 돌려서 쉬운 슛을 만듭시다.',드리블:'제치고 나면 옆을 봅시다. 혼자 끝내려다 끝납니다.',수비:'한 골이면 됩니다. 넣고 잠급시다.',체력:'못 넣으면 많이 차면 됩니다. 계속 뜁시다.'},
  패스:{공격:'돌리지 말고 앞으로 바로 찌릅시다.',드리블:'못 주겠으면 몰고 가면 됩니다.',수비:'뺏으면 길게, 역습으로 갑시다.',체력:'짧게 주고 많이 움직입시다.'},
  드리블:{공격:'끌지 말고 잡으면 바로 찹시다.',패스:'제칠 생각 말고 벽 패스로 빠져나갑시다.',수비:'뺏었으면 욕심내지 말고 옆으로 줍시다.',체력:'못 제치면 앞질러 뛰면 됩니다.'},
  체력:{공격:'전반에 넣고 후반에 버팁시다. 교체를 아끼지 맙시다.',패스:'사람 말고 공이 뛰게 합시다.',드리블:'템포를 늦추고 교체를 자주 합시다.',수비:'라인 내리고 덜 뛰면서 막읍시다.'}}
function reportLine(areas){
  const l=[...areas].sort((a,b)=>a.rank-b.rank||(b.us-b.avg)-(a.us-a.avg)),a=l[0],z=l.at(-1),n=a.of
  if(z.rank===1)return '다섯 개 전부 리그 1위입니다. 이러고 지면 제 탓입니다.'
  if(a.rank===n)return '전부 리그 꼴찌입니다. 내려갈 데가 없습니다. 하체부터 다시 합시다.'
  if(z.rank<=Math.max(2,Math.floor(n/3)))return josa(a.name,'은','는')+' 리그 '+a.rank+'위, 제일 낮은 '+z.name+'도 '+z.rank+'위입니다. 하던 대로 갑시다.'
  const last=z.rank===n?'리그 꼴찌입니다':z.rank+'위입니다'
  if(a.rank>n/2)return '그나마 '+josa(a.name,'이','가')+' '+a.rank+'위입니다. '+josa(z.name,'은','는')+' '+last+'. '+COVER[z.name][a.name]
  if(a.rank===z.rank)return '다 '+a.rank+'위입니다. 튀는 데가 없습니다. 하나만 골라서 죽어라 합시다.'
  return josa(a.name,'은','는')+(a.rank===1?' 리그 1위인데 ':' 좋은데 ')+josa(z.name,'이','가')+' '+last+'. '+COVER[z.name][a.name]
}

/* The other three on the staff: what they say about the last match. */
const CREWLINES={
  physio:{hurt:['{h} 선수 얼음찜질시켰습니다. 저도 한 조각 먹었습니다.','{h} 선수는 쉬게 합시다. 제가 업고 왔습니다.'],tired:['다들 다리가 돌입니다. 다음 훈련은 살살 갑시다.','파스를 한 통 다 썼습니다. 회비로 처리하겠습니다.'],fine:['다친 사람 없습니다. 제 무릎만 빼고요.','스트레칭 안 한 사람 제가 다 봤습니다.']},
  press:{w:['사진 올렸습니다. 좋아요 7개, 그중 2개는 저입니다.','"동네 최강"으로 제목 달았습니다. 증거는 없습니다.'],d:['비긴 사진은 다들 표정이 똑같아서 한 장만 올렸습니다.','조회 수도 비겼습니다. 지난주랑 똑같습니다.'],l:['오늘은 하늘 사진 올렸습니다. 노을이 예뻤습니다.','점수는 안 쓰고 "즐거운 하루"라고만 올렸습니다.']}}
function crewLine(c,id){const l=c.last,r=seeded(c.id+id+c.season+'-'+c.results.length+dayTag(c)),hurt=c.day.out.find(o=>o.fresh)?.name,key=id==='press'?l.result:hurt?'hurt':c.day.come.filter(n=>fitOf(c,n)<65).length>5?'tired':'fine';return mix(CREWLINES[id][key],r)[0].replace('{h}',hurt||'')}
