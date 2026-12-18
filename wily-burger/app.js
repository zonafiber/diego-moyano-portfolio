{
const $=id=>document.getElementById(id);
const money=n=>'$'+Number(n||0).toLocaleString('es-AR');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>';
const rnd=(a,b)=>a+Math.random()*(b-a);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const safeUrl=u=>typeof u==='string'&&(/^(img\/|\/api\/img\/|\/_blob\/|https:\/\/)/.test(u)||u.startsWith('data:image/'))?u:'';
function easeOutBounce(x){const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375}
function easeOutBack(x){const c1=1.5,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)}

/* ---------- load menu: Netlify API, admin preview or bundled menu.json ---------- */
const qs=new URLSearchParams(location.search);
const slug=(location.pathname.match(/\/r\/([a-z0-9-]+)/)||[])[1]||qs.get('r')||'';
async function loadMenu(){
 if(qs.get('preview')==='1'){try{const m=JSON.parse(localStorage.getItem('menu-preview')||'null');if(m)return m}catch(e){}}
 if(slug){let r;try{r=await fetch('/api/menu?r='+encodeURIComponent(slug))}catch(e){}if(r&&r.status===402){const d=await r.json().catch(()=>({}));suspendedView(d.name);return null}if(r&&r.ok)return await r.json()}
 const r=await fetch('menu.json');return r.json();
}

let M,ING,R,CATS,STAGE,ALL={};const COMP={};
const imgOf=(c,it,i)=>c.style==='burger'&&!it.img?(COMP[`${it.id}~${i}`]||''):safeUrl(it.img);
function suspendedView(name){document.title=(name||'Carta')+' · no disponible';document.body.innerHTML=`<main style="min-height:100vh;display:grid;place-items:center;background:#0a0a0a;color:#f4efe6;font-family:system-ui,sans-serif;text-align:center;padding:24px"><div><div style="width:64px;height:64px;margin:0 auto 18px;border-radius:50%;border:2px solid #ffc21a;display:grid;place-items:center;font-size:30px;color:#ffc21a" aria-hidden="true">&#128274;</div><div style="font-family:Anton,Impact,sans-serif;font-size:42px;letter-spacing:.02em;color:#ffc21a">CARTA PAUSADA</div><p style="opacity:.8;max-width:32ch;margin:12px auto 0;line-height:1.5">La carta de ${esc(name||'este local')} no está disponible en este momento.</p><p style="opacity:.6;max-width:32ch;margin:10px auto 22px;line-height:1.5;font-size:14px">Si sos el dueño del local, hablá con el administrador para reactivarla.</p><a href="https://wa.me/5491137802845?text=${encodeURIComponent('Hola, quiero reactivar la carta de '+(name||''))}" target="_blank" rel="noopener" style="display:inline-block;background:#ffc21a;color:#111;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:99px">Hablar con el administrador</a></div></main>`}
loadMenu().then(m=>{if(!m)return;M=m;init()}).catch(()=>{$('pName').textContent='No se pudo cargar la carta'});

/* ---------- burger helpers ---------- */
function burgerLayers(it,mult){const L=it.layers||{};const out=[...(L.base||['bottom'])];for(let i=0;i<(mult||1);i++)out.push(...(L.patty||[]));out.push(...(L.extra||[]),...(L.top||['top']));return out.filter(n=>ING[n])}
const imgCache={};
function loadImg(src){if(!imgCache[src])imgCache[src]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});return imgCache[src]}
async function composeBurger(layers,size=300){const base=380;const pl=[];let y=0;
 for(const n of layers){const g=ING[n];const im=await loadImg(safeUrl(g.img));if(!im)continue;const w=base*(g.w||1),h=im.naturalHeight*w/im.naturalWidth;pl.push({im,w,h,y});y+=h*(g.t??.3)}
 if(!pl.length)return '';const H=Math.max(...pl.map(p=>p.y+p.h))+4,W=base*1.14;const sc=Math.min(size/W,size/H);
 const c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const g=c.getContext('2d');
 pl.forEach(p=>g.drawImage(p.im,(W-p.w)/2*sc,(H-p.y-p.h)*sc,p.w*sc,p.h*sc));return c.toDataURL('image/webp',.85)}

