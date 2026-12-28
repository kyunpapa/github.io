/* 선수단 분위기: three numbers read straight from the squad, which way they are going, and what the group chat makes of it. */
const share01=v=>Math.round(limit(v,3,99))
// Morale is what the players carry onto the pitch, unity is who gets on with whom, stamina is the legs of those who came.
function vibeOf(c){
  const here=c.day?.come.length?c.day.come:MEMBERS.map(p=>p.name),mean=f=>here.reduce((a,n)=>a+f(n),0)/here.length,open=c.phase==='end'?0:c.day?.mood||0
  const morale=share01(66+70*(.75*mean(n=>spiritOf(c,n))+.6*open+.4*mean(n=>c.day?.moods[n]||0))-3*c.issues.filter(i=>!i.vow&&i.heat>1).length)
  const unity=share01(76+5*madeDuos(c)+.22*(c.trust-50)+(c.day?.outing?6:0)+(c.warm||0)-c.issues.reduce((a,i)=>a+(i.vow?2:i.heat*(i.who.length>1?7:4)),0))
  return {morale,unity,legs:Math.round(mean(n=>fitOf(c,n))),all:Math.round((morale+unity)/2)}
}
// Kept at the start of every match day, so today can be held against the last one.
const noteVibe=c=>c.vibe={now:vibeOf(c).all,was:c.vibe?.now??null}
const TRENDS={up:['상승세','<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>'],down:['하락세','<path d="m3 7 6 6 4-4 8 9M15 18h6v-6"/>'],flat:['보합세','<path d="M3 12c3-4 6-4 9 0s6 4 9 0"/>'],first:['눈치 보는 중','<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>']}
const trendOf=(c,v=vibeOf(c))=>{const was=c.vibe?.was;if(was==null)return 'first';return v.all-was>2?'up':v.all-was<-2?'down':'flat'}
const vibeTone=v=>v>=60?'':v>=40?'mid':'low'
const vibeBars=(v,old)=>'<ul class="vibes">'+[['morale','팀 사기'],['unity','결속력'],['legs','평균 체력']].map(([k,t])=>'<li><span>'+t+'</span><i class="'+(k==='legs'?{good:'',warn:'mid',bad:'low'}[tone(v[k])]:vibeTone(v[k]))+'" style="--v:'+v[k]+'%;--from:'+(old?old[k]:v[k])+'%"></i><b>'+v[k]+'%</b></li>').join('')+'</ul>'

