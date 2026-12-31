(function () {
  'use strict';
  var d = document, root = d.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function sm(x) { x = cl(x); return x * x * (3 - 2 * x); }

  /* Navigation */
  var nav = d.getElementById('nav'), burger = d.querySelector('.burger'), dd = d.querySelector('.dd'), db = dd.querySelector('button');
  function menu(on) { nav.classList.toggle('offen-menu', on); burger.setAttribute('aria-expanded', on); burger.querySelector('span').textContent = on ? 'Schliessen' : 'Menü'; d.body.classList.toggle('menu-zu', on); }
  function drop(on) { db.setAttribute('aria-expanded', on); }
  burger.addEventListener('click', function () { menu(burger.getAttribute('aria-expanded') !== 'true'); });
  db.addEventListener('click', function () { drop(db.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) { menu(false); drop(false); } });
  d.addEventListener('click', function (e) { if (!dd.contains(e.target)) drop(false); });
  d.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (db.getAttribute('aria-expanded') === 'true') { drop(false); db.focus(); } else if (burger.getAttribute('aria-expanded') === 'true') { menu(false); burger.focus(); } });
  dd.addEventListener('focusout', function (e) { if (e.relatedTarget && !dd.contains(e.relatedTarget)) drop(false); });
  matchMedia('(min-width:1021px)').addEventListener('change', function () { menu(false); drop(false); });

  /* Einblenden */
  var ein = $('.ein');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    ein.forEach(function (e) { io.observe(e); });
  } else ein.forEach(function (e) { e.classList.add('da'); });

  /* Scroll-Effekte in einem Takt: erst messen, dann schreiben */
  var auf = $('.auf'), karten = $('.stapel .wagen'), tor = d.querySelector('.tor'), blatt = $('.tore span'), dienst = $('.dienst'), nadel = d.querySelector('.nadel'), fotos = $('.fotos img'), ziffern = $('.uhr text'), tick = false, an = -1;
  function lauf() {
    tick = false; var H = innerHeight, w = [];
    if (dienst.length) { var k = 0; dienst.forEach(function (e, i) { if (e.getBoundingClientRect().top < H * .5) k = i; }); if (k !== an) { an = k; nadel.style.transform = 'rotate(' + (-120 + k * 240 / (dienst.length - 1)) + 'deg)'; fotos.forEach(function (f, i) { f.classList.toggle('da', i === k); }); ziffern.forEach(function (f, i) { f.classList.toggle('an', i === k); }); } }
    if (reduce) return;
    auf.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.bottom > -200 && r.top < H + 400) w.push([e, '--p', cl((H * .98 - r.top) / (H * .62))]); });
    karten.forEach(function (e, i) { var n = karten[i + 1]; if (!n) return; var a = e.getBoundingClientRect(), b = n.getBoundingClientRect(); w.push([e, '--weg', cl(1 - (b.top - a.top) / a.height)]); });
    if (tor) { var r = tor.getBoundingClientRect(), p = cl(-r.top / (r.height - H)); if (r.top < H && r.bottom > 0) { w.push([tor, '--p', sm(p / .8)], [tor, '--t', sm((p - .5) / .2)]); blatt.forEach(function (b, i) { w.push([b, '--q', sm((p - .04 - i * .1) / .46)]); }); } }
    w.forEach(function (l) { l[0].style.setProperty(l[1], l[2].toFixed(4)); });
  }
  function los() { if (!tick) { tick = true; requestAnimationFrame(lauf); } }
  addEventListener('scroll', los, { passive: true }); addEventListener('resize', los); addEventListener('load', los); lauf();

  /* Fahrzeug von allen Seiten */
  $('.dreher').forEach(function (e) {
    var g = $('.gross img', e), b = $('.winkel button', e);
    b.forEach(function (x, i) { x.addEventListener('click', function () { g.forEach(function (y, j) { y.hidden = i !== j; }); b.forEach(function (y, j) { y.setAttribute('aria-pressed', i === j); }); }); });
  });

  /* Karte erst nach Klick */
  $('[data-karte]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = d.createElement('iframe'); f.title = 'Google Maps: Auto Center Steinhausen, Beim Bahnhof 2, 6312 Steinhausen'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Beim Bahnhof 2, 6312 Steinhausen, Schweiz') + '&hl=de&z=17&output=embed';
      b.closest('.karte-maps').replaceChildren(f);
    });
  });

  /* Formulare: öffnen eine fertige E-Mail (kein Server nötig) */
  $('form[data-mail]').forEach(function (form) {
    var q = new URLSearchParams(location.search).get('auto'), a = form.elements.auto; if (q && a) $('option', a).forEach(function (o) { if (o.dataset.id === q) a.value = o.value; });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var first = null;
      $('[required]', form).forEach(function (f) {
        var box = f.parentElement, alt = box.querySelector('.fehler'); if (alt) alt.remove(); f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby');
        if (!f.value.trim() || !f.checkValidity()) { var x = d.createElement('p'); x.className = 'fehler'; x.id = f.id + '-f'; x.textContent = f.dataset.fehler; box.appendChild(x); f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', x.id); first = first || f; }
      });
      if (first) { first.focus(); return; }
      var z = ['Guten Tag', '']; [].forEach.call(form.elements, function (f) {
        if (!f.name || !f.value.trim() || (f.type === 'radio' && !f.checked)) return;
        var v = f.type === 'date' ? f.value.split('-').reverse().join('.') : f.value.trim(); z.push(f.dataset.name + ': ' + v);
      });
      location.href = 'mailto:kontakt@autocenter-steinhausen.ch?subject=' + encodeURIComponent(form.dataset.mail) + '&body=' + encodeURIComponent(z.join('\n'));
      form.querySelector('[role=status]').textContent = 'Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht. Bitte dort noch auf «Senden» tippen. Falls nichts passiert: 041 544 46 81.';
    });
  });
})();
