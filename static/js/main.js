/* Bhuvaneshwari M — portfolio interactions. No dependencies. */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- boot screen (once per session) ---------- */
  const boot = $("#boot");
  if (boot) {
    let seen = false;
    try { seen = sessionStorage.getItem("booted") === "1"; sessionStorage.setItem("booted", "1"); } catch (e) {}
    if (seen || reduced) boot.remove();
    else setTimeout(() => { boot.classList.add("is-done"); setTimeout(() => boot.remove(), 700); }, 1500);
  }

  /* ---------- theme (dark by default) ---------- */
  const root = document.documentElement;
  $("#themebtn")?.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* ---------- header: solid on scroll, progress bar ---------- */
  const header = $(".header");
  const bar = $("#progress");
  const onScroll = () => {
    header?.classList.toggle("is-scrolled", scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const navToggle = $(".navtoggle");
  const navList = $("#navlist");
  const setMenu = (open) => {
    navToggle?.setAttribute("aria-expanded", open);
    navToggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navList?.classList.toggle("is-open", open);
    header?.classList.toggle("is-scrolled", open || scrollY > 40);
  };
  navToggle?.addEventListener("click", () => setMenu(navToggle.getAttribute("aria-expanded") !== "true"));
  $$("#navlist a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- active nav link ---------- */
  const navLinks = $$("[data-nav]");
  const sectionObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === e.target.id));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  navLinks.forEach((a) => {
    const sec = document.getElementById(a.dataset.nav);
    if (sec) sectionObs.observe(sec);
  });

  /* ---------- reveal on scroll ---------- */
  const revealObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      revealObs.unobserve(e.target);
    }),
    { threshold: 0.1 }
  );
  $$(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------- count-up stats ---------- */
  const countObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      countObs.unobserve(el);
      if (reduced) return;
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 1400);
        const v = target * (1 - Math.pow(1 - p, 3));
        el.textContent = Number.isInteger(target) ? Math.round(v) : v.toFixed(1);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }),
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countObs.observe(el));

  /* ---------- typed role titles ---------- */
  const typed = $("#typed");
  if (typed && !reduced) {
    const roles = JSON.parse(typed.dataset.roles || "[]");
    let r = 0, i = roles[0]?.length || 0, deleting = true;
    const tick = () => {
      const word = roles[r];
      i += deleting ? -1 : 1;
      typed.textContent = word.slice(0, i);
      let wait = deleting ? 40 : 80;
      if (!deleting && i === word.length) { deleting = true; wait = 2200; }
      else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2600);
  }

  /* ---------- skill filter tabs ---------- */
  const tabs = $$(".tab");
  const tiles = $$(".tile");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      const g = tab.dataset.group;
      tabs.forEach((t) => {
        t.classList.toggle("is-on", t === tab);
        t.setAttribute("aria-selected", t === tab);
      });
      tiles.forEach((tile) => {
        tile.classList.toggle("is-hidden", g !== "*" && tile.dataset.group !== g);
        tile.classList.add("is-in");
      });
    })
  );

  /* ---------- project filter tabs ---------- */
  const ptabs = $$(".ptab");
  const pcards = $$(".card[data-pgroup]");
  ptabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      const g = tab.dataset.pgroup;
      ptabs.forEach((t) => {
        t.classList.toggle("is-on", t === tab);
        t.setAttribute("aria-selected", t === tab);
      });
      pcards.forEach((c) => {
        c.classList.toggle("is-hidden", g !== "*" && c.dataset.pgroup !== g);
        c.classList.add("is-in");
      });
    })
  );

  /* ---------- project dialogs + gallery ---------- */
  $$("[data-open]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const dlg = document.getElementById(btn.dataset.open);
      if (!dlg) return;
      dlg.showModal();
      document.body.classList.add("has-dlg");
    })
  );

  $$(".dlg").forEach((dlg) => {
    dlg.addEventListener("close", () => document.body.classList.remove("has-dlg"));
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });

    const main = $("[data-main]", dlg);
    const thumbs = $$(".gallery__thumbs button", dlg);
    const counter = $("[data-counter]", dlg);
    if (!main || thumbs.length < 2) return;
    let cur = 0;
    const show = (n) => {
      cur = (n + thumbs.length) % thumbs.length;
      main.src = thumbs[cur].dataset.src;
      thumbs.forEach((b, j) => b.classList.toggle("is-on", j === cur));
      thumbs[cur].scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
      if (counter) counter.textContent = `${cur + 1} / ${thumbs.length}`;
    };
    thumbs.forEach((b, j) => b.addEventListener("click", () => show(j)));
    $$("[data-step]", dlg).forEach((b) => b.addEventListener("click", () => show(cur + +b.dataset.step)));
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  });

  /* ---------- copy email ---------- */
  $$("[data-copy]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const ok = $("[data-copied]", btn.parentElement);
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (ok) { ok.hidden = false; setTimeout(() => (ok.hidden = true), 1800); }
      } catch (e) {
        location.href = `mailto:${btn.dataset.copy}`;
      }
    })
  );

  /* ---------- cursor spotlight on cards ---------- */
  if (!reduced && matchMedia("(hover: hover)").matches) {
    $$(".card__btn, .tile").forEach((el) =>
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      })
    );
  }

  /* ---------- back to top ---------- */
  const totop = $("#totop");
  if (totop) {
    addEventListener("scroll", () => totop.classList.toggle("is-on", scrollY > 700), { passive: true });
    totop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  }

  /* ---------- motion layer ---------- */
  root.classList.add("js-ready");
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const tlEl = $(".timeline");
  const tlItems = $$(".tl");
  let ticking = false;
  const frame = () => {
    ticking = false;
    root.style.setProperty("--sp", clamp(scrollY / innerHeight).toFixed(3));
    if (tlEl) {
      const r = tlEl.getBoundingClientRect();
      tlEl.style.setProperty("--tl", clamp((innerHeight * 0.65 - r.top) / r.height).toFixed(3));
      tlItems.forEach((li) => li.classList.toggle("is-lit", li.getBoundingClientRect().top < innerHeight * 0.65));
    }
  };
  if (!reduced) {
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    addEventListener("resize", frame);
  }
  frame();

  /* ---------- text decode on headings ---------- */
  const GLYPHS = "01<>/\\_[]{}#*+=-";
  const decode = (el) => {
    if (reduced || el.dataset.decoded) return;
    el.dataset.decoded = "1";
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.classList.add("is-decoding");
    const t0 = performance.now(), dur = 850;
    const step = (t) => {
      const p = clamp((t - t0) / dur);
      const keep = Math.floor(text.length * p);
      el.textContent = text.split("").map((ch, k) => (k < keep || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = text; el.classList.remove("is-decoding"); }
    };
    requestAnimationFrame(step);
  };
  const headObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { decode(e.target); headObs.unobserve(e.target); } }),
    { threshold: 0.6 }
  );
  $$(".sec-head__title").forEach((el) => headObs.observe(el));

  /* ---------- zone rail + guide + tour ---------- */
  const zones = [
    { id: "top", el: $(".hero"), say: "Systems online. Scroll down and I'll walk you through the work." },
    { id: "about", el: $("#about"), say: "Chapter 02. Who's behind the code." },
    { id: "skills", el: $("#skills"), say: "Chapter 03. The tools in the toolbox." },
    { id: "experience", el: $("#experience"), say: "Chapter 04. The path that led here." },
    { id: "projects", el: $("#projects"), say: "Chapter 05. Real systems. Open any card." },
    { id: "contact", el: $("#contact"), say: "Chapter 06. Tour complete. Say hello." },
  ].filter((z) => z.el);
  const railLinks = $$(".rail a");
  const guide = $("#guide");
  const guideText = $("#guide-text");
  let typeTimer = 0, current = "";
  const say = (msg) => {
    if (!guide || !guideText) return;
    clearInterval(typeTimer);
    guide.classList.add("is-on");
    if (reduced) { guideText.textContent = msg; return; }
    let n = 0;
    guideText.textContent = "";
    typeTimer = setInterval(() => {
      guideText.textContent = msg.slice(0, ++n);
      if (n >= msg.length) clearInterval(typeTimer);
    }, 22);
  };
  const setZone = (id) => {
    if (id === current) return;
    current = id;
    railLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.zone === id));
    const z = zones.find((x) => x.id === id);
    if (z) say(z.say);
  };
  const zoneObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) setZone(zones.find((z) => z.el === e.target).id); }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  zones.forEach((z) => zoneObs.observe(z.el));
  setTimeout(() => { if (!current) setZone("top"); }, boot ? 2400 : 600);

  const goTo = (z) => (z.id === "top" ? scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }) : z.el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));
  const tourBtn = $("[data-tour]");
  const tourLabel = $("[data-tour-label]");
  let tourStep = -1, tourTimer = 0;
  const stopTour = () => {
    if (tourStep < 0) return;
    clearTimeout(tourTimer);
    tourStep = -1;
    tourBtn?.classList.remove("is-running");
    if (tourLabel) tourLabel.textContent = "Start the tour";
    ["wheel", "touchstart", "keydown"].forEach((ev) => removeEventListener(ev, stopTour));
  };
  const nextStop = () => {
    tourStep += 1;
    if (tourStep >= zones.length) { stopTour(); return; }
    goTo(zones[tourStep]);
    tourTimer = setTimeout(nextStop, 3800);
  };
  tourBtn?.addEventListener("click", () => {
    if (tourStep >= 0) { stopTour(); return; }
    tourStep = 0;
    tourBtn.classList.add("is-running");
    if (tourLabel) tourLabel.textContent = "Stop the tour";
    ["wheel", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, stopTour, { passive: true }));
    nextStop();
  });

  /* ---------- 3D tilt on project cards ---------- */
  if (!reduced && matchMedia("(hover: hover)").matches) {
    $$(".card__btn").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
        el.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 8}deg`);
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }
})();
