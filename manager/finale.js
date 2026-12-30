/* After the whistle. The engine has stopped, so the players are walked from here: off to the benches at half-time;
   at full time a moment of joy or disappointment, handshakes on the halfway line, then off. The result comes up over the scene. */
let show=null,flowOf=[],finaleBack=null
const BENCH=6.2,FILE=.56
// Tiny state per player: where he is, where he is heading, how he feels about it.
function startShow(kind){
  const won=winnerNow()
  const men=sim.all.map((p,j)=>({x:p.x,z:p.z,vx:p.vx,vz:p.vz,heading:p.heading||0,s:j>5?1:0,n:j%6,r:Math.random(),mood:0,ax:0,az:0}))
  // The nearest man of the winning side to the middle of the pitch opens the scene.
  const mates=men.filter(m=>m.s===(won<0?0:won)&&m.n),star=mates.sort((p,q)=>Math.hypot(p.x,p.z-2)-Math.hypot(q.x,q.z-2))[0]
  men.forEach(m=>m.mood=won<0?0:m.s===won?1:-1)
  show={kind,t:0,men,won,star,meet:0,part:0,ball:{x:Math.max(-19,Math.min(19,sim.ball.x)),y:.11,z:Math.max(-9.6,Math.min(9.6,sim.ball.z))},over:false}
}
// Each side sits by the goal it defends, so the benches change over with the ends.
const benchOf=s=>(s?BENCH:-BENCH)*sim.ends
const benchSpot=m=>[benchOf(m.s)+(m.n-2.5)*.98,-10.45-(m.n%2)*.5]
// Where this player wants to be now, and how fast he goes there.
function showAim(m){
  if(show.trophy)return podiumAim(m)
  const S=show,walk=()=>{m.off??=Math.hypot(m.x-benchSpot(m)[0],m.z-benchSpot(m)[1]);return [...benchSpot(m),Math.min(3.3,Math.max(1.3,m.off/6.4))]}
  if(S.kind==='half')return S.t<.7+m.r*.9?null:walk()
  if(S.part&&S.t>S.part+m.r*.8)return walk()
  const way=m.s?1:-1,z=m.s?-FILE:FILE
  // Two files pass each other so that right hands meet.
  if(S.meet)return [-way*-1*7.4,z,1.5]
  if(S.t<1.9+m.r*.5)return null
  m.run??=Math.hypot(m.x+way*(1.1+m.n),m.z-z)
  return [-way*(1.1+m.n),z,Math.min(5.6,Math.max(1.3,m.run/2.5))]
}
function stepShow(dt){
  const S=show;S.t+=dt
  for(const m of crewOf(S)){
    const aim=showAim(m);let wx=0,wz=0;m.home=false
    if(aim){const dx=aim[0]-m.x,dz=aim[1]-m.z,l=Math.hypot(dx,dz),v=Math.min(aim[2],l*2.2);if(l>.12){wx=dx/l*v;wz=dz/l*v}m.left=l;m.home=l<.5&&(S.kind==='half'||!!S.part||!!S.trophy)}
    // Nobody walks through anybody, except shoulder to shoulder in the files.
    if(!S.meet||S.part)for(const o of crewOf(S))if(o!==m){const dx=m.x-o.x,dz=m.z-o.z,l=Math.hypot(dx,dz);if(l<.72&&l>.01){const k=(.72-l)*2.6;wx+=dx/l*k;wz+=dz/l*k}}
    const ex=wx-m.vx,ez=wz-m.vz,e=Math.hypot(ex,ez),g=Math.min(1,5.5*dt/(e||1));m.ax=ex*g/(dt||1)*.6;m.az=ez*g/(dt||1)*.6;m.vx+=ex*g;m.vz+=ez*g;m.x+=m.vx*dt;m.z+=m.vz*dt
    const v=Math.hypot(m.vx,m.vz),face=v>.35?Math.atan2(m.vx,m.vz):S.trophy&&!m.s?m===S.cap||S.lift&&S.t>S.lift+3?0:Math.atan2(-m.spot[0]*.8,2.2):m.home?(m.r-.5)*.9:S.meet&&!S.part?(m.s?1:-1)*Math.PI/2:m.heading,turn=Math.atan2(Math.sin(face-m.heading),Math.cos(face-m.heading));m.heading+=Math.max(-5*dt,Math.min(5*dt,turn))
  }
  if(S.trophy)stepPodium()
  else if(S.kind==='full'){
    if(!S.meet&&S.t>3&&(S.men.every(m=>m.left<.35)||S.t>6.2))S.meet=S.t
    if(S.meet&&!S.part&&S.t>S.meet+5.3)S.part=S.t
  }
  const was=S.over;S.over=S.kind==='half'?S.t>9.5||S.men.every(m=>m.home):!!S.part&&S.t>S.part+9;if(S.over!==was)scoreboard()
}
// What the arms and the head are doing. `soft` poses leave the legs to the walk.
const HIP=[.1,.8,0,0,-1.5]
function showPose(j){
  if(show.trophy){const m=j<12?show.men[j]:show.sub[j-12];return m?podiumPose(m,j):null}if(j>11)return null
  const S=show,m=S.men[j],t=S.t+m.r*3,w=(hz,o=0)=>Math.sin((t*hz+o)*Math.PI*2),slow=Math.hypot(m.vx,m.vz)<.5
  if(S.kind==='full'&&S.t<2+m.r*.5&&S.t>.25){
    if(m.mood>0)return m.r<.6?CHEER.pose(t):{soft:true,tx:-.12,hx:-.3,arm:{L:[-2.8,.3+.1*w(1.6),-.2],R:[-2.8,.3-.1*w(1.6),-.2]}}
    if(m.mood<0&&slow)return m.r<.4?{soft:true,tx:.12,hx:.42,arm:{L:[-.06,2.3,0,0,2.05],R:[-.06,2.3,0,0,2.05]}}:m.r<.75?{soft:true,tx:.72,hx:.1,arm:{L:[-1.02,.1,-.12],R:[-1.02,.1,-.12]}}:{soft:true,tx:.1,hx:.4,arm:{L:HIP,R:HIP}}
  }
  if(S.meet&&!S.part){
    // A hand goes out for each man of the other file as he comes by.
    const near=Math.min(...S.men.filter(o=>o.s!==m.s).map(o=>Math.abs(o.x-m.x))),k=Math.max(0,1-near/.62)
    return {soft:true,tx:.03,hx:m.mood<0?.2:.02,hy:-.3*k,arm:{L:[.05+.12*w(.9),.12,-.25],R:[-1.12*k,.12+.3*k,-.3-.25*k]}}
  }
  if(m.home){
    const q=(m.n+Math.floor(t/4.5))%4
    if(m.mood>0&&S.kind==='full'&&q<2)return {soft:true,hx:-.05,arm:{L:[-1.15,.05+.12*w(2.4),-.9,.55],R:[-1.15,.05+.12*w(2.4),-.9,.55]}}
    return q===0?{soft:true,tx:.05,hx:.1,arm:{L:HIP,R:HIP}}:q===1?{soft:true,hx:-.32,arm:{L:[.05,.12,-.2],R:[-1.75,.12,-1.75,.5]}}:q===2?{soft:true,tx:.7,hx:.05,arm:{L:[-1.02,.1,-.12],R:[-1.02,.1,-.12]}}:{soft:true,hy:.4*w(.2),arm:{L:[.02,.12,-.2],R:HIP}}
  }
  if(!slow||S.kind==='half'){
    if(S.part&&m.mood>0&&m.r<.55)return {soft:true,hx:-.1,arm:m.r<.3?{L:[.05+.2*w(.9),.14,-.3],R:[-2.7,.35+.22*w(1.3),-.25]}:{L:[-2.55,.16+.16*w(2.2),-.35],R:[-2.55,.16+.16*w(2.2),-.35]}}
    if(m.mood<=0||S.kind==='half')return m.r<.35?{soft:true,tx:.1,hx:.3,arm:{L:HIP,R:HIP}}:m.r<.6?{soft:true,tx:.13,hx:.38,arm:{L:[.08+.22*w(.9),.12,-.22],R:[.08-.22*w(.9),.12,-.22]}}:null
  }
  return null
}
// Where the camera stands. A new `cut` jumps, the same one glides.
function showCamera(wide){
  if(show.trophy)return podiumCamera(wide)
  const S=show,own=S.men.filter(m=>m.n),mid=s=>{const l=own.filter(m=>s===undefined||m.s===s);return {x:l.reduce((a,m)=>a+m.x,0)/l.length,z:l.reduce((a,m)=>a+m.z,0)/l.length}}
  if(S.kind==='half'){
    if(S.t<1.5)return null
    const c=mid(),end=S.t>5.5;return {cut:'off',at:[c.x*.3,end?4:4.4,end?wide?9.5:13:Math.max(3.6,c.z+9.5)],to:[c.x*.4,.7,end?-10:Math.min(-4,c.z-4)]}
  }
  if(S.t<2.1){const m=S.star;return {cut:'star',at:[m.x*.9,1.9,m.z+(wide?6.4:7.6)],to:[m.x,1.02,m.z]}}
  if(!S.part)return {cut:'hands',at:wide?[4.6-S.t*.12,2.7,8.4]:[10.6-S.t*.14,3.3,2.5],to:wide?[0,.9,0]:[.4,.75,0]}
  const side=S.won<0?0:S.won,c=mid(side),bx=benchOf(side)
  return {cut:'walk',at:[c.x*.75+bx*.1,2.7,Math.max(-2.2,c.z+(wide?6.6:8.4))],to:[c.x*.8+bx*.2,.85,Math.min(-8.5,c.z-1.5)]}
}
function showShot(dt){
  stepShow(dt)
  const S=show,wide=$('field').clientWidth>$('field').clientHeight*1.05,panel=!$('finale').hidden
  const all=sim.all.map((p,j)=>{const m=S.men[j];return {name:p.name,info:p.info,x:m.x,z:m.z,vx:m.vx,vz:m.vz,ax:m.ax,az:m.az,heading:m.heading,kick:0,dive:0,prep:0,power:0,foot:1,lean:0,sweep:0,move:'',out:p.i<0}})
  if(S.kind==='half'){const f=$('flash'),on=S.t<4.2;const text=(clock2.part===2?'연장 전반 종료 ':clock2.part?'후반 종료 ':'전반 종료 ')+sim.stats.map(s=>s.goals).join(' : ');if(on&&f.firstChild?.data!==text){f.textContent=text;f.className='';if(breath)f.insertAdjacentHTML('beforeend','<small>전원 체력 +'+breath.n+'</small>')}if(f.hidden===on)f.hidden=!on}
  const subs=S.sub?.map((m,n)=>({s:0,n,stage:'done',ghost:{name:m.p.name,info:m.p,no:m.p.no,x:m.x,z:m.z,vx:m.vx,vz:m.vz,ax:m.ax,az:m.az,heading:m.heading,kick:0,dive:0,prep:0,power:0,foot:1,lean:0,sweep:0,move:''}}))
  return {live:{all,subs,ball:S.ball,result:null,elapsed:sim.elapsed+S.t,owner:null,play:null,stats:sim.stats,show:{pose:showPose,prize:S.trophy?podiumState():null,cam:showCamera(wide),shift:panel?(wide?[.23,0]:[0,.29]):null}},before:null,alpha:1,started:true,scale:1}
}
// Skip straight to the benches.
function skipShow(){
  if(!show)return;const S=show
  if(S.kind==='full'){S.meet||=S.t;S.part||=S.t}
  S.men.forEach(m=>{[m.x,m.z]=benchSpot(m);m.vx=m.vz=0;m.heading=0;m.off=0});S.t+=10;S.over=true;scoreboard()
}

