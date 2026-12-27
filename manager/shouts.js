/* 외침: what the manager shouts from the touchline, how each player takes it, and what it is worth. Rules and words only, no page code.
   A shout suits the moment or it does not. The state of a player is read from the match itself (score, time, legs, form, morale), so the match plays as it always did until somebody shouts. */
const SHOUTS={
  calm:{line:'괜찮아 괜찮아!',aim:'사기 회복',up:'사기 회복',mood:.34,add:{touch:.4},voice:['joa','ya']},
  easy:{line:'급할 거 없어!',aim:'긴장 완화',up:'긴장 풀림',mood:.12,add:{pass:.7,touch:.6,vision:.5},voice:['ya','eoi']},
  focus:{line:'집중하자 얘들아!',aim:'집중력 상승',up:'집중력 상승',mood:.08,add:{tackle:.8,touch:.4,vision:.4},voice:['ya','ya']},
  run:{line:'한 발씩 더 뛰어!',aim:'활동량 상승',up:'활동량 상승',mood:.06,add:{speed:.55,accel:.7,stamina:.9},voice:['ppalli','ya']},
  free:{line:'편하게 해 편하게!',aim:'심리적 부담 완화',up:'부담 덜어냄',mood:.14,add:{finish:.8,long:.5},voice:['joa','eoi']},
  move:{line:'좀 움직여줘!',aim:'적극성 상승',up:'적극성 상승',mood:.05,add:{movement:1,accel:.4},voice:['yeogi','ppalli']},
  nice:{line:'나이스! 그거야!',aim:'자신감 상승',up:'자신감 상승',mood:.26,add:{dribble:.7,finish:.4},voice:['nais','nais']},
  hey:{line:'아니 뭐하냐고!',aim:'분발 유도, 삐질 수도',up:'분발',mood:.3,add:{tackle:.6,speed:.4,stamina:.4},voice:['ya','ya'],risky:true}}
// Ten minutes on the match clock between shouts. A very short match keeps the same share, a third of it.
const shoutGap=(total,ticks=480)=>Math.round(Math.min(10*ticks,total/3))
// A shout is worth something for five minutes, less and less, and never more than this on the 1-20 scale.
const ECHO=5*480,BOOST_CAP=1.1
const SAYS={
  good:['오케이 오케이!','가보자!','나이스 콜!','좋아 좋아!','한 골 가자!','받았습니다!','이제 몸 풀렸다!','형 믿고 갑니다!','다 뛰어 다!','간다 간다!'],
  mid:['알았어…','하고 있잖아.','네네.','들었어요, 들었어.','어… 그래.','(엄지 척)','물 좀 마시고요.','누구한테 하는 말이에요?'],
  bad:['형이 뛰어봐!','나 교체 좀…','못 들은 척한다.','아 왜 나만!','공 주면 뛸게!','(신발 끈을 다시 묶는다)','저 원래 이래요.','옆 코트 가도 돼요?']}
// Said only when the shout or the moment calls for it: [kind, tone, words, when?].
const SPECIAL=[
  ['run','bad','다리가 말을 안 들어!',x=>x.energy<50],['run','bad','뛰고 있는 건데 이게…',x=>x.energy<60],['run','good','폐는 두고 간다!'],['run','mid','한 발만이다, 진짜.'],
  ['easy','bad','지금 안 급하면 언제 급해!',x=>x.lead<0&&x.time>.75],['easy','good','맞아, 천천히 천천히.'],['calm','good','괜찮대! 괜찮대!'],['calm','mid','안 괜찮은데…',x=>x.lead<0],['calm','bad','이기고 있는데 왜요?',x=>x.lead>1],
  ['focus','good','집중! 집중! 집중!'],['focus','mid','저 지금 공만 보고 있어요.'],['free','good','어깨 힘 뺐다!'],['free','mid','소파처럼 할까요?'],['free','bad','편하게 하다가 지금 이 점수야!',x=>x.lead<-1],
  ['move','good','나 여기! 나 비었다!'],['move','mid','움직이고 있어, 천천히.'],['nice','good','그치? 봤지?'],['nice','mid','저요? 저 말하는 거예요?'],['nice','bad','놀리는 거지 지금?',x=>x.form<6||x.lead<-1],
  ['hey','good','알았어 보여줄게!'],['hey','good','아 자존심 상해! 뛴다!'],['hey','bad','나 삐졌어.'],['hey','bad','회비 돌려줘!'],['hey','mid','나도 몰라 뭐 하는지.']]
