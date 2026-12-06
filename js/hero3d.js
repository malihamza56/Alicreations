/* hero3d.js — the 3D look itself is pure CSS (see "HERO 3D SCENE" in style.css).
   This file only adds two small things:
   1. on mouse devices the scene leans gently toward the pointer
   2. every animation in the scene pauses while it is off-screen */
(() => {
  "use strict";

  const scene = document.getElementById("scene");
  const tilt = document.getElementById("sceneTilt");
  if (!scene || !tilt) return;

  // 1. pause when not visible
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      scene.classList.toggle("is-paused", !entry.isIntersecting);
    }).observe(scene);
  }

  // 2. pointer tilt: desktop only, and never for people who asked for less motion
  const canTilt =
    matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canTilt) return;

  const MAX_Y = 14; // degrees left/right
  const MAX_X = 9; // degrees up/down
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = 0;

  function frame() {
    // ease toward the target so the movement feels weighted, not twitchy
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    tilt.style.transform = `rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;

    const settled =
      Math.abs(targetX - currentX) < 0.02 && Math.abs(targetY - currentY) < 0.02;
    rafId = settled ? 0 : requestAnimationFrame(frame);
  }

  function aim(x, y) {
    targetY = x * MAX_Y;
    targetX = -y * MAX_X;
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (scene.classList.contains("is-paused")) return;
      // normalised -1..1 from the viewport centre, so no layout reads are needed
      aim(
        (e.clientX / window.innerWidth - 0.5) * 2,
        (e.clientY / window.innerHeight - 0.5) * 2,
      );
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => aim(0, 0));
})();
