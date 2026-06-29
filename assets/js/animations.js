(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initReveal() {
    var items = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    if (!items.length) return;

    if (prefersReduced) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { observer.observe(el); });

    window.PolarisAnimations = {
      observeNew: function (nodes) {
        nodes.forEach(function (el) {
          if (el.classList.contains('is-visible')) return;
          observer.observe(el);
        });
      }
    };
  }

  function animateCounter(el, target, suffix, duration) {
    if (prefersReduced) {
      el.textContent = target + (suffix || '');
      return;
    }

    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.floor(start + (target - start) * eased);
      el.textContent = value + (suffix || '');
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  function initCounters() {
    var stats = document.querySelectorAll('[data-count]');
    if (!stats.length) return;

    if (prefersReduced) {
      stats.forEach(function (el) {
        el.textContent = el.dataset.count + (el.dataset.suffix || '');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.dataset.count);
        var suffix = el.dataset.suffix || '';
        var duration = parseInt(el.dataset.duration, 10) || 1800;
        animateCounter(el, target, suffix, duration);
        observer.unobserve(el);
      });
    }, { threshold: 0.4 });

    stats.forEach(function (el) { observer.observe(el); });
  }

  function initFab() {
    var fab = document.querySelector('.fab');
    if (!fab) return;

    window.addEventListener('scroll', function () {
      fab.classList.toggle('fab--visible', window.scrollY > 400);
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    initCounters();
    initFab();
  });
})();
