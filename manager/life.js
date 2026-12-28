/* The club year as our own committee runs it from 2027: one season a year, dues twice a year, a vote before every match,
   nights out instead of training, football four times a year, and prizes at the end. Rules and words only, no page code. */
/* ---------- the committee ---------- */
// Three people share the work, by job and not by title.
const COMMITTEE=[{who:'이도원',jobs:['장비 관리','운영 관리']},{who:'이동현',jobs:['어플 관리','일정 관리']},{who:'김선엽',jobs:['계좌 관리','기록 관리']}]
/* ---------- dues ---------- */
const DUES=12
const headcount=c=>MEMBERS.length+(c.rookies||0)
// January and July: the dues come in, and most of them go straight to six months of pitches.
function halfYear(c){
  const n=headcount(c),sum=n*DUES,first=!c.round;c.paid=first?1:2
  enter(c,'회비 '+n+'명',sum);spend(c,'구장 6개월 예약',sum-(first?65:35)-(c.rookies||0)*2);spend(c,'공, 조끼, 구급함',20)
  tell(c,'김선엽(계좌 관리): '+(first?'1차':'2차')+' 회비 '+n+'명, '+sum.toLocaleString('ko-KR')+'만 원 확인했습니다. 구장 6개월 치를 먼저 냈습니다.')
  if(first)tell(c,'이동현(일정 관리): '+seasonName(c.season)+' 일정을 어플에 올렸습니다. 기록은 오늘부터 새로 셉니다.')
}
/* ---------- the vote ---------- */
// Guests can only be asked after the vote. More than eighteen and there is no room. Under twelve, or in March, they play for free.
function guestsFor(c,r=Math.random){
  const n=c.day.come.length,free=n<12||dateOf(c).getMonth()===2,g=n>18?0:n<12?2+Math.floor(r()*3):Math.floor(r()*3)
  return {n:g,free,fee:free?0:g}
}
function voteOf(c){
  const come=c.day.come.length,rest=c.day.out.filter(o=>!o.hurt).length,quiet=Math.round(rest*.35),g=c.day.guests||{n:0,free:false,fee:0},gr=groundOf(c),sky=weatherOf(c)
  const lines=[]
  if(come>18)lines.push('18명이 넘어 게스트는 받지 않습니다.');else if(g.n)lines.push('게스트 '+g.n+'명이 같이 운동합니다. 멤버 지인이라 경기에는 안 나옵니다. '+(g.free?(come<12?'12명이 안 돼서':'3월 봄맞이라')+' 게스트비는 무료입니다.':'게스트비는 '+g.fee+'만 원입니다.'))
  if(!c.league&&sky.rain&&!gr.inside)lines.push(sky.text+' 예보로 투표를 일찍 마감했습니다. 우천 취소는 없습니다.')
  if(gr.planB)lines.push([t=>'플랜 A 시간을 못 잡아 '+t+'로 옮겼습니다.',t=>'이번 주 대관은 '+t+'입니다.',t=>'구장 예약이 밀려 '+t+'에 찹니다.'][(c.round+c.season)%3](hourText(hourOf(c))))
  return {come,no:rest-quiet,quiet,lines}
}
/* ---------- records for the prizes ---------- */
const AWARDS=[
  {id:'mom',name:'최다 MOM',unit:'회',of:(c,n)=>c.stats[n]?.mom||0,key:'imp',gift:'다음 시즌 등번호 우선 선택권'},
  {id:'goal',name:'득점왕',unit:'골',of:(c,n)=>c.stats[n]?.g||0,key:'fin',gift:'회식 때 고기 첫 점'},
  {id:'assist',name:'어시왕',unit:'도움',of:(c,n)=>c.stats[n]?.as||0,key:'vis',gift:'커피 쿠폰, 남에게 주기 전용'},
  {id:'guard',name:'수비왕',unit:'번 탈취',of:(c,n)=>c.stats[n]?.tk||0,key:'tck',gift:'무릎 보호대와 존경'},
  {id:'att',name:'출석왕',unit:'번 참석',of:(c,n)=>c.att[n]||0,key:'sta',gift:'주차 자리 우선권'},
  {id:'help',name:'서포터즈',unit:'번 지원',of:(c,n)=>c.help[n]||0,key:'twk',gift:'물 당번 면제권'}]
