/* ---------- map engine: Google Maps embed frames + own pins, draggable ---------- */
const MAP=(()=>{
  const el=$('#map'),fr=$('#frames'),pinsEl=$('#pins'),bar=$('#loadbar');
  const TS=256,ZMIN=11,ZMAX=19;
  const CAN=!/claude|anthropic/i.test(location.hostname);
  let lastZ=null,zt=0,W=0,H=0,cam={lat:-37.8155,lon:144.963,z:14},frames=[],pins={},home,sel=null,anim=0;
  const wx=(lon,z)=>(lon+180)/360*TS*2**z;
  const wy=(lat,z)=>{const s=Math.sin(lat*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*TS*2**z};
  const lonOf=(x,z)=>x/(TS*2**z)*360-180;
  const latOf=(y,z)=>{const n=Math.PI-2*Math.PI*y/(TS*2**z);return 180/Math.PI*Math.atan(Math.sinh(n))};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const scr=(lat,lon)=>[W/2+wx(lon,cam.z)-wx(cam.lon,cam.z),H/2+wy(lat,cam.z)-wy(cam.lat,cam.z)];
  const ll=(sx,sy)=>[latOf(wy(cam.lat,cam.z)+sy-H/2,cam.z),lonOf(wx(cam.lon,cam.z)+sx-W/2,cam.z)];
  function setCenterSoThat(lat,lon,sx,sy,z){cam.z=z;cam.lon=lonOf(wx(lon,z)-(sx-W/2),z);cam.lat=latOf(wy(lat,z)-(sy-H/2),z)}
  function draw(){if(!W)return;
    for(const f of frames){const[x,y]=scr(f.lat,f.lon),s=2**(cam.z-f.z);f.el.style.transform=`translate(${x-f.w/2}px,${y-f.h/2}px) scale(${s})`}
    for(const id in pins){const p=pins[id];if(p.el.hidden)continue;const[x,y]=scr(p.lat,p.lon);p.el.style.transform=`translate(${Math.round(x-p.ax)}px,${Math.round(y-p.ay)}px)`}
    if(home){const[x,y]=scr(HOME.lat,HOME.lon);home.style.transform=`translate(${Math.round(x-12)}px,${Math.round(y-12)}px)`}
    pinsEl.classList.toggle('showlb',cam.z>=16.5);pinsEl.classList.toggle('z15',cam.z>=14.5);
    const zi=Math.round(cam.z);if(zi!==lastZ){lastZ=zi;clearTimeout(zt);zt=setTimeout(()=>onMapZoom(),90)}
    $('#gmLink').href=`https://www.google.com/maps/@${cam.lat.toFixed(5)},${cam.lon.toFixed(5)},${Math.round(cam.z)}z`}
  /* frames */
  function covered(){const f=frames[frames.length-1];if(!f||f.z!==Math.round(cam.z))return false;const[x,y]=scr(f.lat,f.lon),m=30;return x-f.w/2<=-m&&x+f.w/2>=W+m&&y-f.h/2<=-m&&y+f.h/2>=H+m}
  function ensure(){if(!CAN||!W||Math.abs(cam.z-Math.round(cam.z))>.001)return;if(covered())return;
    const z=Math.round(cam.z);cam.z=z;const pad=padFor(),w=Math.round(W+2*pad),h=Math.round(H+2*pad);
    frames=frames.filter(f=>{if(!f.ready){f.el.remove();return false}return true});
    const ifr=document.createElement('iframe');ifr.title='구글 지도';ifr.setAttribute('aria-hidden','true');ifr.tabIndex=-1;ifr.referrerPolicy='no-referrer-when-downgrade';
    ifr.style.width=w+'px';ifr.style.height=h+'px';
    const f={el:ifr,lat:cam.lat,lon:cam.lon,z,w,h,ready:false};
    ifr.addEventListener('load',()=>setTimeout(()=>{if(!ifr.isConnected)return;f.ready=true;ifr.classList.add('ready');setTimeout(()=>{frames=frames.filter(o=>{if(o!==f&&frames.indexOf(o)<frames.indexOf(f)){o.el.remove();return false}return true});loading()},500);loading()},1000));
    ifr.src=`https://maps.google.com/maps?ll=${f.lat.toFixed(6)},${f.lon.toFixed(6)}&z=${z}&t=m&hl=ko&output=embed`;
    fr.appendChild(ifr);frames.push(f);draw();loading()}
  /* Google stops drawing zoomed-in tiles when the embed is very large (~3.5MP failed, 1.7MP fine), so cap the frame area */
  function padFor(){let p=Math.max(100,Math.min(300,Math.round(Math.min(W,H)*.3)));while(p>40&&(W+2*p)*(H+2*p)>1.9e6)p-=10;return p}
  function loading(){bar.classList.toggle('on',frames.some(f=>!f.ready))}
  let et=0;const ensureSoon=(ms=140)=>{clearTimeout(et);et=setTimeout(ensure,ms)};
  /* camera ops */
  function panBy(dx,dy){const z=cam.z;cam.lon=lonOf(wx(cam.lon,z)-dx,z);cam.lat=clamp(latOf(wy(cam.lat,z)-dy,z),-85,85);draw()}
  function zoomAt(z,sx,sy){z=clamp(z,ZMIN,ZMAX);const[la,lo]=ll(sx,sy);setCenterSoThat(la,lo,sx,sy,z);draw()}
  function stop(){cancelAnimationFrame(anim);anim=0}
  function animZoom(t,sx=W/2,sy=H/2){stop();t=clamp(Math.round(t),ZMIN,ZMAX);const z0=cam.z,t0=performance.now(),D=220;if(Math.abs(t-z0)<.001){ensure();return}
    const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-(1-k)**3;zoomAt(z0+(t-z0)*e,sx,sy);if(k<1)anim=requestAnimationFrame(step);else{anim=0;cam.z=t;draw();ensure()}};anim=requestAnimationFrame(step)}
  function flyTo(lat,lon,z,offY){stop();z=clamp(Math.round(z),ZMIN,ZMAX);if(offY==null)offY=MOBILE()?SHEET.h()/2:0;
    const tl=latOf(wy(lat,z)+offY,z);const a={lat:cam.lat,lon:cam.lon,z:cam.z},t0=performance.now(),D=420;
    const step=now=>{const k=Math.min(1,(now-t0)/D),e=k<.5?2*k*k:1-(-2*k+2)**2/2;cam.lat=a.lat+(tl-a.lat)*e;cam.lon=a.lon+(lon-a.lon)*e;cam.z=a.z+(z-a.z)*e;draw();if(k<1)anim=requestAnimationFrame(step);else{anim=0;cam.z=z;draw();ensure()}};anim=requestAnimationFrame(step)}
  function fit(points,animate=true){if(!W||!points.length)return;const mob=MOBILE();const pad={t:mob?64:64,b:mob?SHEET.h()+28:48,l:mob?28:48,r:mob?60:72};
    if(points.length===1){flyTo(points[0].lat,points[0].lon,16);return}
    const xs=points.map(p=>wx(p.lon,0)),ys=points.map(p=>wy(p.lat,0));const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    let z=ZMIN;for(let k=17;k>=ZMIN;k--){if((x1-x0)*2**k<=W-pad.l-pad.r&&(y1-y0)*2**k<=H-pad.t-pad.b){z=k;break}}
    const cx=(x0+x1)/2*2**z-(pad.l-pad.r)/2,cy=(y0+y1)/2*2**z-(pad.t-pad.b)/2;const lat=latOf(cy,z),lon=lonOf(cx,z);
    if(animate&&frames.length)flyTo(lat,lon,z,0);else{stop();cam={lat,lon,z};draw();ensure()}}
  /* pins */
  const core=()=>corePts();
  function setMarkers(list){pinsEl.innerHTML='';pins={};
    home=document.createElement('div');home.className='home';home.innerHTML=`<i>${I.house.replace('width="20" height="20"','width="14" height="14"')}</i><span>${esc(HOME.n)}</span>`;pinsEl.appendChild(home);
    for(const m of list){const b=document.createElement('button');b.className=m.cls;b.dataset.id=m.id;b.type='button';b.setAttribute('aria-label',m.label);b.innerHTML=m.html;pinsEl.appendChild(b);pins[m.id]={el:b,lat:m.lat,lon:m.lon,ax:m.ax,ay:m.ay}}
    if(sel&&pins[sel]){pins[sel].el.classList.add('on');pinsEl.appendChild(pins[sel].el)}
    draw()}
  pinsEl.addEventListener('click',e=>{const b=e.target.closest('.pin');if(b&&e.detail===0)ACT.pick(b.dataset.id)});
  function select(id){if(sel&&pins[sel])pins[sel].el.classList.remove('on');sel=id||null;if(id&&pins[id]){pins[id].el.classList.add('on');pins[id].el.hidden=false;pinsEl.appendChild(pins[id].el)}draw()}
  function hl(id,on){pins[id]&&pins[id].el.classList.toggle('hl',on)}
  /* input */
  const pts=new Map();let mode=null,last=null,moved=0,downTarget=null,pinch=null,trail=[],inertia=0;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.cbar,.ctl,.legend,.attr,.nomap'))return;if(e.button>0)return;stop();cancelAnimationFrame(inertia);
    el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){mode='pan';last={x:e.clientX,y:e.clientY};moved=0;downTarget=e.target.closest('.pin');trail=[{t:performance.now(),x:e.clientX,y:e.clientY}]}
    else if(pts.size===2){mode='pinch';const[a,b]=[...pts.values()];const r=el.getBoundingClientRect();pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z,mx:(a.x+b.x)/2-r.left,my:(a.y+b.y)/2-r.top};moved=99}});
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=el.getBoundingClientRect();
    if(mode==='pan'){const dx=e.clientX-last.x,dy=e.clientY-last.y;moved+=Math.abs(dx)+Math.abs(dy);if(moved<4)return;el.classList.add('drag');
      const now=performance.now();trail.push({t:now,x:e.clientX,y:e.clientY});while(trail.length>2&&now-trail[0].t>100)trail.shift();last={x:e.clientX,y:e.clientY};panBy(dx,dy);if(!covered())ensureSoon(60);if(MOBILE())SHEET.peekIfHalf()}
    else if(mode==='pinch'&&pts.size>=2){const[a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top;panBy(mx-pinch.mx,my-pinch.my);pinch.mx=mx;pinch.my=my;zoomAt(pinch.z+Math.log2(d/pinch.d),mx,my)}});
  const end=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);el.classList.remove('drag');
    if(mode==='pinch'){if(pts.size===1){const p=[...pts.values()][0];mode='pan';last={x:p.x,y:p.y};return}mode=null;animZoom(Math.round(cam.z),pinch.mx,pinch.my);return}
    if(mode==='pan'){mode=null;if(moved<4){if(downTarget)ACT.pick(downTarget.dataset.id);return}
      /* inertia from the last ~100ms of movement, speed capped so a fast flick can't throw the map away */
      const a=trail[0],b=trail[trail.length-1],dt=b.t-a.t,now=performance.now();
      if(trail.length>1&&dt>=16&&now-b.t<50){let vx=(b.x-a.x)/dt,vy=(b.y-a.y)/dt;const sp=Math.hypot(vx,vy),cap=2.2;if(sp>cap){vx*=cap/sp;vy*=cap/sp}
        if(sp>.3){let pt=now;const go=t=>{const f=Math.min(3,(t-pt)/16.7);pt=t;vx*=.92**f;vy*=.92**f;panBy(vx*16.7*f,vy*16.7*f);if(!covered())ensureSoon(120);if(Math.hypot(vx,vy)>.04)inertia=requestAnimationFrame(go);else ensure()};inertia=requestAnimationFrame(go);return}}
      ensureSoon()}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  let acc=0,lock=0,snapT=0;
  el.addEventListener('wheel',e=>{if(e.target.closest('.cbar'))return;e.preventDefault();const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,dy=e.deltaMode===1?e.deltaY*33:e.deltaY;
    if(e.ctrlKey){stop();zoomAt(cam.z-dy*.012,x,y);clearTimeout(snapT);snapT=setTimeout(()=>animZoom(Math.round(cam.z),x,y),180);return}
    const now=performance.now();acc+=dy;if(now<lock)return;if(Math.abs(acc)>=40){const dir=acc>0?-1:1;acc=0;lock=now+230;animZoom(Math.round(cam.z)+dir,x,y)}},{passive:false});
  el.addEventListener('dblclick',e=>{if(e.target.closest('.cbar,.ctl,.legend,.attr,.pin'))return;const r=el.getBoundingClientRect();animZoom(Math.round(cam.z)+(e.shiftKey?-1:1),e.clientX-r.left,e.clientY-r.top)});
  el.addEventListener('keydown',e=>{if(e.target!==el)return;const k=e.key,s=120;
    if(k==='ArrowLeft')panBy(s,0);else if(k==='ArrowRight')panBy(-s,0);else if(k==='ArrowUp')panBy(0,s);else if(k==='ArrowDown')panBy(0,-s);
    else if(k==='+'||k==='=')animZoom(Math.round(cam.z)+1);else if(k==='-'||k==='_')animZoom(Math.round(cam.z)-1);else return;e.preventDefault();ensureSoon()});
  $('#zin').onclick=()=>animZoom(Math.round(cam.z)+1);$('#zout').onclick=()=>animZoom(Math.round(cam.z)-1);
  new ResizeObserver(()=>{const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const first=!W;W=r.width;H=r.height;if(first){if(LOADED&&!SEL)fit(core(),false);else{draw();ensure()}}else{draw();ensureSoon(200)}}).observe(el);
  if(!CAN)$('#nomap').hidden=false;
  return{setMarkers,select,hl,fit,flyTo,draw,z:()=>cam.z,px:(lat,lon,z)=>[wx(lon,z),wy(lat,z)],home:()=>flyTo(HOME.lat,HOME.lon,15),ensure}
})();

