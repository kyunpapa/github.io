/* Keep existing desktop actions reachable when the sidebar changes tabs.
   No simulation or user data is modified by this presentation adapter. */
;(()=>{
  const desktop=matchMedia('(min-width: 1000px) and (pointer: fine)');
  const root=document.documentElement,match=document.getElementById('match');
  function enabled(){return desktop.matches&&!match.hidden&&!root.matches('.full,.ceremony,.finale,.turned,.pkMode')}
  document.addEventListener('click',event=>{
    if(!enabled())return;
    const target=event.target.closest?.('#timeout,#dutyShout');
    if(target&&match.dataset.tab!=='plan')setTab('plan');
  },true);
  // Use existing rendered action states and original handlers. The two buttons
  // stay above the desktop tabs, even while viewing tactics or statistics.
  const actions=document.createElement('div');
  actions.id='pcQuickActions';actions.hidden=true;
  actions.setAttribute('role','group');actions.setAttribute('aria-label','빠른 지휘');
  actions.innerHTML='<button type="button" id="pcShout"><small>외침</small><b></b></button><button type="button" id="pcAdvice"><small></small><b></b></button>';
  match.insertBefore(actions,document.getElementById('tabs'));
  const shout=actions.querySelector('#pcShout'),advice=actions.querySelector('#pcAdvice');
  const source=document.getElementById('advice'),chip=document.getElementById('shoutChip'),hud=document.getElementById('hudShout');
  const put=(el,text)=>{if(el.textContent!==text)el.textContent=text};
  let tick=0;
  function sync(){
    tick=0;
    const on=enabled()&&!root.classList.contains('over');
    actions.hidden=!on;if(!on)return;
    const state=chip.textContent.trim()||'경기 전',ready=chip.classList.contains('ok');
    shout.disabled=hud.hidden||state==='AI 지휘';
    shout.classList.toggle('ready',ready&&!shout.disabled);
    put(shout.lastElementChild,ready?'한마디 하기':state);
    shout.setAttribute('aria-label','외침, '+(ready?'지금 가능':state));
    const pending=waiting.find(w=>w.s===desk),offer=!pending&&!source.hidden;
    advice.classList.toggle('recommended',offer);
    advice.classList.toggle('pending',!!pending);
    put(advice.firstElementChild,pending?'교체 대기':offer?'추천 교체':'선수 교체');
    const detail=source.querySelector('b');
    if(pending)put(advice.lastElementChild,pending.out.name+' → '+pending.inn.name);
    else if(offer&&detail){
      if(advice.lastElementChild.innerHTML!==detail.innerHTML)advice.lastElementChild.innerHTML=detail.innerHTML;
    }else put(advice.lastElementChild,'명단 보기');
    advice.setAttribute('aria-label',pending?'교체 대기, '+pending.out.name+' 대신 '+pending.inn.name:offer?source.getAttribute('aria-label')||'추천 교체':'선수 교체, 명단 보기');
  }
  function schedule(){if(!tick)tick=requestAnimationFrame(sync)}
  // Native game buttons are responsible for cooldowns, eligibility and the
  // existing substitution queue; these shortcuts do not change those rules.
  shout.onclick=()=>{if(enabled()&&!shout.disabled&&!document.getElementById('sheet').open)openShout()};
  advice.onclick=()=>{if(!enabled())return;if(!waiting.some(w=>w.s===desk)&&!source.hidden)source.click();else setTab('subs')};
  const watch=new MutationObserver(schedule);
  watch.observe(chip,{attributes:true,childList:true,characterData:true,subtree:true});
  watch.observe(source,{attributes:true,childList:true,subtree:true});
  watch.observe(document.getElementById('next'),{attributes:true,childList:true,characterData:true,subtree:true});
  watch.observe(hud,{attributes:true,childList:true,subtree:true});
  watch.observe(root,{attributes:true,attributeFilter:['class','data-view']});
  watch.observe(match,{attributes:true,attributeFilter:['hidden','data-tab']});
  desktop.addEventListener('change',schedule);
  sync();
  // Returning to a wider/narrower screen should use the ordinary game view
  // so the original desktop layout never retains a hidden tab from this preview.
  desktop.addEventListener('change',()=>{if(!match.hidden)setTab('game')});
})();
