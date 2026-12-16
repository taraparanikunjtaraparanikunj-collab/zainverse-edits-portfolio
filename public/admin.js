/* Zainverse Edits — admin dashboard core */
import { extraTabHtml } from './admin-extra.js';

const TABS = [
  ['settings', 'Site Settings', '⚙'], ['projects', 'Projects', '▤'], ['showreel', 'Showreel', '▶'], ['services', 'Services & Pricing', '✦'], ['offers', 'Offers', '%'], ['reviews', 'Reviews', '★'], ['faq', 'FAQ', '?'], ['messages', 'Messages', '✉'], ['emails', 'Emails', '@'], ['cursor', 'Mouse Pointer', '↖'], ['scrollbar', 'Scrollbar Icon', '▮'], ['preview', 'Link Preview', '◫'], ['ai', 'Ask AI', '✳']
];
const COL_ENDPOINT = { projects: 'projects', services: 'services', pricing: 'pricing', process: 'process', reviews: 'reviews', faqs: 'faqs', offers: 'offers' };
const DEFAULT_ITEM = {
  projects: { title: '', category: 'Reels', description: '', result: '', price: '', tools: [], videoUrl: '', watchUrl: '', thumbUrl: '', downloadUrl: '', featured: false, visible: true },
  services: { title: '', description: '', price: '', icon: '', features: [], visible: true },
  pricing: { name: '', price: '', period: '/ project', description: '', features: [], delivery: '', badge: '', featured: false, visible: true },
  process: { title: '', description: '' },
  reviews: { name: '', role: '', company: '', quote: '', rating: 5, visible: true },
  faqs: { question: '', answer: '' },
  offers: { title: '', text: '', discount: '', endsAt: '', active: false }
};
const A = { root: null, token: localStorage.getItem('zv_admin_token') || '', data: null, tab: 'settings', editor: null, renderedShell: false, msgFilter: 'all', drafts: { cursor: null, scrollbar: null }, aiResults: null, aiDraft: null, lastHashTab: null };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const clone = (v) => JSON.parse(JSON.stringify(v));
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const fmtDate = (iso) => { if (!iso) return '—'; const d = new Date(iso); return isNaN(d) ? '—' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
const toLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fromLocalInput = (v) => { if (!v) return ''; const d = new Date(v); return isNaN(d) ? '' : d.toISOString(); };
const getP = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const setP = (obj, path, val) => { const p = path.split('.'); let o = obj; for (let i = 0; i < p.length - 1; i++) { if (!o[p[i]] || typeof o[p[i]] !== 'object') o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = val; };
const tabLabel = (id) => (TABS.find((t) => t[0] === id) || TABS[0])[1];
const tabFromHash = () => { const m = location.hash.match(/^#admin\/?([a-z]+)/i); const id = m ? m[1].toLowerCase() : 'settings'; return TABS.some((t) => t[0] === id) ? id : 'settings'; };

/* --------------------------------- utilities ------------------------------- */
function ensureStyles() { if (!document.getElementById('admin-css')) { const l = document.createElement('link'); l.id = 'admin-css'; l.rel = 'stylesheet'; l.href = '/admin.css'; document.head.appendChild(l); } }
function toast(msg, isErr = false) { const root = document.getElementById('toast-root'); if (!root) return; const el = document.createElement('div'); el.className = 'toast' + (isErr ? ' error' : ''); el.textContent = msg; root.appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 280); }, 3600); }
function notifyPublic() { try { const bc = new BroadcastChannel('zv-site'); bc.postMessage('updated'); bc.close(); } catch {} }
function clearSession() { A.token = ''; A.data = null; A.editor = null; A.renderedShell = false; A.drafts = { cursor: null, scrollbar: null }; try { localStorage.removeItem('zv_admin_token'); } catch {} }

async function api(path, { method = 'GET', body } = {}) {
  const headers = { Authorization: `Bearer ${A.token}` }; const opts = { method, headers, cache: 'no-store' };
  if (body !== undefined) { if (typeof body === 'string' || body instanceof Blob || body instanceof ArrayBuffer) { opts.body = body; } else { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); } }
  const res = await fetch(path, opts);
  let data = {}; try { data = await res.json(); } catch {}
  if (res.status === 401) { clearSession(); if (A.root) renderLogin('Your session expired. Please log in again.'); throw new Error('Your session expired. Please log in again.'); }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data;
}
async function reloadData() { A.data = await api('/api/admin/data'); return A.data; }
async function uploadFile(kind, file) {
  if (!file) throw new Error('Choose a file first.');
  if (file.size > 50 * 1024 * 1024) throw new Error('File is too large. The limit is 50 MB per file.');
  const res = await fetch(`/api/admin/upload?kind=${encodeURIComponent(kind)}&name=${encodeURIComponent(file.name)}`, { method: 'POST', headers: { Authorization: `Bearer ${A.token}`, 'Content-Type': file.type || 'application/octet-stream' }, body: file });
  let data = {}; try { data = await res.json(); } catch {}
  if (res.status === 401) { clearSession(); renderLogin('Your session expired. Please log in again.'); throw new Error('Your session expired. Please log in again.'); }
  if (!res.ok) throw new Error(data.error || 'Upload failed.');
  return data;
}
async function withSave(btn, fn, okText = 'Saved. The site is updated.') {
  const orig = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
  try {
    const [res] = await Promise.all([fn(), delay(600)]); notifyPublic(); if (btn) btn.textContent = okText; toast(okText); await delay(1300);
    if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = orig; } return res;
  } catch (e) { if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = orig; } toast(e.message || 'Could not save. Please try again.', true); return null; }
}

/* ---------------------------------- login ---------------------------------- */
function renderLogin(message = '') {
  A.root.innerHTML = `<div class="admin-login"><div class="login-card"><div class="login-top"><span class="login-mark">ZV</span><span class="mono">EDITOR ACCESS<br>ONE PASSWORD · NO THIRD-PARTY LOGIN</span></div><h1>Welcome back.</h1><p>Log in to update your portfolio, read project briefs, manage offers and change anything on the site.</p><form id="login-form" novalidate><div class="afield"><label for="admin-password">Admin password</label><div class="pw-wrap"><input id="admin-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your admin password" required autofocus><button class="pw-toggle" type="button" data-action="toggle-pw">Show</button></div></div><div class="a-error" id="login-error" role="alert" ${message ? '' : 'hidden'}>${esc(message)}</div><button class="btn btn-primary btn-lg btn-block" type="submit">Open dashboard ↗</button></form><div class="login-foot"><a href="/">← Back to site</a><span class="mono">FORGOT IT? IT IS IN YOUR SITE SETUP NOTES.</span></div></div></div>`;
}
async function handleLogin(form) {
  const btn = $('button[type="submit"]', form), err = $('#login-error', form), pw = form.elements.password; const msg = (m) => { if (err) { err.textContent = m; err.hidden = false; } };
  if (err) err.hidden = true; if (!pw.value) return msg('Enter your admin password.');
  btn.disabled = true; btn.textContent = 'Checking...';
  try {
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw.value }) }); const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || 'Could not log in.');
    A.token = data.token; localStorage.setItem('zv_admin_token', A.token); A.tab = tabFromHash(); A.editor = null; A.renderedShell = false; await reloadData(); renderShell(); renderTab(); window.scrollTo(0, 0); toast('Logged in. Welcome back.');
  } catch (e) { msg(e.message || 'Could not log in.'); btn.disabled = false; btn.textContent = 'Open dashboard ↗'; pw.select(); }
}
function logout() { clearSession(); A.root.innerHTML = ''; renderLogin('You are logged out.'); if (location.hash !== '#admin') history.replaceState(null, '', '#admin'); window.scrollTo(0, 0); }