/* ---------- mobile bottom sheet ---------- */
const SHEET=(()=>{const v=$('#v-map'),panel=$('#panel'),grab=$('#grab');let state='half';
  const H=()=>v.getBoundingClientRect().height;
  // phones are the main device: half-open shows the first posts, full leaves only the map's category chips above the list
  // folded: ends just under the summary buttons, so no line of text is cut in half above the tab bar
  const peekH=()=>{const m=$('#sum'),b=m&&m.offsetHeight?m.offsetTop+m.offsetHeight+14:196;return Math.round(Math.max(150,Math.min(b,H()*.45)))};
  const sizes=()=>({peek:peekH(),half:Math.round(H()*.58),full:Math.round(H()-56)});
  const h=()=>MOBILE()?sizes()[state]:0;
  function apply(){v.style.setProperty('--sheet',(MOBILE()?sizes()[state]:0)+'px');v.dataset.sheet=MOBILE()?state:''}
  let quiet=0;
  function set(s){state=s;quiet=performance.now()+450;apply()}
  let y0=0,h0=0,drag=false;
  grab.addEventListener('pointerdown',e=>{drag=true;y0=e.clientY;h0=sizes()[state];grab.setPointerCapture(e.pointerId);panel.classList.add('dragging')});
  grab.addEventListener('pointermove',e=>{if(!drag)return;const nh=Math.max(120,Math.min(H()-40,h0+(y0-e.clientY)));v.style.setProperty('--sheet',nh+'px')});
  grab.addEventListener('pointerup',e=>{if(!drag)return;drag=false;panel.classList.remove('dragging');const nh=h0+(y0-e.clientY),s=sizes();
    if(Math.abs(y0-e.clientY)<6){set(state==='peek'?'half':state==='half'?'full':'peek');return}
    const best=Object.entries(s).sort((a,b)=>Math.abs(a[1]-nh)-Math.abs(b[1]-nh))[0][0];set(best)});
  // scrolling the list in a half-open sheet opens it to full height, so the posts get the whole screen
  panel.addEventListener('scroll',()=>{if(MOBILE()&&state!=='full'&&!drag&&panel.scrollTop>12&&performance.now()>quiet)set('full')},{passive:true});
  $('#toMap').addEventListener('click',()=>set(DETAIL?'half':'peek'));
  addEventListener('resize',apply);apply();
  return{set,h,peekIfHalf(){if(state==='full')set('half')},state:()=>state}})();
