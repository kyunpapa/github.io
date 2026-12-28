/* 비공식 개인 기록. The club keeps two sets of books: the league's, and this one. Who came late, who bought the water, whose shots
   are still in the air. Everything in here comes from something that happened in this career; nothing is made up for the prize-giving.
   Rules only, no page code. */
const ODDS=[
  {id:'late',icon:'🐢',name:'코리안 타임',by:'누적 지각 시간',text:v=>v+'분'},
  {id:'moon',icon:'🚀',name:'NASA 공식 후원선수',by:'구장 밖 슈팅',text:v=>v+'개'},
  {id:'glove',icon:'🧤',name:'강제 수문장',by:'비자발적 골키퍼',text:v=>v+'번'},
  {id:'chat',icon:'📱',name:'단톡방 지박령',by:'단톡방 메시지',text:v=>v+'개'},
  {id:'ghost',icon:'👻',name:'투명인간',by:'읽고 답 없음',text:v=>v+'번'},
  {id:'ride',icon:'🚗',name:'망원의 우버',by:'카풀 제공',text:v=>v+'명 태움'},
  {id:'beer',icon:'🍺',name:'알코올 발롱도르',by:'뒤풀이 참석률',text:v=>v+'%'},
  {id:'purse',icon:'💸',name:'구단주',by:'사비 지출',text:v=>v.toLocaleString('ko-KR')+'원'},
  {id:'bail',icon:'🙏',name:'다음 주엔 꼭',by:'참석 취소',text:v=>v+'번'},
  {id:'glass',icon:'🩹',name:'유리몸',by:'부상 일수',text:v=>v+'일'},
  {id:'loud',icon:'📢',name:'인간 확성기',by:'경기 중 외침',text:v=>v+'번'},
  {id:'run',icon:'🏃',name:'무의미한 활동량',by:'공격포인트 대비 활동량',text:v=>v.toFixed(1)}]
