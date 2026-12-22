const root = document.documentElement;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];

/* ---------- 1. Missing logos fall back to initials ---------- */
$$(".logo img, .brand img, .statement img").forEach((img) => {
  const drop = () => img.remove();
  if (img.complete && !img.naturalWidth) drop(); else img.addEventListener("error", drop);
});

/* ---------- 2. Light and dark ---------- */
const switches = $$("[data-theme-switch]");
const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");
function showTheme(theme) {
  root.dataset.theme = theme;
  switches.forEach((s) => s.setAttribute("aria-checked", String(theme === "dark")));
  requestAnimationFrame(showContrast);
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
/* On the home page the small switch appears once the big one has scrolled away */
const bigSwitch = $(".switch"), smallSwitch = $(".icon[data-theme-switch]");
if (bigSwitch) new IntersectionObserver(([e]) => { smallSwitch.hidden = e.isIntersecting; }, { rootMargin: "-72px 0px 0px 0px" }).observe(bigSwitch);

/* ---------- 3. The spec ---------- */
const note = (name) => $(`[data-spec="${name}"]`);
function showContrast() {
  if (!note("contrast")) return;
  const light = (colour) => {
    const [r, g, b] = colour.match(/[\d.]+/g).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const css = getComputedStyle(document.body), a = light(css.color), b = light(css.backgroundColor);
  const probe = getComputedStyle(root), ink = probe.getPropertyValue("--ink").trim(), page = probe.getPropertyValue("--page").trim();
  const hex = (h) => light(`${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`);
  const [x, y] = /^#\w{6}$/.test(ink + "") && /^#\w{6}$/.test(page) ? [hex(ink), hex(page)] : [a, b];
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  note("contrast").textContent = `The accessibility standard. It asks for text contrast of 4.5 to 1. Most text here has ${Math.floor(ratio)} to 1.`;
  note("mode").textContent = `${root.dataset.theme === "dark" ? "Dark" : "Light"} mode is on. Your choice is remembered.`;
}
function showScreen() {
  if (!note("screen")) return;
  const w = window.innerWidth, h = window.innerHeight, k = Math.min(9 / w, 4.6 / h), box = $(".screen");
  box.style.setProperty("--sw", `${Math.max(3, w * k)}rem`);
  box.style.setProperty("--sh", `${Math.max(2, h * k)}rem`);
  $("b", box).textContent = w;
  if (root.scrollWidth <= w) note("screen").textContent = `This is yours, drawn to scale. It's ${w} pixels wide and nothing is cut off.`;
}
showContrast(); showScreen();
window.addEventListener("resize", showScreen);

const tabTest = $(".tab-test");
if (tabTest) {
  const key = $("kbd", tabTest), steps = $$(".steps i", tabTest);
  let presses = 0;
  if (window.matchMedia("(hover: none)").matches) note("tab").textContent = "Plug in a keyboard and every control still works.";
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    key.classList.add("down");
    if (presses < steps.length) steps[presses].classList.add("on");
    presses += 1;
    if (presses < steps.length) note("tab").textContent = `Nice. ${steps.length - presses} more to go.`;
    if (presses === steps.length) { tabTest.classList.add("passed"); note("tab").textContent = "Test passed. Every control can be reached this way."; }
  });
  window.addEventListener("keyup", () => key.classList.remove("down"));
}

