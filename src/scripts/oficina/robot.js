// @ts-nocheck
// Robot del escritorio. Es geometría en vivo, no parte de la foto: mira, habla y actúa cada respuesta.
// Ejes locales: x derecha del visitante, y arriba, z hacia el visitante. Unidades en metros.
window.crearRobot = function (T, still) {
  const dim = { value: 1 }, root = new T.Group(), mats = [], lin = c => new T.Color(c).convertSRGBToLinear();
  const mat = (color, rough = .4, metal = 0, emit = 0) => {
    const m = new T.MeshStandardMaterial({ color: lin(color), roughness: rough, metalness: metal });
    if (emit) { m.emissive = lin(color); m.emissiveIntensity = emit }
    // La página trabaja en valores sRGB; estos materiales calculan en lineal y convierten al final.
    m.onBeforeCompile = s => { s.uniforms.dim = dim; s.fragmentShader = 'uniform float dim;\n' + s.fragmentShader.replace('#include <colorspace_fragment>',
      'vec3 q_=gl_FragColor.rgb;q_=q_/(1.+max(vec3(0.),q_-.75)*.8);gl_FragColor.rgb=pow(max(q_,vec3(0.)),vec3(1./2.2))*dim;') };
    mats.push(m); return m;
  };
  // caja redondeada
  const rb = (w, h, d, r, n = 14) => {
    const g = new T.BoxGeometry(w, h, d, n, n, n), p = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
    r = Math.min(r, w / 2, h / 2, d / 2);
    // reparte los vértices para que las esquinas tengan suficientes caras
    const rep = (x, s) => { const u = x / (s / 2), a = Math.abs(u), k = s / 2 - r; return Math.sign(u) * (a < .4 ? a / .4 * k : k + r * Math.tan((a - .4) / .6 * Math.PI / 4)) };
    for (let i = 0; i < p.count; i++) {
      v.set(rep(p.getX(i), w), rep(p.getY(i), h), rep(p.getZ(i), d));
      c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
      v.sub(c).normalize(); N.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
    }
    return g;
  };
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o };
  const grp = (p, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o };
  const white = mat('#efe9df', .3), coral = mat('#c4502f', .42), dark = mat('#17171a', .16), rubber = mat('#2a2828', .7), brass = mat('#b4b5b9', .22, 1), glow = mat('#ffc27a', .5, 0, 1.3), paper = mat('#f1ece2', .85);
  const COL = ['#c4502f', '#2f5d8c', '#5d7a3e', '#d9a441', '#7a4a7c']; let ci = 0;

  // sombra de contacto
  const blob = (s, a) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, `rgba(4,4,5,${a})`); r.addColorStop(.45, `rgba(4,4,5,${a * .5})`); r.addColorStop(1, 'rgba(4,4,5,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const m = new T.Mesh(new T.PlaneGeometry(s, s * .8), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .0012; root.add(m); return m };
  const sh1 = blob(.42, .5), sh2 = blob(.21, .8);

  const bot = grp(root), hips = grp(bot, 0, .03);
  for (const s of [-1, 1]) add(bot, rb(.056, .03, .078, .014), rubber, s * .036, .015, .008);
  const body = add(hips, rb(.138, .118, .108, .044), coral, 0, .068);
  add(hips, new T.CylinderGeometry(.0235, .0235, .006, 40), brass, 0, .078, .053).rotation.x = Math.PI / 2;
  const chest = add(hips, new T.CylinderGeometry(.0175, .0175, .008, 40), glow, 0, .078, .0535); chest.rotation.x = Math.PI / 2;
  add(hips, new T.CylinderGeometry(.019, .023, .03, 32), rubber, 0, .134);
  const head = grp(hips, 0, .148);
  add(head, rb(.196, .138, .134, .054, 18), white, 0, .068);
  add(head, rb(.164, .104, .03, .015, 18), dark, 0, .068, .0575);
  for (const s of [-1, 1]) { const e = add(head, new T.CylinderGeometry(.026, .029, .016, 40), coral, s * .101, .068); e.rotation.z = -s * Math.PI / 2; add(head, new T.CylinderGeometry(.013, .013, .02, 32), brass, s * .103, .068).rotation.z = Math.PI / 2 }
  // cara dibujada
  const fc = document.createElement('canvas'); fc.width = 640; fc.height = 400; const f = fc.getContext('2d'), ft = new T.CanvasTexture(fc); ft.anisotropy = 8;
  add(head, new T.PlaneGeometry(.15, .09375), new T.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false }), 0, .068, .0732);
  let fk = '';
  const face = (mood, blink, mouth, lx, ly) => {
    const k = [mood, blink.toFixed(1), mouth.toFixed(1), lx.toFixed(2), ly.toFixed(2)].join(); if (k === fk) return; fk = k;
    f.clearRect(0, 0, 640, 400); f.fillStyle = f.strokeStyle = '#ffd9a3'; f.shadowColor = '#ff9a3c'; f.shadowBlur = 26; f.lineCap = 'round'; f.lineWidth = 24;
    const X = 320 + lx * 46, Y = 168 + ly * 30;
    for (const s of [-1, 1]) {
      const x = X + s * 128; f.beginPath();
      if (mood === 'feliz' || (mood === 'guiño' && s > 0)) { f.arc(x, Y + 24, 42, Math.PI * 1.12, Math.PI * 1.88); f.stroke() }
      else { const h = (mood === 'sorpresa' ? 66 : mood === 'piensa' && s < 0 ? 34 : 54) * Math.max(.09, 1 - blink), w = mood === 'sorpresa' ? 46 : 36; f.ellipse(x, Y, w, h, 0, 0, 7); f.fill() }
    }
    f.lineWidth = 15; f.beginPath();
    if (mouth > .06) { f.ellipse(X, Y + 118, 30, 6 + 25 * mouth, 0, 0, 7); f.fill() }
    else if (mood === 'piensa') { f.moveTo(X - 24, Y + 116); f.lineTo(X + 30, Y + 108); f.stroke() }
    else if (mood === 'sorpresa') { f.ellipse(X, Y + 118, 15, 19, 0, 0, 7); f.stroke() }
    else { f.arc(X, Y + 84, 42, Math.PI * .2, Math.PI * .8); f.stroke() }
    ft.needsUpdate = true;
  };
  // antenas intercambiables
  const top = grp(head, 0, .134), ANT = [grp(top), grp(top), grp(top)]; let ai = 0;
  add(ANT[0], new T.CylinderGeometry(.0028, .0036, .05, 12), brass, 0, .022); add(ANT[0], new T.SphereGeometry(.0125, 28, 20), glow, 0, .054);
  add(ANT[1], new T.CylinderGeometry(.0036, .0036, .034, 12), brass, 0, .016); const helix = grp(ANT[1], 0, .036); for (const s of [0, 1, 2]) { const b = grp(helix); b.rotation.y = s * 2.0944; add(b, rb(.07, .005, .02, .0025, 8), coral, .036).rotation.x = .3 } add(helix, new T.SphereGeometry(.0075, 20, 14), brass);
  add(ANT[2], new T.CylinderGeometry(.0036, .0036, .026, 12), brass, 0, .012); { const d = add(ANT[2], new T.SphereGeometry(.034, 36, 14, 0, 7, 0, 1.15), mat('#efe9df', .35), 0, .024, .006); d.material.side = T.DoubleSide; d.rotation.x = Math.PI + .95; d.position.set(0, .046, -.008); add(ANT[2], new T.SphereGeometry(.0065, 16, 12), glow, 0, .042, .016) }
  const ant = i => ANT.forEach((a, j) => a.visible = j === i); ant(0);
  // brazos: hombro > codo > mano
  const arm = s => { const a = grp(hips, s * .076, .108), up = add(a, new T.CapsuleGeometry(.0135, .034, 8, 20), white, 0, -.026); add(a, new T.SphereGeometry(.019, 28, 20), rubber); const e = grp(a, 0, -.054); add(e, new T.SphereGeometry(.0145, 24, 16), rubber); add(e, new T.CapsuleGeometry(.0135, .026, 8, 20), white, 0, -.026); const h = add(e, new T.SphereGeometry(.0205, 28, 20), coral, 0, -.056); h.scale.set(1, 1.1, .8); return { a, e, s } };
  const L = arm(-1), D = arm(1);

  // ---------- utilería que aparece con cada respuesta ----------
  const label = (txt, w = 512) => { const c = document.createElement('canvas'); c.width = w; c.height = 112; const x = c.getContext('2d'); x.font = '600 50px Figtree,sans-serif'; const tw = x.measureText(txt).width; x.fillStyle = 'rgba(18,19,20,.92)'; x.beginPath(); x.roundRect((w - tw) / 2 - 28, 12, tw + 56, 88, 20); x.fill(); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, 57); const t = new T.CanvasTexture(c); t.anisotropy = 8; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(w / 112 * .056, .056, 1); s.renderOrder = 5; return s };
  const tec = [grp(root), grp(root), grp(root)], cost = grp(root, 0, .125, .16), box = grp(cost);
  let ready = false;
  const gear = p => { const s = new T.Shape(), n = 9; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * 6.2832, r = i % 4 < 2 ? .036 : .027; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } const h = new T.Path(); h.absarc(0, 0, .012, 0, 6.2832, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: .012, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 3, curveSegments: 32 }); g.center(); return add(p, g, mat('#c9cacd', .45, .35)) };
  const props = () => { // se arma cuando la fuente ya cargó
    ready = true; Object.values(ESC).forEach(arma);
    const POS = [[-.27, .06, .1], [-.47, .1, .0], [-.68, .15, -.08]], TX = ['Automatización simple', 'Desarrollo', 'Infraestructura propia'], up = [.082, .1, .125];
    tec.forEach((g, i) => { g.position.set(...POS[i]); g.userData = { y: POS[i][1] }; const l = label(TX[i], 640); l.position.y = up[i]; g.add(l) });
    tec[0].userData.g = gear(tec[0]);
    { const m = [coral, white, mat('#2f5d8c', .4)];[[-.026, -.024], [.026, -.024], [0, .026]].forEach(([x, y], i) => add(tec[1], rb(.048, .046, .048, .008, 8), m[i], x, y)) }
    { add(tec[2], rb(.092, .17, .09, .01, 8), dark); for (let i = 0; i < 4; i++) { add(tec[2], rb(.076, .028, .006, .003, 6), rubber, 0, .057 - i * .038, .045); for (let j = 0; j < 3; j++) add(tec[2], new T.SphereGeometry(.0032, 10, 8), glow, -.028 + j * .011, .057 - i * .038, .049) } }
    add(box, rb(.09, .075, .07, .006, 8), mat('#d3d2cf', .8)); add(box, rb(.0915, .0765, .016, .003, 8), mat('#f3f2ef', .6));
  };
  // ---------- escenas de "Mi enfoque": el robot mueve piezas con las manos ----------
  // pz: [ancho, material, posición inicial, segundo en que aparece, { txt, h, d, r: giro inicial }]. mv: [pieza, brazo (-1 izq, 1 der), destino, inicio].
  const gris = mat('#77787c', .5), C0 = [0, .034, .112], ESC = {
    // Los sistemas que ya existen: no se agrega ninguno, se ordenan y quedan conectados (luz entre las piezas).
    sistemas: { fijo: (g, e) => { e.luz = [add(g, rb(.262, .0045, .049, .002, 4), glow, 0, .0575, .125), add(g, rb(.0045, .108, .049, .002, 4), glow, 0, .057, .125)] },
      pz: [['CRM', .205, .083, .13, .35], ['ERP', -.21, .083, .125, -.3], ['WhatsApp', .21, .029, .13, -.22], ['Planillas', -.205, .029, .13, .2]].map(([txt, x, y, z, r]) => [.128, white, [x, y, z], 0, { txt, h: .053, d: .046, r }]),
      mv: [[0, 1, [.066, .029, .125], .7], [1, -1, [-.066, .029, .125], 1.5], [2, 1, [.066, .0855, .125], 2.4], [3, -1, [-.066, .0855, .125], 3.2]] },
    pieza: { fijo: g => { add(g, rb(.178, .01, .062, .005, 8), dark, 0, .005, .112); for (const s of [-1, 1]) add(g, rb(.048, .048, .048, .008, 8), white, s * .054, .034, .112) },
      pz: [[.048, gris, C0, 0], [.048, coral, [-.2, .025, .06], 0]], mv: [[0, 1, [.2, .025, .06], .8], [1, -1, C0, 2]] },
    medida: { fijo: g => { add(g, rb(.13, .01, .062, .005, 8), dark, 0, .005, .112); for (const s of [-1, 1]) add(g, rb(.034, .05, .056, .007, 8), white, s * .044, .034, .112) },
      pz: [[.078, gris, [.21, .04, .06], 0], [.048, coral, [-.2, .025, .06], 0]], mv: [[0, 1, [0, .099, .112], .8], [0, 1, [.21, .04, .06], 2.7], [1, -1, C0, 3.7]] },
    crece: { fijo: () => { }, pz: [0, 1, 2, 3, 4].map(i => [.048, i % 2 ? white : coral, [.05, .025, .125], i * .95]), mv: [0, 1, 2, 3, 4].map(i => [i, 1, [.205, .025 + i * .047, .05], .6 + i * .95]) },
  };
  const DUR = .65, arc = (a, b, u, h) => { u = ease(u); return a.map((v, i) => v + (b[i] - v) * u + (i === 1 ? h * Math.sin(u * Math.PI) : 0)) };
  const letra = (o, txt, w, h, d) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'); x.font = '600 84px Figtree,sans-serif'; x.fillStyle = '#161718'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, c.height / 2 + 4); const t = new T.CanvasTexture(c); t.anisotropy = 8; add(o, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), 0, 0, d / 2 + .0006) };
  const arma = e => { e.g = grp(root); e.fijo(e.g, e); e.o = e.pz.map(([w, m, , , x = {}]) => { const h = x.h || w, d = x.d || w, o = add(e.g, rb(w, h, d, .008, 8), m); if (x.txt) letra(o, x.txt, w, h, d); const s = blob(w * 2.4, .6); e.g.add(s); o.userData.s = s; o.userData.h = h; o.userData.r = x.r || 0; return o }); e.fin = e.mv.at(-1)[3] + DUR };
  // Lugar de cada pieza y de cada mano en el segundo t.
  const escena = (e, t) => {
    const pos = e.pz.map(p => p[2]), giro = pos.map(() => 0), man = {};
    for (const [p, b, to, t0] of e.mv) {
      const u = (t - t0) / DUR, w = e.pz[p][0], m = man[b];
      if (u > 0) giro[p] = ease(u);
      if (u >= 1) { pos[p] = to; man[b] = { p: to, w, v: 1 - ease((t - t0 - DUR) / .35), f: t0 + DUR } }
      else if (u > 0) { pos[p] = arc(pos[p], to, u, .07); man[b] = { p: pos[p], w, v: 1, f: 1e9 } }
      else if (t > t0 - .4 && !(m && m.f > 1e8)) { const k = (t - t0 + .4) / .4; man[b] = m && t0 - m.f < .6 ? { p: arc(m.p, pos[p], (t - m.f) / (t0 - m.f), .05), w, v: 1, f: 1e9 } : { p: pos[p], w, v: ease(k), f: 1e9 } }
    }
    return { pos, giro, man };
  };
  const v1 = new T.Vector3(), v0 = new T.Vector3(0, -1, 0), q1 = new T.Quaternion();
  const agarra = (B, m) => { B.a.scale.y = 1; if (!m || m.v < .001) return; v1.set(m.p[0] - B.s * .076, m.p[1] - hips.position.y - .108, m.p[2]); const d = v1.length(); q1.setFromUnitVectors(v0, v1.normalize()); B.a.quaternion.slerp(q1, m.v); B.e.rotation.z *= 1 - m.v; B.a.scale.y = 1 + (Math.max(.8, (d - m.w * .5) / .118) - 1) * m.v };

  // hoja que sale de la bandeja
  const note = new T.Group(); { const c = document.createElement('canvas'); c.width = 840; c.height = 600; note.userData.c = c; const t = note.userData.t = new T.CanvasTexture(c); t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(.35, .25), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); note.add(m); root.add(note) }
  const drawNote = () => { const x = note.userData.c.getContext('2d'); x.fillStyle = '#f4eee2'; x.fillRect(0, 0, 840, 600); x.fillStyle = '#1f3a63'; x.font = '700 76px Caveat,cursive'; x.fillText('Para llevarte:', 60, 110); x.fillStyle = '#33323a'; x.font = '600 64px Caveat,cursive';['una mirada externa', 'de tus procesos'].forEach((s, i) => { const y = 230 + i * 115; x.font = '700 104px Caveat,cursive'; x.fillText(s, 60, y + 40) }); x.strokeStyle = '#b7352a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 425); x.quadraticCurveTo(330, 395, 620, 420); x.stroke(); note.userData.t.needsUpdate = true };

  // ---------- actuación ----------
  const P = { hy: 0, hp: 0, hr: 0, by: 0, jy: 0, la: .16, lf: 0, le: .25, ra: .16, rf: 0, re: .25 }, Q = { ...P };
  let act = 'nada', t0 = 0, talk = 0, now = 0, blinkAt = 2, look = [0, 0], poke = -9, scope = .5, spin = 0, spinTo = 0;
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }, back = x => { x = Math.max(0, Math.min(1, x)); const c = 1.7; return x === 0 ? 0 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2 };
  const color = new T.Color(lin(COL[0])), api = {
    root, body, mats, dim, get act() { return act }, get t() { return now - t0 },
    height: .4,
    hacer(a) { if (!ready) { props(); drawNote() } act = a; t0 = now; if (a === 'cambiar' && !still) { setTimeout(() => act === 'cambiar' && api.color(), 700); setTimeout(() => act === 'cambiar' && api.antena(), 1500) } },
    hablar(v) { talk = v }, mirar(x, y) { look = [x, y] }, alcance(v) { scope = v },
    toque() { poke = now }, color() { ci = (ci + 1) % COL.length; color.copy(lin(COL[ci])); if (!still) spinTo += Math.PI * 2 }, antena() { ai = (ai + 1) % 3; ant(ai); poke = now },
    redraw() { if (ready) drawNote() },
    tick(dt) {
      now += dt; const t = now - t0, s = Math.sin; let mood = 'normal';
      const q = Q; q.hy = look[0] * .75; q.hp = look[1] * .4; q.hr = 0; q.by = look[0] * .18; q.jy = 0; q.la = q.ra = .16 + (still ? 0 : .03 * s(now * 1.7)); q.lf = q.rf = 0; q.le = q.re = .25;
      if (act === 'saluda' && t < 2.6) { q.ra = 2.45; q.re = .5 + .45 * s(t * 11); mood = 'feliz'; q.hr = .1 }
      if (act === 'cambiar') { q.la = q.ra = .55 + .1 * s(now * 3); q.le = q.re = 1; mood = t < 2.4 ? 'sorpresa' : 'feliz' }
      if (act === 'tecnologia') { const i = Math.min(2, Math.floor((t - .3) / .95)); q.hy = t < 3.6 ? -.35 - .22 * Math.max(0, i) : q.hy; q.la = 1.15 + .22 * Math.max(0, i); q.le = .1; mood = t < 3.6 ? 'normal' : 'feliz' }
      if (act === 'costo') { const w = .2 + scope * .62; q.la = q.ra = w; q.lf = q.rf = -1.12; q.le = q.re = -.1; q.hp = .16; q.hy = look[0] * .25; mood = scope > .75 ? 'sorpresa' : t < 2 ? 'piensa' : 'normal' }
      if (act === 'nomatch') { if (t < 1.5) { q.la = 1.4; q.hy = -.5 } else { q.ra = 2.45; q.re = .5 + (t < 5 && !still ? .45 * s(t * 10) : 0) } mood = t < 1.5 ? 'normal' : t < 3 ? 'guiño' : 'feliz' }
      const E = ESC[act], es = E && escena(E, still ? 99 : t);
      if (E) {
        const fin = still || t > E.fin, h = es.man[1] && es.man[1].v > .3 ? es.man[1] : es.man[-1]; q.by = 0;
        if (!fin && h && h.v > .3) { q.hy = h.p[0] * 2.6; q.hp = .3 - h.p[1] * 1.3 } else if (!fin) q.hp = .2;
        mood = fin ? 'feliz' : 'normal';
        if (act === 'medida' && t > 1.4 && t < 2.6 && !still) { mood = 'sorpresa'; q.hy = .22 * s((t - 1.4) * 11) }
        if (fin && t < E.fin + 2.2 && !still) { q.la = act === 'crece' ? 2.4 : q.la; q.le = act === 'crece' ? .5 + .4 * s(t * 11) : q.le; q.jy = .03 * Math.max(0, s((t - E.fin) / .45 * Math.PI)) * (t < E.fin + .45 ? 1 : 0) }
      }
      const pk = now - poke; if (pk < .7) { q.jy = .045 * s(pk / .7 * Math.PI); mood = 'sorpresa' }
      if (talk) { q.hr += .035 * s(now * 5.1); q.hp += .03 * s(now * 7.3) }
      const k = still ? 1 : 1 - Math.exp(-dt * 9); for (const n in P) P[n] += (q[n] - P[n]) * (n === 'jy' ? 1 : k);
      spin += (spinTo - spin) * (still ? 1 : 1 - Math.exp(-dt * 7));
      bot.rotation.y = P.by + spin; bot.position.y = P.jy; const br = still ? 0 : s(now * 2.1) * .0018; hips.position.y = .03 + br; hips.scale.set(1 + P.jy * .6, 1 - P.jy * .5, 1);
      head.rotation.set(P.hp, P.hy - P.by * .5, P.hr, 'YXZ'); top.rotation.z = (still ? 0 : .06 * s(now * 3.3)) - P.hr;
      L.a.rotation.set(P.lf, 0, -P.la); D.a.rotation.set(P.rf, 0, P.ra); L.e.rotation.z = -P.le; D.e.rotation.z = P.re; helix.rotation.y += dt * 9; agarra(L, es && es.man[-1]); agarra(D, es && es.man[1]);
      coral.color.lerp(color, still ? 1 : 1 - Math.exp(-dt * 8));
      const b = 1 - P.jy * 9; sh2.material.opacity = b; sh1.material.opacity = .6 + b * .4;
      if (now > blinkAt + .16) blinkAt = now + 1.6 + Math.random() * 3.4; const bl = still ? 0 : now > blinkAt ? s((now - blinkAt) / .16 * Math.PI) : 0;
      face(mood, bl, talk ? Math.max(.08, Math.abs(s(now * 13) * .6 + s(now * 21) * .4)) : 0, Math.max(-1, Math.min(1, P.hy)) * .9, P.hp);
      glow.emissiveIntensity = 1.3 + (talk ? .5 * Math.abs(s(now * 9)) : 0) + (act === 'sistemas' && t > ESC.sistemas.fin && !still ? .9 * Math.abs(s(t * 2)) : 0);
      // utilería
      if (ready) for (const n in ESC) {
        const e = ESC[n]; e.g.visible = n === act; if (n !== act) continue;
        const v = still ? 1 : back(t / .45); e.g.scale.setScalar(Math.max(.001, v));
        if (e.luz) { const k = still ? 1 : ease((t - e.fin) / .5); e.luz.forEach(l => { l.visible = k > .01; l.scale.setScalar(Math.max(.001, k)) }) }
        e.o.forEach((o, i) => { const k = still ? 1 : back((t - e.pz[i][3]) / .4), p = es.pos[i]; o.visible = o.userData.s.visible = k > .01; o.scale.setScalar(Math.max(.001, k)); o.position.set(...p); if (n === 'medida' && !i && t > 1.45 && t < 2.7 && !still) o.rotation.z = .07 * s(t * 13); else o.rotation.z = 0; o.rotation.y = o.userData.r * (1 - es.giro[i]); const h = p[1] - o.userData.h / 2; o.userData.s.position.set(p[0], .0014, p[2]); o.userData.s.material.opacity = Math.max(0, 1 - h * 9) * .9 });
      }
      tec.forEach((g, i) => { const v = act === 'tecnologia' ? (still ? 1 : back((t - .3 - i * .95) / .5)) : 0; g.visible = v > .01; g.scale.setScalar(Math.max(.001, v * 1.25)); if (g.visible) { g.position.y = g.userData.y + .03 + (still ? 0 : .006 * s(now * 2 + i)); if (g.userData.g) g.userData.g.rotation.z += dt * 1.4 } });
      const cv = act === 'costo' ? (still ? 1 : back((t - .15) / .5)) : 0; cost.visible = cv > .01; const z = .6 + scope * 1.7; box.scale.x += (Math.max(.001, cv * z) - box.scale.x) * (still ? 1 : 1 - Math.exp(-dt * 12)); box.scale.y = box.scale.z = box.scale.x; box.rotation.y = still ? .3 : .3 + .15 * s(now * 1.3); cost.position.y = .045 + box.scale.x * .042; cost.position.z = .12 + box.scale.x * .035;
      const nv = act === 'nomatch' ? (still ? 1 : ease((t - .5) / 1.1)) : 0; note.visible = nv > .001; if (note.visible) { note.position.set(-.44 + .1 * nv, .05 + .19 * nv + (nv === 1 && !still ? .004 * s(now * 1.8) : 0), -.06 + .3 * nv); note.rotation.set(-1.5 * (1 - nv) - .06, .1 * nv, .1 * (1 - nv) + .035); note.scale.setScalar(.75 + .25 * nv) }
    }
  };
  return api;
};
