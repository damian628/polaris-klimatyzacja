(function () {
  'use strict';

  var EMAIL = 'polarisklimatyzacja@gmail.com';

  function t(key) {
    if (window.PolarisI18n) return window.PolarisI18n.t(key);
    return key;
  }

  function updateNextUrl(form) {
    if (!form) return;
    var nextField = form.querySelector('input[name="_next"]');
    if (nextField) {
      nextField.value = window.location.href.split('#')[0] + '#kontakt';
    }
  }

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    updateNextUrl(form);

    var successBox = document.getElementById('form-success');
    var formWrap = document.getElementById('contact-form-wrap');
    var submitBtn = form.querySelector('.form-submit');

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      var clear = function () {
        field.classList.remove('is-invalid');
        var wrap = field.closest('.form-field');
        if (wrap) wrap.classList.remove('has-error');
      };
      field.addEventListener('input', clear);
      field.addEventListener('change', clear);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(form)) return;

      submitBtn.disabled = true;
      submitBtn.textContent = t('form.sending');

      var data = new FormData(form);

      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          if (res.ok) {
            showSuccess();
            form.reset();
          } else {
            fallbackMailto(form);
          }
        })
        .catch(function () {
          fallbackMailto(form);
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = t('form.submit');
        });
    });

    document.addEventListener('polaris:langchange', function () {
      updateNextUrl(form);
      if (submitBtn && !submitBtn.disabled) {
        submitBtn.textContent = t('form.submit');
      }
    });

    function showSuccess() {
      formWrap.style.display = 'none';
      successBox.classList.add('is-visible');
    }

    function fallbackMailto(f) {
      var data = new FormData(f);
      var subject = encodeURIComponent(t('form.mailtoSubject'));
      var body = encodeURIComponent(
        Array.from(data.entries())
          .filter(function (entry) {
            return entry[0].charAt(0) !== '_';
          })
          .map(function (entry) {
            return entry[0] + ': ' + entry[1];
          })
          .join('\n')
      );
      window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
    }
  }

  function validateForm(form) {
    var valid = true;
    form.querySelectorAll('[required]').forEach(function (field) {
      var ok = true;
      if (field.type === 'checkbox') {
        ok = field.checked;
      } else if (field.type === 'email') {
        ok = field.value.trim() !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
      } else {
        ok = field.value.trim() !== '';
      }
      field.classList.toggle('is-invalid', !ok);
      var wrap = field.closest('.form-field');
      if (wrap) wrap.classList.toggle('has-error', !ok);
      if (!ok) valid = false;
    });
    return valid;
  }

  document.addEventListener('DOMContentLoaded', initContactForm);
})();