// Now and then he adds something that has nothing to do with football. It changes nothing but the mood of the reader.
const EGGS=[['오늘 회비 냈냐?',['경기 중에 그걸 물어봐요?','…패스!','계좌 어디였죠?']],['끝나고 뭐 먹냐?',['국밥!','일단 이기고요.','저는 아무거나. 근데 그건 말고.']],['다치지만 말자!',['내일 출근해야 돼요.','이미 무릎이…','보험 있어요!']],['형수님한테 전화 온 거 아니야?',['전반만 뛰고 온다고 했는데…','꺼 놨어요.','…저 못 본 걸로 해 주세요.']],['조끼 누가 빨아 왔냐?',['이거 안 빤 거예요?','어쩐지.']],['차 누가 막아 놨냐? 흰색 카니발!',['저요. 지금 가야 돼요?','제 차 까만색이에요.']]]
const EGG_CHANCE=.1

/* ---------- reading the moment ---------- */
// lead: goal difference from his side. time: 0 at kick-off, 1 at the end. hit: how long ago they conceded, joy: how long ago they scored, in minutes.
function stateOf(p,{lead=0,time=0,hit=99,joy=99,cup=false}={}){
  const form=hasMark(p)?matchMark(p):6.5,nerve=p.at?((p.at.imp??11)+(p.at.con??11))/2:11,close=Math.abs(lead)<2
  // Nerves: a tight finish, a goal just conceded, a poor day. Players who hold up in big moments feel less of it.
  const tense=bound((close?.15+.75*Math.max(0,time-.45)*1.8:.1)+(hit<2?.3:0)+(cup?.15:0)+Math.max(0,6.3-form)*.15-(nerve-11)*.045,0,1)
  return {lead,time,hit,joy,form,nerve,tense,energy:p.energy??100,mood:p.mood||0}
}
// How well a shout fits one player at this moment, about -1 to 1.
const FITS={
  calm:x=>.12+(x.mood<-.1?.4:0)+(x.hit<2?.4:0)+(x.lead<0?.2:x.lead>1?-.5:0),
  easy:x=>x.lead<0&&x.time>.75?-.5:-.08+.95*x.tense+(x.lead>0&&x.time>.7?.25:0),
  focus:x=>.08+(Math.abs(x.lead)<2&&x.time>.55?.3:0)+(x.hit<2?.2:0)+(x.joy<1.5?.15:0)-(x.energy<40?.35:0)-(x.form>7.6?.15:0),
  run:x=>(x.energy>=72?.38:x.energy>=55?.12:x.energy>=42?-.25:-.7)+(x.lead<0?.2:x.lead>2?-.35:0),
  free:x=>.02+.7*x.tense+(x.lead>0?.1:0)-(x.lead<-1?.5:0),
  move:x=>.08+(x.form<6.3?.4:x.form>=7.2?-.35:0)+(x.energy<45?-.45:x.energy>70?.12:0),
  nice:x=>(x.form>=7?.65:x.form>=6.45?.22:x.form>=6?-.08:-.45)+(x.joy<2?.45:0)-(x.lead<-1?.3:0),
  hey:x=>(x.form>=7?-.75:x.form<6.3?.34:.06)+(x.lead>0?-.4:x.lead<0?.12:0)+(x.nerve-11)*.06-(x.mood<-.4?.3:0)-(x.energy<42?.2:0)}
