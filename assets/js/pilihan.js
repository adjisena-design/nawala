/* What Nawala offers, in the words a visitor sees (26 Dec 2026). Shared by the design list (tema/), the Ruang Imajinasi
   (undangan/coba.html) and the order bar on a sample. Needs themes.js (and tema-tags.js for the moods).
   The database and the consoles keep their own tier names: dasar is sold as Klasik, premium as Dunia; eksklusif and
   kustom are Kustom. Since 28 Dec 2026 a Dunia design is ordered as a Kustom invitation (Rp799rb, 10 couples a month):
   it is the starting point we reshape for the couple. `paket` is how an order names it. Only designs with a working invitation are ever listed here. Prices also stand on the home page. */
window.NAWALA_PILIHAN = (function () {
  'use strict';
  var N = window.NAWALA, TAGS = window.NAWALA_TAGS || {}, WA = '6281379211628';
  /* worlds with a working invitation, until the database answers with its kit column */
  var BUILT = ' pendopo-jawa akad-putih istana-awan teater-tua kapal-bulan kyoto seribu-lentera ';
  var KIND = { klasik: ['Klasik', 'Rp449rb', 'Rp449k'], dunia: ['Dunia', 'Rp799rb', 'Rp799k'] };
  function paket(th) { return kind(th) === 'dunia' ? 'Kustom dari desain Dunia, Rp799rb' : 'Klasik, Rp449rb'; }
  /* shown first in the list, and as the short row in the room */
  var FIRST = ['sage', 'pendopo-jawa', 'lili-merona', 'akad-putih', 'songket-limar', 'kyoto', 'putih-klasik', 'peoni-merona',
    'lengkung-islami', 'istana-awan', 'gapura-mawar', 'parang', 'seribu-lentera', 'dusty-rose', 'gerbang-bali', 'joglo-jawa',
    'kapal-bulan', 'marun', 'rumah-gadang', 'sakura-gugur', 'teater-tua', 'kebun-teh', 'navy-emas', 'mihrab-lentera'];
  /* moods: a design belongs to one when its family or one of its tags or a word of its slug fits */
  var MOODS = [
    ['bunga', ['Bunga', 'Flowers'], /^(bunga)$/, /^(mawar|peony|peoni|lili|hortensia|anggrek|tulip|aster|dahlia|melati|sakura|wisteria|lavender|buket|kelopak|bungaliar|bungamatahari|bungakering|bunga|magnolia|teratai)$/],
    ['adat', ['Adat', 'Heritage'], /^(nusa)$/, /^(batik|songket|jawa|sunda|bali|minang|palembang|betawi|dayak|toraja|papua|nusantara|gunungan|angklung|lampion|peranakan|janur|joglo|ornamen)$/],
    ['islami', ['Islami', 'Islamic'], /^$/, /^(islami|masjid|mihrab|geometri|akad)$/],
    ['alam', ['Alam', 'Nature'], /^(tempat|alam)$/, /^(gunung|pantai|laut|danau|hutan|padang|bukit|sawah|pinus|rimba|tropis|kebunteh|pulau|taman)$/],
    ['malam', ['Malam', 'Night'], /^$/, /^(malam|bintang|bulan|lentera|kunangkunang)$/],
    ['tenang', ['Tenang', 'Quiet'], /^$/, /^(putih|minimalis|linen|gading|krem|lembut|tenang|marmer|modern|kertas)$/]
  ];
  function slug(th) { return N.slug(th); }
  function kind(th) { return th[0] === 'premium' ? 'dunia' : 'klasik'; }
  function ready(th) {
    if (th[0] !== 'dasar' && th[0] !== 'premium') return false;
    var m = N.meta(slug(th)); if (m && m.owned) return false;
    return m ? !!m.kit : (th[0] === 'dasar' || BUILT.indexOf(' ' + slug(th) + ' ') > -1);
  }
  function kit(th) { var m = N.meta(slug(th)); return m && m.kit ? m.kit : slug(th); }
  function list() {
    var all = N.ALL.filter(ready), at = {};
    FIRST.forEach(function (s, i) { at[s] = i + 1; });
    return all.map(function (th, i) { return [at[slug(th)] || 1000 + i, th]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
  }
  function find(s) { return N.ALL.filter(function (th) { return slug(th) === s && ready(th); })[0] || null; }
  function mood(th, key) {
    var m = MOODS.filter(function (x) { return x[0] === key; })[0]; if (!m) return true;
    return m[2].test(th[5] || '') || (TAGS[slug(th)] || []).concat(slug(th).split('-')).some(function (t) { return m[3].test(t); });
  }
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  return { KIND: KIND, FIRST: FIRST, MOODS: MOODS, tags: function (th) { return TAGS[slug(th)] || []; }, slug: slug, kind: kind, paket: paket, kit: kit, list: list, find: find, mood: mood, wa: wa };
})();
