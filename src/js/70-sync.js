/* ---------- account: Google sign-in (or an emailed code), 같이 관리 (a space two people share), history, backup ----------
   Synced to the person's own row: saved jobs/places/homes with status, memo and next date (saved, DEL), hidden posts (HIDE),
   the checklists (CHECK, CHECKT), the person's own to-do list from 2주 플랜 (TODO; shared in a space like the checklists), and which job alerts were read (alerts; personal, never sent to a space). In a space, the tracker and checklists are also shared with the other member, and every
   change is logged with the name each person chose (space_log). Hidden posts stay personal.
   Not synced: the resume profile and the arrival date. They stay on this device, as the resume page promises. */
/* var, not const/let: putSaved() may call onLocalChange() while the page is still starting, before this file has run */
var SB_ON=!!(SB.url&&SB.key);
var SESS=LS.get('mwh.sb',null),SYNC={busy:false,at:LS.get('mwh.syncAt',0),err:'',step:'email',email:'',mail:false,join:false};
var SPACE=LS.get('mwh.space',null);   // {id, me, code, members:[{uid,name}]}
const localState=()=>({app:'mwh',v:2,saved,del:DEL,hide:HIDE,check:CHECK,checkT:CHECKT,checkU:LS.get('mwh.checkU',0),todo:TODO,alerts:alertSyncState()});
const sharedState=()=>({app:'mwh',v:2,saved,del:DEL,check:CHECK,checkT:CHECKT,todo:TODO});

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
  const rc=r.check&&typeof r.check==='object'?r.check:null,rt=r.checkT&&typeof r.checkT==='object'?r.checkT:null;
  if(rc&&rt){for(const k in rc){if(typeof rc[k]!=='boolean'||k.length>40)continue;const t=+rt[k]||0;if(t>(+CHECKT[k]||0)){if(CHECK[k]!==rc[k])n++;CHECK[k]=rc[k];CHECKT[k]=t}}}
  else if(rc&&(+r.checkU||0)>LS.get('mwh.checkU',0)){for(const k in rc)if(typeof rc[k]==='boolean'&&k.length<=40){if(CHECK[k]!==rc[k])n++;CHECK[k]=rc[k];CHECKT[k]=+r.checkU}}
  LS.set('mwh.check',CHECK);LS.set('mwh.checkT',CHECKT);if((+r.checkU||0)>LS.get('mwh.checkU',0))LS.set('mwh.checkU',+r.checkU);
  n+=mergeTodo(r.todo);
  if(Array.isArray(r.log))mergeLog(r.log);
  mergeAlertSync(r.alerts);   // read marks only; ignored when nobody is signed in
  LASTS=sigs();PREVS=JSON.parse(JSON.stringify(saved));LS.set('mwh.saved',saved);LS.set('mwh.del',DEL);
  if(n){renderTracker();renderSum();renderGuide()}
  return n}

/* history entries from the server or a backup: known actions only, plain strings, never markup */
function cleanLog(e){if(!e||typeof e!=='object'||typeof e.i!=='string'||!LOG_ACTS.includes(e.act))return null;
  const o={i:e.i.slice(0,40),at:+e.at||0,act:e.act,up:1};
  for(const k of ['item','title','kind','from','to','by','u'])if(typeof e[k]==='string')o[k]=e[k].slice(0,k==='from'||k==='to'?1000:120);
  return o.at&&o.item?o:null}
function mergeLog(list){const have=new Set(LOG.map(e=>e.i));let n=0;
  for(const x of list){const c=cleanLog(x);if(c&&!have.has(c.i)){LOG.push(c);have.add(c.i);n++}}
  if(n){LOG.sort((a,b)=>a.at-b.at);if(LOG.length>600)LOG=LOG.slice(-600);LS.set('mwh.log',LOG)}
  return n}

