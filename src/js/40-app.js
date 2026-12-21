
/* ---------- labels ---------- */
const JC={cafe:['카페','#7b4a26'],hall:['홀·서빙','#c9303a'],kitchen:['주방','#e8710a'],retail:['리테일·캐셔','#df843f'],hotel:['호텔','#0074e2'],cleaning:['청소','#00897b'],beauty:['뷰티·피트니스','#d81b60'],events:['이벤트·공연·전시','#5e35b1'],office:['사무·고객응대','#455a64'],creative:['디자인·콘텐츠','#8e24aa'],logistics:['물류·배달','#8d6e63'],pro:['관리·전문직','#37474f'],care:['케어·교육','#2e7d32'],trades:['기술·현장','#6d4c41'],other:['기타','#757575']};
const RM={single:'독방',master:'마스터룸',shared:'2인실·쉐어룸',living:'거실',whole:'집 전체',takeover:'테이크오버',other:'방 종류 미기재'};
const SRCN={hojubada:'호주바다',employmenthero:'Employment Hero',crown:'Crown 채용',artscentre:'Arts Centre Melbourne',ngv:'NGV',adzuna:'Adzuna',ffinders:'Flatmate Finders',micf:'코미디 페스티벌'};
const SRC_EN=['employmenthero','crown','artscentre','ngv','adzuna'];
/* Adzuna API terms: every shown ad is labelled "Adzuna" (at least 116 x 23 px) with a link to the local Adzuna site */
const ADZL=`<a class="adzl" href="https://www.adzuna.com.au" target="_blank" rel="noopener" title="Jobs by Adzuna">Adzuna</a>`;
const TAGL={rsa:'RSA',english:'영어',korean:'한국어',japanese:'일본어',chinese:'중국어',barista_exp:'바리스타 경력',no_exp:'초보 가능',whv:'워홀 언급',weekend:'주말',night:'야간',design:'디자인·SNS',license:'운전·차량',senior:'경력·관리직',visa:'시민권·영주권 요건',rights:'근로 자격 요건'};
const KEYT=['no_exp','whv','rsa','korean','barista_exp','design','senior','visa','rights','english'];
const FLAGL={
 below_min:['최저시급보다 낮은 표기','급여 칸의 시급 숫자','2026.7.1부터 국가 최저시급은 $26.44, 캐주얼은 $33.05입니다. 21세 미만 주니어 요율이나 일부 어워드의 처음 6개월 입문 요율(시간당 $25.74부터) 같은 예외가 있을 수 있고, 업종 어워드가 더 높을 수 있습니다.',FW_MIN],
 cash:['현금 지급 언급','캐쉬·캐시·현금·cash pay','현금으로 받더라도 고용주는 급여일 후 1영업일 안에 급여명세서를 줘야 합니다. 세금·슈퍼가 처리되는지 확인하세요.',FW_SLIP],
 abn:['ABN 계약 언급','ABN','직원(캐주얼·파트타임) 고용이 아니라 계약자 조건일 수 있습니다. 면접 때 고용 형태를 확인하세요.',''],
 commission:['커미션 언급','커미션·commission','기본 시급이 따로 있는지 확인하세요.',''],
 unpaid:['무급 언급','무급·unpaid','무급 트라이얼은 직접 감독 아래 기술을 보여주는 데 필요한 시간만 허용됩니다(일에 따라 한 시간~한 시프트 정도). 그보다 길거나 실제 업무를 하면 최저시급 이상을 받아야 합니다.',FW_TRIAL],
 trial:['트라이얼 있음','트라이얼·trial shift','트라이얼이 기술을 보여주는 데 필요한 시간보다 길거나, 감독 없이 실제 영업 업무를 하면 유급이어야 합니다.',FW_TRIAL]};
const HTAGL={bills:'빌 포함',nobills:'빌 별도',female:'여성',male:'남성',any:'성별 무관',couple:'커플 가능',furnished:'가구',ensuite:'개인 욕실',short:'단기',parking:'주차',tram:'트램',train:'기차역',gym:'헬스·수영장'};
const SCAMW='https://www.scamwatch.gov.au/about-us/news-and-alerts/fake-rental-properties-and-shared-accommodation-listings';
const HFLAGL={
 bond_high:['본드가 1개월치를 넘을 수 있음','주 렌트 $900 이하라면 본드는 대부분 1개월치 렌트까지입니다. 루밍하우스는 고정 기간 28일 치, 그 외 14일 치까지.',CAV+'rent-bond-bills-and-condition-reports/bond/bond-amounts-and-paying-a-bond'],
 advance_high:['선불 렌트가 많음','주 단위로 낸다면 선불은 14일 치까지만 요구할 수 있습니다.',CAV+'rent-bond-bills-and-condition-reports/rent/rent-payments-and-rent-in-advance'],
 no_inspect:['보기 전 입금 요구 가능성','집을 직접 보거나 계약 내용을 받기 전에는 돈을 보내지 마세요. 정부 사기 신고 사이트(Scamwatch)도 볼 수 없는 집에는 돈을 내지 말라고 안내합니다.',SCAMW],
 price_check:['금액 표기 확인 필요','주 $100 미만으로 계산돼요. 원문 금액 칸에 주·월 단위를 잘못 적었을 수 있으니 원문에서 금액을 꼭 확인하세요.',''],
 price_low:['시세보다 많이 쌈','시티에서 비슷한 거리의 같은 방(독방·마스터룸) 중간값의 55%보다 쌉니다. 단기·가족 집·금액 오기일 수도 있지만, 사기 매물은 흔히 시세보다 싸게 올라옵니다. 집을 직접 보기 전에는 돈을 보내지 마세요.',SCAMW]};
const HTERM={bond:'본드',pay:'렌트 내는 주기',notice:'나갈 때 노티스',min:'최소 거주'},HTERM_S={bond:'본드',notice:'노티스',min:'최소'};
const termsTxt=h=>{const t=h.terms||{};return['bond','notice','min'].filter(k=>t[k]).map(k=>`${HTERM_S[k]} ${esc(t[k])}`).join(' · ')};
const JSTAT=['관심','지원함','면접','합격','보류'],HSTAT=['관심','연락함','인스펙션','계약','보류'];
const CITY={lat:-37.8136,lon:144.9631,n:'시티'};

/* ---------- state ---------- */
const RX=(s,f,fb)=>{try{return new RegExp(s,f)}catch(e){return new RegExp(fb,f)}};   /* lookbehind needs iOS 16.4+: as a literal it would stop the whole page on older iPhones */
/* links that come from collected or synced data: only http(s), so a stored 'javascript:' link can never run */
const U=u=>/^(?:https?:\/\/|#)/i.test(u||'')?esc(u):'#';
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
const PURL=Object.fromEntries(J.filter(j=>j.place).map(j=>[j.url,j.place]));
let saved=LS.get('mwh.saved',null);
if(!saved){saved={};const old=LS.get('mwhjobs.v2',null)||LS.get('mwhjobs.v1',{})||{};for(const id in old){const p=byId[id];if(p)saved['p:'+id]={s:old[id],t:'',title:p.name,sub:p.addr,kind:'place',link:'#jobs/p:'+id}}LS.set('mwh.saved',saved)}
/* every change gets a time (u) and every removal a tombstone (DEL), so two devices can be merged item by item */
let DEL=LS.get('mwh.del',{});
/* "관심 없음": id -> when it was hidden; a negative time means shown again at that time (so the newer choice wins in sync) */
let HIDE=LS.get('mwh.hide',{});const isHid=id=>(+HIDE[id]||0)>0;
const putHide=(id,on)=>{HIDE[id]=on?Date.now():-Date.now();LS.set('mwh.hide',HIDE);onLocalChange()};
/* posts that were not there at the last visit on this device (load() fills it from mwh.seen) */
let NEWID=new Set();
const sig=v=>{const{u,...r}=v;return JSON.stringify(r)},sigs=()=>Object.fromEntries(Object.entries(saved).map(([k,v])=>[k,sig(v)]));
let LASTS=sigs();
/* change history: every tracker change goes through putSaved, which compares with the copy from the last call (PREVS).
   var, not let: putSaved may run while the page is still starting. Changes merged in from the server are not logged here
   (mergeState refreshes PREVS); the other person's entries come from the shared log instead. */
var PREVS=JSON.parse(JSON.stringify(saved)),LOG=LS.get('mwh.log',[]);if(!Array.isArray(LOG))LOG=[];
const putSaved=()=>{const now=Date.now();for(const[k,v]of Object.entries(saved))if(LASTS[k]!==sig(v)){v.u=now;delete DEL[k]}
  for(const k in LASTS)if(!saved[k])DEL[k]=now;logDiff(PREVS,saved);PREVS=JSON.parse(JSON.stringify(saved));LASTS=sigs();LS.set('mwh.saved',saved);LS.set('mwh.del',DEL);onLocalChange()};
const LOG_ACTS=['add','del','status','memo','date','insp','check','uncheck'];
function meNow(){return {by:(SPACE&&SPACE.me)||'',u:(SESS&&SESS.uid)||''}}
/* one entry per change; a quick run of edits to the same thing (typing a memo, picking a date then a time) becomes one entry
   that keeps the value from before the run, until it is uploaded */
function logAdd(e,win){const me=meNow(),now=Date.now();
  if(win)for(let i=LOG.length-1;i>=Math.max(0,LOG.length-6);i--){const l=LOG[i];if(!l.up&&l.item===e.item&&l.act===e.act&&l.u===me.u&&now-l.at<win){
    l.to=e.to;l.at=now;if(e.act!=='insp'&&(l.from||'')===(l.to||''))LOG.splice(i,1);LS.set('mwh.log',LOG);return}}
  LOG.push({i:now.toString(36)+Math.random().toString(36).slice(2,10),at:now,...e,by:me.by,u:me.u});if(LOG.length>600)LOG=LOG.slice(-600);LS.set('mwh.log',LOG)}
const dTxt=v=>v?[v.dt,v.d,v.tm].filter(Boolean).join(' '):'';
function logDiff(P,S){for(const k of new Set([...Object.keys(P),...Object.keys(S)])){const a=P[k],b=S[k];if(!a&&!b)continue;
  const x=b||a,base={item:k,title:String(x.title||'').slice(0,120),kind:x.kind||''};
  if(!a){logAdd({...base,act:'add',to:b.s||''});continue}
  if(!b){logAdd({...base,act:'del',from:a.s||''});continue}
  if((a.s||'')!==(b.s||''))logAdd({...base,act:'status',from:a.s||'',to:b.s||''},120e3);
  if((a.n||'')!==(b.n||''))logAdd({...base,act:'memo',from:(a.n||'').slice(0,1000),to:(b.n||'').slice(0,1000)},60e3);
  if(dTxt(a)!==dTxt(b))logAdd({...base,act:'date',from:dTxt(a),to:dTxt(b)},120e3);
  if((a.ck||'')!==(b.ck||''))logAdd({...base,act:'insp',to:String(((b.ck||'').match(/1/g)||[]).length)},300e3)}}
let PROF=LS.get('mwh.profile',null);
const putProf=()=>LS.set('mwh.profile',PROF);
let CHECK=LS.get('mwh.check',{});
/* when each checklist item last changed, so two people's ticks merge item by item (older data: the list's one time) */
var CHECKT=LS.get('mwh.checkT',{});if(!CHECKT||typeof CHECKT!=='object')CHECKT={};
if(!Object.keys(CHECKT).length){const t=LS.get('mwh.checkU',0);if(t)for(const k in CHECK)CHECKT[k]=t}
function setCheck(k,on){const now=Date.now();CHECK[k]=!!on;CHECKT[k]=now;LS.set('mwh.check',CHECK);LS.set('mwh.checkT',CHECKT);LS.set('mwh.checkU',now);
  const me=meNow(),l=LOG[LOG.length-1];
  if(l&&!l.up&&l.item==='ck:'+k&&l.u===me.u&&now-l.at<120e3){LOG.pop();LS.set('mwh.log',LOG)}   // ticked and unticked again: nothing happened
  else logAdd({item:'ck:'+k,title:ckTitle(k),kind:'check',act:on?'check':'uncheck'});
  onLocalChange()}
let HOME=CITY;
let MODE=LS.get('mwh.mode','jobs')==='homes'?'homes':'jobs';
const FJ={cat:null,src:LS.get('mwh.src','all'),area:null,areaN:'',q:'',new:false,fit:false,saved:false,places:false,role:null,roleN:'',lvl:LS.get('mwh.whv',true),type:'',old:false,noloc:false,hid:false,fresh:false};
const FH={src:LS.get('mwh.hsrc','all'),room:null,area:null,areaN:'',q:'',max:0,gender:LS.get('mwh.hgen','all'),recent:false,bills:false,saved:false,noloc:false,hid:false,fresh:false,old:false,short:false};
let SORTJ='rec',SORTH='new',HORIGIN='home',SEL=null,DETAIL=false,SHOWN=60,PENDING=null;
let JOBS=[],HOMES=[],GEO={},META={},LOADED=false,IDX=new Map(),MED={},CL={};
const MOBILE=()=>matchMedia('(max-width:820px)').matches;
/* on phones the whole sheet scrolls (header, then posts); on wider screens only the list does */
const LSC=()=>MOBILE()?$('#panel'):$('#list');let LIST_Y=0;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2600)}
const expired=j=>Date.now()>MEL(j.until+'T23:59:59+11:00');
const jobsAt=id=>JOBS.filter(j=>j.place===id);
const HS={open:['g dot','구인 중'],portal:['b','공식 포털'],closed:['r','자체 채용 마감'],ask:['n','공고 없음 · 직접 문의']};
function hire(p){if(jobsAt(p.id).length)return'open';if(p.closed)return'closed';if(p.portal)return'portal';return'ask'}
const ageOf=x=>x.when?Math.max(0,Math.floor((Date.now()-x.when)/864e5)):null;
/* job filters that also set the counts on the toggles and chips: level, employment type, age */
/* first working holiday: experienced-only, professional and citizen/PR-only jobs are hidden by default (the toggle turns it off) */
const OLD_D=30,STALE_D=21,isCity=x=>!!(x.ll&&x.ll[2]==='city'),isSenior=j=>j.cat==='pro'||j.tags.includes('senior')||j.tags.includes('visa')||/^(?:Mid-level Senior|Director|Executive)$/.test(j.level||'');
const JT={part:['캐주얼','파트타임','임시'],full:['풀타임'],contract:['계약','인턴','임시']};
const melDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Melbourne'}).format(new Date());
const ended=j=>{const u=j.until;if(!u||typeof u!=='string')return false;return /^\d{4}-\d{2}-\d{2}$/.test(u)?u<melDay():Date.parse(u)<Date.now()};
const jobBase=j=>FJ.hid?isHid(j.id):!isHid(j.id)&&!(ended(j)&&!saved[j.id])&&!(FJ.lvl&&isSenior(j))&&!(FJ.type&&!JT[FJ.type].includes(j.type))&&!(!FJ.old&&!saved[j.id]&&ageOf(j)>OLD_D);
const homeBase=h=>FH.hid?isHid(h.id):!isHid(h.id)&&!(!FH.old&&!saved[h.id]&&!h.cur&&ageOf(h)>OLD_D);
const hAgo=h=>agoTxt(ageOf(h))+(h.cur?' 첫 확인':'');
const agoTxt=n=>n==null?'':n===0?'오늘':n===1?'어제':n+'일 전';
/* distance only when the post names a suburb or a matched shop; a city-level "Melbourne" says nothing about the street */
const distOf=(x,o=HOME)=>x&&x.ll&&x.ll[2]!=='city'?hav(o,{lat:x.ll[0],lon:x.ll[1]}):null;
const kmTxt=d=>d==null?'':(d<10?d.toFixed(1):Math.round(d))+'km';
const ckey=x=>x.place?'p:'+x.place:x.ll?x.ll[0].toFixed(3)+','+x.ll[1].toFixed(3):null;
const titleCase=s=>String(s||'').replace(/\b\w/g,c=>c.toUpperCase());
function areaName(x){if(isCity(x))return'멜버른 (동네 미기재)';if(x.place&&byId[x.place])return byId[x.place].addr.split(',').pop().replace(/\s*\d{4}\s*$/,'').trim();return x.areaKo||x.area||'지역 미기재'}
const shortName=j=>{const s=j.org||j.title||'';return s.length>16?s.slice(0,15)+'…':s};
function median(a){if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:Math.round((s[m-1]+s[m])/2)}
function melFmt(iso){if(!iso)return'';const f=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(iso));const g=t=>(f.find(x=>x.type===t)||{}).value;return `${g('month')}/${g('day')} ${g('hour')}:${g('minute')}`}
const dirTo=(x,o=HOME)=>{const p=x.place&&byId[x.place];const dest=p?p.gq:x.ll?`${x.ll[0]},${x.ll[1]}`:areaName(x)+' VIC';return `https://www.google.com/maps/dir/?api=1&origin=${o.lat},${o.lon}&destination=${encodeURIComponent(dest)}&travelmode=transit`};
function setHome(){const g=PROF&&PROF.home&&GEO[PROF.home];HOME=g?{lat:g[0],lon:g[1],n:titleCase(PROF.home)}:CITY}

