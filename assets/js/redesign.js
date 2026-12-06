/* ============================================================
   XLJ redesign — material + motion only
   Smooth scroll, scroll reveal, count-up, spotlight, page transitions.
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
      ['.blog-posts-list', '.blog-post-item', 60]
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
      '.about-text',
      '.service-title',
      '.service-item',
      '.member-card',
      '.project-item',
      '.blog-post-item',
      '.timeline-item',
      '.contact-form',
      '.mapbox'
    ].join(','));

    Array.prototype.forEach.call(targets, function (el) {
      if (!el.classList.contains('xlj-reveal')) el.classList.add('xlj-reveal');
    });
  }

  function revealAll(scope) {
    if (!scope) return;
    Array.prototype.forEach.call(scope.querySelectorAll('.xlj-reveal'), function (el) {
      el.classList.add('is-in');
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
    var nodes = (scope || document).querySelectorAll('.achievement-number');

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

    var nodes = document.querySelectorAll('.achievement-number');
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

  /* ---------------- page switching ---------------- */

  var pageSchedule = false;
  var lastActivePage = null;

  function onPageActive(resetScroll) {
    var article = activeArticle();
    if (!article) return;

    lastActivePage = article.dataset.page;

    if (resetScroll && article.scrollTop) article.scrollTop = 0;

    tagReveals(article);
    revealAll(article);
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

  /* Instantly populate the target page before script.js swaps it in.
     This avoids a blank frame / flicker when changing tabs. */
  document.addEventListener('click', function (event) {
    if (isReduced() || !(event.target instanceof Element)) return;
    var trigger = event.target.closest(
      '[data-nav-link], [data-member-card], [data-back-members]'
    );
    if (!trigger) return;

    var targetPage = trigger.getAttribute('data-nav-target') ||
      trigger.getAttribute('data-target') ||
      (trigger.hasAttribute('data-back-members') ? 'members' : '');
    if (!targetPage) return;

    var target = document.querySelector(
      '.main-content > article[data-page="' + targetPage + '"]'
    );
    if (!target) return;

    tagReveals(target);
    revealAll(target);
  }, true);

  /* ---------------- boot ---------------- */

  function boot() {
    var initialArticle = activeArticle();
    if (initialArticle) lastActivePage = initialArticle.dataset.page;

    prepareCounts(document);
    Array.prototype.forEach.call(
      document.querySelectorAll('.main-content > article'),
      function (article) {
        tagReveals(article);
      }
    );

    // Show the initial page's content immediately, the same way a tab switch
    // does. Otherwise the reveal-on-scroll animation leaves the About page
    // blank until the visitor scrolls.
    if (initialArticle) revealAll(initialArticle);

    initRevealObserver();
    initCountObserver();
    initLenis();

    document.addEventListener('visibilitychange', function () {
      document.documentElement.classList.toggle('xlj-bg-paused', document.hidden);
    });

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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
