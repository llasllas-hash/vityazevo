(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var head = doc.getElementById('siteHead');
  var bar = doc.getElementById('scrollProgress');
  var ticking = false;

  function syncFab(y) {
    var f = doc.getElementById('fab');
    if (!f) return;
    if (typeof y !== 'number') y = window.pageYOffset || root.scrollTop || 0;
    var show = y > (window.innerHeight || 600) * 0.55 || f.classList.contains('open');
    f.classList.toggle('show', show);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || root.scrollTop || 0;
      if (head) head.classList.toggle('scrolled', y > 40);
      if (bar) {
        var max = (doc.documentElement.scrollHeight - window.innerHeight) || 1;
        bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / max)).toFixed(4) + ')';
      }
      syncFab(y);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var burger = doc.getElementById('burger');
  var nav = doc.getElementById('nav');
  function setMenu(open) {
    if (!head || !burger) return;
    head.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
  }
  if (burger) {
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!head.classList.contains('menu-open'));
    });
    if (nav) {
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });
    }
    doc.addEventListener('click', function (e) {
      if (head.classList.contains('menu-open') && !head.contains(e.target)) setMenu(false);
    });
  }

  var items = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  if (!('IntersectionObserver' in window) || reduced) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      items.forEach(function (el) { el.classList.add('in'); });
    }, 3000);
  }

  var hero = doc.getElementById('hero3d');
  var glow = doc.getElementById('heroGlow');
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (hero && glow && canHover && !reduced) {
    var gx = null;
    hero.addEventListener('pointermove', function (e) {
      var sticky = hero.querySelector('.hero-sticky');
      if (!sticky) return;
      var r = sticky.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      gx = { x: e.clientX, y: e.clientY, r: r };
      if (glow._raf) return;
      glow._raf = requestAnimationFrame(function () {
        glow._raf = 0;
        if (!gx) return;
        var px = ((gx.x - gx.r.left) / gx.r.width * 100).toFixed(2);
        var py = ((gx.y - gx.r.top) / gx.r.height * 100).toFixed(2);
        glow.style.setProperty('--mx', px + '%');
        glow.style.setProperty('--my', py + '%');
      });
    }, { passive: true });
  }

  var toast = doc.getElementById('toast');
  var toastTimer = null;
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }
  var copyBtn = doc.getElementById('copyMsg');
  var tpl = doc.getElementById('msgTemplate');
  function legacyCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }
  if (copyBtn && tpl) {
    copyBtn.addEventListener('click', function () {
      var text = tpl.textContent.replace(/\s+/g, ' ').trim();
      function done(ok) {
        if (copyBtn._timer) clearTimeout(copyBtn._timer);
        copyBtn.textContent = ok ? 'Скопировано ✓' : 'Выделите текст вручную';
        showToast(ok ? 'Текст скопирован — вставьте его в чат VK' : 'Не удалось скопировать — выделите текст сообщения');
        copyBtn._timer = setTimeout(function () { copyBtn.textContent = 'Скопировать текст'; }, 2400);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  }

  var fab = doc.getElementById('fab');
  var fabBtn = doc.getElementById('fabBtn');
  var fabClose = doc.getElementById('fabClose');
  var fabPanel = doc.getElementById('fabPanel');
  function setFab(open) {
    if (!fab) return;
    fab.classList.toggle('open', open);
    if (fabBtn) fabBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    syncFab();
  }
  if (fab && fabBtn) {
    fabBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setFab(!fab.classList.contains('open'));
    });
    if (fabClose) fabClose.addEventListener('click', function () { setFab(false); fabBtn.focus(); });
    if (fabPanel) fabPanel.addEventListener('click', function (e) { e.stopPropagation(); });
    doc.addEventListener('click', function () { if (fab.classList.contains('open')) setFab(false); });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (fab && fab.classList.contains('open')) { setFab(false); if (fabBtn) fabBtn.focus(); }
    if (head && head.classList.contains('menu-open')) { setMenu(false); if (burger) burger.focus(); }
  });
})();