function init(){
 R=M.restaurant||{};ING=M.ingredients||{};CATS=(M.categories||[]).filter(c=>c.items&&c.items.length);
 document.title=(R.name||'Carta')+' · Carta';
 $('brand').textContent=(R.name||'').toUpperCase();
 if(safeUrl(R.icon))$('brandIcon').src=safeUrl(R.icon);else $('brandIcon').remove();
 if(safeUrl(R.logo))$('hlogo').src=safeUrl(R.logo),$('hlogo').alt=R.name||'';else{const t=document.createElement('div');t.className='hname';t.textContent=R.name||'';$('hlogo').replaceWith(t)}
 if(safeUrl(R.icon||R.logo)){let l=document.querySelector('link[rel=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}l.href=safeUrl(R.icon||R.logo)}
 $('info1').textContent=[R.address,R.hours].filter(Boolean).join(' · ')+' · Imágenes ilustrativas';
 $('foot1').textContent=(R.name||'').toUpperCase();
 const ig=$('footIg');if(R.instagram){ig.href='https://instagram.com/'+encodeURIComponent(R.instagram);ig.textContent='@'+R.instagram}else ig.remove();
 $('foot2').textContent=[R.address,R.hours,R.phoneLabel?'WhatsApp '+R.phoneLabel:''].filter(Boolean).join(' · ');
 CATS.forEach(c=>c.items.forEach(it=>{const vs=it.variants&&it.variants.length?it.variants:[{label:'',price:it.price||0}];vs.forEach((v,i)=>{ALL[`${it.id}~${i}`]={key:`${it.id}~${i}`,n:it.name+(vs.length>1&&v.label?' '+v.label.toLowerCase():''),d:it.desc,p:v.price,img:c.style==='burger'&&!it.img?'':safeUrl(it.img),cat:c.id,it,mult:v.mult||1,burger:c.style==='burger'}})}));
 const PAL=['#7a2a10','#8a5a00','#5a0f2a','#6b3a0a','#3a4a10','#7a1430','#4a2a6a'];
 CATS.forEach(c=>{if(c.style==='burger')c.items.forEach((it,i)=>{if(!it.bg)it.bg=PAL[i%PAL.length];if(!it.word)it.word=(it.name||'').split(' ')[0]})});
 $('tabs').innerHTML=CATS.map((c,i)=>`<button class="tab" data-k="${esc(c.id)}" aria-pressed="${i===0}">${esc(c.title)}</button>`).join('');
 tab=CATS[0]?.id;renderList();renderCart();$('pName').textContent='Preparando…';
 (async()=>{for(const c of CATS)if(c.style==='burger')for(const it of c.items)for(let i=0;i<(it.variants||[1]).length;i++){COMP[`${it.id}~${i}`]=await composeBurger(burgerLayers(it,it.variants?.[i]?.mult||i+1),520)}
  Object.values(ALL).forEach(a=>{if(a.burger&&!a.it.img)a.img=COMP[a.key]||''});renderList();renderCart();
  STAGE=CATS.map(c=>({...c,items:c.items.filter(it=>!!imgOf(c,it,0))})).filter(c=>c.items.length);
  $('cats').innerHTML=STAGE.map(c=>`<button class="cat" role="tab" data-k="${esc(c.id)}" aria-pressed="false">${esc(c.title)}</button>`).join('');
  if(STAGE.length)setCat(STAGE[0].id)})();
 requestAnimationFrame(frame);
 // burger thumbnails
}

/* ---------- stage ---------- */
const stage=$('stage'),world=$('world'),labels=$('labels'),fxl=$('fx'),hero=$('inicio');
let cat=null,cur=0,vi=0,dish=null,leaving=[],explode=0,exCur=0,dragX=0,dragging=false,sx=0,lastX=0,moved=0,yaw=0,yawV=0;
const curItem=()=>cat.items[cur];
const curKey=()=>`${curItem().id}~${vi}`;
function dims(){const W=stage.clientWidth,H=stage.clientHeight;return{W,H,base:Math.min(W*.62,H*.5,330)}}
function mkImg(src,cls){const im=new Image();im.src=src;im.alt='';im.draggable=false;if(cls)im.className=cls;return im}
function wash(){const it=curItem();const c=/^#[0-9a-f]{3,8}$/i.test(it.bg||'')?it.bg:'#3a1a0a';
 const w=document.createElement('div');w.className='wash';w.style.background=c?`radial-gradient(75% 60% at 50% 55%, ${c} 0%, ${c}cc 38%, #0a0a0a 100%)`:'transparent';hero.insertBefore(w,hero.firstChild);requestAnimationFrame(()=>w.classList.add('on'));
 const old=[...hero.querySelectorAll('.wash')].slice(1);setTimeout(()=>old.forEach(o=>o.remove()),900);
 const wd=$('word');wd.classList.remove('in');void wd.offsetWidth;wd.textContent=(it.word||it.name||'').toUpperCase();wd.classList.add('in')}
function makeDish(dir,layered){const it=curItem();const el=document.createElement('div');el.className='dish';world.appendChild(el);
 const d={el,layers:[],fall:[],floats:[],t0:performance.now()/1000,enterX:dir||0,kind:cat.style,burst:false};const {W,base}=dims();
 if(layered&&cat.style==='burger'){d.kind='burger';burgerLayers(it,(it.variants?.[vi]?.mult)||vi+1).forEach((n,k)=>{const im=mkImg(safeUrl(ING[n].img),'ly');im.style.zIndex=k+1;el.appendChild(im);d.layers.push({im,n,k,rz:rnd(-12,12),ox:rnd(-.22,.22)})})}
 else {d.kind='plate';const im=mkImg(imgOf(cat,it,vi),'ly');el.appendChild(im);const big={burger:it.img?1.6:1.25,pizza:1.6,drink:1.15,dessert:1.3}[cat.style]||1.55;d.layers.push({im,w:base*big,rz:rnd(-12,12)})}
 // floating decor per style
 const decor={burger:['crumbS','crumbS','dot','dot'],pizza:['leaf','leaf','leaf','leaf','leaf','leaf'],drink:['ice','ice','ice','bub','bub','bub','bub','bub'],dessert:['crumbS','crumbS','crumbS','dot','dot','dot','dot'],plate:['crumbS','crumbS','crumbS']}[cat.style]||[];
 decor.forEach((c,j)=>{const e=document.createElement('i');e.className='flo '+c+(j%3===0?' blur':'');el.appendChild(e);d.floats.push({e,a:rnd(0,6.28),r:rnd(.55,.95),sp:rnd(-.35,.35),bob:rnd(0,6.28),rz:rnd(0,360),y:rnd(-.9,-.15)})});
 const sh=document.createElement('div');sh.className='shadow';el.appendChild(sh);d.sh=sh;return d}
function layoutLabels(){labels.innerHTML='';if(!dish)return;
 if(dish.kind==='burger'){const seen=new Set();dish.layers.forEach(l=>{const t=ING[l.n]?.label;if(!t||seen.has(t))return;seen.add(t);const s=document.createElement('span');s.textContent=t;labels.appendChild(s);l.lab=s});return}
 dish.ingLabs=(curItem().ing||[]).map(t=>{const s=document.createElement('span');s.className='side';s.textContent=t;labels.appendChild(s);return s})}
function info(){const it=curItem(),a=ALL[curKey()];$('pName').textContent=it.name.toUpperCase();$('pDesc').textContent=it.desc||'';$('pPrice').textContent=money(a.p);
 const vs=it.variants||[];const vb=$('vars');if(vs.length>1){vb.hidden=false;vb.innerHTML=vs.map((v,i)=>`<button type="button" data-v="${i}" aria-pressed="${i===vi}">${esc(v.label)}<small>${money(v.price)}</small></button>`).join('')}else{vb.hidden=true;vb.innerHTML=''}
 [...$('dots').children].forEach((d,j)=>d.setAttribute('aria-current',j===cur));explode=0;$('pWhat').setAttribute('aria-pressed','false');{const it=curItem();const has=cat.style==='burger'||(it.ing&&it.ing.length);$('pWhat').hidden=!has;$('pWhat').textContent=cat.style==='burger'?'Desarmar':'Ver ingredientes'}}
function show(i,dir){cur=(i+cat.items.length)%cat.items.length;if(vi>=(curItem().variants||[1]).length)vi=0;info();wash();
 if(dish){dish.leave={t:performance.now()/1000,dir:dir||1};dish.layers.forEach(l=>{l.vx=rnd(-260,260);l.vy=rnd(-620,-320);l.vr=rnd(-400,400)});dish.fall.forEach(f=>f.im.remove());dish.floats.forEach(f=>f.e.remove());leaving.push(dish)}
 dish=makeDish(dir);layoutLabels()}
function setCat(k){cat=STAGE.find(c=>c.id===k);vi=0;[...$('cats').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$('catSub').textContent=cat.sub||'';
 $('catHint').textContent='Deslizá para cambiar';
 hero.dataset.style='plate';$('dots').innerHTML=cat.items.map((b,i)=>`<button aria-label="${esc(b.name)}" data-i="${i}"></button>`).join('');show(0,1)}
$('vars').onclick=e=>{const b=e.target.closest('button');if(!b)return;vi=+b.dataset.v;show(cur,0)};

/* particles */
const parts=[];
function particle(cls,x,y,vx,vy,life,g){const e=document.createElement('i');e.className='pt '+cls;fxl.appendChild(e);parts.push({e,x,y,vx,vy,life,g,t:0,r:rnd(0,360),vr:rnd(-500,500)})}
function burst(){if(RM)return;const {W,H}=dims(),cx=W/2,cy=H*.62;const f={burger:'fries',pizza:'herb',drink:'drop2',dessert:'spr',plate:'crumb'}[cat.style];const n=f==='herb'?22:18;
 for(let i=0;i<n;i++){const a=rnd(-Math.PI*.95,-Math.PI*.05),s=rnd(250,600);const cls=f==='fries'?(i%3?'fry':'drop'):f==='spr'?'spr s'+(i%5):f;particle(cls,cx+rnd(-60,60),cy,Math.cos(a)*s*.8,Math.sin(a)*s,rnd(1.4,2.2),f==='herb'?500:1500)}}

let last=0;
function frame(ms){requestAnimationFrame(frame);if(!dish)return;const now=ms/1000,dt=Math.min(.05,now-last||.016);last=now;
 const {W,H,base}=dims();const dragEx=dragging?Math.min(1,Math.abs(dragX)/(W*.22)):0;
 exCur+=(Math.max(explode,dragEx)-exCur)*Math.min(1,dt*(dragging?14:7));
 if(!dragging){yawV+=(-yaw)*dt*3;yawV*=.9;yaw+=yawV*dt*10}
 const idle=RM?0:Math.sin(now*.6)*16;const floorY=H*.92;
 const place=(d,offX)=>{const at=now-d.t0;const enter=d.enterX*(1-easeOutBack(Math.min(1,at/.6)));const X=W/2+(enter+offX)*W*.9;const n=d.layers.length;
  if(d.kind==='burger'){d.el.style.transform=`translateX(${X}px) translateY(${floorY}px) rotateY(${idle+yaw}deg)`;
   let y=0;const pos=d.layers.map(l=>{const g=ING[l.n];const w=base*(g.w||1);const ar=l.im.naturalWidth?l.im.naturalHeight/l.im.naturalWidth:.45;const h=w*ar;const o={y,w,h};y+=h*(g.t??.3);return o});
   const tot=pos[n-1].y+pos[n-1].h;const gap=H*.06;const sc=Math.min(1,(H*.84)/(tot+n*gap*exCur));
   d.layers.forEach((l,k)=>{const o=pos[k];const st=.18+k*.07,p=Math.max(0,Math.min(1,(at-st)/.5)),e=easeOutBounce(p),air=Math.max(1-e,d===dish?exCur:0);
    const yy=(o.y+k*gap*air+(1-e)*(150+k*40))*sc;const fl=RM?0:Math.sin(now*1.8+k*.7)*(1.5+air*5);
    l.im.style.width=o.w+'px';l.im.style.transform=`translate(-50%,0) translateY(${-yy-o.h+fl}px) translateX(${l.ox*base*air}px) translateZ(${(k-n/2)*7}px) rotate(${l.rz*air}deg) scale(${sc})`;l.im.style.opacity=at>st-.2?1:0;
    if(l.lab){const lx=Math.min(W/2+o.w*sc*.5+6,W-140),ly=floorY-(o.y+k*gap*air)*sc-o.h*sc*.5;l.lab.style.transform=`translate(${lx}px,${ly}px)`;l.lab.style.opacity=explode&&exCur>.6&&d===dish?1:0}});
   if(!d.burst&&at>.6+n*.07){d.burst=true;if(d===dish)burst()}
   d.sh.style.width=base*1.2+'px';d.sh.style.transform=`translate(-50%,-50%) scale(${sc*(1-exCur*.2)})`;return}
  d.el.style.transform=`translateX(${X}px) translateY(${floorY}px)`;const cy=-H*.5;
  if(d.kind==='pizza'){const l=d.layers[0],w=d.w;const p=Math.min(1,at/.9),e=1-Math.pow(1-p,3);const roll=(1-e)*(d.enterX||1)*-260;const spin=(RM?0:now*12)+roll;
   l.im.style.transform=`translate(-50%,-50%) translateY(${cy}px) rotate(${spin}deg) scale(${.55+.45*e})`;l.im.style.opacity=Math.min(1,at*3);
   d.rings.style.transform=`translate(-50%,-50%) translateY(${cy}px) rotate(${-spin*.3}deg) scale(${.7+.3*e})`;d.rings.style.opacity=e*.9;
   d.fall.forEach(f=>{const q=Math.max(0,Math.min(1,(at-f.delay)/.6)),fe=easeOutBounce(q);const ang=f.a+spin*Math.PI/180;const x=Math.cos(ang)*f.r*(.55+.45*e),y=cy+Math.sin(ang)*f.r*(.55+.45*e);
    f.im.style.transform=`translate(-50%,-50%) translate(${x}px,${y-(1-fe)*H*.75}px) rotate(${f.rz+spin}deg) scale(${1.5-.5*fe})`;f.im.style.opacity=q<=0?0:1});
   if(!d.burst&&at>1.2){d.burst=true;if(d===dish)burst()}d.sh.style.opacity=0}
  else{const l=d.layers[0];const p=Math.max(0,Math.min(1,(at-.1)/.6)),e=easeOutBounce(p),air=1-e;const fl=RM?0:Math.sin(now*1.5)*(cat.style==='drink'?10:5);
   const h=l.im.naturalHeight?l.w*l.im.naturalHeight/l.im.naturalWidth:l.w;const sc=Math.min(cat.style==='burger'?1.25:1,(H*(cat.style==='drink'?.78:cat.style==='burger'?.86:.7))/h);const lift=(h*sc<H*.45?H*.08:0)+(d===dish?exCur*H*.07:0);const tilt=cat.style==='drink'&&!RM?Math.sin(now*.9)*3:0;l.im.style.width=l.w+'px';
   l.im.style.transform=`translate(-50%,0) translateY(${-h-lift-air*260+fl}px) rotate(${l.rz*air+tilt-(d===dish?exCur*4:0)}deg) scale(${sc*(1-(d===dish?exCur*.12:0))})`;l.im.style.opacity=at>0?1:0;
   if(d===dish&&d.ingLabs){const scx=sc*(1-exCur*.12);const cyy=floorY-lift-h*scx/2,half=l.w*scx/2;const n2=d.ingLabs.length;d.ingLabs.forEach((s2,j)=>{const left=j%2===0;const row=Math.floor(j/2),rows=Math.ceil(n2/2);const yy=cyy+(row-(rows-1)/2)*Math.min(46,h*scx/rows);const xx=left?Math.max(8,W/2-half*.55-s2.offsetWidth-10):Math.min(W-s2.offsetWidth-8,W/2+half*.55+10);s2.style.transform=`translate(${xx}px,${yy}px)`;s2.style.opacity=explode&&exCur>.5?1:0;s2.dataset.side=left?'l':'r'})}
   if(!d.burst&&at>.55){d.burst=true;if(d===dish)burst()}
   d.sh.style.width=l.w*.9+'px';d.sh.style.transform=`translate(-50%,-50%) translateY(${-lift}px) scale(${sc*(1-air*.4)})`}
  // floating decor orbiting the dish, parallax with drag
  d.floats.forEach((f,j)=>{const a=f.a+now*f.sp,bo=Math.sin(now*1.2+f.bob)*12;const in_=Math.min(1,Math.max(0,(at-.2-j*.05)/.6));const x=Math.cos(a)*W*.46*f.r+dragX*(.15+f.r*.3),y=H*f.y+Math.sin(a)*H*.08+bo;
   f.e.style.transform=`translate(${x}px,${y}px) rotate(${f.rz+now*30*f.sp}deg) scale(${in_})`})};
 place(dish,dragX/W*.5);
 for(let i=leaving.length-1;i>=0;i--){const d=leaving[i],lt=now-d.leave.t;d.el.style.opacity=Math.max(0,1-lt*1.6);
  d.layers.forEach(l=>{l.lx=(l.lx||0)+l.vx*dt;l.ly=(l.ly||0)+l.vy*dt;l.vy+=1400*dt;l.lr=(l.lr||0)+l.vr*dt;l.im.style.translate=`${l.lx-d.leave.dir*lt*300}px ${l.ly}px`;l.im.style.rotate=`${l.lr}deg`});
  if(lt>.7){d.el.remove();leaving.splice(i,1)}}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y>floorY&&p.g>600){p.y=floorY;p.vy*=-.3;p.vx*=.6}p.e.style.transform=`translate(${p.x}px,${p.y}px) rotate(${p.r}deg)`;p.e.style.opacity=Math.min(1,(p.life-p.t)*2);if(p.t>p.life){p.e.remove();parts.splice(i,1)}}
}

/* input */
stage.addEventListener('pointerdown',e=>{if(!dish)return;dragging=true;moved=0;sx=lastX=e.clientX;dragX=0;stage.setPointerCapture(e.pointerId);stage.classList.add('drag')});
stage.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX;lastX=e.clientX;moved=Math.max(moved,Math.abs(e.clientX-sx));yaw=Math.max(-40,Math.min(40,yaw+dx*.25));dragX=e.clientX-sx});
function end(e){if(!dragging)return;dragging=false;stage.classList.remove('drag');const tot=e.clientX-sx;dragX=0;if(moved<6){toggle()}else if(Math.abs(tot)>stage.clientWidth*.18)show(cur+(tot<0?1:-1),tot<0?1:-1)}
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('keydown',e=>{if(!cat)return;if(e.key==='ArrowLeft'){show(cur-1,-1);e.preventDefault()}if(e.key==='ArrowRight'){show(cur+1,1);e.preventDefault()}if(e.key==='Enter'||e.key===' '){toggle();e.preventDefault()}});
$('prev').onclick=()=>cat&&show(cur-1,-1);$('next').onclick=()=>cat&&show(cur+1,1);
$('dots').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i,+b.dataset.i>cur?1:-1)};
$('cats').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.k!==cat?.id)setCat(b.dataset.k)};
function toggle(){if(!dish||!cat)return;const it=curItem();if(!(cat.style==='burger'||(it.ing&&it.ing.length)))return;explode=explode?0:1;$('pWhat').setAttribute('aria-pressed',!!explode);
 if(cat.style==='burger'){const old=dish;dish=makeDish(0,!!explode);dish.t0=performance.now()/1000-(explode?3:0.2);dish.burst=true;old.el.remove();old.fall.forEach(f=>f.im.remove());layoutLabels();if(explode)exCur=0}}
