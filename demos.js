const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n);
// Runs fn(dt) each frame, only while el is on screen
function loop(el, fn) {
  let on = false, last = 0;
  const tick = t => { if (!on) return; fn(Math.min(.25, (t - last) / 1000)); last = t; requestAnimationFrame(tick); };
  const io = new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } on = v; });
  io.observe(el);
}

// ---------- Speed trap ----------
{
  let key = 'clean', deck = [], cur, done, you, bot, n;
  const names = { clean: 'Clean runs', stops: 'With random stops' };
  $('set').innerHTML = Object.keys(names).map(k => `<button data-k="${k}">${names[k]}</button>`).join('');
  const word = b => b ? 'a bump' : 'no bump';
  function score() { $('you').textContent = `${you} / ${n}`; $('bot').textContent = `${bot} / ${n}`; }
  function next() {
    if (!deck.length) { deck = LAPS[key].filter(l => l[4]); for (let i = deck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    cur = deck.pop(); done = false;
    $('spd').textContent = cur[0].toFixed(2) + ' cm/s'; $('say').textContent = 'Was there a bump on the track?';
    $('yes').disabled = $('no').disabled = false; $('next').disabled = true; draw();
  }
  function guess(g) {
    if (done) return; done = true; n++; const a = cur[2], ok = g === a, tok = cur[3] === a; you += ok; bot += tok;
    $('say').textContent = `${ok ? 'Right' : 'Not this time'}, there was ${word(a)}. The decision tree said ${word(cur[3])}, which was ${tok ? 'right' : 'wrong'}.`;
    $('yes').disabled = $('no').disabled = true; $('next').disabled = false; $('next').focus({ preventScroll: true }); score(); draw();
  }
  function pick(k) {
    key = k; deck = []; you = bot = n = 0; score();
    for (const b of $('set').children) b.setAttribute('aria-pressed', b.dataset.k === k);
    $('cap').textContent = k === 'clean' ? 'clean runs' : 'with random stops'; next();
  }
  function draw() {
    const s = $('chart'), w = s.clientWidth, h = 290, L = 46, R = 12, T = 34, B = 40, d = LAPS[key]; if (!w || !cur) return;
    const v = d.map(l => l[0]), lo = Math.floor(Math.min(...v) * 2 - .2) / 2, hi = Math.ceil(Math.max(...v) * 2 + .2) / 2;
    const x = i => L + (i - 1) / 39 * (w - L - R), y = a => T + (hi - a) / (hi - lo) * (h - T - B);
    const step = hi - lo > 5 ? 5 : .5; let o = '';
    for (let a = Math.ceil(lo / step) * step; a <= hi + 1e-6; a += step) o += `<path d="M${L} ${y(a)}H${w - R}" stroke="var(--line)"/><text x="${L - 8}" y="${y(a) + 4}" text-anchor="end">${step < 1 ? a.toFixed(1) : a}</text>`;
    for (const l of d) o += l[2] ? `<circle cx="${x(l[5])}" cy="${y(l[0])}" r="5" fill="var(--red)"/>` : `<rect x="${x(l[5]) - 4.5}" y="${y(l[0]) - 4.5}" width="9" height="9" fill="var(--blue)"/>`;
    if (done) o += `<circle cx="${x(cur[5])}" cy="${y(cur[0])}" r="11" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
    o += `<rect x="${L}" y="6" width="9" height="9" fill="var(--blue)"/><text x="${L + 15}" y="15">No bump</text><circle cx="${L + 98}" cy="10.5" r="5" fill="var(--red)"/><text x="${L + 109}" y="15">Bump</text><text x="${w - R}" y="15" text-anchor="end">Speed, cm/s</text><text x="${L}" y="${h - 10}">Lap 1</text><text x="${w - R}" y="${h - 10}" text-anchor="end">Lap 40</text>`;
    s.innerHTML = `<g fill="var(--ink)" font-size="13">${o}</g>`;
  }
  $('set').onclick = e => e.target.dataset.k && pick(e.target.dataset.k);
  $('yes').onclick = () => guess(1); $('no').onclick = () => guess(0); $('next').onclick = next;
  const ro = new ResizeObserver(draw); ro.observe($('chart')); pick('clean');
}

// ---------- Head tilt ----------
{
  const pad = $('pad'), road = $('road'), head = { x: 0, y: 0 }, car = { x: 90, y: 85, a: 0, v: 0 }, keys = {}; let drag = false, dir = '', said = '';
  const fit = (c, h) => { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth; if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = h * r; } c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); return [g, w]; };
  const move = e => { const b = pad.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / 60, y = (e.clientY - b.top - 150) / 60; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } head.x = x; head.y = y; };
  pad.onpointerdown = e => { drag = true; pad.setPointerCapture(e.pointerId); move(e); }; pad.onpointermove = e => drag && move(e);
  pad.onpointerup = pad.onpointercancel = () => drag = false;
  pad.onkeydown = e => { if (e.key.startsWith('Arrow')) { keys[e.key] = 1; e.preventDefault(); } }; pad.onkeyup = e => delete keys[e.key]; pad.onblur = () => { for (const k in keys) delete keys[k]; };
  const S = [['forward', 0, -1], ['reverse', 0, 1], ['left', -1, 0], ['right', 1, 0]];
  loop(pad, dt => {
    if (!drag) { const kx = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0), ky = (keys.ArrowDown || 0) - (keys.ArrowUp || 0), k = Math.min(1, dt * 12); head.x += (kx - head.x) * k; head.y += (ky - head.y) * k; }
    dir = Math.hypot(head.x, head.y) < .5 ? '' : Math.abs(head.x) > Math.abs(head.y) ? (head.x > 0 ? 'right' : 'left') : (head.y > 0 ? 'reverse' : 'forward');
    if (dir !== said) { said = dir; $('sig').textContent = dir ? `The ${dir} sensor sees the magnet. Its relay cuts the 5 V line, and the car goes ${dir}.` : 'No sensor sees a magnet. All four 5 V lines stay on, and the car stops.'; }
    const ink = css('--ink'), dark = getComputedStyle(pad).color !== 'rgb(25, 24, 46)', blue = dark ? '#4f93ee' : '#0f5fd0', red = '#e02a34';
    let [g, w] = fit(pad, 300); g.save(); g.translate(w / 2, 150);
    g.lineWidth = 9; g.strokeStyle = blue; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke();
    g.font = '600 14px Archivo, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [n, x, y] of S) { const on = n === dir; g.fillStyle = on ? red : dark ? '#c9c7e6' : '#26263a'; g.beginPath(); g.roundRect(x * 118 - 15, y * 118 - 11, 30, 22, 5); g.fill(); if (on) { g.strokeStyle = red; g.lineWidth = 2; for (const r of [22, 29]) { g.beginPath(); g.arc(x * 118, y * 118, r, 0, 7); g.stroke(); } } }
    const hx = head.x * 42, hy = head.y * 42;
    g.fillStyle = 'rgba(20,20,50,.16)'; g.beginPath(); g.ellipse(6, 10, 66, 46, 0, 0, 7); g.fill();
    g.fillStyle = '#8b919c'; g.beginPath(); g.ellipse(0, 6, 68, 34, 0, 0, 7); g.fill();
    g.translate(hx, hy); g.fillStyle = '#c3c7ce'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 43, 0, 8, 12, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-7, -46); g.lineTo(0, -57); g.lineTo(7, -46); g.fill();
    g.fillStyle = '#d3d6dc'; g.beginPath(); g.ellipse(0, 0, 42, 49, 0, 0, 7); g.fill(); g.strokeStyle = '#f3f1fb'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 40, 47, 0, 0, 7); g.stroke();
    g.fillStyle = red; for (const [, x, y] of S) { g.beginPath(); g.arc(x * 40, y * 47, 6, 0, 7); g.fill(); } g.restore();
    const go = dir === 'forward' ? 95 : dir === 'reverse' ? -65 : dir ? 60 : 0; car.v += (go - car.v) * Math.min(1, dt * 7);
    if (dir === 'left') car.a -= 2.4 * dt; if (dir === 'right') car.a += 2.4 * dt;
    [g, w] = fit(road, 170); car.x = (car.x + Math.cos(car.a) * car.v * dt + w) % w; car.y = (car.y + Math.sin(car.a) * car.v * dt + 170) % 170;
    g.strokeStyle = '#8d8fa8'; g.lineWidth = 3; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(0, 85); g.lineTo(w, 85); g.stroke(); g.setLineDash([]);
    for (const ox of [-w, 0, w]) for (const oy of [-170, 0, 170]) { g.save(); g.translate(car.x + ox, car.y + oy); g.rotate(car.a); g.fillStyle = '#17172a'; for (const a of [-13, 9]) for (const b of [-14, 9]) g.fillRect(a - 3, b, 11, 5); g.fillStyle = red; g.beginPath(); g.roundRect(-22, -11, 44, 22, 7); g.fill(); g.fillStyle = '#cfe4ff'; g.beginPath(); g.roundRect(2, -8, 9, 16, 3); g.fill(); g.fillStyle = '#fff3b0'; g.fillRect(19, -9, 3, 5); g.fillRect(19, 4, 3, 5); g.restore(); }
  });
}

// ---------- Spin coater ----------
{
  const st = [0, 1, 2, 3].map(() => ({ on: true, w: 0, i: 0, a: 0 })), stage = $('stage'); let set = 1200, paint = 0;
  $('st').innerHTML = st.map((_, i) => `<button data-i="${i}" aria-pressed="true" aria-label="Station ${i + 1}">${i + 1}: 0</button>`).join('');
  const B = [...$('st').children];
  $('st').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = st[b.dataset.i]; s.on = !s.on; s.i = 0; b.setAttribute('aria-pressed', s.on); };
  $('rpm').oninput = e => { set = +e.target.value; $('rpmv').textContent = set + ' RPM'; };
  // One motor: first-order lag, driven by a PI loop on the encoder reading
  function motor(s, dt) { const r = s.on ? set : 0, e = r - s.w; if (!s.on) s.i = 0; else if (e * .0012 + s.i < 1) s.i = Math.max(-.2, Math.min(1, s.i + e * .0027 * dt)); const u = s.on && set ? Math.max(0, Math.min(1, e * .0012 + s.i)) : 0; s.w += (u * 3600 - s.w) * dt / .45; if (s.w < 1) s.w = 0; }
  let show = () => {};
  try {
    const T = THREE, R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; R.outputEncoding = T.sRGBEncoding; stage.append(R.domElement);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 100), G = new T.Group(); sc.add(G);
    sc.add(new T.HemisphereLight(0xffffff, 0x8a83c8, .55)); const sun = new T.DirectionalLight(0xffffff, .8); sun.position.set(-4, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4 }); sc.add(sun);
    const mat = (c, r = .55, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), wall = mat(0x5a50b8), dark = mat(0x34343f, .4, .3), clamp = mat(0x1b1b26), steel = mat(0xd8dbe4, .25, .6), red = mat(0xd4202a), white = mat(0xf6f5ff);
    const add = (geo, m, x, y, z, p = G) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r, h, q = r) => new T.CylinderGeometry(r, q, h, 40);
    // 536 x 150 x 100 mm, drawn at 1 unit = 100 mm
    add(box(5.36, .06, 1.5), wall, 0, .03, 0); add(box(5.36, 1, .05), wall, 0, .5, -.73); add(box(5.36, .5, .05), wall, 0, .25, .73); for (const s of [-1, 1]) add(box(.05, 1, 1.5), wall, s * 2.66, .5, 0);
    for (let i = 0; i < 9; i++) add(box(.3, .06, .056), white, -2.4 + i * .6, .03, .732);
    add(box(4.1, .05, 1.2), mat(0xe9e7fb), -.5, .1, 0);
    const discs = [0, 1, 2, 3].map(i => { const x = -2.1 + i * 1.06; add(cyl(.36, .12), clamp, x, .18, 0); add(box(.22, .12, .3), clamp, x + .36, .18, .12); add(cyl(.26, .62), dark, x, .5, 0); const g = new T.Group(); g.position.set(x, .84, 0); G.add(g); add(cyl(.05, .12), steel, 0, 0, 0, g); add(cyl(.38, .04), steel, 0, .07, 0, g); add(cyl(.17, .035), red, 0, .105, 0, g); add(box(.3, .012, .05), clamp, .2, .096, 0, g); return g; });
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; const c = cv.getContext('2d'), tex = new T.CanvasTexture(cv), scr = add(box(.8, .46, .05), dark, 2.15, .62, -.1); scr.rotation.x = -.45; const face = new T.Mesh(new T.PlaneGeometry(.72, .4), new T.MeshBasicMaterial({ map: tex })); face.position.z = .027; scr.add(face); add(box(.12, .5, .1), clamp, 2.15, .3, -.2);
    const leds = st.map((_, i) => add(cyl(.055, .06), mat(0x55d38a), 1.89 + i * .175, .14, .4));
    const N = 60, dots = new T.InstancedMesh(new T.SphereGeometry(.018, 6, 6), red, N), P = [...Array(N)].map(() => ({ t: 0 })), M = new T.Matrix4(); dots.frustumCulled = false; G.add(dots);
    const fl = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .18 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
    let yaw = -.32, vy = 0, px = null; stage.onpointerdown = e => { px = e.clientX; stage.setPointerCapture(e.pointerId); }; stage.onpointermove = e => { if (px !== null) { vy = (e.clientX - px) * .008; yaw += vy; px = e.clientX; } }; stage.onpointerup = stage.onpointercancel = () => px = null;
    const size = () => { const w = stage.clientWidth, h = stage.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(6.3, 12.4 / cam.aspect); cam.position.set(0, d * .55, d * .86); cam.lookAt(0, .42, 0); cam.updateProjectionMatrix(); }; const rs = new ResizeObserver(size); rs.observe(stage); size();
    show = (dt, up) => {
      if (px === null) { yaw += vy; vy *= .92; } if (G.rotation.y !== yaw) { G.rotation.y = yaw; R.shadowMap.needsUpdate = true; }
      st.forEach((s, i) => { if (!still) discs[i].rotation.y += Math.min(s.w / 60 * 6.283, 26) * dt; leds[i].material.color.set(s.on ? 0x3fd07f : 0x6b6b78); });
      P.forEach((p, k) => { const s = st[k % 4]; p.t -= dt; if (p.t <= 0 && s.w > 500 && !still && Math.random() < s.w / 9000) { const a = Math.random() * 6.283; Object.assign(p, { t: .45, x: discs[k % 4].position.x + Math.cos(a) * .36, y: .92, z: Math.sin(a) * .36, u: Math.cos(a) * .7, w: Math.sin(a) * .7, v: .1 }); } const on = p.t > 0; if (on) { p.v -= 4.5 * dt; p.x += p.u * dt; p.z += p.w * dt; p.y += p.v * dt; if (p.y < .13) p.t = 0; } M.makeTranslation(on ? p.x : 0, on ? p.y : -9, on ? p.z : 0); dots.setMatrixAt(k, M); }); dots.instanceMatrix.needsUpdate = true;
      if (up) { c.fillStyle = '#0b0b1c'; c.fillRect(0, 0, 256, 144); c.fillStyle = '#bfe0ff'; c.font = '600 27px Arial'; st.forEach((s, i) => c.fillText(`${i + 1}   ${Math.round(s.w)}`, 24, 34 + i * 32)); c.font = '20px Arial'; c.fillText('RPM', 190, 130); tex.needsUpdate = true; }
      R.render(sc, cam);
    };
  } catch (e) { stage.innerHTML = '<img src="img/spin-coater-cad.jpg" alt="Fusion 360 model of the spin coater">'; }
  loop($('coater'), dt => { for (let k = 0, m = Math.ceil(dt / .02); k < m; k++) for (const s of st) motor(s, dt / m); paint -= dt; const up = paint <= 0; if (up) { paint = .12; st.forEach((s, i) => B[i].textContent = `${i + 1}: ${s.on || s.w ? Math.round(s.w) : 'off'}`); } show(dt, up); });
}
