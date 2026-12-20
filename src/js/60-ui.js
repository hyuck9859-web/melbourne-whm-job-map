
/* ---------- actions ---------- */
const ACT={pick(id){
  if(id.startsWith('m:')){const c=CL[id];if(!c)return;MAP.fit(c.parts.map(p=>({lat:p.lat,lon:p.lon})));return}
  if(id.startsWith('c:')){const c=CL[id];if(!c)return;if(c.items.length===1){openItem(c.items[0].id,{map:1});return}
    const F_=MODE==='jobs'?FJ:FH;F_.area=c.k;F_.areaN=c.name;SHOWN=60;if(DETAIL)closeDetail(true);renderList();MAP.select(id);
    MAP.flyTo(c.lat,c.lon,Math.max(MAP.z(),14));if(MOBILE())SHEET.set('half');LSC().scrollTop=0;return}
  openItem(id,{map:1})}};
$('#list').addEventListener('click',e=>{const b=e.target.closest('.item');if(b){openItem(b.dataset.id);return}
  if(e.target.id==='moreBtn'){SHOWN+=100;const st=LSC().scrollTop;renderList();LSC().scrollTop=st;return}
  if(e.target.id==='resetF'){Object.assign(MODE==='jobs'?FJ:FH,MODE==='jobs'?{cat:null,src:'all',area:null,q:'',new:false,fit:false,saved:false,places:false,role:null}:{src:'all',room:null,area:null,q:'',max:0,gender:'all',recent:false,bills:false,saved:false,short:false});if(MODE!=='jobs')LS.set('mwh.hgen','all');$('#q').value='';$('#qx').hidden=true;renderChips();renderList();MAP.fit(corePts())}});
$('#list').addEventListener('pointerover',e=>{const b=e.target.closest('.item');if(b){const m=markerOf(b.dataset.id);m&&MAP.hl(m,true)}});
$('#list').addEventListener('pointerout',e=>{const b=e.target.closest('.item');if(b){const m=markerOf(b.dataset.id);m&&MAP.hl(m,false)}});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const c=b.dataset.c;
  if(MODE==='jobs'){if(c==='@places'){FJ.places=!FJ.places;FJ.cat=null}else{FJ.places=false;FJ.cat=c||null}}else FH.room=c||null;
  SHOWN=60;if(DETAIL)closeDetail(true);renderChips();renderList();MAP.fit(corePts())});
$('#sum').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(k==='me'){location.hash='#me';return}
  const F_=MODE==='jobs'?FJ:FH;if(k==='fem')setGender(FH.gender==='f'?'all':'f');else F_[k]=!F_[k];if(MODE==='jobs'&&k!=='saved')FJ.places=false;SHOWN=60;if(DETAIL)closeDetail(true);renderChips();renderList();MAP.fit(corePts())});
$('#fsel').addEventListener('change',e=>{const t=e.target;
  if(t.id==='fMax')FH.max=+t.value;else if(t.id==='fGen')setGender(t.value);else if(t.id==='fType'){FJ.type=t.value;renderChips()}
  else if(t.id==='fSort'){if(MODE==='jobs')SORTJ=t.value;else{const[a,b]=t.value.split(/:(.*)/);SORTH=a;if(a==='dist')HORIGIN=b||'home'}}
  SHOWN=60;renderList();LSC().scrollTop=0;if(t.id!=='fSort')MAP.fit(corePts())});
$('#fsel').addEventListener('click',e=>{const b=e.target.closest('.ftog');if(!b)return;const F_=MODE==='jobs'?FJ:FH,k=b.dataset.t;F_[k]=!F_[k];if(k==='lvl')LS.set('mwh.whv',FJ.lvl);
  SHOWN=60;if(MODE==='jobs')renderChips();renderList();LSC().scrollTop=0;if(!F_.noloc)MAP.fit(corePts())});
$('#activef').addEventListener('click',e=>{const b=e.target.closest('.tag');if(!b)return;const F_=MODE==='jobs'?FJ:FH;
  if(b.dataset.x==='area'){F_.area=null;F_.areaN='';MAP.select(null)}else if(b.dataset.x==='role'){FJ.role=null}else{F_.q='';$('#q').value='';$('#qx').hidden=true}
  SHOWN=60;renderList();MAP.fit(corePts())});
let qt=0;$('#q').addEventListener('input',e=>{$('#qx').hidden=!e.target.value;clearTimeout(qt);qt=setTimeout(()=>{(MODE==='jobs'?FJ:FH).q=e.target.value.trim();SHOWN=60;if(DETAIL)closeDetail(true);renderList()},220)});
$('#q').addEventListener('focus',()=>{if(MOBILE()&&SHEET.state()!=='full')SHEET.set('full')});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){MAP.fit(corePts());e.target.blur()}});
$('#qx').onclick=()=>{$('#q').value='';(MODE==='jobs'?FJ:FH).q='';$('#qx').hidden=true;renderList();$('#q').focus()};
$('#fitAll').onclick=()=>MAP.fit(corePts());
$('#goHome').onclick=()=>MAP.home();
addEventListener('keydown',e=>{if(e.key==='Escape'&&DETAIL&&!$('#v-map').hidden)closeDetail(true)});
$('.mode').addEventListener('click',e=>{const a=e.target.closest('a[data-m]');if(!a)return;e.preventDefault();const m=a.dataset.m;
  if(location.hash.replace('#','').split('/')[0]!==m)location.hash='#'+m;else if(DETAIL)closeDetail(true)});

