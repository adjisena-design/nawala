/* The sound of falling without end: a Shepard glide. Eight sine tones an octave apart slide down together; each fades in at
   the top and out at the bottom, so the ear hears one tone that sinks for ever, as the picture does. Made in the browser. */
window.JATUH = (function () {
  'use strict';
  var A = window.AudioContext || window.webkitAudioContext, c, out, tones = [], on = false, hiss, N = 8;
  function start() {
    if (!A) return false;
    if (!c) {
      c = new A(); out = c.createGain(); out.gain.value = 0; var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; out.connect(lp); lp.connect(c.destination);
      for (var i = 0; i < N * 2; i++) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; g.gain.value = 0; o.connect(g); g.connect(out); o.start(); tones.push({ o: o, g: g }); }
      var L = c.sampleRate * 2, b = c.createBuffer(1, L, c.sampleRate), x = b.getChannelData(0), y = 0; for (i = 0; i < L; i++) { y = y * .97 + (Math.random() * 2 - 1) * .03; x[i] = y * 5; }
      var s = c.createBufferSource(); s.buffer = b; s.loop = true; hiss = c.createGain(); hiss.gain.value = 0; s.connect(hiss); hiss.connect(out); s.start();
    }
    c.resume(); on = true; out.gain.setTargetAtTime(.55, c.currentTime, .8); return true;
  }
  function stop() { on = false; if (c) out.gain.setTargetAtTime(0, c.currentTime, .3); }
  /* p: how deep we are (levels), v: how fast we fall (levels a second) */
  function set(p, v) {
    if (!on) return; var t = c.currentTime, i, j, k, f, a;
    for (j = 0; j < 2; j++) for (i = 0; i < N; i++) {           /* two voices, a fifth apart */
      k = (((i - p * .8 + (j ? .585 : 0)) % N) + N) % N; f = 34 * Math.pow(2, k); a = Math.pow(Math.sin(Math.PI * k / N), 3) * (j ? .05 : .09) * (1 + Math.min(1.2, Math.abs(v) * .8)) / (1 + k * .22);
      var T = tones[j * N + i]; if (T.k != null && Math.abs(T.k - k) > N / 2) { T.g.gain.setValueAtTime(0, t); T.o.frequency.setValueAtTime(f, t); } else { T.o.frequency.setTargetAtTime(f, t, .05); T.g.gain.setTargetAtTime(a, t, .08); } T.k = k;
    }
    hiss.gain.setTargetAtTime(Math.min(.5, Math.abs(v) * .4), t, .12);
  }
  /* a small bell when a level is reached */
  function bell(n) {
    if (!on) return; var t = c.currentTime + .02, f = 392 * Math.pow(2, [0, 2, 4, 7, 9][n % 5] / 12);
    [[1, .09], [2.01, .04], [3.02, .02]].forEach(function (p) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[1], t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 3.1); });
  }
  document.addEventListener('visibilitychange', function () { if (c) { if (document.hidden) c.suspend(); else if (on) c.resume(); } });
  return { start: start, stop: stop, set: set, bell: bell, on: function () { return on; } };
})();