/* What is going round in the group chat. The first list whose moment has come is mixed in with the everyday ones. */
const GOSSIP={
  any:['누가 라커룸 거울 앞에서 세레머니를 연습합니다. 문이 열려 있었습니다.','물통이 열네 개인데 사람은 열두 명입니다. 두 개는 작년 겁니다.','벤치에 누가 귤을 까 놓고 갔습니다. 다들 하나씩 먹었습니다.','스트레칭하자는 말이 나오자 화장실 줄이 길어졌습니다.','양말 색이 전부 다릅니다. 통일하자는 말만 3년째입니다.','누가 무릎 보호대를 머리띠로 쓰고 있습니다. 아무도 말해 주지 않습니다.','등 뒤에 붙인 파스가 유니폼보다 큽니다.','구호를 정하다가 훈련 시간이 끝났습니다.','단톡방에 전술 얘기가 나왔습니다. 처음입니다.','공지를 읽은 사람 25명, 답한 사람 1명입니다.','누가 "ㅎㅎ"라고 보냈습니다. 뜻을 두고 의견이 갈립니다.','회비 얘기가 나오자 단톡방이 조용해졌습니다.','단톡방 이름이 또 바뀌었습니다. 범인은 모릅니다.','축구 영상이 올라왔습니다. 본인 영상입니다.','무료 이모티콘이 오늘 자로 만료됐습니다.','"다들 일찍 오세요"라고 쓴 사람이 제일 늦었습니다.','풋살화 공구가 열렸습니다. 사이즈 얘기만 40개입니다.','누가 실수로 회사 파일을 올렸습니다. 모두 못 본 척했습니다.','읽음 숫자가 하나 안 줄어듭니다. 다들 누군지 압니다.','주말 날씨 캡처가 세 장 올라왔습니다. 셋 다 다릅니다.','조용히 나가려던 사람이 다시 초대됐습니다.','투표가 하나 올라왔습니다. 투표를 할지 정하는 투표입니다.','골 영상에 하트가 5개입니다. 하나는 본인입니다.','장비 얘기로 두 시간이 지났습니다. 실력 얘기는 없었습니다.','누가 새벽 2시에 포메이션을 올렸습니다. 답은 없습니다.','주차 자리 정보가 전술보다 빠르게 퍼집니다.','"오늘은 패스 위주로"라는 말이 나왔습니다. 매주 나옵니다.','공이 하나 없어졌습니다. 다들 자기는 아니랍니다.','유부남 여덟 명이 귀가 시간을 맞춰 보고 있습니다.','아빠 셋이 구장이 집보다 조용하다는 데 합의했습니다.','누가 단톡방에 장보기 목록을 잘못 올렸습니다. 대파가 급하답니다.'],
  high:['다들 인사를 합니다. 원래 이런 팀이 아닙니다.','하이파이브가 너무 셉니다. 손목 부상이 걱정입니다.','서로 칭찬합니다. 조금 무섭습니다.','라커룸에서 노래가 나왔습니다. 음정은 별개입니다.','다음 주 투표에 벌써 표가 찼습니다.','몸 푸는 소리가 우승팀입니다. 소리만은요.'],
  low:['라커룸에 에어컨 소리만 들립니다. 에어컨은 꺼져 있습니다.','단톡방 마지막 글이 사흘 전 날씨입니다.','파이팅을 외쳤는데 메아리만 돌아왔습니다.','다들 신발 끈만 봅니다. 이미 묶여 있습니다.','농담을 했는데 "네"라고 답이 왔습니다.'],
  feud:['두 명이 단톡방에서 서로의 글만 건너뜁니다.','벤치 양 끝만 인기입니다. 가운데가 비었습니다.','"누구라고는 안 했습니다"라는 글이 올라왔습니다.','카풀 조가 갑자기 다시 짜였습니다. 이유는 다들 압니다.'],
  gripe:['누가 "아닙니다"라고 했습니다. 뭔가 있습니다.','프로필 문구가 의미심장하게 바뀐 사람이 있습니다.','한 명이 마침표를 찍어 답하기 시작했습니다.'],
  tired:['계단 대신 엘리베이터 앞에 줄이 섰습니다.','파스 냄새로 출석을 확인했습니다.','다들 앉을 때 "어이구" 소리를 냅니다.','몸풀기가 끝났는데 경기가 끝난 표정입니다.'],
  fresh:['다들 몸이 가볍답니다. 체중 얘기는 아닙니다.','주차장에서 구장까지 뛰어온 사람이 있습니다. 지각이었습니다.','워밍업이 너무 길어 이미 한 경기를 뛴 느낌입니다.','평소 안 뛰던 사람이 뜁니다. 다들 걱정합니다.'],
  won:['지난 승리 얘기를 일주일째 합니다. 점수가 조금씩 늘어납니다.','이긴 날 사진이 프로필이 됐습니다. 네 명이나요.','"우리 원래 잘했잖아"라는 말이 나왔습니다. 기록은 다릅니다.'],
  lost:['지난 경기 얘기는 아무도 꺼내지 않습니다. 합의된 적은 없습니다.','패인 분석이 끝났습니다. 잔디 탓입니다.','"내용은 좋았다"가 다섯 번 나왔습니다.'],
  tipsy:['단톡방에 새벽 3시 노래방 영상이 있습니다. 지우기엔 늦었습니다.','이온 음료가 박스째 들어왔습니다. 이유는 묻지 않았습니다.'],
  duo:['단짝 둘이 똑같은 양말을 신고 왔습니다. 우연이랍니다.','둘이서만 아는 사인이 생겼습니다. 상대도 알아챘습니다.'],
  broke:['운영비를 본 총무가 말이 없습니다.','공 살 돈이 없어 있는 공에 이름을 붙였습니다.'],
  outing:['오늘 사진이 80장 올라왔습니다. 눈 뜬 사진은 9장입니다.','같이 놀고 왔더니 서로 별명이 하나씩 늘었습니다.'],
  cup:['"코리아"가 붙은 대회는 처음이랍니다. 다들 갑자기 양말을 맞춰 신습니다.','"컵은 져도 본전"이라는 말이 나왔습니다. 본전이 얼마인지는 모릅니다.','수요일 밤 투표에 "내일 출근"이라는 선택지가 추가됐습니다.','우승하면 우승컵을 누가 먼저 들지부터 정하고 있습니다.','상대 팀 유튜브를 찾았습니다. 구독자가 우리 단톡방보다 많습니다.'],
  first:['새 감독님 이름을 검색해 봤답니다. 동명이인만 나왔습니다.','첫날이라 다들 존댓말을 씁니다. 다음 주면 끝납니다.','감독님께 뭐라고 부를지 투표 중입니다. "저기요"가 1위입니다.']}
// What the chat says can be read there now; here only what is seen and heard in the dressing room is left.
const gossipNow=key=>{const l=GOSSIP[key].filter(t=>!/단톡방|공지|이모티콘|올라왔|올렸|프로필|읽음|"네"|ㅎㅎ|투표|초대|파일|영상에|글이/.test(t));return l.length?l:GOSSIP[key]}
function gossipOf(c,v=vibeOf(c)){
  const at=['event','train','ready'].indexOf(c.phase),turn=3*(c.results.length+c.season*14+(c.cupDay?.pre?c.cupDay.stage/4:c.po||c.cupDay?.5:0))+Math.max(0,at)|0,feud=c.issues.some(i=>i.who.length>1&&!i.vow),last=c.last&&c.results.length?c.last.result:''
  const now=[[c.cupDay&&!c.cupDay.pre,'cup'],[c.day.outing,'outing'],[!c.season&&!c.results.length,'first'],[tipsyNames(c).length,'tipsy'],[feud,'feud'],[c.issues.length&&!feud,'gripe'],[v.legs<72,'tired'],[v.morale<48,'low'],[v.morale>84,'high'],[last==='w','won'],[last==='l','lost'],[madeDuos(c),'duo'],[c.money<0,'broke'],[v.legs>98&&turn%4===0,'fresh']].filter(x=>x[0]).map(x=>x[1])
  // Two in three speak of today. Each list is walked through in its own order, so a line comes back late.
  const r=seeded(c.id+'talk'+turn),key=now.length&&r()<.67?now[Math.floor(r()**1.25*now.length)]:'any',list=mix(gossipNow(key),seeded(c.id+key));return list[(key==='any'?turn:Math.floor(turn/3)+Math.max(0,at))%list.length]
}
let vibeSeen=null
