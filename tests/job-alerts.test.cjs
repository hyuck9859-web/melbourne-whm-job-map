const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/js/69-alerts.js'),'utf8');
const t0=Date.parse('2026-12-11T00:00:00Z');
const sample=(id,over={})=>({id,title:id,url:'https://example.com/job',ll:[-37.81,144.96],posted:new Date(t0).toISOString(),src:'crown',type:'캐주얼',pay:'A$34',tags:[],flags:[],...over});
const KEY='mwh.job-alerts.v1.u1';   // alerts are kept per signed-in account
function fixture(state,sess={uid:'u1'}){
  const elements=new Map(),data=new Map(state?[[KEY,state]]:[]);
  class FakeDate extends Date {static now(){return t0}}
  const element=id=>{
    if(!elements.has(id))elements.set(id,{handlers:{},open:false,hidden:true,innerHTML:'',attrs:{},addEventListener(name,fn){this.handlers[name]=fn},setAttribute(k,v){this.attrs[k]=v},showModal(){this.open=true},close(){this.open=false},click(){this.handlers.click()}});
    return elements.get(id);
  };
  const ctx=vm.createContext({SESS:sess,$:element,Date:FakeDate,LS:{get:(k,d)=>data.get(k)??d,set:(k,v)=>data.set(k,v)},
    META:{jobs:null},JOBS:[],OLD_D:30,isHid:()=>false,isSenior:j=>j.senior,expired:()=>false,ageOf:()=>0,areaName:()=> 'CBD',
    melFmt:s=>s,SRCN:{crown:'Crown',hojubada:'호주바다'},
    picks:()=>[{id:'micf:foh',title:'Front of House Attendant',org:'Melbourne International Comedy Festival',src:'micf',type:'캐주얼',
      url:'https://www.comedyfestival.com.au/about-us/work-with-us',apply:'https://airtable.com/app/form',dates:{close:'2027-01-03T12:59:00Z'}}],
    payKo:()=>'시급 A$34.45(캐주얼 가산 포함)',briefHTML:()=>'<p>요약</p>',tzTxt:()=>'1/3(일) 밤 9:59',FLAGL:{cash:['현금 지급 언급']},esc:s=>String(s).replace(/</g,'&lt;'),U:s=>s,PROF:null,setTimeout:fn=>fn(),location:{hash:'#homes/hbh:test'},route:()=>{}});
  vm.runInContext(source,ctx);
  return {element,ctx,data,state:()=>data.get(KEY),run:code=>vm.runInContext(code,ctx),feed:(at,ids)=>{ctx.META.jobs={generatedAt:new Date(at).toISOString(),sources:{crown:{ok:true},hojubada:{ok:false,paused:true}}};ctx.JOBS=ids.map(x=>typeof x==='string'?sample(x):x);vm.runInContext('collectJobAlerts()',ctx)}};
}
test('initial baseline, new items, stale snapshot, reload, and reappearance',()=>{
  const f=fixture();
  f.feed(t0,['first','same']);assert.equal(f.state().unread.length,0);
  f.feed(t0+1000,['same','new']);assert.equal(f.state().unread.join(),'new');
  f.feed(t0+500,['incorrect']);assert.equal(f.state().unread.join(),'new');
  const g=fixture(f.state());g.feed(t0+2000,['first','same','new']);assert.equal(g.state().unread.join(),'new');
  g.feed(t0+3000,[]);assert.equal(g.state().at,t0+2000);
});
test('bell shows curated and new public jobs; reading and opening preserves other routes',()=>{
  const f=fixture();f.feed(t0,['existing']);f.feed(t0+1000,['job:42']);
  f.element('#jobAlertsBtn').click();assert.equal(f.element('#jobAlertsCount').textContent,2);
  const html=f.element('#jobAlertsList').innerHTML;
  assert.match(html,/A\$34\.45/);assert.match(html,/지원 양식/);assert.match(html,/#jobs\/job%3A42/);
  assert.equal(f.ctx.location.hash,'#homes/hbh:test');
  f.element('#jobAlertsList').handlers.click({target:{closest:s=>s==='[data-alert-more]'?null:({dataset:{alertJob:'job:42'},getAttribute:()=> '#jobs/job%3A42'})},preventDefault(){}});
  assert.equal(f.ctx.location.hash,'#jobs/job%3A42');assert.equal(f.element('#jobAlerts').open,false);
  f.element('#jobAlertsBtn').click();f.element('#jobAlertsRead').click();
  assert.equal(f.element('#jobAlertsCount').hidden,true);assert.equal(f.state().unread.length,0);
  const g=fixture(f.state());g.feed(t0+1000,['job:42']);g.element('#jobAlertsBtn').click();assert.equal(g.element('#jobAlertsCount').hidden,true);
  assert.match(g.element('#jobAlertsList').innerHTML,/추천/);
});
test('rejects expired timestamps and stale jobs; splits risky or incomplete evidence',()=>{
  const f=fixture();
  f.feed(t0,['baseline']);
  f.feed(t0+1000,['valid',sample('full',{type:'풀타임'}),sample('expired',{until:'2026-12-10T20:00:00Z'}),
    sample('closed',{until:'2026-12-10'}),sample('closing',{until:'2026-12-11'}),
    sample('unknown',{pay:''}),sample('cash',{flags:['cash']}),sample('cached',{src:'hojubada'}),
    sample('old',{posted:'2026-11-20T00:00:00Z'}),sample('nonlocal',{ll:null}),sample('senior',{senior:true})]);
  const g=f.run('availableAlerts()');
  assert.equal(g.priority.map(j=>j.id).join(),'valid');
  assert.equal(g.review.map(j=>j.id).join(),'closing,unknown,cash');
  assert.equal(g.cached.map(j=>j.id).join(),'cached');
  f.element('#jobAlertsBtn').click();
  assert.match(f.element('#jobAlertsSources').innerHTML,/정기 수집 대기/);
  assert.match(f.element('#jobAlertsList').innerHTML,/급여 미기재/);
  assert.equal(f.element('#jobAlertsCount').textContent,2);
});
test('deduplicates same employer, title and area under a new ID and keeps distinct locations',()=>{
  const f=fixture(),j={org:'Crown',title:'Event staff',area:'Melbourne'};
  f.feed(t0,[sample('a',j)]);
  f.feed(t0+1000,[sample('b',j),sample('c',{...j,area:'Carlton'})]);
  assert.equal(f.state().unread.join(),'c');
});
test('large list paginates without losing results, and search can find an item beyond the first page',()=>{
  const f=fixture();
  f.feed(t0,['seed']);f.feed(t0+1000,Array.from({length:64},(_,i)=>sample('role-'+i,{title:i===63?'Sole gallery job':'Cafe role '+i,when:t0-i})));
  const list=f.element('#jobAlertsList'), rows=()=>list.innerHTML.match(/<li class="job-alert"/g)?.length||0;
  f.element('#jobAlertsBtn').click();assert.equal(rows(),12);assert.match(list.innerHTML,/53건 남음/);
  list.handlers.click({target:{closest:s=>s==='[data-alert-more]'?{}:null}});
  assert.equal(rows(),24);assert.match(list.innerHTML,/41건 남음/);
  const search=f.element('#jobAlertsSearch');search.value='gallery';search.handlers.input();
  assert.equal(rows(),1);assert.match(list.innerHTML,/Sole gallery job/);
  search.value='';search.handlers.input();assert.equal(rows(),12);
  f.element('#jobAlertsRead').click();
  assert.equal(f.state().unread.length,0);assert.equal(f.state().history.length,64);
  f.element('#jobAlertsTabs').handlers.click({target:{closest:()=>({dataset:{jaFilter:'unread'}})}});
  assert.match(list.innerHTML,/새 알림을 모두 확인했어요/);
  f.element('#jobAlertsTabs').handlers.click({target:{closest:()=>({dataset:{jaFilter:'all'}})}});
  assert.match(list.innerHTML,/알림 65건/);assert.equal(rows(),12);
});
test('signed out: no badge and no feed, the bell asks to sign in',()=>{
  const f=fixture(null,null);f.feed(t0,['existing']);f.feed(t0+1000,['job:42']);
  assert.equal(f.element('#jobAlertsCount').hidden,true);assert.equal(f.data.size,0);
  f.element('#jobAlertsBtn').click();assert.match(f.element('#jobAlertsList').innerHTML,/로그인하면 채용 알림/);
  assert.doesNotMatch(f.element('#jobAlertsList').innerHTML,/job%3A42|Front of House/);
});
test('each account keeps its own alerts; a new account starts from the current list',()=>{
  const f=fixture();f.feed(t0,['existing']);f.feed(t0+1000,['existing','new']);assert.equal(f.state().unread.join(),'new');
  f.ctx.SESS={uid:'u2'};f.run('collectJobAlerts()');
  assert.equal(f.data.get('mwh.job-alerts.v1.u2').unread.length,0);assert.equal(f.state().unread.join(),'new');
  f.ctx.SESS=null;f.run('collectJobAlerts()');assert.equal(f.element('#jobAlertsCount').hidden,true);
});
test('read marks from another device of the same account clear the alert and keep it read',()=>{
  const f=fixture();f.feed(t0,['existing']);f.feed(t0+1000,['existing','new','other']);
  f.run("mergeAlertSync({read:['new','later',42,'x'.repeat(200)],picks:['pick:micf:foh']})");
  assert.equal(f.state().unread.join(),'other');assert.deepEqual([...f.state().read],['new','later']);
  assert.equal(f.run('alertSyncState()').picks.join(),'pick:micf:foh');
  f.feed(t0+2000,['existing','new','other','later']);assert.equal(f.state().unread.join(),'other');
});
