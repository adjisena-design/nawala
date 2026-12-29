/* What comes out of the radio, made in the browser: the hiss between stations, the whistle of a carrier that is nearly tuned in,
   and one song (our own) that every station plays in its own year: plucked in the rain, thin down a telephone wire, on a house
   organ, by a wedding band, and slowly on an old piano. Only the announcer is recorded (v/1.mp3 to v/5.mp3). */
window.SUARA = (function () {
  'use strict';
  var A = window.AudioContext || window.webkitAudioContext, c, master, am, hiss, whis, whisG, rain, crowd, song, on = false, timer, next = 0, i = 0, at = -1, VO = [], now = null, an, buf;
  /* melody and chords, one number an eighth note, eight bars of three */
  var MEL = [67, 0, 72, 76, 0, 74, 72, 0, 69, 72, 0, 0, 69, 0, 74, 77, 0, 76, 74, 0, 71, 74, 0, 0, 79, 0, 76, 72, 0, 76, 77, 0, 74, 69, 0, 72, 71, 0, 67, 74, 0, 71, 72, 0, 0, 0, 0, 0];
  var CH = [[48, 64, 67], [45, 64, 69], [50, 65, 69], [43, 65, 71], [48, 64, 67], [41, 65, 69], [43, 65, 71], [48, 64, 67]];
  var BAND = [{ b: .3, w: 'triangle', d: .5, v: .16, o: 12 }, { b: .33, w: 'sine', d: .9, v: .16, o: 12 }, { b: .36, w: 'square', d: 0, v: .035, o: 0 }, { b: .24, w: 'sawtooth', d: 0, v: .05, o: 0 }, { b: .46, w: 'triangle', d: 1.7, v: .2, o: 0 }];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function note(m, t, len, S, k) { var o = c.createOscillator(), g = c.createGain(), v = S.v * k; o.type = S.w; o.frequency.value = hz(m); o.detune.value = Math.random() * 8 - 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (S.d ? .006 : .04)); if (S.d) g.gain.exponentialRampToValueAtTime(.0005, t + S.d); else { g.gain.setValueAtTime(v, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len); } o.connect(g); g.connect(song); o.start(t); o.stop(t + (S.d || len) + .03); }
  function plan() {
    if (at < 0) { next = c.currentTime + .05; return; } var S = BAND[at];
    while (next < c.currentTime + .7) { var n = MEL[i % 48], bar = CH[Math.floor(i / 6) % 8], b = i % 6; if (n) note(n + S.o, next, S.b * 1.8, S, 1); if (b === 0) note(bar[0], next, S.b * 1.6, S, .8); if (b === 2 || b === 4) { note(bar[1], next, S.b, S, .42); note(bar[2], next, S.b, S, .42); } next += S.b; i++; }
  }
  function loop(f, type, g0) { var s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; q.type = type; q.frequency.value = f; g.gain.value = g0; s.connect(q); q.connect(g); s.start(); return g; }
  function read(u) { if (u.slice(0, 5) === 'data:') { var b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length), k; for (k = 0; k < b.length; k++) a[k] = b.charCodeAt(k); return Promise.resolve(a.buffer); } return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }); }
  function voice(n, u) { if (!c || VO[n]) return; VO[n] = 1; read(u).then(function (a) { c.decodeAudioData(a, function (b) { VO[n] = b; if (at === n) speak(); }, function () {}); }, function () { VO[n] = 0; }); }
  function hush() { if (now) { try { now.stop(); } catch (e) {} now = null; } }
  function speak() { hush(); if (!on || at < 0 || !VO[at] || VO[at] === 1) return; var s = c.createBufferSource(), t = c.currentTime; s.buffer = VO[at]; s.connect(am.v); s.start(t + .5); song.gain.setTargetAtTime(.32, t, .3); s.onended = function () { if (now === s) { now = null; song.gain.setTargetAtTime(1, c.currentTime, .8); } }; now = s; }
  function start() {
    if (!A) return false;
    if (!c) {
      c = new A(); master = c.createGain(); an = c.createAnalyser(); an.fftSize = 256; master.connect(an); master.connect(c.destination); buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); var x = buf.getChannelData(0), k; for (k = 0; k < x.length; k++) x[k] = Math.random() * 2 - 1;
      /* everything that is broadcast passes the small speaker: no deep tones, no high ones, a little too loud */
      var hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), sh = c.createWaveShaper(), cv = new Float32Array(257); for (k = 0; k < 257; k++) cv[k] = Math.tanh((k / 128 - 1) * 1.8) / 1.1; sh.curve = cv; hp.type = 'highpass'; hp.frequency.value = 260; lp.type = 'lowpass'; lp.frequency.value = 3900;
      am = { g: c.createGain(), v: c.createGain() }; am.g.gain.value = 0; am.v.gain.value = .75; song = c.createGain(); song.connect(am.g); am.v.connect(am.g); am.g.connect(hp); hp.connect(lp); lp.connect(sh); sh.connect(master);
      rain = loop(1400, 'lowpass', 0); rain.connect(am.g); crowd = loop(620, 'bandpass', 0); crowd.connect(am.g); hiss = loop(2400, 'bandpass', 0); hiss.connect(master);
      whis = c.createOscillator(); whisG = c.createGain(); whisG.gain.value = 0; whis.connect(whisG); whisG.connect(master); whis.start();
    }
    c.resume(); on = true; next = c.currentTime + .1; clearInterval(timer); timer = setInterval(plan, 250); speak(); return true;
  }
  function stop() { on = false; hush(); clearInterval(timer); if (c) c.suspend(); }
  /* power, clearness 0 to 1, distance to the station in its own widths, which station */
  function set(p, q, far, n) {
    if (!on) return; var t = c.currentTime; am.g.gain.setTargetAtTime(p * q * q * .9, t, .05); hiss.gain.setTargetAtTime(p * (.012 + .13 * (1 - q)), t, .05);
    whis.frequency.setTargetAtTime(90 + Math.abs(far) * 1900, t, .03); whisG.gain.setTargetAtTime(p * (Math.abs(far) < 1.3 && Math.abs(far) > .07 ? .018 * (1.3 - Math.abs(far)) : 0), t, .04);
    if (n !== at) { at = n; i = 0; next = t + .15; rain.gain.setTargetAtTime(n === 0 ? .16 : 0, t, .2); crowd.gain.setTargetAtTime(n === 3 ? .1 : n === 2 ? .04 : 0, t, .2); if (n < 0) hush(); else speak(); }
  }
  function click() { if (!on) return; var s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = buf; g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .03); s.connect(g); g.connect(c.destination); s.start(t, 0, .04); }
  var bin; function level() { if (!on || !an) return 0; bin = bin || new Uint8Array(256); an.getByteTimeDomainData(bin); for (var k = 0, m = 0; k < 256; k += 4) m = Math.max(m, Math.abs(bin[k] - 128)); return m / 128; }
  document.addEventListener('visibilitychange', function () { if (!c || !on) return; if (document.hidden) { clearInterval(timer); c.suspend(); } else { c.resume(); next = c.currentTime + .1; timer = setInterval(plan, 250); } });
  return { start: start, stop: stop, on: function () { return on; }, set: set, voice: voice, click: click, level: level };
})();
