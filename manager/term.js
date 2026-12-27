/* The vote on the manager. After every season the squad decides whether he stays. Before that he gets to talk to them.
   Rules and words only, no page code. */
/* ---------- promises ---------- */
// One promise for next season. It wins some over today, and at the next vote they remember whether it was kept.
const PLEDGES=[
  {k:'all',t:'온 사람은 전원 뜁니다. 1분이라도요.',does:'다음 시즌에 세 번 넘게 나온 선수를 모두 출전시키면 지킨 것입니다',kept:c=>MEMBERS.every(p=>(c.att[p.name]||0)<4||(c.stats[p.name]?.n||0)>0)},
  {k:'feast',t:'이기면 고기, 져도 국밥입니다.',does:'다음 시즌에 뒤풀이와 회식을 8번 쏘면 지킨 것입니다',kept:c=>(c.fed||0)>=8},
  {k:'win',t:'다음 시즌은 순위표로 말하겠습니다.',does:'다음 시즌에 운영진 목표를 채우면 지킨 것입니다',kept:c=>!!c.verdict?.met},
  {k:'peace',t:'라커룸에서 큰소리 안 나게 하겠습니다.',does:'다음 시즌이 끝날 때 불만과 불화가 한 건 이하면 지킨 것입니다',kept:c=>c.issues.filter(i=>!i.vow).length<2}]
