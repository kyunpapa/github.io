// The goal celebrations. Each pose returns joint targets for time t (seconds). Choices are kept by number, so new ones go at the end.
// row: the team lines up beside the scorer and dances in time; a pose then also gets how many places along the line he stands.
// arm: [forward/up x, outward z, elbow bend, inward y, elbow swing z], leg: [hip x, outward z, knee]
const CELEBRATIONS=(()=>{
 const wave=(t,hz,o=0)=>Math.sin((t*hz+o)*Math.PI*2),clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const ease=v=>{v=clip(v);return v*v*(3-2*v)},hop=(t,hz)=>Math.abs(Math.sin(t*hz*Math.PI))
 const both=(...a)=>({L:a,R:a}),stand=both(-.04,.09,.08),wide=both(-.05,.3,.1)
 const up=both(-2.75,.3,-.25),mix=(a,b,u)=>a+(b-a)*u
 // How far the hips come down when both legs are bent like this and the feet stay on the floor.
 const low=(a,z,k)=>(.427*Math.cos(a)+.423*Math.cos(a+k))*Math.cos(z)-.848
 // The same on the way down to the knees, where the knee takes over from the foot.
 const kneel=(a,k)=>.427*Math.cos(a)+Math.max(.423*Math.cos(a+k)+.085,.07)-.93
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
 {name:'매운맛 부채질',move:'stand',join:true,pose:t=>{const s=wave(t,1.7);return {y:.03*hop(t,3.4),tx:-.1,hx:-.26,hy:.18*wave(t,.8),arm:{L:[-.82,.16,-1.85+.34*wave(t,4.2),.36],R:[-.82,.16,-1.85-.34*wave(t,4.2),.36]},leg:{L:[-.42*Math.max(0,s),.1,.85*Math.max(0,s)+.05],R:[-.42*Math.max(0,-s),.1,.85*Math.max(0,-s)+.05]}}}},
 // Side by side, shoulders rolling, both arms pumped low and then high.
 {name:'빅맨',move:'stand',join:true,row:true,often:3,pose:t=>{const c=(t/2.3)%1,u=ease((c-.46)/.09)*(1-ease((c-.93)/.07)),p=wave(t,2.6),b=.5+.5*wave(t,2.6,.25),k=.62+.22*b;return {y:low(-k*.55,.34,k),roll:.05*wave(t,1.3),tz:.2*wave(t,1.3),tx:mix(.36,-.06,u),hx:mix(-.22,-.12,u),arm:{L:[mix(-.5,-2.35,u)+.3*p,mix(.34,.42,u),mix(-.5,-.85,u)],R:[mix(-.5,-2.35,u)+.3*p,mix(.34,.42,u),mix(-.5,-.85,u)]},leg:both(-k*.55,.34,k)}}},
 // Bent at the waist, feet together, stamping, the folded arms thrown open on every other beat.
 {name:'관제탑',move:'stand',join:true,row:true,often:3,pose:t=>{const h=hop(t,2.7),n=Math.floor(t*2.7),s=ease((t*2.7%1)/.45),u=n%2?s:1-s,k=.34*(1-h)+.12;return {y:low(-k*.5,.02,k)+.15*h,tx:.62-.1*h,hx:-.5,hy:.12*wave(t,.68),arm:{L:[mix(-.95,-1.15,u),mix(.12,1.05,u),mix(-1.72,-.12,u),mix(.95,0,u)],R:[mix(-.8,-1.15,u),mix(.12,1.05,u),mix(-1.8,-.12,u),mix(.95,0,u)]},leg:both(-k*.5,.015,k)}}},
 // The wave runs along the line and back.
 {name:'파도타기',move:'stand',join:true,row:true,pose:(t,n=0)=>{const c=((t*.62-n*.13+4)%1),u=Math.sin(Math.PI*clip(c/.5)),k=.75*(1-u)+.04;return {y:low(-k*.55,.14,k)+.1*u*u,tx:.3*(1-u),hx:-.2*u,arm:both(mix(-.25,-2.85,u),.16+.2*u,mix(-.7,-.1,u)),leg:both(-k*.55,.14,k)}}},
 // Hands up for a photo, a different side each time.
 {name:'찰칵',move:'stand',pose:t=>{const n=Math.floor(t/1.5),s=n%2?-1:1,c=t%1.5,click=Math.sin(Math.PI*clip((c-.55)/.18));return {y:-.012,ty:.5*s,hy:-.28*s,hz:.2*s,tz:.08*s,hx:.06+.12*click,arm:both(-1.02+.06*click,.02,-1.62,.3),leg:wide}}},
 {name:'호다닥',move:'fly',pose:t=>({tx:.2,hx:-.2,roll:.1*wave(t,.5),arm:{L:[.75*Math.sin(t*19),1.4+.42*Math.cos(t*19),-.12],R:[.75*Math.sin(t*19),1.4+.42*Math.cos(t*19),-.12]}})},
 {name:'댑',move:'stand',join:true,pose:t=>{const n=Math.floor(t/1.15),s=n%2?-1:1,u=ease((t%1.15)/.2),hit=[-1.62,.1,-2.02,.62],out=[-.55,1.95,-.05],set=(from,to)=>from.map((v,i)=>mix(v,to[i]??0,u)),L=s>0?set([...hit],[...out,0]):set([...out,0],hit),R=s>0?set([...out,0],hit):set([...hit],[...out,0]);return {y:low(-.18,.24,.36),ty:-.2*s*u,tz:-.26*s*u,hx:.52*u,hy:-.5*s*u,arm:{L,R},leg:both(-.18,.24,.36)}}},
 // Stands like a plank, then goes over like one.
 {name:'각목',move:'stand',pose:t=>{const u=clip((t-1)/.72),p=1.5*u*u*u*(1+.0*u),bump=.07*Math.abs(Math.sin(clip((t-1.72)/.34)*Math.PI*2))*(1-clip((t-1.72)/.34)),a=p-bump;return {y:.848*(Math.cos(a)-1)+.1*Math.sin(a),z:-.848*Math.sin(a),pitch:-a,hx:0,arm:both(0,.035,-.02),leg:both(0,.01,.01)}}},
 // Heels out in turn with the arms swinging, then goggles.
 {name:'그리디',move:'stand',join:true,pose:t=>{const c=t%3,g=ease((c-2.05)/.18)*(1-ease((c-2.85)/.15)),s=wave(t,1.7),a=Math.max(0,s),b=Math.max(0,-s),k=.34,q=wave(t,1.7,.12);return {y:-.05+.07*hop(t,3.4)*(1-g),tx:mix(.24,-.05,g),hx:mix(-.05,.02,g),ty:.16*s*(1-g),roll:.07*s*(1-g),arm:{L:[mix(.05-1.05*q,-1.42,g),mix(.2,.5,g),mix(-.75,-2.3,g),mix(0,.36,g)],R:[mix(.05-1.05*q,-1.42,g),mix(.2,.5,g),mix(-.75,-2.3,g),mix(0,.36,g)]},leg:{L:[-.12-.72*a*(1-g),.1,k-.26*a*(1-g)],R:[-.12-.72*b*(1-g),.1,k-.26*b*(1-g)]}}}},
 // Down on the grass, legs crossed, eyes shut to the noise.
 {name:'명상',move:'stand',pose:t=>{const u=ease(t/.55);return {y:mix(low(-1.42*u,.72*u,2.2*u),-.79,ease((u-.4)/.6)),tx:-.03+.02*wave(t,.25),hx:.06*u,arm:both(-.5*u,.5*u,-.5*u,-.1*u),leg:both(-1.42*u,.72*u,2.2*u,1.35*u)}}},
 {name:'추워요',move:'stand',join:true,pose:t=>{const r=wave(t,2.4),q=.018*Math.sin(t*46);return {y:low(-.16,.05,.32),roll:q,tx:.2,hx:.14,hy:q*3,arm:{L:[-.7+.16*r,.02,-1.72,1.2],R:[-.52-.16*r,.02,-1.78,1.2]},leg:both(-.16,.05,.32)}}},
 // A full New Year's bow to the stand: hands to the brow, down on the knees, forehead to the floor.
 {name:'큰절',move:'stand',join:true,pose:t=>{const a=ease(t/.4),k=ease((t-.45)/.6),d=ease((t-1.05)/.55),r=1-ease((t-2.9)/.6),b=d*r;return {y:kneel(mix(-.02,-1.02,k),mix(.04,2.72,k)),tx:mix(.05,.35,k)+1.05*b,hx:.12+.1*b,arm:{L:[mix(-1.25*a,-1.7,b),.1,mix(-1.75*a,-.95,b),mix(.75*a,.5,b)],R:[mix(-1.2*a,-1.7,b),.1,mix(-1.8*a,-.95,b),mix(.75*a,.5,b)]},leg:both(mix(-.02,-1.02,k),.1,mix(.04,2.72,k))}}}
 ].map((c,id)=>({id,...c}))
})()
// Team-mates who are not joining in just jump with their arms up.
const CHEER={pose:t=>({y:.17*Math.abs(Math.sin(t*7.2)),hx:-.15,arm:{L:[-2.6+.2*Math.sin(t*14),.42,-.35],R:[-2.6-.2*Math.sin(t*14),.42,-.35]},leg:{L:[-.08,.1,.2],R:[-.08,.1,.2]}})}