/* ---------- data ---------- */
function normJob(j){j.kind='job';j.tags=j.tags||[];j.flags=j.flags||[];j.ev=j.ev||{};
  const pid=j.place&&byId[j.place]?j.place:PURL[j.url];
  if(pid&&byId[pid]){j.place=pid;const p=byId[pid];j.ll=[p.lat,p.lon,'place']}else j.place=null;
  j.when=MEL(j.posted||'')||0;
  j._roles=[];for(const r of ROLES)r.subs.forEach((x,i)=>{if(x[2].test(j.title))j._roles.push(r.k+':'+i)});
  j._h=[j.title,j.org,j.area,j.areaKo,(JC[j.cat]||JC.other)[0],j.pay,j.type,j.excerpt,...j.tags.map(t=>TAGL[t]||'')].join(' ').toLowerCase();
  return j}
function normHome(h){h.kind='home';h.cur=h.src==='ffinders';h.tags=h.tags||[];h.flags=h.flags||[];h.ev=h.ev||{};
  h.when=h.posted?MEL(h.posted.length===10?h.posted+'T12:00:00+11:00':h.posted)||0:0;
  h._h=[h.title,h.area,h.areaKo,RM[h.room],h.price,h.avail,h.excerpt,...h.tags.map(t=>HTAGL[t]||'')].join(' ').toLowerCase();
  return h}
function fallbackJobs(){const R={'홀':'hall','러너':'hall','캐셔':'retail','리셉션':'office','주방':'kitchen'};
  return J.filter(j=>!expired(j)).map(j=>{const p=j.place&&byId[j.place];return{src:'hojubada',id:'cur:'+j.id,url:j.url,title:j.title,org:p?p.name:j.emp,area:j.area||'',areaKo:'',posted:j.posted+'T12:00:00+11:00',until:j.until,type:j.type,pay:j.pay,lang:'ko',cat:R[j.role]||(p&&p.cat==='cf'?'cafe':'hall'),tags:[],flags:[],ev:{},excerpt:[j.time,...j.cond].filter(Boolean).join(' · '),place:j.place,ll:null}})}
async function getJSON(path){for(const b of CAN?['']:['',PAGES]){try{const r=await fetch(b+path,{cache:'no-cache'});if(r.ok)return await r.json()}catch(e){}}return null}
function calcMed(){const acc={};for(const h of HOMES){if(!h.pw||h.pw<80||h.pw>3000)continue;const a=ckey(h);if(!a)continue;for(const k of[a,a+'|'+h.room])(acc[k]=acc[k]||[]).push(h.pw)}MED={};for(const k in acc)MED[k]={m:median(acc[k]),n:acc[k].length};calcRoomMed()}
/* single and master rooms by distance from the city (outer suburbs are cheaper by nature); a room far below its band
   gets the 'price_low' warning, computed here from today's data. Shared and living-room prices mix per-person and per-room, so they are left out. */
let RMED={};const BANDN={a:'시티 5km 안',b:'시티 5~15km',c:'시티 15km 밖'};
const bandOf=h=>{if(!h.ll||isCity(h))return'a';const d=hav(CITY,{lat:h.ll[0],lon:h.ll[1]});return d<5?'a':d<15?'b':'c'},rkey=h=>h.room+'|'+bandOf(h);
function calcRoomMed(){const r={};for(const h of HOMES)if(h.pw>=80&&h.pw<=3000&&(h.room==='single'||h.room==='master'))(r[rkey(h)]=r[rkey(h)]||[]).push(h.pw);
  RMED={};for(const k in r)RMED[k]={m:median(r[k]),n:r[k].length};
  for(const h of HOMES){h.flags=h.flags.filter(f=>f!=='price_low'&&f!=='price_check');if(h.pw&&h.pw<100)h.flags.push('price_check');const m=h.pw&&(h.room==='single'||h.room==='master')&&RMED[rkey(h)];if(m&&m.n>=10&&h.pw<m.m*.55)h.flags.push('price_low')}}