/* ---------- my resume & tracker ---------- */
function ensureProf(){if(!PROF)PROF=defProf();return PROF}
function profChanged(){putProf();setHome();rescore();renderSum();if(LOADED&&!$('#v-map').hidden)renderList()}
function renderMe(){const P_=PROF||defProf(),ev=P_.ev||{};
  const cb=(attr,k,l,on,evk)=>`<label class="cbx"><input type="checkbox" ${attr}="${k}" ${on?'checked':''}><span>${l}${ev[evk||k]?`<small>이력서: “${esc(ev[evk||k])}”</small>`:''}</span></label>`;
  const geo=Object.keys(GEO).filter(k=>Array.isArray(GEO[k])&&hav(CITY,{lat:GEO[k][0],lon:GEO[k][1]})<60).sort();
  $('#profForm').innerHTML=`
  <div class="card pane"><h4>가진 경험·자격 ${P_.file?`<span class="badge s">${esc(P_.file)} · ${esc(P_.at)}</span>`:''}</h4><div class="cbgrid">${Object.keys(SK).map(k=>cb('data-sk',k,SK[k][0],P_.sk[k])).join('')}</div></div>
  <div class="card pane"><h4>언어</h4><div class="form"><div class="fld"><label for="pEng">영어${ev.eng?` <span style="color:var(--text-3)">· 이력서: ${esc(ev.eng)}</span>`:''}</label><select id="pEng">${ENG.map((l,i)=>`<option value="${i}">${l}</option>`).join('')}</select></div></div>
    <div class="cbgrid" style="margin-top:10px">${cb('data-lang','ja','일본어 가능',P_.lang.ja)}${cb('data-lang','zh','중국어 가능',P_.lang.zh)}</div></div>
  <div class="card pane"><h4>원하는 일 <span style="font-weight:400;color:var(--text-2);font-size:13px">· 고르지 않으면 모든 직종을 같은 기준으로 봅니다</span></h4><div class="chipset" id="pWant">${Object.keys(JC).filter(k=>k!=='other').map(k=>`<button type="button" class="chip" data-w="${k}" aria-pressed="${P_.want.includes(k)}"><i style="background:${JC[k][1]}"></i>${JC[k][0]}</button>`).join('')}</div></div>
  <div class="card pane"><h4>근무 조건·사는 곳</h4><div class="form">
    <div class="fld"><label for="pHome">사는 곳 (거리 기준)</label><select id="pHome"><option value="">시티 (기본)</option>${geo.map(k=>`<option value="${esc(k)}">${esc(titleCase(k))}</option>`).join('')}</select></div>
    <div class="fld"><label for="pFrom">일 시작할 수 있는 날</label><input type="date" id="pFrom" min="2026-01-01" max="2030-12-31"></div>
    <div class="fld"><label for="pDays">원하는 근무</label><select id="pDays"><option value="0">상관없음</option>${[2,3,4,5].map(v=>`<option value="${v}">주 ${v}일 이상</option>`).join('')}</select></div>
    <div class="fld"><label for="pMax">출퇴근 최대 거리 (직선)</label><select id="pMax"><option value="0">제한 없음</option>${[3,5,10,15,25].map(v=>`<option value="${v}">${v}km 이내</option>`).join('')}</select></div></div>
    <div class="cbgrid" style="margin-top:10px"><label class="cbx"><input type="checkbox" id="pWk" ${P_.weekend?'checked':''}><span>주말 근무 가능</span></label><label class="cbx"><input type="checkbox" id="pNt" ${P_.night?'checked':''}><span>야간 근무 가능 (밤 10시 이후)</span></label></div></div>
  <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><a class="btn pri" href="#jobs" id="pGo">${PROF?`맞는 공고 보기 (${JOBS.filter(j=>j._s&&j._s.score>=50).length.toLocaleString()}건)`:'공고 보기'}</a>${PROF?'<button class="btn" type="button" id="pReset">조건 모두 지우기</button>':''}</div>`;
  $('#pEng').value=P_.eng??1;$('#pHome').value=P_.home||'';$('#pMax').value=P_.maxKm||0;$('#pFrom').value=P_.from||'';$('#pDays').value=P_.days||0;
  renderRoleRec();renderTracker()}
$('#profForm').addEventListener('change',e=>{const t=e.target,P_=ensureProf();
  if(t.dataset.sk)P_.sk[t.dataset.sk]=t.checked;else if(t.dataset.lang)P_.lang[t.dataset.lang]=t.checked;
  else if(t.id==='pEng')P_.eng=+t.value;else if(t.id==='pHome')P_.home=t.value;else if(t.id==='pMax')P_.maxKm=+t.value;else if(t.id==='pFrom')P_.from=/^\d{4}-\d{2}-\d{2}$/.test(t.value)?t.value:'';else if(t.id==='pDays')P_.days=+t.value;
  else if(t.id==='pWk')P_.weekend=t.checked;else if(t.id==='pNt')P_.night=t.checked;
  profChanged();if(t.id==='pHome'||!$('#pGo').textContent.includes('맞는'))renderMe();else $('#pGo').textContent=`맞는 공고 보기 (${JOBS.filter(j=>j._s&&j._s.score>=50).length.toLocaleString()}건)`});
$('#profForm').addEventListener('click',e=>{const w=e.target.closest('[data-w]');
  if(w){const P_=ensureProf(),k=w.dataset.w;P_.want=P_.want.includes(k)?P_.want.filter(x=>x!==k):[...P_.want,k];w.setAttribute('aria-pressed',P_.want.includes(k));profChanged();$('#pGo').textContent=`맞는 공고 보기 (${JOBS.filter(j=>j._s&&j._s.score>=50).length.toLocaleString()}건)`;return}
  if(e.target.id==='pReset'){PROF=null;try{localStorage.removeItem('mwh.profile')}catch(_){}setHome();rescore();renderMe();toast('조건을 지웠습니다')}
  if(e.target.id==='pGo'){SORTJ='rec';FJ.fit=!!PROF}});
