/* In-app job alerts, for a signed-in account only: signed out there is no feed and no badge, the bell asks to sign in.
   State is kept on this device per account (mwh.job-alerts.v1.<uid>). Only the read marks (job and pick ids) go to the
   account's own row, so the phone and the computer agree (70-sync.js); they are never shared in a 같이 관리 space. */
const ALERT_KEY='mwh.job-alerts.v1', ALERT_TTL=45*864e5, ALERT_MAX=12000, ALERT_READ_MAX=500, ALERT_PICK_MAX=200;
/* "추천": the list's "볼 만한 공고" picks that have an application deadline, built from the collected postings each time
   (title, pay, dates and deadline come from the posting; nothing is written by hand, so it changes when the posting does) */
function pickedJobs(){
  if(typeof picks!=='function')return [];
  return picks().filter(j=>j.dates&&j.dates.close).map(j=>{const c=j.dates.close;
    return {id:'pick:'+j.id,job:j.id,title:j.title,org:j.org,src:j.src,
      meta:[j.org,areaName(j),j.type,payKo(j)].filter(Boolean).join(' · '),
      bodyHTML:briefHTML(j,true),deadline:c,due:`${tzTxt(c,'Asia/Seoul')} 한국 / ${tzTxt(c,'Australia/Melbourne')} 멜버른`,
      source:j.url,pd:j.pd||'',apply:j.apply||''}})}
