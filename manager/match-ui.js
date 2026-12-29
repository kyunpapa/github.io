function statKind(label){
 if(['점유율','슈팅','기대 득점','1대1 찬스','패스 성공률'].includes(label))return 1
 if(['선방','캐칭','쳐내기'].includes(label))return 4
 if(/차단|태클|탈취|경고|반칙|퇴장/.test(label))return 3
 return 2
}
;(()=>{
 const nav=$('categories')
 ;['전체','요약','공격','수비','GK'].forEach((name,i)=>{
  const btn=document.createElement('button')
  btn.textContent=name
  btn.setAttribute('aria-pressed',i===0)
  btn.onclick=()=>{
   for(const option of nav.children)option.setAttribute('aria-pressed',option===btn)
   $('stats').dataset.filter=i
  }
  nav.append(btn)
 })
 const angle=$('angleMenu')
 angle.onclick=()=>openMore(true)
 const sync=()=>{angle.textContent=(document.querySelector('[data-cam][aria-pressed=true]')?.textContent||'중계')+' · 설정 ⌄'}
 const watch=new MutationObserver(sync)
 document.querySelectorAll('[data-cam]').forEach(b=>watch.observe(b,{attributes:true,attributeFilter:['aria-pressed']}))
 boot()
 sync()
 // Reflect the current venue while retaining the original action and listener.
 const venueButton=$('venueSwap')
 const syncVenue=()=>{const current=venue==='in'?'실내 코트':'야외 잔디';venueButton.dataset.current=current;venueButton.setAttribute('aria-label','구장 설정, 현재 '+current+'. '+venueButton.textContent.trim()+' 변경')}
 const venueWatch=new MutationObserver(syncVenue)
 venueWatch.observe(venueButton,{childList:true,characterData:true,subtree:true})
 syncVenue()
 // The first restart tap is a confirmation prompt, not a reason to dismiss the menu.
 $('reset').addEventListener('click',e=>{if(document.documentElement.classList.contains('pocket')&&$('reset').classList.contains('sure'))e.stopPropagation()})
})()
// Reuse the live controls, including their original listeners and disabled states.
;(()=>{
 const root=document.documentElement,match=$('match'),top=match.querySelector('.top')
 const transport=top.querySelector('.transport'),keys=match.querySelector('.keys'),more=$('moreKey')
 const strip=match.querySelector('.moreCard')

 const tactics=document.createElement('button')
 tactics.className='planLink'
 tactics.onclick=()=>setTab('plan',true)
 transport.append(tactics)
 function label(){
  const s=vs?.side??0
  const text=STYLES[styleOf(s)][0]+' ↗'
  if(tactics.textContent!==text)tactics.textContent=text
 }
 function arrange(){
  const mobile=phone.matches&&match.dataset.tab==='game'&&!root.classList.contains('full')&&!root.classList.contains('vsOn')
  if(mobile!==strip.contains(keys)){
   if(mobile){
    strip.querySelector('header').after(keys)
    more.hidden=true
    match.querySelector('.now').after(transport)
   }else{
    more.hidden=false
    $('turnKey').before(keys,more)
    top.append(transport)
   }
  }
  label()
 }
 const change=new MutationObserver(arrange)
 change.observe(root,{attributes:true,attributeFilter:['class']})
 change.observe(match,{attributes:true,attributeFilter:['data-tab']})
 change.observe($('tab0').querySelector('small'),{childList:true})
 phone.addEventListener('change',arrange)
 arrange()
})()