/* ---------------------------------- shell ---------------------------------- */
function renderShell() {
  const s = A.data.settings, unread = A.data.messages.filter((m) => m.status === 'new').length; const mark = s.logoImage ? `<img src="${esc(s.logoImage)}" alt="">` : esc(s.logoMark || 'ZV');
  const tabs = TABS.map(([id, label, ico]) => `<button class="admin-tab ${A.tab === id ? 'active' : ''}" type="button" data-admin-tab="${id}"><span class="tab-ico" aria-hidden="true">${ico}</span><span>${label}</span>${id === 'messages' && unread ? `<span class="tab-count">${unread}</span>` : ''}</button>`).join('');
  A.root.innerHTML = `<div class="admin-shell">
    <aside class="admin-sidebar" id="admin-sidebar"><div class="admin-side-head"><a class="brand" href="/" target="_blank" rel="noopener"><span class="brand-mark">${mark}</span><span class="brand-name">${esc(s.siteName)}</span></a><button class="admin-side-close" type="button" data-admin-menu-close aria-label="Close menu">✕</button></div>
      <div class="admin-user"><span class="u-mark">${esc((s.logoMark || 'ZV').slice(0, 2))}</span><div><strong>Editor access</strong><span>Saved straight to the database</span></div></div>
      <nav class="admin-nav" aria-label="Dashboard tabs">${tabs}</nav>
      <div class="admin-side-foot"><a class="admin-side-link" href="/" target="_blank" rel="noopener"><span>View live site</span><span>↗</span></a><button class="admin-side-link" type="button" data-admin-logout><span>Log out</span><span>⏻</span></button></div>
    </aside><div class="admin-scrim" data-admin-scrim></div>
    <div class="admin-main"><header class="admin-topbar"><div class="admin-topbar-left"><button class="admin-burger" type="button" data-admin-menu-open aria-label="Open dashboard menu">☰</button><h1 id="admin-title">${tabLabel(A.tab)}</h1></div><div class="admin-topbar-right"><a class="abtn sm" href="/" target="_blank" rel="noopener">View site ↗</a><button class="abtn sm dark" type="button" data-admin-logout>Log out</button></div></header><div class="admin-content" id="admin-content"></div></div>
  </div>`;
  A.renderedShell = true;
}
function renderTab() {
  const el = $('#admin-content'); if (!el) return; const head = $('#admin-title'); if (head) head.textContent = tabLabel(A.tab);
  el.innerHTML = tabHtml(); closeSidebar();
}
function closeSidebar() { const sb = $('#admin-sidebar'), sc = $('[data-admin-scrim]'); if (sb) sb.classList.remove('open'); if (sc) sc.classList.remove('show'); }
function openSidebar() { const sb = $('#admin-sidebar'), sc = $('[data-admin-scrim]'); if (sb) sb.classList.add('open'); if (sc) sc.classList.add('show'); }
function tabHtml() {
  switch (A.tab) {
    case 'settings': return settingsTab();
    case 'projects': return projectsTab();
    case 'showreel': return showreelTab();
    case 'services': return servicesTab();
    default: return extraTabHtml(A);
  }
}
function pageHead(title, sub, actions = '') { return `<div class="admin-page-head"><div><h2>${title}</h2><p>${sub}</p></div>${actions ? `<div class="admin-page-actions">${actions}</div>` : ''}</div>`; }

/* ------------------------------ field builders ----------------------------- */
function fieldText(label, path, val, opts = {}) { const id = 'f-' + path.replace(/\./g, '-'); return `<div class="afield ${opts.span ? 'span-' + opts.span : ''}"><label for="${id}">${label}${opts.hint ? ` <small>${opts.hint}</small>` : ''}</label><input id="${id}" type="${opts.type || 'text'}" data-skey="${path}" value="${esc(val ?? '')}" ${opts.max ? `maxlength="${opts.max}"` : ''} ${opts.placeholder ? `placeholder="${esc(opts.placeholder)}"` : ''} ${opts.required ? 'required' : ''}></div>`; }
function fieldArea(label, path, val, opts = {}) { const id = 'f-' + path.replace(/\./g, '-'); return `<div class="afield ${opts.span ? 'span-' + opts.span : ''}"><label for="${id}">${label}${opts.hint ? ` <small>${opts.hint}</small>` : ''}</label><textarea id="${id}" data-skey="${path}" ${opts.tall ? 'class="tall"' : ''} ${opts.max ? `maxlength="${opts.max}"` : ''} ${opts.placeholder ? `placeholder="${esc(opts.placeholder)}"` : ''}>${esc(val ?? '')}</textarea></div>`; }
function fieldColor(label, path, val) { return `<div class="afield"><label for="f-${path.replace(/\./g, '-')}">${label} <small><span class="swatch-code" data-hex-for="${path}">${esc(val)}</span></small></label><input id="f-${path.replace(/\./g, '-')}" type="color" data-skey="${path}" value="${esc(val)}"></div>`; }
function toggleRow(title, desc, path, val, span = false) { return `<label class="check-row ${span ? 'span-all' : ''}"><input type="checkbox" data-skey="${path}" ${val ? 'checked' : ''}><span><strong>${title}</strong><small>${desc}</small></span></label>`; }

