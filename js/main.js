/* main.js — everything the page does besides the background and the 3D hero:
   mobile menu, scroll reveal, active nav link, cursor dot, contact form,
   WhatsApp widget and the light/dark toggle. */
(() => {
  "use strict";

  // ---- Settings you may want to change ----
  const CONTACT_EMAIL = "mohammadalihamza97@gmail.com";
  const WHATSAPP_NUMBER = "923177393349"; // country code, no +, no spaces

  const WHATSAPP_MESSAGES = {
    webdev:
      "Hi! I visited your portfolio and I'm interested in your Web Development services. I'd like to discuss my project.",
    python:
      "Hi! I visited your portfolio and I'm interested in your Python / Automation services. I'd like to discuss my requirements.",
    scraping:
      "Hi! I visited your portfolio and I'm interested in your Web Scraping services. I'd like to discuss my requirements.",
    video:
      "Hi! I visited your portfolio and I'm interested in your Video Editing services. I'd like to discuss my project.",
    design:
      "Hi! I visited your portfolio and I'm interested in your Graphic Design services. I'd like to discuss my requirements.",
    general:
      "Hi! I visited your portfolio and I'd like to discuss a project or collaboration opportunity.",
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const root = document.documentElement;

  // ---- Mobile menu ----
  const navToggle = $("#navToggle");
  const mobileMenu = $("#mobileMenu");

  function setMenu(open) {
    navToggle.classList.toggle("open", open);
    mobileMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  }

  navToggle.addEventListener("click", () =>
    setMenu(!mobileMenu.classList.contains("open")),
  );
  mobileMenu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (e) => {
    const open = mobileMenu.classList.contains("open");
    if (open && !mobileMenu.contains(e.target) && !navToggle.contains(e.target)) {
      setMenu(false);
    }
  });

  // ---- 3D split text: every word of the big headings flips in ----
  const SPLIT_TARGETS =
    ".hero-headline, .section-title, .about-statement, .philo-line, .github-title";

  function splitWords(el) {
    const label = el.textContent.replace(/\s+/g, " ").trim();
    let index = 0;

    // walk the heading so inline markup (the coloured .hl words) survives
    const walk = (node, insideHighlight) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.append(" ");
              return;
            }
            const word = document.createElement("span");
            word.className = "w";
            word.setAttribute("aria-hidden", "true");
            const inner = document.createElement("span");
            inner.className = "wi" + (insideHighlight ? " hl" : "");
            inner.style.setProperty("--i", index++);
            inner.textContent = part;
            word.append(inner);
            frag.append(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          const isHighlight = child.classList.contains("hl");
          if (isHighlight) child.classList.add("hl-split");
          walk(child, insideHighlight || isHighlight);
        }
      });
    };

    el.setAttribute("aria-label", label);
    walk(el, false);
    el.classList.remove("reveal"); // the words do the animating now
    el.classList.add("is-split");
  }

  $$(SPLIT_TARGETS).forEach(splitWords);

  // hero headline plays as an intro: wait for the fonts (max 1s) so the
  // words don't jump when the real typeface swaps in
  const heroTitle = $(".hero-headline");
  if (heroTitle) {
    heroTitle.style.setProperty("--split-delay", "0.3s");
    const fontsReady = document.fonts && document.fonts.ready;
    Promise.race([
      fontsReady || Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 1000)),
    ]).then(() => heroTitle.classList.add("in-view"));
  }

  // ---- Scroll reveal (each element is watched once, then released) ----
  const revealEls = $$(".reveal, .philo-line, .is-split").filter(
    (el) => el !== heroTitle,
  );
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // ---- Side dots: one per nav link, built from the nav so they never drift ----
  const dotsHost = $("#sectionDots");
  const dotLinks = [];
  $$(".nav-links a").forEach((link) => {
    const dot = document.createElement("a");
    dot.href = link.getAttribute("href");
    dot.dataset.label = link.textContent.trim();
    dot.setAttribute("aria-label", link.textContent.trim());
    dot.innerHTML = "<span></span>";
    dotsHost.append(dot);
    dotLinks.push(dot);
  });

  // ---- Highlight the nav link of the section being read ----
  const navAnchors = $$(".nav-links a");
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navAnchors.concat(dotLinks).forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + id),
          );
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    $$("section[id]").forEach((s) => navObserver.observe(s));
  }

  // ---- Premium effects: borders and buttons animate only while on screen ----
  const LIVE_TARGETS =
    ".glass, .btn, .nav-cta, .github-link-btn, .tag, .wa-float-btn";
  const liveEls = $$(LIVE_TARGETS);
  // random offset so the borders don't all rotate in lockstep
  liveEls.forEach((el) =>
    el.style.setProperty("--ad", `${(-Math.random() * 6).toFixed(2)}s`),
  );
  if ("IntersectionObserver" in window) {
    const liveObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) =>
          entry.target.classList.toggle("is-live", entry.isIntersecting),
        ),
      { rootMargin: "80px" },
    );
    liveEls.forEach((el) => liveObserver.observe(el));
  } else {
    liveEls.forEach((el) => el.classList.add("is-live"));
  }

  // ---- Scroll progress bar (one transform per frame, passive listener) ----
  const progress = $("#scrollProgress");
  let progressQueued = false;
  function updateProgress() {
    const max = root.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    progressQueued = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (progressQueued) return;
      progressQueued = true;
      requestAnimationFrame(updateProgress);
    },
    { passive: true },
  );
  updateProgress();

  // ---- Custom cursor dot (mouse devices only) ----
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const dot = $("#cursorDot");
    const hoverTargets =
      "a, button, .tech-chip, .service-card, .project-card, .social-card";
    let x = 0;
    let y = 0;
    let queued = false;

    window.addEventListener(
      "mousemove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
          dot.classList.add("on");
          queued = false;
        });
      },
      { passive: true },
    );
    document.addEventListener("mouseover", (e) => {
      dot.classList.toggle("hovering", Boolean(e.target.closest(hoverTargets)));
    });
  }

  // ---- Contact form: opens the visitor's mail app (no backend) ----
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cName").value.trim();
    const email = $("#cEmail").value.trim();
    const subject = $("#cSubject").value.trim() || "Portfolio contact";
    const message = $("#cMessage").value.trim();
    const body = `${message}\n\nFrom: ${name} (${email})`;
    window.location.href =
      `mailto:${CONTACT_EMAIL}` +
      `?subject=${encodeURIComponent(`${subject} — from ${name}`)}` +
      `&body=${encodeURIComponent(body)}`;
  });

  // ---- WhatsApp widget ----
  const waFloatBtn = $("#waFloatBtn");
  const waPopup = $("#waPopup");

  function openWaPopup() {
    waPopup.hidden = false;
    waFloatBtn.classList.add("wa-open");
    waFloatBtn.setAttribute("aria-expanded", "true");
    waFloatBtn.setAttribute("aria-label", "Close WhatsApp menu");
    const first = $(".wa-service-btn", waPopup);
    if (first) first.focus();
  }

  function closeWaPopup() {
    waPopup.hidden = true;
    waFloatBtn.classList.remove("wa-open");
    waFloatBtn.setAttribute("aria-expanded", "false");
    waFloatBtn.setAttribute("aria-label", "Chat with me on WhatsApp");
    waFloatBtn.focus();
  }

  function openWhatsappChat(key) {
    const text = WHATSAPP_MESSAGES[key] || WHATSAPP_MESSAGES.general;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener",
    );
  }

  waFloatBtn.addEventListener("click", () =>
    waPopup.hidden ? openWaPopup() : closeWaPopup(),
  );
  $("#waPopupClose").addEventListener("click", closeWaPopup);
  $$(".wa-service-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      openWhatsappChat(btn.dataset.service);
      closeWaPopup();
    }),
  );
  document.addEventListener("click", (e) => {
    if (
      !waPopup.hidden &&
      !waPopup.contains(e.target) &&
      !waFloatBtn.contains(e.target)
    ) {
      closeWaPopup();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setMenu(false);
    if (!waPopup.hidden) closeWaPopup();
  });

  // ---- Light / dark toggle (the saved theme is applied in <head>) ----
  const themeColors = { dark: "#050505", light: "#f8f5ef" };
  $("#themeToggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (err) {
      /* private mode: the theme just won't be remembered */
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = themeColors[next];
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  });
})();
