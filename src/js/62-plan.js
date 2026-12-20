/* ---------- 도착 2주 플랜 (#plan) ----------
   The first two weeks in Melbourne, day by day, for a first-time Korean WHV (often with someone who comes along for
   those two weeks). Suburb zones count the loaded jobs and listings live, with the same base filters as the map, and
   their buttons open the map filtered to the zone (FJ/FH.area = 'z:<zone>'). Ticks share CHECK, with the same keys as
   준비 and the guide for the same task, so they sync and show who ticked in a shared space. Dates follow the arrival
   date from 준비 (mwh.arrive, this device only). Rules and numbers come from the guide's sources; the day plan and the
   suburb advice are practical tips. Victorian public holidays 2027 checked on business.vic.gov.au on 2026-12-20. */
const ZONES=[
 {id:'city',n:'시티·사우스뱅크·도클랜즈',short:'시티 일대',when:'1~4일째 베이스',
  s:['melbourne cbd','southbank','docklands','west melbourne','north melbourne','east melbourne','carlton','carlton south','parkville','south wharf'],
  d:'공고와 방이 가장 많이 모인 곳이에요. 한인 식당·미용실 공고 대부분과 Crown·Arts Centre 같은 큰 고용주가 여기 있어요. 방값은 비싼 편이에요.'},
 {id:'east',n:'동쪽 한인 상권 (박스힐·글렌웨이벌리)',short:'동쪽 한인 상권',when:'5일째',
  s:['box hill','glen waverley','mount waverley','burwood','burwood east','clayton','clayton south','oakleigh','chadstone','doncaster','blackburn','notting hill','springvale','noble park','carnegie'],
  d:'한인·아시아 식당과 마트 공고가 꾸준하고, 방값이 시티보다 낮은 편이에요. 기차로 시티와 이어져요.'},
 {id:'south',n:'남쪽 카페·바 (사우스야라·세인트킬다)',short:'남쪽 동네',when:'7~8일째',
  s:['south yarra','prahran','windsor','richmond','cremorne','st kilda','st kilda east','elwood','south melbourne','port melbourne','albert park','balaclava'],
  d:'현지 카페·레스토랑·바가 많아 영어로 일할 곳을 찾기 좋아요.'},
 {id:'north',n:'북·서쪽 (피츠로이·브런즈윅·풋스크레이)',short:'북·서쪽 동네',when:'9일째, 여유 있으면',
  s:['fitzroy','fitzroy north','collingwood','abbotsford','brunswick','brunswick west','brunswick east','coburg','northcote','thornbury','preston','footscray','yarraville','seddon','kensington'],
  d:'카페 문화가 강한 동네예요. 풋스크레이처럼 시티 가까운 곳 중 방값이 낮은 편인 곳도 있어요.'}];
const zoneOf=id=>ZONES.find(z=>z.id===id);
const inZone=(z,x)=>!!x.ll&&!isCity(x)&&z.s.includes((x.area||'').trim().toLowerCase());
/* the map's area filter: one marker group (ckey) or a whole zone */
function areaIs(x,a){if(a.startsWith('z:')){const z=zoneOf(a.slice(2));return !!z&&inZone(z,x)}return ckey(x)===a}
function zoneStat(z){const js=JOBS.filter(j=>jobBase(j)&&inZone(z,j)),hs=HOMES.filter(h=>homeBase(h)&&inZone(z,h)),ko=js.filter(j=>j.lang==='ko').length,
  rm=hs.filter(h=>(h.room==='single'||h.room==='master')&&h.pw>=80&&h.pw<=3000).map(h=>h.pw);
  return {nj:js.length,ko,en:js.length-ko,nh:hs.length,rm:rm.length>=3?median(rm):null}}
