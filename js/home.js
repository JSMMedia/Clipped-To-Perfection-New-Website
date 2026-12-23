/* Home: Google reviews and the service area map. */
(function () {
  'use strict';
  var $ = CTP.$, $$ = CTP.$$, reduced = CTP.reduced;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  /* ----- Reviews: everything shown comes from /data/reviews.json -----
     {"rating":5.0,"count":67,"source":"places|business_profile",
      "reviews":[{"author","photo","rating","relative_time","text","reply"}]}
     Missing or empty: the section keeps its heading and the two Google buttons. */
  var STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z';
  function stars(rating) {
    var box = el('div', 'stars'), html = '';
    for (var i = 0; i < 5; i++) {
      var fill = Math.max(0, Math.min(1, rating - i));
      html += '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="off" d="' + STAR + '"/>' +
        '<path class="on" d="' + STAR + '" style="clip-path:inset(0 ' + (100 - fill * 100).toFixed(0) + '% 0 0)"/></svg>';
    }
    box.innerHTML = html;
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', rating + ' out of 5 stars');
    return box;
  }
  function httpsUrl(url) { return typeof url === 'string' && /^https:\/\//.test(url) ? url : ''; }

  function card(review) {
    var node = el('article', 'rv'), who = el('div', 'who'), name = review.author || 'Google user';
    var avatar = el('span', 'av', name.charAt(0).toUpperCase());
    avatar.setAttribute('aria-hidden', 'true');
    if (httpsUrl(review.photo)) {
      var photo = el('img');
      photo.alt = '';
      photo.width = photo.height = 44;
      photo.loading = 'lazy';
      photo.referrerPolicy = 'no-referrer';
      photo.onload = function () { avatar.replaceChildren(photo); };
      photo.onerror = function () { avatar.textContent = name.charAt(0).toUpperCase(); };
      photo.src = review.photo;
      avatar.appendChild(photo);
    }
    var names = el('div');
    names.appendChild(el('div', 'nm', name));
    if (review.relative_time) names.appendChild(el('div', 'dt', review.relative_time));
    who.append(avatar, names);
    node.append(who, stars(Number(review.rating) || 5));
    if (review.text) {
      var text = el('p', 'clamp', review.text), more = el('button', 'rm', 'Read more');
      more.type = 'button';
      more.hidden = true;
      more.setAttribute('aria-expanded', 'false');
      var open = false;
      more.addEventListener('click', function () {
        open = !open;
        more.textContent = open ? 'Show less' : 'Read more';
        more.setAttribute('aria-expanded', String(open));
        function flip() { text.classList.toggle('clamp', !open); }
        if (CTP.fx.grow) CTP.fx.grow(text, open, flip); else flip();
      });
      node.append(text, more);
    }
    if (review.reply) {
      var reply = el('div', 'rep');
      reply.append(el('b', '', 'Response from the owner'), el('p', '', review.reply));
      node.appendChild(reply);
    }
    return node;
  }

  function showReviews(data) {
    var list = data && Array.isArray(data.reviews) ? data.reviews : [];
    if (!list.length) return;
    var section = $('#reviews'), rail = $('.rail', section), nav = $('.rnav', section);
    var prev = $('button', nav), next = $$('button', nav)[1], label = $('span', nav);

    if (data.rating && data.count) {
      var top = el('div', 'top'), side = el('div'), rating = Number(data.rating);
      side.append(stars(rating), el('div', 'cnt', data.count + ' Google reviews'));
      top.append(el('span', 'n', rating.toFixed(1)), side);
      $('.rsum', section).prepend(top);
    }
    rail.append.apply(rail, list.map(card));
    var cards = $$('.rv', rail), index = 0;
    section.classList.remove('bare');
    rail.hidden = nav.hidden = false;
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', 'What Our Customers Say');

    function measure() {
      $$('.rv', rail).forEach(function (c) {
        var text = $('p.clamp', c);
        if (text) $('.rm', c).hidden = text.scrollHeight <= text.clientHeight + 1;
      });
      // Only a rail that scrolls needs a keyboard stop
      if (rail.scrollWidth > rail.clientWidth + 1) rail.tabIndex = 0; else rail.removeAttribute('tabindex');
      update();
    }
    function step() { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1; }
    function update() {
      var atEnd = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
      index = atEnd ? cards.length - 1 : Math.min(cards.length - 1, Math.round(rail.scrollLeft / step()));
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = atEnd;
      var text = (index + 1) + ' of ' + cards.length;
      if (label.textContent === text) return;
      var first = !label.textContent, up = parseInt(text, 10) > parseInt(label.textContent, 10);
      label.textContent = text;
      if (!first && CTP.fx.roll) CTP.fx.roll(label, up);
    }
    function move(by) {
      var from = Math.round(rail.scrollLeft / step());
      rail.scrollTo({ left: (from + by) * step(), behavior: reduced.matches ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    CTP.tell('reviews', section);
  }
  fetch('/data/reviews.json').then(function (r) { return r.ok ? r.json() : null; }).then(showReviews).catch(function () {});

  /* ----- Service area map (Leaflet, loaded when the section is close) ----- */
  var CITIES = {
    'Dade City': [28.3646, -82.1959],
    'Spring Hill': [28.4800, -82.5331],
    'Ocala': [29.1872, -82.1401],
    'Lecanto': [28.8397, -82.4821],
    'Crystal River': [28.9025, -82.5931],
    'Inverness': [28.8358, -82.3312]
  };
  var LEFT_LABELS = ['Crystal River', 'Lecanto', 'Spring Hill']; // name on the left of the pin
  var LEAFLET = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
  var box = $('#serviceMap'), buttons = $$('.alist button');
  var map, markers = {}, loading;
  var wide = window.matchMedia('(min-width: 700px)');
  var stacked = window.matchMedia('(max-width: 899px)');

  function loadLeaflet() {
    var css = el('link');
    css.rel = 'stylesheet';
    css.href = LEAFLET + '.css';
    css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    css.crossOrigin = '';
    // Before our stylesheet, so the .mapbox rules win
    document.head.insertBefore(css, $('link[href="css/style.css"]'));
    return Promise.all([css, el('script')].map(function (node) {
      return new Promise(function (resolve, reject) {
        node.onload = resolve;
        node.onerror = reject;
        if (node === css) return;
        node.src = LEAFLET + '.js';
        node.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
        node.crossOrigin = '';
        document.head.appendChild(node);
      });
    }));
  }

  function pinIcon(city) {
    var big = wide.matches;
    return L.divIcon({
      className: 'pin',
      iconSize: big ? [44, 52] : [44, 44],
      iconAnchor: big ? [22, 52] : [22, 39],
      popupAnchor: [0, big ? -62 : -40],
      html: '<span class="pi"><span class="c"><img src="images/emojis.com%20lawn-mower-.png" alt="" width="30" height="30"></span><span class="t"></span></span>' +
        '<span class="plab' + (LEFT_LABELS.indexOf(city) < 0 ? '' : ' lt') + '">' + city + '</span>'
    });
  }

  var PHONE_ICON = '<svg class="phi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
  function popupContent(city) {
    var node = el('div', 'pc');
    node.setAttribute('role', 'dialog');
    node.setAttribute('aria-label', city);
    node.tabIndex = -1;
    node.innerHTML = '<button type="button" class="px" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<div class="cn">' + city + '</div><div class="cs">Full Service Available</div>' +
      '<a class="btn" href="tel:3522125603">' + PHONE_ICON + 'Call Now</a>';
    function close() {
      map.closePopup();
      markers[city].getElement().focus({ preventScroll: true });
    }
    $('.px', node).addEventListener('click', close);
    node.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return node;
  }

  function setActive(city, on) {
    buttons.forEach(function (b) { if (b.dataset.city === city) b.setAttribute('aria-pressed', String(on)); });
    var pin = markers[city].getElement();
    if (pin) pin.classList.toggle('act', on);
  }

  function fit() {
    // Leaves room for the pins, which stand above their points
    var bounds = L.latLngBounds(Object.keys(CITIES).map(function (c) { return CITIES[c]; }));
    map.fitBounds(bounds, {
      animate: false,
      paddingTopLeft: wide.matches ? [60, 68] : [34, 66],
      paddingBottomRight: wide.matches ? [60, 60] : [34, 40]
    });
  }

  function buildMap() {
    var animate = !reduced.matches;
    map = L.map(box, {
      scrollWheelZoom: false,
      zoomControl: false,
      zoomSnap: 0.25,
      zoomAnimation: animate,
      fadeAnimation: animate,
      markerZoomAnimation: animate,
      inertia: animate
    });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    L.control.zoom({ position: wide.matches ? 'topleft' : 'topright' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).on('tileloadstart', function (e) { // 1px overlap hides the hairlines between tiles
      e.tile.style.width = e.tile.style.height = '257px';
    }).addTo(map);
    fit();

    if (!animate) { // popups still move the map into view, just without sliding
      var panBy = map.panBy;
      map.panBy = function (by) { return panBy.call(this, by, { animate: false }); };
    }

    Object.keys(CITIES).forEach(function (city) {
      var marker = markers[city] = L.marker(CITIES[city], { icon: pinIcon(city), riseOnHover: true }).addTo(map);
      marker.bindPopup(popupContent(city), {
        closeButton: false,
        minWidth: wide.matches ? 224 : 176,
        maxWidth: wide.matches ? 224 : 176,
        offset: [0, 0],
        // Keeps popups clear of the zoom buttons
        autoPanPaddingTopLeft: wide.matches ? [66, 12] : [12, 12],
        autoPanPaddingBottomRight: wide.matches ? [12, 76] : [66, 60]
      });
      marker.on('popupopen', function (e) {
        setActive(city, true);
        if (CTP.fx.popup) CTP.fx.popup(true, e.popup.getContent(), marker.getElement());
      });
      marker.on('popupclose', function (e) {
        setActive(city, false);
        if (CTP.fx.popup) CTP.fx.popup(false, e.popup.getContent());
      });
      name(marker, city);
      marker.on('keypress', function (e) { // Enter on a pin: move into its popup
        if (e.originalEvent.key === 'Enter') setTimeout(function () {
          if (marker.isPopupOpen()) $('.pc', box).focus({ preventScroll: true });
        });
      });
    });

    wide.addEventListener('change', function () {
      Object.keys(markers).forEach(function (city) {
        markers[city].setIcon(pinIcon(city));
        name(markers[city], city);
        if (markers[city].isPopupOpen()) setActive(city, true);
      });
      fit();
    });
    var first = wide.matches ? 'Dade City' : 'Crystal River';
    open(first);
    CTP.tell('map', { box: box, map: map, markers: markers, home: CITIES.Lecanto, popup: markers[first].getPopup().getContent() });
  }
  function name(marker, city) {
    marker.getElement().setAttribute('aria-label', city);
  }
  function open(city) { markers[city].openPopup(); }

  function ready() {
    if (!loading) loading = loadLeaflet().then(buildMap);
    return loading;
  }
  new IntersectionObserver(function (entries, observer) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    observer.disconnect();
    ready().catch(function () {});
  }, { rootMargin: '500px 0px' }).observe(box);

  buttons.forEach(function (button) {
    button.addEventListener('pointerenter', function (e) {
      var marker = markers[button.dataset.city];
      if (e.pointerType === 'mouse' && marker && CTP.fx.hop) CTP.fx.hop(marker.getElement());
    });
    button.addEventListener('click', function () {
      var place = box.getBoundingClientRect(), top = $('.hd').offsetHeight + 12;
      if (stacked.matches && (place.top < top - 12 || place.bottom > window.innerHeight)) {
        window.scrollTo({ top: window.scrollY + place.top - top, behavior: reduced.matches ? 'auto' : 'smooth' });
      }
      ready().then(function () { open(button.dataset.city); }).catch(function () {});
    });
  });
})();
