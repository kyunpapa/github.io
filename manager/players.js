// 할라피뇨FC 기록 사이트의 공개 풋살 기록 (2026-10-25 ~ 12-20, 56경기).
// 새 시즌에는 이 표만 바꾸면 능력치가 다시 계산됩니다.
// 순서는 faces.png의 사진 순서와 같습니다.
const RECORD_DATE='2026.12.20'
const COLUMNS='name pos no days n g a w d l mom ga scoring footL footR rg ra rn'.split(' ')
const RECORDS=[
['김선엽','공격',9,7,42,23,5,14,13,15,1,47,5,0,0,15,3,26],
['이도원','공격',2,6,33,9,7,12,9,12,0,34,4,2,3,4,3,17],
['김승환','수비',3,7,40,7,11,13,11,16,0,47,5,null,null,3,7,17],
['유무완','공격',45,2,8,3,2,4,0,4,0,8,1,null,null,3,2,8],
['나호상','공격',7,3,14,4,1,10,1,3,1,10,2,null,null,4,0,8],
['김지움','공격',20,2,15,1,5,7,5,3,1,13,2,null,null,1,3,9],
['최두헌','미드',27,5,23,9,0,8,5,10,1,24,2,null,null,5,0,17],
['류상우','수비',18,2,13,5,0,6,2,5,0,11,2,1,5,0,0,0],
['이동현','미드',13,5,24,4,3,13,6,5,0,20,3,1,5,1,1,8],
['남원석','미드',99,7,40,9,5,13,12,15,0,46,5,3,5,4,1,17],
['김민하','공격',90,4,15,3,3,4,5,6,0,20,2,null,null,3,2,9],
['함동지','수비',21,7,43,8,4,16,15,12,1,45,5,0,1,4,2,26],
['최정주','미드',92,2,17,1,3,8,4,5,0,20,2,0,5,1,3,17],
['박용근','수비',4,6,40,5,4,15,12,13,0,44,4,null,null,3,2,17],
['임동균','공격',19,8,49,9,2,14,16,19,0,58,4,0,5,6,2,26],
['이건희','미드',26,5,33,1,6,9,10,14,0,40,4,null,null,1,5,26],
['이준희','미드',17,4,30,0,5,11,7,12,0,34,3,null,null,0,3,17],
['서세원','수비',22,7,40,3,5,11,12,17,0,49,4,1,0,1,2,17],
['이장우','공격',24,7,49,6,4,14,15,20,0,57,5,0,5,3,1,26],
['유승헌','수비',15,5,33,2,3,11,10,12,0,38,3,0,1,2,2,17],
['강민우','수비',8,5,21,1,2,8,3,10,0,23,2,null,null,0,0,8],
['이성주','공격',10,2,10,0,1,2,5,3,0,12,1,1,5,0,0,0],
['김경환','미드',23,5,25,2,1,8,9,8,0,26,2,null,null,0,0,9],
['김민주','공격',16,7,41,0,3,13,16,12,0,45,2,null,null,0,2,18],
['김탄','수비',69,0,0,0,0,0,0,0,0,0,0,null,null,0,0,0],
['박건해','공격',11,2,0,0,0,0,0,0,0,0,0,null,null,0,0,0],
['승현욱','공격',14,0,0,0,0,0,0,0,0,0,0,null,null,0,0,0],
['이지행','수비',5,1,0,0,0,0,0,0,0,0,0,null,null,0,0,0],
['정우재','공격',88,0,0,0,0,0,0,0,0,0,0,null,null,0,0,0]]
// 이전 버전에서 잘못 옮겨 적힌 이름. 저장해 둔 사진을 이어받는 데 씁니다.
const OLD_NAMES={김지움:'김지웅',승현욱:'송현욱',유승헌:'유승현',최두헌:'최두현'}

