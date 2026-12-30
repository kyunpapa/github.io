/* 단톡방 목소리. How each member writes, how often he does, whom he answers, and how a talk really runs in a room like that: most of it said by a few,
   three words at a time, some of it answered by nobody, and hardly ever with an ending. The words are in flowbook.js. No page code, nothing that has to be saved:
   the profile is fixed, and what was said lately is a short list of numbers in the career (gc.fl).

   chatActivity 참여 빈도 (1이 보통), initiateChance 먼저 말 거는 확률, reactionChance 받아 주는 확률, humorLevel 농담 빈도, messageLength 보통 글자 수,
   consecutiveMessages 끊어서 이어 보내는 확률, speechStyle 말투(ACCENTS), laughStyle 웃음, chatRole [이름, 설명], topicInterest 주제별 관심(없으면 1), replyWeights 누구 말에 자주 답하나(없으면 1) */
const VOICES={
  강민우:{chatActivity:4.6,initiateChance:1,reactionChance:.75,humorLevel:.5,messageLength:12,consecutiveMessages:.4,speechStyle:'yu',laughStyle:'ㅋㅋㅋ',chatRole:['전 회장님','제일 먼저 말을 걸고 제일 많이 놀림받습니다. 인정이 빠릅니다.'],topicInterest:{call:1.6,few:2,dawn:1.3,gear:1.4,won:1.5},replyWeights:{이도원:2.4,김민하:2.4,나호상:1.6,김승환:1.4}},
  이도원:{chatActivity:2.3,initiateChance:.85,reactionChance:.9,humorLevel:.55,messageLength:10,consecutiveMessages:.7,speechStyle:'yong',laughStyle:'ㅋㅋㅋㅋㅋㅋ',chatRole:['쪼개기 공지형','한 문장을 세 번에 나눠 보냅니다. 장비와 집합은 이분이 챙깁니다.'],topicInterest:{call:1.8,few:2,gear:2,morn:1.6,pre:1.4,dawn:1.4,vote:1.5},replyWeights:{강민우:3.2,최정주:2,나호상:1.7,이장우:1.5,이동현:1.4}},
  나호상:{chatActivity:1.7,initiateChance:.6,reactionChance:.7,humorLevel:.45,messageLength:13,consecutiveMessages:.25,speechStyle:'dots',laughStyle:'ㅎㅎ..',chatRole:['새벽 축구형','응원팀 때문에 밤에 말이 많고 아침에 말이 없습니다.'],topicInterest:{dawn:3,l:1.4,call:.6},replyWeights:{이지행:2.6,강민우:1.7,이도원:1.6,김승환:1.4}},
  서세원:{chatActivity:1.6,initiateChance:.75,reactionChance:.6,humorLevel:.3,messageLength:25,consecutiveMessages:.05,speechStyle:'comma',laughStyle:'^_^',chatRole:['쉼표 많은 안내형','공손하게 일정과 밥집을 알려 줍니다. 말끝에 쉼표가 늘어납니다.'],topicInterest:{food:3,call:1.6,vid:1.3,ride:1.3},replyWeights:{이지행:1.3,박건해:1.5,강민우:1.4}},
  이동현:{chatActivity:1.6,initiateChance:.5,reactionChance:.8,humorLevel:.25,messageLength:20,consecutiveMessages:.2,speechStyle:'nida',laughStyle:'ㅎㅎㅎ',chatRole:['앱 만드는 기록형','의견을 받고, 반영하고, 다시 의견을 받습니다.'],topicInterest:{mom:2,rec:3,call:1.4,book:1.5,w:1.2,vote:1.6},replyWeights:{박용근:2.2,김선엽:1.7,나호상:1.4}},
  김승환:{chatActivity:1.6,initiateChance:.7,reactionChance:.6,humorLevel:.4,messageLength:12,consecutiveMessages:.29,speechStyle:'short',laughStyle:'ㅋㅋ',chatRole:['바로 해결형','고민은 짧고 답은 "고고"입니다. 내기도 겁니다.'],topicInterest:{few:2.2,kit:1.8,vote:1.6,pre:1.4,food:1.4},replyWeights:{강민우:1.7,이도원:1.5,나호상:1.4,유무완:1.4}},
  이지행:{chatActivity:1.4,initiateChance:.4,reactionChance:1,humorLevel:.5,messageLength:11,consecutiveMessages:.22,speechStyle:'ham',laughStyle:'ㅋㅋㅋ',chatRole:['웃음 담당','웃다가 한마디로 찌릅니다. 형들은 전부 "햄"입니다.'],topicInterest:{dawn:2.4,mate:1.3},replyWeights:{나호상:3,강민우:1.5,박건해:1.8,이장우:1.3}},
  김경환:{chatActivity:1.25,initiateChance:.4,reactionChance:.7,humorLevel:.15,messageLength:15,consecutiveMessages:.08,speechStyle:'aa',laughStyle:'ㅋㅋㅋㅋㅋㅋ',chatRole:['뒤늦은 합류형','늦게라도 옵니다. 좋은 영상을 발견하면 참지 못합니다.'],topicInterest:{bossw:2,bossl:2,vid:1.5,mate:1.6,few:1.4},replyWeights:{강민우:1.5,이건희:1.5,류상우:2.4,이장우:1.3}},
  김선엽:{chatActivity:1.2,initiateChance:.35,reactionChance:.6,humorLevel:.08,messageLength:9,consecutiveMessages:.05,speechStyle:'plain',laughStyle:'ㅋㅋ',chatRole:['짧고 정확한 기록형','두 글자면 충분합니다. 틀린 숫자는 못 봅니다.'],topicInterest:{rec:3,greet:1.6,call:1.1},replyWeights:{이동현:1.9,강민우:1.2}},
  최정주:{chatActivity:1.15,initiateChance:.35,reactionChance:.65,humorLevel:.7,messageLength:19,consecutiveMessages:.12,speechStyle:'eup',laughStyle:'ㅋㅋ',chatRole:['능청 상황극형','공손한 말투로 이상한 말을 합니다. 구장 예약 손이 빠릅니다.'],topicInterest:{book:3,ride:1.2,l:1.2},replyWeights:{이도원:2.3,김민하:1.6}},
  박용근:{chatActivity:1.05,initiateChance:.3,reactionChance:.55,humorLevel:.12,messageLength:15,consecutiveMessages:.05,speechStyle:'calm',laughStyle:'ㅋㅋㅋ',chatRole:['인원 계산기','지금 몇 명인지 언제나 알고 있습니다.'],topicInterest:{call:1.7,few:2.4,many:1.6,book:1.5,gear:1.3},replyWeights:{이동현:2.6,강민우:1.6}},
  임동균:{chatActivity:1.05,initiateChance:.3,reactionChance:.85,humorLevel:.15,messageLength:13,consecutiveMessages:.03,speechStyle:'wave',laughStyle:'ㅋㅋㅋㅋ',chatRole:['물결 응원형','무슨 말이든 "네넵~!"부터입니다. 물결표가 많습니다.'],topicInterest:{vid:2.4,mom:1.4,won:1.3},replyWeights:{강민우:1.9,함동지:1.5}},
  박건해:{chatActivity:.95,initiateChance:.4,reactionChance:.5,humorLevel:.75,messageLength:18,consecutiveMessages:.1,speechStyle:'dry',laughStyle:'ㅋㅋ',chatRole:['무표정 비유형','차분한 존댓말이라 한 박자 늦게 웃깁니다.'],topicInterest:{misc:1.6,kit:1.5,w:1.1},replyWeights:{이지행:2,서세원:1.6,이장우:1.5}},
  이장우:{chatActivity:.95,initiateChance:.4,reactionChance:.5,humorLevel:.5,messageLength:17,consecutiveMessages:.03,speechStyle:'sum',laughStyle:'ㅋㅋㅋㅋㅋㅋㅋㅋ',chatRole:['먼저 나서는 뻘드립형','궂은일은 먼저 하고, 아무도 안 물어본 말도 먼저 합니다.'],topicInterest:{misc:1.8,few:2,ride:2},replyWeights:{이도원:1.5,김경환:1.5,이성주:2.4}},
  유무완:{chatActivity:.8,initiateChance:.2,reactionChance:.6,humorLevel:.2,messageLength:11,consecutiveMessages:.04,speechStyle:'dang',laughStyle:'ㅋㅋㅋ;;',chatRole:['되묻기형','방금 나온 얘기를 다시 물어봅니다. 귀엽게요.'],topicInterest:{kit:2,food:1.3},replyWeights:{김승환:1.8,이도원:1.3}},
  이건희:{chatActivity:.95,initiateChance:.3,reactionChance:.6,humorLevel:.25,messageLength:16,consecutiveMessages:.12,speechStyle:'bro',laughStyle:'ㅋㅋㅋㅋㅋ',chatRole:['웬만하면 차자는 코치','단톡방에서는 잘 웃습니다. 구장에서는 하체입니다.'],topicInterest:{rain:3,cold:2,l:1.6,L:1.8,gym:2.4,few:1.4},replyWeights:{김경환:1.6,이도원:1.3,이지행:1.4,이성주:1.4}},
  이성주:{chatActivity:.6,initiateChance:.2,reactionChance:.5,humorLevel:.08,messageLength:19,consecutiveMessages:.02,speechStyle:'junior',laughStyle:'ㅎㅎㅎ',chatRole:['깍듯한 막내형','문장이 "형님들"로 시작합니다. 물은 늘 미리 샀습니다.'],topicInterest:{gear:1.6,greet:1.3},replyWeights:{이장우:2.2,이건희:1.4}},
  김민하:{chatActivity:.65,initiateChance:.25,reactionChance:.45,humorLevel:.7,messageLength:11,consecutiveMessages:.04,speechStyle:'contra',laughStyle:'ㅋㅋㅋ',chatRole:['청개구리형','다들 찬성하면 반대합니다. 한 줄이면 충분합니다.'],topicInterest:{vote:2.4,mate:1.5,food:1.5,mom:1.2},replyWeights:{강민우:3.4,최정주:1.6}},
  류상우:{chatActivity:.55,initiateChance:.5,reactionChance:.25,humorLevel:.6,messageLength:18,consecutiveMessages:.05,speechStyle:'ad',laughStyle:'ㅎㅎ',chatRole:['광고 문구형','용병을 모집합니다. 감정은 마침표로 표현합니다.'],topicInterest:{misc:2.4,call:.5},replyWeights:{김경환:2}},
  승현욱:{chatActivity:.4,initiateChance:.12,reactionChance:.4,humorLevel:.03,messageLength:17,consecutiveMessages:.02,speechStyle:'late',laughStyle:'ㅋㅋㅋㅋ',chatRole:['늦은 답장형','뒤늦게 보고, 바로 사과하고, 꼭 나옵니다.'],topicInterest:{call:1.6,gear:1.6,vote:1.8},replyWeights:{이건희:1.5}},
  함동지:{chatActivity:.45,initiateChance:.25,reactionChance:.3,humorLevel:.03,messageLength:19,consecutiveMessages:.03,speechStyle:'smile',laughStyle:':D',chatRole:['영상 배달형','경기가 끝나면 인사와 영상이 옵니다. 늘 웃고 있습니다. :D'],topicInterest:{greet:3,vid:3},replyWeights:{임동균:1.6}},
  남원석:{chatActivity:.3,initiateChance:.12,reactionChance:.3,humorLevel:.03,messageLength:12,consecutiveMessages:0,speechStyle:'gentle',laughStyle:'ㅋㅋㅋ',chatRole:['조용한 참석형','말없이 참석을 누르고 말없이 잘 뜁니다.'],topicInterest:{call:1.5,greet:1.4},replyWeights:{}}}
