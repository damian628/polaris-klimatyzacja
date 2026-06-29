(function () {
  'use strict';

  var header = document.querySelector('.header');
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileNav = document.querySelector('.mobile-nav');
  var navLinks = document.querySelectorAll('[data-nav]');
  var heroSlides = document.querySelectorAll('.hero__slide');
  var heroDots = document.querySelectorAll('.hero__dot');
  var currentSlide = 0;
  var slideInterval;
  var galleryData = [];

  function t(key, vars) {
    if (window.PolarisI18n) return window.PolarisI18n.t(key, vars);
    return key;
  }

  function galleryAlt(index, fallback) {
    if (window.PolarisI18n) {
      var alt = window.PolarisI18n.getGalleryAlt(index);
      if (alt) return alt;
    }
    return fallback;
  }

  function initMenu() {
    if (!menuToggle || !mobileNav) return;

    menuToggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      mobileNav.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  function closeMobileMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove('is-open');
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function initHeaderScroll() {
    if (!header) return;
    window.addEventListener('scroll', function () {
      header.classList.toggle('header--scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  function setActiveNav() {
    if (!header) return;
    var scrollPos = window.scrollY + header.offsetHeight + 40;
    var sections = document.querySelectorAll('section[id]');
    var current = 'start';

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
    });
  }

  function showSlide(index) {
    if (!heroSlides.length) return;
    currentSlide = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === currentSlide);
      slide.setAttribute('aria-hidden', i === currentSlide ? 'false' : 'true');
    });
    heroDots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === currentSlide);
    });
  }

  function startSlider() {
    if (heroSlides.length <= 1) return;
    clearInterval(slideInterval);
    slideInterval = setInterval(function () {
      showSlide(currentSlide + 1);
    }, 7000);
  }

  function initHero() {
    heroDots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        showSlide(i);
        startSlider();
      });
    });
    showSlide(0);
    startSlider();
  }

  function renderGallery(items) {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    galleryData = items;
    grid.innerHTML = '';

    items.forEach(function (item, i) {
      var alt = galleryAlt(i, item.alt);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery__item reveal-scale';
      btn.style.transitionDelay = (i % 8) * 0.06 + 's';
      btn.setAttribute('aria-label', t('gallery.enlarge', { alt: alt }));
      btn.dataset.index = String(i);

      var img = document.createElement('img');
      img.src = item.thumb;
      img.alt = alt;
      img.loading = i < 8 ? 'eager' : 'lazy';
      img.width = 600;
      img.height = 800;

      btn.appendChild(img);
      btn.addEventListener('click', function () {
        if (window.openLightbox) window.openLightbox(i);
      });
      grid.appendChild(btn);
    });

    if (window.PolarisAnimations && window.PolarisAnimations.observeNew) {
      window.PolarisAnimations.observeNew(grid.querySelectorAll('.reveal-scale'));
    }
  }

  function loadGallery() {
    fetch('assets/data/gallery.json')
      .then(function (res) {
        if (!res.ok) throw new Error('Gallery load failed');
        return res.json();
      })
      .then(renderGallery)
      .catch(function () {
        var grid = document.getElementById('gallery-grid');
        if (grid) {
          grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#6b7280;">' + t('gallery.loadError') + '</p>';
        }
      });
  }

  function initLightbox() {
    var lightbox = document.querySelector('.lightbox');
    if (!lightbox) return;

    var lightboxImg = lightbox.querySelector('.lightbox__img');
    var closeBtn = lightbox.querySelector('.lightbox__close');
    var prevBtn = lightbox.querySelector('.lightbox__prev');
    var nextBtn = lightbox.querySelector('.lightbox__next');
    var counter = lightbox.querySelector('.lightbox__counter');
    var currentIndex = 0;

    function openLightboxGlobal(index) {
      if (!galleryData.length) return;
      currentIndex = index;
      var alt = galleryAlt(currentIndex, galleryData[currentIndex].alt);
      lightboxImg.src = galleryData[currentIndex].full;
      lightboxImg.alt = alt;
      if (counter) {
        counter.textContent = (currentIndex + 1) + ' / ' + galleryData.length;
      }
      lightbox.classList.add('is-open');
      lightbox.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    window.openLightbox = openLightboxGlobal;

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('hidden', '');
      document.body.style.overflow = '';
      lightboxImg.removeAttribute('src');
    }

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    prevBtn.addEventListener('click', function () {
      openLightboxGlobal((currentIndex - 1 + galleryData.length) % galleryData.length);
    });

    nextBtn.addEventListener('click', function () {
      openLightboxGlobal((currentIndex + 1) % galleryData.length);
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevBtn.click();
      if (e.key === 'ArrowRight') nextBtn.click();
    });
  }

  function initGallery() {
    if (window.PolarisI18n) {
      window.PolarisI18n.onReady(loadGallery);
      document.addEventListener('polaris:langchange', function () {
        if (galleryData.length) renderGallery(galleryData);
      });
    } else {
      loadGallery();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initHeaderScroll();
    initHero();
    initGallery();
    initLightbox();
    setActiveNav();
    window.addEventListener('scroll', setActiveNav, { passive: true });
  });
})();
