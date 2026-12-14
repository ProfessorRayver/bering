(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Footer year ---- */
  $('#year').textContent = new Date().getFullYear();

  /* ---- Theme toggle ---- */
  $('#themeToggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  /* ---- Sticky nav border ---- */
  var nav = $('#nav');
  var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var burger = $('#burger');
  var links = $('#navLinks');
  function setMenu(open) {
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  $$('a', links).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---- Reveal on scroll + active nav link ---- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    var navMap = {};
    $$('a', links).forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          $$('a', links).forEach(function (a) { a.classList.remove('is-active'); });
          if (navMap[e.target.id]) navMap[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Project filter ---- */
  var filters = $$('.filter');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      var f = btn.getAttribute('data-filter');
      $$('#projectGrid .project').forEach(function (p) {
        var show = f === 'all' || p.getAttribute('data-cat').split(' ').indexOf(f) !== -1;
        p.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---- Certificate lightbox ---- */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lastFocus = null;
  function openLb(src, title) {
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = title + ' certificate'; lbCap.textContent = title;
    lb.hidden = false; document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }
  function closeLb() {
    lb.hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('.cert').forEach(function (c) {
    c.addEventListener('click', function () { openLb(c.dataset.img, c.dataset.title); });
  });
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lb.hidden) closeLb();
  });

  /* ---- Contact form (opens the visitor's email app; no backend needed) ---- */
  var form = $('#contactForm'), note = $('#formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ['name', 'email', 'message'].forEach(function (n) {
      var el = form.elements[n];
      var valid = el.value.trim() && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    note.classList.toggle('err', !ok);
    if (!ok) { note.textContent = 'Please fill in all fields with a valid email.'; return; }

    var subject = encodeURIComponent('Portfolio inquiry from ' + form.name.value.trim());
    var body = encodeURIComponent(form.message.value.trim() + '\n\n— ' + form.name.value.trim() + ' (' + form.email.value.trim() + ')');
    window.location.href = 'mailto:charmaegbering10@gmail.com?subject=' + subject + '&body=' + body;
    note.textContent = 'Opening your email app…';
    form.reset();
  });
})();
