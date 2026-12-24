const root = document.documentElement;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];

/* ---------- 1. Missing logos fall back to initials ---------- */
const checkLogos = (from = document) => $$(".logo img, .brand img, .statement img", from).forEach((img) => {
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
  requestAnimationFrame(() => { showContrast(); showColours(); });
}
showTheme(root.dataset.theme);
switches.forEach((s) => s.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  showTheme(theme);
  try { localStorage.setItem("theme", theme); } catch { /* storage is blocked, carry on */ }
}));
deviceDark.addEventListener("change", (e) => {
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch { /* storage is blocked */ }
  if (!saved) showTheme(e.matches ? "dark" : "light");
});
/* The button on the Privacy page */
const forget = $(".forget-theme");
if (forget) forget.addEventListener("click", () => {
  try { localStorage.removeItem("theme"); } catch { /* nothing was saved */ }
  showTheme(deviceDark.matches ? "dark" : "light");
  forget.nextElementSibling.textContent = "Done. The site now follows your device.";
});
/* On the home page the small switch appears once the big one has scrolled away */
const bigSwitch = $(".switch"), smallSwitch = $(".icon[data-theme-switch]");
if (bigSwitch) new IntersectionObserver(([e]) => { smallSwitch.hidden = e.isIntersecting; }, { rootMargin: "-72px 0px 0px 0px" }).observe(bigSwitch);

/* ---------- 3. The spec ---------- */
const note = (name) => $(`[data-spec="${name}"]`);
const hexLight = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [hexLight(a), hexLight(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const setting = (name) => getComputedStyle(root).getPropertyValue(name).trim();
function showContrast() {
  if (!note("contrast")) return;
  note("contrast").textContent = `The accessibility standard. It asks for text contrast of 4.5 to 1. Most text here has ${Math.floor(contrast(setting("--ink"), setting("--page")))} to 1.`;
  note("mode").textContent = `${root.dataset.theme === "dark" ? "Dark" : "Light"} mode is on. Your choice is remembered.`;
}

/* The palette reads its colours from style.css, so it is always right */
const NAMES = {
  light: { "--page": "Paper", "--panel": "Mist", "--quiet": "Pencil", "--ink": "Ink", "--accent": "Sunlight" },
  dark: { "--page": "Graphite", "--panel": "Slate", "--quiet": "Silver", "--ink": "Chalk", "--accent": "Moonlight" }
};
function showColours() {
  $$(".swatch").forEach((s) => {
    const hex = setting(s.dataset.var).toUpperCase();
    $(".swatch-name", s).textContent = NAMES[root.dataset.theme][s.dataset.var];
    $(".hex", s).textContent = hex;
    s.style.color = contrast(hex, "#17181a") >= contrast(hex, "#ffffff") ? "#17181a" : "#ffffff";
  });
}
$$(".swatch").forEach((s) => s.addEventListener("click", async () => {
  const hex = $(".hex", s).textContent;
  try { await navigator.clipboard.writeText(hex); $("#palette-note").textContent = `Copied ${hex}.`; }
  catch { $("#palette-note").textContent = `The code is ${hex}.`; }
}));
function showScreen() {
  if (!note("screen")) return;
  const w = window.innerWidth, h = window.innerHeight, k = Math.min(9 / w, 4.6 / h), box = $(".screen");
  box.style.setProperty("--sw", `${Math.max(3, w * k)}rem`);
  box.style.setProperty("--sh", `${Math.max(2, h * k)}rem`);
  $("b", box).textContent = w;
  if (root.scrollWidth <= w) note("screen").textContent = `This is yours, drawn to scale. It’s ${w} pixels wide and nothing is cut off.`;
}
showContrast(); showColours(); showScreen();
window.addEventListener("resize", showScreen);

/* The Tab test. It only starts when someone asks for it, and the three presses stay inside the box.
   A fourth press moves on as normal, so nobody gets stuck. */
const tabTest = $(".tab-test");
if (tabTest) {
  const key = $(".key", tabTest), stopsIn = $$(".stops button", tabTest), say = (t) => { note("tab").textContent = t; };
  const arm = () => { tabTest.classList.remove("passed"); stopsIn.forEach((b) => { b.tabIndex = 0; b.classList.remove("on"); }); say("Now press Tab three times."); };
  const rest = () => { stopsIn.forEach((b) => { b.tabIndex = -1; }); };
  if (window.matchMedia("(hover: none)").matches) say("Plug in a keyboard and every control still works.");
  key.addEventListener("focus", arm);
  tabTest.addEventListener("click", () => { arm(); key.focus(); });
  stopsIn.forEach((b, i) => b.addEventListener("focus", () => {
    stopsIn.forEach((x, n) => x.classList.toggle("on", n <= i));
    const left = stopsIn.length - 1 - i;
    if (left) say(`${left} more to go.`); else { tabTest.classList.add("passed"); say("Test passed. The whole site works like this."); }
  }));
  tabTest.addEventListener("focusout", (e) => { if (!tabTest.contains(e.relatedTarget)) rest(); });
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    if (tabTest.contains(document.activeElement)) key.classList.add("down");
    else if (!e.shiftKey && tabTest.matches(":hover") && !tabTest.classList.contains("passed")) { e.preventDefault(); arm(); key.classList.add("down"); stopsIn[0].focus(); }
  });
  window.addEventListener("keyup", () => key.classList.remove("down"));
}

