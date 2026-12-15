gsap.registerPlugin(ScrollTrigger);
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---------- Rendimiento: modo liviano en celular ---------- */
const mobile = matchMedia("(max-width: 900px), (hover: none)").matches;
const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 2);   // canvas a menor resolución = mucho más rápido
if (mobile) document.documentElement.classList.add("is-lite");
// Ejecuta fn en cada frame SOLO mientras el elemento se ve en pantalla
const whenVisible = (el, fn) => {
  let on = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { gsap.ticker.add(fn); on = true; }
    else if (!e.isIntersecting && on) { gsap.ticker.remove(fn); on = false; }
  }, { rootMargin: "100px" }).observe(el);
};
// Brasa pre-dibujada (reemplaza shadowBlur, que es lentísimo en celular)
const emberSprite = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,220,150,1)"); grd.addColorStop(0.18, "rgba(255,140,50,.95)");
  grd.addColorStop(0.45, "rgba(255,74,18,.35)"); grd.addColorStop(1, "rgba(255,74,18,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  return c;
})();

/* ---------- Smooth scroll (Lenis) ---------- */
const lenis = new Lenis({ lerp: 0.09 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const href = a.getAttribute("href");
    if (href.length > 1) lenis.scrollTo(href, { duration: 1.4 });
  })
);

/* ---------- Menú hamburguesa (celular) ---------- */
(() => {
  const btn = document.querySelector(".nav__burger");
  const menu = document.querySelector(".mnav");
  const toggle = (open) => {
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (open) {
      menu.hidden = false; lenis.stop();
      gsap.fromTo(menu, { clipPath: "circle(0% at 92% 4%)" }, { clipPath: "circle(150% at 92% 4%)", duration: 0.7, ease: "power3.inOut" });
      gsap.fromTo(menu.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, delay: 0.25, ease: "power3.out" });
    } else {
      gsap.to(menu, { clipPath: "circle(0% at 92% 4%)", duration: 0.5, ease: "power3.inOut", onComplete: () => { menu.hidden = true; } });
      lenis.start();
    }
  };
  btn.addEventListener("click", () => toggle(menu.hidden));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); e.stopImmediatePropagation();
    toggle(false);
    lenis.scrollTo(a.getAttribute("href"), { duration: 1.4 });
  }));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) toggle(false); });
})();

/* ---------- Custom cursor ---------- */
const cursor = document.querySelector(".cursor");
const xTo = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3" });
const yTo = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3" });
window.addEventListener("mousemove", (e) => { xTo(e.clientX); yTo(e.clientY); });
document.querySelectorAll("a, .card").forEach((el) => {
  el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
  el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
});

/* ---------- Magnetic buttons ---------- */
document.querySelectorAll(".magnetic").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4 });
  });
  el.addEventListener("mouseleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, .4)" }));
});

/* ---------- Preloader + hero intro ---------- */
const counter = { v: 0 };
const countEl = document.querySelector(".loader__count");
const intro = gsap.timeline();
intro
  .to(counter, { v: 100, duration: reduce ? 0.2 : mobile ? 0.6 : 0.9, ease: "power2.inOut", onUpdate: () => (countEl.textContent = Math.round(counter.v)) })
  .to(".loader", { yPercent: -100, duration: 0.6, ease: "power4.inOut" })
  .from(".ring", { scale: 0.4, opacity: 0, rotate: -90, duration: 1, ease: "expo.out" }, "-=0.25")
  .from(".hero__photo", { y: 120, opacity: 0, duration: 0.9, ease: "power4.out" }, "<0.1")
  .from(".hero__title .split", { yPercent: 110, duration: 0.8, stagger: 0.08, ease: "power4.out" }, "<0.05")
  .from(".hero .reveal-up", { y: 30, opacity: 0, duration: 0.6, stagger: 0.05 }, "-=0.55")
  .from(".nav > *", { y: -30, opacity: 0, duration: 0.6, stagger: 0.06 }, "<")
  .from(".hero__side", { opacity: 0, x: 30, duration: 0.7 }, "<");

