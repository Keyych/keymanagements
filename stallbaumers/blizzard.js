// Blizzard over the Monster Survival Guide page: wind-driven snow in three depths, with gusts.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, flakes = [], last = 0, t = 0, raf = 0;

  const make = (anywhere) => {
    const depth = Math.random();                       // 0 = far, 1 = near
    return {
      x: Math.random() * (w + 400) - 200,
      y: anywhere ? Math.random() * h : -20,
      r: 0.6 + depth * 2.4,
      fall: 60 + depth * 240,
      drift: 0.5 + depth * 0.9,
      sway: Math.random() * Math.PI * 2,
      a: 0.35 + depth * 0.55
    };
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.min(520, Math.round(w * h / 2600));
    flakes = Array.from({ length: want }, () => make(true));
  };

  const draw = (dt) => {
    t += dt;
    // Wind: a steady push from the left with slow gusts on top.
    const wind = 260 + Math.sin(t * 0.35) * 140 + Math.sin(t * 1.3 + 1.7) * 90;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (const f of flakes) {
      const vx = wind * f.drift + Math.sin(t * 2 + f.sway) * 30;
      const vy = f.fall;
      f.x += vx * dt; f.y += vy * dt;
      if (f.y > h + 20 || f.x > w + 220) { Object.assign(f, make(false)); if (Math.random() < 0.5) { f.x = -200 + Math.random() * 180; f.y = Math.random() * h; } }
      // Streak in the direction of travel; a soft dark edge keeps it visible on light paper.
      const len = 0.022 * (1 + f.r * 0.5), tx = f.x - vx * len, ty = f.y - vy * len;
      ctx.lineWidth = f.r + 1.2; ctx.strokeStyle = `rgba(52,62,80,${f.a * 0.22})`;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(f.x, f.y); ctx.stroke();
      ctx.lineWidth = f.r; ctx.strokeStyle = `rgba(255,255,255,${f.a})`;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(f.x, f.y); ctx.stroke();
    }
  };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    draw(dt);
    raf = requestAnimationFrame(frame);
  };

  resize();
  addEventListener('resize', () => { resize(); if (still) draw(0.016); });
  if (still) { draw(0.016); return; }                  // reduced motion: one still frame of snow
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  last = performance.now(); raf = requestAnimationFrame(frame);
})();
