(function () {
  'use strict';

  var LANGS = ['pl', 'de', 'cs'];
  var DEFAULT = 'pl';
  var currentLang = DEFAULT;
  var strings = {};
  var ready = false;
  var pending = [];

  function getNested(obj, key) {
    var parts = key.split('.');
    var val = obj;
    for (var i = 0; i < parts.length; i++) {
      if (val == null || typeof val !== 'object') return undefined;
      val = val[parts[i]];
    }
    return val;
  }

  function interpolate(str, vars) {
    if (!vars || typeof str !== 'string') return str;
    return str.replace(/\{\{(\w+)\}\}/g, function (_, name) {
      return vars[name] != null ? vars[name] : '';
    });
  }

  function t(key, vars) {
    var val = getNested(strings, key);
    if (val == null) return key;
    if (typeof val === 'string') return interpolate(val, vars);
    return val;
  }

  function getLangFromUrl() {
    var match = window.location.search.match(/[?&]lang=(pl|de|cs)\b/);
    return match ? match[1] : null;
  }

  function detectLang() {
    return getLangFromUrl() || localStorage.getItem('polaris-lang') || DEFAULT;
  }

  function updateUrl(lang) {
    var url = new URL(window.location.href);
    if (lang === DEFAULT) {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', lang);
    }
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  }

  function setMeta(name, content, attr) {
    if (!content) return;
    var selector = attr === 'property'
      ? 'meta[property="' + name + '"]'
      : 'meta[name="' + name + '"]';
    var el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  }

  function applyMeta() {
    document.title = t('meta.title');
    setMeta('description', t('meta.description'));
    setMeta('og:title', t('meta.ogTitle'), 'property');
    setMeta('og:description', t('meta.ogDescription'), 'property');
    setMeta('og:locale', t('meta.ogLocale'), 'property');
    document.documentElement.lang = currentLang;
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var val = t(el.dataset.i18nHtml);
      if (typeof val === 'string') el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
    });

    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      el.title = t(el.dataset.i18nTitle);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      el.alt = t(el.dataset.i18nAlt);
    });

    document.querySelectorAll('[data-i18n-list]').forEach(function (el) {
      var items = t(el.dataset.i18nList);
      if (!Array.isArray(items)) return;
      el.querySelectorAll('li').forEach(function (li, i) {
        if (items[i] != null) li.textContent = items[i];
      });
    });

    document.querySelectorAll('[data-i18n-list-html]').forEach(function (el) {
      var items = t(el.dataset.i18nListHtml);
      if (!Array.isArray(items)) return;
      el.querySelectorAll('li').forEach(function (li, i) {
        if (items[i] != null) li.innerHTML = items[i];
      });
    });

    document.querySelectorAll('select[data-i18n-options]').forEach(function (sel) {
      var opts = t(sel.dataset.i18nOptions);
      if (!Array.isArray(opts)) return;
      sel.querySelectorAll('option').forEach(function (opt, i) {
        if (!opts[i]) return;
        opt.textContent = opts[i].label;
        opt.value = opts[i].value;
      });
    });

    document.querySelectorAll('[data-i18n-name]').forEach(function (el) {
      el.name = t(el.dataset.i18nName);
    });

    document.querySelectorAll('[data-i18n-value]').forEach(function (el) {
      el.value = t(el.dataset.i18nValue);
    });

    document.querySelectorAll('label[data-i18n-for]').forEach(function (label) {
      var key = label.dataset.i18nFor;
      var required = label.querySelector('.required');
      label.innerHTML = t(key) + (required ? ' <span class="required">*</span>' : '');
    });

    var formSubject = document.querySelector('input[name="_subject"]');
    if (formSubject) formSubject.value = t('form.subject');

    applyMeta();
    updateLangSwitcher();
  }

  function updateLangSwitcher() {
    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      var lang = btn.dataset.setLang;
      var isActive = lang === currentLang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  function loadLang(lang) {
    return fetch('assets/data/i18n/' + lang + '.json?v=4')
      .then(function (res) {
        if (!res.ok) throw new Error('i18n load failed');
        return res.json();
      })
      .then(function (data) {
        strings = data;
        currentLang = lang;
        localStorage.setItem('polaris-lang', lang);
        updateUrl(lang);
        applyTranslations();
        ready = true;
        document.dispatchEvent(new CustomEvent('polaris:langchange', { detail: { lang: lang } }));
        pending.forEach(function (fn) { fn(); });
        pending = [];
      });
  }

  function setLang(lang) {
    if (LANGS.indexOf(lang) < 0) return Promise.resolve();
    if (lang === currentLang && ready) {
      applyTranslations();
      return Promise.resolve();
    }
    return loadLang(lang).catch(function () {
      if (lang !== DEFAULT) return loadLang(DEFAULT);
    });
  }

  function initSwitcher() {
    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(btn.dataset.setLang);
        var mobileNav = document.querySelector('.mobile-nav');
        var menuToggle = document.querySelector('.menu-toggle');
        if (mobileNav && mobileNav.classList.contains('is-open')) {
          mobileNav.classList.remove('is-open');
          if (menuToggle) {
            menuToggle.classList.remove('is-open');
            menuToggle.setAttribute('aria-expanded', 'false');
          }
          mobileNav.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        }
      });
    });
  }

  function onReady(fn) {
    if (ready) fn();
    else pending.push(fn);
  }

  window.PolarisI18n = {
    t: t,
    setLang: setLang,
    getLang: function () { return currentLang; },
    onReady: onReady,
    getGalleryAlt: function (index) {
      var alts = t('gallery.alts');
      return Array.isArray(alts) && alts[index] != null ? alts[index] : '';
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    initSwitcher();
    setLang(detectLang());
  });
})();
