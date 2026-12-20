/* ==========================================================================
   script.js — builds the whole invitation from window.INVITE_CONFIG (config.js).
   No libraries. All supplied text is inserted with textContent, never as HTML.
   ========================================================================== */
(function () {
  'use strict';

  var cfg = window.INVITE_CONFIG;
  var root = document.documentElement;
  var body = document.body;

  function $(id) { return document.getElementById(id); }
  function str(v) { return typeof v === 'string' ? v.trim() : ''; }
  function setText(id, value) { var el = $(id); if (el) el.textContent = value == null ? '' : String(value); }
  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  /* Soft synthesised background music (original, so no copyright). Exposed for testing. */
  window.InviteSynth = makeSynth;

  /* If anything below throws, fall back to a plain, fully visible page instead of a stuck one. */
  function bail(err) {
    if (window.console) console.error('Invitation script error:', err);
    root.classList.remove('js', 'is-locked');
    var c = $('curtains'); if (c) c.hidden = true;
  }
  try { init(); } catch (err) { bail(err); }

  function init() {
    if (!cfg) throw new Error('config.js did not load');
    var L = cfg.labels || {};
    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /* --------------------------------------------------- language, direction, colours */
    var lang = 'en';
    try { new Intl.DateTimeFormat(cfg.lang); lang = cfg.lang || 'en'; } catch (e) { lang = 'en'; }
    root.lang = lang;
    root.dir = cfg.direction === 'rtl' ? 'rtl' : 'ltr';

    var colors = cfg.colors || {};
    var cssVars = { deep: '--c-deep', velvet: '--c-velvet', ruby: '--c-ruby', gold: '--c-gold', ivory: '--c-ivory',
      ivoryMuted: '--c-ivory-muted', paper: '--c-paper', ink: '--c-ink', inkMuted: '--c-ink-muted', paperAccent: '--c-paper-accent' };
    Object.keys(cssVars).forEach(function (k) {
      var v = colors[k];
      if (v && window.CSS && CSS.supports && CSS.supports('color', v)) root.style.setProperty(cssVars[k], v);
    });
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && colors.deep) metaTheme.setAttribute('content', colors.deep);

    /* -------------------------------------------------------------------- names */
    /* Every displayed name starts with a capital letter (spelling is untouched; "kabir" -> "Kabir", "mary-jane" -> "Mary-Jane") */
    function cap(nm) {
      try { return nm.replace(/(^|[\s\-'\u2019.])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); }
      catch (e) { return nm.charAt(0).toUpperCase() + nm.slice(1); }
    }
    var names = (cfg.names || []).map(str).filter(Boolean).map(cap);
    var joiner = cfg.nameJoiner || '&';
    var namesLine = names.join(' ' + joiner + ' ');
    document.title = namesLine + (L.pageTitle ? ' \u2014 ' + L.pageTitle : '');

    /* --------------------------------------------------------- date and time zone */
    var ev = cfg.event || {};
    var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str(ev.date));
    var tm = /^(\d{1,2}):(\d{2})$/.exec(str(ev.time));
    if (!dm || !tm) throw new Error('config.event.date must be YYYY-MM-DD and config.event.time HH:MM');
    var Y = +dm[1], M = +dm[2], D = +dm[3], H = +tm[1], MI = +tm[2];
    var tz = str(ev.timeZone) || 'UTC';
    try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); } catch (e) {
      if (window.console) console.warn('Unknown time zone "' + tz + '"; using UTC.');
      tz = 'UTC';
    }
    var tzFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    function tzOffsetMs(utcMs) {
      var p = {};
      tzFmt.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = +x.value; });
      return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(utcMs / 1000) * 1000;
    }
    function zonedToUtc(y, mo, d, h, mi) {          // wall-clock at the venue -> real instant
      var guess = Date.UTC(y, mo - 1, d, h, mi);
      var off = tzOffsetMs(guess), utc = guess - off, off2 = tzOffsetMs(utc);
      if (off2 !== off) utc = guess - off2;
      return utc;
    }
    var startUtc = zonedToUtc(Y, M, D, H, MI);
    var endUtc = startUtc + ((+ev.durationMinutes > 0 ? +ev.durationMinutes : 180) * 60000);
    var nf = new Intl.NumberFormat(lang);
    function fmtDay(opts) { opts.timeZone = 'UTC'; return new Intl.DateTimeFormat(lang, opts).format(Date.UTC(Y, M - 1, D)); }
    var longDate = fmtDay({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var heroDate = fmtDay({ day: 'numeric', month: 'long', year: 'numeric' });
    var monthTitle = fmtDay({ month: 'long', year: 'numeric' });

    var venue = cfg.venue || {};
    var venueName = str(venue.name), venueAddr = str(venue.address);

    /* ---------------------------------------------------------------- page 1 text */
    var heroLabels = (L.hero && L.hero[cfg.eventType]) || {};
    setText('hero-eyebrow', heroLabels.eyebrow); if (!heroLabels.eyebrow) $('hero-eyebrow').hidden = true;
    var h1 = $('hero-title');
    names.forEach(function (n, i) {
      if (i > 0) h1.appendChild(make('span', 'amp', joiner));
      h1.appendChild(make('span', 'name', n));
    });
    setText('hero-invite', heroLabels.invite); if (!heroLabels.invite) $('hero-invite').hidden = true;
    setText('hero-date', heroDate);
    setText('hero-place', venueName); if (!venueName) $('hero-place').hidden = true;
    $('couple').setAttribute('aria-label', L.coupleAlt || '');
    $('curtains').setAttribute('aria-label', L.curtainsAria || '');
    $('open-btn').textContent = L.openInvitation || 'Tap to open';
    if (cfg.isDemo && str(L.demoBadge)) { setText('cover-demo', L.demoBadge); $('cover-demo').hidden = false; setText('closing-demo', L.demoBadge); $('closing-demo').hidden = false; }
    Array.prototype.forEach.call(document.querySelectorAll('[data-scroll-text]'), function (el) { el.textContent = L.scroll || 'Scroll'; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-scroll]'), function (b) { b.setAttribute('aria-label', L.scrollAria || L.scroll || 'Scroll'); });

    /* Optional: the couple supplied as an image or short video */
    (function coupleMedia() {
      var src = str(cfg.media && cfg.media.couple);
      if (!src) return;
      var isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(src);
      var el = document.createElement(isVideo ? 'video' : 'img');
      el.className = 'couple__media';
      var art = $('couple-art');
      if (isVideo) {
        el.muted = true; el.loop = true; el.autoplay = true; el.setAttribute('playsinline', ''); el.setAttribute('aria-hidden', 'true');
        el.addEventListener('loadeddata', function () { art.setAttribute('hidden', ''); var p = el.play(); if (p && p.catch) p.catch(function () {}); });
      } else {
        el.alt = ''; el.addEventListener('load', function () { art.setAttribute('hidden', ''); });
      }
      el.addEventListener('error', function () { if (el.parentNode) el.parentNode.removeChild(el); art.removeAttribute('hidden'); });
      el.src = src;
      $('couple-turn').appendChild(el);
    })();

    /* ---------------------------------------------------------------- page 2 letter */
    var letter = cfg.letter || {};
    setText('letter-title', letter.greeting || namesLine);
    setText('letter-greeting', letter.greeting); if (!str(letter.greeting)) $('letter-greeting').hidden = true;
    var lb = $('letter-body');
    (letter.paragraphs || []).forEach(function (p) { if (str(p)) lb.appendChild(make('p', null, str(p))); });
    var sign = $('letter-sign');
    if (str(letter.signoff)) sign.appendChild(make('span', null, str(letter.signoff)));
    sign.appendChild(document.createTextNode(namesLine));
    $('env').setAttribute('aria-label', L.letterEnvelopeAria || '');

    /* ---------------------------------------------------------------- page 2 meet the couple */
    setText('meet-title', L.meetHeading || 'Meet the Bride & Groom');
    $('meet-eyebrow').hidden = true;
    var pn = $('portrait-names');
    names.forEach(function (nm, i) {
      if (i > 0) pn.appendChild(make('span', 'portrait__amp', joiner));
      pn.appendChild(make('span', 'portrait__n', nm));
    });
    var pimg = $('portrait-img'), psrc = str((cfg.media || {}).couplePhoto);
    if (psrc && !/^\s*(javascript|data):/i.test(psrc)) {
      pimg.alt = L.meetPhotoAlt || '';
      pimg.addEventListener('error', function () { $('portrait').classList.add('no-photo'); });
      pimg.src = psrc;
    } else { $('portrait').classList.add('no-photo'); }

    /* ---------------------------------------------------------------- page 3 date */
    setText('date-eyebrow', L.dateEyebrow);
    setText('date-title', longDate);
    setText('cal-month', monthTitle);
    setText('cal-caption', (L.calendarAria || '{month}').replace('{month}', monthTitle));
    (function buildCalendar() {
      var weekStart = ((cfg.calendar && +cfg.calendar.weekStart) || 0) % 7;
      var head = $('cal-head');
      var wdFmt = new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' });
      for (var i = 0; i < 7; i++) {
        var th = make('th', null, wdFmt.format(Date.UTC(2023, 0, 1 + ((weekStart + i) % 7)))); // 2023-01-01 was a Sunday
        th.scope = 'col'; head.appendChild(th);
      }
      var lead = (new Date(Date.UTC(Y, M - 1, 1)).getUTCDay() - weekStart + 7) % 7;
      var daysInMonth = new Date(Date.UTC(Y, M, 0)).getUTCDate();
      var tbody = $('cal-body'), tr = make('tr'), cells = 0, n;
      for (var b = 0; b < lead; b++) { tr.appendChild(make('td')); cells++; }
      for (n = 1; n <= daysInMonth; n++) {
        var td = make('td'), span = make('span', null, nf.format(n));
        if (n === D) { td.className = 'is-event'; span.appendChild(make('span', 'sr-only', ' \u2014 ' + (L.eventDay || longDate))); }
        td.appendChild(span); tr.appendChild(td); cells++;
        if (cells % 7 === 0) { tbody.appendChild(tr); tr = make('tr'); }
      }
      if (cells % 7 !== 0) { while (cells % 7 !== 0) { tr.appendChild(make('td')); cells++; } tbody.appendChild(tr); }
    })();

    /* -------------------------------------------------------------- page 4 schedule */
    setText('schedule-eyebrow', L.scheduleEyebrow); setText('schedule-title', L.scheduleHeading);
    var items = (cfg.schedule || []).filter(function (s) { return s && str(s.time) && str(s.title); });
    var tl = $('timeline');
    $('schedule-head').style.setProperty('--d', '0.2s');
    items.forEach(function (s, i) {
      var li = make('li', 'timeline__item');
      li.style.setProperty('--d', (1.2 + i * 1.5) + 's');
      li.appendChild(make('p', 'timeline__time', str(s.time)));
      li.appendChild(make('h3', 'timeline__title', str(s.title)));
      if (str(s.description)) li.appendChild(make('p', 'timeline__desc', str(s.description)));
      tl.appendChild(li);
    });
    var scheduleMs = Math.round((1.2 + Math.max(0, items.length - 1) * 1.5 + 1.8) * 1000);

    /* ----------------------------------------------------------------- page 5 venue */
    setText('venue-eyebrow', L.venueEyebrow);
    setText('venue-title', venueName || L.venueHeading);
    setText('venue-addr', venueAddr); if (!venueAddr) $('venue-addr').hidden = true;
    function safeUrl(u) {
      try { var x = new URL(u, window.location.href); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : ''; } catch (e) { return ''; }
    }
    var directions = safeUrl(str(venue.mapUrl));
    if (!directions && typeof venue.lat === 'number' && typeof venue.lng === 'number' && isFinite(venue.lat) && isFinite(venue.lng)) {
      directions = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(venue.lat + ',' + venue.lng);
    }
    if (!directions && (venueName || venueAddr)) {
      directions = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent([venueName, venueAddr].filter(Boolean).join(', '));
    }
    var mapBtn = $('venue-map');
    if (directions) { mapBtn.href = directions; mapBtn.textContent = L.getDirections || 'Get directions'; } else { mapBtn.hidden = true; }

    /* ---------------------------------------------------------------- page 6 closing */
    var closing = cfg.closing || {};
    setText('closing-title', closing.heading);
    setText('closing-msg', closing.text);
    var cs = $('closing-sign');
    if (str(closing.signoff)) cs.appendChild(document.createTextNode(str(closing.signoff) + ','));
    cs.appendChild(make('b', null, namesLine));
    setText('cd-days-l', L.countdownDays); setText('cd-hours-l', L.countdownHours); setText('cd-mins-l', L.countdownMinutes);
    var cdTimer = null, lastCd = '';
    function tick() {
      var now = Date.now(), diff = startUtc - now;
      var units = $('countdown-units'), msg = $('countdown-msg');
      if (diff > 0) {
        var days = Math.floor(diff / 864e5), hours = Math.floor((diff % 864e5) / 36e5), mins = Math.floor((diff % 36e5) / 6e4);
        var key = days + ':' + hours + ':' + mins;
        if (key !== lastCd) { lastCd = key; setText('cd-days', nf.format(days)); setText('cd-hours', nf.format(hours)); setText('cd-mins', nf.format(mins)); }
        units.hidden = false; msg.hidden = true;
      } else {
        units.hidden = true; msg.hidden = false;
        msg.textContent = now < endUtc ? (L.countdownToday || '') : (L.countdownPast || '');
        if (now >= endUtc && cdTimer) { clearInterval(cdTimer); cdTimer = null; }
      }
    }
    tick(); cdTimer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

    /* ================================================================ SPARKLES ===== */
    var glitter = (function () {
      /* Floating white / silver glitter: three depth layers, round soft-edged particles only (no stars, no cross flares).
         Pre-rendered sprites + drawImage keep thousands of draws cheap; density varies across the screen via soft clusters. */
      var canvas = $('glitter'), ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx) return { setTarget: function () {} };
      var W = 0, H = 0, dpr = 1, ps = [], level = 0, target = 0, running = false, last = 0, clusters = [];
      var tints = ['255,255,255', '255,255,255', '250,246,244', '236,239,245', '214,219,229', '196,203,215'];   // white, pearl white, silver
      var sprites = {};
      function sprite(tint, size) {
        var key = tint + '|' + size;
        if (sprites[key]) return sprites[key];
        var d = Math.ceil(size * 2 + 4), c = document.createElement('canvas'); c.width = c.height = d;
        var g = c.getContext('2d'), m = d / 2, grd = g.createRadialGradient(m, m, 0, m, m, m);
        grd.addColorStop(0, 'rgba(' + tint + ',1)'); grd.addColorStop(.45, 'rgba(' + tint + ',.95)');
        grd.addColorStop(.62, 'rgba(' + tint + ',.3)'); grd.addColorStop(1, 'rgba(' + tint + ',0)');   // crisp little piece, almost no halo
        g.fillStyle = grd; g.fillRect(0, 0, d, d);
        return (sprites[key] = c);
      }
      function pickX() {
        if (Math.random() < .45 && clusters.length) {
          var c = clusters[(Math.random() * clusters.length) | 0], a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * c.r;
          return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 1.4];
        }
        return [Math.random() * W, Math.random() * H];
      }
      function make1() {
        var q = Math.random();
        var size = q < .82 ? .45 + Math.random() * .55 : q < .975 ? 1 + Math.random() * .5 : 1.5 + Math.random() * .5;   // mostly tiny; the largest is still small
        var pos = pickX();
        var depth = size < 1 ? .6 + Math.random() * .4 : 1.1;
        var kind = Math.random(), fall = kind < .55 ? 4 + Math.random() * 11 : kind < .8 ? 0 : 1 + Math.random() * 3;   // falling / suspended / barely moving
        return { x: pos[0], y: pos[1], size: Math.round(size * 4) / 4, tint: tints[(Math.random() * tints.length) | 0],
          vx: (Math.random() - .5) * 8 * depth, vy: fall * depth,
          ph: Math.random() * 6.283, sp: .12 + Math.random() * .3, swp: Math.random() * 6.283, sway: 2 + Math.random() * 6,
          base: size < 1 ? .3 + Math.random() * .55 : .55 + Math.random() * .4, rank: Math.random() };
      }
      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        clusters = [];
        for (var i = 0; i < 5; i++) clusters.push({ x: Math.random() * W, y: Math.random() * H, r: Math.min(W, H) * (.25 + Math.random() * .35) });
        var n = Math.min(1100, Math.round(W * H / 800));
        ps = []; while (ps.length < n) ps.push(make1());
        if (reduceMotion) draw(0, true);
      }
      function draw(time, still) {
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i];
          if (p.rank > level) continue;
          // gentle brightness drift only (no flashing): stays within +-20% of its base opacity
          var br = still ? 1 : (.9 + .1 * Math.sin(time * p.sp + p.ph));
          var a = p.base * br * Math.min(1, (level - p.rank) * 4 + .2);
          if (a < .03) continue;
          var sp = sprite(p.tint, p.size), d = sp.width;
          ctx.globalAlpha = a;
          ctx.drawImage(sp, p.x - d / 2, p.y - d / 2);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
      function frame(ts) {
        if (!running) return;
        var t = ts / 1000, dt = Math.min(.1, t - last); last = t;
        level += (target - level) * Math.min(1, dt * 1.1);
        if (target === 0 && level < .012) { level = 0; running = false; ctx.clearRect(0, 0, W, H); return; }   // fully faded out: stop drawing and free the CPU/GPU
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i]; p.x += (p.vx + Math.sin(t * .35 + p.swp) * p.sway * .4) * dt; p.y += p.vy * dt;
          if (p.y > H + 8) p.y = -8; if (p.y < -8) p.y = H + 8; if (p.x > W + 8) p.x = -8; if (p.x < -8) p.x = W + 8;
        }
        draw(t, false);
        requestAnimationFrame(frame);
      }
      function start() { if (running || reduceMotion) return; running = true; last = performance.now() / 1000; requestAnimationFrame(frame); }
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) running = false; else if (!reduceMotion && (target > 0 || level > 0)) start();
      });
      resize();
      /* idle until a curtain animation asks for glitter */
      return { setTarget: function (v) { target = v; if (!reduceMotion && v > 0) start(); } };
    })();
    glitter.setTarget(0);                       // glitter is shown only while the curtains open (page 1) and close (last page)
    var glitterTimer = 0;
    function glitterFor(ms) { clearTimeout(glitterTimer); glitter.setTarget(1); glitterTimer = setTimeout(function () { glitter.setTarget(0); }, ms); }

    /* page -> sparkle density (pages 2 and 4 stay calmer so the paper and text read clearly) */
    var density = { 1: 1, 2: 1, 3: .55, 4: 1, 5: .55, 6: 1, 7: 1 };

    /* ================================================================= MUSIC ======= */
    var musicBtn = $('music-toggle'), audioEl = $('music'), note = $('music-note');
    var musicSrc = str(cfg.media && cfg.media.music);
    var volume = Math.max(0, Math.min(1, cfg.media && typeof cfg.media.musicVolume === 'number' ? cfg.media.musicVolume : .5));
    var synth = null, musicOn = false, noteTimer = null;
    $('music-label').textContent = L.music || 'Music';
    musicBtn.setAttribute('aria-label', L.music || 'Music');
    function setMusicUi(on) { musicOn = on; musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    function musicFail() {
      setMusicUi(false);
      if (!L.musicError) return;
      note.textContent = L.musicError; note.hidden = false;
      clearTimeout(noteTimer); noteTimer = setTimeout(function () { note.hidden = true; }, 4500);
    }
    function musicStart() {
      try {
        if (musicSrc) {
          if (!audioEl.getAttribute('src')) { audioEl.src = musicSrc; audioEl.volume = volume; }
          var p = audioEl.play();
          if (p && p.then) p.then(function () { setMusicUi(true); }).catch(musicFail); else setMusicUi(true);
        } else {
          if (!synth) synth = makeSynth(volume);
          if (!synth) { musicFail(); return; }
          synth.start().then(function () { setMusicUi(true); }, musicFail);
        }
      } catch (e) { musicFail(); }
    }
    function musicStop() {
      try { if (musicSrc) audioEl.pause(); else if (synth) synth.stop(); } catch (e) { /* ignore */ }
      setMusicUi(false);
    }
    if (musicSrc) audioEl.addEventListener('error', musicFail);
    musicBtn.addEventListener('click', function () { if (musicOn) musicStop(); else musicStart(); });

    /* ============================================================ PAGES & SCROLL === */
    var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
    var cancelScroll = false;
    function easeInOut(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
    function scrollToPage(el) {
      var y = el.getBoundingClientRect().top + window.pageYOffset;
      if (reduceMotion) { window.scrollTo(0, y); return; }
      var from = window.pageYOffset, dist = y - from, dur = 1700, t0 = null;
      cancelScroll = false;
      root.style.scrollSnapType = 'none';
      function step(ts) {
        if (cancelScroll) { root.style.scrollSnapType = ''; return; }
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        window.scrollTo(0, from + dist * easeInOut(p));
        if (p < 1) requestAnimationFrame(step); else root.style.scrollSnapType = '';
      }
      requestAnimationFrame(step);
    }
    ['wheel', 'touchstart', 'keydown'].forEach(function (evn) {
      window.addEventListener(evn, function () { cancelScroll = true; root.style.scrollSnapType = ''; }, { passive: true });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-scroll]'), function (b) {
      b.addEventListener('click', function () {
        var page = b.closest('.page'), i = pages.indexOf(page);
        if (pages[i + 1]) scrollToPage(pages[i + 1]);
      });
    });
    function showScroll(page) {
      var b = page.querySelector('[data-scroll]'); if (b) b.classList.add('is-shown');
    }
    function later(fn, ms) { return setTimeout(fn, reduceMotion ? 0 : ms); }

    var started = {};
    var starters = {
      2: function () { $('p2').classList.add('is-shown'); later(function () { showScroll($('p2')); }, 3200); },
      3: function () {
        $('env').classList.add('is-open');
        later(function () { showScroll($('p3')); }, 6900);
      },
      4: function () { later(function () { showScroll($('p4')); }, 900); },
      5: function () {
        $('p5').classList.add('is-playing');
        later(function () { showScroll($('p5')); }, scheduleMs + 300);
      },
      6: function () { later(function () { showScroll($('p6')); }, 900); },
      7: function () { $('p7').classList.add('is-closing'); glitterFor(7600); }
    };
    function enter(n) {
      if (n !== 7) { clearTimeout(glitterTimer); glitter.setTarget(0); }
      if (started[n] || !starters[n]) return;
      started[n] = true; starters[n]();
    }
    var enterIo = null;
    function watchPages() {
      if (!('IntersectionObserver' in window)) {                 // very old browsers: play everything
        [2, 3, 4, 5, 6].forEach(enter); return;
      }
      enterIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) enter(+en.target.getAttribute('data-page')); });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
      pages.forEach(function (p) { enterIo.observe(p); });
    }

    /* =================================================== PAGE 1 — OPEN THE CURTAINS == */
    var curtains = $('curtains'), openBtn = $('open-btn'), stage = $('p1');
    var opened = false;
    function afterOpen() {
      musicBtn.hidden = false;
      root.classList.remove('is-locked');
      watchPages();
    }
    function openInvitation() {
      if (opened) return;
      opened = true;
      openBtn.disabled = true;
      curtains.classList.add('is-open');
      stage.classList.add('is-open');
      glitterFor(5800);                              // glitter during the opening movement only
      musicStart();                                  // explicit guest action: the tap on "Open invitation"
      try { $('hero-title').focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      later(function () { afterOpen(); }, 5400);
      later(function () { showScroll(stage); }, 9400);
      later(function () { curtains.setAttribute('aria-hidden', 'true'); }, 5400);
    }

    if (reduceMotion) {
      /* Reduced motion: no curtain show — the stage is shown at once and every page is final. */
      opened = true; curtains.hidden = true; stage.classList.add('is-open');
      $('env').classList.add('is-open'); $('p5').classList.add('is-playing'); $('p7').classList.add('is-closing'); $('p2').classList.add('is-shown');
      pages.forEach(showScroll); $('p7').querySelectorAll('[data-scroll]').forEach(function (b) { b.classList.remove('is-shown'); });
      musicBtn.hidden = false; root.classList.remove('is-locked');
    } else {
      openBtn.addEventListener('click', openInvitation);
      try { openBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ======================================================================================
     Soft wedding-style instrumental, generated live with the Web Audio API.
     Slow pad chords + a gentle bell arpeggio + deep soft bass, with a little reverb.
     Original composition, so there is nothing to license. Loops forever.
     makeSynth(volume [, audioContext]) -> { start(): Promise, stop(), preroll(seconds) }
     ====================================================================================== */
  function makeSynth(volume, ctxIn) {
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = ctxIn || (AC ? new AC() : null);
    if (!ctx) return null;
    var offline = typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext;

    var master = ctx.createGain(); master.gain.value = 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -22; comp.ratio.value = 3; comp.attack.value = .02; comp.release.value = .4;
    master.connect(comp); comp.connect(ctx.destination);
    var bus = ctx.createGain();
    var dry = ctx.createGain(); dry.gain.value = .7; bus.connect(dry); dry.connect(master);
    var rev = ctx.createConvolver(), wet = ctx.createGain(); wet.gain.value = .55;
    (function impulse() {
      var len = Math.floor(ctx.sampleRate * 3.8), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.3); }
      rev.buffer = buf;
    })();
    bus.connect(rev); rev.connect(wet); wet.connect(master);

    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    var BEAT = 60 / 54;                                         // ~54 bpm, unhurried
    var chords = [                                              // C  Am  F  G  C  Em  F  G
      { bass: 48, pad: [55, 59, 62, 64], arp: [72, 74, 76, 79, 83] },
      { bass: 45, pad: [52, 55, 60, 64], arp: [72, 76, 79, 81, 84] },
      { bass: 41, pad: [53, 57, 60, 64], arp: [72, 74, 77, 81, 84] },
      { bass: 43, pad: [50, 55, 59, 62], arp: [71, 74, 79, 83, 86] },
      { bass: 48, pad: [55, 59, 62, 64], arp: [72, 74, 76, 79, 83] },
      { bass: 40, pad: [52, 55, 59, 62], arp: [71, 74, 76, 79, 83] },
      { bass: 41, pad: [53, 57, 60, 64], arp: [72, 74, 77, 81, 84] },
      { bass: 43, pad: [50, 55, 59, 62], arp: [71, 74, 79, 83, 86] }
    ];

    function voice(type, freq, t, attack, hold, release, peak, cutoff, detune) {
      var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; if (detune) o.detune.value = detune;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = .3;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.setValueAtTime(peak, t + attack + hold);
      g.gain.linearRampToValueAtTime(0.0001, t + attack + hold + release);
      o.connect(f); f.connect(g); g.connect(bus);
      o.start(t); o.stop(t + attack + hold + release + .1);
    }
    function bell(m, t, v) {
      var f = mtof(m);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(.075 * v, t + .015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      var o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
      var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.003;
      var g2 = ctx.createGain(); g2.gain.value = .2;
      o1.connect(g); o2.connect(g2); g2.connect(g);
      var out = g;
      if (ctx.createStereoPanner) { var pan = ctx.createStereoPanner(); pan.pan.value = (Math.random() - .5) * .8; g.connect(pan); out = pan; }
      out.connect(bus);
      o1.start(t); o2.start(t); o1.stop(t + 3.6); o2.stop(t + 3.6);
    }

    var nextTime = 0, idx = 0, timer = null, walk = 2;
    function scheduleChord(c, t) {
      var dur = 4 * BEAT;
      c.pad.forEach(function (m, i) { voice('sine', mtof(m), t, 1.5, dur - 1.5, 2.0, .05, 1300, 0); voice('triangle', mtof(m), t, 1.8, dur - 1.8, 2.2, .018, 1000, 7 + i); });
      voice('sine', mtof(c.bass), t, 1.0, dur - 1.0, 1.6, .075, 400, 0);
      for (var s = 0; s < 8; s++) {                               // gentle arpeggio, with rests
        if (Math.random() < .3) continue;
        walk = Math.max(0, Math.min(c.arp.length - 1, walk + (Math.random() < .5 ? -1 : 1) * (Math.random() < .35 ? 2 : 1)));
        bell(c.arp[walk], t + s * BEAT / 2, .55 + Math.random() * .45);
      }
    }
    function schedule(horizon) {
      var until = ctx.currentTime + (horizon || 2);
      while (nextTime < until) { scheduleChord(chords[idx % chords.length], nextTime); nextTime += 4 * BEAT; idx++; }
    }

    return {
      start: function () {
        var go = function () {
          nextTime = Math.max(nextTime, ctx.currentTime + .15);
          schedule(2);
          if (!timer && !offline) timer = setInterval(function () { schedule(2); }, 500);
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(Math.max(.0001, volume * 1.6), ctx.currentTime, 1.6);   // slow fade-in
        };
        if (offline) { go(); return Promise.resolve(); }
        return ctx.resume().then(go);
      },
      stop: function () {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, .25);
        if (timer) { clearInterval(timer); timer = null; }
        setTimeout(function () { if (!timer) { try { ctx.suspend(); } catch (e) { /* ignore */ } } }, 1200);
      },
      preroll: function (seconds) { nextTime = 0.05; schedule(seconds); master.gain.value = volume * 1.6; },
      context: ctx
    };
  }
})();