// 신체 능력은 팀 기록에 없습니다. 아는 값을 1~20으로 적으면 경기와 선수 페이지에 바로 반영됩니다.
// 비워 두면 팀 평균인 11로 계산하고 화면에는 8–14로 표시합니다.
// 예: '임동균':{spd:13,acc:14,agi:12,str:10}  (주력, 순간 속도, 민첩성, 몸싸움)
const PHYSICAL={
}

// [키, 이름, 묶음, 근거]
const ATTRIBUTES=[
['fin','골 결정력','기술','경기당 골'],['lng','중거리 슛','기술','경기당 골, 포지션'],['pas','패스','기술','경기당 도움'],['tch','퍼스트 터치','기술','골과 도움'],['dri','드리블','기술','골과 도움, 포지션'],['tck','태클','기술','출전 경기 실점, 포지션'],['mar','마크','기술','출전 경기 실점, 포지션'],
['mov','오프 더 볼','정신','경기당 골, 득점에 관여한 날'],['vis','시야','정신','경기당 도움, 전적'],['pst','위치 선정','정신','출전 경기 실점, 전적'],['dec','판단력','정신','전적, 공격포인트'],['twk','팀워크','정신','도움, 전적, 출석'],['con','꾸준함','정신','공격포인트를 올린 날의 비율'],['imp','승부처','정신','MOM, 공격포인트'],
['sta','지구력','신체','소화한 경기 수'],['spd','주력','신체',''],['acc','순간 속도','신체',''],['agi','민첩성','신체',''],['str','몸싸움','신체','']]
const NAME_OF=Object.fromEntries(ATTRIBUTES.map(a=>[a[0],a[1]]))
const WEIGHTS={
공격:{fin:24,mov:16,dri:12,tch:12,pas:8,vis:6,dec:8,con:6,lng:4,imp:4},
미드:{pas:14,vis:11,tch:11,fin:16,mov:12,dri:6,dec:10,twk:7,tck:5,pst:4,con:4},
수비:{mar:20,tck:17,pst:17,pas:12,dec:10,twk:8,tch:6,vis:5,fin:5}}
// 역할마다 필요한 능력치. 앞에 있을수록 비중이 큽니다.
const ROLES={
공격:{'포처':'fin fin mov','타깃 피보':'tch mov fin pas','섀도 스트라이커':'mov dri fin lng','처진 공격수':'pas vis tch','압박형 공격수':'twk sta dec'},
미드:{'인사이드 알라':'dri fin lng','플레이메이커':'pas vis tch','침투형 알라':'mov fin sta','박스 투 박스':'sta twk dec','볼 위닝 미드필더':'tck pst twk'},
수비:{'픽소':'mar pst dec','볼 플레잉 픽소':'pas vis pst','공격형 윙백':'fin mov dri','커버형 수비수':'pst sta mar'}}

