/* intro.js — drives the 3D intro loader (markup: #intro in index.html,
   styles: "3D INTRO LOADER" at the end of style.css).

   - The look is pure CSS and uses the theme variables, so it follows the
     light / dark theme on its own.
   - This file only fills the progress bar, waits for the page, and opens the
     gates. While it runs <html> has .is-intro (scroll locked, hero entrance
     held back); that class is removed as the gates open so the hero plays in.
   - Never traps the page: it gives up after a few seconds, has a Skip button
     (or press Esc), and is switched off for prefers-reduced-motion. */
(() => {
  "use strict";

  const root = document.documentElement;
  const intro = document.getElementById("intro");

  const release = () => {
    root.classList.remove("is-intro");
    if (intro) intro.hidden = true;
  };

  const reduce =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!intro || reduce) {
    release();
    return;
  }

  const bar = intro.querySelector(".intro-bar i");
  const pct = intro.querySelector(".intro-pct");
  const skip = intro.querySelector(".intro-skip");

  const MIN_MS = 2600; // shortest the intro stays up
  const HARD_MS = 5500; // never wait longer than this for slow networks

  let ready = document.readyState === "complete";
  let fontsReady = false;
  let leaving = false;
  let raf = 0;
  const start = performance.now();

  const markReady = () => {
    ready = true;
  };
  if (!ready) window.addEventListener("load", markReady, { once: true });

  // wait (briefly) for the web fonts so the title doesn't jump when they swap in
  Promise.race([
    (document.fonts && document.fonts.ready) || Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]).then(() => {
    fontsReady = true;
  });

  function setProgress(p) {
    bar.style.setProperty("--p", p.toFixed(3));
    pct.textContent = Math.round(p * 100) + "%";
  }

  function leave() {
    if (leaving) return;
    leaving = true;
    cancelAnimationFrame(raf);
    setProgress(1);
    intro.classList.add("is-leaving");
    // the hero's own entrance starts as the gates open
    setTimeout(() => root.classList.remove("is-intro"), 380);
    setTimeout(() => {
      intro.hidden = true;
    }, 1500);
  }

  function tick(now) {
    const t = now - start;
    const eased = 1 - Math.pow(1 - Math.min(t / MIN_MS, 1), 3);
    const canFinish = (ready && fontsReady) || t >= HARD_MS;
    const p = canFinish ? eased : Math.min(eased, 0.92);
    setProgress(p);
    if (p >= 1) {
      leave();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  skip.addEventListener("click", leave);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") leave();
  });

  raf = requestAnimationFrame(tick);
})();
