/* ---------- 준비 (WHV checklist, departure to going home) ----------
   Rules and numbers checked on each agency's page on 2026-12-13; every official item links its source.
   Items marked tip are practical advice, not rules. Ticks live in CHECK with the guide's lists (same keys for the
   first-week and housing items), so they sync between devices after sign-in. The arrival date stays on this device. */
const HA417='https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/first-working-holiday-417',
  HA417B='https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/',
  RHCA='https://www.servicesaustralia.gov.au/when-reciprocal-health-care-agreements-apply-and-you-visit-australia',
  DAFF='https://www.agriculture.gov.au/biosecurity-trade/travelling/to-australia',
  VICR='https://www.vicroads.vic.gov.au/licences/convert-your-licence/driving-with-your-overseas-licence',
  TFNAPP='https://www.ato.gov.au/individuals-and-families/tax-file-number/apply-for-a-tfn/foreign-passport-holders-permanent-migrants-and-temporary-visitors-tfn-application',
  TAPGO='https://transport.vic.gov.au/tickets-and-payments/contactless',
  TZERO='https://www.infrastructure.gov.au/media-communications/phone/triple-zero',
  MOFA='https://www.0404.go.kr/',
  DASP='https://www.ato.gov.au/individuals-and-families/super-for-individuals-and-families/super/temporary-residents-and-superannuation/departing-australia-superannuation-payment-dasp',
  SUPER_EMP='https://www.ato.gov.au/individuals-and-families/super-for-individuals-and-families/super/growing-and-keeping-track-of-your-super/super-from-your-employer';
