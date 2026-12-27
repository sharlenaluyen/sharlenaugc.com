/* Sharlena Does UGC · UGC Portfolio
   Renders the portfolio from content/portfolio.json and wires up the interactions. */
(() => {
  'use strict';

  document.documentElement.classList.add('js');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- scroll reveal ---------------- */
  const revealer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealer.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;
  const reveal = (els) => els.forEach((el, i) => {
    if (!revealer) return el.classList.add('is-in');
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 70}ms`;
    revealer.observe(el);
  });
  reveal($$('.reveal'));

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.nav__links a[data-section]');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-current', a.dataset.section === e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'about', 'contact'].forEach(id => spy.observe(document.getElementById(id)));
  }

  /* ---------------- hero: rotating word ---------------- */
  const word = $('.rotator__word');
  const words = ['discovering', 'exploring', 'savoring', 'remembering', 'sharing'];
  if (word && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      word.classList.add('is-out');
      setTimeout(() => {
        i = (i + 1) % words.length;
        word.textContent = words[i];
        word.classList.remove('is-out');
        word.classList.add('is-in');
        requestAnimationFrame(() => requestAnimationFrame(() => word.classList.remove('is-in')));
      }, 450);
    }, 2600);
  }

  /* ---------------- hero: pointer parallax ---------------- */
  if (finePointer && !reduceMotion) {
    const hero = $('.hero');
    const blobs = $$('.blob');
    const cards = $$('.polaroid');
    let raf = 0;
    hero.addEventListener('pointermove', (ev) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        blobs.forEach((b, n) => { const d = (n + 1) * 14; b.style.transform = `translate(${x * d}px, ${y * d}px)`; });
        cards.forEach(c => { const d = +c.dataset.depth || 12; c.style.transform = `translate(${x * -d}px, ${y * -d}px)`; });
      });
    });
    hero.addEventListener('pointerleave', () => {
      blobs.forEach(b => (b.style.transform = ''));
      cards.forEach(c => (c.style.transform = ''));
    });
  }

  /* ---------------- modal / lightbox ---------------- */
  const modal = $('#modal');
  const modalContent = $('#modal-content');
  let gallery = [];   // array of render functions
  let index = 0;
  let lastFocus = null;

  function openModal(items, start = 0) {
    gallery = items; index = start; lastFocus = document.activeElement;
    modal.hidden = false;
    modal.classList.toggle('is-single', items.length < 2);
    document.body.style.overflow = 'hidden';
    renderModal();
    $('.modal__close').focus();
  }
  function closeModal() {
    modal.hidden = true;
    modalContent.innerHTML = '';   // stops any playing video
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  }
  function renderModal() {
    modalContent.style.animation = 'none';
    modalContent.offsetHeight;      // restart the zoom-in animation
    modalContent.style.animation = '';
    modalContent.innerHTML = gallery[index]();
    const count = $('.modal__count', modalContent);
    if (count && gallery.length > 1) count.textContent = `${index + 1} / ${gallery.length}`;
  }
  const step = (d) => { if (gallery.length < 2) return; index = (index + d + gallery.length) % gallery.length; renderModal(); };

  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
  $('.modal__prev').addEventListener('click', () => step(-1));
  $('.modal__next').addEventListener('click', () => step(1));
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {           // keep focus inside the dialog
      const f = $$('button, a, video, iframe', modal).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // swipe on touch screens
  let touchX = null;
  modal.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  modal.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });

  /* ---------------- helpers ---------------- */
  const ytThumb = (id) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
  const ytEmbed = (id) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('is-on'), 2200);
  }

  function tilt(el) {
    if (!finePointer || reduceMotion) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${y * -8}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  /* ---------------- photography ---------------- */
  function renderPhotos(photos) {
    const grid = $('#photo-grid');
    const chips = $('#panel-photos .chips');
    if (!photos.length) { grid.innerHTML = '<li class="empty">Photos are on their way.</li>'; return; }

    grid.innerHTML = photos.map((p, i) => `
      <li class="reveal" data-cat="${esc(p.category)}">
        <button class="shot" type="button" data-i="${i}" aria-label="Open photo: ${esc(p.caption || p.alt)}">
          <img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width || ''}" height="${p.height || ''}" loading="lazy" decoding="async">
          <span class="shot__cap">
            ${p.tag ? `<span class="shot__tag">${esc(p.tag)}</span>` : ''}
            ${p.caption ? `<span class="shot__desc">${esc(p.caption)}</span>` : ''}
          </span>
        </button>
      </li>`).join('');
    reveal($$('.reveal', grid));

    const cats = ['All', ...new Set(photos.map(p => p.category).filter(Boolean))];
    chips.innerHTML = cats.length > 2
      ? cats.map((c, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')
      : '';

    const visible = () => $$('li:not(.is-hidden)', grid).map(li => +$('.shot', li).dataset.i);
    const slide = (p) => () => `
      <img src="${esc(p.src)}" alt="${esc(p.alt)}">
      <div class="modal__cap">
        ${p.tag ? `<span class="shot__tag">${esc(p.tag)}</span>` : ''}
        ${p.caption ? `<span class="shot__desc">${esc(p.caption)}</span>` : ''}
        <span class="modal__count"></span>
      </div>`;

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.shot');
      if (!btn) return;
      const ids = visible();
      openModal(ids.map(i => slide(photos[i])), ids.indexOf(+btn.dataset.i));
    });

    chips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', chips).forEach(c => c.setAttribute('aria-pressed', c === chip));
      const cat = chip.dataset.cat;
      const items = $$('li', grid);
      items.forEach(li => { li.style.transitionDelay = '0ms'; li.classList.remove('is-in'); });
      setTimeout(() => {
        items.forEach(li => li.classList.toggle('is-hidden', cat !== 'All' && li.dataset.cat !== cat));
        requestAnimationFrame(() => requestAnimationFrame(() => {
          $$('li:not(.is-hidden)', grid).forEach((li, n) => {
            li.style.transitionDelay = `${(n % 6) * 60}ms`;
            li.classList.add('is-in');
          });
        }));
      }, reduceMotion ? 0 : 320);
    });
  }

  /* ---------------- short form ---------------- */
  function renderReels(reels) {
    const grid = $('#reel-grid');
    if (!reels.length) { grid.innerHTML = '<li class="empty">Reels are on their way.</li>'; return; }

    grid.innerHTML = reels.map((r, i) => {
      const playable = r.video || r.youtube || r.link;
      const poster = r.poster || (r.youtube ? ytThumb(r.youtube) : '');
      return `
      <li class="reveal">
        <button class="reel${playable ? '' : ' is-soon'}" type="button" data-i="${i}"
          ${playable ? `aria-label="Play reel: ${esc(r.title)}"` : 'aria-disabled="true" tabindex="-1"'}>
          ${poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async">` : ''}
          ${r.video ? `<video muted loop playsinline preload="none" src="${esc(r.video)}"></video>` : ''}
          ${playable ? '<span class="play" aria-hidden="true"></span>' : '<span class="soon">Coming Soon</span>'}
          <span class="reel__meta">
            ${r.client ? `<span class="reel__client">${esc(r.client)}</span>` : ''}
            <span class="reel__title">${esc(r.title)}</span>
            ${r.disclosure ? `<span class="reel__disc">${esc(r.disclosure)}</span>` : ''}
          </span>
        </button>
      </li>`;
    }).join('');
    reveal($$('.reveal', grid));

    $$('.reel', grid).forEach(el => {
      const r = reels[+el.dataset.i];
      tilt(el);
      const vid = $('video', el);
      if (vid && finePointer) {
        el.addEventListener('pointerenter', () => { vid.play().then(() => el.classList.add('is-playing')).catch(() => {}); });
        el.addEventListener('pointerleave', () => { vid.pause(); el.classList.remove('is-playing'); });
      }
    });

    const playableIdx = reels.map((r, i) => (r.video || r.youtube) ? i : -1).filter(i => i >= 0);
    const slide = (r) => () => `
      ${r.video
        ? `<video src="${esc(r.video)}" ${r.poster ? `poster="${esc(r.poster)}"` : ''} controls autoplay playsinline></video>`
        : `<iframe class="vertical" src="${ytEmbed(r.youtube)}" title="${esc(r.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}
      <div class="modal__cap">
        ${r.client ? `<span class="shot__tag">${esc(r.client)}</span>` : ''}
        <span class="shot__desc">${esc(r.title)}</span>
        ${r.disclosure ? `<span class="modal__count">${esc(r.disclosure)}</span>` : '<span class="modal__count"></span>'}
      </div>`;

    grid.addEventListener('click', (e) => {
      const el = e.target.closest('.reel');
      if (!el || el.classList.contains('is-soon')) return;
      const i = +el.dataset.i, r = reels[i];
      if (!r.video && !r.youtube && r.link) { window.open(r.link, '_blank', 'noopener'); return; }
      openModal(playableIdx.map(n => slide(reels[n])), playableIdx.indexOf(i));
    });
  }

  /* ---------------- long form ---------------- */
  function renderFilms(films) {
    const grid = $('#film-grid');
    if (!films.length) { grid.innerHTML = '<li class="empty">Long-form stories are on their way.</li>'; return; }

    grid.innerHTML = films.map((f, i) => {
      const poster = f.poster || (f.youtube ? ytThumb(f.youtube) : '');
      return `
      <li class="film reveal${f.youtube ? '' : ' is-soon'}">
        <button class="film__media" type="button" data-i="${i}"
          ${f.youtube ? `aria-label="Play video: ${esc(f.title)}"` : 'aria-disabled="true" tabindex="-1"'}>
          ${poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async">` : ''}
          ${f.youtube ? '<span class="play" aria-hidden="true"></span>' : '<span class="soon">Coming Soon</span>'}
          ${f.duration ? `<span class="film__duration">${esc(f.duration)}</span>` : ''}
        </button>
        <div class="film__body">
          ${f.client ? `<span class="film__client">${esc(f.client)}</span>` : ''}
          <h3 class="film__title">${esc(f.title)}</h3>
          ${f.description ? `<p class="film__desc">${esc(f.description)}</p>` : ''}
          ${f.disclosure ? `<p class="film__disc">${esc(f.disclosure)}</p>` : ''}
        </div>
      </li>`;
    }).join('');
    reveal($$('.reveal', grid));

    // Lite embed: swap the poster for the YouTube player only when clicked.
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.film__media');
      if (!btn) return;
      const f = films[+btn.dataset.i];
      if (!f.youtube) return;
      const wrap = document.createElement('div');
      wrap.className = 'film__media';
      wrap.innerHTML = `<iframe src="${ytEmbed(f.youtube)}" title="${esc(f.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      btn.replaceWith(wrap);
    });
  }

  /* ---------------- intro video ---------------- */
  function renderIntro(intro = {}) {
    const frame = $('#intro-frame');
    if (intro.title) $('#intro-title').textContent = intro.title;
    if (intro.text) $('#intro-text').textContent = intro.text;
    frame.classList.toggle('is-vertical', !!intro.vertical);
    const title = intro.title || 'Meet Sharlena';
    const poster = intro.poster || (intro.youtube ? ytThumb(intro.youtube) : '');
    if (intro.video) {
      frame.innerHTML = `<video class="intro__media" src="${esc(intro.video)}" ${poster ? `poster="${esc(poster)}"` : ''}
        controls playsinline preload="metadata" aria-label="${esc(title)}"></video>`;
    } else if (intro.youtube) {
      frame.innerHTML = `<button class="intro__media" type="button" aria-label="Play video: ${esc(title)}">
        ${poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async">` : ''}
        <span class="play" aria-hidden="true"></span></button>`;
      $('button', frame).addEventListener('click', () => {
        frame.innerHTML = `<div class="intro__media"><iframe src="${ytEmbed(intro.youtube)}" title="${esc(title)}"
          allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
      });
    } else if (poster) {
      $('.intro__media', frame).insertAdjacentHTML('afterbegin', `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async">`);
    }
  }

  /* ---------------- tabs ---------------- */
  const tabs = $$('.tab');
  const ink = $('.tabs__ink');
  const hashFor = { photos: 'photography', short: 'short-form', long: 'long-form' };

  function moveInk(tab) {
    ink.style.width = `${tab.offsetWidth}px`;
    ink.style.transform = `translateX(${tab.offsetLeft}px)`;
  }
  function selectTab(tab, { focus = false, updateHash = true } = {}) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
      if (!on) $$('video', panel).forEach(v => v.pause());
    });
    moveInk(tab);
    if (focus) tab.focus();
    if (updateHash) history.replaceState(null, '', `#${hashFor[tab.dataset.tab]}`);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); selectTab(tabs[(i + d + tabs.length) % tabs.length], { focus: true }); }
    });
  });
  addEventListener('resize', () => moveInk($('.tab.is-active')));
  document.fonts && document.fonts.ready.then(() => moveInk($('.tab.is-active')));
  moveInk(tabs[0]);

  // Deep links: sharlenaugc.com/#short-form opens that tab.
  function fromHash() {
    const key = Object.keys(hashFor).find(k => `#${hashFor[k]}` === location.hash);
    if (!key) return;
    selectTab(tabs.find(t => t.dataset.tab === key), { updateHash: false });
    $('#work').scrollIntoView();
  }
  addEventListener('hashchange', fromHash);

  /* ---------------- contact ---------------- */
  // The address is stored in two parts and only put together here in the browser,
  // so bots that read the raw HTML or JSON never see a complete email address.
  function renderContact(site = {}) {
    const email = site.emailUser && site.emailDomain ? `${site.emailUser}@${site.emailDomain}` : '';
    const link = $('#email-link');
    const mailto = `mailto:${email}?subject=${encodeURIComponent('Project inquiry')}`;
    link.href = mailto;
    const address = $('#email-address');
    address.textContent = email;
    address.href = mailto;
    address.hidden = !email;
    if (site.booking) $('#booking-link').href = site.booking;
    else $('#call-line').hidden = true;
    $('#copy-email').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(email); toast('Email address copied'); }
      catch { toast(email); }
    });
    const socials = (site.socials || []).filter(s => s.url);
    $('#socials').innerHTML = socials
      .map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
  }

  $('#year').textContent = new Date().getFullYear();

  /* ---------------- load content ---------------- */
  fetch('content/portfolio.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      const photos = data.photos || [], reels = data.shortForm || [], films = data.longForm || [];
      $('[data-count="photos"]').textContent = photos.length || '';
      $('[data-count="short"]').textContent = reels.length || '';
      $('[data-count="long"]').textContent = films.length || '';
      renderPhotos(photos);
      renderReels(reels);
      renderFilms(films);
      renderContact(data.site);
      renderIntro((data.site || {}).intro);
      moveInk($('.tab.is-active'));
      fromHash();
    })
    .catch(() => {
      $('#photo-grid').innerHTML = '<li class="empty">The portfolio could not load. Please refresh the page.</li>';
    });
})();
