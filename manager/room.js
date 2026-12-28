/* The dressing room: who is unhappy, who is not speaking to whom, and what the manager says to them. Rules and words only, no page code. */
const roundKey=c=>c.season+'-'+c.round+(c.po?'p':dayTag(c))
// How each player likes to be spoken to. Drawn anew for every career, so it says nothing about the real person.
const TEMPERS={frank:['돌직구','돌려 말하지 않아야 통합니다.'],listen:['경청','끝까지 들어 주면 풀립니다.'],joke:['농담','웃기면 풀립니다.'],praise:['인정','필요한 선수라는 말에 약합니다.'],meal:['밥','밥 한 끼면 됩니다.']}
const temperOf=(c,n)=>pickOne(Object.keys(TEMPERS),seeded(c.id+n+'temper'))
const HEATS=['','투덜거림','불만','폭발 직전'],COLD=['','서먹함','말을 안 함','냉전']

/* ---------- what goes wrong ---------- */
// One unhappy player. vow: what the manager can promise. desk: whose desk on the committee it could go to.
const GRIPES={
  bench:{name:'출전 시간 불만',vow:'다음 경기에 꼭 넣겠다고 약속한다',say:['조끼만 개다가 집에 갔습니다. 저 이제 조끼 접기 선수입니다.','벤치가 제 체형에 맞춰졌습니다.','저를 보러 온 친구가 물 나르는 것만 보고 갔습니다.']},
  tired:{name:'훈련 강도 불만',vow:'다음에는 살살 하겠다고 약속한다',say:['계단을 뒤로 내려왔습니다. 훈련 좀 줄여 주세요.','다리가 제 다리가 아닙니다. 누구 다리인지도 모르겠습니다.','회사에서 다쳤냐고 묻습니다. 훈련했다고 하니까 더 걱정합니다.']},
  chores:{name:'빨래 당번 불만',desk:'이도원',say:['조끼 빨래를 이번 달만 네 번 했습니다. 세탁기가 저를 알아봅니다.','공 가방은 왜 항상 제 차에 있습니까? 트렁크를 돌려주세요.']},
  photo:{name:'홍보 사진 불만',desk:'이동현',say:['팀 사진마다 저만 눈을 감고 있습니다. 네 장 연속입니다.','제 골 장면만 손가락에 가려졌습니다. 우연입니까?']},
  record:{name:'기록 누락 불만',desk:'이동현',say:['어플에 제 도움이 하나 빠졌습니다. 영상 3분 12초에 있습니다.','출석을 했는데 결석으로 되어 있습니다. 저는 분명히 있었습니다.']},
  number:{name:'등번호 불만',desk:'이도원',say:['이 번호는 골이 안 들어가는 번호입니다. 바꿔 주세요.','유니폼이 한 치수 작습니다. 숨을 쉬면 경고가 나올 것 같습니다.']},
  early:{name:'아침 경기 불만',desk:'이동현',say:['아침 8시 경기는 사람이 할 일이 아닙니다. 눈이 후반에 떠졌습니다.','알람을 다섯 개 맞췄는데 가족만 일어났습니다.']},
  shout:{name:'감독 지시 불만',say:['경기 내내 제 이름만 부르셨습니다. 옆 동네에서도 저를 압니다.','"그거 말고!"라고 하셨는데, 그게 뭔지 아직도 모르겠습니다.']},
  merc:{name:'용병 서운함',say:['일당 받는 분은 뛰고, 회비 내는 저는 앉아 있었습니다.','저 대신 뛴 분을 저는 오늘 처음 봤습니다. 인사는 했습니다. 두 손으로요.','제 자리에 용병이 섰습니다. 제 물통까지 마셨습니다.']},
  call:{name:'단톡방 서운함',say:['제가 올린 글만 답이 없습니다. 읽은 사람은 스물다섯 명입니다.','제 생일에 이모티콘 하나 왔습니다. 그것도 무료 이모티콘입니다.']}}