function applyAnalysis(text,file){const a=analyze(text),P_=ensureProf();
  /* a new resume replaces what the last one found; wanted jobs, home and hours stay as set */
  P_.sk={...a.sk};P_.lang={...a.lang};if(a.eng!=null)P_.eng=a.eng;P_.ev={...a.ev};P_.file=file||'붙여 넣은 내용';P_.at=new Date().toLocaleDateString('ko-KR');
  profChanged();renderMe();
  const n=Object.keys(a.sk).length+Object.keys(a.lang).length+(a.eng!=null?1:0);
  const m=$('#parseMsg');m.hidden=false;m.innerHTML=n?`<b>${n}가지를 찾았습니다</b>이력서 문장을 근거로 체크했습니다. 틀린 항목은 직접 고쳐 주세요. 원문 텍스트는 저장하지 않았습니다.`:`<b>찾은 항목이 없습니다</b>경력·자격을 아래에서 직접 체크해 주세요. (글자 ${text.length.toLocaleString()}자를 읽음)`;
  m.scrollIntoView({block:'nearest',behavior:'smooth'})}
async function takeFile(f){if(!f)return;const m=$('#parseMsg');m.hidden=false;m.innerHTML='<b>읽는 중…</b>이 브라우저 안에서 파일을 읽고 있습니다.';
  try{const t=await readResume(f);applyAnalysis(t,f.name)}catch(err){m.innerHTML=`<b>읽지 못했습니다</b>${esc(err.message||String(err))}`}}
$('#file').addEventListener('change',e=>{takeFile(e.target.files[0]);e.target.value=''});
const drop=$('#drop');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over')}));
drop.addEventListener('drop',e=>takeFile(e.dataTransfer.files[0]));
$('#pasteGo').onclick=()=>{const t=$('#paste').value.trim();if(!t){toast('내용을 붙여 넣어 주세요');return}applyAnalysis(t,'');$('#paste').value=''};
/* ---------- guide ---------- */
/* the first-week list moved to the 준비 checklist (61-prep.js), same CHECK keys */
const HFIND={bond_high:'본드·디파짓 5주 이상, 2개월 이상, 또는 한 달 치 렌트를 넘는 금액',advance_high:'N주 선불 (3주 이상)',no_inspect:'인스펙션 불가·선입금·디파짓 먼저·사진만 보고 계약·해외에 있어 열쇠를 보낸다는 말',price_low:'시티에서 비슷한 거리(5km 안·5~15km·15km 밖)의 같은 방(독방·마스터룸) 중간값의 55%보다 싼 금액 (자동 계산)'};
const CAVB='https://www.consumer.vic.gov.au/housing/renting/rent-bond-bills-and-condition-reports/bond/';
/* housing steps: checked items go to CHECK like the first-week list (synced with sign-in). '!x' = an in-app action button */
const HSTEPS=[
['hs1','첫 1~2주 숙소만 먼저 예약','장기 방은 도착해서 직접 보고 정하는 게 안전해요. 시티나 기차역 가까운 호스텔·단기 쉐어에 머물면 인스펙션 다니기 편해요. (실전 팁)','!short','단기 가능 매물 보기'],
['hs2','예산 정하기','주급 대비 렌트를 계산해 보세요. 실수령의 30% 안쪽이면 여유 있는 편이에요.','#guide/budget','렌트 계산'],
['hs3','동네 고르기','동네별 시세, 시티까지 거리, 근처 공고 수를 비교하세요. 일터가 정해지면 매물 목록을 \'저장한 일터 근처\' 순으로 정렬할 수 있어요.','#guide/areas','동네별 시세'],
['hs4','매물 찾고 문의하기','이 지도(호주바다)와 Flatmates·페이스북 그룹을 같이 보세요. 문의 문구에 물어볼 것이 다 들어 있어요.','#guide/htpl','문의 문구'],
['hs9','계약 형태 확인하기','집주인과 직접 계약인지, 기존 세입자에게 빌리는 서블렛인지, 루밍하우스·하숙인지에 따라 지켜지는 권리가 달라요. 문의할 때 먼저 물어보세요.','#guide/types','계약 형태'],
['hs5','직접 보고 체크하기','집을 직접(또는 영상 통화로) 보기 전에는 돈을 보내지 않습니다. 매물을 저장하면 상세 화면에서 인스펙션 체크리스트를 쓸 수 있어요.','#guide/inspect','집 보러 가기'],
['hs6','계약서 읽고 본드 내기','렌트 계약은 쿨링오프가 없어요. 서명 전 체크리스트를 다 채우고, 본드가 1개월치 이하인지 확인해요. 본드는 RTBA에 직접 낼 수도 있어요.','#guide/rent','서명 전 체크리스트'],
['hs7','입주 후 일주일','RTBA 본드 영수증이 왔는지 확인하고, 컨디션 리포트를 사진과 함께 5영업일 안에 돌려줍니다.','#guide/movein','입주할 때'],
['hs8','나갈 때 본드 돌려받기','계약이 끝날 때 나가려면 28일 전에 서면으로 알려요. 계약이 끝나면 RTBA 웹사이트에서 직접 본드 반환을 신청할 수 있어요.','#guide/live','살면서·나갈 때']];
/* sign-before checklist (guide #g-rent): same CHECK store as the steps, so it syncs and shows who ticked it */
const SIGN=[
['sg1','계약 형태와 계약서 속 이름을 확인했다','서블렛이라면 집주인의 서면 허락이 있는지도요.'],
['sg2','렌트 금액·내는 주기·내는 방법이 계약서에 적혀 있다','렌트를 내는 데 수수료를 받는 조항은 불법이에요.'],
['sg3','본드가 1개월치 렌트 이하이고 RTBA에 등록한다','RTBA에 직접 내겠다고 서면으로 말할 수도 있어요.'],
['sg4','선불 렌트가 한도 안이다','주 단위로 내면 14일 치, 그 외에는 한 달 치까지 (루밍하우스는 14일 치, 주 렌트 $900 넘는 집은 예외).'],
['sg5','계약 기간·최소 거주 기간·나갈 때 노티스를 확인했다','계약이 끝날 때 나가려면 28일 전 서면 노티스가 기본이에요.'],
['sg6','빌(전기·가스·물·인터넷) 포함 여부와 나누는 방법이 글로 있다',''],
['sg7','집 규칙(손님·청소·흡연 등)을 읽었고 받아들일 수 있다',''],
['sg8','집주인이 최소 기준·안전 점검 날짜 등을 알려 줬다','서명 전에 알려야 하는 것들이에요.'],
['sg9','서명한 계약서 사본을 받는다','입주 때 계약서 사본·열쇠·컨디션 리포트를 받아요.']];
const INSPECT=['방과 집을 직접(또는 영상 통화로) 봤다','렌트·본드·노티스·최소 거주 기간을 문자나 계약서로 받았다','본드가 1개월치 렌트 이하이고 RTBA에 등록해 준다고 했다','빌(전기·가스·인터넷) 포함 여부와 나누는 방법을 들었다','같이 사는 사람 수와 화장실 수를 확인했다','곰팡이·습기·누수 흔적이 없다','난방이 된다 (거실 고정 난방기는 법정 최소 기준)','현관문이 잠기고, 방문 잠금장치와 개인 열쇠가 있다','온수와 수압을 직접 틀어 봤다','역·정류장에서 오는 길을 밤에도 걸을 만하다','계약 형태와 계약서에 있는 이름을 확인했다 (서블렛이면 집주인 허락)'];   // append only: saved checks are stored by position
const ckList=L=>L.map(([k,t,d,u,l])=>`<li><label><input type="checkbox" data-ck="${k}" ${CHECK[k]?'checked':''}><span>${t}<small>${esc(d)}${u?(u.startsWith('!')?` <button type="button" class="linkbtn" data-go="${u.slice(1)}">${l}</button>`:` <a href="${u}"${u.startsWith('#')?'':' target="_blank" rel="noopener"'}>${l}</a>`):''}</small></span></label></li>`).join('');
function renderGuide(){
  $('#flagRows').innerHTML=Object.values(FLAGL).map(([a,b,c,u])=>flagFx(a,esc(b),c,u,a==='트라이얼 있음'?'b':'w')).join('');
  $('#hflagRows').innerHTML=Object.entries(HFLAGL).map(([k,[a,c,u]])=>flagFx(a,HFIND[k]||'',c,u,'w')).join('');
  $$('.gst[data-hs]').forEach(d=>{d.querySelector('.gst-ck').innerHTML=d.dataset.hs.split(' ').map(k=>prepItemHTML(gstRow(k))).join('')});
  $('#sgsteps').innerHTML=ckList(SIGN);$('#inspList').innerHTML=INSPECT.map(t=>`<li>${esc(t)}</li>`).join('');rcalc();renderAreas();gstHead();gstFoot();
  $$('[data-tpls]').forEach(el=>{el.innerHTML=el.dataset.tpls.split(' ').map(k=>{const[t,d,body]=TPL[k];return `<div class="tpl card"><h4>${t}</h4><p>${d}</p><pre>${esc(body)}</pre><button class="btn sm" type="button" data-tpl="${k}">복사</button></div>`}).join('')});
  calc();renderPrep()}