const VICPH={'2027-01-01':'새해 첫날','2027-01-26':'오스트레일리아 데이','2027-03-08':'Labour Day','2027-03-26':'성금요일','2027-03-27':'부활절 전 토요일','2027-03-28':'부활절','2027-03-29':'부활절 월요일','2027-04-25':'안작 데이','2027-06-14':'국왕 탄생일','2027-11-02':'멜버른 컵','2027-12-25':'크리스마스','2027-12-26':'박싱 데이','2027-12-27':'크리스마스 대체 공휴일','2027-12-28':'박싱 데이 대체 공휴일'},
  PH_SRC='https://business.vic.gov.au/business-information/public-holidays/victorian-public-holidays-2027',
  PLAN_EV={'2027-03-01':['멜버른대 1학기 개강','2월 말~3월은 방을 찾는 유학생이 많은 때예요. 마음에 드는 방은 보고 바로 신청할 수 있게 서류를 준비해 가요.','https://www.unimelb.edu.au/dates/semester-dates']};
/* [key, title, text, [[link, label]…], tip]; a string is a 준비 or housing-guide row with the same key. '!x' links run planGo(x). */
const TRIP=[
 {id:'pre',t:'출발 전 준비',w:'한국에서, 도착 2~4주 전',items:[
  'hs1',
  'pv_docs',
  'pv_ins',
  ['tp_bankpre','은행 계좌 미리 신청 (되는 은행만)','도착 전에 온라인으로 신청하고, 도착하면 지점에서 여권으로 확인해요. 신청 가능 기간과 지점 방문 기한은 은행마다 달라요.',[['#guide/lbank','은행 계좌']],1],
  ['tp_phonepre','휴대폰 잠금 해제·eSIM 확인','한국 번호는 본인인증 문자를 받아야 하니 유지 방법을 정해 두세요.',[['#guide/lphone','휴대폰 개통']],1],
  ['tp_app','이 앱 준비: 이력서 올리고 공고·방 저장','동행이 있다면 둘 다 로그인하고 같이 관리를 켜요. 저장한 공고·방과 진행 상태, 이 체크리스트가 둘에게 같이 보여요.',[['#me','내 이력서'],['#me/acct','같이 관리']],1],
  ['tp_event','행사 스태프 공고는 미리 지원','페스티벌·행사 스태프는 행사 몇 달 전에 마감되는 경우가 많아요. 예를 들어 2027 코미디 페스티벌 스태프 공고는 1~2월에 마감돼요.',[['!cat:events','이벤트 공고 보기']],1]]},
 {id:'d1',day:1,t:'도착: 번호·교통·TFN',z:'city',items:['phone','pa_transit','tfn',
  ['tp_mail','TFN 우편 받을 주소 확인','단기 숙소에서 우편을 받아 줄 수 있는지 물어보세요. 이사하면 ATO에 새 주소를 알려요.',[],1],'pa_sos']},
 {id:'d2',day:2,t:'은행·이력서·연락 시작',items:['bank',
  ['tp_print','이력서 출력하기','워크인용으로 넉넉히 출력하고, 지원 문구를 복사해 두세요.',[['#guide/tpl','지원 문구']],1],
  ['tp_ko','한인 잡에 바로 연락','최근 3일 새 공고부터 연락해요. 시급이 최저시급 이상인지 먼저 확인하세요.',[['!ko','한인 새 공고 보기'],['#guide/pay','시급 계산']],1],
  'hs4',
  ['tp_book','인스펙션 약속 잡기','저장한 방 중 마음에 드는 곳에 문의해 3~5일째에 몰아서 보러 가요.',[['#guide/htpl','문의 문구']],1]]},
 {id:'d3',day:3,t:'시티: 방 보기와 워크인',z:'city',items:['hs5',
  ['tp_walk1','오후 워크인: 시티 카페·식당','점심·저녁 바쁜 시간을 피해 2~4시쯤 매니저가 있는지 물어보고 이력서를 내요.',[['!z:city:jobs','시티 공고 보기'],['#guide/tpl','워크인 문구']],1],
  ['tp_big','큰 고용주는 온라인 지원','Crown·Arts Centre 같은 곳은 공식 채용 페이지로 지원받아요.',[['#guide/roles','채용하는 곳']],1]]},
 {id:'d4',day:4,t:'시티: 신청서 내기',z:'city',items:[
  ['tp_apply','방 보기 이어서, 마음에 들면 바로 신청','렌트 신청서로는 신분 서류 2개와 렌트를 낼 수 있다는 서류 2개까지만 요구할 수 있어요.',[['#guide/lhdocs','집 구할 때 서류'],['!z:city:homes','시티 방 보기']]],
  ['tp_walk2','사우스뱅크·도클랜즈 워크인','카지노·공연장·호텔이 몰려 있는 쪽도 돌아봐요.',[['!z:city:jobs','공고 보기']],1],
  'track']},
 {id:'d5',day:5,t:'인스펙션 몰아 보기·동쪽 둘러보기',z:'east',items:[
  ['tp_wkinsp','주말 인스펙션','주말에 집 보기가 많아요. 동행이 있으면 두 곳을 나눠 보고 사진과 체크리스트를 공유해요.',[['#guide/inspect','집 보러 가기']],1],
  ['tp_east','동쪽 한인 상권 둘러보기','박스힐·글렌웨이벌리의 한인 마트·식당 구인을 보고, 동네 방도 한두 곳 봐요.',[['!z:east:jobs','공고 보기'],['!z:east:homes','방 보기']],1]]},
 {id:'d6',day:6,t:'비교·정리·온라인 교육',items:[
  ['tp_compare','본 방 비교하기','렌트, 본드, 최소 거주 기간, 노티스, 빌 포함 여부, 출퇴근 노선을 나란히 적어 봐요.',[['#guide/budget','렌트 계산']],1],
  ['tp_course','카페·바에 지원한다면 온라인 교육','식품 위생 교육(DoFoodSafely)은 무료로 약 1시간이에요. 술을 다루는 일은 RSA가 필요해요.',[['https://dofoodsafely.health.vic.gov.au/','DoFoodSafely'],['https://www.vic.gov.au/rsa-training','RSA']]],
  ['tp_review','지원 현황 정리하고 다음 주 동선 짜기','연락 온 곳, 다시 연락할 곳, 보러 갈 방을 정리해요.',[['#me/track','진행 상황']],1]]},
 {id:'d7',day:7,t:'남쪽 동네 둘러보기',z:'south',items:[
  ['tp_south','남쪽 동네 분위기와 방 보기','사우스야라·프라란·세인트킬다는 현지 카페·바가 많아요. 살 동네로도 맞는지 같이 봐요.',[['!z:south:jobs','공고 보기'],['!z:south:homes','방 보기']],1]]},
 {id:'d8',day:8,t:'남쪽 워크인·팔로업',z:'south',items:[
  ['tp_walk3','남쪽 카페·바 워크인','사우스멜버른·사우스야라·프라란을 오후에 돌아요.',[['!z:south:jobs','공고 보기']],1],
  ['tp_follow','지원한 곳에 다시 연락','3~5일이 지나도 답이 없으면 짧게 다시 물어봐요.',[['#guide/tpl','팔로업 문구']],1]]},
 {id:'d9',day:9,t:'트라이얼·면접, 북서쪽',z:'north',items:['pw_pay',
  ['tp_north','시간이 되면 북·서쪽 둘러보기','피츠로이·브런즈윅은 카페가 많고, 풋스크레이는 시티 가까운 곳 중 방값이 낮은 편이에요.',[['!z:north:jobs','공고 보기'],['!z:north:homes','방 보기']],1]]},
 {id:'d10',day:10,t:'방 결정·서명',items:['hs9','hs6']},
 {id:'d11',day:11,t:'일 시작 준비',items:[
  ['tp_decl','고용주에게 TFN 신고서·은행 정보 주기','TFN 신고서를 내면서 워홀 비자라고 알려요. 급여 받을 BSB·계좌번호도 줘요.',[['#guide/rules','첫 시프트 전']]],
  'super','pa_gp']},
 {id:'d12',day:12,t:'이사하기',items:['hs7',
  ['tp_addr','주소 바꾸기','은행·통신사와 ATO에 새 주소를 알려요. TFN 우편이 아직이면 꼭 바꿔요.',[],1]]},
 {id:'d13',day:13,t:'동행이 떠나기 전 마무리',items:[
  ['tp_share','서로 공유해 두기','비상 연락처, 새 집 주소, 보험 증권, 여권 사본 위치를 서로 알려 둬요.',[],1],
  ['tp_next','다음 2주 할 일 정하기','지원은 계속하고, 첫 급여명세서가 오면 세금과 슈퍼가 맞게 들어갔는지 확인해요.',[['#prep','준비 체크리스트']],1]]}];