const hsRow=k=>{const r=HSTEPS.find(x=>x[0]===k);return [r[0],r[1],r[2].replace(/\s*\(실전 팁\)/,''),r[3]?[[r[3],r[4]]]:[],/실전 팁/.test(r[2])]};
/* [key, title, text, [[link, label]...], tip] */
const PREP=[
 {id:'pre',t:'출국 전',w:'한국에서',items:[
  ['pv_visa','비자 승인 메일 보관, 첫 입국 기한 확인','첫 워홀 비자는 승인일부터 12개월 안에 호주에 처음 들어가야 해요. 들어온 날부터 12개월 머물 수 있고, 그동안 나갔다 들어오는 건 자유예요. 해외에 있던 기간만큼 늘어나지는 않아요.',[[HA417,'Home Affairs']]],
  ['pv_passport','여권을 새로 받으면 비자에 등록','비자는 여권에 연결돼 있어요. 승인 뒤 새 여권을 받으면 Home Affairs에 새 여권 정보를 알려야 하고, 안 하면 출국 공항에서 탑승이 막힐 수 있어요.',[[HA417,'Home Affairs']]],
  ['pv_ins','건강보험 들기','Home Affairs는 건강보험 가입을 강력히 권고해요. 한국은 호주와 상호 의료 협정을 맺은 11개국에 없어서, 이 협정으로 메디케어(공공 의료) 혜택을 받을 수 없어요.',[[HA417,'Home Affairs'],[RHCA,'Services Australia · 협정 국가']]],
  ['pv_money','첫 생활비 준비','처음 머무는 동안 쓸 돈으로 보통 약 A$5,000, 그리고 호주를 떠날 항공권 값(또는 항공권)이 있어야 해요.',[[HA417,'Home Affairs']]],
  ['resume','영문 이력서·지원 문구 준비','이력서를 올리면 맞는 공고부터 보여 드려요.',[['#me','내 이력서'],['#guide/tpl','지원 문구']],1],
  ['pv_docs','서류 파일 만들기','영문 이력서, 영문 잔고증명서(거래 내역 없는 것), 영문 경력증명서, 여권 사본을 한 폴더에 모아 두면 일·집 신청이 빨라요.',[['#guide/ldocs','일할 때 서류'],['#guide/lhdocs','집 구할 때 서류']],1],
  'hs1',
  ['pv_drive','운전할 계획이면 면허 챙기기','유효한 해외 면허로는 빅토리아에 산 지 6개월이 안 됐을 때만 운전할 수 있어요. 면허가 영어가 아니면 영어 번역본이나 영문 국제운전면허증도 같이 가지고 다녀야 해요. 6개월 넘게 운전하려면 빅토리아 면허로 바꿔야 해요.',[[VICR,'VicRoads']]],
  ['pv_food','짐 쌀 때: 음식은 신고 대상','음식·동물성 제품·식물(나무 제품 포함)은 도착할 때 신고서에 적어 신고하거나 공항 폐기함에 버려야 해요. 거짓으로 신고하면 최대 $7,280 벌금을 받을 수 있고 비자가 취소될 수도 있어요.',[[DAFF,'농림부 검역 안내']]]]},
 {id:'arrive',t:'도착 첫 주',w:'도착 1~7일',items:[
  ['phone','호주 휴대폰 번호 만들기','공항이나 시내 통신사 매장·슈퍼에서 선불 유심(또는 eSIM)을 사요. 개통할 때 여권으로 본인 확인을 해요. 지원 문자와 면접 연락을 받을 번호예요.',[['https://www.acma.gov.au/id-checks-prepaid-mobiles','ACMA'],['#guide/lphone','휴대폰 개통']]],
  ['pa_sos','긴급 번호 저장','응급 상황은 000 (휴대폰에서는 112도 같은 곳으로 연결돼요). 여권 분실 같은 일은 외교부 영사콜센터 +82-2-3210-0404 (24시간, 유료 전화).',[[TZERO,'Triple Zero'],[MOFA,'영사콜센터']]],
  ['pa_transit','교통: 카드나 휴대폰을 찍고 타기','기차·트램·버스에서 Mastercard·Visa 카드, 휴대폰, 스마트워치를 찍어 탈 수 있고, 내릴 때도 같은 것으로 찍어요. myki 카드도 쓸 수 있어요. 외국 카드가 되는지는 공식 안내에 나와 있지 않아요.',[[TAPGO,'Transport Victoria']]],
  ['bank','은행 계좌 열기','여권을 들고 지점에 가서 본인 확인을 해요. 한국에서 미리 신청할 수 있는 은행도 있어요. 급여와 렌트를 계좌로 주고받아 기록을 남기세요.',[['#guide/lbank','은행 계좌']],1],
  ['pa_gp','아플 때 갈 곳 알아 두기','숙소 근처 약국·GP·Urgent Care Clinic을 찾아 두고 Nurse-On-Call 1300 60 60 24를 저장해요. 메디케어가 없어서 진료비는 직접 내요.',[['https://www.health.vic.gov.au/urgent-care-clinics','빅토리아 보건부'],['#guide/lhealth','병원·약국']]],
  ['tfn','TFN(세금 번호) 신청','호주에 도착한 뒤 온라인으로 무료로 신청하고, 보통 28일 안에 받아요. 일을 시작할 때 고용주에게 TFN 신고서를 내고 워홀 비자라고 알리세요.',[[TFNAPP,'ATO · TFN 신청'],[ATO_WHM,'ATO · 워홀']]]]},
 {id:'work',t:'일 구하기·일 시작',w:'첫 달',items:[
  ['track','지원 기록 시작','저장·진행 상태 버튼으로 어디에 지원했는지 남겨요.',[['#me/track','진행 상황']],1],
  ['pw_pay','첫 시프트 전에 시급·트라이얼 확인','국가 최저시급은 $26.44, 캐주얼은 $33.05예요 (2026.7.1부터). 기술을 보여주는 짧은 트라이얼만 무급이고, 그보다 길거나 실제 일을 하면 시급을 받아야 해요.',[['#guide/rules','일할 때 규칙']]],
  ['rsa','RSA (술을 다루는 일이라면)','처음 주류를 다룬 날부터 1개월 안에 이수해야 해요. 빅토리아가 승인한 과정이어야 하고, 다른 주에서 받은 RSA는 무료 브리징 과정(RSA Refresher)을 마쳐야 빅토리아에서 인정돼요. 3년마다 무료 리프레셔 과정도 해야 해요.',[['https://www.vic.gov.au/rsa-training','vic.gov.au']]],
  ['super','슈퍼 계좌 정보 주기','고용주가 급여와 별도로 12%를 슈퍼(퇴직연금)로 내요. 계좌 정보를 고용주에게 알려 주세요.',[[SUPER_EMP,'ATO']]],
  ['pw_slip','급여명세서 받고 모아 두기','현금으로 받더라도 고용주는 급여일 후 1영업일 안에 급여명세서를 줘야 해요. 세금과 슈퍼가 맞게 들어갔는지 확인하세요.',[[FW_SLIP,'Fair Work']]],
  ['pw_8547','한 고용주 최대 6개월','같은 고용주 밑에서는 6개월까지 일할 수 있어요 (조건 8547). 더 일하자는 제안을 받으면 예외와 허가 신청을 확인하세요.',[[HA417B+'6-month-work-limitation','Home Affairs']]],
  ['pw_2nd','세컨 비자를 원하면 지정 근무 확인','지정 근무 3개월(88일)이 필요해요. 멜버른 시내 카페·식당 일은 해당하지 않으니 업종과 우편번호를 먼저 확인하세요.',[[HA417B+'specified-work','Home Affairs']]]]},
 {id:'home',t:'집 구하기',w:'도착 후 1~3주',items:['hs2','hs3','hs4','hs9','hs5','hs6','hs7']},
 {id:'leave',t:'떠나기 전',w:'귀국 1~2개월 전',items:[
  'hs8',
  ['pl_tax','세금 신고가 필요한지 확인','호주 회계연도는 7월 1일부터 다음 해 6월 30일까지예요. 워홀로 받은 급여만 있고 그해 과세 소득이 $45,001 미만이면 신고하지 않아도 돼요. 공제를 받으려면 신고해야 해요.',[[ATO_WHM,'ATO · 워홀']]],
  ['pl_dasp','슈퍼 돌려받기 (DASP) 준비','신청서 제출은 호주를 떠나고 비자가 끝난 뒤에만 되지만, 온라인 신청서는 떠나기 전에 시작해 저장해 둘 수 있어요. 워홀러 세율은 65%예요.',[[DASP,'ATO · DASP']]],
  ['pl_close','휴대폰·인터넷·공과금 해지','마지막 요금과 위약금이 있는지 미리 확인하세요.',[],1]]}];
