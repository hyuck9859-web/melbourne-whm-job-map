/* ---------- 도착 2주 플랜 (#plan, #plan/<day>, #plan/zones, #plan/tips) ----------
   The first two weeks in Melbourne, day by day, for a first-time Korean WHV (often with someone who comes along for
   those two weeks). Three tabs: the days (a strip to jump between them, five phases, a goal and a time-of-day flow per
   day, filters for what is left and what a companion can do), the suburb zones (counted live from the loaded jobs and
   listings with the map's base filters; buttons open the map filtered to the zone, FJ/FH.area = 'z:<zone>'), and the
   strategy. Ticks share CHECK, with the same keys as 준비 and the guide for the same task, so they sync and show who
   ticked in a shared space. Every 준비 item for before departure, the first week, the housing steps and the first
   shifts appears in a day here. Dates follow the arrival date from 준비 (mwh.arrive, this device only).
   Rules and numbers come from official pages (links on each item); the day plan and the suburb advice are practical
   tips. Checked on 2026-12-20: Victorian public holidays 2027, ETA 601, SkyBus, Free Tram Zone. */
const ZONES=[
 {id:'city',ph:'flinders',n:'시티·사우스뱅크·도클랜즈',short:'시티 일대',when:'1~4일째 베이스',
  s:['melbourne cbd','southbank','docklands','west melbourne','north melbourne','east melbourne','carlton','carlton south','parkville','south wharf'],
  d:'공고와 방이 가장 많이 모인 곳이에요. 한인 식당·미용실 공고도 여기가 가장 많고, Crown·Arts Centre 같은 큰 고용주도 있어요. 시티(CBD)·도클랜즈 안에서는 트램이 무료예요.'},
 {id:'east',ph:'boxhill',n:'동쪽 한인 상권 (박스힐·글렌웨이벌리)',short:'동쪽 한인 상권',when:'5일째',
  s:['box hill','glen waverley','mount waverley','burwood','burwood east','clayton','clayton south','oakleigh','chadstone','doncaster','blackburn','notting hill','springvale','noble park','carnegie'],
  d:'한인·아시아 식당과 마트가 모인 상권이에요. 박스힐과 글렌웨이벌리는 기차로 시티와 이어져요.'},
 {id:'south',ph:'chapel',n:'남쪽 카페·바 (사우스야라·세인트킬다)',short:'남쪽 동네',when:'7~8일째',
  s:['south yarra','prahran','windsor','richmond','cremorne','st kilda','st kilda east','elwood','south melbourne','port melbourne','albert park','balaclava'],
  d:'현지 카페·레스토랑·바가 많아 영어로 일할 곳을 찾기 좋아요.'},
 {id:'north',ph:'gertrude',n:'북·서쪽 (피츠로이·브런즈윅·풋스크레이)',short:'북·서쪽 동네',when:'9일째, 여유 있으면',
  s:['fitzroy','fitzroy north','collingwood','abbotsford','brunswick','brunswick west','brunswick east','coburg','northcote','thornbury','preston','footscray','yarraville','seddon','kensington'],
  d:'카페가 많은 동네예요. 서쪽의 풋스크레이·야라빌도 시티에서 가까워요.'}];
const zoneOf=id=>ZONES.find(z=>z.id===id);
const inZone=(z,x)=>!!x.ll&&!isCity(x)&&z.s.includes((x.area||'').trim().toLowerCase());
/* the map's area filter: one marker group (ckey) or a whole zone */
function areaIs(x,a){if(a.startsWith('z:')){const z=zoneOf(a.slice(2));return !!z&&inZone(z,x)}return ckey(x)===a}
function zoneStat(z){const js=JOBS.filter(j=>jobBase(j)&&inZone(z,j)),hs=HOMES.filter(h=>homeBase(h)&&inZone(z,h)),ko=js.filter(j=>j.lang==='ko').length,
  rm=hs.filter(h=>(h.room==='single'||h.room==='master')&&h.pw>=80&&h.pw<=3000).map(h=>h.pw);
  return {nj:js.length,ko,en:js.length-ko,nh:hs.length,rm:rm.length>=3?median(rm):null}}
const VICPH={'2027-01-01':'새해 첫날','2027-01-26':'오스트레일리아 데이','2027-03-08':'Labour Day','2027-03-26':'성금요일','2027-03-27':'부활절 전 토요일','2027-03-28':'부활절','2027-03-29':'부활절 월요일','2027-04-25':'안작 데이','2027-06-14':'국왕 탄생일','2027-11-02':'멜버른 컵','2027-12-25':'크리스마스','2027-12-26':'박싱 데이','2027-12-27':'크리스마스 대체 공휴일','2027-12-28':'박싱 데이 대체 공휴일'},
  PH_SRC='https://business.vic.gov.au/business-information/public-holidays/victorian-public-holidays-2027',
  PLAN_EV={'2027-03-01':['멜버른대 1학기 개강','2월 말~3월은 방을 찾는 유학생이 많은 때예요. 마음에 드는 방은 보고 바로 신청할 수 있게 서류를 준비해 가요.','https://www.unimelb.edu.au/dates/semester-dates']},
  ETA601='https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601',
  SKYBUS='https://www.melbourneairport.com.au/bus-services',
  FTZ='https://transport.vic.gov.au/plan-a-journey/visitors-to-victoria',
  VEVO_URL='https://immi.homeaffairs.gov.au/visas/already-have-a-visa/check-visa-details-and-conditions/check-conditions-online',
  TGA_IN='https://www.tga.gov.au/resources/consumer-information-and-resources/travelling-medicines-and-medical-devices/entering-australia';
/* Photos from Wikimedia Commons (checked 2026-12-20), hotlinked at Wikimedia's standard 500px/960px thumbnail sizes
   (other widths are refused) and credited on each photo: [path, caption, author, licence, file page]. */
const WM='https://upload.wikimedia.org/wikipedia/commons/thumb/',
  LIC={'CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0','CC BY-SA 2.0':'https://creativecommons.org/licenses/by-sa/2.0'},
  PHOTO={
  flinders:['a/a2/Melbourne_%28AU%29%2C_Flinders_Street_Railway_Station_--_2019_--_202623.jpg','시티의 플린더스 스트리트역','Dietmar Rabich','CC BY-SA 4.0','Melbourne_(AU),_Flinders_Street_Railway_Station_--_2019_--_202623.jpg'],
  degraves:['0/0c/Degraves_Street%2C_Melbourne%2C_February_2022.jpg','시티 디그레이브스 스트리트의 골목 카페','Philip Mallis','CC BY-SA 2.0','Degraves_Street,_Melbourne,_February_2022.jpg'],
  skybus:['f/f7/Terminal_4_Skybus_bus_stop_at_Melbourne_Airport%2C_Melbourne.jpg','멜버른 공항 터미널 4의 SkyBus 정류장','Philip Mallis','CC BY-SA 4.0','Terminal_4_Skybus_bus_stop_at_Melbourne_Airport,_Melbourne.jpg'],
  tram:['1/14/Swanston_Street_-_Bourke_Street_tram_stop_November_2026.jpg','시티 스완스턴 스트리트의 트램 정류장','Nick-D','CC BY-SA 4.0','Swanston_Street_-_Bourke_Street_tram_stop_November_2026.jpg'],
  boxhill:['9/9c/Market_Street_pedestrian_mall_looking_north_in_Box_Hill%2C_Melbourne.jpg','박스힐 마켓 스트리트','Philip Mallis','CC BY-SA 2.0','Market_Street_pedestrian_mall_looking_north_in_Box_Hill,_Melbourne.jpg'],
  chapel:['f/fd/A-class_tram_on_Route_78_on_Chapel_Street%2C_South_Yarra_%2849671577678%29.jpg','사우스야라 채플 스트리트','Philip Mallis from Melbourne','CC BY-SA 2.0','A-class_tram_on_Route_78_on_Chapel_Street,_South_Yarra_(49671577678).jpg'],
  smm:['a/ac/South_Melbourne_Market_December_2020.jpg','사우스멜버른 마켓','Nick-D','CC BY-SA 4.0','South_Melbourne_Market_December_2020.jpg'],
  gertrude:['6/6c/Restaurant_seating_on_Gertrude_Street_extending_into_a_parking_place_December_2020.jpg','피츠로이 거트루드 스트리트의 카페 자리','Nick-D','CC BY-SA 4.0','Restaurant_seating_on_Gertrude_Street_extending_into_a_parking_place_December_2020.jpg']};