/* ------------------------------- SITE SETTINGS ------------------------------ */
function settingsTab() {
  const s = A.data.settings; const b = s.buttons, t = s.sectionText;
  const sectionFields = [['workKicker', 'Work kicker'], ['workTitle', 'Work heading'], ['workSub', 'Work subtext'], ['showreelKicker', 'Showreel kicker'], ['showreelTitle', 'Showreel heading'], ['showreelSub', 'Showreel subtext'], ['servicesKicker', 'Services kicker'], ['servicesTitle', 'Services heading'], ['servicesSub', 'Services subtext'], ['pricingKicker', 'Pricing kicker'], ['pricingTitle', 'Pricing heading'], ['pricingSub', 'Pricing subtext'], ['processKicker', 'Process kicker'], ['processTitle', 'Process heading'], ['processSub', 'Process subtext'], ['reviewsKicker', 'Reviews kicker'], ['reviewsTitle', 'Reviews heading'], ['reviewsSub', 'Reviews subtext'], ['faqKicker', 'FAQ kicker'], ['faqTitle', 'FAQ heading'], ['faqSub', 'FAQ subtext'], ['contactKicker', 'Contact kicker'], ['contactTitle', 'Contact heading'], ['contactSub', 'Contact subtext']];
  const buttonFields = [['hireMe', 'Hire me button'], ['bookSlot', 'Book a slot button'], ['watchShowreel', 'Play showreel button'], ['viewWork', 'See work link'], ['sendBrief', 'Send brief button'], ['bookThis', 'Pricing button'], ['subscribe', 'Subscribe button'], ['claimOffer', 'Claim offer button'], ['watchNow', 'Watch now button'], ['downloadPack', 'Download pack link'], ['backToTop', 'Back to top link']];
  const toggles = s.toggles;
  return `${pageHead('Site settings', 'Change every headline, price, button label, colour and effect. Nothing here is hard-coded — save and the public page updates.')}
  <form id="settings-form">
    <div class="admin-card">
      <div class="group"><div class="group-title">Brand &amp; hero</div><div class="form-grid">${fieldText('Brand / name', 'siteName', s.siteName, { max: 80, required: true })}${fieldText('Logo mark (2 letters)', 'logoMark', s.logoMark, { max: 4, hint: 'Used when no logo image is set' })}${fieldText('Hero kicker', 'heroKicker', s.heroKicker, { max: 180, span: 2 })}${fieldArea('One-line pitch', 'pitch', s.pitch, { max: 260, span: 2, hint: 'Keep it sharp — this is the line clients read first' })}${fieldArea('Hero subline', 'heroSub', s.heroSub, { max: 700, span: 2 })}${fieldText('Availability badge', 'availability', s.availability, { max: 140, span: 2, hint: 'Shown at the top of the hero' })}</div>
        <div class="form-grid three">${fieldText('Videos edited', 'stats.videos', s.stats.videos, { max: 20 })}${fieldText('Total views', 'stats.views', s.stats.views, { max: 20 })}${fieldText('Clients served', 'stats.clients', s.stats.clients, { max: 20 })}</div>
        <div class="afield"><span class="afield-label">Brand logo <small>Optional · PNG, JPG, WEBP, SVG or GIF · max 50 MB</small></span><div class="logo-edit"><div class="logo-preview" id="logo-preview">${s.logoImage ? `<img src="${esc(s.logoImage)}" alt="">` : esc(s.logoMark || 'ZV')}</div><div style="flex:1;min-width:190px"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" data-upload-kind="logo" data-upload-target="logoImage"><div class="upload-status" data-upload-status>${s.logoImage ? 'Custom logo saved.' : 'Using the mark above. Upload a logo to replace it.'}</div></div><input type="hidden" data-skey="logoImage" value="${esc(s.logoImage || '')}"></div></div>
      </div>
      <div class="group"><div class="group-title">About, showreel copy &amp; slots banner</div><div class="form-grid">${fieldText('About heading', 'aboutTitle', s.aboutTitle, { max: 140, span: 2 })}${fieldArea('About text', 'aboutText', s.aboutText, { max: 5000, tall: true, span: 2, hint: 'Leave a blank line between paragraphs' })}${fieldText('Limited-slots headline', 'limitedSlotsText', s.limitedSlotsText, { max: 180, span: 2 })}${fieldArea('Limited-slots subtext', 'limitedSlotsSub', s.limitedSlotsSub, { max: 400, span: 2 })}</div></div>
      <div class="group"><div class="group-title">Contact, footer &amp; social links</div><div class="form-grid">${fieldText('Contact email', 'contactEmail', s.contactEmail, { max: 160, type: 'email' })}${fieldText('WhatsApp number', 'whatsappNumber', s.whatsappNumber, { max: 40, hint: 'Digits with country code, e.g. 919876543210' })}${fieldText('WhatsApp prefilled message', 'whatsappMessage', s.whatsappMessage, { max: 600, span: 2 })}${fieldText('Reply promise', 'replyPromise', s.replyPromise, { max: 260, span: 2 })}${fieldArea('Footer text', 'footerText', s.footerText, { max: 500, span: 2 })}${fieldText('Footer note / copyright', 'footerNote', s.footerNote, { max: 300, span: 2 })}${fieldText('YouTube link', 'socials.youtube', s.socials.youtube, { max: 500, type: 'url' })}${fieldText('Instagram link', 'socials.instagram', s.socials.instagram, { max: 500, type: 'url' })}${fieldText('X / Twitter link', 'socials.x', s.socials.x, { max: 500, type: 'url' })}${fieldText('LinkedIn link (optional)', 'socials.linkedin', s.socials.linkedin, { max: 500, type: 'url' })}</div></div>
    </div>
    <div class="admin-card">
      <div class="group"><div class="group-title">Colors &amp; typography</div><div class="form-grid"><div class="span-2"><div class="form-grid three">${fieldColor('Accent color', 'colors.accent', s.colors.accent)}${fieldColor('Highlight color', 'colors.highlight', s.colors.highlight)}${fieldColor('Paper background', 'colors.paper', s.colors.paper)}</div></div><div class="span-2"><div class="form-grid" style="grid-template-columns:1fr 2fr">${fieldColor('Ink / text color', 'colors.ink', s.colors.ink)}<div class="afield"><label for="f-fontStyle">Font style</label><select id="f-fontStyle" data-skey="fontStyle"><option value="poster" ${s.fontStyle === 'poster' ? 'selected' : ''}>Poster — condensed headlines (Anton + DM Sans)</option><option value="grotesk" ${s.fontStyle === 'grotesk' ? 'selected' : ''}>Grotesk — heavy modern (Archivo Black + Inter)</option><option value="editorial" ${s.fontStyle === 'editorial' ? 'selected' : ''}>Editorial — serif statement (Playfair + Source Serif)</option></select></div></div></div></div></div>
      <div class="group"><div class="group-title">Motion &amp; effects</div><div class="check-grid">${toggleRow('Offer / announcement bar', 'Show the active offer strip above the menu.', 'toggles.offerBar', toggles.offerBar)}${toggleRow('Offer popup with timer', 'Show a timed offer popup on the next visit.', 'toggles.offerPopup', toggles.offerPopup)}${toggleRow('Limited-slots banner', 'Show the bright “slots open” strip between pricing and process.', 'toggles.limitedSlots', toggles.limitedSlots)}${toggleRow('Intro animation', 'Play the 1-second timeline intro on the first visit.', 'toggles.introAnimation', toggles.introAnimation)}${toggleRow('Page transitions', 'Smooth scrolling and quick section jumps.', 'toggles.pageTransitions', toggles.pageTransitions)}${toggleRow('Film grain', 'Subtle grain over the paper background.', 'toggles.filmGrain', toggles.filmGrain)}${toggleRow('Low-effects mode', 'Turns off the intro, grain, reveal motion, hover previews and popup. Best for slower phones and accessibility.', 'toggles.lowEffects', toggles.lowEffects, true)}</div></div>
    </div>
    <details class="admin-details"><summary>Section headings &amp; subtext — all 24 texts</summary><div class="admin-details-body"><div class="form-grid">${sectionFields.map(([k, l]) => fieldText(l, 'sectionText.' + k, t[k], { max: k.includes('Kicker') ? 80 : k.endsWith('Title') ? 180 : 600, span: k.endsWith('Sub') || k.endsWith('Title') ? 2 : 1 })).join('')}</div></div></details>
    <details class="admin-details"><summary>Button labels — all ${buttonFields.length} actions</summary><div class="admin-details-body"><div class="form-grid">${buttonFields.map(([k, l]) => fieldText(l, 'buttons.' + k, b[k], { max: 50 })).join('')}</div></div></details>
    <div class="save-bar"><div class="save-info">Saves to the database. Open tabs update by themselves — no deploy needed.</div><div class="save-bar-actions"><button class="abtn primary lg" type="submit">Save changes</button></div></div>
  </form>
  <div class="admin-card" style="margin-top:26px"><div class="card-title-row"><h3>Admin password</h3><span class="sub">SECURITY</span></div><form id="password-form" autocomplete="off"><div class="form-grid three"><div class="afield"><label for="pw-cur">Current password</label><input id="pw-cur" name="current" type="password" autocomplete="current-password" required></div><div class="afield"><label for="pw-new">New password <small>8+ characters</small></label><input id="pw-new" name="next" type="password" autocomplete="new-password" minlength="8" required></div><div class="afield"><label for="pw-confirm">Repeat new password</label><input id="pw-confirm" name="confirm" type="password" autocomplete="new-password" minlength="8" required></div></div><div class="editor-actions"><button class="abtn dark" type="submit">Update password</button><span class="hint">The first-run password is <code>Editor@123</code>. Change it before you share the admin link.</span></div></form></div>`;
}
function gatherSettings(form) { const next = clone(A.data.settings); $$('[data-skey]', form).forEach((el) => { const path = el.dataset.skey; setP(next, path, el.type === 'checkbox' ? el.checked : el.value); }); return next; }

/* --------------------------------- PROJECTS -------------------------------- */
function projectsTab() {
  const items = A.data.projects, edit = A.editor && A.editor.type === 'projects' ? A.editor : null; const editor = edit ? projectEditor(edit) : '';
  const list = items.length ? items.map((p, i) => `<div class="a-item">${p.thumbUrl ? `<img class="item-thumb" src="${esc(p.thumbUrl)}" alt="" loading="lazy">` : '<span class="item-thumb"></span>'}<div class="item-main"><div class="item-title">${esc(p.title)} ${p.featured ? '<span class="badge live">FEATURED</span>' : ''}${p.visible ? '' : '<span class="badge muted">HIDDEN</span>'}${p.price ? `<span class="badge accent">${esc(p.price)}</span>` : ''}</div><div class="item-meta">${esc(p.category)} · ${p.tools?.length ? esc(p.tools.join(', ')) : 'No tools yet'}${p.result ? ' · ' + esc(p.result) : ''}</div></div><div class="item-actions"><button class="abtn icon" type="button" data-action="move" data-col="projects" data-id="${p.id}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="abtn icon" type="button" data-action="move" data-col="projects" data-id="${p.id}" data-dir="1" ${i === items.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button class="abtn sm ${p.featured ? 'green' : ''}" type="button" data-action="toggle" data-col="projects" data-id="${p.id}" data-field="featured" data-value="${p.featured ? '0' : '1'}">${p.featured ? 'Unfeature' : 'Feature'}</button><button class="abtn sm" type="button" data-action="toggle" data-col="projects" data-id="${p.id}" data-field="visible" data-value="${p.visible ? '0' : '1'}">${p.visible ? 'Hide' : 'Show'}</button><button class="abtn sm" type="button" data-action="edit" data-col="projects" data-id="${p.id}">Edit</button><button class="abtn sm danger" type="button" data-action="delete" data-col="projects" data-id="${p.id}" data-name="${esc(p.title)}">Delete</button></div></div>`).join('') : '<div class="empty-admin">No projects yet. Add your first case study.</div>';
  return `${pageHead('Projects', 'Add, edit, reorder, feature or hide case studies. Featured projects get a large card on the public page.', `<button class="abtn primary" type="button" data-action="new" data-col="projects">+ Add project</button>`)}${editor}<div class="a-list">${list}</div>`;
}
function projectEditor(edit) {
  const it = edit.item || DEFAULT_ITEM.projects; const vidPreview = it.thumbUrl ? `<img src="${esc(it.thumbUrl)}" alt="">` : 'NO IMAGE'; const dlPreview = it.downloadUrl ? esc(String(it.downloadUrl).split('/').pop().slice(0, 22)) : 'NO FILE';
  return `<div class="editor-panel" id="editor-panel"><div class="editor-head"><h3>${edit.id ? 'Edit project' : 'Add project'}</h3><button class="abtn sm" type="button" data-action="cancel-editor">✕ Close</button></div><form id="editor-form" data-type="projects">
    <div class="form-grid"><div class="afield"><label for="ed-title">Project title</label><input id="ed-title" name="title" type="text" value="${esc(it.title || '')}" required maxlength="140" placeholder="e.g. The 7-Second Hook"></div><div class="afield"><label for="ed-cat">Category</label><input id="ed-cat" name="category" type="text" list="cat-list" value="${esc(it.category || 'Reels')}" required maxlength="40"><datalist id="cat-list"><option value="Reels"><option value="YouTube"><option value="Shorts"><option value="Ads"></datalist></div></div>
    <div class="form-grid three"><div class="afield"><label for="ed-price">Price badge <small>optional</small></label><input id="ed-price" name="price" type="text" value="${esc(it.price || '')}" placeholder="e.g. ₹499" maxlength="40"></div><div class="afield"><label for="ed-result">Result <small>views, sales, watch time</small></label><input id="ed-result" name="result" type="text" value="${esc(it.result || '')}" placeholder="e.g. 2.4M views · 91K likes" maxlength="220"></div><div class="afield"><label for="ed-tools">Tools used <small>comma or new line</small></label><input id="ed-tools" name="tools" type="text" value="${esc((it.tools || []).join(', '))}" placeholder="Premiere Pro, After Effects"></div></div>
    <div class="afield"><label for="ed-desc">Description <small>what you did and why it worked</small></label><textarea id="ed-desc" name="description" class="tall" maxlength="4000">${esc(it.description || '')}</textarea></div>
    <div class="form-grid"><div class="afield"><label for="ed-video">Video link <small>MP4/WebM for hover preview, or YouTube/Vimeo URL</small></label><input id="ed-video" name="videoUrl" type="text" value="${esc(it.videoUrl || '')}" placeholder="/files/... or https://youtu.be/...">
    </div><div class="afield"><label for="ed-watch">Watch button link <small>optional — defaults to the video link</small></label><input id="ed-watch" name="watchUrl" type="text" value="${esc(it.watchUrl || '')}" placeholder="https://youtube.com/..."></div></div>
    <div class="form-grid"><div class="afield"><span class="afield-label">Thumbnail upload <small>PNG, JPG, WEBP, GIF, AVIF · max 50 MB</small></span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" data-upload-kind="thumbnail" data-editor-upload="thumbUrl"><input type="hidden" name="thumbUrl" value="${esc(it.thumbUrl || '')}"><div class="upload-row"><div class="upload-preview" id="ed-thumb-preview">${vidPreview}</div><span class="upload-status">Upload replaces the current thumbnail. 16:9 (1600×900) works best.</span></div></div><div class="afield"><span class="afield-label">Downloadable pack <small>optional · ZIP, PDF, MP4, PSD, etc. · max 50 MB</small></span><input type="file" accept=".zip,.pdf,.rar,.7z,.mp4,.mov,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.pptx,.txt,.psd,.aep,.prproj,.drp" data-upload-kind="pack" data-editor-upload="downloadUrl"><input type="hidden" name="downloadUrl" value="${esc(it.downloadUrl || '')}"><div class="upload-row"><div class="upload-preview" id="ed-download-preview">${dlPreview}</div><span class="upload-status">Shown as a download button in the case-study popup.</span></div></div></div>
    <div class="check-grid"><label class="check-row"><input type="checkbox" name="featured" ${it.featured ? 'checked' : ''}><span><strong>Featured project</strong><small>Large card spanning the full grid width.</small></span></label><label class="check-row"><input type="checkbox" name="visible" ${it.visible !== false ? 'checked' : ''}><span><strong>Visible on site</strong><small>Uncheck to keep it as a private draft.</small></span></label></div>
    <div class="editor-actions"><button class="abtn primary lg" type="submit">${edit.id ? 'Save project' : 'Publish project'}</button></div></form></div>`;
}

