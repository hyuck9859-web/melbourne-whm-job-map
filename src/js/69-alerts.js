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
function advanceAlerts(raw,ids,at){
  const state=alertState(raw);
  if(!Number.isFinite(at)||at<=state.at||!ids.length)return state; // never set a baseline from an empty or stale fallback
  const before=new Map(state.known),unread=new Set(state.unread);
  ids.forEach(id=>{if(state.at&&!before.has(id))unread.add(id);before.set(id,at)});
  const known=[...before].filter(([,last])=>last>=at-ALERT_TTL).sort((a,b)=>b[1]-a[1]).slice(0,ALERT_MAX);
  const retained=new Set(known.map(([id])=>id));
  return {...state,at,known,unread:[...unread].filter(id=>retained.has(id))};
}
let ALERTS=alertState(LS.get(ALERT_KEY,null));
const ad=$('#jobAlerts'),ab=$('#jobAlertsBtn'),al=$('#jobAlertsList'),ar=$('#jobAlertsRead');
const livePicks=()=>PICKED_JOBS.filter(j=>Date.parse(j.deadline)>=Date.now());
const availableAlerts=()=>{const unread=new Set(ALERTS.unread);return (META.jobs?JOBS:[]).filter(j=>unread.has(j.id)&&!isHid(j.id)&&!isSenior(j)&&!(j.until&&expired(j))&&ageOf(j)<=OLD_D)
  .sort((a,b)=>(b._s?.score??0)-(a._s?.score??0)||b.when-a.when)};
const persistAlerts=()=>LS.set(ALERT_KEY,ALERTS);
function collectJobAlerts(){
  if(META.jobs&&JOBS.length){
    const next=advanceAlerts(ALERTS,JOBS.map(j=>j.id).filter(Boolean),Date.parse(META.jobs.generatedAt));
    if(next!==ALERTS){ALERTS=next;persistAlerts()}
  }
  renderJobAlerts();
}
function renderJobAlerts(){
  const jobs=availableAlerts(),picks=livePicks(),read=new Set(ALERTS.readPicks);
  const n=jobs.length+picks.filter(p=>!read.has(p.id)).length,badge=$('#jobAlertsCount');
  badge.hidden=!n;badge.textContent=n>99?'99+':n;
  ab.setAttribute('aria-label',n?`채용 알림, 안 읽은 알림 ${n}건`:'채용 알림');
  if(!ad.open)return;
  ar.disabled=!n;
  const automatic=jobs.slice(0,30).map(j=>`<article class="job-alert"><span class="job-alert-kicker">새 공고${PROF&&j._s?esc(' · 맞춤 '+j._s.score+'점'):''}</span><strong>${esc(j.title)}</strong><span>${esc([j.org,areaName(j),j.pay,j.type].filter(Boolean).join(' · '))}</span><a class="btn sm" data-alert-job="${esc(j.id)}" href="#jobs/${encodeURIComponent(j.id)}">앱에서 보기</a>${/^https?:\/\//i.test(j.url||'')?` <a class="btn sm" data-alert-job="${esc(j.id)}" href="${U(j.url)}" target="_blank" rel="noopener">원문</a>`:''}</article>`).join('');
  al.innerHTML=picks.map(p=>`<article class="job-alert"><span class="job-alert-kicker">${read.has(p.id)?'추천 공고':'새 추천 공고'}</span><strong>${esc(p.title)}</strong><span>${esc(p.meta)}</span><p>${esc(p.body)}</p><span>마감 ${esc(p.due)}</span><div><a class="btn sm" data-alert-pick="${esc(p.id)}" href="${U(p.source)}" target="_blank" rel="noopener">공식 공고</a> <a class="btn sm pri" data-alert-pick="${esc(p.id)}" href="${U(p.apply)}" target="_blank" rel="noopener">지원 양식</a></div></article>`).join('')+automatic+(jobs.length>30?`<p class="job-alert-empty">새 공고가 ${jobs.length}건 있어요. 위에 30건을 먼저 표시합니다.</p>`:'')+(!jobs.length?`<p class="job-alert-empty">${META.jobs?'읽지 않은 새 수집 공고가 없어요.':'수집 공고를 아직 확인하지 못했어요.'}</p>`:'');
}
ab.addEventListener('click',()=>{
  if(!ad.open&&typeof ad.showModal==='function')ad.showModal();
  else if(!ad.open)ad.setAttribute('open','');
  renderJobAlerts();
});
$('#jobAlertsClose').addEventListener('click',()=>typeof ad.close==='function'?ad.close():ad.removeAttribute('open'));
ar.addEventListener('click',()=>{ALERTS={...ALERTS,unread:[],readPicks:[...new Set([...ALERTS.readPicks,...livePicks().map(p=>p.id)])]};persistAlerts();renderJobAlerts()});
al.addEventListener('click',e=>{
  const el=e.target.closest('a[data-alert-job],a[data-alert-pick]');if(!el)return;
  const j=el.dataset.alertJob,p=el.dataset.alertPick;
  ALERTS={...ALERTS,unread:ALERTS.unread.filter(id=>id!==j),readPicks:p?[...new Set([...ALERTS.readPicks,p])]:ALERTS.readPicks};
  persistAlerts();
  if(j&&el.getAttribute('href').startsWith('#')){const h=el.getAttribute('href');e.preventDefault();$('#jobAlertsClose').click();if(location.hash===h)route();else location.hash=h;renderJobAlerts()}
  else setTimeout(renderJobAlerts,0); // let the browser follow the original href first
});