/* ---------- 4. The lens over the name ---------- */
$$(".name-art").forEach((art) => {
  const circles = $$("[data-lens]", art), W = Number(art.dataset.w), H = Number(art.dataset.h), SIZE = 300;
  const now = { x: 0, y: H * 0.6, r: 0 }, to = { x: 0, y: H * 0.6, r: 0 };
  let frame = 0, touched = false;
  const draw = () => circles.forEach((c) => { c.setAttribute("cx", now.x); c.setAttribute("cy", now.y); c.setAttribute("r", Math.max(0, now.r)); });
  const step = () => {
    now.x += (to.x - now.x) * 0.45; now.y += (to.y - now.y) * 0.45; now.r += (to.r - now.r) * 0.22;
    if (Math.abs(to.x - now.x) + Math.abs(to.y - now.y) + Math.abs(to.r - now.r) < 1) { Object.assign(now, to); frame = 0; } else frame = requestAnimationFrame(step);
    draw();
  };
  const run = () => { if (calm.matches) { Object.assign(now, to); draw(); } else if (!frame) frame = requestAnimationFrame(step); };
  const follow = (e) => {
    const box = art.getBoundingClientRect();
    to.x = ((e.clientX - box.left) / box.width) * W; to.y = ((e.clientY - box.top) / box.height) * H;
    if (now.r < 2) { now.x = to.x; now.y = to.y; }   /* open where the pointer is, never slide in from somewhere else */
    to.r = SIZE; touched = true; run();
  };
  const leave = () => { to.r = 0; run(); };
  art.addEventListener("pointerenter", follow);
  art.addEventListener("pointermove", follow);
  art.addEventListener("pointerdown", follow);
  ["pointerleave", "pointercancel"].forEach((n) => art.addEventListener(n, leave));
  /* One slow pass on arrival, so people know it is there */
  if (!calm.matches && art.getBoundingClientRect().width) {
    const began = performance.now() + 500, time = 2600;
    const pass = (t) => {
      if (touched) return;
      const p = Math.min(1, Math.max(0, (t - began) / time)), ease = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      now.x = to.x = W * (0.04 + 0.92 * ease); now.y = to.y = H * 0.55; now.r = to.r = SIZE * Math.min(1, p * 8, (1 - p) * 8);
      draw();
      if (p < 1) requestAnimationFrame(pass);
    };
    requestAnimationFrame(pass);
  }
});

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
  if (!m || calm.matches) return;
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

const stops = $$("nav a", $(".top")).map((a) => [a, $(a.getAttribute("href").startsWith("#") ? a.getAttribute("href") : "#none")]).filter(([, s]) => s);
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
function openPanel(panel) {
  panels.forEach((p) => {
    const on = p === panel;
    p.classList.toggle("is-open", on);
    $("h3 button", p).setAttribute("aria-expanded", String(on));
  });
}
panels.forEach((p) => {
  $("h3 button", p).addEventListener("click", () => openPanel(p));
  $(".cover", p).addEventListener("click", () => openPanel(p));
});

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
    preview.showModal();
    $$(".count-up", preview).forEach(countUp);
  }));
  $(".preview-close").addEventListener("click", () => preview.close());
  preview.addEventListener("click", (e) => { if (e.target === preview) preview.close(); });
}

/* ---------- Tools and skills on a case study ---------- */
$$(".pick").forEach((pick) => pick.addEventListener("click", () => {
  $$(".pick").forEach((p) => p.setAttribute("aria-pressed", String(p === pick)));
  $(".how strong").textContent = pick.textContent;
  $(".how span").textContent = pick.dataset.how;
  $(".how a").href = pick.dataset.link;
}));

/* ---------- The list of every case study ---------- */
const sorter = $(".sorter");
if (sorter) {
  const list = $(".cases"), cards = $$(".case", list), asked = new URLSearchParams(location.search);
  if (asked.get("skill")) sorter.skill.value = asked.get("skill");
  if (asked.get("company")) sorter.company.value = asked.get("company");
  if (!sorter.skill.value) sorter.skill.value = "";
  const sort = () => {
    const { company, skill, order } = sorter;
    const way = order.value === "old" ? 1 : -1;
    list.append(...[...cards].sort((a, b) => way * a.dataset.end.localeCompare(b.dataset.end)));
    const shown = cards.filter((c) => { const on = (!company.value || c.dataset.company === company.value) && (!skill.value || c.dataset.skills.split("|").includes(skill.value)); c.hidden = !on; return on; });
    $(".found").textContent = shown.length ? `Showing ${shown.length} of ${cards.length}` : "No case study matches both. Try changing one of them.";
  };
  sorter.addEventListener("change", sort);
  sorter.addEventListener("submit", (e) => e.preventDefault());
  sort();
}