const flagFx=(a,find,check,u,cls)=>`<details class="fx"><summary><span>찾는 말: ${find}</span><b><span class="badge ${cls}">${a}</span></b></summary><ul><li>${esc(check)}</li></ul>${u?`<p class="fx-src"><a class="src" href="${u}" target="_blank" rel="noopener">근거</a></p>`:''}</details>`;
/* guide steps (<details class="gst" data-hs="tfn pw_pay">): the same rows as the 준비 checklist (HSTEPS or PREP, same CHECK keys),
   without the links back into the guide itself; the rent step also counts the sign-before list.
   In the housing guide the first step with something left gets '다음'. */
const prepRow=k=>{for(const p of PREP)for(const x of p.items)if(Array.isArray(x)&&x[0]===k)return x.slice()};
const gstRow=k=>{const r=/^hs\d/.test(k)?hsRow(k):prepRow(k);r[3]=(r[3]||[]).filter(([u])=>!u.startsWith('#guide/'));return r};
const gstKeys=d=>d.dataset.hs.split(' ').concat(d.dataset.sg?SIGN.map(r=>r[0]):[]);
function gstHead(){let next=null;
  $$('.gst[data-hs]').forEach(d=>{const k=gstKeys(d),n=k.filter(x=>CHECK[x]).length,done=n===k.length;
    d.classList.toggle('done',done);d.querySelector('.gst-c').textContent=done?'완료':`${n}/${k.length}`;if(!done&&!next&&d.closest('#g-house'))next=d});
  $$('.gst').forEach(d=>d.classList.toggle('next',d===next))}
/* end of each step: go on to the next step, or fold this one */
function gstFoot(){document.querySelectorAll('[data-gpart] .gsteps').forEach(g=>{const ds=[...g.querySelectorAll(':scope>.gst')];
  ds.forEach((d,i)=>{if(d.querySelector('.gst-f'))return;const n=ds[i+1];
    d.querySelector('.gst-b').insertAdjacentHTML('beforeend',`<div class="gst-f">${n?`<button type="button" class="btn sm pri" data-gnext>다음 단계: ${esc(n.querySelector('.gst-h b').textContent)}<span aria-hidden="true">→</span></button>`:''}<button type="button" class="btn sm" data-gclose>접기</button></div>`)})})}
/* one step open at a time; a step opened by tapping its header is kept in view */
const gbarBottom=()=>{const b=$('#gbar');return b?b.getBoundingClientRect().bottom:0};
let GTAP=null;
$('#v-guide').addEventListener('toggle',e=>{const d=e.target;if(!(d instanceof Element)||!d.matches('details.gst'))return;
  const tap=GTAP===d;if(tap)GTAP=null;if(!d.open)return;
  d.parentElement.querySelectorAll(':scope>details.gst[open]').forEach(o=>{if(o!==d)o.open=false});
  if(tap)requestAnimationFrame(()=>{if(d.getBoundingClientRect().top<gbarBottom())d.scrollIntoView({block:'start'})})},true);