function photoHTML(k){const [p,cap,by,lic,file]=PHOTO[k],f=p.split('/')[2],u=w=>`${WM+p}/${w}px-${f}`;
  return `<figure class="pph-img"><img src="${u(500)}" srcset="${u(500)} 500w, ${u(960)} 960w" sizes="(max-width:560px) 100vw, 440px" alt="${esc(cap)}" loading="lazy" decoding="async"><figcaption><b>${esc(cap)}</b> 사진 <a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener" title="Wikimedia Commons">${esc(by)}</a> · <a href="${LIC[lic]}" target="_blank" rel="noopener">${lic}</a></figcaption></figure>`}
/* day icons (drawn for this app, 24×24 strokes) */
const PICON={doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',bag:'<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V4h6v3M4 12h16"/>',
  two:'<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.6c3 .2 5.4 2.4 6 5.4"/>',pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  bank:'<path d="M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',house:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  form:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 11h6M9 15h4"/>',homes:'<path d="M2 12l5-4 5 4v8H2zM12 12l5-4 5 4v8H12"/>',
  list:'<path d="M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  cup:'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',case:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
  box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
const picon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${PICON[k]||''}</svg>`;
/* Items: [key, title, text, [[link, label]…], tip]; a string is a 준비 or housing-guide row with the same key.
   '!x' links run planGo(x). Days: t title, g goal (shown folded), f time-of-day flow, z zone of the day. */
const TRIP=[
 {id:'pre',ic:'doc',t:'서류·돈·예약',w:'지금부터 출발 3~4주 전까지',sw:'4주 전',g:'한국에서 끝내 둘수록 도착해서 방과 일에만 집중할 수 있어요.',items:[
  'pv_visa','pv_passport','pv_ins','pv_money','resume',
  ['tp_eng','일할 때 쓰는 영어 연습','카페 주문과 옵션(우유 종류, 샷 추가 등), 바쁜 시간 응대, 짧은 면접 질문을 소리 내어 연습해 두면 트라이얼과 워크인이 편해요.',[],1],
  'pv_docs','hs2','hs3','hs1',
  ['tp_bankpre','은행 계좌 미리 신청 (되는 은행만)','도착 전에 온라인으로 신청하고, 도착하면 지점에서 여권으로 확인해요. 신청 가능 기간과 지점 방문 기한은 은행마다 달라요.',[['#guide/lbank','은행 계좌']],1],
  ['tp_event','행사 스태프 공고는 지금 확인','페스티벌·행사 스태프는 행사보다 먼저 뽑아요. 예를 들어 멜버른 국제 코미디 페스티벌은 12월에 이미 2027년 인력을 모집하고 있었어요(매표 코디네이터 1/3 마감, 12/10 확인).',[['!cat:events','이벤트 공고 보기'],[MICF,'코미디 페스티벌 채용']],1]]},
 {id:'pre2',ic:'bag',t:'앱·휴대폰·짐',w:'출발 전 1~2주',sw:'1주 전',g:'도착 첫날 바로 움직일 수 있게 휴대폰과 짐을 챙겨요.',items:[
  ['tp_app','이 앱 로그인하고 같이 관리 켜기','공고·방을 저장해 두고, 동행이 있다면 둘 다 로그인해 같이 관리를 켜요. 저장한 공고·방, 진행 상태, 이 체크리스트가 둘에게 같이 보여요.',[['#me/acct','같이 관리']],1],
  ['tp_phonepre','휴대폰 잠금 해제·eSIM 확인','호주 유심을 쓰려면 폰이 통신사 잠금이 없어야 해요. 한국 번호는 본인인증 문자를 받아야 하니 유지 방법도 정해 두세요.',[['#guide/lphone','휴대폰 개통']],1],
  ['tp_card','첫 며칠 쓸 카드·현금','은행 계좌가 열리기 전에는 한국 카드로 써요. 해외 결제·ATM 출금 수수료를 카드사에 확인하고, 수수료가 없거나 낮은 카드를 하나 더 준비해 앱·해외 결제 설정까지 해 둬요.',[],1],
  ['tp_pack','짐: 플러그 어댑터·약','호주 콘센트는 한국과 모양이 달라(I형) 어댑터가 필요해요. 약은 3개월 치까지 가져올 수 있고, 처방약은 영문 처방전이나 의사 소견서와 함께 가져와요.',[[TGA_IN,'TGA'],['#guide/lhealth','약 가져오기']]],
  'pv_food','pv_drive','pa_sos',
  ['tp_offline','도착 날 동선·체크인 확인','숙소 주소와 체크인 방법(밤에 도착하면 셀프 체크인이 되는지), 공항에서 숙소까지 가는 길을 확인하고 휴대폰에 오프라인으로 저장해요. 유심을 사기 전에도 볼 수 있어요.',[[SKYBUS,'공항 버스']],1]]},
 {id:'comp',ic:'two',opt:1,t:'동행 준비',w:'동행이 있다면 · 진행률에 넣지 않아요',sw:'동행',g:'같이 가는 사람이 출발 전에 챙길 것이에요.',items:[
  ['tp_eta','동행: ETA 받기 (한국 여권)','호주 밖에서 Australian ETA 앱으로 신청해요. 앱 수수료는 AUD 20이고, 12개월 동안 들어올 때마다 최대 3개월 머물 수 있어요. 승인 전에는 여행 예약을 하지 말라고 안내해요.',[[ETA601,'Home Affairs']]],
  ['tp_cins','동행: 여행자 보험','메디케어가 없으면 병원비를 전액 내요. 2주 여행이라도 보험을 들어 두세요.',[['#guide/lhealth','병원·약국']],1],
  ['tp_croom','동행: 첫 숙소 2명 가능한지','단기 숙소를 같이 쓴다면 2명이 머물 수 있는지, 추가 요금이 있는지 예약 전에 물어봐요.',[],1]]},
 {id:'d1',ic:'pin',ph:['skybus','tram'],day:1,t:'도착: 번호·교통·TFN',z:'city',g:'번호가 생기면 지원과 방 문의를 시작할 수 있어요. 밤에 도착하면 숙소로 먼저 가고, 유심 개통·TFN 신청은 다음 날 해도 돼요.',f:[['도착','SkyBus로 시티'],['오후','유심 개통·TFN 신청'],['저녁','숙소 주변 익히기']],items:[
  ['tp_air','공항에서 시티로','SkyBus City Express가 새벽 4시부터 새벽 1시까지 공항과 시티(서던크로스역)를 오가요. 표는 온라인이나 정류장 키오스크에서 사요.',[[SKYBUS,'멜버른 공항']]],
  'phone','pa_transit',
  ['tp_ftz','시티 안 트램은 무료','시티(CBD)·도클랜즈의 Free Tram Zone 안에서만 타면 무료라 카드를 찍지 않아요. 구역 밖으로 가는 트램과 기차·버스는 찍고 타요.',[[FTZ,'Transport Victoria']]],
  'tfn',
  ['tp_mail','TFN 우편 받을 주소 확인','TFN은 호주 주소로 우편이 와요. 단기 숙소에서 우편을 받아 줄 수 있는지 물어보고, 이사하면 ATO에 새 주소를 알려요.',[],1]]},
 {id:'d2',ic:'bank',day:2,t:'은행·VEVO·연락 시작',g:'급여 받을 계좌를 열고, 일과 방 연락을 시작해요.',f:[['오전','은행 지점'],['오후','이력서 출력·한인 잡 연락'],['저녁','방 문의·약속 잡기']],items:[
  'bank',
  ['tp_vevo','VEVO로 비자 조건 확인·저장','VEVO에서 일할 수 있는 조건을 확인하고 결과를 이메일로 받아 두면, 고용주가 물을 때 바로 보낼 수 있어요.',[[VEVO_URL,'VEVO']]],
  ['tp_print','이력서 출력하기','워크인용으로 넉넉히 출력하고, 지원 문구를 복사해 두세요.',[['#guide/tpl','지원 문구']],1],
  ['tp_ko','한인 잡에 바로 연락','최근 3일 새 공고부터 연락해요. 시급이 최저시급 이상인지 먼저 확인하세요.',[['!ko','한인 새 공고 보기'],['#guide/pay','시급 계산']],1],
  'hs4',
  ['tp_book','인스펙션 약속 잡기','저장한 방 중 마음에 드는 곳에 문의해 3~5일째에 몰아서 보러 가요.',[['#guide/htpl','문의 문구']],1]]},
 {id:'d3',ic:'house',ph:['degraves'],day:3,t:'시티: 방 보기와 워크인',z:'city',g:'오전엔 방을 보고, 오후엔 이력서를 돌려요.',f:[['오전','인스펙션'],['오후 2~4시','시티 워크인'],['저녁','온라인 지원·답장']],items:[
  'hs5','hs9',
  ['tp_walk1','오후 워크인: 시티 카페·식당','점심·저녁 바쁜 시간을 피해 2~4시쯤 매니저가 있는지 물어보고 이력서를 내요.',[['!z:city:jobs','시티 공고 보기'],['#guide/tpl','워크인 문구']],1],
  ['tp_big','큰 고용주는 온라인 지원','Crown·Arts Centre 같은 곳은 공식 채용 페이지로 지원받아요.',[['#guide/roles','채용하는 곳']],1]]},
 {id:'d4',ic:'form',ph:['flinders'],day:4,t:'시티: 신청서 내기',z:'city',g:'마음에 든 방은 그 자리에서 신청해요.',f:[['오전','인스펙션·신청서'],['오후','사우스뱅크·도클랜즈 워크인'],['저녁','지원 기록']],items:[
  ['tp_apply','마음에 들면 바로 렌트 신청','렌트 신청서로는 신분 서류 2개와 렌트를 낼 수 있다는 서류 2개까지만 요구할 수 있어요.',[['#guide/lhdocs','집 구할 때 서류'],['!z:city:homes','시티 방 보기']]],
  ['tp_money','본드·첫 렌트 낼 돈 준비','신청이 받아들여지면 본드(주 렌트 $900 이하면 보통 한 달 치까지)와 선불 렌트(주 단위로 내면 14일 치까지)를 내요. 집을 보기 전에는 돈을 보내지 않아요.',[['#guide/rent','돈 내기 규칙']]],
  ['tp_walk2','사우스뱅크·도클랜즈 워크인','카지노·공연장·호텔이 몰려 있는 쪽도 돌아봐요.',[['!z:city:jobs','공고 보기']],1],
  'track']},
 {id:'d5',ic:'homes',ph:['boxhill'],day:5,t:'인스펙션 몰아 보기·동쪽',z:'east',g:'여러 집을 한 번에 보고, 동쪽 한인 상권도 봐요.',f:[['오전','인스펙션 몰아 보기'],['오후','박스힐·글렌웨이벌리'],['저녁','사진·메모 정리']],items:[
  ['tp_wkinsp','인스펙션 몰아 보기','주말에 집 보기가 많은 편이에요. 동행이 있으면 두 곳을 나눠 보고 사진과 체크리스트를 공유해요.',[['#guide/inspect','집 보러 가기']],1],
  ['tp_east','동쪽 한인 상권 둘러보기','박스힐·글렌웨이벌리의 한인 마트·식당 구인을 보고, 동네 방도 한두 곳 봐요.',[['!z:east:jobs','공고 보기'],['!z:east:homes','방 보기']],1]]},
 {id:'d6',ic:'list',day:6,t:'비교·정리·온라인 교육',g:'본 것을 비교하고 다음 주 동선을 짜요.',f:[['오전','본 방 비교'],['오후','온라인 교육'],['저녁','다음 주 계획']],items:[
  ['tp_compare','본 방 비교하기','렌트, 본드, 최소 거주 기간, 노티스, 빌 포함 여부, 출퇴근 노선을 나란히 적어 봐요.',[['#guide/budget','렌트 계산']],1],
  ['tp_course','카페·주방 일을 찾는다면 식품 위생 교육','DoFoodSafely는 빅토리아 보건부의 무료 온라인 과정(약 1시간)이에요. 법정 자격은 아니지만 이력서에 쓰기 좋아요.',[['https://dofoodsafely.health.vic.gov.au/','DoFoodSafely']],1],
  'rsa','pa_gp',
  ['tp_review','지원 현황 정리하고 다음 주 동선 짜기','연락 온 곳, 다시 연락할 곳, 보러 갈 방을 정리해요.',[['#me/track','진행 상황']],1]]},
 {id:'d7',ic:'map',ph:['chapel'],day:7,t:'남쪽 동네 둘러보기',z:'south',g:'남쪽이 살 곳·일할 곳으로 맞는지 봐요.',f:[['낮','사우스야라·프라란·세인트킬다'],['저녁','신청 결과 확인']],items:[
  ['tp_south','남쪽 동네 분위기와 방 보기','사우스야라·프라란·세인트킬다는 현지 카페·바가 많아요. 살 동네로도 맞는지 같이 봐요.',[['!z:south:jobs','공고 보기'],['!z:south:homes','방 보기']],1],
  ['tp_result','방 신청 결과 확인','연락이 없으면 다른 방 신청도 이어 가요. 한 곳만 기다리지 않아요.',[['#me/track','진행 상황']],1]]},
 {id:'d8',ic:'cup',ph:['smm'],day:8,t:'남쪽 워크인·팔로업',z:'south',g:'답 없는 곳에 다시 연락하고, 남쪽 카페·바를 돌아요.',f:[['오전','팔로업 연락'],['오후 2~4시','남쪽 워크인'],['저녁','온라인 지원']],items:[
  ['tp_follow','지원한 곳에 다시 연락','3~5일이 지나도 답이 없으면 짧게 다시 물어봐요.',[['#guide/tpl','팔로업 문구']],1],
  ['tp_walk3','남쪽 카페·바 워크인','사우스멜버른·사우스야라·프라란을 오후에 돌아요.',[['!z:south:jobs','공고 보기']],1]]},
 {id:'d9',ic:'clock',ph:['gertrude'],day:9,t:'트라이얼·면접, 북·서쪽',z:'north',g:'트라이얼 전에 시급과 무급 범위부터 확인해요.',f:[['낮','트라이얼·면접'],['남는 시간','북·서쪽 둘러보기']],items:[
  'pw_pay',
  ['tp_north','시간이 되면 북·서쪽 둘러보기','피츠로이·브런즈윅은 카페가 많은 동네예요. 동네 지도 탭에서 방값을 비교해 보세요.',[['!z:north:jobs','공고 보기'],['!z:north:homes','방 보기']],1]]},
 {id:'d10',ic:'key',day:10,t:'방 결정·서명',g:'서명 전 체크리스트를 다 채우고 서명해요.',f:[['오전','계약서 읽기'],['오후','서명·본드 내기']],items:[
  'hs6',
  ['tp_keep','계약서·영수증 한 폴더에','계약서, RTBA 본드 영수증, 렌트 송금 기록을 PDF로 모아 두면 나갈 때 본드를 돌려받기 쉬워요.',[['#guide/live','나갈 때']],1]]},
 {id:'d11',ic:'case',day:11,t:'일 시작 준비',g:'첫 급여가 제대로 들어오게 서류를 내요.',f:[['오전','고용주에게 서류'],['오후','첫 시프트 준비']],items:[
  ['tp_decl','고용주에게 TFN 신고서·은행 정보 주기','TFN 신고서를 내면서 워홀 비자라고 알려요. 급여 받을 BSB·계좌번호도 줘요.',[['#guide/rules','첫 시프트 전']]],
  'super',
  ['tp_shift','첫 시프트 준비','근무 시간·장소·복장(신발 포함)을 문자로 다시 확인하고, 출근 노선을 한 번 미리 가 봐요.',[],1]]},
 {id:'d12',ic:'box',day:12,t:'이사하기',g:'입주한 날 집 상태 사진부터 찍어요.',f:[['오전','이사'],['오후','컨디션 리포트 사진'],['저녁','주소 바꾸기']],items:[
  'hs7',
  ['tp_addr','주소 바꾸기','은행·통신사와 ATO에 새 주소를 알려요. TFN 우편이 아직이면 꼭 바꿔요.',[],1],
  ['tp_bills','공과금·인터넷 확인','렌트에 빌이 포함인지, 아니면 전기·가스·인터넷이 누구 이름으로 돼 있고 어떻게 나누는지 확인해요.',[],1]]},
 {id:'d13',ic:'flag',day:13,t:'동행이 떠나기 전 마무리',g:'혼자 남아도 이어 갈 수 있게 정리해요.',f:[['낮','서로 공유하기'],['저녁','다음 2주 계획']],items:[
  ['tp_share','서로 공유해 두기','비상 연락처, 새 집 주소, 보험 증권, 여권 사본 위치를 서로 알려 둬요.',[],1],
  'pw_slip']},
 {id:'after',ic:'case',later:1,t:'일 시작한 뒤',w:'첫 달부터',sw:'일 시작',g:'일을 계속하면서 비자 조건을 지켜요.',items:['pw_8547','pw_2nd']},
 {id:'leave',ic:'box',later:1,t:'떠나기 전',w:'귀국 1~2개월 전',sw:'귀국 전',g:'본드·세금·슈퍼를 챙기고 떠나요.',items:['hs8','pl_tax','pl_dasp','pl_close']}];
const PHASES=[
 {t:'출발 전',w:'한국에서',g:'서류·돈·첫 숙소를 한국에서 끝내요.',days:['pre','pre2','comp']},
 {t:'자리 잡기',w:'Day 1–2',g:'번호·교통·TFN·은행 계좌부터 만들어요. 번호가 있어야 지원하고 방을 문의할 수 있어요.',days:['d1','d2']},
 {t:'시티 집중',w:'Day 3–6',g:'공고와 방이 가장 많은 시티에서 시작해요. 오전엔 방을 보고 오후엔 워크인을 해요.',days:['d3','d4','d5','d6']},
 {t:'동네 넓히기',w:'Day 7–9',g:'남쪽·북서쪽 동네를 보고, 지원한 곳에 다시 연락하고, 트라이얼을 봐요.',days:['d7','d8','d9']},
 {t:'정하고 시작하기',w:'Day 10–13',g:'방에 서명하고, 일 시작 서류를 내고, 이사해요.',days:['d10','d11','d12','d13']},
 {t:'2주 뒤',w:'일 시작 후 · 귀국 전',g:'2주 진행률에는 넣지 않아요. 일을 시작한 뒤와 떠나기 전에 볼 것이에요.',days:['after','leave']}];
/* who does it: 'me' needs the WHV holder's passport or signature, 'pair' a companion can do or share */
const WHO_ME=new Set('pv_visa pv_passport phone tfn bank tp_vevo tp_apply hs6 tp_decl super pw_pay'.split(' ')),
  WHO_PAIR=new Set('hs1 hs2 hs3 tp_eng pa_sos tp_app tp_offline tp_air tp_ftz tp_print hs4 tp_book hs5 hs9 tp_wkinsp tp_east tp_compare pa_gp tp_review tp_south tp_result tp_north tp_keep tp_shift hs7 tp_bills tp_share'.split(' '));
const whoOf=k=>WHO_ME.has(k)?'me':WHO_PAIR.has(k)?'pair':'';
const tripRow=x=>typeof x==='string'?(/^hs\d/.test(x)?hsRow(x):prepRow(x)):x;
const tripItems=d=>d.items.map(tripRow).filter(Boolean);
const tripDay=id=>TRIP.find(d=>d.id===id);
function tripTitle(k){for(const d of TRIP)for(const r of tripItems(d))if(r[0]===k)return r[1];return ''}
const planCount=rows=>{let d=0;for(const r of rows)if(CHECK[r[0]])d++;return [d,rows.length]};
const WD='일월화수목금토',isoDay=t=>new Date(t).toISOString().slice(0,10);
let PLAN_TAB='days',PLAN_F='all';
function planDay(day){const a=LS.get('mwh.arrive','');if(!/^\d{4}-\d{2}-\d{2}$/.test(a))return null;
  const t=Date.parse(a+'T00:00:00Z')+(day-1)*DAY,d=new Date(t);return {iso:isoDay(t),md:`${d.getUTCMonth()+1}/${d.getUTCDate()}`,wd:WD[d.getUTCDay()],txt:`${d.getUTCMonth()+1}/${d.getUTCDate()} ${WD[d.getUTCDay()]}`,we:d.getUTCDay()%6===0}}
/* which day it is now: 0 before arrival, 1..13 during, 14 after; null without an arrival date.
   opt days (동행 준비) and later days (2주 뒤) are not in the 2-week count; a phase of only later days counts them. */
function planToday(){const w=prepWhen();return w?(w.d>0?0:Math.min(14,1-w.d)):null}
/* the day to look at: by date when there is one, else the first day with something left */
function planNowId(){const n=planToday();
  if(n==null){const d=TRIP.find(d=>!d.opt&&!d.later&&tripItems(d).some(r=>!CHECK[r[0]]));return d?d.id:''}
  if(n>=14){const l=TRIP.filter(d=>d.later),d=l.find(d=>tripItems(d).some(r=>!CHECK[r[0]]));return (d||l[l.length-1]).id}
  return n===0?(prepWhen().d>14?'pre':'pre2'):'d'+n}
function planHead(){const all=TRIP.filter(d=>!d.opt&&!d.later).flatMap(tripItems),[done,tot]=planCount(all);
  $('#planNum').textContent=`${done} / ${tot}`;$('#planBar').style.width=(tot?done/tot*100:0)+'%';
  const n=planToday(),now=planNowId(),cur=now&&tripDay(now),left=cur?tripItems(cur).filter(r=>!CHECK[r[0]]).length:0,
    tag=n==null?'다음':n===0||n>=14?'지금':'오늘';
  const head=n==null?'호주 도착일을 넣으면 Day마다 날짜·요일과 공휴일이 표시돼요.':n===0?`도착까지 D-${prepWhen().d}`:n<14?`도착 ${n}일째`:'2주가 지났어요. 지원은 계속하고, 아래 2주 뒤 할 일을 이어 가요.';
  $('#planNow').innerHTML=esc(head)+(cur?`<span class="pn-cur">${tag}: <b>${esc(cur.day?'Day '+cur.day+' '+cur.t:cur.t)}</b> · ${left?`남은 일 ${left}개`:'다 했어요'} <button type="button" class="linkbtn" data-day="${cur.id}">열기</button></span>`:'');
  for(const d of TRIP){const its=tripItems(d),[k]=planCount(its),fin=k===its.length,el=$('#pl-'+d.id),c=$('#tl-'+d.id);
    if(el){el.querySelector('.pp-n').textContent=`${k}/${its.length}`;el.classList.toggle('done',fin);el.classList.toggle('now',d.id===now);el.querySelector('.pp-now').textContent=tag}
    if(c){c.classList.toggle('done',fin);c.classList.toggle('now',d.id===now)}}
  PHASES.forEach((p,i)=>{const el=$('#ph-'+i+' .pp-c');if(!el)return;const [a,b]=planCount(p.days.map(tripDay).filter(d=>!d.opt).flatMap(tripItems));
    el.textContent=`${a}/${b}`;el.classList.toggle('ok',a===b)})}
function planItemHTML(r){const w=whoOf(r[0]);
  return prepItemHTML(r,0,0,{cls:[CHECK[r[0]]?'ok':'',w?'w-'+w:''].join(' ').trim(),
    badge:w?`<span class="who ${w}" title="${w==='me'?'여권·서명이 필요해 워홀러가 직접 해요':'동행이 대신 알아보거나 같이 할 수 있어요'}">${w==='me'?'본인':'같이'}</span>`:''})}
function zoneCard(z){if(!LOADED)return `<div class="card pzone zc-${z.id}"><div class="pz-h"><b>${esc(z.n)}</b></div><p>공고·매물을 불러오는 중이에요.</p></div>`;
  const s=zoneStat(z),c=z.id==='city'?null:zoneStat(ZONES[0]),diff=c&&s.rm&&c.rm?c.rm-s.rm:0;
  return `<div class="card pzone zc-${z.id}">${photoHTML(z.ph)}<div class="pz-h"><b>${esc(z.n)}</b><span class="badge n">${esc(z.when)}</span></div><p>${esc(z.d)}</p>
  <dl class="pz-s"><div><dt>공고</dt><dd>${s.nj}건<small>한인 ${s.ko} · 현지 ${s.en}</small></dd></div><div><dt>매물</dt><dd>${s.nh}건</dd></div><div><dt>독방 중간값</dt><dd>${s.rm?'$'+s.rm+'/주':'—'}${diff>0?`<small>시티 일대보다 $${diff} 낮아요</small>`:diff<0?`<small>시티 일대보다 $${-diff} 높아요</small>`:''}</dd></div></dl>
  <div class="acts2"><button type="button" class="btn sm pri" data-go="z:${z.id}:jobs"${s.nj?'':' disabled'}>공고 보기</button><button type="button" class="btn sm" data-go="z:${z.id}:homes"${s.nh?'':' disabled'}>방 보기</button></div></div>`}
function planDates(){const a=planDay(1);if(!a)return `<div class="card pdates"><h4>이 기간에 알아둘 날</h4><p class="pl-empty">호주 도착일을 넣으면 도착 일주일 전부터 2주 동안의 빅토리아 공휴일과 행사를 보여 드려요.</p></div>`;
  const from=Date.parse(a.iso)-7*DAY,to=Date.parse(a.iso)+12*DAY,out=[];
  for(let t=from;t<=to;t+=DAY){const k=isoDay(t);if(VICPH[k])out.push([k,VICPH[k]+' (빅토리아 공휴일)','은행·관공서는 쉬는 곳이 많아요. 이날 일하면 어워드에 따라 공휴일 가산 시급을 받아요.',PH_SRC]);if(PLAN_EV[k])out.push([k,...PLAN_EV[k]])}
  return `<div class="card pdates"><h4>이 기간에 알아둘 날</h4>${out.length?`<ul>${out.map(([k,t,d,u])=>{const x=new Date(k+'T00:00:00Z');return `<li><b>${x.getUTCMonth()+1}/${x.getUTCDate()} ${WD[x.getUTCDay()]}</b><span>${esc(t)}<small>${esc(d)} <a href="${u}" target="_blank" rel="noopener">출처</a></small></span></li>`}).join('')}</ul>`:'<p class="pl-empty">이 기간에는 빅토리아 공휴일이 없어요.</p>'}</div>`}
function stripHTML(){return `<div class="ptl" aria-label="일정 한눈에">${PHASES.map((p,i)=>`<div class="ptl-g"><span class="ptl-p">${i?i+'. ':''}${esc(p.t)}</span><div class="ptl-r">${p.days.map(id=>{
    const d=tripDay(id),dt=d.day?planDay(d.day):null,ph=dt&&VICPH[dt.iso];
    const top=d.day?`Day ${d.day}`:d.opt?'있다면':d.later?'2주 뒤':'출발 전',big=d.day?(dt?dt.md:String(d.day)):d.sw,sub=dt?dt.wd:'';
    return `<button type="button" class="ptl-c${d.z?' zc-'+d.z:''}${d.opt||d.later?' opt':''}" id="tl-${id}" data-day="${id}" title="${esc((d.day?'Day '+d.day+(dt?' '+dt.txt:'')+' · ':'')+d.t)}"><small>${esc(top)}</small><b>${esc(big)}</b>${sub?`<span class="${ph?'tl-ph':dt.we?'tl-we':''}">${sub}${ph?' 공휴일':''}</span>`:''}</button>`}).join('')}</div></div>`).join('')}</div>
  <p class="ptl-k">${ZONES.map(z=>`<span class="zc-${z.id}">${esc(z.short)}</span>`).join('')}<span class="ptl-nz">색 없음: 동네 상관없는 날</span></p>`}
function dayHTML(d,open){const its=tripItems(d),dt=d.day?planDay(d.day):null,ph=dt&&VICPH[dt.iso],z=d.z&&zoneOf(d.z),bank=its.some(r=>r[0]==='bank');
  const when=d.day?`Day ${d.day}${dt?' · '+dt.txt:''}`:d.w;
  const note=ph?`${ph} (빅토리아 공휴일)이에요. 은행·관공서는 쉬는 곳이 많아요.${bank?' 은행 지점 일은 평일로 옮기세요.':''}`:dt&&dt.we&&bank?'이날은 주말이에요. 은행 지점 영업일·시간을 먼저 확인하고, 열지 않으면 평일로 옮기세요.':'';
  return `<details class="pph card pday${d.opt?' opt':''}" id="pl-${d.id}"${open?' open':''}><summary><span class="pd-ic${z?' zc-'+z.id:''}">${picon(d.ic)}</span><span class="pd-m"><span class="pp-w">${esc(when)}${ph?` <span class="badge r">공휴일</span>`:dt&&dt.we?` <span class="badge n">주말</span>`:''}${z?`<span class="pz-tag zc-${z.id}">${esc(z.short)}</span>`:''}</span><span class="pp-t">${esc(d.t)}<span class="pp-now">지금</span></span><span class="pd-g">${esc(d.g)}</span></span><span class="pp-n"></span></summary>
  ${d.ph?`<div class="pphotos${d.ph.length>1?' n2':''}">${d.ph.map(photoHTML).join('')}</div>`:''}
  ${d.f?`<ol class="pflow" aria-label="하루 흐름">${d.f.map(([a,b])=>`<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>`:''}
  ${note?`<p class="pl-note warn">${esc(note)}</p>`:''}
  <ul class="ck">${its.map(planItemHTML).join('')}</ul>
  ${z?`<p class="pl-note">이날 동네: <b>${esc(z.n)}</b> <button type="button" class="linkbtn" data-go="z:${z.id}:jobs">공고</button> · <button type="button" class="linkbtn" data-go="z:${z.id}:homes">방</button></p>`:''}</details>`}
const PTABS=[['days','하루 일정'],['mine','내 할 일'],['zones','동네 지도'],['tips','전략·동행']];
function renderPlan(){if(!$('#planBody'))return;$('#planDate').value=LS.get('mwh.arrive','');
  const was=$('#planBody .pdays')?new Set($$('#planBody .pday[open]').map(e=>e.id.slice(3))):null,now=planNowId(),sx=$('#planBody .ptl')?$('#planBody .ptl').scrollLeft:null;
  const tot=LOADED?JOBS.filter(jobBase):[],ko=tot.filter(j=>j.lang==='ko').length,c=LOADED?zoneStat(ZONES[0]):null;
  const tab=k=>`data-ptab="${k}"${PLAN_TAB===k?'':' hidden'}`;
  $('#planBody').innerHTML=`
  <div class="gbar ptabs"><nav class="gseg" role="tablist" aria-label="2주 플랜">${PTABS.map(([k,l])=>`<a role="tab" href="#plan${k==='days'?'':'/'+k}" data-pt="${k}" aria-selected="${PLAN_TAB===k}">${l}</a>`).join('')}</nav></div>
  <section ${tab('days')}>
    ${stripHTML()}
    <div class="pctl"><div class="pfilt" role="group" aria-label="보기">${[['all','전체'],['left','남은 일만'],['pair','동행이 도울 일']].map(([k,l])=>`<button type="button" class="ftog" data-f="${k}" aria-pressed="${PLAN_F===k}">${l}</button>`).join('')}</div>
      <p class="pwho"><span class="who me">본인</span>여권·서명이 필요해 워홀러가 직접 <span class="who pair">같이</span>동행이 대신 알아보거나 같이</p></div>
    <div class="pdays" data-f="${PLAN_F}">${PHASES.map((p,i)=>`<section class="pphase" id="ph-${i}"><div class="pph-h"><h4>${i?`<span class="pn">${i}</span>`:''}${esc(p.t)} <small>${esc(p.w)}</small></h4><span class="pp-c"></span></div><p>${esc(p.g)}</p>
      ${p.days.map(id=>dayHTML(tripDay(id),was?was.has(id):PLAN_F==='pair'||id===now)).join('')}</section>`).join('')}
      <p class="pl-empty pl-none">이 보기에 남은 일이 없어요.</p></div>
  </section>
  <section ${tab('mine')}><div id="planMine">${mineHTML()}</div></section>
  <section ${tab('zones')}>
    <p class="lead">지금 지도에 있는 공고·매물을 동네 묶음별로 센 숫자예요(지도의 기본 필터와 같아요). 버튼을 누르면 그 동네만 지도에 보여요.</p>
    <ol class="proute" aria-label="추천 순서">${ZONES.map(z=>`<li class="zc-${z.id}"><b>${esc(z.short)}</b><span>${esc(z.when)}</span></li>`).join('')}</ol>
    <div class="pzones">${ZONES.map(zoneCard).join('')}</div>
    <p class="pl-more"><button type="button" class="btn sm" data-go="short">첫 숙소: 단기 가능 매물 지도에서 보기</button></p>
  </section>
  <section ${tab('tips')}>
    <h3 class="h">먼저 정할 전략 <span class="pill">실전 팁</span></h3>
    <div class="pstrat">
      <div class="card"><b>1. 첫 베이스는 시티 근처 단기 숙소</b><p>공고와 방이 시티·사우스뱅크에 가장 많이 모여 있어요${c?` (지금 공고 ${c.nj}건, 매물 ${c.nh}건)`:''}. 첫 1~2주는 트램이 닿는 곳에 머물며 인스펙션과 워크인을 다녀요.</p></div>
      <div class="card"><b>2. 일 먼저 보고, 방은 일터 노선 위에서</b><p>방은 일할 곳까지 기차·트램 한 번에 가는 곳에서 고르면 편해요. 첫 방은 1년 계약보다 최소 거주 기간이 짧은 쉐어 방이 부담이 적어요.</p></div>
      <div class="card"><b>3. 한인 잡과 현지 잡을 같이</b><p>한인 잡은 연락이 빠른 편이지만 시급과 급여명세서를 꼭 확인하고, 현지 잡은 영문 이력서로 워크인과 온라인 지원을 같이 해요${LOADED?` (지금 한인 ${ko}건, 현지 ${tot.length-ko}건)`:''}.</p></div>
      <div class="card"><b>4. 서류는 한국에서 PDF로</b><p>영문 이력서, 영문 잔고증명서, 경력증명서를 미리 받아 두면 마음에 드는 방이나 일에 그 자리에서 신청할 수 있어요. <a href="#guide/ldocs">필요한 서류</a></p></div>
    </div>
    ${planDates()}
    <div class="card pcomp"><h4>동행이 있다면 <span class="pill">실전 팁</span></h4><ul>
      <li>동행 본인의 준비(ETA·보험·숙소)는 <button type="button" class="linkbtn" data-day="comp">하루 일정의 '동행 준비'</button>에 있어요.</li>
      <li>둘 다 로그인하고 <a href="#me/acct">같이 관리</a>를 켜면 저장한 공고·방, 진행 상태, 체크리스트를 같이 봐요.</li>
      <li>역할을 나눠요. 한 명은 방(문의·인스펙션 약속), 한 명은 일(이력서 출력·워크인 동선)을 맡아요. <button type="button" class="linkbtn" data-pf="pair">동행이 도울 일만 보기</button></li>
      <li>인스펙션은 같이 가서 한 명은 사진과 체크리스트, 한 명은 질문을 맡아요.</li>
      <li>렌트 신청서·계약서와 고용 계약은 워홀 본인 이름으로, 본인이 읽고 서명해요.</li>
    </ul></div>
  </section>`;
  planHead();
  requestAnimationFrame(()=>{const s=$('#planBody .ptl'),n=now&&$('#tl-'+now);if(!s)return;s.scrollLeft=sx!=null?sx:n?Math.max(0,n.offsetLeft-s.clientWidth/3):0})}
function planShow(t){PLAN_TAB=t;$$('#planBody [data-ptab]').forEach(s=>s.hidden=s.dataset.ptab!==t);$$('#planBody [data-pt]').forEach(a=>a.setAttribute('aria-selected',a.dataset.pt===t))}
function planFilter(f){PLAN_F=f;const P=$('#planBody .pdays');if(!P)return;P.dataset.f=f;$$('#planBody [data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));
  if(f==='pair')$$('#planBody .pday').forEach(d=>d.open=true)}
/* open a day: switch to the days tab, show it under the sticky tabs */
function planDayGo(id,smooth){if(PLAN_TAB!=='days')planShow('days');const el=$('#pl-'+id);if(!el)return;
  if(PLAN_F!=='all'&&!el.offsetParent)planFilter('all');el.open=true;
  requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:smooth?'smooth':'auto'}))}
