/* ---------- 지원 현황: memo and next date per saved item, calendar, items added by hand ---------- */
const DTYPES=['면접','트라이얼','인스펙션','연락','서류 마감','입주','기타'];
const p2=n=>String(n).padStart(2,'0'),ymdOf=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dOf=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));          // local date, no time-zone parsing
const okD=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||''),okT=s=>/^\d{2}:\d{2}$/.test(s||'');
function dInfo(v){const diff=Math.round((dOf(v.d)-dOf(ymdOf(new Date())))/864e5),d=dOf(v.d);
  const md=`${d.getMonth()+1}.${d.getDate()} (${'일월화수목금토'[d.getDay()]})`;
  return{diff,txt:(diff===0?'오늘':diff===1?'내일':diff===-1?'어제':md)+(v.tm?' '+v.tm:''),md}}

/* calendar: an .ics file (iPhone and most calendars open it) and a Google Calendar link. Times are Melbourne time, so an
   interview booked from Korea still lands at the right hour. */
const icsEsc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function calTimes(v){const a=v.d.replace(/-/g,'');
  if(!okT(v.tm)){const n=dOf(v.d);n.setDate(n.getDate()+1);return{all:true,s:a,e:ymdOf(n).replace(/-/g,'')}}
  const t=dOf(v.d);t.setHours(+v.tm.slice(0,2),+v.tm.slice(3,5)+60);return{all:false,s:a+'T'+v.tm.replace(':','')+'00',e:ymdOf(t).replace(/-/g,'')+'T'+p2(t.getHours())+p2(t.getMinutes())+'00'}}