function alertState(raw){return raw&&Number.isFinite(raw.at)&&Array.isArray(raw.known)&&Array.isArray(raw.unread)&&Array.isArray(raw.readPicks)?raw:{at:0,known:[],unread:[],readPicks:[]}}
const ALERT_DAY=864e5, ALERT_SLOW=36*60*60*1000, ALERT_RECENT=14;
const ALERT_PART=new Set(['캐주얼','파트타임','임시']);
const ALERT_RISKS=new Set(['below_min','unpaid','cash','abn','commission']);
const alertNorm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
function alertJobKey(j){
  const o=alertNorm(j.org),a=alertNorm(j.area||j.areaKo),t=alertNorm(j.title);
  return o.length>=2&&a&&t.length>=6?'role:'+o+'|'+a+'|'+t:'';
}
function advanceAlerts(raw,posts,at){
  const state=alertState(raw);
  if(!Number.isFinite(at)||at<state.at||!posts.length)return state;
  const migrate=state.schema!==2;
  if(!migrate&&at===state.at)return state;
  const before=new Map(state.known),unread=new Set(state.unread),read=new Set(state.read||[]);
  for(const j of posts){
    if(!j.id)continue;
    const k=alertJobKey(j);
    if(!migrate&&state.at&&!before.has(j.id)&&(!k||!before.has(k))&&!read.has(j.id))unread.add(j.id);
    before.set(j.id,at);
    if(k)before.set(k,at);
  }
  const known=[...before].filter(([,last])=>last>=at-ALERT_TTL).sort((a,b)=>b[1]-a[1]).slice(0,ALERT_MAX);
  const retained=new Set(known.map(([id])=>id));
  const history=[...new Set([...(state.history||[]),...unread])].filter(id=>retained.has(id));
  return {...state,schema:2,at,known,history,unread:[...unread].filter(id=>retained.has(id))};
}
function alertJobLevel(j,sources,now=Date.now()){
  const t=Date.parse(j.posted), until=typeof j.until==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(j.until)?NaN:Date.parse(j.until);
  // Date-only deadlines are ambiguous; on their Melbourne calendar day mark them for review instead.
  const dateOnly=typeof j.until==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(j.until);
  const parts=dateOnly?new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now):[];
  const today=['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value||'').join('-');
  if((dateOnly?j.until<today:(Number.isFinite(until)&&until<=now))||!j.ll||isHid(j.id)||isSenior(j)||
      !/^https?:\/\/[^\s]+$/i.test(j.url||'')||!Number.isFinite(t)||t>now+ALERT_DAY||now-t>ALERT_RECENT*ALERT_DAY)return '';
  const source=sources?.[j.src];
  if(j.type==='풀타임')return '';
  const seen=Date.parse(source?.checkedAt);
  if(source?.ok!==true||Number.isFinite(seen)&&now-seen>ALERT_SLOW)return 'cached';
  const flags=j.flags||[],tags=j.tags||[];
  const lowFit=PROF&&j._s&&j._s.score<50;
  return !ALERT_PART.has(j.type)||!j.pay||flags.some(x=>ALERT_RISKS.has(x))||lowFit||(dateOnly&&j.until===today)||tags.includes('rsa')&&!PROF?.sk?.rsa?'review':'priority';
}
/* whose alerts: the signed-in account (SESS from 70-sync.js); nobody signed in, no alerts */
const alertUid=()=>typeof SESS!=='undefined'&&SESS&&typeof SESS.uid==='string'&&SESS.uid&&(typeof SB_ON==='undefined'||SB_ON)?SESS.uid:'';
const alertKey=u=>ALERT_KEY+'.'+u;
let ALERT_UID='',ALERTS=alertState(null);
try{localStorage.removeItem(ALERT_KEY)}catch(_){}   // alerts kept before they needed an account
function alertAccount(){const u=alertUid();if(u!==ALERT_UID){ALERT_UID=u;ALERTS=alertState(u?LS.get(alertKey(u),null):null)}return u}
const ad=$('#jobAlerts'),ab=$('#jobAlertsBtn'),al=$('#jobAlertsList'),ar=$('#jobAlertsRead');
const livePicks=()=>pickedJobs().filter(j=>Date.parse(j.deadline)>=Date.now());
let ALERT_REFRESH='idle';
const availableAlerts=(withHistory=false)=>{
  const unread=new Set(withHistory?[...(ALERTS.history||[]),...ALERTS.unread]:ALERTS.unread),seen=new Set(),groups={priority:[],review:[],cached:[]};
  const rank={priority:3,review:2,cached:1};
  const sorted=(META.jobs?JOBS:[]).filter(j=>unread.has(j.id)).map(j=>({j,level:alertJobLevel(j,META.jobs?.sources)}))
    .filter(({level})=>level).sort((a,b)=>rank[b.level]-rank[a.level]||(b.j._s?.score??0)-(a.j._s?.score??0)||b.j.when-a.j.when);
  for(const {j,level} of sorted){
    const key=alertJobKey(j)||j.id;
    if(seen.has(key))continue;
    seen.add(key);groups[level].push(j);
  }
  return groups;
};
const persistAlerts=()=>{if(ALERT_UID)LS.set(alertKey(ALERT_UID),ALERTS)};
/* read: kept here and sent with the account (read marks only, newest kept) */
function alertsRead(ids,pickIds){ids=[...ids];pickIds=[...pickIds];if(!ALERT_UID||!ids.length&&!pickIds.length)return;const gone=new Set(ids);
  ALERTS={...ALERTS,history:[...new Set([...(ALERTS.history||[]),...ids])],unread:ALERTS.unread.filter(id=>!gone.has(id)),
    read:[...new Set([...(ALERTS.read||[]),...ids])].slice(-ALERT_READ_MAX),readPicks:[...new Set([...ALERTS.readPicks,...pickIds])].slice(-ALERT_PICK_MAX)};
  persistAlerts();if(typeof onLocalChange==='function')onLocalChange()}
function alertSyncState(){return alertAccount()?{read:(ALERTS.read||[]).slice(-ALERT_READ_MAX),picks:ALERTS.readPicks.slice(-ALERT_PICK_MAX)}:null}
/* read marks from the account's row (another device): plain id strings only */
function mergeAlertSync(r){if(!r||typeof r!=='object'||!alertAccount())return 0;const ok=x=>typeof x==='string'&&x.length<=120;
  const read=new Set(ALERTS.read||[]),picks=new Set(ALERTS.readPicks);
  const addR=(Array.isArray(r.read)?r.read.filter(ok).slice(-ALERT_READ_MAX):[]).filter(x=>!read.has(x)),addP=(Array.isArray(r.picks)?r.picks.filter(ok).slice(-ALERT_PICK_MAX):[]).filter(x=>!picks.has(x));
  if(!addR.length&&!addP.length)return 0;const gone=new Set(addR);
  ALERTS={...ALERTS,read:[...read,...addR].slice(-ALERT_READ_MAX),readPicks:[...picks,...addP].slice(-ALERT_PICK_MAX),
    history:[...new Set([...(ALERTS.history||[]),...ALERTS.unread.filter(id=>gone.has(id))])],unread:ALERTS.unread.filter(id=>!gone.has(id))};
  persistAlerts();renderJobAlerts();return addR.length+addP.length}