// Two who have fallen out. a speaks first.
const FEUDS={
  pass:{name:'패스 문제',lines:[['세 번이나 비어 있었는데 한 번도 안 줬습니다.','비어 있는 게 아니라 멈춰 있었습니다.'],['저한테 온 패스는 전부 등 뒤로 왔습니다.','앞으로 주면 안 뛰니까 그랬습니다.']]},
  blame:{name:'실점 책임',lines:[['그 골은 제 마크가 아니었습니다.','그럼 저는 두 명을 막고 있었습니까?'],['수비할 때 뒤를 봤더니 혼자 물을 마시고 있었습니다.','그때가 물 마시기 제일 좋은 때였습니다.']]},
  kick:{name:'프리킥 순서',lines:[['제가 차기로 했는데 말도 없이 찼습니다.','먼저 공을 잡은 사람이 차는 겁니다.'],['프리킥은 가위바위보로 정한 겁니다.','늦게 냈습니다. 무효입니다.']]},
  ride:{name:'카풀 지각',lines:[['10분만 기다리라더니 30분 걸렸습니다.','양말을 찾고 있었습니다. 두 짝 다요.'],['제 차에서 김밥을 먹고 깨를 두고 내렸습니다.','태워 주신다길래 분위기를 살린 겁니다.']]},
  bottle:{name:'물통 사건',lines:[['제 물통에 이름까지 써 놨는데 다 마셨습니다.','글씨를 못 알아봤습니다.'],['제 수건으로 신발을 닦았습니다.','걸레인 줄 알았습니다. 생긴 게요.']]},
  menu:{name:'회식 메뉴 다툼',lines:[['또 국밥입니다. 인생이 국밥입니까?','국밥을 욕하는 건 참을 수 없습니다.'],['탕수육에 소스를 말없이 부었습니다.','부어 먹으라고 나온 겁니다.']]},
  coffee:{name:'커피 내기',lines:[['내기에 졌으면 커피를 사야 합니다. 3주째입니다.','그 경기는 비디오 판독이 필요합니다.']]}}

