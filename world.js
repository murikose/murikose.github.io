// Small three.js kit shared by the three concepts: models, labels, picking and camera moves.
window.World = (() => {
  const T = THREE, C = h => new T.Color(h).convertSRGBToLinear(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: C(c), roughness: .7, ...o }), flat = (c, o = {}) => mat(c, { flatShading: true, ...o }), glow = (c, o = {}) => new T.MeshBasicMaterial({ color: C(c), ...o });
  const box = (a, b, c) => new T.BoxGeometry(a, b, c), cyl = (a, b, h, s = 28) => new T.CylinderGeometry(a, b, h, s), ball = (r, s = 20) => new T.SphereGeometry(r, s, s), tor = (r, t, s = 48) => new T.TorusGeometry(r, t, 12, s);
  const add = (p, g, m, x = 0, y = 0, z = 0, r) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
  const slab = (pts, d, bevel = .06) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, steps: 1, curveSegments: 8 }); };
  const screen = (w, h, paint) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const t = new T.CanvasTexture(k); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const c = k.getContext('2d'); paint(c); return new T.MeshBasicMaterial({ map: t }); };
  const wire = (p, pts, c, r = .035) => add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a))), 40, r, 7), mat(c));

  // ---- Models. Each returns a group with an optional tick(time, dt)
  function coater() {
    const g = group(), w = mat(0x8f86e6), dk = mat(0x34343f, { metalness: .3, roughness: .4 }), bk = mat(0x1b1b26), sl = mat(0xdfe2ea, { metalness: .4, roughness: .3 }), wh = mat(0xf4f3ff), D = [];
    add(g, box(5.4, .08, 1.6), w, 0, .05); add(g, box(5.4, 1.05, .06), w, 0, .55, -.8); add(g, box(5.4, .5, .06), w, 0, .28, .8); for (const x of [-1, 1]) add(g, box(.06, 1.05, 1.6), w, x * 2.7, .55); for (let i = 0; i < 9; i++) add(g, box(.3, .07, .07), wh, -2.4 + i * .6, .05, .8); add(g, box(4.3, .05, 1.3), wh, -.45, .12);
    for (let i = 0; i < 4; i++) { const x = -2.1 + i * 1.08; add(g, cyl(.38, .38, .14), bk, x, .2); add(g, cyl(.27, .27, .62), dk, x, .54); const d = group(g, x, .9); add(d, cyl(.42, .42, .05, 36), sl, 0, .03); add(d, cyl(.2, .2, .05), mat(0xd4202a), 0, .07); add(d, box(.3, .03, .06), bk, .24, .07); D.push(d); }
    const s = add(g, box(.8, .5, .07), bk, 2.2, .68, -.1, [-.4, 0, 0]); const f = add(s, new T.PlaneGeometry(.7, .4), screen(256, 146, c => { c.fillStyle = '#0b1230'; c.fillRect(0, 0, 256, 146); c.fillStyle = '#bfe0ff'; c.font = '700 60px Arial'; c.fillText('1200', 24, 78); c.font = '30px Arial'; c.fillText('RPM', 26, 122); }), 0, 0, .04); f.castShadow = false; add(g, box(.12, .5, .1), bk, 2.2, .35, -.2);
    g.tick = (t, dt) => D.forEach((d, i) => d.rotation.y += dt * (9 + i)); return g;
  }
  function headRing() {
    const g = group(), sk = mat(0xd39a74), H = group(g, 0, 1.75), sens = [], red = C(0xe0252f), blk = C(0x23233a), off = C(0);
    add(g, new T.SphereGeometry(1.75, 30, 16, 0, 6.3, 0, 1.57), mat(0x3d5a98)).scale.set(1.15, .72, .75); add(g, cyl(.46, .56, 1.1), sk, 0, 1.45);
    add(H, ball(1.25, 32), sk, 0, 1.25).scale.set(.92, 1.1, 1); add(H, new T.SphereGeometry(1.34, 32, 18, 0, 6.3, 0, 1.35), mat(0x33232a), 0, 1.42, -.1).scale.set(.93, 1.05, 1);
    for (const x of [-1, 1]) { add(H, ball(.12, 12), mat(0x1b1b2a), x * .42, 1.2, 1.17); add(H, ball(.26, 12), sk, x * 1.15, 1.15); } add(H, ball(.17, 12), sk, 0, .98, 1.26); add(H, new T.TorusGeometry(.3, .04, 8, 16, 2.4), mat(0x8a3b3b), 0, .84, 1.13, [0, 0, Math.PI + .37]);
    add(H, tor(1.27, .11), mat(0xffffff), 0, 1.62, 0, [Math.PI / 2, 0, 0]); add(g, tor(2.4, .11, 64), mat(0x1f6fe0), 0, 3.35, 0, [Math.PI / 2, 0, 0]);
    for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { add(H, ball(.15, 12), mat(0xd4202a), x * 1.32, 1.62, z * 1.32); sens.push(add(g, box(.5, .38, .5), mat(0x23233a), x * 2.4, 3.35, z * 2.4)); }
    add(g, cyl(.13, .13, 3.2), mat(0x2b2b38), -2.4, 1.6, -.6); add(g, ball(.24), mat(0xe0252f), -2.4, 3.2, -.6); add(g, cyl(.6, .7, .16), mat(0x2b2b38), -2.4, .08, -.6);
    g.tick = t => { const k = Math.floor(t / 1.7) % 4, p = Math.sin((t / 1.7 % 1) * Math.PI), a = p * .28; H.rotation.set([a, 0, -a, 0][k], 0, [0, -a, 0, a][k]); sens.forEach((o, z) => { const on = z === k && p > .5; o.material.color.copy(on ? red : blk); o.material.emissive.copy(on ? red : off); }); }; return g;
  }
  // RC car, nose toward +x, in four layers that can be pulled apart
  function car() {
    const g = group(), chassis = group(g), motor = group(g), board = group(g), shell = group(g), wheels = [], bk = mat(0x1d1d27), gr = mat(0x3a3a48), al = mat(0xd5d9e4, { metalness: .45, roughness: .35 }), red = mat(0xe0252f, { roughness: .38 });
    const plate = add(chassis, slab([[-2.5, -.75], [-2.1, -.95], [1.9, -.95], [2.7, -.6], [2.7, .6], [1.9, .95], [-2.1, .95], [-2.5, .75]], .12, .05), gr, 0, .62, 0, [Math.PI / 2, 0, 0]);
    for (const z of [-1, 1]) { add(chassis, box(4, .2, .1), gr, -.1, .7, z * .9); for (const x of [-1.6, 1.6]) { add(chassis, box(.7, .1, .5), al, x, .58, z * 1.05); const w = group(chassis, x, .58, z * 1.42); add(w, cyl(.6, .6, .5, 32), bk, 0, 0, 0, [Math.PI / 2, 0, 0]); add(w, cyl(.36, .36, .53, 24), al, 0, 0, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < 3; i++) add(w, box(.68, .1, .55), bk, 0, 0, 0, [0, 0, i * Math.PI / 3]); wheels.push(w); } }
    add(chassis, box(1.7, .4, .8), mat(0x1f6fe0), .5, .86); add(chassis, box(.3, .41, .82), mat(0xf4c22b), 1.1, .86); // battery
    add(chassis, box(.12, .5, 1.3), mat(0x1668c7), 2.86, .78); for (const z of [-.35, .35]) { add(chassis, cyl(.24, .24, .3), al, 3.02, .8, z, [0, 0, Math.PI / 2]); add(chassis, cyl(.17, .17, .31), bk, 3.03, .8, z, [0, 0, Math.PI / 2]); } // ultrasonic sensor
    add(motor, box(.9, .5, .9), mat(0x4a4a5a), -1.6, 1, 0); for (const z of [-.36, .36]) { add(motor, cyl(.27, .27, 1, 28), al, -.72, 1.02, z, [0, 0, Math.PI / 2]); add(motor, cyl(.28, .28, .16, 28), mat(0xe58a2a), -.4, 1.02, z, [0, 0, Math.PI / 2]); add(motor, cyl(.06, .06, .3), al, -.12, 1.02, z, [0, 0, Math.PI / 2]); } const gears = []; for (const [x, r, n] of [[-1.42, .34, 14], [-2, .24, 10]]) { const q = group(motor, x, 1.02, .56); add(q, cyl(r, r, .14, 24), mat(0xf4c22b), 0, 0, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < n; i++) { const a = i / n * 6.283; add(q, box(.09, .07, .14), mat(0xf4c22b), Math.cos(a) * (r + .03), Math.sin(a) * (r + .03), 0, [0, 0, a]); } gears.push([q, r]); }
    const pcb = mat(0x12805c); add(board, box(2.9, .08, 1.3), pcb, -.1, 1.34); add(board, box(.9, .13, .4), mat(0x1668c7), .75, 1.44, -.3); add(board, box(.3, .14, .3), bk, .7, 1.48, -.3); for (let i = 0; i < 4; i++) add(board, box(.34, .3, .44), mat(0x2f7fe6), -1.25 + i * .44, 1.52, .3); for (let i = 0; i < 9; i++) add(board, box(.06, .16, .06), mat(0xf4c22b), -1.2 + i * .14, 1.46, -.5); for (const x of [.3, .62, .94]) add(board, cyl(.1, .1, .24, 16), bk, x, 1.5, .34); wire(board, [[1.2, 1.45, .3], [1.5, 1.75, .1], [1.1, 1.72, -.2], [.9, 1.5, -.3]], 0xe0252f); wire(board, [[-1, 1.68, .3], [-.8, 1.95, 0], [-.6, 1.7, -.3], [-.5, 1.5, -.5]], 0xf4c22b); add(board, cyl(.025, .025, 1.9, 8), bk, -1.4, 2.25, -.5); add(board, ball(.07, 10), red, -1.4, 3.2, -.5);
    const prof = [[-2.75, 1], [-2.65, 1.6], [-1.75, 1.72], [-1.2, 2.32], [.45, 2.32], [1.15, 1.72], [2.6, 1.5], [2.95, 1.02]]; add(shell, slab(prof, 1.55, .12), red, 0, 0, -.775); add(shell, slab([[-1.5, 1.74], [-1.1, 2.2], [.38, 2.2], [.9, 1.74]], 1.8, .02), mat(0x20304e, { roughness: .2 }), 0, 0, -.9); add(shell, box(.12, .5, 1.75), red, -.35, 2, 0);
    add(shell, box(.08, .46, 1.36), mat(0x20304e, { roughness: .2 }), .82, 2.06, 0, [0, 0, .86]); for (const z of [-.55, .55]) { add(shell, box(.1, .16, .36), glow(0xfff3c4), 2.93, 1.3, z); add(shell, box(.08, .16, .36), glow(0xff8a4a), -2.87, 1.4, z); } for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) add(shell, new T.CylinderGeometry(.78, .78, .34, 24, 1, false, -Math.PI / 2, Math.PI), red, x, .95, z * .98, [Math.PI / 2, Math.PI / 2, 0]).visible = false; add(shell, box(.3, .06, 1.9), bk, -2.6, 2, 0); for (const z of [-.6, .6]) add(shell, box(.1, .4, .08), bk, -2.6, 1.8, z);
    Object.assign(g, { chassis, motor, board, shell, roll: d => { wheels.forEach(w => w.rotation.z -= d / .6); gears.forEach(([q, r], i) => q.rotation.z += (i ? -1 : 1) * d / r * .5); } }); return g;
  }
  function speedTrap() { // breadboard, sensor and LCD
    const g = group(), al = mat(0xd5d9e4, { metalness: .4, roughness: .35 }), bk = mat(0x1d1d27); add(g, box(3.4, .22, 1.5), mat(0xf4f3ee), 0, .11); for (let i = 0; i < 14; i++) for (const z of [-.45, -.25, .25, .45]) add(g, box(.07, .01, .07), bk, -1.5 + i * .23, .226, z).castShadow = false;
    add(g, box(1.7, .1, 1.2), mat(0x0f7f8c), 3, .1); add(g, box(.42, .26, .36), al, 2.35, .28, -.3); add(g, box(.9, .1, .22), bk, 3.2, .2, .2);
    add(g, box(1.2, .5, .08), mat(0x1668c7), -1, .5, .62); for (const x of [-.32, .32]) { add(g, cyl(.22, .22, .3), al, -1 + x, .52, .8, [Math.PI / 2, 0, 0]); add(g, cyl(.15, .15, .31), bk, -1 + x, .52, .81, [Math.PI / 2, 0, 0]); }
    const l = add(g, box(1.7, .8, .12), mat(0x17684a), .6, .66, -.1, [-.5, 0, 0]); add(l, new T.PlaneGeometry(1.45, .55), screen(400, 152, c => { c.fillStyle = '#1238c9'; c.fillRect(0, 0, 400, 152); c.fillStyle = '#e6f1ff'; c.font = '600 46px Menlo,Consolas,monospace'; c.fillText('Speed', 24, 62); c.fillText('46.50 cm/s', 24, 122); }), 0, 0, .065).castShadow = false;
    wire(g, [[2.7, .2, .4], [2, .8, .7], [.6, .6, .7], [-.4, .25, .5]], 0xe0252f); wire(g, [[2.9, .2, .4], [2.1, 1, .5], [1.2, .5, .5], [.9, .25, .4]], 0xf4c22b); wire(g, [[2.6, .2, .4], [1.9, .6, .8], [.4, .4, .8], [-.7, .25, .5]], 0x2b2b38); return g;
  }
  const bump = (w = 3) => { const g = group(); for (let i = 0; i < 6; i++) add(g, cyl(.42, .42, w / 6, 24), mat(i % 2 ? 0x2b2b38 : 0xf4c22b), 0, 0, -w / 2 + (i + .5) * w / 6, [Math.PI / 2, 0, 0]); return g; };

  // ---- Stage: renderer, lights, labels, picking, camera
  function open(el, o) {
    const R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(1.75, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; el.prepend(R.domElement);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 200), sun = new T.DirectionalLight(0xffffff, .8), q = o.shadow || 20; S.add(new T.HemisphereLight(0xffffff, o.bounce || 0xa9a4b8, .62), sun, sun.target); sun.position.set(-q * .7, q * 1.5, q * .8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: q * 4 });
    const views = {}, pins = [], picks = [], ticks = [], v = new T.Vector3(), aim = new T.Vector3(), dir = new T.Vector3(), ta = new T.Vector3(), td = new T.Vector3(); let W = 0, H = 0, dist = 0, now = 'home', yaw = 0, wantYaw = 0, first = true, hot = null, time = 1.2;
    const view = (k, a, d, w, h) => views[k] = { a: new T.Vector3(...a), d: new T.Vector3(...d).normalize(), w, h };
    const pin = (k, text, sub, pos, on = n => n === 'home') => { const b = document.createElement('button'); b.className = 'pin'; b.innerHTML = `${text}<small>${sub}</small>`; b.onclick = () => UI.go(k); b.onmouseenter = () => hot = k; b.onmouseleave = () => hot = null; el.append(b); pins.push({ k, b, pos, on }); return b; };
    const pick = (m, k) => { m.userData.go = k; picks.push(m); return m; };
    const back = document.createElement('button'); back.id = 'back'; back.textContent = PAGE.back; back.onclick = () => UI.go('home'); el.append(back); const hint = document.createElement('p'); hint.id = 'hint'; hint.textContent = PAGE.hint; el.append(hint);
    const size = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); first = first || W < 2; }; const ro = new ResizeObserver(() => { size(); draw(0); }); 
    const ray = new T.Raycaster(), at = e => { const r = el.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / W * 2 - 1, y: 1 - (e.clientY - r.top) / H * 2 }, cam); const h = ray.intersectObjects(picks, true)[0]; let p = h && h.object; while (p && !p.userData.go) p = p.parent; return p ? p.userData.go : null; };
    let px = null, moved = 0; const cv = R.domElement;
    cv.onpointerdown = e => { px = e.clientX; moved = 0; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (px !== null) { const d = e.clientX - px; moved += Math.abs(d); px = e.clientX; const m = now === 'home' ? (o.swing || .6) : 9; wantYaw = Math.max(-m, Math.min(m, wantYaw - d * .006)); } else if (e.pointerType === 'mouse') { hot = at(e); el.style.cursor = hot && hot !== now ? 'pointer' : ''; } };
    cv.onpointerup = e => { px = null; if (moved < 6) { const k = at(e); if (k && k !== now) UI.go(k); } hot = null; }; cv.onpointercancel = () => px = null; cv.onpointerleave = () => hot = null;
    const Y = new T.Vector3(0, 1, 0);
    function draw(dt) {
      if (!W || !H) return; if (!calm) time += dt; const w = views[now], tf = Math.tan(cam.fov * Math.PI / 360), D = Math.max(w.h / tf, w.w / (tf * cam.aspect)), k = first || calm ? 1 : 1 - Math.exp(-dt * 4.2); first = false; yaw += (wantYaw - yaw) * (calm ? 1 : 1 - Math.exp(-dt * 9));
      ta.copy(w.a); td.copy(w.d); aim.lerp(ta, k); dir.lerp(td, k).normalize(); dist += (D - dist) * k; v.copy(dir).applyAxisAngle(Y, yaw).multiplyScalar(dist).add(aim); cam.position.copy(v); cam.lookAt(aim); for (const f of ticks) f(time, calm ? 0 : dt, now);
      R.render(S, cam);
      for (const p of pins) { const on = p.on(now); p.b.classList.toggle('off', !on); p.b.classList.toggle('hot', hot === p.k); if (on) { v.copy(typeof p.pos === 'function' ? p.pos() : p.pos).project(cam); const bw = p.b.offsetWidth, bh = p.b.offsetHeight, x = Math.max(6, Math.min(W - bw - 6, (v.x + 1) / 2 * W - bw / 2)), y = Math.max(6, (1 - v.y) / 2 * H - bh - 12); p.b.style.transform = `translate(${x}px,${y}px)`; } }
    }
    UI.on(k => { now = k; wantYaw = yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); wantYaw = 0; hot = null; back.hidden = k === 'home'; hint.hidden = k !== 'home'; if (calm) draw(0); });
    let prev = 0; const loop = t => { draw(Math.min(.5, (t - prev) / 1000)); prev = t; requestAnimationFrame(loop); }; 
    return { S, sun, view, pin, pick, ticks, views, run() { size(); ro.observe(el); requestAnimationFrame(t => { prev = t; loop(t); }); } };
  }
  return { T, C, calm, mat, flat, glow, box, cyl, ball, tor, add, group, slab, screen, wire, coater, headRing, car, speedTrap, bump, open };
})();
