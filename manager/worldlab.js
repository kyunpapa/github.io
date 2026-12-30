/* 관리자 시험: start a domestic league or go straight to any point of the world championship, with a career made up on the spot.
   Fetched only when the manager of the real club taps for it. Such a career carries c.lab, and saveCareer() never writes one down, so no real save can be touched. */
// A result on paper. Goals, assists and marks go to men who were there, so the books add up.
function labScore(c,us,them,r=Math.random){
  const men=squads(c)[0].filter(p=>member(p.name));men.forEach((p,i)=>{p.minutes=i<9?6400:0;p.energy=62;p.mark=0;p.helped=0});const on=men.slice(0,9),front=on.filter(p=>p.pos!=='수비'),goals=[]
  for(let i=0;i<us;i++){const p=pickOne(front,r),q=pickOne(on.filter(x=>x!==p),r);q.helped++;goals.push({side:0,name:p.name,at:String(2+Math.floor(r()*27)).padStart(2,'0')+':'+String(Math.floor(r()*60)).padStart(2,'0')})}
  const foe=rivalSquad(clubOf(rivalOf(c)));for(let i=0;i<them;i++)goals.push({side:1,name:pickOne(foe.slice(0,6),r).name,at:String(2+Math.floor(r()*27)).padStart(2,'0')+':'+String(Math.floor(r()*60)).padStart(2,'0')})
  goals.sort((a,b)=>a.at<b.at?-1:1);const m=on[Math.floor(r()*5)];return closeTie(c,{score:[us,them],goals,squad:squads(c)[0].map(p=>on.find(x=>x.name===p.name)||p),mom:{name:m.name,side:0,mark:'8.2'},length:9600,cards:[[1,0],[1,0]]})
}
function labStep(c,score){
  if(c.phase==='event')answerEvent(c,0);if(c.phase==='train')train(c,'match',1);if(c.phase==='ready')labScore(c,...score);if(c.phase==='result')moveOn(c)
}
function labSeason(c){let n=0;while(c.phase!=='end'&&n++<60)labStep(c,n%6===4?[2,2]:n%9===5?[1,3]:[3+n%3,1+n%2]);openRest(c)}
function labCareer(step){
  const c=newCareer('임시',cleanLook({who:1}));c.lab=true;c.id='lab'+c.id;c.meet=null;career=c
  labSeason(c);nextSeason(c);labSeason(c);if(c.league<2){nextSeason(c);if(c.league<2){c.league=2;openSeason(c)}labSeason(c)}
  if(c.verdict.kind!=='champion'){c.verdict={...c.verdict,kind:'champion',league:2,place:1};worldOf(c).owed={s:c.season}}
  // As strong as a side that wins the first division usually is.
  if((c.classed||0)<3)leap(c,3);c.know=[88,76,70,72];c.money=Math.max(c.money,180);c.staff={...c.staff,analyst:3}
  if(step==='letter'||step==='pick')return c
  openWorld(c);const upTo=n=>{let i=0;while(worldNow(c)&&c.world.cur.stage<n&&i++<9)labStep(c,[3,1])},ready2=()=>{if(c.phase==='event')answerEvent(c,0);if(c.phase==='train')train(c,'match',0)}
  if(step==='g1')return c
  if(step==='second'){let i=0;while(worldNow(c)&&i++<9)labStep(c,[3,1]);nextSeason(c);labSeason(c);if(c.verdict.kind!=='champion'){c.verdict={...c.verdict,kind:'champion',league:2,place:1};worldOf(c).owed={s:c.season}}return c}
  upTo({g3:2,semi:3}[step]??4);if(step==='g3'||step==='semi'||step==='final')return c
  ready2();if(step==='level')return c
  labScore(c,3,2);return c
}
// Start the actual league calendar at round one, without replaying previous seasons.
function labLeague(league){
  const c=ready({v:3,id:'lab'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),name:'임시',look:cleanLook({who:1}),league,season:league+1,at:Date.now(),lab:true,meet:null})
  career=c;drawPotentials(c);openSeason(c);leap(c,league);c.meet=null
  if(onPre(c))preSkip(c)
  return c
}
async function startLab(step){
  leaveTie();const league=({fk2:1,fk1:2})[step];if(!league)await loadWorld();const c=league?labLeague(league):labCareer(step);career=c;$('labTag')?.remove();document.body.insertAdjacentHTML('beforeend','<button class="labTag" id="labTag">시험 끝내기</button>');$('labTag').onclick=endLab
  if(step==='level'){beginTie(c);sim.stats.forEach(s=>s.goals=2);labJump();return}
  if(step==='pick')letter={id:c.id,step:'pick',pick:'go',open:true};location.hash={letter:'worldletter',pick:'worldletter',ending:'worldend'}[step]||'office';if(location.hash==='#office'&&view==='career')careerPage('office')
}
// To the last half minute of the second half, level.
function labJump(){k=Math.max(0,TOTAL-260);half=false;render()}
function endLab(){leaveTie();career=null;$('labTag')?.remove();location.hash='home'}
