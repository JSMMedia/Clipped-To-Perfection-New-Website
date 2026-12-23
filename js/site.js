/* Shared behavior for every page: menus, contact button, in-page links. */
(function () {
  'use strict';
  var root = document.documentElement;
  var header = document.querySelector('.hd');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (selector, from) { return (from || document).querySelector(selector); };
  var $$ = function (selector, from) { return Array.prototype.slice.call((from || document).querySelectorAll(selector)); };

  /* Stops the page behind an open panel from scrolling, without a sideways jump */
  function lockScroll(on) {
    var gap = window.innerWidth - root.clientWidth;
    root.style.overflow = on ? 'hidden' : '';
    document.body.style.paddingRight = on && gap > 0 ? gap + 'px' : '';
  }

  /* A button that shows and hides one panel. Esc, a press outside and tabbing away all close it. */
  function toggle(button, panel, area, options) {
    options = options || {};
    var api = {
      isOpen: false,
      set: function (open) {
        if (open === api.isOpen) return;
        if (open) toggles.forEach(function (t) { if (t !== api) t.set(false); });
        api.isOpen = open;
        panel.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        if (options.onChange) options.onChange(open);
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
  function closeAll() { toggles.forEach(function (t) { t.set(false); }); }

  /* ----- Phone and tablet menu ----- */
  var menuButton = $('.menubtn'), panel = $('#mnav'), scrim = $('.scrim');
  var menu = toggle(menuButton, panel, header, {
    onChange: function (open) {
      scrim.hidden = !open;
      header.classList.toggle('menu-open', open);
      $('span', menuButton).textContent = open ? 'Close' : 'Menu';
      lockScroll(open);
      if (open) {
        panel.style.maxHeight = Math.round(window.innerHeight - header.getBoundingClientRect().bottom) + 'px';
        panel.scrollTop = 0;
      } else {
        showServices(false);
      }
    }
  });
  scrim.addEventListener('click', function () { menu.set(false); });

  var servicesButton = $('button.mi', panel), servicesList = $('#msub');
  function showServices(open) {
    servicesList.hidden = !open;
    servicesButton.setAttribute('aria-expanded', String(open));
  }
  servicesButton.addEventListener('click', function () { showServices(servicesList.hidden); });
  window.matchMedia('(min-width: 900px)').addEventListener('change', function () { closeAll(); });

  /* ----- Desktop SERVICES dropdown ----- */
  toggle($('.nav .nb'), $('#svcmenu'), $('.svcw'));

  /* ----- Floating contact button ----- */
  var fab = $('.fabw'), pop = $('#fabpop');
  pop.tabIndex = -1;
  var popup = toggle($('.fab', fab), pop, fab, {
    onChange: function (open) {
      if (open) pop.focus({ preventScroll: true });
      onScroll();
    }
  });
  $('.x', pop).addEventListener('click', function () {
    popup.set(false);
    if (fab.classList.contains('on')) $('.fab', fab).focus({ preventScroll: true });
  });

  /* ----- On scroll: header shadow, contact button after 560px ----- */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('stk', y > 4 && header.getBoundingClientRect().top <= 0.5);
    if (y >= 560) fab.classList.add('on');
    else if (!popup.isOpen) fab.classList.remove('on');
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

  window.CTP = { $: $, $$: $$, reduced: reduced, lockScroll: lockScroll };
})();
