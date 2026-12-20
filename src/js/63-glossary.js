/* ---------- 어려운 말 툴팁 ----------
   Hard words in the guide and 준비·2주 플랜 get a dotted underline; a mouse hover, keyboard focus or a tap shows what
   they mean. The words and meanings come from the guide's '모르는 말 풀이' lists (.gwords dt/dd), so there is one place
   to edit them: a dt's own text (split at '·') and its data-also names ('|' between them) are what gets matched.
   Only the first use of a word in each list item or paragraph is marked, and never inside links, buttons, headings,
   the glossary itself or the person's own list (#planMine). Rendering stays as it is: a MutationObserver marks
   whatever the guide and the plan draw. */
const GL=new Map();
for(const d of $$('.gwords dl>div')){const dt=d.querySelector('dt'),dd=d.querySelector('dd');if(!dt||!dd)continue;
  const t=[...dt.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('').trim(),sm=dt.querySelector('small'),e={t,en:sm?sm.textContent.trim():'',d:dd.textContent.trim()};
  for(const w of [...t.split('·'),...(dt.dataset.also||'').split('|')].map(x=>x.trim()).filter(Boolean))if(!GL.has(w))GL.set(w,e)}
/* a Korean word may take a particle (본드는, RTBA에) but not run into another word (빌려, 체크리스트, 슈퍼마켓) */
const GL_PART='(?:으로|에서|에게|까지|부터|처럼|보다|이나|이랑|이에요|예요|이고|이면|은|는|이|가|을|를|에|의|로|와|과|도|만|나|랑|면|요)?',
  GL_RE=new RegExp(`(^|[^가-힣A-Za-z0-9])(${[...GL.keys()].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(/[가-힣]$/.test(w)?`(?=${GL_PART}(?![가-힣]))`:'(?![A-Za-z0-9])')).join('|')})`,'g'),
  GL_SKIP='a,button,input,textarea,select,pre,code,script,style,svg,h1,h2,h3,h4,.gwords,.gnote,.pill,.badge,.ptl,.gseg,.ckby,.fx-src,#planMine,.gtip',
  GL_BLOCK='li,p,td,dd,figcaption,summary,.gst-s';
function glText(n,used){const s=n.data;let m,last=0,f=null;GL_RE.lastIndex=0;
  while((m=GL_RE.exec(s))){const w=m[2],k=GL.get(w).t;if(used.has(k))continue;used.add(k);
    const at=m.index+m[1].length,b=document.createElement('button');b.type='button';b.className='tt';b.dataset.g=w;b.textContent=w;b.setAttribute('aria-expanded','false');
    (f=f||document.createDocumentFragment()).append(s.slice(last,at),b);last=at+w.length}
  if(f){f.append(s.slice(last));n.replaceWith(f)}}
function glossify(root){if(!GL.size||!root||root.nodeType!==1||root.closest(GL_SKIP))return;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(GL_SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),list=[],used=new Map();
  for(let n;(n=tw.nextNode());)if(/[가-힣A-Za-z]{2}/.test(n.data))list.push(n);
  for(const n of list){const b=n.parentElement.closest(GL_BLOCK)||root;let u=used.get(b);
    if(!u){u=new Set([...b.querySelectorAll('.tt')].map(x=>(GL.get(x.dataset.g)||{}).t));used.set(b,u)}
    glText(n,u)}}
/* our own changes come back here once and find nothing new, so this settles */
new MutationObserver(ms=>{const S=new Set();for(const m of ms)for(const x of m.addedNodes){const e=x.nodeType===1?x:x.parentElement;if(e&&!e.classList.contains('tt'))S.add(e)}
  for(const e of S)if(e.isConnected&&![...S].some(o=>o!==e&&o.contains(e)))glossify(e)}).observe($('#v-guide'),{childList:true,subtree:true});
new MutationObserver(ms=>{for(const m of ms)for(const x of m.addedNodes){const e=x.nodeType===1?x:x.parentElement;if(e&&e.isConnected&&!e.classList.contains('tt'))glossify(e)}}).observe($('#v-plan'),{childList:true,subtree:true});
glossify($('#v-guide'));glossify($('#v-plan'));
/* one shared tooltip: hover with a mouse, tab to it, or tap (tap again or anywhere else to close) */
const GTIP=document.createElement('div');GTIP.className='gtip';GTIP.id='gtip';GTIP.setAttribute('role','tooltip');GTIP.hidden=true;document.body.append(GTIP);
let GT_CUR=null,GT_PIN=false,GT_T=0;
function tipShow(b,pin){const e=GL.get(b.dataset.g);if(!e)return;clearTimeout(GT_T);if(GT_CUR&&GT_CUR!==b)tipHide();
  GT_CUR=b;GT_PIN=pin;b.setAttribute('aria-expanded','true');b.setAttribute('aria-describedby','gtip');
  GTIP.innerHTML=`<b>${esc(e.t)}</b>${e.en?`<small>${esc(e.en)}</small>`:''}<span>${esc(e.d)}</span>`;GTIP.hidden=false;
  const r=b.getBoundingClientRect(),w=GTIP.offsetWidth,h=GTIP.offsetHeight,vw=document.documentElement.clientWidth;
  let y=r.bottom+8;if(y+h>innerHeight-8&&r.top-h-8>8)y=r.top-h-8;
  GTIP.style.left=Math.round(Math.min(Math.max(8,r.left+r.width/2-w/2),vw-w-8))+'px';GTIP.style.top=Math.round(y)+'px'}
function tipHide(){clearTimeout(GT_T);if(!GT_CUR)return;GT_CUR.setAttribute('aria-expanded','false');GT_CUR.removeAttribute('aria-describedby');GT_CUR=null;GT_PIN=false;GTIP.hidden=true}
/* capture: a word inside a checklist label or a step's summary must not tick the box or fold the step */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.tt');
  if(b){e.preventDefault();e.stopPropagation();if(GT_CUR===b&&GT_PIN)tipHide();else tipShow(b,true);return}
  if(GT_CUR)tipHide()},true);
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('.tt');
  if(b&&b!==GT_CUR){clearTimeout(GT_T);GT_T=setTimeout(()=>tipShow(b,false),120)}});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('.tt');
  if(b&&!b.contains(e.relatedTarget)){clearTimeout(GT_T);if(GT_CUR===b&&!GT_PIN)GT_T=setTimeout(tipHide,120)}});
document.addEventListener('focusin',e=>{const b=e.target.closest&&e.target.closest('.tt');if(b&&b.matches(':focus-visible'))tipShow(b,false)});
document.addEventListener('focusout',e=>{if(GT_CUR&&e.target===GT_CUR&&!GT_PIN)tipHide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&GT_CUR){const b=GT_CUR;tipHide();b.focus()}});
addEventListener('scroll',()=>{if(GT_CUR)tipHide()},{passive:true,capture:true});
addEventListener('resize',tipHide);addEventListener('hashchange',tipHide);
