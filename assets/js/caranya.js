/* Home page, "Lihat caranya": a tap on a film's card plays it inside the card. The video element is made on that tap,
   so nothing but the poster is ever fetched before it. Without this script the card is a plain link to the film. */
(function () {
  'use strict';
  var d = document, en = d.documentElement.lang === 'en', films = [];
  Array.prototype.forEach.call(d.querySelectorAll('.cf'), function (card) {
    var link = card.querySelector('a'), img = card.querySelector('img'), label = card.querySelector('b').textContent, v = null;
    if (en) img.alt = img.getAttribute('data-en-alt') || img.alt;
    link.setAttribute('role', 'button');
    link.setAttribute('aria-label', (en ? 'Play the film: ' : 'Putar film: ') + label);

    function make() {
      v = d.createElement('video');
      v.playsInline = true; v.controls = true; v.preload = 'auto';
      v.setAttribute('aria-label', label);
      ['id', 'en'].forEach(function (l) {
        var t = d.createElement('track');
        t.kind = 'captions'; t.srclang = l; t.label = l === 'id' ? 'Indonesia' : 'English';
        t.src = 'assets/teks/caranya-' + card.getAttribute('data-film') + '-' + l + '.vtt?v=1';
        if (en && l === 'en') t.default = true;   /* the film speaks Indonesian, so English readers get captions at once */
        v.appendChild(t);
      });
      v.src = link.getAttribute('href');
      v.addEventListener('playing', function () { card.classList.add('is-main'); });
      v.addEventListener('play', function () { films.forEach(function (o) { if (o !== v) o.pause(); }); });   /* one film at a time */
      v.addEventListener('ended', function () {
        if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen();
        card.classList.remove('is-main', 'is-muat');   /* back to the poster; the next tap starts again */
      });
      v.addEventListener('error', function () { location.href = link.href; });
      films.push(v);
      card.appendChild(v);
      new IntersectionObserver(function (e) { if (!e[0].isIntersecting && !d.fullscreenElement) v.pause(); }).observe(card);
    }
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (!v) make();
      card.classList.add('is-muat');
      var p = v.play();
      if (p && p.catch) p.catch(function () { card.classList.add('is-main'); });   /* refused: show the film's own play button */
    });
    link.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); link.click(); } });
  });
})();
