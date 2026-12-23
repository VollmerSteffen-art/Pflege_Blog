/* Pflegelaborblog: Tagesquiz, gezeichneter Frühdienst, Zeitleiste. Speichert nichts, lädt nichts nach. */
(function () {
  'use strict';
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tagesquiz: Frage hängt nur vom Datum ab ---------- */
  function tagnummer(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function aehnlich(a, b) { // keine zwei Antworten, die beide stimmen könnten
    var w = function (s) { return s.toLowerCase().split(/[^a-zäöüß]+/).filter(function (x) { return x.length > 2; }); };
    return w(a).some(function (x) { return w(b).some(function (y) { return x.indexOf(y) > -1 || y.indexOf(x) > -1 || (x.length > 4 && x.slice(0, 4) === y.slice(0, 4)); }); });
  }
  function aufgabe(tag) {
    var Q = window.QUIZ, q = Q[tag % Q.length], s = tag * 7919 + 13;
    function zufall(n) { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 2147483648 * n); }
    var wahl = [q[1]], andere = Q.filter(function (x) { return x[2] === q[2] && x !== q; });
    while (wahl.length < 4 && andere.length) { var k = andere.splice(zufall(andere.length), 1)[0][1]; if (!wahl.some(function (a) { return aehnlich(a, k); })) wahl.push(k); }
    for (var i = wahl.length - 1; i > 0; i--) { var j = zufall(i + 1), h = wahl[i]; wahl[i] = wahl[j]; wahl[j] = h; }
    return { begriff: q[0], richtig: q[1], teil: q[2] === 'W', seite: q[3], hilfe: q[4], wahl: wahl };
  }
  window.quizAufgabe = aufgabe;
  document.querySelectorAll('[data-quiz]').forEach(function (k) {
    if (!window.QUIZ) return;
    var stand = 0, z = function (c) { return k.querySelector(c); };
    function neu() {
      var d = new Date(), t = tagnummer(d); if (t === stand) return; stand = t;
      var a = aufgabe(t), feld = z('.quizwahl'); feld.textContent = ''; z('.quizantwort').textContent = '';
      z('.quiztag').textContent = d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
      z('.quizfrage').textContent = a.teil ? 'Wofür steht der Wortteil „' + a.begriff + '“?' : 'Was bedeutet „' + a.begriff + '“?';
      z('.quizseite').textContent = ', S. ' + a.seite;
      a.wahl.forEach(function (w) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = w; feld.appendChild(b);
        b.addEventListener('click', function () {
          if (feld.classList.contains('fertig')) return; var ja = w === a.richtig; feld.classList.add('fertig');
          feld.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-disabled', 'true'); if (o.textContent === a.richtig) o.className = 'richtig'; else if (o === b) o.className = 'daneben'; });
          z('.quizantwort').textContent = (ja ? 'Richtig! ' : 'Nicht ganz. Richtig ist: ' + a.richtig + '. ') + (a.hilfe ? a.hilfe + ' ' : '') + 'Morgen wartet die nächste Frage.';
        });
      });
      feld.classList.remove('fertig');
    }
    neu(); setInterval(neu, 60000); document.addEventListener('visibilitychange', function () { if (!document.hidden) neu(); });
  });

  /* ---------- Frühdienst: senkrecht scrollen, waagerecht laufen ---------- */
  var sektion = document.querySelector('.dienst'), aufgaben = [];
  if (sektion && !ruhig) {
    sektion.classList.add('laeuft');
    var weg = sektion.querySelector('.dienstweg'), buehne = sektion.querySelector('.dienstbuehne'), reihe = sektion.querySelector('.raeume'), raeume = [].slice.call(reihe.children), n = raeume.length;
    var frau = sektion.querySelector('.laeuferin'), hand = frau.querySelector('.hand'), dinge = frau.querySelectorAll('.ding'), glied = function (c) { return frau.querySelector(c); };
    var b1 = glied('.eins'), b2 = glied('.zwei'), a1 = glied('.hinten'), a2 = glied('.vorn'), uhr = sektion.querySelector('.dienstuhr span'), std = sektion.querySelector('.std'), min = sektion.querySelector('.min'), sonne = sektion.querySelector('.sonne');
    var zeiten = raeume.map(function (r) { var t = r.dataset.zeit.split(':'); return +t[0] * 60 + +t[1]; }), zwei = function (x) { return (x < 10 ? '0' : '') + x; };
    aufgaben.push(function () {
      var r = weg.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return;
      var oben = parseFloat(getComputedStyle(buehne).top) || 0, p = Math.min(1, Math.max(0, (oben - r.top) / (r.height - buehne.offsetHeight))) * (n - 1);
      var i = Math.min(n - 2, Math.floor(p)), f = Math.min(1, Math.max(0, (p - i - 0.28) / 0.44)), e = f * f * (3 - 2 * f), ort = i + e; // in jedem Raum kurz stehen bleiben
      var b = raeume[0].getBoundingClientRect().width; reihe.style.transform = 'translateX(' + (buehne.clientWidth / 2 - b * (ort + 0.5)) + 'px)';
      var hub = Math.sin(f * Math.PI), s = Math.sin(f * Math.PI * 6) * 26 * Math.min(1, hub * 1.6);
      b1.setAttribute('transform', 'rotate(' + s + ' 390 308)'); b2.setAttribute('transform', 'rotate(' + -s + ' 410 308)');
      a1.setAttribute('transform', 'rotate(' + -s * 0.8 + ' 384 266)'); a2.setAttribute('transform', 'rotate(' + s * 0.3 + ' 418 266)'); hand.setAttribute('transform', 'rotate(' + s * 0.3 + ' 418 266)');
      frau.style.setProperty('--hub', -Math.abs(Math.sin(f * Math.PI * 6)) * 5 * hub + 'px');
      var da = Math.round(ort); raeume.forEach(function (x, k) { x.classList.toggle('da', k === da && hub < 0.75); }); dinge.forEach(function (x, k) { x.style.display = k === da ? '' : 'none'; });
      var m = Math.round(zeiten[i] + (zeiten[i + 1] - zeiten[i]) * e); uhr.textContent = zwei(Math.floor(m / 60)) + ':' + zwei(m % 60);
      std.setAttribute('transform', 'rotate(' + m / 2 % 360 + ' 20 20)'); min.setAttribute('transform', 'rotate(' + m % 60 * 6 + ' 20 20)');
      var q = ort / (n - 1); sonne.style.transform = 'translate(' + (8 + 78 * q) * buehne.clientWidth / 100 + 'px,' + (150 - Math.sin(Math.min(1, q * 1.15) * Math.PI / 2) * 138) + 'px)'; buehne.style.setProperty('--tag', Math.min(1, q * 2.4));
    });
    // Mit der Tabtaste zu einem Link in einem späteren Raum: dorthin scrollen
    reihe.addEventListener('focusin', function (e) { var k = raeume.indexOf(e.target.closest('li')), h = weg.offsetHeight - buehne.offsetHeight; if (k > -1 && !raeume[k].classList.contains('da')) scrollTo({ top: scrollY + weg.getBoundingClientRect().top - 76 + h * k / (n - 1), behavior: 'instant' }); buehne.scrollLeft = 0; });
  }

  /* ---------- Zeitleiste: Stamm wächst mit ---------- */
  var stamm = document.querySelector('.stamm b');
  if (stamm && !ruhig) aufgaben.push(function () { var r = stamm.parentNode.getBoundingClientRect(); stamm.style.transform = 'scaleY(' + Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height)) + ')'; });

  if (aufgaben.length) {
    var wartet = false, lauf = function () { wartet = false; aufgaben.forEach(function (a) { a(); }); }, bitte = function () { if (!wartet) { wartet = true; requestAnimationFrame(lauf); } };
    addEventListener('scroll', bitte, { passive: true }); addEventListener('resize', bitte); lauf();
  }
})();
