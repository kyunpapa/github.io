/* 위아래. Who is older than whom, and how that sounds in the group chat. The lines in the books are written politely and to nobody in particular;
   here the older man of the two drops the politeness, the younger one adds some, and everybody is called what his age asks for.
   Only the order of ages is used. No year and no age is ever written into a message. */
const {mind,plainTalk,elderBy,titleFor,shoutName}=(()=>{
// More than nought: a is the older one, by so many years.
const elderBy=(a,b)=>(BORN[b]??1992)-(BORN[a]??1992)
// These three write for the club: always polite, whoever they write to.
const OFFICE=['이동현','이도원','김선엽']
// And these are polite to everybody in the room, younger or not. Old friends aside.
const CIVIL=['서세원','함동지','최정주','박용근','박건해','김경환','남원석','승현욱'],civilTo=(by,n)=>CIVIL.includes(by)&&!(n&&typeof isPal==='function'&&isPal(by,n))
const syl=ch=>{const k=ch.charCodeAt(0)-44032;return k<0||k>11171?null:[Math.floor(k/588),Math.floor(k%588/28),k%28]},glue=(l,v,t=0)=>String.fromCharCode(44032+l*588+v*28+t)
const tailOf=w=>syl(w.at(-1)||' ')?.[2]||0,setTail=(w,t)=>{const s=syl(w.at(-1));return s?w.slice(0,-1)+glue(s[0],s[1],t):w}
const firstName=n=>n.slice(1),plainName=n=>firstName(n)+(tailOf(n)?'이':''),shoutName=n=>firstName(n)+(tailOf(n)?'아':'야')
// 세 살부터 형님, 한두 살은 형, 동갑과 동생은 이름.
const titleFor=(by,n)=>{const g=elderBy(n,by);return g>2?firstName(n)+' 형님':g>0?plainName(n)+' 형':plainName(n)}
const wordFor=(by,n)=>elderBy(n,by)>2?'형님':'형'

/* ---------- the grammar: polite to plain ---------- */
const SOFT_P=/[춥덥맵쉽렵섭맙겁럽볍눕줍돕깝갑럽]$/
// 하 → 해, 오 → 와, 누르 → 눌러, 받 → 받아
const ODD={아:'알아',우:'울어',거:'걸어',그러:'그래',이러:'이래',어쩌:'어째',뭐라:'뭐래'}
function bend(w){
  if(w in ODD)return ODD[w];if(/놓$/.test(w))return w.slice(0,-1)+'놔';if(/만드$/.test(w))return w.slice(0,-1)+'들어'
  if(/하$/.test(w))return w.slice(0,-1)+'해';if(/되$/.test(w))return w.slice(0,-1)+'돼'
  const s=syl(w.at(-1));if(!s)return w
  const [l,v,t]=s,head=w.slice(0,-1),before=syl(head.at(-1)||' '),bright=x=>x===0||x===8||x===2
  if(/르$/.test(w)&&before&&!before[2])return setTail(head,8)+(bright(before[1])?'라':'러')
  if(t){
    if(t===17&&SOFT_P.test(w))return head+glue(l,v)+(w.endsWith('돕')?'와':'워')
    return w+(bright(v)?'아':'어')
  }
  if(v===8)return head+glue(l,9);if(v===13)return head+glue(l,14);if(v===20)return head+glue(l,6);if(v===11)return head+glue(l,10)
  if(v===18)return head+glue(l,before&&bright(before[1])?0:4)
  if(v===16)return w+'어';return w
}
const past=w=>setTail(bend(w),20)
const NOT_SI=/(다|역|혹|택|접|잠|즉|무|표|전|일|임|감|게|지|출|교|도|낚|몇 )시$/,NOT_SIN='자당대메여확통혼망배정전불문신회수발귀',OPEN='하가오보주마지치쓰나사타키차자리기되추우누피이해내꾸끄뛰쉬르시'
// Takes the honour out of a verb: 오셨어요 → 왔어요, 하시네요 → 하네요.
function lower(t){
  // 마시다 and 모시다 only look like it.
  const M={시:'\ue001',셨:'\ue002',십:'\ue003',신:'\ue004',실:'\ue005',셔:'\ue006'},hold=t.replace(/([마모])([시셨십신실셔])/g,(m,a,b)=>a+M[b]).replace(/([가-힣])시다/g,(m,x)=>tailOf(x)===17?x+M.시+'다':m)
  return lowered(hold).replace(/[\ue001-\ue006]/g,x=>Object.keys(M).find(k=>M[k]===x))
}
const NOUN_DO='(말씀|사과|감사|축하|위로|부탁|인사|연락|전화|보고|안내|추천|설명|소개|공지|신청|확인|답장|양보|자랑|약속|응원|제안)'
function lowered(t){
  return t.replace(new RegExp(NOUN_DO+'드(립|린|릴|렸|려|리)','g'),(m,n,x)=>(n==='말씀'?'말':n)+{립:'합',린:'한',릴:'할',렸:'했',려:'해',리:'하'}[x]).replace(/송부드립/g,'보냅').replace(/말씀/g,'말')
    .replace(/뵙겠습니다/g,'보자').replace(/(뵐|뵈|봬)(게요|요)/g,(m,x)=>x==='뵐'?'볼게요':'보자').replace(/천재(세요|신데|시네)/g,(m,x)=>'천재'+{세요:'예요',신데:'인데',시네:'네'}[x])
    .replace(/([가-힣]*)으?셔(?=서|도|야|요)/g,(m,w)=>bend(w.replace(/으$/,''))).replace(/([가하거두])시죠(?![가-힣?])/g,(m,x)=>(x==='거'?'걸':x)+'자').replace(/쓰시죠(?![가-힣?])/g,'써').replace(/(^|[^가-힣])아시(?=죠|지|잖|겠|고|던)/g,'$1알')
    .replace(/계셨/g,'있었').replace(/계세요/g,'있어요').replace(/계십니/g,'있습니').replace(/계신/g,'있는').replace(/계실/g,'있을').replace(/계시/g,'있')
    .replace(/주무셨/g,'잤').replace(/주무세요/g,'자요').replace(/주무시/g,'자').replace(/(^|[^가-힣]|들)드셨/g,'$1먹었').replace(/(^|[^가-힣])드세요/g,'$1먹어요').replace(/(^|[^가-힣])드실/g,'$1먹을').replace(/(^|[^가-힣])드시/g,'$1먹')
    .replace(/어떠세요/g,'어때요').replace(/(어디|누구|뭐|언제)세요/g,'$1예요').replace(/(어디|누구|뭐|언제|어떠)신/g,(m,x)=>setTail(x,4))
    .replace(/([가-힣]*)으셨/g,(m,w)=>past(w)).replace(/이셨/g,'이었').replace(/([가-힣]+)셨/g,(m,w)=>past(w))
    .replace(/([가-힣]*[가-힣])으세요/g,(m,w)=>bend(w)+'요').replace(/이세요/g,'이에요').replace(/([가-힣]+)세요/g,(m,w)=>/안녕하$/.test(w)?m:bend(w)+'요')
    .replace(/([가-힣]*[가-힣])으십니/g,'$1습니').replace(/([가-힣]+)십니/g,(m,w)=>setTail(w,17)+'니')
    .replace(/([가-힣]*[가-힣])으시(?=네|죠|지|는|던|나|고|면|다|려|겠|기|게|잖|라|더)/g,'$1').replace(/있으신/g,'있는').replace(/없으신/g,'없는').replace(/([가-힣])으신/g,'$1은').replace(/([가-힣])으실/g,'$1을')
    .replace(/이신/g,'인').replace(/이실/g,'일')
    .replace(/([가-힣])시(?=네|죠|지|는|던|나|고|면|다|려|겠|기|게|잖|라|더)/g,(m,x)=>NOT_SI.test(m)?m:x)
    .replace(/([가-힣])신(?=가요|데|대|지|다|분|[ .?!,]|$)/g,(m,x)=>NOT_SIN.includes(x)||!OPEN.includes(x)?m:setTail(x,4))
    .replace(/([가-힣])실(?=래|까|게|걸|수|때|분|[ .?!,]|$)/g,(m,x)=>'사거교확현진과성'.includes(x)||!OPEN.includes(x)?m:setTail(x,8))
}
// Adjectives keep their stem where a verb takes ㄴ or 는.
const ADJ_T=/(있|없|좋|같|싫|많|찮|늦|춥|덥|쉽|싶|맞|렇|렵|섭|맵|볍|겁|맙|밉|껍|넓|좁|짧|젊|얇|굵|높|낮|깊|밝|맑|작|적|붉|옳|낫|곱|럽|답|갑|깝|어둡|았|었|했|겠|[가-힣]ㅆ)$/
const ADJ_V=/((크|길|아프|예쁘|바쁘|나쁘|슬프|기쁘|고프|빠르|다르|느리|비싸|차가우|흐리|시리|(필요|조용|따뜻|깨끗|가능|중요|이상|완벽|행복|피곤|비슷|수상|무난|미안|대단|당연|확실|충분|간단|부족|공평|유명|건강|시원|억울|단순|답답|궁금|똑똑|튼튼|신기|허전|평범|소중|특별|신선|정확|선명|찜찜|뿌듯|든든|서운|솔직|냉정|위험|안전|한심|애매|복잡|익숙|초라|화려|쌀쌀|멀쩡|무사|공정|민망|죄송|난감|당황|씁쓸|편안|불안|어색|절실|간절|쓸쓸|촉촉|축축|시큼|매콤|새콤|달콤|얼큰|칼칼|짭짤|고소|담백|불편)하)|^(심|편|강|약|진|친|급|독|착|순|귀|흔|뻔|과)하)$/
const isAdj=w=>ADJ_V.test(w)
// One sentence, polite ending off. Null when the ending is not one we know.
function drop(s){
  let t=s
  const say=(re,x)=>{if(re.test(t)){t=t.replace(re,x);return true}}
  if(/^(네|예|넵|넹)$/.test(t))return '어';if(/^네네$/.test(t))return '어어'
  if(say(/감사합니다$|고맙습니다$|고마워요$/,'고맙다')||say(/(죄송|미안)합니다$/,'미안하다')||say(/(죄송|미안)해요$/,'미안해')||say(/안녕하(세요|십니까)$/,'안녕')||say(/부탁드립니다$|부탁합니다$/,'부탁한다')||say(/부탁드려요$|부탁해요$/,'부탁해')||say(/반갑습니다$/,'반갑다')||say(/아닙니다$/,'아니다')||say(/아닙니까$/,'아니냐')||say(/아니에요$|아녜요$/,'아니야')||say(/아니요$|아뇨$/,'아니'))return t
  let m
  if(/(^|\s)접니다$/.test(t))return t.slice(0,-3)+'나다';if(/깁니다$/.test(t))return t.slice(0,-3)+'길다'
  if(/(나|가|까) 봅니다$/.test(t))return t.slice(0,-3)+'보다';if(/그게 답니다$/.test(t))return t.slice(0,-3)+'다야'
  if(/([가-힣]) 겁니다$/.test(t)&&/[48]/.test(tailOf(t.at(-5))))return t.slice(0,-3)+'거다'
  if(/[가-힣]답니다$/.test(t))return t.slice(0,-3)+'대';if(/[가-힣]랍니다$/.test(t)&&!/(모자|바|놀|자)랍니다$/.test(t))return t.slice(0,-3)+'래'
  if(m=t.match(/([가-힣]*)([보모쓰줄붙움속죽높끓꼬쌓직])입니다$/))if(!/(제|정|후|바|홍|초|행|예|경|통|전|일)보$/.test(m[1]+m[2]))return t.slice(0,-3)+'인다'
  if(m=t.match(/([가-힣]*)읍시다$/))return t.slice(0,-3)+'자'
  if(m=t.match(/([가-힣]+)시다$/)){const w=m[1];if(tailOf(w)!==17)return null;const b=setTail(w,0);return t.slice(0,-2-w.length)+(b.endsWith('마')?b.slice(0,-1)+'말':b)+'자'}
  if(say(/입니까$/,m0=>'')){return t+(tailOf(t)?'이냐':'냐')}
  if(say(/입니다$/,''))return /["\)\]]$/.test(t)?t+'다':/[0-9]$/.test(t)?t+(/[13678 0]$/.test(t)?'이다':'다'):t+(tailOf(t)?'이다':'다')
  if(m=t.match(/([가-힣]+)습니다$/)){const w=m[1],h=t.slice(0,-3);if(/지 않$/.test(h))return h+(/(좋|쉽|크|많|적|같|멀|춥|나쁘|아프|편하|안전하|예쁘)지 않$/.test(h)?'다':'는다');return h+(ADJ_T.test(w)||syl(w.at(-1))[2]===20?'다':'는다')}
  if(m=t.match(/([가-힣]+)습니까$/))return t.slice(0,-3)+(ADJ_T.test(m[1])||syl(m[1].at(-1))[2]===20?'냐':'냐')
  if(m=t.match(/([가-힣]+)니다$/)){const w=m[1];if(tailOf(w)!==17)return null;const b=setTail(w,0),h=t.slice(0,-2-w.length);if(/드리$/.test(b))return h+b.slice(0,-2)+'준다';return h+(isAdj(b)?b+'다':setTail(b,4)+'다')}
  if(m=t.match(/([가-힣]+)니까$/)){const w=m[1];if(tailOf(w)!==17)return /(으|이|[가-힣])니까$/.test(t)?t:null;return t.slice(0,-2-w.length)+setTail(w,0)+'냐'}
  if(m=t.match(/([가-힣0-9)"]*)(이에요|예요)$/)){const h=t.slice(0,-m[2].length);return h+(m[2]==='이에요'?'이야':'야')}
  if(say(/드릴게요$/,'줄게')||say(/드릴까요$/,'줄까')||say(/드려요$/,'줘')||say(/드리죠$/,'주지')||say(/죠$/,'지')||say(/지요$/,'지'))return t
  if(/(필|중|주|수|동)요$/.test(t))return t
  if(m=t.match(/([가-힣a-zA-Z0-9)"]+)요$/)){
    const w=t.slice(0,-1);if(/[가-힣]이$/.test(w)&&tailOf(w.slice(0,-1))&&!/(같|많|높|깊|없|굳|일찍|깜빡|엉덩|고양|어린|호랑|원숭|돌멩)이$/.test(w))return w.slice(0,-1);if(/[0-9"\u0002]이$/.test(w))return w.slice(0,-1)
    return w}
  return t
}
// "저" the speaker, not "저" over there.
const THERE='(?!(사람|분|팀|공|차|별|쪽|선수|골대|뒤|멀리|위|앞|거|번호|소리|표정|화면|옆|사진|구석|정도|말|얘기|나이|친구|형|동생|건물|가게|고양이|줄|때|안에|아래|밑|간판|버스|불빛|달)( |$|[은는이가을를도만의에로]))'
const ME=[[/제가/g,'내가'],[/저희/g,'우리'],[/저(는|도|를|만|한테|랑|보다|로|까지|부터|뿐|라도|밖에|처럼|네|야)(?![가-힣]*습)/g,'나$1'],[/제게/g,'내게'],[/제 (?=[^0-9])/g,'내 '],[/제(거|건|껀|걸)(?![가-힣])/g,'내$1'],[/저예요/g,'나예요'],[/저(이?)요/g,'나요'],[/저(입니|인|였|잖|거든|죠|일)/g,'나$1'],[new RegExp('저 '+THERE,'g'),'나 '],[/저(?=[.?!,~]|$)/g,'나']]
const START='(^|[^가-힣])'
const mine=t=>ME.reduce((s,[re,x])=>s.replace(new RegExp(START+re.source,'g'),(m,b,...r)=>b+(typeof x==='string'?x.replace('$1',r[0]||''):x)),t)
const people=t=>t.replace(/(^|[^가-힣])(한|두|세|네|몇) 분(?!의)/g,'$1$2 명').replace(/([가-힣]) 분(?=[이은을도만께한과 .?!,]|$)/g,(m,x)=>/[48]/.test(syl(x)[2])?x+' 사람':m).replace(/사람께/g,'사람한테').replace(/명께/g,'명한테').replace(/사람(이)?가/g,'사람이').replace(/드렸/g,'줬').replace(/드리려/g,'주려').replace(/드릴 /g,'줄 ').replace(/드린 /g,'준 ').replace(/드리(고|면|는|네|지)/g,'주$1').replace(/드려(?=[ .?!,]|$)/g,'줘').replace(/드려(도|야|서)/g,'줘$1').replace(/여쭤봐/g,'물어봐').replace(/여쭤보/g,'물어보').replace(/여쭤봅/g,'물어봅').replace(/여쭤봤/g,'물어봤').replace(/여쭤볼/g,'물어볼')
// Quoted words and what stands in brackets stay as they are. Returns null when any part cannot be turned.
function casual(text){
  if(/[가-힣] ?님|\(공지\)|안녕히|여러분|습니다만|십시오/.test(text))return null
  const keep=[],hide=text.replace(/"[^"]*"|\([^)]*\)/g,m=>'\u0001'+(keep.push(m)-1)+'\u0002')
  let t=people(mine(lower(hide)))
  t=t.split(/(?<=[.?!~,…]+)(?=\s|$)/).map(s=>{const m=s.match(/^(\s*)([\s\S]*?)([.?!~,…ㅋㅎㅠ]*(?:\s*[ㅋㅎㅠ]+)?(?:\s*\u0001\d+\u0002)?)$/);if(!m||!m[2])return s;const d=drop(m[2]);return d===null?'\u0003':m[1]+d+m[3]}).join('')
  if(/\u0003|(?<!아)니다(?=[ .?!,~]|$)|[가-힣](세요|습니까|십니)|(어|아|해|네|까|나|데|서|고|죠)요(?=[ .?!,~]|$)|저희/.test(t))return null
  return t.replace(/\u0001(\d+)\u0002/g,(m,i)=>keep[i])
}
// Half of the older men say "했어", the other half "했다".
const soften=t=>t.replace(/([가-힣]*(?:없|있)|[가-힣]+)다(?=[.!~ㅋㅎㅠ]|$)/g,(m,w)=>/(없|있)$/.test(w)||tailOf(w)===20&&!/겠$/.test(w)?w+'어':m).replace(/([가-힣])이다(?=[.!~ㅋㅎㅠ]|$)/g,(m,x)=>tailOf(x)?x+'이야':m)
/* ---------- the name, and what hangs on it ---------- */
const JOSA={가:'이',는:'은',를:'을',와:'과',랑:'이랑',로:'으로',야:'',아:''}
function named(text,by,staff){
  // Called by name and then told something: 선엽아, 나 비어 있었는데.
  const seen={up:[],down:[]}
  let t=text.replace(/(?<![가-힣])([가-힣]{2,3}) 님(이시네|이신데|이셨|이었|이에요|이(?=네|잖|죠|거든|랑|요|니까| )|은|을|과|으로)?/g,(m,n,j,at)=>{
    if(!(n in BORN)||n===by)return m
    if(elderBy(n,by)>0){seen.up.push(n);return titleFor(by,n)+(j||'')}
    seen.down.push(n);if(staff)return m
    const rest=text.slice(at+m.length);if(civilTo(by,n))return firstName(n)+'씨'+(j?{이시네:'네',이신데:'인데',이셨:'였',이었:'였',이에요:'예요',이:/^ /.test(rest)?'가':'',은:'는',을:'를',과:'와',으로:'로'}[j]??j:'');if(!j&&/^([,!]|\?$|$)/.test(rest))return shoutName(n);if(!j&&at===0&&/^ (저|제|나|내)/.test(rest))return shoutName(n)+','
    return plainName(n)+(j?{이시네:'네',이신데:'인데',이셨:'였',이었:'였',이에요:'예요',이:/^ /.test(rest)?'가':'',은:'는',을:'를',과:'와',으로:'로'}[j]:'')})
  // A bare name is no way to speak of an older man. The office keeps its lists as they are.
  if(!staff)t=t.replace(/(?<![가-힣])([가-힣]{2,3})(가|는|를|와|랑|로|야|아)?(?= (?!님|선수|코치|형)|[,.?!]|한테|에게|도 |만 |의 |$)/g,(m,n,j)=>{if(!(n in BORN)||n===by||n===COACH||elderBy(n,by)<1)return m;seen.up.push(n);return titleFor(by,n)+(j?JOSA[j]:'')})
  return {t,...seen}
}
/* ---------- politer still ---------- */
// Some lines in the books are plain to begin with. Nobody ends a sentence like that to an older man.
const lift=t=>t.split(/(?<=[.?!~]+)(?=\s|$)/).map(s=>s.replace(/([가-힣]+)([.?!~,ㅋㅎㅠ]*)$/,(m,w,p)=>/(요|죠|니다|니까|형님|형|넵|네네|시오|시다)$/.test(w)?m:/^(네|어)$/.test(w)?'네'+p:/[었았했갔왔됐봤겠샀졌]다$|(있|없|싶|같|좋|많)다$/.test(w)?w.slice(0,-1)+'습니다'+p:/이다$/.test(w)?w.slice(0,-2)+'입니다'+p:/[가-힣]지$/.test(w)&&!/(아버지|거지|편지|강아지|까지|이미지|단지)$/.test(w)?w.slice(0,-1)+'죠'+p:/(네|데|까|래|대|거든|잖아|[었았했갔왔됐봤겠샀졌있없]어|줘|해|봐|돼|아니야)$/.test(w)&&w.length>1&&!/(동네|그네|올해|이해|군데|상대|기대|반대|침대|노래|미래|모래|아래|원래)$/.test(w)?(w.endsWith('아니야')?w.slice(0,-1)+'에':w)+'요'+p:m)).join('')
function humble(t,by,to,r,st){
  const gap=elderBy(to,by),w=wordFor(by,to);if(!chatterIs(by,'busan')&&!/["\u2026]|\.\.\./.test(t))t=lift(t)
  t=t.replace(/^(네|ㅇ|ㅇㅇ|예)(?=[.,!~ ]|$)/,m=>m==='네'?'넵':'네').replace(/고마워요|고맙습니다/g,'감사합니다').replace(/미안해요|미안합니다/g,'죄송합니다').replace(/알겠어요/g,'알겠습니다').replace(/수고(하셨|했)(어요|습니다)/g,'고생하셨습니다').replace(/맞아요(?=[.!]|$)/g,'맞습니다').replace(/^아니요$/,'아닙니다')
  // A question without its mark is still a question.
  const asks=/(어떻게|누가|누구|뭐|뭘|왜|언제|어디|몇|무슨|어느|얼마|어때)/.test(t)
  if(gap>2&&!asks)t=t.replace(/([가-힣])어요(?=[.!~]|$)/g,(m,x)=>tailOf(x)===20||x==='없'||x==='있'?x+'습니다':m).replace(/(아니에요|아녜요)(?=[.!~]|$)/g,'아닙니다').replace(/([가-힣])(이에요|예요)(?=[.!~]|$)/g,(m,x)=>x==='아'?m:x==='거'?'겁니다':x+'입니다').replace(/([가-힣]*)해요(?=[.!~]|$)/g,(m,x)=>x+'합니다').replace(/돼요(?=[.!~]|$)/g,'됩니다')
  // "형님" is said out loud now and then, not in every line.
  if(st.said<2&&t.length<24&&!/[0-9"()]|님|형/.test(t)&&/[가-힣][.!?~]*$/.test(t)&&r()<(gap>2?.5:.3)){
    const p=/(니다|넵|네|요)([.!~]*)$/.test(t)
    if(/\?$/.test(t)){t=w+', '+t;st.said++}else if(p||chatterIs(by,'busan')){t=t.replace(/([.!~]*)$/,' '+w+'$1');st.said++}
  }
  return t
}
const chatterIs=(n,k)=>typeof FOLKS!=='undefined'&&FOLKS[n]?.[0]===k
/* One message. by: who writes it; prev and next: who spoke before and who speaks after; boss: the manager is being answered. st is shared by one exchange.
   Gives back the words and which way they go: 1 up, -1 down, 0 neither. */
function mind(by,text,{prev,next,boss},r,st={said:0}){
  if(!(by in BORN)||by===COACH)return [text,0]
  if(boss)return [named(text,by,true).t,0]
  const staff=OFFICE.includes(by),asked=text.match(/^([가-힣]{2,3}) 님(?=[ ,!?]|$)/)?.[1],about=text.match(/(?:^|[^가-힣])([가-힣]{2,3}) 님/)?.[1],real=n=>n&&n!==by&&n in BORN?n:null,to=real(asked)||(prev!==by&&prev)||(next!==by&&next)||real(about)||st.to?.[by]||null
  if(to)(st.to??={})[by]=to
  const {t,up,down}=named(text,by,staff),known=to&&to in BORN&&to!==COACH
  if(!staff&&!civilTo(by,known?to:null)&&!up.length&&(known?elderBy(by,to)>=0:!to&&elderBy(by,'임동균')>3)){const x=casual(t);if(x!==null)return [seeded(by+'soft')()<.5?soften(x):x,-1];if(down.length)return [text,0]}
  if(known&&elderBy(to,by)>0&&!/감독님/.test(t))return [staff?t:humble(t,by,to,r,st),1]
  return [!staff&&down.length&&!up.length?lower(t):t,up.length?1:0]
}
return {mind,plainTalk:casual,elderBy,titleFor,shoutName}
})()
