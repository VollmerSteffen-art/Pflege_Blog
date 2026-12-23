/* Tagesgruß oben auf der Startseite. Texte hier ändern.
   Zum Ansehen anderer Tage: index.html?tag=2027-03-28 oder mit Uhrzeit index.html?tag=2027-03-28T21 */
(function () {
  'use strict';
  var STAENDE = ['ersten', 'zweiten', 'dritten', 'vierten'], DIENST = ' Danke an alle, die heute Dienst haben.';

  // [Text, Bild, Farbe, was fliegt]
  function gruss(j, m, t, std) {
    var tag = nr(j, m, t), wt = new Date(tag * 864e5).getUTCDay(), o = tag - ostern(j), md = m * 100 + t;
    var advent4 = nr(j, 12, 24) - new Date(nr(j, 12, 24) * 864e5).getUTCDay(), advent = wt === 0 && tag <= advent4 && tag > advent4 - 28 ? 4 - (advent4 - tag) / 7 : 0;
    var land = function (name) { return ['Heute ist ' + name + '. Schönen Feiertag, und danke an alle im Dienst.', 'sonne', 'tuerkis', 'blatt']; };

    // Weihnachten und Jahreswechsel
    if (md >= 1221 && md <= 1223 && !advent) return ['Frohe Weihnachten wünsche ich dir schon jetzt, mit etwas Ruhe und lieben Menschen um dich.', 'tanne', 'petrol', 'schnee'];
    if (md === 1224) return ['Frohe Weihnachten! Ich wünsche dir einen schönen Heiligabend, auch wenn du heute arbeitest.', 'tanne', 'petrol', 'schnee'];
    if (md === 1225 || md === 1226) return ['Frohe Weihnachten!' + DIENST, 'tanne', 'petrol', 'schnee'];
    if (md >= 1227 && md <= 1230) return ['Ich wünsche dir ruhige Tage zwischen den Jahren.', 'stern', 'petrol', 'schnee'];
    if (md === 1231) return ['Guten Rutsch und frohes Feiern! Danke an alle, die heute Nacht Dienst haben.', 'feuer', 'nacht', 'konfetti'];
    if (md === 101) return ['Frohes neues Jahr! Ich wünsche dir Gesundheit und viele schöne Momente.', 'feuer', 'nacht', 'konfetti'];
    if (md === 106) return land('Heilige Drei Könige');

    // Tage, die sich nach Ostern richten
    if (o === -48) return ['Heute ist Rosenmontag. Viel Spaß allen, die feiern!', 'sonne', 'orange', 'konfetti'];
    if (o === -2) return ['Heute ist Karfreitag. Ich wünsche dir einen ruhigen Tag.', 'kerze', 'still', ''];
    if (o === -1) return ['Ich wünsche dir ein schönes Osterwochenende.', 'ei', 'tuerkis', 'blatt'];
    if (o === 0 || o === 1) return ['Frohe Ostern!' + DIENST, 'ei', 'tuerkis', 'blatt'];
    if (o === 39) return ['Heute ist Christi Himmelfahrt. Ich wünsche dir einen schönen Feiertag.' + DIENST, 'sonne', 'tuerkis', 'blatt'];
    if (o === 49 || o === 50) return ['Frohe Pfingsten!' + DIENST, 'blume', 'tuerkis', 'blatt'];
    if (o === 60) return land('in vielen Bundesländern Fronleichnam');

    // Feste Feiertage und Tage, die zur Pflege passen
    if (md === 214) return ['Heute ist Valentinstag. Schön, dass du da bist.', 'herz', 'orange', 'blatt'];
    if (md === 308) return ['Heute ist Weltfrauentag. Danke an alle Frauen, die in der Pflege arbeiten.', 'blume', 'orange', 'blatt'];
    if (md === 501) return ['Heute ist Tag der Arbeit. Ich wünsche dir einen schönen Feiertag.' + DIENST, 'blume', 'tuerkis', 'blatt'];
    if (md === 512) return ['Heute ist der Internationale Tag der Pflege. Danke, dass du für andere da bist.', 'herz', 'orange', 'konfetti'];
    if (m === 5 && wt === 0 && t > 7 && t < 15) return ['Alles Liebe zum Muttertag!', 'blume', 'orange', 'blatt'];
    if (md === 815) return land('in Teilen Deutschlands Mariä Himmelfahrt');
    if (md === 920) return land('in Thüringen Weltkindertag');
    if (md === 921) return ['Heute ist Welt-Alzheimertag. Danke an alle, die Menschen mit Demenz begleiten.', 'herz', 'orange', 'blatt'];
    if (md === 1003) return ['Heute ist Tag der Deutschen Einheit. Ich wünsche dir einen schönen Feiertag.' + DIENST, 'sonne', 'tuerkis', 'blatt'];
    if (md === 1031) return land('in vielen Bundesländern Reformationstag');
    if (md === 1101) return ['Heute ist Allerheiligen. Ich wünsche dir einen ruhigen Tag und Zeit zum Erinnern.', 'kerze', 'still', ''];
    if (m === 11 && wt === 3 && t > 15 && t < 23) return ['Heute ist Buß- und Bettag. Ich wünsche dir einen ruhigen Tag.', 'kerze', 'still', ''];
    if (advent) return ['Ich wünsche dir einen schönen ' + STAENDE[advent - 1] + ' Advent' + (md === 1206 ? ' und einen fröhlichen Nikolaustag.' : '.'), 'advent' + advent, 'petrol', 'schnee'];
    if (md === 1206) return ['Einen fröhlichen Nikolaustag wünsche ich dir!', 'stern', 'petrol', 'schnee'];

    // Ganz normale Tage
    if (std >= 21 || std < 5) return ['Ich wünsche dir eine gute Nacht und allen im Nachtdienst einen ruhigen Dienst.', 'mond', 'nacht', ''];
    if (wt === 0 || wt === 6) return ['Ich wünsche dir ein schönes Wochenende und allen im Dienst einen guten Arbeitstag.', 'sonne', 'tuerkis', 'blatt'];
    if (std >= 17) return ['Ich wünsche dir einen schönen Feierabend und allen im Spätdienst einen guten Dienst.', 'sonne', 'pfirsich', 'blatt'];
    if (wt === 1) return ['Ich wünsche dir einen guten Arbeitstag und einen guten Start in die Woche.', 'tasse', 'pfirsich', 'blatt'];
    if (wt === 5) return ['Ich wünsche dir einen guten Arbeitstag. Das Wochenende ist nah.', 'tasse', 'pfirsich', 'blatt'];
    return ['Ich wünsche dir einen guten Arbeitstag.', 'tasse', 'pfirsich', 'blatt'];
  }

  function nr(j, m, t) { return Date.UTC(j, m - 1, t) / 864e5; }
  // Ostersonntag nach der gregorianischen Osterformel
  function ostern(j) {
    var a = j % 19, b = Math.floor(j / 100), c = j % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, n = Math.floor((a + 11 * h + 22 * l) / 451), p = h + l - 7 * n + 114;
    return nr(j, Math.floor(p / 31), p % 31 + 1);
  }

  function strahlen(n, innen, aussen) { var s = ''; for (var i = 0; i < n; i++) { var w = i / n * 6.2832; s += '<path d="M' + (32 + Math.cos(w) * innen).toFixed(1) + ' ' + (32 + Math.sin(w) * innen).toFixed(1) + 'L' + (32 + Math.cos(w) * aussen).toFixed(1) + ' ' + (32 + Math.sin(w) * aussen).toFixed(1) + '" stroke="' + ['#F9A24B', '#7FE6DC', '#FFF1DF'][i % 3] + '"/>'; } return s; }
  function kerzen(n) {
    var s = '<path d="M4 56h56" stroke="#0E8F6E" stroke-width="7"/>';
    for (var i = 0; i < 4; i++) s += '<rect x="' + (6 + i * 14) + '" y="28" width="9" height="26" rx="2" fill="#F9A24B"/>' + (i < n ? '<path class="g-flamme" style="--v:' + i * 0.17 + 's" d="M' + (10.5 + i * 14) + ' 9q8 10 0 16q-8-6 0-16Z" fill="#FFE28A"/>' : '');
    return s;
  }
  var STERN = 'M32 6l7.6 16.6 18 2.2-13.3 12.4 3.5 17.9L32 46.2 16.2 55.1l3.5-17.9L6.4 24.8l18-2.2Z';
  var BILD = {
    tanne: '<rect x="28" y="50" width="8" height="10" fill="#8A5A2B"/><path d="M32 8L48 28H40L52 42H43L56 54H8L21 42H12L24 28H16Z" fill="#7FE6DC"/><g class="g-lichter" fill="#F9A24B"><circle cx="28" cy="26" r="3"/><circle cx="38" cy="33" r="3"/><circle cx="24" cy="39" r="3"/><circle cx="44" cy="48" r="3"/><circle cx="30" cy="49" r="3"/></g><circle cx="32" cy="8" r="4.5" fill="#FFE28A"/>',
    stern: '<path class="g-puls" d="' + STERN + '" fill="#FFE28A"/>',
    feuer: '<g class="g-knall" fill="none" stroke-width="4" stroke-linecap="round">' + strahlen(12, 10, 27) + '</g>',
    kerze: '<rect x="24" y="28" width="16" height="30" rx="3" fill="#fff" stroke="#0B6E78" stroke-width="2"/><path class="g-flamme" d="M32 5q11 13 0 21q-11-8 0-21Z" fill="#F9A24B"/>',
    ei: '<g class="g-wackel"><path d="M32 6C46 6 53 26 53 38a21 21 0 0 1-42 0C11 26 18 6 32 6Z" fill="#F9A24B"/><path d="M13 30l6-5 6 5 7-5 7 5 6-5 6 5M12 42l7-5 6 5 7-5 7 5 6-5 7 5" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>',
    blume: '<g class="g-dreh"><g fill="#F28C1E"><circle cx="32" cy="15" r="10"/><circle cx="48" cy="27" r="10"/><circle cx="42" cy="46" r="10"/><circle cx="22" cy="46" r="10"/><circle cx="16" cy="27" r="10"/></g><circle cx="32" cy="32" r="9" fill="#FFF1DF"/></g>',
    herz: '<path class="g-puls" d="M32 56C10 41 5 30 5 21a13.5 13.5 0 0 1 27-4 13.5 13.5 0 0 1 27 4c0 9-5 20-27 35Z" fill="#0B6E78"/>',
    sonne: '<g class="g-dreh" fill="none" stroke-width="5" stroke-linecap="round">' + strahlen(9, 22, 28).replace(/#7FE6DC|#FFF1DF|#F9A24B/g, '#C95F08') + '</g><circle cx="32" cy="32" r="14" fill="#C95F08"/>',
    mond: '<path d="M40 8a25 25 0 1 0 15 36A21 21 0 0 1 40 8Z" fill="#FFE28A"/><g class="g-lichter" fill="#fff"><circle cx="50" cy="18" r="2.5"/><circle cx="57" cy="30" r="2"/><circle cx="45" cy="29" r="2"/></g>',
    tasse: '<path d="M10 28h34v14a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14Z" fill="#0B6E78"/><path d="M44 32h4a7 7 0 0 1 0 14h-5" fill="none" stroke="#0B6E78" stroke-width="5"/><g fill="none" stroke="#C95F08" stroke-width="4" stroke-linecap="round"><path class="g-dampf" d="M20 21q-5-5 0-9t0-8"/><path class="g-dampf" style="--v:.4s" d="M33 21q-5-5 0-9t0-8"/></g>'
  };

  var wunsch = /[?&]tag=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d))?/.exec(location.search), z;
  if (wunsch) z = [+wunsch[1], +wunsch[2], +wunsch[3], wunsch[4] ? +wunsch[4] : 10];
  else {
    // immer deutsche Zeit, egal wo das Gerät steht
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    z = [p.year, p.month, p.day, p.hour];
  }
  window.tagesgruss = gruss;
  var kasten = document.querySelector('.tagesgruss'); if (!kasten) return;
  var g = gruss.apply(null, z), flug = '';
  if (g[3]) for (var i = 0; i < 22; i++) flug += '<i style="left:' + (i * 4.6 + (i * 37 % 10) / 4).toFixed(1) + '%;--v:' + (i * 53 % 40 / 10).toFixed(1) + 's;--d:' + (4 + i * 29 % 30 / 10).toFixed(1) + 's;--g:' + (0.7 + i * 17 % 7 / 10).toFixed(1) + ';--f:var(--' + ['orange', 'tuerkis', 'weiss'][i % 3] + ')"></i>';
  kasten.className = 'tagesgruss gruss-' + g[2] + (g[3] ? ' flug-' + g[3] : '');
  kasten.querySelector('.gruss-flug').innerHTML = flug;
  kasten.querySelector('svg').innerHTML = /^advent/.test(g[1]) ? kerzen(+g[1].slice(6)) : BILD[g[1]];
  kasten.querySelector('p').textContent = g[0];
})();
