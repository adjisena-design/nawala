/* The sound of the train, made in the browser (no file): wheels over the joints of the rail in time with the speed, a low
   rumble, rain on the glass, the tunnel and a steam whistle. */
window.SUARA = (function () {
  'use strict';
  var A = window.AudioContext || window.webkitAudioContext, c, out, noise, rum, rain, lp, on = false, timer, next = 0, v = 0, room = 0;
  function loop(type, f, q) { var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q || .7; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(lp); s.start(0, Math.random() * 2); return g; }
  function clack(t, a, f) { var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 2.2; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.0001, t + .11); s.connect(b); b.connect(g); g.connect(lp); s.start(t, Math.random() * 2, .13);
    var o = c.createOscillator(), h = c.createGain(); o.frequency.setValueAtTime(88, t); o.frequency.exponentialRampToValueAtTime(46, t + .08); h.gain.setValueAtTime(a * .9, t); h.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(h); h.connect(lp); o.start(t); o.stop(t + .14); }
  function plan() { var beat; while (next < c.currentTime + .5) { if (v < .05) { next = c.currentTime + .2; break; } beat = .92 / Math.max(.25, v); [[0, .3, 420], [.13, .22, 360], [.42, .27, 460], [.55, .2, 390]].forEach(function (k) { clack(next + k[0] * beat, k[1] * Math.min(1, .45 + v * .5), k[2]); }); next += beat; } }
  function start() {
    if (!A) return false;
    if (!c) { c = new A(); out = c.createGain(); out.gain.value = .8; lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; var k = c.createDynamicsCompressor(); lp.connect(out); out.connect(k); k.connect(c.destination);
      noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); var x = noise.getChannelData(0), i; for (i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
      rum = loop('lowpass', 130); rain = loop('bandpass', 2100, .5); }
    c.resume(); on = true; next = c.currentTime + .1; clearInterval(timer); timer = setInterval(plan, 150); return true;
  }
  function stop() { on = false; clearInterval(timer); if (c) c.suspend(); }
  function set(speed, wet, tunnel) { v = speed; if (!on) return; var t = c.currentTime; rum.gain.setTargetAtTime((.16 + tunnel * .3) * Math.min(1, speed), t, .25); rain.gain.setTargetAtTime(.05 * wet * (1 - tunnel), t, .5); lp.frequency.setTargetAtTime(tunnel > .5 ? 1100 : 2600, t, .15); }
  function whistle() {
    if (!on) return; var t = c.currentTime + .02;
    [[0, .32], [.5, 1.15]].forEach(function (p) { [370, 466, 554, 740].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(), a = t + p[0]; o.type = 'triangle'; o.frequency.setValueAtTime(f * .94, a); o.frequency.exponentialRampToValueAtTime(f, a + .09); o.frequency.setValueAtTime(f, a + p[1]); o.frequency.exponentialRampToValueAtTime(f * .9, a + p[1] + .2); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.075 / (1 + i * .3), a + .07); g.gain.setValueAtTime(.07 / (1 + i * .3), a + p[1]); g.gain.exponentialRampToValueAtTime(.0001, a + p[1] + .28); o.connect(g); g.connect(out); o.start(a); o.stop(a + p[1] + .3); }); });
  }
  function punch() { if (on) { clack(c.currentTime + .01, .8, 1900); clack(c.currentTime + .09, .4, 900); } }
  document.addEventListener('visibilitychange', function () { if (!c || !on) return; if (document.hidden) { clearInterval(timer); c.suspend(); } else { c.resume(); next = c.currentTime + .1; timer = setInterval(plan, 150); } });
  return { start: start, stop: stop, set: set, whistle: whistle, punch: punch, on: function () { return on; } };
})();