function collectJobAlerts(){
  if(alertAccount()&&META.jobs&&JOBS.length){
    const posts=JOBS.slice().sort((a,b)=>Number(META.jobs.sources?.[b.src]?.ok===true)-Number(META.jobs.sources?.[a.src]?.ok===true));
    const next=advanceAlerts(ALERTS,posts,Date.parse(META.jobs.generatedAt));
    if(next!==ALERTS){ALERTS=next;persistAlerts()}
  }
  renderJobAlerts();
}
function sourceSummary(){
  const m=META.jobs,stamp=Date.parse(m?.generatedAt);
  if(!Number.isFinite(stamp))return '<p>자동 수집 데이터를 아직 읽지 못했어요.</p>';
  const active=Object.entries(m.sources||{}).filter(([,s])=>s&&!s.off);
  const rows=active.map(([k,s])=>`<li>${esc(SRCN[k]||k)}: ${s.ok?'수집 성공':s.paused?'정기 수집 대기 · 이전 자료':'수집 실패 · 이전 자료'}${!s.ok&&s.lastAt&&Number.isFinite(Date.parse(s.lastAt))?' · 마지막 '+esc(melFmt(s.lastAt)):''}</li>`).join('');
  const n=active.filter(([,s])=>s.ok).length;
  return `<p>최근 데이터 ${esc(melFmt(m.generatedAt))} (멜버른) · ${active.length?`출처 ${n}/${active.length}곳 최신 수집 성공`:'출처별 결과 없음'}${Date.now()-stamp>ALERT_SLOW?' · 36시간 넘게 갱신되지 않았어요':''}</p>
  ${rows?`<ul>${rows}</ul>`:''}`;
}
function alertWarnings(j){
  const r=[];
  if(!j.pay)r.push('급여 미기재');
  if(!ALERT_PART.has(j.type))r.push(j.type?'주 근무 조건 확인':'고용 형태 미기재');
  if(j.tags?.includes('rsa')&&!PROF?.sk?.rsa)r.push('RSA 필요 여부 확인');
  if(PROF&&j._s&&j._s.score<50)r.push('내 조건과 차이 있음');
  for(const f of j.flags||[])if(ALERT_RISKS.has(f))r.push(FLAGL[f][0]);
  return r;
}
const JA_LIMIT=12;
const jaTabs=$('#jobAlertsTabs'),jaSearch=$('#jobAlertsSearch');
let JA_FILTER='all',JA_QUERY='',JA_LIMIT_NOW=JA_LIMIT;
const JA_LABELS={all:'전체',unread:'안 읽음',review:'조건 확인'};
function alertRows(groups,picks,filter,q){
  const read=new Set(ALERTS.readPicks),unread=new Set(ALERTS.unread);
  const picked=picks.map(p=>({j:p,kind:'pick',fresh:!read.has(p.id)}));
  const automatic=groups.priority.map(j=>({j,kind:'priority',fresh:unread.has(j.id)}));
  const checks=groups.review.map(j=>({j,kind:'review',fresh:unread.has(j.id)}));
  const rows=[...picked,...automatic,...checks];
  const counts={all:rows.length,unread:rows.filter(x=>x.fresh).length,review:checks.length};
  const filtered=rows.filter(x=>(filter!=='unread'||x.fresh)&&(filter!=='review'||x.kind==='review')&&
    (!q||[x.j.title,x.j.org,x.j.area,x.j.areaKo,x.j.meta,SRCN[x.j.src]].filter(Boolean).join(' ').toLowerCase().includes(q)));
  const rank={pick:2,priority:1,review:0};
  filtered.sort((a,b)=>Number(b.fresh)-Number(a.fresh)||rank[b.kind]-rank[a.kind]||(b.j.when||0)-(a.j.when||0));
  return {rows:filtered,counts};
}
function alertRowHTML({j,kind,fresh}){
  const pick=kind==='pick',checking=kind==='review', label=pick?'추천':checking?'조건 확인':fresh?'새 공고':'읽음';
  const title=pick?`<a class="ja-title" data-alert-job="${esc(j.job)}" data-alert-pick="${esc(j.id)}" href="#jobs/${encodeURIComponent(j.job)}">${esc(j.title)}</a>`:`<a class="ja-title" data-alert-job="${esc(j.id)}" href="#jobs/${encodeURIComponent(j.id)}">${esc(j.title)}</a>`;
  const sub=pick?j.meta:[j.org,areaName(j),j.pay,j.type].filter(Boolean).join(' · ');
  const warn=checking?alertWarnings(j):[];
  return `<li class="job-alert" tabindex="-1"><div class="ja-entryline"><span class="ja-tag${fresh?' new':''}${checking?' check':''}">${label}</span>
  <span class="ja-sub">${pick?esc('마감 '+j.due):esc([SRCN[j.src]||j.src,j.posted?.slice(0,10),PROF&&j._s?`맞춤 ${j._s.score}점`:''].filter(Boolean).join(' · '))}</span></div>
  ${title}<div class="ja-sub">${esc(sub)}</div>${warn.length?`<p class="ja-warn">${esc(warn.join(' · '))}</p>`:''}
  ${pick&&j.bodyHTML?`<details><summary class="ja-sub">한눈에 보기</summary><div class="ja-desc brief">${j.bodyHTML}</div></details>`:''}
  <div class="ja-links">${pick?`<a class="ja-link" data-alert-pick="${esc(j.id)}" href="${U(j.source)}" target="_blank" rel="noopener">공식 공고 ↗</a>${j.pd?`<a class="ja-link" data-alert-pick="${esc(j.id)}" href="${U(j.pd)}" target="_blank" rel="noopener">직무 안내 PDF ↗</a>`:''}${j.apply?`<a class="ja-link" data-alert-pick="${esc(j.id)}" href="${U(j.apply)}" target="_blank" rel="noopener">지원 양식 ↗</a>`:''}`:`<a class="ja-link" data-alert-job="${esc(j.id)}" href="${U(j.url)}" target="_blank" rel="noopener">원문 ↗</a>${j.until?`<span class="ja-sub">목록 마감 ${esc(j.until.slice(0,10))}</span>`:''}`}</div></li>`;
}
function renderJobAlerts(){
  const on=!!alertAccount();ad.classList?.toggle('ja-out',!on);
  if(!on){const badge=$('#jobAlertsCount');badge.hidden=true;badge.textContent='';ab.setAttribute('aria-label','채용 알림 (로그인하면 볼 수 있어요)');
    if(!ad.open)return;$('#jaUnread').textContent='로그인한 계정의 알림만 보여요';
    al.innerHTML=typeof alertLoginHTML==='function'?alertLoginHTML():'<div class="ja-login"><strong>로그인하면 채용 알림을 볼 수 있어요</strong></div>';return}
  const unread=availableAlerts(), picks=livePicks(), read=new Set(ALERTS.readPicks);
  const n=unread.priority.length+picks.filter(p=>!read.has(p.id)).length,badge=$('#jobAlertsCount');
  badge.hidden=!n;badge.textContent=n>99?'99+':n;
  ab.setAttribute('aria-label',n?`채용 알림, 안 읽은 우선 알림 ${n}건`:'채용 알림');
  if(!ad.open)return;
  const groups=availableAlerts(true),{rows,counts}=alertRows(groups,picks,JA_FILTER,JA_QUERY);
  ar.disabled=!counts.unread;
  $('#jaUnread').textContent=counts.unread?`안 읽은 알림 ${counts.unread}건`:'새 공고와 추천 공고를 한곳에서';
  for(const [id,label] of Object.entries(JA_LABELS)){
    const b=jaTabs.querySelector?.(`[data-ja-filter="${id}"]`);
    if(b){b.setAttribute('aria-pressed',String(id===JA_FILTER));b.querySelector('span').textContent=counts[id];}
  }
  const top=al.scrollTop||0;
  const shown=rows.slice(0,JA_LIMIT_NOW),more=rows.length-shown.length;
  al.innerHTML=shown.length?`<p class="ja-section-label">${JA_QUERY?'검색 결과':'알림'} ${rows.length}건</p><ol class="ja-section">${shown.map(alertRowHTML).join('')}</ol>
    ${more>0?`<div class="ja-more"><button class="btn sm" type="button" data-alert-more>더 보기 · ${more}건 남음</button></div>`:''}`:
    `<div class="ja-empty"><strong>${JA_QUERY?'검색 결과가 없어요':JA_FILTER==='unread'?'새 알림을 모두 확인했어요':JA_FILTER==='review'?'추가 확인이 필요한 공고가 없어요':'표시할 알림이 없어요'}</strong><p>${JA_QUERY?'공고명이나 지역을 다르게 검색해보세요.':'새 공고가 들어오면 여기에 표시돼요.'}</p></div>`;
  al.scrollTop=top;
  const refresh=$('#jobAlertsRefresh');
  refresh.disabled=ALERT_REFRESH==='checking';
  $('#jobAlertsRefreshStatus').textContent=ALERT_REFRESH==='checking'?' 확인 중…':ALERT_REFRESH==='fail'?' 확인 실패 · 이전 자료 표시':ALERT_REFRESH==='same'?' 새 버전 없음':ALERT_REFRESH==='new'?' 새 데이터 확인 완료':'';
  $('#jobAlertsSources').innerHTML=sourceSummary()+(groups.cached.length?`<p>출처 미갱신으로 보류된 공고 ${groups.cached.length}건</p>`:'')+
    '<p>최근 14일 내 공고를 대상으로 하며, 주 4일 근무는 원문이나 고용주에게 확인하세요.</p>';
}
jaTabs.innerHTML=Object.entries(JA_LABELS).map(([id,label])=>`<button type="button" data-ja-filter="${id}" aria-pressed="${id==='all'}">${label}<span></span></button>`).join('');
function filterAlerts(){JA_LIMIT_NOW=JA_LIMIT;al.scrollTop=0;renderJobAlerts()}
jaTabs.addEventListener('click',e=>{const b=e.target.closest('[data-ja-filter]');if(b){JA_FILTER=b.dataset.jaFilter;filterAlerts()}});
jaSearch.addEventListener('input',()=>{JA_QUERY=jaSearch.value.trim().toLowerCase();filterAlerts()});
ab.addEventListener('click',()=>{
  if(!ad.open&&typeof ad.showModal==='function')ad.showModal();
  else if(!ad.open)ad.setAttribute('open','');
  renderJobAlerts();
  if(ALERT_UID&&typeof refreshData==='function')refreshData();
});
$('#jobAlertsClose').addEventListener('click',()=>typeof ad.close==='function'?ad.close():ad.removeAttribute('open'));
ar.addEventListener('click',()=>{
  const g=availableAlerts();
  alertsRead([...g.priority,...g.review].map(j=>j.id),livePicks().map(p=>p.id));renderJobAlerts();
});
$('#jobAlertsRefresh').addEventListener('click',()=>{
  ALERT_REFRESH='checking';renderJobAlerts();
  refreshData(true).then(r=>{ALERT_REFRESH=r;renderJobAlerts()}).catch(()=>{ALERT_REFRESH='fail';renderJobAlerts()});
});
al.addEventListener('click',e=>{
  if(!ALERT_UID){const acc=e.target.closest('[data-ja-acct]');if(acc){if(acc.dataset.jaAcct!=='google')$('#jobAlertsClose').click();if(typeof acctGo==='function')acctGo(acc.dataset.jaAcct)}return}   // signed out: only the sign-in buttons
  if(e.target.closest('[data-alert-more]')){
    const first=JA_LIMIT_NOW;JA_LIMIT_NOW+=JA_LIMIT;renderJobAlerts();
    al.querySelectorAll?.('.job-alert')[first]?.focus();return;
  }
  const el=e.target.closest('a[data-alert-job],a[data-alert-pick]');if(!el)return;
  const j=el.dataset.alertJob,p=el.dataset.alertPick;
  alertsRead(j?[j]:[],p?[p]:[]);
  if(j&&el.getAttribute('href').startsWith('#')){const h=el.getAttribute('href');e.preventDefault();$('#jobAlertsClose').click();if(location.hash===h)route();else location.hash=h;renderJobAlerts()}
  else setTimeout(renderJobAlerts,0);
});
