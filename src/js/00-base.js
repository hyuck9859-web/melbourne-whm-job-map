(()=>{
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HB='https://hojubada.com/jobs/';
const WO='https://whatson.melbourne.vic.gov.au';
const KT=WO+'/article/your-guide-to-melbournes-unofficial-koreatown';
const DN='https://careers.delawarenorth.com/';
const PAGES='https://hyuck9859-web.github.io/melbourne-whm-job-map/';
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
const CAN=!/claude|anthropic/i.test(location.hostname);
const rep=(s,n)=>Array(n).fill(s).join('|');
const CATS={kr:{n:'한식당·주점',c:'#c9303a'},cf:{n:'카페',c:'#7b4a26'},ev:{n:'이벤트·리조트',c:'#0074e2'},sh:{n:'리테일·뷰티',c:'#df843f'},cu:{n:'갤러리·문화',c:'#a24bbf'}};
const DAYS=['월','화','수','목','금','토','일'];
