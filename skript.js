/* Pflegelaborblog, Designbeispiel. Ohne Fremdbibliothek, ohne Tracking.
   1. Hand + Baum/Zeichen (Canvas)  2. Zwei Hände  3. Flecken nach oben
   4. Menü, Blätter-Leiste, Einblenden, Blogfilter, Formular */
(function () {
  'use strict';
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // hand = Hand und Stamm, haupt = Blätter und Zeichen, grund = Hintergrund der Kopfbereiche
  var F = { navy: '#0B7780', petrol: '#F28C1E', tuerkis: '#0B7780', gold: '#2DD4C8', orange: '#12305A', papier: '#FFF1DF' };

  function klemme(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function weich(x) { x = klemme(x); return x * x * (3 - 2 * x); }
  function raus(x) { x = klemme(x); return 1 - Math.pow(1 - x, 3); }
  function phase(t, a, b) { return klemme((t - a) / (b - a)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function zufall(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- 1. Hand ---------- */
  // Weiche Kurve durch Punkte [x, y, Radius]
  function kurve(p) {
    var aus = [], n = p.length;
    for (var i = 0; i < n - 1; i++) {
      var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)];
      for (var k = 0; k < 16; k++) {
        var t = k / 16, r = [];
        for (var j = 0; j < 3; j++) r.push(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t));
        aus.push(r);
      }
    }
    aus.push(p[n - 1]);
    return aus;
  }
  function schlauch(c, punkte, farbe, rand) {
    var q = kurve(punkte);
    function male(plus) {
      c.beginPath();
      q.forEach(function (o) { c.moveTo(o[0] + o[2] + plus, o[1]); c.arc(o[0], o[1], o[2] + plus, 0, 7); });
      c.fill();
      for (var i = 1; i < q.length; i++) { c.lineWidth = (q[i][2] + plus) * 2; c.beginPath(); c.moveTo(q[i - 1][0], q[i - 1][1]); c.lineTo(q[i][0], q[i][1]); c.stroke(); }
    }
    c.lineCap = 'round';
    if (rand) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; male(rand); c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = c.strokeStyle = farbe; male(0);
  }
  function kette(x, y, laengen, winkel, radien) {
    var p = [[x, y, radien[0]]], w = 0;
    laengen.forEach(function (l, i) { w += winkel[i] * Math.PI / 180; x += Math.cos(w) * l; y += Math.sin(w) * l; p.push([x, y, radien[i + 1]]); });
    return p;
  }
  // auf = 0 Faust, 1 offen. Reihenfolge: kleiner Finger (hinten) bis Zeigefinger (vorn)
  var FINGER = [
    { x: 338, y: 484, l: [44, 32, 28], r: [15, 14, 12, 10], zu: [-72, -98, -78], offen: [-30, 10, 12] },
    { x: 348, y: 490, l: [56, 40, 32], r: [17, 16, 14, 11], zu: [-70, -98, -80], offen: [-20, 8, 10] },
    { x: 354, y: 498, l: [62, 44, 34], r: [18, 17, 15, 12], zu: [-68, -98, -82], offen: [-10, 5, 7] },
    { x: 354, y: 508, l: [58, 42, 32], r: [18, 17, 15, 12], zu: [-66, -98, -84], offen: [2, 1, 2] }
  ];
  function hand(c, auf, farbe, aermel, rand) {
    farbe = farbe || F.navy; aermel = aermel || F.petrol; if (rand === undefined) rand = 3.5;
    FINGER.forEach(function (f, i) {
      var t = weich(phase(auf, i * 0.1, 0.7 + i * 0.1));
      schlauch(c, kette(f.x, f.y, f.l, f.zu.map(function (z, k) { return mix(z, f.offen[k], t); }), f.r), farbe, rand);
    });
    // Unterarm und Handteller
    schlauch(c, [[40, 640, 44], [120, 580, 38], [186, 536, 33], [250, 518, 35], [310, 508, 31], [350, 503, 24]], farbe, 0);
    // Daumen
    var d = weich(phase(auf, 0.1, 0.8));
    schlauch(c, kette(212, 524, [52, 42, 32], [mix(-14, -44, d), mix(-8, 10, d), mix(12, 16, d)], [25, 19, 16, 12]), farbe, rand);
    schlauch(c, [[176, 545, 31], [206, 531, 30], [234, 519, 25]], farbe, 0);
    // Ärmel vom Kasack
    c.save(); c.translate(92, 600); c.rotate(-0.62);
    c.globalCompositeOperation = 'destination-out'; c.fillRect(26, -80, 5, 160); c.globalCompositeOperation = 'source-over';
    c.fillStyle = aermel; c.beginPath(); c.moveTo(-280, -66); c.lineTo(20, -51); c.quadraticCurveTo(27, -51, 27, -44); c.lineTo(27, 44); c.quadraticCurveTo(27, 51, 20, 51); c.lineTo(-280, 68); c.fill();
    c.restore();
  }

  /* Baum: Äste suchen sich den Weg zu Punkten in einem Herz */
  var baum = null;
  function imHerz(x, y) { var a = x * x + y * y - 1; return a * a * a - x * x * y * y * y <= 0; }
  function baumBauen() {
    var z = zufall(11), ziele = [], cx = 300, cy = 224, m = 150;
    while (ziele.length < 430) {
      var hx = z() * 2.5 - 1.25, hy = z() * 2.5 - 1.2;
      if (imHerz(hx, hy)) ziele.push([cx + hx * m, cy - hy * m]);
    }
    var k = [{ x: 288, y: 492, e: -1, d: 0 }];
    for (var i = 1; i <= 15; i++) k.push({ x: 288 + 12 * i / 15 + Math.sin(i / 2.6) * 4, y: 492 - i * 9.5, e: i - 1, d: i });
    for (var r = 0; r < 90 && ziele.length; r++) {
      var zug = {};
      ziele.forEach(function (p) {
        var b = 1e9, n = -1;
        for (var j = 8; j < k.length; j++) { var q = (k[j].x - p[0]) * (k[j].x - p[0]) + (k[j].y - p[1]) * (k[j].y - p[1]); if (q < b) { b = q; n = j; } }
        var l = Math.sqrt(b) || 1; (zug[n] = zug[n] || [0, 0]); zug[n][0] += (p[0] - k[n].x) / l; zug[n][1] += (p[1] - k[n].y) / l;
      });
      Object.keys(zug).forEach(function (n) {
        n = +n; var v = zug[n], l = Math.hypot(v[0], v[1]) || 1;
        var x = k[n].x + v[0] / l * 8, y = k[n].y + v[1] / l * 8;
        if (!k.some(function (o) { return Math.hypot(o.x - x, o.y - y) < 4; })) k.push({ x: x, y: y, e: n, d: k[n].d + 1 });
      });
      ziele = ziele.filter(function (p) { return !k.some(function (o) { return Math.hypot(o.x - p[0], o.y - p[1]) < 11; }); });
    }
    k.forEach(function (o) { o.g = 0; o.kinder = 0; });
    for (var a = k.length - 1; a > 0; a--) { if (!k[a].kinder) k[a].g = 1; k[k[a].e].g += k[a].g; k[k[a].e].kinder++; }
    var tief = 0; k.forEach(function (o) { tief = Math.max(tief, o.d); });
    var blaetter = [], farben = [F.gold, F.gold, F.petrol, F.tuerkis, F.gold, F.petrol, '#8FE3C0'];
    k.forEach(function (o, i) {
      if (i < 20 || o.g > 3) return;
      if (o.kinder && z() > 0.5) return;
      var e = k[o.e], w = Math.atan2(o.y - e.y, o.x - e.x);
      blaetter.push({ x: o.x, y: o.y, w: w + (o.kinder ? (z() < 0.5 ? -0.9 : 0.9) : 0), l: 14 + z() * 9, d: o.d / tief, f: farben[z() * farben.length | 0], s: z() * 6.28 });
    });
    baum = { k: k, b: blaetter, tief: tief };
  }
  function blatt(c, l) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, l * 0.42, 0, 0); c.fill(); }
  function maleBaum(c, t, wind, uhr) {
    if (!baum) baumBauen();
    var weit = t * 1.25 * baum.tief;
    c.strokeStyle = F.navy; c.lineCap = 'round';
    baum.k.forEach(function (o, i) {
      if (!i || o.d - 1 > weit) return;
      var e = baum.k[o.e], a = klemme(weit - o.d + 1);
      c.lineWidth = Math.min(19, 1.3 * Math.pow(o.g, 0.52)) * mix(0.45, 1, raus((weit - o.d) / 14));
      c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(mix(e.x, o.x, a), mix(e.y, o.y, a)); c.stroke();
    });
    baum.b.forEach(function (b) {
      var a = raus((t * 1.25 - b.d - 0.02) / 0.2); if (a <= 0) return;
      c.save(); c.translate(b.x, b.y); c.rotate(b.w + Math.sin(uhr * 2.4 + b.s + b.x / 60) * 0.22 * wind);
      c.fillStyle = b.f; blatt(c, b.l * a); c.restore();
    });
  }

  /* Was auf den Unterseiten in der Hand liegt (Mitte 0,0, etwa 200 breit) */
  var ZEICHEN = {
    herz: function (c) {
      c.fillStyle = F.petrol; c.beginPath(); c.moveTo(0, 92); c.bezierCurveTo(-74, 42, -100, 2, -100, -34); c.bezierCurveTo(-100, -66, -78, -86, -50, -86); c.bezierCurveTo(-28, -86, -10, -75, 0, -55);
      c.bezierCurveTo(10, -75, 28, -86, 50, -86); c.bezierCurveTo(78, -86, 100, -66, 100, -34); c.bezierCurveTo(100, 2, 74, 42, 0, 92); c.fill();
      c.fillStyle = F.papier; c.beginPath(); c.roundRect(-13, -46, 26, 82, 5); c.roundRect(-41, -18, 82, 26, 5); c.fill();
    },
    buch: function (c) {
      [-1, 1].forEach(function (s) {
        c.save(); c.scale(s, 1);
        c.fillStyle = F.petrol; c.beginPath(); c.moveTo(3, -56); c.quadraticCurveTo(52, -88, 118, -66); c.lineTo(118, 58); c.quadraticCurveTo(54, 40, 3, 74); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(3, -66); c.quadraticCurveTo(50, -98, 106, -78); c.lineTo(106, 44); c.quadraticCurveTo(50, 26, 3, 60); c.fill();
        c.strokeStyle = F.gold; c.lineWidth = 5; c.lineCap = 'round';
        for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20, -52 + i * 24); c.quadraticCurveTo(52, -68 + i * 24, i === 3 ? 62 : 90, (i === 3 ? -63 : -59) + i * 24); c.stroke(); }
        c.restore();
      });
    },
    blatt: function (c) {
      c.save(); c.rotate(-0.13); c.fillStyle = F.gold; c.beginPath(); c.roundRect(-76, -96, 140, 188, 8); c.fill(); c.restore();
      c.save(); c.rotate(0.06); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-64, -100, 140, 188, 8); c.fill();
      c.fillStyle = F.petrol; c.fillRect(-46, -80, 76, 12); c.fillStyle = '#D9DEE3'; c.fillRect(-46, -56, 104, 7); c.fillRect(-46, -40, 90, 7);
      c.strokeStyle = F.petrol; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(6, -14); c.lineTo(6, 44); c.moveTo(-20, 20); c.lineTo(6, 46); c.lineTo(32, 20); c.moveTo(-24, 68); c.lineTo(36, 68); c.stroke(); c.restore();
    },
    mikro: function (c) {
      c.fillStyle = F.orange; c.beginPath(); c.roundRect(-40, -104, 80, 128, 40); c.fill();
      c.strokeStyle = F.papier; c.lineWidth = 6; c.lineCap = 'round'; [-66, -44, -22].forEach(function (y) { c.beginPath(); c.moveTo(-18, y); c.lineTo(18, y); c.stroke(); });
      c.strokeStyle = F.petrol; c.lineWidth = 12; c.beginPath(); c.arc(0, -16, 64, 0.1, Math.PI - 0.1); c.moveTo(0, 50); c.lineTo(0, 88); c.moveTo(-36, 90); c.lineTo(36, 90); c.stroke();
    },
    team: function (c) {
      [[-74, 8, F.gold, 0.84], [74, 8, F.tuerkis, 0.84], [0, 0, F.petrol, 1]].forEach(function (p) {
        c.save(); c.translate(p[0], p[1]); c.scale(p[3], p[3]);
        c.globalCompositeOperation = 'destination-out'; form(7); c.globalCompositeOperation = 'source-over'; c.fillStyle = p[2]; form(0); c.restore();
      });
      function form(r) { c.beginPath(); c.arc(0, -52, 36 + r, 0, 7); c.fill(); c.beginPath(); c.roundRect(-58 - r, -4 - r, 116 + 2 * r, 92 + r, [58 + r, 58 + r, 12, 12]); c.fill(); }
    },
    stift: function (c) {
      c.save(); c.rotate(0.62); c.fillStyle = F.petrol; c.fillRect(-21, -76, 42, 138); c.fillStyle = F.orange; c.beginPath(); c.roundRect(-21, -112, 42, 32, [14, 14, 0, 0]); c.fill();
      c.fillStyle = '#EBD9BC'; c.beginPath(); c.moveTo(-21, 66); c.lineTo(21, 66); c.lineTo(0, 114); c.fill(); c.fillStyle = F.orange; c.beginPath(); c.moveTo(-7, 98); c.lineTo(7, 98); c.lineTo(0, 114); c.fill(); c.restore();
    }
  };

  function flaeche(cv, vb) {
    var c = cv.getContext('2d');
    function groesse() { var r = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; }
    groesse();
    return { c: c, groesse: groesse, start: function () {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      var s = Math.min(cv.width / vb[2], cv.height / vb[3]);
      c.setTransform(s, 0, 0, s, (cv.width - vb[2] * s) / 2 - vb[0] * s, cv.height - (vb[1] + vb[3]) * s);
    } };
  }

  document.querySelectorAll('canvas[data-hand]').forEach(function (cv) {
    var art = cv.dataset.hand, istBaum = art === 'baum', vb = istBaum ? [-40, 30, 600, 590] : [-40, 190, 580, 430];
    var fl = flaeche(cv, vb), beginn = null, wind = 0, laeuft = false, dauer = istBaum ? 3.4 : 2, letzte = 0;
    function bild(t, uhr) {
      fl.start(); var c = fl.c;
      if (istBaum) { maleBaum(c, mix(0.3, 1, weich(phase(t, 0.1, 1))), wind, uhr); }
      hand(c, phase(t, 0.03, istBaum ? 0.42 : 0.6));
      if (!istBaum) {
        var a = raus(phase(t, 0.4, 1));
        // eigene Ebene nötig, damit Aussparungen nicht in die Hand schneiden: Zeichen liegt hinter den Fingern
        if (a > 0) { c.save(); c.translate(292, mix(470, 340, a) + Math.sin(uhr * 1.6) * 5 * wind); c.scale(0.98 * a, 0.98 * a); c.globalAlpha = klemme(a * 2); ZEICHEN[art](c); c.restore(); }
      }
    }
    function takt(ms) {
      var s = ms / 1000; if (beginn === null) beginn = s;
      var t = klemme((s - beginn) / dauer), dt = Math.min(0.05, s - letzte); letzte = s;
      if (t >= 1) wind = Math.max(0, wind - dt / 5);
      bild(t, s);
      if (t < 1 || wind > 0.01) requestAnimationFrame(takt); else laeuft = false;
    }
    function los(neu) { if (ruhig) { bild(1, 0); return; } if (neu) { beginn = null; } wind = 1; if (!laeuft) { laeuft = true; requestAnimationFrame(takt); } }
    if (ruhig) bild(1, 0); else { bild(0, 0); setTimeout(function () { los(true); }, 120);
      // hält der Browser Animationen an (Fenster im Hintergrund), wird das Bild trotzdem fertig
      setInterval(function () { if (laeuft && performance.now() - letzte * 1000 > 500) { var s = performance.now() / 1000; if (beginn === null) beginn = s - 0.5; bild(klemme((s - beginn) / dauer), s); } }, 250); }
    addEventListener('resize', function () { fl.groesse(); if (!laeuft) bild(1, 0); });
    var knopf = cv.closest('button');
    if (knopf) { knopf.addEventListener('click', function () { los(true); }); knopf.addEventListener('pointerenter', function () { if (beginn !== null) los(false); }); }
  });

  /* ---------- 2. Zwei Hände, die sich beim Scrollen finden ---------- */
  document.querySelectorAll('canvas[data-haende]').forEach(function (cv) {
    var fl = flaeche(cv, [0, 0, 1000, 380]);
    function bild() {
      var r = cv.getBoundingClientRect(), t = ruhig ? 1 : weich(phase(innerHeight - r.top, r.height * 0.35, innerHeight * 0.62 + r.height * 0.3));
      fl.start(); var c = fl.c, weg = (1 - t) * 330;
      c.save(); c.translate(52 - weg, -262); hand(c, mix(0.25, 1, t), '#0B6570', '#F28C1E'); c.restore();
      c.save(); c.translate(948 + weg, 612); c.rotate(Math.PI); hand(c, mix(0.25, 1, t), '#ffffff', '#12305A'); c.restore();
    }
    bild(); addEventListener('scroll', function () { requestAnimationFrame(bild); }, { passive: true });
    addEventListener('resize', function () { fl.groesse(); bild(); });
  });

  /* ---------- Szene: Hand mit Megafon und Vögeln ---------- */
  function vogel(c, x, y, g, flug, farbe) {
    var h = Math.sin(flug) * 0.9;
    c.save(); c.translate(x, y); c.rotate(-0.22); c.scale(g, g); c.fillStyle = farbe;
    c.beginPath(); c.moveTo(-26, 3); c.quadraticCurveTo(-4, -9, 22, -5); c.lineTo(31, -2); c.quadraticCurveTo(12, 10, -10, 7); c.lineTo(-32, 11); c.fill();
    [[-6, 1], [3, 0.82]].forEach(function (f) { c.beginPath(); c.moveTo(f[0] - 7, 0); c.quadraticCurveTo(f[0] - 16, -26 * h * f[1], f[0] - 25, -46 * h * f[1]); c.quadraticCurveTo(f[0] + 9, -30 * h * f[1], f[0] + 13, 0); c.fill(); });
    c.restore();
  }
  function megafon(c, wackel) {
    c.save(); c.translate(338, 398); c.rotate(-0.36 + wackel);
    c.fillStyle = '#12305A'; c.beginPath(); c.roundRect(-13, 8, 26, 104, 10); c.fill();
    c.fillStyle = '#F28C1E'; c.beginPath(); c.moveTo(-96, -26); c.lineTo(20, -42); c.quadraticCurveTo(100, -58, 158, -118); c.lineTo(158, 106); c.quadraticCurveTo(100, 50, 20, 36); c.lineTo(-96, 22); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-40, -34); c.lineTo(-8, -38); c.lineTo(-8, 32); c.lineTo(-40, 28); c.fill();
    c.fillStyle = '#12305A'; c.beginPath(); c.roundRect(-116, -32, 26, 60, 9); c.fill();
    c.fillStyle = '#FFD19A'; c.beginPath(); c.ellipse(158, -6, 25, 113, 0, 0, 7); c.fill();
    c.fillStyle = '#B95606'; c.beginPath(); c.ellipse(161, -6, 17, 98, 0, 0, 7); c.fill();
    c.restore();
  }
  document.querySelectorAll('canvas[data-szene]').forEach(function (cv) {
    var c = cv.getContext('2d'), B, H, uhr = 6, kraft = 0, sichtbar = false, laeuft = false, vor = 0, z = zufall(5), voegel = [];
    for (var i = 0; i < 15; i++) voegel.push({ o: i / 15 + z() * 0.03, w: -0.95 + z() * 1.05, g: 0.55 + z() * 0.75, s: z() * 6, f: ['#0B7780', '#0B1F3A', '#ffffff', '#D96A0B', '#0B7780'][i % 5] });
    function groesse() { var r = Math.min(2, devicePixelRatio || 1); B = cv.clientWidth; H = cv.clientHeight; cv.width = B * r; cv.height = H * r; }
    function bild() {
      var r = cv.width / B, breit = B >= 1000, s = breit ? Math.min(H / 760, B / 1250) : Math.min(B / 640, 0.95), auf = cv.getBoundingClientRect(), t = ruhig ? 1 : raus(phase(innerHeight - auf.top, H * 0.2, H * 0.85));
      var tx = (breit ? B * 0.6 : B * 0.36) - 300 * s, ty = H - 628 * s + (1 - t) * 420 * s;
      c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, B, H);
      // erst Arm und Megafon (mit ausgeschnittenen Konturen), dann der Himmel dahinter
      c.save(); c.translate(tx, ty); c.scale(s, s); megafon(c, Math.sin(uhr * 9) * 0.012 * kraft); hand(c, 0, '#0B7780', '#ffffff'); c.restore();
      c.globalCompositeOperation = 'destination-over';
      var mx = tx + 486 * s, my = ty + 336 * s;
      voegel.forEach(function (v) {
        var u = (uhr * 0.075 + v.o) % 1, weg = Math.pow(u, 0.85) * Math.max(B * 0.62, 620) * t, g = v.g * Math.min(1, u * 4) * (breit ? 1.25 : 0.8);
        vogel(c, mx + Math.cos(v.w) * weg, my + Math.sin(v.w) * weg * 0.8 + Math.sin(uhr + v.s) * 9, g, uhr * (6 + v.g) + v.s, v.f);
      });
      c.fillStyle = '#ffffffa6';
      [[0.12, 0.13, 1], [0.52, 0.2, 0.7], [0.86, 0.1, 1.15], [0.3, 0.72, 0.8]].forEach(function (w, i) {
        var x = ((w[0] + uhr * 0.004 * (1 + i * 0.3)) % 1.3 - 0.12) * B, y = w[1] * H, g = w[2] * (breit ? 1 : 0.6);
        c.beginPath(); c.roundRect(x - 95 * g, y, 190 * g, 44 * g, 22 * g); c.arc(x - 25 * g, y + 4 * g, 38 * g, 0, 7); c.arc(x + 34 * g, y + 8 * g, 27 * g, 0, 7); c.fill();
      });
      c.globalCompositeOperation = 'source-over';
    }
    // läuft nur, solange die Szene zu sehen ist, und kommt etwa 15 Sekunden nach dem letzten Scrollen zur Ruhe
    function takt(ms) { var dt = Math.min(0.05, (ms - vor) / 1000); vor = ms; uhr += dt * Math.min(1, kraft * 3); kraft = Math.max(0, kraft - dt / 15); bild(); if (sichtbar && kraft > 0) requestAnimationFrame(takt); else laeuft = false; }
    function los() { if (ruhig || !sichtbar) return; kraft = 1; if (!laeuft) { laeuft = true; vor = performance.now(); requestAnimationFrame(takt); } }
    groesse(); bild();
    new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; los(); }).observe(cv);
    addEventListener('scroll', los, { passive: true }); addEventListener('resize', function () { groesse(); bild(); });
  });

  /* ---------- Lichtfäden: feine senkrechte Linien, über die langsam Licht wandert ---------- */
  // Unterseiten und Fuß bekommen die Fäden hier, ohne JavaScript bleibt der einfache Hintergrund
  [['.einstieg:not(.mitbild)', 'hell'], ['.fuss', 'nacht']].forEach(function (o) {
    document.querySelectorAll(o[0]).forEach(function (e) { var l = document.createElement('canvas'); l.className = 'licht'; l.dataset.licht = o[1]; l.setAttribute('aria-hidden', 'true'); e.insertBefore(l, e.firstChild); });
  });
  document.querySelectorAll('canvas[data-licht]').forEach(function (cv) {
    var nacht = cv.dataset.licht === 'nacht', c = cv.getContext('2d'), B, H, faeden, uhr = 0, kraft = 0, sichtbar = false, laeuft = false, vor = 0;
    var ton = nacht ? ['127,230,220', '127,230,220', '190,225,255', '255,255,255', '34,150,160'] : ['255,255,255', '255,255,255', '249,162,75', '127,230,220', '255,221,181'];
    function groesse() {
      var r = Math.min(2, devicePixelRatio || 1), z = zufall(nacht ? 21 : 8), x = 0; B = cv.clientWidth; H = cv.clientHeight; cv.width = B * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); faeden = [];
      while (x < B) {
        var w = [0.6, 0.8, 1, 1.2, 1.6, 2.4][z() * 6 | 0];
        faeden.push({ x: x, w: w, k: Math.pow(z(), 1.7), f: ton[z() * ton.length | 0], l: 0.45 + z() * 0.5, s: z() * 6.28, v: 0.25 + z() * 0.5, warm: z() < 0.045, o: z() });
        x += w + (nacht ? 0.2 : 1.2) + z() * (nacht ? 1.3 : 2.6);
      }
    }
    function bild() {
      c.clearRect(0, 0, B, H);
      // weicher Schein hinter den Fäden
      for (var i = 0; i < 6; i++) { var mx = B * (0.08 + i * 0.17 + 0.03 * Math.sin(uhr * 0.2 + i * 2)), br = 70 + 45 * (i % 3), sch = c.createRadialGradient(0, 0, 0, 0, 0, 1); sch.addColorStop(0, 'rgba(' + ton[i % ton.length] + ',' + (nacht ? 0.3 : 0.4) + ')'); sch.addColorStop(1, 'rgba(' + ton[i % ton.length] + ',0)'); c.save(); c.translate(mx, 0); c.scale(br, H * 0.55); c.fillStyle = sch; c.fillRect(-1, 0, 2, 1); c.restore(); }
      faeden.forEach(function (q) {
        // große Falten im Vorhang, dazu atmet jeder Faden für sich
        var falte = 0.5 + 0.5 * Math.sin(q.x / 92 + uhr * 0.35 + Math.sin(q.x / 230) * 2), an = (0.18 + 0.82 * falte) * (0.35 + 0.65 * q.k) * (0.8 + 0.2 * Math.sin(uhr * q.v + q.s)) * (nacht ? 0.95 : 0.9), lang = Math.min(0.98, q.l * (0.75 + 0.35 * falte));
        var g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(' + q.f + ',' + an.toFixed(3) + ')'); g.addColorStop(lang * 0.45, 'rgba(' + q.f + ',' + (an * 0.5).toFixed(3) + ')'); g.addColorStop(lang, 'rgba(' + q.f + ',0)');
        c.fillStyle = g; c.fillRect(q.x, 0, q.w, H);
        if (q.warm) { // einzelne warme Lichtpunkte gleiten langsam nach unten
          var m = ((q.o + uhr * 0.02) % 1.4 - 0.2) * H, h = H * 0.17, e = c.createLinearGradient(0, m - h, 0, m + h);
          e.addColorStop(0, 'rgba(249,162,75,0)'); e.addColorStop(0.5, nacht ? 'rgba(255,190,110,.95)' : 'rgba(201,95,8,.5)'); e.addColorStop(1, 'rgba(249,162,75,0)'); c.fillStyle = e; c.fillRect(q.x, m - h, 2, h * 2);
        }
      });
    }
    // bewegt sich nur, solange es zu sehen ist, und kommt nach dem letzten Scrollen zur Ruhe
    function takt(ms) { if (ms - vor > 30) { var dt = Math.min(0.06, (ms - vor) / 1000); vor = ms; uhr += dt * Math.min(1, kraft * 3); kraft = Math.max(0, kraft - dt / 15); bild(); } if (sichtbar && kraft > 0) requestAnimationFrame(takt); else laeuft = false; }
    function los() { if (ruhig || !sichtbar) return; kraft = 1; if (!laeuft) { laeuft = true; vor = performance.now(); requestAnimationFrame(takt); } }
    groesse(); bild();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; los(); }).observe(cv);
    addEventListener('scroll', los, { passive: true }); addEventListener('resize', function () { if (cv.clientWidth !== B || Math.abs(cv.clientHeight - H) > 90) { groesse(); bild(); } });
  });

  /* ---------- Hereinrollen von den Seiten, gekoppelt ans Scrollen ---------- */
  if (!ruhig) (function () {
    var teile = [];
    // wer, Richtung (-1 links, 1 rechts), Weg in Anteilen der Fensterbreite, Drehung in Grad
    function rein(wahl, seite, weg, dreh) { document.querySelectorAll(wahl).forEach(function (e, i) { teile.push({ e: e, s: seite === 0 ? (i % 2 ? 1 : -1) : seite, w: weg, d: dreh || 0, v: i % 5 * 0.025 }); }); }
    rein('.titel h2', -1, 0.34); rein('.titel > p', 1, 0.22);
    rein('.band h2 span:first-child', -1, 0.55); rein('.band h2 span:last-child', 1, 0.55); rein('.band p', -1, 0.3);
    rein('.aufmacher', -1, 0.16); rein('.weitere li', 1, 0.24);
    rein('.hoeren > img', -1, 0.6, -150); rein('.hoeren > div', 1, 0.22);
    rein('#downloads .zwei > div', -1, 0.26); rein('#ueber-mich .riss', -1, 0.36, -9); rein('#ueber-mich .zwei > div:last-child', 1, 0.24);
    rein('.links > div', -1, 0.22); rein('.schnitt .du', 1, 0.4, 24); rein('.szene h2 span', -1, 0.6);
    rein('.folgen li', 0, 0.12); rein('.pakete li > img', -1, 0.24, -14); rein('.pakete li > div', 1, 0.16);
    rein('.ablauf li', 1, 0.2); rein('.regeln li', 0, 0.1); rein('.schmal > h2, .mitte > h2, .weiterlesen h2', -1, 0.24); rein('.weiterlesen .karte', 1, 0.2); rein('.artikel figure, .artikel .callout, .artikel .erklaert', 0, 0.07);
    function lage(e) { var y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }
    function messen() { var ende = document.documentElement.scrollHeight - innerHeight; teile.forEach(function (t) { t.y = lage(t.e); var a = t.y - innerHeight * (1 - t.v), b = a + innerHeight * 0.42; if (b > ende) { a -= b - ende; b = ende; } t.a = a; t.b = b; }); rollen(); }
    function rollen() {
      var y = scrollY, B = Math.min(innerWidth, 1500), klein = innerWidth < 700 ? 0.6 : 1;
      teile.forEach(function (t) {
        // was beim Laden schon zu sehen ist, bleibt stehen
        var p = t.a <= 0 ? 1 : raus(phase(y, t.a, t.b)); if (p === t.p) return; t.p = p;
        t.e.style.transform = p === 1 ? '' : 'translateX(' + (t.s * t.w * klein * (1 - p) * B).toFixed(1) + 'px) rotate(' + (t.d * (1 - p)).toFixed(2) + 'deg)';
      });
    }
    var band = document.querySelector('.bilderband');
    function laufen() { if (!band) return; var r = band.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; band.style.transform = 'translateX(' + (-(band.scrollWidth - innerWidth) * phase(innerHeight - r.top, r.height * 0.3, innerHeight + r.height * 0.75)).toFixed(1) + 'px)'; }
    var offen = false;
    addEventListener('scroll', function () { if (offen) return; offen = true; requestAnimationFrame(function () { offen = false; rollen(); laufen(); }); }, { passive: true });
    addEventListener('resize', messen); addEventListener('load', messen);
    if (window.ResizeObserver) new ResizeObserver(messen).observe(document.body);
    // Tastatur: angesprungene Bilder im Band sichtbar machen
    if (band) band.addEventListener('focusin', function (e) { var a = e.target.getBoundingClientRect(), v = a.left < 0 ? 24 - a.left : a.right > innerWidth ? innerWidth - 24 - a.right : 0; if (v) band.style.transform = 'translateX(' + (new DOMMatrix(getComputedStyle(band).transform).m41 + v) + 'px)'; });
    messen(); laufen();
  })();
  else document.documentElement.classList.add('ruhig');

  /* ---------- 3. Flecken: grau, schwarz, blau, dann oben ---------- */
  function flecken(fertig) {
    var cv = document.createElement('canvas'); cv.className = 'flecken'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    var c = cv.getContext('2d'), B = cv.width = innerWidth, H = cv.height = innerHeight, z = zufall(Date.now());
    function satz(spalten, von, spanne) {
      var g = Math.max(B / spalten, 150), nx = Math.ceil(B / g) + 1, ny = Math.ceil(H / g) + 1, s = [];
      for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) {
        var rauh = [], n = 9; for (var q = 0; q < n; q++) rauh.push(0.84 + z() * 0.32);
        var x = (i + (z() - 0.5) * 0.7) * g, y = (j + (z() - 0.5) * 0.7) * g;
        // vom Knopf rechts aus breitet es sich aus
        var fern = Math.hypot(B - x, H * 0.5 - y) / Math.hypot(B, H * 0.5);
        s.push({ x: x, y: y, r: g * (1.12 + z() * 0.3), n: rauh, d: z() * 6.28, t: von + fern * spanne * 0.4 + z() * spanne * 0.6, tropfen: [z() * 6.28, 1.15 + z() * 0.35, 0.05 + z() * 0.09] });
      }
      return s;
    }
    function fleck(o, a) {
      var n = o.n.length, r = o.r * a, p = o.n.map(function (v, i) { var w = o.d + i / n * 6.2832; return [o.x + Math.cos(w) * r * v, o.y + Math.sin(w) * r * v]; });
      c.beginPath();
      for (var i = 0; i < n; i++) { var u = p[i], v = p[(i + 1) % n], m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; if (!i) { var l = p[n - 1]; c.moveTo((l[0] + u[0]) / 2, (l[1] + u[1]) / 2); } c.quadraticCurveTo(u[0], u[1], m[0], m[1]); }
      var tx = o.x + Math.cos(o.tropfen[0]) * r * o.tropfen[1], ty = o.y + Math.sin(o.tropfen[0]) * r * o.tropfen[1];
      c.moveTo(tx + r * o.tropfen[2], ty); c.arc(tx, ty, r * o.tropfen[2], 0, 7); c.fill();
    }
    var lagen = [['#8D959D', satz(7, 0, 0.42)], ['#0B0D11', satz(6, 0.26, 0.42)], ['#1C5C9E', satz(6, 0.56, 0.42)]], weg = satz(6, 1.42, 0.45);
    var t0 = null, oben = false;
    requestAnimationFrame(function takt(ms) {
      if (t0 === null) t0 = ms; var t = (ms - t0) / 1000;
      c.clearRect(0, 0, B, H);
      lagen.forEach(function (l) { c.fillStyle = l[0]; l[1].forEach(function (o) { var a = raus((t - o.t) / 0.38); if (a > 0) fleck(o, a); }); });
      if (t > 1.36) {
        if (!oben) { oben = true; fertig(); }
        c.globalCompositeOperation = 'destination-out'; weg.forEach(function (o) { var a = weich((t - o.t) / 0.42); if (a > 0) fleck(o, a); }); c.globalCompositeOperation = 'source-over';
      }
      if (t < 2.32) requestAnimationFrame(takt); else cv.remove();
    });
  }
  var hoch = document.querySelector('.hoch'), unterwegs = false;
  function sprung() { scrollTo({ top: 0, behavior: 'instant' }); var m = document.getElementById('anfang'); if (m) m.focus({ preventScroll: true }); }
  if (hoch) hoch.addEventListener('click', function () {
    if (ruhig) { sprung(); return; }
    if (unterwegs) return; unterwegs = true;
    flecken(function () { sprung(); setTimeout(function () { unterwegs = false; }, 950); });
  });

  /* ---------- 4. Bedienung ---------- */
  var leiste = document.querySelectorAll('.blaetter a'), stiel = document.querySelector('.blaetter .stiel i');
  function scrollen() {
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (hoch) { var an = y > Math.min(420, max * 0.3); hoch.classList.toggle('an', an); hoch.tabIndex = an ? 0 : -1; }
    var jetzt = -1;
    leiste.forEach(function (a, i) { var z = document.getElementById(a.hash.slice(1)); var da = z.getBoundingClientRect().top < innerHeight * 0.55; a.classList.toggle('gewachsen', da); if (da) jetzt = i; });
    leiste.forEach(function (a, i) { if (i === jetzt) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (stiel) stiel.style.transform = 'scaleY(' + (jetzt < 0 ? 0 : (jetzt + 0.5) / leiste.length) + ')';
  }
  addEventListener('scroll', scrollen, { passive: true }); addEventListener('resize', scrollen); scrollen();

  var kopf = document.querySelector('.kopf'), menue = document.querySelector('.menueknopf');
  function zu(offen) { kopf.classList.toggle('offen', offen); document.documentElement.classList.toggle('menue-offen', offen); menue.setAttribute('aria-expanded', offen); menue.querySelector('span').textContent = offen ? 'Zu' : 'Menü'; }
  menue.addEventListener('click', function () { zu(!kopf.classList.contains('offen')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && kopf.classList.contains('offen')) { zu(false); menue.focus(); } });
  matchMedia('(min-width: 1000px)').addEventListener('change', function (e) { if (e.matches) zu(false); });

  var zeigen = document.querySelectorAll('[data-auf]');
  if (ruhig || !('IntersectionObserver' in window)) zeigen.forEach(function (e) { e.classList.add('da'); });
  else { var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }); }, { threshold: 0.25 }); zeigen.forEach(function (e) { io.observe(e); }); }

  // Aufklappmenü „Über den Blog“
  var gruppe = document.querySelector('.gruppe');
  if (gruppe) {
    document.addEventListener('click', function (e) { if (!gruppe.contains(e.target)) gruppe.open = false; });
    gruppe.addEventListener('keydown', function (e) { if (e.key === 'Escape') { gruppe.open = false; gruppe.querySelector('summary').focus(); } });
  }

  // Laufende Wortzeilen: bewegen sich nur mit dem Scrollen
  var zeilen = document.querySelectorAll('.lauf p');
  if (!ruhig && zeilen.length) {
    var schieben = function () { zeilen.forEach(function (z, i) { var r = z.parentNode.getBoundingClientRect(); if (r.bottom > -50 && r.top < innerHeight + 50) z.style.transform = 'translateX(' + ((i % 2 ? -28 : 0) + (i % 2 ? 1 : -1) * phase(innerHeight - r.top, 0, innerHeight + r.height) * 28) + '%)'; }); };
    addEventListener('scroll', schieben, { passive: true }); schieben();
  }

  // Blog: Thema und Suche zusammen
  var chips = document.querySelectorAll('.chip[data-filter]'), suche = document.getElementById('suche'), stand = document.getElementById('treffer');
  if (chips.length) {
    var thema = new URLSearchParams(location.search).get('thema') || 'alle';
    var filtern = function () {
      var w = suche.value.trim().toLowerCase(), n = 0;
      chips.forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.filter === thema); });
      document.querySelectorAll('[data-rubrik]').forEach(function (p) { var ja = (thema === 'alle' || p.dataset.rubrik === thema) && p.textContent.toLowerCase().indexOf(w) > -1; p.hidden = !ja; if (ja) n++; });
      stand.textContent = n === 0 ? 'Kein Beitrag gefunden. Versuch ein anderes Wort oder wähle „Alle“.' : n === 1 ? '1 Beitrag' : n + ' Beiträge';
    };
    chips.forEach(function (k) { k.addEventListener('click', function () { thema = k.dataset.filter; filtern(); }); });
    suche.addEventListener('input', filtern); filtern();
  }

  var form = document.getElementById('kontakt');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault(); var f = form.elements;
    location.href = 'mailto:vollmer.steffen@icloud.com?subject=Pflegelaborblog&body=' + encodeURIComponent('Thema: ' + f.thema.value + '\n\n' + f.text.value.trim() + '\n\n' + f.name.value.trim());
  });

  /* Podcastfolge im Fenster öffnen, ohne JavaScript führt der Link zu Podigee */
  document.querySelectorAll('[data-folge]').forEach(function (a) {
    var d = document.getElementById(a.dataset.folge); if (!d || !d.showModal) return;
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); d.showModal(); d.scrollTop = 0; });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.hasAttribute('data-close')) d.close(); });
  });
})();