/* ---------- About me: words darken as you scroll ---------- */
const statement = $(".statement");
if (statement && !calm.matches) {
  const words = [];
  [...statement.childNodes].forEach((node) => {
    if (node.nodeType !== 3) { words.push(node); return; }
    const parts = node.textContent.split(/(\s+)/).map((t) => {
      if (!t.trim()) return document.createTextNode(t);
      const w = document.createElement("span"); w.className = "w"; w.textContent = t; words.push(w); return w;
    });
    node.replaceWith(...parts);
  });
  const light = () => {
    const line = window.innerHeight * 0.72, box = statement.getBoundingClientRect();
    const reach = Math.max(0, Math.min(1, (line - box.top) / Math.max(1, box.height))) * words.length;
    words.forEach((w, i) => { if (w.classList.contains("w")) w.classList.toggle("lit", i < reach); });
  };
  window.addEventListener("scroll", light, { passive: true });
  window.addEventListener("resize", light);
  light();
}

/* ---------- Numbers count up when you reach them ---------- */
function countUp(el) {
  const end = el.textContent, m = end.match(/[\d.]+/);
  /* Small whole numbers just appear. Counting to 1 would show 0.1, 0.2 and so on */
  if (!m || calm.matches || (parseFloat(m[0]) < 10 && !m[0].includes("."))) return;
  const goal = parseFloat(m[0]), places = goal < 10 ? 1 : 0, began = performance.now();
  el.style.minWidth = `${el.offsetWidth}px`;
  const step = (t) => {
    const p = Math.min(1, (t - began) / 1500), v = goal * (1 - (1 - p) ** 4);
    el.textContent = p < 1 ? end.replace(m[0], v.toFixed(places)) : end;
    if (p < 1) requestAnimationFrame(step); else el.style.minWidth = "";
  };
  requestAnimationFrame(step);
}
const counting = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { counting.unobserve(e.target); countUp(e.target); } }), { threshold: 0.6 });
$$(".count-up").forEach((el) => counting.observe(el));

/* ---------- 5. Menu, and the line under the section you are in ---------- */
const menuButton = $(".menu-button"), menu = $("#menu");
function setMenu(open) { menu.classList.toggle("open", open); menuButton.setAttribute("aria-expanded", String(open)); }
menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuButton.focus(); } });

