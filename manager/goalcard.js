/* A goal, told once and cleanly: the figure on the scoreboard rolls over to the next one, and a card opens on the pitch
   from the left with the crest, the scorer and the new score. No confetti, no shaking. */
let goalTimer=0,scoreWas=null
const digit=(v,old=null)=>'<span class="dig'+(old===null?'':' roll')+'"'+(old===null?'':' data-old="'+old+'"')+'><b>'+v+'</b></span>'
// The two figures. Only a goal makes one roll; a new match or a replay just sets them. The text of the element stays '1 : 0' throughout.
function drawScore(a,b){
  const now=[a,b],was=scoreWas;if(was&&was[0]===a&&was[1]===b)return
  scoreWas=now;const s=was&&k>0&&!calm.matches?[0,1].find(i=>now[i]===was[i]+1&&now[1-i]===was[1-i]):undefined
  for(const id of ['score','hudScore']){const el=$(id);el.innerHTML=digit(a,s===0?a-1:null)+' : '+digit(b,s===1?b-1:null);el.dataset.by=s??''}
}
function closeGoal(now=false){
  const el=$('goalCard');clearTimeout(goalTimer);if(!el||el.hidden)return
  if(now||calm.matches){el.hidden=true;return}
  el.classList.add('shut');goalTimer=setTimeout(()=>{el.hidden=true},260)
}
function goalCard(g,side){
  let el=$('goalCard');if(!el){el=document.createElement('div');el.id='goalCard';el.setAttribute('role','status')}
  if(el.parentNode!==$('field'))$('field').append(el)
  const now=sim.stats.map(s=>s.goals),mine=goals.filter(x=>x.name===g.name&&x.side===side).length,src=side?tie?tie.src:'red.svg':tie?crestSrc('jalapeno'):'green.svg'
  el.className='s'+side;el.innerHTML='<img src="'+src+'" alt=""><p><small>'+SHORT[side]+(g.off?g.off==='bar'?', 크로스바 맞고 골, ':', 골대 맞고 골, ':' 골, ')+g.at+'</small><b>'+g.name+(mine>1?'<em>오늘 '+mine+'골</em>':'')+'</b></p><strong>'+digit(now[0],side?null:now[0]-1)+' : '+digit(now[1],side?now[1]-1:null)+'</strong>'
  el.hidden=true;void el.offsetWidth;el.hidden=false
  clearTimeout(goalTimer);goalTimer=setTimeout(closeGoal,speed>2?1700:3200)
}