/* --------------------------------- SHOWREEL -------------------------------- */
function showreelTab() {
  const r = A.data.settings.reel; const fileLabel = r.fileUrl ? `<a href="${esc(r.fileUrl)}" target="_blank" rel="noopener">${esc(r.fileUrl.split('/').pop())}</a>` : 'None yet';
  return `${pageHead('Showreel', 'Use a YouTube or Vimeo link, a direct video link, or upload your own reel file. Uploaded files win when “Uploaded file” is selected.')}
  <form id="showreel-form"><div class="admin-card"><div class="card-title-row"><h3>Reel source</h3><span class="sub">ONE REEL, EVERYWHERE</span></div>
    <div class="form-grid"><div class="afield"><label for="sr-source">Use this source</label><select id="sr-source" data-reel-field="source"><option value="file" ${r.source === 'file' ? 'selected' : ''}>Uploaded reel file</option><option value="link" ${r.source === 'link' ? 'selected' : ''}>YouTube / Vimeo / video link</option></select></div><div class="afield"><label for="sr-url">Reel link <small>YouTube, Vimeo, or direct .mp4 link</small></label><input id="sr-url" type="text" data-reel-field="url" value="${esc(r.url || '')}" placeholder="https://www.youtube.com/watch?v=..."></div><div class="afield"><label for="sr-title">Reel title</label><input id="sr-title" type="text" data-reel-field="title" value="${esc(r.title || '')}" maxlength="140"></div><div class="afield"><label for="sr-duration">Duration label</label><input id="sr-duration" type="text" data-reel-field="duration" value="${esc(r.duration || '')}" maxlength="20" placeholder="00:00:32"></div></div>
    <div class="afield"><label for="sr-sub">Reel subtitle / caption</label><input id="sr-sub" type="text" data-reel-field="subtitle" value="${esc(r.subtitle || '')}" maxlength="400"></div>
    <div class="form-grid"><div class="afield"><span class="afield-label">Upload reel video <small>MP4, WebM, MOV or OGV · max 50 MB</small></span><input type="file" accept="video/mp4,video/webm,video/quicktime,video/ogg" data-upload-kind="reel" data-reel-auto="fileUrl"><div class="upload-row"><span class="upload-status" data-upload-status>Current file: ${fileLabel}</span></div><div class="hint">Uploads save straight away and select “Uploaded reel file”. Keep it short and compressed for fast play.</div></div><div class="afield"><span class="afield-label">Upload cover image <small>PNG, JPG, WEBP, GIF or AVIF · max 50 MB</small></span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" data-upload-kind="poster" data-reel-auto="poster"><div class="upload-row"><div class="upload-preview">${r.poster ? `<img src="${esc(r.poster)}" alt="">` : 'NO COVER'}</div><span class="upload-status" data-upload-status>Current cover: ${r.poster ? esc(r.poster.split('/').pop()) : 'none'}</span></div><div class="hint">Shown before play in the hero, the showreel section and the popup.</div></div></div>
    <div class="save-bar" style="margin-bottom:0"><div class="save-info">Saving updates the hero play button, the showreel section and the reel popup.</div><div class="save-bar-actions"><button class="abtn primary lg" type="submit">Save showreel</button></div></div>
  </div></form>`;
}

