(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  const palettes = {
    gifted: { ground: "#10213D", accent: "#FFD23F" },
    hspt: { ground: "#0E3B2E", accent: "#C8FF2E" },
    isee: { ground: "#10213D", accent: "#FFD23F" },
    ssat: { ground: "#181C22", accent: "#5CE1FF" },
    shsat: { ground: "#2A1246", accent: "#D89EFF" },
    tachs: { ground: "#1C1B1A", accent: "#FF6B2B" },
    senior: { ground: "#14332A", accent: "#C89B3C" },
  };

  function applyPalette(edition) {
    const p = palettes[edition];
    if (!p) return;
    document.documentElement.style.setProperty("--active-ground", p.ground);
    document.documentElement.style.setProperty("--active-accent", p.accent);
  }

  const menuBtn = document.querySelector("[data-menu]");
  const drawer = document.querySelector("[data-drawer]");
  const closeBtn = document.querySelector("[data-close]");
  let lastFocus = null;

  function focusables() {
    return [menuBtn, ...drawer.querySelectorAll("a, button")].filter((el) => el && !el.hasAttribute("disabled"));
  }
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.classList.add("open");
    drawer.hidden = false;
    document.body.classList.add("nav-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close menu");
    menuBtn.textContent = "Close";
    closeBtn.focus();
  }
  function closeDrawer() {
    drawer.classList.remove("open");
    document.body.classList.remove("nav-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    menuBtn.textContent = "Menu";
    window.setTimeout(() => { if (!drawer.classList.contains("open")) drawer.hidden = true; }, reduce ? 0 : 420);
    (lastFocus || menuBtn).focus();
  }
  if (menuBtn && drawer) {
    drawer.hidden = true;
    menuBtn.addEventListener("click", () => {
      if (drawer.classList.contains("open")) closeDrawer();
      else openDrawer();
    });
    closeBtn.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (!drawer.classList.contains("open")) return;
      if (e.key === "Escape") { e.preventDefault(); closeDrawer(); }
      if (e.key === "Tab") {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  const selector = document.querySelector("[data-hero-selector]");
  if (selector) {
    const buttons = [...selector.querySelectorAll("button")];
    const icon = document.querySelector("[data-plate-icon]");
    const name = document.querySelector("[data-plate-name]");
    const label = document.querySelector("[data-plate-label]");
    const badgeHost = document.querySelector("[data-plate-badge]");
    const badge = badgeHost.querySelector(".badge") || badgeHost;
    const link = document.querySelector("[data-plate-link]");
    function select(btn) {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const ed = btn.dataset.edition;
      applyPalette(ed);
      icon.src = btn.dataset.icon;
      icon.alt = "";
      name.textContent = btn.dataset.name;
      label.textContent = btn.dataset.label;
      badge.className = "badge " + (btn.dataset.live === "1" ? "badge-live" : "badge-review");
      badge.innerHTML = btn.dataset.live === "1" ? '<span class="dot" aria-hidden="true"></span>Live on the App Store' : "Coming soon to the App Store";
      link.href = btn.dataset.href;
      link.textContent = btn.dataset.live === "1" ? "Explore →" : "Learn more →";
    }
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => select(btn));
      if (fine) btn.addEventListener("pointerenter", () => select(btn));
      btn.addEventListener("focus", () => select(btn));
    });
  }

  const preview = document.querySelector("[data-shelf-preview]");
  if (preview) {
    const cards = [...document.querySelectorAll("[data-shelf-card]")];
    function show(card) {
      applyPalette(card.dataset.edition);
      preview.querySelector("[data-preview-label]").textContent = card.dataset.label;
      preview.querySelector("[data-preview-name]").textContent = card.dataset.name;
      preview.querySelector("[data-preview-line]").textContent = card.dataset.line;
      const badgeHost = preview.querySelector("[data-preview-badge]");
      const badge = badgeHost.querySelector(".badge") || badgeHost;
      badge.className = "badge " + (card.dataset.live === "1" ? "badge-live" : "badge-review");
      badge.innerHTML = card.dataset.live === "1" ? '<span class="dot" aria-hidden="true"></span>Live on the App Store' : "Coming soon to the App Store";
      const shot = preview.querySelector("[data-preview-shot]");
      shot.src = card.dataset.shot;
      shot.alt = card.dataset.shotAlt;
      const go = preview.querySelector("[data-preview-link]");
      go.href = card.dataset.href;
      go.textContent = card.dataset.live === "1" ? "Explore →" : "Learn more →";
    }
    cards.forEach((card) => {
      const link = card.querySelector(".card-link");
      if (fine) card.addEventListener("pointerenter", () => show(card));
      link.addEventListener("focus", () => show(card));
    });
  }

  const rail = document.querySelector("[data-rail]");
  if (rail) {
    const draw = rail.querySelector("[data-rail-draw]");
    const stages = [...rail.querySelectorAll("[data-stage]")];
    function paint() {
      if (reduce) {
        draw.style.transform = "scaleX(1)";
        stages.forEach((s) => s.classList.add("is-reached"));
        return;
      }
      const rect = rail.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height * 0.35)));
      draw.style.transform = "scaleX(" + progress + ")";
      stages.forEach((stage, i) => {
        stage.classList.toggle("is-reached", progress > i / stages.length);
      });
    }
    paint();
    if (!reduce) window.addEventListener("scroll", paint, { passive: true });
  }

  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
    function activate(tab) {
      tabs.forEach((t, i) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      tab.focus({ preventScroll: true });
      const tabsBar = root.querySelector(".switcher-tabs") || tab;
      const headerH = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
      const top = tabsBar.getBoundingClientRect().top;
      if (top < headerH + 8) {
        window.scrollTo({ top: window.scrollY + top - headerH - 12, behavior: reduce ? "auto" : "smooth" });
      }
    }
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (e) => {
        const i = tabs.indexOf(tab);
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activate(next); }
      });
    });
  });

  document.querySelectorAll("[data-sample]").forEach((root) => {
    const choices = [...root.querySelectorAll(".choice")];
    const check = root.querySelector("[data-check]");
    const explain = root.querySelector("[data-explain]");
    explain.inert = true;
    const heading = root.querySelector("[data-explain-title]");
    const live = root.querySelector("[data-live]");
    const again = root.querySelector("[data-again]");
    const needsCheck = root.dataset.mode === "check";
    let picked = null;
    function reveal(choice) {
      const correct = choice.dataset.correct === "1";
      const answer = root.dataset.answer;
      choices.forEach((c) => {
        c.disabled = true;
        if (c.dataset.correct === "1") c.classList.add("is-correct");
      });
      if (!correct) choice.classList.add("is-wrong");
      heading.textContent = correct
        ? "Correct. Here's why:"
        : "Not quite. The answer is " + answer + ". Here's why:";
      live.textContent = correct ? "Correct." : "Not quite. The answer is " + answer + ".";
      explain.classList.add("open");
      explain.inert = false;
      heading.focus();
      if (check) check.disabled = true;
    }
    choices.forEach((choice) => {
      choice.addEventListener("click", () => {
        if (choice.disabled) return;
        if (needsCheck) {
          picked = choice;
          choices.forEach((c) => c.setAttribute("aria-pressed", String(c === choice)));
          if (check) check.disabled = false;
        } else {
          reveal(choice);
        }
      });
    });
    if (check) {
      check.disabled = true;
      check.addEventListener("click", () => { if (picked) reveal(picked); });
    }
    again.addEventListener("click", () => {
      picked = null;
      choices.forEach((c) => {
        c.disabled = false;
        c.classList.remove("is-correct", "is-wrong");
        c.setAttribute("aria-pressed", "false");
      });
      explain.classList.remove("open");
      explain.inert = true;
      live.textContent = "";
      if (check) check.disabled = true;
      choices[0].focus();
    });
  });

  document.querySelectorAll("[data-faq]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("open", !open);
    });
  });

  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  }

  document.querySelectorAll("[data-scrollstrip]").forEach((strip) => {
    const sync = () => {
      if (strip.scrollWidth > strip.clientWidth + 4) strip.tabIndex = 0;
      else strip.removeAttribute("tabindex");
    };
    sync();
    window.addEventListener("resize", sync);
  });
})();
