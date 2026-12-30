/* Optional account-based career backups. Realtime versus remains untouched. */
const JFCCloud=(()=>{
  const URL='https://oxfulfkyexixpqwymcwl.supabase.co',KEY='sb_publishable_ktuf9FaBpztLrvz1A3Nrew_bjbgNQ2f',TABLE='jfc_cloud_careers',
    SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0',
    REDIRECT='https://kyunpapa.github.io/github.io/manager/',
    META='jfc-cloud-links-v1',HINT='jfc-cloud-account-v1',SESSION='jfc-cloud-session';
  let db=null,opening=null,user=null,notice='',remote=[],busy=false,loaded=false,recovery=false,draftEmail='',timer=null,flushing=false,again=false;
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
  const links=()=>read(META,{}),hint=()=>read(HINT,null),active=()=>location.hash==='#cloud';
  const get=id=>links()[id],valid=id=>/^[\w-]{4,24}$/.test(id);
  function set(id,value){if(!valid(id))return false;const l=links();if(value)l[id]=value;else delete l[id];return write(META,l)}
  const device=()=>/iPhone/i.test(navigator.userAgent)?'iPhone':/iPad/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'iPad':/Android/i.test(navigator.userAgent)?'Android':/Mac/i.test(navigator.userAgent)?'Mac':/Windows/i.test(navigator.userAgent)?'Windows':'웹 브라우저';
  const local=id=>saves().find(c=>c.id===id),same=(l,owner)=>l&&l.owner===owner;
  // Offline edits remain marked until a successful, version-checked upload.
  function changed(c){
    const l=get(c.id),owner=hint();
    if(c.lab||!owner||!same(l,owner))return;
    if(set(c.id,{...l,dirty:true,seq:(l.seq||0)+1,localAt:c.at}))schedule();
  }
  function schedule(delay=650){clearTimeout(timer);timer=setTimeout(()=>flush(),delay)}
  function auth(session){
    const prev=user?.id;user=session?.user||null;
    if(user){write(HINT,user.id);if(prev!==user.id){remote=[];loaded=false;
      for(const [id,l] of Object.entries(links())){const c=local(id);if(c&&same(l,user.id)&&!l.dirty&&c.at!==l.localAt)set(id,{...l,dirty:true,seq:(l.seq||0)+1,localAt:c.at})}
    }schedule(0)}
    else{write(HINT,null);remote=[];loaded=false}
  }
  function sdk(){
    if(window.supabase?.createClient)return Promise.resolve(window.supabase);
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=SDK;script.async=true;script.crossOrigin='anonymous';
      const fail=()=>{clearTimeout(timeout);script.remove();reject(new Error('클라우드 연결 모듈을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.'))};
      const timeout=setTimeout(fail,15000);script.onerror=fail;
      script.onload=()=>{clearTimeout(timeout);window.supabase?.createClient?resolve(window.supabase):fail()};
      document.head.append(script);
    })
  }
  async function connect(){
    if(db)return db;if(opening)return opening;
    opening=(async()=>{
      const s=await sdk();db=s.createClient(URL,KEY,{auth:{storageKey:SESSION,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      db.auth.onAuthStateChange((event,session)=>{
        if(event==='PASSWORD_RECOVERY')recovery=true;
        auth(session);
        if(event!=='TOKEN_REFRESHED'&&(session||event==='SIGNED_OUT'))setTimeout(()=>{if(active()&&!busy){render();if(user&&!recovery)refresh()}},0);
      });
      const {data,error}=await db.auth.getSession();if(error)throw error;auth(data.session);return db;
    })();
    try{return await opening}catch(e){db=null;throw e}finally{opening=null}
  }
  const why=e=>e?.code==='23505'?'같은 커리어가 이미 클라우드에 있습니다.':e?.code==='42501'?'로그인 또는 저장 권한을 확인해 주세요.':/rate limit|over_email_send_rate_limit/i.test(e?.message||'')?'인증 메일을 너무 자주 요청했습니다. 잠시 후 다시 시도해 주세요.':/email address.*not authorized|email address not authorized/i.test(e?.message||'')?'현재 인증 메일은 프로젝트 팀 이메일만 받을 수 있습니다.':/invalid login credentials/i.test(e?.message||'')?'이메일 또는 비밀번호를 확인해 주세요.':/email not confirmed/i.test(e?.message||'')?'이메일 인증을 완료한 후 로그인해 주세요.':/already registered/i.test(e?.message||'')?'이미 등록된 이메일입니다. 로그인해 주세요.':/password/i.test(e?.message||'')?'비밀번호를 확인해 주세요. 8자 이상을 권장합니다.':'클라우드 연결에 실패했습니다. 로컬 세이브는 유지됩니다.';
  function msg(s){notice=s;if(active()){const e=document.getElementById('cloudNotice');if(e)e.textContent=s}}
  const saveBody=c=>{const {unsaved,...data}=c;return data};
  async function upload(c,owner,rev){
    if(!user||user.id!==owner)throw new Error('로그인이 필요합니다.');
    const body={save:saveBody(c),device:device()};
    const qry=rev===0?db.from(TABLE).insert({user_id:owner,career_id:c.id,...body}):
      db.from(TABLE).update(body).eq('user_id',owner).eq('career_id',c.id).eq('revision',rev);
    const {data,error}=await qry.select('career_id,revision,device,updated_at').maybeSingle();
    if(error){if(error.code==='23505')return null;throw error}return data;
  }
  async function syncOne(id,owner){
    const l=get(id),c=local(id);
    if(!same(l,owner)||!l.dirty||l.conflict||!c||c.lab)return;
    try{
      const row=await upload(c,owner,l.rev);
      // Never apply an old response to a newly linked account or revision.
      const now=get(id);if(!same(now,owner)||now.rev!==l.rev)return;
      if(!row){set(id,{...now,conflict:true});msg('다른 기기에서 진행된 내용이 있습니다. 클라우드 저장 화면에서 버전을 선택해 주세요.');return}
      const newer=now.seq!==l.seq;
      set(id,{...now,rev:row.revision,dirty:newer,conflict:false,syncedAt:row.updated_at,localAt:newer?now.localAt:c.at});
      if(newer)again=true;else if(active())notice='클라우드에 저장했습니다.';
      if(active()){const i=remote.findIndex(r=>r.career_id===id),snapshot={...row,save:saveBody(c)};if(i<0)remote.push(snapshot);else remote[i]=snapshot}
    }catch(e){msg(why(e))}
  }
  async function flush(){
    if(flushing){again=true;return}
    if(!hint()||navigator.onLine===false)return;
    flushing=true;
    try{
      await connect();const owner=user?.id;if(!owner||recovery)return;
      for(const [id,l] of Object.entries(links())){if(!user||user.id!==owner)break;if(same(l,owner)&&l.dirty&&!l.conflict)await syncOne(id,owner)}
    }catch(e){msg(why(e))}
    finally{flushing=false;if(again){again=false;schedule(100)}if(active()&&!busy)render()}
  }
  async function fetchRows(){
    if(!user)throw new Error('로그인이 필요합니다.');
    const owner=user.id,{data,error}=await db.from(TABLE).select('career_id,revision,device,updated_at,save').eq('user_id',owner).order('updated_at',{ascending:false});
    if(error)throw error;if(user?.id!==owner)throw new Error('로그인이 변경되었습니다.');
    return data||[];
  }
  async function refresh(){
    if(busy||!user||recovery)return;
    busy=true;render();
    try{remote=await fetchRows();loaded=true;
      for(const [id,l] of Object.entries(links())){if(!same(l,user?.id))continue;const r=remote.find(x=>x.career_id===id);
        if(r&&r.revision!==l.rev||!r&&l.rev>0)set(id,{...l,conflict:true})}
    }
    catch(e){notice=why(e)}
    finally{busy=false;if(active())render()}
  }
  const conflict=(c,l,r)=>same(l,user?.id)&&(l.conflict||r&&r.revision!==l.rev||loaded&&!r&&l.rev>0);
  const matchActive=()=>typeof tie!=='undefined'&&tie&&k>0&&k<TOTAL;
  async function link(id,force=false){
    if(!user||matchActive()){msg('진행 중인 경기를 종료한 뒤 저장을 연동해 주세요.');return}
    const c=local(id);if(!c||c.lab)return;
    const owner=user.id,l=get(id),row=remote.find(r=>r.career_id===id);
    if(!loaded){msg('먼저 클라우드 목록을 새로고침해 주세요.');return}
    if(row&&(!same(l,owner)||l.rev!==row.revision||l.conflict)){
      if(!force){msg('클라우드에 이미 저장된 커리어가 있습니다. 불러오거나 내 기기의 버전으로 바꾸기를 선택해 주세요.');return}
      if(!confirm('클라우드의 기존 진행 상황을 이 기기의 세이브로 바꿀까요? 현재 클라우드 기록은 복구할 수 없습니다.'))return;
    }
    if(row&&!force&&same(l,owner)&&l.rev===row.revision){
      if(!set(id,{...l,dirty:true,seq:(l.seq||0)+1,localAt:c.at}))throw Error('local storage unavailable');
    }else{
      // New association is never auto-selected on another account.
      if(!row&&!same(l,owner)&&!confirm('이 커리어를 현재 계정의 클라우드에 자동 저장할까요?'))return;
      if(!row&&same(l,owner)&&l.rev>0&&!confirm('클라우드에 이 커리어가 없습니다. 현재 기기의 저장으로 다시 만들까요?'))return;
      if(!set(id,{owner,rev:row?.revision??0,dirty:true,seq:(l?.seq||0)+1,localAt:c.at,conflict:false}))throw Error('local storage unavailable');
    }
    await flush();await refresh();
  }
  async function download(id){
    if(!user||matchActive()){msg('진행 중인 경기를 종료한 뒤 불러와 주세요.');return}
    const owner=user.id,shown=remote.find(r=>r.career_id===id);if(!shown)return;
    // Read again: a handoff never restores a version that became stale while the screen was open.
    const {data:row,error}=await db.from(TABLE).select('career_id,revision,device,updated_at,save').eq('user_id',owner).eq('career_id',id).maybeSingle();
    if(error)throw error;if(!row||user?.id!==owner){msg('클라우드 저장이 변경되었습니다. 목록을 새로고침해 주세요.');return}
    const data=readSave(saveText(row.save)),old=local(id);
    if(!data){msg('이 버전에서는 클라우드 저장을 읽을 수 없습니다. 게임을 최신 버전으로 업데이트해 주세요.');return}
    if(!old&&!data.over&&saves().filter(c=>!c.over).length>=SLOTS){msg('이 기기의 저장 칸이 다 찼습니다. 기존 커리어를 파일로 백업한 뒤 저장 칸을 비워 주세요.');return}
    if(old&&!confirm('현재 기기의 '+old.name+' 감독 세이브를 클라우드 버전으로 바꿀까요? 저장되지 않은 로컬 진행은 사라집니다.'))return;
    const prior=saves();if(!keep([data,...prior.filter(x=>x.id!==id)])){keep(prior);msg('이 기기에 저장할 수 없습니다. 기존 로컬 세이브는 유지됩니다.');return}
    if(!set(id,{owner,rev:row.revision,dirty:false,conflict:false,seq:0,localAt:data.at,syncedAt:row.updated_at})){
      keep(prior);msg('이 기기에 연동 정보를 저장할 수 없습니다. 기존 로컬 세이브는 유지됩니다.');return
    }
    leaveTie();career=data;location.hash='office';
  }
  const summary=c=>{try{return roundOfSave(c)}catch{return '커리어'}};
  const stamp=t=>{try{return new Date(t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch{return ''}};
  const btn=(action,id,label,primary=false)=>'<button type="button" class="'+(primary?'primary':'second')+'" data-cloud="'+action+'" data-id="'+esc(id)+'">'+label+'</button>';
  function render(){
    if(!active())return;const box=$('career');if(!box)return;
    const backTo=career?'menu':'load',backLabel=career?'메뉴':'불러오기';
    const head=inner('클라우드 저장',backTo,backLabel),status='<p id="cloudNotice" role="status" class="hint cloud-notice">'+esc(notice)+'</p>';
    if(!user){
      box.innerHTML=head+card('계정 연결','<p>같은 이메일 계정으로 로그인하면 다른 기기에서 커리어를 이어서 할 수 있습니다. 로컬 저장과 파일 백업은 그대로 유지됩니다.</p><p class="hint">처음 계정을 만들 때 이메일 인증이 필요합니다.</p><form id="cloudAuth" class="cloud-form"><label>이메일<input name="email" type="email" autocomplete="email" placeholder="이메일 주소" value="'+esc(draftEmail)+'" required></label><label>비밀번호<input name="password" type="password" autocomplete="current-password" placeholder="8자 이상" minlength="8" required></label><button class="primary full" type="submit" data-auth="login">로그인</button><button class="second full" type="submit" data-auth="signup">계정 만들기</button><button class="second full" type="button" id="cloudReset">비밀번호 재설정</button></form>'+status,'cloud-card');
      const form=$('cloudAuth');form.onsubmit=e=>{e.preventDefault();authAction(e.submitter?.dataset.auth||'login',form)};
      $('cloudReset').onclick=()=>authAction('reset',form);return;
    }
    if(recovery){
      box.innerHTML=head+card('새 비밀번호','<form id="cloudNewPassword" class="cloud-form"><label>새 비밀번호<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><button type="submit" class="primary full">비밀번호 변경</button></form>'+status,'cloud-card');
      $('cloudNewPassword').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,p=f.elements.password.value;f.elements.password.value='';try{const {error}=await db.auth.updateUser({password:p});if(error)throw error;recovery=false;notice='비밀번호를 변경했습니다.';render();refresh()}catch(err){msg(why(err))}};return;
    }
    const localList=saves().filter(c=>!c.lab),owner=user.id;
    const localHtml=localList.map(c=>{
      const l=get(c.id),r=remote.find(row=>row.career_id===c.id),linked=same(l,owner),trouble=conflict(c,l,r),state=trouble?'버전 확인 필요':linked?(l.dirty?'저장 대기':'자동 저장 연결됨'):r?'클라우드 세이브 있음':'이 기기에만 저장';
      const actions=(trouble||r&&!linked)&&r?btn('download',c.id,'클라우드 불러오기',true)+btn('force',c.id,'내 기기 버전 저장'):btn(trouble?'force':'link',c.id,trouble?'클라우드 다시 연결':linked?'지금 동기화':'자동 저장 연결',true);
      return '<div class="cloud-entry"><div class="cloud-entry-top"><div><b>'+esc(c.name)+' 감독</b><span>'+esc(summary(c))+'</span></div><small class="'+(trouble?'warnHint':linked&&!l.dirty?'cloud-good':'')+'">'+state+'</small></div><p class="hint">로컬 저장 '+esc(stamp(c.at))+(linked&&l.syncedAt?' · 동기화 '+esc(stamp(l.syncedAt)):'')+'</p><div class="cloud-actions">'+actions+(linked?btn('unlink',c.id,'연동 해제'):'')+'</div></div>'
    }).join('');
    const cloudHtml=remote.map(r=>'<div class="cloud-entry"><div class="cloud-entry-top"><div><b>'+esc(r.save?.name||'커리어')+' 감독</b><span>'+esc(summary(r.save))+'</span></div><small class="cloud-good">'+esc(r.device||'기기')+'</small></div><p class="hint">클라우드 저장 '+esc(stamp(r.updated_at))+'</p><div class="cloud-actions">'+btn('download',r.career_id,'이 기기로 불러오기',true)+'</div></div>').join('');
    box.innerHTML=head+card('연결된 계정','<div class="cloud-account"><div><b>'+esc(user.email||'로그인됨')+'</b><span>연동한 커리어만 자동 저장</span></div><button type="button" class="second" data-cloud="logout">로그아웃</button></div>'+status+'<button class="second full" type="button" data-cloud="refresh" '+(busy?'disabled':'')+'> '+(busy?'동기화 확인 중…':'목록 새로고침')+'</button>','cloud-card')
      +card('이 기기의 커리어',localHtml||'<p class="hint">저장된 커리어가 없습니다.</p>','cloud-card')
      +card('클라우드 커리어',loaded?(cloudHtml||'<p class="hint">클라우드에 저장된 커리어가 없습니다.</p>'):'<p class="hint">클라우드 목록을 확인 중입니다.</p>','cloud-card')
      +'<p class="hint">다른 기기로 이동하기 전 경기 종료 후 동기화 완료를 확인해 주세요. 양쪽에서 동시에 진행하면 버전을 선택해야 합니다.</p>';
    box.querySelectorAll('[data-cloud]').forEach(b=>{b.disabled=busy;b.onclick=()=>run(b.dataset.cloud,b.dataset.id)});
  }
  async function run(action,id){
    if(busy)return;
    if(action==='refresh'){await flush();return refresh()}
    busy=true;notice='';render();
    try{
      if(action==='logout'){
        const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;auth(null);notice='이 기기에서 로그아웃했습니다. 로컬 세이브는 그대로 유지됩니다.';
      }else if(action==='link'||action==='force'){await link(id,action==='force')}
      else if(action==='download'){await download(id)}
      else if(action==='unlink'&&confirm('자동 클라우드 저장을 중단할까요? 기존 클라우드와 로컬 세이브는 삭제되지 않습니다.')){set(id,null);notice='자동 저장 연결을 해제했습니다.'}
    }catch(e){msg(why(e))}
    finally{busy=false;if(active()){render();if(user&&action!=='unlink')refresh()}}
  }
  async function authAction(action,form){
    if(busy)return;const email=form.elements.email.value.trim(),password=form.elements.password.value;draftEmail=email;
    if(!form.elements.email.checkValidity()){form.elements.email.reportValidity();return}
    if(action!=='reset'&&password.length<8){form.elements.password.reportValidity();return}
    busy=true;notice='';form.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
      await connect();
      if(action==='reset'){const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:REDIRECT});if(error)throw error;notice='비밀번호 재설정 이메일을 보냈습니다. 메일의 링크를 열어 주세요.'}
      else if(action==='signup'){const {data,error}=await db.auth.signUp({email,password,options:{emailRedirectTo:REDIRECT}});if(error)throw error;auth(data.session);notice=data.session?'계정 연결 완료':'인증 이메일을 확인한 뒤 동일한 이메일과 비밀번호로 로그인해 주세요.'}
      else{const {data,error}=await db.auth.signInWithPassword({email,password});if(error)throw error;auth(data.session);notice='계정 연결 완료'}
    }catch(e){notice=why(e)}
    finally{form.elements.password.value='';busy=false;if(active()){render();if(user&&!recovery)refresh()}}
  }
  async function page(){
    render();
    if(!db){try{await connect()}catch(e){msg(why(e));return}}
    if(active()&&user){render();if(!recovery)refresh()}
  }
  function boot(){
    const isCallback=/(?:^|[?&#])(?:access_token|refresh_token|error_code|error_description|code)=/.test(location.hash+location.search);
    if(!hint()&&!isCallback)return;
    connect().then(()=>{if(isCallback){notice=user?'이메일 인증이 완료됐습니다.':'인증 링크를 확인해 주세요.';location.hash='cloud'}else flush()}).catch(()=>{if(isCallback){location.hash='cloud';msg('이메일 인증을 완료하지 못했습니다. 다시 로그인해 주세요.')}});
  }
  addEventListener('online',()=>schedule(0));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();else if(hint())schedule(0)});
  function status(c){const l=get(c?.id),owner=hint();return !same(l,owner)||!owner?'연동하기':l.conflict?'버전 확인 필요':l.dirty?'저장 대기':'연동됨'}
  return {changed,page,boot,flush,status,detach:id=>set(id,null)};
})();
CAREER_PAGES.push('cloud');
JFCCloud.boot();

