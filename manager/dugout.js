/* The other bench. A manager who watches the same match as everybody else, thinks it over every few minutes and changes his plan, rightly or wrongly.
   He sees what can be seen from the touchline: the score, the clock, where the ball goes, who shoots, who is out of breath.
   Our instructions, our numbers and anything that has not happened yet are never handed to him. What he changes are the same instructions we have on our own panel. */

/* ---------- settings ---------- */
const BENCH_RULES={
  observe:.2,        // nothing is changed before this share of the match has been watched
  every:[.08,.12],   // how often he thinks it over
  cool:[.1,.15],     // how long one change is left alone
  turn:.15,          // and how long before he may swing from attack to defence or back, unless the score changes
  again:.25,         // a plan he has dropped stays dropped this long
  memory:.12,        // half-life of what he has seen
  most:5,shapes:2,same:2,  // changes, changes of formation and repeats of one answer in a match
  late:.85,          // the last stretch, where waiting makes no sense
  keep:.5,           // what carrying on as before is worth
  slip:.36,          // how often the worst reader misreads what he sees
  noise:.34          // how blurred the picture is for him
}
// read 전술 이해도, judge 상황 판단력, flex 유연성, calm 침착성: how a type is on average. likes: how fond he is of each answer. stay: how attached to his own plan. brave: how little he minds the price.
const MINDS={
  tactician:{name:'전술가형',read:86,judge:80,flex:84,calm:74,stay:-.03,brave:.55,likes:{press:.08,flank:.09,middle:.12,mark:.2,long:.1,wide:.08,pace:.04,hold:.02,push:.02},subs:[62,20],power:.86},
  attacker:{name:'공격 지향형',read:58,judge:60,flex:60,calm:46,stay:0,brave:.9,likes:{press:.24,flank:-.05,middle:-.08,mark:0,long:-.02,wide:.14,pace:.18,hold:-.3,push:.22},subs:[60,20],power:.8},
  defender:{name:'수비 지향형',read:62,judge:66,flex:52,calm:74,stay:.02,brave:.3,likes:{press:-.2,flank:.14,middle:.18,mark:.08,long:.12,wide:-.14,pace:-.12,hold:.26,push:-.12},subs:[62,20],power:.92},
  stubborn:{name:'고집불통형',read:48,judge:44,flex:20,calm:66,stay:.13,brave:.5,likes:{press:0,flank:-.02,middle:0,mark:.02,long:-.04,wide:0,pace:0,hold:0,push:.06},subs:[52,26],power:.93},
  practical:{name:'실리추구형',read:68,judge:78,flex:64,calm:84,stay:0,brave:.25,likes:{press:-.08,flank:.06,middle:.08,mark:.04,long:.04,wide:0,pace:.06,hold:.24,push:.02},subs:[70,14],power:.86},
  emotional:{name:'감정파형',read:46,judge:40,flex:74,calm:18,stay:-.05,brave:1,likes:{press:.14,flank:0,middle:-.02,mark:.12,long:0,wide:.02,pace:.12,hold:-.1,push:.2},subs:[60,22],power:.8},
  // The seven who only turn up at the world championship.
  perfect:{name:'완벽주의자',read:84,judge:84,flex:66,calm:62,stay:.04,brave:.6,likes:{press:.2,flank:.08,middle:.08,mark:.08,long:-.1,wide:.06,pace:.12,hold:-.06,push:.12},subs:[66,18],power:.86},
  possess:{name:'점유율 철학자',read:76,judge:70,flex:34,calm:82,stay:.12,brave:.4,likes:{press:.02,flank:.02,middle:.12,mark:-.04,long:-.3,wide:.1,pace:-.04,hold:.12,push:.02},subs:[62,20],power:.9},
  allout:{name:'공격 지상주의자',read:58,judge:58,flex:58,calm:44,stay:.02,brave:.96,likes:{press:.12,flank:-.08,middle:-.1,mark:-.04,long:.04,wide:.18,pace:.16,hold:-.4,push:.28},subs:[60,20],power:.78},
  freehand:{name:'자유방임형',read:44,judge:52,flex:40,calm:88,stay:.1,brave:.7,likes:{press:0,flank:-.04,middle:-.04,mark:-.08,long:0,wide:.12,pace:0,hold:-.12,push:.1},subs:[54,24],power:.9},
  datum:{name:'데이터 신봉자',read:92,judge:76,flex:72,calm:78,stay:-.02,brave:.45,likes:{press:.02,flank:.16,middle:.12,mark:.24,long:.06,wide:.04,pace:.02,hold:.08,push:.02},subs:[70,16],power:.87},
  rulebook:{name:'원칙주의자',read:72,judge:74,flex:30,calm:80,stay:.13,brave:.45,likes:{press:.12,flank:.06,middle:.08,mark:.02,long:-.08,wide:.04,pace:.16,hold:.02,push:.04},subs:[68,18],power:.9}
}
// Who sits on which bench. It follows what each club is known for and never changes.
const FOE_BOSSES={mara:'attacker',cream:'stubborn',pulppang:'tactician',yubu:'defender',toast:'emotional',jeonju:'tactician',gumi:'stubborn',daegu:'attacker',gunsan:'emotional',namdong:'practical',cheongju:'defender',jecheon:'practical',eunpyeong:'stubborn',gyeonggi:'practical',nowon:'tactician',goyang:'emotional',gangwon:'defender',hwaseong:'attacker',yongin:'emotional'}
const bench01=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
// A little better the higher the league, a little different from the next man of his kind.
function bossOf(id,grade=0){
  const kind=FOE_BOSSES[id]||(typeof clubOf==='function'?clubOf(id)?.boss:'')||'practical',m=MINDS[kind],r=seeded(id+'boss'),one=k=>Math.round(Math.max(5,Math.min(97,m[k]+(r()+r()-1)*14+grade*3)))
  return {id,kind,read:one('read'),judge:one('judge'),flex:one('flex'),calm:one('calm')}
}