/* the tab bar sticks to the top; a shadow once it does */
if('IntersectionObserver' in window&&$('#gsent'))new IntersectionObserver(([en])=>$('#gbar').classList.toggle('stuck',!en.isIntersecting),{root:$('#v-guide')}).observe($('#gsent'));
$('#list').addEventListener('click',e=>{if(e.target.closest('.ctax')){LS.set('mwh.hgx',1);renderList();toast('가이드는 워홀 가이드 → 집 구하기에 있어요')}});
$('#v-guide').addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.ck;if(k){setCheck(k,e.target.checked);gstHead()}});
/* from the guide to the housing map with a filter: short stays, one suburb, or a rent ceiling */
function goHomes(o){Object.assign(FH,{short:!!o.short,area:o.area||null,areaN:o.areaN||'',max:o.max||FH.max,old:false,hid:false});SHOWN=60;location.hash='#homes';
  setTimeout(()=>{renderList();if(o.ll){const[a,b]=o.ll.split(',').map(Number);MAP.flyTo(a,b,14)}else MAP.fit(corePts())},80)}
$('#v-guide').addEventListener('click',e=>{const sm=e.target.closest('details.gst>summary');if(sm)GTAP=sm.parentElement;
  const g=e.target.closest('[data-go]');if(g){e.preventDefault();goHomes({short:g.dataset.go==='short'});return}
  const nx=e.target.closest('[data-gnext]');if(nx){const d=nx.closest('.gst'),n=d.nextElementSibling;d.open=false;if(n&&n.matches('.gst')){n.open=true;requestAnimationFrame(()=>n.scrollIntoView({block:'start'}))}return}
  const cl=e.target.closest('[data-gclose]');if(cl){const d=cl.closest('.gst');d.open=false;requestAnimationFrame(()=>{if(d.getBoundingClientRect().top<gbarBottom())d.scrollIntoView({block:'start'})});return}
  const t=e.target.closest('[data-tpl]');if(t){copy(TPL[t.dataset.tpl][2],'복사했습니다 — [ ] 부분을 채워 쓰세요');return}
  if(e.target.closest('[data-amore]')){$('#areaRent table').classList.remove('cut');e.target.closest('[data-amore]').remove();return}
  const l=e.target.closest('a[href^="#guide/"]');if(l&&l.getAttribute('href')===location.hash){e.preventDefault();route();return}   // same link again: open and scroll again
  const a=e.target.closest('[data-area]');if(a){goHomes({area:a.dataset.area,areaN:a.dataset.n,ll:a.dataset.ll});return}
  if(e.target.closest('#rGo')){const m=Math.round(+$('#rRent').value||0);if(m>0)goHomes({max:m})}});
function rcalc(){const r=+$('#rRate').value||0,h=+$('#rHrs').value||0,rent=+$('#rRent').value||0,net=r*h*.85,p=net?rent/net:0,left=net-rent;
  const v=!net?['n','시급과 시간을 넣으세요']:p<=.3?['ok','여유 있는 편']:p<=.4?['mid','빠듯한 편']:['bad','부담이 큰 편'];
  $('#rOut').innerHTML=`<span class="verdict ${v[0]}">${v[1]}</span><div class="big" style="margin-top:8px">실수령의 ${net?Math.round(p*100):'–'}%</div>
  <dl><dt>주 실수령 (세금 15% 가정)</dt><dd>$${Math.round(net)}</dd><dt>렌트 내고 남는 돈</dt><dd>${left<0?'−':''}$${Math.abs(Math.round(left))} / 주</dd><dt>실수령의 30%</dt><dd>주 $${Math.round(net*.3)}</dd><dt>실수령의 40%</dt><dd>주 $${Math.round(net*.4)}</dd></dl>
  ${rent>0?`<button class="btn sm" type="button" id="rGo" style="margin-top:12px">주 $${Math.round(rent)} 이하 매물 보기</button>`:''}`}
['#rRate','#rHrs','#rRent'].forEach(s=>$(s).addEventListener('input',rcalc));
/* suburb table from the loaded listings (last 30 days): count, median rent, distance to the city, jobs within 3 km */
function renderAreas(){const el=$('#areaRent');if(!el)return;const P_='<p style="padding:14px 18px;margin:0;color:var(--text-2);font-size:14px">';
  if(!LOADED){el.innerHTML=P_+'매물을 불러오면 계산해요.</p>';return}
  const g={};for(const h of HOMES){if(!h.ll||isCity(h)||(!h.cur&&ageOf(h)>OLD_D))continue;const k=ckey(h),x=g[k]=g[k]||{k,name:areaName(h),ll:h.ll,a:[],s:[]};if(h.pw>=80&&h.pw<=3000){x.a.push(h.pw);if(h.room==='single'||h.room==='master')x.s.push(h.pw)}}
  const rows=Object.values(g).filter(x=>x.a.length>=4).sort((x,y)=>y.a.length-x.a.length).slice(0,16),jl=JOBS.filter(j=>jobBase(j)&&j.ll&&!isCity(j));
  el.innerHTML=rows.length?`<table class="stack${rows.length>8?' cut':''}"><thead><tr><th>동네</th><th>매물</th><th>독방 중간값</th><th>전체 중간값</th><th>시티까지</th><th>3km 안 공고</th></tr></thead><tbody>${rows.map((x,i)=>{const p={lat:x.ll[0],lon:x.ll[1]},nj=jl.filter(j=>hav(p,{lat:j.ll[0],lon:j.ll[1]})<=3).length;
    return `<tr${i>=8?' class="more"':''}><td data-l="동네"><button type="button" class="linkbtn" data-area="${esc(x.k)}" data-n="${esc(x.name)}" data-ll="${x.ll[0]},${x.ll[1]}">${esc(x.name)}</button></td><td data-l="매물">${x.a.length}</td><td data-l="독방 중간값">${x.s.length>=3?'$'+median(x.s)+'/주':'—'}</td><td data-l="전체 중간값">$${median(x.a)}/주</td><td data-l="시티까지">직선 ${kmTxt(hav(CITY,p))}</td><td data-l="3km 안 공고">${nj}</td></tr>`}).join('')}</tbody></table>${rows.length>8?`<button type="button" class="linkbtn amore" data-amore>${rows.length-8}곳 더 보기</button>`:''}`:P_+'계산할 만큼 매물이 모이지 않았어요.</p>'}
