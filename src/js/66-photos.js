/* ---------- photos: the poster's own photos from the original post, shown as they are ----------
   The app never describes, labels or guesses what is in a photo; it only shows what the post itself attached. */
const PH_RE=/^(?:https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[a-z0-9.-]+\/o\/listings%2F(?:housing|jobs)%2F[^?#\s"'<>]+\?alt=media&token=[0-9a-f-]{36}|https:\/\/assets\.flatmatefinders\.com\.au\/images\/[0-9a-f]{32})$/;
const FFI='https://assets.flatmatefinders.com.au/images/',phSrc=(u,w)=>u.startsWith(FFI)?u+'?optimize=low&width='+w:u;
const CHL=sv('<path d="M15 18l-6-6 6-6"/>',22),CHR=sv('<path d="M9 18l6-6-6-6"/>',22);
const photosOf=x=>Array.isArray(x&&x.img)?x.img.filter(u=>typeof u==='string'&&PH_RE.test(u)).slice(0,12):[];
function photoBadge(x){const n=photosOf(x).length;return n?`<span class="badge n">사진 ${n}</span>`:''}
function photosHTML(x){const ps=photosOf(x);if(!ps.length)return '';
  return `<section class="photos${ps.length===1?' one':''}" aria-label="원문 사진"><div class="ph-h"><b>원문 사진 ${x.imgN>ps.length?`${x.imgN}장 중 ${ps.length}장`:ps.length+'장'}</b><span>${esc(SRCN[x.src]||'원문')} 글에 올라온 그대로 · 눌러서 크게 보기</span></div>
  <div class="ph-strip">${ps.map((u,i)=>`<button type="button" class="ph" data-ph="${i}" aria-label="사진 ${i+1}/${ps.length} 크게 보기"><img src="${esc(phSrc(u,480))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></button>`).join('')}</div>
  <p class="ph-fail" hidden>사진을 불러오지 못했어요. <a href="${U(x.url)}" target="_blank" rel="noopener">원문에서 보기</a></p></section>`}
let LB=null;
function bindPhotos(x){const s=$('#detail .photos');if(!s)return;const ps=photosOf(x);
  s.addEventListener('error',e=>{const b=e.target.closest&&e.target.closest('.ph');if(!b)return;b.hidden=true;if(![...s.querySelectorAll('.ph')].some(z=>!z.hidden)){s.querySelector('.ph-strip').hidden=true;s.querySelector('.ph-fail').hidden=false}},true);
  s.addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(b)openLB(ps,+b.dataset.ph,x,b)})}
function openLB(ps,i,x,from){closeLB();const el=document.createElement('div');el.className='lbox';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','사진 크게 보기');
  el.innerHTML=`<div class="lb-top"><span class="n" aria-live="polite"></span><a href="${U(x.url)}" target="_blank" rel="noopener">원문 보기</a><button type="button" class="lb-x" aria-label="사진 닫기">${I.x}</button></div>
  <div class="lb-track">${ps.map((u,k)=>`<figure><img src="${esc(phSrc(u,1200))}" alt="" decoding="async" referrerpolicy="no-referrer"${Math.abs(k-i)>1?' loading="lazy"':''}></figure>`).join('')}</div>
  ${ps.length>1?`<button type="button" class="lb-nav lb-prev" aria-label="이전 사진">${CHL}</button><button type="button" class="lb-nav lb-next" aria-label="다음 사진">${CHR}</button>`:''}
  <p class="lb-cap">${esc(SRCN[x.src]||'원문')}에 올라온 사진 그대로예요. 사진 내용은 앱이 판단하지 않아요.</p>`;
  document.body.appendChild(el);const tr=el.querySelector('.lb-track'),n=el.querySelector('.n');
  const cur=()=>Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth)),show=()=>{n.textContent=`${cur()+1} / ${ps.length}`};
  const go=k=>tr.scrollTo({left:Math.max(0,Math.min(ps.length-1,k))*tr.clientWidth,behavior:'smooth'});
  tr.addEventListener('scroll',()=>requestAnimationFrame(show),{passive:true});
  tr.addEventListener('error',e=>{const f=e.target.closest&&e.target.closest('figure');if(f)f.innerHTML='<span class="lb-err">이 사진은 불러오지 못했어요</span>'},true);
  el.querySelector('.lb-x').onclick=()=>closeLB();const p=el.querySelector('.lb-prev');if(p){p.onclick=()=>go(cur()-1);el.querySelector('.lb-next').onclick=()=>go(cur()+1)}
  LB={el,go,cur,from};history.pushState({...(history.state||{}),lb:1},'');tr.scrollLeft=i*tr.clientWidth;show();el.querySelector('.lb-x').focus()}
function closeLB(popped){if(!LB)return;const f=LB.from;LB.el.remove();LB=null;if(f&&f.isConnected)f.focus();
  if(popped!==true&&history.state&&history.state.lb)history.back()}
addEventListener('popstate',()=>{if(LB)closeLB(true)});
addEventListener('keydown',e=>{if(!LB)return;const k=e.key;
  if(k==='Escape'){e.stopPropagation();closeLB()}else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();LB.go(LB.cur()+(k==='ArrowRight'?1:-1))}
  else if(k==='Tab'){const f=[...LB.el.querySelectorAll('a,button')].filter(b=>b.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}},true);
