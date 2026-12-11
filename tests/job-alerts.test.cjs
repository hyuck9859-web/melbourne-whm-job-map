const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/js/69-alerts.js'),'utf8');
const t0=Date.parse('2026-12-11T00:00:00Z');
function fixture(state){
  const elements=new Map(),data=new Map(state?[['mwh.job-alerts.v1',state]]:[]);
  class FakeDate extends Date {static now(){return t0}}
  const element=id=>{
    if(!elements.has(id))elements.set(id,{handlers:{},open:false,hidden:true,innerHTML:'',attrs:{},addEventListener(name,fn){this.handlers[name]=fn},setAttribute(k,v){this.attrs[k]=v},showModal(){this.open=true},close(){this.open=false},click(){this.handlers.click()}});
    return elements.get(id);
  };
  const ctx=vm.createContext({$:element,Date:FakeDate,LS:{get:(k,d)=>data.get(k)??d,set:(k,v)=>data.set(k,v)},
    META:{jobs:null},JOBS:[],OLD_D:30,isHid:()=>false,isSenior:j=>j.senior,expired:()=>false,ageOf:()=>0,areaName:()=> 'CBD',
    esc:s=>String(s).replace(/</g,'&lt;'),U:s=>s,PROF:null,setTimeout:fn=>fn(),location:{hash:'#homes/hbh:test'},route:()=>{}});
  vm.runInContext(source,ctx);
  return {element,ctx,state:()=>data.get('mwh.job-alerts.v1'),run:code=>vm.runInContext(code,ctx),feed:(at,ids)=>{ctx.META.jobs={generatedAt:new Date(at).toISOString()};ctx.JOBS=ids.map(id=>({id,title:id,url:'https://example.com/job'}));vm.runInContext('collectJobAlerts()',ctx)}};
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
  f.element('#jobAlertsList').handlers.click({target:{closest:()=>({dataset:{alertJob:'job:42'},getAttribute:()=> '#jobs/job%3A42'})},preventDefault(){}});
  assert.equal(f.ctx.location.hash,'#jobs/job%3A42');assert.equal(f.element('#jobAlerts').open,false);
  f.element('#jobAlertsBtn').click();f.element('#jobAlertsRead').click();
  assert.equal(f.element('#jobAlertsCount').hidden,true);assert.equal(f.state().unread.length,0);
  const g=fixture(f.state());g.feed(t0+1000,['job:42']);g.element('#jobAlertsBtn').click();assert.equal(g.element('#jobAlertsCount').hidden,true);
  assert.match(g.element('#jobAlertsList').innerHTML,/추천 공고/);
});
