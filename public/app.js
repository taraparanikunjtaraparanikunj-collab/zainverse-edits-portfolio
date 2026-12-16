/* Zainverse Edits — public site */
const appEl = document.getElementById('app');
const adminRoot = document.getElementById('admin-root');
const modalRoot = document.getElementById('modal-root');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const safeUrl = (u, fb = '') => { const s = String(u ?? '').trim(); return /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(s) ? s : fb; };
const safeMedia = (u) => safeUrl(u, '');
const nl2br = (s) => esc(s).replace(/\r?\n/g, '<br>');
const stripTags = (s) => String(s ?? '').replace(/<[^>]*>/g, '').slice(0, 140);
const brandName = (name, tag = 'em') => { const w = String(name || '').trim().split(/\s+/); if (w.length < 2) return esc(name || ''); return `${esc(w.slice(0, -1).join(' '))} <${tag}>${esc(w[w.length - 1])}</${tag}>`; };
const initials = (name) => { const w = String(name || '').trim().split(/\s+/).filter(Boolean); return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : (w[0]?.[1] || ''))).toUpperCase() || 'ZV'; };
const state = { data: null, sig: '', rendered: false, mode: 'public', filter: 'All', loading: false, pendingRefresh: false, revealIO: null, navIO: null, countdownTimer: null, offerTimer: null, offerKey: '', lastFocus: null, adminMod: null, refreshBound: false, menuBound: false };

const ICONS = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5 21 12 6 20.5Z" fill="currentColor"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="2"/></svg>'
};

