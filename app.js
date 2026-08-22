/* Peyton Pours — site behaviour.
   Renders the calendar + pour log from data/events.js, runs the event detail
   modal, and handles the inquiry form (AJAX with a plain-POST fallback). */
(function () {
  'use strict';

  var EVENTS = Array.isArray(window.PP_EVENTS) ? window.PP_EVENTS.slice() : [];
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- dates ----------
     Built from the parts rather than Date.parse so an ISO date never slides a
     day backwards in a west-of-UTC timezone. */
  var MONTHS = ['January','February','March','April','May','June','July',
                'August','September','October','November','December'];

  function parseDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d) ? null : d;
  }
  function longDate(d)  { return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
  function shortDate(d) { return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate() + ' · ' + d.getFullYear(); }

  var today = new Date(); today.setHours(0, 0, 0, 0);

  /* ---------- normalise + split ---------- */
  var all = EVENTS
    .map(function (e) {
      var d = parseDate(e.date);
      return d ? Object.assign({}, e, { _d: d, lane: e.lane || 'private' }) : null;
    })
    .filter(Boolean);

  var upcoming = all.filter(function (e) { return e._d >= today; })
                    .sort(function (a, b) { return a._d - b._d; });
  var past     = all.filter(function (e) { return e._d < today; })
                    .sort(function (a, b) { return b._d - a._d; });

  var byId = {};
  all.forEach(function (e) { byId[e.id] = e; });

  /* ---------- cover art ----------
     No photo yet is the normal case the night a party wraps, so an event
     without one gets a branded plate instead of an empty box. */
  function initials(title) {
    return String(title || '').replace(/[^A-Za-z ]/g, '').trim().split(/\s+/)
      .slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || 'PP';
  }
  function plateClass(ev) {
    if (ev.lane === 'gameday') return 'plate-field';
    var h = 0, id = String(ev.id || '');
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return 'plate-' + (h % 4 + 1);
  }
  function plateHTML(ev) {
    return '<div class="plate ' + plateClass(ev) + '">' +
             '<span class="mono">' + esc(initials(ev.title)) + '</span>' +
             '<span class="sub">' + esc(ev.type || 'Private Event') + '</span>' +
           '</div>';
  }
  /* onerror swaps a missing file for the plate, so a bad path never shows a
     broken-image icon on the live site. */
  function coverHTML(ev) {
    if (!ev.cover) return plateHTML(ev);
    return '<img class="cover" src="' + esc(ev.cover) + '" alt="' + esc(ev.title) + '" loading="lazy" ' +
           'onerror="this.outerHTML=this.getAttribute(\'data-fallback\')" ' +
           'data-fallback="' + esc(plateHTML(ev)) + '">';
  }

  function tagsHTML(ev) {
    var out = '';
    if (ev.type)     out += '<span class="tag' + (ev.lane === 'gameday' ? ' tag-field' : '') + '">' + esc(ev.type) + '</span>';
    if (ev.location) out += '<span class="tag">' + esc(ev.location) + '</span>';
    if (ev.guests)   out += '<span class="tag">' + esc(ev.guests) + ' guests</span>';
    if (ev.assets && ev.assets.length) out += '<span class="tag tag-gold">' + ev.assets.length + ' pieces</span>';
    return out;
  }

  /* ---------- upcoming ---------- */
  function renderUpcoming() {
    var host = $('#upcoming');
    if (!host) return;

    if (!upcoming.length) {
      host.innerHTML = '<div class="empty">The calendar is open. Dates book up fastest for ' +
                       'showers in spring and holiday parties in December — ' +
                       '<a href="#inquire">send yours over</a> and I\'ll hold it.</div>';
      return;
    }

    var next = upcoming[0];
    var html =
      '<article class="next-card reveal">' +
        coverHTML(next) +
        '<div class="next-body">' +
          '<div class="datestamp">' +
            '<span class="d-day">' + next._d.getDate() + '</span>' +
            '<span class="d-rest">' + esc(MONTHS[next._d.getMonth()]) + ' ' + next._d.getFullYear() + '</span>' +
          '</div>' +
          '<h3>' + esc(next.title) + '</h3>' +
          (next.blurb ? '<p>' + esc(next.blurb) + '</p>' : '') +
          '<div class="meta-row">' + tagsHTML(next) + '</div>' +
        '</div>' +
      '</article>';

    if (upcoming.length > 1) {
      html += '<div class="upcoming-rest">' + upcoming.slice(1).map(function (ev) {
        return '<div class="mini reveal">' +
                 '<span class="when">' + esc(shortDate(ev._d)) + '</span>' +
                 '<h4>' + esc(ev.title) + '</h4>' +
                 '<div class="meta-row">' + tagsHTML(ev) + '</div>' +
               '</div>';
      }).join('') + '</div>';
    }

    host.innerHTML = html;
  }

  /* ---------- pour log ---------- */
  var activeFilter = 'All';

  function renderFilters() {
    var host = $('#filters');
    if (!host) return;
    /* Chips come from the data, so the Game Day chip appears by itself the
       first time a game day event is logged — no markup change needed. */
    var types = [];
    past.forEach(function (e) { if (e.type && types.indexOf(e.type) === -1) types.push(e.type); });
    if (types.length < 2) { host.style.display = 'none'; return; }
    host.style.display = '';
    host.innerHTML = ['All'].concat(types).map(function (t) {
      return '<button class="chip" type="button" data-filter="' + esc(t) + '" ' +
             'aria-pressed="' + (t === activeFilter) + '">' + esc(t) + '</button>';
    }).join('');
  }

  function renderLog() {
    var section = $('#log'), host = $('#log-grid');
    if (!host) return;
    if (!past.length) { if (section) section.style.display = 'none'; return; }

    var list = activeFilter === 'All' ? past : past.filter(function (e) { return e.type === activeFilter; });
    host.innerHTML = list.map(function (ev) {
      return '<button class="event-card reveal" type="button" data-event="' + esc(ev.id) + '" ' +
               'aria-label="' + esc(ev.title + ' — ' + longDate(ev._d)) + '">' +
               coverHTML(ev) +
               '<div class="card-body">' +
                 '<span class="when">' + esc(shortDate(ev._d)) + '</span>' +
                 '<h3>' + esc(ev.title) + '</h3>' +
                 (ev.blurb ? '<p>' + esc(ev.blurb.slice(0, 118)) + (ev.blurb.length > 118 ? '…' : '') + '</p>' : '') +
                 '<div class="meta-row">' + tagsHTML(ev) + '</div>' +
               '</div>' +
             '</button>';
    }).join('');
    observeReveals();
  }

  /* ---------- detail modal ---------- */
  var modal = $('#event-modal'), panel = $('#modal-panel'), lastFocus = null, openId = null;

  function modalHTML(ev) {
    var h =
      '<div class="modal-hero' + (ev.cover ? '' : ' modal-hero-plate') + '">' + coverHTML(ev) + '</div>' +
      '<div class="modal-body">' +
        '<span class="when">' + esc(longDate(ev._d)) + '</span>' +
        '<h2 id="modal-title">' + esc(ev.title) + '</h2>' +
        '<div class="meta-row">' + tagsHTML(ev) + '</div>' +
        (ev.blurb ? '<p class="blurb">' + esc(ev.blurb) + '</p>' : '');

    if (ev.menu && ev.menu.length) {
      h += '<h3 class="sub-head">The menu</h3><ul class="menu-list">' + ev.menu.map(function (m) {
        return '<li><span class="m-name">' + esc(m.name) + '</span>' +
               (m.note ? '<span class="m-note">' + esc(m.note) + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
    }

    if (ev.assets && ev.assets.length) {
      h += '<div id="asset-block"><h3 class="sub-head">Menus, signage &amp; photos</h3><div class="asset-grid">' +
        ev.assets.map(function (a) {
          return '<a class="asset" href="' + esc(a.src) + '" target="_blank" rel="noopener">' +
                   '<img src="' + esc(a.src) + '" alt="' + esc(a.caption || a.kind || ev.title) + '">' +
                   '<span class="cap">' + esc(a.caption || a.kind || '') + '</span>' +
                 '</a>';
        }).join('') + '</div></div>';
    }

    return h + '</div>';
  }

  /* An asset listed in the data but missing on disk shouldn't leave a heading
     above an empty grid, so the whole block goes if nothing loads. */
  function wireAssets(root) {
    var block = $('#asset-block', root);
    if (!block) return;
    var imgs = $$('.asset img', block), pending = imgs.length;
    function drop(img) { var a = img.closest('.asset'); if (a) a.style.display = 'none'; }
    function settle() {
      if (--pending > 0) return;
      var live = $$('.asset', block).filter(function (a) { return a.style.display !== 'none'; });
      if (!live.length) block.style.display = 'none';
    }
    imgs.forEach(function (img) {
      if (img.complete) { if (!img.naturalWidth) drop(img); settle(); return; }
      img.addEventListener('load', settle);
      img.addEventListener('error', function () { drop(img); settle(); });
    });
  }

  /* Everything except the dialog itself, so anything added to <body> later is
     covered too. */
  function setInert(on) {
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el === modal) return;
      if ('inert' in el) el.inert = on; else el.setAttribute('aria-hidden', on ? 'true' : 'false');
    });
  }

  function openModal(id, push) {
    var ev = byId[id];
    if (!ev || !modal || !panel) return;
    lastFocus = document.activeElement;
    openId = id;
    panel.innerHTML = '<button class="modal-close" type="button" aria-label="Close">&times;</button>' + modalHTML(ev);
    wireAssets(panel);
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setInert(true);
    $('.modal-close', panel).focus();
    if (push !== false) history.pushState({ ppEvent: id }, '', '#event=' + encodeURIComponent(id));
  }

  function closeModal(pop) {
    if (!modal || !openId) return;
    var wasOpen = openId;
    openId = null;
    modal.classList.remove('is-open');
    panel.innerHTML = '';
    document.body.style.overflow = '';
    setInert(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (pop !== false && history.state && history.state.ppEvent === wasOpen) { history.back(); return; }
    /* Opened straight from a shared #event= link, so there's no history entry to
       pop — drop the hash by hand or the modal reopens on the next reload. */
    if (/(?:^|[#&])event=/.test(location.hash)) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  }

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('.modal-close')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (!openId) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key !== 'Tab') return;
      /* Keep tabbing inside the panel while it's open. */
      var f = $$('a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])', panel)
                .filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('popstate', function () {
      var st = history.state;
      if (st && st.ppEvent && byId[st.ppEvent]) openModal(st.ppEvent, false);
      else closeModal(false);
    });
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('[data-event]');
    if (card) { openModal(card.getAttribute('data-event')); return; }

    var chip = e.target.closest && e.target.closest('[data-filter]');
    if (chip) {
      activeFilter = chip.getAttribute('data-filter');
      $$('#filters .chip').forEach(function (c) {
        c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === activeFilter));
      });
      renderLog();
      return;
    }

    /* Game day link pre-selects the inquiry type so the lane is one click deep. */
    var setType = e.target.closest && e.target.closest('[data-set-type]');
    if (setType) {
      var sel = $('#event_type');
      if (sel) {
        var want = setType.getAttribute('data-set-type');
        $$('option', sel).forEach(function (o) { if (o.value === want) sel.value = want; });
      }
    }
  });

  /* ---------- reveal on scroll ---------- */
  var io = null;
  function observeReveals() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var els = $$('.reveal:not(.in)');
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- sample data reminder ---------- */
  function renderSampleFlag() {
    if (!window.PP_SAMPLE_DATA) return;
    var bar = document.createElement('div');
    bar.className = 'sample-flag';
    bar.innerHTML = 'Placeholder events are showing. Replace the entries in ' +
                    '<code>data/events.js</code> with real parties and set ' +
                    '<code>window.PP_SAMPLE_DATA = false</code> to hide this.';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  /* ---------- inquiry form ---------- */
  function initForm() {
    var form = $('#inquiry');
    if (!form) return;
    var button = form.querySelector('button');
    /* FormSubmit's AJAX endpoint keeps the visitor on the page; the plain
       endpoint in form.action is the no-JS / network-failure fallback. */
    var endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      button.disabled = true;
      button.textContent = 'Sending…';
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) { form.submit(); return; }
          var notice = $('#notice');
          if (notice) notice.style.display = 'none';
          $('#form-view').style.display = 'none';
          $('#thanks-view').style.display = 'block';
        })
        .catch(function () { form.submit(); });
    });
  }

  /* ---------- go ---------- */
  renderSampleFlag();
  renderUpcoming();
  renderFilters();
  renderLog();
  observeReveals();
  initForm();

  /* Deep link: /#event=<id> opens straight to that party. */
  var m = /(?:^|[#&])event=([^&]+)/.exec(location.hash);
  if (m) {
    var id = decodeURIComponent(m[1]);
    if (byId[id]) openModal(id, false);
  }
})();
