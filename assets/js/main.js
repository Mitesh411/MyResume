/* Mitesh Dandade — Portfolio
   Small, dependency-free enhancements (plus Typed.js and AOS for the hero).
   Content is readable without this file; everything here is progressive. */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme toggle ---------- */
  const THEME_KEY = "md-theme";

  const storeTheme = (value) => {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch (e) {
      /* storage unavailable — theme still applies for this page view */
    }
  };

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      const next = theme === "dark" ? "light" : "dark";
      btn.setAttribute("aria-label", `Switch to ${next} theme`);
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    });
  };

  applyTheme(root.getAttribute("data-theme") || "light");

  document.querySelectorAll(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      storeTheme(next);
    });
  });

  /* ---------- Left floating side menu (behaviour from the original main.js) ---------- */
  const body = document.body;
  const sideToggle = document.querySelector(".mobile-nav-toggle");

  /* The button's list/close icons swap in CSS, keyed on body.mobile-nav-active. */
  const toggleSideMenu = () => {
    const open = body.classList.toggle("mobile-nav-active");
    if (sideToggle) sideToggle.setAttribute("aria-expanded", String(open));
  };

  if (sideToggle) sideToggle.addEventListener("click", toggleSideMenu);

  const scrollto = (hash) => {
    const el = document.querySelector(hash);
    // Stryker disable next-line all: Callers verify the target immediately before invoking this private helper.
    if (!el) return;
    window.scrollTo({ top: el.offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
  };

  document.querySelectorAll("#navbar .scrollto").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!document.querySelector(link.hash)) return;
      e.preventDefault();
      if (body.classList.contains("mobile-nav-active")) toggleSideMenu();
      scrollto(link.hash);
    });
  });

  /* ---------- Reset to Hero on initial load and page refresh ---------- */
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  const clearHash = () => {
    if (!window.location.hash) return;
    try {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    } catch (e) {
      /* history API unavailable on restricted origins */
    }
  };

  clearHash();

  // Highlight the menu item for the section in view.
  const navLinks = [...document.querySelectorAll("#navbar .scrollto")];
  const navbarlinksActive = () => {
    const position = window.scrollY + 200;
    navLinks.forEach((link) => {
      const section = link.hash && document.querySelector(link.hash);
      if (!section) return;
      const inView =
        position >= section.offsetTop && position <= section.offsetTop + section.offsetHeight;
      link.classList.toggle("active", inView);
    });
  };
  document.addEventListener("scroll", navbarlinksActive, { passive: true });

  window.addEventListener("load", () => {
    clearHash();
    window.scrollTo({ top: 0, behavior: "auto" });
    navbarlinksActive();
  });

  /* ---------- Back-to-top link ---------- */
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const toggleBackToTop = () => {
      backToTop.hidden = window.scrollY <= window.innerHeight;
    };
    toggleBackToTop();
    document.addEventListener("scroll", toggleBackToTop, { passive: true });
    window.addEventListener("resize", toggleBackToTop, { passive: true });

    backToTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      const topTarget = document.getElementById("hero");
      if (topTarget) {
        if (!topTarget.hasAttribute("tabindex")) topTarget.setAttribute("tabindex", "-1");
        topTarget.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- Hero type effect + AOS (same settings as the original) ---------- */
  const typed = document.querySelector(".typed");
  if (typed && window.Typed) {
    new Typed(".typed", {
      strings: typed.getAttribute("data-typed-items").split(","),
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000,
    });
  }

  if (window.AOS) {
    window.addEventListener("load", () => {
      AOS.init({
        duration: 1000,
        easing: "ease-in-out",
        once: true,
        mirror: false,
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealables = document.querySelectorAll("[data-reveal], .fig, .case");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );
    revealables.forEach((el) => io.observe(el));
  }

  /* ---------- Local time in Surat (IST) ---------- */
  const clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    const tick = () => clocks.forEach((c) => (c.textContent = `${fmt.format(new Date())} IST`));
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Portfolio filters ---------- */
  const filterBtns = document.querySelectorAll(".filter");
  const cases = document.querySelectorAll(".case");
  const filterStatus = document.getElementById("filter-status");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      cases.forEach((c) => {
        // Stryker disable next-line all: No portfolio filter uses this fallback value.
        const match = key === "all" || (c.dataset.tags || "").split(" ").includes(key);
        c.hidden = !match;
        if (match) {
          shown += 1;
          c.classList.add("is-visible");
        }
      });
      if (filterStatus) {
        filterStatus.textContent = `Showing ${shown} ${shown === 1 ? "project" : "projects"}`;
      }
    });
  });

  const revealHiddenCase = (hash) => {
    if (!hash || hash.length < 2) return;
    const target = document.getElementById(hash.slice(1));
    if (target && target.classList.contains("case") && target.hidden) {
      const all = document.querySelector('.filter[data-filter="all"]');
      if (all) all.click();
    }
  };

  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest('a[href^="#"]');
    if (link) revealHiddenCase(link.getAttribute("href"));
  });

  window.addEventListener("hashchange", () => {
    revealHiddenCase(window.location.hash);
  });

  /* ---------- Tool cloud ----------
     Built from the tags on each case study, so it never drifts from the
     portfolio. Choosing a tool lists the case studies that used it. */
  const cloud = document.getElementById("tool-cloud");
  const toolResult = document.getElementById("tool-result");

  if (cloud && toolResult) {
    const tools = new Map();
    cases.forEach((c) => {
      c.querySelectorAll(".tags .tag").forEach((tag) => {
        const name = tag.textContent.trim();
        if (!tools.has(name)) tools.set(name, []);
        tools.get(name).push(c);
      });
    });

    const showTool = (name, uses) => {
      toolResult.textContent = "";
      if (!name) return;
      const label = document.createElement("p");
      label.className = "label";
      label.textContent = `${name} · used in ${uses.length} ${uses.length === 1 ? "case study" : "case studies"}`;
      const list = document.createElement("ul");
      uses.forEach((c) => {
        const link = document.createElement("a");
        link.href = `#${c.id}`;
        const num = document.createElement("span");
        num.className = "case-num";
        num.textContent = c.querySelector(".case__num").textContent;
        link.append(num, c.querySelector(".case__title").textContent);
        // A portfolio filter may be hiding this case: show all before jumping.
        link.addEventListener("click", () => {
          const all = document.querySelector('.filter[data-filter="all"]');
          if (c.hidden && all) all.click();
        });
        const item = document.createElement("li");
        item.append(link);
        list.append(item);
      });
      toolResult.append(label, list);
    };

    [...tools]
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .forEach(([name, uses]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool";
        btn.dataset.weight = String(Math.min(uses.length, 3));
        btn.setAttribute("aria-pressed", "false");
        const count = document.createElement("span");
        count.className = "tool__count";
        count.textContent = String(uses.length);
        count.setAttribute("aria-label", `${uses.length} ${uses.length === 1 ? "project" : "projects"}`);
        btn.append(name, count);
        btn.addEventListener("click", () => {
          const pressed = btn.getAttribute("aria-pressed") !== "true";
          cloud.querySelectorAll(".tool").forEach((b) => b.setAttribute("aria-pressed", "false"));
          btn.setAttribute("aria-pressed", String(pressed));
          showTool(pressed ? name : "", uses);
        });
        cloud.append(btn);
      });
  }

  /* ---------- Analytics (GoatCounter, cookieless) ----------
     Counts page views and a few events: copy-email, contact-submit, cv-print
     and clicks on any [data-track] element (e.g. a CV download link). No
     cookies, storage or visitor IDs, so no consent banner is needed. Hits go
     straight to the endpoint in <meta name="goatcounter">, so no third-party
     script is loaded. Only the live site counts: the page must be served from
     the canonical host, so local, Docker and file:// previews send nothing.
     Owner opt-out: localStorage.setItem("skipgc", "t") in your own browser. */
  const counterMeta = document.querySelector('meta[name="goatcounter"]');
  const canonical = document.querySelector('link[rel="canonical"]');

  const optedOut = () => {
    try {
      return localStorage.getItem("skipgc") === "t";
    } catch (e) {
      return false; // storage blocked: nothing stored, so nothing to opt out with
    }
  };

  const counting =
    Boolean(counterMeta && canonical) &&
    window.location.hostname === new URL(canonical.href).hostname &&
    !optedOut();

  const count = (path, isEvent) => {
    if (!counting) return;
    const params = new URLSearchParams({ p: path, t: document.title });
    if (isEvent) params.set("e", "true");
    else params.set("r", document.referrer);
    params.set("s", `${screen.width},${screen.height},${window.devicePixelRatio || 1}`);
    params.set("rnd", Math.random().toString(36).slice(2));
    const url = `${counterMeta.content}?${params}`;
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
  };
  const countEvent = (name) => count(name, true);

  count(window.location.pathname);
  window.addEventListener("beforeprint", () => countEvent("cv-print"));
  document.querySelectorAll("[data-track]").forEach((el) => {
    el.addEventListener("click", () => countEvent(el.dataset.track));
  });

  /* ---------- Copy email address ---------- */
  const toast = document.getElementById("toast");
  let toastTimer;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-shown");
      toast.textContent = "";
    }, 2000);
  };

  /* Clipboard API where available; older browsers and file:// pages fall back
     to selecting a hidden textarea and running the copy command. */
  const copyText = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement("textarea");
      area.value = text;
      // Stryker disable next-line all: readonly is a boolean HTML attribute; any present value has the same effect.
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = typeof document.execCommand === "function" && document.execCommand("copy");
      area.remove();
      if (ok) resolve();
      // Stryker disable next-line all: The rejection handler presents the same generic message for every failure.
      else reject(new Error("Copy command failed"));
    });
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () =>
      copyText(btn.dataset.copy).then(
        () => {
          showToast(`Copied ${btn.dataset.copy}`);
          countEvent("copy-email");
        },
        () => showToast("Couldn’t copy. Please select the address instead.")
      )
    );
  });

  /* ---------- Contact form → pre-filled email ----------
     The site is static, so the form composes a message in the visitor's
     own mail app instead of posting to a server. */
  const form = document.getElementById("contact-form");

  if (form) {
    const status = document.getElementById("form-status");
    const copyMsgBtn = document.getElementById("copy-message");
    const fields = ["name", "email", "topic", "message"].map((id) => form.elements[id]);
    let lastFormatted = "";
    let lastSubmitAt = 0;

    const showError = (field, msg) => {
      const err = document.getElementById(`${field.id}-error`);
      if (err) err.textContent = msg;
      field.setAttribute("aria-invalid", msg ? "true" : "false");
    };

    const validate = (field) => {
      if (field.validity.valueMissing || !field.value.trim()) {
        showError(field, "Required");
        return false;
      }
      if (field.validity.typeMismatch) {
        showError(field, "Please enter a valid email address");
        return false;
      }
      showError(field, "");
      return true;
    };

    fields.forEach((f) => f && f.addEventListener("blur", () => validate(f)));

    if (copyMsgBtn) {
      copyMsgBtn.addEventListener("click", () => {
        if (!lastFormatted) return;
        copyText(lastFormatted).then(
          () => showToast("Copied message to clipboard"),
          () => showToast("Couldn’t copy. Please copy your message from the form.")
        );
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const invalid = fields.filter((f) => f && !validate(f));
      if (invalid.length > 0) {
        if (status) status.textContent = "";
        if (copyMsgBtn) copyMsgBtn.hidden = true;
        invalid[0].focus();
        return;
      }

      const now = Date.now();
      if (now - lastSubmitAt < 800) return;
      lastSubmitAt = now;

      const [name, email, topic, message] = fields.map((f) => f.value.trim());
      const subject = `${topic} — from ${name}`;
      const mailBody = `${message}\n\n—\n${name}\n${email}`;
      const to = form.dataset.to;
      lastFormatted = `To: ${to}\nSubject: ${subject}\n\n${mailBody}`;

      countEvent("contact-submit");

      window.location.href =
        `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;

      if (status) {
        status.textContent = "Opening your email app with the message ready to send…";
      }
      if (copyMsgBtn) copyMsgBtn.hidden = false;
    });
  }

  /* ---------- Offline support ----------
     sw.js caches the page for offline viewing and installing as an app.
     Service workers need http(s), so local file:// previews skip this. */
  // Stryker disable next-line all: location.protocol is a normalized scheme, so both regex changes are equivalent.
  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        /* unsupported or blocked — the site works the same without it */
      });
    });
  }
})();
