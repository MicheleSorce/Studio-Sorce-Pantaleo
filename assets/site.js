/* ===== Dental Arts Studio — motion condiviso (reveal robusto, no IntersectionObserver) ===== */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animated = [].slice.call(document.querySelectorAll('[data-anim], .reveal'));

  if (reduce) {
    animated.forEach(function (e) { e.classList.add('in'); });
  } else {
    // Rivela gli elementi quando entrano nel viewport (calcolo diretto, affidabile ovunque)
    // instant = true al primo caricamento: ciò che è già (o quasi) a schermo compare SUBITO,
    // senza dissolvenza, così non si vede il "vuoto" sotto l'hero al reload.
    var instant = true;
    var reveal = function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var margin = instant ? vh * 1.2 : vh * 0.9;
      for (var i = animated.length - 1; i >= 0; i--) {
        var el = animated[i];
        var r = el.getBoundingClientRect();
        if (r.top < margin && r.bottom > 0) {
          if (instant) {
            // niente transizione: comparsa immediata
            var t = el.style.transition;
            el.style.transition = 'none';
            el.classList.add('in');
            void el.offsetWidth;        // forza il reflow
            el.style.transition = t;
          } else {
            el.classList.add('in');
          }
          animated.splice(i, 1);
        }
      }
    };
    reveal();                               // 1ª passata immediata (sincrona)
    requestAnimationFrame(reveal);          // 2ª passata dopo il primo layout
    // Dopo il caricamento completo, le rivelazioni successive (scroll) tornano animate
    window.addEventListener('load', function () { reveal(); instant = false; setTimeout(reveal, 150); });
    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('resize', reveal, { passive: true });
    // Failsafe assoluto: dopo 3s mostra comunque tutto cio che resta (mai contenuti nascosti)
    setTimeout(function () { animated.slice().forEach(function (e) { e.classList.add('in'); }); }, 3000);
  }

  // Parallax leggero: elementi con [data-parallax="0.12"]
  var parE = [].slice.call(document.querySelectorAll('[data-parallax]'));
  if (!reduce && parE.length) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      parE.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var factor = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        var center = r.top + r.height / 2 - vh / 2;
        el.style.transform = 'translate3d(0,' + (-center * factor) + 'px,0)';
      });
      ticking = false;
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  // Nav: ombra all'inizio dello scroll
  var nav = document.querySelector('nav');
  if (nav) {
    var onNav = function () {
      nav.style.boxShadow = window.scrollY > 16 ? '0 6px 24px rgba(10,15,30,.09)' : 'none';
    };
    window.addEventListener('scroll', onNav, { passive: true });
    onNav();
  }
})();