$('pWhat').onclick=toggle;$('pAdd').onclick=()=>{add(curKey());burst()};

/* carta + pedido */
let tab=null;
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.k;[...$('tabs').children].forEach(x=>x.setAttribute('aria-pressed',x===b));renderList()};
const thumb=src=>src?`<img class="th" src="${esc(src)}" alt="" loading="lazy">`:'';
function renderList(){if(!tab)return;const c=CATS.find(x=>x.id===tab);if(!c)return;
 $('list').innerHTML=c.items.map(it=>{const vs=it.variants&&it.variants.length?it.variants:[{label:'',price:it.price||0}];const src=imgOf(c,it,0);
  const sizes=vs.length>1?`<div class="sz">${vs.map((v,i)=>`<button class="szb" data-id="${esc(it.id)}~${i}">${esc(v.label)} <b>${money(v.price)}</b> <span aria-hidden="true">+</span></button>`).join('')}</div>`:'';
  return`<div class="item${src?'':' nophoto'}">${thumb(src)}<div class="nm"><h3>${esc(it.name)}</h3><i></i><span class="pr">${vs.length>1?'desde ':''}${money(Math.min(...vs.map(v=>v.price)))}</span></div><p>${esc(it.desc||'')}</p>${sizes}${vs.length>1?'':`<button class="add" data-id="${esc(it.id)}~0" aria-label="Agregar ${esc(it.name)}">${PLUS}</button>`}</div>`}).join('')}