/* Case studies and Projects open their own pages, and still light up as you scroll past them here */
const stops = $$("nav a", $(".top")).map((a) => [a, $(a.dataset.section ? `#${a.dataset.section}` : a.getAttribute("href").startsWith("#") ? a.getAttribute("href") : "#none")]).filter(([, s]) => s);
if (stops.length) {
  let waiting = false;
  const mark = () => {
    waiting = false;
    const line = window.innerHeight * 0.35;
    let now = null;
    stops.forEach(([a, s]) => { if (s.getBoundingClientRect().top <= line) now = a; });
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) now = stops[stops.length - 1][0];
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

/* ---------- The timeline keeps itself up to date ----------
   It always ends with the current year, and any role marked data-now stretches to today */
const today = new Date(), year = today.getFullYear(), FIRST = 2015;
const soFar = (today - new Date(year, 0, 1)) / (new Date(year + 1, 0, 1) - new Date(year, 0, 1));
$$(".this-year").forEach((s) => { s.textContent = year; });
if ($(".axis")) {
  root.style.setProperty("--years", year - FIRST + 1);
  $$(".axis ol").forEach((ol) => ol.replaceChildren(...Array.from({ length: year - FIRST + 1 }, (_, i) => { const li = document.createElement("li"); li.textContent = FIRST + i; return li; })));
  $$(".lane [data-now]").forEach((bar) => bar.style.setProperty("--to", (year - FIRST + soFar).toFixed(3)));
}

/* ---------- Experience and education slide open and closed ---------- */
$$(".role").forEach((role) => {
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

/* ---------- Case study preview ---------- */
const preview = $(".preview");
if (preview) {
  $$("[data-preview]").forEach((link) => link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    $(".preview-body", preview).replaceChildren($(`#preview-${link.dataset.preview}`).content.cloneNode(true));
    checkLogos(preview);
    openDialog(preview);
    $$(".count-up", preview).forEach(countUp);
  }));
  $(".preview-close").addEventListener("click", () => preview.close());
  preview.addEventListener("click", (e) => { if (e.target === preview) preview.close(); });
}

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

/* ---------- Tools and skills on a case study ---------- */
$$(".pick").forEach((pick) => pick.addEventListener("click", () => {
  $$(".pick").forEach((p) => p.setAttribute("aria-pressed", String(p === pick)));
  $(".how strong").textContent = pick.textContent;
  $(".how span").textContent = pick.dataset.how;
  $(".how a").href = pick.dataset.link;
}));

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

/* ---------- The list of every case study ---------- */
const sorter = $(".sorter");
if (sorter) {
  const list = $(".entries"), cards = $$(".entry", list).filter((c) => !hiddenOnline(c)), what = sorter.dataset.what, asked = new URLSearchParams(location.search);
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
    list.append(...[...cards].sort((a, b) => way * a.dataset.end.localeCompare(b.dataset.end)));
    list.classList.toggle("as-list", view.value === "list");
    const shown = cards.filter((c) => { const on = (!group.value || inGroup(c, group.value)) && (!skills.length || skills.some((k) => has(c, k))); c.hidden = !on; return on; });
    $(".found").textContent = shown.length ? `Showing ${shown.length} of ${cards.length}` : `No ${what} matches all of that. Try removing something.`;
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
  /* The button at the top answers for itself, then goes back to the address */
  if (told !== "Copied.") { location.href = `mailto:${b.dataset.copy}`; return; }
  b.style.minWidth = `${b.offsetWidth}px`; words.textContent = "Copied";
  clearTimeout(b.wait);
  b.wait = setTimeout(() => { words.textContent = b.dataset.copy; b.style.minWidth = ""; say.textContent = ""; }, 2000);
}));