/* ------------------------------- media helpers ------------------------------ */
function embedFor(url, autoplay = false) {
  const u = String(url || '').trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1&playsinline=1${autoplay ? '&autoplay=1' : ''}`;
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?title=0&byline=0${autoplay ? '&autoplay=1' : ''}`;
  return '';
}
function isVideoFile(url) { return /\.(mp4|webm|ogv|ogg|mov|m4v)(\?.*)?(#.*)?$/i.test(String(url || '').trim()); }
function isDirectVideo(url) { const u = String(url || '').trim(); return isVideoFile(u) || /^\/(files|media)\//i.test(u); }
function reelInfo(s) {
  const reel = s.reel || {};
  if (reel.source === 'link' && reel.url) {
    const u = safeUrl(reel.url); if (!u) return { type: 'none' };
    const e = embedFor(u, true); if (e) return { type: 'iframe', src: e };
    if (isVideoFile(u) || /^\/(files|media)\//.test(u)) return { type: 'video', src: u };
    return { type: 'iframe', src: u };
  }
  if (reel.fileUrl) return { type: 'video', src: safeMedia(reel.fileUrl) };
  return { type: 'none' };
}
function playerMarkup(info, { poster = '', autoplay = false, title = 'Showreel' } = {}) {
  if (info.type === 'iframe') return `<iframe src="${esc(info.src)}" title="${esc(title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen loading="lazy"></iframe>`;
  if (info.type === 'video') return `<video controls playsinline ${autoplay ? 'autoplay' : ''} preload="auto" ${poster ? `poster="${esc(poster)}"` : ''} src="${esc(info.src)}"></video>`;
  return `<div class="case-fallback"><strong>REEL LOADING SOON</strong><p>The showreel is being finalised. Message me for private links to recent work.</p></div>`;
}
function budgetForPrice(price) {
  const n = Number(String(price || '').replace(/[^\d.]/g, '')); if (!n) return 'Not sure yet';
  if (n < 5000) return 'Under ₹5,000'; if (n <= 15000) return '₹5,000 – ₹15,000'; if (n <= 40000) return '₹15,000 – ₹40,000'; return '₹40,000+';
}

/* ------------------------------- theme effects ------------------------------ */
function applyTheme(s) {
  const root = document.documentElement; root.dataset.font = s.fontStyle || 'poster';
  root.style.setProperty('--accent', s.colors.accent); root.style.setProperty('--highlight', s.colors.highlight); root.style.setProperty('--paper', s.colors.paper); root.style.setProperty('--ink', s.colors.ink);
  const low = !!s.toggles.lowEffects;
  root.classList.toggle('low-effects', low); root.classList.toggle('film-grain', !!s.toggles.filmGrain && !low); root.classList.toggle('tv-smooth', !!s.toggles.pageTransitions && !low && !reduceMotion());
  applyScrollbar(s); applyCursor(s);
}
function applyScrollbar(s) {
  let css = `::-webkit-scrollbar{width:14px;height:14px}::-webkit-scrollbar-track{background:${s.colors.ink}}::-webkit-scrollbar-thumb{background-color:${s.colors.accent};border:3px solid ${s.colors.ink};background-repeat:no-repeat;background-position:center;background-size:16px 16px}`;
  let thumb = '';
  const st = s.scrollbar?.style || 'default';
  if (st === 'track') thumb = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="${s.colors.ink}"/></svg>`)}")`;
  else if (st === 'cutmark') thumb = `repeating-linear-gradient(45deg, ${s.colors.ink} 0 3px, transparent 3px 6px)`;
  else if (st === 'film') thumb = `radial-gradient(${s.colors.ink} 1.3px, transparent 1.6px)`; if (st === 'film') css += '::-webkit-scrollbar-thumb{background-size:4px 6px}';
  else if (st === 'custom' && s.scrollbar?.imageUrl) thumb = `url("${safeMedia(s.scrollbar.imageUrl)}")`; if (st === 'custom') css += '::-webkit-scrollbar-thumb{background-size:cover}';
  if (thumb) css += `::-webkit-scrollbar-thumb{background-image:${thumb}}`;
  let el = document.getElementById('dynamic-css'); if (!el) { el = document.createElement('style'); el.id = 'dynamic-css'; document.head.appendChild(el); } el.textContent = css;
}
function applyCursor(s) {
  const root = document.documentElement; const st = s.cursor?.style || 'default'; let val = 'auto';
  const svgCursor = (svg, hx = 4, hy = 4) => `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hx} ${hy}, auto`;
  if (st === 'crosshair') val = 'crosshair';
  else if (st === 'cut') val = svgCursor(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 2l22 12-9 2-4 10z" fill="${s.colors.accent}" stroke="${s.colors.ink}" stroke-width="2.5" stroke-linejoin="round"/></svg>`, 3, 2);
  else if (st === 'play') val = svgCursor(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="${s.colors.accent}" stroke="${s.colors.ink}" stroke-width="2.5"/><path d="M12 9l12 7-12 7z" fill="${s.colors.ink}"/></svg>`, 16, 16);
  else if (st === 'logo') { const img = s.cursor?.imageUrl || s.logoImage; if (img) val = `url("${safeMedia(img)}") 4 4, auto`; else val = svgCursor(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" fill="${s.colors.ink}" stroke="${s.colors.accent}" stroke-width="2.5"/><text x="16" y="22" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="13" fill="${s.colors.highlight}" text-anchor="middle">${esc((s.logoMark || 'ZV').slice(0, 3))}</text></svg>`, 4, 4); }
  else if (st === 'custom' && s.cursor?.imageUrl) val = `url("${safeMedia(s.cursor.imageUrl)}") 4 4, auto`;
  root.style.setProperty('--cursor', val); root.classList.toggle('custom-cursor', val !== 'auto');
}

/* ------------------------------- section HTML ------------------------------- */
function contactHref(s) { return s.contactEmail ? `mailto:${s.contactEmail}` : '#contact'; }
function waHref(s) { const d = String(s.whatsappNumber || '').replace(/\D/g, ''); return d ? `https://wa.me/${d}?text=${encodeURIComponent(s.whatsappMessage || 'Hi, I would like to discuss a video edit.')}` : ''; }

function offerBarHtml(d) {
  const s = d.settings, o = d.offer; if (!s.toggles.offerBar || !o) return '';
  return `<div class="offer-bar" data-offer-bar data-ends="${esc(o.endsAt || '')}">
    <div class="wrap offer-bar-inner">
      <span class="offer-bar-badge">${esc(o.discount || 'LIMITED OFFER')}</span>
      <span class="offer-bar-text">${esc(o.title)} — ${esc(stripTags(o.text))}</span>
      <span class="offer-bar-timer" data-offer-countdown data-ends="${esc(o.endsAt || '')}">ENDS SOON</span>
      <a class="offer-bar-link" href="#contact" data-scroll data-prefill-offer>${esc(s.buttons.claimOffer)} ↗</a>
    </div>
  </div>`;
}
function topbarHtml(d) {
  const s = d.settings; const links = [['#work', 'Work'], ['#services', 'Services'], ['#pricing', 'Pricing'], ['#process', 'Process'], ['#reviews', 'Reviews'], ['#faq', 'FAQ']];
  const mark = s.logoImage ? `<img src="${esc(safeMedia(s.logoImage))}" alt="" loading="lazy">` : esc(s.logoMark || 'ZV');
  const nav = links.map(([h, l]) => `<a href="${h}" data-nav="${h.slice(1)}" data-scroll>${l}</a>`).join('');
  const mnav = links.concat([['#contact', 'Contact']]).map(([h, l], i) => `<a href="${h}" data-scroll><span>0${i + 1}</span>${l}</a>`).join('');
  return `<header class="topbar" id="site-top">
    <div class="wrap topbar-inner">
      <a class="brand" href="#top" data-scroll aria-label="${esc(s.siteName)} — back to top"><span class="brand-mark">${mark}</span><span class="brand-name">${brandName(s.siteName)}</span></a>
      <nav class="nav-desktop" aria-label="Main menu">${nav}</nav>
      <div class="topbar-actions"><a class="btn btn-primary btn-sm" href="#contact" data-scroll>${esc(s.buttons.hireMe)}</a><button class="menu-toggle" type="button" data-menu-open aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span><span></span></button></div>
    </div>
  </header>
  <div class="mobile-menu" id="mobile-menu" hidden>
    <div class="mobile-menu-top"><a class="brand" href="#top" data-scroll><span class="brand-mark">${mark}</span><span class="brand-name">${brandName(s.siteName)}</span></a><button class="mobile-menu-close" type="button" data-menu-close aria-label="Close menu">✕</button></div>
    <nav class="mobile-nav" aria-label="Mobile menu">${mnav}</nav>
    <div class="mobile-menu-cta"><a class="btn btn-primary btn-lg btn-block" href="#contact" data-scroll>${esc(s.buttons.hireMe)}</a><a class="btn btn-lime btn-lg btn-block" href="#contact" data-book-slot>${esc(s.buttons.bookSlot)}</a></div>
    <p class="mobile-menu-note mono">${esc(s.replyPromise)}</p>
  </div>`;
}
function heroHtml(d) {
  const s = d.settings, b = s.buttons; const words = s.siteName.trim().split(/\s+/); const lines = words.length > 1 ? `${esc(words[0])}</span><span class="line line-accent">${esc(words.slice(1).join(' '))}` : esc(words.join(' '));
  const long = s.siteName.length > 17 ? ' long' : ''; const poster = safeMedia(s.reel.poster) || '/assets/hero-reel.png'; const dur = s.reel.duration || '00:00:32';
  const bars = [[42, 14, 28, 16], [22, 8, 36, 34], [30, 18, 24, 28]];
  return `<section class="hero" id="top">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <span class="status-badge"><i class="status-dot"></i>${esc(s.availability)}</span>
        <span class="kicker hero-kicker">${esc(s.heroKicker)}</span>
        <h1 class="hero-title${long}"><span class="line">${lines}</span></h1>
        <p class="hero-pitch">${esc(s.pitch)}</p>
        <p class="hero-sub">${esc(s.heroSub)}</p>
        <div class="hero-actions"><a class="btn btn-primary btn-lg" href="#contact" data-scroll>${esc(b.hireMe)} <span aria-hidden="true">↗</span></a><button class="btn btn-lg" type="button" data-open-reel><span aria-hidden="true">▶</span> ${esc(b.watchShowreel)}</button></div>
        <div class="hero-points"><span>Hook-first edits</span><span>2 revision rounds</span><span>Reply in 2 hours</span></div>
        <a class="scroll-cue" href="#work" data-scroll><i>↓</i> ${esc(b.viewWork)}</a>
      </div>
      <div class="hero-visual">
        <div class="hero-sticker">SHOWREEL ${esc((s.reel.title || '2026').replace(/[^\d]/g, '').slice(0, 4) || '2026')}<small>${esc(s.reel.duration || '00:00:32')} / SOUND ON</small></div>
        <div class="viewer">
          <button class="viewer-screen" type="button" data-open-reel aria-label="${esc(b.watchShowreel)} — ${esc(s.reel.title)}">
            <img src="${esc(poster)}" alt="${esc(s.siteName)} showreel cover — press play to watch" width="1600" height="900" fetchpriority="high" decoding="async">
            <span class="sr-only">${esc(dur)} — play showreel</span>
          </button>
          <div class="viewer-footer"><span><b>●</b> PLAY REEL / SOUND ON</span><span>V1 · CUT / SOUND / MOTION</span></div>
        </div>
        <div class="hero-stats"><div class="stat"><span class="stat-num">${esc(s.stats.videos)}</span><span class="stat-label">Videos edited</span></div><div class="stat"><span class="stat-num">${esc(s.stats.views)}</span><span class="stat-label">Views generated</span></div><div class="stat"><span class="stat-num">${esc(s.stats.clients)}</span><span class="stat-label">Clients served</span></div></div>
      </div>
    </div>
  </section>`;
}
function tickerHtml() {
  const items = ['SHORT-FORM THAT SELLS', 'YOUTUBE', 'REELS', 'SHORTS', 'PAID ADS', 'HOOKS THAT HOLD', 'CLEAN SOUND', 'FAST TURNAROUND'];
  const group = `<div class="ticker-group">${items.map((i) => `<span class="ticker-item">${i}</span>`).join('')}</div>`;
  return `<div class="ticker" aria-hidden="true"><div class="ticker-track">${group}${group}</div></div>`;
}
function timecodeFor(i) { return `00:00:${pad(18 + i * 7)}`; }
function cardHtml(p, i, total, low) {
  const direct = isDirectVideo(p.videoUrl); const src = direct ? safeMedia(p.videoUrl) : ''; const thumb = safeMedia(p.thumbUrl);
  const media = thumb ? `<img src="${esc(thumb)}" alt="${esc(p.title)} — ${esc(p.category)} project thumbnail" loading="lazy" decoding="async" width="1600" height="900">` : '';
  const preview = direct && src && !low ? `<video class="card-preview" muted loop playsinline preload="none" poster="${esc(thumb)}" data-preview-src="${esc(src)}" tabindex="-1" aria-hidden="true"></video>` : '';
  const price = p.price ? `<span class="card-price">${esc(p.price)}</span>` : '';
  return `<button class="project-card${p.featured ? ' featured' : ''}" type="button" data-project="${p.id}" aria-label="Open case study: ${esc(p.title)}" data-reveal style="--d:${Math.min(i, 4) * 70}ms">
    <span class="card-media">${media}${preview}<span class="card-badges"><span><span class="card-cat">${esc(p.category)}</span>${price}</span><span class="card-time">${timecodeFor(i)}</span></span>${preview ? '<span class="card-cue"><i></i>Hover to preview</span>' : ''}</span>
    <span class="card-body"><span class="card-index">CASE ${pad(i + 1)} / ${esc(p.category)}</span><span class="card-title">${esc(p.title)}</span>${p.featured && p.description ? `<span class="card-desc">${esc(p.description)}</span>` : ''}${p.result ? `<span class="card-result">${esc(p.result)}</span>` : ''}<span class="card-foot"><span>${p.featured ? 'FEATURED CASE' : `CASE ${pad(i + 1)} OF ${pad(total)}`}</span><span class="open">Open case study</span></span></span>
  </button>`;
}
function workHtml(d) {
  const s = d.settings, t = s.sectionText, b = s.buttons, low = !!s.toggles.lowEffects; const cats = ['All', ...new Set(d.projects.map((p) => p.category).filter(Boolean))];
  const filters = cats.map((c) => { const n = c === 'All' ? d.projects.length : d.projects.filter((p) => p.category === c).length; return `<button class="filter-btn${c === 'All' ? ' active' : ''}" type="button" data-filter="${esc(c)}">${esc(c)} <span>(${pad(n)})</span></button>`; }).join('');
  const cards = d.projects.length ? d.projects.map((p, i) => cardHtml(p, i, d.projects.length, low)).join('') : '<div class="empty-state">No projects published yet. Check back soon.</div>';
  return `<section class="section work" id="work"><div class="wrap">
    <div class="sec-head"><div class="sec-head-main"><span class="kicker">${esc(t.workKicker)}</span><h2 class="sec-title">${esc(t.workTitle)}</h2><p class="sec-sub">${esc(t.workSub)}</p></div><div class="sec-side">SELECTED CUTS<br>${pad(d.projects.length)} CASES / OPEN ANY CARD</div></div>
    <div class="filters" role="group" aria-label="Filter projects">${filters}<span class="filter-count" id="filter-count">${pad(d.projects.length)} PROJECTS</span></div>
    <div class="work-grid" id="work-grid">${cards}</div>
  </div></section>`;
}
function reelHtml(d) {
  const s = d.settings, t = s.sectionText, b = s.buttons, reel = s.reel || {}; const poster = safeMedia(reel.poster) || '/assets/hero-reel.png'; const paras = String(s.aboutText || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${nl2br(p)}</p>`).join('');
  return `<section class="section showreel" id="showreel"><div class="wrap showreel-grid">
    <div><span class="kicker">${esc(t.showreelKicker)}</span><h2 class="sec-title">${esc(t.showreelTitle)}</h2><p class="sec-sub">${esc(t.showreelSub)}</p>
      <div class="about-block"><h3 class="about-title">${esc(s.aboutTitle)}</h3><div class="about-text">${paras}</div></div>
    </div>
    <div class="reel-wrap"><div class="reel-frame"><div class="reel-stage" id="reel-stage"><img src="${esc(poster)}" alt="${esc(reel.title || 'Showreel')} cover" loading="lazy" decoding="async"><button class="reel-overlay" type="button" data-play-reel-inline aria-label="${esc(b.watchShowreel)} — ${esc(reel.title || 'Showreel')}"><span class="sr-only">Play showreel</span></button></div>
      <div class="reel-bar"><div class="reel-bar-text"><div class="reel-bar-title">${esc(reel.title || 'SHOWREEL')}</div><div class="reel-bar-sub">${esc(reel.subtitle || t.showreelSub)}</div></div><span class="reel-bar-tc">${esc(reel.duration || '00:00:32')}</span></div></div>
      <div class="reel-note"><span>NO FLUFF. NO FILLER.</span><span>PLAY IT LOUD ↗</span></div>
    </div>
  </div></section>`;
}
function servicesHtml(d) {
  const s = d.settings, t = s.sectionText; const cards = d.services.map((v, i) => `<article class="service-card" data-reveal style="--d:${i * 70}ms"><div class="service-top"><span class="service-icon">${esc(v.icon || pad(i + 1))}</span>${v.price ? `<span class="service-price"><small>Starting at</small>${esc(v.price)}</span>` : ''}</div><h3 class="service-title">${esc(v.title)}</h3><p class="service-desc">${esc(v.description)}</p>${v.features?.length ? `<ul class="service-features">${v.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}<div class="service-foot"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><a class="link-arrow" href="#contact" data-scroll data-prefill-service="${esc(v.title)}">Start a project ↗</a></div></article>`).join('');
  return `<section class="section services" id="services"><div class="wrap"><div class="sec-head"><div class="sec-head-main"><span class="kicker">${esc(t.servicesKicker)}</span><h2 class="sec-title">${esc(t.servicesTitle)}</h2><p class="sec-sub">${esc(t.servicesSub)}</p></div><div class="sec-side">${pad(d.services.length)} WAYS TO WORK TOGETHER<br>STARTING PRICES IN INR</div></div><div class="services-grid">${cards || '<div class="empty-state">Services are being updated. Message me for a custom quote.</div>'}</div></div></section>`;
}
function pricingHtml(d) {
  const s = d.settings, t = s.sectionText, b = s.buttons; const cards = d.pricing.map((p, i) => `<article class="price-card${p.featured ? ' featured' : ''}" data-reveal style="--d:${i * 80}ms">${p.badge ? `<span class="price-badge">${esc(p.badge)}</span>` : ''}<h3 class="price-name">${esc(p.name)}</h3><div class="price-amount"><b>${esc(p.price)}</b>${p.period ? `<span>${esc(p.period)}</span>` : ''}</div><p class="price-desc">${esc(p.description)}</p>${p.features?.length ? `<ul class="price-features">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}<div class="price-delivery">${esc(p.delivery || 'Fast delivery')}</div><button class="btn ${p.featured ? 'btn-primary' : 'btn-lime'}" type="button" data-book data-package="${esc(p.name)}" data-price="${esc(p.price)}" data-period="${esc(p.period || '')}" data-budget="${esc(budgetForPrice(p.price))}">${esc(b.bookThis)} <span aria-hidden="true">↗</span></button></article>`).join('');
  return `<section class="section pricing" id="pricing"><div class="wrap"><div class="sec-head"><div class="sec-head-main"><span class="kicker">${esc(t.pricingKicker)}</span><h2 class="sec-title">${esc(t.pricingTitle)}</h2><p class="sec-sub">${esc(t.pricingSub)}</p></div><div class="sec-side">NO HIDDEN FEES<br>50% BOOKS YOUR SLOT</div></div><div class="pricing-grid">${cards || '<div class="empty-state">Packages are being updated. Send a brief for a custom quote.</div>'}</div></div></section>`;
}
function slotsHtml(s) {
  if (!s.toggles.limitedSlots) return '';
  return `<section class="slots" id="slots"><div class="wrap slots-inner"><div class="slots-copy"><span class="slots-kicker"><i></i>LIMITED AVAILABILITY</span><h2 class="slots-title">${esc(s.limitedSlotsText)}</h2><p class="slots-sub">${esc(s.limitedSlotsSub)}</p></div><a class="btn btn-ink btn-lg" href="#contact" data-book-slot>${esc(s.buttons.bookSlot)} <span aria-hidden="true">↗</span></a></div></section>`;
}
function processHtml(d) {
  const s = d.settings, t = s.sectionText; const cards = d.process.map((p, i) => `<article class="step" data-reveal style="--d:${i * 70}ms"><div class="step-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="step-top"><span class="step-num">${pad(i + 1)}</span><span class="step-tc">STEP ${pad(i + 1)} / ${pad(d.process.length)}</span></div><h3 class="step-title">${esc(p.title)}</h3><p class="step-desc">${esc(p.description)}</p></article>`).join('');
  return `<section class="section process" id="process"><div class="wrap"><div class="sec-head"><div class="sec-head-main"><span class="kicker">${esc(t.processKicker)}</span><h2 class="sec-title">${esc(t.processTitle)}</h2><p class="sec-sub">${esc(t.processSub)}</p></div><div class="sec-side">TALK / EDIT / REFINE / DELIVER<br>AVG. FIRST CUT IN 48H</div></div><div class="process-grid">${cards || '<div class="empty-state">Process steps are being updated.</div>'}</div></div></section>`;
}
function reviewsHtml(d) {
  if (!d.reviews.length) return ''; const s = d.settings, t = s.sectionText; const cards = d.reviews.map((r, i) => `<article class="review-card" data-reveal style="--d:${Math.min(i, 3) * 70}ms"><div class="review-top"><span class="review-stars" aria-label="${r.rating} out of 5 stars">${'★'.repeat(Math.max(0, Math.min(5, r.rating)))}${'☆'.repeat(Math.max(0, 5 - r.rating))}</span><span class="review-mark" aria-hidden="true">”</span></div><blockquote class="review-quote">“${esc(r.quote)}”</blockquote><div class="review-person"><span class="review-avatar" aria-hidden="true">${esc(initials(r.name))}</span><div class="review-meta"><div class="review-name">${esc(r.name)}</div><div class="review-role">${esc(r.role)}${r.company ? ` · <b>${esc(r.company)}</b>` : ''}</div></div></div></article>`).join('');
  return `<section class="section reviews" id="reviews"><div class="wrap"><div class="sec-head"><div class="sec-head-main"><span class="kicker">${esc(t.reviewsKicker)}</span><h2 class="sec-title">${esc(t.reviewsTitle)}</h2><p class="sec-sub">${esc(t.reviewsSub)}</p></div><div class="sec-side">${pad(d.reviews.length)} VERIFIED CLIENT NOTES<br>5.0 AVERAGE RATING</div></div><div class="reviews-grid">${cards}</div></div></section>`;
}
function faqHtml(d) {
  const s = d.settings, t = s.sectionText; const items = d.faqs.map((f, i) => `<div class="faq-item${i === 0 ? ' open' : ''}"><button class="faq-q" type="button" aria-expanded="${i === 0 ? 'true' : 'false'}" aria-controls="faq-a-${f.id}"><span>${esc(f.question)}</span><span class="faq-icon" aria-hidden="true">+</span></button><div class="faq-a" id="faq-a-${f.id}"><div class="faq-a-inner"><p>${nl2br(f.answer)}</p></div></div></div>`).join('');
  return `<section class="section faq" id="faq"><div class="wrap faq-grid"><div class="faq-intro"><span class="kicker">${esc(t.faqKicker)}</span><h2 class="sec-title">${esc(t.faqTitle)}</h2><p class="sec-sub">${esc(t.faqSub)}</p><div class="faq-nudge"><strong>Still unsure?</strong><p>Send me the idea, the footage status and your deadline. I’ll tell you exactly what I’d do — no pressure, no jargon.</p><a class="btn btn-ink btn-sm" href="#contact" data-scroll>${esc(s.buttons.hireMe)} <span aria-hidden="true">↗</span></a></div></div><div class="faq-list">${items || '<div class="faq-empty">No questions published yet.</div>'}</div></div></section>`;
}
function contactHtml(d) {
  const s = d.settings, t = s.sectionText, b = s.buttons; const wa = waHref(s); const email = s.contactEmail || '';
  const methods = `${email ? `<a class="contact-method" href="mailto:${esc(email)}"><span class="cm-icon">${ICONS.mail}</span><span class="cm-text"><span class="cm-label">Email me directly</span><span class="cm-value">${esc(email)}</span></span><span class="cm-arrow">↗</span></a>` : ''}${wa ? `<a class="contact-method" href="${esc(wa)}" target="_blank" rel="noopener"><span class="cm-icon">${ICONS.chat}</span><span class="cm-text"><span class="cm-label">WhatsApp · fastest reply</span><span class="cm-value">+${esc(s.whatsappNumber)}</span></span><span class="cm-arrow">↗</span></a>` : ''}`;
  const socials = [['youtube', 'YouTube'], ['instagram', 'Instagram'], ['x', 'X / Twitter'], ['linkedin', 'LinkedIn']].filter(([k]) => safeUrl(s.socials[k])).map(([k, l]) => `<a class="social-btn" href="${esc(safeUrl(s.socials[k]))}" target="_blank" rel="noopener">${l} ↗</a>`).join('');
  const options = ['Under ₹5,000', '₹5,000 – ₹15,000', '₹15,000 – ₹40,000', '₹40,000+', 'Not sure yet'];
  return `<section class="section contact" id="contact"><div class="wrap contact-grid">
    <div class="contact-copy"><span class="kicker">${esc(t.contactKicker)}</span><h2 class="sec-title">${esc(t.contactTitle)}</h2><p class="sec-sub">${esc(t.contactSub)}</p>
      <div class="contact-methods">${methods}</div>
      <div class="contact-promise"><i class="dot"></i><p>${esc(s.replyPromise)}</p></div>
      ${socials ? `<div class="contact-socials">${socials}</div>` : ''}
    </div>
    <div class="contact-card">
      <div id="contact-form-wrap">
        <div class="form-head"><h3>Send a project brief</h3><span>≈ 45 SECONDS</span></div>
        <form id="contact-form" novalidate>
          <div class="form-row"><div class="field"><label for="cf-name">Your name</label><input id="cf-name" name="name" type="text" autocomplete="name" placeholder="e.g. Aarav Mehta" required minlength="2" maxlength="100"></div><div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" placeholder="you@channel.com" required maxlength="160"></div></div>
          <div class="field"><label for="cf-need">What do you need? <small>Format, volume, deadline — anything helps.</small></label><textarea id="cf-need" name="need" placeholder="e.g. 8 Reels a month for a fitness channel. Raw footage is ready. First video needed by Friday." required minlength="5" maxlength="2500"></textarea></div>
          <div class="field"><label for="cf-budget">Budget</label><select id="cf-budget" name="budget" required><option value="">Choose a budget range</option>${options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></div>
          <div class="hp-field" aria-hidden="true"><label for="cf-website">Leave this empty</label><input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
          <div class="form-error" id="contact-error" role="alert" hidden></div>
          <button class="btn btn-primary btn-lg btn-block" type="submit" data-label="${esc(b.sendBrief)}">${esc(b.sendBrief)} <span aria-hidden="true">↗</span></button>
          <p class="form-note">Private and safe. No spam, no sales calls. Your brief goes straight to my inbox and I reply within 2 hours.</p>
        </form>
      </div>
      <div class="form-success" id="contact-success" hidden tabindex="-1"><div class="form-success-mark">✓</div><h3>BRIEF RECEIVED.</h3><p id="contact-success-text">Thanks. Your message is in my inbox and I’ll reply within 2 hours.</p><div class="form-success-actions"><button class="btn btn-ink" type="button" data-contact-reset>Send another brief</button>${email ? `<a class="btn btn-primary" href="mailto:${esc(email)}">Email me directly ↗</a>` : ''}</div></div>
    </div>
  </div></section>`;
}
function footerHtml(d) {
  const s = d.settings, b = s.buttons; const socials = [['youtube', 'YouTube'], ['instagram', 'Instagram'], ['x', 'X'], ['linkedin', 'LinkedIn']].filter(([k]) => safeUrl(s.socials[k])).map(([k, l]) => `<a href="${esc(safeUrl(s.socials[k]))}" target="_blank" rel="noopener">${l} ↗</a>`).join('');
  const quick = [['#work', 'Work'], ['#showreel', 'Showreel'], ['#services', 'Services'], ['#pricing', 'Pricing']]; const more = [['#process', 'Process'], ['#reviews', 'Reviews'], ['#faq', 'FAQ'], ['#contact', 'Contact']];
  return `<footer class="footer"><div class="wrap footer-top">
    <div class="footer-word" aria-label="${esc(s.siteName)}">${brandName(s.siteName)}</div>
    <div class="footer-grid">
      <div class="footer-brand"><a class="brand" href="#top" data-scroll style="color:var(--paper)"><span class="brand-mark">${s.logoImage ? `<img src="${esc(safeMedia(s.logoImage))}" alt="">` : esc(s.logoMark || 'ZV')}</span><span class="brand-name">${brandName(s.siteName)}</span></a><p>${esc(s.footerText)}</p><div class="footer-socials">${socials}</div></div>
      <div class="footer-col"><h4>Explore</h4><ul>${quick.map(([h, l]) => `<li><a href="${h}" data-scroll>${l}</a></li>`).join('')}</ul></div>
      <div class="footer-col"><h4>More</h4><ul>${more.map(([h, l]) => `<li><a href="${h}" data-scroll>${l}</a></li>`).join('')}</ul></div>
      <div class="footer-news"><h4 class="mono" style="font-size:10px;letter-spacing:.09em;color:var(--highlight);margin-bottom:14px">THE EDIT LIST</h4><p>One short email a month: new work, editing notes and open slots. No noise.</p><form class="news-form" id="subscribe-form" novalidate><label class="sr-only" for="news-email">Email address</label><input id="news-email" name="email" type="email" placeholder="you@channel.com" required maxlength="180"><button class="btn btn-lime" type="submit">${esc(b.subscribe)}</button></form><div class="news-msg" id="news-msg" aria-live="polite"></div></div>
    </div>
  </div><div class="wrap footer-bottom"><span>${esc(s.footerNote)}</span><span class="footer-bottom-links"><a href="mailto:${esc(s.contactEmail)}">Email</a><a href="#top" data-scroll>Back to top ↑</a><a href="#admin">Admin</a></span></div></footer>`;
}

/* --------------------------------- render ---------------------------------- */
function renderApp() {
  const d = state.data, s = d.settings;
  document.title = s.seo?.title || `${s.siteName} — Video Editor`;
  const meta = document.querySelector('meta[name="description"]'); if (meta) meta.setAttribute('content', s.seo?.description || s.pitch);
  appEl.innerHTML = `${offerBarHtml(d)}${topbarHtml(d)}<main>${heroHtml(d)}${tickerHtml()}${workHtml(d)}${reelHtml(d)}${servicesHtml(d)}${pricingHtml(d)}${slotsHtml(s)}${processHtml(d)}${reviewsHtml(d)}${faqHtml(d)}${contactHtml(d)}</main>${footerHtml(d)}<button class="to-top" type="button" data-to-top aria-label="Back to top">↑</button>`;
  afterRender();
}
function afterRender() {
  const low = state.data.settings.toggles.lowEffects;
  observeReveals(appEl);
  initCardPreviews($('#work-grid'));
  initNavObserver();
  initToTop();
  startCountdowns();
  scheduleOfferPopup();
  if (state.pendingRefresh) setTimeout(maybeRefreshPending, 100);
  if (location.hash && !location.hash.startsWith('#admin')) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ behavior: 'auto', block: 'start' }), 80); }
}
function renderGrid() {
  const d = state.data, s = d.settings, low = !!s.toggles.lowEffects; const list = state.filter === 'All' ? d.projects : d.projects.filter((p) => p.category === state.filter);
  const grid = $('#work-grid'); if (!grid) return; grid.innerHTML = list.length ? list.map((p, i) => cardHtml(p, i, d.projects.length, low)).join('') : '<div class="empty-state">No projects in this category yet. Try another filter or message me for private samples.</div>';
  $$('.filter-btn').forEach((b) => b.classList.toggle('active', b.dataset.filter === state.filter));
  const fc = $('#filter-count'); if (fc) fc.textContent = `${pad(list.length)} PROJECT${list.length === 1 ? '' : 'S'}`;
  observeReveals(grid); initCardPreviews(grid);
  setTimeout(() => $$('[data-reveal]', grid).forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('in-view'); }), 30);
}
function observeReveals(root) {
  const els = $$('[data-reveal]:not(.in-view)', root); if (!els.length) return;
  if (state.data.settings.toggles.lowEffects || reduceMotion() || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in-view')); return; }
  if (!state.revealIO) state.revealIO = new IntersectionObserver((entries) => { entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in-view'); state.revealIO.unobserve(en.target); } }); }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
  els.forEach((el) => state.revealIO.observe(el));
}
function initCardPreviews(root) {
  if (!root || state.data.settings.toggles.lowEffects || reduceMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('.project-card', root).forEach((card) => {
    const vid = $('.card-preview', card); if (!vid) return; let timer = null;
    const start = () => { clearTimeout(timer); timer = setTimeout(() => { if (!vid.src) vid.src = vid.dataset.previewSrc; vid.muted = true; const p = vid.play(); if (p && p.catch) p.catch(() => {}); card.classList.add('is-previewing'); }, 220); };
    const stop = () => { clearTimeout(timer); card.classList.remove('is-previewing'); try { vid.pause(); } catch {} };
    card.addEventListener('pointerenter', start); card.addEventListener('pointerleave', stop); card.addEventListener('focus', stop); card.addEventListener('click', stop);
  });
}
function initNavObserver() {
  if (state.navIO) state.navIO.disconnect(); const links = $$('.nav-desktop a[data-nav]'); if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map(links.map((a) => [a.dataset.nav, a]));
  state.navIO = new IntersectionObserver((entries) => { entries.forEach((en) => { if (en.isIntersecting) { links.forEach((a) => a.classList.toggle('active', a.dataset.nav === en.target.id)); } }); }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });
  ['work', 'showreel', 'services', 'pricing', 'process', 'reviews', 'faq', 'contact'].forEach((id) => { const el = document.getElementById(id); if (el) state.navIO.observe(el); });
}
function initToTop() { const btn = $('[data-to-top]'); if (!btn) return; const onScroll = () => btn.classList.toggle('show', window.scrollY > 700); window.removeEventListener('scroll', state._toTop); state._toTop = onScroll; window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

/* ------------------------------ intro animation ----------------------------- */
function maybePlayIntro() {
  const s = state.data.settings; if (!s.toggles.introAnimation || s.toggles.lowEffects || reduceMotion() || sessionStorage.getItem('zv_intro_seen')) return;
  const intro = document.getElementById('intro'); if (!intro) return; const word = $('#intro-word', intro); if (word) word.textContent = s.logoMark || 'ZV'; const top = $('.intro-top .mono', intro); if (top) top.textContent = `${s.siteName} / TIMELINE 01`;
  const root = document.documentElement; root.classList.add('intro-on'); intro.classList.remove('done'); sessionStorage.setItem('zv_intro_seen', '1');
  setTimeout(() => { intro.classList.add('done'); root.classList.remove('intro-on'); }, 1180);
}

/* --------------------------------- filters -------------------------------- */
function setFilter(f) { if (!state.data) return; const cats = ['All', ...new Set(state.data.projects.map((p) => p.category))]; state.filter = cats.includes(f) ? f : 'All'; renderGrid(); }

/* --------------------------- contact + newsletter -------------------------- */
function resetContactUi() { const wrap = $('#contact-form-wrap'), succ = $('#contact-success'); if (wrap) wrap.hidden = false; if (succ) succ.hidden = true; const err = $('#contact-error'); if (err) err.hidden = true; }
function prefillContact({ need = '', budget = '', service = '', offer = '' } = {}) {
  resetContactUi(); const form = $('#contact-form'); if (!form) return; const s = state.data.settings;
  if (offer) { form.elements.need.value = `Offer: ${offer}`; form.elements.budget.value = 'Not sure yet'; }
  else if (service) { form.elements.need.value = `I'd like to book: ${service}. Here is what I need:`; if (form.elements.budget.value === '') form.elements.budget.value = 'Not sure yet'; }
  else if (need) { form.elements.need.value = need; if (budget) form.elements.budget.value = budget; }
}
function scrollToEl(el, focusField = false) {
  if (!el) return; const low = state.data.settings.toggles.lowEffects || reduceMotion(); el.scrollIntoView({ behavior: low ? 'auto' : 'smooth', block: 'start' });
  if (focusField) setTimeout(() => { const n = $('#cf-name'); if (n) n.focus({ preventScroll: true }); }, low ? 60 : 650);
}
async function submitContact(form) {
  if (form.dataset.busy) return; const btn = $('button[type="submit"]', form), errEl = $('#contact-error', form); const fd = new FormData(form); const payload = { name: String(fd.get('name') || '').trim(), email: String(fd.get('email') || '').trim(), need: String(fd.get('need') || '').trim(), budget: String(fd.get('budget') || '').trim(), website: String(fd.get('website') || '') };
  const showErr = (m) => { if (errEl) { errEl.textContent = m; errEl.hidden = false; } };
  if (errEl) errEl.hidden = true;
  if (payload.name.length < 2) return showErr('Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) return showErr('Please enter a valid email address.');
  if (payload.need.length < 5) return showErr('Tell me a little about what you need (at least 5 characters).');
  if (!payload.budget) return showErr('Please choose a budget range.');
  form.dataset.busy = '1'; if (btn) { btn.disabled = true; btn.textContent = 'Sending brief...'; }
  try {
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || 'Could not send your brief. Please try again or email me directly.');
    const wrap = $('#contact-form-wrap'), succ = $('#contact-success'); form.reset(); if (wrap) wrap.hidden = true; if (succ) { $('#contact-success-text').textContent = `Thanks, ${payload.name.split(' ')[0]}. Your brief is in my inbox. I’ll reply to ${payload.email} within 2 hours.`; succ.hidden = false; succ.focus({ preventScroll: true }); succ.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }); }
  } catch (e) { showErr(e.message || 'Could not send your brief. Please try again.'); }
  finally { delete form.dataset.busy; if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Send project brief'; } }
}
async function submitNewsletter(form) {
  const input = $('input[type="email"]', form), btn = $('button[type="submit"]', form), msg = $('#news-msg'); const email = String(input?.value || '').trim(); const setMsg = (t, bad) => { if (msg) { msg.textContent = t; msg.classList.toggle('error', !!bad); } };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setMsg('Enter a valid email address to join.', true);
  const orig = btn.textContent; btn.disabled = true; btn.textContent = 'Joining...'; setMsg('', false);
  try { const res = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || 'Could not join right now.'); setMsg(data.added ? 'You’re on the list. One good email a month.' : 'You’re already on the list. See you in the next one.', false); form.reset(); }
  catch (e) { setMsg(e.message || 'Could not join right now.', true); }
  finally { btn.disabled = false; btn.textContent = orig; }
}

/* ---------------------------------- modals --------------------------------- */
function openModal(html, { focusSel = '[data-close-modal]' } = {}) {
  state.lastFocus = document.activeElement; modalRoot.innerHTML = `<div class="modal-backdrop" data-backdrop>${html}</div>`; document.documentElement.classList.add('modal-open');
  const f = $(focusSel, modalRoot); if (f) setTimeout(() => f.focus({ preventScroll: true }), 40); $$('.card-preview').forEach((v) => { try { v.pause(); } catch {} }); $$('.project-card.is-previewing').forEach((c) => c.classList.remove('is-previewing'));
}
function closeModal() {
  if (!modalRoot.firstChild) return; modalRoot.querySelectorAll('video, audio').forEach((v) => { try { v.pause(); } catch {} }); modalRoot.innerHTML = ''; document.documentElement.classList.remove('modal-open'); if (state.lastFocus && state.lastFocus.isConnected) { try { state.lastFocus.focus({ preventScroll: true }); } catch {} }
  setTimeout(maybeRefreshPending, 120);
}
function projectMediaHtml(p) {
  const url = safeUrl(p.videoUrl); const poster = safeMedia(p.thumbUrl);
  if (url) { const embed = embedFor(url); if (embed) return `<iframe src="${esc(embed)}" title="${esc(p.title)} — case study video" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen loading="lazy"></iframe>`; if (isDirectVideo(url)) return `<video controls playsinline preload="metadata" ${poster ? `poster="${esc(poster)}"` : ''} src="${esc(url)}"></video>`; }
  if (poster) return `<div class="case-fallback" style="padding:0"><img src="${esc(poster)}" alt="${esc(p.title)}" style="width:100%;aspect-ratio:16/9;object-fit:cover"></div>`;
  return `<div class="case-fallback"><strong>VIDEO ON REQUEST</strong><p>Message me for a private link to this project.</p></div>`;
}
function openProject(id) {
  const p = state.data.projects.find((x) => x.id === Number(id)); if (!p) return; const s = state.data.settings, b = s.buttons; const watch = safeUrl(p.watchUrl) || safeUrl(p.videoUrl); const dl = safeMedia(p.downloadUrl); const dlHref = dl.startsWith('/files/') ? `${dl}${dl.includes('?') ? '&' : '?'}download=1` : dl;
  const html = `<div class="modal case-modal" role="dialog" aria-modal="true" aria-label="${esc(p.title)} case study"><button class="modal-close" type="button" data-close-modal aria-label="Close case study">✕</button>
    <div class="case-media">${projectMediaHtml(p)}</div>
    <div class="case-body"><div class="case-kicker"><span class="case-chip accent">${esc(p.category)}</span><span class="case-chip">CASE STUDY</span>${p.featured ? '<span class="case-chip highlight">FEATURED</span>' : ''}${p.price ? `<span class="case-chip highlight">FROM ${esc(p.price)}</span>` : ''}</div>
      <h2 class="case-title">${esc(p.title)}</h2><p class="case-desc">${nl2br(p.description || 'A recent edit. Message me for the full breakdown.')}</p>
      ${p.tools?.length ? `<div class="case-block"><span class="case-label">Tools used</span><div class="case-tools">${p.tools.map((t) => `<span class="tool-chip">${esc(t)}</span>`).join('')}</div></div>` : ''}
      ${p.result ? `<div class="case-block"><span class="case-label">The result</span><div class="case-result">${esc(p.result)}</div></div>` : ''}
      <div class="case-actions">${watch ? `<a class="btn btn-primary" href="${esc(watch)}" target="_blank" rel="noopener">${esc(b.watchNow)} <span aria-hidden="true">↗</span></a>` : ''}<button class="btn btn-ink" type="button" data-hire-project="${esc(p.title)}">${esc(b.hireMe)} <span aria-hidden="true">↗</span></button></div>
      ${dl ? `<a class="case-download" href="${esc(dlHref)}" download>↓ ${esc(b.downloadPack)}</a>` : ''}
    </div></div>`;
  openModal(html);
}
function openShowreelModal() {
  const s = state.data.settings, info = reelInfo(s), poster = safeMedia(s.reel.poster) || '/assets/hero-reel.png';
  openModal(`<div class="modal reel-modal" role="dialog" aria-modal="true" aria-label="${esc(s.reel.title || 'Showreel')}"><button class="modal-close" type="button" data-close-modal aria-label="Close showreel">✕</button><div class="reel-modal-stage">${playerMarkup(info, { poster, autoplay: true, title: s.reel.title || 'Showreel' })}</div><div class="reel-modal-bar"><div><h3>${esc(s.reel.title || 'SHOWREEL')}</h3><p>${esc(s.reel.subtitle || s.sectionText.showreelSub)}</p></div><span class="mono">${esc(s.reel.duration || '00:00:32')} · SOUND ON</span></div></div>`, { focusSel: '[data-close-modal]' });
}
function mountInlineReel(btn) {
  const s = state.data.settings, stage = $('#reel-stage'); if (!stage || stage.dataset.playing === '1') return; const info = reelInfo(s); if (info.type === 'none') return; stage.dataset.playing = '1'; stage.innerHTML = playerMarkup(info, { poster: safeMedia(s.reel.poster), autoplay: true, title: s.reel.title || 'Showreel' });
}
function openOfferPopup(offer, key) {
  const s = state.data.settings, b = s.buttons; const dis = String(offer.discount || 'LIMITED OFFER'); const ends = offer.endsAt || '';
  openModal(`<div class="modal offer-modal" role="dialog" aria-modal="true" aria-label="${esc(offer.title)} offer" data-ends="${esc(ends)}"><button class="modal-close" type="button" data-offer-dismiss aria-label="Close offer">✕</button><span class="offer-kicker">● Limited-time offer</span><div class="offer-discount">${esc(dis)}</div><h2 class="offer-title">${esc(offer.title)}</h2><p class="offer-text">${esc(offer.text)}</p>${ends ? `<div class="offer-timer" aria-label="Offer countdown"><div class="timer-cell"><span class="timer-num" data-timer-unit="d">00</span><span class="timer-label">Days</span></div><div class="timer-cell"><span class="timer-num" data-timer-unit="h">00</span><span class="timer-label">Hours</span></div><div class="timer-cell"><span class="timer-num" data-timer-unit="m">00</span><span class="timer-label">Mins</span></div><div class="timer-cell"><span class="timer-num" data-timer-unit="s">00</span><span class="timer-label">Secs</span></div></div>` : ''}<div class="offer-actions"><button class="btn btn-ink btn-lg" type="button" data-offer-claim="${esc(offer.title)}" data-offer-discount="${esc(dis)}">${esc(b.claimOffer)} <span aria-hidden="true">↗</span></button><button class="offer-dismiss" type="button" data-offer-dismiss>No thanks, keep browsing</button></div></div>`, { focusSel: '[data-offer-claim]' });
  state.offerKey = key; updateCountdowns();
}
function markOfferSeen() { if (state.offerKey) { try { sessionStorage.setItem(state.offerKey, '1'); } catch {} } if (state.offerTimer) clearTimeout(state.offerTimer); state.offerTimer = null; }
function scheduleOfferPopup() {
  clearTimeout(state.offerTimer); state.offerTimer = null; const d = state.data, s = d.settings, o = d.offer; if (!o || !s.toggles.offerPopup || s.toggles.lowEffects || reduceMotion() || state.mode === 'admin') return;
  const key = `zv_offer_${o.id}_${o.discount}_${o.endsAt || ''}`; if (sessionStorage.getItem(key)) return; state.offerKey = key;
  const tryShow = () => { if (sessionStorage.getItem(key)) return; if (document.querySelector('.modal-backdrop') || document.documentElement.classList.contains('menu-open')) { state.offerTimer = setTimeout(tryShow, 4500); return; } openOfferPopup(o, key); };
  state.offerTimer = setTimeout(tryShow, 4200);
}

/* --------------------------------- timers ---------------------------------- */
function startCountdowns() { if (!state.countdownTimer) state.countdownTimer = setInterval(updateCountdowns, 1000); updateCountdowns(); }
function updateCountdowns() {
  const now = Date.now();
  $$('[data-offer-countdown]').forEach((el) => { const t = new Date(el.dataset.ends || '').getTime(); if (!isFinite(t)) { el.textContent = 'LIMITED TIME'; return; } const diff = t - now; if (diff <= 0) { el.textContent = 'ENDING NOW'; return; } const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24, m = Math.floor(diff / 60000) % 60, sec = Math.floor(diff / 1000) % 60; el.textContent = d > 0 ? `ENDS IN ${d}D ${pad(h)}:${pad(m)}:${pad(sec)}` : `ENDS IN ${pad(h)}:${pad(m)}:${pad(sec)}`; });
  const popup = $('.offer-modal', modalRoot); if (popup) { const diff = new Date(popup.dataset.ends || '').getTime() - now; if (popup.dataset.ends && diff <= 0) { markOfferSeen(); closeModal(); refreshPublic(true); return; } if (isFinite(diff)) { const set = (u, v) => { const e = $(`[data-timer-unit="${u}"]`, popup); if (e) e.textContent = pad(v); }; set('d', Math.max(0, Math.floor(diff / 86400000))); set('h', Math.max(0, Math.floor(diff / 3600000) % 24)); set('m', Math.max(0, Math.floor(diff / 60000) % 60)); set('s', Math.max(0, Math.floor(diff / 1000) % 60)); } }
  const bar = $('[data-offer-bar]'); if (bar && bar.dataset.ends && !bar.dataset.expired && new Date(bar.dataset.ends).getTime() <= now) { bar.dataset.expired = '1'; setTimeout(() => refreshPublic(true), 1400); }
}

/* ------------------------------ mobile menu -------------------------------- */
function openMenu() { const m = $('#mobile-menu'); if (!m) return; m.hidden = false; document.documentElement.classList.add('menu-open'); const btn = $('[data-menu-open]'); if (btn) btn.setAttribute('aria-expanded', 'true'); const c = $('[data-menu-close]', m); if (c) c.focus(); }
function closeMenu() { const m = $('#mobile-menu'); if (!m) return; m.hidden = true; document.documentElement.classList.remove('menu-open'); const btn = $('[data-menu-open]'); if (btn) btn.setAttribute('aria-expanded', 'false'); }

/* ------------------------------- refreshing -------------------------------- */
function isFormBusy() {
  if (modalRoot.firstChild) return true; if (document.documentElement.classList.contains('menu-open')) return true; const cf = $('#contact-form'); if (cf && !$('#contact-form-wrap')?.hidden) { if (cf.contains(document.activeElement)) return true; if ([...cf.elements].some((el) => el.name !== 'website' && el.type !== 'submit' && String(el.value || '').trim() !== '')) return true; } const nf = $('#subscribe-form'); if (nf) { if (nf.contains(document.activeElement) || String(nf.elements.email?.value || '').trim() !== '') return true; } return false;
}
function maybeRefreshPending() { if (state.pendingRefresh && state.mode === 'public' && !isFormBusy()) refreshPublic(); }
async function fetchSite() { const res = await fetch('/api/site', { cache: 'no-store' }); if (!res.ok) throw new Error('Could not load the latest site data.'); const data = await res.json(); return data; }
async function refreshPublic(force = false) {
  if (state.mode !== 'public') return; if (!force && isFormBusy()) { state.pendingRefresh = true; return; }
  if (state.loading) return; state.loading = true;
  try {
    const data = await fetchSite(); const sig = JSON.stringify({ s: data.settings, p: data.projects, sv: data.services, pr: data.pricing, pc: data.process, r: data.reviews, f: data.faqs, o: data.offer });
    if (sig === state.sig) { state.pendingRefresh = false; return; }
    state.data = data; state.sig = sig; state.pendingRefresh = false; const cats = ['All', ...new Set(data.projects.map((p) => p.category))]; if (!cats.includes(state.filter)) state.filter = 'All'; applyTheme(data.settings);
    if (state.rendered) renderApp();
  } catch (e) { /* keep showing the last good version */ }
  finally { state.loading = false; }
}
function bindRefresh() {
  if (state.refreshBound) return; state.refreshBound = true;
  setInterval(() => { if (state.mode === 'public' && !document.hidden) refreshPublic(); }, 20000);
  window.addEventListener('focus', () => { if (state.mode === 'public') refreshPublic(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.mode === 'public') refreshPublic(); });
  document.addEventListener('focusout', () => { setTimeout(() => { if (state.pendingRefresh) maybeRefreshPending(); }, 380); });
  if ('BroadcastChannel' in window) { try { const bc = new BroadcastChannel('zv-site'); bc.onmessage = (ev) => { if (ev.data === 'updated' && state.mode === 'public') { state.pendingRefresh = true; refreshPublic(); } }; } catch {} }
}

/* --------------------------------- events ---------------------------------- */
function bindGlobal() {
  if (state.menuBound) return; state.menuBound = true;
  appEl.addEventListener('click', (e) => {
    const t = e.target; let el;
    if ((el = t.closest('[data-menu-open]'))) { e.preventDefault(); openMenu(); return; }
    if ((el = t.closest('[data-menu-close]'))) { closeMenu(); return; }
    if ((el = t.closest('[data-to-top]'))) { e.preventDefault(); window.scrollTo({ top: 0, behavior: state.data?.settings.toggles.pageTransitions && !reduceMotion() && !state.data.settings.toggles.lowEffects ? 'smooth' : 'auto' }); return; }
    if ((el = t.closest('[data-submit-retry]'))) { e.preventDefault(); window.location.reload(); return; }
    if ((el = t.closest('[data-contact-reset]'))) { const form = $('#contact-form'); if (form) form.reset(); resetContactUi(); const n = $('#cf-name'); if (n) n.focus(); return; }
    if ((el = t.closest('[data-filter]'))) { setFilter(el.dataset.filter); return; }
    if ((el = t.closest('[data-project]'))) { openProject(el.dataset.project); return; }
    if ((el = t.closest('.faq-q'))) { const item = el.closest('.faq-item'); const open = item.classList.toggle('open'); el.setAttribute('aria-expanded', open ? 'true' : 'false'); return; }
    if ((el = t.closest('[data-play-reel-inline]'))) { mountInlineReel(el); return; }
    if ((el = t.closest('[data-open-reel]'))) { openShowreelModal(); return; }
    if ((el = t.closest('[data-book]'))) { const pkg = el.dataset.package || 'Package', price = el.dataset.price || '', period = el.dataset.period || ''; prefillContact({ need: `Booking: ${pkg} (${price}${period ? ' ' + period : ''})`, budget: el.dataset.budget || 'Not sure yet' }); scrollToEl($('#contact'), true); return; }
    if ((el = t.closest('[data-book-slot]'))) { const mobileLink = el.closest('#mobile-menu'); if (mobileLink) closeMenu(); prefillContact({ need: "I'd like to book an editing slot. Here is what I need:", budget: 'Not sure yet' }); scrollToEl($('#contact'), true); return; }
    if ((el = t.closest('[data-prefill-offer]'))) { e.preventDefault(); closeMenu(); const o = state.data?.offer; prefillContact({ offer: o ? `${o.title}${o.discount ? ' — ' + o.discount : ''}` : 'Limited-time offer' }); scrollToEl($('#contact'), true); return; }
    if ((el = t.closest('[data-prefill-service]'))) { e.preventDefault(); closeMenu(); prefillContact({ service: el.dataset.prefillService }); scrollToEl($('#contact'), true); return; }
    if ((el = t.closest('[data-scroll]'))) { e.preventDefault(); closeMenu(); const id = el.getAttribute('href') || ''; const target = id === '#top' ? document.body : document.querySelector(id); if (target === document.body) window.scrollTo({ top: 0, behavior: state.data?.settings.toggles.pageTransitions && !reduceMotion() && !state.data.settings.toggles.lowEffects ? 'smooth' : 'auto' }); else scrollToEl(target); if (history.replaceState && id) history.replaceState(null, '', id); return; }
  });
  appEl.addEventListener('submit', (e) => { if (e.target.id === 'contact-form') { e.preventDefault(); submitContact(e.target); } else if (e.target.id === 'subscribe-form') { e.preventDefault(); submitNewsletter(e.target); } });
  modalRoot.addEventListener('click', (e) => {
    const t = e.target; let el;
    if (t.classList.contains('modal-backdrop')) { if ($('.offer-modal', modalRoot)) markOfferSeen(); closeModal(); return; }
    if ((el = t.closest('[data-offer-claim]'))) { markOfferSeen(); const title = el.dataset.offerClaim || 'Offer', disc = el.dataset.offerDiscount || ''; closeModal(); prefillContact({ offer: `${title}${disc ? ' — ' + disc : ''}` }); scrollToEl($('#contact'), true); return; }
    if ((el = t.closest('[data-offer-dismiss]'))) { markOfferSeen(); closeModal(); return; }
    if ((el = t.closest('[data-hire-project]'))) { const title = el.dataset.hireProject || 'a recent project'; closeModal(); prefillContact({ need: `I saw “${title}” and I'd like something like it for my channel. Here is what I need:`, budget: 'Not sure yet' }); scrollToEl($('#contact'), true); return; }
    if ((el = t.closest('[data-close-modal]'))) { closeModal(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (modalRoot.firstChild) { if ($('.offer-modal', modalRoot)) markOfferSeen(); closeModal(); return; } if (document.documentElement.classList.contains('menu-open')) { closeMenu(); return; } }
    if (e.key === 'Tab' && modalRoot.firstChild) { const f = $$('a[href], button:not([disabled]), input, select, textarea, video[controls], iframe, [tabindex]:not([tabindex="-1"])', modalRoot).filter((x) => x.offsetParent !== null || x.tagName === 'VIDEO'); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
}

/* --------------------------------- routing --------------------------------- */
async function enterPublic() {
  const wasAdmin = state.mode === 'admin'; state.mode = 'public'; adminRoot.hidden = true; adminRoot.innerHTML = ''; appEl.hidden = false; document.documentElement.classList.remove('admin-open', 'modal-open', 'menu-open');
  if (!state.rendered) { try { await loadAndRender(); } catch (e) { if (!state.data) throw e; applyTheme(state.data.settings); renderApp(); state.rendered = true; } maybePlayIntro(); }
  else if (wasAdmin) { await refreshPublic(true); }
  if (location.hash && !location.hash.startsWith('#admin')) { const el = document.getElementById(location.hash.slice(1)); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'auto', block: 'start' }), 60); }
}
async function enterAdmin() {
  state.mode = 'admin'; state.rendered = false;
  if (modalRoot.firstChild) closeModal();
  closeMenu();
  appEl.hidden = true; document.documentElement.classList.remove('intro-on', 'modal-open', 'menu-open'); adminRoot.hidden = false;
  window.scrollTo(0, 0);
  if (!state.adminMod) state.adminMod = await import('./admin.js'); await state.adminMod.mountAdmin(adminRoot);
}
async function onHashChange() { if (location.hash.startsWith('#admin')) await enterAdmin(); else await enterPublic(); }
async function loadAndRender() {
  const data = await fetchSite(); state.data = data; state.sig = JSON.stringify({ s: data.settings, p: data.projects, sv: data.services, pr: data.pricing, pc: data.process, r: data.reviews, f: data.faqs, o: data.offer });
  applyTheme(data.settings); renderApp(); state.rendered = true;
}
async function boot() {
  bindGlobal(); bindRefresh();
  if (location.hash.startsWith('#admin')) { await enterAdmin(); return; }
  try { await loadAndRender(); maybePlayIntro(); } catch (e) { appEl.innerHTML = `<div class="boot"><div class="boot-mark">ZV</div><p class="mono" style="max-width:420px;text-align:center;padding:0 20px">COULD NOT LOAD THE SITE.<br>${esc(e.message || 'Please try again.')}</p><button class="btn btn-primary" type="button" data-submit-retry>Try again</button></div>`; }
}
window.addEventListener('hashchange', () => { onHashChange().catch((err) => console.error(err)); });
boot().catch((err) => { console.error(err); appEl.innerHTML = `<div class="boot"><div class="boot-mark">ZV</div><p class="mono" style="max-width:420px;text-align:center;padding:0 20px">COULD NOT LOAD THE SITE. Please refresh.</p></div>`; });
