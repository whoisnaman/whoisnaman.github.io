/* The 3D walking stick. script.js loads this only when someone gets near it.
   The shapes are worked out from the isometric drawing, so they show how it looks and are not for making one.
   One unit here is 100 pixels on the drawing. The top of the plate is height 0. */
(function () {
  const T = window.THREE;

  /* ---------- FINISHES. Change a colour here to change it on the model ----------
     shine: 0 is mirror smooth, 1 is completely dull. metal: 1 for metal, 0 for anything else */
  const FINISH = {
    column: { colour: "#ece5d2", shine: 0.42, metal: 0 },   /* CPVC pipe */
    collar: { colour: "#e4dcc5", shine: 0.5, metal: 0 },    /* CPVC union */
    plate: { colour: "#ffffff", shine: 0.6, metal: 0, wood: ["#d9b27c", "#a87843"] },
    bolts: { colour: "#d3d6da", shine: 0.3, metal: 1 },
    springs: { colour: "#b9bdc3", shine: 0.25, metal: 1 },
    pads: { colour: "#26272a", shine: 0.8, metal: 0 },      /* rubber */
    ground: { colour: "#b5b4ae", shine: 0.95, metal: 0 },
  };

  /* ---------- Feet. The two with springs sit opposite each other ---------- */
  const F = 2.44;
  const FEET = [
    { x: F, z: F, sprung: true, way: -1 },
    { x: -F, z: -F, sprung: true, way: 1 },
    { x: -F, z: F },
    { x: F, z: -F },
  ];
  const TRAVEL = 0.43;       /* how far a sprung foot hangs below the others on the drawing */
  const THICK = 0.52;        /* plate */
  const PAD = 0.5, GROUND = -2.56, SPRING = 0.47, WIRE = 0.065, TURNS = 7;

  const v2 = (list) => list.map(([x, y]) => new T.Vector2(x, y));
  const lathe = (list, n = 72) => new T.LatheGeometry(v2(list), n);

  function plateShape() {
    /* A disc with four rounded bites, one between each pair of feet */
    const R = 4.25, bite = 1.41, off = 4.23, soft = 0.84, s = new T.Shape();
    const d0 = R - soft, d1 = bite + soft;
    const y = (d0 * d0 - d1 * d1 + off * off) / (2 * off), x = Math.sqrt(d0 * d0 - y * y);
    const rim = Math.atan2(y, x), inward = Math.atan2(off - y, -x);
    for (let q = 0; q < 4; q++) {
      const t = q * Math.PI / 2, turn = (a, b) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)];
      const [cx, cy] = turn(x, y);
      s.absarc(cx, cy, soft, t + rim, t + inward, false);
      const [bx, by] = turn(0, off);
      s.absarc(bx, by, bite, t + inward - Math.PI, t - inward, true);
      const [ex, ey] = turn(-x, y);
      s.absarc(ex, ey, soft, t + Math.PI - inward, t + Math.PI - rim, false);
    }
    s.closePath();
    return s;
  }

  function hexNut(flat, high) {
    /* A real nut is a hexagon with its corners turned off, which leaves curved edges on each side */
    const n = 96, at = [], ring = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
    const row = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, k = ((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
      const r = flat / Math.cos(k), cut = Math.max(0, r - flat * 0.97) * 0.6;
      row.push([ring(0, high, a), ring(flat * 0.97, high, a), ring(r, high - cut, a), ring(r, cut, a), ring(flat * 0.97, 0, a), ring(0, 0, a)]);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) {
      const [a, b, c, d] = [row[i][j], row[i + 1][j], row[i][j + 1], row[i + 1][j + 1]];
      at.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(at, 3));
    g.computeVertexNormals();
    return g;
  }

  function bolt(low, high, thread) {
    const p = [[0, low], [0.34, low]], pitch = 0.085;
    for (let y = high - thread; y < high - 0.09; y += pitch) p.push([0.34, y], [0.3, y + pitch / 2]);
    p.push([0.33, high - 0.07], [0.27, high], [0, high]);
    return lathe(p, 40);
  }

  class Coil extends T.Curve {
    constructor(low, high) { super(); this.low = low; this.high = high; }
    getPoint(t, out = new T.Vector3()) {
      /* The first and last turns lie flat, like a ground spring */
      const turn = t * TURNS, end = 0.9, slim = WIRE * 2, h = this.high - this.low - slim * 2;
      const y = turn < end ? turn / end * slim : turn > TURNS - end ? slim + h + (turn - TURNS + end) / end * slim : slim + (turn - end) / (TURNS - 2 * end) * h;
      return out.set(Math.cos(turn * 2 * Math.PI) * SPRING, this.low + y, Math.sin(turn * 2 * Math.PI) * SPRING);
    }
  }

  function woodGrain([light, dark]) {
    const n = 512, c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = n;
    const img = x.createImageData(n, n), a = new T.Color(light).convertLinearToSRGB(), b = new T.Color(dark).convertLinearToSRGB();
    const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (u, v) => { const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, p = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g); return (hash(i, j) * (1 - p) + hash(i + 1, j) * p) * (1 - q) + (hash(i, j + 1) * (1 - p) + hash(i + 1, j + 1) * p) * q; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i / n, v = j / n, bend = noise(u * 2.2, v * 3) * 1.5 + noise(u * 5, v * 8) * 0.25;
      const ring = (v * 9 + bend) % 1, line = ring ** 3, fine = noise(u * 9, v * 210);
      const k = Math.min(1, line * 0.6 + fine * 0.32), o = (j * n + i) * 4;
      img.data[o] = 255 * (a.r + (b.r - a.r) * k); img.data[o + 1] = 255 * (a.g + (b.g - a.g) * k); img.data[o + 2] = 255 * (a.b + (b.b - a.b) * k); img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.115, 0.115); t.offset.set(0.5, 0.5); t.anisotropy = 8;
    return t;
  }

  window.showWalkingStick = function (model) {
    const box = model.querySelector(".drawing"), tools = model.querySelector(".model-tools"), dots = [...box.querySelectorAll(".dot")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });   /* throws if the browser cannot do 3D */
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 100);
    const soft = new T.PMREMGenerator(renderer);
    scene.environment = soft.fromScene(new T.RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.75;
    const sun = new T.DirectionalLight("#ffffff", 2.1);
    sun.position.set(-5, 11, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
    sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    scene.add(sun);

    /* ---------- Build it ---------- */
    const parts = {}, finish = (name) => { const f = FINISH[name]; return new T.MeshStandardMaterial({ color: f.colour, roughness: f.shine, metalness: f.metal, map: f.wood ? woodGrain(f.wood) : null }); };
    const add = (part, shape, look, to = scene) => {
      const mesh = new T.Mesh(shape, look);
      mesh.castShadow = mesh.receiveShadow = true;
      (parts[part] = parts[part] || []).push(mesh); to.add(mesh);
      return mesh;
    };
    const pipe = finish("column"), union = finish("collar"), wood = finish("plate"), rubber = [finish("pads"), finish("pads")], steel = finish("bolts"), nutSteel = finish("bolts"), wire = finish("springs");

    add("Central column", lathe([[0.7, 0.05], [0.7, 3.24], [0.72, 3.26], [0.78, 3.26], [0.8, 3.24], [0.8, 0.05]]), pipe);
    add("Knurled collar", lathe([[1.46, 0], [1.51, 0.05], [1.51, 1.12], [1.38, 1.25], [0.9, 1.25], [0.85, 1.2], [0.85, 0.9]]), union);
    const rib = new T.BoxGeometry(0.1, 0.9, 0.16);
    for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2, m = add("Knurled collar", rib, union); m.position.set(Math.sin(a) * 1.5, 0.52, Math.cos(a) * 1.5); m.rotation.y = a; }

    const flat = new T.ExtrudeGeometry(plateShape(), { depth: THICK - 0.24, bevelThickness: 0.12, bevelSize: 0.12, bevelOffset: -0.12, bevelSegments: 4, curveSegments: 28 });
    flat.rotateX(-Math.PI / 2); flat.translate(0, -THICK + 0.12, 0);
    const spot = flat.attributes.position, uv = flat.attributes.uv;
    for (let i = 0; i < spot.count; i++) uv.setXY(i, spot.getX(i), spot.getZ(i) + spot.getY(i) * 0.8);   /* the grain runs over the edge without a seam */
    add("Support plate", flat, wood);

    const washer = lathe([[0.36, 0], [0.75, 0], [0.75, 0.07], [0.72, 0.09], [0.36, 0.09]], 48), nut = hexNut(0.6, 0.53);
    const pad = lathe([[0, 0], [1.37, 0], [1.41, 0.04], [1.41, 0.35], [1.26, PAD], [0, PAD]]), foot = lathe([[0.49, 0], [0.47, 0.06], [0.38, 0.12], [0.34, 0.22]], 40);
    const paver = (() => {
      const s = new T.Shape(), w = 2.14, r = 0.16;
      s.moveTo(-w + r, -w); s.absarc(w - r, -w + r, r, -Math.PI / 2, 0); s.absarc(w - r, w - r, r, 0, Math.PI / 2); s.absarc(-w + r, w - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, -w + r, r, Math.PI, Math.PI * 1.5);
      const g = new T.ExtrudeGeometry(s, { depth: 0.5, bevelThickness: 0.05, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 2 });
      g.rotateX(-Math.PI / 2); g.translate(0, -0.55, 0);
      return g;
    })();
    const stone = finish("ground"), ground = new T.Group(), moving = [];
    scene.add(ground);
    FEET.forEach((f, i) => {
      const leg = new T.Group(), kind = f.sprung ? "Sprung base pad" : "Rigid base pad";
      leg.position.set(f.x, 0, f.z); scene.add(leg);
      const w = add("Hex nut", washer, nutSteel); w.position.set(f.x, 0, f.z);
      const n = add("Hex nut", nut, nutSteel, leg); n.rotation.y = 0.12 + i * 0.35;
      const shaft = add(kind, bolt(GROUND + PAD - 0.02 - (f.sprung ? TRAVEL : 0), 0.9, 0.75), steel, leg);
      n.position.y = 0.09;
      const p = add(kind, pad, rubber[f.sprung ? 0 : 1], leg);
      p.position.y = GROUND - (f.sprung ? TRAVEL : 0);
      if (!f.sprung) { const c = add(kind, foot, steel, leg); c.position.y = GROUND + PAD; }
      const g = new T.Mesh(paver, stone); g.receiveShadow = true; g.castShadow = true;
      g.position.set(Math.sign(f.x) * 2.2, GROUND, Math.sign(f.z) * 2.2); ground.add(g);
      if (f.sprung) { const coil = add("Compression spring", new T.BufferGeometry(), wire); coil.position.set(f.x, 0, f.z); moving.push({ f, leg, g, coil }); }
      shaft.name = "bolt";
    });

    /* tilt runs from -1 to 1. One sprung foot goes down as the other goes up */
    let level = 0;
    function setGround(t) {
      level = t;
      moving.forEach(({ f, leg, g, coil }) => {
        const drop = t * f.way * TRAVEL;                      /* how far this paving stone has moved */
        g.position.y = GROUND + drop;
        leg.position.y = TRAVEL + drop;                       /* the foot, its bolt and its nut ride with it */
        coil.geometry.dispose();
        coil.geometry = new T.TubeGeometry(new Coil(GROUND + PAD + drop, -THICK), TURNS * 26, WIRE, 10);
      });
    }
    setGround(0);

    /* ---------- Where the numbers sit. Each picks the side facing you ---------- */
    const near = (sprung) => FEET.filter((f) => Boolean(f.sprung) === sprung).sort((a, b) => facing(b) - facing(a))[0];
    const facing = (f) => f.x * Math.sin(turn) + f.z * Math.cos(turn);
    const legHeight = (f) => (moving.find((m) => m.f === f) || { leg: { position: { y: 0 } } }).leg.position.y;
    const side = (r, y) => new T.Vector3(Math.sin(turn) * r, y, Math.cos(turn) * r);
    const spots = {
      "Central column": () => side(0.8, 2.35),
      "Knurled collar": () => side(1.52, 0.6),
      "Support plate": () => tilt < UNDER ? new T.Vector3(0, -THICK, 0) : side(2.95, -0.2),
      "Hex nut": () => { const f = [...FEET].sort((a, b) => (b.x * Math.cos(turn) - b.z * Math.sin(turn)) - (a.x * Math.cos(turn) - a.z * Math.sin(turn)))[0]; return new T.Vector3(f.x, 0.4 + legHeight(f), f.z); },
      "Compression spring": () => { const f = near(true); return new T.Vector3(f.x + Math.sin(turn) * 0.5, -1.2, f.z + Math.cos(turn) * 0.5); },
      "Rigid base pad": () => { const f = near(false); return new T.Vector3(f.x + Math.sin(turn) * 1.3, GROUND + 0.3, f.z + Math.cos(turn) * 1.3); },
      "Sprung base pad": () => { const f = near(true); return new T.Vector3(f.x + Math.sin(turn) * 1.3, GROUND - TRAVEL + 0.3 + legHeight(f), f.z + Math.cos(turn) * 1.3); },
    };

    /* ---------- Draw. Only when something changes, so it never drains a battery ---------- */
    const START = { turn: 0.32, tilt: 0.42, zoom: 1 };
    let { turn, tilt, zoom } = START, goal = null, spin = [0, 0], waiting = false, last = 0, lens = 26, glow = 0;
    const UNDER = -0.12, hiddenBelow = ["Central column", "Knurled collar", "Hex nut"];
    const middle = new T.Vector3(0, -0.62, 0), LOW = -1.35, HIGH = 1.5;
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

    function draw(now) {
      waiting = false;
      const dt = Math.min(50, now - last || 16); last = now;
      if (goal) {
        const k = calm.matches ? 1 : 1 - Math.exp(-dt / 130);
        turn += (goal.turn - turn) * k; tilt += (goal.tilt - tilt) * k; zoom += (goal.zoom - zoom) * k;
        if ("level" in goal) setGround(level + (goal.level - level) * k);
        if (Math.abs(goal.turn - turn) + Math.abs(goal.tilt - tilt) + Math.abs(goal.zoom - zoom) + Math.abs((goal.level ?? level) - level) < 0.002) goal = null;
      } else if (!held.size && Math.hypot(...spin) > 0.0004) {
        turn += spin[0]; tilt = clamp(tilt + spin[1], LOW, HIGH); spin = spin.map((s) => s * Math.exp(-dt / 220));
      } else spin = [0, 0];
      const w = box.clientWidth, h = box.clientHeight, far = 5.55 / Math.tan(lens * Math.PI / 360) * Math.max(1, 1.12 * h / w) / zoom;
      camera.fov = lens; camera.aspect = w / h; camera.far = far + 40; camera.updateProjectionMatrix();
      camera.position.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)).multiplyScalar(far).add(middle);
      camera.lookAt(middle); camera.updateMatrixWorld();
      ground.visible = tilt > -0.03;                          /* so you can look at it from below */
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(), chosen = box.querySelector('.dot[aria-pressed="true"]')?.dataset.name;
      [["Central column", pipe], ["Knurled collar", union], ["Support plate", wood], ["Hex nut", nutSteel], ["Compression spring", wire], ["Sprung base pad", rubber[0]], ["Rigid base pad", rubber[1]]].forEach(([n, m]) => { m.emissive.set(n === chosen ? accent : "#000000"); m.emissiveIntensity = glow * 0.6; });
      glow = Math.max(0, glow - dt / 1400);
      renderer.render(scene, camera);
      dots.forEach((d) => {
        const p = spots[d.dataset.name]().project(camera), n = d.dataset.name;
        d.style.visibility = tilt < UNDER ? (hiddenBelow.includes(n) ? "hidden" : "") : tilt > 1.15 && n === "Compression spring" ? "hidden" : "";
        d.style.setProperty("--x", `${clamp((p.x + 1) * 50, 4, 96)}%`); d.style.setProperty("--y", `${clamp((1 - p.y) * 50, 4, 96)}%`);
      });
      if (goal || glow || (!held.size && (spin[0] || spin[1]))) ask();
    }
    function ask() { if (!waiting) { waiting = true; requestAnimationFrame(draw); } }
    const go = (to) => { spin = [0, 0]; goal = { turn, tilt, zoom, ...goal, ...to }; goal.tilt = clamp(goal.tilt, LOW, HIGH); goal.zoom = clamp(goal.zoom, 0.7, 3); last = performance.now(); ask(); };

    /* ---------- Mouse and touch ---------- */
    const held = new Map();
    let gap = 0, awake = false;
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      held.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId);
      goal = null; spin = [0, 0]; gap = 0; awake = true; box.classList.add("is-held");
    });
    canvas.addEventListener("pointermove", (e) => {
      const from = held.get(e.pointerId);
      if (!from) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      held.set(e.pointerId, [e.clientX, e.clientY]);
      if (held.size === 1) { spin = calm.matches ? [0, 0] : [-dx * 0.009, dy * 0.009]; turn -= dx * 0.009; tilt = clamp(tilt + dy * 0.009, LOW, HIGH); }
      else { const [a, b] = [...held.values()], now = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * now / gap, 0.7, 3); gap = now; }
      ask();
    });
    const drop = (e) => { if (!held.delete(e.pointerId)) return; gap = 0; if (!held.size) box.classList.remove("is-held"); last = performance.now(); ask(); };
    ["pointerup", "pointercancel"].forEach((n) => canvas.addEventListener(n, drop));
    /* Scrolling the page must not get stuck on the model, so the wheel zooms only after you click it */
    canvas.addEventListener("pointerleave", () => { if (!held.size) awake = false; });
    canvas.addEventListener("wheel", (e) => {
      if (!awake && !e.ctrlKey) return;
      e.preventDefault(); goal = null; zoom = clamp(zoom * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), 0.7, 3); ask();
    }, { passive: false });

    /* ---------- Buttons and the slider ---------- */
    const at = () => goal || { turn, tilt, zoom };
    const moves = { left: () => ({ turn: at().turn - 0.5 }), right: () => ({ turn: at().turn + 0.5 }), up: () => ({ tilt: at().tilt + 0.35 }), down: () => ({ tilt: at().tilt - 0.35 }), closer: () => ({ zoom: at().zoom * 1.3 }), further: () => ({ zoom: at().zoom / 1.3 }), reset: () => { slider.value = 0; say(); return { ...START, turn: START.turn + Math.round((turn - START.turn) / (2 * Math.PI)) * 2 * Math.PI, level: 0 }; } };
    tools.querySelectorAll("[data-move]").forEach((b) => b.addEventListener("click", () => go(moves[b.dataset.move]())));
    const slider = tools.querySelector("input");
    const say = () => { const n = Number(slider.value); slider.setAttribute("aria-valuetext", n ? `One sprung foot ${Math.abs(n)}% ${n < 0 ? "raised, the other lowered" : "lowered, the other raised"}` : "Flat ground"); };
    slider.addEventListener("input", () => { if (goal) delete goal.level; setGround(slider.value / 100); say(); ask(); });
    say();
    dots.forEach((d) => d.addEventListener("click", () => { glow = 1; last = performance.now(); ask(); }));

    /* ---------- Put it on the page ---------- */
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "3D model of the walking stick base. A pipe stands in a ribbed collar on a wooden plate. Four feet hang from the plate, and the two with springs are opposite each other.");
    box.prepend(canvas); model.classList.add("is-3d"); tools.hidden = false;
    new ResizeObserver(() => { renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(box.clientWidth, box.clientHeight, false); draw(performance.now()); }).observe(box);
    new MutationObserver(ask).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); model.classList.remove("is-3d"); tools.hidden = true; });
    /* It turns once as it comes into view, so people can tell it moves */
    if (!calm.matches) {
      turn = START.turn - 1.1; ask();
      const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); if (!held.size && turn === START.turn - 1.1) go(START); } }, { threshold: 0.5 });
      seen.observe(box);
    }
    model.stick = { go, setGround, view: (t, e, z = 1, l = 26) => { goal = null; lens = l; turn = t; tilt = e; zoom = z; draw(performance.now()); } };
  };
})();