/* ---------- the answers he can give ----------
   group: one answer at a time from each. side: +1 more attack, -1 more defence. cost: what it risks. set: what changes on the plan.
   see: how strongly the match asks for it, 0 to 1, from v (what he has seen) and x (score, clock, legs). */
const ANSWERS={
  press:{group:'press',side:1,cost:.2,see:(v,x)=>bench01(v.back,.36,.6)*.8+bench01(v.passing,.72,.88)*.25-.5*bench01(62-x.legs,0,20),set:p=>{p.orders.press=1;if(p.style===2)p.style=0;else p.orders.line=1},
    log:'전방 압박 강화',say:['상대가 전방 압박을 올렸습니다. 뒤에서 오래 끌면 위험합니다.','상대가 앞에서부터 붙습니다. 뒷공간이 비었으니 한 번에 넘겨 보시죠.'],fun:['저쪽 벤치에서 계속 붙으라고 소리칩니다. 목 쉬겠는데요.']},
  flank:{group:'cover',side:-1,cost:.12,see:v=>bench01(Math.max(v.left,v.right)-Math.min(v.left,v.right),.33,.62)*.7+bench01(v.flankHurt,.1,.5)*.4,set:(p,w)=>{p.orders.guard=w.lane==='left'?'right':'left'},
    log:w=>'우리 '+LANE_WORD[w.lane]+' 공격 봉쇄',say:[w=>'상대가 우리 '+LANE_WORD[w.lane]+'으로 수비를 몰았습니다. '+LANE_WORD[w.lane==='left'?'right':'left']+'이 비었습니다.',w=>'우리 '+LANE_WORD[w.lane]+'에 둘씩 붙습니다. 반대쪽으로 크게 돌려 보시죠.'],fun:[w=>'우리 '+LANE_WORD[w.lane]+'에 사람이 너무 많습니다. 줄 서겠는데요.']},
  middle:{group:'cover',side:-1,cost:.12,see:v=>bench01(v.mid,.45,.7)*.65+bench01(v.midHurt,.4,.9)*.4,set:p=>{p.orders.guard='mid'},
    log:'중앙 수비 강화',say:['상대가 가운데로 좁혀 섰습니다. 측면이 넓게 비었습니다.','상대가 중앙 패스 길을 막았습니다. 옆으로 벌려서 시작하시죠.'],fun:['상대가 가운데에 옹기종기 모였습니다. 옆이 운동장입니다.']},
  mark:{group:'mark',side:-1,cost:.16,see:v=>bench01(v.starShare,.32,.6)*bench01(v.starScore,1.5,3.3)*1.05,set:(p,w)=>{p.men={...p.men,[w.by]:{...(p.men[w.by]||{}),man:w.who}}},
    log:w=>w.who+' 집중 마크',say:[w=>'상대가 '+w.who+' 선수에게 붙기 시작했습니다. 다른 선수에게 공간이 생깁니다.',w=>w.by+' 선수가 '+w.who+' 선수만 따라다닙니다. 미끼로 쓰고 빈자리를 쓰시죠.'],fun:[w=>w.who+' 선수한테 그림자가 생겼습니다. 화장실도 따라가겠는데요.',w=>'상대가 우리 에이스 '+w.who+' 선수한테 딱 붙었습니다.']},
  long:{group:'build',side:1,cost:.16,see:v=>bench01(v.squeezed,.4,.66)*.7+bench01(v.lost,.16,.4)*.35,set:p=>{p.orders.keeper=1;p.orders.tempo=1;p.pattern='direct'},
    log:'긴 패스로 압박 회피',say:['상대가 긴 패스로 압박을 피합니다. 뒷공간을 조심하시죠.','골키퍼가 한 번에 넘깁니다. 떨어지는 공부터 챙겨야 합니다.'],fun:['상대가 공을 멀리멀리 보냅니다. 우리 압박이 무섭긴 한가 봅니다.']},
  wide:{group:'build',side:1,cost:.18,see:(v,x)=>bench01(v.deep,4.6,7.6)*.8+bench01(.12-v.ours,0,.12)*.3,set:p=>{p.orders.width=1;p.orders.finish=1;p.orders.tempo=1;p.pattern='wing'},
    log:'폭을 넓혀 공격',say:['상대가 넓게 벌려 공격합니다. 뺏으면 가운데가 비어 있습니다.','상대가 멀리서도 찹니다. 슛 길부터 막고 역습을 노리시죠.'],fun:['상대가 옆줄까지 벌려 섰습니다. 저러다 옆 구장 가겠는데요.']},
  pace:{group:'mode',side:1,cost:.18,see:(v,x)=>bench01(70-v.tired,0,20)*.75+bench01(x.legs-v.tired,2,16)*.3-(x.gap>0?.25:0),set:p=>{p.orders.tempo=1;p.orders.press=1},subs:true,
    log:'템포를 올려 체력전',say:['상대가 템포를 올렸습니다. 지친 선수부터 바꿔 주시죠.','우리 발이 느려진 걸 봤습니다. 공을 돌리면서 숨을 고르시죠.'],fun:['우리가 헉헉대는 소리가 저쪽 벤치까지 들렸나 봅니다.']},
  hold:{group:'mode',side:-1,cost:.12,see:(v,x)=>x.gap<=0?x.gap===0&&x.drawOk&&x.p>.85?.5:0:Math.min(1,bench01(x.p,x.gap>2?.35:x.gap>1?.42:.55,x.gap>1?.72:.88)*.8+.2+.1*(x.gap>1)),set:(p,w,x)=>{p.style=p.style===3?3:2;p.orders.line=-1;p.orders.tempo=-1;p.orders.finish=-1;if(p.orders.press>0)p.orders.press=0},shape:p=>p.shape===4?null:4,
    log:'수비적으로 전환',say:['상대가 내려앉았습니다. 서두르지 말고 옆으로 흔들어 보시죠.','상대가 지키기로 했습니다. 멀리서도 차고 폭을 넓히시죠.'],fun:['상대가 골대 앞에 주차했습니다. 견인차가 필요합니다.']},
  push:{group:'mode',side:1,cost:.3,see:(v,x)=>x.gap>=0?x.gap===0&&!x.drawOk&&x.p>.85?.62:0:Math.min(1,.2+.16*Math.min(3,-x.gap)+bench01(x.p,-x.gap>1?.2:.45,.82)*.6),set:(p,w)=>{p.style=1;p.orders.line=1;p.orders.press=1;p.orders.tempo=1;p.orders.finish=1;if(w.up)p.men={...p.men,[w.up]:{...(p.men[w.up]||{}),push:1}}},shape:p=>p.shape===2?null:2,
    log:'공격 숫자 늘림',say:['상대가 공격 숫자를 늘렸습니다. 뺏으면 바로 역습입니다.','상대가 앞으로 다 나왔습니다. 뒷공간이 열렸습니다.'],fun:['저쪽은 이제 수비할 생각이 없어 보입니다.','저쪽 감독님 갑자기 진심인데요?','상대 감독님도 슬슬 급해지신 것 같습니다.']},
  // Going back to how the club always plays is a decision too.
  rest:{side:0,cost:0,set:()=>{},log:w=>({mode:'원래 전술로 복귀',press:'전방 압박 완화',cover:'수비 간격 원상 복귀',mark:'집중 마크 해제',build:'짧은 패스로 복귀'})[w.group],
    say:[w=>({mode:'상대가 평소 모습으로 돌아왔습니다. 우리도 하던 대로 가시죠.',press:'상대가 압박을 풀었습니다. 뒤에서 여유 있게 돌려도 됩니다.',cover:'상대가 몰아 놓았던 수비를 다시 폈습니다. 빈 곳을 새로 찾아야 합니다.',mark:'상대가 집중 마크를 풀었습니다. 우리 에이스를 다시 써 보시죠.',build:'상대가 다시 짧게 풀어 나옵니다. 앞에서 뺏을 기회입니다.'})[w.group]],fun:['상대 감독님이 슬그머니 작전을 거뒀습니다. 못 본 척해 드리죠.']}
}
const LANE_WORD={left:'왼쪽',right:'오른쪽'}

