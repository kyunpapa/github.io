/* Other clubs want them too. The side we play next is on the phone the same evening, and the good ones get two offers.
   Rules and words only, no page code. */
// torn: he has another offer ({t} the club, {n} their money). gone: he takes it. foe: after playing against us, [he won, he lost].
const TORN={
  nal:['{t}에서 {n}만 원 부르던데요. 배달비 포함이랍니다.','{t} 콜을 잡았습니다. 죄송합니다. 단가가 달라서요.',['오늘은 반대편 배달이었습니다. 다음엔 먼저 부르세요.','졌습니다. 주소를 잘못 찾아간 기분입니다.']],
  mash:['{t}도 연락 옴. {n}','{t} 감',['ㅈㅅ','그쪽이 잘함']],
  son:['저… {t}에서도 연락을 주셔서요. {n}만 원이라는데, 어떡하죠?','정말 죄송해요. {t}에 먼저 간다고 말해 버렸어요. 경기장에서 꼭 인사드릴게요!',['오늘은 죄송했습니다! 골 넣고 세리머니 안 한 거 보셨죠?','너무 잘하시던데요! 다음엔 같은 편 하고 싶어요!']],
  bak:['{t} 쪽이 {n}만 원에 지금 바로 결정하랍니다. 3초 드릴까요?','{t} 쪽으로 뜁니다. 그쪽 답장이 4초 빨랐습니다.',['생각보다 빨리 끝났네요. 다음엔 빨리 부르세요.','그쪽 수비가 저보다 급하던데요. 인정입니다.']],
  won:['하하! {t}에서도 놀자는데요? {n}만 원에 노래방까지래요!','오늘은 {t} 쪽이랑 놀게요! 경기장에서 같이 박수 쳐요!',['미안해요! 그래도 재밌었죠? 저는 재밌었어요!','졌는데 왜 이렇게 웃기죠? 다음엔 그쪽에서 웃을게요!']],
  dan:['{t}에서 {n}만 원을 제시했습니다. 고민되는 두께입니다.','{t} 쪽으로 갑니다. 김밥은 따로 보내 드리겠습니다.',['오늘은 반대편 김을 말았습니다. 미안합니다.','간이 좋은 팀이었습니다. 배웠습니다.']],
  hol:['{t} 쪽은 {n}만 원에 소고기랍니다. 돼지 아니고 소요.','소고기 쪽으로 갑니다. 이해하실 겁니다.',['이겼더니 더 배고픕니다. 밥은 그쪽이 사시나요?','져서 배고픕니다. 소고기는 맛있었습니다.']],
  deok:['{t} 쪽이 {n} 준단다. 어쩔래.','{t} 간다. 벽지 색이 마음에 들더라.',['미안하게 됐다. 일은 일이다.','그쪽 마감이 더 좋더라.']],
  ban:['{t}에서도 벽이 필요하답니다. {n}만 원이랍니다.','{t} 앞에 서겠습니다. 뚫어 보십시오.',['벽은 편을 안 가립니다. 죄송합니다.','뚫렸습니다. 어느 쪽으로 돌아오셨습니까?']],
  ming:['{t}에서 {n}만 원에 할라피뇨를 철거해 달랍니다. 어떻게 할까요?','의뢰를 받았습니다. 안전모 쓰고 나오십시오.',['철거 완료했습니다. 복구가 필요하면 부르십시오.','기초 공사가 튼튼한 팀이었습니다. 못 부쉈습니다.']],
  song:['{t}에서도 편지가 왔습니다. {n}만 원이 적혀 있었습니다. 저는 먼저 말씀드립니다.','{t}에 사람이 더 모자란답니다. 이번엔 그쪽으로 가겠습니다.',['많이 뛰어서 죄송합니다.','그쪽이 한 걸음 더 뛰었습니다.']],
  com:['{t} 견적은 {n}만 원입니다. 비교 견적 진행하시겠습니까?','{t} 쪽과 계약했습니다. 고객님의 데이터는 삭제했습니다.',['각도가 잘 나왔습니다. 악감정은 없습니다.','상대 버전이 더 최신이었습니다.']],
  ssal:['{t}에서도 뛰어 달래요. {n}만 원이요. 저 마음이 약한데 어쩌죠.','{t} 사장님이 우리 단골이라서요. 미안해요. 고수는 넉넉히 보낼게요.',['오늘은 미안해요. 쌀국수 드시러 오세요. 반값이요.','국물까지 뺏겼네요. 잘하던데요!']],
  cha:['{t}에서 {n}만 원에 엔진 오일까지 갈아 준다네. 허허.','{t} 차에 탔네. 경기장에서 추월하지 말게나.',['미안허이. 오늘은 내가 앞차였네.','추월당했구먼. 그쪽 엔진 좋아.']],
  mod:['{t}에서 {n}만 원에 왕복 예약을 넣었습니다. 먼저 타시는 분이 손님입니다.','{t} 손님 태우러 갑니다. 다음 배차 때 뵙겠습니다.',['오늘은 상대편 목적지였습니다. 요금은 안 받겠습니다.','길을 다 막아 두셨더군요. 돌아갈 데가 없었습니다.']],
  ma:['{t}에서도 디엠 왔어요. {n}만 원에 사진 보정까지 해 준대요.','{t} 쪽으로 갈게요. 그쪽 유니폼이 얼굴에 받아요.',['저 오늘 잘 나왔죠? 상대편이라 못 말했어요.','졌는데 그쪽 단체 사진에 제가 나왔어요. 보내 주세요.']]}
