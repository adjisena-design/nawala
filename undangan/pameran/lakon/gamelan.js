/* A small gamelan, made in the browser (no file to fetch): metal bars in a five-tone slendro-like scale, a gong, and the
   kecrek (metal plates) the puppeteer strikes. It suggests the sound; it is not a transcription of a real gending. */
window.GAMELAN = (function () {
  'use strict';
  var A = window.AudioContext || window.webkitAudioContext, c, out, wet, timer, next = 0, beat = 0, on = false;
  var N = [0, 1.02, 1.98, 3.03, 4];                               /* steps of about 240 cents, a little uneven on purpose */
  function hz(n) { var o = Math.floor(n / 5), k = ((n % 5) + 5) % 5; return 236 * Math.pow(2, o + N[k] / 5); }
  function bar(n, t, v, len) {
    var f = hz(n), g = c.createGain(); g.connect(out); g.connect(wet);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    [[1, 1], [1.006, .6], [2.74, .16]].forEach(function (p) { var o = c.createOscillator(), a = c.createGain(); a.gain.value = p[1]; o.frequency.value = f * p[0]; o.connect(a); a.connect(g); o.start(t); o.stop(t + len + .05); });
  }
  function gong(t, v) {
    [[61, 1], [61.7, .8], [122.6, .35], [183, .12]].forEach(function (p) { var o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(p[0] * 1.02, t); o.frequency.exponentialRampToValueAtTime(p[0], t + .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * p[1], t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + 5.5); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + 5.6); });
  }
  function kecrek(n) {
    if (!on) return; var i, t = c.currentTime + .01;
    for (i = 0; i < (n || 3); i++) { var L = c.sampleRate * .09, b = c.createBuffer(1, L, c.sampleRate), x = b.getChannelData(0), k; for (k = 0; k < L; k++) x[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / L, 3);
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 1.4; g.gain.value = .22; s.connect(f); f.connect(g); g.connect(out); s.start(t + i * .11); }
  }
  var LINE = [7, 6, 7, 5, 7, 6, 5, 4, 5, 6, 7, 6, 8, 7, 6, 5], B = .82;
  function plan() {
    while (next < c.currentTime + 1.2) {
      var n = LINE[beat % 16];
      bar(n - 5, next, .11, 2.6); bar(n, next, .035, 1.6);
      bar(n + 5, next + B * .5, .022, 1); bar(LINE[(beat + 1) % 16] + 5, next + B * .75, .018, .9); bar(n + 6, next + B * .25, .014, .8);
      if (beat % 16 === 0) gong(next, .2); else if (beat % 8 === 0) gong(next, .1);
      if (beat % 4 === 3) bar(LINE[beat % 16], next, .06, 3);
      next += B; beat++;
    }
  }
  function start() {
    if (!A) return false;
    if (!c) { c = new A(); out = c.createGain(); out.gain.value = .9; var lim = c.createDynamicsCompressor(); out.connect(lim); lim.connect(c.destination); wet = c.createGain(); wet.gain.value = .32; var dl = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(); dl.delayTime.value = .19; fb.gain.value = .46; lp.type = 'lowpass'; lp.frequency.value = 1800; wet.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(out); }
    c.resume(); on = true; next = c.currentTime + .15; clearInterval(timer); timer = setInterval(plan, 300); plan(); return true;
  }
  function stop() { on = false; clearInterval(timer); if (c) c.suspend(); }
  document.addEventListener('visibilitychange', function () { if (!c || !on) return; if (document.hidden) { clearInterval(timer); c.suspend(); } else { c.resume(); next = Math.max(next, c.currentTime + .1); timer = setInterval(plan, 300); } });
  return { start: start, stop: stop, kecrek: kecrek, note: function (n, v) { if (on) bar(n, c.currentTime + .01, v || .12, 2); }, gong: function () { if (on) gong(c.currentTime + .02, .3); }, on: function () { return on; } };
})();