/* ---------------------------- SERVICES & PRICING --------------------------- */
function servicesTab() {
  const edit = A.editor && ['services', 'pricing', 'process'].includes(A.editor.type) ? A.editor : null; const editor = edit ? collectionEditor(edit) : '';
  const svc = A.data.services.map((v, i) => `<div class="a-item"><div class="item-main"><div class="item-title">${esc(v.title)} ${v.visible ? '' : '<span class="badge muted">HIDDEN</span>'}${v.price ? `<span class="badge accent">FROM ${esc(v.price)}</span>` : ''}</div><div class="item-text">${esc(v.description)}</div><div class="item-meta">${v.features?.length ? v.features.map(esc).join(' · ') : 'No feature tags'}</div></div><div class="item-actions">${moveButtons('services', v.id, i, A.data.services.length)}<button class="abtn sm" type="button" data-action="toggle" data-col="services" data-id="${v.id}" data-field="visible" data-value="${v.visible ? '0' : '1'}">${v.visible ? 'Hide' : 'Show'}</button>${editButtons('services', v.id, v.title)}</div></div>`).join('') || '<div class="empty-admin">No services yet. Add what you do and a starting price.</div>';
  const pr = A.data.pricing.map((v, i) => `<div class="a-item"><div class="item-main"><div class="item-title">${esc(v.name)} ${v.featured ? '<span class="badge accent">POPULAR</span>' : ''}${v.visible ? '' : '<span class="badge muted">HIDDEN</span>'}<span class="badge live">${esc(v.price)}${v.period ? ' ' + esc(v.period) : ''}</span></div><div class="item-meta">${esc(v.delivery || 'No delivery text')}${v.badge ? ' · ' + esc(v.badge) : ''} · ${v.features?.length || 0} features</div><div class="item-text">${esc(v.description)}</div></div><div class="item-actions">${moveButtons('pricing', v.id, i, A.data.pricing.length)}<button class="abtn sm ${v.featured ? 'green' : ''}" type="button" data-action="toggle" data-col="pricing" data-id="${v.id}" data-field="featured" data-value="${v.featured ? '0' : '1'}">${v.featured ? 'Unfeature' : 'Make popular'}</button><button class="abtn sm" type="button" data-action="toggle" data-col="pricing" data-id="${v.id}" data-field="visible" data-value="${v.visible ? '0' : '1'}">${v.visible ? 'Hide' : 'Show'}</button>${editButtons('pricing', v.id, v.name)}</div></div>`).join('') || '<div class="empty-admin">No packages yet. Add three clear tiers with a price and delivery time.</div>';
  const proc = A.data.process.map((v, i) => `<div class="a-item"><div class="item-main"><div class="item-title">${pad(i + 1)}. ${esc(v.title)}</div><div class="item-text">${esc(v.description)}</div></div><div class="item-actions">${moveButtons('process', v.id, i, A.data.process.length)}${editButtons('process', v.id, v.title)}</div></div>`).join('') || '<div class="empty-admin">No process steps yet. Three or four clear steps work best.</div>';
  return `${pageHead('Services &amp; pricing', 'Edit what you sell, your three packages and the simple process clients follow from first message to final file.')}${editor}
    <div class="admin-card"><div class="card-title-row"><h3>Services</h3><button class="abtn primary" type="button" data-action="new" data-col="services">+ Add service</button></div><div class="a-list">${svc}</div></div>
    <div class="admin-card"><div class="card-title-row"><h3>Pricing packages</h3><button class="abtn primary" type="button" data-action="new" data-col="pricing">+ Add package</button></div><div class="a-list">${pr}</div></div>
    <div class="admin-card"><div class="card-title-row"><h3>Process steps</h3><button class="abtn primary" type="button" data-action="new" data-col="process">+ Add step</button></div><div class="a-list">${proc}</div></div>`;
}
function moveButtons(col, id, i, len) { return `<button class="abtn icon" type="button" data-action="move" data-col="${col}" data-id="${id}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="abtn icon" type="button" data-action="move" data-col="${col}" data-id="${id}" data-dir="1" ${i === len - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>`; }
function editButtons(col, id, name) { return `<button class="abtn sm" type="button" data-action="edit" data-col="${col}" data-id="${id}">Edit</button><button class="abtn sm danger" type="button" data-action="delete" data-col="${col}" data-id="${id}" data-name="${esc(name)}">Delete</button>`; }
function linesToArr(v) { return String(v || '').split(/[\n,]+/).map((x) => x.trim()).filter(Boolean); }
function collectionEditor(edit) {
  const type = edit.type, it = edit.item || DEFAULT_ITEM[type]; let fields = '', title = '';
  if (type === 'services') { title = edit.id ? 'Edit service' : 'Add service'; fields = `<div class="form-grid"><div class="afield"><label for="ed-title">Service name</label><input id="ed-title" name="title" type="text" value="${esc(it.title || '')}" required maxlength="120" placeholder="e.g. Short-Form Editing"></div><div class="afield"><label for="ed-price">Starting price</label><input id="ed-price" name="price" type="text" value="${esc(it.price || '')}" maxlength="40" placeholder="e.g. ₹2,999"></div><div class="afield"><label for="ed-icon">Index / icon label <small>e.g. 01</small></label><input id="ed-icon" name="icon" type="text" value="${esc(it.icon || '')}" maxlength="12" placeholder="01"></div></div><div class="afield"><label for="ed-desc">Description</label><textarea id="ed-desc" name="description" maxlength="1500">${esc(it.description || '')}</textarea></div><div class="afield"><label for="ed-features">Feature tags <small>comma or new line</small></label><textarea id="ed-features" name="features">${esc((it.features || []).join('\n'))}</textarea></div><label class="check-row"><input type="checkbox" name="visible" ${it.visible !== false ? 'checked' : ''}><span><strong>Visible on site</strong><small>Uncheck to hide this service card.</small></span></label>`; }
  else if (type === 'pricing') { title = edit.id ? 'Edit package' : 'Add package'; fields = `<div class="form-grid three"><div class="afield"><label for="ed-name">Package name</label><input id="ed-name" name="name" type="text" value="${esc(it.name || '')}" required maxlength="80" placeholder="e.g. CREATOR PACK"></div><div class="afield"><label for="ed-price">Price</label><input id="ed-price" name="price" type="text" value="${esc(it.price || '')}" required maxlength="40" placeholder="₹14,999"></div><div class="afield"><label for="ed-period">Billing period</label><input id="ed-period" name="period" type="text" value="${esc(it.period || '')}" maxlength="40" placeholder="/ month"></div></div><div class="form-grid three"><div class="afield"><label for="ed-badge">Badge <small>optional</small></label><input id="ed-badge" name="badge" type="text" value="${esc(it.badge || '')}" maxlength="40" placeholder="MOST POPULAR"></div><div class="afield span-2"><label for="ed-delivery">Delivery time</label><input id="ed-delivery" name="delivery" type="text" value="${esc(it.delivery || '')}" maxlength="160" placeholder="First cut in 48 hours"></div></div><div class="afield"><label for="ed-desc">Short description</label><textarea id="ed-desc" name="description" maxlength="1000">${esc(it.description || '')}</textarea></div><div class="afield"><label for="ed-features">What's included <small>one feature per line</small></label><textarea id="ed-features" name="features" class="tall">${esc((it.features || []).join('\n'))}</textarea></div><div class="check-grid"><label class="check-row"><input type="checkbox" name="featured" ${it.featured ? 'checked' : ''}><span><strong>Highlight as most popular</strong><small>Dark card with accent button.</small></span></label><label class="check-row"><input type="checkbox" name="visible" ${it.visible !== false ? 'checked' : ''}><span><strong>Visible on site</strong><small>Uncheck to hide this package.</small></span></label></div>`; }
  else { title = edit.id ? 'Edit step' : 'Add step'; fields = `<div class="afield"><label for="ed-title">Step title</label><input id="ed-title" name="title" type="text" value="${esc(it.title || '')}" required maxlength="100" placeholder="e.g. Send the brief"></div><div class="afield"><label for="ed-desc">Step description</label><textarea id="ed-desc" name="description" maxlength="1200">${esc(it.description || '')}</textarea></div>`; }
  return `<div class="editor-panel" id="editor-panel"><div class="editor-head"><h3>${title}</h3><button class="abtn sm" type="button" data-action="cancel-editor">✕ Close</button></div><form id="editor-form" data-type="${type}">${fields}<div class="editor-actions"><button class="abtn primary lg" type="submit">${edit.id ? 'Save changes' : 'Add to site'}</button></div></form></div>`;
}

