/* 오늘의 출석: who comes, who cannot say, who does not, and what each of them claims to be doing. Words only, nothing here touches the match. */
const CLAIMS={
  // Before the day's event: most of them are still at home.
  event:['출발했다고 함','이제 일어남','풋살화 찾는 중','양말 한 짝 실종','씻는 중, 20분째','거의 다 왔다고 함 (집)','단톡방에 따봉만 남김','편의점 들렀다 온다고 함','5분 뒤 출발, 10분 전에도','주차 자리부터 걱정하는 중','버스를 반대로 탐','유니폼이 아직 세탁기에','집 나왔다가 물통 가지러 감','엘리베이터 기다리는 중','밥 먹고 간다고 함','날씨 앱만 보는 중','카풀 자리 구하는 중','내비가 15분이라고 함','현관에서 신발 끈 묶는 중','택시 잡는 중','도착했다는데 안 보임','웬일로 1등 도착'],
  // Before training: they are here, more or less.
  train:['몸 푸는 척하는 중','신발 끈만 10분째','골대 뒤에서 통화 중','물 사러 감','주차장 세 바퀴째','벌써 지쳐 보임','조끼 냄새 맡아 보는 중','커피 들고 지각','공 바람 넣는 중','벤치부터 확보','스트레칭하다 담 옴','무릎 보호대 두고 옴','옆 코트 구경 중','발목 돌리는 소리가 남','크로스바 맞히기 연습 중','어제 축구 본 얘기 중','형들한테 인사 도는 중','새 풋살화 자랑 중','화장실 줄 서는 중','혼자 진지하게 몸 푸는 중','공 하나 독점 중','사진부터 찍는 중'],
  // Ready for kick-off.
  ready:['몸 다 풀었다고 함','오늘 해트트릭 예고','화장실 두 번째','컨디션 최고, 매주 그럼','테이핑에 진심','카메라 위치 확인 중','선발인지 슬쩍 물어봄','세레머니 연습 중','상대 팀 구경 중','조끼 색 확인 중','물부터 다 마심','심호흡 중','파이팅 구호 정하는 중','머리띠 고쳐 매는 중','긴장 안 했다고 함','하품 세 번째','오늘은 수비만 한다고 함','골키퍼 눈 피하는 중','동전 던지기 준비','신발 끈 두 번 묶음','뒤풀이 메뉴 정하는 중','말수가 줄어듦'],
  after:['뒤풀이 장소 고르는 중','집에 간다더니 국밥집','주차비 계산 중','벌써 다음 주 투표 누름','그 골 얘기 다섯 번째','양말 벗고 한숨','파스 빌리는 중','자기 평점 검색 중','무릎에 얼음 대는 중','영상 돌려 보는 중','씻고 온다더니 감','오늘 심판 얘기 중','한 게임 더 하자고 함','계단에서 난간 잡음','조끼 걷는 중','내일 출근 걱정 중','풋살화 말리는 중','택시비 나누는 중','잃어버린 양말 찾는 중','사장님께 인사하는 중','진 이유 분석 중, 이겨도 함','벤치에 누워 있음'],
  maybe:['투표 읽고 답 없음','입력 중에서 멈춤','상황 봐서 간다고 함','가능하면 간다고 함','미정이 특기','누구 나오는지 물어봄','비 오면 안 간다고 함','컨디션 본다고 함','답장이 "ㅇ" 하나','참석 눌렀다 취소함','이따 알려 준다고 함','낮잠 자고 정한다고 함','단톡방 알림 꺼 둠']}
