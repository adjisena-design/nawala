/* Long names fit (26 Dec 2026): a name wider than its line makes the whole heading a little smaller, instead of touching
   both edges or breaking in the middle. Both invitations; runs again when the names, the letter style or the width change. */
(function () {
  'use strict';
  var d = document;
  function fit() {
    Array.prototype.forEach.call(d.querySelectorAll('.gate__head h1, .cover h1'), function (h) {
      h.style.fontSize = '';
      var room = h.parentNode.clientWidth * .8; if (!room) return;
      var k = 1; Array.prototype.forEach.call(h.querySelectorAll('span'), function (s) {
        var was = s.style.cssText; s.style.cssText = 'display:inline-block;white-space:nowrap;width:auto'; k = Math.min(k, room / s.offsetWidth); s.style.cssText = was;
      });
      if (k < 1) h.style.fontSize = Math.max(26, parseFloat(getComputedStyle(h).fontSize) * k).toFixed(1) + 'px';
    });
  }
  window.NAWALA_MUAT = function () { fit(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit); };
  window.NAWALA_MUAT();
  addEventListener('load', window.NAWALA_MUAT); addEventListener('resize', fit);
})();