const tripRow=x=>typeof x==='string'?(/^hs\d/.test(x)?hsRow(x):prepRow(x)):x;
const tripItems=d=>d.items.map(tripRow).filter(Boolean);
function tripTitle(k){for(const d of TRIP)for(const r of tripItems(d))if(r[0]===k)return r[1];return ''}
const WD='일월화수목금토',isoDay=t=>new Date(t).toISOString().slice(0,10);
function planDay(day){const a=LS.get('mwh.arrive','');if(!/^\d{4}-\d{2}-\d{2}$/.test(a))return null;
  const t=Date.parse(a+'T00:00:00Z')+(day-1)*DAY,d=new Date(t);return {iso:isoDay(t),txt:`${d.getUTCMonth()+1}/${d.getUTCDate()} ${WD[d.getUTCDay()]}`,we:d.getUTCDay()%6===0}}
/* which day it is now: 0 before arrival, 1..13 during, 14 after; null without an arrival date */
function planToday(){const w=prepWhen();return w?(w.d>0?0:Math.min(14,1-w.d)):null}
function planHead(){let all=0,done=0;for(const d of TRIP)for(const r of tripItems(d)){all++;if(CHECK[r[0]])done++}
  $('#planNum').textContent=`${done} / ${all}`;$('#planBar').style.width=(all?done/all*100:0)+'%';
  const n=planToday(),cur=n==null?null:TRIP.find(d=>(d.day||0)===n);
  $('#planNow').textContent=n==null?'호주 도착일을 넣으면 날짜·요일과 공휴일을 일정에 표시해요.':n===0?`도착까지 D-${prepWhen().d} · 지금은 출발 전 준비를 하세요.`:n<14?`도착 ${n}일째 · 오늘: ${cur?cur.t:''}`:'2주 플랜이 끝났어요. 이후 할 일은 준비 체크리스트에서 이어 가요.';
  for(const d of TRIP){const el=$('#pl-'+d.id);if(!el)continue;const its=tripItems(d),k=its.filter(r=>CHECK[r[0]]).length;
    el.querySelector('.pp-n').textContent=`${k}/${its.length}`;el.classList.toggle('done',k===its.length);el.classList.toggle('now',n!=null&&(d.day||0)===n)}}
