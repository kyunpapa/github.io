/* Saturday night and Sunday morning. Some weeks a few of them were out late, and it shows. Rules and words only, no page code. */
const BINGES=['을지로 3차','연남동 4차','망원시장 막걸리','동기 결혼식 뒤풀이','회사 회식','한강 치맥','친구 집들이','고등학교 동창회','포장마차 새벽반','노래방 서비스 두 시간']
// {a} was out last night, {b} was not, {w} is where, {n} is how many. many: only when there were two or more of them.
const HANGOVERS=[
  {t:'{a} 선수가 어제 {w}까지 달렸답니다. 지금 벤치에 누워 있습니다.',c:[['콩나물국밥부터 먹인다','soup','국물을 두 번 리필했습니다. {a} 선수의 눈에 초점이 돌아왔습니다.'],['뛰면 깬다고 한다','sweat','']]},
  {t:'{a} 선수에게서 어제 냄새가 납니다. 본인만 모릅니다.',c:[['껌과 이온음료를 준다','water','껌 한 통과 이온음료 1.5리터가 사라졌습니다. 조금 살아났습니다.'],['상대 공격수 옆에 세운다','tease','작전이 웃겨서 모두 신났습니다. {a} 선수만 심각합니다.']]},
  {t:'{a} 선수가 선글라스를 쓰고 왔습니다. 오늘은 해가 안 났습니다.',c:[['숙취 해소제를 건넨다','water','한 번에 두 병을 마셨습니다. 선글라스를 벗었습니다.'],['다 같이 선글라스를 쓴다','tease','단체 사진이 아이돌처럼 나왔습니다. {a} 선수는 기억을 못 합니다.']]},
  {t:'{a} 선수가 "한숨도 안 잤는데 오히려 좋다"고 합니다.',c:[['믿어 본다','sweat',''],['차에서 30분 재운다','nap','코 고는 소리가 옆 코트까지 들렸습니다. 얼굴색은 돌아왔습니다.']]},
  {t:'단톡방 마지막 메시지가 새벽 4시 12분, {a} 선수의 노래방 영상입니다.',c:[['몸 풀 때 크게 튼다','tease','후렴은 다 같이 불렀습니다. {a} 선수는 구석에서 신발 끈을 묶습니다.'],['조용히 지우라고 알려 준다','nap','{a} 선수가 고마워합니다. 이미 스물다섯 명이 저장했습니다.']]},
  {t:'{a} 선수가 구두를 신고 왔습니다. 집에 안 들렀답니다.',c:[['{b} 선수의 여분 축구화를 빌린다','water','오는 길에 이온음료도 사 왔습니다. {a} 선수가 90도로 인사했습니다.'],['구두로 리프팅을 시킨다','tease','세 개 했습니다. 평소보다 하나 많습니다.']]},
  {t:'{a} 선수가 지하철로 왔습니다. 차는 어제 {w} 앞에 두고 왔답니다.',c:[['운전 안 한 건 잘했다고 한다','nap','{a} 선수가 유일하게 칭찬받은 날입니다. 고개를 조금 들었습니다.'],['해장 커피를 산다','water','아이스 아메리카노를 물처럼 마셨습니다. 물도 물처럼 마셨습니다.']]},
  {t:'편의점 앞에서 {a} 선수가 숙취 해소제를 고르고 있습니다. 10분째입니다.',c:[['제일 비싼 걸 사 준다','water','효과는 모르겠지만 기분은 좋아졌답니다.'],['숙취 벌금을 걷는다','fine','운영비가 조금 늘었습니다. {a} 선수가 이체하면서 한숨을 쉬었습니다.']]},
  {t:'어제 {w}에 모였던 {n}명이 똑같은 얼굴로 나란히 앉아 있습니다.',many:true,c:[['국밥집으로 끌고 간다','soup','말없이 국물만 마셨습니다. 5분 뒤 한 명이 "살겠다"고 했습니다.'],['단체로 세 바퀴 돌린다','sweat','']]},
  {t:'{n}명이 "어제 딱 한 잔만 했다"고 합니다. 진술이 서로 다릅니다.',many:true,c:[['대질 신문을 한다','tease','한 명이 "3차부터는 기억이 없다"고 자백했습니다. 모두 웃었습니다.'],['숙취 벌금을 걷는다','fine','공 하나 살 돈이 모였습니다. 다음 주에도 모일 것 같습니다.']]}]
