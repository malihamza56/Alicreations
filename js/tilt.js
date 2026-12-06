/* tilt.js — cards lean toward the pointer on hover (mouse devices only).
   Uses the individual `rotate` property so it never fights with the scroll
   reveal or the hover lift, which both use `transform`.
   One shared animation loop, and it only runs while a card is moving. */
(() => {
  "use strict";

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const MAX_DEG = 7;
  const cards = Array.from(
    document.querySelectorAll(".project-card, .service-card, .social-card"),
  ).map((el) => ({ el, rect: null, tx: 0, ty: 0, x: 0, y: 0 }));

  let running = false;

  function frame() {
    let moving = false;
    for (const c of cards) {
      c.x += (c.tx - c.x) * 0.12;
      c.y += (c.ty - c.y) * 0.12;
      const angle = Math.hypot(c.x, c.y) * MAX_DEG;
      if (angle < 0.01 && c.tx === 0 && c.ty === 0) {
        if (c.el.style.rotate) c.el.style.removeProperty("rotate");
        continue;
      }
      // rotate about the axis perpendicular to the pointer offset
      c.el.style.rotate = `${-c.y.toFixed(3)} ${c.x.toFixed(3)} 0 ${angle.toFixed(2)}deg`;
      moving = true;
    }
    running = moving;
    if (moving) requestAnimationFrame(frame);
  }

  function wake() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  cards.forEach((c) => {
    c.el.addEventListener("pointerenter", () => {
      c.rect = c.el.getBoundingClientRect(); // read once per hover, not per move
    });
    c.el.addEventListener(
      "pointermove",
      (e) => {
        if (!c.rect) return;
        c.tx = ((e.clientX - c.rect.left) / c.rect.width - 0.5) * 2;
        c.ty = ((e.clientY - c.rect.top) / c.rect.height - 0.5) * 2;
        wake();
      },
      { passive: true },
    );
    c.el.addEventListener("pointerleave", () => {
      c.tx = c.ty = 0;
      wake();
    });
  });
})();
