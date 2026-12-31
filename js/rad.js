/* Rad: zerlegt sich beim Scrollen in Reifen, Felge, Bremse und Fahrwerk */
(function () {
  'use strict';
  var st = document.querySelector('[data-rad]'); if (!st || !window.THREE) return;
  var T = THREE, cv = st.querySelector('canvas'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, re;
  try { re = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  st.classList.add('mit3d');
  re.toneMapping = T.ACESFilmicToneMapping; re.toneMappingExposure = 1.12;
  var sc = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 60), PI = Math.PI;

  /* Studiolicht als Umgebung */
  (function () {
    var e = new T.Scene(), box = new T.BoxGeometry(1, 1, 1);
    e.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: 0x8f979d, side: T.BackSide })));
    function l(c, k, p, s) { var m = new T.Mesh(box, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(p[0], p[1], p[2]); m.scale.set(s[0], s[1], s[2]); m.lookAt(0, 0, 0); e.add(m); }
    l(0xffffff, 9, [0, 11, 3], [12, 5, .2]); l(0xffffff, 5, [-11, 4, 6], [3, 9, .2]); l(0xffffff, 7, [10, 5, 5], [2, 9, .2]);
    l(0x10151a, 1, [0, -9, 0], [24, 24, .2]); l(0x14191e, 1, [3, 1, 13], [5, 6, .2]); l(0x4b8ecb, 2, [12, 0, -5], [5, 7, .2]);
    var g = new T.PMREMGenerator(re); sc.environment = g.fromScene(e, .02).texture; g.dispose();
  })();
  var sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-3, 6, 6); sc.add(sun);

  function M(c, m, r, x) { return new T.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, x || {})); }
  var alu = M(0xc4c9ce, 1, .3), aluD = M(0x5d656c, 1, .45), stahl = M(0xb4b9bd, 1, .3), guss = M(0x43494e, .75, .6), gummi = M(0x1b1e21, 0, .82), schwarz = M(0x14171a, .2, .6), orange = M(0xf07d1a, .1, .32), blau = M(0x3f86c8, .15, .34), chrom = M(0xf0f2f4, 1, .1);
  function mesh(g, m, p) { var x = new T.Mesh(g, m); if (p) p.add(x); return x; }
  /* Drehkörper um die Radachse (x) */
  function dreh(pts, seg) { var g = new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 96); g.rotateZ(-PI / 2); return g; }
  function zyl(r1, r2, h, s) { var g = new T.CylinderGeometry(r1, r2, h, s || 40); g.rotateZ(-PI / 2); return g; }
  function flach(sh, d, b, cs) { var g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: cs || 12 }); g.translate(0, 0, -d / 2); g.rotateY(PI / 2); return g; }

  var buehne = new T.Group(); sc.add(buehne);
  var reifen = new T.Group(), felge = new T.Group(), bremse = new T.Group(), werk = new T.Group(); [reifen, felge, bremse, werk].forEach(function (g) { buehne.add(g); });
  var reifenR = new T.Group(), felgeR = new T.Group(), scheibeR = new T.Group(); reifen.add(reifenR); felge.add(felgeR); bremse.add(scheibeR);

  /* Reifen mit Profilblöcken */
  (function () {
    var P = [], i, b = .3;
    P.push([.665, -.235], [.69, -.27], [.74, -.3], [.8, -.312], [.86, -.308], [.91, -.292], [.95, -.268], [.975, -.243]);
    var n = 46; for (i = 0; i <= n; i++) { var x = -.232 + .464 * i / n; P.push([1 - .018 * Math.pow(Math.abs(x) / .232, 3), x, 1]); }
    P.push([.975, .243], [.95, .268], [.91, .292], [.86, .308], [.8, .312], [.74, .3], [.69, .27], [.665, .235], [.655, .1], [.655, -.1], [.665, -.235]);
    var A = innerWidth < 800 ? 576 : 864, pos = [], idx = [], N = P.length;
    for (var a = 0; a <= A; a++) for (i = 0; i < N; i++) {
      var r = P[i][0], x2 = P[i][1];
      if (P[i][2]) {
        var ax = Math.abs(x2), rille = (ax > .045 && ax < .068) || (ax > .135 && ax < .156), w = a / A * 72 + (ax < .045 ? x2 * 5 : (x2 > 0 ? 1 : -1) * ax * 7), q = w - Math.floor(w);
        if (rille) r -= .032; else if (ax > .068 && q < .17) r -= .024; else if (ax <= .045 && q < .1) r -= .012;
      }
      var t = a / A * PI * 2; pos.push(x2, Math.cos(t) * r, Math.sin(t) * r);
    }
    for (a = 0; a < A; a++) for (i = 0; i < N - 1; i++) { var k = a * N + i; idx.push(k, k + 1, k + N, k + 1, k + N + 1, k + N); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    gummi.side = T.DoubleSide; mesh(g, gummi, reifenR);
    [[.775, .314], [.9, .299]].forEach(function (z) { var o = mesh(new T.TorusGeometry(z[0], .0045, 6, 160), gummi, reifenR); o.rotation.y = PI / 2; o.position.x = z[1]; });
    /* Schriftzug auf der Flanke */
    var c = document.createElement('canvas'); c.width = 4096; c.height = 128; var x3 = c.getContext('2d');
    x3.fillStyle = '#8b949b'; x3.font = '700 92px Archivo, Arial, sans-serif'; x3.textBaseline = 'middle'; x3.textAlign = 'center';
    if ('letterSpacing' in x3) x3.letterSpacing = '10px';
    x3.fillText('AUTO CENTER STEINHAUSEN', 1024, 66); x3.fillText('AUTO CENTER STEINHAUSEN', 3072, 66);
    var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    var rg = new T.BufferGeometry(), rp = [], uv = [], ri = [], R = 200;
    for (a = 0; a <= R; a++) { t = a / R * PI * 2; [[.805, .3155, 0], [.872, .3085, 1]].forEach(function (z) { rp.push(z[1], Math.cos(t) * z[0], Math.sin(t) * z[0]); uv.push(1 - a / R, z[2]); }); }
    for (a = 0; a < R; a++) { k = a * 2; ri.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); rg.setIndex(ri); rg.computeVertexNormals();
    mesh(rg, new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .7, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), reifenR);
  })();

  /* Felge: Tiefbett, Horn und fünf Doppelspeichen */
  (function () {
    var bett = dreh([[.655, -.25], [.672, -.245], [.672, -.232], [.645, -.215], [.63, -.12], [.585, -.06], [.585, .04], [.63, .1], [.645, .215], [.672, .232], [.672, .25], [.655, .258], [.632, .235], [.615, .11], [.57, .04], [.57, -.06], [.615, -.12], [.632, -.23], [.655, -.25]], 128);
    aluD.side = T.DoubleSide; mesh(bett, aluD, felgeR);
    mesh(new T.TorusGeometry(.655, .011, 10, 160), chrom, felgeR).rotation.y = PI / 2; felgeR.children[1].position.x = .25;
    var sh = new T.Shape(); sh.absarc(0, 0, .628, 0, PI * 2, false); var nabe = new T.Path(); nabe.absarc(0, 0, .165, 0, PI * 2, true); sh.holes.push(nabe);
    function fenster(ac, hi, ha, r0, r1) {
      var p = [], n = 44; for (var i = 0; i < n; i++) {
        var a = -i / n * PI * 2, c = Math.cos(a), s = Math.sin(a), u = Math.sign(c) * Math.pow(Math.abs(c), .42), v = Math.sign(s) * Math.pow(Math.abs(s), .42), f = (v + 1) / 2, w = ac + u * (hi + (ha - hi) * f), r = r0 + (r1 - r0) * f;
        p.push(new T.Vector2(Math.cos(w) * r, Math.sin(w) * r));
      } sh.holes.push(new T.Path(p));
    }
    for (var i = 0; i < 5; i++) { var a = i / 5 * PI * 2; fenster(a, .3, .375, .235, .578); fenster(a + PI / 5, .055, .105, .27, .565); }
    var g = new T.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelSize: .014, bevelThickness: .016, bevelSegments: 3, curveSegments: 100 }), p = g.attributes.position;
    for (i = 0; i < p.count; i++) { var r = Math.hypot(p.getX(i), p.getY(i)); p.setZ(i, p.getZ(i) + .055 + .2 * r); }
    g.computeVertexNormals(); g.rotateY(PI / 2); mesh(g, alu, felgeR);
    mesh(dreh([[0, .19], [.07, .188], [.082, .178], [.09, .15], [.17, .135], [.185, .1], [.185, 0], [0, 0]], 64), alu, felgeR);
    var k = mesh(zyl(.062, .062, .012, 48), blau, felgeR); k.position.x = .19;
    for (i = 0; i < 5; i++) { a = i / 5 * PI * 2 + PI / 5; var loch = mesh(zyl(.026, .026, .01, 24), schwarz, felgeR); loch.position.set(.137, Math.cos(a) * .128, Math.sin(a) * .128); var b = mesh(zyl(.017, .019, .04, 6), chrom, felgeR); b.position.set(.15, Math.cos(a) * .128, Math.sin(a) * .128); }
    var v = mesh(zyl(.008, .008, .07, 10), schwarz, felgeR); v.position.set(.25, 0, .6);
  })();

  /* Bremse: innenbelüftete, gelochte Scheibe mit Sattel */
  (function () {
    var sh = new T.Shape(), i, j; sh.absarc(0, 0, .5, 0, PI * 2, false); var h = new T.Path(); h.absarc(0, 0, .265, 0, PI * 2, true); sh.holes.push(h);
    for (i = 0; i < 24; i++) for (j = 0; j < 3; j++) { var a = (i + j * .33) / 24 * PI * 2, r = .325 + j * .058, q = new T.Path(); q.absarc(Math.cos(a) * r, Math.sin(a) * r, .0098, 0, PI * 2, true); sh.holes.push(q); }
    var pl = new T.ExtrudeGeometry(sh, { depth: .016, bevelEnabled: false, curveSegments: 90 }); pl.rotateY(PI / 2);
    var p1 = mesh(pl, stahl, scheibeR), p2 = mesh(pl, stahl, scheibeR); p1.position.x = .02; p2.position.x = -.036;
    var rippe = new T.InstancedMesh(new T.BoxGeometry(.042, .2, .009), guss, 48), m = new T.Matrix4(); for (i = 0; i < 48; i++) { a = i / 48 * PI * 2; m.makeRotationX(a); m.setPosition(0, Math.cos(a) * .385, Math.sin(a) * .385); rippe.setMatrixAt(i, m); } scheibeR.add(rippe);
    guss.side = T.DoubleSide; mesh(dreh([[.275, .03], [.255, .036], [.245, .1], [.235, .115], [.09, .115], [.085, .09], [.22, .09], [.225, .02], [.27, .01]], 72), guss, scheibeR);
    mesh(zyl(.075, .085, .09, 40), stahl, scheibeR).position.x = .13;
    for (i = 0; i < 5; i++) { a = i / 5 * PI * 2 + PI / 5; var b = mesh(zyl(.014, .014, .012, 12), schwarz, scheibeR); b.position.set(.118, Math.cos(a) * .165, Math.sin(a) * .165); }
    var sattel = new T.Group(); bremse.add(sattel); sattel.rotation.x = -.35;
    function sektor(r0, r1, w) { var s = new T.Shape(); s.absarc(0, 0, r1, PI - w, PI + w, false); s.absarc(0, 0, r0, PI + w, PI - w, true); return s; }
    var a1 = mesh(flach(sektor(.335, .545, .46), .055, .016, 40), orange, sattel), a2 = mesh(flach(sektor(.335, .545, .46), .055, .016, 40), orange, sattel); a1.position.x = .078; a2.position.x = -.078;
    var br = mesh(flach(sektor(.515, .55, .42), .15, .012, 40), orange, sattel); br.position.x = 0;
    [-.24, 0, .24].forEach(function (w) { var k = mesh(zyl(.05, .054, .03, 32), orange, sattel); k.position.set(.112, Math.sin(w) * .435, Math.cos(w) * .435); });
    [-.41, .41].forEach(function (w) { var k = mesh(zyl(.016, .016, .03, 6), chrom, sattel); k.position.set(.115, Math.sin(w) * .47, Math.cos(w) * .47); });
    [.044, -.044].forEach(function (x) { mesh(flach(sektor(.335, .49, .36), .012, 0, 30), schwarz, sattel).position.x = x; });
  })();

  /* Fahrwerk: Federbein, Radträger, Lenker, Antriebswelle */
  (function () {
    var x = -.27, y = function (g, m, h, px) { var o = new T.Mesh(g, m); o.position.set(px == null ? x : px, h, 0); werk.add(o); return o; };
    y(new T.CylinderGeometry(.062, .062, .78, 40), schwarz, .35); y(new T.CylinderGeometry(.068, .068, .05, 40), guss, -.02); y(new T.CylinderGeometry(.024, .024, .75, 24), chrom, 1.05);
    y(new T.CylinderGeometry(.2, .15, .035, 48), guss, .56); y(new T.CylinderGeometry(.15, .2, .04, 48), guss, 1.38); y(new T.CylinderGeometry(.09, .12, .09, 40), schwarz, 1.44); y(new T.CylinderGeometry(.03, .03, .1, 6), chrom, 1.52);
    var pts = [], n = 260, w = 5.6; for (var i = 0; i <= n; i++) { var t = i / n, a = t * w * PI * 2; pts.push(new T.Vector3(x + Math.cos(a) * .165, .59 + t * .76, Math.sin(a) * .165)); }
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 420, .023, 14), blau, werk);
    var gm = []; for (i = 0; i < 9; i++) gm.push([i % 2 ? .034 : .05, .74 + i * .03]); y(new T.LatheGeometry(gm.map(function (p) { return new T.Vector2(p[0], p[1]); }), 32), schwarz, 0);
    /* Radträger */
    var s = new T.Shape(); s.moveTo(-.12, -.34); s.lineTo(.12, -.34); s.quadraticCurveTo(.19, -.1, .15, .1); s.lineTo(.075, .3); s.lineTo(-.075, .3); s.lineTo(-.15, .1); s.quadraticCurveTo(-.19, -.1, -.12, -.34);
    mesh(flach(s, .07, .02, 16), guss, werk).position.x = -.2; mesh(zyl(.13, .15, .16, 48), guss, werk).position.x = -.12; mesh(zyl(.07, .07, .16, 40), stahl, werk).position.x = -.02;
    /* Querlenker */
    var q = new T.Shape(); q.moveTo(0, -.05); q.lineTo(-.95, -.36); q.lineTo(-.99, -.27); q.lineTo(-.42, .0); q.lineTo(-.99, .27); q.lineTo(-.95, .36); q.lineTo(0, .05); q.quadraticCurveTo(.05, 0, 0, -.05);
    var lg = new T.ExtrudeGeometry(q, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); lg.rotateX(PI / 2); mesh(lg, guss, werk).position.set(-.22, -.35, 0);
    [-.31, .31].forEach(function (z) { var b = mesh(new T.CylinderGeometry(.06, .06, .12, 28), schwarz, werk); b.rotation.x = PI / 2; b.position.set(-1.2, -.37, z); });
    mesh(new T.SphereGeometry(.05, 24, 16), chrom, werk).position.set(-.22, -.33, 0);
    /* Welle mit Faltenbalg */
    var f = []; for (i = 0; i <= 14; i++) f.push([(i % 2 ? .075 : .105) - i * .003, -.32 - i * .02]); schwarz.side = T.DoubleSide; mesh(dreh(f, 40), schwarz, werk); mesh(zyl(.034, .034, .75, 28), stahl, werk).position.x = -.92;
  })();

  /* Boden: Drehscheibe und weiche Schatten */
  var bl = document.createElement('canvas'); bl.width = bl.height = 256; var bx = bl.getContext('2d'), gr = bx.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(16,22,28,.82)'); gr.addColorStop(.35, 'rgba(16,22,28,.42)'); gr.addColorStop(1, 'rgba(16,22,28,0)'); bx.fillStyle = gr; bx.fillRect(0, 0, 256, 256);
  var bt = new T.CanvasTexture(bl);
  function schatten(w, l) { var m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, toneMapped: false }), buehne); m.rotation.x = -PI / 2; m.scale.set(w, l, 1); m.position.y = -.998; return m; }
  var s1 = schatten(1.5, 2.3), s2 = schatten(1.2, 1.7), s3 = schatten(1.1, 1.5);
  var teller = mesh(new T.RingGeometry(2.55, 2.566, 180), new T.MeshBasicMaterial({ color: 0x1d242b, transparent: true, opacity: .3, toneMapped: false }), buehne); teller.rotation.x = -PI / 2; teller.position.y = -.999;

  /* Zustände: Start, Reifen, Felge, Bremse, Fahrwerk, Fertig */
  var K = { rx: [0, 1.25, 1.25, 1.25, 1.25, 0], rz: [0, 0, -7, -7, -7, 0], fx: [0, 0, .75, .75, .75, 0], fz: [0, 0, 0, -7, -7, 0], bx: [0, 0, 0, 0, .75, 0], bz: [0, 0, 0, 0, -6, 0], wy: [5, 5, 5, 5, -.12, 5], zx: [0, .95, .65, 0, -.3, 0], zy: [.02, 0, 0, 0, .42, .02], d: [5.5, 6.5, 4.7, 3.9, 5.6, 5.9], g: [-.92, -.72, -1.02, -.98, -.5, -.98], h: [.55, .7, .35, .3, .55, .5] };
  function sm(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function L(a, i, f) { return a[i] + (a[Math.min(5, i + 1)] - a[i]) * f; }
  var W = 0, H = 0, z = 0, ziel = 0, laeuft = false, sicht = true, texte = [].slice.call(st.querySelectorAll('[data-step]')), weg = new T.Vector3(), oben = [];
  function mass() { var r = cv.parentNode.getBoundingClientRect(); W = r.width; H = r.height; re.setPixelRatio(Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.75)); re.setSize(W, H, false); cam.aspect = W / H; oben = texte.map(function (x) { return x.offsetTop; }); }
  function bild(t) {
    var ende = sm((t - .93) / .07), s = Math.min(5, t / .92 * 5), i = Math.min(4, Math.floor(s)), f = s - i, e = sm((f - .24) / .52), za = e, xa = e;
    if (i === 4) { za = sm((f - .12) / .44); xa = sm((f - .5) / .34); }
    var rz = L(K.rz, i, za), fz = L(K.fz, i, za), rollt = -7.5 * ende, dreh0 = -.25 - t * 1.4;
    reifen.position.set(L(K.rx, i, xa), 0, rz + rollt); felge.position.set(L(K.fx, i, xa), 0, fz + rollt); bremse.position.set(L(K.bx, i, xa), 0, L(K.bz, i, za) + rollt);
    reifenR.rotation.x = dreh0 + (rz + rollt); felgeR.rotation.x = dreh0 + (fz + rollt); scheibeR.rotation.x = dreh0 + rollt;
    var wy = L(K.wy, i, i === 4 ? sm(f / .4) : e); werk.position.y = wy; werk.visible = wy < 4.6;
    s1.position.x = reifen.position.x; s1.position.z = reifen.position.z; s2.position.x = felge.position.x; s2.position.z = felge.position.z; s3.position.x = bremse.position.x; s3.position.z = bremse.position.z;
    s2.material.opacity = Math.min(.5, Math.abs(felge.position.x - reifen.position.x) + Math.abs(fz - rz)); s3.material.opacity = Math.min(.45, Math.abs(bremse.position.x - felge.position.x) + Math.abs(bremse.position.z - fz - rollt));
    var g = L(K.g, i, e), hoch = W < 800, d = L(K.d, i, e) * (hoch ? Math.max(1.12, 1.02 * (H / W) / 1.75) * 1.22 : Math.max(1, 1.62 / (W / H))), h = L(K.h, i, e); teller.visible = !hoch; var frei = H * .6; if (hoch) { frei = L(oben, i, e); d = Math.max(d, L([2.3, 2.3, 1.6, 1.25, 2.3, 2.3], i, e) * H / (.48 * (frei - 34))); }
    buehne.rotation.y = g; weg.set(L(K.zx, i, e), L(K.zy, i, e), 0).applyAxisAngle(T.Object3D.DEFAULT_UP, g);
    cam.position.set(weg.x, weg.y + h, weg.z + d); cam.lookAt(weg.x, weg.y, weg.z);
    if (hoch) cam.setViewOffset(W, H, 0, H / 2 - frei / 2 - 8, W, H); else cam.setViewOffset(W, H, -W * .2, -H * .02, W, H);
    cam.updateProjectionMatrix(); re.render(sc, cam);
    texte.forEach(function (x, n) { var o = n === 0 ? 1 - sm((s - .22) / .2) : n === 5 ? sm((s - 4.62) / .2) : sm((s - n + .42) / .2) * (1 - sm((s - n - .22) / .2)); x.style.opacity = o.toFixed(3); x.style.transform = 'translateY(' + ((n > s ? 1 : -1) * (1 - o) * 26).toFixed(1) + 'px)'; x.style.visibility = o > .01 ? 'visible' : 'hidden'; });
    st.style.setProperty('--s', s.toFixed(3));
  }
  function takt() { z += (ziel - z) * .14; if (Math.abs(ziel - z) < .0004) z = ziel; bild(z); if (z !== ziel && sicht) requestAnimationFrame(takt); else laeuft = false; }
  function los() { if (!laeuft) { laeuft = true; requestAnimationFrame(takt); } }
  function lies() { var r = st.getBoundingClientRect(), h = r.height - innerHeight; ziel = h > 0 ? Math.max(0, Math.min(1, -r.top / h)) : 0; if (sicht) los(); }
  mass(); 
  if (reduce) { st.classList.add('ruhig'); mass(); var nur = function () { mass(); bild(0); }; nur(); addEventListener('resize', nur); return; }
  lies(); z = ziel; bild(z); if (document.fonts) document.fonts.ready.then(function () { mass(); los(); });
  addEventListener('scroll', lies, { passive: true }); addEventListener('resize', function () { mass(); los(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) lies(); }).observe(st);
  window.__rad = { jump: function (v) { ziel = z = v; bild(v); } };
})();
