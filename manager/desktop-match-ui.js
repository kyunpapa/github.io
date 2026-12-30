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
  // Returning to a wider/narrower screen should use the ordinary game view
  // so the original desktop layout never retains a hidden tab from this preview.
  desktop.addEventListener('change',()=>{if(!match.hidden)setTab('game')});
})();