function zoneCard(z){if(!LOADED)return `<div class="card pzone"><div class="pz-h"><b>${esc(z.n)}</b></div><p>공고·매물을 불러오는 중이에요.</p></div>`;
  const s=zoneStat(z);
  return `<div class="card pzone"><div class="pz-h"><b>${esc(z.n)}</b><span class="badge n">${esc(z.when)}</span></div><p>${esc(z.d)}</p>
  <dl class="pz-s"><div><dt>공고</dt><dd>${s.nj}건<small>한인 ${s.ko} · 현지 ${s.en}</small></dd></div><div><dt>매물</dt><dd>${s.nh}건</dd></div><div><dt>독방 중간값</dt><dd>${s.rm?'$'+s.rm+'/주':'—'}</dd></div></dl>
  <div class="acts2"><button type="button" class="btn sm pri" data-go="z:${z.id}:jobs"${s.nj?'':' disabled'}>공고 보기</button><button type="button" class="btn sm" data-go="z:${z.id}:homes"${s.nh?'':' disabled'}>방 보기</button></div></div>`}
function planDates(){const a=planDay(1);if(!a)return '';const from=Date.parse(a.iso)-7*DAY,to=Date.parse(a.iso)+12*DAY,out=[];
  for(let t=from;t<=to;t+=DAY){const k=isoDay(t);if(VICPH[k])out.push([k,VICPH[k]+' (빅토리아 공휴일)','은행·관공서가 쉬어요. 이날 일하면 어워드에 따라 공휴일 가산 시급을 받아요.',PH_SRC]);if(PLAN_EV[k])out.push([k,...PLAN_EV[k]])}
  return out.length?`<div class="card pdates"><h4>이 기간에 알아둘 날</h4><ul>${out.map(([k,t,d,u])=>{const x=new Date(k+'T00:00:00Z');return `<li><b>${x.getUTCMonth()+1}/${x.getUTCDate()} ${WD[x.getUTCDay()]}</b><span>${esc(t)}<small>${esc(d)} <a href="${u}" target="_blank" rel="noopener">출처</a></small></span></li>`}).join('')}</ul></div>`:''}