/* ---------------------------- file + AI handlers --------------------------- */
async function handleFileUpload(input) {
  const kind = input.dataset.uploadKind; const file = input.files && input.files[0]; if (!file) return; const field = input.closest('.afield'); const status = field?.querySelector('.upload-status'); const setStatus = (m, cls = '') => { if (status) { status.textContent = m; status.className = 'upload-status ' + cls; } };
  if (file.size > 50 * 1024 * 1024) { setStatus('File is too large. Max 50 MB per file.', 'err'); toast('File is too large. The limit is 50 MB per file.', true); input.value = ''; return; }
  try {
    if (input.dataset.editorUpload) {
      const target = input.dataset.editorUpload; setStatus('Uploading…'); const res = await uploadFile(kind, file); const form = input.closest('form'); if (form && form.elements[target]) form.elements[target].value = res.url;
      if (target === 'thumbUrl') { const p = $('#ed-thumb-preview'); if (p) p.innerHTML = `<img src="${esc(res.url)}" alt="">`; } else { const p = $('#ed-download-preview'); if (p) p.textContent = res.name.slice(0, 22); }
      setStatus('Uploaded. Save the project to publish.', 'ok'); input.value = ''; return;
    }
    if (input.dataset.reelAuto) {
      const target = input.dataset.reelAuto; setStatus('Uploading…'); const res = await uploadFile(kind, file); const base = clone(A.data.settings);
      if (target === 'fileUrl') { base.reel.fileUrl = res.url; base.reel.fileKey = res.key; base.reel.source = 'file'; } else base.reel.poster = res.url;
      setStatus('Saving…'); const saved = await api('/api/admin/settings', { method: 'PUT', body: base }); A.data.settings = saved.settings; notifyPublic();
      const srcSel = $('[data-reel-field="source"]'); if (srcSel && target === 'fileUrl') srcSel.value = 'file';
      const preview = field?.querySelector('.upload-preview'); if (preview && target === 'poster') preview.innerHTML = `<img src="${esc(res.url)}" alt="">`;
      setStatus(target === 'fileUrl' ? `Saved. Using ${res.name}.` : 'Saved. New cover image is live.', 'ok'); toast('Saved. The site is updated.'); input.value = ''; return;
    }
    if (input.dataset.uploadTarget === 'logoImage') {
      setStatus('Uploading…'); const res = await uploadFile('logo', file); const hidden = $('[data-skey="logoImage"]'); if (hidden) hidden.value = res.url; const p = $('#logo-preview'); if (p) p.innerHTML = `<img src="${esc(res.url)}" alt="">`; setStatus('Uploaded. Click “Save changes” to publish.', 'ok'); input.value = ''; return;
    }
    if (input.dataset.uploadTarget === 'cursor-image-url' || input.dataset.uploadTarget === 'scrollbar-image-url') {
      const isCursor = input.dataset.uploadTarget === 'cursor-image-url'; const hidden = document.getElementById(input.dataset.uploadTarget); setStatus('Uploading…'); const res = await uploadFile(kind, file); if (hidden) hidden.value = res.url;
      const targetId = isCursor ? 'cursor-upload-preview' : 'scroll-upload-preview'; const p = document.getElementById(targetId); if (p) p.innerHTML = `<img src="${esc(res.url)}" alt="">`;
      const styleId = isCursor ? 'cursor-style' : 'scrollbar-style'; const styleEl = document.getElementById(styleId); if (styleEl) styleEl.value = 'custom'; const scope = isCursor ? '[data-action="cursor-preset"]' : '[data-action="scroll-preset"]'; $$(scope).forEach((b) => b.classList.toggle('active', b.dataset.style === 'custom'));
      if (isCursor) { A.drafts.cursor = { style: 'custom', imageUrl: res.url }; updateCursorPreview(); } else { A.drafts.scrollbar = { style: 'custom', imageUrl: res.url }; }
      setStatus(`Uploaded. Click “Save ${isCursor ? 'pointer' : 'scrollbar'}” to publish.`, 'ok'); input.value = ''; return;
    }
    if (input.dataset.uploadKind === 'og') {
      const st = $('#og-status'); const setOg = (m, cls = '') => { if (st) { st.textContent = m; st.className = 'upload-status ' + cls; } }; setOg('Uploading…');
      let tip = ''; try { const dims = await imageDims(file); if (dims.w !== 1200 || dims.h !== 630) tip = ` Tip: this image is ${dims.w}×${dims.h}; 1200×630 is ideal.`; } catch {}
      const res = await uploadFile('og', file); const next = clone(A.data.settings); const ti = $('#seo-title'), de = $('#seo-desc'); next.seo = { title: (ti?.value || '').trim(), description: (de?.value || '').trim(), ogImageUrl: res.url };
      setOg('Saving…'); const saved = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = saved.settings; notifyPublic(); updateOgPreviews(res.url); const hid = $('#og-image-url'); if (hid) hid.value = res.url; const pick = $('#og-file'); if (pick) pick.value = '';
      setOg('Saved. The site is updated.' + tip, 'ok'); toast('Saved. The site is updated.'); return;
    }
  } catch (e) { setStatus(e.message || 'Upload failed.', 'err'); toast(e.message || 'Upload failed.', true); input.value = ''; }
}
function imageDims(file) { return new Promise((res, rej) => { const img = new Image(); const u = URL.createObjectURL(file); img.onload = () => { res({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(u); }; img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Could not read image.')); }; img.src = u; }); }
function updateOgPreviews(url) { const bust = url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now(); ['og-image-preview', 'sp-img'].forEach((id) => { const el = document.getElementById(id); if (el) el.src = bust; }); }

function cursorCss(style, img, s) {
  const svg = (body, hx = 4, hy = 4) => `url("data:image/svg+xml,${encodeURIComponent(body)}") ${hx} ${hy}, auto`;
  if (style === 'crosshair') return 'crosshair'; if (style === 'cut') return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 2l22 12-9 2-4 10z" fill="${s.colors.accent}" stroke="${s.colors.ink}" stroke-width="2.5" stroke-linejoin="round"/></svg>`, 3, 2);
  if (style === 'play') return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="${s.colors.accent}" stroke="${s.colors.ink}" stroke-width="2.5"/><path d="M12 9l12 7-12 7z" fill="${s.colors.ink}"/></svg>`, 16, 16);
  if (style === 'logo') { const u = img || s.logoImage; return u ? `url("${u}") 4 4, auto` : svg(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" fill="${s.colors.ink}" stroke="${s.colors.accent}" stroke-width="2.5"/><text x="16" y="22" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="13" fill="${s.colors.highlight}" text-anchor="middle">${esc((s.logoMark || 'ZV').slice(0, 3))}</text></svg>`, 4, 4); }
  if (style === 'custom' && img) return `url("${img}") 4 4, auto`;
  return 'default';
}
function updateCursorPreview() {
  const s = A.data.settings; const styleEl = $('#cursor-style'), imgEl = $('#cursor-image-url'); if (!styleEl) return; const style = styleEl.value, img = imgEl?.value || ''; A.drafts.cursor = { style, imageUrl: img }; const demo = $('#cursor-demo'); if (demo) demo.style.cursor = cursorCss(style, img, s); const copy = $('#cursor-demo-copy'); if (copy) copy.textContent = `Previewing “${style === 'custom' ? 'My image' : style === 'logo' ? 'Logo pointer' : style}”. Hover the button or move around the page.`;
}

async function runAi(btn) {
  const ta = $('#ai-input'); const text = (ta?.value || '').trim(); if (!text) { toast('Type at least one order first.', true); ta?.focus(); return; }
  const orig = btn.textContent; btn.disabled = true; btn.textContent = 'Running...'; A.aiDraft = text;
  try {
    const res = await api('/api/admin/ai', { method: 'POST', body: { text } }); A.aiResults = res.results; A.aiDraft = ''; await reloadData(); notifyPublic(); renderTab(); window.scrollTo({ top: 0, behavior: 'auto' });
    const ok = res.results.filter((r) => r.ok).length; if (ok === res.results.length) toast('All orders done. The site is updated.'); else if (ok === 0) toast('No orders could be done. Read the log for details.', true); else toast(`${ok} of ${res.results.length} orders done. Read the log for details.`);
  } catch (e) { btn.disabled = false; btn.textContent = orig; toast(e.message || 'Could not run orders.', true); }
}

async function regenerateOg(btn) {
  await withSave(btn, async () => {
    const s = A.data.settings; const blob = await drawOg(s); const file = new File([blob], 'link-preview.png', { type: 'image/png' }); const up = await uploadFile('og', file);
    const ti = $('#seo-title'), de = $('#seo-desc'); const next = clone(s); next.seo = { title: (ti?.value ?? s.seo.title ?? '').trim(), description: (de?.value ?? s.seo.description ?? '').trim(), ogImageUrl: up.url };
    const saved = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = saved.settings; updateOgPreviews(up.url); const hid = $('#og-image-url'); if (hid) hid.value = up.url; const st = $('#og-status'); if (st) { st.textContent = 'Saved. The site is updated. New image generated from your name and logo.'; st.className = 'upload-status ok'; }
    const meta = document.querySelector('.og-image-meta span'); if (meta) meta.textContent = 'Custom image';
  });
}
async function drawOg(s) {
  try { await Promise.all([document.fonts.load('400 190px Anton'), document.fonts.load('700 24px "JetBrains Mono"'), document.fonts.load('500 15px "JetBrains Mono"')]); } catch {}
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d'); const C = s.colors;
  x.fillStyle = C.paper; x.fillRect(0, 0, 1200, 630);
  x.strokeStyle = C.ink; x.globalAlpha = .08; x.lineWidth = 1.5; for (let i = 70; i < 1200; i += 70) { if (i < 614) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 614); x.stroke(); } } x.globalAlpha = 1;
  x.fillStyle = C.ink; x.fillRect(0, 0, 1200, 16); x.fillStyle = C.accent; x.fillRect(0, 614, 1200, 16);
  // logo block
  let drewLogo = false;
  if (s.logoImage) { try { const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = s.logoImage; }); x.drawImage(img, 48, 48, 96, 96); x.strokeStyle = C.ink; x.lineWidth = 4; x.strokeRect(48, 48, 96, 96); drewLogo = true; } catch {} }
  if (!drewLogo) { x.fillStyle = C.ink; x.fillRect(48, 48, 96, 96); x.fillStyle = C.highlight; x.font = '400 58px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText((s.logoMark || 'ZV').slice(0, 3), 96, 120); }
  x.textAlign = 'left'; x.fillStyle = C.ink; x.font = '700 24px "JetBrains Mono", monospace'; x.fillText(s.siteName.toUpperCase().slice(0, 26), 166, 90);
  x.fillStyle = C.ink; x.globalAlpha = .72; x.font = '500 14px "JetBrains Mono", monospace'; x.fillText('PREMIUM VIDEO EDITING / PORTFOLIO', 166, 120); x.globalAlpha = 1;
  // badge
  x.fillStyle = C.accent; x.fillRect(906, 62, 246, 58); x.strokeStyle = C.ink; x.lineWidth = 5; x.strokeRect(906, 62, 246, 58); x.fillStyle = C.ink; x.font = '700 23px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.fillText('VIDEO EDITOR', 1029, 99);
  // play circle
  const cx = 980, cy = 365, r = 184; x.fillStyle = C.accent; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = C.ink; x.lineWidth = 8; x.stroke(); x.fillStyle = C.highlight; x.beginPath(); x.moveTo(942, 270); x.lineTo(1088, 365); x.lineTo(942, 460); x.closePath(); x.fill(); x.strokeStyle = C.ink; x.lineWidth = 8; x.lineJoin = 'round'; x.stroke();
  // dotted arc
  x.strokeStyle = C.ink; x.lineWidth = 6; x.setLineDash([1, 15]); x.beginPath(); x.moveTo(742, 186); x.quadraticCurveTo(860, 120, 1120, 214); x.stroke(); x.setLineDash([]);
  // big name
  const words = s.siteName.trim().split(/\s+/); const line1 = words[0] || s.siteName, line2 = words.slice(1).join(' '); let size = 190; const fit = (text, maxW) => { size = 190; do { x.font = `400 ${size}px Anton, Impact, sans-serif`; if (x.measureText(text).width <= maxW) break; size -= 4; } while (size > 60); return size; };
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  let sz1 = fit(line1.toUpperCase(), 680); x.font = `400 ${sz1}px Anton, Impact, sans-serif`; x.fillStyle = C.ink; x.fillText(line1.toUpperCase(), 46, 342);
  if (line2) { let sz2 = fit(line2.toUpperCase(), 680); x.font = `400 ${sz2}px Anton, Impact, sans-serif`; x.strokeStyle = C.ink; x.lineWidth = 10; x.strokeText(line2.toUpperCase(), 46, 342 + sz2 * 0.86); x.fillStyle = C.accent; x.fillText(line2.toUpperCase(), 46, 342 + sz2 * 0.86); } else { x.fillStyle = C.accent; x.fillRect(48, 510, Math.max(200, x.measureText(line1.toUpperCase()).width * 0.62), 14); }
  // bottom
  x.strokeStyle = C.ink; x.lineWidth = 6; x.beginPath(); x.moveTo(540, 512); x.lineTo(1120, 512); x.stroke();
  x.fillStyle = C.ink; x.fillRect(760, 534, 420, 58); x.fillStyle = C.highlight; x.font = '500 15px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.fillText('TURN RAW FOOTAGE INTO ATTENTION', 970, 569);
  x.fillStyle = C.ink; x.textAlign = 'left'; x.font = '700 16px "JetBrains Mono", monospace'; x.fillText('SHORT-FORM EDITOR / YOUTUBE / REELS / SHORTS / ADS', 46, 570);
  return await new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
}

