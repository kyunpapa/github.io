// Orders travel with the player, including through substitutions and prediction copies.
const individual=(()=>{
  const fields=[
    ['shoot','슈팅','신중하게','자주 슛','골문에서 7m 이상 떨어졌을 때 슛을 시도할 빈도'],
    ['pass','패스','짧게','전진 우선','동료를 고를 때 가까운 거리와 전진 거리 중 우선할 기준'],
    ['carry','드리블','적게','자주','공을 직접 몰고 수비를 돌파할 빈도'],
    ['run','침투','자리 유지','적극 침투','공격 시 전진 위치와 패스 후 침투 빈도'],
    ['press','압박','지연 수비','적극 압박','상대에게 접근할 시점과 첫 압박에 나설 우선순위']
  ]
  const dialog=$('orders'),list=$('orderPlayer'),key='jfc-orders-1'
  const count=p=>fields.filter(([k])=>p.orders[k]).length
  let player,resume=false,persistent=true
  let saved={}
  try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
  for(const p of P){
    p.orders={}
    for(const [k] of fields){
      const v=saved[p.name]?.[k]
      if(v===1||v===-1)p.orders[k]=v
    }
  }
  for(const [k,label,low,high,help] of fields){
    const row=document.createElement('section')
    row.innerHTML='<b>'+label+'</b><div class="seg" role="group" aria-label="'+label+'">'+
      [low,'팀 전술',high].map((name,i)=>'<button data-order="'+k+'" data-choice="'+(i-1)+'">'+name+'</button>').join('')+
      '</div><small>'+help+'</small>'
    $('orderRows').append(row)
  }
  function update(){
    const n=teams[desk].filter(p=>count(p)).length
    $('openOrders').querySelector('span').textContent=(n?n+'명 설정':'선수 선택')+'  ›'
    $('openOrders').disabled=k===TOTAL||replay!==null
  }
  function draw(){
    for(const b of $('orderRows').querySelectorAll('button')){
      b.setAttribute('aria-pressed',(player.orders[b.dataset.order]||0)===+b.dataset.choice)
    }
    for(const [i,p] of teams[desk].entries()){
      const n=count(p)
      list.options[i].textContent=(i<5?'선발':'후보')+' · '+p.name+' · '+p.pos+(n?'　지침 '+n+'개':'')
    }
    $('clearOrders').disabled=!count(player)
    $('orderInfo').textContent=persistent?'선수별로 이 기기에 자동 저장됩니다. AI 지휘 중에도 적용됩니다.':'기기에 저장할 수 없어 이번 접속 중에만 적용됩니다.'
  }
  function open(p){
    if(k===TOTAL||replay!==null)return
    resume=running
    if(resume)pause()
    player=p||teams[desk][0]
    $('ordersTitle').textContent=TEAM[desk]+' · 개인 지침'
    list.replaceChildren(...teams[desk].map(()=>new Option()))
    list.selectedIndex=teams[desk].indexOf(player)
    draw();dialog.showModal();dialog.querySelector('.orderBody').scrollTop=0
  }
  function save(){
    cancelPreview()
    try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(P.filter(count).map(p=>[p.name,p.orders]))));persistent=true}
    catch{persistent=false}
    draw();update()
  }
  $('openOrders').onclick=()=>open()
  list.onchange=()=>{player=teams[desk][list.selectedIndex];draw()}
  $('orderRows').onclick=e=>{
    const b=e.target.closest('[data-order]')
    if(!b)return
    const name=b.dataset.order,v=+b.dataset.choice
    if(v)player.orders[name]=v
    else delete player.orders[name]
    save()
  }
  $('clearOrders').onclick=()=>{player.orders={};save()}
  dialog.onclose=()=>{
    if(resume&&view==='match'&&!document.hidden)run()
    resume=false
  }
  return {open,update}
})()
