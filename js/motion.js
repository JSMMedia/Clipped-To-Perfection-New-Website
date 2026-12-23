/* Motion for every page (GSAP, ScrollTrigger, SplitText). The page works without this file.
   1. Header   2. Page intro   3. Reveals on scroll   4. Menus, contact button, map, reviews
   5. Sliders, lightbox   6. Form
   Under prefers-reduced-motion only the header part runs, without its animation. */
(function () {
  'use strict';
  var root = document.documentElement, g = window.gsap, ST = window.ScrollTrigger, SP = window.SplitText;
  if (!window.CTP || !g || !ST || !SP) { root.classList.remove('motion'); return; }
  var CTP = window.CTP, $ = CTP.$, $$ = CTP.$$;
  var moving = false; // true while motion is allowed
  g.registerPlugin(ST, SP);

  /* What is on the page and not display:none */
  function shown(selector, from) {
    return $$(selector, from).filter(function (el) { return el.getClientRects().length; });
  }
  /* Reveals are only for what has not been seen yet: anything on screen or above it stays as it is */
  function below(el) { return el.getBoundingClientRect().top >= window.innerHeight; }

  /* ---------- 1. Header steps aside ---------- */
  (function () {
    var header = $('.hd'), chips = $('.chips');
    var state = { v: 1 }, up = true, last = window.scrollY, run = 0;

    function draw() {
      var height = header.offsetHeight;
      if (state.v > 0.999) {
        header.style.transform = '';
        header.removeAttribute('data-away');
      } else {
        header.style.transform = 'translateY(' + -(1 - state.v) * (height + 2) + 'px)';
        header.toggleAttribute('data-away', state.v < 0.05);
      }
      if (chips) { // the section row sticks right under the header, wherever that is
        var y = 0;
        if (state.v < 0.999 && getComputedStyle(chips).position === 'sticky') {
          var natural = chips.previousElementSibling.getBoundingClientRect().bottom;
          y = Math.max(natural, height * state.v) - Math.max(natural, height);
        }
        chips.style.transform = y ? 'translateY(' + y + 'px)' : '';
      }
      CTP.onScroll();
    }
    function show(on) {
      if (on === up) return;
      up = on;
      g.to(state, {
        v: on ? 1 : 0,
        duration: moving ? (on ? 0.32 : 0.24) : 0,
        ease: on ? 'power3.out' : 'power2.in',
        overwrite: true, onUpdate: draw, onComplete: draw
      });
    }
    function inUse() {
      var focused = document.activeElement;
      return CTP.anyOpen() || (header.contains(focused) && focused.matches(':focus-visible'));
    }
    window.addEventListener('scroll', function () {
      var y = window.scrollY, by = y - last;
      last = y;
      run = Math.sign(by) === Math.sign(run) ? run + by : by;
      if (y < 420 || run < -14) show(true);
      else if (run > 24 && !inUse()) show(false);
      if (!up || state.v < 1) draw();
    }, { passive: true });
    header.addEventListener('focusin', function () { if (inUse()) show(true); });
  })();

  /* ---------- Shared moves ---------- */
  /* Mowing passes: neighboring strips slide off in opposite directions while the photo settles */
  function mow(box) {
    var cover = $('.mow', box), t = g.timeline();
    t.set(cover, { display: 'flex' }, 0);
    t.fromTo(shown('i', cover), { yPercent: 0 }, {
      yPercent: function (i) { return i % 2 ? 102 : -102; },
      duration: 0.95, stagger: 0.075, ease: 'power3.inOut'
    }, 0.05);
    t.fromTo($('img', box), { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'power2.out', clearProps: 'transform' }, 0.1);
    t.set(cover, { display: 'none' });
    return t;
  }
  /* A photo easing back to its size. Its own hover transition is off meanwhile. */
  function settle(images, from, duration, stagger, delay) {
    g.set(images, { transition: 'none' });
    g.fromTo(images, { scale: from }, {
      scale: 1, duration: duration, stagger: stagger, delay: delay, ease: 'power2.out', clearProps: 'transform,transition'
    });
  }
  /* Lines that draw themselves */
  function draw(t, paths, duration, at) {
    paths.forEach(function (path, i) {
      var length = path.getTotalLength() + 1;
      t.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, {
        strokeDashoffset: 0, duration: duration, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset'
      }, i ? '<0.12' : at);
    });
  }
  function once(trigger, start) { return { trigger: trigger, start: start, once: true }; }
  var SHUT_UP = 'inset(0% 0% 100% 0%', SHUT_DOWN = 'inset(100% 0% 0% 0%', OPEN = 'inset(0% 0% 0% 0%';

  /* ---------- 2. Page intro ---------- */
  function intro() {
    var t = g.timeline({ defaults: { ease: 'power3.out' } });
    var photo = $('.mediaclip'), title = $('.hh h1, .hero h1'), chk = $('.chk');
    var rest = shown('.hh .sub, .hh .acts, .hero p, .formcard, .sx .card');
    var at = photo ? 0.2 : 0;

    if (photo) t.add(mow(photo), 0);
    if (title) {
      var split = new SP(title, { type: 'lines', mask: 'lines' });
      g.set(split.masks, { paddingBottom: '0.18em', marginBottom: '-0.18em' }); // room for g and p
      t.from(split.lines, { yPercent: 125, duration: 0.9, stagger: 0.1, onComplete: function () { split.revert(); } }, at);
    }
    if (rest.length) {
      t.fromTo(rest, { y: 22, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.65, stagger: 0.1, clearProps: 'transform,opacity'
      }, title ? at + 0.35 : 0);
    }
    var hero = $('.hero:not(.legalhero)'), depth = hero && hero.firstElementChild;
    if (depth) t.from(depth, { scale: 1.12, duration: 1.8, ease: 'power2.out' }, 0);
    shown('.hh .inset').forEach(function (inset) {
      t.fromTo(inset, { y: 56, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.9 }, 0.8);
    });
    if (chk) { // Message sent
      t.fromTo(chk, { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.55, ease: 'back.out(1.9)' }, 0.25);
      draw(t, $$('path', chk), 0.55, 0.4);
      t.fromTo($('.chkring', chk), { scale: 1, opacity: 0.55 }, { scale: 2.1, opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.7);
    }
  }

  /* ---------- 3. Reveals on scroll ---------- */
  function scrolled() {
    var wide = window.innerWidth >= 900;

    /* Depth: hero photos and the inset photo move a little slower or faster than the page */
    var hero = $('.hero:not(.legalhero)');
    if (hero) g.to(hero.firstElementChild, { y: 56, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    shown('.hh .inset').forEach(function (inset) {
      g.to(inset, { yPercent: -26, ease: 'none', scrollTrigger: { trigger: '.hh', start: 'top top', end: 'bottom top', scrub: 0.3 } });
    });
    $$('.why .ph img').forEach(function (photo) {
      g.set(photo, { height: '116%', top: '-8%' });
      g.fromTo(photo, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: photo.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* Words fill as you read */
    $$('.intro .h2').forEach(function (heading) {
      var split = new SP(heading, { type: 'words' });
      g.fromTo(split.words, { opacity: 0.18 }, {
        opacity: 1, duration: 0.5, stagger: 0.12, ease: 'none',
        scrollTrigger: { trigger: heading, start: 'top 84%', end: wide ? 'top 46%' : 'top 52%', scrub: 0.4 }
      });
    });

    /* Mowing passes on the owner and closing photos */
    $$('.own .ph, .ctab .im').filter(below).forEach(function (box) {
      g.set($('.mow', box), { display: 'flex' });
      ST.create(Object.assign(once(box, 'top 72%'), { onEnter: function () { mow(box); } }));
    });

    /* Why Choose: lines and icons draw in */
    $$('.why .row').filter(below).forEach(function (row) {
      var t = g.timeline({ scrollTrigger: once(row, 'top 84%') }), hand = $('.hand', row);
      t.from($('.ln', row), { scaleX: 0, duration: 0.85, ease: 'power3.inOut' }, 0);
      t.fromTo($('.ic', row), { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.8)' }, 0.2);
      draw(t, $$('.ic path, .ic circle', row), 0.6, 0.35);
      if (hand) t.fromTo(hand, { rotation: -300, svgOrigin: '12 12' }, { rotation: 0, duration: 1.3, ease: 'power3.out' }, 0.45);
      t.from(row.lastElementChild, { y: 20, autoAlpha: 0, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, 0.25);
    });

    /* Owner story: bar, panel, words */
    $$('.story').filter(below).forEach(function (story) {
      var t = g.timeline({ scrollTrigger: once(story, 'top 80%') });
      t.from($('.sb', story), { scaleY: 0, duration: 0.55, ease: 'power3.inOut' }, 0);
      t.from($('.sw', story), { scaleX: 0, duration: 0.8, ease: 'power3.inOut' }, 0.3);
      t.from($('.stx', story), { autoAlpha: 0, duration: 0.6, ease: 'power1.out' }, 0.65);
    });

    /* Service cards: neighboring photos open in opposite directions */
    var cards = $$('.sc'), waiting = cards.filter(below);
    waiting.forEach(function (card) {
      g.set(card, { transition: 'none', autoAlpha: 0, y: 40 });
      g.set($('.im', card), { clipPath: (cards.indexOf(card) % 2 ? SHUT_UP : SHUT_DOWN) + ')' });
    });
    if (waiting.length) ST.batch(waiting, { start: 'top 86%', once: true, interval: 0.12, onEnter: function (batch) {
      batch.forEach(function (card, n) {
        var delay = Math.min(n, 5) * 0.11, t = g.timeline({ delay: delay });
        t.to(card, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', clearProps: 'transform,transition' }, 0);
        t.fromTo($('.im', card), { clipPath: (cards.indexOf(card) % 2 ? SHUT_UP : SHUT_DOWN) + ')' }, {
          clipPath: OPEN + ')', duration: 0.8, ease: 'power2.inOut', clearProps: 'clipPath'
        }, 0);
        settle([$('.im img', card)], 1.22, 1.2, 0, delay + 0.1);
      });
    } });

    $$('.alist').filter(below).forEach(function (list) {
      g.from($$('li', list), { x: -14, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out', clearProps: 'transform', scrollTrigger: once(list, 'top 78%') });
    });

    /* Our Work: before and after sweep, then the project details */
    (CTP.sliders || []).forEach(sweep);
    $$('.pj .inf').forEach(function (info) {
      var t = g.timeline({ scrollTrigger: once(info, 'top 82%'), defaults: { ease: 'power3.out' } });
      t.fromTo($('.tag', info), { clipPath: 'inset(0% 100% 0% 0% round 15px)' }, { clipPath: 'inset(0% 0% 0% 0% round 15px)', duration: 0.5, ease: 'power3.inOut', clearProps: 'clipPath' }, 0);
      t.from($$('h3, .d', info), { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.08, clearProps: 'transform' }, 0.12);
      t.fromTo($$('dl, dl div', info), { '--w': 0 }, { '--w': 1, duration: 0.7, stagger: 0.12, ease: 'power3.inOut' }, 0.3);
      t.from($$('dt, dd', info), { y: 8, autoAlpha: 0, duration: 0.4, stagger: 0.05, clearProps: 'transform' }, 0.45);
      t.from($('.acts', info), { y: 12, autoAlpha: 0, duration: 0.45, clearProps: 'transform' }, 0.7);
    });

    /* Browse by Service: titles rise, photos open in passes */
    $$('.strip').filter(below).forEach(function (strip) {
      var top = $('.top', strip);
      g.from($$('h3, p, .more', top), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'transform', scrollTrigger: once(top, 'top 90%') });
    });
    function shut(i) { return (i % 2 ? SHUT_UP : SHUT_DOWN) + ' round 8px)'; }
    var rows = $$('.strip .th').filter(below);
    rows.forEach(function (row) { g.set($$('.tile', row), { clipPath: shut }); });
    if (rows.length) ST.batch(rows, { start: 'top 88%', once: true, onEnter: function (batch) {
      batch.forEach(function (row, n) {
        var tiles = $$('.tile', row), delay = Math.min(n, 3) * 0.08;
        g.fromTo(tiles, { clipPath: shut }, {
          clipPath: OPEN + ' round 8px)', duration: 0.7, stagger: 0.08, delay: delay, ease: 'power3.inOut', overwrite: true, clearProps: 'clipPath'
        });
        settle($$('.tile img', row), 1.2, 0.9, 0.08, delay);
      });
    } });

    /* Mown stripes on the green closing band */
    $$('.lawn').filter(below).forEach(function (lawn) {
      g.fromTo(shown('i', lawn), {
        scaleY: 0, transformOrigin: function (i) { return i % 4 < 2 ? '50% 0%' : '50% 100%'; }
      }, { scaleY: 1, duration: 0.8, stagger: 0.06, ease: 'power3.inOut', scrollTrigger: once(lawn, 'top 78%') });
    });
  }

  /* From the full before photo to 12, then to rest at 50. A touch, drag or key press stops it. */
  function sweep(slider) {
    var bar = $('.bar', slider.box), input = slider.input, t = null, stopped = false;
    slider.n = 100;
    slider.draw();
    g.set(bar, { autoAlpha: 0 });
    function stop() {
      if (stopped) return;
      stopped = true;
      if (t) t.kill();
      g.set(bar, { autoAlpha: 1 });
      g.set($('.knob', bar), { clearProps: 'transform' });
      input.value = slider.n; // keyboard steps go on from where the handle is
    }
    function onKey(e) { if (e.key !== 'Tab' && e.key !== 'Shift') stop(); }
    input.addEventListener('pointerdown', stop, { once: true });
    input.addEventListener('input', function () { stopped = true; if (t) t.kill(); g.set(bar, { autoAlpha: 1 }); }, { once: true });
    input.addEventListener('keydown', onKey);
    ST.create(Object.assign(once(slider.box, 'top 62%'), { onEnter: function () {
      if (stopped) return;
      t = g.timeline({ onComplete: function () { stopped = true; } });
      t.to(bar, { autoAlpha: 1, duration: 0.2 }, 0.1)
        .to(slider, { n: 12, duration: 1.35, ease: 'power2.inOut', onUpdate: slider.draw }, 0.15)
        .to(slider, { n: 50, duration: 0.85, ease: 'power3.inOut', onUpdate: slider.draw }, 1.62)
        .fromTo($('.knob', bar), { scale: 1 }, { scale: 1.14, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' }, 2.4);
    } }));
  }

  /* The map: rings spread from Lecanto and each pin lands as they reach it. The popup comes last. */
  function mapIntro(m) {
    var home = m.map.latLngToContainerPoint(m.home), size = m.map.getSize().x * 1.04;
    var rings = L.marker(m.home, {
      interactive: false, keyboard: false, zIndexOffset: -10000,
      icon: L.divIcon({ className: 'rings', iconSize: [0, 0], html: '<i></i><i></i><i></i>' })
    }).addTo(m.map);
    var circles = $$('i', rings.getElement());
    g.set(circles, { width: size, height: size, xPercent: -50, yPercent: -50 });

    var pins = Object.keys(m.markers).map(function (city) {
      return { el: m.markers[city].getElement(), far: home.distanceTo(m.map.latLngToContainerPoint(m.markers[city].getLatLng())) };
    });
    var farthest = Math.max.apply(null, pins.map(function (p) { return p.far; }));
    g.killTweensOf(m.popup);
    g.set(m.popup, { opacity: 0 });

    var t = g.timeline({ scrollTrigger: once(m.box, 'top 66%'), onComplete: function () { rings.remove(); } });
    t.fromTo(circles, { scale: 0.04, opacity: 0.75 }, { scale: 1, opacity: 0, duration: 1.9, stagger: 0.3, ease: 'power1.out', immediateRender: false }, 0.38);
    pins.forEach(function (p) {
      var pin = $('.pi', p.el), label = $('.plab', p.el), at = p.far / farthest * 1.05 + (p.far ? 0.28 : 0);
      g.killTweensOf(pin);
      g.set(pin, { autoAlpha: 0, y: -52, scaleX: 1, scaleY: 1 });
      t.to(pin, { autoAlpha: 1, duration: 0.12, ease: 'none' }, at);
      t.to(pin, { y: 0, duration: 0.34, ease: 'power2.in' }, at);
      t.fromTo(pin, { scaleY: 0.78, scaleX: 1.1, transformOrigin: '50% 100%' }, {
        scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)', immediateRender: false, clearProps: 'transform'
      }, at + 0.34);
      if (p.el.classList.contains('act')) return; // the open popup already says the name
      g.set(label, { transition: 'none', opacity: 0 });
      t.to(label, { opacity: 1, duration: 0.25, clearProps: 'opacity,transition' }, at + 0.36);
    });
    t.fromTo(m.popup, { scale: 0.86, y: 10, transformOrigin: '50% 100%' }, { scale: 1, y: 0, opacity: 1, duration: 0.36, ease: 'back.out(1.6)', clearProps: 'transform' }, 1.75);
  }

  /* Reviews: cards slide in, stars turn on, the rating counts up to the real number */
  function reviewsIntro(section) {
    if (!below(section)) return;
    var cards = $$('.rv', section), sum = $('.rsum .top', section);
    var OFF = { scale: 0, rotation: -50, transformOrigin: '50% 50%' };
    function stars(t, from, at) {
      t.to($$('.stars svg', from), { scale: 1, rotation: 0, duration: 0.42, stagger: 0.055, ease: 'back.out(2.2)', clearProps: 'transform' }, at);
    }
    g.set($$('.stars svg', section), OFF);
    if (sum) {
      var number = $('.n', sum), real = number.textContent, count = { v: 0 };
      var t = g.timeline({ scrollTrigger: once(sum, 'top 84%') });
      stars(t, sum, 0.1);
      t.to(count, {
        v: parseFloat(real), duration: 0.9, ease: 'power2.out',
        onUpdate: function () { number.textContent = count.v.toFixed(1); },
        onComplete: function () { number.textContent = real; }
      }, 0.1);
    }
    g.set(cards, { x: 60, autoAlpha: 0 });
    ST.batch(cards, { start: 'top 88%', once: true, onEnter: function (batch) {
      batch.forEach(function (card, n) {
        var t = g.timeline({ delay: Math.min(n, 5) * 0.09 });
        t.to(card, { x: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' }, 0);
        stars(t, card, 0.25);
      });
    } });
    ST.refresh();
  }

  /* ---------- 4. and 5. What the other scripts call when something opens, closes or changes ---------- */
  function rise(els, from, duration, stagger, delay, ease) { // the parts of a panel, one after the other
    g.set(els, { transition: 'none' });
    g.fromTo(els, Object.assign({ autoAlpha: 0 }, from), {
      x: 0, y: 0, autoAlpha: 1, duration: duration, stagger: stagger, delay: delay, ease: ease, overwrite: true,
      clearProps: 'transform,transition,opacity,visibility'
    });
  }
  function stop(els) { g.killTweensOf(els); g.set(els, { clearProps: 'all' }); }
  var PANELS = {
    menu: function (panel) {
      g.fromTo(panel, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% -12% 0%)', duration: 0.38, ease: 'power3.out', clearProps: 'clipPath' });
      rise($$('.mnav > .mi, .mnav .macts > a'), { y: -14 }, 0.32, 0.04, 0.06, 'power3.out');
      g.fromTo('.scrim', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
    },
    list: function (list) {
      g.from(list, { height: 0, paddingTop: 0, paddingBottom: 0, duration: 0.32, ease: 'power3.out', clearProps: 'height,paddingTop,paddingBottom' });
      rise($$('a', list), { x: -10 }, 0.26, 0.02, 0.05, 'power2.out');
    },
    services: function (panel) {
      g.fromTo(panel, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.24, ease: 'power3.out', clearProps: 'transform' });
      rise($$('a', panel), { y: 6 }, 0.22, 0.014, 0.03, 'power2.out');
    },
    contact: function (panel) {
      g.fromTo(panel, { scale: 0.8, opacity: 0, transformOrigin: '92% 100%' }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.5)', clearProps: 'transform' });
      rise($$('.btn, .btn2', panel), { y: 12 }, 0.28, 0.06, 0.08, 'power3.out');
    }
  };
  /* The style max-height that js/site.js gives the phone menu has to survive the clean-up */
  function clean(panel) { g.killTweensOf(panel); g.set(panel, { clearProps: 'clipPath,transform,opacity,visibility,height,paddingTop,paddingBottom' }); }

  var hidden = null, leaving = null; // lightbox: the thumbnail whose photo is out, the step under way
  function giveBack() { if (hidden) g.set(hidden, { clearProps: 'opacity,visibility' }); hidden = null; }
  /* Where the big photo has to be to sit exactly on its thumbnail */
  function fit(photo, thumb) {
    var a = thumb.getBoundingClientRect(), b = photo.getBoundingClientRect();
    if (!a.width || !b.width || !b.height) return null;
    var k = Math.max(a.width / b.width, a.height / b.height);
    var x = Math.max(0, (b.width - a.width / k) / 2), y = Math.max(0, (b.height - a.height / k) / 2);
    return {
      x: a.left + a.width / 2 - b.left - b.width / 2,
      y: a.top + a.height / 2 - b.top - b.height / 2,
      scale: k,
      clipPath: 'inset(' + y + 'px ' + x + 'px ' + y + 'px ' + x + 'px round ' + 8 / k + 'px)'
    };
  }
  var FULL = 'inset(0px 0px 0px 0px round 4px)';

  var FX = {
    open: function (name, panel) { clean(panel); PANELS[name](panel); },
    close: function (name, panel, done) {
      g.killTweensOf(panel);
      function end() { clean(panel); if (name === 'menu') stop('.scrim'); done(); }
      if (name === 'list') g.to(panel, { height: 0, paddingTop: 0, paddingBottom: 0, autoAlpha: 0, duration: 0.2, ease: 'power2.in', onComplete: end });
      else if (name === 'contact') g.to(panel, { scale: 0.9, autoAlpha: 0, transformOrigin: '92% 100%', duration: 0.15, ease: 'power2.in', onComplete: end });
      else {
        g.to(panel, { autoAlpha: 0, y: -8, duration: 0.16, ease: 'power2.in', onComplete: end });
        if (name === 'menu') g.to('.scrim', { autoAlpha: 0, duration: 0.16, ease: 'power2.in', overwrite: true });
      }
    },
    fab: function (on, button, done) {
      stop(button);
      g.set(button, { transition: 'none' });
      if (on) g.fromTo(button, { scale: 0.4, y: 16, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.7)', clearProps: 'all' });
      else g.to(button, { scale: 0.5, y: 12, autoAlpha: 0, duration: 0.2, ease: 'power2.in', onComplete: function () { done(); stop(button); } });
    },

    popup: function (on, content, marker) {
      g.killTweensOf(content);
      if (on) {
        // opacity only: a hidden popup could not take the keyboard focus
        g.fromTo(content, { scale: 0.86, y: 10, opacity: 0, transformOrigin: '50% 100%' }, { scale: 1, y: 0, opacity: 1, duration: 0.34, delay: 0.12, ease: 'back.out(1.6)', clearProps: 'transform' });
        FX.hop(marker);
      } else g.to(content, { scale: 0.92, opacity: 0, transformOrigin: '50% 100%', duration: 0.14, ease: 'power2.in' });
    },
    hop: function (marker) {
      var pin = $('.pi', marker);
      if (g.isTweening(pin) || g.getProperty(pin, 'opacity') < 1) return;
      g.timeline()
        .to(pin, { y: -11, duration: 0.18, ease: 'power2.out' })
        .to(pin, { y: 0, duration: 0.2, ease: 'power2.in' })
        .fromTo(pin, { scaleY: 0.88, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.3, ease: 'back.out(3)', immediateRender: false, clearProps: 'transform' });
    },
    grow: function (text, open, flip) {
      var from = text.offsetHeight;
      g.killTweensOf(text);
      g.set(text, { clearProps: 'height,overflow' });
      if (open) {
        flip();
        g.fromTo(text, { height: from, overflow: 'hidden' }, { height: text.offsetHeight, duration: 0.36, ease: 'power3.out', clearProps: 'height,overflow' });
      } else {
        g.fromTo(text, { height: from, overflow: 'hidden' }, {
          height: Math.round(parseFloat(getComputedStyle(text).lineHeight) * 4), duration: 0.26, ease: 'power2.inOut',
          onComplete: function () { flip(); g.set(text, { clearProps: 'height,overflow' }); }
        });
      }
    },
    roll: function (label, up) {
      g.fromTo(label, { y: up ? 9 : -9, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, ease: 'power2.out', overwrite: true, clearProps: 'transform,opacity' });
    },

    glide: (function () {
      var now = null;
      return function (box, duration, paint) {
        if (!now) now = Object.assign({}, box);
        function step() { paint(now); }
        g.to(now, Object.assign({ duration: duration, ease: 'power3.out', overwrite: true, onUpdate: step }, box));
        if (!duration) step();
      };
    })(),
    slide: function (slider, to) {
      g.to(slider, { n: to, duration: 0.22, ease: 'power3.out', overwrite: true, onUpdate: slider.draw });
    },

    openPhoto: function (photo, thumb, parts) {
      giveBack();
      leaving = null;
      g.fromTo(parts.back, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out', overwrite: true });
      g.fromTo(parts.bars, { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.26, overwrite: true });
      function run() {
        if (!photo.isConnected) return; // already moved on
        var from = fit(photo, thumb);
        if (!from) { g.fromTo(photo, { scale: 0.92, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'power3.out' }); return; }
        hidden = thumb;
        g.set(thumb, { autoAlpha: 0 });
        g.fromTo(photo, Object.assign({ autoAlpha: 1 }, from), { x: 0, y: 0, scale: 1, clipPath: FULL, duration: 0.46, ease: 'power3.inOut', onComplete: giveBack });
      }
      if (photo.tagName !== 'IMG' || photo.complete) { run(); return; }
      g.set(photo, { autoAlpha: 0 });
      photo.addEventListener('load', run, { once: true });
      photo.addEventListener('error', run, { once: true });
    },
    closePhoto: function (photo, thumb, parts, done) {
      giveBack();
      leaving = null;
      var a = thumb.getBoundingClientRect(), row = thumb.parentNode.getBoundingClientRect();
      var seen = a.bottom > 0 && a.top < window.innerHeight && a.left > row.left - 8 && a.right < row.right + 8;
      var x = g.getProperty(photo, 'x'), y = g.getProperty(photo, 'y'), scale = g.getProperty(photo, 'scale');
      g.killTweensOf([photo, parts.back].concat(parts.bars));
      g.set(photo, { x: 0, y: 0, scale: 1 });
      var to = seen && fit(photo, thumb);
      g.set(photo, { x: x, y: y, scale: scale });
      var t = g.timeline({ onComplete: function () {
        giveBack();
        done();
        g.set([parts.back].concat(parts.bars), { clearProps: 'opacity' });
      } });
      t.to(parts.bars, { opacity: 0, duration: 0.12 }, 0);
      if (to) {
        hidden = thumb;
        g.set(thumb, { autoAlpha: 0 });
        t.fromTo(photo, { clipPath: FULL }, Object.assign({ duration: 0.34, ease: 'power3.inOut' }, to), 0);
      } else t.to(photo, { scale: 0.92, autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0);
      t.to(parts.back, { opacity: 0, duration: 0.26, ease: 'power1.in' }, to ? 0.1 : 0);
    },
    photoOut: function (photo, by, go) {
      giveBack();
      if (leaving) { // pressed again before the last photo was gone: finish that step now
        var last = leaving;
        leaving = null;
        g.killTweensOf(photo);
        last();
        photo = $('.lbimg');
      }
      g.killTweensOf(photo);
      leaving = go;
      g.to(photo, { x: '-=' + 44 * by, autoAlpha: 0, duration: 0.13, ease: 'power2.in', onComplete: function () {
        if (leaving !== go) return;
        leaving = null;
        go();
      } });
    },
    photoIn: function (photo, by, words) {
      g.fromTo(photo, { x: 52 * by, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out', overwrite: true });
      g.fromTo(words, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: 'power2.out', overwrite: true, clearProps: 'transform,opacity' });
    },
    dragPhoto: function (photo, x, y, back) {
      g.killTweensOf(photo);
      g.set(photo, { x: x, y: y, scale: 1 - Math.min(0.14, y / 1600), autoAlpha: 1, clipPath: 'none' });
      g.set(back, { opacity: 1 - Math.min(0.55, y / 520) });
    },
    settlePhoto: function (photo, back) {
      if (photo) g.to(photo, { x: 0, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.4)' });
      g.to(back, { opacity: 1, duration: 0.2 });
    }
  };

  /* ---------- 6. Form: the first missed field shakes ---------- */
  /* The form script stops the event, so listen before it (capture) and look right after it */
  document.addEventListener('submit', function (e) {
    setTimeout(function () {
      var field = moving && $('.field-invalid', e.target);
      if (field) g.fromTo(field, { x: 0 }, {
        keyframes: { x: [0, -7, 6, -4, 2, 0] }, duration: 0.38, ease: 'power1.inOut', overwrite: true,
        onComplete: function () { g.set(field, { clearProps: 'transform' }); }
      });
    });
  }, true);

  /* ---------- Start ---------- */
  g.matchMedia().add('(prefers-reduced-motion: no-preference)', function (context) {
    var late = !root.classList.contains('motion'); // the page has already been shown as it is
    moving = CTP.moving = true;
    CTP.fx = FX;

    context.add('start', function () {
      try {
        if (!late) intro();
        scrolled();
      } catch (error) { // never leave a page half hidden
        console.error(error);
        context.revert();
      }
      root.classList.remove('motion');
    });
    context.add('mapIntro', mapIntro);
    context.add('reviewsIntro', reviewsIntro);

    /* Line breaks need the font, but never wait more than 0.9s for it */
    var started = false, active = true;
    function start() {
      if (started || !active) return;
      started = true;
      context.start();
      CTP.when('map', function (m) { if (active) context.mapIntro(m); });
      CTP.when('reviews', function (section) { if (active) context.reviewsIntro(section); });
    }
    var limit = setTimeout(start, 900);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();

    return function () {
      active = moving = false;
      clearTimeout(limit);
      CTP.fx = {};
      root.classList.remove('motion');
      (CTP.sliders || []).forEach(function (slider) {
        g.killTweensOf(slider);
        slider.n = Number(slider.input.value);
        slider.draw();
      });
    };
  });
})();