// Who is who. Of those who stay away about a third never made up their mind; the same ones all day long.
function rollOf(c){
  const day=c.id+c.season+'-'+c.round+dayTag(c),order=n=>seeded(day+n)(),free=c.day.out.filter(o=>!o.hurt&&!sulking(c,o.name)).sort((a,b)=>order(a.name)-order(b.name))
  const n=Math.min(free.length,Math.round(c.day.out.filter(o=>!o.hurt).length*.35)),maybe=free.slice(0,n),undecided=new Set(maybe.map(o=>o.name))
  const at=c.phase==='event'||c.phase==='train'?c.phase:c.phase==='ready'?'ready':'after',tipsy=tipsyNames(c)
  const say=(names,key)=>{const words=mix(CLAIMS[key],seeded(day+key));return homeClaims(MEMBERS.map(p=>p.name).filter(n=>names.includes(n)).map((name,i)=>({name,text:words[i%words.length]})),key,day)},folks=(l,key)=>typeof folkClaims==='function'?folkClaims(l,key,day):l
  const come=folks(say(c.day.come,at),at);if(at==='ready')for(const x of come){const l=c.day.late?.find(y=>y.n===x.name),q=c.day.cars?.find(y=>y.who.includes(x.name));if(l)x.text=l.m+'분 지각'+(l.with?', '+l.with+' 선수와 같은 차':'');else if(q&&seeded(day+x.name+'car')()<.5)x.text=q.d+' 선수 차 타고 옴'}if(at!=='after')come.forEach(x=>{const i=tipsy.indexOf(x.name);if(i>=0)x.text=(c.day.tipsy.eased?['해장하고 살아남','국물 덕에 사람 됨','얼굴에 혈색 돌아옴']:['숙취, 물만 마시는 중','어제 기억이 없다고 함','선글라스 쓰고 옴'])[i%3]})
  return {day,at,come,maybe:folks(say(maybe.map(o=>o.name),'maybe'),'maybe'),no:c.day.out.filter(o=>!undecided.has(o.name)).map(o=>({name:o.name,text:o.why,hurt:!!o.hurt}))}
}
const ROLL=[['come','참석'],['maybe','미정'],['no','불참']]
const rollBar=r=>'<div class="rollBar" role="img" aria-label="'+ROLL.map(([k,t])=>t+' '+r[k].length+'명').join(', ')+'">'+ROLL.filter(([k])=>r[k].length).map(([k])=>'<i class="'+k+'" style="flex-grow:'+r[k].length+'"></i>').join('')+'</div>'
  +'<ul class="rollKey" aria-hidden="true">'+ROLL.map(([k,t])=>'<li><i class="'+k+'"></i>'+t+' '+r[k].length+'명</li>').join('')+'</ul>'
const turnoutWord=n=>n>15?'구장이 좁아 보입니다. 이런 날은 꼭 조끼가 모자랍니다.':n>12?'교체 인원까지 딱 좋습니다. 이런 날이 일 년에 몇 번 없습니다.':n>9?'돌아가며 쉬면 됩니다. 물론 아무도 먼저 안 나옵니다.':'화장실도 순서를 정해서 가야 합니다.'
function attendPage(box){
  const c=career;if(!c.day){swapTo('office');return}
  if(onWorld(c))return worldAttend(box)
  const r=rollOf(c),lines=voteOf(c).lines,sick=tipsyNames(c)
  if(sick.length)lines.unshift('어제 '+c.day.tipsy.where+'의 여파로 '+sick.join(', ')+' 선수가 숙취입니다.'+(c.day.tipsy.eased?' 해장은 했습니다.':''))
  box.innerHTML=inner('오늘의 출석','office','감독실')+card('',rollBar(r)+'<p class="rollSay">"'+turnoutWord(r.come.length)+'"<small>'+staffName('press')+'</small></p>'+lines.map(t=>'<p class="watchers">'+t+'</p>').join(''),'roll')
    +ROLL.filter(([k])=>r[k].length).map(([k,t])=>card(t+' '+r[k].length+'명','<ul class="rollList">'+r[k].map(x=>'<li><a href="#member-'+member(x.name).id+'">'+photo(member(x.name))+'<b>'+x.name+'</b><span'+(x.hurt?' class="bad"':'')+'>'+esc(x.text)+'</span></a></li>').join('')+'</ul>')).join('')+tabbar('office')
}
Object.assign(PAGES,{attend:attendPage});CAREER_PAGES.push('attend')