/* ---------- what he sees ---------- */
// Everything fades: what happened five minutes ago counts for less than the last attack.
function watcher(total){
  const q=.5**(8/(BENCH_RULES.memory*total)),slow=.5**(8/(BENCH_RULES.memory*2.6*total)),a={},men={};let was=null,last='',n=0,lastLane=1
  const add=(k,x=1)=>a[k]=(a[k]||0)+x,credit=(name,x)=>{if(name)men[name]=(men[name]||0)+x}
  return {
    see(sim,tick){
      const us=sim.stats[1],them=sim.stats[0],o=sim.owner,d=sim.all[0].d
      if(o&&o.s===0&&o.i>=0)last=o.name
      const now={shots:them.shots,on:them.saves===undefined?0:us.saves+them.goals,goals:them.goals,beaten:them.beaten,passes:them.passes,hits:them.hits,ours:us.shots,ourOn:them.saves+us.goals,steals:them.steals}
      if(was){
        const lane=['left','mid','right'][lastLane]
        if(now.shots>was.shots){add('shots');add('from_'+lane);credit(last,.45);add('worth')}
        if(now.on>was.on){add('on');credit(last,.75)}
        if(now.goals>was.goals){add('conceded');add('hurt_'+lane,2);const g=sim.result?.name||last;credit(g,1.6)}
        if(now.beaten>was.beaten){credit(o?.s===0?o.name:last,.55);add('beat_'+lane);add('hurt_'+lane,.35)}
        if(now.passes>was.passes)add('passes',now.passes-was.passes);if(now.hits>was.hits)add('hits',now.hits-was.hits)
        if(now.ours>was.ours)add('ours',now.ours-was.ours);if(now.ourOn>was.ourOn)add('ourOn',now.ourOn-was.ourOn)
        if(now.steals>was.steals&&sim.ball.x*d<-2)add('lost');if(now.steals>was.steals)add('losses')
      }
      was=now
      if(tick%8)return
      n++;for(const k in a)a[k]*=q;for(const k in men)men[k]*=slow
      add('t')
      const bx=sim.ball.x*d,bz=sim.ball.z*d;if(bx>2)lastLane=bz<-3?0:bz>3?2:1
      if(o&&!o.hands&&o.i>=0){
        const foes=sim.all.filter(p=>p.s!==o.s&&p.i>=0&&!p.off)
        if(o.s===0){add('has');if(bx<-3)add('back');if(bx>2){add('final');add(bz<-3?'left':bz>3?'right':'mid')}}
        else{const near=Math.min(...foes.map(p=>Math.hypot(p.x-o.x,p.z-o.z)));add('mine');add('line',foes.reduce((s,p)=>s+p.x*d,0)/foes.length);if(bx>1){add('home');if(near<2.6)add('bitten')}else add('up')}
      }
    },
    // The picture he has in his head, as shares and averages.
    view(sim){
      const r=(k,m,z=0)=>a[m]>1?(a[k]||0)/a[m]:z,list=Object.entries(men).sort((x,y)=>y[1]-x[1]),sum=list.reduce((s,x)=>s+x[1],0),foes=sim.all.filter(p=>p.s===0&&p.i>=0&&!p.off),hurt=k=>a['hurt_'+k]||0,all=hurt('left')+hurt('mid')+hurt('right')+.8
      return {seen:n*8/total,back:r('back','has'),passing:a.passes>4?a.hits/a.passes:.75,left:r('left','final',.33),mid:r('mid','final',.33),right:r('right','final',.33),flankHurt:Math.max(hurt('left'),hurt('right'))/all*Math.min(1,all/2),midHurt:hurt('mid')/all*Math.min(1,all/2),
        enough:(a.final||0)>(total/8)*BENCH_RULES.memory*.12,star:list[0]?.[0]||'',second:list[1]?.[0]||'',starShare:sum?list[0][1]/sum:0,starScore:list[0]?.[1]||0,squeezed:r('bitten','home'),lost:a.losses>.6?(a.lost||0)/a.losses:0,deep:-r('line','mine'),
        danger:((a.on||0)*1+(a.shots||0)*.5+(a.conceded||0)*2)/Math.max(1,a.t)*60,ours:((a.ourOn||0)+(a.ours||0)*.5)/Math.max(1,a.t)*60,
        // Hands on knees and slow legs can be seen from the other bench, a percentage cannot.
        tired:foes.length?foes.reduce((s,p)=>s+(p.info.energy<35?28:p.info.energy<50?44:p.info.energy<65?58:p.info.energy<80?72:88),0)/foes.length:88}
    }
  }
}

