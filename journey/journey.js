// Scroll-driven road trip. Each .stop section is one place along the road.
try {
  const T = THREE, id = x => document.getElementById(x), cv = id('world'), stops = [...document.querySelectorAll('.stop')], links = [...id('route').children], n = stops.length;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 260), V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h).convertSRGBToLinear();
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: C(c), roughness: .75, flatShading: true, ...o });
  // sky, ground, sunlight for each stop
  const sky = [0xf9b58c, 0xa9d8f5, 0xb9b3f0, 0xffd27a, 0xf6b45f, 0x2b2560].map(C), land = [0xe9c98a, 0x79b56a, 0x8fbf7c, 0x9dbb62, 0xd9ae58, 0x4a4586].map(C), lit = [0xffd9b8, 0xffffff, 0xffffff, 0xfff0cf, 0xffe2b0, 0xb9b0ff].map(C);
  S.background = sky[0].clone(); S.fog = new T.Fog(0, 34, 120);
  const hemi = new T.HemisphereLight(0xffffff, 0x9a8fc0, .62), sun = new T.DirectionalLight(0xffffff, .85); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0012; Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 90 }); S.add(hemi, sun, sun.target);
  const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (a, b, c) => new T.BoxGeometry(a, b, c), cyl = (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s), ball = (r, s = 14) => new T.SphereGeometry(r, s, s);
  const ground = add(new T.PlaneGeometry(500, 600), M(0xffffff), 0, -.06, -120); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;

  // Road
  const path = new T.CatmullRomCurve3([[0, 14], [0, 0], [-7, -30], [7, -64], [-6, -98], [6, -132], [-5, -168], [3, -204], [0, -250], [0, -300]].map(p => V(p[0], 0, p[1]))), len = path.getLength(), up = V(0, 1, 0);
  const at = u => { const p = path.getPointAt(Math.max(0, Math.min(1, u))), f = path.getTangentAt(Math.max(0, Math.min(1, u))); return { p, f, r: V(-f.z, 0, f.x) }; };
  const strip = (w0, w1, y, c, a = 0, b = 1, k = 400) => { const v = [], ix = []; for (let i = 0; i <= k; i++) { const q = at(a + (b - a) * i / k); for (const w of [w0, w1]) v.push(q.p.x + q.r.x * w, y, q.p.z + q.r.z * w); if (i < k) { const j = i * 2; ix.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = add(g, M(c, { side: T.DoubleSide, flatShading: false }), 0, 0, 0); o.castShadow = false; };
  strip(-2, 2, 0, 0x4a4c63); strip(-2, -1.82, .012, 0xf4f1ff); strip(1.82, 2, .012, 0xf4f1ff);
  { const k = 110, d = new T.InstancedMesh(box(.16, .02, 1.2), M(0xf4f1ff), k), o = new T.Object3D(); for (let i = 0; i < k; i++) { const q = at((i + .5) / k); o.position.copy(q.p).y = .012; o.lookAt(q.p.clone().add(q.f).setY(.012)); o.updateMatrix(); d.setMatrixAt(i, o.matrix); } d.frustumCulled = false; S.add(d); }
  const su = [.07, .235, .39, .545, .70, .86];
  const site = (i, fwd, side) => { const q = at(su[i]), g = new T.Group(); g.position.copy(q.p).addScaledVector(q.f, fwd).addScaledVector(q.r, side); g.rotation.y = Math.atan2(-q.f.x, -q.f.z); S.add(g); return g; }; // local -z points down the road

  // Scenery, kept off the road
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const scatter = (a, b, k, near, far, parts, keep = 11) => { const spots = []; for (let t = 0; spots.length < k && t < k * 12; t++) { const u = a + (b - a) * rnd(), q = at(u), s = (rnd() < .5 ? -1 : 1) * (near + rnd() * (far - near)), p = q.p.clone().addScaledVector(q.r, s); if (su.every(x => { const c = at(x); return p.distanceTo(c.p.clone().addScaledVector(c.f, 4).addScaledVector(c.r, 7)) > keep && p.distanceTo(c.p.clone().addScaledVector(c.f, -11).addScaledVector(c.r, -5)) > 8; })) spots.push([p, .75 + rnd() * .6, rnd() * 6.3]); }
    for (const [g, c, y, f] of parts) { const m = new T.InstancedMesh(g, M(c), spots.length), o = new T.Object3D(); spots.forEach(([p, s, r], i) => { o.position.set(p.x, y * s, p.z); o.scale.setScalar(s); o.rotation.set(0, r, 0); if (f) f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.frustumCulled = false; S.add(m); } };
  const leaf = i => { const g = box(.55, .07, 2.3); g.translate(0, 0, 1.1); g.rotateX(.42); g.rotateY(i * 1.047); return g; };
  scatter(0, .15, 22, 5, 26, [[cyl(.13, .22, 4.6, 7), 0x9a6b45, 2.3], ...[0, 1, 2, 3, 4, 5].map(i => [leaf(i), i % 2 ? 0x2f8f5b : 0x3aa567, 4.6])]);
  scatter(.16, .62, 90, 5, 34, [[cyl(.16, .2, 1, 6), 0x7a5236, .5], [new T.ConeGeometry(1.25, 2.4, 7), 0x2f7d55, 2], [new T.ConeGeometry(.9, 2, 7), 0x3b9465, 3.3]]);
  scatter(.63, .8, 26, 5, 30, [[cyl(.14, .18, 1.2, 6), 0x7a5236, .6], [ball(1.2, 7), 0x7c9a3c, 2.1]]);
  scatter(.6, .82, 16, 34, 62, [[ball(11, 12), 0xd39f45, -4]], 0); scatter(.12, .6, 18, 42, 74, [[ball(12, 9), 0x6aa765, -6]], 0); scatter(.83, 1, 22, 24, 60, [[new T.ConeGeometry(8, 15, 5), 0x3b3679, 6]], 12);
  const clouds = new T.Group(); S.add(clouds); for (let i = 0; i < 16; i++) { const g = new T.Group(); for (let k = 0; k < 4; k++) { const o = add(ball(1.4 + rnd(), 8), M(0xffffff, { emissive: 0x555566 }), k * 1.7 - 2.5, rnd() * .6, rnd(), g); o.castShadow = false; } g.position.set((rnd() - .5) * 90, 15 + rnd() * 8, 0 - i * 14); clouds.add(g); }

  // 0: coast
  const sea = add(new T.PlaneGeometry(130, 90), M(0x2aa7b8, { roughness: .3 }), 74, -.03, 2); sea.rotation.x = -Math.PI / 2; sea.castShadow = false;
  { const g = site(0, 9, 13), hull = add(box(1.5, .6, 4.6), M(0x7c4a2c), 0, .5, 0, g); hull.rotation.y = .5; const mast = add(cyl(.07, .09, 5.4, 6), M(0x5b3a26), 0, 3, 0, g); const sh = new T.Shape(); sh.moveTo(-2, .3); sh.quadraticCurveTo(1.6, 1.6, 2.3, 4.8); sh.quadraticCurveTo(-.2, 3.2, -2, .3); add(new T.ShapeGeometry(sh), M(0xfffaf0, { side: T.DoubleSide }), 0, .9, .1, g); mast.rotation.z = .08;
    }
  const disc = add(ball(9, 28), new T.MeshBasicMaterial({ color: C(0xffe9b0), fog: false }), 0, 0, 0); disc.castShadow = false;

  // 1: chapel tower
  { const g = site(1, 15, 12.5), st = M(0xc9b79c), dk = M(0x3a3550), rf = M(0x6b6478); add(box(3.6, 9, 3.6), st, 0, 4.5, 0, g); for (const x of [-1, 1]) for (const z of [-1, 1]) { add(box(.7, 10.4, .7), st, x * 1.7, 5.2, z * 1.7, g); add(new T.ConeGeometry(.5, 1.6, 4), st, x * 1.7, 11.2, z * 1.7, g); } for (const x of [-.7, .7]) { add(box(.55, 2.6, .1), dk, x, 6.8, 1.8, g); add(box(.1, 2.6, .55), dk, -1.8, 6.8, x, g); } add(box(1.3, 2.2, .1), dk, 0, 1.1, 1.82, g); add(box(3.4, 4, 9), st, 0, 2, -6, g); const roof = add(new T.CylinderGeometry(2.3, 2.3, 9, 3), rf, 0, 4.9, -6, g); roof.rotation.set(Math.PI / 2, 0, 0); roof.rotation.order = 'YXZ'; roof.scale.set(1, 1, .8); for (let i = 0; i < 4; i++) add(box(.1, 1.9, .7), dk, -1.72, 2.2, -3 - i * 2, g); }

  // 2: head inside the sensor ring
  const head = new T.Group(), sens = []; { const g = site(2, 5, 6.5), skin = M(0xd39a74, { flatShading: false }), blk = () => M(0x23233a); g.rotation.y += -.3; add(new T.SphereGeometry(2.1, 22, 14, 0, 6.3, 0, 1.57), M(0x7a4a9e, { flatShading: false }), 0, 0, 0, g).scale.set(1.15, .85, .75); add(cyl(.5, .6, 1.3), skin, 0, 2, 0, g); head.position.set(0, 2.5, 0); g.add(head);
    add(ball(1.25, 26), skin, 0, 1.25, 0, head).scale.set(.92, 1.1, 1); add(new T.SphereGeometry(1.34, 26, 16, 0, 6.3, 0, 1.35), M(0x33232a, { flatShading: false }), 0, 1.42, -.1, head).scale.set(.93, 1.05, 1); for (const x of [-1, 1]) { add(ball(.13, 10), M(0x1b1b2a), x * .42, 1.2, 1.17, head); add(ball(.26, 10), skin, x * 1.15, 1.15, 0, head); } add(ball(.17, 10), skin, 0, .98, 1.26, head); const sm = add(new T.TorusGeometry(.32, .045, 6, 14, 2.4), M(0x8a3b3b), 0, .82, 1.13, head); sm.rotation.z = Math.PI + .37;
    const bd = add(new T.TorusGeometry(1.27, .11, 10, 40), M(0xffffff, { flatShading: false }), 0, 1.62, 0, head); bd.rotation.x = Math.PI / 2; const ring = add(new T.TorusGeometry(2.5, .1, 10, 60), M(0x1f6fe0, { flatShading: false }), 0, 4.1, 0, g); ring.rotation.x = Math.PI / 2;
    for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { add(ball(.16, 10), M(0xd4202a), x * 1.3, 1.62, z * 1.3, head); sens.push(add(box(.55, .4, .4), blk(), x * 2.5, 4.1, z * 2.5, g)); }
    add(cyl(.14, .14, 2.6), M(0x7a2fb0), -2.5, 1.3, -.7, g); add(cyl(.14, .14, 1.4), M(0xe0252f), -2.5, 3.2, -.7, g); add(ball(.27), M(0xe0252f), -2.5, 3.95, -.7, g); }

  // 3: speed bump, sensor and readout
  const ub = su[3] - 7 / len; { const q = at(ub), b = new T.Mesh(cyl(.42, .42, 4, 18), M(0xf4c22b)); b.position.copy(q.p).y = -.2; b.rotation.set(0, Math.atan2(q.r.x, q.r.z), Math.PI / 2, 'YXZ'); b.rotation.set(Math.PI / 2, 0, 0); const h = new T.Group(); h.position.copy(b.position); h.rotation.y = Math.atan2(q.r.x, q.r.z); b.position.set(0, 0, 0); b.receiveShadow = true; h.add(b); S.add(h);
    const g = site(3, 3, 0), pcb = M(0x1668c7), al = M(0xd5d9e4, { metalness: .4, roughness: .35 }); add(box(.3, 1.3, .3), M(0x34343f), 2.9, .65, 0, g); add(box(.16, 1.1, 2.5), pcb, 2.9, 1.7, 0, g); for (const z of [-.65, .65]) { const e = add(cyl(.44, .44, .5, 24), al, 2.62, 1.7, z, g); e.rotation.z = Math.PI / 2; const f = add(cyl(.33, .33, .52, 24), M(0x2b2b38), 2.6, 1.7, z, g); f.rotation.z = Math.PI / 2; }
    const k = document.createElement('canvas'); k.width = 512; k.height = 224; const c = k.getContext('2d'); c.fillStyle = '#1238c9'; c.fillRect(0, 0, 512, 224); c.fillStyle = '#d9ecff'; c.font = '600 50px Menlo, Consolas, monospace'; c.font = '600 34px Menlo, Consolas, monospace'; c.fillText('Average speed, cm/s', 34, 58); c.font = '600 50px Menlo, Consolas, monospace'; c.fillText('No bump 46.50', 34, 125); c.fillText('Bump    45.93', 34, 188); const tx = new T.CanvasTexture(k); tx.encoding = T.sRGBEncoding;
    const s = new T.Group(); s.position.set(6.6, 3.1, -4); s.rotation.y = -.35; g.add(s); add(box(6, 2.9, .3), M(0x1c7a4a), 0, 0, 0, s); const f = new T.Mesh(new T.PlaneGeometry(5.3, 2.3), new T.MeshBasicMaterial({ map: tx })); f.position.z = .17; s.add(f); for (const x of [-2.2, 2.2]) add(cyl(.12, .12, 1.8), M(0x34343f), x, -2.2, 0, s); }

  // 4: spin coater
  const discs = []; { const g = site(4, 5, 7.5), w = M(0x9d94ea), dk = M(0x34343f, { flatShading: false }), sl = M(0xdfe2ea, { metalness: .4, roughness: .3, flatShading: false }); g.rotation.y += -.95; g.scale.setScalar(1.75); g.position.y = .02; add(box(5.4, .08, 1.6), w, 0, .05, 0, g); add(box(5.4, 1.1, .06), w, 0, .55, -.8, g); add(box(5.4, .5, .06), w, 0, .27, .8, g); for (const x of [-1, 1]) add(box(.06, 1.1, 1.6), w, x * 2.7, .55, 0, g); for (let i = 0; i < 4; i++) { const x = -2.05 + i * 1.1; add(cyl(.38, .38, .14), M(0x1b1b26), x, .16, 0, g); add(cyl(.27, .27, .66, 28), dk, x, .52, 0, g); const d = new T.Group(); d.position.set(x, .9, 0); g.add(d); add(cyl(.42, .42, .05, 32), sl, 0, .05, 0, d); add(cyl(.18, .18, .05, 24), M(0xd4202a), 0, .09, 0, d); add(box(.34, .03, .07), M(0x1b1b26), .22, .09, 0, d); discs.push(d); } const s = add(box(.75, .5, .06), M(0x17172a), 2.2, .62, -.1, g); s.rotation.x = -.4; add(box(.62, .36, .02), new T.MeshBasicMaterial({ color: C(0x8cc8ff) }), 0, 0, .04, s); }

  // 5: sign for what's next
  { const g = site(5, 7, 5.5); g.rotation.y += -.3; const k = document.createElement('canvas'); k.width = 768; k.height = 288; const c = k.getContext('2d'); c.fillStyle = '#0b7a4b'; c.fillRect(0, 0, 768, 288); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.roundRect(14, 14, 740, 260, 26); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; const tx = new T.CanvasTexture(k), word = () => { c.fillStyle = '#0b7a4b'; c.fillRect(40, 40, 690, 210); c.fillStyle = '#fff'; c.font = '700 92px Archivo, Arial'; c.fillText('Summer 2027', 384, 138); c.font = '600 58px Archivo, Arial'; c.fillText('Your team here?', 384, 222); tx.needsUpdate = true; }; word(); document.fonts && document.fonts.load('700 92px Archivo').then(word, () => {}); tx.encoding = T.sRGBEncoding;
    add(box(7.6, 2.95, .2), M(0x0b7a4b), 0, 5, 0, g); const f = new T.Mesh(new T.PlaneGeometry(7.5, 2.82), new T.MeshBasicMaterial({ map: tx, fog: false })); f.position.set(0, 5, .12); g.add(f); for (const x of [-2.6, 2.6]) add(cyl(.14, .16, 5.2), M(0x8a8ca3), x, 2.4, -.2, g); }
  const starG = new T.BufferGeometry(), sp = []; for (let i = 0; i < 500; i++) sp.push((rnd() - .5) * 240, 14 + rnd() * 90, -230 - rnd() * 130); starG.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const stars = new T.Points(starG, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); S.add(stars);

  // The car
  const car = new T.Group(), body = new T.Group(), wheels = []; car.add(body); S.add(car); { const r = M(0xe0252f, { roughness: .4 }), gl = M(0xcfe6ff, { roughness: .2 }), bk = M(0x17172a); add(box(1.5, .5, 2.9), r, 0, .62, 0, body); add(box(1.24, .48, 1.4), gl, 0, 1.08, .12, body); add(box(1.3, .1, 1.46), r, 0, 1.36, .12, body); add(box(1.56, .12, .5), bk, 0, .46, -1.35, body); for (const x of [-.48, .48]) { add(box(.3, .2, .08), new T.MeshBasicMaterial({ color: C(0xfff0a8) }), x, .7, -1.47, body); add(box(.3, .16, .08), new T.MeshBasicMaterial({ color: C(0xff5a4a) }), x, .72, 1.47, body); } const a = add(cyl(.025, .025, 1.3, 6), bk, -.5, 1.9, .7, body); add(ball(.08, 8), r, 0, .66, 0, a); for (const x of [-.78, .78]) for (const z of [-.9, .9]) { const w = new T.Group(); w.position.set(x, .36, z); const t = add(cyl(.36, .36, .28, 18), bk, 0, 0, 0, w); t.rotation.z = Math.PI / 2; const h = add(box(.3, .34, .1), M(0xd5d9e4), 0, 0, 0, w); h.castShadow = false; car.add(w); wheels.push(w); } }

  // Scroll -> position. Slow near each stop, quick in between.
  let cur = null, time = 0, wide = true, last = -1, wW = 0, hH = 0;
  const want = () => { const h = stops[0].offsetHeight, v = (-id('trip').getBoundingClientRect().top + innerHeight / 2) / h - .5; return Math.max(-.12, Math.min(n - 1 + .3, v)); };
  const size = () => { wW = cv.clientWidth; hH = cv.clientHeight; if (!wW) return; R.setSize(wW, hH, false); cam.aspect = wW / hH; wide = wW > 760; cam.fov = wide ? 42 : 56; if (wide) cam.setViewOffset(wW, hH, -wW * .17, 0, wW, hH); else cam.setViewOffset(wW, hH, 0, hH * .2, wW, hH); cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  const mix = (a, i, j, f, o) => o.copy(a[i]).lerp(a[j], f), eye = V(0, 0, 0), aim = V(0, 0, 0), t1 = V(0, 0, 0), t2 = V(0, 0, 0);
  function frame(dt) {
    time += dt; const w = want(); cur = cur === null || calm ? w : cur + (w - cur) * Math.min(1, dt * 7);
    const i = Math.max(0, Math.min(n - 1, Math.floor(cur))), j = Math.min(n - 1, i + 1), f = cur - i, e = f <= 0 ? f * .3 : i === n - 1 ? f * .6 : f * f * f * (f * (f * 6 - 15) + 10), u = i === n - 1 ? su[i] + e * .16 : su[i] + e * (f < 0 ? .16 : su[j] - su[i]), m = Math.max(0, Math.min(1, i === n - 1 ? 0 : e)), q = at(u);
    const d = (u - ub) * len, hop = calm ? 0 : .5 * Math.exp(-(d * d) / 1.1); car.position.copy(q.p).y = hop; car.rotation.y = Math.atan2(-q.f.x, -q.f.z); body.rotation.x = calm ? 0 : -d * hop * .5; body.position.y = calm ? 0 : Math.sin(time * 9) * .012; for (const k of wheels) k.rotation.x = -u * len / .36;
    const near = Math.pow(Math.abs(m - .5) * 2, 1.6); // 1 at a stop, 0 halfway
    t1.copy(q.p).addScaledVector(q.f, -11).addScaledVector(q.r, -5.5); t1.y = 5.6; t2.copy(q.p).addScaledVector(q.f, -9.5); t2.y = 4.2; eye.lerpVectors(t2, t1, near);
    t1.copy(q.p).addScaledVector(q.f, 4).addScaledVector(q.r, 3.4); t1.y = 2.5; t2.copy(q.p).addScaledVector(q.f, 7); t2.y = 1.3; aim.lerpVectors(t2, t1, near); if (!wide) { eye.addScaledVector(q.f, -4).y += 1.5; aim.addScaledVector(q.r, 1.6 * near); } cam.position.copy(eye); cam.lookAt(aim);
    mix(sky, i, j, m, S.background).convertLinearToSRGB(); S.fog.color.copy(S.background); mix(land, i, j, m, ground.material.color); mix(lit, i, j, m, sun.color); const dusk = i >= n - 2 ? (i === n - 1 ? 1 : m) : 0; stars.material.opacity = dusk; hemi.intensity = .62 - dusk * .12; clouds.visible = dusk < .7; clouds.position.x = calm ? 0 : Math.sin(time * .05) * 6;
    disc.position.set(cam.position.x + 62, 20 - u * 46, cam.position.z - 165); disc.visible = disc.position.y > -9;
    sun.position.copy(q.p).add(t1.set(-14, 26, 12)); sun.target.position.copy(q.p);
    if (!calm) { discs.forEach((k, a) => k.rotation.y += dt * (9 + a)); }
    { const k = Math.floor(time / 1.6) % 4, p = Math.sin(Math.min(1, (time / 1.6 % 1) * 1) * Math.PI), a = calm ? 0 : p * .3; head.rotation.set([a, 0, -a, 0][k], 0, [0, -a, 0, a][k]); sens.forEach((o, z) => { const on = !calm && z === k && p > .5; o.material.color.copy(on ? red : blk); o.material.emissive.copy(on ? red : off); }); }
    const s = Math.max(0, Math.min(n - 1, Math.round(cur))); if (s !== last) { last = s; links.forEach((l, z) => z === s ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current')); }
    R.render(S, cam);
  }
  const red = C(0xe0252f), blk = C(0x23233a), off = C(0x000000);
  links.forEach((l, i) => l.onclick = e => { e.preventDefault(); const h = stops[0].offsetHeight, t = id('trip').getBoundingClientRect().top + scrollY; scrollTo({ top: Math.max(0, t + (i + .5) * h - innerHeight / 2), behavior: calm ? 'auto' : 'smooth' }); });
  let on = false, prev = 0; const tick = t => { if (!on) return; frame(Math.min(.25, (t - prev) / 1000)); prev = t; requestAnimationFrame(tick); };
  const io = new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; prev = performance.now(); requestAnimationFrame(tick); } on = v; }); io.observe(id('view'));
} catch (e) { console.warn('3D journey unavailable', e); document.body.classList.add('flat'); }
