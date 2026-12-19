// Every page's small behaviours: the phone menu, the language menu and the collection filter. The site works
// without this script; each piece only adds to what the HTML already does.

// Language menu: go to this page in the chosen language, and remember the choice for good (lang-detect.html
// reads it on the next visit)
for (const menu of document.querySelectorAll("[data-lang-menu]")) {
  menu.addEventListener("change", () => {
    const option = menu.options[menu.selectedIndex];
    try {
      localStorage.setItem("lang", option.dataset.code);
    } catch {
      // Private mode: the choice lasts for this visit only
    }
    location.href = menu.value + location.search + location.hash;
  });
}

// Phone menu: the header's menu button shows and hides the links
const header = document.querySelector(".site-header");
const menuButton = header?.querySelector(".menu-toggle");
if (menuButton) {
  const setOpen = (open) => {
    header.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  };
  menuButton.addEventListener("click", () => setOpen(!header.classList.contains("open")));
  header.querySelector(".nav").addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  matchMedia("(min-width: 761px)").addEventListener("change", () => setOpen(false));
}

// Collection filter (shown once there are enough faces): one style at a time, or all
const filters = document.querySelector(".filters");
if (filters) {
  const cards = [...document.querySelectorAll(filters.dataset.target)];
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    for (const b of filters.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === button));
    const style = button.dataset.filter;
    for (const card of cards) card.hidden = Boolean(style) && card.dataset.style !== style;
  });
}

// Looks: a watch with several looks (Minimal, Balanced, Full, Your way) shows its best one, and cycles through the rest
// while the pointer is over its card, or on touch screens while it sits in the middle of the screen. Face pages also
// have buttons to pick a look, which stop the cycling.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover)").matches;
for (const watch of document.querySelectorAll(".watch--cycle")) {
  const looks = [...watch.querySelectorAll(".lv")];
  const dots = [...watch.querySelectorAll(".watch-dots .dot, .watch-dots button")];
  const buttons = [...watch.querySelectorAll(".watch-dots button")];
  const best = Math.max(0, looks.findIndex((l) => l.classList.contains("is-active")));
  let current = best;
  let timer = null;
  const show = (i) => {
    current = (i + looks.length) % looks.length;
    looks.forEach((l, n) => {
      l.classList.toggle("is-active", n === current);
      l.toggleAttribute("aria-hidden", n !== current);
    });
    dots.forEach((d, n) => d.classList.toggle("is-active", n === current));
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === current)));
  };
  const start = () => {
    if (timer || reduceMotion) return;
    show(current + 1);
    timer = setInterval(() => show(current + 1), 1600);
  };
  const stop = (reset) => {
    clearInterval(timer);
    timer = null;
    if (reset) show(best);
  };
  buttons.forEach((b, n) => b.addEventListener("click", () => { stop(false); show(n); }));
  if (buttons.length) continue; // face page: the visitor picks
  const area = watch.closest(".card, .hero-watch") || watch;
  if (canHover) {
    area.addEventListener("mouseenter", start);
    area.addEventListener("mouseleave", () => stop(true));
    area.addEventListener("focusin", start);
    area.addEventListener("focusout", () => stop(true));
  } else if ("IntersectionObserver" in window && !watch.closest(".hero-watch")) {
    // Touch screens: cycle the watch while most of it is in the middle band of the screen
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop(true)), {
      rootMargin: "-30% 0px -30% 0px",
      threshold: 0.5,
    }).observe(watch);
  }
}

// Privacy page: say whether this browser is counted, after the analytics script handles the opt-out/in buttons
const optStatus = document.querySelector("[data-opt-status]");
if (optStatus) {
  const showOpt = () => {
    let out = false;
    try { out = localStorage.getItem("usage-analytics-opt-out") === "1"; } catch {}
    optStatus.textContent = out ? optStatus.dataset.out : optStatus.dataset.in;
    optStatus.hidden = false;
  };
  showOpt();
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-analytics-opt-out], [data-analytics-opt-in]")) setTimeout(showOpt);
  });
}