const calTitle=v=>(v.dt?v.dt+' · ':'')+v.title;
const calDesc=v=>[v.sub,v.n,v.url].filter(Boolean).join('\n');
function icsFile(id,v){const c=calTimes(v),now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const TZ=['BEGIN:VTIMEZONE','TZID:Australia/Melbourne','BEGIN:STANDARD','DTSTART:19700405T030000','RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU','TZOFFSETFROM:+1100','TZOFFSETTO:+1000','TZNAME:AEST','END:STANDARD',
    'BEGIN:DAYLIGHT','DTSTART:19701004T020000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=1SU','TZOFFSETFROM:+1000','TZOFFSETTO:+1100','TZNAME:AEDT','END:DAYLIGHT','END:VTIMEZONE'];
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//melbourne-whm-job-map//KO','CALSCALE:GREGORIAN',...(c.all?[]:TZ),'BEGIN:VEVENT',
    'UID:'+id.replace(/[^\w.-]/g,'')+'-'+c.s+'@melbourne-whm-job-map','DTSTAMP:'+now,
    c.all?'DTSTART;VALUE=DATE:'+c.s:'DTSTART;TZID=Australia/Melbourne:'+c.s,c.all?'DTEND;VALUE=DATE:'+c.e:'DTEND;TZID=Australia/Melbourne:'+c.e,
    'SUMMARY:'+icsEsc(calTitle(v)),'DESCRIPTION:'+icsEsc(calDesc(v)),...(/^https?:\/\//.test(v.url||'')?['URL:'+v.url]:[]),
    'BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(calTitle(v)),'END:VALARM','END:VEVENT','END:VCALENDAR'];
  return lines.map(fold).join('\r\n')+'\r\n'}
/* calendar lines longer than 75 bytes are folded onto continuation lines that start with a space */
function fold(l){const te=new TextEncoder(),out=[];let cur='',n=0;for(const ch of l){const b=te.encode(ch).length;if(n+b>74){out.push(cur);cur=' ';n=1}cur+=ch;n+=b}out.push(cur);return out.join('\r\n')}
function saveIcs(id){const v=saved[id];if(!v||!okD(v.d))return;
  const u=URL.createObjectURL(new Blob([icsFile(id,v)],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');
  a.href=u;a.download=(v.dt||'일정')+'-'+v.d+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3);
  toast('캘린더 파일을 열면 일정에 추가돼요')}
const gcal=v=>{const c=calTimes(v);return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(calTitle(v))
  +'&dates='+c.s+'/'+c.e+'&details='+encodeURIComponent(calDesc(v))+(c.all?'':'&ctz=Australia%2FMelbourne')};
const calBtns=(id,v)=>okD(v.d)?`${CAN?`<button class="btn sm" type="button" data-ics="${esc(id)}">${I.cal||''}캘린더에 추가</button>`:''}<a class="btn sm" href="${esc(gcal(v))}" target="_blank" rel="noopener">구글 캘린더</a><button class="btn sm ghost" type="button" data-nclr="${esc(id)}">일정 지우기</button>`:'';

/* the memo/schedule editor, in the detail view and in the tracker */
function noteHTML(id,v){return `<div class="note" data-nid="${esc(id)}">
  <label class="nf"><span>메모</span><textarea data-f="n" rows="3" maxlength="1000" placeholder="연락한 사람, 시급, 준비물, 느낀 점…">${esc(v.n||'')}</textarea></label>
  <div class="nrow"><label class="nf"><span>다음 일정</span><select data-f="dt"><option value="">종류</option>${DTYPES.map(x=>`<option${v.dt===x?' selected':''}>${x}</option>`).join('')}</select></label>
  <label class="nf"><span>날짜</span><input type="date" data-f="d" value="${okD(v.d)?v.d:''}"></label>
  <label class="nf"><span>시간 (멜버른, 선택)</span><input type="time" data-f="tm" value="${okT(v.tm)?v.tm:''}"></label></div>
  <div class="ncal">${calBtns(id,v)}</div></div>`}
let NT=0;
function noteSet(el,now){const box=el.closest('.note'),id=box&&box.dataset.nid,v=id&&saved[id];if(!v)return;
  const f=el.dataset.f,val=el.value.trim();
  if(f==='n')v.n=val.slice(0,1000);else if(f==='d')v.d=okD(val)?val:'';else if(f==='tm')v.tm=okT(val)?val:'';else if(f==='dt')v.dt=DTYPES.includes(val)?val:'';
  for(const k of['n','d','tm','dt'])if(!v[k])delete v[k];
  clearTimeout(NT);const go=()=>{putSaved();if(f!=='n')box.querySelector('.ncal').innerHTML=calBtns(id,v);if(!$('#v-me').hidden)renderUpcoming()};
  if(now)go();else NT=setTimeout(go,700)}
document.addEventListener('input',e=>{if(e.target.matches('.note [data-f="n"]'))noteSet(e.target)});
document.addEventListener('change',e=>{if(e.target.matches('.note [data-f]'))noteSet(e.target,true)});
document.addEventListener('click',e=>{const a=e.target.closest('[data-ics]');if(a){saveIcs(a.dataset.ics);return}
  const c=e.target.closest('[data-nclr]');if(c){const v=saved[c.dataset.nclr];if(!v)return;delete v.d;delete v.tm;delete v.dt;putSaved();
    const box=c.closest('.note');box.querySelector('[data-f="d"]').value='';box.querySelector('[data-f="tm"]').value='';box.querySelector('[data-f="dt"]').value='';box.querySelector('.ncal').innerHTML='';
    if(!$('#v-me').hidden)renderUpcoming();toast('일정을 지웠어요')}});

/* tracker */
let TOPEN=new Set(),MADD=false;
const isManual=id=>id.startsWith('m:');
function upcoming(){return Object.entries(saved).filter(([,v])=>okD(v.d)&&dInfo(v).diff>=-2).sort((a,b)=>(a[1].d+(a[1].tm||'99')).localeCompare(b[1].d+(b[1].tm||'99')))}
function renderUpcoming(){const el=$('#upc');if(!el)return;const xs=upcoming();
  el.innerHTML=xs.length?`<div class="card upc"><b>다가오는 일정 ${xs.length}</b><ul>${xs.map(([id,v])=>{const d=dInfo(v);
    return `<li class="${d.diff<0?'past':d.diff<=1?'soon':''}"><span class="when">${esc(d.txt)}</span><span class="what">${v.dt?`<em>${esc(v.dt)}</em>`:''}${esc(v.title)}</span>${CAN?`<button class="iconbtn" type="button" data-ics="${esc(id)}" aria-label="캘린더에 추가">${I.cal||'+'}</button>`:''}</li>`}).join('')}</ul></div>`:'';
  const j=$('#mejump');if(j){const n=Object.keys(saved).length;j.innerHTML=n?`<a href="#me/track">지원 현황 ${n}</a>${xs.length?`<a href="#me/track">다가오는 일정 ${xs.length}</a>`:''}`:''}}
function itemHTML(id,v,st){const live=id.startsWith('p:')||IDX.has(id),man=isManual(id),d=okD(v.d)?dInfo(v):null;
  const href=man?(/^https?:\/\//.test(v.url||'')?U(v.url):''):U(live?v.link:v.url||v.link),ext=man||!live;
  const memo=(v.n||'').split('\n').filter(Boolean).slice(0,2).join(' · ');
  return `<li data-tid="${esc(id)}"><div class="trow"><div class="tmain">${href?`<a href="${href}"${ext?' target="_blank" rel="noopener"':''}>${esc(v.title)}</a>`:`<b>${esc(v.title)}</b>`}
    <small>${esc(v.sub||'')}${v.t?' · '+esc(v.t):''}${man?' · 직접 추가':live||!LOADED?'':' · 목록에서 내려감 (원문 링크)'}</small>
    ${d?`<span class="tdate ${d.diff<0?'past':d.diff<=1?'soon':''}">${v.dt?esc(v.dt)+' · ':''}${esc(d.txt)}</span>`:''}${memo?`<p class="tmemo">${esc(memo)}</p>`:''}</div>
    <div class="tact"><select data-id="${esc(id)}" aria-label="진행 상태">${st.map(s=>`<option${v.s===s?' selected':''}>${s}</option>`).join('')}</select>
    <button class="iconbtn" type="button" data-ed="${esc(id)}" aria-label="메모·일정" aria-expanded="${TOPEN.has(id)}">${I.edit||'✎'}</button><button class="iconbtn" type="button" data-del="${esc(id)}" aria-label="목록에서 지우기">${I.x}</button></div></div>
    ${TOPEN.has(id)?noteHTML(id,v):''}</li>`}
function maddHTML(){return `<form class="card madd" id="madd"><b>직접 추가</b><p>SEEK·페이스북·지인 소개처럼 여기에 없는 공고나 집도 같이 관리할 수 있어요.</p>
  <div class="seg" role="radiogroup" aria-label="종류"><button type="button" role="radio" data-mk="job" aria-pressed="true">공고</button><button type="button" role="radio" data-mk="home" aria-pressed="false">집</button></div>
  <label class="nf"><span>제목</span><input name="title" required maxlength="200" placeholder="예: Fitzroy 카페 바리스타"></label>
  <label class="nf"><span>업체·동네 (선택)</span><input name="sub" maxlength="200" placeholder="예: Market Lane · Carlton"></label>
  <label class="nf"><span>링크 (선택)</span><input name="url" type="url" inputmode="url" maxlength="400" placeholder="https://"></label>
  <div class="nrow"><label class="nf"><span>진행 상태</span><select name="s">${JSTAT.map(s=>`<option>${s}</option>`).join('')}</select></label></div>
  <label class="nf"><span>메모 (선택)</span><textarea name="n" rows="2" maxlength="1000"></textarea></label>
  <div class="irow"><button class="btn pri sm" type="submit">추가</button><button class="btn sm" type="button" data-mx>취소</button></div></form>`}
function renderTracker(){const items=Object.entries(saved);
  const head=`<div id="upc"></div><div class="trhead"><button class="btn sm" type="button" id="maddBtn" aria-expanded="${MADD}">+ 직접 추가</button></div>${MADD?maddHTML():''}`;
  if(!items.length){$('#tracker').innerHTML=head+'<div class="card pane"><p style="margin:0;color:var(--text-2);font-size:14px">아직 저장한 공고나 매물이 없어요. 상세 화면의 저장·진행 상태 버튼을 누르거나, 위의 \'직접 추가\'로 넣으세요.</p></div>';renderUpcoming();return}
  $('#tracker').innerHTML=head+[['job','공고',JSTAT],['place','가게',JSTAT],['home','집',HSTAT]].map(([k,l,st])=>{const xs=items.filter(([,v])=>v.kind===k);if(!xs.length)return'';
    xs.sort((a,b)=>(okD(b[1].d)?1:0)-(okD(a[1].d)?1:0)||(a[1].d||'').localeCompare(b[1].d||'')||(b[1].u||0)-(a[1].u||0));
    const cnt=st.map(s=>[s,xs.filter(([,v])=>v.s===s).length]).filter(x=>x[1]).map(([s,n])=>`${s} ${n}`).join(' · ');
    return `<div class="card" style="margin-top:12px"><div class="trtop"><b>${l} ${xs.length}</b><span>${cnt}</span></div><ul class="trk">${xs.map(([id,v])=>itemHTML(id,v,st)).join('')}</ul></div>`}).join('');
  renderUpcoming()}
$('#tracker').addEventListener('change',e=>{const id=e.target.dataset.id;if(id&&saved[id]&&e.target.tagName==='SELECT'&&!e.target.closest('.note')){saved[id].s=e.target.value;saved[id].t=new Date().toLocaleDateString('ko-KR');putSaved();renderTracker()}});
$('#tracker').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(b){const id=b.dataset.del,v=saved[id];if(isManual(id)&&!confirm(`'${v.title}'을(를) 지울까요? 직접 추가한 항목은 다시 찾을 수 없어요.`))return;delete saved[id];TOPEN.delete(id);putSaved();renderTracker();toast('지웠어요');return}
  const ed=e.target.closest('[data-ed]');if(ed){const id=ed.dataset.ed;TOPEN.has(id)?TOPEN.delete(id):TOPEN.add(id);renderTracker();if(TOPEN.has(id)){const t=$(`[data-tid="${CSS.escape(id)}"] textarea`);t&&t.focus()}return}
  if(e.target.closest('#maddBtn')){MADD=!MADD;renderTracker();if(MADD)$('#madd [name=title]').focus();return}
  if(e.target.closest('[data-mx]')){MADD=false;renderTracker();return}
  const mk=e.target.closest('[data-mk]');if(mk){const f=$('#madd');f.querySelectorAll('[data-mk]').forEach(x=>x.setAttribute('aria-pressed',x===mk));f.dataset.kind=mk.dataset.mk;
    f.querySelector('[name=s]').innerHTML=(mk.dataset.mk==='home'?HSTAT:JSTAT).map(s=>`<option>${s}</option>`).join('')}});
$('#tracker').addEventListener('submit',e=>{if(e.target.id!=='madd')return;e.preventDefault();const f=e.target,g=n=>f.querySelector(`[name=${n}]`).value.trim();
  const title=g('title'),url=g('url');if(!title){f.querySelector('[name=title]').focus();return}
  if(url&&!/^https?:\/\/\S+$/i.test(url)){toast('링크는 https:// 로 시작하는 주소로 넣어 주세요');f.querySelector('[name=url]').focus();return}
  const id='m:'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n=g('n');
  saved[id]={kind:f.dataset.kind==='home'?'home':'job',title,sub:g('sub'),...(url?{url}:{}),link:url||'',s:g('s'),t:new Date().toLocaleDateString('ko-KR'),...(n?{n}:{})};
  MADD=false;putSaved();renderTracker();renderSum();toast('추가했어요 — 연필 버튼으로 메모·일정을 적을 수 있어요')});

/* new since the last visit: remember which posts were seen when the page goes to the background */
let SEENNOW=null;
function markNew(){const ids=[...JOBS,...HOMES].map(x=>x.id),prev=LS.get('mwh.seen',null);
  if(prev&&Array.isArray(prev.ids)){const o=new Set(prev.ids);NEWID=new Set(ids.filter(i=>!o.has(i)))}else LS.set('mwh.seen',{ids,at:Date.now()});
  SEENNOW=ids}
const saveSeen=()=>{if(SEENNOW)LS.set('mwh.seen',{ids:SEENNOW,at:Date.now()})};
addEventListener('pagehide',saveSeen);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveSeen()});

/* offline, and "check for new data now" */
addEventListener('offline',()=>{toast('오프라인이에요 — 마지막으로 받은 공고·매물을 보여 드려요');renderList()});
addEventListener('online',()=>{renderList();refreshData(true)});
$('#refreshBtn').onclick=async()=>{const b=$('#refreshBtn');b.disabled=true;b.classList.add('spin');
  const r=navigator.onLine===false?'fail':await refreshData(true);b.disabled=false;b.classList.remove('spin');
  if(r==='same')toast(`이미 최신이에요 · ${melFmt(META.jobs.generatedAt)} 수집`);else if(r==='fail')toast('인터넷 연결을 확인해 주세요');else if(r==='skip')toast('잠시 후 다시 시도해 주세요')};