const sideName=id=>clubOf(id).short
/* ---------- who the other side is after ---------- */
const FAME=[[0,1,.75,.3],[0,.6,1,.7],[0,.3,1,1.2]]
// Decided the evening before, the same however often the page is opened: {club, id, state: after | signed | lost | gone, max}.
function huntOf(c){
  const d=c.day;if(!d||c.phase==='end'||onWorld(c))return null
  if(d.hunt!==undefined)return d.hunt
  const r=seeded(mercDay(c)+'hunt'),club=rivalOf(c),big=bigNight(c);d.hunt=null
  // Nobody is after anyone on the very first night: one thing at a time.
  if(c.season===1&&!c.round&&(!c.cupDay||c.cupDay.pre)||c.phase==='result'||r()>.3+.07*c.league+(big?.25:0)+(typeof hasHabit==='function'&&hasHabit(club,'hired')?.4:0))return null
  const pool=MERCS.filter(m=>!hiresOf(c).some(h=>h.id===m.id)&&!d.talks?.[m.id]&&scheduleOf(c,m).state!=='busy');if(!pool.length)return null
  const m=pool.map(m=>({m,v:r()*FAME[c.league][m.tier]})).sort((a,b)=>b.v-a.v)[0].m
  return d.hunt={club,id:m.id,state:'after',max:Math.round(m.fee*[1,1.8,3.2][c.league]*(1.15+r()*.85+(big?.2:0))),seed:Math.floor(r()*1e6)}
}
const wantedBy=(c,id)=>{const h=huntOf(c);return h&&h.id===id&&h.state==='after'?h.club:''}
const lostTo=(c,id)=>{const h=huntOf(c);return h&&h.id===id&&['signed','gone'].includes(h.state)?h.club:''}
// Other clubs in the league have their own matches to win. Those men are simply not free tonight.
function bookedOut(c){
  const d=c.day;if(!d)return []
  if(d.booked)return d.booked
  const r=seeded(mercDay(c)+'booked'),mine=new Set([...hiresOf(c).map(h=>h.id),...Object.keys(d.talks||{}),huntOf(c)?.id]),clubs=c.po||c.cupDay?[]:mix(c.roster.filter(x=>x!==rivalOf(c)),r).slice(0,2)
  return d.booked=clubs.filter(()=>r()<.5).map(club=>{const m=pickOne(MERCS.filter(m=>!mine.has(m.id)),r);mine.add(m.id);return {club,id:m.id}})
}
// The evening ends. Whoever we did not talk out of it turns up in the other shirt.
function closeHunt(c){
  const h=huntOf(c);if(!h||h.done||c.phase!=='ready')return h
  h.done=true;const r=seeded(c.id+h.seed)
  if(h.state==='lost'){
    // Beaten to him, they ring somebody else.
    const tier=mercOf(h.id).tier,next=r()<.5&&pickOne(MERCS.filter(m=>m.id!==h.id&&m.tier<=tier&&!hiresOf(c).some(x=>x.id===m.id)&&!bookedOut(c).some(x=>x.id===m.id)&&scheduleOf(c,m).state!=='busy'),r)
    if(next){h.first=h.id;h.id=next.id;h.state='signed'}
  }else if(h.state==='after'){
    h.state='signed';const t=c.day.talks?.[h.id];if(t&&!/^(yes|no)$/.test(t.step)){if(t.step==='bid')(c.duels??={won:0,lost:0}).lost++;t.step='no';t.beaten=h.club;t.log.push([0,TORN[h.id][1].replace('{t}',sideName(h.club))])}
  }
  if(h.state!=='signed')return h
  const m=mercOf(h.id);if(r()<m.flake*1.6){h.state='gone';tell(c,sideName(h.club)+' 쪽 용병 '+josa(m.name,'이','가')+' 안 왔답니다. 노쇼는 상대 팀 것도 노쇼입니다. 이동현 운영진이 대신 화를 내고 있습니다.','good')}
  else tell(c,sideName(h.club)+(h.first?' 쪽이 급하게 용병을 구했습니다. ':' 쪽에 용병이 있습니다. ')+m.name+'('+m.job+') 선수가 상대편으로 나옵니다.','bad')
  return h
}
const foeMerc=c=>{const h=huntOf(c);return h?.state==='signed'?mercOf(h.id):null}
/* ---------- two offers ---------- */
const bidStep=c=>[1,2,4][c.league]
// He has just told us about the other offer. From here on it is an auction of three rounds at most.
function openBids(c,m,t){
  const h=huntOf(c),r=seeded(c.id+h.seed+'bid'),mine=mercFee(c,m);t.step='bid';t.bid={club:h.club,them:Math.max(1,Math.min(h.max,Math.round(mine*(1+r()*.25)))),round:1,last:0}
  t.log.push([0,TORN[m.id][0].replace('{t}',sideName(h.club)).replace('{n}',t.bid.them)])
}
function bidsOf(c,m){
  const b=c.day.talks[m.id].bid,s=bidStep(c),poor=x=>x>Math.max(0,c.money),heart=pickOne(m.love.filter(k=>k!=='money'),seeded(mercDay(c)+m.id+'plea'))||m.love[0]
  return [{k:'over',fee:b.them+s,t:'그럼 저희는 '+(b.them+s)+'만 원입니다.'},{k:'jump',fee:Math.round(b.them*1.5)+s,t:'길게 안 하겠습니다. '+(Math.round(b.them*1.5)+s)+'만 원.'},{k:'plea',fee:mercFee(c,m),t:PLEAS[heart],love:heart},{k:'fold',fee:0,t:'그럼 그쪽으로 가셔도 됩니다.'}].map(o=>({...o,poor:poor(o.fee)}))
}
const PLEAS={money:'돈은 못 맞추지만 정산은 저희가 제일 빠릅니다.',meal:'돈은 못 맞춥니다. 대신 끝나고 고기는 저희가 굽습니다.',praise:'돈은 못 맞춥니다. 그래도 저희한테는 꼭 그쪽이어야 합니다.',dare:'그쪽은 돈이고, 저희는 이기러 갑니다. 어느 쪽이십니까?',honest:'솔직히 그 돈은 없습니다. 그래도 같이 뛰고 싶습니다.',joke:'돈은 졌습니다. 대신 저희 팀은 웃깁니다. 경기력도요.',brief:'돈은 못 맞춤. 재미는 보장.'}
const CLINCH=['{t} 쪽이 "그 돈이면 저희가 두 명 삽니다"라며 물러났습니다.','{t} 쪽이 회비 통장을 보고 전화를 끊었답니다.','{t} 감독이 "다음에 봅시다"라고 했답니다. 좋은 뜻은 아닙니다.']
function mercBid(c,id,k,r=Math.random){
  const m=mercOf(id),t=c.day.talks?.[id],o=t?.step==='bid'&&bidsOf(c,m).find(x=>x.k===k),h=huntOf(c);if(!o||o.poor||h?.state!=='after')return null
  const b=t.bid,duel=c.duels??={won:0,lost:0},name=sideName(b.club),back=()=>'('+pickOne(CLINCH,r).replace('{t}',name)+')'
  const lose=quiet=>{h.state='signed';duel.lost++;t.step='no';t.beaten=b.club;t.log.push([0,TORN[id][1].replace('{t}',name)]);return t}
  const win=fee=>{h.state='lost';duel.won++;t.step='yes';t.fee=fee;t.won=b.club;t.log.push([0,m.yes]);signMerc(c,m,t);tell(c,name+' 쪽과 경쟁해서 '+m.name+' 선수를 데려왔습니다. 그쪽 감독이 단톡방 프로필을 비 오는 사진으로 바꿨답니다.','good');return t}
  t.log.push([1,o.t]);if(k==='fold')return lose()
  if(k==='plea'){
    // Words against money: it takes a man who likes you, and it cannot be tried twice.
    const p=limit(.18+.55*t.heart+recOf(c,id).bond*.004-(b.them-o.fee)/Math.max(1,o.fee)*(m.love.includes('money')?.9:.4),.04,.92);return r()<p?win(o.fee):lose()
  }
  if(o.fee>h.max||k==='jump'&&r()<.35){t.log.push([0,back()]);return r()<limit(.62+.4*t.heart,.55,.97)?win(o.fee):lose()}
  b.them=Math.min(h.max,o.fee+bidStep(c)*(1+Math.floor(r()*2)));b.last=o.fee;b.round++
  if(b.them<=o.fee){t.log.push([0,back()]);return win(o.fee)}
  if(b.round>3){t.log.push([0,'이러다 끝이 없겠습니다. 마음 가는 데로 정하겠습니다.']);return r()<limit(.35+.5*t.heart+recOf(c,id).bond*.004,.08,.92)?win(o.fee):lose()}
  t.log.push([0,'잠시만요. '+name+'에서 '+b.them+'만 원까지 된답니다.']);return t
}
/* ---------- on the other side of the pitch ---------- */
// The same man with the same numbers, tired if he came straight from work.
function lendFoe(c,them){
  const m=foeMerc(c);if(!m)return them
  const p={...mercPlayer(m),rival:true,id:-300-MERCS.indexOf(m)};freshen(p,3);moveMood(p,c.day.away||0);p.energy=scheduleOf(c,m).state==='tight'?90:100;them.push(p);return them
}
function foeAfter(c){
  const h=huntOf(c),m=foeMerc(c),l=c.last;if(!m)return
  const won=l.pens?l.pens[0]>l.pens[1]:l.score[0]>l.score[1],g=l.goals.filter(x=>x.side===1&&x.name===m.name).length;l.foe={id:m.id,club:h.club,g,text:l.score[0]===l.score[1]&&!l.pens?'비겼네요. 양쪽에 다 아는 얼굴이라 불편했습니다.':TORN[m.id][2][won?1:0]}
  if(won)(c.duels??={won:0,lost:0}).beat=(c.duels.beat||0)+1
}
MEDALS.push(['bid','낙찰','섭외 경쟁에서 상대 팀을 이긴다',c=>(c.duels?.won||0)>0],['bid5','경매장 큰손','섭외 경쟁을 다섯 번 이긴다',c=>(c.duels?.won||0)>4],['foe','돈으로는 안 된다','상대가 용병을 데려온 경기를 이긴다',c=>(c.duels?.beat||0)>0])