function dayHTML(d,now){const its=tripItems(d),dt=d.day?planDay(d.day):null,ph=dt&&VICPH[dt.iso],z=d.z&&zoneOf(d.z);
  const when=d.day?`Day ${d.day}${dt?' · '+dt.txt:''}`:d.w;
  return `<details class="pph card" id="pl-${d.id}"${d.id===now?' open':''}><summary><span class="pp-t">${esc(d.t)}<span class="pp-now">지금</span></span><span class="pp-w">${esc(when)}${ph?` <span class="badge r">공휴일</span>`:dt&&dt.we?` <span class="badge n">주말</span>`:''}</span><span class="pp-n"></span></summary>
  ${ph?`<p class="pl-note">${esc(ph)} (빅토리아 공휴일): 은행·관공서가 쉬어요. 은행 일은 다른 날로 옮기세요.</p>`:''}
  <ul class="ck">${its.map(prepItemHTML).join('')}</ul>
  ${z?`<p class="pl-note">이날 동네: <b>${esc(z.n)}</b> <button type="button" class="linkbtn" data-go="z:${z.id}:jobs">공고</button> · <button type="button" class="linkbtn" data-go="z:${z.id}:homes">방</button></p>`:''}</details>`}
function renderPlan(){if(!$('#planBody'))return;$('#planDate').value=LS.get('mwh.arrive','');
  const n=planToday(),now=n==null||n===0?'pre':n<14?'d'+n:'';
  const tot=LOADED?JOBS.filter(jobBase):[],ko=tot.filter(j=>j.lang==='ko').length,c=LOADED?zoneStat(ZONES[0]):null;
  $('#planBody').innerHTML=`
  <h3 class="h">먼저 정할 전략 <span class="pill">실전 팁</span></h3>
  <p class="lead">처음 2주는 방과 일을 동시에 찾는 시기예요. 순서를 정해 두면 덜 헤매요.</p>
  <div class="pstrat">
    <div class="card"><b>1. 첫 베이스는 시티 근처 단기 숙소</b><p>공고와 방이 시티·사우스뱅크에 가장 많이 모여 있어요${c?` (지금 공고 ${c.nj}건, 매물 ${c.nh}건)`:''}. 첫 1~2주는 트램이 닿는 곳에 머물며 인스펙션과 워크인을 다녀요.</p></div>
    <div class="card"><b>2. 일 먼저 보고, 방은 일터 노선 위에서</b><p>방은 일할 곳까지 기차·트램 한 번에 가는 곳에서 고르면 편해요. 첫 방은 1년 계약보다 최소 거주 기간이 짧은 쉐어 방이 부담이 적어요.</p></div>
    <div class="card"><b>3. 한인 잡과 현지 잡을 같이</b><p>한인 잡은 연락이 빠르지만 시급과 급여명세서를 꼭 확인하고, 현지 잡은 영문 이력서로 워크인과 온라인 지원을 같이 해요${LOADED?` (지금 한인 ${ko}건, 현지 ${tot.length-ko}건)`:''}.</p></div>
    <div class="card"><b>4. 서류는 한국에서 PDF로</b><p>영문 이력서, 영문 잔고증명서, 경력증명서를 미리 받아 두면 마음에 드는 방이나 일에 그 자리에서 신청할 수 있어요. <a href="#guide/ldocs">필요한 서류</a></p></div>
  </div>
  ${planDates()}
  <h3 class="h">동네 지도 전략</h3>
  <p class="lead">지금 지도에 있는 공고·매물을 동네 묶음별로 센 숫자예요(지도의 기본 필터와 같아요). 버튼을 누르면 그 동네만 지도에 보여요.</p>
  <div class="pzones">${ZONES.map(zoneCard).join('')}</div>
  <h3 class="h">하루씩 할 일</h3>
  <p class="lead">도착일 기준 13일 일정이에요. 체크하면 준비 체크리스트·가이드와 같이 저장되고, 같이 관리 중이면 누가 체크했는지도 보여요.</p>
  <div class="pdays">${TRIP.map(d=>dayHTML(d,now)).join('')}</div>
  <div class="card pcomp"><h4>동행이 있다면 <span class="pill">실전 팁</span></h4><ul>
    <li>둘 다 로그인하고 <a href="#me/acct">같이 관리</a>를 켜면 저장한 공고·방, 진행 상태, 체크리스트를 같이 봐요.</li>
    <li>역할을 나눠요. 한 명은 방(문의·인스펙션 약속), 한 명은 일(이력서 출력·워크인 동선)을 맡아요.</li>
    <li>인스펙션은 같이 가서 한 명은 사진과 체크리스트, 한 명은 질문을 맡아요.</li>
    <li>렌트 계약서와 고용 계약은 워홀 본인 이름으로, 본인이 읽고 서명해요.</li>
  </ul></div>`;
  planHead()}
