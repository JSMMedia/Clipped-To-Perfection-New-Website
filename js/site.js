/* Shared behavior for every page: menus, contact button, in-page links. */
(function () {
  'use strict';
  var root = document.documentElement;
  var header = document.querySelector('.hd');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (selector, from) { return (from || document).querySelector(selector); };
  var $$ = function (selector, from) { return Array.prototype.slice.call((from || document).querySelectorAll(selector)); };

  /* js/motion.js fills CTP.fx with animations while motion is on. Every use of it is optional:
     without them things open, close and change at once. */
  var CTP = window.CTP = { $: $, $$: $$, reduced: reduced, fx: {} };

  /* Parts that are built later (map, reviews) tell; js/motion.js asks. Works in either order. */
  var told = {}, waiting = {};
  CTP.tell = function (name, data) {
    told[name] = data;
    (waiting[name] || []).forEach(function (fn) { fn(data); });
  };
  CTP.when = function (name, fn) {
    if (told[name]) fn(told[name]);
    else (waiting[name] = waiting[name] || []).push(fn);
  };

  /* Stops the page behind an open panel from scrolling, without a sideways jump */
  CTP.lockScroll = lockScroll;
  function lockScroll(on) {
    var gap = window.innerWidth - root.clientWidth;
    root.style.overflow = on ? 'hidden' : '';
    document.body.style.paddingRight = on && gap > 0 ? gap + 'px' : '';
  }

  /* Shows or hides a panel, with its animation if there is one */
  function reveal(name, panel, open, isOpen, closed) {
    if (open) {
      panel.hidden = false;
      if (CTP.fx.open) CTP.fx.open(name, panel);
      return;
    }
    function done() {
      if (isOpen()) return; // opened again in the meantime
      panel.hidden = true;
      if (closed) closed();
    }
    if (CTP.fx.close) CTP.fx.close(name, panel, done); else done();
  }

  /* A button that shows and hides one panel. Esc, a press outside and tabbing away all close it. */
  function toggle(name, button, panel, area, options) {
    options = options || {};
    var api = {
      isOpen: false,
      set: function (open) {
        if (open === api.isOpen) return;
        if (open) toggles.forEach(function (t) { if (t !== api) t.set(false); });
        api.isOpen = open;
        button.setAttribute('aria-expanded', String(open));
        if (open) panel.hidden = false;
        if (options.onChange) options.onChange(open);
        reveal(name, panel, open, function () { return api.isOpen; }, options.onClosed);
      }
    };
    button.addEventListener('click', function () { api.set(!api.isOpen); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !api.isOpen) return;
      api.set(false);
      button.focus({ preventScroll: true });
    });
    document.addEventListener('pointerdown', function (e) {
      if (api.isOpen && !area.contains(e.target)) api.set(false);
    });
    area.addEventListener('focusout', function (e) {
      if (api.isOpen && e.relatedTarget && !area.contains(e.relatedTarget)) api.set(false);
    });
    toggles.push(api);
    return api;
  }
  var toggles = [];
  CTP.anyOpen = function () { return toggles.some(function (t) { return t.isOpen; }); };
  function closeAll() { toggles.forEach(function (t) { t.set(false); }); }

  /* ----- Phone and tablet menu ----- */
  var menuButton = $('.menubtn'), panel = $('#mnav'), scrim = $('.scrim');
  var menu = toggle('menu', menuButton, panel, header, {
    onChange: function (open) {
      if (open) scrim.hidden = false;
      header.classList.toggle('menu-open', open);
      $('span', menuButton).textContent = open ? 'Close' : 'Menu';
      lockScroll(open);
      if (open) {
        panel.style.maxHeight = Math.round(window.innerHeight - header.getBoundingClientRect().bottom) + 'px';
        panel.scrollTop = 0;
      }
    },
    onClosed: function () {
      scrim.hidden = true;
      servicesOpen = false;
      servicesList.hidden = true;
      servicesButton.setAttribute('aria-expanded', 'false');
    }
  });
  scrim.addEventListener('click', function () { menu.set(false); });

  var servicesButton = $('button.mi', panel), servicesList = $('#msub'), servicesOpen = false;
  function showServices(open) {
    servicesOpen = open;
    servicesButton.setAttribute('aria-expanded', String(open));
    reveal('list', servicesList, open, function () { return servicesOpen; });
  }
  servicesButton.addEventListener('click', function () { showServices(!servicesOpen); });
  window.matchMedia('(min-width: 900px)').addEventListener('change', function () { closeAll(); });

  /* ----- Desktop SERVICES dropdown ----- */
  toggle('services', $('.nav .nb'), $('#svcmenu'), $('.svcw'));

  /* ----- Floating contact button ----- */
  var fab = $('.fabw'), pop = $('#fabpop');
  pop.tabIndex = -1;
  var popup = toggle('contact', $('.fab', fab), pop, fab, {
    onChange: function (open) {
      if (open) pop.focus({ preventScroll: true });
      onScroll();
    }
  });
  $('.x', pop).addEventListener('click', function () {
    popup.set(false);
    if (fabOn) $('.fab', fab).focus({ preventScroll: true });
  });

  /* ----- On scroll: header shadow, contact button after 560px ----- */
  var topBar = $('.tb'), fabOn = false;
  function showFab(on) {
    if (on === fabOn) return;
    fabOn = on;
    if (on) fab.classList.add('on');
    if (CTP.fx.fab) CTP.fx.fab(on, $('.fab', fab), hide); else hide();
    function hide() { if (!fabOn) fab.classList.remove('on'); }
  }
  CTP.onScroll = onScroll;
  function onScroll() {
    var y = window.scrollY;
    // data-away: js/motion.js has moved the header out of view
    header.classList.toggle('stk', y > 4 && y >= topBar.offsetHeight && !header.hasAttribute('data-away'));
    if (y >= 560) showFab(true);
    else if (!popup.isOpen) showFab(false);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----- Links to a section of the page you are on ----- */
  function pageOf(url) { return url.pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, ''); }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest('a[href]');
    if (!link || link.target || !link.hash || link.origin !== location.origin || pageOf(link) !== pageOf(location)) return;
    var target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    closeAll();
    document.dispatchEvent(new CustomEvent('ctp:jump', { detail: target.id }));
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
})();
