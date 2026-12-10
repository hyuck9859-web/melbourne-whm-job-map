/* ---------- helpers ---------- */
const md=d=>{const[,m,dd]=d.split('-');return +m+'/'+ +dd};
function ago(d){const n=Math.floor((Date.now()-MEL(d+'T12:00:00+11:00'))/864e5);return n<=0?'오늘':n+'일 전'}
function hav(a,b){const R=6371,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lon-a.lon);const s=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(s))}
const stars=r=>`<span class="stars" style="--r:${r}" aria-hidden="true"><i></i></span>`;
const rating=p=>p.g?`<span class="rt"><b>${p.g[0].toFixed(1)}</b>${stars(p.g[0])}<span>(${p.g[1].toLocaleString('en-US')})</span></span>`:'';
function melNow(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Australia/Melbourne',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const g=t=>parts.find(x=>x.type===t).value;return{d:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(g('weekday')),m:+g('hour')*60+ +g('minute'),hm:g('hour')+':'+g('minute')}}
const tm=s=>+s.slice(0,2)*60+ +s.slice(2);
const hhmm=m=>{m=((m%1440)+1440)%1440;return m===0?'자정':String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const fmtR=r=>{const[a,b]=r.split('-');return a.slice(0,2)+':'+a.slice(2)+'–'+(b==='2400'?'24:00':b.slice(0,2)+':'+b.slice(2))};
function ivs(h){const o=[];h.split('|').forEach((s,d)=>{if(s==='x')return;s.split(',').forEach(r=>{let[a,b]=r.split('-').map(tm);if(b<=a)b+=1440;o.push([d*1440+a,d*1440+b])})});return o}
function openState(p){if(!p.h)return null;const n=melNow(),w=n.d*1440+n.m,W=10080,list=ivs(p.h);
  for(const[a,b]of list)for(const k of[0,-W])if(a+k<=w&&w<b+k){const left=b+k-w;return{open:true,txt:`<span class="open">영업 중</span> · ${left<=60?'곧 ':''}${hhmm(b)} 종료`}}
  let best=Infinity;for(const[a]of list)for(const k of[0,W])if(a+k>w&&a+k<best)best=a+k;
  if(best===Infinity)return{open:false,txt:'<span class="shut">영업 정보 없음</span>'};
  const day=Math.floor(best/1440)%7;return{open:false,txt:`<span class="shut">영업 종료</span> · ${day===n.d?'':DAYS[day]+'요일 '}${hhmm(best)} 시작`}}
const isOpen=p=>!!openState(p)?.open;