const fitOfShout=(kind,x)=>FITS[kind](x)
// One player hears it. solo: meant for him alone. Returns the tone, the change in morale and what it adds to his play.
function hearShout(p,kind,x,{now=0,solo=false,random=Math.random}={}){
  const s=SHOUTS[kind],last=p.told?.[kind],again=last!==undefined&&now-last<16*480
  const v=fitOfShout(kind,x)+(random()+random()-1)*(s.risky?.6:.42)-(again?.3:0),tone=v>=.28?'good':v>=-.14?'mid':'bad',size=(solo?1.2:.85)*bound(Math.abs(v)+.35,.4,1.1)
  const mood=tone==='good'?s.mood*size:tone==='mid'?.02:-(s.risky?.3:.16)*size,add={}
  if(tone==='good')for(const k in s.add)add[k]=Math.min(BOOST_CAP,s.add[k]*size)
  else if(tone==='bad')add.touch=-.35*size
  return {tone,mood,add,v}
}
// Give him the effect. A new shout replaces what is left of the last one, so they never pile up.
function takeShout(p,kind,r,now){moveMood(p,r.mood);(p.told??={})[kind]=now;p.echo={kind,add:r.add,from:now,until:now+ECHO};fadeShout(p,now)}
// Full for the first half of its time, then it dies away.
function fadeShout(p,now){const e=p.echo,left=e?(e.until-now)/ECHO:0;if(left<=0){p.echo=p.heard=null;mixBoost(p);return}const f=Math.min(1,left*2);p.heard={};for(const k in e.add)p.heard[k]=e.add[k]*f;mixBoost(p)}
// A shout and the talk before the match share one ceiling, so the two together are never worth more than a shout alone may be.
function mixBoost(p){
  if(!p.heard&&!p.steady){p.boost=null;return}
  const b=p.boost={};for(const from of [p.heard,p.steady])for(const k in from||{})b[k]=bound((b[k]||0)+from[k],-BOOST_CAP*.6,BOOST_CAP)
}

/* ---------- words ---------- */
function answerTo(kind,tone,x,used=[],random=Math.random){
  const own=SPECIAL.filter(([k,t,w,when])=>k===kind&&t===tone&&(!when||when(x))&&!used.includes(w)).map(q=>q[2]),all=SAYS[tone].filter(w=>!used.includes(w)),from=own.length&&random()<.5?own:all.length?all:SAYS[tone]
  return from[Math.floor(random()*from.length)]
}
const TONES={good:'',mid:'무덤덤',bad:'시큰둥'}
// '집중력 상승 4명, 시큰둥 1명'
function tally(kind,list){const n={good:0,mid:0,bad:0};list.forEach(r=>n[r.tone]++);const bad=SHOUTS[kind].risky?'삐짐':'역효과';return [[SHOUTS[kind].up,n.good],['무덤덤',n.mid],[bad,n.bad]].filter(q=>q[1]).map(([w,c])=>list.length>1?w+' '+c+'명':w).join(', ')}
// What the bench can see, in a few words, so that the choice is an informed one.
function momentText(team,x0){
  const on=team.map(p=>stateOf(p,x0)),n=on.length||1,tired=on.filter(x=>x.energy<50).length,low=on.reduce((a,x)=>a+x.mood,0)/n,tense=on.reduce((a,x)=>a+x.tense,0)/n,out=[]
  if(x0.hit<2)out.push('방금 실점했습니다');else if(x0.joy<2)out.push('방금 골을 넣었습니다')
  out.push(x0.lead>0?x0.lead+'골 앞서는 중':x0.lead<0?-x0.lead+'골 뒤지는 중':'동점');if(x0.time>.8)out.push('시간이 얼마 없음')
  if(tired)out.push('지친 선수 '+tired+'명');if(low<-.12)out.push('분위기 가라앉음');else if(low>.25)out.push('분위기 좋음');if(tense>.5)out.push('긴장한 모습')
  return out.join(', ')
}
// The other manager picks what suits his men, most of the time.
function pickShout(team,x0,random=Math.random){
  const on=team.map(p=>stateOf(p,x0)),rank=Object.keys(SHOUTS).map(k=>[k,on.reduce((a,x)=>a+fitOfShout(k,x),0)/on.length]).sort((a,b)=>b[1]-a[1]);return rank[random()<.65?0:1+Math.floor(random()*2)]
}
// What a player shows for a few seconds after a shout, or nothing.
const heardNow=p=>p.react&&typeof steps!=='undefined'&&steps<p.react.until?p.react.word:null