const pledgeOf=k=>PLEDGES.find(p=>p.k===k)
/* ---------- what each of them thinks ---------- */
const playedOf=(c,n)=>c.stats[n]?.n||0,cameTo=(c,n)=>c.att[n]||0
// How the season reads from the dressing room: the final table, or where we stand today.
function seasonFeel(c){
  if(c.verdict)return {champion:.8,up:.6,stay:c.verdict.met?.28:-.32,down:-.8}[c.verdict.kind]
  const n=c.results.length;return n<2?0:limit((goalOf(c)-placeOf(c))*.22+.22,-.7,.8)*limit(n/6,.4,1)
}
// Everything that counts for one player, strongest first.
function weighOf(c,n){
  const t=c.term||{},at=cameTo(c,n),share=at?playedOf(c,n)/at:0,s=c.stats[n]||{},temper=temperOf(c,n),issue=c.issues.find(i=>!i.vow&&i.who.includes(n)),out=[],add=(k,v)=>{if(Math.abs(v)>.02)out.push({k,v})}
  add('result',seasonFeel(c)*(temper==='frank'?1.2:.95));add('play',at<3?0:limit((share-.42)*1.15,-.5,.42));add('spirit',spiritOf(c,n)*.6)
  add('issue',issue?-.32*issue.heat:0);add('goal',Math.min(.3,(s.g||0)*.05));add('award',(c.awards||[]).some(a=>a.who===n)?.3:0);add('trust',(c.trust-50)*.007);add('cup',cupReach(c.cup)==='우승'?.35:0);if(typeof worldFeel==='function')add('world',worldFeel(c))
  const old=c.pledge;if(old&&c.verdict)add('pledge',old.kept===undefined?0:old.kept?.4:-.5)
  if(t.pledge)add('promise',({all:share<.4?.5:share>.8?-.12:.12,feast:temper==='meal'?.6:DADS.includes(n)?-.1:.16,win:(temper==='frank'?.35:0)+(bestOf(c).indexOf(n)<10?.25:0),peace:(temper==='listen'?.35:.05)+(issue?.4:0)})[t.pledge]*.4)
  add('push',(t.push?.[n]||0)+(t.all||0));return out.sort((a,b)=>Math.abs(b.v)-Math.abs(a.v))
}
const bestOf=c=>MEMBERS.map(p=>[p.name,caOf(c,p.name)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
// Some always vote for the one they know, some always for a change.
const habitOf=(c,n)=>(seeded(c.id+n+'ballot'+c.season)()-.5)*1.35+.06
// Results and moods can only push so far; what he hears in person comes on top.
const leanOf=(c,n)=>{const w=weighOf(c,n),sum=f=>w.reduce((a,x)=>a+(f(x.k)?x.v:0),0),late=k=>k==='push'||k==='promise';return habitOf(c,n)+.98*Math.tanh(.8*sum(k=>!late(k)))+sum(late)}
const STANCES=[['no','반대'],['mid','고민 중'],['yes','찬성']],stanceOf=v=>v>=.38?2:v>-.38?1:0
const REASONS={result:['성적이 아쉬움','성적에 만족'],play:['못 뛴 날이 많음','많이 뛰었음'],spirit:['기운이 없음','요즘 기분이 좋음'],issue:['안 풀린 일이 있음',''],goal:['','골 맛을 봤음'],award:['','상을 받았음'],trust:['운영진 눈치를 봄','운영진이 믿으니 믿음'],cup:['','우승컵을 들어 봤음'],world:['','브라질에 데려가 줬음'],pledge:['지난 공약이 안 지켜짐','지난 공약을 지켰음'],promise:['공약이 별로임','공약이 마음에 듦'],push:['만나고 더 멀어짐','이야기하고 풀림']}
// Nothing in particular to say, which never stopped anybody.
const HUNCH=[['그냥 새 얼굴이 궁금함','첫인상이 별로였음','감독님 신발이 마음에 안 듦','원래 반대하는 성격임','작년에도 바꾸자고 했음'],['투표 있는 줄 몰랐음','생각해 본 적 없음','집에 가서 물어보겠다고 함','반반이라고 함','감독님 이름이 갑자기 생각 안 남'],['바꾸기 귀찮음','감독님 인사가 좋음','정들었음','단톡방 이모티콘이 마음에 듦','감독님이 커피를 사 줬음']]
function whyOf(c,n){
  const v=leanOf(c,n),up=stanceOf(v)===1?habitOf(c,n)>0:v>0,fit=weighOf(c,n).filter(x=>stanceOf(v)===1?Math.abs(x.v)>.14:x.v>0===up&&Math.abs(x.v)>.08),w=fit.find(x=>x.k!=='trust')||fit.find(x=>Math.abs(x.v)>.24)
  const k=w?.k||'none',good=w?w.v>0:up,at=cameTo(c,n);return {k,good,text:k==='none'?pickOne(HUNCH[stanceOf(v)],seeded(c.id+n+'hunch'+c.season)):REASONS[k][good?1:0]+(k==='play'?' ('+at+'번 와서 '+playedOf(c,n)+'경기)':'')}
}
function pollOf(c){const l=MEMBERS.map(p=>({n:p.name,v:leanOf(c,p.name)})).map(x=>({...x,s:stanceOf(x.v)}));return {list:l,by:[0,1,2].map(s=>l.filter(x=>x.s===s).length)}}
const NEEDED=Math.ceil(MEMBERS.length/2)
/* ---------- canvassing ---------- */
const CHANCES=5
const termReady=c=>c.term??={season:c.season,step:'talk',left:CHANCES+(c.season===1?1:0),push:{},all:0,did:[],met:{},pledge:null}
const APPEALS=[
  {k:'feast',t:'다 같이 고기 먹기',cost:20,note:'모두의 마음이 조금씩 풀립니다.',all:.12,say:['삼겹살 38인분을 먹었습니다. 27명이 왔는데 38인분입니다.','"투표랑은 상관없는 자리입니다"라고 했습니다. 아무도 안 믿었고, 모두 먹었습니다.']},
  {k:'video',t:'시즌 하이라이트 상영회',cost:0,note:'골 넣은 선수들이 특히 좋아합니다.',all:.05,say:['컨테이너 벽에 영상을 틀었습니다. 본인 골 장면에서만 박수가 큽니다.','8분짜리 영상인데 40분이 걸렸습니다. 다들 되감기를 요청했습니다.']},
  {k:'wash',t:'조끼 28장 손빨래하기',cost:0,note:'말 대신 행동입니다. 운영진이 감동합니다.',all:.08,say:['28장을 손으로 빨아 널었습니다. 구장이 섬유유연제 향으로 가득합니다.','조끼를 개서 번호순으로 놓았습니다. 이도원 선수가 말없이 악수를 청했습니다.']},
  {k:'pardon',t:'노쇼 명단 지워 주기',cost:0,note:'이름이 적힌 사람은 좋아하겠지요.',all:-.18,say:['명단을 지웠습니다. 단톡방이 얼어붙었습니다. 이 팀에서 그것만은 건드리면 안 됐습니다.','"그건 감독님이 지울 수 있는 게 아닙니다." 이동현 선수가 백업본을 꺼냈습니다.']}]
function appeal(c,k,r=Math.random){
  const t=c.term,a=APPEALS.find(x=>x.k===k);if(!t.left||t.did.includes(k)||a.cost>Math.max(0,c.money)&&a.cost)return null
  const was=pollOf(c).by;t.left--;t.did.push(k);if(a.cost)spend(c,'연임 뒤풀이',a.cost);t.all+=a.all
  const give=(n,v)=>t.push[n]=(t.push[n]||0)+v
  if(k==='video')for(const p of MEMBERS)if(c.stats[p.name]?.g)give(p.name,.3)
  if(k==='wash')for(const n of new Set([...COMMITTEE.map(x=>x.who),COACH]))give(n,.45)
  if(k==='pardon')mix(MEMBERS,seeded(c.id+'ns'+c.season)).filter(p=>p.days<4).slice(0,4).forEach(p=>give(p.name,.8))
  return t.said={k,text:pickOne(a.say,r),was,now:pollOf(c).by}
}
/* ---------- one to one ---------- */
// The first words give away how he wants to be spoken to.
const OPENERS={
  frank:['빙빙 돌리지 마시고 본론만 말씀해 주세요.','좋은 말은 됐습니다. 사실만 듣겠습니다.','저는 포장지보다 영수증을 먼저 봅니다.'],
  listen:['제 얘기부터 해도 됩니까? 좀 깁니다.','시즌 내내 하고 싶은 말이 있었습니다.','중간에 끊지만 않으시면 됩니다.'],
  joke:['분위기가 왜 이렇게 무겁습니까? 누가 다쳤습니까?','진지한 얘기는 회사에서 충분히 합니다.','웃기시면 넘어갈 수도 있습니다. 제가 좀 쉬운 사람입니다.'],
  praise:['저 없어도 팀은 잘 돌아가지 않습니까?','감독님은 저를 잘 모르시는 것 같습니다.','제 이름, 성까지 붙여서 아십니까?'],
  meal:['얘기가 길어집니까? 점심을 안 먹었습니다.','근처에 국밥집이 새로 생겼다던데요.','배가 고프면 제가 좀 예민합니다.']}
const WHYSAY={
  result:['순위표를 아래에서부터 읽는 시즌이었습니다.','순위표를 캡처해서 가족 단톡방에 올렸습니다.'],play:['저는 이번 시즌에 조끼 접기만 늘었습니다.','원 없이 뛰었습니다. 무릎은 원이 많답니다.'],spirit:['요즘 축구화 끈 묶는 것도 힘이 듭니다.','요즘 월요일부터 주말을 기다립니다.'],issue:['그때 그 일, 아직 안 끝났습니다.',''],goal:['','제 골 영상 조회 수가 40입니다. 38번은 저입니다.'],award:['','상으로 받은 거, 거실에 놨습니다.'],trust:['운영진 표정이 안 좋던데요.','운영진이 괜찮다고 하니 괜찮겠지요.'],cup:['','우승컵을 들었던 손을 이틀 동안 안 씻었습니다.'],pledge:['작년 공약, 저는 캡처해 뒀습니다.','공약 지키는 감독님은 뉴스에서도 못 봤습니다.'],promise:['공약은 읽었습니다. 끝까지는 안 읽었습니다.','공약 좋던데요. 진짜로 하시는 거 맞지요?'],push:['저번에 하신 말씀, 아직도 생각합니다. 안 좋은 쪽으로요.','저번에 얘기하고 나서 좀 풀렸습니다.'],none:['딱히 불만은 없습니다. 만족도 없습니다.','감독님 바뀌면 단톡방 이름부터 새로 외워야 합니다.']}
const PITCHES={
  frank:{t:['못한 건 제 탓이고, 내년에도 하고 싶다고 말한다','잘한 것 하나, 못한 것 셋을 그대로 말한다'],ok:['"그렇게 말하시니 깎을 말이 없네요." 악수가 셌습니다.','{a} 선수가 "그 말이면 됐습니다"라며 먼저 일어났습니다.'],no:['너무 솔직했습니다. {a} 선수가 몰랐던 단점까지 알게 됐습니다.','{a} 선수가 "굳이 그것까지는…"이라고 했습니다.']},
  listen:{t:['의자를 당겨 앉고 끝까지 듣는다','수첩을 꺼내 받아 적는다'],ok:['52분을 들었습니다. {a} 선수가 "들어 주신 게 처음"이라고 했습니다.','수첩 네 장을 채웠습니다. {a} 선수가 글씨가 예쁘다고 했습니다.'],no:['둘 다 말이 없었습니다. 냉장고 소리만 들었습니다.','{a} 선수가 할 말이 없다는데 계속 고개를 끄덕였습니다.']},
  joke:{t:['"떨어지면 구장 고양이가 다음 감독입니다"','"찍어 주시면 조끼는 눈물로 빨겠습니다"'],ok:['{a} 선수가 웃다가 물을 뿜었습니다. 한 표입니다.','{a} 선수가 "고양이도 나쁘지 않은데요"라며 웃었습니다. 풀렸습니다.'],no:['{a} 선수가 "고양이가 낫겠네요"라고 했습니다. 웃지 않았습니다.','정적이 7초였습니다. 세어 봤습니다.']},
  praise:{t:['이름을 또박또박 부르며 꼭 필요한 선수라고 말한다','"이 팀은 그쪽 없으면 조끼도 못 나눕니다"'],ok:['{a} 선수가 못 들은 척하며 한 번 더 말해 달라고 했습니다.','{a} 선수의 어깨가 문에 걸릴 만큼 넓어져서 나갔습니다.'],no:['{a} 선수가 "그 말, 앞사람한테도 하셨지요?"라고 했습니다.','{a} 선수가 칭찬을 반품했습니다. 영수증도 없었습니다.']},
  meal:{t:['국밥집으로 데려간다','"일단 먹고 얘기합시다"'],cost:3,ok:['국밥 두 그릇, 수육 한 접시. 투표 얘기는 안 했는데 됐습니다.','{a} 선수가 국물까지 비우고 "내년에도 봐요"라고 했습니다.'],no:['맛있게 먹고 "그건 그거고요"라고 했습니다.','{a} 선수가 자기 밥값을 따로 냈습니다. 불길합니다.']}}
const meetOf=(c,n)=>{const r=seeded(c.id+c.season+'visit'+n),right=temperOf(c,n),w=whyOf(c,n);return {open:pickOne(OPENERS[right],r),why:c.term.met[n]?.why||WHYSAY[w.k][w.good?1:0],ways:mix([right,...mix(Object.keys(PITCHES).filter(k=>k!==right),r).slice(0,2)],r).map(k=>({k,t:pickOne(PITCHES[k].t,r),cost:PITCHES[k].cost||0}))}}
function visit(c,n,k,r=Math.random){
  const t=c.term,p=PITCHES[k],m=meetOf(c,n);if(!t.left||t.met[n]||p.cost&&p.cost>Math.max(0,c.money))return null
  const ok=temperOf(c,n)===k,was=stanceOf(leanOf(c,n));t.left--;if(p.cost)spend(c,'국밥값',p.cost)
  t.push[n]=(t.push[n]||0)+(ok?.8:k==='meal'?.12:-.22);if(ok){(c.known??={})[n]=true;cheer(c,n,.1)}
  return t.met[n]={k,did:m.ways.find(w=>w.k===k).t,why:m.why,ok,text:pickOne(ok?p.ok:p.no,r).replace(/\{a\}/g,n),was,now:stanceOf(leanOf(c,n))}
}
/* ---------- the last word ---------- */
const SPEECH3=[
  {k:'proud',t:'우리가 해낸 걸 보십시오. 저는 옆에 있었습니다.',note:'성적이 좋았다면',v:c=>seasonFeel(c)>.3?.12:-.15,room:c=>seasonFeel(c)>.3?'박수가 나왔다. 이번에는 다들 손이 안 시렸다.':'누군가 순위표를 검색했다. 화면 밝기가 최대였다.'},
  {k:'sorry',t:'부족했습니다. 그래도 한 번만 더 해 보고 싶습니다.',note:'아쉬웠다면',v:c=>seasonFeel(c)<.1?.12:.02,room:c=>seasonFeel(c)<.1?'아무도 말이 없었다. 누가 코를 훌쩍였다. 난로 때문이라고 했다.':'다들 어리둥절했다. 이긴 시즌이었다.'},
  {k:'laugh',t:'뽑아 주시면 연설을 여기서 끝내겠습니다.',note:'짧은 게 통할 때',v:()=>.08,room:()=>'오늘 가장 큰 박수가 나왔다. 의자 접는 소리도 같이 났다.'}]
/* ---------- the ballots ---------- */
const NOTES={
  yes:['내년에도 봐요.','○ 안에 웃는 얼굴이 그려져 있음','감독님 말고 할 사람이 없음','연필로 썼다가 볼펜으로 다시 씀','"정든 게 무섭다"','동그라미가 두 개. 한 표로 침','"회비만 올리지 마세요"','하트를 그렸다가 지운 자국이 있음','"고기 때문 아닙니다"','글씨가 이건희 코치','"조끼 잘 개시던데요"','국물 자국이 묻어 있음','"어차피 저도 내년에 나옵니다"','이름을 써 버림. 그래도 유효','"전 감독님 번호를 저장했습니다"','도장까지 찍음. 회사 도장','"단톡방 이름 바꾸기 싫음"','○가 아주 큼. 종이 밖으로 나감'],
  no:['"정은 들었습니다만"','×가 작고 정중함','"새 감독님께도 인사는 하겠습니다"','"벤치가 차가웠습니다"','×를 긋고 "죄송합니다"라고 씀','"저 누군지 아시겠지만 모른 척해 주세요"','"순위표를 보고 왔습니다"','글씨가 떨림. 추워서로 추정','"한번 바꿔 보고 싶었습니다. 아무거나"','×인데 끝에 물음표가 있음','"감독님은 좋은데 감독은 별로"','"고기는 맛있었습니다"','종이를 여덟 번 접었음','"제 의견은 조끼에 적어 뒀습니다"','×를 그리다 볼펜이 안 나온 흔적','"다음 생에는 제가 찍겠습니다"'],
  void:['감독 이름 대신 "제육볶음"이라고 적음','○와 ×를 다 그림. 마음이 복잡함','백지. 뒷면에 장보기 목록','"기권도 됩니까?"라고 적음','본인 이름에 투표함','구장 고양이에게 투표함']}
const PLAIN={yes:'동그라미 하나. 다른 말은 없음',no:'가위표 하나. 다른 말은 없음',void:'백지'}
// Every ballot is counted in front of everybody. A tie keeps the man in his seat.
function castVotes(c,k,r=Math.random){
  const t=c.term;if(t.votes)return t
  const s=SPEECH3.find(x=>x.k===k),by=s.v(c),bag={yes:mix(NOTES.yes,r),no:mix(NOTES.no,r),void:mix(NOTES.void,r)};t.speech=k;t.room=s.room(c)
  const l=MEMBERS.map(p=>{const w=leanOf(c,p.name)+by*(temperOf(c,p.name)==='joke'&&k==='laugh'?2:1)+(r()-.5)*.5;return {n:p.name,v:Math.abs(w)<.09&&r()<.4?'void':w>0?'yes':'no'}})
  // The box is shaken first. Close counts stay open until late.
  t.votes=mix(l,r).map(x=>({v:x.v,note:bag[x.v].shift()||PLAIN[x.v]}));t.who=Object.fromEntries(l.map(x=>[x.n,x.v]))
  const n=v=>l.filter(x=>x.v===v).length;t.yes=n('yes');t.no=n('no');t.void=n('void');t.won=t.yes>=t.no;t.step='count'
  c.terms=[...(c.terms||[]),{s:c.season,yes:t.yes,no:t.no,void:t.void,won:t.won}];t.words=afterVote(c,r)
  if(t.won){c.trust=limit(Math.max(c.trust,45)+(t.yes-t.no)*.4,0,100);MEMBERS.forEach(p=>cheer(c,p.name,t.who[p.name]==='yes'?.12:-.04));c.pledge={k:t.pledge,s:c.season};tell(c,'연임 투표 '+t.yes+' 대 '+t.no+', 감독 연임이 확정됐습니다.','good')}
  else{c.over={s:c.season,yes:t.yes,no:t.no,void:t.void};tell(c,'연임 투표 '+t.yes+' 대 '+t.no+', 감독 임기가 끝났습니다.','bad')}
  medals(c);stepped(c,'term');return t
}
/* ---------- what they say afterwards ---------- */
const WORDS3={
  stayYes:['내년에도 잘 부탁드립니다. 제 자리도요.','박수 치다가 손목을 삐끗했습니다. 괜찮습니다.','개표할 때 화장실을 참았습니다. 이제 가겠습니다.','감독님 유니폼 치수 그대로시지요? 다시 안 맞춥니다.','단톡방 이름 "감독님 1년 더"로 바꿨습니다.','이제 말 놓으셔도 됩니다. 저는 안 놓겠습니다.','축하드립니다. 뒤풀이는 어디입니까?','한 표 차이였으면 제 덕이라고 하려 했습니다.','집에 가서 자랑하겠습니다. 이번엔 물어봐 줄 겁니다.','내년 목표는 우승입니다. 제 목표는 안 다치기입니다.','솔직히 새 감독님 이름 외우기 귀찮았습니다.','감독님 우시는 줄 알았는데 하품이셨네요.','○ 그리는 손이 떨렸습니다. 전날 헬스를 했습니다.','감독님 표정 사진 찍어 뒀습니다. 비매품입니다.','저는 처음부터 믿었습니다. 개표 후반부터요.','연임 기념 수건 만들까요? 회비로요.','다음 주도 8시 맞지요? 그럼 됐습니다.','꽃다발을 준비했는데 난로 옆에 둬서 말랐습니다.','저희 집에서도 저 이렇게는 안 뽑아 줍니다.','고양이도 고개를 끄덕였습니다. 졸았던 것 같습니다.','내년에도 저 지각하면 모른 척 부탁드립니다.','감독님 의자에 방석 하나 놔 드리겠습니다.'],
  stayNo:['저는 아닙니다. 저는 진짜 아닙니다.','축하드립니다. 눈은 못 마주치겠습니다.','비밀 투표인 거 맞지요? 확인만 하는 겁니다.','누가 반대했는지 저도 궁금합니다. 정말로요.','제가 졌습니다. 내년에 잘하시면 제가 틀린 겁니다.','결과를 존중합니다. 박수도 쳤습니다. 두 번이요.','저는 일찍 가 보겠습니다. 이유는 없습니다.','글씨체로 찾지는 말아 주세요.','다음 시즌에 저 후보로 빼시면 티 나는 겁니다.','×가 원래 제 사인입니다. 오해입니다.','민주주의는 어렵습니다. 저도 배웠습니다.','저 사실 볼펜을 거꾸로 잡았습니다.'],
  goYes:['저는 찍었습니다. 정말입니다. 사진도 있습니다.','어디 가시든 풋살은 하실 거지요?','감독님이 주신 물통, 계속 쓰겠습니다.','제가 두 표 넣을 걸 그랬습니다.','감독님 없는 단톡방은 상상이 안 됩니다. 조용하긴 하겠네요.','의자 하나 비워 두겠습니다. 어차피 모자라지만요.','선수로는 남으시는 거지요? 조끼 있습니다.','울지 않았습니다. 난로 연기입니다.','다음 투표 때 다시 나오세요. 제가 접수해 드리겠습니다.','경기 보러 오세요. 관중이 세 명이라 티가 납니다.','감독님 응원가, 이제 막 외웠는데요.','뭐라고 드릴 말씀이 없어서 귤을 드립니다.','저도 그만두겠습니다. 아니, 다음 주 경기까지만 하고요.','감독님 번호는 안 지웁니다. 하트도 붙여 뒀습니다.','재검표하자고 했습니다. 두 번 세도 똑같았습니다.','제 표가 두 장이었으면 했습니다.'],
  goNo:['고생 많으셨습니다. 진심입니다.','저 때문은 아닐 겁니다. 여러 명 때문입니다.','다음 감독님 오시면 감독님 얘기 좋게 하겠습니다.','송별회 투표 올렸습니다. 참석이 제일 많습니다.','조끼는 반납하고 가셔야 합니다. 이도원 선수가 세고 있습니다.','밖에서 만나면 제가 커피 사겠습니다.','감독님 덕분에 투표하는 법을 배웠습니다.','마지막으로 단체 사진 한 장만 찍지요. 이번엔 눈 뜨겠습니다.','미안해서 고기는 제가 굽겠습니다.','감독님은 좋은 분입니다. 그건 다들 압니다.','다음 생에는 제가 감독 하고 감독님이 투표하세요.','저도 회사에서 재계약 안 됐습니다. 이해합니다.','주차 자리는 물려주고 가시는 겁니까?','순위표가 그랬습니다. 저는 아닙니다.','박수는 끝까지 쳤습니다. 그건 진심입니다.','단톡방에서는 안 내보내겠습니다. 무음만 해 두겠습니다.','다음 감독님도 투표합니다. 공평합니다.','라면 상자는 기념으로 가져가셔도 됩니다.','제가 쓴 건 연습용이었습니다. 그게 들어갔습니다.'],
  coach:{y:['1년 더다. 하체부터 다시 시작한다.','됐다. 울지 말고 스쿼트해라.'],n:['고생했다. 떨어져도 스쿼트는 한다.','감독은 바뀌어도 하체는 남는다. 가서 뛰어라.']}}
function afterVote(c,r){
  const t=c.term,bag={yes:mix(WORDS3[t.won?'stayYes':'goYes'],r),no:mix(WORDS3[t.won?'stayNo':'goNo'],r)},out=[],mute=[]
  for(const n of mix(MEMBERS.map(p=>p.name),r)){const v=t.who[n]==='yes'?'yes':'no',text=n===COACH?pickOne(WORDS3.coach[t.won?'y':'n'],r):bag[v].shift();if(text)out.push({n,v,text});else mute.push(n)}
  return {out:out.sort((a,b)=>(a.v==='no')-(b.v==='no')),mute}
}
const LATER=['두 달 뒤, 옆 동네 조기축구회에서 조끼를 나눠 주는 모습이 목격됐습니다.','지금은 관중석에 앉아 계십니다. 관중이 세 명이라 금방 보입니다.','구장 고양이가 후임으로 거론되고 있습니다. 여론은 좋습니다.','축구 게임을 다시 켰습니다. 열네 번째 우승을 노리고 있습니다.','"나는 원래 선수였다"며 조끼를 입고 나타났습니다. 후보입니다.']
const laterOf=c=>pickOne(LATER,seeded(c.id+'later'))
MEDALS.push(['again','연임','첫 연임 투표를 통과한다',c=>(c.terms||[]).some(t=>t.won)],['all27','만장일치','반대표 없이 연임한다',c=>(c.terms||[]).some(t=>t.won&&!t.no)],['close','한 표 차','한 표 차이나 동수로 연임한다',c=>(c.terms||[]).some(t=>t.won&&t.yes-t.no<2)],['long','장기 집권','세 번 연임한다',c=>(c.terms||[]).filter(t=>t.won).length>2])
// Was last year's promise kept? Settled once, when the season is over.
function checkPledge(c){const p=c.pledge;if(p&&p.k&&p.kept===undefined&&p.s<c.season)p.kept=pledgeOf(p.k).kept(c)}
