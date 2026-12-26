const root = document.documentElement;
/* Movement can be turned off on the device or in the reading settings */
const calm = { get matches() { return root.dataset.motion !== "on"; } };
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];

/* ---------- 1. Missing logos fall back to initials ---------- */
const checkLogos = (from = document) => $$(".logo img, .brand img", from).forEach((img) => {
  const drop = () => img.remove();
  if (img.complete && !img.naturalWidth) drop(); else img.addEventListener("error", drop);
});
checkLogos();

/* While a pop-up is open the page behind it stays still */
const drafts = root.classList.contains("drafts");
const hiddenOnline = (el) => !drafts && Boolean(el.closest(".todo-only"));
function openDialog(d) { root.classList.add("locked"); d.showModal(); }
$$("dialog").forEach((d) => d.addEventListener("close", () => root.classList.remove("locked")));

/* ---------- 2. Light and dark ---------- */
const switches = $$("[data-theme-switch]");
const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");
function showTheme(theme) {
  root.dataset.theme = theme;
  switches.forEach((s) => s.setAttribute("aria-checked", String(theme === "dark")));
  $$("[data-set-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setTheme === theme)));
  $$('[data-do="theme"] b').forEach((b) => { b.textContent = theme === "dark" ? "Turn on light mode" : "Turn on dark mode"; });
  requestAnimationFrame(showColours);
}
function pickTheme(theme) { showTheme(theme); keep("theme", theme); }
const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* storage is blocked, carry on */ } };
showTheme(root.dataset.theme);
switches.forEach((s) => s.addEventListener("click", () => pickTheme(root.dataset.theme === "dark" ? "light" : "dark")));
$$("[data-set-theme]").forEach((b) => b.addEventListener("click", () => pickTheme(b.dataset.setTheme)));
deviceDark.addEventListener("change", (e) => {
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch { /* storage is blocked */ }
  if (!saved) showTheme(e.matches ? "dark" : "light");
});
/* The button on the Privacy page */
const forget = $(".forget-theme");
if (forget) forget.addEventListener("click", () => {
  try { localStorage.removeItem("theme"); } catch { /* nothing was saved */ }
  applyReading(deviceReading()); forgetReading();
  showTheme(deviceDark.matches ? "dark" : "light");
  forget.nextElementSibling.textContent = "Done. The site now follows your device.";
});
/* On the home page the small switch appears once the big one has scrolled away */
const bigSwitch = $(".switch"), smallSwitch = $(".icon[data-theme-switch]");
if (bigSwitch) new IntersectionObserver(([e]) => { smallSwitch.hidden = e.isIntersecting; }, { rootMargin: "-72px 0px 0px 0px" }).observe(bigSwitch);

/* ---------- 3. Reading settings ----------
   Each one is a data- attribute on the page, for example data-size="large". style.css does the rest */
const settings = $(".settings");
const deviceReading = () => ({
  size: "normal", spacing: "normal",
  contrast: window.matchMedia("(prefers-contrast: more)").matches ? "high" : "normal",
  motion: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on"
});
const nowReading = () => ({ ...deviceReading(), ...Object.fromEntries(["size", "contrast", "spacing", "motion"].filter((k) => root.dataset[k]).map((k) => [k, root.dataset[k]])) });
const fillForm = (form, name, values) => Object.entries(values).forEach(([k, v]) => { const r = $(`[name="${name}-${k}"][value="${v}"]`, form); if (r) r.checked = true; });
const readForm = (form, name) => Object.fromEntries(["size", "contrast", "spacing", "motion"].map((k) => [k, $(`[name="${name}-${k}"]:checked`, form).value]));
function applyReading(values) {
  Object.entries(values).forEach(([k, v]) => { root.dataset[k] = v; });
  fillForm(settings, "set", values);
  requestAnimationFrame(showColours);
}
function forgetReading() { try { localStorage.removeItem("reading"); } catch { /* nothing was saved */ } }
applyReading(nowReading());
settings.addEventListener("change", () => { const v = readForm(settings, "set"); applyReading(v); keep("reading", JSON.stringify(v)); });
$(".settings-reset").addEventListener("click", () => { applyReading(deviceReading()); forgetReading(); $('[role="status"]', settings).textContent = "Everything is back to default."; });
settings.addEventListener("click", (e) => { if (e.target === settings || e.target.closest(".help-link")) settings.close(); });
$$("[data-open-settings]").forEach((b) => b.addEventListener("click", () => { setMenu(false); openDialog(settings); }));