const prepItems=p=>p.items.map(x=>typeof x==='string'?hsRow(x):x);
const DAY=864e5;
function prepWhen(){const a=LS.get('mwh.arrive','');if(!/^\d{4}-\d{2}-\d{2}$/.test(a))return null;
  const d=Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(melDay()+'T00:00:00Z'))/DAY);return {a,d}}
/* the stage to look at now: by the arrival date when there is one, else the first stage with something left */
function prepNow(){const w=prepWhen(),open=PREP.filter(p=>prepItems(p).some(r=>!CHECK[r[0]]));
  if(w){if(w.d>0)return 'pre';const n=-w.d;if(n<7)return 'arrive';if(n>=300)return 'leave';
    const o=open.find(p=>p.id==='work'||p.id==='home');return o?o.id:'leave'}
  return (open[0]||PREP[PREP.length-1]).id}
function prepLine(){const w=prepWhen();if(!w)return '호주 도착일을 넣으면 지금 할 단계를 골라 드려요.';
  if(w.d>0)return `출국 준비 중 · 도착까지 D-${w.d}`;
  const n=-w.d,left=Math.round((Date.parse(w.a+'T00:00:00Z')+365*DAY-Date.parse(melDay()+'T00:00:00Z'))/DAY);
  return `도착 ${n+1}일째 · 입국 후 12개월까지 약 ${Math.max(0,left)}일 (정확한 날짜는 VEVO에서 확인)`}
/* o (2주 플랜): {cls: li classes, badge: html after the title}; map() passes only three arguments, so it stays empty there */
function prepItemHTML([k,t,d,L,tip],_i,_a,o){o=o||{};
  return `<li${o.cls?` class="${o.cls}"`:''}><label><input type="checkbox" data-ck="${k}" ${CHECK[k]?'checked':''}><span>${esc(t)}${tip?'<span class="pill">실전 팁</span>':''}${o.badge||''}${ckBy(k)}<small>${esc(d)}${(L||[]).map(([u,l])=>u.startsWith('!')?` <button type="button" class="linkbtn" data-go="${u.slice(1)}">${esc(l)}</button>`:` <a href="${u}"${u.startsWith('#')?'':' target="_blank" rel="noopener"'}>${esc(l)}</a>`).join(' ·')}</small></span></label></li>`}
function prepCount(){let all=0,done=0;for(const p of PREP)for(const r of prepItems(p)){all++;if(CHECK[r[0]])done++}return {all,done}}
function prepHead(){const {all,done}=prepCount();
  $('#prepNum').textContent=`${done} / ${all}`;$('#prepBar').style.width=(all?done/all*100:0)+'%';$('#prepNow').textContent=prepLine();
  const now=prepNow();for(const p of PREP){const its=prepItems(p),n=its.filter(r=>CHECK[r[0]]).length,el=$('#pp-'+p.id);if(!el)continue;
    el.querySelector('.pp-n').textContent=`${n}/${its.length}`;el.classList.toggle('done',n===its.length);el.classList.toggle('now',p.id===now)}}
let PREP_DRAWN=false;
function renderPrep(){if(!$('#prepList'))return;
  $('#prepDate').value=LS.get('mwh.arrive','');const now=prepNow();
  $('#prepList').innerHTML=PREP.map(p=>{const its=prepItems(p);
    return `<details class="pph card" id="pp-${p.id}"${p.id===now?' open':''}><summary><span class="pp-t">${esc(p.t)}<span class="pp-now">지금</span></span><span class="pp-w">${esc(p.w)}</span><span class="pp-n"></span></summary><ul class="ck">${its.map(prepItemHTML).join('')}</ul></details>`}).join('');
  PREP_DRAWN=true;prepHead()}
$('#prepList').addEventListener('change',e=>{const k=e.target.dataset.ck;if(!k)return;setCheck(k,e.target.checked);prepHead();
  const li=e.target.closest('li'),b=li&&li.querySelector('.ckby');if(b)b.remove();if(e.target.checked&&SPACE){const s=li.querySelector('small');s&&s.insertAdjacentHTML('afterend',ckBy(k))}});
function ckTitle(k){for(const p of PREP)for(const r of prepItems(p))if(r[0]===k)return r[1];const s=SIGN.find(r=>r[0]===k);return s?'서명 전: '+s[1]:tripTitle(k)||k}
/* who ticked it, when two people share the list */
function ckBy(k){if(!SPACE||!CHECK[k])return '';const e=[...LOG].reverse().find(x=>x.item==='ck:'+k);return e&&e.act==='check'&&e.by?`<em class="ckby">${esc(e.by)} · ${esc(logWhen(e.at))}</em>`:''}
$('#prepList').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();goHomes({short:g.dataset.go==='short'})}});
$('#prepDate').addEventListener('change',e=>{const v=e.target.value;LS.set('mwh.arrive',/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'');renderPrep()});