/* ---------- how he decides ---------- */
// base: how the club plays. mates(): his own five and their legs. drawOk: a draw is good enough for him. Returns a bench whose plan can be handed to the engine.
function newDugout({boss,base,total,mates,drawOk=true,random=Math.random,shapes=true}){
  const R=BENCH_RULES,mind=MINDS[boss.kind],eye=watcher(total),copy=p=>({...p,orders:{...p.orders},men:Object.fromEntries(Object.entries(p.men||{}).map(([k,v])=>[k,{...v}]))}),home=copy({men:{},...base})
  const on={},dropped={},used={},log=[];let plan=copy(home),shape=home.shape,moves=0,turns=0,quiet=R.observe,next=R.observe+random()*.05,swing=0,swungAt=0,gapWas=0,row=0,lastGoal=-1,watching=null,scoreAt=0
  const between=([a,b])=>a+(b-a)*random(),blur=()=>(random()+random()-1)*R.noise*(1-boss.read/100)*2
  function compose(){
    plan=copy(home);plan.shape=shape;for(const g of ['build','press','cover','mark','mode']){const m=on[g];if(m)ANSWERS[m.key].set(plan,m.w,{})}
    return plan
  }
  // The best man for the job among the five on the pitch: whoever defends best and still has legs.
  const marker=()=>[...mates()].filter(p=>p.pos!=='공격'&&p.energy>38&&p.card!==1).sort((a,b)=>(b.engine?.tackle||11)-(a.engine?.tackle||11)+(b.energy-a.energy)*.02)[0]?.name
  const runner=()=>[...mates()].filter(p=>p.pos==='수비').sort((a,b)=>b.energy-a.energy)[0]?.name
  function apply(key,w,p,x){
    const m=ANSWERS[key],group=key==='rest'?w.group:m.group,was=on[group];if(was)dropped[was.key]=p
    if(key==='rest'){delete on[group];if(group==='mode'&&shape!==home.shape){shape=home.shape;turns++}}else{
      // A goal down he forgets the careful things, a goal up the brave ones.
      if(m.group==='mode')for(const g in on)if(g!=='mode'&&ANSWERS[on[g].key].side===-m.side&&g!=='mark'&&g!=='cover'){dropped[on[g].key]=p;delete on[g]}
      on[m.group]={key,w,at:p}
      const s=shapes&&m.shape&&turns<R.shapes&&(p>=.6||x.gap<-1)&&random()<.45+.4*mind.brave*(m.side>0)+.2*(boss.flex/100)?m.shape({shape}):null;if(s!==null&&s!==undefined){shape=s;turns++;w.shape=s}else if(m.group==='mode'&&shape!==home.shape&&m.side!==0&&turns<R.shapes){shape=home.shape;turns++}
    }
    moves++;used[key]=(used[key]||0)+1;if(group==='mode'){swing=m.side;swungAt=p}
    quiet=p+between(R.cool);watching={key,group,at:p,danger:x.v.danger,ours:x.v.ours,gap:x.gap};compose()
    const text=v=>typeof v==='function'?v(w):v,move={key,at:p,w,side:m.side,shape:w.shape!==undefined,log:text(m.log),say:text(m.say[Math.floor(random()*m.say.length)]),fun:text(m.fun[Math.floor(random()*m.fun.length)])};log.push(move);return move
  }
  function think(sim,p){
    const [a,b]=sim.stats,gap=b.goals-a.goals,v=eye.view(sim),five=mates(),legs=five.reduce((s,q)=>s+q.energy,0)/Math.max(1,five.length),late=p>=R.late,x={p,gap,v,legs,drawOk,late}
    const heat=1-boss.calm/100,mode=on.mode?.key,list=[]
    // Did the last change help? He only gives up on it after a fair trial.
    let trust=0
    if(watching&&p-watching.at>=R.cool[0]&&on[watching.group]?.key===watching.key){const worse=(v.danger-watching.danger)*.5-(v.ours-watching.ours)*.35+(watching.gap-gap)*.35;trust=worse<-.1?.1:0;if(worse>.32&&watching.group!=='mode'&&random()<boss.flex/100){on[watching.group].bad=true}}
    if(p<quiet&&!(late&&gap<0&&mode!=='push')&&!(row>1&&heat>.5))return null
    if(moves>=R.most&&!(late&&gap<0&&mode!=='push'))return null
    for(const key in ANSWERS){
      const m=ANSWERS[key];if(key==='rest'||on[m.group]?.key===key&&key!=='flank'&&key!=='mark')continue
      if((used[key]||0)>=R.same||dropped[key]!==undefined&&p-dropped[key]<R.again&&!(late&&key==='push'))continue
      if(m.group!=='mode'&&!v.enough&&key!=='mark')continue
      const w={},plain=m.see(v,x);let seen=plain+blur()
      // A blurred eye misjudges the play, never the scoreboard: nobody throws men forward in front, or sits back behind.
      if((key==='push'||key==='hold')&&plain<=0)continue
      if(key==='flank'){w.lane=v.left>=v.right?'left':'right';if(random()<R.slip*(1-boss.read/100))w.lane=w.lane==='left'?'right':'left';if(on.cover?.key==='flank'&&on.cover.w.lane===w.lane)continue}
      if(key==='mark'){w.who=v.star;if(v.second&&random()<R.slip*(1-boss.read/100))w.who=v.second;w.by=marker();if(!w.who||!w.by||on.mark?.w.who===w.who)continue}
      if(key==='push')w.up=runner()
      if(seen<=.12)continue
      let score=seen*.8+mind.likes[key]*(m.group==='mode'?.8+heat*.4:1)-m.cost*(1-mind.brave)*(gap>0?1.2:gap<0?.7:1)
      // The clock: watching and fine-tuning first, the result later.
      if(p<.6)score-=m.group==='mode'?.1:0;else if(m.group==='mode')score+=.1;else if(late)score-=.2
      if(m.group==='mode'&&swing&&m.side===-swing&&p-swungAt<R.turn&&gap===scoreAt)continue
      if(gap>0&&m.side>0&&m.group!=='build')score-=.22*(.4+boss.calm/100);if(gap<0&&m.side<0&&m.group==='mode')score-=.5
      // A hot head answers a goal, not the match.
      if(row>1||p-lastGoal<.06)score+=heat*(key==='push'||key==='press'?.34:key==='pace'?.16:0)
      score+=(random()+random()-1)*.3*(1-boss.judge/100);list.push([score,key,w])
    }
    // The score has turned and the plan has not: back to normal, unless something better comes up.
    if(mode&&(mode==='hold'&&gap<=0&&!(gap===0&&drawOk&&late)||mode==='push'&&gap>=0&&!(gap===0&&!drawOk)))list.push([.78-.2*heat-mind.stay,'rest',{group:'mode'}])
    for(const g in on)if(on[g].bad)list.push([.5+.25*boss.flex/100,'rest',{group:g}])
    const stay=R.keep+mind.stay+(1-boss.flex/100)*.16+trust-(row>1?.1:0)-(late?.04:0)
    list.sort((a,b)=>b[0]-a[0]);const best=list[0]
    if(!best||best[0]<=stay)return null
    scoreAt=gap;return apply(best[1],best[2],p,x)
  }
  return {
    boss,log,get plan(){return plan},get mind(){return mind},get moves(){return moves},get turns(){return turns},get on(){return on},
    // Every tick of the match clock. Gives back a change when he makes one, otherwise nothing.
    tick(sim,k){
      eye.see(sim,k);const p=k/total,gap=sim.stats[1].goals-sim.stats[0].goals
      if(gap!==gapWas){row=gap<gapWas?Math.max(1,row+1):0;lastGoal=p;gapWas=gap;if(p>=R.observe)next=Math.min(next,p+.015+.03*(boss.calm/100))}
      // His marker has gone off, or the man he was marking has.
      if(k%40===0&&on.mark){const w=on.mark.w;if(!sim.all.some(q=>q.s===0&&q.name===w.who&&!q.off)){dropped.mark=p;delete on.mark;compose();return null}if(!mates().some(q=>q.name===w.by)){const by=marker();if(by){w.by=by;compose()}}}
      if(p<next||p<R.observe)return null
      next=p+between(R.every)*(1.25-.5*boss.judge/100);return think(sim,p)
    },
    // Substitutions: from what energy he changes a man, and how much fresher the other has to be.
    subs(p){const [low,more]=mind.subs,m=ANSWERS[on.mode?.key];return m?.subs?[low+8,more-6]:p>.6&&boss.judge>60?[low+4,more-4]:[low,more]},
    power:mind.power+.02*(boss.calm-50)/50
  }
}
// What is worth telling the next day: [what he did, whom or which side, by whom], one of each.
const benchNotes=d=>{const out={};for(const m of d.log)if(/^(mark|push|hold|flank)$/.test(m.key))out[m.key]=m.key==='mark'?['mark',m.w.who,m.w.by]:m.key==='flank'?['flank',m.w.lane]:[m.key];return Object.values(out)}
