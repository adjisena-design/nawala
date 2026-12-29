/* Gending: bronze made in code. A key is struck metal: a few partials that do not fit a string's harmonic row, each dying at its own
   pace. The seven notes are laras pelog, written 1 to 7 as in Javanese notation (kepatihan). */
window.BUNYI = (function () {
  'use strict';
  var ac = null, out, F = [293, 314, 342.5, 400, 433, 461, 507];
  function on() { return !!ac; }
  function start() {
    if (ac) return true; var A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; var g = ac.createGain(); g.gain.value = .8; out.connect(g); g.connect(ac.destination);
    /* a wooden hall: short noise tail */
    var n = ac.createBuffer(2, ac.sampleRate * 1.8, ac.sampleRate), c, i; for (c = 0; c < 2; c++) { var b = n.getChannelData(c); for (i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 3.2); } var v = ac.createConvolver(), w = ac.createGain(); v.buffer = n; w.gain.value = .22; out.connect(v); v.connect(w); w.connect(g); return true;
  }
  function stop() { if (ac) { ac.close(); ac = null; } }
  function strike(f, at, vol, P) { var x = Math.max(ac.currentTime, at || 0), m = ac.createGain(); m.gain.value = vol; m.connect(out); P.forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * p[0]; a.gain.setValueAtTime(0, x); a.gain.linearRampToValueAtTime(p[1], x + (p[3] || .003)); a.gain.exponentialRampToValueAtTime(.0001, x + p[2]); o.connect(a); a.connect(m); o.start(x); o.stop(x + p[2] + .05); }); }
  var SARON = [[1, .5, 1.9], [1.004, .22, 1.7], [2.74, .26, .7], [5.37, .13, .28], [8.8, .06, .09]], SLENTHEM = [[1, .6, 3.4, .02], [2.02, .06, 1.2, .02]], KENONG = [[1, .5, 1.6], [1.52, .18, .9], [2.7, .12, .4]], GONG = [[1, .9, 6.5, .05], [1.021, .55, 6, .05], [1.98, .28, 3, .03], [2.71, .12, 1.8, .02], [3.6, .05, .7]];
  /* n: note 1 to 7 */
  function key(n, at, vol) { if (ac) strike(F[(n - 1) % 7], at, .34 * (vol || 1), SARON); }
  function low(n, at) { if (ac) strike(F[(n - 1) % 7] / 2, at, .3, SLENTHEM); }
  function high(n, at) { if (ac) strike(F[(n - 1) % 7] * 2, at, .07, KENONG); }
  function kenong(n, at) { if (ac) strike(F[(n - 1) % 7], at, .2, KENONG); }
  function gong(at, small) { if (ac) strike(small ? 98 : 61, at, small ? .32 : .55, GONG); }
  function drum(at, hi) { if (!ac) return; var x = Math.max(ac.currentTime, at || 0), o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(hi ? 330 : 135, x); o.frequency.exponentialRampToValueAtTime(hi ? 240 : 72, x + .08); a.gain.setValueAtTime(hi ? .10 : .24, x); a.gain.exponentialRampToValueAtTime(.0001, x + (hi ? .09 : .26)); o.connect(a); a.connect(out); o.start(x); o.stop(x + .3); }
  function now() { return ac ? ac.currentTime : performance.now() / 1000; }
  document.addEventListener('visibilitychange', function () { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return { on: on, start: start, stop: stop, key: key, low: low, high: high, kenong: kenong, gong: gong, drum: drum, now: now };
})();