/* ---------- growing and fading ---------- */
const inTrouble=(c,n)=>c.issues.some(i=>i.who.includes(n))
function raise(c,kind,who,r=Math.random){
  if(c.issues.length>2||who.some(n=>!n||inTrouble(c,n)))return null
  const duo=who.length>1,set=duo?FEUDS[kind]:GRIPES[kind],line=pickOne(duo?set.lines:set.say,r),i={id:c.nextIssue=(c.nextIssue||0)+1,kind,who,heat:1,said:duo?[...line]:[line],born:roundKey(c)}
  c.issues.push(i);const old=duo&&isPal(...who);if(duo)c.duos=c.duos.filter(d=>!(d.includes(who[0])&&d.includes(who[1])))
  tell(c,duo?josa(who[0],'과','와')+' '+who[1]+' 선수가 서로 말을 안 합니다. '+set.name+' 때문입니다.'+(old?' 친구라서 더 서운하답니다.':''):who[0]+' 선수가 면담을 원합니다. '+set.name+'입니다.','bad');return i
}
// After a match something may come up, more often after a defeat.
function stir(c,squad,length,r=Math.random){
  const here=squad.filter(p=>c.day.come.includes(p.name)),sat=here.filter(p=>!(p.minutes>0)&&!inTrouble(c,p.name)).sort((a,b)=>spiritOf(c,a.name)-spiritOf(c,b.name)),ran=here.filter(p=>p.minutes>0),lost=c.last.result==='l'
  // Promises are settled first.
  for(const i of [...c.issues]){
    if(!i.vow)continue;const n=i.who[0],p=here.find(p=>p.name===n);if(i.kind==='bench'&&!p)continue
    const kept=i.kind==='bench'?p.minutes>0:c.day.outing||c.load<2
    if(kept){resolved(c,i,n+' 선수와의 약속을 지켰습니다. '+n+' 선수가 엄지를 들었습니다.');cheer(c,n,.25)}
    else{i.vow=false;i.heat=3;cheer(c,n,-.4);tell(c,n+' 선수가 약속을 지키지 않았다며 화가 났습니다.','bad')}
  }
  if(r()>(lost?.62:c.last.result==='d'?.46:.34)+(c.issues.length?-.12:0))return
  const any=mix(here.filter(p=>!inTrouble(c,p.name)),r).map(p=>p.name),pair=mix(ran.filter(p=>!inTrouble(c,p.name)),r).map(p=>p.name)
  if(any.length<2)return
  const pool=[];if(sat.length)pool.push(['bench',[sat[0].name],3]);if(sat.length&&c.last.mercs?.some(x=>x.share>.4))pool.push(['merc',[sat[0].name],5]);if(c.load===2&&!c.day.outing)pool.push(['tired',[any.sort((a,b)=>fitOf(c,a)-fitOf(c,b))[0]],3])
  if(!c.league&&hourOf(c)===8)pool.push(['early',[any[0]],1]);for(const k of ['chores','photo','record','number','shout','call'])pool.push([k,[any[1]],.5])
  if(pair.length>1){if(lost)pool.push(['blame',pair.slice(0,2),3]);pool.push(['pass',pair.slice(0,2),2],['kick',pair.slice(0,2),1])}
  for(const k of ['ride','bottle','menu','coffee'])pool.push([k,any.slice(0,2),.7])
  const list=pool.filter(x=>!(c.lately||[]).includes(x[0]));let at=r()*list.reduce((a,x)=>a+x[2],0);const hit=list.find(x=>(at-=x[2])<0)||list[0]
  if(raise(c,hit[0],hit[1],r))c.lately=[hit[0],...(c.lately||[])].slice(0,4)
}
// Left alone, most things get worse. A few blow over, and not in the same words as the last few times.
const BLOWN=[' 일은 저절로 풀렸습니다. 아무도 이유를 모릅니다.',' 일은 없던 일이 됐습니다. 물어보면 다들 다른 얘기를 합니다.',' 일은 끝났습니다. 끝났다는 말도 없이 끝났습니다.']
const BLOWN2=['가 편의점에서 같은 음료를 집었습니다. 그걸로 끝났습니다.','가 다시 말을 합니다. 첫마디는 "조끼 어디 있어요?"였습니다.','가 카풀을 같이 탔습니다. 내릴 때는 웃고 있었습니다.','가 단톡방에 같은 이모티콘을 동시에 올렸습니다. 화해로 치기로 했습니다.','는 왜 다퉜는지 이제 기억하지 못합니다. 그래서 끝났습니다.',' 사이가 풀렸습니다. 한 명이 먼저 물을 건넸다는데, 둘 다 자기라고 합니다.']
const BLOWN1=['의 마음이 풀렸습니다. 어제 먹은 국밥이 좋았답니다.','가 더는 그 얘기를 안 합니다. 잊은 건지 참는 건지는 모릅니다.','가 먼저 와서 괜찮다고 했습니다. 아무도 안 물어봤습니다.','의 불만이 사라졌습니다. 새 양말을 신고 온 날이었습니다.','가 다시 웃습니다. 최정주 선수의 드립 때문은 아니라고 합니다.']
const blownOver=(c,i,r)=>{const old=c.news.slice(0,40).map(n=>n.text||''),l=[...BLOWN,...i.who.length>1?BLOWN2:BLOWN1].filter(t=>!i.who.includes('최정주')||!t.includes('최정주')),fresh=l.filter(t=>!old.some(o=>o.includes(t)));return duoText(i)+pickOne(fresh.length?fresh:l,r)}
function simmer(c,r=Math.random){
  for(const i of [...c.issues]){
    if(i.vow)continue
    if(i.heat===1&&r()<.16){resolved(c,i,blownOver(c,i,r));continue}
    if(r()<.55&&i.heat<3){i.heat++;if(i.heat===3)tell(c,i.who.length>1?josa(i.who[0],'과','와')+' '+i.who[1]+' 선수의 사이가 최악입니다. 벤치에서 양 끝에 앉습니다.':i.who[0]+' 선수의 불만이 폭발 직전입니다.','bad')}
    else if(i.heat===3){c.trust=limit(c.trust-2,0,100);MEMBERS.forEach(p=>cheer(c,p.name,-.03))}
    i.who.forEach(n=>cheer(c,n,-.05*i.heat))
  }
}
const duoText=i=>i.who.length>1?josa(i.who[0],'과','와')+' '+i.who[1]+' 선수':i.who[0]+' 선수'
function resolved(c,i,text){c.issues=c.issues.filter(x=>x!==i);if(i.who.length>1&&isPal(...i.who)&&!c.duos.some(d=>isPal(...d)&&d.includes(i.who[0]))){c.duos.push([...i.who]);text+=' 다시 친구입니다.'}c.peace=[{s:c.season,r:roundNo(c),text},...(c.peace||[])].slice(0,8);c.healed=(c.healed||0)+1;tell(c,text,'good');stepped(c,'peace',i)}
// A furious player may simply not turn up.
const sulking=(c,n)=>c.issues.find(i=>i.heat===3&&!i.vow&&i.who[0]===n)
// What it does on the pitch: worse players, and two who do not pass to each other.
function feelings(c,squad){
  const by=Object.fromEntries(squad.map(p=>[p.name,p]))
  for(const i of c.issues){if(i.vow)continue
    if(i.who.length<2){const p=by[i.who[0]];if(p)p.keen-=.12*i.heat}
    else{const [a,b]=i.who.map(n=>by[n]);if(a&&b)for(const [p,q] of [[a,b],[b,a]]){p.keen-=.1*i.heat;(p.feel??={})[q.name]=-1.6*i.heat}}}
  // An evening at one table is worth a step or two on the pitch.
  if(c.warm)for(const p of squad)if(member(p.name))p.keen+=c.warm*.004
  for(const [x,y] of c.duos)if(by[x]&&by[y])for(const [p,q] of [[by[x],by[y]],[by[y],by[x]]]){p.keen+=.12;(p.feel??={})[q.name]=.7}
}