/* ---------- 7. Tech stack ---------- */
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
  const kit = $(".kit"), grid = $(".tiles"), all = $(".more-tools"), side = window.matchMedia("(min-width: 52rem)");
  const answer = document.createElement("li"), chips = $$("#tech-stack .filters input"), menuChoices = $$('input[name="group-menu"]');
  answer.className = "answer";
  let picked = tiles[0], openHere = false;
  /* On a wide screen the words sit beside the tools. On a small one they open under the row you tapped */
  function place() {
    tiles.forEach((t) => {
      t.setAttribute("aria-pressed", String(t === picked && (side.matches || openHere)));
    });
    if (side.matches) { answer.remove(); kit.prepend(aboutTool); aboutTool.hidden = false; return; }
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
  /* Phones start with the main tools. This button shows the rest */
  const few = (on) => { grid.classList.toggle("few", on); all.setAttribute("aria-expanded", String(!on)); all.textContent = on ? all.dataset.all : "Show fewer tools"; };
  all.addEventListener("click", () => {
    const opening = grid.classList.contains("few");
    few(opening ? false : true);
    if (!opening && picked.parentElement.classList.contains("extra")) openHere = false;
    place();
    if (opening) $(".extra .tile", grid).focus({ preventScroll: true }); else grid.scrollIntoView({ block: "start" });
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
    all.hidden = value !== "all"; few(value === "all");
    if (!shown.includes(picked)) { picked = shown[0]; fillTool(picked); openHere = false; }
    if (value === "all" && picked.parentElement.classList.contains("extra")) openHere = false;
    place();
  }
  [...chips, ...menuChoices].forEach((c) => c.addEventListener("change", () => group(c.value)));
  window.findTool = (tile) => { group("all"); if (tile.parentElement.classList.contains("extra")) few(false); openHere = false; showTool(tile); };
  side.addEventListener("change", place);
  window.addEventListener("resize", () => { if (!side.matches && openHere) place(); });
  place();
}

/* ---------- 8. Parts of the walking stick ---------- */
$$(".dot").forEach((dot) => dot.addEventListener("click", () => {
  $$(".dot").forEach((d) => d.setAttribute("aria-pressed", String(d === dot)));
  $(".part-name").textContent = dot.dataset.name;
  $(".part-text p").textContent = dot.dataset.text;
}));

/* The 3D model is large, so it only loads when someone gets near it. Without it the drawing stays */
const model = $(".model"), here = $('script[src$="script.js"]').src;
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

/* ---------- 9. Search ---------- */
const finder = $(".finder"), field = $("#find"), results = $(".finder ul"), count = $(".finder .count");
const base = root.dataset.base || "";
const START = ["All case studies", "All projects", "Experience", "Contact"], MOST = 6;
const showAll = $(".show-all"), kinds = $$('input[name="find-type"]');
let whole = false;
function search() {
  const words = field.value.toLowerCase().split(/\s+/).filter(Boolean), kind = kinds.find((k) => k.checked).value;
  const all = (window.SEARCH || []).filter((i) => drafts || !i.draft).filter((i) => !kind || i.type === kind || (kind === "Experience" && i.type === "Education"));
  const found = words.length
    ? all.filter((i) => words.every((w) => `${i.title} ${i.type} ${i.words}`.toLowerCase().includes(w)))
         .sort((a, b) => Number(b.title.toLowerCase().includes(words[0])) - Number(a.title.toLowerCase().includes(words[0])))
    : kind ? all : all.filter((i) => START.includes(i.title));
  const shown = whole ? found : found.slice(0, MOST);
  results.replaceChildren(...shown.map((i) => {
    const li = document.createElement("li"), a = document.createElement("a"), t = document.createElement("strong"), k = document.createElement("span");
    a.href = base + i.link; t.textContent = i.title; k.textContent = i.type === "Section" ? "" : i.type;
    a.append(t, k); li.append(a); return li;
  }));
  showAll.hidden = shown.length === found.length;
  showAll.textContent = `Show all ${found.length}`;
  count.textContent = !words.length && !kind ? "Try a skill, a tool or a company." : !found.length ? "Nothing found. Try a shorter word, such as data or design." : shown.length < found.length ? `Top ${shown.length} of ${found.length}` : `${found.length} ${found.length === 1 ? "result" : "results"}`;
}
showAll.addEventListener("click", () => { whole = true; search(); $$("a", results)[MOST]?.focus(); });
kinds.forEach((k) => k.addEventListener("change", () => { whole = false; search(); }));
function openFinder() { setMenu(false); field.value = ""; whole = false; kinds[0].checked = true; search(); openDialog(finder); field.focus(); }
$(".find-button").addEventListener("click", openFinder);
$(".finder-close").addEventListener("click", () => finder.close());
finder.addEventListener("click", (e) => { if (e.target === finder) finder.close(); });
field.addEventListener("input", () => { whole = false; search(); });
results.addEventListener("click", (e) => { if (e.target.closest("a")) finder.close(); });
finder.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && e.target === field)) return;
  if (e.target.type === "radio") return;
  const links = $$("a", results), i = links.indexOf(document.activeElement);
  if (e.key === "Enter") { if (links[0] && field.value.trim()) links[0].click(); return; }
  e.preventDefault();
  if (e.key === "ArrowUp" && i <= 0) field.focus(); else links[Math.min(links.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))]?.focus();
});
document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!finder.open) openFinder(); } });

const lostSearch = $(".lost-search");
if (lostSearch) lostSearch.addEventListener("click", openFinder);

/* ---------- 10. Links from search open the right thing ---------- */
function openFromLink() {
  const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  if (!target) return;
  if (target.matches("details")) target.open = true;
  if (target.matches(".tile")) { findTool(target); target.scrollIntoView({ block: "center" }); }
}
window.addEventListener("hashchange", openFromLink);
openFromLink();
