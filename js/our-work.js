/* Our Work: hero video, section chips, before and after sliders, lightbox. */
(function () {
  'use strict';
  var $ = CTP.$, $$ = CTP.$$, reduced = CTP.reduced;

  /* ----- Hero video ----- */
  (function () {
    var hero = $('.hero'), video = $('.hbg video'), button = $('.pause');
    var wanted = !reduced.matches; // what the visitor wants; off screen it rests either way
    var inView = true;

    function label() {
      button.classList.toggle('off', !wanted);
      button.setAttribute('aria-label', wanted ? 'Pause video' : 'Play video');
    }
    function apply() {
      if (!wanted || !inView) { video.pause(); return; }
      var started = video.play();
      if (started) started.catch(function (err) {
        // The browser refused to autoplay: offer the play button instead
        if (err.name === 'NotAllowedError') { wanted = false; label(); }
      });
    }
    video.addEventListener('playing', function () { video.classList.add('on'); });
    button.addEventListener('click', function () { wanted = !wanted; label(); apply(); });
    reduced.addEventListener('change', function () { if (reduced.matches) { wanted = false; label(); apply(); } });
    label();
    button.hidden = false;

    function start() {
      apply();
      new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
        apply();
      }).observe(hero);
    }
    /* The poster and the first photos come first; the video follows once the page has settled */
    function soon() { setTimeout(start, 1000); }
    if (document.readyState === 'complete') soon();
    else window.addEventListener('load', soon, { once: true });
  })();

  /* ----- Section chips ----- */
  (function () {
    var nav = $('.chips'), row = $('.row', nav), layer = $('.gl', nav), header = $('.hd');
    var links = $$('a', row);
    var targets = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    var current = 0, holdUntil = 0, queued = false;

    /* The green layer is a full green copy of the chips, clipped to the current one */
    function draw(box) {
      layer.style.clipPath = 'inset(' + box.t + 'px ' + box.r + 'px ' + box.b + 'px ' + box.l + 'px round 22px)';
    }
    function place(a, glide) {
      var box = {
        t: a.offsetTop,
        r: layer.offsetWidth - a.offsetLeft - a.offsetWidth,
        b: layer.offsetHeight - a.offsetTop - a.offsetHeight,
        l: a.offsetLeft
      };
      if (CTP.fx.glide) CTP.fx.glide(box, glide || 0, draw); else draw(box);
    }
    function settle() { place(links[current]); }
    function mark(index) {
      if (index === current) return;
      links[current].removeAttribute('aria-current');
      current = index;
      links[current].setAttribute('aria-current', 'true');
      place(links[current], 0.42);
      if (row.scrollWidth > row.clientWidth) {
        row.scrollTo({
          left: links[current].offsetLeft - (row.clientWidth - links[current].offsetWidth) / 2,
          behavior: reduced.matches ? 'auto' : 'smooth'
        });
      }
    }
    function spy() {
      queued = false;
      if (Date.now() < holdUntil) return;
      var line = Math.max(window.innerHeight * 0.38, header.offsetHeight + nav.offsetHeight + 20), index = 0;
      targets.forEach(function (t, i) { if (t.getBoundingClientRect().top < line) index = i; });
      mark(index);
    }
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(spy); }
    }, { passive: true });

    /* A pressed chip lights up right away; the ones passed on the way there do not */
    document.addEventListener('ctp:jump', function (e) {
      var index = targets.findIndex(function (t) { return t.id === e.detail; });
      if (index < 0) return;
      mark(index);
      holdUntil = Date.now() + 1100;
      setTimeout(spy, 1150);
    });
    /* The layer also follows the mouse and the keyboard, then goes back to the current section */
    links.forEach(function (a) {
      a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && CTP.fx.glide) place(a, 0.32); });
      a.addEventListener('focus', function () { if (CTP.fx.glide && a.matches(':focus-visible')) place(a, 0.32); });
    });
    ['pointerleave', 'focusout'].forEach(function (type) {
      row.addEventListener(type, function () { if (CTP.fx.glide) place(links[current], 0.42); });
    });
    window.addEventListener('resize', settle);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
    nav.classList.add('live');
    settle();
    spy();
  })();

  /* ----- Before and after sliders: --n (0 to 100) moves the photo edge and the handle ----- */
  CTP.sliders = $$('.ba').map(function (box) {
    var input = $('input', box), before = $('.l1', box), after = $('.l2', box), low, high;
    var slider = { box: box, input: input, n: 50, draw: draw };
    function measure() { // where the handle reaches the BEFORE and AFTER labels, in %
      var w = box.clientWidth || 1;
      low = (before.offsetLeft + before.offsetWidth + 6) / w * 100;
      high = (after.offsetLeft - 6) / w * 100;
      labels();
    }
    function labels() {
      box.classList.toggle('lo', slider.n < low);
      box.classList.toggle('hi', slider.n > high);
    }
    function draw() {
      box.style.setProperty('--n', slider.n);
      labels();
    }
    function say() { input.setAttribute('aria-valuetext', Math.round(input.value) + '%'); }
    input.addEventListener('input', function () {
      say();
      if (CTP.fx.slide) { CTP.fx.slide(slider, Number(input.value)); return; }
      slider.n = Number(input.value);
      draw();
    });
    window.addEventListener('resize', measure);
    say();
    measure();
    return slider;
  });

  /* ----- Lightbox ----- */
  (function () {
    var box = $('.lbx'), stage = $('.lbi', box), back = $('.lbbg', box);
    var title = $('b', box), count = $('.lbt span', box), caption = $('.lbc span', box);
    var prev = $('.lbn.p', box), next = $('.lbn.n', box);
    var items = [], thumbs = [], index = 0, trigger = null, swipe = null, closing = false;

    /* Each service section's thumbnails are one set */
    $$('.strip').forEach(function (section) {
      var tiles = $$('.tile', section);
      var set = tiles.map(function (tile) {
        var img = $('img', tile), video = tile.hasAttribute('data-video');
        return { src: tile.dataset.full || img.getAttribute('src'), alt: video ? 'Brush clearing video' : img.alt, video: video };
      });
      var name = $('h3', section).textContent;
      tiles.forEach(function (tile, i) { tile.addEventListener('click', function () { open(name, set, tiles, i, tile); }); });
      var more = $('.more', section);
      more.addEventListener('click', function () { open(name, set, tiles, 0, more); });
    });

    function media(item) {
      var el;
      if (item.video) {
        el = document.createElement('video');
        el.controls = el.autoplay = el.loop = el.muted = el.playsInline = true;
        el.poster = item.src;
        el.width = 718; // its real size, so the space is right before it loads
        el.height = 402;
        el.style.height = 'auto';
        el.setAttribute('aria-label', item.alt);
        $$('.hbg source').forEach(function (source) { el.appendChild(source.cloneNode()); });
      } else {
        el = document.createElement('img');
        el.src = item.src;
        el.alt = item.alt;
        el.draggable = false;
      }
      el.className = 'lbimg';
      return el;
    }
    function show(i) {
      index = (i + items.length) % items.length;
      var old = $('.lbimg', stage), hadFocus = old && old === document.activeElement;
      if (old) old.remove();
      stage.insertBefore(media(items[index]), next);
      back.style.opacity = '';
      count.textContent = (index + 1) + ' of ' + items.length;
      caption.textContent = items[index].alt;
      if (hadFocus) box.focus({ preventScroll: true });
      [index + 1, index - 1].forEach(function (n) { // have the neighbors ready
        var near = items[(n + items.length) % items.length];
        if (!near.video) new Image().src = near.src;
      });
    }
    function others(on) {
      Array.prototype.forEach.call(document.body.children, function (el) { if (el !== box) el.inert = on; });
    }
    /* Next or previous: the photo leaves, then the new one arrives */
    function step(by) {
      if (closing) return;
      function go() {
        show(index + by);
        if (CTP.fx.photoIn) CTP.fx.photoIn($('.lbimg', stage), by, [count, caption]);
      }
      if (CTP.fx.photoOut) CTP.fx.photoOut($('.lbimg', stage), by, go); else go();
    }
    var parts = { back: back, bars: $$('.lbt, .lbc, .lbn', box) };
    function open(name, set, tiles, i, from) {
      items = set;
      thumbs = tiles;
      trigger = from;
      title.textContent = name;
      box.setAttribute('aria-label', name);
      show(i);
      box.hidden = false;
      CTP.lockScroll(true);
      others(true);
      box.focus({ preventScroll: true });
      if (CTP.fx.openPhoto) CTP.fx.openPhoto($('.lbimg', stage), thumbs[i], parts);
    }
    function close() {
      if (closing) return;
      closing = true;
      if (CTP.fx.closePhoto) CTP.fx.closePhoto($('.lbimg', stage), thumbs[index], parts, done); else done();
    }
    function done() {
      closing = false;
      box.hidden = true;
      $('.lbimg', stage).remove();
      others(false);
      CTP.lockScroll(false);
      trigger.focus({ preventScroll: true });
    }

    $('.lbt button', box).addEventListener('click', close);
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    box.addEventListener('keydown', function (e) {
      var inVideo = e.target.tagName === 'VIDEO'; // its arrow keys move through the video
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowRight' && !inVideo) { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft' && !inVideo) { e.preventDefault(); step(-1); }
      else if (e.key === 'Tab') {
        var stops = $$('button, video', box), first = stops[0], last = stops[stops.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* Swipe sideways to change, down to close. A tap on the dark area closes. */
    function settle() {
      var el = $('.lbimg', stage);
      if (CTP.fx.settlePhoto) { CTP.fx.settlePhoto(el, back); return; }
      if (el) { el.style.transition = 'transform .2s'; el.style.transform = ''; }
      back.style.opacity = '';
    }
    stage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) { swipe = null; settle(); return; } // two fingers: zooming
      if (closing || e.button !== 0 || e.target.closest('button, video')) return;
      if (window.visualViewport && visualViewport.scale > 1.01) return; // zoomed in: let it pan
      swipe = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, axis: '', target: e.target };
    });
    window.addEventListener('pointermove', function (e) {
      if (!swipe || !e.isPrimary) return;
      swipe.dx = e.clientX - swipe.x;
      swipe.dy = e.clientY - swipe.y;
      if (!swipe.axis) {
        if (Math.hypot(swipe.dx, swipe.dy) < 8) return;
        swipe.axis = Math.abs(swipe.dx) >= Math.abs(swipe.dy) ? 'x' : 'y';
      }
      var el = $('.lbimg', stage), down = Math.max(0, swipe.dy);
      if (CTP.fx.dragPhoto) { CTP.fx.dragPhoto(el, swipe.axis === 'x' ? swipe.dx : 0, swipe.axis === 'y' ? down : 0, back); return; }
      el.style.transition = 'none';
      el.style.transform = swipe.axis === 'x' ? 'translateX(' + swipe.dx + 'px)' : 'translateY(' + down + 'px)';
      if (swipe.axis === 'y') back.style.opacity = 1 - Math.min(0.55, down / 520);
    });
    window.addEventListener('pointerup', function (e) {
      var s = swipe;
      if (!s || !e.isPrimary) return;
      swipe = null;
      if (!s.axis) { if (s.target === stage) close(); }
      else if (s.axis === 'x' && Math.abs(s.dx) > 56) step(s.dx < 0 ? 1 : -1);
      else if (s.axis === 'y' && s.dy > 90) close();
      else settle();
    });
    window.addEventListener('pointercancel', function () { if (swipe) { swipe = null; settle(); } });
  })();
})();
