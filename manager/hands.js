/* 골키퍼. How good each club's keeper is, and how ours feels today. On the scale of the engine: 0 is the ordinary one, who keeps out a little over half of what comes at his goal;
   .5 is worth about eight in a hundred more, -.5 about five less. The average of a league stays below our own, and the best sides do not get the best keepers on top: a good one makes a single evening harder, not the season. */
const KEEPERS={
  mara:['국자철',.1],cream:['손미끌',-.5],pulppang:['팥새나',-.3],yubu:['문단속',.1],toast:['철판수',.5],
  jeonju:['놋그릇',.05],gumi:['방진복',.1],daegu:['문열어',-.1],gunsan:['국물샘',-.3],namdong:['퇴근문',.3],cheongju:['불판호',.35],jecheon:['우황청',.5],eunpyeong:['하산중',-.3],
  gyeonggi:['차고지',.15],nowon:['오답영',0],goyang:['발톱신',.5],gangwon:['흙더미',.2],hwaseong:['운석우',-.25],yongin:['안전문',.4],
  sporting:['오븐도르',.2],parmasan:['하드치즈마르',.3],barcelonamul:['참기름손',.1],bapjoeva:['밥뚜껑손',-.1],magnum:['녹는손지뉴',-.2],internet:['차단완료',.55],nagoya:['다막아와',.45]}
// Ours gets better with the company he keeps, and has his days like everybody else: the same arrow, a small step up or down.
const OUR_HANDS=[.15,.25,.32],HANDS_DAY=[-.35,-.2,0,.15,.3]
const keeperDay=c=>drawCondition(seeded(c.id+'gk'+c.season+'-'+c.round+dayTag(c)))
const ourHands=c=>(onWorld(c)?.4:OUR_HANDS[c.league]??.15)+HANDS_DAY[keeperDay(c)]
const handsOf=(c,vs)=>{const l=[ourHands(c),KEEPERS[vs]?.[1]??0];return s=>l[s]}
const keeperGrade=v=>v>=.4?3:v>=.15?2:v>-.2?1:0
const keeperWord=vs=>{const k=KEEPERS[vs];return k?k[0]+', '+['불안함','보통','좋음','아주 좋음'][keeperGrade(k[1])]:'보통'}
// Only worth a word when it changes what to do about it.
const keeperHint=vs=>{const k=KEEPERS[vs],g=k&&keeperGrade(k[1]);return g===3?'키퍼 '+josa(k[0],'은','는')+' 정말 잘 막습니다. 먼 슛은 거의 다 잡으니 가까이 가서 차야 합니다.':g===0?'키퍼 '+josa(k[0],'은','는')+' 빈틈이 있습니다. 조금 멀어도 보이면 차 볼 만합니다.':''}
const keeperLine=vs=>{const t=keeperHint(vs);return t?'<p class="hint">'+t+'</p>':''}