// Which of the older habits (talkbook.js) suit whom, for the talks that ask for one.
const CHAT_HABITS={이지행:['mood','emoji'],김경환:['tactic','late'],최정주:['pun'],박건해:['excuse','touchy'],유무완:['late','sleep'],이성주:['sunny','ride'],류상우:['notice','cash'],승현욱:['sleep','flake'],함동지:['sunny','emoji'],남원석:['ace','lurk'],나호상:['mood']}
// Those of whom too little is known keep the habits their career deals them, and say less than the ones above.
const QUIET_SHARE=.42,voiceIn=n=>VOICES[n],shareOf=(c,n)=>VOICES[n]?.chatActivity??QUIET_SHARE*Math.min(1.2,CHATTERS[chatterOf(c,n)[0]].say)

/* ---------- 말투 ---------- */
const [accent,sayingOf]=(()=>{
const code=ch=>ch.charCodeAt(0)-44032,isSyl=ch=>{const k=code(ch||' ');return k>=0&&k<11172},tailAt=ch=>isSyl(ch)?code(ch)%28:0,withTail=(ch,t)=>String.fromCharCode(ch.charCodeAt(0)-tailAt(ch)+t)
const NOYO=/(필|중|수|주|소|토|동|월|화|목|금|일)요[.!?~ ]*$/
const yo=(t,x)=>NOYO.test(t)?t:t.replace(/([가-힣])요(?=[.!?~ ]*$)/,'$1'+x)
// 했습니다 → 했슴다, 갑니다 → 감다
const mda=t=>t.replace(/([가-힣])니다(?=[.!?~ ]*$)/,(m,a)=>tailAt(a)===17?withTail(a,16)+'다':m)
const nida=(t,x)=>t.replace(/니다(?=[.!?~ ]*$)/,x)
const bare=t=>t.replace(/\.$/,''),grave=t=>/죄송|미안|다쳤|부상|아프|아픕|병원|서운|화났|화가|기분|싸우|불만|속상|힘들|ㅠ|ㅜ|\.\.\.|안타/.test(t)
const add=(t,x)=>/["\])]$/.test(t)?t:t+x,laugh=(t,x)=>grave(t)?t:add(bare(t),x)
// ㅋ slips under the last syllable, as it does when typed in a hurry.
const slip=t=>isSyl(t.at(-1))&&!tailAt(t.at(-1))?t.slice(0,-1)+withTail(t.at(-1),24)+'ㅋㅋ':t+'ㅋㅋㅋ'
const calm=t=>t.replace(/!!+/g,'!')
// Each gets the line, a die, and whether it is said to a younger man (plain words then).
const ACCENTS={
  yu:(t,r,low)=>{if(!low){if(r()<.3)t=yo(t,'유');else if(r()<.3)t=mda(t)}t=bare(t);if(r()<.22&&!grave(t)&&!/[?"\])]$/.test(t))t=slip(t.replace(/[!~]+$/,''));return t},
  yong:(t,r,low)=>{t=t.replace(/!!+/g,()=>r()<.55?'~':'!!');if(!low&&r()<.72)t=r()<.12?yo(t,'염'):yo(nida(t,'니당'),'용');return bare(t)},
  dots:(t,r)=>{const q=r();t=calm(t);return q<.3&&!/[?!]$/.test(t)?add(bare(t),'..'):q<.45?laugh(t,' ㅎㅎ..'):bare(t)},
  comma:(t,r,low)=>{t=calm(t).replace(/해 ?주(세요|시면 됩니다|십시오)(?=[.!~ ]*$)/,'해주십셔');if(!low&&r()<.3)t=t.replace(/습니다(?=[.!?~ ]*$)/,'슴니다');const q=r();return q<.32&&!/[?!]$/.test(t)?add(bare(t),' ,,,'):q<.4?laugh(t,' ^_^'):q<.5&&/[다요]$/.test(t)?t+' ~':bare(t)},
  nida:(t,r,low)=>{if(!low&&r()<.6)t=yo(nida(t,'니당'),'용');t=bare(t);const q=r();return q<.28?laugh(t,' ㅎㅎ'):q<.5&&!/[?!~]$/.test(t)?add(t,'!!'):t},
  short:(t,r)=>{t=bare(calm(t));if(/\?$/.test(t)&&r()<.35)t=t.slice(0,-1)+'!?';return r()<.12?laugh(t,'ㅋㅋ'):t},
  ham:(t,r,low)=>{t=t.replace(/([가-힣]{2})이? (?:형님|형)(?=[^가-힣]|[가은는이도한을와랑]|$)/g,(m,a)=>MEMBERS.some(p=>p.name.slice(1)===a)?a+'햄':m).replace(/(^| )(?:형님|형)(?=[,.!?~ ㅋㅎ]|$)/g,'$1햄');if(!low&&r()<.18)t=mda(t);t=bare(t);return r()<.34?laugh(t,' ㅋㅋ'+(r()<.4?'ㅋ':'')):t},
  aa:(t,r,low)=>{if(!low&&r()<.35)t=nida(t,'니다아');t=bare(t);const q=r();return q<.42&&!/[?!~]$/.test(t)?add(t,'!'):q<.52?laugh(t,' ㅎㅎ'):t},
  plain:(t,r)=>{t=bare(calm(t));return r()<.18&&/[다요]$/.test(t)?t+'~':t},
  eup:(t,r,low)=>{if(!low&&r()<.4)t=t.replace(/습니다(?=[.!?~ ]*$)/,'읍니다');t=calm(t);return r()<.2&&!/[?!~]$/.test(t)?add(bare(t),'..'):bare(t)},
  calm:(t,r)=>{t=bare(calm(t));const q=r();return q<.26&&/[다요]$/.test(t)?t+'~':q<.34?laugh(t,' ㅋㅋ'):t},
  wave:(t,r,low)=>{if(!low&&r()<.3)t=mda(t);else if(!low&&r()<.25)t=yo(t,'여');t=bare(t);const q=r();return q<.5&&!/[?~]$/.test(t)?add(t.replace(/!+$/,''),r()<.5?'~!':'~~!'):q<.64?laugh(t,'ㅋㅋㅋ'):t},
  dry:(t,r)=>bare(r()<.08?yo(t,'용'):calm(t)),
  sum:(t,r,low)=>{if(!low&&r()<.6)t=mda(t);t=bare(t);return r()<.2&&!/[?!~]$/.test(t)?add(t,'!'):t},
  dang:(t,r,low)=>{t=bare(calm(t));if(r()<.35)t=low?t.replace(/([가-힣])다$/,'$1당').replace(/([가-힣])어$/,'$1엉').replace(/해$/,'행'):yo(nida(t,'니당'),'용');return r()<.14?laugh(t,'ㅋㅋㅋ'):t},
  bro:(t,r)=>{t=bare(calm(t));const q=r();return q<.36?laugh(t,q<.18?'ㅋㅋㅋ':' ㅋㅋㅋㅋ'):q<.45&&/[다자라]$/.test(t)?t+'~':t},
  junior:(t,r)=>{t=bare(t);const q=r();return q<.35&&!/[?!~]$/.test(t)?add(t,'!'):q<.5?laugh(t,'ㅎㅎㅎ'):q<.58&&!grave(t)&&/[다요]$/.test(t)?t+':)':t},
  contra:t=>bare(calm(t)).replace(/~+$/,''),
  ad:t=>{t=calm(t).replace(/[!~]+$/,'');return /[가-힣]$/.test(t)?t+'.':t},
  late:(t,r,low)=>{t=bare(t);const q=r();return q<.2&&/[다요]$/.test(t)?t+'ㅠㅠ':q<.5&&!/[?!~]$/.test(t)?add(t,'!!'):t},
  smile:(t,r)=>{t=bare(t);return !grave(t)&&r()<.5?add(t,(/[!?]$/.test(t)?'':'!')+' :D'):/[?!~]$/.test(t)?t:add(t,'!')},
  gentle:(t,r)=>{t=bare(calm(t));const q=r();return grave(t)?t:q<.16?add(t,' :)'):q<.4&&/[다요]$/.test(t)?t+'~':t}}
// way as in manners.js. A line that is no sentence, or somebody else's words, is left as it is.
function accent(n,text,r,way=0){
  const v=VOICES[n];if(!v||text.length<4||!/[가-힣]/.test(text)||/^["(]|전체 보기|\(공지\)|습니다만/.test(text))return text
  return ACCENTS[v.speechStyle](text,r,way<0)
}
// What one man calls another when he speaks of him in passing.
const jong=n=>tailAt(n.at(-1))?n+'이':n
function sayingOf(by,n){
  const f=n.slice(1),gap=elderBy(n,by),st=VOICES[by]?.speechStyle
  if(gap<=0)return /yong|nida|eup|aa|plain|calm|smile|dry/.test(st)&&gap>-3?f+'씨':jong(f)
  return st==='ham'?f+'햄':gap>2||/sum|junior/.test(st)?f+'형님':jong(f)+'형'
}
return [accent,sayingOf]
})()
// A long line of a man who sends things in pieces goes out in pieces.
function inPieces(n,text,r){
  const v=VOICES[n];if(!v||v.consecutiveMessages<.2||text.length<13||/["()]/.test(text)||r()>v.consecutiveMessages)return [text]
  const cut=text.split(/(?<=[가-힣ㅋㅎ][.!?~]+|[가-힣]{2},) (?=[가-힣])/).map(s=>s.replace(/(?<![.])\.$|,$/,''));return cut.length>1&&cut.length<4?cut:[text]
}

/* ---------- 대사 읽어 들이기 ---------- */
const FULLNAME=Object.fromEntries(MEMBERS.map(p=>[p.name.slice(1),p.name]))
const piecesOf=s=>{const joke=s.endsWith('#');return {t:(joke?s.slice(0,-1):s).split('|').map(x=>x.trim()),joke,tag:tagOf(s)}}
const SOLO=Object.fromEntries(Object.entries(SOLO_TEXT).map(([k,s])=>{const out={};for(const l of s.trim().split('\n')){const n=FULLNAME[l.slice(0,2)];if(n)(out[n]??=[]).push(piecesOf(l.slice(3).trim()))}return [k,out]}))
const DUETS={};for(const l of DUET_TEXT.trim().split('\n')){const i=l.indexOf(' | '),k=l.slice(0,i),say=l.slice(i+3).split(' / ').map(s=>{const j=s.indexOf(': ');return [FULLNAME[s.slice(0,j)],s.slice(j+2).split('|').map(x=>x.trim())]});(DUETS[k]??=[]).push({say,tag:tagOf(l),who:[...new Set(say.map(x=>x[0]))]})}

/* ---------- 대화가 흘러가는 방식 ---------- */
const FLOW_KEEP=430,drawBy=(list,w,r)=>{const a=list.map(x=>Math.max(0,w(x)));let at=r()*a.reduce((x,y)=>x+y,0);const i=a.findIndex(v=>(at-=v)<0);return list[i<0?list.length-1:i]}
// What has been said lately. Kept in the room if there is one.
const flowMemory=c=>c.gc?(c.gc.fl??=[]):(c.heard??=[]),flowSaid=(c,tag)=>{const l=flowMemory(c);l.push(tag);if(l.length>FLOW_KEEP)l.splice(0,l.length-FLOW_KEEP)}
const keysIn=t=>[...t.join(' ').matchAll(/\{(\w+)\}/g)].map(m=>m[1])
// One line of his on this subject that has not been heard, and for which the game knows every fact in it.
function flowLine(c,topic,n,vars,r,again){
  const seen=flowMemory(c),L=VOICES[n].messageLength,l=(SOLO[topic]?.[n]||[]).filter(x=>!(c.cupDay?.pre&&PRE_HUSH.test(x.t.join(' ')))&&keysIn(x.t).every(k=>k==='m'?vars.m&&vars.m!==n:vars[k]!==undefined)),fresh=l.filter(x=>!seen.includes(x.tag)),from=fresh.length?fresh:again?[[...l].sort((a,b)=>seen.lastIndexOf(a.tag)-seen.lastIndexOf(b.tag))[0]].filter(Boolean):[]
  return from.length?drawBy(from,x=>(x.joke?.4+VOICES[n].humorLevel:1)/(1+Math.abs(x.t.join('').length-L)/30),r):null
}
const fillFor=(n,s,vars)=>s.replace(/\{(\w+)\}/g,(m,k)=>k==='m'?sayingOf(n,vars.m):vars[k])
const reactionOf=(n,tone,r)=>pickOne(REACT[n][tone],r)
const wants=(c,n,topic,key)=>shareOf(c,n)*VOICES[n][key]*(VOICES[n].topicInterest[topic]??1)*(inTrouble(c,n)?.4:1)
const TONE={w:'joy',W:'joy',mom:'joy',hat:'joy',up:'joy',won:'joy',promo:'joy',champ:'joy',many:'joy',bossw:'joy',goalself:'joy',momself:'joy',l:'sad',L:'sad',d:'sad',down:'sad',few:'sad',sorry:'sad',releg:'sad',missself:'sad',call:'ok',gear:'ok',book:'ok',food:'ok',ride:'ok',rain:'ok',morn:'ok',pre:'ok',vid:'joy'}
// People speak up one after another, each with something of his own; now and then somebody only laughs, or answers in a word. Gives [who, words] for every message.
function chain(c,topic,pool,vars,r,n){
  const out=[],used=[],men=pool.filter(x=>VOICES[x]);let prev=null,joke=false,own=0
  for(let i=0;i<n;i++){
    const free=men.filter(x=>x!==prev&&!used.includes(x)&&!(prev&&feudingWith(c,prev,x)))
    if(i&&joke&&r()<.5){joke=false;const x=drawBy(free,x=>wants(c,x,'laugh','reactionChance')*(VOICES[prev].humorLevel>.4?1:.8)*(VOICES[x].replyWeights[prev]??1),r);if(x&&r()<.72){out.push([x,reactionOf(x,'laugh',r)]);used.push(x);prev=x}continue}
    const cast=free.map(x=>[x,wants(c,x,topic,i?'reactionChance':'initiateChance')*(prev?VOICES[x].replyWeights[prev]??1:1)]);if(!cast.length)break
    let who=null,line=null;for(let k=0;k<5&&!line&&cast.length;k++){who=drawBy(cast,x=>x[1],r);cast.splice(cast.indexOf(who),1);who=who[0];line=flowLine(c,topic,who,vars,r,topic==='greet')}
    if(!line)break
    if(i>0&&own>0&&TONE[topic]&&r()<.22){out.push([who,reactionOf(who,TONE[topic],r)]);used.push(who);prev=who;continue}
    flowSaid(c,line.tag);for(const t of line.t)out.push([who,fillFor(who,t,vars)]);used.push(who);prev=who;joke=line.joke;own++
  }
  return own?out:[]
}
function duetOf(c,topic,pool,vars,r){
  const seen=flowMemory(c),l=(DUETS[topic]||[]).filter(d=>!(c.cupDay?.pre&&PRE_HUSH.test(JSON.stringify(d.say)))&&!seen.includes(d.tag)&&d.who.every(n=>pool.includes(n)&&!inTrouble(c,n))&&d.say.every(([,t])=>keysIn(t).every(k=>vars[k]!==undefined))&&!d.who.some(a=>d.who.some(b=>a!==b&&feudingWith(c,a,b))))
  const d=l.length&&pickOne(l,r);if(!d)return null;flowSaid(c,d.tag);return d.say.flatMap(([n,t])=>t.map(x=>[n,fillFor(n,x,vars)]))
}
const lengthOf=r=>{const x=r();return x<.36?1:x<.6?2:x<.8?3:x<.93?4:5}
// What the room might be on about at this hour, and how likely that is.
function subjectsAt(c,slot,f){
  const T=[],on=(t,w,who)=>w>0&&T.push([t,w,who]),run=f.run||0,all=MEMBERS.filter(p=>p.on).map(p=>p.name),come=c.day?.come||[],wet=f.nv&&!f.inside&&f.rain,cold=f.nv&&!f.inside&&f.temp<=2,hot=f.nv&&!f.inside&&f.temp>=28,daily=(k)=>{on('misc',2.6*k,all);on('dawn',1.5*k,all);on('gear',.8*k,all);on('book',.9*k,all);on('kit',.5*k,all);on('gym',.6*k,all);on('food',.4*k,all)}
  const sky=k=>{if(wet)on('rain',k,all);else if(cold)on('cold',k,all);else if(hot)on('hot',k,all)}
  if(slot==='after'){on(f.res,2.4,f.pool);if(Math.abs(f.gap||0)>=4)on(f.gap>0?'W':'L',2.4,f.pool);if(f.mom)on('mom',1.1,f.pool);if(f.res==='w')on('bossw',.8,f.pool);if(f.res==='l')on('bossl',.8,f.pool);on('vid',1,f.pool);daily(.5)}
  if(slot==='mid'){daily(1);on('vid',.4,all);on('mate',f.nv?.9:0,all)}
  if(slot==='three'){on('call',2.4,all);on('mate',1,all);daily(.4);on('ride',.6,all)}
  if(slot==='eve'){on('call',.8,all);on('pre',2,come);on('gear',1,all);on('ride',1.1,come);sky(1.6);on('mate',.6,all);if(f.away?.length)on('sorry',1.1,f.away)}
  if(slot==='train0'){on('pre',1.5,come);on('gear',.8,come);on('misc',.6,all);sky(1.2)}
  if(slot==='train1'){on('pre',2.6,come);on('dawn',.6,all);sky(1)}
  if(slot==='day'){on('morn',3,come);sky(1.1);on('ride',.5,come)}
  if(/after|mid/.test(slot)&&run>=3)on('up',1.3,all);if(/after|mid|three/.test(slot)&&run<=-3)on('down',1.5,all)
  if(/three|eve/.test(slot)&&f.cn){if(f.cn<=10)on('few',2.6,all);if(f.cn>=17)on('many',1.8,all)}
  return T
}
// Nobody praises a plan for being balanced.
const planName=(c,style=c.plan?.style)=>typeof STYLES!=='undefined'&&style?STYLES[style][0]:undefined
const flowVars=(c,f)=>{const s=planName(c),o={cn:f.cn,v:f.lv,nv:f.nv,g:f.lg?.replace(/ /g,''),st:s,m:f.mom,q:f.hero?.name};for(const k in o)if(o[k]===undefined)delete o[k];return o}
const FLOW_REST={misc:3,dawn:4,call:3}
// A talk in the shape groupchat.js works with, or nothing if the room has nothing new to say.
function flowTalk(c,slot,f,r,only){
  const g=c.gc,rest=t=>{const u=g.used['flow-'+t];return !u||g.ev-u[0]>=(FLOW_REST[t]??7)},vars=flowVars(c,f);let list=only?[[only,1,(f.pool.length>8?f.pool:MEMBERS.map(p=>p.name))]]:subjectsAt(c,slot,f).filter(x=>rest(x[0]))
  while(list.length){
    const pick=drawBy(list,x=>x[1],r),[topic,,who]=pick;list=list.filter(x=>x!==pick)
    const said=(r()<.46&&duetOf(c,topic,who,vars,r))||chain(c,topic,who,vars,r,topic==='sorry'?Math.min(2,who.length):only?4:lengthOf(r));if(!said?.length)continue
    let line='',late=r()<.13&&said.length>2?1+Math.floor(r()*(said.length-1)):-1;said.forEach(([n,x],i)=>{line+=(i?' / ':'')+n+': '+x+(i===late&&said[i-1][0]!==n?' ^gap':'')})
    // Nobody took it up.
    if(new Set(said.map(x=>x[0])).size<2&&!TONE[topic]&&r()<.3)line+=' / * '+(r()<.5?'아무도 답하지 않았습니다.':(9+Math.floor(r()*14))+'명이 읽었습니다.')
    return {e:{id:'flow-'+topic,say:[line],hour:topic==='dawn'?'dawn':undefined},v:0,line,cast:{},vars:{},picks:undefined,f}
  }
  return null
}
// The first hour after the whistle. [who, words] again; chat.js puts what is going on in the dressing room behind it.
function flowMatch(c,facts,r){
  const l=c.last,come=c.day.come,m=l.mom?.side===0&&member(l.mom.name)?l.mom.name:undefined,gap=l.score[0]-l.score[1],q=(l.mercs||[]).find(x=>x.g),big=gap>=4?'W':gap<=-4?'L':'',vars={v:clubOf(l.vs).short,g:l.score.join(':'),...(m?{m}:{}),...(q&&mercOf(q.id)?{q:mercOf(q.id).name}:{}),...(planName(c,l.style??c.plan?.style)?{st:planName(c,l.style??c.plan?.style)}:{})}
  const out=[],put=(t,pool,n)=>{const x=chain(c,t,pool,vars,r,n);out.push(...x);return x.length},scorers=[...new Set(l.goals.filter(g=>g.side===0&&member(g.name)).map(g=>g.name))].filter(n=>n!==m&&VOICES[n]&&come.includes(n)),self=(t,n)=>{const x=VOICES[n]&&flowLine(c,t,n,vars,r);if(x){flowSaid(c,x.tag);x.t.forEach(s=>out.push([n,fillFor(n,s,vars)]))}}
  const praise=(t,n)=>{const at=out.length;put(t,come,n);if(typeof bondPraise==='function')for(const [who] of out.slice(at))bondPraise(c,who,m)}
  if(l.result!=='l'||r()<.7)put('greet',come,2+Math.floor(r()*2.4))
  const duet=r()<.5&&(big&&duetOf(c,big,come,vars,r)||duetOf(c,l.result,come,vars,r));if(duet)out.push(...duet)
  if(big)put(big,come,duet?1:2);put(l.result,come,duet?1:big?1:2+(r()<.4?1:0))
  if(facts.has('hat')&&m)praise('hat',2);else if(m&&r()<.75)praise('mom',r()<.5?1:2);if(m&&come.includes(m)&&r()<.5)self('momself',m)
  const shy=scorers.length&&r()<.4?pickOne(scorers,r):null;if(shy)self('goalself',shy)
  else if(l.result!=='w'&&Math.abs(gap)<2&&r()<.55){const x=come.filter(n=>VOICES[n]&&/공격|미드/.test(member(n).pos)&&!l.sat.includes(n)&&!l.goals.some(g=>g.side===0&&g.name===n));if(x.length)self('missself',pickOne(x,r))}
  if(vars.q&&r()<.4)put('merc',come,1);if(l.result!=='d'&&r()<.3)put(l.result==='w'?'bossw':'bossl',come,1)
  if(r()<.4)put('rec',come,1)
  return out
}
