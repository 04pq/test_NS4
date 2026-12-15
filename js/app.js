(() => {
  'use strict';

  const D = window.NC_DATA || {};
  const I = window.NC_I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isPair = x => Array.isArray(x);

  let lang = I.DEFAULT;
  let storeFilter = 'all';
  const t = key => I.get(key, lang);

  /* ---------- Rule content (Arabic source) ---------- */
  function body(c) {
    if (typeof c === 'string') return `<p>${esc(c)}</p>`;
    if (!Array.isArray(c)) return '';
    if (c.some(isPair)) {
      return `<div class="accordion">${c.map(x => isPair(x)
        ? `<details class="rule-item"><summary><span>${esc(x[0])}</span><b>+</b></summary><div class="rule-body">${body(x[1])}</div></details>`
        : `<p>${esc(x)}</p>`).join('')}</div>`;
    }
    return `<ol class="rule-lines">${c.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  }
  function accordion(items) {
    return items.map(([title, content]) =>
      `<details class="rule-item"><summary><span>${esc(title)}</span><b>+</b></summary><div class="rule-body">${body(content)}</div></details>`
    ).join('');
  }

  /* ---------- Dynamic renderers ---------- */
  function renderStatic() {
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, key] = pair.split(':');
        if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
      });
    });
    const tk = $('#ticker');
    if (tk) {
      const once = t('ticker').split(' ✳ ').map(x => `<span>${esc(x)}</span><i></i>`).join('');
      tk.innerHTML = `<div class="ticker-track">${once}${once}</div>`;
    }
    const titleKey = document.body.dataset.titleKey;
    if (titleKey) document.title = `${t(titleKey)} | Nice City RP`;
  }

  function renderLists() {
    $$('[data-list]').forEach(el => {
      el.innerHTML = (D[el.dataset.list] || []).map(x => `<li>${esc(x)}</li>`).join('');
    });
    $$('[data-count-of]').forEach(el => { el.textContent = (D[el.dataset.countOf] || []).length; });
    $$('[data-paragraphs]').forEach(el => {
      el.innerHTML = (D[el.dataset.paragraphs] || []).map(x => `<p>${esc(x)}</p>`).join('');
    });
    $$('[data-accordion]').forEach(el => {
      const key = el.dataset.accordion;
      if (key === 'rulesCategories') {
        el.innerHTML = accordion([
          [t('cat_gangs'), D.gangRules],
          [t('cat_general'), D.generalRules],
          [t('cat_comp'), D.compensation],
          [t('cat_tickets'), D.ticketRules]
        ]);
      } else {
        el.innerHTML = accordion(D[key] || []);
      }
    });
    const safe = $('#safeGrid');
    if (safe && D.safeZones) {
      safe.innerHTML = D.safeZones.map((x, i) =>
        `<div class="safe-item"><b>${esc(x)}</b></div>`).join('');
    }
    const bans = $('#banGrid');
    if (bans && D.bans) {
      bans.innerHTML = D.bans.map((b, i) =>
        `<div class="ban-card"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(b[0])}</b><small>${esc(b[1])}</small></div>`).join('');
    }
    const community = $('#communityLinks');
    if (community && D.community) {
      const keys = ['com_status','com_announce','com_important','com_players','com_updates','com_news','com_votes','com_hints','com_events','com_auctions','com_heists'];
      community.innerHTML = D.community.map((x, i) =>
        `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(t(keys[i]))}<i>↗</i></a>`).join('');
    }
  }

  function renderStore() {
    const grid = $('#productGrid');
    if (!grid) return;
    const items = D.products.filter(p => storeFilter === 'all' || p.type === storeFilter);
    grid.innerHTML = items.map(p =>
      `<a class="product-card" href="product.html?id=${encodeURIComponent(p.id)}">` +
      `<div class="product-thumb">${p.image
        ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`
        : `<div class="service-art"><span>NC</span></div>`}` +
      `<span class="product-tag">${esc(p.type === 'vehicle' ? t('cat_vehicle') : t('cat_service'))}</span>` +
      `<span class="product-arrow">↗</span></div>` +
      `<div class="product-info"><div><h3>${esc(p.name)}</h3><small>${p.type === 'vehicle' ? 'NICE CITY VEHICLES' : 'NICE CITY SERVICES'}</small></div>` +
      `<b class="price">$${esc(p.price)}<small>USD</small></b></div></a>`).join('');
    const count = $('#storeCount');
    if (count) count.textContent = t('store_count').replace('{n}', items.length);
  }

  function renderGalleries() {
    $$('.gallery').forEach(g => {
      if (g.dataset.built) {
        $$('.shot-missing', g).forEach(el => { el.textContent = t('gal_soon'); });
        return;
      }
      const folder = g.dataset.gallery;
      const count = Number(g.dataset.count) || 10;
      g.innerHTML = Array.from({ length: count }, (_, i) =>
        `<button type="button" class="shot" data-folder="${esc(folder)}" data-count="${count}" data-index="${i}" aria-label="${i + 1}">` +
        `<img src="imgs/${esc(folder)}/${i + 1}.jpg" alt="" loading="lazy">` +
        `<span class="shot-num">${String(i + 1).padStart(2, '0')}</span>` +
        `<span class="shot-missing">${esc(t('gal_soon'))}</span></button>`).join('');
      $$('img', g).forEach(img => img.addEventListener('error', () => {
        const shot = img.closest('.shot');
        if (shot) shot.classList.add('missing');
      }));
      g.dataset.built = '1';
    });
  }

  function renderProduct() {
    const root = $('#productDetail');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id');
    const p = D.products.find(x => x.id === id);
    if (!p) {
      root.innerHTML = `<div class="not-found"><h1>${esc(t('p_notfound'))}</h1><a class="btn btn-primary" href="store.html">${esc(t('p_back'))}</a></div>`;
      return;
    }
    document.title = `${p.name} | NC STORE`;
    root.innerHTML =
      `<div class="product-detail"><div class="detail-image">${p.image
        ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">`
        : `<div class="service-art"><span>NC</span></div>`}</div>` +
      `<div class="detail-copy"><span class="overline">${esc(p.type === 'vehicle' ? t('cat_vehicle') : t('cat_service'))}</span>` +
      `<h1>${esc(p.name)}</h1><p>${esc(p.description)}</p>` +
      `<div class="detail-price"><small>${esc(t('p_price'))}</small><b>$${esc(p.price)} <span>USD</span></b></div>` +
      `<div class="detail-notes"><span>• ${esc(t('p_note1'))}</span><span>• ${esc(t('p_note2'))}</span><span>• ${esc(t('p_note3'))}</span></div>` +
      `<a class="btn btn-primary btn-block" href="https://discord.com/channels/1325751512550473748/1325751515364724764/1559441669982527510" target="_blank" rel="noopener">${esc(t('p_buy'))} <span class="arrow">↗</span></a>` +
      `<a class="back-link" href="store.html">← ${esc(t('p_back'))}</a></div></div>`;
  }

  /* ---------- Language switcher ---------- */
  function applyLang(code, save = true) {
    const L = I.LANGS.find(l => l.code === code) || I.LANGS[0];
    lang = L.code;
    document.documentElement.lang = L.code;
    document.documentElement.dir = L.dir;
    if (save) { try { localStorage.setItem('nc_lang', L.code); } catch (_) {} }
    renderStatic();
    renderLists();
    renderStore();
    renderGalleries();
    renderProduct();
    const cur = $('#langCurrent');
    if (cur) cur.textContent = L.name;
    $$('#langMenu button').forEach(b => b.setAttribute('aria-current', String(b.dataset.lang === L.code)));
  }

  function buildLangMenu() {
    const wrap = $('#langWrap');
    if (!wrap) return;
    const btn = $('#langBtn'), menu = $('#langMenu');
    menu.innerHTML = I.LANGS.map(l =>
      `<li><button type="button" data-lang="${l.code}" lang="${l.code}">${esc(l.name)}</button></li>`).join('');
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', e => {
      const b = e.target.closest('button[data-lang]');
      if (!b) return;
      applyLang(b.dataset.lang);
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('click', e => {
      if (!wrap.contains(e.target)) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- Gallery lightbox ---------- */
  let lb = null;
  function buildLightbox() {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<button type="button" class="lb-close" aria-label="close">×</button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="prev">›</button>' +
      '<img alt="">' +
      '<button type="button" class="lb-btn lb-next" aria-label="next">‹</button>' +
      '<span class="lb-count"></span>';
    document.body.appendChild(box);
    lb = { box, img: $('img', box), count: $('.lb-count', box), folder: '', total: 0, index: 0, opener: null };
    $('.lb-close', box).addEventListener('click', closeLb);
    $('.lb-prev', box).addEventListener('click', () => step(-1));
    $('.lb-next', box).addEventListener('click', () => step(1));
    box.addEventListener('click', e => { if (e.target === box) closeLb(); });
    $('.lb-count', box).style.display = 'block';
  }
  function showLb() {
    lb.img.src = `imgs/${lb.folder}/${lb.index + 1}.jpg`;
    lb.count.textContent = `${String(lb.index + 1).padStart(2, '0')} / ${String(lb.total).padStart(2, '0')}`;
  }
  function openLb(folder, total, index, opener) {
    Object.assign(lb, { folder, total, index, opener });
    showLb();
    lb.box.hidden = false;
    document.body.classList.add('no-scroll');
    $('.lb-close', lb.box).focus();
  }
  function closeLb() {
    lb.box.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lb.opener) lb.opener.focus();
  }
  function step(d) { lb.index = (lb.index + d + lb.total) % lb.total; showLb(); }
  function bindGalleries() {
    document.addEventListener('click', e => {
      const shot = e.target.closest('.shot');
      if (!shot || shot.classList.contains('missing')) return;
      openLb(shot.dataset.folder, Number(shot.dataset.count), Number(shot.dataset.index), shot);
    });
    document.addEventListener('keydown', e => {
      if (!lb || lb.box.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') step(1);
      if (e.key === 'ArrowRight') step(-1);
    });
  }

  /* ---------- Misc UI ---------- */
  function bindStoreFilters() {
    $$('.filter').forEach(btn => btn.addEventListener('click', () => {
      storeFilter = btn.dataset.filter;
      $$('.filter').forEach(x => {
        const on = x === btn;
        x.classList.toggle('active', on);
        x.setAttribute('aria-pressed', String(on));
      });
      renderStore();
    }));
  }
  function bindMenu() {
    const toggle = $('.menu-toggle'), nav = $('#mainNav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }
  function markActive() {
    const here = location.pathname.split('/').pop() || 'index.html';
    $$('.main-nav a').forEach(a => {
      const url = new URL(a.getAttribute('href'), location.href);
      if (url.pathname.split('/').pop() === here && !url.hash) a.classList.add('active');
    });
  }
  function bindCopy() {
    $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = t('copied');
      } catch (_) {
        btn.textContent = t('copy');
      }
      setTimeout(() => { btn.textContent = t('copy'); }, 1600);
    }));
  }
  function bindSubnav() {
    const links = $$('.subnav a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(a => { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
  }


  /* ---------- Hero slideshow: POLICE → CIA → GANGS → FBI, random photo per group ---------- */
  const HERO_EXCLUDE = ['cia/1','cia/8','police/1','police/10']; // photos with game HUD/menus
  function initHeroSlides() {
    const box = $('#heroSlides');
    if (!box) return;
    const tag = $('#heroTag');
    const groups = [
      { key: 'police', label: 'POLICE', n: 10 },
      { key: 'cia', label: 'CIA', n: 10 },
      { key: 'gang', label: 'GANGS', n: 10 },
      { key: 'fbi', label: 'FBI', n: 10 }
    ].map(g => ({ ...g, pics: Array.from({ length: g.n }, (_, i) => `imgs/${g.key}/${i + 1}.jpg`)
      .filter(src => !HERO_EXCLUDE.includes(src.replace('imgs/', '').replace('.jpg', ''))) }));
    const slides = [document.createElement('div'), document.createElement('div')];
    slides.forEach(s => { s.className = 'hero-slide'; box.appendChild(s); });
    const loaded = new Map();
    const load = src => new Promise(res => {
      if (loaded.has(src)) return res(loaded.get(src));
      const im = new Image();
      im.onload = () => { loaded.set(src, true); res(true); };
      im.onerror = () => { loaded.set(src, false); res(false); };
      im.src = src;
    });
    const pick = (arr, avoid) => {
      const pool = arr.filter(x => x !== avoid);
      return pool[Math.floor(Math.random() * pool.length)] || arr[0];
    };
    let step = 0, current = 0, last = null, timer = null;
    const pickFrom = async () => {
      // try groups in order until one has a loadable photo
      for (let tries = 0; tries < groups.length * 3; tries++) {
        const g = groups[step % groups.length];
        step++;
        const src = pick(g.pics, last);
        if (await load(src)) return { src, label: g.label };
      }
      return null;
    };
    const show = (item, idx) => {
      slides[idx].style.backgroundImage = `url("${item.src}")`;
      slides[idx].classList.add('on');
      slides[1 - idx].classList.remove('on');
      if (tag) tag.textContent = item.label;
      last = item.src;
    };
    const next = async () => {
      const item = await pickFrom();
      if (!item) return;
      const idx = current === 0 ? 1 : 0;
      current = idx;
      show(item, idx);
    };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    next().then(() => {
      if (reduce) return;
      timer = setInterval(() => { if (!document.hidden) next(); }, 6500);
    });
  }

  /* ---------- Init ---------- */
  function init() {
    let saved = null;
    try { saved = localStorage.getItem('nc_lang'); } catch (_) {}
    buildLangMenu();
    buildLightbox();
    bindGalleries();
    bindStoreFilters();
    bindMenu();
    markActive();
    bindCopy();
    bindSubnav();
    initHeroSlides();
    applyLang(saved && I.LANGS.some(l => l.code === saved) ? saved : I.DEFAULT, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