/* ---- Supabase REST (no library) ---- */
async function sbFetch(path,opt={},retry=true){
  if(SESS&&Date.now()>SESS.exp-60e3)await sbRefresh();
  const r=await fetch(SB.url+path,{method:opt.method||'GET',body:opt.body,headers:{apikey:SB.key,'Content-Type':'application/json',...(SESS?{Authorization:'Bearer '+SESS.at}:{}),...(opt.headers||{})}});
  if(r.status===401&&SESS&&retry){await sbRefresh();return sbFetch(path,opt,false)}
  const j=r.status===204?null:await r.json().catch(()=>null);
  if(!r.ok)throw new Error((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status));
  return j}
const rpc=(fn,args)=>sbFetch('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(args||{})});
function sbKeep(j){if(!j||!j.access_token)throw new Error('로그인 응답이 올바르지 않아요');const u=j.user||{},m=u.user_metadata||{};
  SESS={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1e3,email:u.email||SESS&&SESS.email||'',uid:u.id||SESS&&SESS.uid||'',
    name:String(m.full_name||m.name||SESS&&SESS.name||'').slice(0,20)};LS.set('mwh.sb',SESS)}
async function sbRefresh(){const rt=SESS&&SESS.rt;if(!rt)return;
  const r=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:rt})});
  if(r.ok)sbKeep(await r.json());else if(r.status===400||r.status===401){SESS=null;LS.set('mwh.sb',null);renderAcct()}}

/* ---- Google sign-in, PKCE: the browser keeps a random verifier and sends only its SHA-256 to Google's round trip;
   the code that comes back is useless without the verifier, and no token ever sits in the address bar ---- */
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function googleLogin(){const a=new Uint8Array(32);crypto.getRandomValues(a);const v=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');
  const ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
  LS.set('mwh.pkce',{v,t:Date.now(),back:/^#(me|prep|plan|guide|sources|jobs|homes)\b/.test(location.hash)?location.hash:'#me'});
  location.assign(SB.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname)+'&code_challenge='+ch+'&code_challenge_method=s256')}
async function finishOAuth(){const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.replace(/^#/,''));
  const code=q.get('code'),err=q.get('error_description')||q.get('error')||(h.get('error')&&(h.get('error_description')||h.get('error')));
  if(!code&&!err)return false;const p=LS.get('mwh.pkce',null);LS.set('mwh.pkce',null);
  q.delete('code');q.delete('error');q.delete('error_description');q.delete('error_code');
  history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+(p&&p.back||'#me'));   // the page's own router runs right after (99-end.js)
  if(err){toast('구글 로그인이 끝나지 않았어요: '+String(err).slice(0,80));return true}
  if(!p||!p.v||Date.now()-p.t>15*60e3){toast('로그인을 처음부터 다시 눌러 주세요');return true}
  SYNC.busy=true;renderAcct();
  try{const r=await fetch(SB.url+'/auth/v1/token?grant_type=pkce',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:p.v})});
    const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&(j.msg||j.error_description||j.error))||'HTTP '+r.status);
    sbKeep(j);toast('로그인했어요')}
  catch(e){toast(/signups? not allowed|not allowed|disabled/i.test(String(e.message))?'등록된 계정이 아니에요. Supabase에서 가입 허용을 켜거나 사용자를 추가하세요':'로그인 실패: '+String(e.message||e).slice(0,80))}
  SYNC.busy=false;renderAcct();if(SESS)syncNow(true);return true}

/* ---- 같이 관리 ---- */
async function spaceLoad(){const rows=await sbFetch('/rest/v1/space_members?select=space_id,user_id,name,joined_at&order=joined_at')||[];
  const mine=rows.find(r=>r.user_id===SESS.uid);
  if(!mine){SPACE=null;LS.set('mwh.space',null);return}
  const sp=await sbFetch('/rest/v1/spaces?select=invite_code&id=eq.'+encodeURIComponent(mine.space_id));
  SPACE={id:mine.space_id,me:String(mine.name||'').slice(0,20),code:sp&&sp[0]&&sp[0].invite_code||'',
    members:rows.filter(r=>r.space_id===mine.space_id).map(r=>({uid:r.user_id,name:String(r.name||'').slice(0,20)}))};
  LS.set('mwh.space',SPACE)}
