/* Yahya E — portfolio interactions. No dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Theme (persisted) ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("ye-theme");
  if (saved) root.dataset.theme = saved;
  else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("ye-theme", root.dataset.theme);
  };
  $("#themeBtn").addEventListener("click", toggleTheme);

  /* ---------- Toast ---------- */
  const toast = $("#toast");
  let toastT;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("is-on"), 2200);
  };

  /* ---------- Inspect mode ---------- */
  const inspectBtn = $("#inspectBtn");
  const toggleInspect = () => {
    const on = document.body.classList.toggle("inspect");
    inspectBtn.setAttribute("aria-pressed", on);
    say(on ? "Inspect mode on — specs & 12-col grid" : "Inspect mode off");
  };
  inspectBtn.addEventListener("click", toggleInspect);

  /* ---------- Hero name: letters react to cursor ---------- */
  const name = $("#heroName") || document.createElement("h1"); // case pages have no hero name
  const text = name.textContent;
  name.innerHTML = [...text].map((c, i) =>
    c === " " ? '<span class="ch sp"> </span>'
      : `<span class="ch${i === text.length - 1 ? " accent" : ""}" aria-hidden="true">${c}</span>`
  ).join("");
  const chars = $$(".ch:not(.sp)", name);
  if (!reduce) {
    name.classList.add("intro");
    chars.forEach((ch, i) => (ch.style.transitionDelay = `${i * 60}ms`));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      name.classList.remove("intro");
      setTimeout(() => chars.forEach((ch) => (ch.style.transitionDelay = "")), 1200);
    }));
  }
  if (finePointer && !reduce) {
    let raf;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        chars.forEach((ch) => {
          const r = ch.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const d = Math.hypot(e.clientX - cx, e.clientY - cy);
          const t = Math.max(0, 1 - d / 420); // 0..1 proximity
          ch.style.setProperty("--w", Math.round(800 - t * 650)); // thin out as you approach
          ch.style.transform = `translateY(${(-t * 10).toFixed(1)}px)`;
        });
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
  }

  /* ---------- Custom cursor ---------- */
  if (finePointer) {
    document.body.classList.add("has-cursor");
    const ring = $(".cursor"), dot = $(".cursor-dot"), label = $(".cursor__label");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px)`; }, { passive: true });
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      const view = e.target.closest("[data-cursor]");
      const link = e.target.closest("a, button, summary, [data-magnetic], .stack li");
      ring.classList.toggle("is-view", !!view);
      ring.classList.toggle("is-link", !view && !!link);
      if (view) label.textContent = view.dataset.cursor;
    });
    document.addEventListener("mouseleave", () => { ring.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", () => { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); });

    /* magnetic buttons */
    if (!reduce) $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });

    /* work image drifts with cursor */
    if (!reduce) $$(".work").forEach((card) => {
      const img = $("img", card);
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        img.style.transform = `scale(1.08) translate(${x * -14}px, ${y * -14}px)`;
      });
      card.addEventListener("mouseleave", () => (img.style.transform = ""));
    });
  }

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = (el) => {
    const end = +el.dataset.count, t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = end) : requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      $$("[data-count]", en.target).forEach(countUp);
      $$(".hl", en.target).forEach((h) => h.classList.add("is-in"));
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  // stagger siblings
  $$(".reveal").forEach((el) => {
    const sibs = $$(":scope > .reveal", el.parentElement);
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 0.08}s`);
    io.observe(el);
  });

  /* ---------- Nav: hide on scroll down, active section ---------- */
  const nav = $(".nav");
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 10);
    nav.classList.toggle("is-hidden", y > 400 && y > lastY);
    lastY = y;
  }, { passive: true });
  const links = $$(".nav__links a");
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("section[id]").forEach((s) => secIO.observe(s));

  /* ---------- Clock (Kochi) ---------- */
  const clock = $("#clock");
  const tick = () => {
    const t = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date());
    if (clock) clock.textContent = `Kochi, IN — ${t} IST`;
  };
  tick(); setInterval(tick, 30000);
  $$("#year").forEach((y) => (y.textContent = new Date().getFullYear()));

  /* ---------- Copy email ---------- */
  const copyBtn = $("#copyEmail") || document.createElement("button"); // case pages: hidden helper
  copyBtn.dataset.email = copyBtn.dataset.email || "yahyae01@gmail.com";
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try { await navigator.clipboard.writeText(email); say("Email copied — talk soon ✦"); }
    catch { location.href = `mailto:${email}`; }
  });

  /* ---------- Command palette ---------- */
  const cmd = $("#cmd"), input = $("#cmdInput"), list = $("#cmdList");
  const actions = [
    { label: "Selected work", hint: "section", run: () => go("#work") },
    ...[
      ["Oathur", "oathur"], ["Ogotit", "ogotit"], ["Octosuite", "octosuite"], ["OnlineCheckWriter", "onlinecheckwriter"],
      ["OCW Mobile App", "ocw-app"], ["Zilbank App", "zilbank-app"], ["Zilbank.com", "zilbank-web"], ["Banker Data", "banker-data"], ["Revoluce", "revoluce"],
    ].map(([n, s]) => ({ label: `${n} — case study`, hint: "case", run: () => (location.href = s + ".html") })),
    { label: "Approach & toolbelt", hint: "section", run: () => go("#about") },
    { label: "Experience", hint: "section", run: () => go("#experience") },
    { label: "Off screen — art & photography", hint: "section", run: () => go("#art") },
    { label: "Contact", hint: "section", run: () => go("#contact") },
    { label: "Copy email", hint: "action", run: () => copyBtn.click() },
    { label: "Toggle inspect mode", hint: "I", run: toggleInspect },
    { label: "Toggle theme", hint: "T", run: toggleTheme },
    { label: "LinkedIn", hint: "↗", run: () => open("https://www.linkedin.com/in/yah-ya-e-260322214/", "_blank") },
    { label: "Behance", hint: "↗", run: () => open("https://www.behance.net/yahyae", "_blank") },
    { label: "Medium", hint: "↗", run: () => open("https://medium.com/@yahyae01", "_blank") },
  ];
  let sel = 0, shown = actions;
  const go = (h) => {
    const el = $(h);
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    else location.href = "index.html" + h; // from a case study page, go home
  };
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = actions.filter((a) => a.label.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.map((a, i) => `<li class="${i === sel ? "is-sel" : ""}" data-i="${i}">${a.label}<span>${a.hint}</span></li>`).join("") || '<li>No matches<span>—</span></li>';
  };
  const openCmd = () => { cmd.hidden = false; input.value = ""; sel = 0; render(); input.focus(); };
  const closeCmd = () => { cmd.hidden = true; };
  const runSel = () => { const a = shown[sel]; closeCmd(); a && a.run(); };
  $("#cmdBtn").addEventListener("click", openCmd);
  cmd.addEventListener("click", (e) => { if (e.target === cmd) closeCmd(); });
  list.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) { sel = +li.dataset.i; runSel(); } });
  list.addEventListener("mousemove", (e) => { const li = e.target.closest("li[data-i]"); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; render(); } });
  input.addEventListener("input", () => { sel = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { sel = (sel + 1) % shown.length; render(); e.preventDefault(); }
    if (e.key === "ArrowUp") { sel = (sel - 1 + shown.length) % shown.length; render(); e.preventDefault(); }
    if (e.key === "Enter") runSel();
  });

  /* ---------- Before / after slider ---------- */
  $$(".compare").forEach((c) => {
    const r = $("input", c);
    const set = () => c.style.setProperty("--pos", r.value + "%");
    r.addEventListener("input", set); set();
  });

  /* ---------- Figma embeds load on click (keeps pages fast) ---------- */
  $$(".embed[data-src]").forEach((e) => {
    $(".embed__load", e).addEventListener("click", () => {
      e.innerHTML = `<iframe src="${e.dataset.src}" allowfullscreen loading="lazy" title="Figma prototype"></iframe>`;
    });
  });

  /* ---------- Keyboard shortcuts ---------- */
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); return; }
    if (e.key === "Escape" && !cmd.hidden) return closeCmd();
    if (e.target.matches("input, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === "i") toggleInspect();
    if (e.key.toLowerCase() === "t") toggleTheme();
  });
})();