function calc(){const r=+$('#cRate').value||0,cas=$('#cType').value==='casual',h=+$('#cHrs').value||0,reg=$('#cReg').value==='1';
  const min=cas?33.05:26.44,g=r*h,yr=g*52,tax=reg?(yr<=45000?g*.15:null):g*.30,ok=r>=min;
  $('#cOut').innerHTML=`<span class="verdict ${ok?'ok':'bad'}">${ok?'최저시급 이상':'최저시급보다 낮음'}</span><div class="big" style="margin-top:8px">주 $${g.toFixed(2)}</div>
  <p style="margin:2px 0 0;font-size:13px;color:var(--text-2)">${cas?'캐주얼':'파트·풀타임'} 국가 최저 $${min.toFixed(2)} 대비 ${r-min>=0?'+':''}${(r-min).toFixed(2)}/시간</p>
  <dl><dt>세금 원천징수 (추정)</dt><dd>${tax==null?'연 $45,000 초과 구간 있음':'−$'+tax.toFixed(2)}</dd><dt>손에 받는 돈 (추정)</dt><dd>${tax==null?'—':'$'+(g-tax).toFixed(2)}</dd><dt>고용주가 따로 내는 슈퍼 12%</dt><dd>+$${(g*.12).toFixed(2)}</dd><dt>52주 환산</dt><dd>$${Math.round(yr).toLocaleString()}</dd></dl>
  <p style="font-size:12px;color:var(--text-3);margin:10px 0 0">워홀 원천징수율(등록 고용주 15%, 미등록 30% 기준)로 단순 계산한 값입니다. 실제 세금은 연말 세금 신고로 정산하고, 주말·야간·공휴일 가산은 어워드마다 다릅니다.</p>`}
['cRate','cType','cHrs','cReg'].forEach(id=>$('#'+id).addEventListener('input',calc));

/* ---------- sources ---------- */
let QA=null,QA_ASKED=false;
function qaCard(){if(!QA)return '';const w=(QA.warn||[]).reduce((a,r)=>a+r.count,0),bad=(QA.severe||[]).length;
  return `<div class="card"><b>자동 데이터 점검 · 매일</b><span class="${bad?'bad':'ok'}">${bad?'문제 발견: 어제 자료 유지 중':'통과'}${w?` · 확인 필요 ${w}건`:''}</span><span>${melFmt(QA.checkedAt)} · 개인 연락처가 남았는지, 사진 주소, 중복, 위치, 마감일, 금액 등을 공개 전에 자동으로 확인합니다.${(QA.warn||[]).length?' 확인 필요: '+QA.warn.map(r=>esc(r.label)+' '+r.count+'건').join(', '):''}</span></div>`}
function renderSources(){
  if(!QA_ASKED){QA_ASKED=true;getJSON('data/qa.json').then(q=>{if(q&&q.checkedAt){QA=q;if(!$('#v-sources').hidden)renderSources()}})}
  const rows=[];for(const[kind,m]of[['공고',META.jobs],['매물',META.homes]]){if(!m||!m.sources)continue;for(const[k,s]of Object.entries(m.sources))rows.push(`<div class="card"><b>${esc(SRCN[k]||k)} · ${kind}</b><span class="${s.ok?'ok':s.off?'':'bad'}">${s.off?'꺼짐':s.paused?'수집 멈춤':s.ok?'정상':'실패 — 이전 데이터 유지'} · ${(s.count||0).toLocaleString()}건</span><span>${s.paused||s.off?esc(s.error||'')+(s.lastAt?` · 마지막 수집 ${melFmt(s.lastAt)}`:''):s.checkedAt?melFmt(s.checkedAt)+' 확인 (멜버른)':''}</span></div>`)}
  $('#srcStat').innerHTML=rows.length?qaCard()+rows.join(''):`<div class="card"><b>자동 데이터 없음</b><span>${LOADED?'이 화면에서는 데이터 파일을 읽지 못해 12/9에 직접 확인한 공고만 보여줍니다.':'불러오는 중…'}</span></div>`;
  $('#noRows').innerHTML=NOCOLLECT.map(([a,b])=>`<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('');
  $('#boardList').innerHTML=BOARDG.map(([g,gd,xs])=>`<div class="bgrp"><h4>${esc(g)}<span>${esc(gd)}</span></h4><div class="boards">${xs.map(([u,n,d])=>`<a class="card" href="${u}" target="_blank" rel="noopener"><b>${esc(n)} ${I.ext}</b><span>${esc(d)}</span></a>`).join('')}</div></div>`).join('');
  $('#gTable').innerHTML=P.map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.addr)}</td><td>${esc(p.tel||'—')}</td><td>${p.g?`${p.g[0]} (${p.g[1].toLocaleString('en-US')})`:'—'}</td><td>${esc(p.chk)}</td></tr>`).join('');
  $('#xTable').innerHTML=EXCL.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('');
  $('#srcTable').innerHTML=SRC.map(([u,t])=>`<tr><td><a href="${u}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])}</a></td><td>${esc(t)}</td></tr>`).join('');
  $$('table.stack').forEach(t=>{const hs=[...t.tHead.rows[0].cells].map(c=>c.textContent);t.querySelectorAll('tbody tr').forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=hs[i]||''))})}

