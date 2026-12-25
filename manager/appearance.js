// Fictional visual presets only. No measurements are inferred from match records.
const appearance=(()=>{
  const builds=[1,.92,1.11,.96,1.06,.9,1.02,1.14,.95,1.08,.97,1.04]
  const cuts=['가르마','크루컷','곱슬머리','올백','묶은 머리','앞머리','스포츠컷','웨이브']
  const shoes=[0xff6925,0xf9faf6,0x9cff53,0x30cfea,0x202131,0xfacc31,0xf24984,0x5372ff]
  const colors=[0x221b19,0x14151c,0x613b27,0x242024,0x352927,0x9c6434,0x40332b,0x17191e]
  const skin=[0xeab38a,0xd39770,0xf1bf98,0xe1a47b]
  const looks=new Map(),storage='jfc-size-'
  function build(name,id,size){
    const cut=id%8,group=Math.floor(id/8)
    const h=size.height?size.height/180:[1.03,.96,1,.94,1.06,.98,1.01][id%7]
    const width=size.weight?Math.max(.8,Math.min(1.28,Math.sqrt(size.weight/(74*h)))):builds[id%12]
    return {name,size,h,width,cut,style:cuts[cut],skin:skin[(id+group)%4],hair:colors[(id+3*group)%8],
      boot:shoes[(3*id+group)%8],face:[1,.93,1.08,.97,1.04][id%5],sleeve:(id+group)%3===1,
      band:id%5===2,tape:id%3===0,beard:id%7===3}
  }
  function read(name,id){
    const size={}
    try{
      const o=JSON.parse(localStorage.getItem(storage+name))
      if(o?.height>=120&&o.height<=230)size.height=+o.height
      if(o?.weight>=30&&o.weight<=200)size.weight=+o.weight
    }catch{}
    looks.set(name,build(name,id,size))
  }
  P.forEach(p=>read(p.name,p.id))
  read('그린 GK',29);read('레드 GK',30)
  const get=name=>looks.get(name)||looks.get('그린 GK')
  function editor(p){
    const form=$('figureForm'),height=form.elements.heightCm,weight=form.elements.weightKg
    const canvas=$('figurePreview'),note=$('figureNote')
    const initial=get(p.name)
    height.value=initial.size.height||'';weight.value=initial.size.weight||''
    const side=teams[1].includes(p)?1:0
    function preview(){
      const size={}
      if(height.value&&height.validity.valid)size.height=height.valueAsNumber
      if(weight.value&&weight.validity.valid)size.weight=weight.valueAsNumber
      const look=build(p.name,p.id,size)
      if(stage)stage.portrait(canvas,look,side,p.no)
      else canvas.hidden=true
      return look
    }
    function change(){note.textContent='미리보기 · 저장하면 경기에 적용됩니다.';preview()}
    height.onchange=weight.onchange=change
    form.onsubmit=e=>{
      e.preventDefault()
      const look=preview()
      looks.set(p.name,look)
      try{
        localStorage.setItem(storage+p.name,JSON.stringify(look.size))
        note.textContent='이 기기에 저장했습니다. 빈칸은 기본 외형을 사용합니다.'
      }catch{note.textContent='저장 공간이 없어 이번 접속에만 적용됩니다.'}
    }
    $('figureReset').onclick=()=>{height.value=weight.value='';change()}
    preview()
  }
  return {get,editor}
})()