/* ---------------------------------- events --------------------------------- */
function onClick(e) {
  const t = e.target; let el;
  if ((el = t.closest('[data-admin-tab]'))) { const id = el.dataset.adminTab; closeSidebar(); const h = '#admin/' + id; if (location.hash === h || (id === 'settings' && location.hash === '#admin')) { A.tab = id; A.editor = null; A.renderedShell = false; renderShell(); renderTab(); window.scrollTo(0, 0); } else location.hash = h; return; }
  if ((el = t.closest('[data-admin-menu-open]'))) { openSidebar(); return; }
  if (t.closest('[data-admin-menu-close]') || t.closest('[data-admin-scrim]')) { closeSidebar(); return; }
  if (t.closest('[data-admin-logout]')) { logout(); return; }
  if (!(el = t.closest('[data-action]'))) return; const action = el.dataset.action; const col = el.dataset.col || '';
  if (action === 'toggle-pw') { const inp = $('#admin-password'); if (inp) { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; el.textContent = show ? 'Hide' : 'Show'; } return; }
  if (action === 'new') { A.editor = { type: col, item: clone(DEFAULT_ITEM[col]) }; filterClose(); renderTab(); window.scrollTo({ top: 0, behavior: 'auto' }); return; }
  if (action === 'cancel-editor') { A.editor = null; renderTab(); return; }
  if (action === 'edit') { const item = (A.data[col] || []).find((x) => x.id === Number(el.dataset.id)); if (item) { A.editor = { type: col, id: item.id, item: clone(item) }; renderTab(); window.scrollTo({ top: 0, behavior: 'auto' }); } return; }
  if (action === 'delete') { actDelete(col, Number(el.dataset.id), el.dataset.name || 'this item'); return; }
  if (action === 'move') { actMove(col, Number(el.dataset.id), Number(el.dataset.dir)); return; }
  if (action === 'toggle') { actToggle(col, Number(el.dataset.id), el.dataset.field, el.dataset.value === '1'); return; }
  if (action === 'stop-all-offers') { actStopOffers(); return; }
  if (action === 'msg-filter') { A.msgFilter = el.dataset.status || 'all'; renderTab(); return; }
  if (action === 'msg') { actMessage(Number(el.dataset.id), el.dataset.msgAction); return; }
  if (action === 'sub-delete') { actSubDelete(Number(el.dataset.id), el.dataset.email || ''); return; }
  if (action === 'cursor-preset') { const st = el.dataset.style; const hid = $('#cursor-style'); if (hid) hid.value = st; $$('[data-action="cursor-preset"]').forEach((b) => b.classList.toggle('active', b.dataset.style === st)); updateCursorPreview(); return; }
  if (action === 'scroll-preset') { const st = el.dataset.style; const hid = $('#scrollbar-style'); if (hid) hid.value = st; $$('[data-action="scroll-preset"]').forEach((b) => b.classList.toggle('active', b.dataset.style === st)); A.drafts.scrollbar = { style: st, imageUrl: $('#scrollbar-image-url')?.value || '' }; return; }
  if (action === 'regen-og') { regenerateOg(el); return; }
  if (action === 'ai-example') { const ta = $('#ai-input'); if (ta) { ta.value = el.textContent.trim(); A.aiDraft = ta.value; ta.focus(); } return; }
  if (action === 'ai-run') { runAi(el); return; }
}
function filterClose() {}
async function actDelete(col, id, name) { if (!confirm(`Delete “${name}”? This cannot be undone.`)) return; try { await api(`/api/admin/${COL_ENDPOINT[col]}/${id}`, { method: 'DELETE' }); await reloadData(); notifyPublic(); toast('Deleted. The site is updated.'); renderTab(); if (A.tab === 'messages') A.msgFilter = A.msgFilter || 'all'; } catch (e) { toast(e.message || 'Could not delete.', true); } }
async function actMove(col, id, dir) { const list = A.data[col] || []; const i = list.findIndex((x) => x.id === id); const j = i + dir; if (i < 0 || j < 0 || j >= list.length) return; const ids = list.map((x) => x.id); [ids[i], ids[j]] = [ids[j], ids[i]]; try { await api(`/api/admin/${COL_ENDPOINT[col]}/reorder`, { method: 'POST', body: { ids } }); await reloadData(); notifyPublic(); toast('Saved. The site is updated.'); renderTab(); } catch (e) { toast(e.message || 'Could not reorder.', true); } }
async function actToggle(col, id, field, val) { try { const body = { [field]: val }; if (col === 'offers' && field === 'active' && val) { const o = A.data.offers.find((x) => x.id === id); if (o && o.expired) body.endsAt = new Date(Date.now() + 7 * 86400000).toISOString(); } await api(`/api/admin/${COL_ENDPOINT[col]}/${id}`, { method: 'PUT', body }); await reloadData(); notifyPublic(); toast('Saved. The site is updated.'); renderTab(); } catch (e) { toast(e.message || 'Could not update.', true); } }
async function actStopOffers() { if (!confirm('Stop all offers? The offer bar and popup will hide from the site.')) return; try { await api('/api/admin/offers/stop-all', { method: 'POST' }); await reloadData(); notifyPublic(); toast('All offers stopped. The site is updated.'); renderTab(); } catch (e) { toast(e.message || 'Could not stop offers.', true); } }
async function actMessage(id, what) { if (what === 'delete' && !confirm('Delete this message? This cannot be undone.')) return; try { if (what === 'delete') await api(`/api/admin/messages/${id}`, { method: 'DELETE' }); else await api(`/api/admin/messages/${id}`, { method: 'PUT', body: { status: what === 'client' ? 'client' : 'read' } }); await reloadData(); toast(what === 'delete' ? 'Message deleted.' : what === 'client' ? 'Marked as client.' : 'Marked as read.'); renderShell(); renderTab(); } catch (e) { toast(e.message || 'Could not update message.', true); } }
async function actSubDelete(id, email) { if (!confirm(`Remove ${email} from subscribers?`)) return; try { await api(`/api/admin/subscribers/${id}`, { method: 'DELETE' }); await reloadData(); toast('Subscriber removed.'); renderTab(); } catch (e) { toast(e.message || 'Could not remove subscriber.', true); } }
function onInput(e) {
  const t = e.target; if (t.id === 'ai-input') { A.aiDraft = t.value; return; }
  if (t.dataset && t.dataset.skey && t.dataset.skey.startsWith('colors.')) { const code = t.closest('.afield')?.querySelector('[data-hex-for]'); if (code) code.textContent = String(t.value).toUpperCase(); return; }
  if (t.id === 'seo-title') { const v = t.value.slice(0, 90); const c = $('#seo-title-count'); if (c) c.textContent = `${v.length}/90`; const p = $('#sp-title'); if (p) p.textContent = v || A.data.settings.siteName; return; }
  if (t.id === 'seo-desc') { const v = t.value.slice(0, 220); const c = $('#seo-desc-count'); if (c) c.textContent = `${v.length}/220`; const p = $('#sp-desc'); if (p) p.textContent = v || A.data.settings.pitch; return; }
}
function onChange(e) { const t = e.target; if (t.matches && t.matches('input[type="file"][data-upload-kind]')) handleFileUpload(t); }
async function onSubmit(e) {
  const form = e.target; e.preventDefault(); const btn = form.querySelector('button[type="submit"]');
  if (form.id === 'login-form') { handleLogin(form); return; }
  if (form.id === 'settings-form') { await withSave(btn, async () => { const next = gatherSettings(form); const res = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = res.settings; A.drafts = { cursor: null, scrollbar: null }; }); return; }
  if (form.id === 'password-form') {
    const cur = form.elements.current.value, next = form.elements.next.value, cf = form.elements.confirm.value; if (next.length < 8) { toast('New password must be at least 8 characters.', true); return; } if (next !== cf) { toast('The new passwords do not match.', true); return; }
    const res = await withSave(btn, async () => { await api('/api/admin/password', { method: 'POST', body: { currentPassword: cur, newPassword: next } }); form.reset(); }); if (res !== null) form.reset(); return;
  }
  if (form.id === 'editor-form') {
    const type = form.dataset.type; const body = {};
    switch (type) {
      case 'projects': body.title = form.elements.title.value.trim(); body.category = form.elements.category.value.trim() || 'Reels'; body.price = form.elements.price.value.trim(); body.result = form.elements.result.value.trim(); body.tools = linesToArr(form.elements.tools.value); body.description = form.elements.description.value.trim(); body.videoUrl = form.elements.videoUrl.value.trim(); body.watchUrl = form.elements.watchUrl.value.trim(); body.thumbUrl = form.elements.thumbUrl.value.trim(); body.downloadUrl = form.elements.downloadUrl.value.trim(); body.featured = form.elements.featured.checked; body.visible = form.elements.visible.checked; if (!body.title) return toast('Project needs a title.', true); break;
      case 'services': body.title = form.elements.title.value.trim(); body.price = form.elements.price.value.trim(); body.icon = form.elements.icon.value.trim(); body.description = form.elements.description.value.trim(); body.features = linesToArr(form.elements.features.value); body.visible = form.elements.visible.checked; if (!body.title) return toast('Service needs a name.', true); break;
      case 'pricing': body.name = form.elements.name.value.trim(); body.price = form.elements.price.value.trim(); body.period = form.elements.period.value.trim(); body.badge = form.elements.badge.value.trim(); body.delivery = form.elements.delivery.value.trim(); body.description = form.elements.description.value.trim(); body.features = linesToArr(form.elements.features.value); body.featured = form.elements.featured.checked; body.visible = form.elements.visible.checked; if (!body.name) return toast('Package needs a name.', true); if (!body.price) return toast('Package needs a price.', true); break;
      case 'process': body.title = form.elements.title.value.trim(); body.description = form.elements.description.value.trim(); if (!body.title) return toast('Step needs a title.', true); break;
      case 'reviews': body.name = form.elements.name.value.trim(); body.role = form.elements.role.value.trim(); body.company = form.elements.company.value.trim(); body.quote = form.elements.quote.value.trim(); body.rating = Number(form.elements.rating.value) || 5; body.visible = form.elements.visible.checked; if (!body.name) return toast('Review needs a client name.', true); if (!body.quote) return toast('Review needs a quote.', true); break;
      case 'faqs': body.question = form.elements.question.value.trim(); body.answer = form.elements.answer.value.trim(); if (!body.question) return toast('FAQ needs a question.', true); break;
      case 'offers': body.title = form.elements.title.value.trim(); body.discount = form.elements.discount.value.trim(); body.text = form.elements.text.value.trim(); body.endsAt = fromLocalInput(form.elements.endsAt.value); body.active = form.elements.active.checked; if (!body.title) return toast('Offer needs a title.', true); break;
      default: return;
    }
    const edit = A.editor; if (!edit) return; const id = edit.id;
    const res = await withSave(btn, async () => { await api(`/api/admin/${COL_ENDPOINT[type]}${id ? '/' + id : ''}`, { method: id ? 'PUT' : 'POST', body }); await reloadData(); });
    if (res !== null) { A.editor = null; renderTab(); window.scrollTo({ top: 0, behavior: 'auto' }); } return;
  }
  if (form.id === 'showreel-form') { await withSave(btn, async () => { const next = clone(A.data.settings); const g = (k) => form.querySelector(`[data-reel-field="${k}"]`)?.value.trim() || ''; next.reel = { ...next.reel, source: g('source') === 'link' ? 'link' : 'file', url: g('url'), title: g('title'), subtitle: g('subtitle'), duration: g('duration') }; const res = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = res.settings; }); return; }
  if (form.id === 'broadcast-form') {
    const subject = form.elements.subject.value.trim(), message = form.elements.message.value.trim(); if (subject.length < 2) return toast('Add a subject for the email.', true); if (message.length < 5) return toast('Write a short message for your subscribers.', true);
    const orig = btn.textContent; btn.disabled = true; btn.textContent = 'Sending...';
    try { const res = await api('/api/admin/broadcast', { method: 'POST', body: { subject, message } }); await reloadData(); renderTab(); if (res.failed) toast(res.sent ? `Sent to ${res.sent} of ${res.recipients}. ${res.error}` : (res.error || 'Broadcast could not be sent.'), true); else toast(`Broadcast sent to ${res.sent} subscriber${res.sent === 1 ? '' : 's'}.`); } catch (e) { btn.disabled = false; btn.textContent = orig; toast(e.message || 'Broadcast could not be sent.', true); }
    return;
  }
  if (form.id === 'cursor-form') { await withSave(btn, async () => { const next = clone(A.data.settings); next.cursor = { style: form.elements.style.value || 'default', imageUrl: form.elements.imageUrl.value || '' }; const res = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = res.settings; A.drafts.cursor = null; }); return; }
  if (form.id === 'scrollbar-form') { await withSave(btn, async () => { const next = clone(A.data.settings); next.scrollbar = { style: form.elements.style.value || 'default', imageUrl: form.elements.imageUrl.value || '' }; const res = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = res.settings; A.drafts.scrollbar = null; }); return; }
  if (form.id === 'preview-form') { await withSave(btn, async () => { const next = clone(A.data.settings); next.seo = { title: form.elements.title.value.trim().slice(0, 90), description: form.elements.description.value.trim().slice(0, 220), ogImageUrl: $('#og-image-url')?.value || '' }; const res = await api('/api/admin/settings', { method: 'PUT', body: next }); A.data.settings = res.settings; }); return; }
}