/* ---------- how the match went ---------- */
// One bar per minute: how far up the pitch the ball was, and the chances made.
function trackFlow(){
  const i=Math.floor((k-1)/TICKS),f=flowOf[i]??={n:0,x:0,a:0,b:0};f.n++;f.x+=sim.ball.x*sim.ends;f.a=sim.stats[0].xg;f.b=sim.stats[1].xg
}
const flowBars=()=>flowOf.map((f,i)=>{const p=flowOf[i-1]||{a:0,b:0};return Math.max(-1,Math.min(1,f.x/f.n/13+(f.a-p.a-f.b+p.b)*1.5))})
// The shape of the match in two or three sentences, from the goals and the numbers.
// Scores read aloud: 1 대 0으로, 2 대 1로.
const toScore=(x,y)=>x+' : '+y+([0,3,6].includes(y%10)?'으로':'로')
function matchStory(goals,stats,names,total,flow=[],mid=total/2){
  const [a,b]=stats,ga=a.goals,gb=b.goals,w=ga===gb?-1:ga>gb?0:1,l=1-w,list=goals.slice().sort((x,y)=>x.k-y.k),J=(s,x,y)=>josa(names[s],x,y),out=[]
  let lead=0,swaps=0,last=0,deep=[0,0];const path=list.map(g=>{lead+=g.side?-1:1;if(lead&&last&&Math.sign(lead)!==Math.sign(last))swaps++;if(lead)last=lead;deep[0]=Math.min(deep[0],lead);deep[1]=Math.min(deep[1],-lead);return lead})
  const half=mid,first=[0,1].map(s=>list.filter(g=>g.side===s&&g.k<=half).length),final=list[list.length-1],late=final&&final.k>total*.88,end=final&&/\+/.test(final.at)&&final.k>mid?'추가시간에':'종료 직전에',margin=Math.abs(ga-gb)
  if(!list.length)out.push('골은 없었습니다. 양쪽 골문이 끝까지 열리지 않았습니다.')
  else if(w<0)out.push(late?josa(final.name,'이','가')+' '+(end==='추가시간에'?end:'막판에')+' 동점골을 넣어 '+toScore(ga,gb)+' 끝났습니다.':Math.max(-deep[0],-deep[1])>=2?names[deep[0]<deep[1]?0:1]+' 쪽이 '+Math.max(-deep[0],-deep[1])+'골 차를 따라잡아 비겼습니다.':swaps?'앞서거니 뒤서거니 하다가 승부를 못 냈습니다.':'주고받은 끝에 승부를 가리지 못했습니다.')
  else if(deep[w]<=-1)out.push(J(w,'이','가')+' '+(-deep[w])+'골 뒤지다가 뒤집었습니다.'+(late&&margin===1?' 결승골은 '+end+' 나왔습니다.':''))
  else if(margin>=4)out.push(J(w,'이','가')+' '+margin+'골 차로 크게 이겼습니다.')
  else if(late&&margin===1&&final.side===w)out.push(josa(final.name,'이','가')+' '+end+' 결승골을 넣었습니다.')
  else if(margin===1)out.push(J(w,'이','가')+' 한 골 차를 끝까지 지켰습니다.')
  else out.push(J(w,'이','가')+' 한 번도 뒤지지 않고 이겼습니다.')
  const share=a.pos/(a.pos+b.pos||1),ball=share>.545?0:share<.455?1:-1,made=a.xg-b.xg>.7?0:b.xg-a.xg>.7?1:-1
  if(ball>=0&&made===1-ball)out.push('공은 '+J(ball,'이','가')+' 더 오래 가졌지만, 좋은 기회는 '+J(made,'이','가')+' 더 만들었습니다.')
  else if(made>=0&&w===1-made)out.push('기회는 '+J(made,'이','가')+' 더 많았는데 마무리에서 갈렸습니다.')
  else if(ball>=0&&made===ball)out.push(J(ball,'이','가')+' 공도 기회도 더 많이 가져갔습니다.')
  else if(first[0]+first[1]&&list.length-first[0]-first[1]&&Math.sign(first[0]-first[1])!==Math.sign(ga-first[0]-gb+first[1]))out.push('전반은 '+first.join(' : ')+', 후반은 '+toScore(ga-first[0],gb-first[1])+' 흐름이 완전히 달랐습니다.')
  else out.push('점유율과 기회 모두 팽팽했습니다.')
  const tally=byScorer(goals,0).concat(byScorer(goals,1)).sort((x,y)=>y[1].length-x[1].length)[0],keeper=a.saves>=b.saves?0:1
  if(tally&&tally[1].length>=3)out.push(josa(tally[0],'이','가')+' 혼자 '+tally[1].length+'골을 넣었습니다.')
  else if(stats[keeper].saves>=8)out.push(names[keeper]+' 골키퍼가 '+stats[keeper].saves+'번을 막았습니다.')
  else if(goals.some(g=>g.off))out.push('골대를 맞고 들어간 골이 있었습니다. 골대도 한 골 도왔습니다.')
  else if(goals.some(g=>g.empty))out.push('빈 골대에 들어간 골도 있었습니다.')
  return out
}
const LASTWORDS={
  up:['이겼다. 오늘 고기는 내가 굽는다.','봤지? 뛰면 된다.','잘했다. 다음 주도 전원 나온다. 이유는 안 받는다.'],
  down:['졌다. 핑계 없다. 다음 주에 갚는다.','분하면 됐다. 안 분하면 그게 진 거다.','끝까지 뛴 사람만 고개 들어라. 다 들었네. 됐다.'],
  even:['비겼다. 찜찜하다. 다음엔 확실하게 끝낸다.','한 골 차이였다. 하체가 답이다.']}