const CHORES=['공 가방을 들고 왔습니다','조끼를 빨아 왔습니다','구장 문을 열었습니다','물 두 박스를 날랐습니다','경기 영상을 찍었습니다','선 긋는 테이프를 챙겼습니다','주차비를 정산했습니다','구장 예약에 성공했습니다']
// Who turned up counts, and so does who carried the balls.
function noteDay(c,squad,r=Math.random){
  c.day.come.forEach(n=>c.att[n]=(c.att[n]||0)+1)
  for(const p of squad){if(!c.day.come.includes(p.name))continue;const s=statOf(c,p.name);s.as=(s.as||0)+(p.helped||0);s.tk=(s.tk||0)+(p.won||0)}
  const staff=COMMITTEE.map(x=>x.who),who=mix(c.day.come,r).sort((a,b)=>(staff.includes(b)?.35:0)+r()*.6-(staff.includes(a)?.35:0)-r()*.6)[0]
  if(who){c.help[who]=(c.help[who]||0)+1;c.last.helper={name:who,did:pickOne(CHORES,r)}}
}
function awardsOf(c){
  const mark=n=>averageMark(c,n)||0
  return AWARDS.map(a=>{const top=MEMBERS.map(p=>({n:p.name,v:a.of(c,p.name)})).sort((x,y)=>y.v-x.v||mark(y.n)-mark(x.n))[0];return top.v?{id:a.id,name:a.name,who:top.n,v:top.v+a.unit,gift:a.gift}:null}).filter(Boolean)
}
// Prizes are given at the July outing or the year-end party. The winners start the next season a little better for it.
function giveAwards(c){
  c.awards=awardsOf(c)
  for(const a of c.awards){learn(c,a.who,AWARDS.find(x=>x.id===a.id).key,.8);cheer(c,a.who,.3)}
  c.hall=[{s:c.season,list:c.awards.map(({id,who,v})=>({id,who,v}))},...(c.hall||[])].slice(0,12)
}
/* ---------- instead of training ---------- */
const OUTINGS=[
  {id:'dinner',name:'회식',note:'먹고 떠들고 친해지기',picks:[
    {t:'삼겹살집',cost:20,mood:.3,fit:-7,say:['{a} 선수가 세 시간 동안 고기만 구웠습니다. 본인은 두 점 먹었습니다.','{a} 선수가 볶음밥을 태웠고, {b} 선수가 "이게 맛있는 거"라고 했습니다.','사장님이 이겼냐고 물어서 모두 물을 마셨습니다.','{c} 선수가 "마지막 1인분"을 네 번 시켰습니다.']},
    {t:'동네통닭',cost:14,mood:.22,fit:-9,say:['다리는 여덟 개, 사람은 열다섯 명이었습니다. 가위바위보가 40분 걸렸습니다.','{a} 선수가 무를 세 번 리필했습니다.','{b} 선수가 작년 골 이야기를 또 했습니다. 거리가 5m 늘었습니다.']},
    {t:'국밥집',cost:9,mood:.14,fit:-2,say:['말없이 먹고 말없이 친해졌습니다.','{a} 선수가 깍두기 국물 논쟁을 시작했습니다. 결론은 안 났습니다.','{c} 선수가 공깃밥을 세 그릇 비웠습니다. 이모님이 박수를 치셨습니다.']}]},
  {id:'picnic',name:'야유회',note:'한 시즌에 한 번',limit:'season',picks:[
    {t:'족구 대회',cost:32,mood:.42,fit:-3,sharp:4,say:['{a} 선수가 풋살보다 족구를 잘한다는 사실이 밝혀졌습니다.','네트 대신 돗자리를 세웠습니다. {b} 선수가 돗자리에 걸려 넘어졌습니다.','결승전은 "라인 밟았다"로 20분 멈췄습니다.']},
    {t:'보물찾기',cost:28,mood:.48,fit:3,say:['{a} 선수가 보물을 세 개 찾았습니다. 상품은 모두 양말입니다.','{b} 선수가 숨긴 보물 하나는 아직 아무도 못 찾았습니다. 본인도 모릅니다.','1등 상품이 "다음 주 물 당번 면제"라서 다들 진심이었습니다.']},
    {t:'물놀이',cold:'눈썰매',cost:38,mood:.46,fit:11,sharp:-3,say:['{a} 선수가 준비운동을 제일 오래 하고 제일 먼저 나왔습니다.','{b} 선수가 컵라면 세 개를 먹었습니다. 오늘의 최다 득점입니다.','단체 사진에서 {c} 선수만 눈을 감았습니다. 다시 찍었는데 또 감았습니다.']}]},
  {id:'pepe',name:'페퍼론치노',note:'평일 저녁 8명, 진지하게',picks:[
    {t:'쉬지 않고 매치만',cost:-8,keys:['sta','fin'],say:['세 판을 쉬지 않고 뛰었습니다. {a} 선수가 "한 판 더"를 외쳤고 모두 못 들은 척했습니다.','{b} 선수가 웃음기 없이 뛰었습니다. 조금 무서웠습니다.']},
    {t:'1대1 집중',cost:-8,keys:['dri','tck'],say:['{a} 선수와 {b} 선수가 1대1만 스물세 번 했습니다. 전적은 서로 다르게 기억합니다.','{c} 선수가 다리 사이로 세 번 뚫렸습니다. 내일은 다리를 붙이고 자겠답니다.']},
    {t:'피드백 타임',cost:-8,keys:['dec','twk'],say:['적극적인 피드백을 약속하고 시작했습니다. {a} 선수가 너무 적극적이었습니다.','{b} 선수의 피드백은 "그냥 더 뛰어"였습니다. 모두 인정했습니다.']}]},
  {id:'soccer',name:'정기 축구 경기',note:'3월, 6월, 9월, 12월',limit:'quarter',months:[2,5,8,11],picks:[{t:'4-4-2',cost:12},{t:'4-3-3',cost:12},{t:'3-5-2',cost:12}]},
  {id:'sauna',name:'사우나',note:'지친 다리 되살리기',picks:[
    {t:'냉탕 버티기',cost:8,mood:.16,fit:14,say:['{a} 선수가 냉탕에서 7분을 버텼습니다. 말이 없어졌습니다.','{b} 선수가 "하나도 안 차갑다"를 이가 부딪치는 소리로 말했습니다.']},
    {t:'찜질방 낮잠',cost:8,mood:.08,fit:22,say:['맥반석 달걀 서른 개와 식혜 열다섯 잔. 이마로 깬 달걀은 절반입니다.','{a} 선수의 코골이가 2층까지 들렸습니다.','{c} 선수가 양머리를 접었습니다. 생각보다 잘 접었습니다.']}]},
  {id:'bowling',name:'볼링 내기',note:'손도 써 보는 날',picks:[
    {t:'팀전',cost:10,mood:.2,fit:-1,say:['{a} 선수가 스트라이크를 치고 무릎 슬라이딩을 했습니다. 직원분이 오셨습니다.','{b} 선수의 공이 옆 레인에서 스트라이크를 만들었습니다.']},
    {t:'꼴찌가 커피',cost:6,mood:.12,fit:-1,duel:true,say:['{a} 선수가 1등, {b} 선수가 꼴찌입니다. 커피는 열다섯 잔입니다.']}]},
  {id:'recruit',name:'신규회원 모집',note:'한 시즌에 한 번',limit:'season',picks:[
    {t:'유니폼 비용 지원',cost:5,mood:.06,hype:8,join:1,say:['유니폼 비용을 일부 지원한다고 하니 바로 연락이 왔습니다.','{a} 선수가 회사 동기를 데려왔습니다. "축구 좀 했다"고 합니다.']},
    {t:'게스트로 먼저 초대',cost:0,mood:.04,hype:4,join:.5,say:['게스트로 와서 두 골을 넣고 갔습니다. 단톡방이 들썩였습니다.','{b} 선수의 지인이 구경만 하러 왔다가 조끼를 입었습니다.']}]}]
