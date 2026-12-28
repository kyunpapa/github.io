/* 경기 전 집합, the page: who is there and how they feel, what the coach thinks, what the manager may say, and then their faces. */
// Drawn for the match on the screen. A talk already given is shown again as it went; one that was skipped stays skipped.
let huddleLook='',huddlePlay=0
const HUDDLE_ICONS={2:'<path d="m6 11.500 6-6 6 6M6 18.500l6-6 6 6"/>',1:'<path d="m6 15 6-6 6 6"/>',0:'<path d="M6 12h12"/>','-1':'<path d="m6 9 6 6 6-6"/>','-2':'<path d="M7 7l10 10M17 7 7 17"/>'}
const huddleClass=t=>['rr','r','n','g','gg'][t+2],huddleMark=t=>'<i class="hMark '+huddleClass(t)+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+HUDDLE_ICONS[t]+'</svg></i>'
const HUDDLE_STAR='<svg class="hStar" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.200 2.700 5.600 6.100.850-4.450 4.300 1.080 6.100L12 17.150 6.570 20.050l1.080-6.100L3.200 9.650l6.100-.850z"/></svg>'
const huddlePlace=c=>{const g=groundOf(c).name;return (g==='망원유수지'?g+' 풋살장':g)+' · 킥오프 5분 전'}
const huddleCup=c=>onWorld(c)?roundText(roundNo(c)):c.po?(c.league?'승강':'승격')+' 플레이오프':c.cupDay?.pre?preName(c.cupDay.n):c.cupDay?CUP+' '+CUP_ROUNDS[c.cupDay.stage]:LEAGUES[c.league]+' '+(c.round+1)+'라운드'
// '의욕 충만 3명 · 평범 6명 · 긴장 2명', the fullest groups first and no more than fit on a line.
function huddleCount(men){const n={};men.forEach(q=>n[q.feel]=(n[q.feel]||0)+1);return Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>HUDDLE_MOODS[k]+' '+v+'명').join(' · ')}
const huddleTone=v=>v>=72?['좋음','good']:v>=52?['보통','']:['가라앉음','bad']
// Under the result: what was said beforehand, and by whom.
function huddleNoteOf(c){const h=huddleDone(c);return !h||h.skip?'':'<p class="hint hNote">'+(h.by==='coach'?'경기 전, '+coachName+'가 대신 한마디 했습니다. ':'경기 전 한마디. ')+(h.mute?'말없이 선수들을 바라봤습니다.':'"'+h.line+'"')+'</p>'}
// Opens after the line-ups. Says no when there is nothing to say: friendlies, a talk that was skipped, a match under way.
function huddleFirst(){
  if(!tie||k)return false;const h=huddleDone(tie.c);if(h?.skip)return false
  drawHuddle();const el=$('huddle');if(!el.open)el.showModal();el.scrollTop=0;return true
}
function huddleGo(){const el=$('huddle');clearTimeout(huddlePlay);if(el.open)el.close();if(tie&&!k&&view==='match'){introduced=true;run()}}
function drawHuddle(fresh=false){
  const c=tie.c,team=teams[0],x=huddleDay(c),men=huddleTeam(c,team,x),h=huddleDone(c),el=$('huddle'),adv=huddleAdvice(c,men,x),asides=huddleAsides(c,men,x),by=Object.fromEntries((h?.men||[]).map(m=>[m.n,m]))
  const now=vibeOf(c).morale,[word,cls]=huddleTone(h?h.after:now),n=men.length,cols=n>12?8:n>10?6:n>8?5:4
  const man=(p,q,i)=>{const m=by[p.name],t=m?.t;return '<button class="hMan'+(m?' '+huddleClass(t):'')+'" data-h="'+i+'" style="--d:'+i+'" aria-label="'+p.name+', '+(m?HUDDLE_FACES[t].name+'. '+m.w:HUDDLE_MOODS[q.feel])+'"><span class="hFace">'+photo(p.merc?p:member(p.name)||p)+(m?huddleMark(t):'')+'</span><b>'+p.name+'</b><small class="f-'+q.feel+'">'+(m?HUDDLE_FACES[t].short:q.merc&&q.feel==='plain'?'용병':HUDDLE_MOODS[q.feel].split(' ')[0])+'</small></button>'}
  const count=t=>h.men.filter(m=>Math.sign(m.t)===t).length,diff=h&&h.after-h.base
  el.className=(h?'told':'')+(fresh?' fresh':'')+(x.big?' big':'')
  el.innerHTML='<div class="hTop"><header><div><h2 id="huddleTitle" tabindex="-1">'+(h?'팀 대화 종료':'경기 전 집합')+'</h2><p>'+huddlePlace(c)+'</p></div>'+(h?'':'<button class="quiet" id="huddleSkip">건너뛰기</button>')+'</header>'
    +'<p class="hGame"><small>'+huddleCup(c)+'</small><span><img src="'+crestSrc('jalapeno')+'" alt="">할라피뇨<i>vs</i><img src="'+tie.src+'" alt="">'+tie.club.short+'</span></p>'
    +'<div class="hMen'+(cols>6?' many':'')+'" style="--n:'+cols+'">'+team.map((p,i)=>man(p,men[i],i)).join('')+'</div>'
    +'<p class="hAside" id="huddleAside">'+(h?asides[1]?.text||'선수를 누르면 표정을 자세히 볼 수 있습니다.':asides[0]?.text||'')+'</p>'
    +(h?'':'<div class="hMood"><span>선수단 분위기</span><b class="'+cls+'">'+word+'</b><small>'+huddleCount(men)+'</small></div>')+'</div>'
    +'<div class="hBottom">'+(h?
      '<p class="hSaid'+(h.mute?' mute':'')+'"><small>'+(h.by==='coach'?coachName:'감독')+', '+h.name+'</small>'+(h.mute?h.line:'"'+h.line+'"')+'</p>'
      +(h.say.length?'<ul class="hSay">'+h.say.map((s,i)=>{const p=team.find(q=>q.name===s.n);return p?'<li style="--d:'+i+'">'+photo(p.merc?p:member(p.name)||p)+'<p><b>'+s.n+'</b>'+s.x+'</p></li>':''}).join('')+'</ul>':'')
      +'<div class="hSum"><ul><li class="g"><span>긍정적인 반응</span><b>'+count(1)+'명</b></li><li class="n"><span>특별한 반응 없음</span><b>'+count(0)+'명</b></li><li class="r"><span>부정적인 반응</span><b>'+count(-1)+'명</b></li></ul><div><small>경기 전 사기</small><p><s>'+h.base+'</s><i class="ic to"></i><strong>'+h.after+'</strong><em class="'+(diff>0?'good':diff<0?'bad':'')+'">'+(diff>0?'+':'')+diff+'</em></p></div></div>'
      +'<p class="hEnd">'+h.end+'</p><button class="primary" id="huddleGo">경기 시작</button>'
      :'<div class="hCoach">'+photo(member(COACH))+'<p><b>'+coachName+'</b>"'+adv.line+'"</p></div><h3>선수들에게 한마디 해주세요.</h3><div class="hPick" role="group" aria-label="감독 한마디">'+huddleChoices(c,x).map(o=>'<button data-say="'+o.k+'"'+(o.star?' class="star"':'')+'><small>'+(o.star?HUDDLE_STAR:'')+o.name+'</small><span>'+(o.mute?o.line:'"'+o.line+'"')+'</span></button>').join('')+'</div>')+'</div>'
  huddleLook='';if(!h)$('huddleSkip').onclick=()=>{if(huddleDone(c))return;huddleSkip(c,team);saveCareer(c);huddleGo()};else $('huddleGo').onclick=huddleGo
}
$('huddle').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!tie)return
  if(b.dataset.say){
    // The first tap counts; whatever comes after it in the same breath finds the talk already given.
    if(huddleDone(tie.c))return;const c=tie.c;huddleSay(c,teams[0],b.dataset.say);huddleWear(c,teams[0]);saveCareer(c)
    const el=$('huddle'),fresh=!calm.matches;drawHuddle(fresh);el.scrollTop=0;$('huddleTitle').focus({preventScroll:true});clearTimeout(huddlePlay);huddlePlay=setTimeout(()=>el.classList.remove('fresh'),2600)
  }else if(b.dataset.h){
    const p=teams[0][+b.dataset.h],m=huddleDone(tie.c)?.men?.find(q=>q.n===p?.name);if(!p)return
    const q=m?null:huddleMan(tie.c,p,huddleDay(tie.c));huddleLook=p.name;document.querySelectorAll('#huddle .hMan').forEach(x=>x.classList.toggle('on',x===b));$('huddleAside').textContent=p.name+' 선수. '+(m?m.w:'지금 '+HUDDLE_MOODS[q.feel]+' 상태입니다.')
  }
})
// Closed by the back key: the match has not begun, and the talk is still to come.
$('huddle').addEventListener('cancel',()=>{clearTimeout(huddlePlay);introduced=false})
addEventListener('hashchange',()=>{const el=$('huddle');if(el.open&&!/^#?match/.test(location.hash.slice(1)))el.close()})
