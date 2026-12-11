/* ---------- account: sign in with an emailed code, sync the tracker and checklist, backup file ----------
   Synced: saved jobs/places/homes with their status, memo and next date (saved, DEL), hidden posts (HIDE),
   the first-week checklist (CHECK).
   Not synced: the resume profile. It stays on this device, as the resume page promises. */
/* var, not const/let: putSaved() may call onLocalChange() while the page is still starting, before this file has run */
var SB_ON=!!(SB.url&&SB.key);
var SESS=LS.get('mwh.sb',null),SYNC={busy:false,at:LS.get('mwh.syncAt',0),err:'',step:'email',email:''};
const localState=()=>({app:'mwh',v:1,saved,del:DEL,hide:HIDE,check:CHECK,checkU:LS.get('mwh.checkU',0)});

/* only the fields the tracker shows, as plain strings/numbers: data from a file or the server is never trusted as markup */
function cleanItem(v){if(!v||typeof v!=='object'||typeof v.title!=='string')return null;const o={};
  for(const k of ['title','sub','kind','url','link','s','t','dt'])if(typeof v[k]==='string')o[k]=v[k].slice(0,400);
  if(typeof v.n==='string')o.n=v.n.slice(0,1000);if(/^\d{4}-\d{2}-\d{2}$/.test(v.d||''))o.d=v.d;if(/^\d{2}:\d{2}$/.test(v.tm||''))o.tm=v.tm;if(/^[01]{1,20}$/.test(v.ck||''))o.ck=v.ck;
  if(!['job','place','home'].includes(o.kind))return null;o.u=+v.u||0;return o}

/* item by item: the newer change wins, and a removal newer than the item removes it everywhere */
function mergeState(r){if(!r||typeof r!=='object')return 0;let n=0;const rs=r.saved&&typeof r.saved==='object'?r.saved:{},rd=r.del&&typeof r.del==='object'?r.del:{};
  for(const id of new Set([...Object.keys(saved),...Object.keys(rs),...Object.keys(DEL),...Object.keys(rd)])){
    const L=saved[id],R=cleanItem(rs[id]),del=Math.max(+DEL[id]||0,+rd[id]||0);
    const win=R&&(!L||R.u>(L.u||0))?R:L||null,wu=win?(win.u||0):-1;
    if(del&&del>wu){if(L){delete saved[id];n++}DEL[id]=del}
    else{if(win&&win!==L){saved[id]=win;n++}if(del)DEL[id]=del}}
  const old=Date.now()-120*864e5;for(const k in DEL)if(DEL[k]<old)delete DEL[k];   // tombstones older than 4 months
  let hn=0;const rh=r.hide&&typeof r.hide==='object'?r.hide:{};for(const k in rh){const v=+rh[k]||0;if(Math.abs(v)>Math.abs(+HIDE[k]||0)){HIDE[k]=v;hn++}}
  for(const k in HIDE)if(Math.abs(+HIDE[k]||0)<old)delete HIDE[k];LS.set('mwh.hide',HIDE);if(hn&&LOADED){renderChips();renderList()}
  if((+r.checkU||0)>LS.get('mwh.checkU',0)&&r.check&&typeof r.check==='object'){CHECK=Object.fromEntries(Object.entries(r.check).filter(([k,v])=>typeof v==='boolean'));LS.set('mwh.check',CHECK);LS.set('mwh.checkU',+r.checkU);n++}
  LASTS=sigs();LS.set('mwh.saved',saved);LS.set('mwh.del',DEL);
  if(n){renderTracker();renderSum();renderGuide()}
  return n}

/* ---- Supabase REST (no library): auth with an emailed 6-digit code, one row per person in user_state ---- */
async function sbFetch(path,opt={},retry=true){
  if(SESS&&Date.now()>SESS.exp-60e3)await sbRefresh();
  const r=await fetch(SB.url+path,{method:opt.method||'GET',body:opt.body,headers:{apikey:SB.key,'Content-Type':'application/json',...(SESS?{Authorization:'Bearer '+SESS.at}:{}),...(opt.headers||{})}});
  if(r.status===401&&SESS&&retry){await sbRefresh();return sbFetch(path,opt,false)}
  const j=r.status===204?null:await r.json().catch(()=>null);
  if(!r.ok)throw new Error((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status));
  return j}