/* ---------- resume → profile ---------- */
const SK={
 rsa:['RSA 자격',/\bRSA\b|responsible service of alcohol/i],
 hall:['홀·서빙 경험',/waiter|waitress|wait ?staff|\bserver\b|serving|서빙|홀\s*(?:서빙|스태프|직원|매니저|근무|알바)|food ?runner|front of house|\bFOH\b|restaurant|레스토랑|식당|bartend|바텐더|hospitality|호스피탈리티|\bf&b\b/i],
 barista:['바리스타·커피',/barista|바리스타|espresso|에스프레소|latte|라떼|커피\s*(?:제조|추출)|coffee/i],
 kitchen:['주방 경험',/kitchen|키친|주방|\bchef\b|셰프|\bcook\b|조리|요리사|\bprep\b|dishwash|설거지/i],
 retail:['리테일·캐셔',/retail|리테일|cashier|캐셔|sales assistant|판매|매장|\bstore\b|shop assistant|merchandis|편의점|마트/i],
 cs:['고객 응대',/customer service|고객\s*(?:응대|서비스|관리)|guest|게스트|front desk|call ?cent|콜센터|고객\s*안내/i],
 office:['사무·리셉션',RX('\\badmin|reception|리셉션|사무|\\boffice\\b|data entry|excel|엑셀|(?<!event |events |festival |exhibition |행사 |이벤트 )(?:coordinator|코디네이터)|회계|accounting','i','\\badmin|reception|리셉션|사무|\\boffice\\b|data entry|excel|엑셀|(?:coordinator|코디네이터)|회계|accounting')],
 hotel:['호텔·숙박',/hotel|호텔|resort|리조트|housekeep|하우스키핑|concierge|숙박/i],
 cleaning:['청소',/clean|청소|housekeep|하우스키핑|janitor/i],
 events:['이벤트·행사',/\bevent|이벤트|행사|festival|페스티벌|exhibition|전시|pop-?up|팝업|공연|stadium|venue|컨벤션/i],
 care:['케어·교육',/childcare|child care|보육|aged care|요양|nanny|tutor|과외|teacher|교사|강사|nurse|간호|support worker/i],
 beauty:['뷰티',/beauty|뷰티|\bnail|네일|\blash|속눈썹|\bhair|헤어|미용|skin ?care|피부|massage|마사지/i],
 design:['디자인·SNS 툴',/photoshop|illustrator|figma|canva|capcut|premiere|after effects|indesign|디자인|designer|art director|아트\s*디렉터|instagram|인스타|\bsns\b|콘텐츠|content/i],
 license:['운전면허·차량',/driver'?s? licen[cs]e|driving licen[cs]e|운전\s*면허|자차|own car/i],
 trades:['기술·현장·창고',/construction|labou?rer|건설|공사|인테리어|electric|전기|plumb|carpent|목공|paint|페인트|weld|용접|mechanic|정비|warehouse|창고|forklift|지게차/i]};
const LANGRX={ja:/일본어|japanese|JLPT|\bJPT\b/i,zh:/중국어|chinese|mandarin|\bHSK\b/i};
const ENG=['기초','일상 대화','업무 가능','유창'];
function engLevel(t){let m;
  if((m=t.match(/IELTS[^\d\n]{0,20}(\d(?:\.\d)?)/i))){const v=+m[1];return[v>=7?3:v>=6?2:v>=5?1:0,m[0]]}
  if((m=t.match(/TOEIC[^\d\n]{0,20}(\d{3})/i))){const v=+m[1];return[v>=900?3:v>=780?2:v>=600?1:0,m[0]]}
  if((m=t.match(/OPIc[^A-Za-z\n]{0,12}(AL|IH|IM\d?|IL|NH|NM|NL)\b/i))){const v=m[1].toUpperCase();return[v==='AL'?3:v==='IH'?2:v.startsWith('IM')?1:0,m[0]]}
  if((m=t.match(/TOEFL[^\d\n]{0,20}(\d{2,3})/i))){const v=+m[1];return[v>=100?3:v>=80?2:v>=60?1:0,m[0]]}
  if((m=t.match(/(?:fluent|native|business)[- ]level english|english\s*[:\-–(]?\s*(?:fluent|native|business)|영어\s*(?:능통|유창|비즈니스)/i)))return[3,m[0]];
  if((m=t.match(/(?:conversational|intermediate) english|english\s*[:\-–(]?\s*(?:conversational|intermediate)|영어\s*(?:회화|일상\s*대화|중급)/i)))return[1,m[0]];
  return null}
function analyze(text){const lines=text.split(/\r?\n|\s[•·▪●]\s/).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>1);
  const sk={},ev={},lang={};
  const PLAN=/예정|준비\s*중|취득\s*중|계획|희망|planned|planning|in progress|will (?:complete|obtain|get)|working towards/i;
  for(const k in SK){const l=lines.find(s=>SK[k][1].test(s)&&!(k==='rsa'||k==='license'?PLAN.test(s):false));if(l){sk[k]=true;ev[k]=l.slice(0,110)}}
  for(const k in LANGRX){const l=lines.find(s=>LANGRX[k].test(s));if(l){lang[k]=true;ev[k]=l.slice(0,110)}}
  const e=engLevel(text);if(e)ev.eng=e[1];
  return{sk,lang,eng:e?e[0]:null,ev,n:lines.length}}
const defProf=()=>({sk:{},lang:{},eng:1,want:[],weekend:true,night:false,home:'',maxKm:0,from:'',days:0,ev:{},file:'',at:''});
async function readResume(f){const n=f.name.toLowerCase();
  if(n.endsWith('.txt')||f.type==='text/plain')return await f.text();
  if(n.endsWith('.docx'))return await docxText(await f.arrayBuffer());
  if(n.endsWith('.pdf')||f.type==='application/pdf')return await pdfText(await f.arrayBuffer());
  throw new Error('PDF, Word(.docx), 텍스트 파일만 읽을 수 있습니다. 한글(.hwp)·사진은 내용을 복사해 붙여 넣어 주세요.')}
async function docxText(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('Word 파일 구조를 읽지 못했습니다.');
  let p=dv.getUint32(e+16,true);const cnt=dv.getUint16(e+10,true),td=new TextDecoder();
  for(let k=0;k<cnt;k++){const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nlen=dv.getUint16(p+28,true),xlen=dv.getUint16(p+30,true),clen=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    const name=td.decode(u.subarray(p+46,p+46+nlen));
    if(name==='word/document.xml'){const start=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),data=u.subarray(start,start+csize);
      let xml;if(method===0)xml=td.decode(data);else if(method===8&&'DecompressionStream'in window)xml=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();else throw new Error('이 브라우저에서는 Word 파일을 열 수 없습니다. 내용을 붙여 넣어 주세요.');
      return xml.replace(/<\/w:p>/g,'\n').replace(/<w:(?:tab|br)\/>/g,' ').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')}
    p+=46+nlen+xlen+clen}
  throw new Error('Word 파일에서 본문을 찾지 못했습니다.')}
async function pdfText(buf){const lib=await import(PDFJS+'build/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=PDFJS+'build/pdf.worker.min.mjs';
  const doc=await lib.getDocument({data:new Uint8Array(buf),cMapUrl:PDFJS+'cmaps/',cMapPacked:true,isEvalSupported:false}).promise;const out=[];
  for(let i=1;i<=Math.min(doc.numPages,8);i++){const tc=await(await doc.getPage(i)).getTextContent();let line='',y0=null;
    for(const it of tc.items){const y=it.transform?it.transform[5]:null;if(y0!==null&&y!==null&&Math.abs(y-y0)>2){out.push(line);line=''}line+=it.str+(it.hasEOL?'\n':' ');y0=y}out.push(line)}
  const t=out.join('\n');if(t.replace(/\s/g,'').length<20)throw new Error('PDF에서 글자를 찾지 못했습니다(스캔·이미지 PDF). 내용을 붙여 넣어 주세요.');return t}

/* ---------- match score ---------- */
const CSK={cafe:['barista','hall','cs'],hall:['hall','cs'],kitchen:['kitchen'],retail:['retail','cs'],hotel:['hotel','cleaning','cs'],cleaning:['cleaning','hotel'],beauty:['beauty'],events:['events','cs','hall'],office:['office','cs'],creative:['design'],logistics:['license','trades'],care:['care'],trades:['trades'],pro:['office'],other:[]};
function score(j,P_=PROF){if(!P_)return null;const R=[],sk=P_.sk||{},ev=j.ev||{},pe=P_.ev||{},lg=P_.lang||{};let s=50;
  const add=(d,ok,t,q,qq)=>{s+=d;R.push({ok,t,q,qq})};const cat=j.cat||'other',has=t=>j.tags.includes(t);
  if(P_.want&&P_.want.length)P_.want.includes(cat)?add(15,'ok',`원하는 직종 (${JC[cat][0]})`):add(-20,'no',`원하는 직종이 아님 (${(JC[cat]||JC.other)[0]})`);
  const hv=(CSK[cat]||[]).filter(k=>sk[k]);
  if(hv.length)add(15,'ok',`관련 경험: ${hv.map(k=>SK[k][0]).join(', ')}`,'',pe[hv[0]]);
  else if(cat!=='other')add(has('no_exp')?0:-5,'mid',`${JC[cat][0]} 경험이 프로필에 없음`);
  const rf=(j._roles||[]).map(x=>x.split(':')).find(([a])=>ROLEBY[a].sk.some(k=>sk[k]));
  if(rf)add(6,'ok',`관련 직무 분야: ${ROLEBY[rf[0]].n} (${ROLEBY[rf[0]].subs[+rf[1]][1]})`,'',pe[ROLEBY[rf[0]].sk.find(k=>sk[k])]);
  if(has('no_exp'))add(hv.length?2:8,'ok','초보 가능',ev.no_exp);
  if(has('rsa'))sk.rsa?add(8,'ok','RSA 있음',ev.rsa,pe.rsa):add(-10,'no','RSA 필요 — 술 서빙 시작 후 1개월 안에 이수해야 함',ev.rsa);
  if(has('barista_exp'))sk.barista?add(5,'ok','바리스타 경험 있음',ev.barista_exp,pe.barista):add(-15,'no','바리스타 경력 요구',ev.barista_exp);
  const eng=P_.eng??1;
  if(j.lang==='en')eng>=2?add(5,'ok',`영어 공고 · 내 영어 ${ENG[eng]}`,'',pe.eng):eng===1?add(-5,'mid','영어 공고 · 면접·업무가 영어'):add(-20,'no','영어 공고 · 영어 업무가 어려울 수 있음');
  else if(has('english'))eng>=1?add(3,'ok','영어 응대 가능',ev.english,pe.eng):add(-10,'no','영어 응대 필요',ev.english);
  for(const[k,l]of[['japanese','ja'],['chinese','zh']])if(has(k))lg[l]?add(10,'ok',`${TAGL[k]} 가능`,ev[k],pe[l]):add(-8,'mid',`${TAGL[k]} 언급`,ev[k]);
  if(has('korean'))add(5,'ok','한국어 언급',ev.korean);
  if(has('design')&&sk.design)add(10,'ok','디자인·SNS 우대와 맞음',ev.design,pe.design);
  if(has('license'))sk.license?add(3,'ok','운전면허·차량 있음',ev.license,pe.license):add(-12,'no','운전면허·차량 필요',ev.license);
  if(has('senior'))add(-25,'no','경력·관리직 공고',ev.senior);
  if(has('visa'))add(-30,'no','시민권·영주권(또는 보안 인가) 요건 — 워홀로는 지원이 어려울 수 있음',ev.visa);
  else if(has('rights'))add(-3,'mid','근로 자격 요건 — 워홀 비자도 일할 수 있지만 한 고용주 6개월 제한(8547)이 있어 미리 말하는 게 좋음',ev.rights);
  if(has('weekend'))P_.weekend?add(3,'ok','주말 근무 가능',ev.weekend):add(-8,'mid','주말 근무',ev.weekend);
  if(has('night'))P_.night?add(2,'ok','야간 근무 가능',ev.night):add(-8,'mid','야간 근무',ev.night);
  if(has('whv'))add(5,'ok','워홀 언급',ev.whv);
  for(const f of j.flags)if(['below_min','cash','unpaid','abn'].includes(f))add(-8,'no',FLAGL[f][0],ev['!'+f]);
  const dt=j.dates||{},fr=P_.from||'';
  if(fr&&dt.end&&dt.end<fr)add(-40,'no',`${KD(dt.end)}에 끝나는 일 — 일 시작 가능일(${KD(fr)}) 전`);
  else if(fr&&(dt.train&&dt.train[0]||dt.start)&&(dt.train&&dt.train[0]||dt.start)<fr)add(-15,'no',`${KD(dt.train&&dt.train[0]||dt.start)}부터 출근 — 일 시작 가능일(${KD(fr)})보다 빠름`);
  else if(fr&&dt.start)add(3,'ok',`${KD(dt.start)} 시작 — 일 시작 가능일(${KD(fr)}) 이후`);
  if(P_.days&&(j.roster||/casual|캐주얼/i.test(j.type||'')))add(-3,'mid',`캐주얼 근무 — 원하는 주 ${P_.days}일이 정해진 자리는 아님`);
  const d=distOf(j);if(d!=null&&P_.maxKm)d>P_.maxKm?add(-20,'no',`${HOME.n}에서 ${kmTxt(d)} — 설정한 ${P_.maxKm}km 초과`):add(3,'ok',`${HOME.n}에서 ${kmTxt(d)}`);
  s=Math.max(0,Math.min(100,Math.round(s)));
  return{score:s,b:s>=70?'b':s>=50?'n':'y',label:s>=70?'잘 맞음':s>=50?'지원 가능':'조건 확인',R}}
function rescore(){const d=PROF?null:defProf();for(const j of JOBS){j._s=score(j);j._d=d?score(j,d):null}}

/* ---------- filtering ---------- */
function placeMatch(p){const q=FJ.q.toLowerCase();if(FJ.saved&&!saved['p:'+p.id])return false;return!q||[p.name,p.sub,p.gcat,p.addr,CATS[p.cat].n].join(' ').toLowerCase().includes(q)}
function visJobs(){const q=FJ.q.toLowerCase();return JOBS.filter(j=>jobBase(j)&&!(FJ.noloc&&!isCity(j))&&!(FJ.cat&&j.cat!==FJ.cat)&&!(FJ.src==='ko'&&j.lang!=='ko')&&!(FJ.src==='en'&&j.lang!=='en')&&!(FJ.area&&!areaIs(j,FJ.area))&&!(FJ.new&&!(ageOf(j)<=3))&&!(FJ.fresh&&!NEWID.has(j.id))&&!(FJ.saved&&!saved[j.id])&&!(FJ.fit&&!(j._s&&j._s.score>=50))&&!(FJ.role&&!roleHit(j,FJ.role))&&!(q&&!j._h.includes(q)))}
const roleHit=(j,k)=>j._roles.some(x=>x===k||x.split(':')[0]===k);
const roleName=k=>{const[a,i]=k.split(':'),r=ROLEBY[a];return i==null?r.n:r.subs[+i][1]};
const maleOnly=h=>{const t=h.tags;return t.includes('male')&&!t.includes('female')&&!t.includes('any')};
function setGender(v){FH.gender=v;LS.set('mwh.hgen',v)}
function genderOk(h){const t=h.tags;if(FH.gender==='f')return!maleOnly(h);if(FH.gender==='m')return!(t.includes('female')&&!t.includes('male')&&!t.includes('any'));return true}
const isKoH=h=>h.src==='hojubada';
function visHomes(){const q=FH.q.toLowerCase();return HOMES.filter(h=>homeBase(h)&&!(FH.src==='ko'&&!isKoH(h))&&!(FH.src==='en'&&isKoH(h))&&!(FH.short&&!h.tags.includes('short'))&&!(FH.fresh&&!NEWID.has(h.id))&&!(FH.noloc&&!isCity(h))&&!(FH.room&&h.room!==FH.room)&&!(FH.area&&!areaIs(h,FH.area))&&!(FH.max&&!(h.pw&&h.pw<=FH.max))&&genderOk(h)&&!(FH.recent&&!(ageOf(h)<=7))&&!(FH.bills&&!h.tags.includes('bills'))&&!(FH.saved&&!saved[h.id])&&!(q&&!h._h.includes(q)))}
function vis(){return MODE==='jobs'?(FJ.places?P.filter(placeMatch):visJobs()):visHomes()}
function sortJobs(a){a=a.slice();if(SORTJ==='dist')a.sort((x,y)=>(distOf(x)??1e9)-(distOf(y)??1e9)||y.when-x.when);else if(SORTJ==='rec'){const sc=x=>((x._s||x._d)?.score??0)-Math.min(ageOf(x),60)*.3;a.sort((x,y)=>sc(y)-sc(x)||y.when-x.when)}else a.sort((x,y)=>y.when-x.when);return a}
function origin(){if(HORIGIN!=='home'){const j=IDX.get(HORIGIN);if(j&&j.ll)return{lat:j.ll[0],lon:j.ll[1],n:shortName(j)}}return HOME}
function sortHomes(a){a=a.slice();const o=origin();if(SORTH==='price')a.sort((x,y)=>(x.pw??1e9)-(y.pw??1e9));else if(SORTH==='dist')a.sort((x,y)=>(distOf(x,o)??1e9)-(distOf(y,o)??1e9));else a.sort((x,y)=>y.when-x.when);return a}
function anyFilter(){return MODE==='jobs'?!!(FJ.q||FJ.area||FJ.saved||FJ.cat||FJ.new||FJ.fit||FJ.role||FJ.src!=='all'||FJ.places):!!(FH.q||FH.area||FH.saved||FH.room||FH.max||FH.recent||FH.bills||FH.gender!=='all'||FH.src!=='all')}
function corePts(){const v=vis();const pts=MODE==='jobs'&&FJ.places?v.map(p=>({lat:p.lat,lon:p.lon})):v.filter(x=>x.ll&&!isCity(x)).map(x=>({lat:x.ll[0],lon:x.ll[1]}));
  if(anyFilter()||pts.length<3)return pts;const c=pts.filter(p=>hav(CITY,p)<12);return c.length>2?c:pts}

/* ---------- list items ---------- */
const flagBadges=j=>j.flags.filter(f=>FLAGL[f]&&f!=='trial').map(f=>`<span class="badge w">${FLAGL[f][0]}</span>`).join('');
const payTxt=p=>p&&/^\s*\d{2}(?:\.\d{1,2})?(?![\d,])/.test(p)&&!/\$/.test(p)?'$'+p.trim():p||'';
function jobItem(j){const b=jobItem0(j);return j.src==='adzuna'?`<div class="itemw" role="listitem">${b.replace(' role="listitem"','')}<div class="adzrow">${ADZL}</div></div>`:b}
function jobItem0(j){const c=JC[j.cat]||JC.other,s=j._s,d=distOf(j),sv_=saved[j.id];
  return `<button class="item${j.id===SEL?' on':''}${ageOf(j)>OLD_D?' old':''}" data-id="${esc(j.id)}" role="listitem">
  <div class="it1"><span class="ttl"><i class="cd" style="background:${c[1]}"></i>${esc(j.title)}</span>${s?`<span class="badge ${s.b}">${s.label} ${s.score}</span>`:''}</div>
  <div class="meta">${esc(j.org||'업체명 미기재')} · ${esc(areaName(j))}${d!=null?` · ${esc(HOME.n)} ${kmTxt(d)}`:''}</div>
  <div class="meta">${j.pay?`<b>${esc(payTxt(j.pay))}</b> · `:''}${j.type?esc(j.type)+' · ':''}${agoTxt(ageOf(j))}${ageOf(j)>STALE_D?' · <span class="stale">마감됐을 수 있음</span>':''}${j.reposts?` · 같은 글 ${j.reposts}번 더 올림`:''}</div>
  <div class="hr">${NEWID.has(j.id)?'<span class="badge new">새 글</span>':''}<span class="badge s">${esc(SRCN[j.src]||j.src)}</span>${photoBadge(j)}${sv_?`<span class="badge mine">${esc(sv_.s)}</span>`:''}${flagBadges(j)}${KEYT.filter(t=>j.tags.includes(t)).slice(0,4).map(t=>`<span class="badge ${t==='senior'||t==='visa'?'o':'n'}">${TAGL[t]}</span>`).join('')}</div></button>`}
function priceHTML(h,big){if(!h.pw)return big?'<div class="dprice">금액 문의</div>':'<span class="price" style="font-size:15px">금액 문의</span>';const u=h.unit==='month'?' (월세 환산)':h.unit==='fortnight'?' (2주 금액 환산)':'';return big?`<div class="dprice">$${h.pw}<small>/주${u}</small></div>`:`<span class="price">$${h.pw}<small>/주${u}</small></span>`}
/* gender matters most when picking a room, so it gets a flag: pink for women, blue for men or any gender */
const GENDER_T=['female','male','any'],tagCls=t=>t==='female'?'pk':t==='male'||t==='any'?'bl':t==='bills'?'g':'n';
function homeItem(h){const o=origin(),d=distOf(h,o),sv_=saved[h.id];
  return `<button class="item${h.id===SEL?' on':''}${!h.cur&&ageOf(h)>OLD_D?' old':''}" data-id="${esc(h.id)}" role="listitem">
  <div class="it1">${priceHTML(h)}<span class="badge n">${RM[h.room]||'기타'}</span></div>
  <div class="ttl" style="font-weight:500;font-size:14px;margin-top:2px">${esc(h.title)}</div>
  <div class="meta">${esc(areaName(h))}${d!=null?` · ${esc(o.n)} ${kmTxt(d)}`:''}${h.avail?` · 입주 ${esc(h.avail)}`:''} · ${hAgo(h)}${!h.cur&&ageOf(h)>STALE_D?' · <span class="stale">나갔을 수 있음</span>':''}${h.reposts?` · 재게시 ${h.reposts}회`:''}</div>${termsTxt(h)?`<div class="meta tmz">${termsTxt(h)}</div>`:''}
  <div class="hr">${NEWID.has(h.id)?'<span class="badge new">새 글</span>':''}${GENDER_T.filter(t=>h.tags.includes(t)).map(t=>`<span class="badge ${tagCls(t)}">${HTAGL[t]}</span>`).join('')}<span class="badge s">${esc(SRCN[h.src]||h.src)}</span>${photoBadge(h)}${sv_?`<span class="badge mine">${esc(sv_.s)}</span>`:''}${h.flags.filter(f=>HFLAGL[f]).map(f=>`<span class="badge w">${HFLAGL[f][0]}</span>`).join('')}${['bills','nobills','couple','furnished','ensuite','short'].filter(t=>h.tags.includes(t)).map(t=>`<span class="badge ${tagCls(t)}">${HTAGL[t]}</span>`).join('')}</div></button>`}
function placeItem(p){const hs=hire(p),st=openState(p),js=jobsAt(p.id),sv_=saved['p:'+p.id];
  return `<button class="item${'p:'+p.id===SEL?' on':''}" data-id="p:${p.id}" role="listitem">
  <div class="it1"><span class="nm"><i class="cd" style="background:${CATS[p.cat].c}"></i>${esc(p.name)}</span>${sv_?`<span class="badge mine">${esc(sv_.s)}</span>`:''}</div>
  ${p.g?`<div class="rt"><b>${p.g[0].toFixed(1)}</b>${stars(p.g[0])}<span>(${p.g[1].toLocaleString('en-US')})</span><span>· ${esc(p.gcat||p.sub)}</span></div>`:`<div class="rt"><span>${esc(p.gcat||p.sub)}</span></div>`}
  <div class="ad">${esc(p.addr)}</div>
  ${st?`<div class="op">${st.txt}</div>`:p.hn?`<div class="op">${esc(p.hn)}</div>`:''}
  ${js.length?`<div class="jl"><span>${esc(js[0].title)}${js.length>1?` 외 ${js.length-1}건`:''}</span></div>`:''}
  <div class="hr"><span class="badge ${HS[hs][0]}">${HS[hs][1]}</span></div></button>`}

/* ---------- panel ---------- */
function renderList(){const homes=MODE==='homes',places=!homes&&FJ.places;
  const v=homes?sortHomes(visHomes()):places?P.filter(placeMatch):sortJobs(visJobs());
  const unit=homes?'개':places?'곳':'건';
  const tot=homes?HOMES.length:places?0:JOBS.length,gen=(homes?META.homes:META.jobs)?.generatedAt;
  $('#count').textContent=LOADED?`${v.length.toLocaleString()}${unit}${tot>v.length?` (전체 ${tot.toLocaleString()}${unit} 중)`:''} · ${navigator.onLine===false?'오프라인 · 저장된 데이터':gen?melFmt(gen)+' 수집':'멜버른 '+melNow().hm}`:'불러오는 중';
  let html=v.slice(0,SHOWN).map(homes?homeItem:places?placeItem:jobItem).join('');
  if(v.length<=SHOWN&&LOADED&&!places)html+=moreHTML();
  if(v.length>SHOWN)html+=`<div class="more"><button class="btn" id="moreBtn" type="button">더 보기 (${(v.length-SHOWN).toLocaleString()}${unit} 남음)</button></div>`;
  if(!v.length)html=!LOADED?'<div class="loading">공고와 매물을 불러오는 중…</div>':homes&&!HOMES.length?'<div class="empty">매물 데이터를 불러오지 못했습니다. <a href="https://hojubada.com/housing" target="_blank" rel="noopener">호주바다 숙소</a>에서 직접 확인하세요.</div>':`<div class="empty">조건에 맞는 ${homes?'매물':'공고'}이 없습니다.<br><button class="btn sm" id="resetF" type="button" style="margin-top:10px">필터 초기화</button></div>`;
  if(LOADED&&!homes&&!places&&!anyFilter()&&SHOWN<=60)html=picksHTML()+html;
  if(LOADED&&homes&&!LS.get('mwh.hgx',0))html=`<div class="cta"><span>처음 방 구하나요? 계약 형태·집 보는 법·서명 전 체크리스트를 정리했어요</span><a href="#guide/house">집 구하기 가이드</a><button type="button" class="ctax" aria-label="안내 닫기">✕</button></div>`+html;
  if(LOADED&&!homes&&!places&&!PROF)html=`<div class="cta"><span>이력서를 올리면 맞는 공고부터 보여드려요</span><a href="#me">이력서 올리기</a></div>`+html;
  $('#list').innerHTML=html;
  renderSum();renderSeg();renderSrcLine();renderFsel();renderActive();MAP.setMarkers(markers(v))}
function renderSum(){let t;const F_=MODE==='jobs'?FJ:FH,ns=k=>Object.values(saved).filter(s=>k.includes(s.kind)).length;
  const nf=MODE==='jobs'?JOBS.filter(j=>NEWID.has(j.id)&&jobBase(j)).length:HOMES.filter(h=>NEWID.has(h.id)&&homeBase(h)).length,fresh=nf||F_.fresh?['fresh',nf,'지난 방문 후 새 글','var(--hire)']:null;
  if(MODE==='jobs')t=[fresh||['new',JOBS.filter(j=>jobBase(j)&&ageOf(j)<=3).length,'최근 3일 새 공고','var(--hire)'],PROF?['fit',JOBS.filter(j=>jobBase(j)&&j._s&&j._s.score>=50).length,'내 조건에 맞음','var(--info)']:['me','이력서','맞춤 점수','var(--info)'],['saved',ns(['job','place']),'저장','var(--accent)']];
  else t=[fresh||['recent',HOMES.filter(h=>homeBase(h)&&ageOf(h)<=7).length,'최근 7일','var(--hire)'],['fem',HOMES.filter(h=>homeBase(h)&&!maleOnly(h)).length,'여성 가능','var(--pink)','남성만 받는 방을 숨겨요. 여성·성별 무관이라고 적힌 방과 성별이 안 적힌 방은 보여요'],['bills',HOMES.filter(h=>homeBase(h)&&h.tags.includes('bills')).length,'빌 포함','var(--ok)'],['saved',ns(['home']),'저장','var(--accent)']];
  $('#sum').innerHTML=t.map(([k,n,l,c,tip])=>`<button type="button" data-k="${k}"${k==='fem'?' class="pk"':''} aria-pressed="${k==='fem'?FH.gender==='f':!!F_[k]}"${tip?` title="${esc(tip)}"`:''}><b>${LOADED||typeof n!=='number'?typeof n==='number'?n.toLocaleString():n:'–'}</b><span><i style="color:${c}"></i>${l}</span></button>`).join('')}
function renderFsel(){const el=$('#fsel');
  if(MODE==='jobs'){if(FJ.places){el.innerHTML='';return}
    el.innerHTML=`<select id="fSort" aria-label="정렬"><option value="rec">${PROF?'내 조건 맞춤순':'워홀 추천순'}</option><option value="new">최신순</option><option value="dist">${esc(HOME.n)}에서 가까운 순</option></select><select id="fType" aria-label="고용 형태"><option value="">고용 형태 전체</option><option value="part">캐주얼·파트타임</option><option value="full">풀타임</option><option value="contract">계약·임시·인턴</option></select>`
      +ftog(FJ,'lvl','경력·전문직 빼기',JOBS.filter(isSenior).length,'처음 워홀에 맞게 기본으로 켜 둡니다. 매니저·시니어 같은 경력직, 관리·전문직, 시민권·영주권이 필요한 공고를 숨깁니다')
      +ftog(FJ,'old',`${OLD_D}일 지난 글 포함`,JOBS.filter(j=>ageOf(j)>OLD_D).length,`${OLD_D}일이 지난 공고는 마감됐을 가능성이 커서 기본으로 숨깁니다`)
      +ftog(FJ,'noloc','동네 미기재만',JOBS.filter(j=>jobBase(j)&&isCity(j)).length,'"Melbourne"으로만 올라와 동네를 모르는 공고입니다. 지도에는 핀이 없고 목록에만 나옵니다')
      +((FJ.hid||JOBS.some(j=>isHid(j.id)))?ftog(FJ,'hid','숨긴 글',JOBS.filter(j=>isHid(j.id)).length,'관심 없음으로 숨긴 공고만 봅니다. 상세에서 다시 보이게 할 수 있어요'):'');
    $('#fSort').value=SORTJ;$('#fType').value=FJ.type}
  else{const sj=JOBS.filter(j=>saved[j.id]&&j.ll);
    el.innerHTML=`<select id="fMax" aria-label="주 최대 금액"><option value="0">금액 제한 없음</option>${[...new Set([200,250,300,350,400,500,700,+FH.max||0])].filter(Boolean).sort((a,b)=>a-b).map(x=>`<option value="${x}">주 $${x} 이하</option>`).join('')}</select><select id="fGen" aria-label="성별"><option value="all">성별 전체</option><option value="f">여성 가능</option><option value="m">남성 가능</option></select><select id="fSort" aria-label="정렬"><option value="new">최신순</option><option value="price">가격 낮은 순</option><option value="dist:home">${esc(HOME.n)}에서 가까운 순</option>${sj.map(j=>`<option value="dist:${esc(j.id)}">저장한 일터 근처: ${esc(shortName(j))}</option>`).join('')}</select>`;
    el.insertAdjacentHTML('beforeend',ftog(FH,'short','단기 가능',HOMES.filter(h=>homeBase(h)&&h.tags.includes('short')).length,'글에 단기·short term이 적힌 매물만 봅니다. 도착 후 첫 1~2주 숙소를 찾을 때 좋아요')+ftog(FH,'old',`${OLD_D}일 지난 글 포함`,HOMES.filter(h=>ageOf(h)>OLD_D).length,`${OLD_D}일이 지난 매물은 이미 나갔을 가능성이 커서 기본으로 숨깁니다`));
    const nc=HOMES.filter(isCity).length;if(nc)el.insertAdjacentHTML('beforeend',ftog(FH,'noloc','동네 미기재만',nc,'동네를 모르는 매물입니다. 지도에는 핀이 없고 목록에만 나옵니다'));
    const nh=HOMES.filter(h=>isHid(h.id)).length;if(nh||FH.hid)el.insertAdjacentHTML('beforeend',ftog(FH,'hid','숨긴 글',nh,'관심 없음으로 숨긴 매물만 봅니다. 상세에서 다시 보이게 할 수 있어요'));
    $('#fMax').value=FH.max;$('#fGen').value=FH.gender;$('#fSort').value=SORTH==='dist'?'dist:'+HORIGIN:SORTH}}
const ftog=(F_,k,l,n,tip)=>`<button type="button" class="ftog" data-t="${k}" aria-pressed="${!!F_[k]}" title="${esc(tip)}">${l}<b>${LOADED?n.toLocaleString():'–'}</b></button>`;
function renderActive(){const F_=MODE==='jobs'?FJ:FH,t=[],x=sv('<path d="M6 6l12 12M18 6 6 18"/>',14);
  if(MODE==='jobs'&&FJ.role)t.push(`<button class="tag" data-x="role">직무: ${esc(roleName(FJ.role))} ${x}</button>`);
  if(F_.area)t.push(`<button class="tag" data-x="area">지역: ${esc(F_.areaN)} ${x}</button>`);
  if(F_.q)t.push(`<button class="tag" data-x="q">"${esc(F_.q)}" ${x}</button>`);
  $('#activef').innerHTML=t.join('')}
function renderChips(){let h;
  if(MODE==='jobs'){const cnt={};for(const j of JOBS)if(jobBase(j))cnt[j.cat]=(cnt[j.cat]||0)+1;
    h=`<button class="chip" data-c="" aria-pressed="${!FJ.cat&&!FJ.places}">전체</button>`+Object.keys(JC).filter(k=>cnt[k]).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${FJ.cat===k&&!FJ.places}"><i style="background:${JC[k][1]}"></i>${JC[k][0]} ${cnt[k]}</button>`).join('')+`<button class="chip" data-c="@places" aria-pressed="${FJ.places}"><i style="background:#1b1b1b"></i>구글지도 대조 가게 ${P.length}</button>`;
    $('#legend').innerHTML=FJ.places?Object.values(CATS).map(c=>`<span><i style="background:${c.c}"></i>${c.n}</span>`).join('')+'<span><i class="lh"></i>구인 중</span>':`<span>숫자 = 공고 수</span><span>가까운 동네는 합쳐 표시 · 누르면 확대 · 정확한 주소는 원문</span>${LOADED?`<span>동네 미기재 ${JOBS.filter(j=>jobBase(j)&&isCity(j)).length}건은 목록에만</span>`:''}`}
  else{const cnt={};for(const x of HOMES)cnt[x.room]=(cnt[x.room]||0)+1;
    h=`<button class="chip" data-c="" aria-pressed="${!FH.room}">전체</button>`+Object.keys(RM).filter(k=>cnt[k]).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${FH.room===k}">${RM[k]} ${cnt[k]}</button>`).join('');
    $('#legend').innerHTML='<span>$ = 수집한 매물의 주 렌트 중앙값 · 매물 수</span><span>가까운 동네는 합쳐 표시 · 누르면 확대</span>'}
  $('#chips').innerHTML=h;chipEdges(true)}
function markers(v){CL={};
  if(MODE==='jobs'&&FJ.places)return v.map(p=>({id:'p:'+p.id,lat:p.lat,lon:p.lon,ax:14,ay:37,cls:'pin',label:p.name+' — '+HS[hire(p)][1],html:`<svg width="28" height="38" viewBox="0 0 28 38"><path d="M14 37C12.6 31.5 2 24 2 14a12 12 0 0 1 24 0c0 10-10.6 17.5-12 23z" fill="${CATS[p.cat].c}" stroke="#fff" stroke-width="1.6"/><circle cx="14" cy="14" r="4.6" fill="#fff"/></svg>${hire(p)==='open'?'<span class="hb"></span>':''}<span class="lb">${esc(p.name.replace(/\s*\(.*\)$/,''))}</span>`}));
  const m=new Map();for(const x of v){const k=ckey(x);if(!k||isCity(x))continue;   /* no suburb known: list only, not a pin in the city centre */
  let c=m.get(k);if(!c){c={k,lat:x.ll[0],lon:x.ll[1],items:[],name:x.place?byId[x.place].name.replace(/\s*\(.*\)$/,''):areaName(x)};m.set(k,c)}c.items.push(x)}
  /* pins of nearby areas that would overlap on screen at this zoom are shown as one (bigger group keeps its spot) */
  const z=Math.round(MAP.z()),KEYW=c=>{const n=c.items.length;if(MODE==='homes'){const ps=c.items.map(h=>h.pw).filter(Boolean);return 22+((ps.length?'$'+median(ps):n+'개')+(n>1?' · '+n:'')).length*7.4}return Math.max(28,14+String(n).length*8.5)};
  const gs=[...m.values()].sort((a,b)=>b.items.length-a.items.length).map(g=>{const[x,y]=MAP.px(g.lat,g.lon,z),c={k:g.k,lat:g.lat,lon:g.lon,x,y,name:g.name,parts:[g],items:[...g.items]};c.w=KEYW(c);return c});KEYID={};
  for(let moved=true,pass=0;moved&&pass<6;pass++){moved=false;
    for(let i=0;i<gs.length;i++)for(let j=i+1;j<gs.length;j++){const a=gs[i],b=gs[j];
      if(Math.abs(a.x-b.x)<(a.w+b.w)/2+6&&Math.abs(a.y-b.y)<34){a.parts.push(...b.parts);a.items.push(...b.items);a.w=KEYW(a);gs.splice(j,1);j--;moved=true}}}
  const out=[];for(const c of gs){const id=(c.parts.length>1?'m:':'c:')+c.k;CL[id]=c;for(const p of c.parts)KEYID[p.k]=id;
    if(c.parts.length>1)c.name=`${c.parts[0].name} 외 ${c.parts.length-1}곳`;const n=c.items.length;let lab=String(n),col='#1b1b1b';
    if(MODE==='jobs'){const cs=new Set(c.items.map(x=>x.cat));if(cs.size===1)col=(JC[c.items[0].cat]||JC.other)[1]}
    else{const ps=c.items.map(h=>h.pw).filter(Boolean);col='#0b6e4f';lab=ps.length?'$'+median(ps)+(n>1?' · '+n:''):n+'개'}
    out.push({id,lat:c.lat,lon:c.lon,ax:0,ay:0,cls:'pin cl'+(c.parts.length>1?' mg':''),label:`${c.name} ${n}${MODE==='homes'?'개 매물':'건'}`,html:`<span class="bb" style="--c:${col}">${esc(lab)}</span><span class="lb">${esc(c.name)}</span>`})}
  return out}
let KEYID={};function markerOf(id){if(id.startsWith('p:'))return id;const x=IDX.get(id);const k=x&&ckey(x);return k?KEYID[k]||'c:'+k:null}
function onMapZoom(){if(LOADED&&!(MODE==='jobs'&&FJ.places))MAP.setMarkers(markers(MODE==='homes'?visHomes():visJobs()))}

/* ---------- brief ("볼 만한 공고"): put together only from the posting's own fields and the rule check above ---------- */
const KD=d=>{const p=String(d||'').slice(0,10).split('-');return p.length===3?`${+p[1]}/${+p[2]}`:''};
function tzTxt(iso,tz){const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,month:'numeric',day:'numeric',weekday:'short',hour:'numeric',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(iso));
  const g=t=>(f.find(x=>x.type===t)||{}).value,h=+g('hour'),W={Sun:'일',Mon:'월',Tue:'화',Wed:'수',Thu:'목',Fri:'금',Sat:'토'};
  return `${g('month')}/${g('day')}(${W[g('weekday')]||''}) ${h<6?'새벽':h<12?'오전':h<18?'오후':'밤'} ${h%12||12}:${g('minute')}`}
const daysTo=iso=>Math.ceil((Date.parse(iso)-Date.now())/864e5);
function payKo(j){const m=/^\$(\d{2,3}\.\d{2})(?:–\$(\d{2,3}\.\d{2}))? per hour/.exec(j.pay||'');return m?`시급 A$${m[1]}${m[2]?'~'+m[2]+' (경력에 따라)':''}${/casual loading/.test(j.pay)?'(캐주얼 가산 포함)':''}`:j.pay?esc(payTxt(j.pay)):''}
function briefOf(j){const s=j._s||j._d,P_=PROF||defProf(),dt=j.dates||{},say=[],warn=[];
  const good=s?s.R.filter(r=>r.ok==='ok').slice(0,2).map(r=>esc(r.t)):[];
  const tr=dt.train||[],t0=KD(tr[0]),t1=KD(tr[tr.length-1]),trn=!tr.length?'':tr.length===1?t0:`${t0}~${t1.split('/')[0]===t0.split('/')[0]?t1.split('/')[1]:t1}`;
  const when=dt.start&&dt.end?`${KD(dt.start)}~${KD(dt.end)} 근무${trn?`(교육 ${trn})`:''}`:'';
  const facts=[payKo(j),[esc(areaName(j)),when].filter(Boolean).join('에서 ')].filter(Boolean);
  if(facts.length)say.push(facts.join(', '));
  if(dt.close&&daysTo(dt.close)>=0)say.push(`<b>${tzTxt(dt.close,'Asia/Seoul')} 한국시간 마감</b> (멜버른 ${tzTxt(dt.close,'Australia/Melbourne')} · D-${daysTo(dt.close)})`);
  const fr=P_.from||'';if(fr&&dt.start&&Date.parse(dt.start)-Date.parse(fr)>21*864e5)warn.push(`${KD(dt.start)} 시작이라 ${KD(fr)}부터 바로 하는 일은 아니에요`);
  if(dt.start&&dt.end){const w=Math.round((Date.parse(dt.end)-Date.parse(dt.start))/(7*864e5));if(w<=10)warn.push(`${Math.max(1,w)}주 정도의 단기 일자리예요`)}
  if(j.roster||/casual|캐주얼/i.test(j.type||''))warn.push(`캐주얼이라 근무일 수가 정해진 자리는 아니에요${P_.days?` (원하는 주 ${P_.days}일 보장 아님)`:''}`);
  if(j.stay)warn.push('기간 내내 멜버른에 있어야 지원할 수 있어요 (공고 조건)');
  const no=s?s.R.find(r=>r.ok==='no'):null;if(no)warn.push(esc(no.t));
  return{good,say,warn}}
function briefHTML(j,short){const b=briefOf(j);if(!b.say.length&&!b.good.length)return '';
  const links=[j.pd?`<a href="${U(j.pd)}" target="_blank" rel="noopener">공식 직무 안내(PDF)</a>`:'',j.apply?`<a href="${U(j.apply)}" target="_blank" rel="noopener">지원 양식</a>`:''].filter(Boolean).join(' · ');
  return `${b.good.length?`<p>잘 맞는 점: ${b.good.join(', ')}</p>`:''}${b.say.length?`<p>${b.say.join('. ')}.</p>`:''}${b.warn.length?`<p class="bw">${b.warn.slice(0,short?2:4).join(' · ')}</p>`:''}${!short&&links?`<p>${links}</p>`:''}`}
function briefSec(j){const h=briefHTML(j,false);return h?`<section class="sec brief"><h3>${I.check} 한눈에</h3>${h}<p class="bsrc">공고의 날짜·시급·조건과 내 조건만으로 만든 요약이에요. 지원 전 원문을 꼭 확인하세요.${j.payNote?` 시급 기준: ${esc(j.payNote)} (직무 안내 PDF)`:''}</p></section>`:''}
/* the list's top card: postings with an application deadline still open, then fresh, well-matched ones */
function picks(){const now=Date.now(),sc=j=>(j._s||j._d)?.score??0;
  const dl=JOBS.filter(j=>jobBase(j)&&!isHid(j.id)&&j.dates&&j.dates.close&&Date.parse(j.dates.close)>now&&sc(j)>=35).sort((a,b)=>sc(b)-sc(a)||Date.parse(a.dates.close)-Date.parse(b.dates.close));
  const fresh=JOBS.filter(j=>jobBase(j)&&!isHid(j.id)&&!(j.dates&&j.dates.close)&&ageOf(j)<=2&&sc(j)>=75).sort((a,b)=>sc(b)-sc(a));
  return[...dl,...fresh].slice(0,2)}
function picksHTML(){const ps=picks();if(!ps.length)return '';
  return `<section class="picks" aria-label="볼 만한 공고"><div class="pk-h"><b>볼 만한 공고</b><span>${PROF?'내 조건':'워홀 기본 조건'}과 공고 날짜로 골랐어요</span></div><div class="pk-row">${ps.map(j=>`<button type="button" class="item pick" data-id="${esc(j.id)}"><div class="ttl"><b>${esc(j.title)}</b> · ${esc(j.org||SRCN[j.src]||'')}</div>${briefHTML(j,true)}<span class="pk-more">자세히 보기 ›</span></button>`).join('')}</div></section>`}

/* ---------- detail ---------- */
function srcNote(x,home){const m=home?META.homes:META.jobs,s=m&&m.sources&&m.sources[x.src];if(!m)return '';
  return `<p class="dsrc">출처 ${esc(SRCN[x.src]||x.src)} · ${melFmt(s&&s.checkedAt||m.generatedAt)} 자동 수집${s&&s.ok===false?' · <span class="stale">마지막 수집 실패, 이전 자료</span>':''} · 지원·계약 전 원문 확인</p>`}
const evq=(lab,q)=>q?`<q>${lab}: ${esc(q)}</q>`:'';
function scoreHTML(s){return `<section class="sec"><h3>${I.user} 내 조건과 비교</h3><div class="score"><b>${s.score}</b><div class="meter"><i style="width:${s.score}%"></i></div><span class="badge ${s.b}">${s.label}</span></div>
  <ul class="rs">${s.R.map(r=>`<li class="${r.ok}"><i>${r.ok==='ok'?'✓':r.ok==='no'?'✕':'!'}</i><span>${esc(r.t)}${evq('공고',r.q)}${evq('내 이력서',r.qq)}</span></li>`).join('')||'<li class="mid"><i>·</i><span>공고에서 비교할 조건을 찾지 못했습니다.</span></li>'}</ul>
  <p style="font-size:12px;color:var(--text-3)">공고 문구와 내 조건을 규칙으로 비교한 참고 점수입니다. <a href="#me">내 조건 고치기</a></p></section>`}
function segHTML(id,list){const s=saved[id],canHide=!id.startsWith('p:');return `<section class="sec"><h3>${I.check} 내 진행 상태</h3><div class="seg" id="dSeg">${list.map(x=>`<button type="button" data-s="${x}" aria-pressed="${s?.s===x}">${x}</button>`).join('')}</div>
  ${s?noteHTML(id,s):'<p style="font-size:12px;margin-top:8px">상태를 고르면 메모와 면접·인스펙션 일정을 적을 수 있어요.</p>'}
  <p style="font-size:12px">${SESS?'로그인한 기기끼리 맞춰져요.':'이 기기에 저장돼요.'}${s&&s.t?` 마지막 변경 ${esc(s.t.replace(/\.$/,''))}.`:''} <a href="#me/track">지원 현황 모아 보기</a>${canHide?` · <button type="button" class="linkbtn" id="dHide">${isHid(id)?'다시 목록에 보이기':'관심 없음 (목록에서 숨기기)'}</button>`:''}</p></section>`}
function jobDetail(j){const c=JC[j.cat]||JC.other,s=j._s,sv_=saved[j.id],p=j.place&&byId[j.place],d=distOf(j);
  const evs=j.tags.filter(t=>TAGL[t]&&j.ev[t]).map(t=>`<li><span class="badge ${t==='senior'||t==='visa'?'o':'n'}">${TAGL[t]}</span><q>${esc(j.ev[t])}</q></li>`).join('');
  const warns=j.flags.filter(f=>FLAGL[f]).map(f=>{const L=FLAGL[f];return `<div class="${f==='trial'?'info':'warn'}"><b>${L[0]}</b>${esc(L[2])}${L[3]?` <a href="${L[3]}" target="_blank" rel="noopener">근거</a>`:''}${evq('공고',j.ev['!'+f])}</div>`}).join('');
  const geo=!j.ll?'위치 정보 없음':j.ll[2]==='place'?'구글지도로 대조한 가게 위치':j.ll[2]==='city'?'멜버른 (동네 미기재 · 지도에는 표시하지 않음)':'동네 중심 좌표 (정확한 주소는 원문)';
  return `<div class="dtop"><button class="iconbtn" id="dBack" aria-label="목록으로">${I.back}</button><span class="crumb">${c[0]} · ${esc(SRCN[j.src]||'')}</span><button class="iconbtn" id="dClose" aria-label="상세 닫기">${I.x}</button></div>
  <div class="dhead"><h2>${esc(j.title)}</h2><div class="gc">${esc(j.org||'업체명 미기재')} · ${esc(areaName(j))}</div>
    <div class="tags">${j.type?`<span class="badge n">${esc(j.type)}</span>`:''}${j.level?`<span class="badge n">${esc(j.level)}</span>`:''}<span class="badge s">${agoTxt(ageOf(j))} 게시</span>${j.lang==='en'?'<span class="badge s">영어 공고</span>':''}</div>${srcNote(j)}${j.src==='adzuna'?`<p class="adzp">${ADZL}<span>Adzuna에서 가져온 공고예요. 지원 버튼은 Adzuna를 거쳐 원문으로 가요.</span></p>`:''}</div>
  ${briefSec(j)}${photosHTML(j)}<div class="acts">
    <a class="act pri" href="${U(j.url)}" target="_blank" rel="noopener"><i>${I.ext.replace(/"14"/g,'"18"')}</i>원문·지원</a>
    <button class="act" id="dSave" aria-pressed="${!!sv_}"><i>${I.save}</i>${sv_?'저장됨':'저장'}</button>
    ${j.ll?`<a class="act" href="${dirTo(j)}" target="_blank" rel="noopener"><i>${I.dir}</i>경로</a>`:`<span class="act dis"><i>${I.dir}</i>경로</span>`}
    <button class="act" id="dTpl"><i>${I.mail.replace(/"20"/g,'"18"')}</i>지원 문구</button>
    <button class="act" id="dShare"><i>${I.share}</i>공유</button></div>
  ${s?scoreHTML(s):`<div class="cta"><span>이력서나 조건을 넣으면 이 공고와 맞는지 비교해 드려요</span><a href="#me">입력하기</a></div>`}
  <section class="sec"><h3>${I.brief} 공고 내용</h3>
    <dl class="kv" style="grid-template-columns:52px 1fr;margin-top:8px"><dt>급여</dt><dd>${esc(j.pay||'공고에 없음')}${j.flags.includes('below_min')?'':j.pay&&/26\.44/.test(j.pay)?' <span style="color:var(--text-3)">(파트·풀타임 최저시급)</span>':''}</dd><dt>형태</dt><dd>${esc(j.type||'공고에 없음')}</dd><dt>위치</dt><dd>${esc(areaName(j))}${d!=null?` · ${esc(HOME.n)}에서 직선 ${kmTxt(d)}`:''}<br><span style="color:var(--text-3);font-size:12px">${geo}</span></dd></dl>
    ${j.excerpt?`<div class="ex">${esc(j.excerpt)}</div>`:''}
    ${warns}
    ${evs?`<h3 style="margin-top:16px">공고에서 찾은 조건과 근거 문장</h3><ul class="evl">${evs}</ul>`:''}
  </section>
  ${p?`<section class="sec"><h3>${I.pin} 구글지도로 대조한 가게</h3><div class="mini-place"><div><b>${esc(p.name)}</b><span>${p.g?`★ ${p.g[0]} (${p.g[1].toLocaleString('en-US')}) · `:''}${esc(p.addr)}</span></div><button class="btn sm" type="button" data-open="p:${p.id}">가게 정보</button></div></section>`:''}
  ${segHTML(j.id,JSTAT)}
  <div class="foot">출처 <a href="${U(j.url)}" target="_blank" rel="noopener">${esc(SRCN[j.src]||'')} 원문</a> · 게시 ${j.posted?esc(j.posted.slice(0,10)):'—'}${j.until?` · 게시 기간 ~${esc(j.until.slice(0,10))}`:''}${j.reposts?` · 같은 글을 ${j.reposts}번 더 올려 가장 최근 글만 보여 줍니다`:''} · 수집 ${META.jobs?melFmt(META.jobs.generatedAt):'2026.12.9'} · 연락처는 원문에서 확인하세요</div>`}
function homeDetail(h){const sv_=saved[h.id],k=ckey(h),mA=k&&MED[k],mR=k&&MED[k+'|'+h.room];
  const evs=[['room',RM[h.room]],...h.tags.map(t=>[t,HTAGL[t]])].filter(x=>x[1]&&h.ev[x[0]]).map(([t,l])=>`<li><span class="badge ${tagCls(t)}">${l}</span><q>${esc(h.ev[t])}</q></li>`).join('');
  const warns=h.flags.filter(f=>HFLAGL[f]).map(f=>{const L=HFLAGL[f];return `<div class="warn"><b>${L[0]}</b>${esc(L[1])}${L[2]?` <a href="${L[2]}" target="_blank" rel="noopener">근거</a>`:''}${f==='price_low'&&RMED[rkey(h)]?`<q>이 매물 $${h.pw}/주 · ${BANDN[bandOf(h)]} ${RM[h.room]} 중간값 $${RMED[rkey(h)].m}/주 (${RMED[rkey(h)].n}건)</q>`:evq('글',h.ev['!'+f])}</div>`}).join('');
  const tm=h.terms||{},bw=/^(\d+)주$/.exec(tm.bond||''),trows=['bond','pay','notice','min'].map(k=>`<li><span class="badge ${tm[k]?'n':'s'}">${HTERM[k]}</span><span>${tm[k]?`<b>${esc(tm[k])}</b>${k==='bond'&&bw&&h.pw?` (약 $${(+bw[1]*h.pw).toLocaleString()})`:''}${h.ev['t:'+k]?` <q>${esc(h.ev['t:'+k])}</q>`:''}`:'글에서 못 찾음 · 문의할 때 물어보세요'}</span></li>`).join('');
  const cmp=(m,lab)=>m&&m.n>=3&&h.pw?`<li><span class="badge n">${lab}</span><span>중앙값 <b>$${m.m}</b>/주 (${m.n}건) · 이 매물 ${h.pw>=m.m?'+':''}${Math.round((h.pw-m.m)/m.m*100)}%</span></li>`:'';
  const near=JOBS.filter(j=>saved[j.id]&&j.ll&&h.ll).map(j=>`<li><span class="badge n">${esc(shortName(j))}</span><span>직선 ${kmTxt(hav({lat:j.ll[0],lon:j.ll[1]},{lat:h.ll[0],lon:h.ll[1]}))} · <a href="${dirTo(j,{lat:h.ll[0],lon:h.ll[1]})}" target="_blank" rel="noopener">대중교통 경로</a></span></li>`).join('');
  return `<div class="dtop"><button class="iconbtn" id="dBack" aria-label="목록으로">${I.back}</button><span class="crumb">${RM[h.room]||'기타'} · ${esc(SRCN[h.src]||h.src)}</span><button class="iconbtn" id="dClose" aria-label="상세 닫기">${I.x}</button></div>
  <div class="dhead">${priceHTML(h,1)}<div class="gc">원문 금액 칸: ${esc(h.price||'없음')}</div><h2 style="font-size:18px;margin-top:8px">${esc(h.title)}</h2><div class="gc">${esc(areaName(h))}${h.area&&h.areaKo?` (${esc(h.area)})`:''}${h.avail?` · 입주 ${esc(h.avail)}`:''} · ${h.cur?hAgo(h):agoTxt(ageOf(h))+' 게시'}</div>${srcNote(h,1)}</div>
  ${photosHTML(h)}<div class="acts">
    <a class="act pri" href="${U(h.url)}" target="_blank" rel="noopener"><i>${I.ext.replace(/"14"/g,'"18"')}</i>원문·연락</a>
    <button class="act" id="dSave" aria-pressed="${!!sv_}"><i>${I.save}</i>${sv_?'저장됨':'저장'}</button>
    ${h.ll?`<a class="act" href="https://www.google.com/maps/dir/?api=1&origin=${h.ll[0]},${h.ll[1]}&destination=${CITY.lat},${CITY.lon}&travelmode=transit" target="_blank" rel="noopener"><i>${I.dir}</i>시티까지</a>`:`<span class="act dis"><i>${I.dir}</i>시티까지</span>`}
    <button class="act" id="dTpl"><i>${I.mail.replace(/"20"/g,'"18"')}</i>문의 문구</button>
    <button class="act" id="dShare"><i>${I.share}</i>공유</button></div>
  <section class="sec"><h3>${I.check} 조건과 근거 문장</h3>${evs?`<ul class="evl">${evs}</ul>`:'<p>글에서 조건 키워드를 찾지 못했습니다. 원문을 확인하세요.</p>'}${h.excerpt?`<div class="ex">${esc(h.excerpt)}</div>`:''}${warns}</section>
  ${factsHTML(h)}<section class="sec"><h3>${I.cal} 입주 조건</h3><ul class="evl">${trows}</ul><p style="font-size:12px">글에서 자동으로 찾은 조건이에요. 계약 전에 문자나 계약서로 다시 받아 두세요.</p></section>
  ${cmp(mA,'같은 동네')||cmp(mR,'같은 방 종류')?`<section class="sec"><h3>${I.g} 이 동네 시세</h3><ul class="evl">${cmp(mR,RM[h.room]||'같은 방')}${cmp(mA,'동네 전체')}</ul><p style="font-size:12px">수집한 매물 ${HOMES.length.toLocaleString()}개(호주바다·Flatmate Finders) 중 같은 동네 글 기준. 금액 칸만 읽은 자동 계산이라 참고용입니다.</p></section>`:''}
  ${near?`<section class="sec"><h3>${I.brief} 저장한 일터까지</h3><ul class="evl">${near}</ul></section>`:''}
  <section class="sec"><h3>${I.user} 계약 전에 확인</h3><ul class="rs">
    <li class="mid"><i>!</i><span>직접 계약·서블렛·루밍하우스·하숙 중 어떤 계약인지 먼저 물어보세요. 형태에 따라 권리가 달라요. <a href="#guide/types">계약 형태</a></span></li>
    <li class="ok"><i>✓</i><span>본드는 대부분 1개월치 렌트까지, RTBA 등록 영수증을 받습니다.</span></li>
    <li class="ok"><i>✓</i><span>주 단위 렌트라면 선불은 14일 치까지입니다.</span></li>
    <li class="ok"><i>✓</i><span>입주하면 컨디션 리포트를 5영업일 안에 돌려줍니다.</span></li>
    <li class="mid"><i>!</i><span>집을 보기 전에는 돈을 보내지 마세요. <a href="#guide/inspect">집 보러 가기</a> · <a href="#guide/rent">서명 전 체크리스트</a> · <a href="#guide/home">집 구하기 순서</a></span></li>${sv_?'':'<li class="ok"><i>✓</i><span>저장하면 아래 진행 상태에서 인스펙션 체크리스트를 쓸 수 있어요.</span></li>'}</ul></section>
  ${segHTML(h.id,HSTAT)}
  ${homeSrc(h)}`}
function placeDetail(p){const js=jobsAt(p.id),hs=hire(p),st=openState(p),d=hav(HOME,p);
  return `<div class="dtop"><button class="iconbtn" id="dBack" aria-label="목록으로">${I.back}</button><span class="crumb">${esc(CATS[p.cat].n)} · 구글지도 대조</span><button class="iconbtn" id="dClose" aria-label="상세 닫기">${I.x}</button></div>
  <div class="dhead"><h2>${esc(p.name)}</h2>${rating(p)}<div class="gc">${esc(p.gcat||'')}${p.gcat?' · ':''}${esc(p.sub)}</div>${st?`<div class="op">${st.txt} <span style="color:var(--text-3)">(멜버른 ${melNow().hm})</span></div>`:''}</div>
  <div class="acts">
    <a class="act pri" href="${dirTo({place:p.id})}" target="_blank" rel="noopener"><i>${I.dir}</i>길찾기</a>
    <button class="act" id="dSave" aria-pressed="${!!saved['p:'+p.id]}"><i>${I.save}</i>${saved['p:'+p.id]?'저장됨':'저장'}</button>
    ${p.tel?`<a class="act" href="tel:${p.tel.replace(/[^+\d]/g,'')}"><i>${I.phone}</i>전화</a>`:`<span class="act dis"><i>${I.phone}</i>전화</span>`}
    ${p.web?`<a class="act" href="${U(p.web)}" target="_blank" rel="noopener"><i>${I.web}</i>웹사이트</a>`:`<span class="act dis"><i>${I.web}</i>웹사이트</span>`}
    <button class="act" id="dShare"><i>${I.share}</i>공유</button></div>
  <section class="sec"><h3>${I.brief} 채용 <span class="badge ${HS[hs][0]}">${HS[hs][1]}</span></h3>
    ${js.map(j=>`<button class="jlink" type="button" data-open="${esc(j.id)}"><b>${esc(j.title)}</b><span>${esc(j.pay||'')}${j.pay?' · ':''}${agoTxt(ageOf(j))} 게시 · ${esc(SRCN[j.src]||'')}</span></button>`).join('')}
    ${p.portal?`<div class="portal"><b>${esc(p.portal.now)}</b><p>${esc(p.portal.next)} · 12/9 확인</p><a class="btn sm pri" href="${p.portal.u}" target="_blank" rel="noopener">공식 채용 포털 ${I.ext}</a>${p.dn?` <a class="btn sm" href="${DN}" target="_blank" rel="noopener">Delaware North ${I.ext}</a>`:''}</div>`:''}
    ${!js.length&&!p.portal?`<p>지금 수집된 공개 공고가 없습니다. ${p.mail?'아래 공식 이메일로 이력서를 보내거나':'전화로 묻거나'} 바쁘지 않은 시간에 이력서를 들고 방문하세요.</p>`:''}
    ${MEMO[p.id]?`<p>${esc(MEMO[p.id])}</p>`:''}
  </section>
  <div class="rows">
    <div class="row">${I.pin}<div class="rv">${esc(p.addr)}<button class="mini" id="dCopy">복사</button><span class="sub">${esc(HOME.n)}에서 직선 ${kmTxt(d)} · <a href="${dirTo({place:p.id})}" target="_blank" rel="noopener" style="color:var(--info-text)">대중교통 경로</a></span></div></div>
    <div class="row">${I.clock}<div class="rv">${st?st.txt:esc(p.hn||'')}${p.h?weekHTML(p):''}<span class="sub">구글지도 영업시간 · 12/9 확인</span></div></div>
    ${p.tel?`<div class="row">${I.phone.replace('width="18" height="18"','width="20" height="20"')}<div class="rv"><a href="tel:${p.tel.replace(/[^+\d]/g,'')}">${esc(p.tel)}</a><span class="sub">가게 대표 번호</span></div></div>`:''}
    ${p.web?`<div class="row">${I.web.replace('width="18" height="18"','width="20" height="20"')}<div class="rv"><a href="${U(p.web)}" target="_blank" rel="noopener">${esc(p.web.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))}</a></div></div>`:''}
    ${p.mail?`<div class="row">${I.mail}<div class="rv"><a href="mailto:${esc(p.mail)}">${esc(p.mail)}</a><span class="sub">공식 가이드·웹사이트에 공개된 이메일</span></div></div>`:''}
    <div class="row">${I.g}<div class="rv"><a href="${gUrl(p)}" target="_blank" rel="noopener">구글지도에서 사진·리뷰 보기</a></div></div>
  </div>
  ${segHTML('p:'+p.id,JSTAT)}
  <div class="foot">확인 2026.12.9 · ${esc(p.chk)}</div>`}
function findItem(id){if(id.startsWith('p:')){const p=byId[id.slice(2)];return p?{kind:'place',x:p}:null}const x=IDX.get(id);return x?{kind:x.kind,x}:null}
function openItem(id,opt={}){const f=findItem(id);if(!f){if(LOADED)toast('이 공고나 매물은 지금 목록에 없습니다');return}
  const want=f.kind==='home'?'homes':'jobs';
  if(MODE!==want)setMode(want,true);
  if(f.kind==='place'&&!FJ.places){FJ.places=true;FJ.cat=null;renderChips();renderList()}
  else if(f.kind==='job'&&FJ.places){FJ.places=false;renderChips();renderList()}
  const wasD=DETAIL;if(!DETAIL)LIST_Y=LSC().scrollTop;
  closeLB();SEL=id;DETAIL=true;const x=f.x,d=$('#detail');
  d.innerHTML=f.kind==='place'?placeDetail(x):f.kind==='home'?homeDetail(x):jobDetail(x);d.hidden=false;$('#list').hidden=true;$('.phead').hidden=true;if(!opt.keep){d.scrollTop=0;if(MOBILE())$('#panel').scrollTop=0}
  bindDetail(id,f);
  MAP.select(markerOf(id));
  const ll=f.kind==='place'?[x.lat,x.lon]:x.ll;
  if(!opt.keep){if(MOBILE())SHEET.set(opt.map?'half':'full');if(ll&&!opt.nofly)MAP.flyTo(ll[0],ll[1],Math.max(MAP.z(),f.kind==='place'?16:14))}
  const h='#'+MODE+'/'+id;if(location.hash!==h){if(wasD)history.replaceState(history.state,'',h);else history.pushState({d:1},'',h)}
  $$('.item').forEach(e=>e.classList.toggle('on',e.dataset.id===id))}
function bindDetail(id,f){const x=f.x,kind=f.kind;
  $('#dBack').onclick=()=>backOrClose();$('#dClose').onclick=()=>backOrClose(true);
  const snap=()=>kind==='place'?{title:x.name,sub:x.addr,kind,link:'#jobs/'+id}:kind==='job'?{title:x.title,sub:[x.org,areaName(x)].filter(Boolean).join(' · '),kind,url:x.url,link:'#jobs/'+id}:{title:x.title,sub:[x.pw?'$'+x.pw+'/주':'',areaName(x)].filter(Boolean).join(' · '),kind,url:x.url,link:'#homes/'+id};
  const setS=s=>{if(!s)delete saved[id];else saved[id]={...snap(),s,t:new Date().toLocaleDateString('ko-KR')};putSaved();openItem(id,{keep:1,nofly:1});renderSum()};
  const hb=$('#dHide');if(hb)hb.onclick=()=>{const on=!isHid(id);putHide(id,on);const F_=MODE==='jobs'?FJ:FH;if(F_.hid&&!(MODE==='jobs'?JOBS:HOMES).some(x=>isHid(x.id)))F_.hid=false;if(on){closeDetail(true);toast('숨겼어요 — 목록의 \'숨긴 글\'에서 다시 볼 수 있어요')}else{openItem(id,{keep:1,nofly:1});toast('다시 목록에 보여요')}SHOWN=60;renderChips();renderList()};
  $('#dSave').onclick=()=>{setS(saved[id]?null:'관심');toast(saved[id]?'저장했습니다 — 내 이력서 탭에서 모아 볼 수 있어요':'저장을 해제했습니다')};
  $('#dSeg').onclick=e=>{const b=e.target.closest('button');if(b)setS(saved[id]?.s===b.dataset.s?null:b.dataset.s)};
  $('#dShare').onclick=async()=>{const url=location.href.split('#')[0]+'#'+(kind==='home'?'homes':'jobs')+'/'+id;try{if(navigator.share){await navigator.share({title:x.title||x.name,url});return}}catch(e){return}copy(url,'링크를 복사했습니다')};
  const t=$('#dTpl');if(t)t.onclick=()=>copy(fillTpl(kind==='home'?(x.lang==='en'?'homeEn':'home'):x.lang==='en'?'emailEn':'smsKo',x),'문구를 복사했습니다 — [ ] 부분을 채워 쓰세요');
  const c=$('#dCopy');if(c)c.onclick=()=>copy(x.addr,'주소를 복사했습니다');
  if(kind!=='place')bindPhotos(x);
  $('#detail').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openItem(b.dataset.open))}
