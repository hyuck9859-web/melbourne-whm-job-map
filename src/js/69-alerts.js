/* In-app job alerts. Feed IDs and read state never leave this browser. */
const ALERT_KEY='mwh.job-alerts.v1', ALERT_TTL=45*864e5, ALERT_MAX=12000;
const PICKED_JOBS=[{
  id:'pick:micf-2027-foh',title:'멜버른 국제 코미디 페스티벌 관객 안내 스태프',
  meta:'멜버른 CBD · 캐주얼 · A$34.45/시간',
  body:'입장권 확인·좌석 안내·관객 응대. 교육 3/22~23, 근무 3/24~4/18. 2월 시작이나 주 4일 근무는 보장되지 않아요. 채용 시 호주 근로 자격 증빙이 필요해요.',
  deadline:'2027-01-03T23:59:59+11:00',due:'1/3 23:59 멜버른 / 21:59 한국',
  source:'https://www.comedyfestival.com.au/about-us/work-with-us/',
  apply:'https://airtable.com/appmPhybtzYMhfhh8/pagd9nqHRllF0SXTw/form'
}];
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
  const before=new Map(state.known),unread=new Set(state.unread);
  for(const j of posts){
    if(!j.id)continue;
    const k=alertJobKey(j);
    if(!migrate&&state.at&&!before.has(j.id)&&(!k||!before.has(k)))unread.add(j.id);
    before.set(j.id,at);
    if(k)before.set(k,at);
  }
  const known=[...before].filter(([,last])=>last>=at-ALERT_TTL).sort((a,b)=>b[1]-a[1]).slice(0,ALERT_MAX);
  const retained=new Set(known.map(([id])=>id));
  return {...state,schema:2,at,known,unread:[...unread].filter(id=>retained.has(id))};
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
let ALERTS=alertState(LS.get(ALERT_KEY,null));
const ad=$('#jobAlerts'),ab=$('#jobAlertsBtn'),al=$('#jobAlertsList'),ar=$('#jobAlertsRead');
const livePicks=()=>PICKED_JOBS.filter(j=>Date.parse(j.deadline)>=Date.now());
let ALERT_REFRESH='idle';
const availableAlerts=()=>{
  const unread=new Set(ALERTS.unread),seen=new Set(),groups={priority:[],review:[],cached:[]};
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
const persistAlerts=()=>LS.set(ALERT_KEY,ALERTS);
function collectJobAlerts(){
  if(META.jobs&&JOBS.length){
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
  ${rows?`<details><summary>출처별 수집 상태</summary><ul>${rows}</ul></details>`:''}`;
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
function renderJobAlerts(){
  const {priority,review,cached}=availableAlerts(),picks=livePicks(),read=new Set(ALERTS.readPicks);
  const n=priority.length+picks.filter(p=>!read.has(p.id)).length,badge=$('#jobAlertsCount');
  badge.hidden=!n;badge.textContent=n>99?'99+':n;
  ab.setAttribute('aria-label',n?`채용 알림, 안 읽은 알림 ${n}건`:'채용 알림');
  if(!ad.open)return;
  ar.disabled=!n&&!review.length;
  const status=ALERT_REFRESH==='checking'?'새 데이터 확인 중…':ALERT_REFRESH==='fail'?'확인 실패 · 마지막으로 받은 자료를 표시해요.':ALERT_REFRESH==='same'?'받아둔 버전과 같아요.':ALERT_REFRESH==='new'?'새 데이터를 받았어요.':'';
  const card=(j,reviewing)=>`<article class="job-alert"><span class="job-alert-kicker">${reviewing?'조건 확인':'새 수집 공고'}${PROF&&j._s?esc(' · 맞춤 '+j._s.score+'점'):''}</span><strong>${esc(j.title)}</strong><span>${esc([j.org,areaName(j),j.pay,j.type,SRCN[j.src]||''].filter(Boolean).join(' · '))}</span>${j.until?`<p>목록 마감 ${esc(j.until.slice(0,10))} · 원문에서 재확인</p>`:''}${reviewing&&alertWarnings(j).length?`<p>${esc(alertWarnings(j).join(' · '))}</p>`:''}<a class="btn sm" data-alert-job="${esc(j.id)}" href="#jobs/${encodeURIComponent(j.id)}">앱에서 보기</a> <a class="btn sm" data-alert-job="${esc(j.id)}" href="${U(j.url)}" target="_blank" rel="noopener">원문</a></article>`;
  const keepOpen=al.querySelector?.('[data-alert-review]')?.open;
  al.innerHTML=`<section class="job-alert"><button class="btn sm" type="button" data-alert-refresh ${ALERT_REFRESH==='checking'?'disabled':''}>새 데이터 확인</button><span role="status">${status}</span>${sourceSummary()}</section>`
  +picks.map(p=>`<article class="job-alert"><span class="job-alert-kicker">${read.has(p.id)?'직접 확인한 추천':'새 추천 · 직접 확인'}</span><strong>${esc(p.title)}</strong><span>${esc(p.meta)}</span><p>${esc(p.body)}</p><span>마감 ${esc(p.due)}</span><div><a class="btn sm" data-alert-pick="${esc(p.id)}" href="${U(p.source)}" target="_blank" rel="noopener">공식 공고</a> <a class="btn sm pri" data-alert-pick="${esc(p.id)}" href="${U(p.apply)}" target="_blank" rel="noopener">지원 양식</a></div></article>`).join('')
  +`<p>자동 알림은 최근 14일 내 새로 확인된 캐주얼·파트타임·임시 공고를 우선해요. 주 4일 근무는 원문이나 고용주에게 확인하세요.</p>`
  +priority.slice(0,30).map(j=>card(j,false)).join('')
  +(!priority.length?'<p>읽지 않은 우선 공고가 없어요.</p>':priority.length>30?`<p>우선 공고 ${priority.length}건 중 30건을 먼저 표시해요.</p>`:'')
  +(review.length?`<details data-alert-review ${keepOpen?'open':''}><summary>조건을 더 확인할 새 공고 ${review.length}건</summary>${review.slice(0,30).map(j=>card(j,true)).join('')}${review.length>30?'<p>처음 30건만 표시해요.</p>':''}</details>`:'')
  +(cached.length?`<p>출처가 갱신되지 않은 공고 ${cached.length}건은 알림에서 보류했어요.</p>`:'');
}
ab.addEventListener('click',()=>{
  if(!ad.open&&typeof ad.showModal==='function')ad.showModal();
  else if(!ad.open)ad.setAttribute('open','');
  renderJobAlerts();
  if(typeof refreshData==='function')refreshData();
});
$('#jobAlertsClose').addEventListener('click',()=>typeof ad.close==='function'?ad.close():ad.removeAttribute('open'));
ar.addEventListener('click',()=>{ALERTS={...ALERTS,unread:[],readPicks:[...new Set([...ALERTS.readPicks,...livePicks().map(p=>p.id)])]};persistAlerts();renderJobAlerts()});
al.addEventListener('click',e=>{
  if(e.target.closest('[data-alert-refresh]')){
    ALERT_REFRESH='checking';renderJobAlerts();
    refreshData(true).then(r=>{ALERT_REFRESH=r;renderJobAlerts()}).catch(()=>{ALERT_REFRESH='fail';renderJobAlerts()});
    return;
  }
  const el=e.target.closest('a[data-alert-job],a[data-alert-pick]');if(!el)return;
  const j=el.dataset.alertJob,p=el.dataset.alertPick;
  ALERTS={...ALERTS,unread:ALERTS.unread.filter(id=>id!==j),readPicks:p?[...new Set([...ALERTS.readPicks,p])]:ALERTS.readPicks};
  persistAlerts();
  if(j&&el.getAttribute('href').startsWith('#')){const h=el.getAttribute('href');e.preventDefault();$('#jobAlertsClose').click();if(location.hash===h)route();else location.hash=h;renderJobAlerts()}
  else setTimeout(renderJobAlerts,0); // let the browser follow the original href first
});