/* plan buttons: short stays, a zone on the map, Korean new jobs, a job category */
function planMap(o){const H=o.mode==='homes',F_=H?FH:FJ;
  if(H)Object.assign(FH,{area:null,areaN:'',short:false,max:0,room:null,saved:false,old:false,hid:false,recent:false,bills:false});
  else Object.assign(FJ,{area:null,areaN:'',cat:o.cat||null,role:null,new:!!o.new,fit:false,saved:false,places:false,old:false,hid:false,fresh:false});
  if(o.zone){const z=zoneOf(o.zone);if(z){F_.area='z:'+z.id;F_.areaN=z.short}}
  const src=o.src||'all';if(F_.src!==src){F_.src=src;LS.set(H?'mwh.hsrc':'mwh.src',src)}
  SHOWN=60;if(MODE!==o.mode)setMode(o.mode,true);location.hash='#'+o.mode;
  setTimeout(()=>{if(DETAIL)closeDetail(true);renderChips();renderList();MAP.fit(corePts())},60)}
function planGo(v){if(v==='short'){goHomes({short:true});return}
  const m=v.match(/^z:(\w+):(jobs|homes)$/);if(m){planMap({zone:m[1],mode:m[2]});return}
  if(v==='ko'){planMap({mode:'jobs',src:'ko',new:true});return}
  if(v.startsWith('cat:'))planMap({mode:'jobs',cat:v.slice(4)})}
$('#v-plan').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();planGo(g.dataset.go)}});
$('#v-plan').addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.ck;if(!k)return;setCheck(k,e.target.checked);planHead();
  const li=e.target.closest('li'),b=li&&li.querySelector('.ckby');if(b)b.remove();if(e.target.checked&&SPACE){const s=li.querySelector('small');s&&s.insertAdjacentHTML('afterend',ckBy(k))}});
$('#planDate').addEventListener('change',e=>{const v=e.target.value;LS.set('mwh.arrive',/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'');renderPlan()});