/* ---------- 한인/현지 toggle, chip bar ---------- */
$('#kseg').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;if(MODE==='homes'){FH.src=b.dataset.s;LS.set('mwh.hsrc',FH.src)}else{FJ.src=b.dataset.s;LS.set('mwh.src',FJ.src)}SHOWN=60;if(DETAIL)closeDetail(true);renderList();LSC().scrollTop=0;MAP.fit(corePts())});
{const c=$('#chips');c.addEventListener('scroll',()=>chipEdges(),{passive:true});new ResizeObserver(()=>chipEdges()).observe(c);
  $('#cPrev').onclick=()=>c.scrollBy({left:-c.clientWidth*.7,behavior:'smooth'});$('#cNext').onclick=()=>c.scrollBy({left:c.clientWidth*.7,behavior:'smooth'});
  c.addEventListener('wheel',e=>{if(c.scrollWidth<=c.clientWidth)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;c.scrollLeft+=d*(e.deltaMode===1?33:1);e.preventDefault();e.stopPropagation()},{passive:false})}

/* ---------- role finder ---------- */
/* lowest hourly figure written in the pay field; annual, daily, per-job and percentage figures are skipped */
function hourly(p){if(!p||/연봉|year|annual|p\.?a\.?\b|,\d{3}|\dk\b|건당|일당|per day|daily|주급|월급|weekly|\/\s*(?:주|일|week|day)/i.test(p))return null;
  const xs=[...p.matchAll(/(?:^|[^\d.])\$?\s?(\d{2}(?:\.\d{1,2})?)(?![\d%]|\.[xX])/g)].map(m=>+m[1]).filter(v=>v>=20&&v<=90);return xs.length?Math.min(...xs):null}
function roleJobs(k){return JOBS.filter(j=>roleHit(j,k)).sort((a,b)=>b.when-a.when)}
function payLine(js){const v=js.map(j=>hourly(j.pay)).filter(x=>x!=null).sort((a,b)=>a-b);if(v.length<3)return'';const low=v.filter(x=>x<26.44).length;
  return `<div class="paybox">공고 ${v.length}건의 시작 시급(범위면 낮은 쪽): 최저 <b>$${v[0].toFixed(2)}</b> · 중앙값 <b>$${median(v).toFixed(2)}</b> · 최고 <b>$${v[v.length-1].toFixed(2)}</b> <span style="color:var(--text-3)">(캐주얼·파트타임 구분 없이 공고에 적힌 숫자 그대로)</span>${low?`<br><span style="color:var(--t-yellow)">${low}건은 <a href="${FW_MIN}" target="_blank" rel="noopener">국가 최저시급 $26.44</a>보다 낮게 적혀 있어요. 21세 미만이 아니면 확인이 필요해요.</span>`:''}</div>`}
