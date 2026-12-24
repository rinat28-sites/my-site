(function () {
  'use strict';

  // ---------- Год в футере ----------
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Мобильное меню ----------
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav-menu');

  function closeMenu() {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    nav.classList.remove('open');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var isOpen = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!isOpen));
      burger.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
      nav.classList.toggle('open', !isOpen);
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // ---------- Lightbox ----------
  var cards = Array.prototype.slice.call(document.querySelectorAll('.work-card'));
  var works = cards.map(function (card) {
    var img = card.querySelector('img');
    var demoLink = card.querySelector('.work-demo-link');
    return {
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || '',
      title: (card.querySelector('h3') || {}).textContent || '',
      desc: (card.querySelector('.work-body p') || {}).textContent || '',
      demoHref: demoLink ? demoLink.getAttribute('href') : ''
    };
  });

  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbTitle = document.getElementById('lightbox-title');
  var lbDesc = document.getElementById('lightbox-desc');
  var lbCounter = document.getElementById('lightbox-counter');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  var lbDemo = document.getElementById('lightbox-demo-link');
  var currentIndex = 0;
  var lastFocused = null;

  function renderSlide() {
    var item = works[currentIndex];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbTitle.textContent = item.title;
    lbDesc.textContent = item.desc;
    lbCounter.textContent = (currentIndex + 1) + ' / ' + works.length;
    if (lbDemo) {
      lbDemo.hidden = !item.demoHref;
      if (item.demoHref) lbDemo.setAttribute('href', item.demoHref);
      else lbDemo.removeAttribute('href');
    }
  }

  function openLightbox(index) {
    if (!lightbox || !works.length) return;
    currentIndex = (index + works.length) % works.length;
    lastFocused = document.activeElement;
    renderSlide();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    var closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % works.length;
    renderSlide();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + works.length) % works.length;
    renderSlide();
  }

  cards.forEach(function (card, index) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('.work-demo-link')) return;
      openLightbox(index);
    });
    card.addEventListener('keydown', function (e) {
      if (e.target.closest('.work-demo-link')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });
    lbNext.addEventListener('click', nextSlide);
    lbPrev.addEventListener('click', prevSlide);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) closeLightbox();
      closeMenu();
    }
    if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Tab') {
        var focusables = lightbox.querySelectorAll('button, a[href]');
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  // ---------- Кнопка «Заказать» в услуге ----------
  var orderServiceBtn = document.getElementById('order-service-btn');
  var messageInput = document.getElementById('f-message');
  if (orderServiceBtn && messageInput) {
    orderServiceBtn.addEventListener('click', function () {
      if (!messageInput.value.trim()) {
        messageInput.value = 'Интересует одностраничный сайт для малого бизнеса (от 6 000 ₽). ';
      }
    });
  }

  // ---------- Форма обратной связи ----------
  var form = document.getElementById('order-form');
  var successBox = document.getElementById('form-success');
  var resetBtn = document.getElementById('form-reset');

  function setError(inputId, errId, message) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errId);
    if (!input || !err) return;
    err.textContent = message || '';
    input.classList.toggle('invalid', Boolean(message));
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function isValidContact(value) {
    var v = value.trim();
    var digits = v.replace(/\D/g, '');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var tgRe = /^@?[a-zA-Z0-9_]{4,}$/;
    return digits.length >= 10 || emailRe.test(v) || (v.indexOf('@') === 0 && tgRe.test(v));
  }

  if (form && successBox) {
    ['f-name', 'f-contact', 'f-message'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function () {
          el.classList.remove('invalid');
          var err = document.getElementById('err-' + id.slice(2));
          if (err) err.textContent = '';
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('f-name').value.trim();
      var contact = document.getElementById('f-contact').value.trim();
      var message = document.getElementById('f-message').value.trim();
      var ok = true;

      if (name.length < 2) {
        setError('f-name', 'err-name', 'Введите имя (минимум 2 символа)');
        ok = false;
      } else {
        setError('f-name', 'err-name', '');
      }

      if (!isValidContact(contact)) {
        setError('f-contact', 'err-contact', 'Введите телефон (от 10 цифр), почту или ник в Telegram');
        ok = false;
      } else {
        setError('f-contact', 'err-contact', '');
      }

      if (message.length > 0 && message.length < 5) {
        setError('f-message', 'err-message', 'Расскажите чуть подробнее (минимум 5 символов) или оставьте поле пустым');
        ok = false;
      } else {
        setError('f-message', 'err-message', '');
      }

      if (!ok) {
        var firstInvalid = form.querySelector('.invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      form.hidden = true;
      successBox.hidden = false;
      successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        successBox.hidden = true;
        form.hidden = false;
        document.getElementById('f-name').focus();
      });
    }
  }
})();
