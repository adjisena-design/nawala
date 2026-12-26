/* Draws a published seating plan, read-only: the ushers' page (penerima.html) and the guest's "Meja Anda" (meja.js).
   window.NAWALA_DENAH.svg(plan, {hl: tableId, mine: guestId, colors: {group: colour}, guests: {id: guest}})
   returns an <svg> string in metres, the same shapes as the editor (undangan/denah.html). */
window.NAWALA_DENAH = (function () {
  'use strict';
  var ONE = { couple: 1, head: 1 };
  var TABLE = { round: 1, rect: 1, couple: 1, head: 1, rows: 1 };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function r2(v) { return Math.round(v * 100) / 100; }
  /* A plan is written by a couple and drawn on other people's screens (the team, ushers, guests), so nothing in it is
     taken as it comes: known kinds only, numbers are numbers, colours are colours, a venue picture is a picture. */
  var KINDS = { round: 1, rect: 1, couple: 1, head: 1, rows: 1, pelaminan: 1, stage: 1, gazebo: 1, dance: 1, standing: 1, buffet: 1, stall: 1, gift: 1, band: 1, booth: 1, entry: 1, mushola: 1, toilet: 1, label: 1, shape: 1 };
  function num(v, lo, hi, dflt) { v = typeof v === 'number' ? v : parseFloat(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt; }
  function color(v, dflt) { return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : dflt; }
  function word(v) { return String(v == null ? '' : v).replace(/[^\w-]/g, '').slice(0, 64); }
  function text(v) { return v == null ? '' : String(v).slice(0, 200); }
  function cleanItem(it) {
    if (!it || typeof it !== 'object' || KINDS[it.type] !== 1) return null;
    var o = { id: word(it.id), type: it.type, x: num(it.x, -500, 500, 0), y: num(it.y, -500, 500, 0), r: num(it.r, -360, 360, 0), w: num(it.w, 0.1, 200, 1), h: num(it.h, 0.1, 200, 1), color: color(it.color, TABLE[it.type] || it.type === 'label' ? null : '#e3e3e3'), name: text(it.name) };
    if (it.text != null) o.text = text(it.text);
    if (it.cap != null) o.cap = Math.round(num(it.cap, 1, 5000, 60));
    if (it.type === 'rows') { o.rows = Math.round(num(it.rows, 1, 20, 3)); o.cols = Math.round(num(it.cols, 1, 20, 6)); }
    if (TABLE[it.type]) {
      var seat = Array.isArray(it.seat) ? it.seat.slice(0, 400) : [];
      o.seats = Math.round(num(it.seats, 1, 400, seat.length || 1));
      o.seat = seat.map(function (v) { return typeof v === 'number' ? v : v ? word(v) : null; });
      while (o.seat.length < o.seats) o.seat.push(null);
      o.seat.length = o.seats;
      o.off = (Array.isArray(it.off) ? it.off : []).filter(function (i) { return typeof i === 'number' && i >= 0 && i < o.seats; });
    }
    return o;
  }
  function clean(l) {
    l = l && typeof l === 'object' ? l : {};
    var R = l.room || {};
    return { id: word(l.id), name: text(l.name), room: { w: num(R.w, 1, 200, 20), h: num(R.h, 1, 200, 20) },
      bg: typeof l.bg === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(l.bg) ? l.bg : null, bgOn: l.bgOn !== false, bgOp: num(l.bgOp, 0, 1, 0.35),
      items: (Array.isArray(l.items) ? l.items : []).map(cleanItem).filter(Boolean) };
  }
  function chairs(it) {
    var n = it.seats || (it.seat ? it.seat.length : 0), o = [], i, r, c;
    if (it.type === 'round') { var R = it.w / 2 + 0.32; for (i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; o.push([Math.cos(a) * R, Math.sin(a) * R]); } }
    else if (it.type === 'rows') { for (r = 0; r < it.rows; r++) for (c = 0; c < it.cols; c++) o.push([-it.w / 2 + 0.3 + c * 0.6, -it.h / 2 + 0.325 + r * 0.65]); }
    else if (ONE[it.type]) { for (i = 0; i < n; i++) o.push([-it.w / 2 + it.w * (i + 0.5) / n, -(it.h / 2 + 0.3)]); }
    else { var top = Math.ceil(n / 2), bot = n - top; for (i = 0; i < top; i++) o.push([-it.w / 2 + it.w * (i + 0.5) / top, -(it.h / 2 + 0.3)]); for (i = 0; i < bot; i++) o.push([-it.w / 2 + it.w * (i + 0.5) / bot, it.h / 2 + 0.3]); }
    return o;
  }
  function item(it, o) {
    var hl = o.hl === it.id, tbl = !!TABLE[it.type], s = '', fill = hl ? '#D8436B' : tbl ? '#fff' : (it.color || '#e7e2d8'), ink = hl ? '#fff' : '#1c2024';
    var line = hl ? '#D8436B' : tbl ? '#1c2024' : '#9aa3ad', sw = hl ? 0.07 : 0.035;
    if (it.type === 'round') s += '<circle r="' + it.w / 2 + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + sw + '"/>';
    else if (it.type === 'label') s += '';
    else if (it.type === 'rows') s += hl ? '<rect x="' + (-it.w / 2 - 0.12) + '" y="' + (-it.h / 2 - 0.12) + '" width="' + (it.w + 0.24) + '" height="' + (it.h + 0.24) + '" rx=".14" fill="none" stroke="#D8436B" stroke-width=".08"/>' : '';
    else if (it.type === 'gazebo') { var a = it.w / 2, b = it.h / 2, k = 0.29; s += '<polygon points="' + [-a * k, -b, a * k, -b, a, -b * k, a, b * k, a * k, b, -a * k, b, -a, b * k, -a, -b * k].join(' ') + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + sw + '"/>'; }
    else s += '<rect x="' + (-it.w / 2) + '" y="' + (-it.h / 2) + '" width="' + it.w + '" height="' + it.h + '" rx="' + (tbl ? 0.08 : 0.18) + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + sw + '"' + (it.type === 'standing' ? ' stroke-dasharray=".25 .15"' : '') + '/>';
    if (tbl && Array.isArray(it.seat)) chairs(it).forEach(function (p, i) {
      var v = it.seat[i], off = (it.off || []).indexOf(i) > -1, me = o.mine && v === o.mine, g = o.guests && v && o.guests[v];
      var f = me ? '#d8436b' : g && o.colors && color(o.colors[g.grp]) ? o.colors[g.grp] : v ? '#c7ccd2' : '#fff';
      if (it.type === 'couple' && i < 2) f = i === 0 ? '#d6517a' : '#3f7fd1';
      s += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="' + (me ? 0.27 : 0.22) + '" fill="' + (off ? 'none' : f) + '" stroke="' + (me ? '#fff' : '#9aa3ad') + '" stroke-width="' + (me ? 0.06 : 0.03) + '"' + (off ? ' stroke-dasharray=".06 .05" opacity=".5"' : '') + '/>';
    });
    var rot = ' transform="rotate(' + (-(it.r || 0)) + ')"', fs;
    if (it.type === 'label') s += '<text font-size="' + r2(it.h * 0.62) + '" font-weight="600" fill="#1c2024"' + rot + '>' + esc(it.text) + '</text>';
    else if (it.type === 'rows') s += '<text font-size=".3" font-weight="600" y="' + (-it.h / 2 - 0.38) + '" fill="' + (hl ? '#D8436B' : '#1c2024') + '"' + rot + '>' + esc(it.name) + '</text>';
    else {
      /* labels fit inside their piece; rooms-within-rooms carry theirs at the top; tall narrow pieces run it along their length */
      var L = Math.max(1, String(it.name || '').length), vert = !tbl && it.h > it.w * 1.8 && L * 0.56 * 0.3 > it.w * 0.88;
      var avail = tbl ? (it.type === 'round' ? it.w * 0.8 : it.w * 0.9) : (vert ? it.h : it.w) * 0.88;
      fs = tbl ? (Math.min(it.w, it.h) < 0.95 ? 0.24 : 0.3) : Math.max(0.24, Math.min(0.4, Math.min(it.w, it.h) * 0.22));
      fs = Math.max(tbl ? 0.12 : 0.14, Math.min(fs, avail / (L * 0.56)));
      var top = !tbl && !vert && ['pelaminan', 'stage', 'dance', 'standing', 'gazebo', 'shape'].indexOf(it.type) > -1 && it.h > 1.4, y = top ? r2(-it.h / 2 + fs * 0.85 + 0.14) : 0;
      s += '<text font-size="' + r2(fs) + '" font-weight="600" fill="' + ink + '" transform="' + (vert ? 'rotate(-90)' : 'translate(0 ' + y + ') rotate(' + (-(it.r || 0)) + ')') + '">' + esc(it.name) + '</text>';
    }
    return '<g transform="translate(' + r2(it.x) + ' ' + r2(it.y) + ') rotate(' + (it.r || 0) + ')">' + s + '</g>';
  }
  function svg(plan, o) {
    o = o || {}; plan = clean(plan); var R = plan.room, order = function (it) { return ['shape', 'standing', 'dance', 'pelaminan', 'stage'].indexOf(it.type) > -1 ? 0 : 1; };
    var items = plan.items.sort(function (a, b) { return order(a) - order(b); });
    return '<svg viewBox="-0.6 -0.6 ' + (R.w + 1.2) + ' ' + (R.h + 1.2) + '" role="img" aria-label="' + esc(plan.name) + '" style="font-family:inherit">' +
      '<style>text{text-anchor:middle;dominant-baseline:central}</style>' +
      '<rect x="0" y="0" width="' + R.w + '" height="' + R.h + '" fill="#fff" stroke="#16301F" stroke-width=".06"/>' +
      items.map(function (it) { return item(it, o); }).join('') + '</svg>';
  }
  /* where a table is, in words */
  function where(plan, it, en) {
    var R = plan.room || { w: 20, h: 20 }, h = it.x < R.w * 0.4 ? 0 : it.x > R.w * 0.6 ? 2 : 1, v = it.y < R.h * 0.35 ? 0 : it.y > R.h * 0.7 ? 2 : 1;
    var H = en ? ['Left side', 'Middle', 'Right side'] : ['Sisi kiri', 'Tengah', 'Sisi kanan'], V = en ? ['near the stage', 'middle of the room', 'near the entrance'] : ['dekat pelaminan', 'bagian tengah ruangan', 'dekat pintu masuk'];
    return H[h] + ', ' + V[v];
  }
  return { svg: svg, where: where, esc: esc, clean: clean, color: color };
})();
