/* Strona główna: przełącznik rodzajów, suwak kart, zakładki "w środku / na zewnątrz".
   Wszystko w try/catch - awaria skryptu zostawia zwykłą, czytelną stronę. */
(function () {
  try {
    /* 1) przełącznik rodzajów -> podświetla kartę i (na telefonie) przewija do niej */
    var seg = document.querySelector('[data-ak-seg]');
    var models = document.querySelector('[data-ak-models]');
    if (seg && models) {
      var tabs = [].slice.call(seg.querySelectorAll('button'));
      var cards = [].slice.call(models.querySelectorAll('.ak-model'));
      var pick = function (i, scroll) {
        tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
        cards.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
        if (scroll && models.scrollWidth > models.clientWidth + 4 && cards[i]) {
          models.scrollTo({ left: cards[i].offsetLeft - models.offsetLeft - 12, behavior: 'smooth' });
        }
      };
      tabs.forEach(function (t, i) { t.addEventListener('click', function () { pick(i, true); }); });
      var tick = false;
      models.addEventListener('scroll', function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          tick = false;
          if (models.scrollWidth <= models.clientWidth + 4) return;
          var mid = models.scrollLeft + models.clientWidth / 2, best = 0, d = 1e9;
          cards.forEach(function (c, k) {
            var cm = c.offsetLeft - models.offsetLeft + c.offsetWidth / 2, dd = Math.abs(cm - mid);
            if (dd < d) { d = dd; best = k; }
          });
          pick(best, false);
        });
      }, { passive: true });
    }

    /* 2) suwak kart: strzałki przewijają o jedną kartę */
    [].slice.call(document.querySelectorAll('[data-ak-slider]')).forEach(function (box) {
      var rail = box.querySelector('[data-ak-rail]');
      var prev = box.querySelector('[data-ak-prev]');
      var next = box.querySelector('[data-ak-next]');
      if (!rail || !prev || !next) return;
      var step = function () {
        var c = rail.querySelector('.ak-feat');
        return c ? c.getBoundingClientRect().width + 16 : rail.clientWidth * 0.8;
      };
      var upd = function () {
        prev.disabled = rail.scrollLeft <= 4;
        next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      };
      prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
      next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
      rail.addEventListener('scroll', upd, { passive: true });
      window.addEventListener('resize', upd, { passive: true });
      upd();
    });

    /* 3) zakładki: jedna odsłona naraz */
    [].slice.call(document.querySelectorAll('[data-ak-tabs]')).forEach(function (box) {
      var btns = [].slice.call(box.querySelectorAll('[role="tab"]'));
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) {
            var on = x === b;
            x.setAttribute('aria-selected', on ? 'true' : 'false');
            var p = document.getElementById(x.getAttribute('aria-controls'));
            if (p) p.hidden = !on;
          });
        });
      });
    });

    /* 4) okno na nieruchome zdjęcie: tło (position:fixed) widoczne tylko w pobliżu sekcji */
    var okno = document.querySelector('.stopklatka');
    if (okno && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { okno.classList.toggle('ak-far', !e.isIntersecting); });
      }, { rootMargin: '400px 0px' }).observe(okno);
    }
  } catch (e) { /* strona działa bez dodatków */ }
})();