// Some are out more often than others.
const THIRST={강민우:5}
const FIRST_HANGOVER=EVENTS.length;EVENTS.push(...HANGOVERS)
const SWEATS=[['세 바퀴 만에 거짓말처럼 깼습니다. {a} 선수가 갑자기 제일 잘 뜁니다.','땀에서 술 냄새가 났지만 몸은 가벼워졌습니다.'],['한 바퀴 돌고 화장실로 뛰어갔습니다. 오늘 제일 빠른 스프린트였습니다.','{a} 선수가 하프라인에서 멈췄습니다. "지구가 돈다"고 합니다.']]
const LOST=['어제 과음, 연락 두절','아침에 일어났는데 모르는 동네','숙취로 천장이 도는 중','해장하러 나갔다가 다시 마시는 중','"5분 뒤 출발"이라고 보내고 잠듦']
const tipsyNames=c=>c.day?.tipsy?.who.filter(n=>c.day.come.includes(n))||[]
// Never on the first day, never two rounds running. Higher up they behave a little better.
function lastNight(c,r=Math.random){
  if(c.cupDay)return;const now=c.results.length+(c.po?1:0);if(!c.league&&c.season===1&&!now||c.lastBinge===c.season+'-'+(now-1)||r()>[.3,.2,.13][c.league]*(c.rule==='supper'?1.3:1))return
  const who=c.day.come.filter(n=>n!==COACH).map(n=>[n,r()**(1/(THIRST[n]||1))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,r()<.45?1:r()<.65?2:3),left=c.day.out.filter(o=>!o.hurt&&!sulking(c,o.name))
  c.day.tipsy={who,where:pickOne(BINGES,r),eased:false};c.lastBinge=c.season+'-'+now
  who.forEach(n=>{c.day.cond[n]=r()<.4?0:1;c.fit[n]=limit(fitOf(c,n)-Math.round(8+r()*9),30,100)})
  if(left.length&&r()<.6)pickOne(left,r).why=pickOne(LOST,r)
  const list=HANGOVERS.map((e,i)=>i).filter(i=>(!HANGOVERS[i].many||who.length>1)&&i!==c.lastExcuse),i=pickOne(list,r);c.lastExcuse=i
  c.event={i:FIRST_HANGOVER+i,a:who[0],b:c.day.come.find(n=>!who.includes(n)),x:c.day.out[0]?.name||null,w:c.day.tipsy.where,n:who.length}
}
// What an answer does to those who were out. Returns the words when they depend on luck.
function sober(c,act,r=Math.random){
  const t=c.day.tipsy;if(!t)return;const who=tipsyNames(c),up=(cond,fit)=>who.forEach(n=>{c.day.cond[n]=limit((c.day.cond[n]??1)+cond,0,4);c.fit[n]=limit(fitOf(c,n)+fit,30,100)}),pay=v=>{if(c.money>=v)spend(c,'해장',v)}
  if(act==='soup'){up(1,11);pay(1+2*who.length);t.eased=true}
  else if(act==='water'){up(1,6);pay(1);t.eased=true}
  else if(act==='nap'){up(1,4);t.eased=true}
  else if(act==='tease'){c.day.mood+=.22;who.forEach(n=>c.day.moods[n]=-.12)}
  else if(act==='fine'){enter(c,'숙취 벌금',2*who.length);who.forEach(n=>c.day.moods[n]=-.1)}
  else if(act==='sweat'){const ok=r()<.5;if(ok){up(2,-2);t.eased=true}else up(-1,-7);return pickOne(SWEATS[ok?0:1],r)}
}
// A light day, a bath or a proper meal puts most of it right.
const sleptOff=(c,id)=>{if(c.day.tipsy&&!c.day.tipsy.eased&&['rest','sauna','dinner'].includes(id)){tipsyNames(c).forEach(n=>c.day.cond[n]=limit((c.day.cond[n]??1)+1,0,4));c.day.tipsy.eased=true}}
const HANGLINES=['{a} 선수가 코너 플래그를 잡고 쉽니다. 플래그가 흔들립니다.','{a} 선수가 물을 마십니다. 벌써 세 병째입니다.','{a} 선수가 공이 두 개로 보인다고 합니다. 둘 다 놓쳤습니다.','{a} 선수가 갑자기 멈춰 섰습니다. 어제가 올라오는 중입니다.','벤치에서 "{a}, 어제 몇 시에 들어갔냐"고 외칩니다. 답이 없습니다.','{a} 선수가 태클을 하고 안 일어납니다. 다친 건 아니고 시원하답니다.','{a} 선수가 "다시는 안 마신다"고 했습니다. 이번 달 세 번째입니다.']
function hangAside(){if(!tie)return '';const on=tipsyNames(tie.c).filter(n=>teams[0].slice(0,5).some(p=>p.name===n));return on.length&&Math.random()<.45?pickOne(HANGLINES).replace('{a}',pickOne(on)):''}
