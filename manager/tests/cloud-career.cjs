const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../cloud-career.js'),'utf8')
  .replace('return {changed,page,boot,flush,status,detach','return {changed,page,boot,flush,status,connect,refresh,link,download,detach');
const copy=x=>JSON.parse(JSON.stringify(x)),rows=new Map();
function makeDevice(seed=[],uid='account-one'){
  let local=copy(seed);const store=new Map(),navigator={userAgent:'iPhone',onLine:true,platform:'iPhone'};
  const auth={getSession:async()=>({data:{session:{user:{id:uid,email:'test@example.invalid'}}},error:null}),onAuthStateChange:()=>{}};
  class Query{
    constructor(){this.filters={};this.kind='read'}
    select(){return this} eq(k,v){this.filters[k]=v;return this}
    insert(body){this.kind='insert';this.body=copy(body);return this}
    update(body){this.kind='update';this.body=copy(body);return this}
    order(){return Promise.resolve({data:copy([...rows.values()].filter(r=>r.user_id===uid&&Object.entries(this.filters).every(([k,v])=>r[k]===v))),error:null})}
    async maybeSingle(){
      if(this.kind==='insert'){
        if(this.body.user_id!==uid)return {error:{code:'42501'}};
        const id=uid+':'+this.body.career_id;if(rows.has(id))return {data:null,error:{code:'23505'}};
        const row={...this.body,revision:1,updated_at:'2026-12-30T00:00:00Z'};rows.set(id,row);return {data:copy(row),error:null}
      }
      const row=[...rows.values()].find(r=>r.user_id===uid&&Object.entries(this.filters).every(([k,v])=>r[k]===v));if(!row)return {data:null,error:null};
      if(this.kind==='update'){Object.assign(row,this.body,{revision:row.revision+1});}
      return {data:copy(row),error:null}
    }
  }
  const context=vm.createContext({console,document:{addEventListener(){}},addEventListener(){},location:{hash:'',search:''},navigator,
    window:{supabase:{createClient:()=>({auth,from:()=>new Query()})}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    setTimeout:()=>1,clearTimeout(){},CAREER_PAGES:[],saves:()=>copy(local),keep:x=>{local=copy(x);return true},
    readSave:x=>JSON.parse(x),saveText:JSON.stringify,SLOTS:3,leaveTie(){},career:null,confirm:()=>true});
  vm.runInContext(source+'\nwindow.testCloud=JFCCloud;',context);
  const api=context.window.testCloud;
  return {api,store,navigator,get:()=>copy(local),update(c){local=[copy(c),...local.filter(d=>d.id!==c.id)];api.changed(c)}}
}
async function test(){
  const a=makeDevice([{id:'career1',name:'test',at:1,round:1}]),b=makeDevice(),c=makeDevice([], 'account-two');
  await a.api.connect();await a.api.refresh();await a.api.flush();assert.equal(rows.size,0,'no implicit upload');
  await a.api.link('career1');assert.equal(rows.size,1);let row=()=>rows.get('account-one:career1');
  assert.equal(row().revision,1);assert.equal(a.api.status(a.get()[0]),'연동됨');
  await b.api.connect();await b.api.refresh();await b.api.download('career1');assert.equal(b.get()[0].round,1);
  a.update({...a.get()[0],round:2,at:2});await a.api.flush();assert.equal(row().revision,2);assert.equal(row().save.round,2);
  b.update({...b.get()[0],round:3,at:3});await b.api.flush();assert.equal(row().save.round,2,'stale write cannot overwrite');assert.equal(b.api.status(b.get()[0]),'버전 확인 필요');
  await b.api.refresh();await b.api.download('career1');assert.equal(b.get()[0].round,2);assert.equal(b.api.status(b.get()[0]),'연동됨');
  b.navigator.onLine=false;b.update({...b.get()[0],round:4,at:4});await b.api.flush();assert.equal(row().save.round,2);assert.equal(b.api.status(b.get()[0]),'저장 대기');
  b.navigator.onLine=true;await b.api.flush();assert.equal(row().save.round,4);assert.equal(row().revision,3);
  b.api.detach('career1');b.update({...b.get()[0],round:5,at:5});await b.api.flush();assert.equal(row().save.round,4);
  await c.api.connect();await c.api.refresh();await c.api.download('career1');assert.equal(c.get().length,0);
  console.log('PASS: explicit setup, cross-device transfer, auto saves, version conflicts, offline retry, unlink and account isolation');
}
test().catch(e=>{console.error(e);process.exitCode=1});