/* ---------------------------------- mount ---------------------------------- */
function attachRootHandlers() { if (!A.root) return; A.root.onclick = onClick; A.root.onsubmit = onSubmit; A.root.oninput = onInput; A.root.onchange = onChange; }
export async function mountAdmin(root) {
  ensureStyles(); A.root = root; root.hidden = false; attachRootHandlers();
  const fresh = !root.firstChild; const hashTab = tabFromHash();
  if (A.token && fresh) {
    root.innerHTML = `<div class="boot"><div class="boot-mark">ZV</div><p class="mono">OPENING DASHBOARD…</p></div>`;
    try { await reloadData(); } catch (e) { if (!A.token) return; toast(e.message || 'Could not load dashboard data.', true); return; }
  }
  if (!A.token || !A.data) { renderLogin(); return; }
  const tabChanged = A.renderedShell && A.lastHashTab !== null && A.lastHashTab !== hashTab; const switched = hashTab !== A.tab || tabChanged;
  if (switched) { A.editor = null; A.lastHashTab = hashTab; try { await reloadData(); } catch (e) { if (!A.token) return; } }
  A.tab = hashTab; if (!A.renderedShell || !root.querySelector('#admin-content')) { renderShell(); renderTab(); } else if (switched) { renderShell(); renderTab(); window.scrollTo(0, 0); }
  A.lastHashTab = hashTab;
}