const oddById=id=>ODDS.find(a=>a.id===id)
function oddOf(c){
  if(c.odd?.s!==c.season)c.odd={s:c.season,by:{},why:{},nights:0,key:'',on:0,hurt:{},today:[],lead:{}}
  c.oddAll??={};return c.odd
}
// One line in the book, for this season and for good. The two best stories of each man are kept as evidence.
function jot(c,k,n,v=1,why=''){
  if(!member(n)?.on||!(v>0))return;const o=oddOf(c),b=o.by[k]??={},a=c.oddAll[k]??={};b[n]=(b[n]||0)+v;a[n]=(a[n]||0)+v
  if(why){const w=(o.why[k]??={})[n]??=[];w.unshift([v,why]);w.sort((x,y)=>y[0]-x[0]);w.length=Math.min(w.length,2)}
}
/* ---------- reading it ---------- */
function oddValue(c,k,n,all=false){
  const b=all?(oddOf(c),c.oddAll):oddOf(c).by
  if(k==='chat')return all?c.gc?.cnt[n]||0:c.gc?.year.s===c.season?c.gc.year.by[n]||0:0
  if(k==='beer'){const N=all?c.oddNights||0:c.odd.nights;return N>1?Math.round(100*(b.beer?.[n]||0)/N):0}
  if(k==='run'){const km=(b.run?.[n]||0)/1000;return km>4?km/((b.pts?.[n]||0)+1):0}
  return b[k]?.[n]||0
}
function oddText(c,k,n,all=false){
  const b=all?c.oddAll:oddOf(c).by
  if(k==='run')return ((b.run?.[n]||0)/1000).toFixed(1)+'km, 공격포인트 '+(b.pts?.[n]||0)
  if(k==='beer')return (all?c.oddNights||0:c.odd.nights)+'번 중 '+(b.beer?.[n]||0)+'번'
  return oddById(k).text(oddValue(c,k,n,all))
}
const oddList=(c,k,all=false)=>MEMBERS.map(p=>({n:p.name,v:oddValue(c,k,p.name,all)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).map(x=>({...x,text:oddText(c,k,x.n,all)}))
// The man in front, if he is clearly in front. Used by the group chat.
const oddLead=(c,k,least=1)=>{const l=oddList(c,k);return l[0]&&l[0].v>=least&&l[0].v>(l[1]?.v||0)?l[0]:null}
/* ---------- how it gets in ---------- */
const GLOVEWHY=['가위바위보 네 번 연속 짐','"잠깐만 서 있어 봐"에 속음','신발 끈 묶는 사이에 다들 뛰어나감','골대 근처에 서 있었다는 이유로','장갑이 손에 맞는다는 이유로','제일 늦게 대답해서','"키 크잖아"라는 말에 반박 못 함','물 마시고 오니 자리가 거기뿐이라서']
const BOUGHT=[['이온음료 두 박스',26400],['얼음과 생수',11800],['파스와 테이핑 테이프',18700],['바나나 두 송이',9800],['공기 주입기',14900],['경기 후 아이스크림 열여섯 개',19200],['새 호루라기',7500],['빗자루와 쓰레기봉투',8600],['응원용 부부젤라',12000],['핫팩 한 상자',15900],['주차비 네 대분',24000],['양말 여섯 켤레',21000]]
const YELLS=['"내 거!" 했는데 공은 옆 사람에게 갔습니다','"뒤에!"를 앞에 대고 외쳤습니다','"좋아!"를 상대 패스에도 했습니다','"올려!"와 "내려!"를 같이 외쳤습니다','"파이팅!"에 옆 코트가 대답했습니다','"야!" 한마디에 일곱 명이 돌아봤습니다']
const hasCar=(c,n)=>seeded(c.id+n+'car')()<(DADS.includes(n)?.85:HUSBANDS.includes(n)?.6:.28)
const loudOf=(c,n)=>({이도원:6.5,이건희:5}[n]??.5+4.6*seeded(c.id+n+'loud')()**2.2)
// The same few always end up in goal. Nobody knows how.
function gloveOn(c,why,r,not=[]){const l=c.day.come.filter(n=>n!==COACH&&!not.includes(n));if(!l.length)return null;const n=l.map(n=>[n,(.25+seeded(c.id+n+'glove')())*(.25+r())]).sort((a,b)=>b[1]-a[1])[0][0];jot(c,'glove',n,1,why);return n}
// A new day: whoever has been out since the last match has lost those days too.
function oddDay(c){const old=c.galas?.[0];if(old&&old.at<old.list.length&&old.s<c.season)old.at=old.list.length;const o=oddOf(c),now=dateOf(c).getTime(),gap=o.on?Math.round((now-o.on)/864e5):0;if(gap>0)for(const n in o.hurt)jot(c,'glass',n,Math.min(28,gap),o.hurt[n]);o.on=now;o.hurt={}}
// People set out for the ground: in whose car, and who is not there when the whistle for the warm-up goes.
function oddReady(c,r=Math.random){
  const o=oddOf(c),d=c.day,key=roundKey(c);if(o.key===key)return;o.key=key;o.now={glove:null,late:null}
  if(d.outing==='scrim'&&c.scrim?.last){
    const l=c.scrim.last,first=gloveOn(c,'자체전, '+pickOne(GLOVEWHY,r),r);gloveOn(c,'자체전, '+pickOne(GLOVEWHY,r),r,[first]);l.late.forEach(x=>jot(c,'late',x.n,x.m,x.why))
    l.buyers.forEach(n=>jot(c,'purse',n,Math.round(l.drinkers.length*4500/l.buyers.length/100)*100,'자체전 커피 내기'))
  }else if(d.outing==='soccer'&&c.memories[0]?.match)jot(c,'glove',c.memories[0].match.keeper,1,'정기 축구에서 90분 내내')
  else if(o.drill)gloveOn(c,'슈팅 훈련, '+pickOne(GLOVEWHY,r),r)
  o.drill=false;o.now.glove=gloveOn(c,'경기 전 몸풀기, '+pickOne(GLOVEWHY,r),r)
  const all=mix(d.come,r),own=all.filter(n=>hasCar(c,n)).slice(0,1+Math.floor(r()*3)),walk=all.filter(n=>!hasCar(c,n)&&n!==COACH),cars=[]
  for(const n of own){const who=walk.splice(0,1+Math.floor(r()*3.4));if(!who.length)break;cars.push({d:n,who});jot(c,'ride',n,who.length,who.join(', ')+' 선수를 태움')}
  // One slow man makes a slow car.
  const late=[];for(const x of lateOnes(c,r).slice(0,Math.floor(r()*(c.rule==='late'?2.6:3.6)))){
    if(late.some(y=>y.n===x.n))continue;late.push(x);const car=cars.find(q=>q.d===x.n||q.who.includes(x.n))
    if(car)for(const n of [car.d,...car.who])if(!late.some(y=>y.n===n))late.push({n,m:x.m,why:car.d===x.n?x.n+' 선수 차를 탔습니다':x.n+' 선수를 집 앞에서 기다렸습니다',with:x.n})}
  late.forEach(x=>jot(c,'late',x.n,x.m,x.why));d.cars=cars;d.late=late;o.now.late=late.filter(x=>!x.with).sort((a,b)=>b.m-a.m)[0]||null
}
// A match is played on a short clock; this brings the metres back to about two and a half kilometres a man.
const METRES=4
function oddMatch(c,squad,r=Math.random){
  const o=oddOf(c),d=c.day,l=c.last,now=o.now||{},today=[],add=(k,n,t,w)=>today.push({k,n,t,w}),was={};for(const a of ODDS)was[a.id]=oddLead(c,a.id)?.n
  let high=null,loud=null
  for(const p of squad){
    const n=p.name,mins=p.minutes||0;if(!mins||!member(n)||!d.come.includes(n))continue
    // Without a match engine at hand the distance is what his minutes are worth.
    jot(c,'run',n,Math.round(p.ran?p.ran*METRES:mins/480*115));jot(c,'pts',n,l.goals.filter(g=>g.side===0&&g.name===n).length+(p.helped||0))
    if(p.moon){jot(c,'moon',n,p.moon);if(!high||p.moon>high[1])high=[n,p.moon]}
    const v=poisson(loudOf(c,n)*mins/9600,r);if(v){const y=pickOne(YELLS,r);jot(c,'loud',n,v,y);if(!loud||v>loud[1])loud=[n,v,y]}
  }
  const roll=typeof rollOf==='function'?rollOf(c):{maybe:[],no:d.out.filter(x=>!x.hurt).map(x=>({name:x.name,text:x.why}))},gone=roll.no.filter(x=>!x.hurt&&!sulking(c,x.name)&&!c.ban[x.name])
  gone.forEach(x=>jot(c,'bail',x.name,x.text===LISTED?2:1,x.text===LISTED?'참석을 누르고 안 옴':x.text))
  const quiet=n=>{const h=typeof chatterOf==='function'&&c.gc?chatterOf(c,n):[];return h[0]==='lurk'?.6:h[0]==='sleep'?.45:/lurk|sleep/.test(h[1])?.25:.04},mute=new Set(roll.maybe.map(x=>x.name));for(const p of MEMBERS)if(p.name!==COACH&&(mute.has(p.name)||r()<quiet(p.name)))jot(c,'ghost',p.name)
  // Somebody always pays for something, and never hands in the receipt.
  const buyer=mix(d.come,r).sort((a,b)=>seeded(c.id+b+'purse')()+r()-seeded(c.id+a+'purse')()-r())[0],[item,cost]=pickOne(BOUGHT,r);if(r()<.8){jot(c,'purse',buyer,cost,item);add('purse',buyer,'사비로 '+josa(item,'을','를')+' 샀습니다. '+cost.toLocaleString('ko-KR')+'원',.5)}
  o.hurt=Object.fromEntries(Object.entries(c.hurt).map(([n,h])=>[n,h.what]))
  if(now.late)add('late',now.late.n,now.late.m+'분 지각. '+now.late.why,.6+now.late.m/60)
  if(high)add('moon',high[0],'슛 '+high[1]+'개가 구장 밖으로 나갔습니다',.4+high[1]*.25)
  if(now.glove)add('glove',now.glove,'몸풀기 때 골문에 섰습니다. 자원한 적은 없습니다',.4)
  if(gone.length){const x=pickOne(gone,r);add('bail',x.name,'못 왔습니다. '+(x.text===LISTED?'참석은 눌렀습니다':'"'+x.text+'"'),x.text===LISTED?1:.45)}
  if(loud&&loud[1]>4)add('loud',loud[0],loud[1]+'번 외쳤습니다. '+loud[2],.35+loud[1]*.04)
  const car=[...(d.cars||[])].sort((a,b)=>b.who.length-a.who.length)[0];if(car?.who.length>2)add('ride',car.d,car.who.length+'명을 태우고 왔습니다. 기름값은 못 받았습니다',.45)
  // News of the table itself goes first.
  for(const a of ODDS){const x=oddLead(c,a.id);if(x&&was[a.id]&&x.n!==was[a.id]&&c.results.length>3)add(a.id,x.n,a.name+' 1위에 올랐습니다. '+a.by+' '+x.text,1.4)}
  const seen=new Set();o.today=today.sort((a,b)=>b.w+r()*.5-a.w-r()*.5).filter(x=>!seen.has(x.k)&&!seen.has(x.n)&&seen.add(x.k)&&seen.add(x.n)).slice(0,3).map(({k,n,t})=>({k,n,t}))
}
function oddSupper(c,r=Math.random){
  const p=c.last?.party,o=oddOf(c);if(!p||p.at==='home')return
  if(!p.noted){p.noted=true;o.nights++;c.oddNights=(c.oddNights||0)+1;p.who.forEach(n=>jot(c,'beer',n))}
  if(p.at==='song'&&!p.cab){const n=pickOne(p.who.filter(n=>member(n)?.on&&n!==COACH),r);p.cab=n||'-';if(n)jot(c,'purse',n,12000+Math.round(r()*28)*1000,'노래방 끝나고 심야 택시비')}
}
/* ---------- 연말 송년회 시상식 ---------- */
// Fixed the moment the season ends. Whoever shares first place gets it if he has fewer prizes already.
function makeGala(c){
  const o=oddOf(c),won={},list=[]
  for(const a of ODDS){const l=oddList(c,a.id);if(!l.length)continue
    const w=l.filter(x=>x.v===l[0].v).sort((x,y)=>(won[x.n]||0)-(won[y.n]||0))[0];won[w.n]=(won[w.n]||0)+1
    list.push({id:a.id,top:[w,...l.filter(x=>x!==w).slice(0,2)].map(x=>[x.n,x.text]),why:(o.why[a.id]?.[w.n]||[]).map(x=>x[1])})}
  // Older evenings keep the winners only.
  c.galas=[{s:c.season,list,at:0,hits:0,said:[]},...(c.galas||[]).map(g=>({s:g.s,at:g.list.length,hits:g.hits,list:g.list.map(a=>({id:a.id,top:a.top.slice(0,1)}))}))].slice(0,12)
  return c.galas[0]
}
const galaOf=c=>c.phase==='end'&&c.galas?.[0]?.s===c.season?c.galas[0]:null
const galaOpen=c=>{const g=galaOf(c);return !!g&&g.at<g.list.length}
// Three names on the envelope, in no particular order.
const nominees=(c,g,i=g.at)=>mix(g.list[i].top.map(x=>x[0]),seeded(c.id+g.s+g.list[i].id))
function openEnvelope(c,name){
  const g=galaOf(c);if(!g||g.at>=g.list.length)return null;const a=g.list[g.at],w=a.top[0][0],hit=name===w;g.said.push(name||'');if(hit)g.hits++;cheer(c,w,.1);g.at++;if(g.at===g.list.length)galaDone(c,g);return {a,w,hit}
}
function openRest(c){let x;while(galaOpen(c))x=openEnvelope(c,'');return x}
// The one who went up most often. If several did, the one whose name was read out most.
function grandOf(g){const n={},m={};for(const a of g.list){n[a.top[0][0]]=(n[a.top[0][0]]||0)+1;a.top.forEach(([x])=>m[x]=(m[x]||0)+1)}const l=Object.entries(n).sort((a,b)=>b[1]-a[1]||m[b[0]]-m[a[0]]);return l[0]?{n:l[0][0],k:l[0][1]}:null}
function galaDone(c,g){
  const w=grandOf(g),up=Math.min(4,Math.floor(g.hits/3));if(up){c.trust=limit(c.trust+up,0,100);MEMBERS.forEach(p=>cheer(c,p.name,.015*g.hits))}
  if(w)tell(c,'송년회 시상식이 끝났습니다. '+(w.k>1?w.n+' 선수가 '+w.k+'관왕입니다.':g.list.length+'개 상의 주인이 모두 달랐습니다.'),'good');medals(c);stepped(c,'gala')
}
MEDALS.push(['gala1','송년회 사회자','첫 송년회 시상식을 끝까지 연다',c=>(c.galas||[]).some(g=>g.at>=g.list.length)],['gala8','선수단 박사','시상식에서 수상자를 여덟 명 이상 맞힌다',c=>(c.galas||[]).some(g=>g.hits>7)])
ONSTEP.push((c,what,x)=>{
  // What happens abroad is not entered here.
  if(onWorld(c)||what==='home'||what==='match'&&c.cupDay?.pre)return
  if(what==='day')oddDay(c);if(what==='drill')oddOf(c).drill=/attack|match/.test(x);if(what==='ready')oddReady(c);if(what==='match')oddMatch(c,x);if(what==='supper')oddSupper(c);if(what==='end')makeGala(c)})
/* ---------- what is said on stage ---------- */
// The host's line, then pairs: what the winner says, and what comes back from the tables.
const STAGE={
  late:['시상 시간에 맞춰 호명하겠습니다. 오실지는 모르겠습니다.',[['늦게 올라와서 죄송합니다. 오는 길에 신호가 세 개 있었습니다.','자리에서 무대까지 10미터입니다.'],['저는 늦은 게 아닙니다. 다들 일찍 온 겁니다. 이 말을 1년째 하고 있습니다.','1년째 늦고 계신 거네요.'],['이 상을 저희 집 엘리베이터에 돌립니다. 층마다 서 줘서 가능했습니다.','내년 송년회는 30분 일찍 시작한다고 말해 두겠습니다.']]],
  moon:['이분이 찬 공 가운데 일부는 아직 안 내려왔습니다.',[['골대가 낮은 겁니다. 저는 늘 정확했습니다.','하늘을 노리셨다면 맞습니다.'],['공을 찾아 주신 옆 건물 경비 아저씨께 감사드립니다.','공값은 회비에서 나갔습니다.'],['맑은 날에 특히 잘 됐습니다.','다음 시즌엔 위성이라도 달아 주세요.']]],
  glove:['본인은 한 번도 하겠다고 한 적이 없습니다. 그런데 제일 많이 섰습니다.',[['저는 필드 선수입니다. 한 번만 더 말씀드립니다.','부상으로 장갑 준비했습니다.'],['가위바위보를 배우고 오겠습니다.','저희는 안 배우셨으면 좋겠습니다.'],['장갑은 선물하지 말아 주세요. 정말로요.','이미 포장했습니다.']]],
  chat:['심사는 없었습니다. 알림 개수로 뽑았습니다.',[['소감이 길어질 것 같아서 단톡방에 올렸습니다. 지금 확인해 주세요.','지금 진동 울렸습니다.'],['읽어 주신 분들 덕분입니다. 답은 안 주셨지만요.','읽었다는 게 답입니다.'],['방금 이 순간도 올렸습니다.','저 그 방 알림 꺼 놨는데 왜 울리죠.']]],
  ghost:['1년 동안 읽으셨습니다. 답은 없었습니다.',[['네.','목소리를 처음 들었습니다.'],['...','지금 감사하다고 하신 거 맞죠?'],['(고개를 끄덕임)','역대 가장 긴 소감이었습니다.']]],
  ride:['기름값은 아직 못 받으셨답니다.',[['별점은 다섯 개로 부탁드립니다.','에어컨이 조금 약했습니다. 네 개 드립니다.'],['뒷자리에서 김밥 드신 분, 깨가 아직 나옵니다.','맛있었습니다.'],['내년에는 택시 면허를 따겠습니다.','저 오늘도 타고 갑니다.']]],
  beer:['경기 참석률이 아닙니다. 뒤풀이 참석률입니다.',[['출석이 성실함입니다. 장소는 중요하지 않습니다.','경기도 그렇게 나와 주세요.'],['소감은 건배사로 대신하겠습니다. 할라!','피뇨!'],['이 자리가 끝나면 2차가 있습니다. 방금 정했습니다.','저는 벌써 신발 신었습니다.']]],
  purse:['영수증은 없습니다. 카드 내역만 있습니다.',[['집에는 말하지 말아 주세요.','영상으로 찍고 있습니다.'],['산 적은 없습니다. 내기에서 졌을 뿐입니다.','그게 제일 비쌉니다.'],['내년에는 구단 지분을 주세요.','지분은 조끼로 드립니다.']]],
  bail:['이분의 이유를 모으면 책이 한 권 나옵니다.',[['다음 주엔 꼭 가겠습니다. 이번엔 진짜입니다.','그 말로 이 상을 받으셨습니다.'],['오늘도 못 올 뻔했습니다.','상 받는 날은 오시네요.'],['참석 버튼이 너무 잘 눌립니다. 개선이 필요합니다.','취소 버튼도 잘 누르시던데요.']]],
  glass:['이분의 단골 정형외과에서 화환을 보내셨습니다.',[['올라오다가 발목을 접질릴 뻔했습니다.','내려오실 때 부축하겠습니다.'],['정형외과 선생님께 감사드립니다. 이제 이름을 불러 주십니다.','저희보다 자주 보셨네요.'],['트로피가 생각보다 무겁습니다. 누가 대신 들어 주세요.','어깨도 조심하세요.']]],
  loud:['이분께는 마이크를 안 드려도 될 것 같습니다.',[['아아! 들리십니까!','옆 건물에서도 들립니다.'],['저는 작전을 외친 겁니다. "야!"도 작전입니다.','통했습니다. 일곱 명이 돌아봤으니까요.'],['목이 쉬어서 짧게 하겠습니다! 감사합니다!','하나도 안 쉬셨는데요.']]],
  run:['많이 뛰었습니다. 정말 많이 뛰었습니다. 그게 답니다.',[['기록에는 안 남지만 잔디는 압니다.','인조잔디입니다.'],['공이 저를 피해 다녔습니다. 저는 끝까지 쫓았습니다.','반대로 뛰신 적도 있습니다.'],['"무의미한"만 빼 주시면 안 됩니까.','그게 이 상의 핵심입니다.']]]}
// The coach does not do speeches, and a few of the others have only one that suits them.
const COACHSPEECH=[['상 받을 시간에 하체를 해라. 그래도 고맙다.','코치님 지금 웃으셨습니다.'],['이걸 내가 왜 받냐. 이리 줘라.','제일 빨리 올라오셨습니다.'],['소감은 없다. 스쿼트 열 개로 대신한다.','다 같이 하는 건 아니죠?'],['또 나냐. 다들 분발해라.','코치님, 이건 분발하면 안 되는 상입니다.']]
function speechOf(c,g,i){
  const a=g.list[i],n=a.top[0][0],r=seeded(c.id+g.s+a.id+'say'),nth=g.list.slice(0,i).filter(x=>x.top[0][0]===n).length
  if(n===COACH)return COACHSPEECH[nth%COACHSPEECH.length];const own=typeof OWNSPEECH!=='undefined'&&OWNSPEECH[n];if(own&&!nth)return own;return pickOne(STAGE[a.id][1],r)
}