function sbKeep(j){if(!j||!j.access_token)throw new Error('로그인 응답이 올바르지 않아요');
  SESS={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1e3,email:(j.user&&j.user.email)||SESS&&SESS.email||'',uid:(j.user&&j.user.id)||SESS&&SESS.uid||''};LS.set('mwh.sb',SESS)}
async function sbRefresh(){const rt=SESS&&SESS.rt;if(!rt)return;
  const r=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:rt})});
  if(r.ok)sbKeep(await r.json());else if(r.status===400||r.status===401){SESS=null;LS.set('mwh.sb',null);renderAcct()}}

async function syncNow(manual){if(!SB_ON||!SESS||SYNC.busy)return;SYNC.busy=true;SYNC.err='';renderAcct();
  try{const rows=await sbFetch('/rest/v1/user_state?select=data&user_id=eq.'+encodeURIComponent(SESS.uid));
    const n=mergeState(rows&&rows[0]&&rows[0].data);
    await sbFetch('/rest/v1/user_state?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:SESS.uid,data:localState(),updated_at:new Date().toISOString()})});
    SYNC.at=Date.now();LS.set('mwh.syncAt',SYNC.at);if(manual)toast(n?`다른 기기의 변경 ${n}건을 합쳤어요`:'동기화했어요')}
  catch(e){SYNC.err=String(e.message||e);if(manual)toast('동기화 실패: '+SYNC.err)}
  finally{SYNC.busy=false;renderAcct()}}
var syncT=0;
function onLocalChange(){if(SB_ON&&SESS){clearTimeout(syncT);syncT=setTimeout(()=>syncNow(),1500)}}

/* ---- the account card on the resume page ---- */
const agoMin=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'방금':m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전'};
function renderAcct(){const el=$('#acct');if(!el)return;let h='';
  if(SB_ON&&SESS)h=`<div class="arow"><span class="adot ok"></span><div><b>${esc(SESS.email)}</b><span>${SYNC.busy?'동기화 중…':SYNC.err?'동기화 실패 — '+esc(SYNC.err):SYNC.at?'마지막 동기화 '+agoMin(SYNC.at):'아직 동기화 전'} · 지원 현황·체크리스트가 로그인한 기기끼리 맞춰져요</span></div></div>
    <div class="aacts"><button class="btn sm pri" type="button" data-a="sync"${SYNC.busy?' disabled':''}>지금 동기화</button><button class="btn sm" type="button" data-a="out">로그아웃</button><button class="btn sm" type="button" data-a="wipe">계정과 서버 기록 삭제</button></div>`;
  else if(SB_ON)h=SYNC.step==='code'?`<div class="arow"><div><b>${esc(SYNC.email)}로 보낸 6자리 코드를 넣으세요</b><span>메일이 안 보이면 스팸함을 확인하세요. 코드는 한 시간 안에 써야 해요.</span></div></div>
    <form class="aform" data-a="verify"><input id="aCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" placeholder="123456" aria-label="인증 코드" required><button class="btn sm pri" type="submit"${SYNC.busy?' disabled':''}>로그인</button><button class="btn sm" type="button" data-a="back">이메일 다시 입력</button></form>`
    :`<div class="arow"><div><b>로그인하고 기기끼리 맞추기</b><span>휴대폰과 컴퓨터에서 같은 지원 현황을 봐요. 비밀번호 없이 이메일로 받은 코드로 로그인합니다.</span></div></div>
    <form class="aform" data-a="send"><input id="aEmail" type="email" autocomplete="email" placeholder="이메일 주소" aria-label="이메일" required value="${esc(SYNC.email)}"><button class="btn sm pri" type="submit"${SYNC.busy?' disabled':''}>코드 받기</button></form>`;
  else h=`<div class="arow"><div><b>이 기기에만 저장 중</b><span>로그인 동기화는 아직 켜지지 않았어요. 다른 기기로 옮길 때는 아래 백업 파일을 쓰세요.</span></div></div>`;
  if(!CAN){el.innerHTML=h+`<div class="abk"><small>백업 파일과 로그인은 <a href="${PAGES}#me" target="_blank" rel="noopener">GitHub 페이지</a>에서 쓸 수 있어요. 이 미리보기 창에서는 파일을 내려받을 수 없어요.</small></div>`;return}
  h+=`<div class="abk"><button class="btn sm" type="button" data-a="export">백업 파일 내려받기</button><label class="btn sm">백업 파일 불러오기<input type="file" id="aImport" accept="application/json,.json" hidden></label><small>백업에는 저장한 공고·매물과 진행 상태, 첫 주 체크리스트가 들어가요. 이력서 분석 결과는 들어가지 않아요.</small></div>`;
  el.innerHTML=h}

$('#acct').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,a=f.dataset.a;if(SYNC.busy)return;SYNC.busy=true;renderAcct();
  try{if(a==='send'){const em=(f.querySelector('#aEmail').value||'').trim().toLowerCase();SYNC.email=em;
      await sbFetch('/auth/v1/otp',{method:'POST',body:JSON.stringify({email:em,create_user:!!SB.signup})});SYNC.step='code';toast('코드를 보냈어요')}
    else{const code=(f.querySelector('#aCode').value||'').replace(/\D/g,'');
      sbKeep(await sbFetch('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:'email',email:SYNC.email,token:code})}));SYNC.step='email';toast('로그인했어요');SYNC.busy=false;syncNow(true);return}}
  catch(err){const m=String(err.message||err);toast(/signups? not allowed|not found|otp_disabled/i.test(m)?'등록된 이메일이 아니에요. 관리자에게 추가해 달라고 하세요':/expired|invalid/i.test(m)?'코드가 맞지 않거나 만료됐어요':/rate|seconds/i.test(m)?'잠시 뒤에 다시 시도하세요':'실패: '+m)}
  SYNC.busy=false;renderAcct()});
$('#acct').addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='sync')syncNow(true);
  else if(a==='back'){SYNC.step='email';renderAcct()}
  else if(a==='out'){try{await sbFetch('/auth/v1/logout',{method:'POST'})}catch(_){}SESS=null;LS.set('mwh.sb',null);renderAcct();toast('로그아웃했어요. 이 기기의 기록은 그대로 있어요')}
  else if(a==='wipe'){if(!confirm('서버에 저장된 지원 기록과 로그인 계정을 지웁니다. 이 기기의 기록은 남아요. 되돌릴 수 없어요. 계속할까요?'))return;
    try{await sbFetch('/rest/v1/rpc/delete_me',{method:'POST',body:'{}'});SESS=null;LS.set('mwh.sb',null);toast('계정과 서버 기록을 지웠어요')}catch(err){toast('삭제 실패: '+(err.message||err))}renderAcct()}
  else if(a==='export')exportBackup()});
function exportBackup(){const blob=new Blob([JSON.stringify({...localState(),exported:new Date().toISOString()},null,1)],{type:'application/json'});
  const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='melbourne-whm-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2e3);toast('백업 파일을 내려받았어요')}
$('#acct').addEventListener('change',async e=>{if(e.target.id!=='aImport')return;const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>2e6)throw new Error('파일이 너무 커요');const o=JSON.parse(await f.text());if(!o||o.app!=='mwh')throw new Error('이 앱의 백업 파일이 아니에요');
    const n=mergeState(o);toast(n?`백업에서 ${n}건을 합쳤어요`:'이미 같은 내용이에요');onLocalChange()}catch(err){toast('불러오지 못했어요: '+(err.message||err))}});

renderAcct();
if(SB_ON&&SESS)syncNow();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&SB_ON&&SESS&&Date.now()-SYNC.at>30e3)syncNow()});
