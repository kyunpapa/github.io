/* 명성과 동네 스폰서. The better known the club, the more shops want their name on it. Rules and words only, no page code.
   스폰서를 더 넣으려면 SPONSORS 에 한 줄 추가하면 됩니다. 삼성정육점 말고는 모두 지어낸 가게입니다.
     fame 필요한 명성, slot 자리(chest 가슴, back 등판, board 광고판), cash 연간 후원금, per 경기당 후원금(만 원), perk 아래 PERKS 의 효과
     want 사장님의 부탁: 한 시즌 안에 지키면 다음 해에 더 좋은 조건으로 이어집니다 */
const wonThis=c=>(c.results||[]).flat().filter(r=>r[0]===US&&r[2]>r[3]||r[1]===US&&r[3]>r[2]).length,went=k=>c=>c.went?.[k]||0,ourMoms=c=>Object.values(c.stats||{}).reduce((a,s)=>a+(s.mom||0),0),ourGoals=c=>Object.values(c.goals||{}).reduce((a,b)=>a+b,0)
const SPONSORS=[
  {id:'butcher',name:'삼성정육점',kind:'정육점',fame:0,slot:'chest',cash:30,perk:'beef',deal:'연간 30만 원, 명절마다 소고기',col:'#a3202b',ink:'#fff4dc',sub:'한우 한돈, 당일 도축',family:'임동균',say:'우리 사위가 거기서 뛴다면서? 고기는 내가 댈 테니 이기기만 하게.',more:['장인어른이 잠시 말이 없으셨습니다. 임동균 선수가 뛰어와서 그대로 도장을 찍었습니다.',0],want:['뒤풀이로 삼겹살집 두 번 가기',2,went('grill')],bye:'장인어른이 "내년에는 고기 좀 먹고 다니게"라고 하셨습니다. 계약은 그대로입니다. 가족이니까요.'},
  {id:'chicken',name:'망원날개통닭',kind:'치킨집',fame:7,slot:'board',cash:8,perk:'wings',deal:'이기면 치킨 두 마리',col:'#e8a020',ink:'#3a1608',sub:'날개만 서른 개, 다리는 비밀',say:'이기면 두 마리, 비기면 한 마리 구경. 어때요?',want:['시즌에 네 번 이기기',4,wonThis],bye:'"치킨을 줄 일이 없었습니다"라는 편지를 남기고 떠났습니다.'},
  {id:'pc',name:'연남다고쳐컴퓨터',kind:'컴퓨터 수리점',fame:11,slot:'board',cash:6,perk:'camera',deal:'경기 촬영 장비 지원',col:'#1d4f91',ink:'#ffffff',sub:'껐다 켜 보셨어요?',say:'카메라 세 대 빌려드릴게요. 한 대는 가끔 꺼지는데, 껐다 켜시면 됩니다.',want:['한 시즌에 열다섯 골 넣기',15,ourGoals],bye:'촬영본에 골 장면이 부족해서 떠났습니다. 카메라는 두고 갔습니다.'},
  {id:'tire',name:'상암형제타이어',kind:'타이어 가게',fame:15,slot:'board',cash:10,perk:'oil',deal:'우리 선수가 MOM이면 엔진오일 교체권',col:'#1b1d20',ink:'#ffd23f',sub:'형은 앞바퀴, 동생은 뒷바퀴',say:'잘 뛰는 사람은 엔진부터 다르죠. 오일은 저희가 갈아 드립니다.',want:['우리 선수가 MOM 네 번 받기',4,ourMoms],bye:'형제가 의논했는데 의견이 갈렸답니다. 떠나자는 쪽이 이겼습니다.'},
  {id:'clinic',name:'합정무릎튼튼정형외과',kind:'정형외과',fame:19,slot:'board',cash:10,perk:'clinic',deal:'선수 진료비 할인, 부상 회복이 빨라짐',col:'#e9f4f1',ink:'#0f6b57',sub:'계단이 무서우신 분',say:'단체로 오시는 게 벌써 네 번째라서요. 차라리 후원을 하겠습니다.',want:['매너 좋은 팀 한 곳과 친해지기',1,c=>Object.values(c.foes||{}).filter(f=>f.v<=-15).length],bye:'"환자를 줄이려고 후원했는데 늘었습니다"라며 떠났습니다.'},
  {id:'estate',name:'서교행복부동산',kind:'부동산',fame:23,slot:'back',cash:0,per:2.5,perk:'',deal:'유니폼 등판 광고, 경기당 2만 5천원',col:'#f2e6c9',ink:'#7a2417',sub:'급매 전문, 급하지 않아도 됨',say:'등이 넓은 분이 많아서 좋네요. 전화번호까지 들어가겠습니다.',want:['관중 열 명 넘겨 보기',10,c=>c.topFans||0],bye:'등판을 본 사람이 별로 없었답니다. 다들 우리 얼굴만 봤다고 위로해 주셨습니다.'},
  {id:'song',name:'신촌앙코르코인노래방',kind:'노래방',fame:27,slot:'board',cash:6,perk:'song',deal:'노래방 2차 반값',col:'#6a2c86',ink:'#ffe37a',sub:'서비스 시간은 사장님 기분',say:'그 팀이죠? 군가 네 곡 연속으로 부르신. 반값에 해 드릴게요. 군가는 두 곡까지만요.',want:['노래방 2차 세 번 가기',3,went('song')],bye:'"안 오실 거면 후원을 왜 받으셨어요"라는 문자를 남겼습니다.'},
  {id:'lunch',name:'마포김밥천하',kind:'분식집',fame:32,slot:'board',cash:14,perk:'lunch',deal:'원정 경기마다 도시락',col:'#f0642c',ink:'#ffffff',sub:'메뉴 184개, 다 됩니다',say:'원정 가실 때 김밥 싸 드릴게요. 참치는 주장만요.',want:['시즌에 여섯 번 이기기',6,wonThis],bye:'도시락 통이 안 돌아와서 떠났습니다. 열여덟 개랍니다.'},
  {id:'sauna',name:'홍제불가마사우나',kind:'사우나',fame:37,slot:'board',cash:12,perk:'sauna',deal:'경기 뒤 이용권, 체력 회복',col:'#5a3a24',ink:'#ffe9c4',sub:'식혜는 두 잔까지',say:'양머리 접을 줄 아는 분만 받습니다. 계시죠?',want:['스물다섯 골 넣기',25,ourGoals],bye:'수건이 서른 장 없어졌답니다. 우리는 아니라고 했습니다.'},
  {id:'insure',name:'여의도칼퇴보험',kind:'보험',fame:43,slot:'board',cash:10,perk:'insure',deal:'다치면 보험금 6만 원',col:'#0d3b66',ink:'#faf0ca',sub:'18시 01분부터 전화 안 받음',say:'이 팀은 위험률이 재밌네요. 후원하면서 연구하겠습니다.',want:['관중 스무 명 넘겨 보기',20,c=>c.topFans||0],bye:'보험금이 후원금을 넘어서 떠났습니다. 계산은 정확했습니다.'},
  {id:'shoes',name:'성수수제축구화',kind:'신발 공방',fame:50,slot:'back',cash:20,per:4,perk:'shoes',deal:'등판 광고, 경기당 4만 원과 풋살화 지원',col:'#262626',ink:'#f5efe4',sub:'한 켤레에 3주, 한 짝에 1주 반',say:'발 모양을 다 떠 가겠습니다. 냄새는 안 떠 갑니다.',want:['우리 선수가 MOM 여섯 번 받기',6,ourMoms],bye:'밑창이 한 달 만에 닳아서 장인이 상처받았답니다.'},
  {id:'robot',name:'강남로봇커피',kind:'카페',fame:56,slot:'chest',cash:45,per:5,perk:'coffee',deal:'가슴 광고, 연간 45만 원에 경기당 5만 원',col:'#0b6e4f',ink:'#ffffff',sub:'로봇이 내리고 사람이 쏟습니다',say:'가슴 자리를 원합니다. 로봇이 분석한 결과, 거기가 제일 잘 보입니다.',want:['시즌에 여덟 번 이기기',8,wonThis],bye:'로봇이 계약 종료 버튼을 눌렀습니다. 설득이 안 통했습니다.'},
  {id:'water',name:'한강맑은물',kind:'생수',fame:68,slot:'board',cash:35,per:4,perk:'water',deal:'연간 35만 원, 경기당 4만 원과 물 무제한',col:'#cfeaf5',ink:'#0a4d80',sub:'한강 물은 아닙니다',say:'물 많이 드시는 팀이라고 들었습니다. 뛰어서인지 숙취인지는 안 묻겠습니다.',want:['관중 삼백 명 넘겨 보기',300,c=>c.topFans||0],bye:'물값이 후원금보다 많이 나왔답니다.'},
  {id:'star',name:'남산별빛전자',kind:'전자 회사',fame:80,slot:'chest',cash:120,per:10,perk:'camera',deal:'가슴 광고, 연간 120만 원에 경기당 10만 원',col:'#101623',ink:'#9fd3ff',sub:'동네 팀을 우주까지',say:'본사 직원이 다 같이 봅니다. 회의 시간에요.',want:['시즌에 아홉 번 이기기',9,wonThis],bye:'분기 실적 발표에서 우리 이름이 빠졌습니다.'}]
