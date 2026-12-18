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
  grd.addColorStop(0, "rgba(155,196,250,1)"); grd.addColorStop(0.18, "rgba(60,140,245,.95)");
  grd.addColorStop(0.45, "rgba(47,123,255,.35)"); grd.addColorStop(1, "rgba(47,123,255,0)");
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
gsap.set(".hero__photo", { xPercent: matchMedia("(max-width: 900px)").matches ? -38 : -47, x: 0 });
const intro = gsap.timeline();
intro
  .to(counter, { v: 100, duration: reduce ? 0.2 : mobile ? 0.6 : 0.9, ease: "power2.inOut", onUpdate: () => (countEl.textContent = Math.round(counter.v)) })
  .to(".loader", { yPercent: -100, duration: 0.6, ease: "power4.inOut" })
  .from(".ring", { scale: 0.4, opacity: 0, rotate: -90, duration: 1, ease: "expo.out" }, "-=0.25")
  .from(".hero__photo", { y: 120, opacity: 0, duration: 0.9, ease: "power4.out" }, "<0.1")
  .from(".hero__title .split", { yPercent: 110, duration: 0.8, stagger: 0.08, ease: "power4.out" }, "<0.05")
  .from(".hero .reveal-up", { y: 30, opacity: 0, duration: 0.6, stagger: 0.05 }, "-=0.55")
  .from(".nav > *", { y: -30, opacity: 0, duration: 0.6, stagger: 0.06 }, "<")
  .from(".hero__aside", { opacity: 0, x: 30, duration: 0.7 }, "<")
  .from(".hero__bigword", { yPercent: 30, opacity: 0, duration: 1.4, ease: "expo.out" }, "<-0.6");