/* The example on the Accessibility page. It changes on its own until someone presses the button */
const tryForm = $(".try-form"), example = $(".example");
if (tryForm) {
  fillForm(tryForm, "try", nowReading());
  const show = () => { const v = readForm(tryForm, "try"); Object.entries(v).forEach(([k, x]) => { example.dataset[k] = x; }); };
  show();
  tryForm.addEventListener("change", (e) => { show(); if (e.target.name === "try-motion" && e.target.value === "on") roll($(".count-up", example), true); });
  tryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = readForm(tryForm, "try"); applyReading(v); keep("reading", JSON.stringify(v));
    $('[role="status"]', tryForm).textContent = "Done. The whole website now looks like this.";
    const b = $(".button", tryForm); b.textContent = "Done"; setTimeout(() => { b.textContent = "Use these on the whole website"; }, 2000);
  });
}

/* ---------- 4. The spec for this website ---------- */
/* The palette reads its colours from style.css, so it is always right */
const setting = (name) => getComputedStyle(root).getPropertyValue(name).trim();
function showColours() {
  $$(".swatches button").forEach((b) => {
    const hex = setting(b.dataset.var).toUpperCase(), light = [1, 3, 5].reduce((n, i) => n + parseInt(hex.slice(i, i + 2), 16), 0) > 390;
    b.dataset.hex = hex; b.style.background = hex; b.setAttribute("aria-label", `Copy ${hex}`); b.style.setProperty("--on", light ? "#17181a" : "#fff");
  });
}
$$(".swatches button").forEach((b) => b.addEventListener("click", async () => {
  const say = $("#palette-note");
  try { await navigator.clipboard.writeText(b.dataset.hex); say.textContent = `Copied ${b.dataset.hex}.`; }
  catch { say.textContent = `The code is ${b.dataset.hex}.`; }
}));
const myScreen = $(".my-screen");
function showScreen() {
  myScreen.textContent = window.innerWidth;
  $('[data-spec="screen"]').textContent = `Yours is ${window.innerWidth} pixels wide.`;
}
if (myScreen) { showScreen(); window.addEventListener("resize", showScreen); }

/* ---------- Numbers roll into place when you reach them ----------
   Each digit is its own wheel. They start fast and settle slowly, the last one a moment after the first.
   Screen readers get the real number from the text beside it */
function roll(el, again) {
  if (!el || el.dataset.busy || (calm.matches && !again)) return;
  const text = el.textContent;
  if (!/\d/.test(text)) return;
  el.dataset.busy = "true";
  const wheels = [];
  el.replaceChildren(...[...text].map((ch) => {
    if (!/\d/.test(ch)) return document.createTextNode(ch);
    const cell = document.createElement("span"), wheel = document.createElement("span"), strip = document.createElement("span"), end = Number(ch) + 10 * (wheels.length + 1);
    cell.className = "cell"; wheel.className = "wheel"; cell.textContent = ch;
    for (let i = 0; i <= end; i++) { const d = document.createElement("i"); d.textContent = i % 10; strip.append(d); }
    wheel.append(strip); cell.append(wheel); wheels.push({ wheel, strip, end });
    return cell;
  }));
  const began = performance.now(), last = wheels.length - 1, ease = (x) => (x >= 1 ? 1 : 1 - 2 ** (-9.5 * Math.max(0, x)));
  const step = (t) => {
    const p = (t - began) / 1700;
    wheels.forEach(({ wheel, strip, end }, i) => {
      const x = (p - i * 0.05) / (1 + i * 0.12);
      strip.style.transform = `translateY(${-end * ease(x)}em)`;
      wheel.style.setProperty("--edge", Math.min(1, Math.max(0, (x - 0.6) * 3)));
    });
    if (p < 1.05 + last * 0.17) requestAnimationFrame(step); else { el.textContent = text; delete el.dataset.busy; }
  };
  step(began); requestAnimationFrame(step);
}
const rolling = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { rolling.unobserve(e.target); roll(e.target); } }), { threshold: 0.6 });
$$(".count-up").forEach((el) => rolling.observe(el));