const outingById=id=>OUTINGS.find(o=>o.id===id)||(typeof WORLD_OUTINGS!=='undefined'?WORLD_OUTINGS.find(o=>o.id===id):undefined)
const isCold=c=>[10,11,0,1,2].includes(dateOf(c).getMonth())
const pickName=(c,p)=>p.cold&&isCold(c)?p.cold:p.t
// Why something cannot be done today, or an empty string.
function outingShut(c,o){
  const d=dateOf(c)
  if(o.months&&!o.months.includes(d.getMonth()))return o.months.find(m=>m>=d.getMonth())===undefined?'이번 시즌에는 끝났습니다':(o.months.find(m=>m>=d.getMonth())+1)+'월에 열립니다'
  if(o.limit==='quarter'&&c.did[o.id]===c.season+'-'+d.getMonth())return '이번 분기에는 치렀습니다'
  if(o.limit==='season'&&c.did[o.id]===c.season)return '이번 시즌에는 다녀왔습니다'
  return ''
}
const ELEVENS=['망원조기축구회','성산일요축구단','합정불사조','상암새벽축구회','마포50대부','연남공차기회'],SHOTS=['헤더로 넣었습니다. 본인도 놀랐습니다','중거리 슛, 골키퍼가 해를 보고 있었습니다','코너킥 혼전에서 무릎으로 밀어 넣었습니다','40m를 혼자 몰고 가서 넣고 누웠습니다','발리슛, 빗맞아서 들어갔습니다','페널티킥을 넣었습니다. 손을 떨었습니다'],SHAPE11={'4-4-2':[4,4,2],'4-3-3':[4,3,3],'3-5-2':[3,5,2]}
// Eleven a side, four times a year. Its record is kept apart from futsal.
function playSoccer(c,shape,r){
  const squad=mix(c.day.come,r).map(member),line=[];SHAPE11[shape].forEach((n,i)=>{const want=['수비','미드','공격'][i];for(let j=0;j<n;j++){let k=squad.findIndex(p=>p.pos===want);if(k<0)k=0;const p=squad.splice(k,1)[0];line.push(p?p.name:'게스트')}})
  const keeper=squad.shift()?.name||'게스트',fw={'4-4-2':.1,'4-3-3':.45,'3-5-2':.25}[shape],leak={'4-4-2':0,'4-3-3':.4,'3-5-2':.25}[shape],gf=Math.min(6,poisson(1.7+fw,r)),ga=Math.min(6,poisson(1.6+leak,r))
  const pool=line.flatMap((n,i)=>n==='게스트'?[]:Array(i<SHAPE11[shape][0]?1:i<SHAPE11[shape][0]+SHAPE11[shape][1]?2:4).fill(n)),goals=[...Array(gf)].map(()=>({n:pickOne(pool,r),at:3+Math.floor(r()*86),how:pickOne(SHOTS,r)})).sort((a,b)=>a.at-b.at)
  const s=c.soccer;s.n++;s[gf>ga?'w':gf<ga?'l':'d']++;s.gf+=gf;s.ga+=ga;goals.forEach(g=>s.goals[g.n]=(s.goals[g.n]||0)+1)
  return {vs:pickOne(ELEVENS,r),gf,ga,goals,line,keeper,shape}
}
function outing(c,id,n,r=Math.random){
  const o=outingById(id),p=o.picks[n];if(c.phase!=='train'||outingShut(c,o)||p.cost>0&&p.cost>c.money)return null
  const d=c.day,name=pickName(c,p),crowd=mix(d.come,r),[a,b,e]=crowd,by=[],say=t=>t.replace(/\{a\}/g,a).replace(/\{b\}/g,b).replace(/\{c\}/g,e)
  const all=(fit,sharp,who=d.come)=>who.forEach(m=>{c.fit[m]=Math.round(limit(fitOf(c,m)+fit,30,100));c.sharp[m]=Math.round(limit(sharpOf(c,m)+sharp,20,100))})
  if(p.cost>0)spend(c,o.name,p.cost);if(id==='dinner')c.fed=(c.fed||0)+1;if(p.cost<0)enter(c,'페퍼론치노 일일 회비',-p.cost)
  sleptOff(c,id);c.did[id]=o.limit==='quarter'?c.season+'-'+dateOf(c).getMonth():c.season
  let text=mix(p.say||[],r).slice(0,2).map(say),who=crowd.slice(0,6),match=null,scrim=null
  if(id==='pepe'){
    // Eight volunteers go hard. Everyone else gets the night off.
    who=crowd.slice(0,8);who.forEach(m=>{p.keys.forEach(k=>learn(c,m,k,.62*(1+.12*staffOf(c,'coach'))));cheer(c,m,.08)});all(-13,8,who);all(5,-1,d.come.filter(m=>!who.includes(m)))
    const hurt=who.find(m=>d.come.length>9&&fitOf(c,m)<60&&r()<.05);if(hurt){injure(c,hurt,r);text.push(hurt+' 선수가 무리하다가 다쳤습니다.')}
    by.push('참가한 8명 '+p.keys.map(k=>NAME_OF[k]).join(', ')+' 성장','참가자 체력 -13')
  }else if(id==='soccer'){
    match=playSoccer(c,p.t,r);all(-8,5);const v=match.gf-match.ga;d.mood+=v>0?.25:v<0?-.06:.08;d.come.forEach(m=>learn(c,m,'sta',.12));who=[match.keeper,...match.line]
    text=[match.vs+'와 '+match.gf+' : '+match.ga+(v>0?', 이겼습니다.':v<0?', 졌습니다.':', 비겼습니다.'),v>0?'운동장이 이렇게 넓은 줄 몰랐다는 말이 가장 많았습니다.':'후반 20분부터 아무도 뛰지 않았습니다.'];by.push('체력 -8','경기 감각 +5',v>0?'사기 오름':v<0?'사기 조금 내림':'사기 조금 오름')
  }else if(id==='scrim'){
    scrim=playScrim(c,p.how,r);all(p.fit,p.sharp);d.mood+=p.mood*.6;scrim.sides.forEach((s,i)=>s.forEach(m=>{learn(c,m,'twk',.08);learn(c,m,'fin',.08);cheer(c,m,i===scrim.won?.1:.03)}));c.know=c.know.map(v=>Math.min(100,v+2))
    who=[...mix(scrim.sides[0],r).slice(0,4),...mix(scrim.sides[1],r).slice(0,4)];const [x,y]=scrim.score,w=scrim.won,win=scrim.names[w],lose=scrim.names[1-w]
    text=[scrim.names[0]+' '+x+' : '+y+' '+scrim.names[1]+', '+win+' 팀이 이겼습니다. 커피는 '+lose+' 팀이 삽니다.',scrim.gold?'비기면 커피가 없어서 골든골까지 갔습니다. '+scrim.gold+' 선수가 끝냈습니다.':scrim.best[1]>2?scrim.best[0]+' 선수가 '+scrim.best[1]+'골을 넣었습니다. 자체전에서만 이럽니다.':say(pickOne(PLAYLINES[p.how],r)),...(p.how==='wed'&&scrim.lent.length?[scrim.lent.length+'명이 '+scrim.names[HUSBANDS.includes(scrim.lent[0])?1:0]+' 팀으로 임대됐습니다. 신분은 그대로입니다.']:[]),'커피: '+scrim.coffee+'.'];by.push('사기 오름','체력 '+p.fit,'경기 감각 +'+p.sharp,'전술 이해도 +2');openBibs(c,scrim)
  }else{
    const eased=thaw(c,{dinner:.45,picnic:.65,sauna:.3,bowling:.35}[id]||0,r);if(eased.length){by.push(eased.some(i=>i.who.length>1)?'불화 해소':'불만 해소');text.push(duoText(eased[0])+(eased[0].who.length>1?'가 나란히 앉아 있었습니다. 다들 모른 척했습니다.':'가 그동안의 서운함을 잊었습니다.'))}
    all(p.fit||0,(p.sharp||0)-2);d.mood+=(p.mood||0)*.6;d.come.forEach(m=>cheer(c,m,(p.mood||0)*.45));if(p.duel){d.moods[a]=.3;d.moods[b]=-.15}
    if(p.mood)by.push('사기 '+(p.mood>.35?'크게 오름':p.mood>.12?'오름':'조금 오름'));if(p.fit)by.push('체력 '+(p.fit>0?'+':'')+p.fit);if(id==='picnic'){c.know=c.know.map(v=>Math.min(100,v+3));by.push('전술 이해도 +3')}
    if(p.hype){c.hype=limit(c.hype+p.hype,0,100);by.push('관중 관심 오름')}
    if(p.join){if(r()<p.join&&(c.rookies||0)<12){c.rookies=(c.rookies||0)+1;text.push('신규 회원이 한 명 늘었습니다. 다음 회비부터 '+headcount(c)+'명입니다.');by.push('회원 '+headcount(c)+'명')}else text.push('가입은 조금 더 생각해 보겠답니다.')}
  }
  if(p.cost)by.unshift(p.cost>0?'운영비 -'+p.cost+'만 원':'운영비 +'+-p.cost+'만 원')
  const m={id,s:c.season,r:roundNo(c),day:dayText(dateOf(c)),t:name,text,who,by,cold:isCold(c)||undefined,match:match||undefined,scrim:scrim?{names:scrim.names,score:scrim.score,won:scrim.won,cut:Math.min(4,scrim.sides[0].length)}:undefined}
  c.memories=[m,...c.memories].slice(0,24);d.trained=o.name+', '+name+'. '+text[0];d.outing=id;c.phase='ready';mercsArrive(c,r);if(!c.bibs)stepped(c,'ready');return m
}
/* ---------- the year at a glance ---------- */
const YEARPLAN=[[0,'상반기 회비 납부'],[2,'정기 축구 경기, 신규회원 모집'],[5,'정기 축구 경기'],[6,'하반기 회비 납부, 야유회'],[8,'정기 축구 경기'],[11,'정기 축구 경기, 송년회와 시즌 시상']]
const NOTICE=[
  ['시즌은 1년','1월부터 12월까지가 한 시즌입니다. 기록은 시즌마다 새로 셉니다.'],
  ['회비','1월과 7월에 12만 원씩, 한 해 24만 원입니다. 구장 예약에 가장 먼저 씁니다.'],
  ['신규 회원과 게스트','신규 회원은 유니폼 비용을 일부 지원합니다. 게스트는 투표가 끝난 뒤에만 부르고, 18명이 넘으면 받지 않습니다. 12명이 안 되거나 3월이면 게스트비가 무료입니다.'],
  ['노쇼','못 오면 미리 말합니다. 연락 없이 안 오면 노쇼 명단에 오르고 조끼 빨래를 맡습니다. 이 팀에서 제일 엄격한 규칙입니다.'],
  ['정기 축구 경기','3월, 6월, 9월, 12월에는 열한 명이 뛰는 축구를 합니다. 기록은 풋살과 따로 남깁니다.'],
  ['페퍼론치노','평일 저녁에 진지하게 뛸 사람만 모입니다. 정기 회비와 별개로 그날 회비를 냅니다.'],
  ['구장','망원유수지, 겨울에는 오전 10시, 여름에는 오전 8시가 플랜 A입니다. 1월과 2월에는 실내 구장을 잡아 봅니다. 우천 취소는 없습니다.'],
  ['특전','최다 MOM, 서포터즈, 출석왕, 득점왕, 어시왕, 수비왕을 12월 송년회에서 뽑습니다. 출석과 장비 지원도 기록에 들어갑니다.']]