/* key order does not matter when deciding whether anything changed */
const stable=v=>v&&typeof v==='object'?(Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}'):JSON.stringify(v);
/* read, merge, write back only onto the version read (rev): if the other phone wrote in between, read again */
async function spaceStateSync(){let n=0;
  for(let i=0;i<4;i++){const rows=await sbFetch('/rest/v1/space_state?select=rev,data&space_id=eq.'+encodeURIComponent(SPACE.id)),row=rows&&rows[0];
    if(!row)throw new Error('같이 관리 공간을 찾지 못했어요');
    n+=mergeState(row.data);
    if(stable(sharedState())===stable(row.data||{}))return n;
    const up=await sbFetch(`/rest/v1/space_state?space_id=eq.${encodeURIComponent(SPACE.id)}&rev=eq.${+row.rev}`,{method:'PATCH',headers:{Prefer:'return=representation'},
      body:JSON.stringify({rev:+row.rev+1,data:sharedState(),updated_at:new Date().toISOString(),updated_by:SESS.uid})});
    if(Array.isArray(up)&&up.length)return n}
  throw new Error('두 기기에서 동시에 바꾸고 있어요. 잠시 뒤 다시 동기화하세요')}
/* a memo being typed waits a minute so one edit is one entry (its 'from' keeps the text before the edit) */
async function logSync(){const now=Date.now(),mine=LOG.filter(e=>!e.up&&(!e.u||e.u===SESS.uid)&&(e.act!=='memo'||now-e.at>60e3));
  if(mine.length){await sbFetch('/rest/v1/space_log?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},
      body:JSON.stringify(mine.map(e=>({id:e.i,space_id:SPACE.id,name:(e.by||SPACE.me||'').slice(0,20),at:new Date(e.at).toISOString(),
        entry:{item:e.item,title:e.title||'',kind:e.kind||'',act:e.act,from:e.from||'',to:e.to||''}})))});
    for(const e of mine){e.up=1;if(!e.by)e.by=SPACE.me;if(!e.u)e.u=SESS.uid}LS.set('mwh.log',LOG)}
  const rows=await sbFetch(`/rest/v1/space_log?space_id=eq.${encodeURIComponent(SPACE.id)}&select=id,user_id,name,at,entry&order=at.desc&limit=300`)||[];
  return mergeLog(rows.map(r=>({...(r.entry&&typeof r.entry==='object'?r.entry:{}),i:r.id,at:Date.parse(r.at),by:r.name||'',u:r.user_id||''})))}