/* Ring breathes + glow pulses (en celular: solo escala, sin repintar la sombra gigante) */
if (mobile) intro.add(() => gsap.fromTo(".ring", { scale: 1 }, { scale: 1.03, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" }));
else gsap.to(".ring", { boxShadow: "0 0 30px #4a90ff, 0 0 90px #2f7bff, 0 0 200px rgba(47,123,255,.85), inset 0 0 60px rgba(47,123,255,.8)", duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
gsap.to(".orb", { scale: 1.3, opacity: 0.7, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.5 });

/* Mouse parallax on the visual */
window.addEventListener("mousemove", (e) => {
  const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
  gsap.to(".ring", { x: dx * 30, y: dy * 20, duration: 1.2 });
  gsap.to(".hero__photo", { x: dx * -15, duration: 1.2 });
  gsap.to(".hero__glow", { x: dx * 60, y: dy * 40, duration: 1.6 });
});

/* Con el dedo en el celular: el anillo y la foto siguen el dedo como con el mouse */
const heroEl = document.querySelector(".hero");
const heroTouch = (e) => {
  const t = e.touches[0]; if (!t) return;
  const dx = t.clientX / innerWidth - 0.5, dy = t.clientY / innerHeight - 0.5;
  gsap.to(".ring", { x: dx * 30, y: dy * 20, duration: 1.2 });
  gsap.to(".hero__photo", { x: dx * -15, duration: 1.2 });
  gsap.to(".hero__glow", { x: dx * 60, y: dy * 40, duration: 1.6 });
  gsap.to(".hero__bigword", { x: dx * -20, duration: 1.4 });
};
heroEl?.addEventListener("touchstart", heroTouch, { passive: true });
heroEl?.addEventListener("touchmove", heroTouch, { passive: true });
heroEl?.addEventListener("touchend", () => gsap.to(".ring, .hero__photo, .hero__glow, .hero__bigword", { x: 0, y: 0, duration: 1.4, ease: "power2.out" }), { passive: true });

/* Parallax on scroll */
if (!matchMedia("(max-width: 900px)").matches) gsap.to(".hero__visual", { yPercent: 18, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
if (!matchMedia("(max-width: 900px)").matches) gsap.to(".hero__content", { yPercent: -20, opacity: 0.2, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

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
        ctx.fillStyle = `rgba(47,123,255,${a * 0.8})`;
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
  { brand: "brasa", title: "BRASA<br><b>Burgers</b>", img: "assets/conceptos/brasa.webp", desc: "Póster de campaña para una hamburguesería: fotografía gastronómica con fuego, tipografía condensada y una línea de marca corta. Concepto.", metric: "4:5", old: "póster", cat: 2, caption: "Fuego lento. Sabor real.", s: ["#ff5a1f", "#ffb070"], f: ["#ff5a1f", "#0d0605"], tint: "#2a1208" },
  { brand: "ceniza", title: "CENIZA<br><b>café</b>", img: "assets/conceptos/ceniza.webp", desc: "Identidad visual completa para una cafetería de especialidad: logo, vaso, packaging, tarjetas y sticker. Paleta negra, gris cálido y acento brasa. Concepto.", metric: "6", old: "piezas", cat: 1, caption: "Una marca que se siente tibia", s: ["#d08a4a", "#f0d2a8"], f: ["#a0612c", "#0e0b0a"], tint: "#2a2522" },
  { brand: "noir", title: "Noir<br><b>Élixir</b>", img: "assets/conceptos/noir.webp", desc: "Anuncio de alta perfumería: dirección de arte, fotografía de producto con agua y luz dorada, tipografía serif espaciada. Concepto.", metric: "4:5", old: "anuncio", cat: 2, caption: "Lujo en una sola imagen", s: ["#d4a24a", "#ffcf7a"], f: ["#b8862e", "#0a0806"], tint: "#1a140c" },
  { brand: "volta", title: "VOLTA<br><b>Energy</b>", img: "assets/conceptos/volta.webp", desc: "Sistema de packaging para una bebida energética: tres sabores, gráfica geométrica y un color por variedad. Render 3D de producto. Concepto.", metric: "3", old: "sabores", cat: 3, caption: "Una marca, tres voltajes", s: ["#7dff3a", "#d4ff9c"], f: ["#4fbf1c", "#070a05"], tint: "#10180a" },
  { brand: "nomade", title: "NÓMADE<br><b>Invierno 26</b>", img: "assets/conceptos/nomade.webp", desc: "Póster editorial de moda urbana: la tipografía gigante pasa por detrás de la modelo para dar profundidad. Concepto.", metric: "4:5", old: "editorial", cat: 2, caption: "Abrigo que dura", s: ["#e8e2d6", "#ff7a3c"], f: ["#8a8278", "#0a0908"], tint: "#1c1a18" },
  { brand: "brasa", title: "BRASA<br><b>Instagram</b>", img: "assets/conceptos/brasa-redes.webp", desc: "Línea visual para redes: grilla de 9 publicaciones coherentes, historias destacadas y posts sueltos. Concepto.", metric: "9", old: "posts", cat: 0, caption: "Un feed que da hambre", s: ["#ff7a1f", "#ffd08a"], f: ["#e0601c", "#0b0806"], tint: "#2a1a10" },
  { brand: "alma", title: "Alma<br><b>Andina</b>", img: "assets/conceptos/alma-andina.webp", desc: "Logotipo para una bodega de Mendoza: montañas y hoja de vid en un solo trazo, aplicado en hot stamping dorado. Concepto.", metric: "Ai", old: "Illustrator", cat: 1, caption: "Un logo que se toca", s: ["#c9a24a", "#f2dca0"], f: ["#8a6d2e", "#0a0806"], tint: "#1a1712" },
  { brand: "ceniza", title: "CENIZA<br><b>Spot 30s</b>", img: "assets/conceptos/ceniza-spot.webp", desc: "Comercial para la cafetería: guion, dirección de arte y color de cine. Hecho con inteligencia artificial. Concepto.", metric: "0:30", old: "comercial", cat: 0, caption: "El ritual del primer café", s: ["#ffb02e", "#ffe0a8"], f: ["#c07a2a", "#0e0b0a"], tint: "#2a1d12" },
];
const SPOT_CATS = ["Video y redes", "Branding", "Publicidad", "Packaging"];

(() => {
  const sec = document.querySelector(".spot");
  const stage = sec.querySelector(".spot__stage");
  const chips = sec.querySelector(".spot__chips");
  const n = SPOT_SLIDES.length;
  const DUR = 4.5;
  let idx = 0, busy = false, hover = false;
  // Filtros de la barra: Destacados (todo), Conceptos (campañas y redes), Branding (identidad y packaging)
  const FILTERS = [() => true, (x) => x.cat === 0 || x.cat === 2, (x) => x.cat === 1 || x.cat === 3];
  let list = SPOT_SLIDES.map((_, i) => i);
  const pills = [...sec.querySelectorAll(".spot__pills span")];

  chips.innerHTML = SPOT_CATS.map((c) => `<span>${c}</span>`).join("");
  sec.querySelector(".spot__counter").lastChild.textContent = " / " + String(n).padStart(2, "0");

  const makeItem = (s) => {
    const el = document.createElement("div");
    el.className = "spot__item";
    el.innerHTML = `<figure class="media" data-label="${s.img ? "" : s.title.replace(/<[^>]+>/g, " ")}"></figure>`;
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
    const p = Math.max(0, list.indexOf(i));
    sec.querySelector(".spot__counter b").textContent = String(p + 1).padStart(2, "0");
    sec.querySelector(".spot__counter").lastChild.textContent = " / " + String(list.length).padStart(2, "0");
    const nx = SPOT_SLIDES[list[(p + 1) % list.length]];
    sec.querySelector(".spot__next .media").style.setProperty("--tint", nx.tint);
  };
  // texto oscuro sobre colores claros (ej. Nómade, Volta) para que se lea el chip marcado
  const lum = (h) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const colors = (s, d = 1) => (sec.style.setProperty("--on-s1", lum(s.s[0]) > 0.4 ? "#0b0d12" : "#fff"), gsap.to(sec, { "--s1": s.s[0], "--s2": s.s[1], "--f1": s.f[0], "--f2": s.f[1], duration: d, ease: "power2.inOut" }));

  // estado inicial
  let current = makeItem(SPOT_SLIDES[0]);
  stage.appendChild(current);
  fill(SPOT_SLIDES[0], 0);
  colors(SPOT_SLIDES[0], 0);

  const bar = sec.querySelector(".spot__progress i");
  const timer = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: "none", paused: true, onComplete: () => go(1) });

  function go(dir, flick = false, to = null) {
    if (busy) return;
    busy = true;
    if (to === null) { const p = Math.max(0, list.indexOf(idx)); idx = list[(p + dir + list.length) % list.length]; }
    else idx = to;
    const s = SPOT_SLIDES[idx];
    const old = current;
    current = makeItem(s);
    stage.appendChild(current);
    const swaps = sec.querySelectorAll(".spot__swap");
    const outX = flick ? gsap.getProperty(old, "x") - dir * innerWidth * 0.6 : -dir * innerWidth * 0.45;
    gsap.timeline({ onComplete: () => { old.remove(); busy = false; timer.restart(); if (hover) timer.pause(); } })
      .to(old, { x: outX, rotate: -14 * dir, scale: 0.8, opacity: 0, duration: flick ? 0.35 : 0.5, ease: flick ? "power2.out" : "power3.in" }, 0)
      .add(colors(s, 0.6), 0)
      .to(swaps, { yPercent: -110, opacity: 0, duration: 0.22, stagger: 0.02, ease: "power2.in" }, 0)
      .add(() => fill(s, idx), 0.24)
      .fromTo(swaps, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.035, ease: "power3.out" }, 0.26)
      .fromTo(current, { x: dir * innerWidth * 0.45, rotate: 14 * dir, scale: 0.85, opacity: 0 },
        { x: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.7, ease: "expo.out" }, flick ? 0.05 : 0.18);
  }
  [...chips.children].forEach((c, k) => {
    c.style.cursor = "pointer";
    c.addEventListener("click", () => {
      const t = SPOT_SLIDES.findIndex((x) => x.cat === k);
      if (t < 0 || t === idx) return;
      if (!list.includes(t)) setFilter(0, false);
      go(t > idx ? 1 : -1, false, t);
    });
  });

  function setFilter(f, move = true) {
    pills.forEach((p, k) => p.classList.toggle("is-on", k === f));
    list = SPOT_SLIDES.map((_, i) => i).filter((i) => FILTERS[f](SPOT_SLIDES[i]));
    if (!move) return;
    if (list.includes(idx)) { fill(SPOT_SLIDES[idx], idx); return; }
    go(1, false, list[0]);
  }
  pills.forEach((p, k) => {
    p.setAttribute("role", "button"); p.tabIndex = 0;
    p.addEventListener("click", () => setFilter(k));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFilter(k); } });
  });

  sec.querySelectorAll(".spot__arrows button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.dir)));
  sec.querySelector(".spot__next").addEventListener("click", () => go(1));
  sec.addEventListener("mouseenter", () => { hover = true; timer.pause(); });
  sec.addEventListener("mouseleave", () => { hover = false; if (!busy) timer.resume(); });

  // Deslizar con el dedo (o arrastrar con el ratón): el objeto sigue al dedo y al soltar cambia de proyecto
  const frame = sec.querySelector(".spot__frame");
  let sx = 0, sy = 0, dx = 0, drag = false, locked = null;
  frame.addEventListener("pointerdown", (e) => {
    if (busy || e.button > 0 || e.target.closest("a, button, .spot__pills, .spot__chips")) return;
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
    gsap.set(current, { x: dx, rotate: dx * 0.03 });
  });
  const end = (e) => {
    if (!drag) return;
    drag = false; frame.classList.remove("is-dragging");
    if (locked === "x" && Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1, true); return; }
    gsap.to(current, { x: 0, rotate: 0, duration: 0.4, ease: "power3.out" });
    if (locked === null && e && e.target.closest(".spot__item") && SPOT_SLIDES[idx].brand) openCase(SPOT_SLIDES[idx].brand);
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

  wrap.addEventListener("pointerdown", (e) => { dragging = true; moved = 0; startX = e.clientX; startT = target; });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    moved = e.clientX - startX;
    if (Math.abs(moved) > 5 && !wrap.hasPointerCapture?.(e.pointerId)) wrap.setPointerCapture(e.pointerId);
    target = startT - moved / step();
  });
  const end = () => { if (!dragging) return; dragging = false; target = Math.round(target); };
  // clic: la tarjeta del centro abre su caso; a los costados, la trae al centro
  wrap.addEventListener("click", (e) => {
    if (Math.abs(moved) > 5) return;
    const r = wrap.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const half = cards[0].offsetWidth / 2;
    if (Math.abs(dx) <= half) {
      const active = ((Math.round(target) % n) + n) % n;
      const c = cards[active];
      if (c.dataset.brand) openCase(c.dataset.brand);
    } else {
      target = Math.round(target) + Math.max(-3, Math.min(3, Math.round(dx / step())));
    }
  });
  wrap.addEventListener("pointerup", end);
  wrap.addEventListener("pointercancel", end);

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
  // la imagen se pide apenas carga la página (y está precargada en el <head>), así no aparece de golpe a mitad de la animación
  portrait.style.backgroundImage = `url(${portrait.dataset.src})`;
  portrait.classList.add("has-img");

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
    .from(portrait, { scale: 1.12, opacity: 0, duration: mobile ? 1 : 1.4, ease: "power2.out", force3D: true }, "-=0.6")
    .from(".cine__logo, .cine__menu a, .cine__social a", { x: -30, opacity: 0, stagger: 0.06, duration: 0.6 }, "-=1.3")
    .from(".cine__play", { scale: 0, duration: 0.8, ease: "back.out(2)" }, "-=0.8")
    .from(".cine__bottom > *, .cine__thumb", { y: 30, opacity: 0, stagger: 0.08, duration: 0.7 }, "-=0.6");
  // zoom lento del retrato con el scroll
  gsap.to(portrait, { yPercent: -4, ease: "none", scrollTrigger: { trigger: cine, start: "top bottom", end: "bottom top", scrub: true } });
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
    `<div class="fly fly--app" style="--c:#2f7bff">Ps</div>`,
    `<div class="fly fly--app" style="--c:#a8d8ff">Ai</div>`,
    `<div class="fly fly--app" style="--c:#77aff8">Ae</div>`,
    `<div class="fly fly--app" style="--c:#1664ca">Pr</div>`,
    `<div class="fly fly--app" style="--c:#4a90ff">Fg</div>`,
    `<div class="fly fly--app" style="--c:#388af5">Bl</div>`,
    `<div class="fly fly--app fly--sm" style="--c:#10a37f">GPT</div>`,
    `<div class="fly fly--app" style="--c:#d97757">✳</div>`,
    `<div class="fly fly--app" style="--c:#8e5cf7">✦</div>`,
    `<div class="fly fly--app" style="--c:#34a853">Fl</div>`,
    `<div class="fly fly--app" style="--c:#ffd23f">Bz</div>`,
    `<div class="fly fly--app" style="--c:#00c4cc">Ca</div>`,
    `<div class="fly fly--app" style="--c:#e07aff">▶</div>`,
    `<div class="fly fly--panel"><b>Capas</b><p>Capa 1</p><p>Grupo 1</p><p>Rectángulo</p><p>Efectos</p></div>`,
    `<div class="fly fly--panel"><b>Propiedades</b><p>Opacidad 100%</p><p>Relleno</p><p>Trazo 2px</p></div>`,
    `<div class="fly fly--swatch"><i style="background:#0d70f2"></i><i style="background:#2a82f4"></i><i style="background:#77aff8"></i><i style="background:#0a1a3f"></i><i style="background:#ecf0f5"></i></div>`,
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
  // con el dedo: las luces y los logos siguen el dedo igual que con el mouse
  const touchMove = (e) => { const t = e.touches[0]; if (!t) return; mx = t.clientX / innerWidth - 0.5; my = t.clientY / innerHeight - 0.5; };
  intro.addEventListener("touchstart", touchMove, { passive: true });
  intro.addEventListener("touchmove", touchMove, { passive: true });
  intro.addEventListener("touchend", () => gsap.to({ x: mx, y: my }, { x: 0, y: 0, duration: 1.2, ease: "power2.out", onUpdate() { mx = this.targets()[0].x; my = this.targets()[0].y; } }), { passive: true });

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
    ctx.fillStyle = "rgba(2,3,5,0.35)"; ctx.fillRect(0, 0, W, H);
    const cx = W * (0.5 - mx * 0.1), cy = H * (0.45 - my * 0.1);
    for (const s of stars) {
      const z0 = s.z;
      s.z -= 0.004 * state.speed * k * 0.6;
      if (s.z <= 0.02) { s.z = 1; s.a = Math.random() * Math.PI * 2; s.r = Math.random(); }
      const p = (z) => { const d = (0.15 + s.r) / z * Math.min(W, H) * 0.25; return [cx + Math.cos(s.a) * d, cy + Math.sin(s.a) * d]; };
      const [x1, y1] = p(z0), [x2, y2] = p(s.z);
      ctx.strokeStyle = s.r > 0.7 ? "rgba(222,235,253,.8)" : `rgba(${40 + s.r * 120 | 0},${110 + s.r * 110 | 0},255,${0.35 + (1 - s.z) * 0.6})`;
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
      .from(".intro__person", { scale: 1.12, opacity: 0, filter: "brightness(1.6) blur(6px)", duration: 1.6, ease: "power3.out" }, 0.3)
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
  { name: "Comerciales con IA", tag: "Video", short: "Reels que frenan el scroll.", tint: "#0d70f2", img: "assets/conceptos/ceniza-spot.webp",
    gallery: ["assets/conceptos/brasa-redes.webp", "assets/conceptos/volta.webp", "assets/conceptos/ceniza-spot.webp", "assets/conceptos/noir.webp", "assets/conceptos/brasa.webp", "assets/conceptos/volta.webp", "assets/conceptos/noir.webp", "assets/conceptos/nomade.webp"],
    desc: "Reels y comerciales verticales con guion, ritmo y edición pensados para redes. Hechos con inteligencia artificial y la identidad de cada marca.",
    includes: ["Idea y guion", "Reel vertical 9:16 con música y textos", "Versión de muestra con marca de agua", "Listo para Instagram, TikTok y estados"] },
  { name: "Logotipos", tag: "Branding", short: "Logos vectoriales claros y fuertes.", tint: "#2f7bff", img: "assets/conceptos/alma-andina.webp",
    gallery: ["assets/conceptos/alma-andina.webp", "assets/conceptos/ceniza.webp", "assets/conceptos/brasa.webp", "assets/conceptos/alma-andina.webp", "assets/conceptos/ceniza.webp", "assets/conceptos/brasa.webp", "assets/conceptos/alma-andina.webp", "assets/conceptos/ceniza.webp"],
    desc: "Diseño tu logo en Illustrator, en vector, listo para usar en cualquier tamaño y soporte.",
    includes: ["Bocetos y propuestas", "Logo vectorial y variantes", "Versiones para fondo claro y oscuro", "Archivos para web e imprenta"] },
  { name: "Identidad visual", tag: "Branding", short: "Colores, tipografías y manual.", tint: "#1664ca", img: "assets/conceptos/ceniza.webp",
    gallery: ["assets/conceptos/brasa.webp", "assets/conceptos/nomade.webp", "assets/conceptos/noir.webp", "assets/conceptos/volta.webp", "assets/conceptos/alma-andina.webp", "assets/conceptos/brasa.webp", "assets/conceptos/nomade.webp", "assets/conceptos/noir.webp"],
    desc: "Le doy a tu marca una imagen coherente: logo, paleta, tipografías y un manual para usarlas en todo.",
    includes: ["Logotipo", "Paleta y tipografías", "Manual de identidad", "Plantillas para redes"] },
  { name: "Flyers y publicidad", tag: "Publicidad", short: "Piezas que se ven desde la calle.", tint: "#2a82f4", img: "assets/conceptos/noir.webp",
    gallery: ["assets/conceptos/noir.webp", "assets/conceptos/brasa.webp", "assets/conceptos/nomade.webp", "assets/conceptos/volta.webp", "assets/conceptos/noir.webp", "assets/conceptos/brasa.webp", "assets/conceptos/nomade.webp", "assets/conceptos/volta.webp"],
    desc: "Flyers, carteles y posts publicitarios en Photoshop, con dirección de arte y fotos de producto.",
    includes: ["Flyers digitales e impresos", "Posts y carruseles", "Carteles y banners", "Archivos listos para imprenta"] },
  { name: "Redes sociales", tag: "Contenido", short: "Posts, historias y catálogos.", tint: "#112d87", img: "assets/conceptos/brasa-redes.webp",
    gallery: ["assets/conceptos/volta.webp", "assets/conceptos/nomade.webp", "assets/conceptos/noir.webp", "assets/conceptos/brasa.webp", "assets/conceptos/brasa-redes.webp", "assets/conceptos/volta.webp", "assets/conceptos/ceniza-spot.webp", "assets/conceptos/noir.webp"],
    desc: "Publicaciones, historias y catálogos con la misma línea visual de tu marca, listos para publicar todas las semanas.",
    includes: ["Posts y carruseles", "Historias 9:16", "Catálogos de producto", "Calendario de contenido"] },
  { name: "Fotos de producto con IA", tag: "Fotografía", short: "De foto de celu a catálogo.", tint: "#388af5", img: "assets/conceptos/volta.webp",
    gallery: ["assets/conceptos/volta.webp", "assets/conceptos/noir.webp", "assets/conceptos/nomade.webp", "assets/conceptos/volta.webp", "assets/conceptos/noir.webp", "assets/conceptos/nomade.webp", "assets/conceptos/volta.webp", "assets/conceptos/noir.webp"],
    desc: "Transformo una foto simple de tu producto en una imagen de estudio: fondo, luz y escena pensadas para vender.",
    includes: ["Retoque y recorte", "Escenas de estudio con IA", "Formatos para redes y tienda", "Versiones para catálogo"] },
  { name: "Diseño web y UX", tag: "Digital", short: "Páginas simples que convierten.", tint: "#135cbb", img: "assets/conceptos/nomade.webp",
    gallery: ["assets/conceptos/brasa.webp", "assets/conceptos/brasa-redes.webp", "assets/conceptos/volta.webp", "assets/conceptos/noir.webp", "assets/conceptos/brasa.webp", "assets/conceptos/brasa-redes.webp", "assets/conceptos/volta.webp", "assets/conceptos/noir.webp"],
    desc: "Landing pages y portfolios en HTML, CSS y JavaScript, con foco en la experiencia de usuario y en que te escriban por WhatsApp.",
    includes: ["Diseño de la página", "Versión para celular", "Botón directo a WhatsApp", "Publicación en la web"] },
];

(() => {
  const svc = document.querySelector(".svc");
  if (!svc) return; // la sección Servicios se reemplazó por "Cómo trabajo"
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
        <div class="media" data-label="${src ? "" : "Ejemplo " + (k + 1)}" style="--tint:${s.tint};${src ? `--img:url(${src})` : ""}"></div></figure>`;
    }).join("");
    detail.style.setProperty("--tint", s.tint);
    detail.innerHTML = `
      <button class="svd__back">← Volver</button>
      <section class="svd__hero">
        <div class="svd__cover" data-label="${s.img ? "" : "Portada de ejemplo · " + s.name}" style="${s.img ? `--img:url(${s.img})` : ""}"></div>
        <div class="svd__heroText">
          <p class="svd__tag">${String(i + 1).padStart(2, "0")} · ${s.tag}</p>
          <h3 class="svd__title">${s.name}</h3>
          <p class="svd__desc">${s.desc}</p>
          <div class="svd__actions">
            <a href="#contact" class="pill svd__quote"><span>Cotizar</span><i></i></a>
            <a href="#" class="svd__add"><b>+</b>Ver trabajos</a>
          </div>
        </div>
        <p class="svd__scroll"><i></i>Desliza</p>
      </section>
      <section class="svd__gallery">
        <h4 class="svd__gtitle"><small>Trabajos</small>Galería</h4>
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
        ctx.fillStyle = `rgba(47,123,255,${a * 0.75})`;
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

/* ---------- Casos de marca: se abren al hacer clic en la galería o en Proyectos ---------- */
const BRANDS = {
  brasa: { name: "BRASA", sub: "Burgers", rubro: "Hamburguesería · Concepto de marca",
    desc: "Identidad completa para una hamburguesería a la brasa: logo con llama integrada, paleta carbón y fuego, packaging, menú iluminado, campaña y redes.",
    palette: [["#141414", "Negro carbón"], ["#FF5A1F", "Naranja fuego"], ["#F5EFE6", "Crema"], ["#C49A6C", "Kraft"]],
    tags: ["Logotipo", "Packaging", "Señalética", "Póster", "Redes"],
    pieces: [["brasa-logo", "Logo y paleta"], ["brasa", "Póster de campaña", "conceptos"], ["brasa-packaging", "Packaging take away"], ["brasa-local", "Menú y cartel de neón"], ["brasa-redes", "Feed de Instagram", "conceptos"]] },
  ceniza: { name: "CENIZA", sub: "café", rubro: "Cafetería de especialidad · Concepto de marca",
    desc: "Marca tibia y minimalista para una cafetería de especialidad: logo de grano lineal, serif fina, papelería, packaging por origen, fachada, redes y un spot de 30 segundos.",
    palette: [["#1A1817", "Negro tostado"], ["#8C857D", "Gris cálido"], ["#E07A3A", "Acento brasa"], ["#D9C3A0", "Kraft"]],
    tags: ["Identidad", "Packaging", "Fachada", "Redes", "Comercial"],
    pieces: [["ceniza", "Sistema de identidad", "conceptos"], ["ceniza-fachada", "Fachada y cartelería"], ["ceniza-bolsas", "Packaging por origen"], ["ceniza-redes", "Historias y tarjeta de fidelidad"], ["ceniza-spot", "Spot 30s", "conceptos"]] },
  noir: { name: "Noir", sub: "Élixir", rubro: "Alta perfumería · Concepto de campaña",
    desc: "Campaña de lanzamiento para un perfume de lujo: dirección de arte con agua negra y luz dorada, packaging rígido y aviso para revista.",
    palette: [["#0B0908", "Negro profundo"], ["#C9A24A", "Dorado"], ["#6B1420", "Borgoña"], ["#F2E6CF", "Marfil"]],
    tags: ["Dirección de arte", "Packaging", "Aviso gráfico"],
    pieces: [["noir", "Key visual", "conceptos"], ["noir-caja", "Packaging"], ["noir-revista", "Aviso en revista"]] },
  volta: { name: "VOLTA", sub: "Energy", rubro: "Bebida energética · Concepto de marca",
    desc: "Sistema de packaging de alto impacto: un color por sabor, gráfica geométrica, vía pública, punto de venta y lanzamiento en redes.",
    palette: [["#0A0C08", "Negro"], ["#7DFF3A", "Lima eléctrico"], ["#FF6A1F", "Naranja fuego"], ["#E3263B", "Rojo"]],
    tags: ["Packaging", "Vía pública", "Punto de venta", "Redes"],
    pieces: [["volta", "Línea de sabores", "conceptos"], ["volta-billboard", "Campaña en vía pública"], ["volta-heladera", "Punto de venta"], ["volta-post", "Lanzamiento en redes"]] },
  nomade: { name: "NÓMADE", sub: "Indumentaria", rubro: "Moda urbana · Concepto de marca",
    desc: "Marca de ropa urbana con tipografía condensada protagonista: campaña editorial, etiquetas y bolsas, vidriera y lookbook impreso.",
    palette: [["#0E0E0E", "Negro"], ["#8A8278", "Gris piedra"], ["#EDE6DA", "Crema"], ["#FF7A3C", "Acento"]],
    tags: ["Campaña", "Branding", "Retail", "Editorial"],
    pieces: [["nomade", "Póster de campaña", "conceptos"], ["nomade-branding", "Etiquetas y bolsas"], ["nomade-vidriera", "Vidriera"], ["nomade-lookbook", "Lookbook"]] },
  alma: { name: "Alma", sub: "Andina", rubro: "Bodega de Mendoza · Concepto de marca",
    desc: "Identidad de lujo para una bodega: montañas y hoja de vid en un solo trazo, hot stamping dorado, etiqueta, estuche de regalo y papelería.",
    palette: [["#121110", "Negro algodón"], ["#C9A24A", "Dorado"], ["#EFE6D2", "Crema"], ["#5A1A22", "Malbec"]],
    tags: ["Logotipo", "Etiqueta", "Packaging", "Papelería"],
    pieces: [["alma-andina", "Logotipo en hot stamping", "conceptos"], ["alma-botella", "Etiqueta Malbec"], ["alma-estuche", "Estuche de regalo"], ["alma-papeleria", "Papelería"]] },
};

const caseEl = document.createElement("div");
caseEl.className = "case";
caseEl.setAttribute("role", "dialog");
caseEl.setAttribute("aria-modal", "true");
caseEl.innerHTML = `<button class="case__close" aria-label="Cerrar">✕</button><div class="case__scroll" data-lenis-prevent><div class="case__inner"></div></div>`;
document.body.appendChild(caseEl);
const caseInner = caseEl.querySelector(".case__inner");

function openCase(key) {
  const b = BRANDS[key];
  if (!b) return;
  const src = (p) => `assets/${p[2] || "marcas"}/${p[0]}.webp`;
  caseInner.innerHTML = `
    <header class="case__head">
      <p class="case__rubro">${b.rubro}</p>
      <h2 class="case__title">${b.name} <b>${b.sub}</b></h2>
      <p class="case__desc">${b.desc}</p>
      <div class="case__meta">
        <div class="case__palette">${b.palette.map(([c, n]) => `<span><i style="background:${c}"></i><small>${n}<br>${c}</small></span>`).join("")}</div>
        <div class="case__tags">${b.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      </div>
    </header>
    ${b.video ? `<figure class="case__piece case__video is-hero"><video src="assets/reales/${b.video}-hd.mp4" poster="assets/reales/${b.video}-reel.webp" controls playsinline autoplay muted loop></video><figcaption>Reel · tocá el parlante para escuchar el audio</figcaption></figure>` : ""}
    ${b.clip ? `<figure class="case__piece case__video is-hero"><video src="assets/reales/${b.clip[0]}.mp4" poster="assets/reales/${b.clip[0]}.webp" controls playsinline autoplay muted loop></video><figcaption>02 · ${b.clip[1]}</figcaption></figure>` : ""}
    <div class="case__grid${b.even ? " case__grid--even" : b.real ? " case__grid--wall" : ""}">${b.pieces.map((p, k) => `<figure class="case__piece${k === 0 && !b.video ? " is-hero" : ""}"><img src="${src(p)}" alt="${b.name} — ${p[1]}" loading="lazy"><figcaption>${String(k + (b.video ? 2 : 1) + (b.clip ? 1 : 0)).padStart(2, "0")} · ${p[1]}</figcaption></figure>`).join("")}</div>
    ${b.live ? `<a class="case__live" href="${b.live[0]}" target="_blank" rel="noopener">${b.live[1]} <span>↗</span></a>` : ""}
    <p class="case__note">${b.note ? b.note : b.real ? "Trabajo real para cliente · Diego Moyano · TOMA1 Estudio IA" : "Concepto de marca desarrollado por Diego Moyano · TOMA1 Estudio IA"}</p>
    <a href="#contact" class="case__cta">Quiero algo así →</a>`;
  caseEl.querySelector(".case__scroll").scrollTop = 0;
  caseEl.classList.add("is-open");
  document.documentElement.classList.add("case-open");
  lenis.stop();
  gsap.fromTo(caseEl, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(150% at 50% 50%)", duration: 0.8, ease: "power3.inOut" });
  gsap.from(".case__head > *", { y: 40, opacity: 0, stagger: 0.06, duration: 0.7, delay: 0.3, ease: "power3.out" });
  gsap.from(".case__piece", { y: 80, opacity: 0, stagger: 0.08, duration: 0.8, delay: 0.45, ease: "power3.out" });
}
function closeCase() {
  if (!caseEl.classList.contains("is-open")) return;
  caseEl.querySelectorAll("video").forEach((v) => v.pause());
  gsap.to(caseEl, { clipPath: "circle(0% at 50% 50%)", duration: 0.55, ease: "power3.in", onComplete: () => {
    caseEl.classList.remove("is-open"); document.documentElement.classList.remove("case-open"); lenis.start();
  } });
}
caseEl.querySelector(".case__close").addEventListener("click", closeCase);
caseEl.addEventListener("click", (e) => { if (e.target.closest(".case__cta")) closeCase(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeCase(); });

/* ---------- Trabajos reales para clientes (TOMA1 Estudio IA) ---------- */
Object.assign(BRANDS, {
  leo: { real: true, video: "leo", name: "Remises", sub: "LEO", rubro: "Remisería · Reel y flyer",
    desc: "Reel para WhatsApp y redes que muestra lo fácil que es pedir un remís en un par de mensajes, y un flyer para difundir el servicio en el barrio.",
    palette: [["#FFC400", "Amarillo"], ["#111111", "Negro"], ["#F4F4F4", "Blanco"], ["#25D366", "WhatsApp"]],
    tags: ["Reel 21s", "Motion", "Flyer"],
    pieces: [["leo-flyer", "Flyer del servicio", "reales"]] },
  avalian: { real: true, video: "avalian", name: "Avalian", sub: "Albert Rincón", rubro: "Asesor de obra social · Reel y piezas para redes",
    desc: "Reel de 19 segundos que explica cómo sumarse a la obra social con los aportes del recibo de sueldo, y una línea de piezas para redes: cotización, planes familiares, prestadores y pasos para afiliarse.",
    palette: [["#00A160", "Verde Avalian"], ["#0E3B2A", "Verde oscuro"], ["#FFFFFF", "Blanco"], ["#1E2A44", "Azul texto"]],
    tags: ["Reel 19s", "Motion", "Redes", "Historias"],
    pieces: [["avalian-cotiza", "Post · Cotizá tu plan", "reales"], ["avalian-familias", "Post · Grupos familiares", "reales"], ["avalian-prestadores", "Red de prestadores", "reales"], ["avalian-pasos", "Historia · Cómo sumarte", "reales"], ["avalian-cobertura", "Historia · Cobertura", "reales"]] },
  puma: { real: true, video: "puma", name: "Puma", sub: "Seguridad", rubro: "Seguridad privada · Reel y flyer",
    desc: "Reel nocturno de 22 segundos, “Mientras dormís”: tensión de cine para mostrar por qué un comercio necesita custodia, con un flyer a juego.",
    palette: [["#0B1530", "Azul noche"], ["#111111", "Negro"], ["#E8E8E8", "Blanco"], ["#F2B705", "Acento alerta"]],
    tags: ["Reel 22s", "Dirección de arte", "Flyer"],
    pieces: [["puma-flyer", "Flyer de servicio", "reales"]] },
  barber: { real: true, video: "barber", name: "Barber Studio", sub: "AG", rubro: "Barbería · Reel, logo y línea de redes",
    desc: "Reel de 16 segundos con estética de barbería clásica, el logo y una línea de seis piezas para Instagram en verde oliva y dorado.",
    palette: [["#1D2620", "Verde oliva"], ["#C8B98A", "Dorado"], ["#0E0E0E", "Negro"], ["#ECE5D2", "Crema"]],
    tags: ["Reel 16s", "Logo", "Posts", "Historias"],
    pieces: [["barber-logo", "Logo", "reales"], ["barber-historia", "Historia · Reservá tu turno", "reales"], ["barber-post1", "Post · Barber Studio", "reales"], ["barber-post2", "Post · Hecho con precisión", "reales"], ["barber-post3", "Post · Más que tijeras", "reales"], ["barber-post4", "Post · No es solo un corte", "reales"], ["barber-post5", "Post · Precisión en cada corte", "reales"]] },
  balconcito: { real: true, video: "balconcito", name: "El Balconcito", sub: "Pizzería artesanal", rubro: "Pizzería · Reel, carta 3D, redes y web",
    desc: "Reel de 25 segundos sobre el oficio de la pizza artesanal, carta 3D, piezas para redes, ilustraciones 3D del local y una propuesta de sitio web.",
    palette: [["#1A0F0A", "Horno"], ["#E8632B", "Fuego"], ["#F3D9A4", "Masa"], ["#FFFFFF", "Blanco"]],
    tags: ["Reel 25s", "Carta 3D", "Redes", "Ilustración 3D", "Web"],
    pieces: [["balconcito-web", "Propuesta de sitio web", "reales"], ["balconcito-carta", "Carta 3D", "reales"], ["balconcito-historia", "Historia · Armá tu pizzeada", "reales"], ["balconcito-post", "Post · Fugazzeta rellena", "reales"], ["balconcito-diorama", "El local en 3D", "reales"], ["balconcito-napolitana", "Napolitana 3D", "reales"]] },
  wily: { real: true, video: "wily", name: "Wily", sub: "Burger", rubro: "Hamburguesería · Reel, carta 3D y flyers",
    desc: "Comercial con voz de 22 segundos para redes, una carta digital 3D donde cada smash se arma capa por capa (con pedido directo por WhatsApp) y flyers e historias con los precios de la Oklahoma y la American.",
    palette: [["#0A0A0A", "Negro plancha"], ["#FFC21A", "Amarillo"], ["#C8955A", "Pan tostado"], ["#F5F1E8", "Crema"]],
    tags: ["Reel 22s", "Carta 3D", "Reel de la carta", "Web", "Flyers", "Historias"],
    live: ["wily-burger/", "Abrir la carta 3D en vivo"],
    clip: ["wily-carta3d", "Reel de la carta 3D · tocá el parlante para escuchar el audio"],
    even: true,
    pieces: [["wily-carta", "Carta 3D · Desarmar la burger", "reales"], ["wily-historia-oklahoma", "Historia · Oklahoma", "reales"], ["wily-historia-american", "Historia · American", "reales"], ["wily-flyer-oklahoma", "Flyer · Oklahoma", "reales"], ["wily-flyer-american", "Flyer · American", "reales"]] },
  "viral-toma1": { video: "viral-toma1", name: "TOMA1", sub: "Estudio IA", rubro: "Video viral · Publicidad para mi estudio",
    desc: "Reel de 34 segundos para TOMA1 Estudio IA: le habla al dueño de un negocio que no tiene tiempo de filmar, editar ni pensar qué decir, y muestra cómo una foto del celular se convierte en un comercial.",
    palette: [["#0B2A26", "Verde noche"], ["#2EE6C5", "Turquesa"], ["#FFFFFF", "Blanco"], ["#111111", "Negro"]],
    tags: ["Reel 34s", "IA generativa", "Motion", "Subtítulos"],
    note: "Video viral publicado en TikTok · Diego Moyano · TOMA1 Estudio IA",
    pieces: [] },
  "viral-rocky": { video: "viral-rocky", name: "Rocky", sub: "La historia real", rubro: "Video viral · Historia contada con IA",
    desc: "Mini documental de casi 2 minutos sobre cómo Sylvester Stallone, con 106 dólares en el banco, rechazó 360.000 por su guion para poder protagonizar Rocky. Escenas generadas con IA, voz en off y datos animados.",
    palette: [["#2A1E14", "Sepia"], ["#E0A44A", "Luz cálida"], ["#4A5A3A", "Campera"], ["#F2E6D0", "Crema"]],
    tags: ["Reel 1:54", "IA generativa", "Storytelling", "Voz en off", "Datos animados"],
    note: "Video viral publicado en TikTok · Diego Moyano · TOMA1 Estudio IA",
    pieces: [] },
  "viral-cr7": { video: "viral-cr7", name: "Cristiano", sub: "Ronaldo", rubro: "Video viral · Historia contada con IA",
    desc: "Mini documental de casi 2 minutos sobre Cristiano Ronaldo: el chico al que le decían llorón, que dejó Madeira a los 12 años y casi pierde su carrera por un problema en el corazón. Escenas generadas con IA y cifras animadas.",
    palette: [["#0E2A3A", "Azul noche"], ["#F4C542", "Dorado"], ["#2F8F4E", "Césped"], ["#FFFFFF", "Blanco"]],
    tags: ["Reel 1:57", "IA generativa", "Storytelling", "Voz en off", "Datos animados"],
    note: "Video viral publicado en TikTok · Diego Moyano · TOMA1 Estudio IA",
    pieces: [] },
  masterpesca: { real: true, video: "masterpesca", name: "Máster", sub: "Pesca", rubro: "Plataforma de torneos de pesca · Reel de lanzamiento",
    desc: "Reel de 35 segundos para lanzar la plataforma: inscripción de equipos en un minuto, mapa de zonas, botón SOS y modo sin señal, contado con escenas de río al atardecer.",
    palette: [["#08203A", "Azul río"], ["#19D3C5", "Turquesa"], ["#F5A623", "Atardecer"], ["#FFFFFF", "Blanco"]],
    tags: ["Reel 35s", "Motion", "Interfaz"],
    pieces: [["masterpesca-dorado", "Escena · El dorado", "reales"], ["masterpesca-mapa", "Mapa de zonas", "reales"], ["masterpesca-sos", "Botón SOS", "reales"]] },
});

(() => {
  const sec = document.querySelector(".real");
  if (!sec) return;
  const grid = sec.querySelector(".real__grid");
  const cards = [...sec.querySelectorAll(".real__card")];
  const dotsEl = sec.querySelector(".real__dots");
  const load = (v) => { if (!v.src) v.src = v.dataset.src; };
  const play = (c) => { const v = c.querySelector("video"); load(v); v.play().catch(() => {}); c.classList.add("is-playing"); };
  const stop = (c) => { const v = c.querySelector("video"); v.pause(); c.classList.remove("is-playing"); };
  const cur = document.querySelector(".cursor");
  const mq = matchMedia("(max-width: 900px)");
  let moved = false;

  cards.forEach((c) => {
    c.addEventListener("click", (e) => { if (moved) { e.preventDefault(); return; } cards.forEach(stop); openCase(c.dataset.case); });
    c.addEventListener("mouseenter", () => { if (mq.matches) return; play(c); cur?.classList.add("is-view"); });
    c.addEventListener("mouseleave", () => { if (mq.matches) return; stop(c); cur?.classList.remove("is-view"); });
  });

  // ---- Celular: carrusel propio que se desliza con el dedo, con flechas y puntitos ----
  dotsEl.innerHTML = cards.map((_, k) => `<i data-k="${k}"></i>`).join("");
  const dots = [...dotsEl.children];
  let idx = 0, x = 0;
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const target = (k) => grid.parentElement.clientWidth / 2 - (cards[k].offsetLeft + cards[k].offsetWidth / 2);
  const go = (k, d = 0.6) => {
    idx = Math.max(0, Math.min(cards.length - 1, k));
    x = target(idx);
    gsap.to(grid, { x, duration: d, ease: "power3.out" });
    dots.forEach((dt, n) => dt.classList.toggle("is-on", n === idx));
    cards.forEach((c, n) => { c.classList.toggle("is-current", n === idx); n === idx ? play(c) : stop(c); });
  };
  sec.querySelectorAll(".real__arrow").forEach((b) => b.addEventListener("click", () => go(idx + +b.dataset.dir)));
  dots.forEach((dt, n) => dt.addEventListener("click", () => go(n)));

  let sx = 0, sy = 0, dx = 0, lock = null, down = false;
  grid.addEventListener("pointerdown", (e) => { if (!mq.matches) return; down = true; moved = false; lock = null; sx = e.clientX; sy = e.clientY; dx = 0; gsap.killTweensOf(grid); });
  grid.addEventListener("pointermove", (e) => {
    if (!down) return;
    dx = e.clientX - sx; const dy = e.clientY - sy;
    if (lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (lock !== "x") return;
    moved = true;
    gsap.set(grid, { x: x + dx });
  });
  const end = () => {
    if (!down) return; down = false;
    if (lock === "x") {
      const n = Math.round(-dx / step());
      go(idx + (n !== 0 ? n : Math.abs(dx) > 40 ? (dx < 0 ? 1 : -1) : 0));
    }
    setTimeout(() => (moved = false), 50);
  };
  grid.addEventListener("pointerup", end);
  grid.addEventListener("pointercancel", end);
  grid.addEventListener("pointerleave", end);

  const setup = () => {
    if (mq.matches) {
      go(idx, 0);
      // reproduce solo cuando la sección está a la vista
      new IntersectionObserver(([e]) => { if (!mq.matches) return; e.isIntersecting ? play(cards[idx]) : cards.forEach(stop); }, { threshold: 0.35 }).observe(grid);
    } else { gsap.set(grid, { x: 0 }); cards.forEach(stop); }
  };
  setup();
  mq.addEventListener("change", setup);
  addEventListener("resize", () => { if (mq.matches) go(idx, 0); });

  gsap.from(".real__head > *", { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: sec, start: "top 75%" } });
  if (!mq.matches) gsap.from(cards, { y: 60, opacity: 0, stagger: 0.08, duration: 0.9, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: { trigger: grid, start: "top 85%" } });
})();


/* Cursor sobre la galería, proyectos y casos */
(() => {
  const cur = document.querySelector(".cursor");
  if (!cur) return;
  const wrap = document.querySelector(".coverflow");
  wrap?.addEventListener("mousemove", (e) => {
    const r = wrap.getBoundingClientRect();
    const half = wrap.querySelector(".cf-card").offsetWidth / 2;
    const center = Math.abs(e.clientX - (r.left + r.width / 2)) <= half;
    cur.classList.toggle("is-view", center);
    cur.classList.toggle("is-hover", !center);
  });
  wrap?.addEventListener("mouseleave", () => cur.classList.remove("is-view", "is-hover"));
  const stage = document.querySelector(".spot__stage");
  stage?.addEventListener("mouseover", (e) => cur.classList.toggle("is-view", !!e.target.closest(".spot__item")));
  stage?.addEventListener("mouseleave", () => cur.classList.remove("is-view"));
  document.querySelectorAll(".spot__pills span, .spot__chips span, .hero__tools li").forEach((el) => {
    el.addEventListener("mouseenter", () => cur.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cur.classList.remove("is-hover"));
  });
  caseEl.addEventListener("mouseover", (e) => {
    cur.classList.remove("is-view");
    cur.classList.toggle("is-hover", !!e.target.closest(".case__close, .case__cta, .case__live"));
  });
})();

/* ---------- Cómo trabajo ---------- */
(() => {
  const sec = document.querySelector(".proc");
  if (!sec) return;
  gsap.from(".proc__head > *", { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: sec, start: "top 75%" } });
  gsap.from(".proc__step", { y: 60, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".proc__steps", start: "top 80%" } });
  gsap.from(".proc__quote", { y: 30, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".proc__steps", start: "top 75%" } });
  gsap.fromTo(".proc__line i", { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, ease: "none", scrollTrigger: { trigger: ".proc__steps", start: "top 75%", end: "bottom 55%", scrub: true } });
  const cur = document.querySelector(".cursor");
  sec.querySelectorAll(".proc__step, .proc__cta").forEach((el) => {
    el.addEventListener("mouseenter", () => cur?.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cur?.classList.remove("is-hover"));
  });
})();

/* Ver una pieza en grande al tocarla */
(() => {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.innerHTML = `<button class="lightbox__close" aria-label="Cerrar">✕</button><img alt=""><p></p>`;
  document.body.appendChild(lb);
  const img = lb.querySelector("img"), cap = lb.querySelector("p");
  const close = () => gsap.to(lb, { autoAlpha: 0, duration: 0.3, onComplete: () => lb.classList.remove("is-open") });
  document.addEventListener("click", (e) => {
    const f = e.target.closest(".case__piece:not(.case__video)");
    if (!f) return;
    const i = f.querySelector("img"); if (!i) return;
    img.src = i.src; img.alt = i.alt; cap.textContent = f.querySelector("figcaption")?.textContent || "";
    lb.classList.add("is-open");
    gsap.fromTo(lb, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    gsap.fromTo(img, { scale: 0.92 }, { scale: 1, duration: 0.45, ease: "power3.out" });
  });
  lb.addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && lb.classList.contains("is-open")) close(); });
})();

/* Descargar CV: dentro de Claude usa el permiso de descargas; en una web normal funciona como link */
(() => {
  const links = document.querySelectorAll('a[href$="cv-diego-moyano.pdf"]');
  if (!links.length || !window.claude?.use) return;
  let dl = null;
  window.claude.use("downloads").then((d) => { dl = d; }).catch(() => {});
  links.forEach((a) => a.addEventListener("click", async (e) => {
    if (!dl) return; // sin permiso: dejamos que el link abra el PDF
    e.preventDefault();
    try {
      const blob = await fetch(a.getAttribute("href")).then((r) => r.blob());
      await dl.save({ filename: "CV Diego Moyano.pdf", data: blob });
    } catch (err) {
      if (err && err.code !== "declined" && err.code !== "rate_limited") window.open(a.href, "_blank", "noopener");
    }
  }));
})();

/* ---------- Navbar: indicador que se desliza a la sección activa ---------- */
(() => {
  const nav = document.querySelector(".nav nav");
  const pill = nav?.querySelector(".nav__pill");
  if (!nav || !pill) return;
  const links = [...nav.querySelectorAll("a")];
  const mlinks = [...document.querySelectorAll(".mnav a")];
  let active = links[0];
  const move = (a) => { if (!a) return; pill.style.width = a.offsetWidth + "px"; pill.style.transform = `translateX(${a.offsetLeft}px)`; };
  const setActive = (id) => {
    const a = links.find((l) => l.getAttribute("href") === "#" + id);
    if (!a || a === active) return;
    links.forEach((l) => l.classList.toggle("is-active", l === a));
    mlinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + id));
    active = a; move(a);
  };
  links.forEach((a) => {
    a.addEventListener("mouseenter", () => move(a));
    const id = a.getAttribute("href").slice(1);
    const sec = id === "top" ? document.querySelector(".hero") : document.getElementById(id);
    if (sec) ScrollTrigger.create({ trigger: sec, start: "top 45%", end: "bottom 45%", onToggle: (s) => s.isActive && setActive(id) });
  });
  nav.addEventListener("mouseleave", () => move(active));
  const place = () => move(active);
  addEventListener("resize", place);
  (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(place, 100));
  setTimeout(place, 1500);
})();