/* router entry: #plan, #plan/<day> (pre…d13, after, leave), #plan/mine, #plan/zones, #plan/tips; the old 준비 links land here */
function planOpen(id){const t=['mine','zones','tips'].includes(id)?id:'days';PLAN_TAB=t;renderPlan();
  if(t==='days'&&id&&tripDay(id))planDayGo(id);else requestAnimationFrame(()=>{const b=$('#planBody .ptabs');if(b&&b.getBoundingClientRect().top<0)b.scrollIntoView({block:'start'})})}
/* ---------- 내 할 일 (#plan/mine) ----------
   The person's own list, pasted from a notes app or added here. It is their data, never part of the site's code:
   kept in mwh.todo, synced to their own row after sign-in and, in a 같이 관리 space, shared with the other member like
   the checklists. Items merge one by one: the newer change wins, a removal newer than the item removes it.
   Text from storage or the server is shown only through esc(). */
var TODO=LS.get('mwh.todo',null);if(!TODO||typeof TODO!=='object')TODO={};if(!TODO.items||typeof TODO.items!=='object')TODO.items={};if(!TODO.del||typeof TODO.del!=='object')TODO.del={};
let TD_EDIT='',TD_UNDO=null;
function cleanTodo(v){if(!v||typeof v!=='object'||typeof v.t!=='string'||!v.t.trim())return null;
  return {t:v.t.slice(0,300),g:typeof v.g==='string'?v.g.slice(0,80):'',n:typeof v.n==='string'?v.n.slice(0,800):'',d:v.d===true,o:+v.o||0,u:+v.u||0}}