let BACK_CLEAR=false;
// the detail's back and close buttons: a detail opened from the list has its own history entry, so they go back to the list
// (the phone's back gesture does the same; route() then runs closeDetail)
function backOrClose(clear){if(history.state&&history.state.d&&/^#(jobs|homes)\//.test(location.hash)){BACK_CLEAR=!!clear;history.back()}else closeDetail(clear)}
function closeDetail(clearSel){
  clearSel=clearSel||BACK_CLEAR;BACK_CLEAR=false;closeLB();DETAIL=false;$('#detail').hidden=true;$('#list').hidden=false;$('.phead').hidden=false;
  if(clearSel){SEL=null;MAP.select(null)}
  const h='#'+MODE;if(location.hash!==h&&/^#(jobs|homes)/.test(location.hash))history.replaceState(null,'',h);
  renderList();LSC().scrollTop=LIST_Y;if(SEL){const e=[...$$('.item')].find(e=>e.dataset.id===SEL);e&&e.scrollIntoView({block:'nearest'})}}
function setMode(m,quiet){MODE=m;LS.set('mwh.mode',m);SHOWN=60;
  if(DETAIL&&!quiet){DETAIL=false;SEL=null;$('#detail').hidden=true;$('#list').hidden=false;$('.phead').hidden=false;MAP.select(null)}
  applyMode();renderChips();renderList();if(!quiet)LSC().scrollTop=0;if(!quiet&&LOADED)MAP.fit(corePts())}
function applyMode(){const F_=MODE==='jobs'?FJ:FH;$('#q').value=F_.q;$('#qx').hidden=!F_.q;
  $('#q').placeholder=MODE==='jobs'?'직무·업체·동네 검색 (예: 카페, 바리스타)':'동네·조건 검색 (예: 시티, 마스터룸)';
  $$('.mode a').forEach(a=>a.setAttribute('aria-selected',String(a.dataset.m===MODE)));
  $$('[data-v="map"]').forEach(a=>a.setAttribute('href','#'+MODE));
  $('#panel').setAttribute('aria-label',MODE==='jobs'?'공고 목록':'매물 목록')}

/* ---------- templates ---------- */
const TPL={
 emailEn:['영어 이메일 지원','Employment Hero·Crown 같은 영어 공고에',`Subject: Application for [Job title] – [Your name]

Hi [Manager's name / Hiring team],

I'm applying for the [Job title] position I saw on [where you saw it]. I'm in Melbourne on a Working Holiday visa (subclass 417) and available [days / hours] from [start date].

I have [X years] of experience in [customer service / hospitality / ...], including [one specific achievement]. [I hold a Victorian RSA.] I'm comfortable working weekends and in a fast-paced team.

My resume is attached. I'd be happy to come in for a chat or a trial at a time that suits you.

Thank you,
[Your name]
[Phone] · [Email]`],
 smsKo:['한인 공고 문자·이메일','호주바다 공고에 연락할 때',`안녕하세요, 호주바다에 올리신 [공고 제목] 보고 연락드립니다.
[이름]이고 워킹홀리데이 비자로 [도착일 / 현재] 멜버른에 있습니다.
[관련 경험 한 줄 — 예: 한국에서 카페 홀 1년]
근무 가능: [요일·시간] · RSA [있음/없음]
이력서는 [이메일로 보내드렸습니다 / 보내드릴까요?]
면접이나 트라이얼 가능한 시간 알려주시면 맞추겠습니다. 감사합니다!`],
 walkin:['워크인 (이력서 직접 전달)','점심·저녁 피크 시간을 피해 방문할 때',`Hi! Are you looking for any staff at the moment?
I'm [name]. I'm on a working holiday visa and I'm looking for [all-rounder / floor / kitchen hand] work.
Could I leave my resume with you? Is the manager around, or when would be a good time to come back?
Thanks so much — have a good day!`],
 follow:['면접·트라이얼 후 감사 메시지','다음 날까지 보내기',`Hi [name],
Thanks for having me in for the [interview / trial] yesterday. I enjoyed meeting the team and I'm keen to join.
Let me know if you need anything else from me (TFN, bank or super details, RSA).
Best,
[Your name]`],
 home:['집 문의 문자','호주바다·쉐어 매물에 연락할 때',`안녕하세요, 호주바다에 올리신 [지역] [방 종류] 글 보고 연락드립니다.
[이름]이고 [인원·성별], 워킹홀리데이 비자로 [일·학교]를 다닙니다.
입주 희망일: [날짜] · 거주 예정: [기간]
확인하고 싶은 것: 주 렌트에 빌 포함 여부, 본드 금액과 RTBA 등록 여부, 최소 거주 기간, 퇴실 노티스 기간
인스펙션 가능한 시간 알려주시면 방문하겠습니다. 감사합니다!`],
 homeEn:['집 문의 메시지 (영어)','Flatmates·페이스북 영어 매물에',`Hi [name],

I'm interested in the room in [suburb] listed at $[rent]/week. I'm from Korea on a working holiday visa, working as [job], tidy and quiet, and I'd like to stay at least [N] months from [date].

Could I come for an inspection (or a video call) on [day/time]? Could you also let me know:
- Are bills included?
- How much is the bond, and will it be lodged with the RTBA?
- How many people live there, and how many bathrooms are there?
- What is the notice period to move out?

Thank you,
[Your name]
[Phone]`],
 homeQ:['집 볼 때 물어볼 것','인스펙션 가서 또는 문자로',`- 렌트에 빌(전기·가스·인터넷·물)이 포함인가요? 아니면 어떻게 나누나요?
- 본드는 얼마이고 RTBA에 등록해 주시나요? (등록되면 RTBA 영수증이 와요)
- 렌트는 몇 주마다 내나요? 계좌 이체로 내도 되나요?
- 최소 거주 기간과 나갈 때 노티스 기간은요?
- 몇 명이 살고, 화장실은 몇 개인가요?
- 조건을 계약서나 문자로 받을 수 있나요?
- 손님·세탁·주방 사용 규칙이 있나요?
- 방문 잠금장치와 개인 열쇠가 있나요?`]};
function fillTpl(k,x){let t=TPL[k][2];if(!x)return t;
  return t.replace(/\[Job title\]/g,x.title||'[Job title]').replace(/\[where you saw it\]/g,SRCN[x.src]||'[where you saw it]').replace(/\[공고 제목\]/g,x.title?`"${x.title}"`:'[공고 제목]').replace(/\[지역\]/g,x.areaKo||x.area||'[지역]').replace(/\[방 종류\]/g,RM[x.room]||'[방 종류]')}

/* ---------- source line, 한인/현지 toggle, chip bar ---------- */
const isKo=j=>j.lang==='ko';
function renderSeg(){const el=$('#kseg');el.setAttribute('aria-label',MODE==='homes'?'매물 출처':'공고 종류');if(MODE==='homes'){el.hidden=false;const B=HOMES.filter(homeBase),n={all:B.length,ko:B.filter(isKoH).length,en:B.filter(h=>!isKoH(h)).length};
  el.innerHTML=[['all','전체'],['ko','한인 글'],['en','현지 글']].map(([k,l])=>`<button type="button" role="radio" data-s="${k}" aria-checked="${FH.src===k}">${l}<b>${LOADED?n[k].toLocaleString():'–'}</b></button>`).join('')+`<span class="kinfo" title="한인 글: 호주바다 숙소 게시판에 한국어로 올라온 방 · 현지 글: Flatmate Finders에 영어로 올라온 쉐어 방">${I.info||'?'}</span>`;return}
  if(MODE!=='jobs'||FJ.places){el.hidden=true;return}el.hidden=false;
  const B=JOBS.filter(jobBase),n={all:B.length,ko:B.filter(isKo).length,en:B.filter(j=>!isKo(j)).length};
  el.innerHTML=[['all','전체'],['ko','한인 잡'],['en','현지 잡']].map(([k,l])=>`<button type="button" role="radio" data-s="${k}" aria-checked="${FJ.src===k}">${l}<b>${LOADED?n[k].toLocaleString():'–'}</b></button>`).join('')+`<span class="kinfo" title="한인 잡: 호주바다(멜번 한인 커뮤니티)에 한국어로 올라온 공고 · 현지 잡: Employment Hero·Crown·Arts Centre·NGV·코미디 페스티벌 채용의 영어 공고">${I.info||'?'}</span>`}
function srcAge(m,k){const s=m&&m.sources&&m.sources[k];return s&&s.checkedAt?melFmt(s.checkedAt):''}
function renderSrcLine(){const el=$('#srcline');if(!LOADED){el.innerHTML='';return}
  if(MODE==='homes'){const sm=(META.homes&&META.homes.sources)||{},s=sm.hojubada,f=sm.ffinders;
    const hb=s&&s.paused?`<a href="https://hojubada.com/housing" target="_blank" rel="noopener">호주바다 숙소 게시판</a> (${s.lastAt?melFmt(s.lastAt).split(' ')[0]+' 이후 ':''}새 글 수집 멈춤)`:`<a href="https://hojubada.com/housing" target="_blank" rel="noopener">호주바다 숙소 게시판</a> 최근 45일 글`;
    const ff=f?` · <a href="https://www.flatmatefinders.com.au/rooms/melbourne" target="_blank" rel="noopener">Flatmate Finders</a> 목록 앞쪽${f.ok?'':' (어제 받은 것)'}`:'';
    const t=srcAge(META.homes,'ffinders')||srcAge(META.homes,'hojubada');
    el.innerHTML=`출처 ${hb}${ff} · 매일 자동 수집${t?` · ${t} 확인`:''} · <a href="#sources">자세히</a>`;return}
  const sm=(META.jobs&&META.jobs.sources)||{},ks=Object.keys(sm).filter(k=>!sm[k].off);
  el.innerHTML=`출처 ${ks.map(k=>`<span>${esc(SRCN[k]||k)}</span>${sm[k].paused?` <small title="${esc(sm[k].error||'')}">(${sm[k].lastAt?melFmt(sm[k].lastAt).split(' ')[0]+'까지 · ':''}수집 멈춤)</small>`:''}`).join(' · ')||'—'} · 매일 자동 수집 · <a href="#sources">자세히</a>`}
/* Flatmate Finders fields as the listing gives them (English, not translated); labels only are Korean */
function factsHTML(h){const f=Array.isArray(h.facts)?h.facts.filter(r=>Array.isArray(r)&&r[1]):[];if(!f.length)return '';
  return `<section class="sec"><h3>${I.check} 원문 항목</h3><dl class="kv">${f.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p style="font-size:12px">${esc(SRCN[h.src]||'원문')} 글의 항목을 영어 그대로 옮겼어요.</p></section>`}
const HSRC={hojubada:['https://hojubada.com/housing','호주바다 숙소','멜번 한인 커뮤니티'],ffinders:['https://www.flatmatefinders.com.au/rooms/melbourne','Flatmate Finders 멜버른 방','호주 쉐어 방 사이트 · 영어']};
function homeSrc(h){const B=HSRC[h.src]||HSRC.hojubada;const u=h.unit==='month'?'월 금액 × 12 ÷ 52':h.unit==='fortnight'?'2주 금액 ÷ 2':'주 금액 그대로';
  return `<section class="sec srcsec"><h3>${I.ext} 출처</h3><dl class="kv">
  <dt>게시판</dt><dd><a href="${B[0]}" target="_blank" rel="noopener">${B[1]}</a> (${B[2]})</dd>
  <dt>원문</dt><dd><a href="${U(h.url)}" target="_blank" rel="noopener">${esc(h.url.replace(/^https?:\/\//,''))}</a></dd>
  <dt>게시</dt><dd>${h.cur?`원문에 올린 날짜가 없어요. 이 앱이 처음 확인한 날: ${esc(String(h.seen||h.posted||'—').slice(0,10))} · 사이트 목록에 오늘도 있음`:h.posted?esc(String(h.posted).slice(0,10)):'—'}${h.reposts?` · 같은 글 ${h.reposts}번 재게시`:''}</dd>
  <dt>수집</dt><dd>${srcAge(META.homes,h.src)||(META.homes?melFmt(META.homes.generatedAt):'—')} (멜버른 시간)</dd>
  <dt>금액</dt><dd>원문 금액 칸 "${esc(h.price||'없음')}" → ${h.pw?`주 $${h.pw} (${u})`:'환산 못 함'}</dd>
  <dt>위치</dt><dd>글에 적힌 동네의 중심 좌표 (OpenStreetMap). 정확한 주소는 원문에서 확인</dd></dl>
  <p class="gc" style="margin-top:8px">연락처는 가져오지 않았어요. 사진은 원문 사이트에 있는 것을 그대로 불러와 보여 줄 뿐 이 앱에 저장하지 않아요.${h.src==='ffinders'?' 같이 사는 사람의 나이·성별·성적 지향·이름·소개 글은 가져오지 않았어요.':''} 이 앱은 매물을 중개하지 않아요.</p></section>`}
function moreHTML(){if(MODE==='homes')return `<div class="moreout"><b>다른 곳에서 더 찾기</b><div>${[['https://flatmates.com.au/rooms/melbourne','Flatmates 멜버른 방'],['https://www.gumtree.com.au/','Gumtree (Flatshare & Houseshare)'],['https://www.rent.com.au/properties/melbourne-vic-3000','Rent.com.au'],['https://www.flatio.com/housing/australia/melbourne','Flatio 중기 렌트'],['https://hojubada.com/housing','호주바다 숙소 원문'],['https://www.flatmatefinders.com.au/rooms/melbourne','Flatmate Finders 원문'],['https://www.realestate.com.au/rent/in-melbourne,+vic+3000/list-1','realestate.com.au'],['https://www.domain.com.au/rent/melbourne-vic-3000/','Domain'],[FBG('melbourne share house'),'페이스북 쉐어하우스 그룹']].map(([u,n])=>`<a href="${u}" target="_blank" rel="noopener">${n} ${I.ext}</a>`).join('')}</div><span>호주바다·Flatmate Finders 말고는 자동 수집하지 않아 링크만 드려요. 보기 전에 입금하라는 글은 사기일 수 있어요. <a href="#guide/home">집 구하기 순서</a></span></div>`;
  const r=FJ.role&&ROLEBY[FJ.role.split(':')[0]],sub=FJ.role&&FJ.role.includes(':')?r.subs[+FJ.role.split(':')[1]][0].split(' /')[0]:null;
  const KW={cafe:['barista','restaurant-and-cafe-jobs'],hall:['waitstaff','hospitality-jobs'],kitchen:['kitchen hand','chef-jobs'],retail:['retail assistant','retail-jobs'],hotel:['housekeeping','hotel-and-hostel-work'],cleaning:['cleaner','cleaning-jobs'],beauty:['beauty therapist','hair-beauty-jobs'],events:['event staff','events-promotions'],creative:['graphic designer','graphic-design-jobs'],office:['receptionist','office-work-jobs'],logistics:['warehouse','warehouse-jobs'],care:['childcare','education-jobs'],trades:['labourer','labour-trade'],pro:['','it-jobs']};
  const kw=(sub||(r?r.subs[0][0].split(' /')[0]:FJ.cat&&KW[FJ.cat]?KW[FJ.cat][0]:FJ.q)||'').toLowerCase(),bj=FJ.cat&&KW[FJ.cat]?KW[FJ.cat][1]:r?{events:'events-promotions',hosp:'hospitality-jobs',retail:'retail-jobs',arts:'graphic-design-jobs',cs:'customer-service'}[r.k]:null;
  const ls=[[SEEK(kw),`SEEK${kw?` · ${kw}`:''}`],[bj?BJB(bj):'https://www.backpackerjobboard.com.au/jobs-in/melbourne/','Backpacker Job Board'],[INDEED(kw),`Indeed${kw?` · ${kw}`:''}`],[FBG('melbourne backpackers jobs'),'페이스북 백패커 그룹']];
  return `<div class="moreout"><b>다른 사이트에서 더 찾기</b><div>${ls.map(([u,n])=>`<a href="${u}" target="_blank" rel="noopener">${esc(n)} ${I.ext}</a>`).join('')}</div><span>자동 수집을 막거나 금지한 곳이라 검색 링크만 드려요. 페이스북은 로그인 필요, 선입금 요구 글은 사기 주의.</span></div>`}
let chipT=0;function chipEdges(reveal){const c=$('#chips'),b=$('#cbar');if(!c||!b)return;
  const f=()=>{b.classList.toggle('l',c.scrollLeft>4);b.classList.toggle('r',c.scrollLeft+c.clientWidth<c.scrollWidth-4)};
  if(reveal===true){const on=c.querySelector('[aria-pressed=true]');if(on&&on.dataset.c){const l=on.offsetLeft,r=l+on.offsetWidth;if(l<c.scrollLeft+40||r>c.scrollLeft+c.clientWidth-40)c.scrollLeft=l-c.clientWidth/2+on.offsetWidth/2}}
  cancelAnimationFrame(chipT);chipT=requestAnimationFrame(f)}