/* ---------- the manager steps in ---------- */
const TALKS1={
  listen:{t:'끝까지 들어 준다',ok:['40분을 들었습니다. {a} 선수가 "말하니까 풀리네요"라고 했습니다.','고개를 열두 번 끄덕였습니다. {a} 선수가 웃으면서 일어났습니다.'],no:['듣다가 한 번 졸았습니다. {a} 선수가 봤습니다.','다 듣고 나니 불만이 두 개 더 늘었습니다.']},
  frank:{t:'이유를 솔직하게 말한다',ok:['{a} 선수가 "그렇게 말해 주니 차라리 낫습니다"라고 했습니다.','숨김없이 말했습니다. {a} 선수가 고개를 끄덕였습니다.'],no:['너무 솔직했습니다. {a} 선수가 천장을 봅니다.','{a} 선수가 "거기까지는 안 물어봤습니다"라고 했습니다.']},
  joke:{t:'농담으로 풀어 본다',ok:['{a} 선수가 안 웃으려다가 콧바람이 나왔습니다. 풀렸습니다.','실없는 농담에 {a} 선수가 졌습니다.'],no:['정적이 흘렀습니다. 구장 고양이도 자리를 떴습니다.','{a} 선수가 "지금 장난하십니까?"라고 했습니다.']},
  praise:{t:'꼭 필요한 선수라고 말한다',ok:['{a} 선수의 어깨가 5cm 올라갔습니다. 불만은 잊었습니다.','{a} 선수가 "아이, 뭘 또"라며 세 번 더 말해 달라고 했습니다.'],no:['{a} 선수가 "어제 다른 선수한테도 그러셨잖아요"라고 했습니다.','{a} 선수가 문장이 똑같다고 지적했습니다.']},
  meal:{t:'둘이 밥을 먹으러 간다',cost:3,ok:['제육볶음 앞에서 모든 일이 풀렸습니다. {a} 선수가 공깃밥을 추가했습니다.','{a} 선수가 "밥 때문에 풀린 건 아닙니다"라고 했습니다. 밥 때문입니다.'],no:['밥은 맛있게 먹었습니다. 불만은 그대로입니다.','{a} 선수가 메뉴도 마음에 안 든다고 했습니다.']}}
const TALKS2={
  both:{t:'셋이 앉아서 이야기한다',p:.5,ok:['어색한 12분 뒤에 {a} 선수가 먼저 "미안"이라고 했습니다. {b} 선수가 못 들은 척하며 웃었습니다.','서로 할 말을 다 했더니 별일이 아니었습니다. 둘 다 조금 민망해합니다.'],no:['셋이 앉았는데 감독만 말했습니다.','이야기하다가 작년 일까지 나왔습니다.']},
  rice:{t:'국밥집에 둘만 보낸다',p:.6,cost:3,ok:['깍두기를 서로 밀어 줬답니다. 화해입니다.','{a} 선수가 계산하려 하고 {b} 선수가 막았습니다. 화해입니다.'],no:['다른 테이블에 앉아서 먹고 왔답니다.','누가 계산할지로 다시 싸웠습니다.']},
  pair:{t:'2인 1조로 묶어 훈련시킨다',p:.52,tire:-5,ok:['윗몸일으키기에서 서로 발을 잡아 줬습니다. 그걸로 됐습니다.','패스 백 개를 주고받았습니다. 아흔 개쯤에서 웃었습니다.'],no:['패스가 점점 세졌습니다. 떼어 놨습니다.','둘이 한마디도 안 하고 백 개를 채웠습니다. 기록입니다.']},
  wash:{t:'둘에게 조끼 빨래를 맡긴다',p:.45,mood:.04,ok:['빨래방에서 한 시간을 같이 기다리더니 친해졌습니다. 조끼도 깨끗합니다.','섬유유연제 향으로 의견이 일치했습니다.'],no:['조끼가 분홍색이 됐습니다. 서로 네 탓이라고 합니다.','한 명은 세탁기, 한 명은 건조기만 지켰습니다.']},
  coach:{t:'이건희 코치에게 맡긴다',p:.5,coach:true,ok:['"둘 다 나와. 악수해. 끝." 정말로 끝났습니다.','"싸울 힘 있으면 뛰어라." 두 바퀴 돌더니 어깨동무를 하고 들어왔습니다.'],no:['"사나이끼리 말이 뭐가 필요하냐." 말을 안 해서 아무것도 안 풀렸습니다.','팔씨름으로 정하자고 했습니다. {a} 선수가 졌고, 일이 커졌습니다.']}}