function mergeTodo(r){if(!r||typeof r!=='object')return 0;let n=0;const ri=r.items&&typeof r.items==='object'?r.items:{},rd=r.del&&typeof r.del==='object'?r.del:{};
  for(const id of new Set([...Object.keys(TODO.items),...Object.keys(ri),...Object.keys(TODO.del),...Object.keys(rd)])){if(id.length>40)continue;
    const L=TODO.items[id],R=cleanTodo(ri[id]),del=Math.max(+TODO.del[id]||0,+rd[id]||0),win=R&&(!L||R.u>(L.u||0))?R:L||null,wu=win?win.u||0:-1;
    if(del&&del>wu){if(L){delete TODO.items[id];n++}TODO.del[id]=del}
    else{if(win&&win!==L){TODO.items[id]=win;n++}if(del)TODO.del[id]=del}}
  const old=Date.now()-120*DAY;for(const k in TODO.del)if(TODO.del[k]<old)delete TODO.del[k];
  LS.set('mwh.todo',TODO);return n}
const todoSave=()=>{LS.set('mwh.todo',TODO);onLocalChange()};
const todoList=()=>Object.entries(TODO.items).sort((a,b)=>a[1].o-b[1].o||a[1].u-b[1].u);
function todoAdd(t,g,n,o,d){const id='t'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  TODO.items[id]={t:t.trim().slice(0,300),g:(g||'').trim().slice(0,80),n:(n||'').trim().slice(0,800),d:!!d,o,u:Date.now()};return id}
/* a pasted checklist: '- [ ]' / '[x]' / '☐' lines are tasks, '- ' lines under a task are its notes, other lines are group titles */
function todoParse(txt){const out=[];let g='',last=null;
  for(const raw of String(txt).split(/\r?\n/)){const l=raw.trim();if(!l)continue;
    let m=l.match(/^(?:[-*•]\s*)?\[([ xXvV✓✔]?)\]\s*(.+)$/);
    if(m){last={t:m[2],g,n:'',d:/\S/.test(m[1])};out.push(last);continue}
    m=l.match(/^([☐□☑✅])\s*(.+)$/);
    if(m){last={t:m[2],g,n:'',d:m[1]!=='☐'&&m[1]!=='□'};out.push(last);continue}
    m=l.match(/^[-*•·]\s*(.+)$/);
    if(m){if(last&&last.g===g)last.n+=(last.n?'\n':'')+m[1];else{last={t:m[1],g,n:'',d:false};out.push(last)}continue}
    g=l.replace(/^#+\s*/,'').slice(0,80);last=null}
  return out}
function todoImport(txt){const rows=todoParse(txt),have=new Set(Object.values(TODO.items).map(i=>i.g+'\n'+i.t));let o=Math.max(0,...Object.values(TODO.items).map(i=>i.o||0))+1,k=0;
  for(const r of rows){if(have.has(r.g+'\n'+r.t.slice(0,300)))continue;todoAdd(r.t,r.g,r.n,o++,r.d);k++}
  if(k)todoSave();return [k,rows.length-k]}
function todoLI(id,it){
  if(TD_EDIT===id)return `<li class="td edit" data-td="${id}"><div class="td-ed"><label>할 일<textarea data-tde="t" rows="2" maxlength="300">${esc(it.t)}</textarea></label><label>설명 (선택)<textarea data-tde="n" rows="3" maxlength="800">${esc(it.n)}</textarea></label><label>그룹<input data-tde="g" maxlength="80" value="${esc(it.g)}"></label><div class="acts2"><button type="button" class="btn sm pri" data-tdsave>저장</button><button type="button" class="btn sm" data-tdcancel>취소</button></div></div></li>`;
  return `<li class="td${it.d?' ok':''}" data-td="${id}"><label><input type="checkbox" data-tdck ${it.d?'checked':''}><span>${esc(it.t)}${it.n?`<small>${esc(it.n).replace(/\n/g,'<br>')}</small>`:''}</span></label><span class="td-act"><button type="button" class="td-b" data-tdedit aria-label="수정" title="수정">${picon('pen')}</button><button type="button" class="td-b" data-tddel aria-label="지우기" title="지우기">${picon('x')}</button></span></li>`}
function mineHTML(){const its=todoList(),G=new Map();for(const [id,it] of its){const g=it.g||'그룹 없음';if(!G.has(g))G.set(g,[]);G.get(g).push([id,it])}
  const done=its.filter(([,i])=>i.d).length;
  return `<div class="card pmine-top"><div class="ptop-row"><b>${done} / ${its.length}</b><span>완료</span></div>
    <p>나만 보는 목록이에요. 공개 사이트에는 올라가지 않고 이 기기에 저장돼요. 로그인하면 내 계정으로 동기화되고, 같이 관리 중이면 상대에게도 보여요.</p></div>
  ${TD_UNDO?`<p class="td-undo">'${esc(TD_UNDO.it.t.slice(0,40))}'을(를) 지웠어요. <button type="button" class="linkbtn" data-tdundo>되돌리기</button></p>`:''}
  ${its.length?[...G].map(([g,xs])=>{const k=xs.filter(([,i])=>i.d).length;return `<div class="card pmine-g"><div class="pph-h"><h4>${esc(g)}</h4><span class="pp-c${k===xs.length?' ok':''}">${k}/${xs.length}</span></div><ul class="ck">${xs.map(([id,it])=>todoLI(id,it)).join('')}</ul></div>`}).join('')
    :'<div class="card pmine-g"><p class="pl-empty">아직 할 일이 없어요. 아래에서 하나씩 넣거나, 메모 앱의 체크리스트를 통째로 붙여 넣으세요.</p></div>'}
  <div class="card pmine-add"><h4>할 일 넣기</h4>
    <form id="tdForm" class="td-form"><input id="tdT" maxlength="300" placeholder="예: 국제운전면허증 발급" required aria-label="할 일">
      <select id="tdG" aria-label="그룹">${[...G.keys()].filter(g=>g!=='그룹 없음').map(g=>`<option>${esc(g)}</option>`).join('')}<option value="">새 그룹…</option></select>
      <input id="tdNG" maxlength="80" placeholder="새 그룹 이름 (예: 1월 중)" aria-label="새 그룹 이름"${[...G.keys()].some(g=>g!=='그룹 없음')?' hidden':''}>
      <button class="btn sm pri" type="submit">넣기</button></form>
    <details class="pmine-paste"${its.length?'':' open'}><summary>붙여넣기로 한 번에 넣기</summary>
      <p>메모 앱의 체크리스트를 그대로 붙여 넣으세요. '- [ ]'로 시작하는 줄은 할 일, 그 바로 아래 '- '로 시작하는 줄은 설명, 나머지 줄은 그룹 제목이 돼요. 이미 있는 할 일은 건너뛰어요.</p>
      <textarea id="tdP" rows="8" placeholder="출국 한 달 전&#10;- [ ] 여권 사본 출력&#10;- [ ] 영문 이력서 쓰기&#10;- 카페용 1페이지"></textarea>
      <button type="button" class="btn sm pri" data-tdimport>목록 만들기</button></details></div>`}
function renderMine(){const el=$('#planMine');if(el)el.innerHTML=mineHTML()}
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
$('#v-plan').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();planGo(g.dataset.go);return}
  const d=e.target.closest('[data-day]');if(d){e.preventDefault();planDayGo(d.dataset.day,true);history.replaceState(null,'','#plan/'+d.dataset.day);return}
  const f=e.target.closest('[data-f]');if(f){planFilter(f.dataset.f);return}
  const pf=e.target.closest('[data-pf]');if(pf){planShow('days');planFilter(pf.dataset.pf);history.replaceState(null,'','#plan');requestAnimationFrame(()=>$('#planBody .ptabs').scrollIntoView({block:'start'}));return}
  const li=e.target.closest('li[data-td]'),id=li&&li.dataset.td;
  if(e.target.closest('[data-tdedit]')){TD_EDIT=id;TD_UNDO=null;renderMine();const t=$(`#planMine li[data-td="${id}"] textarea`);t&&t.focus();return}
  if(e.target.closest('[data-tdcancel]')){TD_EDIT='';renderMine();return}
  if(e.target.closest('[data-tdsave]')){const v=k=>li.querySelector(`[data-tde="${k}"]`).value.trim();if(!v('t')){toast('할 일을 적어 주세요');return}
    Object.assign(TODO.items[id],{t:v('t').slice(0,300),n:v('n').slice(0,800),g:v('g').slice(0,80),u:Date.now()});TD_EDIT='';todoSave();renderMine();return}
  if(e.target.closest('[data-tddel]')){const it=TODO.items[id];if(!it)return;TD_UNDO={id,it:{...it}};delete TODO.items[id];TODO.del[id]=Date.now();todoSave();renderMine();return}
  if(e.target.closest('[data-tdundo]')&&TD_UNDO){const {id:i,it}=TD_UNDO;TODO.items[i]={...it,u:Date.now()};delete TODO.del[i];TD_UNDO=null;todoSave();renderMine();return}
  if(e.target.closest('[data-tdimport]')){const ta=$('#tdP'),[k,skip]=todoImport(ta.value);
    if(!k&&!skip){toast("넣을 할 일을 찾지 못했어요. '- [ ]'로 시작하는 줄이 있는지 확인하세요");return}
    TD_UNDO=null;renderMine();toast(`할 일 ${k}개를 넣었어요${skip?` (이미 있는 ${skip}개는 건너뜀)`:''}`)}});
