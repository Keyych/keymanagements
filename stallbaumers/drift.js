/* The drift: the cave's weather behind the page.

   The beans are the games' own: the same eight-by-eight map and the same rule
   for deriving a bean's shine and underside from its base colour that Bean
   Snake and Bean Crush bake theirs from. If a bean changes there, change it
   here too.
     b base · B shine · d underside · e eye · r blush · m mouth · k speckle

   No heap along the floor, unlike mikinkey.com, which is one fixed screen. This
   page scrolls, and a pile pinned to the bottom of the viewport would sit
   on top of the last game the whole way down. Only the layers that read as distance
   belong on a page that moves.

   Every soft edge here is a gradient baked once into a sprite and stamped with
   drawImage. The obvious way — a shadowBlur or a canvas filter per particle per
   frame — is a blur of the whole canvas every frame and will not hold a frame
   rate at this count. Do not "simplify" it back. */
(() => {
  "use strict";

  const cv = document.getElementById("drift");
  if (!cv) return;
  const g = cv.getContext("2d", { alpha: true });
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const rnd = (a, b) => a + Math.random() * (b - a);

  const BEAN = [
    "..bbbb..", ".bBBbbb.", "bbbkbbbb", "bbebbebb",
    "brbmmbrb", "bbbbbkbb", ".bddddb.", "..d..d.."
  ];
  const GLOWER = [
    "..bbbb..", ".bBBbbb.", "bbbkbbbb", "beebbeeb",
    "brbmmbrb", "bbbbbkbb", ".bddddb.", "..d..d.."
  ];
  const VARIETIES = [
    "#C39A70", "#8E3B34", "#4A4150", "#EADCBE", "#6B7A3A", "#7E3E2C",
    "#D9B57A", "#8A9159", "#B5705C", "#A9B584", "#D2622C", "#E3C55E"
  ];
  const VIPER = { b:"#8B5FC9", B:"#D0B0FA", d:"#553487", r:"#6E45B0", k:"#6B41B5", e:"#F6ECFF", m:"#F6ECFF" };
  const ASTRA = { b:"#5560D8", B:"#AEB6FF", d:"#2F3684", r:"#3F47AE", k:"#3C44B6", e:"#EDF1FF", m:"#EDF1FF" };
  const KEY_PAL = { g:"#F0AE45", G:"#FFE9AE" };
  const KEY = [".GG.","G..G",".GG.","..g.","..gg","..g.","..gg","..g."];

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    if (f >= 0) { r += (255-r)*f; gg += (255-gg)*f; b += (255-b)*f; }
    else { r *= 1+f; gg *= 1+f; b *= 1+f; }
    return "#" + [r,gg,b].map(v => Math.round(v).toString(16).padStart(2,"0")).join("");
  };
  const lum = hex => {
    const n = parseInt(hex.slice(1), 16);
    return (((n>>16)&255)*.299 + ((n>>8)&255)*.587 + (n&255)*.114) / 255;
  };
  const beanPal = base => {
    const face = lum(base) < .45 ? "#F0E8DC" : "#2A1A22";
    return { b: base, B: shade(base, lum(base) < .45 ? .5 : .34),
             d: shade(base,-.30), r: shade(base,-.15), k: shade(base,-.22),
             e: face, m: face };
  };
  const bake = (map, pal, unit) => {
    const c = document.createElement("canvas");
    c.width = map[0].length * unit; c.height = map.length * unit;
    const x = c.getContext("2d");
    for (let y = 0; y < map.length; y++)
      for (let i = 0; i < map[y].length; i++) {
        const ch = map[y][i];
        if (ch === "." || !pal[ch]) continue;
        x.fillStyle = pal[ch];
        x.fillRect(i*unit, y*unit, unit, unit);
      }
    return c;
  };
  const keyBean = unit => {
    const base = bake(BEAN, beanPal("#F0AE45"), unit);
    const x = base.getContext("2d");
    const k = bake(KEY, KEY_PAL, Math.max(1, Math.round(unit*.8)));
    x.drawImage(k, Math.round((base.width-k.width)/2), Math.round(unit*.4));
    return base;
  };

  const soft = (r, gg, b, size) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const x = c.getContext("2d"), h = size/2;
    const grad = x.createRadialGradient(h,h,0,h,h,h);
    grad.addColorStop(0,   `rgba(${r},${gg},${b},1)`);
    grad.addColorStop(.18, `rgba(${r},${gg},${b},.55)`);
    grad.addColorStop(.5,  `rgba(${r},${gg},${b},.14)`);
    grad.addColorStop(1,   `rgba(${r},${gg},${b},0)`);
    x.fillStyle = grad; x.fillRect(0,0,size,size);
    return c;
  };
  /* Torchlight, bone and a cold seam, out of the cave palette above. */
  const MOTE  = [soft(237,225,198,48), soft(232,163,61,48)];
  const CLOUD = [soft(232,163,61,256), soft(201,99,111,256), soft(54,43,68,256)];

  const beanArt = VARIETIES.map(c => bake(BEAN, beanPal(c), 4));
  beanArt.push(keyBean(4), bake(GLOWER, VIPER, 4), bake(GLOWER, ASTRA, 4));

  let w = 0, h = 0, dpr = 1, clouds = [], motes = [], beans = [], raf = 0;

  const seed = () => {
    const area = w * h;
    clouds = Array.from({ length: Math.round(Math.min(16, area/68000)) }, () => {
      const s = CLOUD[(Math.random()*CLOUD.length)|0];
      const d = rnd(Math.min(w,h)*.55, Math.min(w,h)*1.4);
      return { s, d, x: rnd(-d*.3, w), y: rnd(-d*.3, h),
               vx: rnd(-.07,.07), vy: rnd(-.05,.02), a: rnd(.08,.18),
               pulse: rnd(0,6.283), rate: rnd(.05,.13) };
    });
    motes = Array.from({ length: Math.round(Math.min(560, area/2500)) }, () => {
      const big = Math.random() < .12;
      return { s: Math.random() < .3 ? MOTE[1] : MOTE[0],
               d: big ? rnd(9,17) : rnd(2.5,7),
               x: rnd(0,w), y: rnd(0,h),
               vx: rnd(-.07,.07), vy: rnd(-.22,-.05),
               a: big ? rnd(.2,.4) : rnd(.12,.3),
               tw: rnd(0,6.283), twRate: rnd(.5,1.9), twDepth: rnd(.2,.55) };
    });
    beans = Array.from({ length: Math.round(Math.min(32, area/48000)) }, () => {
      const s = beanArt[(Math.random()*beanArt.length)|0];
      const k = rnd(.86, 1.14);
      return { s, x: rnd(0,w), y: rnd(0,h),
               w: s.width*k, h: s.height*k,
               vx: rnd(-.13,.13), vy: rnd(-.2,-.06), a: rnd(.06,.14),
               bob: rnd(0,6.283), bobRate: rnd(.4,1.1), bobAmp: rnd(2,7) };
    });
  };

  /* The element is always the size of the viewport. If the box grows and this
     does not run, the browser stretches the old backing store over the new one
     and every bean is drawn several times too big and blurred to match. */
  const size = () => {
    const bw = cv.clientWidth, bh = cv.clientHeight;
    if (bw < 1 || bh < 1) return false;      // no box yet; the observer calls back
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = bw; h = bh;
    cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
    g.imageSmoothingEnabled = false;
    seed();
    return true;
  };
  const stale = () =>
    cv.clientWidth !== w || cv.clientHeight !== h ||
    dpr !== Math.min(2, window.devicePixelRatio || 1);

  const paint = t => {
    const sec = t/1000;
    g.clearRect(0,0,w,h);
    g.globalCompositeOperation = "lighter";
    for (const c of clouds) {
      g.globalAlpha = c.a * (.72 + .28*Math.sin(sec*c.rate*6.28 + c.pulse));
      g.drawImage(c.s, c.x-c.d/2, c.y-c.d/2, c.d, c.d);
    }
    for (const m of motes) {
      g.globalAlpha = m.a * (1-m.twDepth + m.twDepth*(.5+.5*Math.sin(sec*m.twRate+m.tw)));
      g.drawImage(m.s, m.x-m.d/2, m.y-m.d/2, m.d, m.d);
    }
    // Pixel art is paint, not light: it washes out to white over the bright
    // parts of the field if it is left compositing as "lighter".
    g.globalCompositeOperation = "source-over";
    for (const b of beans) {
      g.globalAlpha = b.a;
      g.drawImage(b.s, b.x, b.y + Math.sin(sec*b.bobRate + b.bob)*b.bobAmp, b.w, b.h);
    }
    g.globalAlpha = 1;
  };

  const step = t => {
    if (stale()) { if (!size()) { raf = requestAnimationFrame(step); return; } }
    for (const c of clouds) {
      c.x += c.vx; c.y += c.vy; const m = c.d;
      if (c.x < -m) c.x = w+m; else if (c.x > w+m) c.x = -m;
      if (c.y < -m) c.y = h+m; else if (c.y > h+m) c.y = -m;
    }
    for (const m of motes) {
      m.x += m.vx; m.y += m.vy;
      if (m.y < -20) { m.y = h+20; m.x = rnd(0,w); }
      if (m.x < -20) m.x = w+20; else if (m.x > w+20) m.x = -20;
    }
    for (const b of beans) {
      b.x += b.vx; b.y += b.vy;
      if (b.y < -b.h-10) { b.y = h+b.h; b.x = rnd(0,w); }
      if (b.x < -b.w-10) b.x = w+b.w; else if (b.x > w+b.w+10) b.x = -b.w;
    }
    paint(t);
    raf = requestAnimationFrame(step);
  };

  const start = () => {
    cancelAnimationFrame(raf);
    if (still.matches) { paint(0); return; }   // one still frame, no loop
    raf = requestAnimationFrame(step);
  };

  size();
  start();

  new ResizeObserver(() => { if (stale() && size()) start(); }).observe(cv);
  addEventListener("resize", () => { if (stale() && size()) start(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(raf); return; }
    if (stale()) size();
    start();
  });
  still.addEventListener("change", start);
})();