async function syncNow(manual){if(!SB_ON||!SESS||SYNC.busy)return;SYNC.busy=true;SYNC.err='';renderAcct();
  try{await spaceLoad();
    const rows=await sbFetch('/rest/v1/user_state?select=data&user_id=eq.'+encodeURIComponent(SESS.uid));
    let n=mergeState(rows&&rows[0]&&rows[0].data),ln=0;
    if(SPACE){n+=await spaceStateSync();ln=await logSync()}
    await sbFetch('/rest/v1/user_state?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:SESS.uid,data:localState(),updated_at:new Date().toISOString()})});
    SYNC.at=Date.now();LS.set('mwh.syncAt',SYNC.at);if(n||ln){renderTracker();if(!$('#v-prep').hidden)renderPrep();if(!$('#v-plan').hidden)renderPlan()}
    if(manual)toast(n?`변경 ${n}건을 합쳤어요`:'동기화했어요')}
  catch(e){SYNC.err=String(e.message||e);if(manual)toast('동기화 실패: '+SYNC.err)}
  finally{SYNC.busy=false;renderAcct()}}
var syncT=0;
function onLocalChange(){if(SB_ON&&SESS){clearTimeout(syncT);syncT=setTimeout(()=>syncNow(),1500)}}

/* ---- history display (tracker cards, the checklist, the account card) ---- */
function logWhen(t){const m=Math.round((Date.now()-t)/6e4),d=new Date(t);
  return m<1?'방금':m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`}
function logTxt(e){switch(e.act){
  case 'add':return `저장 (${e.to||'관심'})`;case 'del':return '목록에서 지움';case 'status':return `${e.from||'—'} → ${e.to||'—'}`;
  case 'memo':return e.to?'메모 수정':'메모 지움';case 'date':return e.to?'일정 '+e.to:'일정 지움';case 'insp':return `인스펙션 체크 ${e.to}/${INSPECT.length}`;
  case 'check':return '체크';default:return '체크 해제'}}
function logLI(e,withTitle){return `<li><span class="lw">${e.by?`<b>${esc(e.by)}</b> · `:''}${esc(logWhen(e.at))}</span><span class="lt">${withTitle&&e.title?esc(e.title)+' · ':''}${esc(logTxt(e))}</span>`
  +`${e.act==='memo'&&e.from?`<details class="lprev"><summary>이전 메모 보기</summary><p>${esc(e.from)}</p></details>`:''}</li>`}
const itemLog=id=>LOG.filter(e=>e.item===id).reverse();
function logHTML(id){const xs=itemLog(id).slice(0,15);return xs.length?`<div class="nlog"><b>변경 기록</b><ul class="lgl">${xs.map(e=>logLI(e)).join('')}</ul></div>`:''}
function lastHTML(id){if(!SPACE)return '';const e=itemLog(id)[0];return e&&e.by?`<p class="tlast">${esc(e.by)} · ${esc(logWhen(e.at))} · ${esc(logTxt(e))}</p>`:''}

/* ---- the account card on the resume page ---- */
const agoMin=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'방금':m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전'};
const GLOGO='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.7 10.9l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
function spaceHTML(){const nm=esc(SYNC.nm||SPACE&&SPACE.me||SESS.name||'');
  if(!SPACE)return `<div class="space"><b>같이 관리</b><span>둘이 같은 지원 현황과 체크리스트를 보고, 누가 언제 무엇을 바꿨는지 기록이 남아요. 한 사람이 시작하고 초대 코드를 알려 주면 돼요.</span>
    ${SYNC.join?`<form class="aform" data-a="join"><input id="sCode" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="초대 코드 8자리" aria-label="초대 코드" value="${esc(SYNC.code||'')}" required><input id="sName" maxlength="20" placeholder="기록에 보일 내 이름" aria-label="기록에 보일 내 이름" value="${nm}" required><button class="btn sm pri" type="submit"${SYNC.busy?' disabled':''}>참여</button><button class="btn sm" type="button" data-a="nojoin">취소</button></form>`
    :`<form class="aform" data-a="mkspace"><input id="sName" maxlength="20" placeholder="기록에 보일 내 이름" aria-label="기록에 보일 내 이름" value="${nm}" required><button class="btn sm pri" type="submit"${SYNC.busy?' disabled':''}>같이 관리 시작</button><button class="btn sm" type="button" data-a="tojoin">초대 코드로 참여</button></form>`}</div>`;
  const others=SPACE.members.filter(m=>m.uid!==SESS.uid),recent=LOG.slice(-8).reverse();
  return `<div class="space"><b>같이 관리 중 · ${esc(SPACE.me)}${others.length?' · '+others.map(m=>esc(m.name)).join(' · '):''}</b>
    ${others.length?'<span>지원 현황과 체크리스트를 같이 써요. 바꾸면 몇 초 뒤 상대 기기에도 보여요.</span>'
      :`<span>상대가 로그인한 뒤 '초대 코드로 참여'에 이 코드를 넣으면 돼요. 둘이 모이면 코드는 더 쓸 수 없어요.</span><div class="scode"><code>${esc(SPACE.code)}</code><button class="btn sm" type="button" data-a="copycode">복사</button><button class="btn sm ghost" type="button" data-a="newcode">새 코드</button></div>`}
    ${recent.length?`<details class="srecent"><summary>최근 변경 ${recent.length}건</summary><ul class="lgl">${recent.map(e=>logLI(e,1)).join('')}</ul></details>`:''}
    <div class="aacts"><button class="btn sm ghost" type="button" data-a="rename">내 이름 바꾸기</button><button class="btn sm ghost" type="button" data-a="leave">같이 관리 나가기</button></div></div>`}
/* the account button in the header (right of the alert bell): who is signed in, and a short menu */
const PERSON_ICO='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
function renderAcctBtn(){const b=$('#acctBtn');if(!b)return;const on=SB_ON&&SESS;
  const nm=on?String(SPACE&&SPACE.me||SESS.name||SESS.email||'?').trim():'';
  b.innerHTML=on?`<span class="acct-av">${esc([...nm][0]||'?').toUpperCase()}</span><span class="acct-dot${SYNC.err?' err':''}"></span>`:PERSON_ICO;
  b.classList.toggle('on',!!on);b.setAttribute('aria-label',on?'계정: 로그인됨'+(SPACE?', 같이 관리 중':''):'계정: 로그인 안 됨');
  if(!$('#acctPop').hidden)$('#acctPop').innerHTML=acctMenuHTML()}
function acctMenuHTML(){
  if(SB_ON&&SESS){const others=SPACE?SPACE.members.filter(m=>m.uid!==SESS.uid).map(m=>m.name):[];
    return `<div class="am-who"><b>${esc(SESS.email||'로그인됨')}</b><span>${SYNC.busy?'동기화 중…':SYNC.err?'동기화 실패 — '+esc(SYNC.err):SYNC.at?'마지막 동기화 '+agoMin(SYNC.at):'아직 동기화 전'}</span>`
      +`<span>${SPACE?'같이 관리 중 · '+esc(SPACE.me)+(others.length?' · '+others.map(esc).join(' · '):' · 상대 초대 전'):'같이 관리: 아직 시작 안 함'}</span></div>`
      +`<div class="am-acts"><button type="button" data-am="sync"${SYNC.busy?' disabled':''}>지금 동기화</button><button type="button" data-am="manage">${SPACE?'같이 관리·변경 기록':'같이 관리 시작하기'}</button>`
      +`<button type="button" data-am="out" class="am-out">로그아웃</button></div>`}
  if(SB_ON&&CAN)return `<div class="am-who"><b>로그인 안 됨</b><span>로그인하면 휴대폰·컴퓨터끼리 지원 현황이 맞춰지고, 둘이 같이 관리할 수 있어요.</span></div>`
    +`<div class="am-acts"><button class="gbtn" type="button" data-am="google"${SYNC.busy?' disabled':''}>${GLOGO}<span>Google로 로그인</span></button><button type="button" data-am="mail">이메일 코드로 로그인</button></div>`;
  if(SB_ON)return `<div class="am-who"><b>로그인은 GitHub 페이지에서</b><span>이 미리보기 창에서는 로그인할 수 없어요.</span></div><div class="am-acts"><a href="${PAGES}#me/acct" target="_blank" rel="noopener">GitHub 페이지 열기</a></div>`;
  return `<div class="am-who"><b>이 기기에만 저장 중</b><span>로그인 동기화가 아직 켜지지 않았어요.</span></div><div class="am-acts"><button type="button" data-am="manage">백업 파일로 옮기기</button></div>`}
function acctMenu(open){const p=$('#acctPop'),b=$('#acctBtn');if(open===undefined)open=p.hidden;
  if(open)p.innerHTML=acctMenuHTML();p.hidden=!open;b.setAttribute('aria-expanded',String(open));if(open){const f=p.querySelector('button,a');f&&f.focus()}}
$('#acctBtn').addEventListener('click',e=>{e.stopPropagation();acctMenu()});
document.addEventListener('click',e=>{if(!$('#acctPop').hidden&&!e.target.closest('#acctPop'))acctMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#acctPop').hidden){acctMenu(false);$('#acctBtn').focus()}});
/* sign in with Google, or go to the account card (email code, 같이 관리, backup); also used by the alert bell */
function acctGo(a){if(a==='google'){googleLogin().catch(err=>toast('로그인을 시작하지 못했어요: '+(err.message||err)));return}
  if(a==='mail'){SYNC.mail=true;renderAcct()}location.hash='#me/acct';
  setTimeout(()=>{$('#acct').scrollIntoView({block:'start'});const i=a==='mail'&&$('#aEmail');i&&i.focus({preventScroll:true})},150)}   // again after the page has drawn
$('#acctPop').addEventListener('click',e=>{const b=e.target.closest('[data-am]');if(!b)return;const a=b.dataset.am;
  if(a==='google'){acctGo(a);return}
  acctMenu(false);
  if(a==='sync')syncNow(true);
  else if(a==='out')signOut();
  else acctGo(a)});
/* the alert bell while signed out: alerts belong to an account */
function alertLoginHTML(){const lead='<strong>로그인하면 채용 알림을 볼 수 있어요</strong><p>새 공고와 마감이 다가오는 추천 공고를 계정마다 따로 모아요. 읽음 표시는 로그인한 휴대폰·컴퓨터끼리 맞춰져요.</p>';
  if(SB_ON&&CAN)return `<div class="ja-login">${lead}<div class="ja-login-acts"><button class="gbtn" type="button" data-ja-acct="google"${SYNC.busy?' disabled':''}>${GLOGO}<span>Google로 로그인</span></button><button class="btn" type="button" data-ja-acct="mail">이메일 코드로 로그인</button></div></div>`;
  if(SB_ON)return `<div class="ja-login">${lead}<div class="ja-login-acts"><a class="btn" href="${PAGES}#me/acct" target="_blank" rel="noopener">GitHub 페이지에서 로그인</a></div><p>이 미리보기 창에서는 로그인할 수 없어요.</p></div>`;
  return '<div class="ja-login"><strong>채용 알림은 로그인한 계정에서만 볼 수 있어요</strong><p>로그인 기능이 아직 켜지지 않았어요.</p></div>'}
async function signOut(){try{await sbFetch('/auth/v1/logout',{method:'POST'})}catch(_){}
  SESS=null;SPACE=null;LS.set('mwh.sb',null);LS.set('mwh.space',null);renderAcct();renderTracker();toast('로그아웃했어요. 이 기기의 기록은 그대로 있어요')}
function renderAcct(){renderAcctBtn();if(alertUid()!==ALERT_UID)collectJobAlerts();   // signed in or out: that account's alerts, or none
  const el=$('#acct');if(!el)return;let h='';
  if(SB_ON&&SESS)h=`<div class="arow"><span class="adot ok"></span><div><b>${esc(SESS.email)}</b><span>${SYNC.busy?'동기화 중…':SYNC.err?'동기화 실패 — '+esc(SYNC.err):SYNC.at?'마지막 동기화 '+agoMin(SYNC.at):'아직 동기화 전'} · 로그인한 기기끼리 지원 현황·체크리스트가 맞춰져요</span></div></div>
    ${spaceHTML()}
    <div class="aacts"><button class="btn sm pri" type="button" data-a="sync"${SYNC.busy?' disabled':''}>지금 동기화</button><button class="btn sm" type="button" data-a="out">로그아웃</button><button class="btn sm" type="button" data-a="wipe">계정과 서버 기록 삭제</button></div>`;
  else if(SB_ON&&CAN)h=SYNC.step==='code'?`<div class="arow"><div><b>${esc(SYNC.email)}로 보낸 6자리 코드를 넣으세요</b><span>메일이 안 보이면 스팸함을 확인하세요. 코드는 한 시간 안에 써야 해요.</span></div></div>
    <form class="aform" data-a="verify"><input id="aCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" placeholder="123456" aria-label="인증 코드" required><button class="btn sm pri" type="submit"${SYNC.busy?' disabled':''}>로그인</button><button class="btn sm" type="button" data-a="back">이메일 다시 입력</button></form>`
    :`<div class="arow"><div><b>로그인하고 같이 관리하기</b><span>휴대폰·컴퓨터끼리 지원 현황이 맞춰지고, 둘이 같이 관리하면 누가 무엇을 바꿨는지 기록이 남아요.</span></div></div>
    <div class="aacts"><button class="btn gbtn" type="button" data-a="google"${SYNC.busy?' disabled':''}>${GLOGO}<span>Google로 로그인</span></button></div>
    <details class="amail"${SYNC.mail?' open':''}><summary>이메일 코드로 로그인</summary><form class="aform" data-a="send"><input id="aEmail" type="email" autocomplete="email" placeholder="이메일 주소" aria-label="이메일" required value="${esc(SYNC.email)}"><button class="btn sm" type="submit"${SYNC.busy?' disabled':''}>코드 받기</button></form></details>`;
  else if(SB_ON)h=`<div class="arow"><div><b>로그인은 GitHub 페이지에서</b><span>이 미리보기 창에서는 로그인할 수 없어요.</span></div></div>`;
  else h=`<div class="arow"><div><b>이 기기에만 저장 중</b><span>로그인 동기화는 아직 켜지지 않았어요. 다른 기기로 옮길 때는 아래 백업 파일을 쓰세요.</span></div></div>`;
  if(!CAN){el.innerHTML=h+`<div class="abk"><small>백업 파일과 로그인은 <a href="${PAGES}#me" target="_blank" rel="noopener">GitHub 페이지</a>에서 쓸 수 있어요. 이 미리보기 창에서는 파일을 내려받을 수 없어요.</small></div>`;return}
  h+=`<div class="abk"><button class="btn sm" type="button" data-a="export">백업 파일 내려받기</button><label class="btn sm">백업 파일 불러오기<input type="file" id="aImport" accept="application/json,.json" hidden></label><small>백업에는 저장한 공고·매물과 진행 상태, 체크리스트, 변경 기록이 들어가요. 이력서 분석 결과는 들어가지 않아요.</small></div>`;
  el.innerHTML=h}

const SPERR={bad_code:'초대 코드가 맞지 않아요',space_full:'이미 두 명이 같이 쓰고 있는 공간이에요',already_in_space:'이미 다른 같이 관리 공간에 들어가 있어요. 먼저 나가 주세요',name_required:'기록에 보일 이름을 넣어 주세요',not_signed_in:'다시 로그인해 주세요'};
const spErr=e=>{const m=String(e&&e.message||e);for(const k in SPERR)if(m.includes(k))return SPERR[k];return '실패: '+m.slice(0,80)};
$('#acct').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,a=f.dataset.a;if(SYNC.busy)return;SYNC.busy=true;renderAcct();
  try{if(a==='send'){const em=(f.querySelector('#aEmail').value||'').trim().toLowerCase();SYNC.email=em;
      await sbFetch('/auth/v1/otp',{method:'POST',body:JSON.stringify({email:em,create_user:!!SB.signup})});SYNC.step='code';toast('코드를 보냈어요')}
    else if(a==='verify'){const code=(f.querySelector('#aCode').value||'').replace(/\D/g,'');
      sbKeep(await sbFetch('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:'email',email:SYNC.email,token:code})}));SYNC.step='email';SYNC.mail=false;toast('로그인했어요');SYNC.busy=false;syncNow(true);return}
    else if(a==='mkspace'||a==='join'){const nm=(f.querySelector('#sName').value||'').trim().slice(0,20);SYNC.nm=nm;   // kept if it fails, so nothing has to be typed again
      if(a==='mkspace')await rpc('create_space',{p_name:nm});else{SYNC.code=(f.querySelector('#sCode').value||'').trim();await rpc('join_space',{p_code:SYNC.code,p_name:nm})}
      SYNC.join=false;SYNC.nm=SYNC.code='';for(const x of LOG)if(!x.up&&!x.by)x.by=nm;LS.set('mwh.log',LOG);
      toast(a==='mkspace'?'같이 관리를 시작했어요. 초대 코드를 상대에게 알려 주세요':'같이 관리에 들어왔어요');SYNC.busy=false;await syncNow();return}}
  catch(err){const m=String(err.message||err);toast(a==='mkspace'||a==='join'?spErr(err):/signups? not allowed|not found|otp_disabled/i.test(m)?'등록된 이메일이 아니에요. 관리자에게 추가해 달라고 하세요':/expired|invalid/i.test(m)?'코드가 맞지 않거나 만료됐어요':/rate|seconds/i.test(m)?'잠시 뒤에 다시 시도하세요':'실패: '+m)}
  SYNC.busy=false;renderAcct()});
$('#acct').addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('amail'))SYNC.mail=e.target.open},true);
$('#acct').addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='sync')syncNow(true);
  else if(a==='google'){if(!SYNC.busy)googleLogin().catch(err=>toast('로그인을 시작하지 못했어요: '+(err.message||err)))}
  else if(a==='back'){SYNC.step='email';renderAcct()}
  else if(a==='tojoin'||a==='nojoin'){SYNC.join=a==='tojoin';renderAcct();if(SYNC.join)$('#sCode').focus()}
  else if(a==='copycode'){try{await navigator.clipboard.writeText(SPACE.code);toast('초대 코드를 복사했어요')}catch(_){toast('초대 코드: '+SPACE.code)}}
  else if(a==='newcode'){try{const c=await rpc('new_invite_code');SPACE.code=String(c||'');LS.set('mwh.space',SPACE);renderAcct();toast('새 코드를 만들었어요. 예전 코드는 이제 안 돼요')}catch(err){toast(spErr(err))}}
  else if(a==='rename'){const nm=(prompt('기록에 보일 이름 (20자까지)',SPACE.me)||'').trim().slice(0,20);if(!nm||nm===SPACE.me)return;
    try{await sbFetch(`/rest/v1/space_members?space_id=eq.${encodeURIComponent(SPACE.id)}&user_id=eq.${encodeURIComponent(SESS.uid)}`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:nm})});
      SPACE.me=nm;const me=SPACE.members.find(m=>m.uid===SESS.uid);if(me)me.name=nm;LS.set('mwh.space',SPACE);renderAcct();toast('이름을 바꿨어요. 앞으로의 기록에 쓰여요')}catch(err){toast(spErr(err))}}
  else if(a==='leave'){if(!confirm('같이 관리에서 나갈까요? 이 기기의 지원 현황과 기록은 그대로 남고, 상대 기기와는 더 이상 맞춰지지 않아요. 마지막 사람이 나가면 공유 기록이 서버에서 지워져요.'))return;
    try{await rpc('leave_space');SPACE=null;LS.set('mwh.space',null);renderAcct();renderTracker();toast('같이 관리에서 나왔어요')}catch(err){toast(spErr(err))}}
  else if(a==='out')signOut();
  else if(a==='wipe'){if(!confirm('서버에 저장된 내 지원 기록과 로그인 계정을 지웁니다. 같이 관리 중이면 그 공간에서도 빠지고, 남은 사람이 없으면 공유 기록도 지워져요. 이 기기의 기록은 남아요. 되돌릴 수 없어요. 계속할까요?'))return;
    try{await rpc('delete_me');try{localStorage.removeItem(alertKey(SESS.uid))}catch(_){}SESS=null;SPACE=null;LS.set('mwh.sb',null);LS.set('mwh.space',null);toast('계정과 서버 기록을 지웠어요')}catch(err){toast('삭제 실패: '+(err.message||err))}renderAcct();renderTracker()}
  else if(a==='export')exportBackup()});
function exportBackup(){const blob=new Blob([JSON.stringify({...localState(),log:LOG.map(({up,...e})=>e),exported:new Date().toISOString()},null,1)],{type:'application/json'});
  const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='melbourne-whm-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2e3);toast('백업 파일을 내려받았어요')}
$('#acct').addEventListener('change',async e=>{if(e.target.id!=='aImport')return;const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>4e6)throw new Error('파일이 너무 커요');const o=JSON.parse(await f.text());if(!o||o.app!=='mwh')throw new Error('이 앱의 백업 파일이 아니에요');
    const n=mergeState(o);toast(n?`백업에서 ${n}건을 합쳤어요`:'이미 같은 내용이에요');onLocalChange()}catch(err){toast('불러오지 못했어요: '+(err.message||err))}});

renderAcct();
if(SB_ON&&CAN)finishOAuth().then(done=>{if(!done&&SESS)syncNow()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&SB_ON&&SESS&&Date.now()-SYNC.at>30e3)syncNow()});
/* in a shared space, pick up the other person's changes while the app is open */
setInterval(()=>{if(SB_ON&&SESS&&SPACE&&document.visibilityState==='visible'&&Date.now()-SYNC.at>110e3)syncNow()},60e3);
