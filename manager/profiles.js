let selected=0
const temporaryPhotos=new Map()
function inspectPlayer(i){location.hash='player/'+i}
$('profiles').onclick=()=>inspectPlayer(selected)
function route(){
 const m=location.hash.match(/^#player\/(\d+)$/)
 if(!m||!P[+m[1]]){view(location.hash=='#squad');return}
 pause()
 selected=+m[1]
 const x=P[selected],{n,g,a,w,d,l,f,p,t,r,ca,pos,role}=x
 for(let id of ['game','roster'])$(id).hidden=true
 for(let id of ['match','scout'])$(id).className=''
 $('profiles').className='hot';$('profile').hidden=false
 const nr=v=>n?v:'—', avg=v=>nr((v/n).toFixed(3)),title=(label,rows,highlight=false)=>'<article><h2>'+label+'</h2>'+rows.map(([label,v])=>'<div class="metric '+(highlight&&v>=15?'top':'')+'"><span>'+label+'</span><b>'+v+'</b></div>').join('')+'</article>'
 const score=(...v)=>nr(Math.round(v.reduce((a,b)=>a+b,0)/v.length))
 const text=!n?'출전 기록이 없어 능력치를 평가하지 않았습니다.':(g>a?'득점 비중이 높습니다. 슈팅 기회를 우선 배분하세요.':a>g?'도움 비중이 높습니다. 마무리를 맡을 동료와 함께 기용하세요.':'득점과 도움을 고르게 기록했습니다. 전방 연계에 활용하세요.')+(n<15?' 15경기 미만으로 잠정 평가입니다.':'')
 $('profile').innerHTML=`<nav><button onclick="location.hash='squad'">← 선수단</button><button onclick="inspectPlayer(${(selected+28)%29})">‹ 이전</button><select aria-label="선수 선택" onchange="inspectPlayer(+this.value)">${P.map(y=>'<option value="'+y.id+'" '+(y===x?'selected':'')+'>'+y.name+'</option>').join('')}</select><button onclick="inspectPlayer(${(selected+1)%29})">다음 ›</button></nav>
 <section class=hero>${photoMarkup(selected)}<div><img class="clubBadge" src="white.svg" alt="클럽 엠블럼"><br><small class=sub>JALAPEÑO FC　/　${pos}</small><h1>${x.name}</h1><div class=stars>${nr(stars(ca))}　${role}</div></div><div><small class=sub>OVERALL · CA</small><div class=ov>${nr(ca)}<small> / 200</small></div><b>${n?'팀 내 '+x.rank+'위':'평가 보류'}</b></div></section>
 <div class=controls style="margin-top:10px"><button onclick="$('upload').click()">사진 변경</button><input hidden id=upload type=file accept="image/png,image/jpeg,image/webp" onchange="changePhoto(this.files[0],selected)"><button onclick="resetPhoto()">기본 사진 복원</button><small>변경한 사진은 이 브라우저에만 저장됩니다.</small></div><div class=panel><article><h2>주 포지션 · ${pos}</h2><svg viewBox="0 0 240 150" class=mini><rect width="240" height="150" fill="#12433e"/><path d="M8 8H232V142H8Z M120 8V142 M8 40H40V110H8 M232 40H200V110H232" stroke="#86aba0" fill="none"/><circle cx="120" cy="75" r="24" stroke="#86aba0" fill="none"/>${['수비','미드','공격'].map((v,i)=>'<circle cx="'+(58+i*62)+'" cy="75" r="10" fill="'+(v==pos?'#bcfa67':'#102932')+'"/>').join('')}</svg><strong>${role}</strong><p>${text}</p>${n?"<small>개인기 성향 · 게임용 추정</small><p>"+skillStyle(x)+"</p>":""}</article>
 ${title('기록 기반 능력치 · 20',[['득점력',nr(f)],['도움력',nr(p)],['공격 기여',nr(t)],['출전 경기 전적',nr(r)]],true)}
 ${title('역할 적합도 · 추정 / 20',[['마무리',score(f,f,t)],['기회 창출',score(p,p,t)],['연계 공격',score(p,t)],['득점 지원',score(f,t)],['수비 전담','자료 없음']],true)}
 ${title('통산 기록',[['출전',n],['득점',g],['도움',a],['공격 포인트',g+a],['경기당 골',avg(g)],['경기당 도움',avg(a)],['경기당 공격P',avg(g+a)]])}</div>
 <section><div class=row><h2>출전 경기 성적</h2><b>${w}승　${d}무　${l}패　·　승률 ${nr(pct(w/n))}</b></div><div style="display:flex;height:9px;margin:12px 0">${[w,d,l].map((v,i)=>'<div style="background:'+['#bdfa75','#8697b3','#fa8468'][i]+';width:'+100*v/(n||1)+'%"></div>').join('')}</div><small>캡처 기준 · 역할 적합도는 득점력 또는 도움력과 공격 기여를 2대1 또는 1대1로 조합한 참고값입니다. 수비력과 신체 능력은 기록에 없습니다.</small></section>`
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
route()
function photoMarkup(i){
 let x=[130,360,582,802,1028][i%5],y=[145,370,597,817,1033,1250][Math.floor(i/5)],custom
 try{custom=localStorage.getItem('jfc-photo-'+P[i].name)}catch{}
 if(temporaryPhotos.has(i))custom=temporaryPhotos.get(i)
 return '<div><div id="face" style="width:126px;height:126px;border-radius:12px;background:#12252a url('+(custom||'faces.png')+') '+(custom?'center/cover':(100*(x-98)/(1145-196))+'% '+(100*(y-98)/(1374-196))+'% / 584.18% auto')+'"></div><small>'+(custom?(temporaryPhotos.has(i)?'임시 사진 · 탭 종료 시 삭제':'내 기기 사진'):'AI 가상 사진')+'</small></div>'
}
async function changePhoto(file,id){
 if(!file)return
 try{
 const image=await createImageBitmap(file),s=Math.min(image.width,image.height),canvas=document.createElement('canvas')
 canvas.width=canvas.height=320
 canvas.getContext('2d').drawImage(image,(image.width-s)/2,(image.height-s)/2,s,s,0,0,320,320)
 image.close()
 const photo=canvas.toDataURL('image/jpeg',.86)
 try{localStorage.setItem('jfc-photo-'+P[id].name,photo);temporaryPhotos.delete(id)}catch{temporaryPhotos.set(id,photo)}
 if(selected===id)route()
 }catch{alert('사진을 저장할 수 없습니다. 이미지 형식과 브라우저 저장 공간을 확인하세요.')}
}
function resetPhoto(){try{localStorage.removeItem('jfc-photo-'+P[selected].name);temporaryPhotos.delete(selected)}catch{temporaryPhotos.set(selected,null)}route()}