/* Ring breathes + glow pulses (en celular: solo escala, sin repintar la sombra gigante) */
if (mobile) intro.add(() => gsap.fromTo(".ring", { scale: 1 }, { scale: 1.03, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" }));
else gsap.to(".ring", { boxShadow: "0 0 30px #ff6a2a, 0 0 90px #ff4a12, 0 0 200px rgba(255,74,18,.85), inset 0 0 60px rgba(255,74,18,.8)", duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
gsap.to(".orb", { scale: 1.3, opacity: 0.7, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.5 });

/* Mouse parallax on the visual */
window.addEventListener("mousemove", (e) => {
  const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
  gsap.to(".ring", { x: dx * 30, y: dy * 20, duration: 1.2 });
  gsap.to(".hero__photo", { x: dx * -15, duration: 1.2 });
  gsap.to(".hero__glow", { x: dx * 60, y: dy * 40, duration: 1.6 });
});

/* Parallax on scroll */
gsap.to(".hero__visual", { yPercent: 18, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
gsap.to(".hero__content", { yPercent: -20, opacity: 0.2, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

/* Nav background after scrolling */
ScrollTrigger.create({ start: 80, onToggle: (s) => document.querySelector(".nav").classList.toggle("is-scrolled", s.isActive) });

/* ---------- Embers (canvas particles) ---------- */
(() => {
  const cv = document.querySelector(".hero__embers");
  const ctx = cv.getContext("2d");
  let W, H, parts = [];
  const resize = () => { W = cv.width = cv.offsetWidth * DPR; H = cv.height = cv.offsetHeight * DPR; };
  resize(); addEventListener("resize", resize);
  const spawn = (initial) => ({
    x: W * (0.35 + Math.random() * 0.65), y: initial ? Math.random() * H : H + 10,
    r: (Math.random() * 2.2 + 0.4) * DPR, vy: -(Math.random() * 0.8 + 0.25) * DPR,
    vx: (Math.random() - 0.5) * 0.4, life: Math.random() * Math.PI * 2, shard: Math.random() < 0.12,
  });
  for (let i = 0; i < (reduce ? 0 : mobile ? 45 : 110); i++) parts.push(spawn(true));
  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx + Math.sin(p.life) * 0.3; p.life += 0.02;
      const a = 0.5 + Math.sin(p.life * 2) * 0.4;
      if (p.shard) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life);
        ctx.fillStyle = `rgba(255,90,30,${a * 0.8})`;
        ctx.beginPath(); ctx.moveTo(0, -p.r * 3); ctx.lineTo(p.r * 2, 0); ctx.lineTo(0, p.r * 3); ctx.lineTo(-p.r * 1.5, 0); ctx.fill(); ctx.restore();
      } else {
        const s = p.r * 7;
        ctx.globalAlpha = Math.max(0, a);
        ctx.drawImage(emberSprite, p.x - s / 2, p.y - s / 2, s, s);
        ctx.globalAlpha = 1;
      }
      if (p.y < -20) Object.assign(p, spawn(false));
    }
  };
  whenVisible(cv, tick);
})();

/* ---------- Carrusel destacado: cambia de color con cada proyecto ----------
   Para usar tus imágenes, añade  img: "assets/proyecto1.png"  a cada slide. */
// Todas las variantes salen de la paleta del inicio: negro + fuego (naranja, ámbar, carmesí, magma)
const SPOT_SLIDES = [
  { title: "Marca<br><b>ZonaFiber</b>", desc: "Mi propia empresa de internet por fibra óptica: logo, colores e imagen de marca diseñados por mí.", metric: "2025", old: "fundación", cat: 0, caption: "Internet por fibra, con identidad propia", s: ["#ff4a12", "#ff9a3c"], f: ["#ff4a12", "#0d0605"], tint: "#ff5a1a" },
  { title: "Red<br><b>FTTH</b>", desc: "Diseño e implementación de la red: OLT GPON, MikroTik, CTOs y cajas de distribución.", metric: "GPON", old: "tecnología", cat: 1, caption: "Del diseño de red a la casa del cliente", s: ["#ff8a2a", "#ffc070"], f: ["#ff7a1f", "#120805"], tint: "#3a2014" },
  { title: "Flyers<br><b>Publicidad</b>", desc: "Flyers, carteles y piezas para promocionar los planes de internet en el barrio.", metric: "Ps", old: "Photoshop", cat: 2, caption: "Diseño que se ve desde la calle", s: ["#d4180c", "#ff4a12"], f: ["#c4140a", "#100404"], tint: "#b3160b" },
  { title: "Logos<br><b>Vectoriales</b>", desc: "Logotipos y manuales de identidad corporativa hechos en Illustrator.", metric: "Ai", old: "Illustrator", cat: 0, caption: "Marcas simples, fuertes y claras", s: ["#ffb02e", "#ff6a1f"], f: ["#e0701c", "#0e0b0a"], tint: "#2a2522" },
  { title: "Instalaciones<br><b>en campo</b>", desc: "Desde 2019 instalando fibra óptica y HFC para Sitem, Movistar y Osiris Group.", metric: "2019", old: "desde", cat: 3, caption: "Experiencia real, cable por cable", s: ["#ff3d00", "#ff8a3c"], f: ["#ff3d00", "#0a0403"], tint: "#ff7a2e" },
];
const SPOT_CATS = ["Branding", "Redes", "Publicidad", "Fibra óptica"];

(() => {
  const sec = document.querySelector(".spot");
  const stage = sec.querySelector(".spot__stage");
  const chips = sec.querySelector(".spot__chips");
  const n = SPOT_SLIDES.length;
  const DUR = 4.5;
  let idx = 0, busy = false, hover = false;

  chips.innerHTML = SPOT_CATS.map((c) => `<span>${c}</span>`).join("");
  sec.querySelector(".spot__counter").lastChild.textContent = " / " + String(n).padStart(2, "0");

  const makeItem = (s) => {
    const el = document.createElement("div");
    el.className = "spot__item";
    el.innerHTML = `<figure class="media" data-label="${s.title.replace(/<[^>]+>/g, " ")}"></figure>`;
    const m = el.firstChild;
    m.style.setProperty("--tint", s.tint);
    if (s.img) m.style.setProperty("--img", `url(${s.img})`);
    gsap.set(el, { xPercent: -50, yPercent: -50 });
    return el;
  };
  const fill = (s, i) => {
    const sw = sec.querySelectorAll(".spot__swap");
    sw[0].innerHTML = s.title; sw[1].textContent = s.desc; sw[2].textContent = s.metric; sw[3].textContent = s.old; sw[4].textContent = s.caption;
    [...chips.children].forEach((c, k) => c.classList.toggle("is-on", k === s.cat));
    sec.querySelector(".spot__counter b").textContent = String(i + 1).padStart(2, "0");
    const nx = SPOT_SLIDES[(i + 1) % n];
    sec.querySelector(".spot__next .media").style.setProperty("--tint", nx.tint);
  };
  const colors = (s, d = 1) => gsap.to(sec, { "--s1": s.s[0], "--s2": s.s[1], "--f1": s.f[0], "--f2": s.f[1], duration: d, ease: "power2.inOut" });

  // estado inicial
  let current = makeItem(SPOT_SLIDES[0]);
  stage.appendChild(current);
  fill(SPOT_SLIDES[0], 0);
  colors(SPOT_SLIDES[0], 0);

  const bar = sec.querySelector(".spot__progress i");
  const timer = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: "none", paused: true, onComplete: () => go(1) });

  function go(dir) {
    if (busy) return;
    busy = true;
    idx = (idx + dir + n) % n;
    const s = SPOT_SLIDES[idx];
    const old = current;
    current = makeItem(s);
    stage.appendChild(current);
    const swaps = sec.querySelectorAll(".spot__swap");
    gsap.timeline({ onComplete: () => { old.remove(); busy = false; timer.restart(); if (hover) timer.pause(); } })
      .to(old, { xPercent: -50 - 90 * dir, rotate: -18 * dir, scale: 0.75, opacity: 0, duration: 0.8, ease: "power3.in" }, 0)
      .add(colors(s, 1.1), 0.1)
      .to(swaps, { yPercent: -110, opacity: 0, duration: 0.35, stagger: 0.03, ease: "power2.in" }, 0)
      .add(() => fill(s, idx), 0.45)
      .fromTo(swaps, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: "power3.out" }, 0.48)
      .fromTo(current, { xPercent: -50 + 90 * dir, rotate: 20 * dir, scale: 0.7, opacity: 0 },
        { xPercent: -50, rotate: 0, scale: 1, opacity: 1, duration: 1.1, ease: "expo.out" }, 0.5);
  }

  sec.querySelectorAll(".spot__arrows button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.dir)));
  sec.querySelector(".spot__next").addEventListener("click", () => go(1));
  sec.addEventListener("mouseenter", () => { hover = true; timer.pause(); });
  sec.addEventListener("mouseleave", () => { hover = false; if (!busy) timer.resume(); });

  // Deslizar con el dedo (o arrastrar con el ratón): el objeto sigue al dedo y al soltar cambia de proyecto
  const frame = sec.querySelector(".spot__frame");
  let sx = 0, sy = 0, dx = 0, drag = false, locked = null;
  frame.addEventListener("pointerdown", (e) => {
    if (busy || e.button > 0 || e.target.closest("a, button")) return;
    drag = true; locked = null; sx = e.clientX; sy = e.clientY; dx = 0;
    timer.pause();
  });
  frame.addEventListener("pointermove", (e) => {
    if (!drag) return;
    dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (locked === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (locked !== "x") return;
    frame.setPointerCapture?.(e.pointerId);
    frame.classList.add("is-dragging");
    gsap.set(current, { x: dx * 0.6, rotate: dx * 0.04 });
  });
  const end = () => {
    if (!drag) return;
    drag = false; frame.classList.remove("is-dragging");
    gsap.to(current, { x: 0, rotate: 0, duration: 0.5, ease: "power3.out" });
    if (locked === "x" && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    else if (!hover) timer.resume();
  };
  frame.addEventListener("pointerup", end);
  frame.addEventListener("pointercancel", end);
  // en celular no hay "salir con el ratón": tras tocar sigue el autoplay
  if (matchMedia("(hover: none)").matches) sec.addEventListener("touchend", () => { hover = false; });
  // flotación suave del objeto
  gsap.to(stage, { y: -14, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
  // empieza a rotar cuando entra en pantalla
  ScrollTrigger.create({ trigger: sec, start: "top 60%", once: true, onEnter: () => { if (!reduce) timer.play(); } });
  gsap.from(".spot__left > *, .spot__right > *, .spot__bar", { y: 40, opacity: 0, stagger: 0.06, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: sec, start: "top 60%" } });
})();

/* ---------- Carrusel 3D (coverflow) ---------- */
(() => {
  const wrap = document.querySelector(".coverflow");
  const cards = [...wrap.querySelectorAll(".cf-card")];
  const n = cards.length;
  const countEl = document.querySelector(".reel__count b");
  let target = 0, cur = 0, dragging = false, startX = 0, startT = 0, moved = 0, hover = false;
  let stepW = cards[0].offsetWidth * 0.62;                  // medido una vez (no en cada frame)
  addEventListener("resize", () => { stepW = cards[0].offsetWidth * 0.62; last = NaN; });
  const step = () => stepW;
  let last = NaN;

  const render = () => {
    cur += (target - cur) * 0.08;
    if (Math.abs(cur - last) < 0.0005) return;              // quieto: no recalcula nada
    last = cur;
    cards.forEach((c, i) => {
      let o = i - cur;
      o = ((o % n) + n + n / 2) % n - n / 2;               // wrap to [-n/2, n/2)
      const a = Math.abs(o);
      const x = o * step();
      const ry = Math.max(-60, Math.min(60, -o * 38));
      c.style.transform = `translate(-50%,-50%) translate3d(${x}px,0,${-a * 200}px) rotateY(${ry}deg) scale(${1 - Math.min(a, 3) * 0.06})`;
      c.style.opacity = a > 3.2 ? 0 : 1 - a * 0.18;
      c.style.zIndex = 100 - Math.round(a * 10);
      if (!mobile) c.style.filter = `brightness(${1 - Math.min(a, 3) * 0.22})`;
    });
    const active = ((Math.round(cur) % n) + n) % n;
    cards.forEach((c, i) => c.classList.toggle("is-active", i === active));
    countEl.textContent = String(active + 1).padStart(2, "0");
  };
  render();
  whenVisible(wrap, render);
  document.querySelector(".reel__count").lastChild.textContent = " / " + String(n).padStart(2, "0");

  wrap.addEventListener("pointerdown", (e) => { dragging = true; moved = 0; startX = e.clientX; startT = target; wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    moved = e.clientX - startX;
    target = startT - moved / step();
  });
  const end = () => { if (!dragging) return; dragging = false; target = Math.round(target); };
  wrap.addEventListener("pointerup", end);
  wrap.addEventListener("pointercancel", end);
  cards.forEach((c, i) => c.addEventListener("click", () => {
    if (Math.abs(moved) > 5) return;
    let o = i - Math.round(target); o = ((o % n) + n + n / 2) % n - n / 2;
    target = Math.round(target) + Math.round(o);
  }));
  wrap.addEventListener("mouseenter", () => (hover = true));
  wrap.addEventListener("mouseleave", () => (hover = false));
  document.querySelectorAll(".reel__btn").forEach((b) => b.addEventListener("click", () => (target = Math.round(target) + +b.dataset.dir)));
  if (!reduce) setInterval(() => { if (!dragging && !hover) target = Math.round(target) + 1; }, 3500);

  gsap.from(".coverflow__stage", { y: 160, opacity: 0, rotateX: 25, duration: 1.4, ease: "power4.out", scrollTrigger: { trigger: ".coverflow", start: "top 85%" } });
  gsap.from(".reel__head > *", { y: 50, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".reel", start: "top 75%" } });
})();

/* ---------- Filas infinitas (se aceleran con el scroll) ---------- */
document.querySelectorAll(".strip").forEach((strip) => {
  const track = strip.querySelector(".strip__track");
  track.innerHTML += track.innerHTML;                      // duplicate for seamless loop
  const dir = +strip.dataset.speed;
  let x = 0, half = track.scrollWidth / 2;                 // medido una vez
  addEventListener("resize", () => (half = track.scrollWidth / 2));
  addEventListener("load", () => (half = track.scrollWidth / 2));
  whenVisible(strip, () => {
    const boost = Math.min(Math.abs(lenis.velocity) * 0.6, 25);
    x -= dir * (reduce ? 0 : 0.8 + boost);
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
});

/* ---------- 01 Sobre mí: portada de cine ---------- */
(() => {
  const cine = document.querySelector(".cine");
  const portrait = cine.querySelector(".cine__portrait");
  const img = new Image();
  img.onload = () => { portrait.style.backgroundImage = `url(${portrait.dataset.src})`; portrait.classList.add("has-img"); };
  img.src = portrait.dataset.src;

  // chispas que suben
  const sp = cine.querySelector(".cine__sparks");
  for (let i = 0; i < (reduce ? 0 : mobile ? 14 : 40); i++) {
    const s = document.createElement("i");
    const size = 1 + Math.random() * 3;
    Object.assign(s.style, {
      left: 30 + Math.random() * 70 + "%", width: size + "px", height: size + "px",
      animationDuration: 5 + Math.random() * 7 + "s", animationDelay: -Math.random() * 10 + "s",
    });
    s.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
    sp.appendChild(s);
  }

  // entrada tipo tráiler
  const tl = gsap.timeline({ scrollTrigger: { trigger: cine, start: "top 75%" } });
  tl.from(cine, { clipPath: "inset(50% 0 50% 0)", duration: 1.2, ease: "power4.inOut" })
    .from(portrait, mobile ? { scale: 1.15, opacity: 0, duration: 1, ease: "power2.out" } : { scale: 1.25, filter: "brightness(0)", duration: 1.8, ease: "power2.out" }, "-=0.6")
    .from(".cine__logo, .cine__menu a, .cine__social a", { x: -30, opacity: 0, stagger: 0.06, duration: 0.6 }, "-=1.3")
    .from(".cine__play", { scale: 0, duration: 0.8, ease: "back.out(2)" }, "-=0.8")
    .from(".cine__bottom > *, .cine__thumb", { y: 30, opacity: 0, stagger: 0.08, duration: 0.7 }, "-=0.6");
  // zoom lento del retrato con el scroll
  gsap.to(portrait, { scale: 1.08, yPercent: -4, ease: "none", scrollTrigger: { trigger: cine, start: "top bottom", end: "bottom top", scrub: true } });
})();

/* ---------- Intro "Ver más": persona quieta, herramientas volando ---------- */
(() => {
  const intro = document.querySelector(".intro");
  const back = intro.querySelector(".intro__space");
  const front = intro.querySelector(".intro__space--front");
  const cv = intro.querySelector(".intro__warp");
  const ctx = cv.getContext("2d");

  const curve = `<svg class="fly fly--curve" viewBox="0 0 220 120"><path d="M10 100 C 60 -20, 160 140, 210 20"/><circle cx="10" cy="100" r="6"/><circle cx="210" cy="20" r="6"/><circle cx="60" cy="-20" r="0"/></svg>`;
  const TEMPLATES = [
    `<div class="fly fly--app" style="--c:#ff4a12">Ps</div>`,
    `<div class="fly fly--app" style="--c:#ff9a3c">Ai</div>`,
    `<div class="fly fly--app" style="--c:#ffc070">Ae</div>`,
    `<div class="fly fly--app" style="--c:#d4180c">Pr</div>`,
    `<div class="fly fly--app" style="--c:#ff6a2a">Fg</div>`,
    `<div class="fly fly--app" style="--c:#ffb02e">Bl</div>`,
    `<div class="fly fly--panel"><b>Capas</b><p>Capa 1</p><p>Grupo 1</p><p>Rectángulo</p><p>Efectos</p></div>`,
    `<div class="fly fly--panel"><b>Propiedades</b><p>Opacidad 100%</p><p>Relleno</p><p>Trazo 2px</p></div>`,
    `<div class="fly fly--swatch"><i style="background:#ff2a00"></i><i style="background:#ff7a1f"></i><i style="background:#ffc070"></i><i style="background:#5e0904"></i><i style="background:#f5f1ec"></i></div>`,
    `<div class="fly fly--wheel"></div>`,
    `<div class="fly fly--tablet"></div>`,
    `<div class="fly fly--pen"></div>`,
    `<div class="fly fly--ruler"></div>`,
    `<div class="fly fly--type">T</div>`,
    curve,
    `<div class="fly fly--cursor">➤</div>`,
  ];

  const FAR = -3200, NEAR = 650;
  const items = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const place = (it, z) => {
    let x = rnd(-1, 1) * innerWidth * 0.9, y = rnd(-1, 1) * innerHeight * 0.7;
    if (Math.abs(x) < innerWidth * 0.14) x += Math.sign(x || 1) * innerWidth * 0.16;   // deja libre el centro (la persona)
    Object.assign(it, { x, y, z, rx: rnd(-40, 40), ry: rnd(-50, 50), rz: rnd(-30, 30), vr: rnd(-0.4, 0.4) });
  };
  for (let i = 0; i < 34; i++) {
    const tpl = document.createElement("div");
    tpl.innerHTML = TEMPLATES[i % TEMPLATES.length];
    const el = tpl.firstElementChild;
    (i % 3 === 0 ? front : back).appendChild(el);
    const it = { el };
    place(it, FAR + (i / 34) * (NEAR - FAR));
    items.push(it);
  }

  // estrellas para el efecto "warp"
  let W, H;
  const stars = Array.from({ length: mobile ? 180 : 420 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), z: Math.random() }));
  const resize = () => { W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; };
  addEventListener("resize", resize);

  const state = { speed: 5 };
  let mx = 0, my = 0, running = false;
  intro.addEventListener("mousemove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

  const frame = (t, dt) => {
    const k = dt / 16.7;
    // objetos 3D
    for (const it of items) {
      it.z += state.speed * 2.2 * k;
      it.rz += it.vr * k; it.ry += it.vr * 0.6 * k;
      if (it.z > NEAR) place(it, FAR);
      const o = Math.min(1, (it.z - FAR) / 600) * Math.min(1, (NEAR - it.z) / 250);
      it.el.style.opacity = Math.max(0, o);
      it.el.style.transform = `translate(-50%,-50%) translate3d(${it.x}px,${it.y}px,${it.z}px) rotateX(${it.rx}deg) rotateY(${it.ry}deg) rotateZ(${it.rz}deg)`;
    }
    const po = `${50 + mx * 12}% ${45 + my * 10}%`;
    back.style.perspectiveOrigin = front.style.perspectiveOrigin = po;
    // líneas de velocidad
    ctx.fillStyle = "rgba(5,3,2,0.35)"; ctx.fillRect(0, 0, W, H);
    const cx = W * (0.5 - mx * 0.1), cy = H * (0.45 - my * 0.1);
    for (const s of stars) {
      const z0 = s.z;
      s.z -= 0.004 * state.speed * k * 0.6;
      if (s.z <= 0.02) { s.z = 1; s.a = Math.random() * Math.PI * 2; s.r = Math.random(); }
      const p = (z) => { const d = (0.15 + s.r) / z * Math.min(W, H) * 0.25; return [cx + Math.cos(s.a) * d, cy + Math.sin(s.a) * d]; };
      const [x1, y1] = p(z0), [x2, y2] = p(s.z);
      ctx.strokeStyle = s.r > 0.7 ? "rgba(255,240,220,.8)" : `rgba(255,${90 + s.r * 120 | 0},30,${0.35 + (1 - s.z) * 0.6})`;
      ctx.lineWidth = (1 - s.z) * 2.5 * DPR;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
  };

  const openBtn = document.querySelector(".cine__play");
  function open() {
    const r = openBtn.getBoundingClientRect();
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    intro.hidden = false; resize(); lenis.stop();
    if (!running) { gsap.ticker.add(frame); running = true; }
    gsap.timeline()
      .fromTo(intro, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 1.1, ease: "power3.inOut" })
      .fromTo(state, { speed: 90 }, { speed: reduce ? 0 : 5, duration: 2.6, ease: "power3.out" }, 0)
      .from(".intro__person", { scale: 1.12, opacity: 0, filter: "brightness(3) blur(8px)", duration: 1.6, ease: "power3.out" }, 0.3)
      .from(".intro__text > *", { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" }, 1.1)
      .from(".intro__close, .intro__hint", { opacity: 0, duration: 0.5 }, 1.4);
    intro.querySelector(".intro__close").focus({ preventScroll: true });
  }
  function close() {
    const r = openBtn.getBoundingClientRect();
    gsap.to(intro, {
      clipPath: `circle(0% at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: 0.8, ease: "power3.inOut",
      onComplete: () => { intro.hidden = true; gsap.ticker.remove(frame); running = false; lenis.start(); openBtn.focus({ preventScroll: true }); },
    });
  }
  openBtn.addEventListener("click", open);
  intro.querySelector(".intro__close").addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !intro.hidden) close(); });
})();

/* ---------- 05 Servicios: tiras → portada → galería ----------
   Edita aquí tus servicios. Para poner imágenes:
   img: "assets/web.jpg" (tira y portada)  ·  gallery: ["assets/web1.jpg", ...] (ejemplos) */
const SERVICES = [
  { name: "Logotipos", tag: "Branding", short: "Logos vectoriales claros y fuertes.", tint: "#ff4a12",
    desc: "Diseño tu logo en Illustrator, en vector, listo para usar en cualquier tamaño.",
    includes: ["Bocetos y propuestas", "Logo vectorial y variantes", "Versiones en color y blanco y negro", "Archivos para web e imprenta"] },
  { name: "Identidad visual", tag: "Branding", short: "Colores, tipografías y manual de marca.", tint: "#d4180c",
    desc: "Le doy a tu marca una imagen coherente: logo, paleta, tipografías y un manual para usarlas.",
    includes: ["Logotipo", "Paleta y tipografías", "Manual de identidad corporativa", "Papelería básica"] },
  { name: "Flyers y carteles", tag: "Publicidad", short: "Piezas que se ven desde la calle.", tint: "#ff7a1f",
    desc: "Flyers, carteles y posters publicitarios hechos en Photoshop para promocionar tu negocio.",
    includes: ["Flyers impresos y digitales", "Carteles y banners", "Posters", "Archivos listos para imprenta"] },
  { name: "Redes sociales", tag: "Contenido", short: "Posts, historias y portadas.", tint: "#8e0f0a",
    desc: "Diseño de publicaciones e historias con la misma línea visual de tu marca.",
    includes: ["Posts y carruseles", "Historias", "Portadas y fotos de perfil", "Plantillas editables"] },
  { name: "Infografías", tag: "Diseño", short: "Información clara y visual.", tint: "#ffb02e",
    desc: "Convierto planes, precios o procesos en gráficos fáciles de entender.",
    includes: ["Tablas de planes y precios", "Infografías", "Gráficos para redes", "Material para clientes"] },
  { name: "Internet por fibra", tag: "ZonaFiber", short: "Fibra óptica al hogar (FTTH).", tint: "#ff6a2a",
    desc: "Con ZonaFiber llevo internet por fibra óptica hasta tu casa, con instalación y soporte propios.",
    includes: ["Instalación FTTH", "Configuración de ONT y WiFi", "Soporte técnico y postventa", "Mantenimiento preventivo"] },
  { name: "Redes MikroTik", tag: "Redes", short: "Configuración y administración.", tint: "#c4140a",
    desc: "Configuro y administro redes con MikroTik y equipos GPON para que funcionen estables.",
    includes: ["Routers MikroTik", "VLAN, PPPoE y DHCP", "OLT GPON, ONT y VSOL", "Diagnóstico de incidencias"] },
  { name: "Diseño de red FTTH", tag: "Fibra óptica", short: "Planificación y medición.", tint: "#ff9a3c",
    desc: "Planifico la red de fibra: distribución con CTOs, medición de potencia y certificación de enlaces.",
    includes: ["Diseño de la red", "CTOs y cajas de distribución", "Medición de potencia óptica", "Certificación de enlaces"] },
];

(() => {
  const svc = document.querySelector(".svc");
  const list = svc.querySelector(".svc__strips");
  const detail = svc.querySelector(".svc__detail");
  const cursorEl = document.querySelector(".cursor");
  const H = [92, 80, 100, 86, 96, 84, 90, 78], O = [4, 10, 0, 8, 2, 12, 6, 14];
  // posiciones de la galería: [izq %, arriba %, ancho %, alto %, velocidad]
  const PICS = [[5, 4, 13, 12, .35], [18, 20, 24, 30, .12], [63, 5, 22, 22, .25], [56, 50, 18, 18, .08], [84, 40, 11, 12, .4], [7, 56, 15, 16, .22], [36, 74, 20, 18, .15], [76, 72, 15, 16, .3]];
  let openIdx = -1, openStrip = null;

  list.innerHTML = SERVICES.map((s, i) => `
    <li class="svc__strip" tabindex="0" role="button" aria-label="Ver ${s.name}" style="--tint:${s.tint};--h:${H[i % 8]}%;--o:${O[i % 8]}%;${s.img ? `--img:url(${s.img})` : ""}">
      <span class="svc__strip-title">${s.name}</span>
      <span class="svc__strip-more">${s.short}</span>
      <span class="svc__strip-num">${String(i + 1).padStart(2, "0")}</span>
    </li>`).join("");
  const strips = [...list.children];

  /* --- Celular: carrusel deslizable (tarjeta central grande + vecinas asomando) --- */
  const mq = matchMedia("(max-width: 900px)");
  const dotsEl = document.createElement("div");
  dotsEl.className = "svc__dots";
  dotsEl.innerHTML = strips.map((_, i) => `<button aria-label="Servicio ${i + 1}"></button>`).join("");
  list.after(dotsEl);
  const dots = [...dotsEl.children];
  let mIdx = 0, mDrag = false, mX = 0, mY = 0, mDx = 0, mLock = null, moved = false;
  const gap = () => list.clientWidth * 0.66;
  function layout(offset = 0, anim = true) {
    if (!mq.matches) return;
    strips.forEach((st, k) => {
      const d = k - mIdx + offset / gap();
      const a = Math.min(Math.abs(d), 2);
      gsap.to(st, { x: d * gap(), scale: 1 - a * 0.14, rotateY: -d * 18, opacity: 1 - a * 0.35, zIndex: 10 - Math.round(a * 3),
        filter: `brightness(${1 - a * 0.35})`, duration: anim ? 0.6 : 0, ease: "power3.out", overwrite: true });
    });
    dots.forEach((b, k) => b.classList.toggle("is-on", k === mIdx));
  }
  const goM = (i) => { mIdx = (i + strips.length) % strips.length; layout(); };
  dots.forEach((b, k) => b.addEventListener("click", () => goM(k)));
  list.addEventListener("pointerdown", (e) => {
    if (!mq.matches) return;
    mDrag = true; moved = false; mLock = null; mX = e.clientX; mY = e.clientY; mDx = 0;
  });
  list.addEventListener("pointermove", (e) => {
    if (!mDrag) return;
    mDx = e.clientX - mX;
    const dy = e.clientY - mY;
    if (mLock === null && (Math.abs(mDx) > 8 || Math.abs(dy) > 8)) mLock = Math.abs(mDx) > Math.abs(dy) ? "x" : "y";
    if (mLock !== "x") return;
    moved = true;
    list.setPointerCapture?.(e.pointerId);
    layout(mDx, false);
  });
  const mEnd = () => {
    if (!mDrag) return;
    mDrag = false;
    if (mLock === "x" && Math.abs(mDx) > 40) goM(mIdx + (mDx < 0 ? 1 : -1));
    else layout();
  };
  list.addEventListener("pointerup", mEnd);
  list.addEventListener("pointercancel", mEnd);
  const applyMode = () => {
    svc.classList.toggle("svc--mobile", mq.matches);
    if (mq.matches) layout(0, false);
    else gsap.set(strips, { clearProps: "transform,opacity,zIndex,filter" });
  };
  mq.addEventListener("change", applyMode);
  addEventListener("resize", () => layout(0, false));
  applyMode();

  strips.forEach((st, i) => {
    st.addEventListener("click", () => {
      if (moved) { moved = false; return; }
      if (mq.matches && i !== mIdx) { goM(i); return; }   // tocar una vecina la trae al centro
      open(i, st);
    });
    st.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i, st); } });
    st.addEventListener("mouseenter", () => cursorEl.classList.add("is-hover"));
    st.addEventListener("mouseleave", () => cursorEl.classList.remove("is-hover"));
  });

  const rectIn = (el) => {
    const a = el.getBoundingClientRect(), b = detail.getBoundingClientRect();
    return `inset(${a.top - b.top}px ${b.right - a.right}px ${b.bottom - a.bottom}px ${a.left - b.left}px round 8px)`;
  };
  if (matchMedia("(hover: none)").matches || mq.matches) svc.querySelector(".svc__hint").textContent = "Desliza y toca un servicio";

  function build(s, i) {
    const gal = PICS.map((p, k) => {
      const src = s.gallery && s.gallery[k];
      return `<figure class="svd__pic" data-speed="${p[4]}" style="left:${p[0]}%;top:${p[1]}%;width:${p[2]}%;height:${p[3]}%">
        <div class="media" data-label="Ejemplo ${k + 1}" style="--tint:${s.tint};${src ? `--img:url(${src})` : ""}"></div></figure>`;
    }).join("");
    detail.style.setProperty("--tint", s.tint);
    detail.innerHTML = `
      <button class="svd__back">← Volver</button>
      <section class="svd__hero">
        <div class="svd__cover" data-label="Portada de ejemplo · ${s.name}" style="${s.img ? `--img:url(${s.img})` : ""}"></div>
        <div class="svd__heroText">
          <p class="svd__tag">${String(i + 1).padStart(2, "0")} · ${s.tag}</p>
          <h3 class="svd__title">${s.name}</h3>
          <p class="svd__desc">${s.desc}</p>
          <div class="svd__actions">
            <a href="#contact" class="pill svd__quote"><span>Cotizar</span><i></i></a>
            <a href="#" class="svd__add"><b>+</b>Ver ejemplos</a>
          </div>
        </div>
        <p class="svd__scroll"><i></i>Desliza</p>
      </section>
      <section class="svd__gallery">
        <h4 class="svd__gtitle"><small>Ejemplos</small>Galería</h4>
        ${gal}
      </section>
      <section class="svd__info">
        <div><h3>¿Qué <b>incluye</b>?</h3><ul class="svd__list">${s.includes.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="svd__next"><p>¿Te interesa ${s.name.toLowerCase()} para tu marca? Hablemos y armamos una propuesta a tu medida.</p>
          <a href="#contact" class="pill svd__quote"><span>Pedir presupuesto</span><i></i></a></div>
      </section>`;
    detail.querySelector(".svd__back").addEventListener("click", close);
    detail.querySelector(".svd__add").addEventListener("click", (e) => { e.preventDefault(); detail.scrollTo({ top: detail.clientHeight, behavior: "smooth" }); });
    detail.querySelectorAll(".svd__quote").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); close(); lenis.scrollTo("#contact", { duration: 1.4 }); }));
  }

  function onScroll() {
    const y = detail.scrollTop, h = detail.clientHeight, p = Math.min(y / h, 1);
    const hero = detail.querySelector(".svd__hero");
    if (!hero) return;
    hero.style.transform = `scale(${1 - p * 0.18})`;
    hero.style.opacity = 1 - p * 0.7;
    detail.querySelector(".svd__cover").style.transform = `translateY(${y * 0.35}px)`;
    const g = detail.querySelector(".svd__gallery");
    const rel = y - g.offsetTop + h;                        // empieza a moverse al entrar
    detail.querySelectorAll(".svd__pic").forEach((pic) => { pic.style.transform = `translateY(${-rel * pic.dataset.speed}px)`; });
  }
  detail.addEventListener("scroll", onScroll, { passive: true });

  function open(i, st) {
    if (openIdx !== -1) return;
    openIdx = i; openStrip = st;
    build(SERVICES[i], i);
    detail.hidden = false; detail.scrollTop = 0; onScroll();
    gsap.timeline()
      .fromTo(detail, { clipPath: rectIn(st) }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.9, ease: "expo.inOut" })
      .from(detail.querySelector(".svd__cover"), { scale: 1.35, duration: 1.4, ease: "power3.out" }, 0.1)
      .from(detail.querySelectorAll(".svd__heroText > *"), { y: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, 0.55)
      .from(detail.querySelectorAll(".svd__back, .svd__scroll"), { opacity: 0, duration: 0.5 }, 0.8);
    detail.querySelector(".svd__back").focus({ preventScroll: true });
  }
  function close() {
    if (openIdx === -1) return;
    gsap.to(detail, {
      clipPath: rectIn(openStrip), duration: 0.7, ease: "expo.inOut",
      onComplete: () => { detail.hidden = true; detail.innerHTML = ""; openStrip.focus({ preventScroll: true }); openIdx = -1; },
    });
  }
  svc.querySelector("[data-close]").addEventListener("click", (e) => { e.preventDefault(); close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && openIdx !== -1 && document.querySelector(".intro").hidden) close(); });

  // entrada: las tiras suben escalonadas
  gsap.from(strips, { yPercent: 40, opacity: 0, stagger: 0.07, duration: 1, ease: "power4.out", scrollTrigger: { trigger: svc, start: "top 75%" } });
  gsap.from(".svc__top, .svc__side a", { y: -20, opacity: 0, stagger: 0.05, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: svc, start: "top 70%" } });
})();

/* ---------- Brasas en toda la página (capa fija, pasa por todas las secciones) ---------- */
(() => {
  if (reduce) return;
  const cv = document.createElement("canvas");
  cv.className = "page-embers"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  let W, H, vel = 0, lastY = window.scrollY;
  const resize = () => { W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; };
  resize(); addEventListener("resize", resize);
  const spawn = (init) => ({
    x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: (Math.random() * 2.1 + 0.4) * DPR,
    vy: -(Math.random() * 0.8 + 0.25) * DPR, vx: (Math.random() - 0.5) * 0.4, life: Math.random() * 6, shard: Math.random() < 0.1,
  });
  const parts = Array.from({ length: mobile ? 34 : 80 }, () => spawn(true));
  // En el inicio ya hay brasas propias: esta capa se apaga ahí para no duplicar
  const hero = document.querySelector(".hero");
  let inHero = true;
  if (hero) new IntersectionObserver(([e]) => { inHero = e.intersectionRatio > 0.55; cv.classList.toggle("is-off", inHero); },
    { threshold: [0, 0.55, 1] }).observe(hero);
  const tick = () => {
    if (inHero) return;
    // al hacer scroll las brasas se arrastran un poco (sensación de profundidad)
    const y = window.scrollY; vel += ((y - lastY) * DPR * 0.25 - vel) * 0.2; lastY = y;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y += p.vy - vel * (0.4 + p.r / (3 * DPR)); p.x += p.vx + Math.sin(p.life) * 0.3; p.life += 0.02;
      const a = Math.max(0, 0.5 + Math.sin(p.life * 2) * 0.38);
      if (p.shard) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life);
        ctx.fillStyle = `rgba(255,90,30,${a * 0.75})`;
        ctx.beginPath(); ctx.moveTo(0, -p.r * 3); ctx.lineTo(p.r * 2, 0); ctx.lineTo(0, p.r * 3); ctx.lineTo(-p.r * 1.5, 0); ctx.fill(); ctx.restore();
      } else {
        const s = p.r * 7;
        ctx.globalAlpha = a;
        ctx.drawImage(emberSprite, p.x - s / 2, p.y - s / 2, s, s);
        ctx.globalAlpha = 1;
      }
      if (p.y < -30) Object.assign(p, spawn(false));
      else if (p.y > H + 40) Object.assign(p, spawn(false), { y: -20 });
    }
  };
  gsap.ticker.add(tick);
  document.addEventListener("visibilitychange", () => (document.hidden ? gsap.ticker.remove(tick) : gsap.ticker.add(tick)));
})();

/* Counters */
document.querySelectorAll("[data-count]").forEach((el) => {
  const obj = { v: 0 };
  gsap.to(obj, {
    v: +el.dataset.count, duration: 1.6, ease: "power2.out",
    onUpdate: () => (el.textContent = Math.round(obj.v) + (el.dataset.suffix ?? "+")),
    // los del inicio arrancan solos al terminar la carga; el resto, al aparecer
    ...(el.closest(".hero") ? { delay: mobile ? 1.2 : 1.6 } : { scrollTrigger: { trigger: el, start: "top 95%" } }),
  });
});

/* ---------- Revelados comunes ---------- */
// Big numbers
gsap.utils.toArray(".num").forEach((n) => {
  gsap.from(n, { y: 50, opacity: 0, rotateX: -90, duration: 1, ease: "power3.out", scrollTrigger: { trigger: n, start: "top 88%" } });
});
// Images: reveal + parallax
gsap.utils.toArray(".media").forEach((m) => {
  gsap.from(m, { clipPath: "inset(100% 0 0 0)", duration: 1.3, ease: "power4.inOut", scrollTrigger: { trigger: m, start: "top 85%" } });
});
// Etiquetas de sección
gsap.utils.toArray(".tagrow").forEach((el) => {
  gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } });
});

gsap.from(".contact__big", { y: 100, opacity: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".contact", start: "top 70%" } });
