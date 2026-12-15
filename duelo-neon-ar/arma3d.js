/* Armas en 3D (diseño propio) con materiales metálicos, reflejos tomados de la cámara,
   retroceso, fogonazo, casquillos y animación de recarga. Usa three.js. */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export async function createGun3D(canvas){
  const T = await import(THREE_URL);
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.setClearColor(0x000000, 0);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(60, 1, .01, 10);
  scene.add(cam);

  /* ---------- iluminación ---------- */
  scene.add(new T.HemisphereLight(0xdfe6ff, 0x3a3226, .9));
  const key = new T.DirectionalLight(0xfff1dc, 3.2); key.position.set(-1, 2, 1.2); scene.add(key);
  const rim = new T.DirectionalLight(0xbfd4ff, 2); rim.position.set(2, .5, -1.5); scene.add(rim);
  const flashLight = new T.PointLight(0xffb45a, 0, 1.4, 2); scene.add(flashLight);

  // entorno de reflejos: un estudio simple y, cuando se puede, la propia imagen de la cámara
  const pmrem = new T.PMREMGenerator(renderer);
  {
    const env = new T.Scene();
    const box = new T.Mesh(new T.BoxGeometry(10, 10, 10), new T.MeshBasicMaterial({color:0x50535a, side:T.BackSide}));
    env.add(box);
    for(const [x,y,z,s,c] of [[0,4.9,0,6,0xffffff],[-4.9,1,1,3,0xffe8c8],[4.9,2,-2,3,0x9fb8ff],[0,-4.9,0,8,0x2a241c]]){
      const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({color:c, side:T.DoubleSide}));
      m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m);
    }
    scene.environment = pmrem.fromScene(env, .04).texture;
  }
  // la imagen de la cámara se copia a un lienzo panorámico y se usa como reflejo
  const envCv = document.createElement('canvas'); envCv.width = 256; envCv.height = 128;
  const envCx = envCv.getContext('2d');
  const envTex = new T.CanvasTexture(envCv); envTex.mapping = T.EquirectangularReflectionMapping; envTex.colorSpace = T.SRGBColorSpace;
  let envT = 0, envRT = null;
  function updateEnvFromVideo(video, now){
    if(!video || !video.videoWidth || now - envT < 2500) return;
    envT = now;
    try{
      envCx.fillStyle = '#3a3a3a'; envCx.fillRect(0, 0, 256, 128);
      envCx.drawImage(video, 0, 0, 128, 128);                         // delante
      envCx.save(); envCx.translate(256, 0); envCx.scale(-1, 1); envCx.drawImage(video, 0, 0, 128, 128); envCx.restore();   // detrás (espejo)
      envCx.globalAlpha = .5; envCx.fillStyle = '#fff'; envCx.fillRect(0, 0, 256, 10); envCx.globalAlpha = 1;   // cielo
      envTex.needsUpdate = true;
      const rt = pmrem.fromEquirectangular(envTex);
      if(envRT) envRT.dispose();
      envRT = rt; scene.environment = rt.texture;
    }catch(e){}
  }

  /* ---------- texturas procedurales ---------- */
  function canvasTex(w, h, draw, srgb){
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if(srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4; return t;
  }
  const noise = canvasTex(256, 256, (g, w, h) => {
    const d = g.createImageData(w, h);
    for(let i=0;i<d.data.length;i+=4){ const v = 110 + Math.random()*90; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=255; }
    g.putImageData(d, 0, 0);
    // rayones y desgaste
    g.strokeStyle = 'rgba(255,255,255,.35)';
    for(let i=0;i<90;i++){ g.lineWidth = Math.random()*1.4; g.beginPath(); const x=Math.random()*w, y=Math.random()*h; g.moveTo(x,y); g.lineTo(x+(Math.random()-.5)*60, y+(Math.random()-.5)*14); g.stroke(); }
  });
  const stipple = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){ g.fillStyle = Math.random() < .5 ? '#5a5a5a' : '#a8a8a8'; g.beginPath(); g.arc(Math.random()*w, Math.random()*h, .6 + Math.random()*1.3, 0, 7); g.fill(); }
  });
  const camo = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6b6248'; g.fillRect(0,0,w,h);
    for(const [c, n, r] of [['#4d4a35',26,30],['#857a58',22,24],['#3a3526',30,16],['#9a8d68',20,12]]){
      g.fillStyle = c;
      for(let i=0;i<n;i++){ const x=Math.random()*w, y=Math.random()*h; g.beginPath(); for(let a=0;a<7;a++){ const rr = r*(.5+Math.random()); g.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr*.6); } g.fill(); }
    }
    // trama de la tela
    g.globalAlpha = .12; g.strokeStyle = '#000';
    for(let i=0;i<w;i+=3){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,h); g.stroke(); }
  }, true);
  const knit = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#2c2a26'; g.fillRect(0,0,w,h);
    g.strokeStyle = 'rgba(255,255,255,.07)';
    for(let i=0;i<h;i+=2){ g.beginPath(); g.moveTo(0,i); g.lineTo(w,i); g.stroke(); }
  }, true);

  /* ---------- materiales ---------- */
  const M = {
    alu:    new T.MeshStandardMaterial({color:0x34363b, metalness:.75, roughness:.4, roughnessMap:noise, bumpMap:noise, bumpScale:.12}),
    steel:  new T.MeshStandardMaterial({color:0x2a2b2e, metalness:1, roughness:.3, roughnessMap:noise}),
    dark:   new T.MeshStandardMaterial({color:0x070708, metalness:.3, roughness:.8}),
    poly:   new T.MeshStandardMaterial({color:0x26272a, metalness:0, roughness:.72, bumpMap:stipple, bumpScale:.8}),
    tan:    new T.MeshStandardMaterial({color:0x7b6a4c, metalness:0, roughness:.78, bumpMap:stipple, bumpScale:.6}),
    rubber: new T.MeshStandardMaterial({color:0x101010, metalness:0, roughness:.95}),
    brass:  new T.MeshStandardMaterial({color:0xc49a45, metalness:1, roughness:.25}),
    glass:  new T.MeshPhysicalMaterial({color:0x7ea0b8, metalness:0, roughness:.05, transparent:true, opacity:.35, clearcoat:1}),
    glove:  new T.MeshStandardMaterial({color:0x3a3a36, map:knit, roughness:.92, metalness:0}),
    pad:    new T.MeshStandardMaterial({color:0x1d1d1b, roughness:.7, metalness:0}),
    sleeve: new T.MeshStandardMaterial({map:camo, roughness:.95, metalness:0}),
    red:    new T.MeshBasicMaterial({color:0xff2a1a})
  };

  /* ---------- ayudas de modelado (el arma se arma a lo largo de +X) ---------- */
  function box(w, h, d, mat, x, y, z, parent){ const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; }
  function cylX(r, len, mat, x, y, z, parent, seg = 20, r2){ const m = new T.Mesh(new T.CylinderGeometry(r2 ?? r, r, len, seg), mat); m.rotation.z = -Math.PI/2; m.position.set(x, y, z); parent.add(m); return m; }
  function extrude(pts, depth, mat, parent, bevel = .002){
    const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for(const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.closePath();
    const g = new T.ExtrudeGeometry(s, {depth, bevelEnabled:true, bevelThickness:bevel, bevelSize:bevel, bevelSegments:2, curveSegments:6});
    g.translate(0, 0, -depth/2);
    const m = new T.Mesh(g, mat); parent.add(m); return m;
  }
  function rail(x0, x1, y, parent, w = .022){
    box(x1 - x0, .006, w, M.alu, (x0 + x1)/2, y, 0, parent);
    for(let x = x0 + .004; x < x1 - .003; x += .01) box(.005, .005, w + .004, M.alu, x, y + .005, 0, parent);
  }
  // mano con guante: palma y dedos cerrados alrededor de un tubo
  function hand(parent, opts){
    const g = new T.Group(); parent.add(g);
    const palm = new T.Mesh(new T.CapsuleGeometry(.024, .035, 4, 10), M.glove); palm.scale.set(1, 1, .65); g.add(palm);
    for(let i=0;i<4;i++){
      const f = new T.Group(); f.position.set(0, .03 - i*.019, 0); g.add(f);
      const a = new T.Mesh(new T.CapsuleGeometry(.0095, .026, 3, 8), M.glove); a.rotation.z = Math.PI/2; a.position.set(.024, 0, .012); f.add(a);
      const b = new T.Mesh(new T.CapsuleGeometry(.009, .02, 3, 8), M.glove); b.rotation.x = Math.PI/2; b.position.set(.04, 0, .03); f.add(b);
      const k = new T.Mesh(new T.SphereGeometry(.009, 8, 6), M.pad); k.position.set(.038, 0, .006); k.scale.set(.7, 1, .7); f.add(k);   // protección de nudillos
    }
    const th = new T.Mesh(new T.CapsuleGeometry(.01, .03, 3, 8), M.glove); th.position.set(.012, .04, -.026); th.rotation.set(.3, 0, -.9); g.add(th);
    // manga con camuflaje y puño elástico
    const cuff = new T.Mesh(new T.CylinderGeometry(.03, .032, .03, 16), M.pad); cuff.position.set(-.01, -.05, 0); g.add(cuff);
    const arm = new T.Mesh(new T.CylinderGeometry(.036, .05, .55, 18), M.sleeve); arm.position.set(-.02, -.33, 0); g.add(arm);
    for(let i=0;i<4;i++){ const w = new T.Mesh(new T.TorusGeometry(.04 + i*.003, .005, 6, 18), M.sleeve); w.rotation.x = Math.PI/2; w.position.set(-.02, -.1 - i*.1, 0); g.add(w); }   // pliegues
    Object.assign(g.position, opts.pos); g.rotation.set(...opts.rot);
    return g;
  }

  /* ---------- carabina ---------- */
  function buildRifle(){
    const G = new T.Group();
    // receptor superior e inferior
    extrude([[-.13,0],[.13,0],[.13,.04],[.11,.046],[-.12,.046],[-.13,.035]], .034, M.alu, G);
    extrude([[-.12,0],[.1,0],[.1,-.022],[.065,-.03],[.065,-.07],[-.005,-.07],[-.005,-.03],[-.06,-.034],[-.12,-.02]], .03, M.alu, G);
    box(.05, .02, .002, M.dark, .02, .022, .018, G);                                  // ventana de expulsión
    box(.012, .012, .006, M.steel, -.035, -.012, -.018, G);                           // retén del cargador
    box(.02, .008, .004, M.steel, -.07, .012, -.018, G);                              // retén del cerrojo
    const sel = cylX(.006, .004, M.steel, -.085, -.008, -.017, G, 12); sel.rotation.set(Math.PI/2, 0, 0);   // selector
    rail(-.12, .13, .049, G);
    box(.03, .012, .012, M.alu, -.14, .043, 0, G);                                    // palanca de carga
    box(.012, .01, .04, M.alu, -.152, .043, 0, G);
    // guardamanos octogonal con ranuras
    const hg = new T.Mesh(new T.CylinderGeometry(.027, .027, .29, 8), M.alu); hg.rotation.z = -Math.PI/2; hg.rotation.x = Math.PI/8; hg.position.set(.275, .022, 0); G.add(hg);
    for(let x = .16; x < .4; x += .035) for(const side of [-1, 1]) box(.022, .007, .004, M.dark, x, .02, side*.026, G);
    rail(.13, .41, .049, G, .02);
    // cañón y freno de boca
    cylX(.0085, .14, M.steel, .48, .022, 0, G);
    const brake = cylX(.013, .055, M.steel, .575, .022, 0, G, 8);
    for(let i=0;i<3;i++) box(.006, .028, .028, M.dark, .558 + i*.014, .03, 0, G);
    box(.01, .03, .01, M.alu, .395, .065, 0, G);                                      // alza delantera abatible
    // empuñadura vertical delantera
    extrude([[.3,0],[.33,0],[.325,-.075],[.3,-.078],[.29,-.074]], .026, M.poly, G).position.y = -.005;
    // pistolete
    extrude([[-.09,-.018],[-.055,-.022],[-.075,-.125],[-.1,-.13],[-.118,-.12]], .03, M.poly, G);
    // guardamonte y cola del disparador
    box(.065, .004, .012, M.alu, -.03, -.043, 0, G);
    const trig = box(.004, .022, .006, M.steel, -.04, -.03, 0, G); trig.rotation.z = .25;
    // cargador curvo (se anima al recargar)
    const mag = new T.Group(); mag.position.set(.03, -.07, 0); G.add(mag);
    extrude([[-.034,0],[.034,0],[.055,-.15],[.052,-.165],[-.02,-.165],[-.034,-.15]], .024, M.tan, mag);
    box(.075, .012, .03, M.poly, .017, -.17, 0, mag);
    for(let y = -.03; y > -.14; y -= .028) box(.002, .012, .027, M.poly, -.03 + (-y)*.15, y, 0, mag);
    // tubo del amortiguador y culata
    cylX(.016, .2, M.alu, -.22, .022, 0, G);
    extrude([[-.38,-.065],[-.3,-.03],[-.24,-.012],[-.24,.045],[-.36,.048],[-.39,.04]], .042, M.poly, G);
    box(.018, .12, .046, M.rubber, -.395, -.01, 0, G).rotation.z = .1;                // cantonera
    // mira holográfica sobre el riel
    const s = new T.Group(); s.position.set(.03, .055, 0); G.add(s);
    box(.085, .012, .034, M.alu, 0, .006, 0, s);
    extrude([[-.04,0],[.04,0],[.04,.052],[-.04,.052]], .003, M.alu, s).position.z = .019;
    extrude([[-.04,0],[.04,0],[.04,.052],[-.04,.052]], .003, M.alu, s).position.z = -.019;
    box(.085, .006, .042, M.alu, 0, .055, 0, s);
    const win = new T.Mesh(new T.PlaneGeometry(.036, .04), M.glass); win.rotation.y = Math.PI/2; win.position.set(.03, .03, 0); s.add(win);
    box(.012, .012, .012, M.poly, -.03, .014, -.026, s);                              // botones de brillo
    const dot = new T.Mesh(new T.SphereGeometry(.0018, 8, 6), M.red); dot.position.set(.031, .03, 0); s.add(dot);
    return {G, mag, muzzle:new T.Vector3(.61, .022, 0), eject:new T.Vector3(.02, .025, .02), magHome:mag.position.clone(),
      hands:[{pos:{x:-.085, y:-.07, z:.01}, rot:[0, .1, -.35]}, {pos:{x:.29, y:-.035, z:-.012}, rot:[.2, -.2, -.1]}]};
  }

  /* ---------- pistola ---------- */
  function buildPistol(){
    const G = new T.Group();
    // corredera con estrías
    extrude([[-.09,0],[.1,0],[.105,.008],[.1,.032],[-.085,.034],[-.095,.026]], .028, M.alu, G);
    for(let i=0;i<8;i++) box(.003, .026, .03, M.dark, -.08 + i*.007, .017, 0, G);
    box(.035, .012, .002, M.dark, .02, .02, .015, G);
    box(.012, .008, .01, M.dark, .088, .038, 0, G);                                   // mira delantera
    box(.014, .01, .022, M.dark, -.08, .038, 0, G);                                   // mira trasera
    cylX(.0075, .01, M.dark, .107, .016, 0, G);
    // armazón y empuñadura
    extrude([[-.09,0],[.095,0],[.095,-.018],[.02,-.022],[-.035,-.022],[-.055,-.13],[-.1,-.13],[-.105,-.03]], .026, M.poly, G);
    for(let y = -.04; y > -.12; y -= .012) box(.03, .002, .029, M.poly, -.075 - (y+.04)*-.25, y, 0, G);
    const tg = new T.Mesh(new T.TorusGeometry(.018, .003, 6, 16, Math.PI), M.poly); tg.rotation.z = Math.PI; tg.position.set(-.005, -.02, 0); G.add(tg);
    box(.004, .018, .006, M.steel, -.01, -.022, 0, G).rotation.z = .2;
    rail(.03, .09, -.024, G, .018);
    const mag = new T.Group(); mag.position.set(-.08, -.11, 0); G.add(mag);
    box(.04, .03, .022, M.rubber, 0, -.02, 0, mag).rotation.z = -.25;
    return {G, mag, muzzle:new T.Vector3(.112, .016, 0), eject:new T.Vector3(.02, .03, .015), magHome:mag.position.clone(),
      hands:[{pos:{x:-.075, y:-.075, z:.012}, rot:[0, .15, -.3]}, {pos:{x:-.07, y:-.08, z:-.03}, rot:[.6, -.6, -.25]}]};
  }

  const rig = new T.Group(); cam.add(rig);          // se mueve con la cámara
  const W = {};
  for(const [name, fn] of [['rifle', buildRifle], ['pistol', buildPistol]]){
    const w = fn();
    const holder = new T.Group(); holder.add(w.G);
    w.G.rotation.y = Math.PI/2;                     // el cañón apunta hacia delante (-Z)
    for(const h of w.hands) hand(w.G, h);
    w.holder = holder; holder.visible = false; rig.add(holder);
    W[name] = w;
  }
  // pose de cadera de cada arma
  const POSE = {
    rifle:  {pos:new T.Vector3(.07, -.14, -.55), rot:new T.Euler(.05, .36, 0)},
    pistol: {pos:new T.Vector3(.03, -.09, -.52), rot:new T.Euler(.05, .14, 0)}
  };
  const ADS = {
    rifle:  {pos:new T.Vector3(0, -.1, -.14), rot:new T.Euler(0, 0, 0)},
    pistol: {pos:new T.Vector3(0, -.06, -.2), rot:new T.Euler(0, 0, 0)}
  };

  /* ---------- fogonazo y casquillos ---------- */
  const flashTex = canvasTex(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(.25, 'rgba(255,200,90,.95)'); r.addColorStop(.6, 'rgba(255,120,20,.35)'); r.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = r; g.translate(64, 64);
    for(let i=0;i<6;i++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(0, -6); g.lineTo(62, 0); g.lineTo(0, 6); g.fill(); }
    g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
  });
  const flashMat = new T.MeshBasicMaterial({map:flashTex, transparent:true, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide});
  const flash = new T.Group();
  for(let i=0;i<3;i++){ const p = new T.Mesh(new T.PlaneGeometry(.16, .16), flashMat); p.rotation.set(i === 0 ? 0 : Math.PI/2, i === 2 ? Math.PI/2 : 0, 0); flash.add(p); }
  flash.visible = false; scene.add(flash);
  const shellGeo = new T.CylinderGeometry(.0045, .0045, .022, 10);
  const shells = [];

  /* ---------- estado y animación ---------- */
  const st = {weapon:'rifle', ads:0, adsT:0, recoil:0, recoilV:0, rotKick:0, rotKickV:0, side:0,
    reloadStart:0, reloadDur:0, swapStart:0, flashT:0, swayX:0, swayY:0, lastYaw:null, lastPitch:null, visible:true};
  W.rifle.holder.visible = true;
  let w0 = innerWidth, h0 = innerHeight;
  function resize(){
    w0 = innerWidth; h0 = innerHeight;
    renderer.setSize(w0, h0, false);
    cam.aspect = w0/h0;
    // en vertical el campo de visión horizontal es estrecho: se ensancha para que el arma quepa
    cam.fov = cam.aspect < 1 ? 62 : 50;
    cam.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  const tmp = new T.Vector3();
  function frame(now, o){
    if(w0 !== innerWidth || h0 !== innerHeight) resize();
    const dt = Math.min(.05, (now - (st.last || now))/1000); st.last = now;
    const w = W[st.weapon];
    // apuntar (ADS)
    st.ads += ((o.ads ? 1 : 0) - st.ads) * Math.min(1, dt*14);
    // balanceo según el giro del móvil (el arma se queda un poco atrás)
    if(st.lastYaw != null){
      let dy = o.yaw - st.lastYaw; dy = ((dy + 540) % 360) - 180;
      st.swayX += (-dy*.004 - st.swayX)*Math.min(1, dt*8);
      st.swayY += ((o.pitch - st.lastPitch)*.004 - st.swayY)*Math.min(1, dt*8);
    }
    st.lastYaw = o.yaw; st.lastPitch = o.pitch;
    // muelles del retroceso
    st.recoilV += (-st.recoil*420 - st.recoilV*28)*dt; st.recoil += st.recoilV*dt;
    st.rotKickV += (-st.rotKick*380 - st.rotKickV*24)*dt; st.rotKick += st.rotKickV*dt;
    const t = now/1000, breath = Math.sin(t*1.6)*.0025*(1 - st.ads*.8);
    const P = POSE[st.weapon], A = ADS[st.weapon], H = w.holder;
    H.position.lerpVectors(P.pos, A.pos, st.ads);
    H.position.x += st.swayX*(1 - st.ads*.7); H.position.y += breath + st.swayY*(1 - st.ads*.7);
    H.position.z += st.recoil;
    H.rotation.set(P.rot.x*(1-st.ads) + st.rotKick + st.swayY*2, P.rot.y*(1-st.ads) + st.swayX*3, st.side*.02);
    // recarga: el arma se inclina, sale el cargador y entra otro
    if(st.reloadDur){
      const k = (now - st.reloadStart)/st.reloadDur;
      if(k >= 1){ st.reloadDur = 0; w.mag.position.copy(w.magHome); w.mag.visible = true; }
      else {
        const tilt = Math.sin(Math.min(1, k*1.15)*Math.PI);
        H.rotation.z += tilt*.55; H.rotation.x -= tilt*.25; H.position.y -= tilt*.03;
        const out = k < .45 ? Math.min(1, k/.25) : (k < .55 ? 1 : 1 - Math.min(1, (k - .55)/.3));
        w.mag.position.set(w.magHome.x, w.magHome.y - out*.25, w.magHome.z);
        w.mag.visible = out < .98;
      }
    }
    // cambio de arma: baja y sube
    if(st.swapStart){
      const k = (now - st.swapStart)/450;
      if(k >= 1) st.swapStart = 0;
      else H.position.y -= Math.sin(k*Math.PI)*.12;
    }
    H.visible = st.ads < .97;                        // con la mira puesta se ve la mira 2D
    // fogonazo
    const fl = now - st.flashT < 45;
    flash.visible = fl && H.visible;
    flashLight.intensity = now - st.flashT < 60 ? 3.5 : 0;
    if(fl){
      H.updateMatrixWorld(true);
      tmp.copy(w.muzzle); w.G.localToWorld(tmp);
      flash.position.copy(tmp); flashLight.position.copy(tmp);
      flash.quaternion.copy(H.getWorldQuaternion(new T.Quaternion()));
      flash.rotateZ(Math.random()*3); flash.scale.setScalar(.7 + Math.random()*.6);
    }
    // casquillos con gravedad
    for(let i = shells.length - 1; i >= 0; i--){
      const s = shells[i]; s.v.y -= 2.6*dt; s.m.position.addScaledVector(s.v, dt);
      s.m.rotation.x += s.r*dt; s.m.rotation.z += s.r*.7*dt;
      if(now - s.t > 700){ cam.remove(s.m); shells.splice(i, 1); }
    }
    updateEnvFromVideo(o.video, now);
    renderer.render(scene, cam);
  }

  return {
    frame, POSE, ADS, cam,
    setWeapon(name){ if(!W[name] || name === st.weapon) return; W[st.weapon].holder.visible = false; st.weapon = name; W[name].holder.visible = true; st.swapStart = performance.now(); st.reloadDur = 0; },
    fire(){
      const now = performance.now(), pistol = st.weapon === 'pistol';
      st.recoilV += pistol ? .9 : .7; st.rotKickV += pistol ? 5 : 3.2; st.side = (Math.random() - .5);
      st.flashT = now;
      // casquillo
      const w = W[st.weapon];
      if(shells.length < 14){
        w.holder.updateMatrixWorld(true);
        const p = w.eject.clone(); w.G.localToWorld(p); cam.worldToLocal(p);
        const m = new T.Mesh(shellGeo, M.brass); m.position.copy(p); cam.add(m);
        shells.push({m, t:now, r:20 + Math.random()*20, v:new T.Vector3(.5 + Math.random()*.3, .6 + Math.random()*.3, .1)});
      }
    },
    reload(ms){ st.reloadStart = performance.now(); st.reloadDur = ms; },
    // posición del cañón en la pantalla (para el destello 2D y los trazos)
    muzzleScreen(){
      const w = W[st.weapon]; w.holder.updateMatrixWorld(true);
      const p = w.muzzle.clone(); w.G.localToWorld(p); p.project(cam);
      return {x:(p.x + 1)/2*innerWidth, y:(1 - p.y)/2*innerHeight};
    }
  };
}