$('list').onclick=e=>{const b=e.target.closest('.add,.szb');if(b)add(b.dataset.id)};
const CK=()=>'cart-'+(R?.slug||slug||'menu');
let cart={};
function loadCart(){try{cart=JSON.parse(localStorage.getItem(CK())||'{}')||{}}catch(e){cart={}}Object.keys(cart).forEach(k=>{if(!ALL[k])delete cart[k]})}
const save=()=>{try{localStorage.setItem(CK(),JSON.stringify(cart))}catch(e){}};
function add(id){if(!ALL[id])return;cart[id]=(cart[id]||0)+1;save();renderCart();toast(ALL[id].n+' · al pedido')}
let cartLoaded=false;
function renderCart(){if(!cartLoaded){loadCart();cartLoaded=true}const ids=Object.keys(cart).filter(k=>cart[k]>0&&ALL[k]),n=ids.reduce((s,k)=>s+cart[k],0),tot=ids.reduce((s,k)=>s+cart[k]*ALL[k].p,0);$('count').textContent=n;$('total').textContent=money(tot);
 $('lines').innerHTML=ids.length?ids.map(k=>`<div class="ln">${ALL[k].img?`<img src="${esc(ALL[k].img)}" alt="">`:'<span></span>'}<b style="font-weight:500">${esc(ALL[k].n)}</b><span class="v">${money(ALL[k].p*cart[k])}</span><div class="q"><button data-k="${esc(k)}" data-d="-1" aria-label="Quitar uno">−</button><span>${cart[k]}</span><button data-k="${esc(k)}" data-d="1" aria-label="Sumar uno">+</button></div></div>`).join(''):'<p style="color:var(--soft);padding:24px 0">Todavía no agregaste nada.</p>';
 const msg=`Hola ${R?.name||''}! Quiero pedir:\n`+ids.map(k=>`• ${cart[k]} x ${ALL[k].n} (${money(ALL[k].p*cart[k])})`).join('\n')+`\nTotal: ${money(tot)}`;
 const a=$('sendWa');const ph=String(R?.phone||'').replace(/\D/g,'');a.href=`https://wa.me/${ph}?text=${encodeURIComponent(msg)}`;a.style.opacity=ids.length&&ph?1:.4;a.style.pointerEvents=ids.length&&ph?'auto':'none'}
$('lines').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;cart[k]=Math.max(0,(cart[k]||0)+ +b.dataset.d);if(!cart[k])delete cart[k];save();renderCart()};
function openCart(on){$('drawer').classList.toggle('on',on);$('scrim').classList.toggle('on',on);$('drawer').setAttribute('aria-hidden',!on)}
$('openCart').onclick=()=>openCart(true);$('closeCart').onclick=()=>openCart(false);$('scrim').onclick=()=>openCart(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')openCart(false)});
let tt;function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),1600)}
}
