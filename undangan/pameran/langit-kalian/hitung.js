/* Langit Kalian: where everything in the sky really stands. JD is days (UT). Directions are unit vectors in the equator of the date.
   Sun and Moon after Meeus, "Astronomical Algorithms" (short series); planets from the mean elements of E. M. Standish (JPL).
   Checked on 29 Dec 2026 against JPL's DE421 for four dates between 2019 and 2027: Sun, Moon and planets within a fifth of a degree. */
window.HITUNG = (function () {
  'use strict';
  var R = Math.PI / 180, S = Math.sin, C = Math.cos;
  function vec(lon, lat) { return [C(lat) * C(lon), C(lat) * S(lon), S(lat)]; }
  function rx(v, a) { return [v[0], v[1] * C(a) - v[2] * S(a), v[1] * S(a) + v[2] * C(a)]; }
  function jd(ms) { return ms / 864e5 + 2440587.5; }
  function T(j) { return (j - 2451545) / 36525; }
  function sun(j) { var t = T(j), M = (357.52911 + 35999.05029 * t) * R, L = 280.46646 + 36000.76983 * t + 1.914602 * S(M) + .019993 * S(2 * M) + .00029 * S(3 * M); return rx(vec(L * R, 0), eps(t)); }
  function eps(t) { return (23.439291 - .0130042 * t) * R; }
  var ML = [[6.288774, 0, 0, 1, 0], [1.274027, 2, 0, -1, 0], [.658314, 2, 0, 0, 0], [.213618, 0, 0, 2, 0], [-.185116, 0, 1, 0, 0], [-.114332, 0, 0, 0, 2], [.058793, 2, 0, -2, 0], [.057066, 2, -1, -1, 0], [.053322, 2, 0, 1, 0], [.045758, 2, -1, 0, 0], [-.040923, 0, 1, -1, 0], [-.03472, 1, 0, 0, 0], [-.030383, 0, 1, 1, 0], [.015327, 2, 0, 0, -2]],
    MB = [[5.128122, 0, 0, 0, 1], [.280602, 0, 0, 1, 1], [.277693, 0, 0, 1, -1], [.173237, 2, 0, 0, -1], [.055413, 2, 0, -1, 1], [.046271, 2, 0, -1, -1], [.032573, 2, 0, 0, 1], [.017198, 0, 0, 2, 1]];
  function moon(j) {
    var t = T(j), L = 218.3164477 + 481267.88123421 * t, a = [297.8501921 + 445267.1114034 * t, 357.5291092 + 35999.0502909 * t, 134.9633964 + 477198.8675055 * t, 93.272095 + 483202.0175233 * t];
    function sum(P) { return P.reduce(function (s, p) { return s + p[0] * S((p[1] * a[0] + p[2] * a[1] + p[3] * a[2] + p[4] * a[3]) * R); }, 0); }
    return rx(vec((L + sum(ML)) * R, sum(MB) * R), eps(t));
  }
  /* a, e, i, L, long. of perihelion, node; and their change a century (J2000) */
  var EL = { bumi: [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0],
    merkurius: [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, .00000037, .00001906, -.00594749, 149472.67411175, .16047689, -.12534081],
    venus: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418],
    mars: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343],
    jupiter: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106],
    saturnus: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794] };
  function helio(n, t) {
    var e = EL[n].map(function (x, i) { return i < 6 ? x + EL[n][i + 6] * t : 0; }), M = (e[3] - e[4]) * R, E = M, k; for (k = 0; k < 8; k++) E -= (E - e[1] * S(E) - M) / (1 - e[1] * C(E));
    var x = e[0] * (C(E) - e[1]), y = e[0] * Math.sqrt(1 - e[1] * e[1]) * S(E), w = (e[4] - e[5]) * R, O = e[5] * R, i = e[2] * R, a = x * C(w) - y * S(w), b = x * S(w) + y * C(w);
    return [a * C(O) - b * C(i) * S(O), a * S(O) + b * C(i) * C(O), b * S(i)];
  }
  function planet(n, j) { var t = T(j), p = helio(n, t), q = helio('bumi', t), v = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], l = Math.hypot(v[0], v[1], v[2]); return mul(prec(j), rx([v[0] / l, v[1] / l, v[2] / l], 23.4392911 * R)); }
  /* precession from J2000: rows of a 3x3 matrix */
  function prec(j) { var t = T(j), z = .6406161 * t * R, y = .5567530 * t * R; z *= 1; return [[C(y) * C(z) * C(z) - S(z) * S(z), -C(y) * S(z) * C(z) - S(z) * C(z), -S(y) * C(z)], [C(y) * C(z) * S(z) + C(z) * S(z), -C(y) * S(z) * S(z) + C(z) * C(z), -S(y) * S(z)], [S(y) * C(z), -S(y) * S(z), C(y)]]; }
  function mul(m, v) { return [0, 1, 2].map(function (i) { return m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]; }); }
  function mm(a, b) { return a.map(function (r) { return [0, 1, 2].map(function (k) { return r[0] * b[0][k] + r[1] * b[1][k] + r[2] * b[2][k]; }); }); }
  /* equator of the date to the ground: x east, y north, z up */
  function ground(j, lat, lon) { var L = (280.46061837 + 360.98564736629 * (j - 2451545) + lon) * R, p = lat * R; return [[-S(L), C(L), 0], [-S(p) * C(L), -S(p) * S(L), C(p)], [C(p) * C(L), C(p) * S(L), S(p)]]; }
  function altaz(v) { return [Math.asin(v[2]) / R, (Math.atan2(v[0], v[1]) / R + 360) % 360]; }
  function lit(j) { var a = sun(j), b = moon(j); return (1 - (a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) / 2; }
  return { R: R, vec: vec, jd: jd, sun: sun, moon: moon, planet: planet, prec: prec, mul: mul, mm: mm, ground: ground, altaz: altaz, lit: lit };
})();