$('#v-plan').addEventListener('change',e=>{
  if(e.target.matches('[data-tdck]')){const li=e.target.closest('li[data-td]'),it=li&&TODO.items[li.dataset.td];if(!it)return;it.d=e.target.checked;it.u=Date.now();todoSave();renderMine();return}
  if(e.target.id==='tdG'){$('#tdNG').hidden=!!e.target.value;if(!e.target.value)$('#tdNG').focus();return}
  const k=e.target.dataset&&e.target.dataset.ck;if(!k)return;setCheck(k,e.target.checked);
  const li=e.target.closest('li');if(li){li.classList.toggle('ok',e.target.checked);const b=li.querySelector('.ckby');if(b)b.remove();if(e.target.checked&&SPACE){const s=li.querySelector('small');s&&s.insertAdjacentHTML('afterend',ckBy(k))}}
  planHead()});
$('#v-plan').addEventListener('submit',e=>{if(e.target.id!=='tdForm')return;e.preventDefault();const t=$('#tdT').value.trim();if(!t)return;
  const g=$('#tdG').value||$('#tdNG').value.trim(),o=Math.max(0,...Object.values(TODO.items).map(i=>i.o||0))+1;todoAdd(t,g,'',o,false);TD_UNDO=null;todoSave();renderMine();
  const f=$('#tdT');f&&f.focus()});
$('#planDate').addEventListener('change',e=>{const v=e.target.value;LS.set('mwh.arrive',/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'');renderPlan()});