/* ---------- 5. Menu, and the line under the section you are in ---------- */
const menuButton = $(".menu-button"), menu = $("#menu");
function setMenu(open) { menu.classList.toggle("open", open); menuButton.setAttribute("aria-expanded", String(open)); }
document.addEventListener("click", (e) => { if (menu.classList.contains("open") && !e.target.closest(".top")) setMenu(false); });
menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuButton.focus(); } });

/* The three links open their own pages. On the home page they still light up as you scroll past them */
const stops = $$("nav a[data-section]", $(".top")).map((a) => [a, $(`#${a.dataset.section}`)]);
if (stops.length) {
  let waiting = false;
  const mark = () => {
    waiting = false;
    const line = window.innerHeight * 0.35;
    let now = null;
    stops.forEach(([a, s]) => { if (s.getBoundingClientRect().top <= line) now = a; });
    stops.forEach(([a]) => { if (a === now) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  };
  window.addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
}

/* ---------- 6. Project panels ---------- */
const panels = $$(".panel");
/* The plus opens a project and the minus closes it again */
function flipPanel(p) {
  const on = p.classList.toggle("is-open");
  $("h3 button", p).setAttribute("aria-expanded", String(on));
}
panels.forEach((p) => {
  $("h3 button", p).addEventListener("click", () => flipPanel(p));
  $(".cover", p).addEventListener("click", () => flipPanel(p));
});

/* ---------- The timelines keep themselves up to date ----------
   They always end with the current year, and anything marked data-now stretches to today */
const today = new Date(), year = today.getFullYear();
const decimal = (year + (today - new Date(year, 0, 1)) / (new Date(year + 1, 0, 1) - new Date(year, 0, 1))).toFixed(2);
$$(".this-year").forEach((s) => { s.textContent = year; });
$$(".path-chart, .chart[data-live]").forEach((c) => {
  const first = Number(c.dataset.first), n = year - first + 1;
  c.style.setProperty("--years", n); c.style.setProperty("--end", year + 1);
  $(".path-years, .chart-years ol", c).replaceChildren(...Array.from({ length: n }, (_, i) => { const li = document.createElement("li"); li.textContent = first + i; li.style.setProperty("--i", i); return li; }));
  $$("[data-now]", c).forEach((bar) => bar.style.setProperty("--to", decimal));
});

/* ---------- Jobs and degrees slide open and closed ---------- */
$$(".job").forEach((role) => {
  const drawer = $(".drawer", role);
  let slide = null;
  $("summary", role).addEventListener("click", (e) => {
    if (calm.matches || !drawer.animate) return;
    e.preventDefault();
    const from = role.open ? drawer.offsetHeight : 0, opening = !role.open || role.dataset.closing === "true";
    if (slide) slide.cancel();
    role.open = true;
    if (opening) delete role.dataset.closing; else role.dataset.closing = "true";
    slide = drawer.animate([{ height: `${from}px`, opacity: opening ? 0.2 : 1 }, { height: `${opening ? drawer.scrollHeight : 0}px`, opacity: opening ? 1 : 0.2 }], { duration: 380, easing: "cubic-bezier(0.3, 0.9, 0.3, 1)" });
    slide.onfinish = () => { slide = null; if (!opening) { role.open = false; delete role.dataset.closing; } };
  });
});

/* ---------- Contents list on long pages ---------- */
const reading = $(".reading");
if (reading) {
  const parts = $$(".story section", reading).filter((s) => $("h2:not(.part-name)", s) && !hiddenOnline(s));
  if (parts.length > 3) {
    const toc = document.createElement("nav"), wide = window.matchMedia("(min-width: 62rem)");
    toc.className = "toc"; toc.setAttribute("aria-label", "On this page");
    toc.innerHTML = '<details><summary>On this page<span class="plus" aria-hidden="true"></span></summary><ol></ol></details>';
    const box = $("details", toc), pairs = parts.map((s) => {
      const title = $("h2:not(.part-name)", s).textContent, li = document.createElement("li"), a = document.createElement("a");
      s.id = s.id || title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      a.href = `#${s.id}`; a.textContent = title; li.append(a); $("ol", toc).append(li);
      a.addEventListener("click", () => { if (!wide.matches) box.open = false; });
      return [a, s];
    });
    reading.prepend(toc); reading.classList.add("has-toc");
    const fit = () => { box.open = wide.matches; if (wide.matches) $("summary", toc).tabIndex = -1; else $("summary", toc).removeAttribute("tabindex"); };
    wide.addEventListener("change", fit); fit();
    const mark = () => {
      let now = pairs[0][0];
      pairs.forEach(([a, s]) => { if (s.getBoundingClientRect().top < window.innerHeight * 0.35) now = a; });
      pairs.forEach(([a]) => { if (a === now) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    window.addEventListener("scroll", mark, { passive: true }); mark();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

/* ---------- Photos open full size ---------- */
const photos = $$(".gallery img, .story .full > img");
if (photos.length) {
  const viewer = $(".viewer"), big = $("img", viewer);
  let at = 0;
  const show = (i) => {
    at = (i + photos.length) % photos.length;
    big.src = photos[at].src; big.alt = photos[at].alt;
    $(".viewer-text").textContent = photos[at].dataset.caption || photos[at].alt;
    $(".viewer-count").textContent = photos.length > 1 ? `${at + 1} of ${photos.length}` : "";
    $(".viewer-move").hidden = photos.length < 2;
  };
  photos.forEach((img, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "photo"; b.setAttribute("aria-label", `Open full size: ${img.alt}`);
    img.replaceWith(b); b.append(img);
    b.addEventListener("click", () => { show(i); openDialog(viewer); });
  });
  $(".viewer-back").addEventListener("click", () => show(at - 1));
  $(".viewer-on").addEventListener("click", () => show(at + 1));
  $(".viewer-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => { if (photos.length < 2) return; if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
  let from = null;
  big.addEventListener("pointerdown", (e) => { from = e.clientX; });
  big.addEventListener("pointerup", (e) => { const d = e.clientX - from; if (from !== null && photos.length > 1 && Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); from = null; });
}

/* ---------- Drop-down menus ----------
   Tools and skills lets you tick several. The others let you choose one, then close */
$$(".picker").forEach((picker) => {
  const opener = $(".drop", picker), box = $(".picker-list", picker), one = picker.classList.contains("one"), done = $(".picker-done", picker);
  const show = (on) => { box.hidden = !on; opener.setAttribute("aria-expanded", String(on)); };
  const shut = () => { show(false); opener.focus(); };
  opener.addEventListener("click", () => { show(box.hidden); if (one && !box.hidden) $("input:checked", box).focus(); });
  if (done) done.addEventListener("click", shut);
  document.addEventListener("click", (e) => { if (!picker.contains(e.target)) show(false); });
  document.addEventListener("keyup", (e) => { if (e.key === "Tab" && !picker.contains(document.activeElement)) show(false); });
  picker.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape" || (one && e.key === "Enter" && e.target.type === "radio")) { e.preventDefault(); shut(); }
  });
  if (!one) return;
  const say = () => { $("span", opener).textContent = $(".tick:has(input:checked) span", box).textContent; };
  box.addEventListener("change", say);
  /* A real click closes the menu. The arrow keys only move the choice */
  box.addEventListener("click", (e) => { if (e.target.closest(".tick") && e.detail > 0) shut(); });
  say();
});

/* ---------- The lists of case studies and projects ----------
   Projects has two lists: the main one and After hours. Each keeps its own cards */
const sorter = $(".sorter");
if (sorter) {
  const lists = $$(".entries"), late = $(".group-end"), cards = $$(".entry").filter((c) => !hiddenOnline(c)), what = sorter.dataset.what, asked = new URLSearchParams(location.search);
  /* Only offer choices that lead somewhere */
  const has = (c, k) => c.dataset.skills.split("|").includes(k), inGroup = (c, g) => c.dataset.group.split("|").includes(g);
  $$('.tick:has([type="checkbox"])', sorter).forEach((t) => { if (!cards.some((c) => has(c, $("input", t).value))) t.remove(); });
  const ticks = $$('.tick [type="checkbox"]', sorter), opener = $(".picker .drop", sorter), chosen = () => ticks.filter((t) => t.checked).map((t) => t.value);
  [...sorter.group].forEach((g) => { if (g.value && !cards.some((c) => inGroup(c, g.value))) g.parentElement.remove(); });
  ticks.forEach((t) => { t.checked = asked.getAll("skill").includes(t.value); });
  if (asked.get("group")) sorter.group.value = asked.get("group");
  const sort = () => {
    const { group, order, view } = sorter, skills = chosen();
    const way = order.value === "old" ? 1 : -1;
    lists.forEach((l) => {
      l.append(...cards.filter((c) => c.parentElement === l).sort((a, b) => way * a.dataset.end.localeCompare(b.dataset.end)));
      l.classList.toggle("as-list", view.value === "list");
    });
    const shown = cards.filter((c) => { const on = (!group.value || inGroup(c, group.value)) && (!skills.length || skills.some((k) => has(c, k))); c.hidden = !on; return on; });
    const after = late ? shown.filter((c) => late.contains(c)).length : 0, main = shown.length - after;
    if (late) late.hidden = !after;
    $(".found").textContent = shown.length ? (late ? `Showing ${[main && `${main} ${main === 1 ? "project" : "projects"}`, after && `${after} from after hours`].filter(Boolean).join(" and ")}` : `Showing ${shown.length} of ${cards.length}`) : `No ${what} matches all of that. Try removing something.`;
    $("#skill-now").textContent = skills.length > 1 ? `${skills.length} picked` : skills[0] || "All";
    $(".picker-clear").hidden = !skills.length;
    $(".picked").replaceChildren(...skills.map((k) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = k; b.setAttribute("aria-label", `Remove ${k}`);
      b.addEventListener("click", () => { ticks.find((t) => t.value === k).checked = false; sort(); ($(".picked button") || opener).focus(); });
      li.append(b); return li;
    }));
  };
  $(".picker-clear").addEventListener("click", () => { ticks.forEach((t) => { t.checked = false; }); sort(); ticks[0].focus(); });
  sorter.addEventListener("change", sort);
  sorter.addEventListener("submit", (e) => e.preventDefault());
  sort();
}

/* ---------- Copy my email, at the top and at the bottom ---------- */
$$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const say = $('[role="status"]', b.parentElement), words = $(".reach-text", b);
  let told = "Copied.";
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { told = "Your browser blocked copying. Select the address instead."; }
  say.textContent = told;
  if (!words) return;
  /* The button answers for itself, then goes back to the address */
  if (told !== "Copied.") { location.href = `mailto:${b.dataset.copy}`; return; }
  b.style.minWidth = `${b.offsetWidth}px`; words.textContent = "Copied";
  clearTimeout(b.wait);
  b.wait = setTimeout(() => { words.textContent = b.dataset.copy; b.style.minWidth = ""; say.textContent = ""; }, 2000);
}));

/* ---------- 7. Tools I use ---------- */
const tiles = $$(".tile"), aboutTool = $(".about-tool");
function fillTool(tile) {
  $(".logo", aboutTool).replaceWith($(".logo", tile).cloneNode(true));
  $("h3", aboutTool).textContent = $(".tool-name", tile).textContent;
  $(".what", aboutTool).textContent = tile.dataset.what;
  const more = $(".more", aboutTool);
  const ready = tile.dataset.link && (drafts || !(window.SEARCH || []).some((i) => i.draft && i.link === tile.dataset.link));
  more.hidden = !ready;
  if (tile.dataset.link) { $("a", more).href = tile.dataset.link; $("a", more).textContent = tile.dataset.linkText; }
}
if (tiles.length) {
  const kit = $(".kit"), grid = $(".tiles"), all = $(".more-tools"), side = window.matchMedia("(min-width: 62.01rem)");
  const answer = document.createElement("li"), chips = $$(".kit-filters .filters input"), menuChoices = $$('input[name="group-menu"]');
  answer.className = "answer";
  let picked = $("#tool-power-bi") || tiles[0], openHere = false;
  /* On a wide screen the words sit beside the tools. On a small one they open under the row you tapped */
  function place() {
    tiles.forEach((t) => {
      t.setAttribute("aria-pressed", String(t === picked && (side.matches || openHere)));
    });
    if (side.matches) { answer.remove(); $(".kit-filters", kit).after(aboutTool); aboutTool.hidden = false; return; }
    answer.remove(); answer.append(aboutTool);
    aboutTool.hidden = !openHere;
    if (!openHere) return;
    const row = picked.parentElement.offsetTop, last = tiles.map((t) => t.parentElement).filter((li) => li.offsetParent && li.offsetTop === row).pop();
    if (last) last.after(answer);
  }
  window.showTool = (tile, tapped) => {
    openHere = !(tapped && openHere && tile === picked);
    picked = tile; fillTool(tile); place();
  };
  tiles.forEach((t) => t.addEventListener("click", () => showTool(t, !side.matches)));
  /* It starts with the twelve I use most. This button shows the rest and the filters */
  const few = (on) => { grid.classList.toggle("few", on); kit.classList.toggle("kit-open", !on || !chips[0].checked); all.setAttribute("aria-expanded", String(!on)); all.textContent = on ? all.dataset.all : "Show fewer tools"; };
  all.addEventListener("click", () => {
    const opening = grid.classList.contains("few");
    few(opening ? false : true);
    if (!opening && picked.parentElement.classList.contains("extra")) openHere = false;
    place();
    if (opening) $(".extra .tile", grid).focus({ preventScroll: true }); else $("#tools").scrollIntoView({ block: "start" });
  });
  few(true);
  function group(value) {
    [...chips, ...menuChoices].forEach((c) => { c.checked = c.value === value; });
    $("#tools-shown-now").textContent = $(".tick:has(input:checked) span", $("#tools-shown")).textContent;
    /* The Microsoft tab mixes groups, so it is put in A to Z order. The others keep the order in the page */
    const name = (t) => $(".tool-name", t).textContent;
    const order = value === "microsoft" ? [...tiles].sort((a, b) => name(a).localeCompare(name(b))) : tiles;
    grid.append(...order.map((t) => t.parentElement));
    const shown = order.filter((t) => { const on = value === "all" || t.dataset.group.split(" ").includes(value); t.parentElement.hidden = !on; return on; });
    all.hidden = value !== "all"; few(false);
    if (!shown.includes(picked)) { picked = shown[0]; fillTool(picked); openHere = false; }
    
    place();
  }
  [...chips, ...menuChoices].forEach((c) => c.addEventListener("change", () => group(c.value)));
  window.findTool = (tile) => { group("all"); few(!tile.parentElement.classList.contains("extra")); openHere = false; showTool(tile); };
  side.addEventListener("change", place);
  window.addEventListener("resize", () => { if (!side.matches && openHere) place(); });
  fillTool(picked); place();
}

/* ---------- 8. Parts of the walking stick ---------- */
$$(".dot").forEach((dot) => dot.addEventListener("click", () => {
  $$(".dot").forEach((d) => d.setAttribute("aria-pressed", String(d === dot)));
  $(".part-name").textContent = dot.dataset.name;
  $(".part-text p").textContent = dot.dataset.text;
}));

/* The 3D model is large, so it only loads when someone gets near it. Without it the drawing stays */
const model = $(".model"), here = $('script[src*="script.js"]').src;
if (model) {
  const load = (file) => new Promise((done, fail) => { const s = document.createElement("script"); s.src = new URL(file, here); s.onload = done; s.onerror = fail; document.head.append(s); });
  const close = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    close.disconnect();
    load("three.js").then(() => load("walking-stick.js")).then(() => window.showWalkingStick(model)).catch(() => {});
  }, { rootMargin: "900px 0px" });
  close.observe($(".drawing", model));
}

