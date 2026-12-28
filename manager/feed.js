/* 모두의 풋살. A made-up futsal community that writes about the league, about us and about its own knees. Read only: it takes from the career and gives nothing back.
   Posts are written when the game's clock moves (a new match day, the morning of the match, the final whistle, the end of a season), are kept
   with the career as finished text, and are never written twice. What can be said is in feedbook.js. Rules only, no page code. */
const {feedOf,feedNew,feedSeen,feedHot,feedLikes,feedAgo,feedMine,feedTop,feedFacts,feedAdd,FEED_KEEP}=(()=>{
  const FEED_KEEP=30,MIX={us:.3,league:.25,daily:.25,merc:.1,rumor:.1},HOUR=60,NIGHT=[60,7*60]
  /* ---------- what is true today ----------
     Every number in a post comes from here, and nothing is in here that did not happen. */
  function feedFacts(c){
    const l=c.last,res=c.results||[],end=c.phase==='end',rows=c.roster?table(c):[],n=res.length,name=id=>clubName(id),sh=id=>clubOf(id).short
    const f={c,L:c.league,lg:LEAGUES[c.league],home0:!c.league,ground:GROUNDS[c.league],sz:rows.length,played:n,year:yearOf(c.season),newYear:c.season>1&&!n&&!end,rookie:c.season===1&&!n,end,run:c.run||0,hype:c.hype||0,month:dateAt(roomOf(c).now).getMonth()+1,rounds:c.days?.length||0}
    f.ran=Math.abs(f.run);f.leftR=f.rounds-n
    if(n){
      f.pl=1+rows.findIndex(x=>x.id===US);f.pts=rows[f.pl-1].pts;f.lead=rows[0].pts-f.pts;f.w=rows[f.pl-1].w;f.ll=rows[f.pl-1].l;f.dd=rows[f.pl-1].d;f.gf=rows[f.pl-1].gf;f.ga=rows[f.pl-1].ga
      f.first=f.pl===1;f.bottom=f.pl===f.sz;const t=rows.filter(x=>x.id!==US);f.t1=name(rows[0].id===US?rows[1].id:rows[0].id);f.t1s=sh(rows[0].id===US?rows[1].id:rows[0].id);f.b1=name(t.at(-1).id);f.b1s=sh(t.at(-1).id);f.b1p=1+rows.findIndex(x=>x.id===t.at(-1).id);f.top3=rows.slice(0,3).map(x=>x.id===US?'할라피뇨':sh(x.id)).join(', ');f.p1=rows[0].pts;f.p2=rows[1].pts;f.gap12=f.p1-f.p2
      f.leader=rows[0].id===US?'할라피뇨':sh(rows[0].id);const g=[...rows].sort((a,b)=>b.gf-a.gf)[0],d=[...rows].sort((a,b)=>a.ga-b.ga)[0];if(g.id!==US){f.gun=sh(g.id);f.gung=g.gf}if(d.id!==US){f.wall=sh(d.id);f.wallg=d.ga}
      // Runs of the other clubs, read off the results.
      const runs=t.map(x=>{let k=0;for(const day of [...res].reverse()){const m=day.find(q=>q[0]===x.id||q[1]===x.id);if(!m)break;const v=Math.sign(m[0]===x.id?m[2]-m[3]:m[3]-m[2]);if(!v||k&&Math.sign(k)!==v)break;k+=v}return [x.id,k]})
      const up=runs.sort((a,b)=>b[1]-a[1])[0],down=runs.at(-1);if(up[1]>2){f.hot=name(up[0]);f.hots=sh(up[0]);f.hotn=up[1]}if(down[1]<-2){f.cold=name(down[0]);f.colds=sh(down[0]);f.coldn=-down[1]}
      // Last round elsewhere.
      const others=res.at(-1).filter(m=>!m.includes(US)),wide=[...others].sort((a,b)=>Math.abs(b[2]-b[3])-Math.abs(a[2]-a[3]))[0];f.rd=n
      if(wide){const [h,a,x,y]=wide,win=x>y;f.ow=sh(win?h:a);f.ol=sh(win?a:h);f.own=name(win?h:a);f.oln=name(win?a:h);f.og=Math.max(x,y)+' : '+Math.min(x,y);f.ogap=Math.abs(x-y);const pw=1+rows.findIndex(r=>r.id===(win?h:a)),pl=1+rows.findIndex(r=>r.id===(win?a:h));f.shock=f.ogap&&n>3&&pl===1&&pw>f.sz/2;const most=[...others].sort((a,b)=>b[2]+b[3]-a[2]-a[3])[0];if(most[2]+most[3]>7){f.mh=sh(most[0]);f.ma=sh(most[1]);f.mg=most[2]+' : '+most[3];f.msum=most[2]+most[3]}const zero=others.find(m=>m[2]+m[3]===0);if(zero){f.zh=sh(zero[0]);f.za=sh(zero[1])}}
      f.three=res.slice(-3).map(d=>d.find(m=>m.includes(US))).reduce((a,m)=>a+(m[0]===US?m[2]:m[3]),0);f.dry=n>2&&f.three<3
      f.titleRace=n>=f.rounds/2&&f.pl<4&&f.lead<5;f.drop=c.league>0&&n>=f.rounds/2&&f.pl>=f.sz-1
    }
    if(l&&(n||c.cup?.stages.length)){
      const o=l.score[0],t=l.score[1],goals=l.goals||[],by={};goals.forEach(g=>{if(g.side===0&&member(g.name))by[g.name]=(by[g.name]||0)+1})
      Object.assign(f,{lv:sh(l.vs),lvn:name(l.vs),g:o+' : '+t,gr:t+' : '+o,win:l.result==='w',draw:l.result==='d',loss:l.result==='l',gap:o-t,big:o-t>3,bigl:o-t<-3,close:Math.abs(o-t)===1,clean:!t&&l.result==='w',nil:!o,goalsN:o,fans:l.fans,saves:l.saves?.[0]||0,foeSaves:l.saves?.[1]||0,red:l.cards?.r.length||0,yel:l.cards?.y.length||0,derby:(l.wasFoe||0)>=40,foeRough:hasHabit(l.vs,'rough'),foeFair:hasHabit(l.vs,'fair'),foeProtest:hasHabit(l.vs,'protest')})
      let at=0,low=0,high=0;for(const g of goals){at+=g.side?-1:1;low=Math.min(low,at);high=Math.max(high,at)};f.come=o>t&&low<0;f.thrown=o<t&&high>0;if(f.come)f.behind=-low
      const lastGoal=goals.at(-1);f.late=!!lastGoal&&lastGoal.side===0&&o-t===1&&!l.pens&&Math.max(0,...goals.map(g=>+(String(g.at).match(/\d+/)||[0])[0]))>=(l.brk||900)/60*2-3
      const hat=Object.entries(by).filter(x=>x[1]>2).sort((a,b)=>b[1]-a[1])[0];if(hat){f.hn=hat[0];f.hk=hat[1]}const two=Object.entries(by).filter(x=>x[1]===2)[0];if(two)f.br=two[0]
      if(l.mom?.side===0&&member(l.mom.name)&&l.mom.name!==COACH){f.mm=l.mom.name;f.mk=l.mom.mark}
      if(l.pens){f.pens=l.pens[0]+' : '+l.pens[1];f.pw=l.pens[0]>l.pens[1]}
      if(!l.cup&&!l.po&&n>2&&l.before!==l.after){f.from=l.before;f.to=l.after;f.rise=l.after<l.before;f.fall=l.after>l.before}
      const m=(l.mercs||[]).filter(x=>x.share>.12),star=[...m].sort((a,b)=>b.g-a.g)[0];f.mercN=m.length;if(star){const q=mercOf(star.id);f.mq=q.name;f.mj=q.job;f.mg2=star.g}
      if(l.foe?.g){const q=mercOf(l.foe.id);f.fq=q.name;f.fg=l.foe.g}
      if(l.cup){f.cupd=1;f.cs=CUP_ROUNDS[l.cup.stage];f.cn=CUP_ROUNDS[l.cup.stage+1]||'';f.cwin=l.cup.won;f.giant=l.cup.won&&l.cup.up>0;f.upset=!l.cup.won&&l.cup.up<0;f.cfinal=l.cup.stage===4}else{f.leagueDay=!l.po;f.tall=!l.po&&f.win&&gapOf(c,l.vs)>1}
      f.po=!!l.po
      if(l.few)f.few=l.few.m
    }
    if(c.cup){const q=c.cup,st=q.stages.at(-1);f.inCup=q.at<5&&(!q.out&&q.out!==0)&&!q.won;f.cupNext=q.at<5?CUP_ROUNDS[q.at]:'';if(st){f.cupAt=CUP_ROUNDS[q.stages.length-1];const kill=st.map(m=>{const w=cupWinner(m),o=m[0]===w?m[1]:m[0];return [w,o,leagueOf(c,o)-leagueOf(c,w),m]}).filter(x=>x[2]>0&&x[0]!==US&&x[1]!==US)[0];if(kill){f.kw=name(kill[0]);f.kl=name(kill[1]);f.kwL=LEAGUES[leagueOf(c,kill[0])];f.klL=LEAGUES[leagueOf(c,kill[1])]}const p=st.find(m=>m[4]&&!m.includes(US));if(p){f.ph=sh(p[0]);f.pa=sh(p[1]);f.pp=p[4].join(' : ')}}
      if(q.champion&&q.champion!==US)f.champ=name(q.champion);f.cupWon=!!q.won;f.cupOut=q.out!=null?CUP_ROUNDS[q.out]:'';if(q.draw&&q.at<5){const m=q.draw.find(x=>x.includes(US));if(m){const o=m.find(x=>x!==US);f.cv=name(o);f.cvs=sh(o);f.cup2=leagueOf(c,o)-c.league}const big=q.draw.find(m=>!m.includes(US)&&leagueOf(c,m[0])===2&&leagueOf(c,m[1])===2);if(big){f.dh=sh(big[0]);f.da=sh(big[1])}}}
    if(!end&&c.phase!=='result'&&c.days){const v=rivalOf(c);f.nv=sh(v);f.nvn=name(v);f.nvnote=clubOf(v).note;f.cupNow=!!c.cupDay&&!c.cupDay.pre;f.poNow=!!c.po;f.nderby=grudgeV(c,v)>=40;if(n&&!c.cupDay&&!c.po){f.npl=1+rows.findIndex(x=>x.id===v);const past=res.flat().filter(m=>m.includes(US)&&m.includes(v)).at(-1);if(past){const a=past[0]===US?[past[2],past[3]]:[past[3],past[2]];f.h2h=a.join(' : ');f.h2w=a[0]>a[1];f.h2l=a[0]<a[1]}
        const o=c.days[c.round]?.filter(m=>!m.includes(US)).sort((a,b)=>rows.findIndex(x=>x.id===a[0])+rows.findIndex(x=>x.id===a[1])-rows.findIndex(x=>x.id===b[0])-rows.findIndex(x=>x.id===b[1]))[0];if(o){f.nh=sh(o[0]);f.na=sh(o[1])}}
      const w=weatherOf(c);f.rain=w.rain&&!groundOf(c).inside&&w.temp>0;f.snow=w.rain&&!groundOf(c).inside&&w.temp<1;f.temp=w.temp;f.freeze=w.temp<1;f.boil=w.temp>27;f.hour=hourOf(c);f.early=f.hour<9;f.place=groundOf(c).name;f.outside=!groundOf(c).inside}
    // Our own scorers. Nobody outside keeps count of the others.
    const s=Object.entries(c.goals||{}).filter(x=>member(x[0])).sort((a,b)=>b[1]-a[1]);if(s[0]?.[1]>3){f.s1=s[0][0];f.s1g=s[0][1];if(s[1]&&s[0][1]-s[1][1]<2){f.s2=s[1][0];f.s2g=s[1][1]}}
    f.hurt=Object.keys(c.hurt||{}).length
    if(c.vibe&&c.vibe.was!=null&&!end){f.vibe=c.vibe.now;f.vUp=c.vibe.now-c.vibe.was>5;f.vDown=c.vibe.now-c.vibe.was<-5}
    f.feud=(c.issues||[]).some(i=>i.who.length>1&&!i.vow);f.trust=c.trust;f.shaky=c.trust<30;f.solid=c.trust>74;f.broke=c.money<0;f.rich=c.money>(c.league?320:60)
    const chest=inSlot(c,'chest')[0]?.s,new1=dealsOn(c).map(d=>d.s).at(-1);if(chest&&!chest.family)f.chest=chest.name;if(new1&&!new1.family){f.sp=new1.name;f.spk=new1.id}
    f.shape=FORMATIONS[c.plan.shape]?.name;f.style=STYLES[c.plan.style]?.[0]
    const yes=!end&&n>f.rounds/2?pollOf(c).by:null;if(yes){f.yes=yes[2];f.no=yes[0]}
    if(end&&c.verdict){const v=c.verdict;Object.assign(f,{vk:v.kind,vpl:v.place,vw:v.row?.w,vl:v.row?.l,vd:v.row?.d,vlg:LEAGUES[v.league],up:LEAGUES[v.league+1]||'',dn:LEAGUES[v.league-1]||'',one:v.place===1});if(rows[0]&&rows[0].id!==US)f.winner=name(rows[0].id)}
    if(f.newYear){const p=c.past?.at(-1);if(p)f.was={up:p.kind==='up',down:p.kind==='down',champion:p.kind==='champion',place:p.place}}
    f.titles=(c.titles||[]).length;f.cups=(c.cups||[]).length
    f.mk0=c.season+'-'+(c.gc?.mem?.k||0);f.mk1=c.season+'-'+((c.gc?.mem?.k||0)-1);return f
  }

  /* ---------- one post ---------- */
  const fill=(t,v)=>t.replace(/\{(\w+)(?:\|([^/}]+)\/([^}]+))?\}/g,(m,k,a,b)=>{const x=v[k];if(x===undefined||x==='')return '\u0001';if(!a)return x;const w=String(x),n='영일이삼사오육칠팔구'[w.at(-1)];return n?w+josa(n,a,b).slice(1):josa(w,a,b)})
  const spoken=(d,n,k)=>{const s=d.said[n];return s&&(!k||s.k===k)?s:null}
  const span=m=>m<2*DAY?'어제':m<12*DAY?Math.round(m/DAY)+'일 전':m<56*DAY?Math.round(m/DAY/7)+'주 전':Math.round(m/DAY/30)+'달 전'
  function eligible(c,d,p,f,slot){
    if(!(' '+p.at+' ').includes(' '+slot+' '))return null
    const key=p.once?p.once(f):/^(now|next|now next)$/.test(p.at)?(p.tp||p.id)+'@'+f.mk0:'';if(key&&d.done.includes(key))return null
    const v={...f};if(p.if){const got=p.if(f,(n,k)=>spoken(d,n,k));if(!got)return null;if(typeof got==='object')Object.assign(v,got)}
    if(v.old){v.ago=span(roomOf(c).now-v.old.t);v.oldh=v.old.h}
    return {p,v,key}
  }
  // Nobody is everywhere at once, and nobody answers himself unless he means to.
  const crowd=(n,r,not)=>{const out=[];while(out.length<n){const x=pickOne(NICKS,r);if(!not.includes(x)&&!out.includes(x))out.push(x)}return out}
  function write(c,d,x,t,r){
    const {p,v,key}=x,u=d.used[p.id],turn=(u?.[1]??Math.floor(r()*7))+1,recent=d.items.slice(-5).map(i=>i.n)
    const names=p.n.split(','),free=names.filter(n=>!recent.includes(n)),pick=v.by||pickOne(free.length?free:names,r),nick=pick==='*'?crowd(1,r,recent)[0]:pick
    const h=fill(p.h[turn%p.h.length],v),b=fill(p.x[turn%p.x.length],v);if((h+b).includes('\u0001'))return null
    // An answer comes with what it answers: 글쓴이 and + belong to the line above them.
    const bare=n=>n.replace(/[!+]/g,''),sets=[];for(const [n,s] of p.r){const q=[n,fill(s,v)];if((bare(n)==='글쓴이'||n.includes('+'))&&sets.length)sets.at(-1).push(q);else sets.push([q])}
    const whole=sets.filter(l=>l.every(([n,s])=>(bare(n)!==nick||nick==='익명')&&!s.includes('\u0001'))),must=whole.filter(l=>l.some(q=>q[0].includes('!'))),keep=[...must];let room=(r()<.62?3:2)-must.flat().length;for(const l of mix(whole.filter(l=>!must.includes(l)),r))if(room>0&&l.length<=room+1){keep.push(l);room-=l.length}
    const said=whole.filter(l=>keep.includes(l)).flat()
    if(said.length<2)return null
    const used=[nick],who=n=>{n=bare(n);if(n==='글쓴이')return nick;if(n==='*'){const q=crowd(1,r,used)[0];used.push(q);return q}used.push(n);return n}
    const us=/할라피뇨/.test(h)||p.k==='us',hot=(p.hot||1)*(us?1.12:1),likes=Math.max(2,Math.round((5+95*r()**1.9)*hot)),talkers=Math.max(said.length+1,Math.round(likes*(.22+.85*r()*(p.fight?1.5:1))))
    let top=Math.max(3,Math.round(likes*(.42+.35*r())))
    const list=said.map(([n,s])=>{const q=[who(n),s,top,bare(n)==='글쓴이'?1:0];top=Math.max(1,Math.round(top*(.55+.35*r())));return q})
    // The answer belongs under what it answers, so the order stays as written; the thumbs go down the list all the same.
    const m={i:++d.seq,t,k:p.k,b:p.cat,n:nick,h,x:b,c:list,u:likes,r:talkers,p:p.id};if(us)m.us=1
    d.items.push(m);d.used[p.id]=[d.seq,turn];if(key)d.done=[...d.done,key].slice(-70);for(const k in d.mix)d.mix[k]*=.965;d.mix[p.k]+=1
    if(p.mem){const q=typeof p.mem==='function'?p.mem(v):p.mem;if(q)d.said[nick]={k:q,t,s:c.season,h,m:f0(v),...(p.memv?p.memv(v):{})}}
    if(p.forget)delete d.said[nick]
    return m
  }
  const f0=v=>v.mk0
  function pickPost(c,d,f,slot,r,only){
    const sum=Object.values(d.mix).reduce((a,b)=>a+b,0),want=only?[only]:Object.keys(MIX).map(k=>[k,MIX[k]*(sum+1)-d.mix[k]+.55*r()]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
    for(const k of want){
      const l=POSTS.filter(p=>p.k===k).map(p=>eligible(c,d,p,f,slot)).filter(Boolean).map(x=>{const u=d.used[x.p.id],age=u?d.seq-u[0]:999;return age<(x.p.rest||(/^now/.test(x.p.at)&&!/pre/.test(x.p.at)?12:34))?null:[x,(x.p.w||1)*(x.v.old?3:1)*Math.min(1,.12+age/160)*(.25+r())]}).filter(Boolean).sort((a,b)=>b[1]-a[1])
      if(l.length)return l.slice(0,4).map(x=>x[0])
    }
    return null
  }
  // Times of day at which people really are on such a site.
  const times=(n,a,b,r)=>[...Array(n)].map(()=>{let t=a+Math.floor(r()*Math.max(1,b-a));const m=t%DAY;if(m>NIGHT[0]&&m<NIGHT[1]&&r()<.85)t=Math.min(b,t+6*HOUR);return t}).sort((x,y)=>x-y)
  function batch(c,d,slot,ts,r,kinds=[]){
    const f=feedFacts(c);let n=0;ts.forEach((t,i)=>{const l=pickPost(c,d,f,slot,r,kinds[i])||pickPost(c,d,f,slot,r);if(l)for(const x of l)if(write(c,d,x,t,r)){n++;break}})
    d.items.sort((x,y)=>x.t-y.t||x.i-y.i);d.items=d.items.slice(-FEED_KEEP);return n
  }
  const luck=(c,x)=>seeded(c.id+'feed'+roomKey(c,x)+(c.feed?.seq||0))
  // Fifteen posts are there when somebody first looks in, in a new career as well as in one from before there was a site.
  function feedOf(c){
    if(c.feed)return c.feed
    const d=c.feed={v:1,seq:0,read:0,items:[],used:{},done:[],said:{},mix:{us:0,league:0,daily:0,merc:0,rumor:0}},now=roomOf(c).now
    batch(c,d,c.phase==='end'?'end':'pre',times(15,now-4*DAY,now-9,luck(c,'0')),luck(c,'1'));return d
  }
  const feedNew=c=>{const d=feedOf(c);return d.items.filter(m=>m.i>d.read).length}
  const feedSeen=c=>{const d=feedOf(c),was=d.read;d.read=d.seq;return was}

  // Posts from another book, in the order they are handed over, under the same rules as all others.
  function feedAdd(c,posts,f,slot,ts,r){const d=feedOf(c);for(const t of ts)for(const p of posts){const x=eligible(c,d,p,f,slot);if(x&&!(d.seq-(d.used[p.id]?.[0]??-99)<(p.rest||1))&&write(c,d,x,t,r))break}d.items.sort((x,y)=>x.t-y.t||x.i-y.i);d.items=d.items.slice(-FEED_KEEP)}

  /* ---------- the clock ---------- */
  ONSTEP.push((c,what,x)=>{
    if(onWorld(c)||what==='home'){if(what==='match'&&x)c.last.few=null;if(typeof worldFeed==='function')worldFeed(c,what);return}
    if(!/^(day|ready|match|end|term)$/.test(what))return
    if(what==='match'&&x){const all=x.filter(p=>member(p.name)&&p.name!==COACH&&c.day.come.includes(p.name)).map(p=>Math.round((p.minutes||0)/480)).filter(m=>m<7);c.last.few=all.length?{m:Math.min(...all)}:null}
    const born=!c.feed,d=feedOf(c);if(born&&what==='day')return
    const now=roomOf(c).now
    if(what==='day'){
      // The day after the match, then the last days before the next. However long the gap, that is all that is ever written.
      const on=c.gc.mem.on,r=luck(c,'day'),a=on?on+DAY+8*HOUR:now-5*DAY,b=Math.max(on?on+3*DAY:0,now-4*DAY),long=now-a>6*DAY
      if(on&&c.last&&now-a>DAY&&c.results.length+(c.cupTally?1:0))batch(c,d,'next',times(long?3:2,a,Math.min(on+3*DAY,now-DAY/2),r),r,['us'])
      batch(c,d,'pre',times(long||!on?7:3,Math.min(b,now-DAY),now-7,r),r)
    }
    if(what==='ready'){const r=luck(c,'ready');batch(c,d,'day',times(2,Math.min(now-50,Math.max(now-9*HOUR,now-now%DAY+6*HOUR)),now-4,r),r)}
    if(what==='match'){const r=luck(c,'match'),whistle=Math.max(now-24,Math.max(0,...d.items.map(m=>m.t)));batch(c,d,'now',times(4,Math.min(whistle,now-3),now,r),r,['us','us',r()<.5?'league':'us'])}
    if(what==='end'){const r=luck(c,'end');batch(c,d,'end',times(8,now-30*HOUR,now-6,r),r,['us','us','league'])}
    if(what==='term'&&c.term?.won){const r=luck(c,'term');batch(c,d,'voted',times(2,now-90,now-3,r),r,['us','us'])}
  })

  /* ---------- how it reads on the page ---------- */
  // Thumbs and replies come in over the first day. Only the game's clock moves them.
  const warm=(c,m)=>.3+.7*(1-Math.exp(-Math.max(0,roomOf(c).now-m.t)/420))
  const feedLikes=(c,m)=>{const w=warm(c,m);return {u:Math.max(1,Math.round(m.u*w)),r:Math.max(m.c.length,Math.round(m.r*w)),c:m.c.map(x=>Math.max(1,Math.round(x[2]*w)))}}
  const heat=(c,m)=>{const q=feedLikes(c,m);return (q.u+1.6*q.r)/(1+Math.max(0,roomOf(c).now-m.t)/DAY/2.2)**1.15}
  const feedHot=c=>[...feedOf(c).items].map(m=>[m,heat(c,m)]).sort((a,b)=>b[1]-a[1]||b[0].i-a[0].i)
  const feedMine=c=>feedOf(c).items.filter(m=>m.us)
  // The one line in the office: ours first, unless something else is far ahead.
  const feedTop=c=>{const l=feedHot(c),u=l.find(x=>x[0].us);return (u&&u[1]>l[0][1]*.3?u:l[0])?.[0]||null}
  const feedAgo=(c,t)=>{const m=Math.max(0,roomOf(c).now-t);if(m<1)return '방금';if(m<60)return m+'분 전';if(m<DAY)return Math.floor(m/60)+'시간 전';if(m<7*DAY)return Math.floor(m/DAY)+'일 전';const d=dateAt(t);return (d.getMonth()+1)+'월 '+d.getDate()+'일'}
  return {feedOf,feedNew,feedSeen,feedHot,feedLikes,feedAgo,feedMine,feedTop,feedFacts,feedAdd,FEED_KEEP}
})()