const sponsorOf=id=>SPONSORS.find(s=>s.id===id),SLOTNAME={chest:'유니폼 가슴',back:'유니폼 등판',board:'경기장 광고판'}
/* ---------- fame ---------- */
const FAMES=[[0,'우리만 아는 팀'],[7,'골목에서 알아보는 팀'],[19,'동네에서 유명한 팀'],[37,'옆 동네까지 소문난 팀'],[55,'서울이 아는 팀'],[74,'리그의 얼굴'],[90,'전국구']]
// Mostly what the club has done over the years, partly how much it is talked about right now.
function fameOf(c){const r=recordOf(c),best=Math.max(c.league,...(c.past||[]).map(p=>p.kind==='up'?p.league+1:p.league),0);return Math.round(limit(r.w*.72+r.d*.25+best*13+c.hype*.13+(c.titles?.length||0)*6+(c.past||[]).filter(p=>p.cup==='우승').length*8+(c.fame||0),0,100))}
const fameName=v=>FAMES.findLast(x=>v>=x[0])[1]
/* ---------- contracts ---------- */
const sponOf=c=>c.spon??={on:[],offers:[],no:{},years:{},done:[]}
const dealsOn=c=>(c?.spon?.on||[]).map(d=>({...d,s:sponsorOf(d.id)})).filter(d=>d.s),hasPerk=(c,k)=>dealsOn(c).some(d=>d.s.perk===k)
const boardRoom=c=>4+c.league*2,inSlot=(c,k)=>dealsOn(c).filter(d=>d.slot===k),RATE=[1,1.3,1.6]
const termsOf=(c,s)=>{const y=1+.15*Math.min(4,c.spon?.years?.[s.id]||0);return {cash:Math.round((s.cash||0)*RATE[c.league]*y),per:Math.round((s.per||0)*RATE[c.league]*y*2)/2}}
const wantOf=(c,s)=>{const [t,n,f]=s.want,v=Math.min(n,f(c));return {t,n,v,ok:v>=n}}
// One new letter at a time, and never more than two on the desk.
function sponsorMail(c,r){
  const q=sponOf(c),v=fameOf(c);if(q.offers.length>1)return
  const free=s=>!q.on.some(d=>d.id===s.id)&&!q.offers.some(o=>o.id===s.id)&&q.no[s.id]!==c.season&&v>=s.fame&&(s.slot==='board'?inSlot(c,'board').length+q.offers.filter(o=>sponsorOf(o.id).slot==='board').length<boardRoom(c):true)
  const first=SPONSORS[0];let s=null;if(free(first)&&(c.season>1||c.results.length))s=first;else if(c.season>1||c.results.length>1){const l=SPONSORS.slice(1).filter(free);if(l.length&&r()<.6)s=l[r()<.6?l.length-1:Math.floor(r()*l.length)]}
  if(!s)return;q.offers.push({id:s.id,at:roundKey(c),...termsOf(c,s)});tell(c,josa(s.name,'이','가')+' 후원하고 싶답니다. '+s.deal+'.','good')
}
const DEMOTED={butcher:'가슴에서 광고판으로 옮긴다고 전화드렸습니다. 장인어른은 "그래, 바쁠 텐데"라고 하셨습니다. 임동균 선수의 이번 명절이 길어질 것 같습니다.'}
const noRoom=(c,s)=>s.slot==='board'&&inSlot(c,'board').length>=boardRoom(c)
function signSponsor(c,id){
  const q=sponOf(c),o=q.offers.find(o=>o.id===id),s=sponsorOf(id);if(!o||!s||noRoom(c,s))return null;const out=[]
  if(s.slot!=='board')for(const d of [...q.on].filter(d=>d.slot===s.slot)){
    const old=sponsorOf(d.id);if(inSlot(c,'board').length<boardRoom(c)){d.slot='board';out.push(DEMOTED[d.id]||old.name+' 광고는 경기장 광고판으로 옮겼습니다. 글씨를 조금 키워 드렸습니다.')}else{q.on=q.on.filter(x=>x!==d);out.push(old.name+' 광고판 자리가 없어 계약을 끝냈습니다.')}
    if(old.family&&member(old.family)){cheer(c,old.family,-.3);c.trust=limit(c.trust-1,0,100)}}
  q.offers=q.offers.filter(x=>x!==o);q.on.push({id,slot:s.slot,cash:o.cash,per:o.per,s:c.season,k:c.gc?.mem.k||0});q.years[id]=(q.years[id]||0)+1;if(o.cash)enter(c,s.name+' 후원금',o.cash);q.fresh={id,k:c.gc?.mem.k||0}
  if(s.family&&member(s.family)?.on)cheer(c,s.family,.25);c.fame=(c.fame||0)+.4;medals(c);tell(c,s.name+' 계약을 맺었습니다. '+SLOTNAME[s.slot]+'에 이름이 붙습니다.','good');stepped(c,'sponsor',id);return out
}
// Asking for a little more. It can go either way, except with family.
function haggle(c,id,r=Math.random){
  const q=sponOf(c),o=q.offers.find(o=>o.id===id),s=sponsorOf(id);if(!o||o.asked)return null;o.asked=true
  if(s.family)return {ok:false,text:s.more[0],sign:signSponsor(c,id)}
  if(r()<.45+fameOf(c)*.002+(c.trust-50)*.002){o.cash=Math.round(o.cash*1.3);o.per=Math.round(o.per*2.6)/2;o.up=true;return {ok:true,text:pickOne(['"감독님 말씀 잘하시네"라며 숫자를 고쳐 적었습니다.','계산기를 두 번 두드리더니 고개를 끄덕였습니다.','잠시 통화하고 오더니 좋다고 합니다. 사모님이 허락하셨답니다.'],r)}}
  if(r()<.45){q.offers=q.offers.filter(x=>x!==o);q.no[id]=c.season;return {ok:false,gone:true,text:pickOne(['"그럼 다음에 뵙죠"라고 했습니다. 다음은 내년입니다.','커피를 다 마시고 일어났습니다. 커피값은 우리가 냈습니다.'],r)}}
  return {ok:false,text:pickOne(['"그게 저희 최선입니다"라고 했습니다. 진심인 얼굴입니다.','웃으면서 못 들은 척하셨습니다. 조건은 그대로입니다.'],r)}
}
function refuseSponsor(c,id){const q=sponOf(c),s=sponsorOf(id);q.offers=q.offers.filter(o=>o.id!==id);q.no[id]=c.season;if(s.family&&member(s.family)){cheer(c,s.family,-.35);return '장인어른 제안을 거절했습니다. 임동균 선수가 단톡방에서 말이 없어졌습니다.'}return josa(s.name,'은','는')+' 다음 시즌에 다시 물어보겠답니다.'}
/* ---------- what they give ---------- */
function sponsorMatch(c,r){
  const l=c.last,win=l.score[0]>l.score[1],out=[],all=f=>c.day.come.forEach(f),rest=v=>all(n=>c.fit[n]=limit(fitOf(c,n)+v,30,100)),say=(d,t)=>out.push([d.id,t])
  for(const d of dealsOn(c)){const s=d.s;if(d.per){enter(c,s.name+' 후원금',d.per);say(d,'경기당 후원금 '+d.per+'만 원이 들어왔습니다.')}
    if(s.perk==='wings'&&win){all(n=>cheer(c,n,.05));say(d,'치킨 두 마리가 도착했습니다. '+c.day.come.length+'명이 나눴습니다. 다리는 네 개였습니다.')}
    if(s.perk==='camera'){c.know[c.plan.style]=Math.min(100,c.know[c.plan.style]+1);c.hype=limit(c.hype+1,0,100);if(r()<.4)say(d,pickOne(['카메라 세 대로 찍었습니다. 두 대는 우리 벤치를 찍고 있었습니다.','빌려준 카메라로 전술 영상을 만들었습니다. 배경 음악이 조금 큽니다.'],r))}
    if(s.perk==='oil'&&l.mom?.side===0&&member(l.mom.name)){cheer(c,l.mom.name,.16);say(d,l.mom.name+' 선수가 엔진오일 교체권을 받았습니다. 이번 시즌 '+ourMoms(c)+'장째입니다.')}
    if(s.perk==='sauna'){rest(5);if(r()<.35)say(d,'사우나 이용권으로 다 같이 몸을 녹였습니다. 양머리는 여섯 명만 접었습니다.')}
    if(s.perk==='lunch'&&!l.home){rest(4);say(d,'원정 도시락이 나왔습니다. 참치김밥은 주장 것입니다.')}
    if(s.perk==='shoes')all(n=>c.sharp[n]=Math.round(limit(sharpOf(c,n)+2,20,100)))
    if(s.perk==='coffee')all(n=>cheer(c,n,.02));if(s.perk==='water')rest(3)}
  // Doctors and insurers look at whoever went down today.
  const down=Object.entries(c.hurt).filter(([n,h])=>!h.seen&&c.day.out.some(o=>o.name===n&&o.fresh));for(const [n,h] of down){h.seen=true
    if(hasPerk(c,'clinic')&&h.n>1){h.n--;out.push(['clinic',n+' 선수가 바로 진료를 받았습니다. 회복이 한 라운드 빨라집니다.'])}if(hasPerk(c,'insure')){enter(c,'보험금',6);out.push(['insure',n+' 선수 보험금 6만 원이 나왔습니다. 6시 전이라 빨랐습니다.'])}}
  // The day the father-in-law came to watch.
  if(c.day.dad){const n=c.day.dad,g=l.goals.filter(g=>g.side===0&&g.name===n).length,sat=(l.sat||[]).includes(n)||!c.day.come.includes(n)
    if(g){enter(c,'삼성정육점 특별 보너스',3*g);cheer(c,n,.2);out.unshift(['butcher','장인어른 앞에서 '+n+' 선수가 '+(g>1?g+'골을':'골을')+' 넣었습니다. 소고기 '+g+'근 값이 더 들어왔습니다.'])}else if(sat){cheer(c,n,-.12);out.unshift(['butcher','장인어른이 보러 오셨는데 '+n+' 선수는 벤치에 있었습니다. 다음 달 고기가 조금 얇아질 것 같습니다.'])}else{cheer(c,n,.08);out.unshift(['butcher','장인어른이 끝까지 보고 가셨습니다. '+n+' 선수 이름을 네 번 부르셨습니다. 한 번은 "밥 먹었나"였습니다.'])}}
  l.spon=out.slice(0,5)
}
function sponsorDay(c,r){
  const q=sponOf(c),d=dateOf(c)
  // A new year: those who were content stay and pay again, the others have packed.
  if(q.on.some(x=>x.s<c.season)){for(const x of [...q.on]){if(x.s>=c.season)continue;const s=sponsorOf(x.id);if(x.leave){q.on=q.on.filter(y=>y!==x);continue}x.s=c.season;q.years[x.id]=(q.years[x.id]||0)+1;const t=termsOf(c,s);x.cash=t.cash;x.per=t.per;if(x.cash)enter(c,s.name+' 후원금',x.cash)}tell(c,'올해 스폰서는 '+(q.on.length?q.on.map(x=>sponsorOf(x.id).name).join(', ')+'입니다.':'아직 없습니다.'),'good')}
  // A smaller ground has a shorter fence.
  while(inSlot(c,'board').length>boardRoom(c)){const x=inSlot(c,'board').filter(d=>!d.s.family).sort((a,b)=>a.s.fame-b.s.fame)[0];if(!x)break;q.on=q.on.filter(y=>y.id!==x.id);tell(c,'구장이 작아져 '+x.s.name+' 광고판 자리가 없어졌습니다. 정중하게 돌려드렸습니다.','bad')}
  // 설 and 추석, or the first match day after them.
  const feast=d.getMonth()===1?'설':d.getMonth()===8||d.getMonth()===9?'추석':'',key=c.season+feast;if(feast&&hasPerk(c,'beef')&&q.beef!==key){q.beef=key;q.beefK=c.gc?.mem.k||0;MEMBERS.forEach(p=>{cheer(c,p.name,.14);c.fit[p.name]=limit(fitOf(c,p.name)+10,30,100)});tell(c,feast+' 선물로 삼성정육점에서 소고기가 왔습니다. 한 사람에 한 근씩입니다. 체력과 사기가 올랐습니다.','good')}
  c.day.dad=undefined;const n=sponsorOf('butcher').family;if(q.on.some(x=>x.id==='butcher')&&q.dad!==c.season&&c.results.length>2&&c.day.come.includes(n)&&r()<.3){q.dad=c.season;c.day.dad=n;tell(c,'오늘 삼성정육점 사장님이 경기를 보러 오십니다. '+n+' 선수가 유니폼을 다려 입었습니다.','')}
  sponsorMail(c,r)
}
function sponsorYear(c){
  const q=sponOf(c);q.done=[];q.offers=[];for(const x of q.on){const s=sponsorOf(x.id),w=wantOf(c,s);x.leave=!w.ok&&!s.family;q.done.push({id:x.id,ok:w.ok,t:w.ok?pickOne(['내년에도 함께하자고 합니다. 조건도 올려 준답니다.','사장님이 직접 와서 악수했습니다. 내년에도 붙습니다.','"올해 장사 잘됐습니다"라며 재계약했습니다.'],seeded(c.id+x.id+c.season)):s.bye})}
}
ONSTEP.push((c,what)=>{if(onWorld(c)||what==='match'&&c.cupDay?.pre)return;const r=()=>Math.random();if(what==='day'){if(c.phase==='event')sponsorDay(c,r)}else if(what==='match')sponsorMatch(c,r);else if(what==='end')sponsorYear(c)})
/* ---------- where the names appear ---------- */
const chestName=c=>inSlot(c,'chest')[0]?.s.name||'',backName=c=>inSlot(c,'back')[0]?.s.name||'',boardAds=c=>[...inSlot(c,'chest'),...inSlot(c,'back'),...inSlot(c,'board')].map(d=>d.s)
const ADLINES=['공이 {s} 광고판을 맞고 튕겼습니다. 사장님이 좋아하십니다.','{s} 사장님이 관중석에서 쿠폰을 나눠 줍니다. 경기보다 인기입니다.','카메라가 {s} 광고판을 잡았습니다. 우리 카메라맨은 약속을 지킵니다.','{s} 광고판이 살짝 기울었습니다. 이도원 선수가 뛰어가 세웁니다.']
function sponAside(){if(!tie)return '';if(tie.c.day.dad&&Math.random()<.35)return pickOne(['삼성정육점 사장님이 "사위!"라고 외쳤습니다. 세 명이 돌아봤습니다.','관중석에서 장인어른이 팔짱을 끼셨습니다. '+tie.c.day.dad+' 선수가 갑자기 전력 질주합니다.']);const l=boardAds(tie.c);return l.length&&Math.random()<.35?pickOne(ADLINES).replace('{s}',pickOne(l).name):''}
MEDALS.push(['spon1','첫 스폰서','첫 후원 계약을 맺는다',c=>Object.keys(c.spon?.years||{}).length>0],['spon5','걸어 다니는 광고판','스폰서 다섯 곳과 함께한다',c=>(c.spon?.on.length||0)>=5],['dad3','장인어른의 자랑','삼성정육점과 3년째 함께한다',c=>(c.spon?.years.butcher||0)>=3])