/* ---------- The go-kart steering ----------
   Works out each front wheel from the shape of the linkage: two arms, two rods and the plate between them */
const steer = $(".steer");
if (steer) {
  const PIVOT = 374.65, ARM = 76.2, ROD = 340.09, PLATE = 101.6, HALF = 16, FULL = 21.34, BACK = 1096, rad = Math.PI / 180;
  const turn = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const arm = (side, a) => { const [x, y] = turn(-side * ARM * Math.cos(75 * rad), ARM * Math.sin(75 * rad), a); return [side * PIVOT + x, y]; };
  const solve = (side, end) => { let a = 0; const off = (t) => { const p = arm(side, t); return Math.hypot(p[0] - end[0], p[1] - end[1]) - ROD; }; for (let i = 0; i < 12; i++) a -= off(a) / ((off(a + 1e-5) - off(a)) / 1e-5); return a; };
  const input = $("input", steer), set = (sel, o) => Object.entries(o).forEach(([k, v]) => $(sel, steer).setAttribute(k, v));
  const draw = () => {
    const a = input.value / 100 * FULL * rad, ends = [turn(-HALF, PLATE, a), turn(HALF, PLATE, a)];
    const out = solve(-1, ends[0]), inn = solve(1, ends[1]);
    /* The report’s own figures at full lock are 38.80 and 27.07 degrees, so the drawing is scaled to finish there */
    const wheels = [["out", -PIVOT, out * 27.07 / 27.89, ends[0], arm(-1, out)], ["in", PIVOT, inn * 38.8 / 38.3, ends[1], arm(1, inn)]];
    const [o, i] = [wheels[0][2], wheels[1][2]], straight = o < 0.004;
    const x = straight ? 1e6 : (PIVOT * Math.tan(i) + PIVOT * Math.tan(o)) / (Math.tan(i) - Math.tan(o)), y = straight ? 0 : (x + PIVOT) * Math.tan(o);
    wheels.forEach(([n, px, w, end, tip]) => {
      set(`.wheel-${n}`, { transform: `translate(${px} 0) rotate(${w / rad})` });
      set(`.rod-${n}`, { points: `${px},0 ${tip.join()} ${end.join()} 0,0` });
      set(`.ray-${n}`, { x1: px, y1: 0, x2: x, y2: y });
      set(`.path-${n}`, { cx: x, cy: y, r: straight ? 0 : Math.hypot(x - px, y) });
    });
    set(".ray-back", { x1: 0, y1: BACK, x2: x, y2: straight ? BACK : y }); set(".centre", { cx: x, cy: y });
    set(".hand", { transform: `rotate(${a / rad} 0 280)` });
    $(".rays", steer).style.opacity = straight ? 0 : 1;
    input.setAttribute("aria-valuetext", straight ? "Straight ahead" : `Turning right, ${input.value}% of the way. The inside wheel is turned further than the outside one.`);
  };
  input.addEventListener("input", draw); draw();
}

