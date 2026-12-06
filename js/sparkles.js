/* sparkles.js — a handful of twinkling four-point stars behind the page.
   One <canvas>, stars are pre-drawn once and stamped with drawImage, the loop
   stops when the tab is hidden and the star count is small on phones.
   Colours come from the CSS variables (--lime, --glow, --spark), so both
   themes pick their own palette and nothing is hard-coded here. */
(() => {
  "use strict";

  const canvas = document.getElementById("sparkles");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const isSmall = () =>
    window.innerWidth < 700 || matchMedia("(pointer: coarse)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let sprites = [];
  let baseAlpha = 0.8;
  let rafId = 0;
  let lastTime = 0;

  // -- sprites: one small star image per palette colour --
  function makeSprite(color) {
    const size = 48;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    const mid = size / 2;
    const outer = mid - 2;
    const inner = outer * 0.16;

    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4 - Math.PI / 2;
      const radius = i % 2 === 0 ? outer : inner;
      g.lineTo(mid + Math.cos(angle) * radius, mid + Math.sin(angle) * radius);
    }
    g.closePath();
    g.fill();
    return c;
  }

  function readPalette() {
    const css = getComputedStyle(root);
    const colors = ["--lime", "--glow", "--spark"].map((name) =>
      css.getPropertyValue(name).trim(),
    );
    sprites = colors.map(makeSprite);
    baseAlpha = parseFloat(css.getPropertyValue("--spark-alpha")) || 0.8;
  }

  // -- stars --
  function createStar() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 10,
      speed: 3 + Math.random() * 9, // px per second, drifting upwards
      sway: Math.random() * Math.PI * 2,
      twinkle: 0.6 + Math.random() * 1.4, // radians per second
      phase: Math.random() * Math.PI * 2,
      sprite: Math.floor(Math.random() * sprites.length),
    };
  }

  function populate() {
    const small = isSmall();
    const target = Math.round((width * height) / (small ? 20000 : 26000));
    const count = Math.min(small ? 26 : 64, Math.max(small ? 16 : 28, target));
    stars = Array.from({ length: count }, createStar);
  }

  // -- sizing: ignore the small height changes caused by mobile address bars --
  function resize(force) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!force && w === width && Math.abs(h - height) < 150) return;

    const widthChanged = w !== width;
    width = w;
    height = h;
    dpr = Math.min(window.devicePixelRatio || 1, isSmall() ? 1 : 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (widthChanged || !stars.length) populate();
    if (reduceMotion.matches) draw(0);
  }

  // -- drawing --
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const t = 0.5 + 0.5 * Math.sin(time * s.twinkle + s.phase);
      const glow = t * t; // sharper peaks look more like twinkling
      const size = s.size * (0.55 + 0.45 * glow);
      ctx.globalAlpha = baseAlpha * (0.15 + 0.85 * glow);
      ctx.drawImage(sprites[s.sprite], s.x - size / 2, s.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }

  function step(now) {
    rafId = requestAnimationFrame(step);
    const frameGap = isSmall() ? 1000 / 30 : 1000 / 60;
    if (now - lastTime < frameGap) return;
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    const time = now / 1000;
    for (const s of stars) {
      s.y -= s.speed * dt;
      s.x += Math.sin(time * 0.4 + s.sway) * 4 * dt;
      if (s.y < -20) {
        s.y = height + 20;
        s.x = Math.random() * width;
      }
    }
    draw(time);
  }

  function start() {
    if (rafId || reduceMotion.matches || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(step);
  }

  function stop() {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  // -- wiring --
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resize(false), 150);
  });
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start(),
  );
  window.addEventListener("themechange", () => {
    readPalette();
    if (reduceMotion.matches) draw(0);
  });
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      stop();
      draw(0);
    } else {
      start();
    }
  });

  readPalette();
  resize(true);
  start();
})();
