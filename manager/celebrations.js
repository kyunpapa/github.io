// Twenty goal celebrations. Each pose returns joint targets for time t (seconds).
// arm: [forward/up x, outward z, elbow bend, inward y, elbow swing z], leg: [hip x, outward z, knee]
const CELEBRATIONS=(()=>{
 const wave=(t,hz,o=0)=>Math.sin((t*hz+o)*Math.PI*2),clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const ease=v=>{v=clip(v);return v*v*(3-2*v)},hop=(t,hz)=>Math.abs(Math.sin(t*hz*Math.PI))
 const both=(...a)=>({L:a,R:a}),stand=both(-.04,.09,.08),wide=both(-.05,.3,.1)
 const up=both(-2.75,.3,-.25)
 return [
 {name:'무릎 슬라이딩',move:'slide',speed:6.4,brake:2.3,pose:t=>({y:-.455,tx:-.32,hx:-.2,arm:both(-.45+.12*wave(t,1.6),1.3,-.35),leg:both(-.12,.16,1.62)})},
 {name:'비행기',move:'fly',join:true,pose:t=>({roll:.26*wave(t,.42),tx:.22,hx:-.15,arm:both(0,1.5,-.05)})},
 {name:'점프 턴',move:'stand',pose:t=>{const u=clip((t-.28)/.62),air=u>0&&u<1;return {y:t<.28?-.16*ease(t/.28):air?2.5*u*(1-u):-.045,yaw:u*Math.PI*2,tx:u<1?.05:-.16,hx:u<1?0:-.18,arm:air?both(-2.6,.4,-.3):t<.28?both(.7,.2,-.4):both(.42,.52,-.08),leg:air?both(-.25,.1,.5):t<.28?both(-.55,.12,1.05):both(-.05,.34,.08)}}},
 {name:'팔짱 끼기',move:'stand',pose:t=>({y:-.02,tx:-.09,hx:-.08+.1*Math.max(0,wave(t,.7)),hy:.35*wave(t,.28),arm:{L:[-.62,.04,-1.62,.98],R:[-.5,.04,-1.72,.98]},leg:wide})},
 {name:'머리 위 하트',move:'stand',join:true,pose:t=>({roll:.09*wave(t,.6),hz:.12*wave(t,.6),arm:both(-.06,2.68,0,0,1.42),leg:stand})},
 {name:'활쏘기',move:'stand',pose:t=>{const c=t%1.75,pull=ease((c-.15)/.75),shot=c>1.1?ease((c-1.1)/.08):0;return {y:-.05,tz:-.06,hy:.95,arm:{L:[-.08,1.56,0],R:[-.12,1.45-.1*pull,0,0,2.1+.75*pull-.95*shot]},leg:{L:[-.12,.42,.32],R:[.05,.26,.06]}}}},
 {name:'어퍼컷',move:'stand',pose:t=>{const c=t%1.15,u=ease((c-.3)/.24),d=c>.8?1-ease((c-.8)/.3):1,p=u*d;return {y:-.12*(1-p)+.3*Math.sin(Math.PI*clip((c-.34)/.42)),ty:.45-1*p,tx:.16-.24*p,arm:{L:[-.5,.2,-1.7,.3],R:[.45-3.1*p,.18,-1.65+1.2*p,.1]},leg:{L:[-.35+.2*p,.14,.55-.4*p],R:[.12-.6*p,.14,.45+.5*p]}}}},
 {name:'백플립',move:'stand',pose:t=>{const u=clip((t-.35)/.78),air=u>0&&u<1;return {y:t<.35?-.2*ease(t/.35):air?4.1*u*(1-u):0,pitch:-Math.PI*2*ease(u*.5+.5*u),tx:air?.35:0,arm:air?both(-1.1,.2,-.9):t<.35?both(.8,.15,-.2):both(-2.8+.12*wave(t,2),.35,-.15),leg:air?both(-1.55,.08,1.75):t<.35?both(-.62,.12,1.2):stand}}},
 {name:'로봇 춤',move:'stand',join:true,pose:t=>{const q=Math.floor(t*2.6)%4,s=clip((t*2.6%1)*4),f=(a,b)=>a+(b-a)*s,A=[[-1.5,0],[-1.5,-1.5],[0,-1.5],[0,0]],p=A[(q+3)%4],n=A[q];return {ty:f([.4,.4,-.4,-.4][(q+3)%4],[.4,.4,-.4,-.4][q]),hy:f([-.5,.5,.5,-.5][(q+3)%4],[-.5,.5,.5,-.5][q]),arm:{L:[f(p[0],n[0])*.6,.35,f(p[0],n[0])-.1],R:[f(p[1],n[1])*.6,.35,f(p[1],n[1])-.1]},leg:stand}}},
 {name:'아기 어르기',move:'stand',join:true,pose:t=>({roll:.05*wave(t,.75),tz:.13*wave(t,.75),hx:.3,hz:.08*wave(t,.75),arm:both(-.72,.12,-1.36,.5),leg:both(-.05,.13,.1+.06*wave(t,.75))})},
 {name:'쉿',move:'stand',pose:t=>({tx:.08,hy:.4*wave(t,.3),arm:{L:[.1,.8,0,0,-1.5],R:[-1.02,.02,-2.08,.62]},leg:{L:[-.2,.16,.2],R:[.05,.12,.05]}})},
 {name:'귀 기울이기',move:'stand',pose:t=>({tz:-.2-.05*wave(t,.6),ty:-.25,hy:-.4,hz:-.18,arm:{L:[-.2,1.02,0,0,2.42],R:[.1,.78,0,0,-1.45]},leg:wide})},
 {name:'경례',move:'stand',join:true,pose:t=>{const u=ease(t/.25)*(1-ease((t-2.9)/.3));return {tx:-.06,arm:{L:[0,.07,-.04],R:[-.42*u,.08+1.12*u,-.04,0,2.72*u]},leg:both(0,.03,.02)}}},
 {name:'하늘 가리키기',move:'stand',pose:t=>({tx:-.13,hx:-.42,arm:both(-2.98+.08*wave(t,1.1),.17,-.04),leg:stand})},
 {name:'문워크',move:'moonwalk',pose:t=>{const s=wave(t,.85);return {tx:.12,hx:.22,arm:{L:[.1,.16,-.45],R:[-.45,1.15,0,0,2.32]},leg:{L:[-.38*s,.04,.1+.75*Math.max(0,s)],R:[.38*s,.04,.1+.75*Math.max(0,-s)]}}}},
 {name:'앞구르기',move:'roll',pose:t=>{const u=clip((t-.25)/.85),r=u>0&&u<1,after=ease((t-1.12)/.3);return {y:u<=0?-.42*ease(t/.25):r?-.47:-.42*(1-after),pitch:Math.PI*2*u,tx:r||t<.25?.75:.75*(1-after),hx:r?.5:0,arm:r||t<.25?both(-1.5,.12,-1.1):both(-2.8*after,.42,-.2),leg:r||t<.25?both(-1.75,.1,2.05):both(-1.2*(1-after)-.04,.12+.2*after,1.6*(1-after)+.06)}}},
 {name:'다이빙 슬라이딩',move:'slide',speed:6,brake:2,pose:t=>{const u=ease(t/.3);return {y:-.755*u,pitch:1.5*u,tx:-.12*u,hx:-.75*u,arm:both(-2.85*u,.3,-.1),leg:both(.06,.12,.14+.1*wave(t,1.2))}}},
 {name:'꿀잠',move:'stand',pose:t=>({roll:.06,tz:.12+.03*wave(t,.35),hz:.5,hx:.1,arm:{L:[-.95,.05,-2.02,.52],R:[-.92,.02,-2.0,.92]},leg:{L:[-.04,.08,.04],R:[-.1,.1,.26]}})},
 {name:'말춤',move:'stand',join:true,pose:t=>{const b=hop(t,2.1),s=wave(t,1.05);return {y:-.13+.1*b,tx:.06,hx:.05*b,arm:{L:[-.85+.14*b,.12,-.95,.45],R:[-.35+.35*Math.cos(t*13),2.35+.3*Math.sin(t*13),0,0,.55]},leg:{L:[-.48-.32*Math.max(0,s),.3,.72+.4*Math.max(0,s)],R:[-.48-.32*Math.max(0,-s),.3,.72+.4*Math.max(0,-s)]}}}},
 {name:'매운맛 부채질',move:'stand',join:true,pose:t=>{const s=wave(t,1.7);return {y:.03*hop(t,3.4),tx:-.1,hx:-.26,hy:.18*wave(t,.8),arm:{L:[-.82,.16,-1.85+.34*wave(t,4.2),.36],R:[-.82,.16,-1.85-.34*wave(t,4.2),.36]},leg:{L:[-.42*Math.max(0,s),.1,.85*Math.max(0,s)+.05],R:[-.42*Math.max(0,-s),.1,.85*Math.max(0,-s)+.05]}}}}
 ].map((c,id)=>({id,...c}))
})()
// Team-mates who are not joining in just jump with their arms up.
const CHEER={pose:t=>({y:.17*Math.abs(Math.sin(t*7.2)),hx:-.15,arm:{L:[-2.6+.2*Math.sin(t*14),.42,-.35],R:[-2.6-.2*Math.sin(t*14),.42,-.35]},leg:{L:[-.08,.1,.2],R:[-.08,.1,.2]}})}