const PLAYERS=(()=>{
 const rows=RECORDS.map((r,id)=>({id,...Object.fromEntries(COLUMNS.map((k,i)=>[k,r[i]]))}))
 const active=rows.filter(p=>p.n),sum=f=>active.reduce((a,p)=>a+f(p),0),games=sum(p=>p.n)
 // 출전이 적은 선수는 팀 평균 쪽으로 당겨 한두 경기의 운을 줄입니다.
 const rate=(f,k)=>{const mean=sum(f)/games;return p=>(f(p)+k*mean)/(p.n+k)}
 const measures={
  G:p=>Math.sqrt(rate(q=>q.g,12)(p)),A:p=>Math.sqrt(rate(q=>q.a,12)(p)),P:p=>Math.sqrt(rate(q=>q.g+q.a,12)(p)),
  W:rate(q=>q.w+.5*q.d,12),D:p=>-rate(q=>q.ga,14)(p),N:p=>p.n,
  S:p=>(p.scoring+2*sum(q=>q.scoring)/sum(q=>q.days))/(p.days+2),T:p=>p.days}
 const z={}
 for(const k in measures){
  const v=active.map(measures[k]),m=v.reduce((a,b)=>a+b)/v.length,sd=Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)
  z[k]=p=>Math.max(-2.6,Math.min(2.6,(measures[k](p)-m)/sd))
 }
 const clamp=v=>Math.max(1,Math.min(20,v)),by=(p,a,m,d)=>({공격:a,미드:m,수비:d})[p.pos]
 for(const p of rows){
  p.jersey=p.no;p.tier=!p.n?null:p.n>=30?0:p.n>=15?1:2
  if(!p.n){Object.assign(p,{raw:null,at:null,f:0,p:0,ca:0,role:'스카우팅 전',roles:[],form:0,energy:100});continue}
  const [G,A,P,W,D,N,S,T]=[...'GAPWDNST'].map(k=>z[k](p))
  const raw={
   fin:11+3.2*G,lng:11+1.9*G+by(p,.2,.8,-.4),pas:11+3*A,tch:11+1.6*G+1.6*A,dri:11+1.8*G+A+by(p,.8,.2,-.6),
   tck:11+1.7*D+by(p,-2.2,.4,2.6),mar:11+2*D+by(p,-2.4,0,2.4),
   mov:11+2.2*G+.8*S+by(p,1.2,0,-1),vis:11+2.5*A+.6*W,pst:11+1.9*D+.6*W+by(p,-1.2,0,1.6),dec:11+1.4*W+1.4*P,
   twk:11+1.3*A+1.3*W+.8*T,con:11+2.8*S,imp:10.5+P+3*p.mom,sta:11+2.7*N}
  p.raw=raw;p.at=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,Math.round(clamp(v))]))
  p.roles=Object.entries(ROLES[p.pos]).map(([name,keys])=>{const ks=keys.split(' ');let a=0,b=0;ks.forEach((k,i)=>{const v=ks.length-i;a+=v*clamp(raw[k]);b+=v});return {name,score:a/b,keys:[...new Set(ks)]}}).sort((a,b)=>b.score-a.score)
  const w=WEIGHTS[p.pos],total=Object.values(w).reduce((a,b)=>a+b)
  const base=10*Object.entries(w).reduce((a,[k,v])=>a+v*clamp(raw[k]),0)/total
  // 가장 잘 맞는 역할의 점수를 30% 섞어 한 가지가 뛰어난 선수도 평가받게 합니다.
  p.ca=Math.round(Math.max(40,Math.min(195,108+(base*.7+p.roles[0].score*3-112)*1.3)))
  p.role=p.roles[0].name
  p.f=p.at.fin;p.p=Math.round(.6*p.at.pas+.4*p.at.vis)
  // 신체 능력 값이 있으면 능력치에 합칩니다.
  for(const k of ['spd','acc','agi','str']){const v=PHYSICAL[p.name]?.[k];if(v>=1&&v<=20)p.at[k]=Math.round(v)}
  p.engine={speed:p.at.spd??11,accel:p.at.acc??11,agility:p.at.agi??11,strength:p.at.str??11,touch:p.at.tch,tackle:(p.at.tck+p.at.mar)/2,dribble:p.at.dri,long:p.at.lng,vision:p.at.vis,movement:p.at.mov,stamina:p.at.sta}
  // 최근 네 경기일의 공격포인트를 시즌 평균과 비교
  p.form=p.rn<5?null:(p.rg+p.ra+4*(p.g+p.a)/p.n)/(p.rn+4)-(p.g+p.a)/p.n
  p.energy=100
 }
 const ranked=active.slice().sort((a,b)=>b.ca-a.ca)
 for(const p of rows)p.rank=p.n?1+ranked.filter(q=>q.ca>p.ca).length:null
 return rows
})()
// 표본이 적으면 풋볼매니저처럼 범위로 보여줍니다.
function shown(p,key){
 if(!p.n)return {text:'–',value:null}
 if(!(key in p.at))return {text:'8–14',value:11,masked:true}
 const v=p.at[key],r=['spd','acc','agi','str'].includes(key)?0:p.tier
 return r?{text:Math.max(1,v-r)+'–'+Math.min(20,v+r),value:v,range:r}:{text:String(v),value:v}
}