function roleCard(r){const js=roleJobs(r.k);
  return `<details class="role card" id="role-${r.k}"><summary><h4>${esc(r.n)} <span class="badge ${js.length?'g dot':'n'}">지금 공고 ${js.length}건</span></h4><p>${esc(r.d)}</p></summary><div class="role-b">
  <div class="subs">${r.subs.map((x,i)=>{const n=JOBS.filter(j=>j._roles.includes(r.k+':'+i)).length;return `<button type="button" data-role="${r.k}:${i}"${n?'':' disabled'} title="${esc(x[0])}">${esc(x[1])}${n?`<b>${n}</b>`:''}</button>`}).join('')}</div>
  ${payLine(js)}
  ${js.some(j=>j.src!=='adzuna')?`<div class="live">${js.filter(j=>j.src!=='adzuna').slice(0,3).map(j=>`<button class="jlink" type="button" data-open="${esc(j.id)}"><b>${esc(j.title)}</b><span>${esc(j.org||'')}${j.org?' · ':''}${esc(areaName(j))} · ${j.pay?esc(j.pay)+' · ':''}${agoTxt(ageOf(j))} · ${esc(SRCN[j.src]||'')}</span></button>`).join('')}</div>`:''}
  <div class="rg"><div><h5>채용하는 곳</h5><ul>${r.where.map(([u,n,d])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><small>${esc(d)}</small></li>`).join('')}</ul></div>
  <div><h5>관련 어워드 (최저임금 기준)</h5><ul>${r.awards.map(([c,n,d])=>`<li><a href="${FWA(c)}" target="_blank" rel="noopener">${esc(n)} [${c}]</a><small>${esc(d)}</small></li>`).join('')}</ul></div></div>
  <div class="acts2">${js.length?`<button class="btn sm pri" type="button" data-role="${r.k}">지도에서 공고 ${js.length}건 보기</button>`:''}<a class="btn sm" href="${SEEK(r.subs[0][0].split(' /')[0].toLowerCase())}" target="_blank" rel="noopener">SEEK에서 더 찾기 ${I.ext}</a></div></div></details>`}
function renderRoles(){$('#roleCards').innerHTML=ROLES.map(roleCard).join('');const m=location.hash.match(/^#guide\/(roles-\w+)/);if(m&&!$('#v-guide').hidden)guideGo(m[1])}
function roleFit(r){const P_=PROF;if(!P_)return{s:0,why:[]};const why=r.sk.filter(k=>P_.sk[k]).map(k=>SK[k][0]);let s=why.length*2;if((P_.want||[]).some(c=>r.cats.includes(c)))s+=3;return{s,why}}
function renderRoleRec(){const rs=ROLES.map(r=>({r,f:roleFit(r),n:roleJobs(r.k).length})).sort((a,b)=>b.f.s-a.f.s||b.n-a.n);
  $('#roleRec').innerHTML=`<div class="rrec">${rs.map(({r,f,n})=>`<a class="card" href="#guide/roles-${r.k}"><div><b>${esc(r.n)}</b><br><span>${f.why.length?'이력서: '+esc(f.why.join(', ')):PROF?'이력서에서 관련 경험을 찾지 못함':'이력서를 올리면 맞는 순서로 바뀝니다'}</span></div><span class="badge ${n?'g dot':'n'}">공고 ${n}건</span></a>`).join('')}</div>`}
function goRole(k){FJ.role=k;FJ.places=false;FJ.cat=null;FJ.area=null;SHOWN=60;if(MODE!=='jobs')setMode('jobs',true);location.hash='#jobs';setTimeout(()=>{if(DETAIL)closeDetail(true);renderChips();renderList();MAP.fit(corePts())},40)}
$('#roleCards').addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){location.hash='#jobs/'+o.dataset.open;return}const b=e.target.closest('[data-role]');if(b&&!b.disabled)goRole(b.dataset.role)});

/* guide: two tabs (일 구하기 / 집 구하기). #guide/<id> shows the tab holding #g-<id>, opens the step (and card) around it
   and scrolls to it; #guide/work, #guide/house (or #guide from the housing map) switch tabs, back to the tab's top if the page is past it */
function guideGo(id){const el=id?(id.startsWith('roles-')?$('#role-'+id.slice(6)):$('#g-'+id)):null,sec=el&&el.closest('[data-gpart]');
  const part=sec?sec.dataset.gpart:MODE==='homes'?'house':'work';
  $$('#v-guide [data-gpart]').forEach(s=>s.hidden=s.dataset.gpart!==part);
  $$('#gseg [data-gp]').forEach(a=>a.setAttribute('aria-selected',a.dataset.gp===part));
  if(el&&el!==sec){for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));return}
  const S=$('#g-'+part);requestAnimationFrame(()=>{if(S.getBoundingClientRect().top<gbarBottom())S.scrollIntoView({block:'start'})})}
/* ---------- router ---------- */
function route(){let h=decodeURIComponent(location.hash.replace(/^#/,''))||MODE;
  if(h==='map')h='jobs';else if(h.startsWith('map/'))h='jobs/p:'+h.slice(4);else if(h==='roles')h='me';else if(h==='rules')h='guide';else if(h==='guide/week1')h='prep';
  const i=h.indexOf('/'),v=i<0?h:h.slice(0,i),id=i<0?'':h.slice(i+1);
  const view=['me','guide','sources','prep','plan'].includes(v)?v:'map';
  $$('main.view').forEach(m=>m.hidden=m.id!=='v-'+view);
  $$('[data-v]').forEach(a=>a.dataset.v===view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(view==='map'){const m=v==='homes'?'homes':'jobs';if(m!==MODE)setMode(m,!!id);
    requestAnimationFrame(()=>{MAP.draw();MAP.ensure();if(id){if(LOADED||id.startsWith('p:'))openItem(id);else PENDING=id}else if(DETAIL)closeDetail()})}
  else if(view==='me'){renderMe();if(id==='track'||id==='acct')requestAnimationFrame(()=>$('#'+id).scrollIntoView({block:'start'}))}
  else if(view==='guide')guideGo(id);
  else if(view==='sources')renderSources();
  else if(view==='plan'){renderPlan();const el=id&&$('#pl-'+id);if(el){el.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))}}
  else if(view==='prep'){renderPrep();const el=id&&$('#pp-'+id);if(el){el.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))}}}
addEventListener('hashchange',route);

/* ---------- init ---------- */
/* pre: jobs.json already fetched by refreshData(); then the map and any open detail stay as they are */
async function load(pre){const[j,h,g]=await Promise.all(['jobs','homes','geo'].map(n=>pre&&n==='jobs'?pre:getJSON(`data/${n}.json`)));
  GEO=g||{};META.jobs=j&&Array.isArray(j.jobs)?j:null;META.homes=h&&Array.isArray(h.homes)?h:null;
  JOBS=(META.jobs?j.jobs:fallbackJobs()).map(normJob);HOMES=(META.homes?h.homes:[]).map(normHome);
  IDX=new Map([...JOBS,...HOMES].map(x=>[x.id,x]));LOADED=true;markNew();
  setHome();calcMed();rescore();collectJobAlerts();
  $('#nJobs').textContent=JOBS.length.toLocaleString();$('#nHomes').textContent=HOMES.length.toLocaleString();
  $('#upd').textContent=META.jobs?`${melFmt(META.jobs.generatedAt)} 업데이트 · 매일 자동`:'2026.12.9 스냅샷';
  renderChips();renderList();renderRoles();renderAreas();
  if(!$('#v-sources').hidden)renderSources();if(!$('#v-me').hidden)renderMe();if(!$('#v-plan').hidden)renderPlan();
  if(pre)return;
  if(PENDING){const id=PENDING;PENDING=null;openItem(id)}else if(!DETAIL)MAP.fit(corePts(),false)}
/* an installed app is often resumed from memory instead of reloaded: when it comes back to the screen,
   check (at most every 30 minutes) whether the daily data changed and swap it in */
let LCHK=Date.now(),REFRESH=null;
function refreshData(force){
  if(REFRESH)return REFRESH;
  if(!LOADED||(!force&&Date.now()-LCHK<30*60e3))return Promise.resolve('skip');
  LCHK=Date.now();
  REFRESH=(async()=>{
    if(navigator.onLine===false)return'fail';
    const j=await getJSON('data/jobs.json');
    if(!j||!Array.isArray(j.jobs)||!Number.isFinite(Date.parse(j.generatedAt)))return'fail';
    if(META.jobs&&Date.parse(j.generatedAt)<=Date.parse(META.jobs.generatedAt))return'same';
    await load(j);if(!$('#jobAlerts').open)toast('새 공고·매물로 업데이트했어요');return'new';
  })().finally(()=>{REFRESH=null});
  return REFRESH;
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshData()});
addEventListener('pageshow',e=>{if(e.persisted)refreshData()});
setInterval(()=>{if(document.visibilityState==='visible')refreshData()},5*60e3);
setInterval(()=>{if(LOADED&&!$('#v-map').hidden&&!DETAIL&&!FJ.places){}else if(LOADED&&FJ.places&&!DETAIL&&!$('#v-map').hidden)renderList()},60000);
const hint=$('#maphint');try{if(!localStorage.getItem('mwh.hint')){setTimeout(()=>hint.classList.add('show'),900);setTimeout(()=>hint.classList.remove('show'),4200);localStorage.setItem('mwh.hint','1')}}catch(e){}