function flowChart(){
  const plus=n=>clock2.mins[n]?' <small>추가 '+clock2.mins[n]+'분</small>':'',bars=flowBars(),n=Math.max(1,Math.round(TOTAL/TICKS)),W=320,H=92,mid=46,step=W/n
  const rects=bars.map((v,i)=>{const h=Math.max(1.5,Math.abs(v)*30);return '<rect class="s'+(v>=0?0:1)+'" x="'+(i*step+step*.16).toFixed(1)+'" y="'+(v>=0?mid-h:mid).toFixed(1)+'" width="'+(step*.68).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="1.5"/>'}).join('')
  const dots=goals.map(g=>'<circle class="s'+g.side+'" cx="'+Math.min(W-5,Math.max(5,g.k/TOTAL*W)).toFixed(1)+'" cy="'+(g.side?H-7:7)+'" r="5"/>').join('')
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="분마다 어느 팀이 밀어붙였는지 보여주는 그래프. 위가 '+TEAM[0]+', 아래가 '+TEAM[1]+'"><line x1="0" x2="'+W+'" y1="'+mid+'" y2="'+mid+'"/><line class="half" x1="'+HALF/TOTAL*W+'" x2="'+HALF/TOTAL*W+'" y1="0" y2="'+H+'"/>'+rects+dots+'</svg><div class="axis"><span>전반'+plus(0)+'</span><span>후반'+plus(1)+'</span>'+(clock2.x0!==undefined?'<span>연장</span>':'')+'</div>'
}
// Who went into the referee's book.
function bookings(){const l=teams.flatMap((t,s)=>t.filter(p=>p.card).map(p=>'<li><i class="cardMark '+(p.card===2?'r':'y')+'"></i>'+p.name+'<small>'+SHORT[s]+'</small></li>'));return l.length?'<ul class="booked" aria-label="경고와 퇴장">'+l.join('')+'</ul>':''}
function openFinale(){
  const [a,b]=sim.stats,w=a.goals===b.goals?-1:a.goals>b.goals?0:1,m=manOfMatch(teams,sim.stats),pens=tie?.c.last?.pens,share=a.pos/(a.pos+b.pos||1),crest=[tie?crestSrc('jalapeno'):'green.svg',tie?tie.src:'red.svg'],face=m&&manNamed(m.p.name)
  const team=s=>'<div class="s'+s+(w===s?' won':'')+'"><img src="'+crest[s]+'" alt=""><b>'+TEAM[s]+'</b></div>',lists=[0,1].map(s=>byScorer(goals,s))
  const row=(name,x,y,f=v=>v)=>{const t=x+y||1;return '<div class="duel"><b>'+f(x)+'</b><span>'+name+'</span><b>'+f(y)+'</b><i style="--w:'+(x/t*100).toFixed(1)+'%"></i></div>'}
  $('finale').innerHTML='<div class="sheet" role="document"><div class="roll"><p class="kind">'+(tie&&onWorld(tie.c)?roundText(roundNo(tie.c))+(clock2.x0!==undefined&&!pens?', 연장 끝에':''):'경기 종료')+'</p><h2 id="finaleTitle">'+(show?.trophy?'우승!':w<0?pens?'승부차기 '+(pens[0]>pens[1]?'승리':'패배'):'무승부':tie?(w?'패배':'승리'):TEAM[w]+' 승리')+'</h2>'
    +'<div class="final">'+team(0)+'<output>'+a.goals+' : '+b.goals+(pens?'<small>승부차기 '+pens.join(' : ')+'</small>':'')+'</output>'+team(1)+'</div>'
    +(goals.length?'<div class="nets">'+lists.map(l=>'<ul>'+l.map(([n,at])=>'<li>'+n+' <small>'+at.join(', ')+'</small></li>').join('')+'</ul>').join('')+'</div>':'')
    +'<div class="story">'+(tie?'<small>'+staffName('analyst')+'의 총평</small>':'')+matchStory(goals,sim.stats,TEAM,TOTAL,[],HALF).map(t=>'<p>'+t+'</p>').join('')+'</div>'
    +'<h3>경기 흐름</h3><div class="flow"><div class="key"><span class="s0">'+TEAM[0]+'</span><span class="s1">'+TEAM[1]+'</span><span class="goalKey">골</span></div>'+flowChart()+'</div>'
    +'<h3>주요 기록</h3>'+row('점유율',share,1-share,pct)+row('슈팅',a.shots,b.shots)+row('기대 득점',a.xg,b.xg,v=>v.toFixed(1))+row('선방',a.saves,b.saves)+row('공 탈취',a.steals,b.steals)+row('반칙',a.fouls,b.fouls)+bookings()
    +(m?'<div class="best">'+(face&&(!tie||m.s===0)?photo(face):'<i class="shirt">'+(m.p.no??'')+'</i>')+'<div><small>경기 최우수 선수</small><b>'+m.p.name+'</b></div><strong>'+matchMark(m.p).toFixed(1)+'<small>평점</small></strong></div>':'')
    +'<p class="coachSays"><b>'+coachName+'</b> "'+pickOne(LASTWORDS[!tie||w<0&&!pens?'even':(pens?pens[0]<pens[1]:w)?'down':'up'])+'"</p></div>'
    +'<div class="acts"><button class="primary" data-fin="next">'+(tie?'정산 보기':vs?'다시 붙기':'다시 경기하기')+'</button><button data-fin="card">결과 이미지</button><button data-fin="close">경기 화면</button></div></div>'
  if(!tie){$('finale').querySelector('.coachSays').remove();bibLast=null;$('finale').querySelector('.final').insertAdjacentHTML('afterend',wagerLine())}
  // The scene needs the 3D pitch, even for someone who watched in 2D.
  if(flat&&stage){finaleBack='flat';setCamera(0)}
  $('finale').hidden=false;document.documentElement.classList.add('finale');finaleSide();toY(0)
}
// Beside the pitch when the screen is wide or lying on its side, below it otherwise.
const finaleSide=()=>$('finale').classList.toggle('side',turned||innerWidth>innerHeight*1.05)
addEventListener('resize',finaleSide)
function closeFinale(){
  if($('finale').hidden)return
  $('finale').hidden=true;$('finale').innerHTML='';document.documentElement.classList.remove('finale');if(finaleBack){setCamera(finaleBack);finaleBack=null}
}
// Called by the match clock when a half ends.
function endOfHalf(){
  startShow(half?'half':'full')
  if(half)return
  const prize=tie?trophyOf(tie.c):'';if(prize){if(flat&&stage){finaleBack='flat';setCamera(0)}beginPodium(prize)}
  const [a,b]=winnerNow()===1?[0,1]:[1,0],people=typeof soundPlace==='function'?soundPlace().people:0
  setTimeout(()=>{if(!prize&&show?.kind==='full'&&typeof audible==='function'&&audible())court.cheer(people,tie&&b>a?.35:1)},2600)
  setTimeout(()=>{if(show?.kind==='full'&&k===TOTAL&&view==='match'&&!show.trophy&&!document.querySelector('dialog[open]'))openFinale()},1900)
}
$('finale').onclick=e=>{
  const act=e.target.closest('[data-fin]')?.dataset.fin;if(!act)return
  if(act==='card')return openCard();if(act==='bibs')return openBibGame()
  closeFinale();if(act==='next')toggle();else{render();setFull(sideways.matches||turned)}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('finale').hidden&&!document.querySelector('dialog[open]')){closeFinale();render()}})
addEventListener('hashchange',closeFinale)
