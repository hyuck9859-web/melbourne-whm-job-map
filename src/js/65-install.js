/* ---------- install as an app (PWA): GitHub Pages only, not inside the Claude artifact ----------
   One sheet with the steps for each kind of device, opened from the header button, the bottom banner, the guide card,
   or a link ending in ?install=1 (the QR code and the "open in browser" hand-off use it).
   Chrome/Edge/Samsung on Android and Chrome/Edge on PC say when the page can be installed (beforeinstallprompt):
   there the sheet has a one-tap install button. iPhone, Mac Safari and in-app browsers have no such event, so they get steps. */
/* ?uatest=ios|kakao|insta|android|samsung|mac|firefox works on localhost only: to check each device's steps without that device */
const UAT={ios:'iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile Safari/604.1',kakao:'iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 KAKAOTALK 10.8.0',
  insta:'iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0',android:'Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
  samsung:'Linux; Android 14; SM-S921N) AppleWebKit/537.36 SamsungBrowser/27.0 Chrome/125.0 Mobile Safari/537.36',mac:'Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.5 Safari/605.1.15',firefox:'Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'}[location.hostname==='localhost'&&new URLSearchParams(location.search).get('uatest')||''];
const PWA_OK=/github\.io$|^localhost$/.test(location.hostname),UA_=UAT?'Mozilla/5.0 ('+UAT:navigator.userAgent;
const STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const IOS=/iPhone|iPad|iPod/.test(UA_)||(!UAT&&navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),ANDROID=/Android/i.test(UA_);
const INAPP=(UA_.match(/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|DaumApps|everytimeApp|BAND\//i)||[''])[0];
const INAPP_N=/KAKAOTALK/i.test(INAPP)?'카카오톡':/Instagram/i.test(INAPP)?'인스타그램':/FBA/.test(INAPP)?'페이스북':/Line/.test(INAPP)?'라인':/NAVER/.test(INAPP)?'네이버 앱':/Daum/.test(INAPP)?'다음 앱':INAPP?'이 앱':'';
const PLAT=IOS?'ios':ANDROID?'android':'pc';
const BROW=IOS?(/CriOS|EdgiOS|FxiOS|OPiOS/.test(UA_)?'other':'safari'):/SamsungBrowser/.test(UA_)?'samsung':/Firefox/.test(UA_)?'firefox'
  :/Macintosh/.test(UA_)&&/Safari/.test(UA_)&&!/Chrome|Chromium|Edg|OPR/.test(UA_)?'macsafari':'chrome';
let INSTP=null,ITAB=PLAT;
/* iPhone zooms the whole page when a field smaller than 16px gets focus (the filter menus are 13px). maximum-scale=1
   stops that zoom; iOS still lets people pinch-zoom, so nothing is taken away there. Not applied on Android, where it would. */
if(IOS&&!UAT){const m=document.querySelector('meta[name=viewport]');if(m&&!/maximum-scale/.test(m.content))m.content+=', maximum-scale=1'}
if(PWA_OK&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* where "open in your browser" can be done for the user: KakaoTalk on iPhone has a scheme for it, Android can hand the
   page to Chrome, LINE reads a query flag. Instagram/Facebook on iPhone have none, so those get the menu steps. */
function extURL(){const u=PAGES+'?install=1';
  if(ANDROID)return'intent://'+u.replace(/^https:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end';
  if(/KAKAOTALK/i.test(INAPP))return'kakaotalk://web/openExternal?url='+encodeURIComponent(u);
  if(/Line\//.test(INAPP))return u+'&openExternalBrowser=1';
  return''}
const G={share:sv('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',15),
  dots:sv('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',15),
  kebab:sv('<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',15),
  burger:sv('<path d="M4 7h16M4 12h16M4 17h16"/>',15),plus:sv('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',15),
  inst:sv('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7v6M9 10.5l3 3 3-3M8 21h8"/>',15),
  dl:sv('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',16)};
const KEY=(ic,t)=>`<span class="key">${ic||''}${t?`<span>${t}</span>`:''}</span>`;
const OL=xs=>`<ol class="isteps">${xs.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const NOTE=t=>`<p class="inote">${t}</p>`;

/* on a PC, every tab ends with a QR code: point the phone's camera at it to open this page there */
const QR=tab=>PLAT!=='pc'?'':`<div class="iqr"><img src="icons/qr-app.svg" alt="휴대폰에서 이 사이트를 여는 QR 코드" width="132" height="132"><div><b>${tab==='pc'?'휴대폰에도 설치하기':'휴대폰 카메라로 찍어 열기'}</b><span>휴대폰 카메라로 찍으면 이 사이트가 열리고, 그 휴대폰에 맞는 설치 방법이 나와요.</span></div></div>`;
function instPanel(tab){return instSteps(tab)+QR(tab)}
function instSteps(tab){const here=tab===PLAT&&!STANDALONE,go=here&&INSTP?`<button class="btn pri ibig" type="button" data-i="now">${G.dl}<span>앱 다운로드</span></button>`+NOTE('누르면 브라우저의 설치 창이 떠요. \'설치\'를 누르면 끝이에요.'):'';
  if(tab==='ios'){const other=here&&BROW==='other',n=Object.keys(saved).length;
    /* iPhone keeps a home-screen app's data apart from Safari's: records saved before installing stay in Safari */
    const carry=here&&n?`<div class="iwarn"><b>사파리에 저장한 기록 ${n}개는 앱으로 넘어가지 않아요</b><span>아이폰은 사파리와 설치한 앱이 저장 공간을 따로 써요. 백업 파일을 받아 두고, 앱에서 '내 이력서' → '백업 파일 불러오기'로 옮기세요.</span><div class="irow"><button class="btn sm" type="button" data-i="backup">백업 파일 받기</button></div></div>`:'';
    if(other)return OL([`주소창의 ${KEY(G.share,'공유')} 버튼을 누르세요.`,`${KEY(G.plus,'홈 화면에 추가')}를 누르세요.`])
      +NOTE('메뉴에 없으면 사파리에서 이 링크를 열어 주세요. 아이폰은 사파리가 가장 확실해요.')+`<button class="btn sm" type="button" data-i="copy">링크 복사</button>`+carry;
    const mk1=`<div class="mk" aria-hidden="true"><div class="mk-bar"><span class="mk-k">‹</span><span class="mk-url">hyuck9859-web.github.io</span><span class="mk-k hl">${G.dots}</span></div><div class="mk-pop"><span>${G.share}공유</span></div></div>`;
    const mk2=`<div class="mk" aria-hidden="true"><div class="mk-list"><span>복사</span><span>즐겨찾기에 추가</span><span class="hl">홈 화면에 추가 ${G.plus}</span></div></div>`;
    const mk3=`<div class="mk" aria-hidden="true"><div class="mk-dlg"><div class="mk-top"><span>취소</span><b>홈 화면에 추가</b><span class="hl">추가</span></div><div class="mk-app"><img src="icons/icon-192.png" alt="" width="22" height="22">멜번 잡·집</div><div class="mk-tgl">웹 앱으로 열기<i></i></div></div></div>`;
    const ST=(m,tt,s)=>`<li class="istep">${m}<div><b>${tt}</b>${s?`<span>${s}</span>`:''}</div></li>`;
    return `<ol class="isteps pic">${ST(mk1,`주소창 옆 ${KEY(G.dots)}를 누르고 ${KEY(G.share,'공유')}`,'iOS 18 이하는 화면 아래 가운데의 공유 버튼이에요.')
      +ST(mk2,`아래로 내려 ${KEY(G.plus,'홈 화면에 추가')}`,'안 보이면 목록 맨 아래 \'더 보기\'나 \'편집\'에서 찾을 수 있어요.')
      +ST(mk3,`'웹 앱으로 열기' 켜고 '추가'`,'홈 화면에 생긴 아이콘으로 열면 앱처럼 열려요.')}</ol>`
      +NOTE('사파리에서는 7일 넘게 열지 않으면 저장한 기록이 지워질 수 있어요. 홈 화면 앱은 그렇지 않아서 설치해 두는 게 좋아요. 아이패드도 같아요.')+carry}
  if(tab==='android'){const b=here?BROW:'chrome';
    return go+(b==='samsung'?OL([`아래쪽 ${KEY(G.burger,'메뉴')}를 누르세요.`,`'현재 페이지 추가'(또는 '페이지 추가')를 누르고 '홈 화면'을 고르세요.`])+NOTE('주소창에 설치 아이콘이 보이면 그걸 눌러도 돼요.')
      :b==='firefox'?OL([`오른쪽 ${KEY(G.kebab,'메뉴')}를 누르세요.`,`'설치' 또는 '홈 화면에 추가'를 누르세요.`])
      :OL([`크롬 오른쪽 위 ${KEY(G.kebab,'메뉴')}를 누르세요.`,`'앱 설치' 또는 '홈 화면에 추가'를 누르세요.`,`'설치'를 누르면 홈 화면에 아이콘이 생겨요.`])
      +(here?'':NOTE('삼성 인터넷은 아래쪽 메뉴 → \'현재 페이지 추가\' → \'홈 화면\'이에요.')))}
  const b=here?BROW:'chrome';
  return go+(b==='macsafari'?OL([`메뉴 막대의 '파일'을 누르세요. 툴바의 ${KEY(G.share,'공유')} 버튼도 돼요.`,`'Dock에 추가'를 누르고 '추가'를 누르세요.`])+NOTE('macOS 14(소노마) 이상에서 돼요. 크롬·엣지로 열어도 설치할 수 있어요.')
    :b==='firefox'?NOTE('PC용 파이어폭스는 앱 설치를 지원하지 않아요. 크롬이나 엣지로 이 링크를 열어 주세요.')+`<button class="btn sm" type="button" data-i="copy">링크 복사</button>`
    :OL([`주소창 오른쪽 끝의 ${KEY(G.inst,'설치')} 아이콘을 누르세요.`,`안 보이면 ${KEY(G.kebab)} 또는 ${KEY(G.dots)} 메뉴에서 '앱'이나 '설치'가 들어간 항목을 누르세요.`,`설치하면 시작 메뉴·Dock에서 따로 된 창으로 열려요.`])
      +(here?'':NOTE('맥 사파리는 \'파일\' 메뉴 → \'Dock에 추가\'예요.')))
    +(here?'':'')}

/* other: running as the app already, show the steps for setting up another device */
function openInstall(other){if(!PWA_OK){window.open(PAGES+'?install=1','_blank','noopener');return}
  if(STANDALONE&&!other){toast('이미 앱으로 열려 있어요');return}
  const el=$('#instSheet'),ext=!other&&INAPP&&extURL();
  el.innerHTML=`<div class="isheet" role="dialog" aria-modal="true" aria-labelledby="instT">
    <div class="ihead"><img src="icons/icon-192.png" alt="" width="44" height="44"><div><b id="instT">${other?'다른 기기에 설치':'앱 다운로드'}</b><span>${other?'설치할 기기에서 이 사이트를 열고 아래 방법을 따라 하세요. 링크를 복사해 보내도 돼요.':'홈 화면 아이콘으로 바로 열고, 인터넷이 없어도 마지막 공고·매물을 볼 수 있어요. 새 데이터는 저절로 받아요.'}</span></div>
      <button class="iconbtn" type="button" data-i="close" aria-label="닫기">${I.x}</button></div>
    ${INAPP&&!other?`<div class="iwarn"><b>${INAPP_N} 안에서 열려 있어서 설치할 수 없어요</b><span>사파리·크롬 같은 기본 브라우저로 연 다음 설치하세요.${ext?'':IOS?` 오른쪽 아래나 위의 ${KEY(G.share)}·${KEY(G.dots)} 버튼에서 '사파리로 열기'(또는 '브라우저로 열기')를 누르세요.`:` 오른쪽 위 ${KEY(G.kebab)} 메뉴에서 '다른 브라우저로 열기'를 누르세요.`}</span>
      <div class="irow">${ext?`<a class="btn sm pri" href="${esc(ext)}">기본 브라우저로 열기</a>`:''}<button class="btn sm" type="button" data-i="copy">링크 복사</button></div></div>`:''}
    <div class="seg itabs" role="tablist" aria-label="기기 종류">${[['ios','아이폰·아이패드'],['android','안드로이드'],['pc','PC·맥']].map(([k,l])=>`<button type="button" role="tab" data-t="${k}" aria-selected="${k===ITAB}">${l}${k===PLAT&&!other?' <small>지금 기기</small>':''}</button>`).join('')}</div>
    <div class="ibody" role="tabpanel">${instPanel(ITAB)}</div>
    ${other?'<button class="btn sm" type="button" data-i="copy">링크 복사</button>':''}<p class="ifoot">기기마다 따로 설치해요. 저장한 공고와 지원 기록은 로그인하거나 '내 이력서'의 백업 파일로 옮길 수 있어요.</p></div>`;
  el.hidden=false;document.body.classList.add('noscroll');$('#inst').hidden=true;
  requestAnimationFrame(()=>{const f=el.querySelector('[data-i="now"]')||el.querySelector('[data-i="close"]');f&&f.focus()})}
function closeInstall(){const el=$('#instSheet');if(el.hidden)return;
  if(IOS&&!INAPP&&!STANDALONE)LS.set('mwh.inst',Date.now()+7*864e5);   // iPhone has no install event: rest the banner a week once the steps were seen
 el.hidden=true;el.innerHTML='';document.body.classList.remove('noscroll');
  const b=$('#instHead');if(b&&!b.hidden)b.focus()}
async function installNow(){const p=INSTP;if(!p){openInstall();return}INSTP=null;closeInstall();$('#inst').hidden=true;p.prompt();
  const r=await p.userChoice.catch(()=>({outcome:''}));if(r.outcome!=='accepted')LS.set('mwh.inst',Date.now()+14*864e5);syncInstUI()}
$('#instSheet').addEventListener('click',e=>{if(e.target.id==='instSheet')return closeInstall();
  const t=e.target.closest('[data-t]');if(t){ITAB=t.dataset.t;e.currentTarget.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-selected',b===t));e.currentTarget.querySelector('.ibody').innerHTML=instPanel(ITAB);return}
  const a=e.target.closest('[data-i]');if(!a)return;
  if(a.dataset.i==='close')closeInstall();else if(a.dataset.i==='backup')exportBackup();else if(a.dataset.i==='now')installNow();else if(a.dataset.i==='copy')copy(PAGES+'?install=1','링크를 복사했어요 — 사파리나 크롬 주소창에 붙여 넣으세요')});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#instSheet').hidden)closeInstall()});

/* the small banner: once, a few seconds after the page opens; "닫기" hides it for two weeks */
function showBanner(){const el=$('#inst'),snooze=LS.get('mwh.inst','');
  if(!PWA_OK||STANDALONE||snooze==='done'||(typeof snooze==='number'&&Date.now()<snooze)||(snooze==='later'))return;
  if(!INSTP&&PLAT==='pc')return;               // PC without a one-tap install: the header button is enough
  const ext=INAPP&&extURL();
  el.innerHTML=`<img src="icons/icon-192.png" alt="" width="40" height="40"><div><b>${INAPP?'브라우저에서 열면 앱으로 받을 수 있어요':'멜번 잡·집 앱'}</b><span>${INAPP?`${INAPP_N} 안에서는 설치할 수 없어요.`:'홈 화면 아이콘으로 바로 열고, 인터넷 없이도 봐요.'}</span></div>`
    +(INAPP&&ext?`<a class="btn sm pri" href="${esc(ext)}">브라우저로 열기</a>`:`<button class="btn sm pri" type="button" data-b="${INSTP?'now':'how'}">${G.dl}다운로드</button>`)
    +`<button class="iconbtn" type="button" data-b="x" aria-label="닫기">${I.x}</button>`;
  el.hidden=false}
$('#inst').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;
  if(b.dataset.b==='x'){$('#inst').hidden=true;LS.set('mwh.inst',Date.now()+14*864e5)}else if(b.dataset.b==='now')installNow();else openInstall()});

/* header button and guide card follow the state: hidden once running as the app */
function syncInstUI(){const hb=$('#instHead'),card=$('.instcard');
  if(hb)hb.hidden=STANDALONE;
  if(card){const s=card.querySelector('span'),b=card.querySelector('button');
    if(STANDALONE){s.textContent='지금 앱으로 열려 있어요. 다른 기기에도 설치하려면 그 기기에서 이 사이트를 열거나 아래 방법을 보세요.';b.textContent='다른 기기 설치 방법'}
    else{s.textContent=INSTP?'버튼 한 번이면 홈 화면에 설치돼요. 인터넷이 없어도 마지막 공고·매물을 볼 수 있어요.':'아이폰·안드로이드·PC 모두 받을 수 있어요. 지금 기기에 맞는 방법을 보여 드려요.';b.textContent='앱 다운로드'}}}
$('#instHead').onclick=()=>{if(INSTP)installNow();else openInstall()};
$('#instOpen').onclick=()=>{if(STANDALONE)openInstall(true);else if(INSTP)installNow();else openInstall()};

addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTP=e;syncInstUI();if(!$('#instSheet').hidden&&ITAB===PLAT)$('#instSheet .ibody').innerHTML=instPanel(ITAB)});
addEventListener('appinstalled',()=>{INSTP=null;LS.set('mwh.inst','done');$('#inst').hidden=true;closeInstall();toast('설치했어요 — 홈 화면이나 앱 목록에서 열어 보세요')});
syncInstUI();
if(/[?&]install(=|&|$)/.test(location.search)||location.hash==='#install'){
  history.replaceState(null,'',location.pathname+(location.hash==='#install'?'':location.hash));setTimeout(openInstall,300)}
else setTimeout(showBanner,4000);
addEventListener('hashchange',()=>{if(location.hash==='#install'){history.replaceState(null,'','#'+MODE);route();openInstall()}});
