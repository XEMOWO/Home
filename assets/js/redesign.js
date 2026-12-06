/* ============================================================
   XLJ redesign P0 — hero canvas, smooth scroll, reveal, count-up
   Loaded after script.js. Safe to remove without breaking content.
   ============================================================ */
(function () {
  'use strict';

  if (window.__XLJ_REDESIGN__) return;
  window.__XLJ_REDESIGN__ = true;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktopQuery = window.matchMedia('(min-width: 1250px)');

  function isReduced() {
    return reduceMotion.matches;
  }

  function activeArticle() {
    return document.querySelector('.main-content > article.active');
  }

  function scrollRoot() {
    return desktopQuery.matches ? activeArticle() : null;
  }

  /* ---------------- pointer spotlight ---------------- */

  document.addEventListener('pointermove', function (event) {
    if (isReduced() || !(event.target instanceof Element)) return;
    var card = event.target.closest(
      '.service-item, .member-card, .honor-card, .event-card-surface'
    );
    if (!card) return;
    var rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
    card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
  }, { passive: true });

  /* ---------------- reveal on scroll ---------------- */

  var revealObserver = null;

  function tagReveals(scope) {
    if (!scope || isReduced()) return;

    var groups = [
      ['.service-list', '.service-item', 70],
      ['.members-list', '.member-card', 90],
      ['.project-list', '.project-item', 60],
      ['.blog-posts-list', '.blog-post-item', 60],
      ['.resume-content', '.timeline-item', 45]
    ];

    groups.forEach(function (group) {
      var list = scope.querySelectorAll(group[0]);
      Array.prototype.forEach.call(list, function (parent) {
        var children = parent.querySelectorAll(group[1]);
        Array.prototype.forEach.call(children, function (child, index) {
          child.style.setProperty('--reveal-delay', (index * group[2]) + 'ms');
        });
      });
    });

    var targets = scope.querySelectorAll([
      ':scope > header',
      '.about-text',
      '.service-title',
      '.service-item',
      '.member-card',
      '.project-item',
      '.blog-post-item',
      '.timeline-item',
      '.resume-header',
      '.contact-form',
      '.mapbox'
    ].join(','));

    Array.prototype.forEach.call(targets, function (el) {
      if (!el.classList.contains('xlj-reveal')) el.classList.add('xlj-reveal');
    });
  }

  function initRevealObserver() {
    if (revealObserver) revealObserver.disconnect();

    var targets = document.querySelectorAll('.xlj-reveal');

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(targets, function (el) {
        el.classList.add('is-in');
      });
      return;
    }

    if (isReduced()) {
      Array.prototype.forEach.call(targets, function (el) {
        el.classList.add('is-in');
      });
      return;
    }

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, {
      root: scrollRoot(),
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.06
    });

    Array.prototype.forEach.call(targets, function (el) {
      if (!el.classList.contains('is-in')) revealObserver.observe(el);
    });
  }

  /* ---------------- count-up numbers ---------------- */

  function prepareCounts(scope) {
    var nodes = (scope || document).querySelectorAll(
      '.achievement-number, .xlj-hero-stat dd'
    );

    Array.prototype.forEach.call(nodes, function (el) {
      if (el.__xljTextNode) return;
      var textNode = null;
      Array.prototype.forEach.call(el.childNodes, function (node) {
        if (!textNode && node.nodeType === 3 && /\d/.test(node.nodeValue)) textNode = node;
      });
      if (!textNode) return;

      var match = textNode.nodeValue.match(/([\d.]+)(.*)/);
      if (!match) return;

      if (!el.dataset.count) el.dataset.count = match[1];
      if (el.dataset.suffix == null) el.dataset.suffix = match[2];
      el.__xljTextNode = textNode;
    });
  }

  function animateCount(el) {
    if (el.dataset.xljCounted === '1') return;
    el.dataset.xljCounted = '1';

    var target = parseFloat(el.dataset.count);
    if (!isFinite(target)) return;

    var suffix = el.dataset.suffix || '';
    var node = el.__xljTextNode;
    if (!node) return;

    if (isReduced()) {
      node.nodeValue = target + suffix;
      return;
    }

    var duration = 1300;
    var start = performance.now();

    function frame(now) {
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.nodeValue = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else node.nodeValue = target + suffix;
    }

    requestAnimationFrame(frame);
  }

  var countObserver = null;

  function initCountObserver() {
    if (countObserver) countObserver.disconnect();

    var nodes = document.querySelectorAll('.achievement-number, .xlj-hero-stat dd');
    if (!nodes.length) return;

    if (isReduced() || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nodes, animateCount);
      return;
    }

    countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, {
      root: scrollRoot(),
      threshold: 0.4
    });

    Array.prototype.forEach.call(nodes, function (el) {
      if (el.dataset.xljCounted !== '1') countObserver.observe(el);
    });
  }

  /* ---------------- smooth scroll ---------------- */

  var lenis = null;
  var lenisRaf = 0;

  function destroyLenis() {
    if (lenis) {
      try { lenis.destroy(); } catch (error) { /* noop */ }
      lenis = null;
    }
    if (lenisRaf) {
      cancelAnimationFrame(lenisRaf);
      lenisRaf = 0;
    }
  }

  function initLenis() {
    destroyLenis();
    if (isReduced() || typeof window.Lenis === 'undefined') return;

    var root = scrollRoot();

    try {
      if (root) {
        lenis = new window.Lenis({
          wrapper: root,
          content: root,
          lerp: 0.1,
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 1.2
        });
      } else {
        lenis = new window.Lenis({
          lerp: 0.1,
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 1.2
        });
      }
    } catch (error) {
      lenis = null;
      return;
    }

    function raf(time) {
      if (!lenis) return;
      lenis.raf(time);
      lenisRaf = requestAnimationFrame(raf);
    }

    lenisRaf = requestAnimationFrame(raf);
  }

  /* ---------------- hero canvas: PCB traces + signal pulses ---------------- */

  function initHeroCanvas() {
    var hero = document.querySelector('[data-hero]');
    var canvas = document.querySelector('[data-hero-canvas]');
    if (!hero || !canvas) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var width = 0;
    var height = 0;
    var traces = [];
    var pulses = [];
    var rafId = 0;
    var visible = true;
    var lastTime = 0;

    function randomBetween(min, max) {
      return min + Math.random() * (max - min);
    }

    function buildScene() {
      traces = [];
      pulses = [];

      var count = width < 640 ? 5 : 9;
      var step = width < 640 ? 58 : 74;

      for (var i = 0; i < count; i++) {
        var x = Math.round(randomBetween(-20, width) / step) * step;
        var y = Math.round(randomBetween(-20, height) / step) * step;
        var points = [{ x: x, y: y }];
        var segments = 3 + Math.floor(Math.random() * 4);

        for (var s = 0; s < segments; s++) {
          var horizontal = s % 2 === 0;
          var distance = step * (1 + Math.floor(Math.random() * 3));
          if (horizontal) x += Math.random() > 0.5 ? distance : -distance;
          else y += Math.random() > 0.5 ? distance : -distance;
          points.push({ x: x, y: y });
        }

        var length = 0;
        for (var p = 1; p < points.length; p++) {
          length += Math.abs(points[p].x - points[p - 1].x) +
            Math.abs(points[p].y - points[p - 1].y);
        }

        traces.push({ points: points, length: length });

        var pulseCount = 1 + (Math.random() > 0.55 ? 1 : 0);
        for (var q = 0; q < pulseCount; q++) {
          pulses.push({
            trace: traces.length - 1,
            progress: Math.random(),
            speed: randomBetween(0.035, 0.085),
            warm: Math.random() > 0.28
          });
        }
      }
    }

    function resize() {
      var rect = hero.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
      draw(0);
    }

    function pointAt(trace, progress) {
      var target = trace.length * progress;
      var walked = 0;
      var points = trace.points;

      for (var i = 1; i < points.length; i++) {
        var dx = points[i].x - points[i - 1].x;
        var dy = points[i].y - points[i - 1].y;
        var segment = Math.abs(dx) + Math.abs(dy);
        if (walked + segment >= target) {
          var local = segment === 0 ? 0 : (target - walked) / segment;
          return {
            x: points[i - 1].x + dx * local,
            y: points[i - 1].y + dy * local
          };
        }
        walked += segment;
      }

      return points[points.length - 1];
    }

    function draw(delta) {
      ctx.clearRect(0, 0, width, height);

      traces.forEach(function (trace) {
        var points = trace.points;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (var i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
        ctx.strokeStyle = 'rgba(232, 180, 90, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        for (var p = 1; p < points.length; p++) {
          ctx.beginPath();
          ctx.arc(points[p].x, points[p].y, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(232, 180, 90, 0.32)';
          ctx.fill();
        }
      });

      if (!isReduced()) {
        pulses.forEach(function (pulse) {
          pulse.progress += pulse.speed * delta;
          if (pulse.progress > 1) pulse.progress = 0;

          var point = pointAt(traces[pulse.trace], pulse.progress);
          if (!point) return;

          ctx.save();
          ctx.shadowBlur = 14;
          ctx.shadowColor = pulse.warm
            ? 'rgba(232, 180, 90, 0.85)'
            : 'rgba(111, 211, 199, 0.8)';
          ctx.beginPath();
          ctx.arc(point.x, point.y, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = pulse.warm
            ? 'rgba(255, 224, 164, 0.95)'
            : 'rgba(190, 245, 238, 0.95)';
          ctx.fill();
          ctx.restore();
        });
      }
    }

    function loop(time) {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      var delta = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      lastTime = time;
      draw(delta);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (rafId || isReduced()) return;
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    resize();

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(function () { resize(); }).observe(hero);
    } else {
      window.addEventListener('resize', resize);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      }, { threshold: 0 }).observe(hero);
    } else {
      start();
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible) start();
    });

    if (isReduced()) draw(0);
    else start();
  }

  /* ---------------- page switching ---------------- */

  var pageSchedule = false;
  var lastActivePage = null;

  function onPageActive(resetScroll) {
    var article = activeArticle();
    if (!article) return;

    lastActivePage = article.dataset.page;

    if (resetScroll && article.scrollTop) article.scrollTop = 0;

    article.classList.add('xlj-page-enter');
    window.setTimeout(function () {
      article.classList.remove('xlj-page-enter');
    }, 500);

    tagReveals(article);
    prepareCounts(article);
    initRevealObserver();
    initCountObserver();
    initLenis();
  }

  function schedulePageActive() {
    if (pageSchedule) return;
    pageSchedule = true;
    requestAnimationFrame(function () {
      pageSchedule = false;
      onPageActive(true);
    });
  }

  /* ---------------- hero CTA ---------------- */

  document.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    var trigger = event.target.closest('[data-hero-go]');
    if (!trigger) return;

    var target = trigger.getAttribute('data-hero-go');
    var navButton = document.querySelector(
      '[data-nav-link][data-nav-target="' + target + '"]'
    );
    if (navButton) navButton.click();
  });

  /* ---------------- boot ---------------- */

  function boot() {
    var initialArticle = activeArticle();
    if (initialArticle) lastActivePage = initialArticle.dataset.page;

    prepareCounts(document);
    tagReveals(document.querySelector('.main-content > article.active'));
    initRevealObserver();
    initCountObserver();
    initLenis();
    initHeroCanvas();

    var articles = document.querySelectorAll('.main-content > article');
    if (articles.length && 'MutationObserver' in window) {
      var mutationObserver = new MutationObserver(function () {
        var active = activeArticle();
        if (!active || active.dataset.page === lastActivePage) return;
        schedulePageActive();
      });

      Array.prototype.forEach.call(articles, function (article) {
        mutationObserver.observe(article, {
          attributes: true,
          attributeFilter: ['class']
        });
      });
    }

    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (!lenis) return;
        if (document.body.classList.contains('recruit-open')) lenis.stop();
        else lenis.start();
      }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        var heroCanvas = document.querySelector('[data-hero-canvas]');
        if (heroCanvas) {
          window.dispatchEvent(new Event('resize'));
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