// Four things the manager could do. The one that would work on this player is always among them.
function waysOf(c,i){
  const r=seeded(c.id+'w'+i.id)
  if(i.who.length>1)return mix(['both','rice','coach',pickOne(['pair','wash'],r)],r).map(k=>({k,...TALKS2[k]}))
  const right=temperOf(c,i.who[0]),g=GRIPES[i.kind],keys=mix([right,...mix(Object.keys(TALKS1).filter(k=>k!==right),r).slice(0,2)],r).map(k=>({k,...TALKS1[k]}))
  keys.push(g.vow?{k:'vow',t:g.vow}:g.desk?{k:'desk',t:g.desk+' 운영진에게 부탁한다',desk:g.desk}:{k:'wait',t:'하루만 더 두고 본다'});return keys
}
const heardToday=(c,i)=>i.asked===roundKey(c)
const chanceOf=(c,i,w)=>{const late=[0,0,.08,.18][i.heat],try1=.06*(i.tries||0);return limit((w.p??(w.k==='desk'?.55:w.k==='wait'?.25:temperOf(c,i.who[0])===w.k?.88:.4))-late+try1,.1,.95)}
function counsel(c,id,k,r=Math.random){
  const i=c.issues.find(x=>x.id===id),w=i&&waysOf(c,i).find(x=>x.k===k);if(!w||heardToday(c,i)||w.cost&&w.cost>Math.max(0,c.money))return null
  const [a,b]=i.who,fillIn=t=>t.replace(/\{a\}/g,a).replace(/\{b\}/g,b||''),by=[];i.asked=roundKey(c);if(w.cost){spend(c,'선수 면담 밥값',w.cost);by.push('운영비 -'+w.cost+'만 원')}
  if(w.tire)i.who.forEach(n=>c.fit[n]=limit(fitOf(c,n)+w.tire,30,100))
  if(k==='vow'){i.vow=true;cheer(c,a,.1);return {ok:true,vow:true,text:i.kind==='bench'?'약속하신 겁니다. 캡처해 뒀습니다.':'강도 "강하게"만 아니면 됩니다. 믿겠습니다.',quote:true,note:i.kind==='bench'?'다음에 나온 경기에서 1분이라도 뛰면 지킨 것으로 칩니다. 못 지키면 크게 실망합니다.':'다음 훈련을 강하게 하지 않으면 지킨 것으로 칩니다.',by:['약속함']}}
  const luck=r(),p=chanceOf(c,i,w),ok=luck<p;i.tries=(i.tries||0)+1
  if(ok){
    const text=k==='desk'?w.desk+' 운영진이 바로 처리했습니다. '+a+' 선수가 조용히 엄지를 들었습니다.':k==='wait'?a+' 선수가 자고 일어나니 괜찮다고 합니다.':fillIn(pickOne(w.ok,r))
    i.who.forEach(n=>cheer(c,n,b?.2:.3));if(w.mood)MEMBERS.forEach(p=>cheer(c,p.name,w.mood));by.push('사기 오름')
    if(!b&&TEMPERS[k]&&temperOf(c,a)===k){(c.known??={})[a]=true;by.push('대화법 알아냄: '+TEMPERS[k][0])}
    let pal='';if(b&&!isPal(a,b)&&r()<.4&&madeDuos(c)<4){c.duos.push([a,b]);pal=' 둘은 오히려 단짝이 됐습니다.';by.push('단짝, 함께 뛰면 호흡이 좋아짐')}
    resolved(c,i,duoText(i)+(b?'가 화해했습니다.':'의 '+GRIPES[i.kind].name+'이 풀렸습니다.'));return {ok:true,text:text+pal,by}
  }
  const worse=luck>p+(1-p)*.55&&k!=='wait'&&k!=='desk'&&i.heat<3;if(worse){i.heat++;i.who.forEach(n=>cheer(c,n,-.08));by.push('더 나빠짐')}else by.push('아직 안 풀림')
  if(!b&&TEMPERS[k])(c.missed??={})[a]=[...new Set([...((c.missed||{})[a]||[]),k])]
  return {ok:false,text:k==='desk'?w.desk+' 운영진이 명단에 적어 뒀습니다. 순서가 일곱 번째입니다.':k==='wait'?'하루를 더 뒀습니다. 아직 그대로입니다.':fillIn(pickOne(w.no,r)),by}
}
// A night out does more than a meeting.
function thaw(c,p,r=Math.random){const out=[];for(const i of [...c.issues])if(!i.vow&&i.who.every(n=>c.day.come.includes(n))&&r()<p){out.push(i);resolved(c,i,duoText(i)+(i.who.length>1?'가 노는 사이에 화해했습니다.':'의 불만이 노는 사이에 풀렸습니다.'))}return out}