/* ---------- 9. Search ----------
   Before anyone types it offers ways to get around. Settings can be found by typing too */
const finder = $(".finder"), field = $("#find"), results = $(".answers ul"), count = $(".finder .count"), start = $(".start"), answers = $(".answers"), showAll = $(".show-all");
const base = root.dataset.base || "", MOST = 8;
const DO = {
  theme: () => pickTheme(root.dataset.theme === "dark" ? "light" : "dark"),
  settings: () => { finder.close(); openDialog(settings); },
  email: async (b) => {
    const words = $("b", b) || b.firstChild; let told = "Copied";
    try { await navigator.clipboard.writeText("naman.m4444@gmail.com"); } catch { told = "naman.m4444@gmail.com"; }
    words.textContent = told; setTimeout(() => { words.textContent = "Copy my email address"; }, 2000);
  }
};
const ACTIONS = [
  { title: "Dark and light mode", type: "Setting", words: "turn on dark light mode theme night day colours", run: "theme" },
  { title: "Reading settings", type: "Setting", words: "bigger larger text size font contrast spacing movement motion animation accessibility zoom", run: "settings" },
  { title: "Copy my email address", type: "Contact", words: "mail message hire hello contact", run: "email" },
  { title: "LinkedIn", type: "Contact", words: "social profile message hire contact", link: "https://www.linkedin.com/in/namanagg/" }
];
let whole = false;
function search() {
  const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
  start.hidden = words.length > 0; answers.hidden = !words.length;
  if (!words.length) { count.textContent = ""; results.replaceChildren(); return; }
  const all = [...ACTIONS, ...(window.SEARCH || []).filter((i) => drafts || !i.draft)], inTitle = (i) => Number(words.every((w) => i.title.toLowerCase().includes(w)));
  const found = all.filter((i) => words.every((w) => `${i.title} ${i.type} ${i.words}`.toLowerCase().includes(w))).sort((a, b) => inTitle(b) - inTitle(a));
  const shown = whole ? found : found.slice(0, MOST);
  results.replaceChildren(...shown.map((i) => {
    const li = document.createElement("li"), a = document.createElement(i.run ? "button" : "a"), t = document.createElement("b"), k = document.createElement("span");
    a.className = "row"; t.textContent = i.title; k.textContent = i.type;
    if (i.run) { a.type = "button"; a.addEventListener("click", () => DO[i.run](a)); } else a.href = /^(#|https)/.test(i.link) ? i.link : base + i.link;
    a.append(t, k); li.append(a); return li;
  }));
  showAll.hidden = shown.length === found.length;
  showAll.textContent = `Show all ${found.length}`;
  count.textContent = !found.length ? "Nothing found. Try a shorter word, such as data or design." : shown.length < found.length ? `Top ${shown.length} of ${found.length} results` : `${found.length} ${found.length === 1 ? "result" : "results"}`;
}
showAll.addEventListener("click", () => { whole = true; search(); $$(".row", results)[MOST]?.focus(); });
$$("[data-do]").forEach((b) => b.addEventListener("click", () => DO[b.dataset.do](b)));
function openFinder() { setMenu(false); field.value = ""; whole = false; search(); openDialog(finder); field.focus(); }
$(".find-button").addEventListener("click", openFinder);
$(".finder-close").addEventListener("click", () => finder.close());
finder.addEventListener("click", (e) => { if (e.target === finder || e.target.closest("a")) finder.close(); });
field.addEventListener("input", () => { whole = false; search(); });
finder.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && e.target === field)) return;
  const rows = $$("a, .row", $(".finder-body")).filter((r) => r.offsetParent), i = rows.indexOf(document.activeElement);
  if (e.key === "Enter") { if (rows[0] && field.value.trim()) { e.preventDefault(); rows[0].click(); } return; }
  e.preventDefault();
  if (e.key === "ArrowUp" && i <= 0) field.focus(); else rows[Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))]?.focus();
});
document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!finder.open) openFinder(); } });

const lostSearch = $(".lost-search");
if (lostSearch) lostSearch.addEventListener("click", openFinder);

/* ---------- 10. Links from search open the right thing ---------- */
function openFromLink() {
  const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  /* These parts used to be on the home page. Old links to them still work */
  const moved = { "#experience": "#my-career", "#education": "#education", "#tech-stack": "#tools", "#recommendations": "#colleagues" };
  if (!target && $(".hero") && (moved[location.hash] || /^#(role|edu|tool)-/.test(location.hash))) { location.replace(`experience.html${moved[location.hash] || location.hash}`); return; }
  if (!target) return;
  if (target.matches("details")) target.open = true;
  if (target.matches(".tile")) { findTool(target); target.scrollIntoView({ block: "center" }); }
}
window.addEventListener("hashchange", openFromLink);
openFromLink();