/* ---------- 7. Tech stack ---------- */
const tiles = $$(".tile"), aboutTool = $(".about-tool");
function showTool(tile) {
  tiles.forEach((t) => t.setAttribute("aria-pressed", String(t === tile)));
  $(".logo", aboutTool).replaceWith($(".logo", tile).cloneNode(true));
  $("h3", aboutTool).textContent = $(".tool-name", tile).textContent;
  $(".what", aboutTool).textContent = tile.dataset.what;
  const more = $(".more", aboutTool);
  more.hidden = !tile.dataset.link;
  if (tile.dataset.link) { $("a", more).href = tile.dataset.link; $("a", more).textContent = tile.dataset.linkText; }
}
tiles.forEach((t) => t.addEventListener("click", () => showTool(t)));
$$(".filters input").forEach((f) => f.addEventListener("change", () => {
  const shown = tiles.filter((t) => { const on = f.value === "all" || t.dataset.group === f.value; t.parentElement.hidden = !on; return on; });
  if (shown.length && !shown.includes(tiles.find((t) => t.getAttribute("aria-pressed") === "true"))) showTool(shown[0]);
}));

/* ---------- 8. Parts of the walking stick ---------- */
$$(".dot").forEach((dot) => dot.addEventListener("click", () => {
  $$(".dot").forEach((d) => d.setAttribute("aria-pressed", String(d === dot)));
  $(".part-text h2").textContent = dot.dataset.name;
  $(".part-text p").textContent = dot.dataset.text;
}));

/* ---------- 9. Search ---------- */
const finder = $(".finder"), field = $("#find"), results = $(".finder ul"), count = $(".finder .count");
const base = root.dataset.base || "";
function search() {
  const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
  const all = window.SEARCH || [];
  const found = words.length
    ? all.filter((i) => words.every((w) => `${i.title} ${i.type} ${i.words}`.toLowerCase().includes(w)))
         .sort((a, b) => Number(b.title.toLowerCase().includes(words[0])) - Number(a.title.toLowerCase().includes(words[0])))
    : all.filter((i) => i.type === "Section" || i.type === "Case study");
  results.replaceChildren(...found.map((i) => {
    const li = document.createElement("li"), a = document.createElement("a"), t = document.createElement("strong"), k = document.createElement("span");
    a.href = base + i.link; t.textContent = i.title; k.textContent = i.type;
    a.append(t, k); li.append(a); return li;
  }));
  count.textContent = !words.length ? "Try a skill, a tool or a company." : found.length ? `${found.length} ${found.length === 1 ? "result" : "results"}` : "Nothing found. Try a shorter word, such as data or design.";
}
function openFinder() { setMenu(false); field.value = ""; search(); finder.showModal(); field.focus(); }
$(".find-button").addEventListener("click", openFinder);
$(".finder-close").addEventListener("click", () => finder.close());
finder.addEventListener("click", (e) => { if (e.target === finder) finder.close(); });
field.addEventListener("input", search);
results.addEventListener("click", (e) => { if (e.target.closest("a")) finder.close(); });
finder.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && e.target === field)) return;
  const links = $$("a", results), i = links.indexOf(document.activeElement);
  if (e.key === "Enter") { if (links[0] && field.value.trim()) links[0].click(); return; }
  e.preventDefault();
  if (e.key === "ArrowUp" && i <= 0) field.focus(); else links[Math.min(links.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))]?.focus();
});
document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!finder.open) openFinder(); } });

/* ---------- 10. Links from search open the right thing ---------- */
function openFromLink() {
  const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  if (!target) return;
  if (target.matches("details")) target.open = true;
  if (target.matches(".tile")) { const all = $('.filters input[value="all"]'); all.checked = true; all.dispatchEvent(new Event("change")); showTool(target); }
}
window.addEventListener("hashchange", openFromLink);
openFromLink();