/* ---------- a word to everyone ---------- */
const SPEECHES=[
  {id:'praise',t:'고맙다고 말한다',note:'처졌을 때 좋습니다.'},
  {id:'scold',t:'쓴소리를 한다',note:'신임이 있어야 통합니다.'},
  {id:'goal',t:'목표를 다시 이야기한다',note:'무난합니다. 전술 이해도가 오릅니다.'}]
const speechWait=c=>c.spoke===undefined?0:Math.max(0,c.spoke+3-c.results.length-c.season*100)
function speech(c,id,r=Math.random){
  if(speechWait(c)||c.phase==='end')return ''
  c.spoke=c.season*100+c.results.length;const l=c.last?.result,mood=MEMBERS.reduce((a,p)=>a+spiritOf(c,p.name),0)/MEMBERS.length,all=v=>MEMBERS.forEach(p=>cheer(c,p.name,v))
  if(id==='praise'){const good=l==='l'||mood<0;all(good?.12:.04);return good?'"매주 나와 주는 것만으로 고맙습니다." 몇 명이 눈을 비볐습니다. 꽃가루라고 합니다.':'다들 웃었습니다. 다만 요즘 칭찬이 잦다는 의견이 있습니다.'}
  if(id==='scold'){const ok=l!=='w'&&c.trust>=50&&r()<.75;all(ok?.1:-.1);if(ok)MEMBERS.forEach(p=>c.sharp[p.name]=Math.round(limit(sharpOf(c,p.name)+4,20,100)));return ok?'라커룸이 조용해졌습니다. 다들 신발 끈을 다시 묶었습니다.':l==='w'?'이긴 다음 날 혼났습니다. 모두 억울한 얼굴입니다.':'말이 길었습니다. 누가 단톡방에 "언제 끝나요"라고 올렸습니다.'}
  all(.05);c.know=c.know.map(v=>Math.min(100,v+3));return '"'+goalText(c)+'"를 화이트보드에 크게 썼습니다. 지우개가 없어서 이제 못 지웁니다.'
}
// The commentator notices when two on the pitch are not speaking.
const FEUDLINES=['{a} 선수가 비어 있습니다. {b} 선수는 못 본 척합니다.','{b} 선수가 손을 들었습니다. {a} 선수는 하늘을 봅니다.','{a}, {b} 선수가 하이파이브를 할 뻔했습니다. 안 했습니다.','{a} 선수가 {b} 선수 쪽만 빼고 다 봤습니다.']
function feudAside(){
  if(!tie)return '';const on=teams[0].slice(0,5).map(p=>p.name),i=tie.c.issues.find(i=>i.who.length>1&&!i.vow&&i.heat>1&&i.who.every(n=>on.includes(n)))
  return i&&Math.random()<.5?pickOne(FEUDLINES).replace('{a}',i.who[0]).replace('{b}',i.who[1]):''
}
