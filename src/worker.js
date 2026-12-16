/**
 * Zainverse Edits — portfolio Worker
 * Static assets are served by the ASSETS binding. This Worker owns:
 *   /api/*    JSON API, contact form, auth, uploads, admin CRUD and the offline "Ask AI" editor
 *   /files/*  R2 file delivery with range support
 *   /         index.html with dynamic Open Graph + Twitter link-preview tags
 */

/* -------------------------------------------------------------------------- */
/*                              default content                               */
/* -------------------------------------------------------------------------- */
function defaultSettings() {
  return {
    siteName: 'ZAINVERSE EDITS',
    logoMark: 'ZV',
    logoImage: '',
    heroKicker: 'INDEPENDENT VIDEO EDITOR · 8 YEARS IN THE CUT',
    pitch: 'I turn raw footage into scroll-stopping videos that get watched, shared and remembered.',
    heroSub: 'Short-form editing for YouTube, Reels, Shorts and paid ads. Sharp hooks, clean sound, punchy pacing — built to hold attention and move numbers.',
    aboutTitle: 'Not just cuts. Momentum.',
    aboutText: "I'm Zain — a video editor who thinks like a strategist and cuts like a drummer. For eight years I've helped creators and brands turn good ideas into videos people actually finish.\n\nEvery edit starts with one question: what will make someone stop scrolling? From the first frame to the final sound cue, I build for retention, clarity and action.",
    availability: 'Available for work · 2 slots open',
    limitedSlotsText: '2 editing slots open this month',
    limitedSlotsSub: 'First come, first cut. Send your brief today and get a reply within 2 hours.',
    replyPromise: 'I reply to every brief within 2 hours, 7 days a week.',
    stats: { videos: '240+', views: '18M+', clients: '42' },
    buttons: {
      hireMe: 'Hire me', bookSlot: 'Book a slot', watchShowreel: 'Play showreel', viewWork: 'See selected work',
      sendBrief: 'Send project brief', bookThis: 'Book this', subscribe: 'Join list', claimOffer: 'Claim offer',
      watchNow: 'Watch now', downloadPack: 'Download project pack', backToTop: 'Back to top', viewAll: 'View all work'
    },
    sectionText: {
      workKicker: '(01) SELECTED WORK', workTitle: 'WORK THAT HOLDS THE SCROLL', workSub: 'Six recent edits across Reels, YouTube and paid social. Open any case study for the cut, the tools and the result.',
      showreelKicker: '(02) THE SHOWREEL', showreelTitle: '32 SECONDS. EVERYTHING I DO.', showreelSub: 'Hooks, pacing, sound design and motion — one tight cut that shows how I think.',
      servicesKicker: '(03) WHAT I DO', servicesTitle: 'BUILT FOR THE FEED. MADE TO LAST.', servicesSub: 'Pick the format. I bring the pace, polish and story.',
      pricingKicker: '(04) PACKAGES', pricingTitle: 'SIMPLE PRICING. SERIOUS OUTPUT.', pricingSub: 'No hidden edit fees. Pick a lane, send your footage, get a video that earns attention.',
      processKicker: '(05) HOW IT WORKS', processTitle: 'FROM BRIEF TO FINAL FILE.', processSub: 'Four clear steps. No chasing, no guesswork.',
      reviewsKicker: '(06) CLIENT REVIEWS', reviewsTitle: 'CREATORS AND BRANDS WHO PRESSED REPEAT.', reviewsSub: 'Words from the creators and teams who trusted me with their next upload.',
      faqKicker: '(07) FAQ', faqTitle: 'GOOD QUESTIONS. STRAIGHT ANSWERS.', faqSub: 'Everything you need before you send footage.',
      contactKicker: '(08) START A PROJECT', contactTitle: "LET'S MAKE YOUR NEXT VIDEO HIT.", contactSub: 'Tell me what you need, your budget and your deadline. I read every message myself and reply within 2 hours.'
    },
    contactEmail: 'hello@zainverseedits.com',
    whatsappNumber: '919876543210',
    whatsappMessage: "Hi Zainverse Edits, I have a project I'd like to discuss.",
    footerText: 'Short-form video editing that makes people stop, stay and buy.',
    footerNote: '© 2026 Zainverse Edits. Every frame earns its place.',
    socials: {
      youtube: 'https://www.youtube.com/@zainverseedits',
      instagram: 'https://www.instagram.com/zainverseedits',
      x: 'https://x.com/zainverseedits',
      linkedin: ''
    },
    colors: { accent: '#FF4A1C', highlight: '#D7FF3F', paper: '#F2EEE4', ink: '#11100D' },
    fontStyle: 'poster',
    toggles: { offerBar: true, limitedSlots: true, offerPopup: false, introAnimation: true, pageTransitions: true, filmGrain: true, lowEffects: false },
    reel: { source: 'file', url: '', fileUrl: '/media/showreel.mp4', fileKey: '', poster: '/assets/hero-reel.png', title: '2026 SHOWREEL', subtitle: '32 seconds of hooks, pacing, sound design and motion.', duration: '00:00:32' },
    seo: { title: 'ZAINVERSE EDITS — Short-Form Video Editor', description: 'Short-form video editing for YouTube, Reels, Shorts and paid ads. Hook-first edits, clean sound and fast delivery. See the work and book a slot.', ogImageUrl: '' },
    cursor: { style: 'default', imageUrl: '' },
    scrollbar: { style: 'default', imageUrl: '' }
  };
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'Reels', tools TEXT NOT NULL DEFAULT '[]', result TEXT NOT NULL DEFAULT '', price TEXT NOT NULL DEFAULT '', video_url TEXT NOT NULL DEFAULT '', watch_url TEXT NOT NULL DEFAULT '', thumb_url TEXT NOT NULL DEFAULT '', download_url TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS services (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', price TEXT NOT NULL DEFAULT '', icon TEXT NOT NULL DEFAULT '', features TEXT NOT NULL DEFAULT '[]', visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS pricing (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, price TEXT NOT NULL DEFAULT '', period TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', features TEXT NOT NULL DEFAULT '[]', delivery TEXT NOT NULL DEFAULT '', badge TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS process_steps (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', quote TEXT NOT NULL, rating INTEGER NOT NULL DEFAULT 5, visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS offers (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', discount TEXT NOT NULL DEFAULT '', ends_at TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, need TEXT NOT NULL, budget TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS subscribers (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS broadcasts (id INTEGER PRIMARY KEY AUTOINCREMENT, subject TEXT NOT NULL, body TEXT NOT NULL, recipients INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, error TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS files (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, kind TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ai_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, command TEXT NOT NULL, result TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL)`
];

/* -------------------------------------------------------------------------- */
/*                                  helpers                                   */
/* -------------------------------------------------------------------------- */
const enc = new TextEncoder();
const nowIso = () => new Date().toISOString();
const clone = (v) => JSON.parse(JSON.stringify(v));
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
const bad = (msg, status = 400) => json({ error: msg }, status);
const escapeHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const parseArr = (v) => { try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch { return []; } };
const toInt = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.round(n) : 0; };
const pad = (n) => String(n).padStart(2, '0');

function b64url(bytes) { let s = ''; const b = new Uint8Array(bytes); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function fromB64url(str) { const s = String(str).replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(s + '='.repeat((4 - s.length % 4) % 4)); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
function hexToBytes(hex) { const out = new Uint8Array(hex.length / 2); for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16); return out; }
function bytesToHex(bytes) { return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
function timingSafeEqual(a, b) { const x = String(a), y = String(b); let diff = x.length ^ y.length; for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0); return diff === 0; }
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }
async function sha256hex(text) { return bytesToHex(await crypto.subtle.digest('SHA-256', enc.encode(text))); }

/* -------------------------------------------------------------------------- */
/*                              database bootstrap                            */
/* -------------------------------------------------------------------------- */
async function derivePassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 100000, hash: 'SHA-256' }, key, 256);
  return b64url(bits);
}

async function getMeta(env, key) { const row = await env.DB.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first(); return row ? row.value : null; }
async function setMeta(env, key, value) { await env.DB.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, String(value)).run(); }

async function seedDatabase(env) {
  const now = nowIso();
  const settings = defaultSettings();
  await env.DB.prepare('INSERT OR IGNORE INTO settings (id, data, updated_at) VALUES (1, ?, ?)').bind(JSON.stringify(settings), now).run();

  const projects = [
    {
      title: 'The 7-Second Hook', category: 'Reels', tools: ['Premiere Pro', 'After Effects', 'Sound Design'], result: '2.4M views · 91K likes in 14 days', price: '', thumb_url: '/assets/work-hook.png', video_url: '/media/project-hook.mp4', watch_url: '/media/project-hook.mp4', download_url: '', featured: 1,
      description: 'A 38-second fitness reel rebuilt around one rule: earn the next second. I cut three hook variations, tightened the story to a 7-second open, and layered whooshes, hits and captions timed to the beat. The client posted it on a Tuesday. By Friday it was their most-watched reel of the year.'
    },
    {
      title: 'Founder Mode, Explained', category: 'YouTube', tools: ['Premiere Pro', 'DaVinci Resolve', 'Motion Graphics'], result: '412K views · 68% average view duration', price: '', thumb_url: '/assets/work-founder.png', video_url: '/media/project-founder.mp4', watch_url: '/media/project-founder.mp4', download_url: '', featured: 0,
      description: 'An 8-minute talking-head interview turned into a fast, clear YouTube essay. I removed 19 minutes of filler, built a cold open from the strongest 11 seconds, and added chapter cards, b-roll and animated stat callouts to hold attention past the three-minute drop-off.'
    },
    {
      title: 'Noise Cancelling, Proven', category: 'Ads', tools: ['Premiere Pro', 'After Effects', 'Meta Ads'], result: '3.1× ROAS · 1.8M paid views', price: '', thumb_url: '/assets/work-audio.png', video_url: '/media/project-audio.mp4', watch_url: '/media/project-audio.mp4', download_url: '/media/project-breakdown.pdf', featured: 0,
      description: 'A 30-second direct-response ad cut into 15, 10 and 6-second versions for testing. I led with the problem, made the product benefit visual by second four, and built a low-friction offer card for the close. The 15-second version became the brand’s best-performing cold-traffic creative.'
    },
    {
      title: 'Streak Starts Here', category: 'Shorts', tools: ['CapCut', 'Premiere Pro', 'Captions'], result: '890K views · 14K saves', price: '', thumb_url: '/assets/work-streak.png', video_url: '/media/project-streak.mp4', watch_url: '/media/project-streak.mp4', download_url: '', featured: 0,
      description: 'A study-app Shorts edit designed for sound-off viewing. Motion captions, a pattern interrupt every few seconds, and a punchy voiceover mix kept viewers through to the install prompt. The save rate was the highest of any organic post that quarter.'
    },
    {
      title: 'One Pan, Five Nights', category: 'Reels', tools: ['Premiere Pro', 'After Effects', 'Color'], result: '+63K followers in 30 days', price: '', thumb_url: '/assets/work-food.png', video_url: '/media/project-food.mp4', watch_url: '/media/project-food.mp4', download_url: '', featured: 0,
      description: 'A five-part recipe series for a food creator who wanted a signature look. I built a reusable template with snappy jump cuts, close-up sound design and a warm, contrasty grade. The series became the channel’s fastest-growing format and added 63K followers in its first month.'
    },
    {
      title: 'The 4AM Advantage', category: 'YouTube', tools: ['DaVinci Resolve', 'Premiere Pro', 'Sound Design'], result: '1.1M views · 48K new subscribers', price: '', thumb_url: '/assets/work-4am.png', video_url: '/media/project-4am.mp4', watch_url: '/media/project-4am.mp4', download_url: '', featured: 0,
      description: 'A 12-minute mini-documentary for a fitness coach. I structured the story around three morning routines, cut it with a cold open, a mid-video re-hook and a clean chapter system, then finished it with a cinematic grade and custom score mix. It brought 48K new subscribers in six weeks.'
    }
  ];
  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    await env.DB.prepare('INSERT INTO projects (title, description, category, tools, result, price, video_url, watch_url, thumb_url, download_url, featured, visible, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)').bind(p.title, p.description, p.category, JSON.stringify(p.tools), p.result, p.price, p.video_url, p.watch_url, p.thumb_url, p.download_url, p.featured, i + 1, now, now).run();
  }

  const services = [
    ['Short-Form Editing', 'Reels, Shorts and TikToks with hook-first pacing, beat-synced cuts, captions and sound design.', '₹2,999', '01', ['Up to 60 seconds', 'Hook + caption pass', '2 revision rounds']],
    ['Long-Form YouTube', 'Talking-head videos, podcasts and documentaries cut for retention from cold open to end screen.', '₹6,999', '02', ['Up to 15 minutes', 'B-roll + graphics', 'Chapters + thumbnail concept']],
    ['Paid Ad Creative', 'Direct-response ads and cutdowns built to test, learn and scale on Meta, YouTube and TikTok.', '₹8,999', '03', ['30s master + cutdowns', 'Offer cards + captions', 'Hook variations for testing']],
    ['Thumbnails & Motion', 'Click-worthy thumbnail concepts and clean motion graphics that match your edit.', '₹1,499', '04', ['2 thumbnail concepts', 'Motion titles + lower thirds', 'Source files on request']]
  ];
  for (let i = 0; i < services.length; i++) {
    const s = services[i];
    await env.DB.prepare('INSERT INTO services (title, description, price, icon, features, visible, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)').bind(s[0], s[1], s[2], s[3], JSON.stringify(s[4]), i + 1, now, now).run();
  }

  const pricing = [
    ['SINGLE CUT', '₹4,999', '/ project', 'One video, fully polished. Perfect for a launch, a big upload or testing my work.', ['1 video up to 3 minutes', '3 short cutdowns for Reels/Shorts', 'Hook-first edit, captions + sound design', 'Custom thumbnail concept', '2 rounds of revisions'], 'Delivered in 3 working days', '', 0],
    ['CREATOR PACK', '₹14,999', '/ month', 'A steady content engine for creators who post every week and want every video to hit.', ['8 short-form edits per month', 'Or 4 long-form edits + cutdowns', 'Custom thumbnails + captions', 'Hook variations + sound design', 'Priority 48-hour turnaround', '2 revision rounds per edit'], 'First cut in 48 hours', 'MOST POPULAR', 1],
    ['GROWTH STUDIO', '₹39,999', '/ month', 'A hands-on editing partner for brands and serious creators scaling paid and organic.', ['20 short-form or 8 long-form edits', '4 paid ad variations per month', 'Thumbnails + motion graphics', 'Content strategy call every 2 weeks', 'Private WhatsApp channel + 24h replies', 'Unlimited minor tweaks'], 'First cut in 24–48 hours', 'FOR BRANDS', 0]
  ];
  for (let i = 0; i < pricing.length; i++) {
    const p = pricing[i];
    await env.DB.prepare('INSERT INTO pricing (name, price, period, description, features, delivery, badge, featured, visible, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)').bind(p[0], p[1], p[2], p[3], JSON.stringify(p[4]), p[5], p[6], p[7], i + 1, now, now).run();
  }

  const steps = [
    ['Send the brief', 'Tell me the goal, audience, deadline and budget. Share footage links or files. I reply within 2 hours with a clear plan and quote.'],
    ['I build the first cut', 'You get a hook-first first cut with pacing, sound, captions and motion. No messy drafts — a real edit you can react to.'],
    ['We sharpen it', 'Leave time-stamped comments in one round. I tighten, re-time and polish until the story lands exactly how it should.'],
    ['Final files, ready to post', 'You get platform-ready exports, thumbnail files and project backups. Post with confidence — I stay available for quick fixes.']
  ];
  for (let i = 0; i < steps.length; i++) await env.DB.prepare('INSERT INTO process_steps (title, description, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)').bind(steps[i][0], steps[i][1], i + 1, now, now).run();

  const reviews = [
    ['Aarav Mehta', 'Fitness creator · 480K on Instagram', 'Aarav’s Health', 'Zain took a 40-minute shoot and gave me a reel that did 2.4 million views. His hooks are unfair. Now every video I post goes through him first.', 5],
    ['Sophie Lang', 'Founder', 'Noma Audio', 'Our ad account changed after the first batch. The 15-second cut he built beat our control by 3× and became the template for everything we run now.', 5],
    ['Rahul Verma', 'YouTube creator · 210K subscribers', 'Rahul Explains', 'I’ve worked with five editors. Zain is the first one who understands why a cut works, not just how to make it. My average view duration jumped from 38% to 68%.', 5],
    ['Maya Chen', 'Food creator · 92K followers', 'One Pan Club', 'He built a look I can repeat every week, and the edits still feel handmade. My series added 63K followers in a month.', 5],
    ['Daniel Okafor', 'Head of Growth', 'Loom Labs', 'Fast, calm and ridiculously sharp. Briefs come back better than we imagined, and deadlines are never a conversation.', 5],
    ['Priya Nair', 'Study creator · 350K on YouTube', 'Study With Priya', 'The Shorts he edits for our app get saved more than anything else we post. He gets attention in the first second without making it feel cheap.', 5]
  ];
  for (let i = 0; i < reviews.length; i++) await env.DB.prepare('INSERT INTO reviews (name, role, company, quote, rating, visible, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)').bind(reviews[i][0], reviews[i][1], reviews[i][2], reviews[i][3], reviews[i][4], i + 1, now, now).run();

  const faqs = [
    ['What do you need from me to start?', 'Your footage (or links), the goal of the video, your audience, your deadline and any brand references you love. A rough brief is enough — I’ll ask the right follow-up questions.'],
    ['How fast can you deliver?', 'Single Cut projects ship in 3 working days. Creator Pack first cuts arrive within 48 hours, and Growth Studio projects within 24–48 hours. Rush delivery is available when my calendar allows — ask before booking.'],
    ['Do you edit 4K videos?', 'Yes. I edit 4K footage natively and deliver in 4K, 1080p vertical, 1080p horizontal or whatever format your platform needs. Proxies keep the timeline fast without touching final quality.'],
    ['How many revisions are included?', 'Every package includes two focused revision rounds. On Growth Studio, minor tweaks are unlimited. Extra rounds are billed simply at ₹1,500 per round.'],
    ['Can you work with my existing brand style?', 'Absolutely. Send your brand kit, fonts and examples you like. I’ll match your visual system or build a reusable editing template if you don’t have one yet.'],
    ['Do you offer a trial or test edit?', 'For larger monthly packages, yes — I can do one paid test edit, and if you book a monthly plan within 7 days I’ll credit that amount toward your first invoice.'],
    ['How do payments work?', '50% to reserve your slot and 50% before final files are released. Monthly plans are billed at the start of each cycle. UPI, bank transfer and international payments are all fine.'],
    ['Do you sign NDAs?', 'Yes. If your footage or launch is confidential, send over your NDA or ask me to sign yours before you share any files.']
  ];
  for (let i = 0; i < faqs.length; i++) await env.DB.prepare('INSERT INTO faqs (question, answer, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)').bind(faqs[i][0], faqs[i][1], i + 1, now, now).run();

  const ends = new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare('INSERT INTO offers (title, text, discount, ends_at, active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)').bind('FESTIVAL EDIT', '20% off every editing package. New projects only. Lock your slot before the timer runs out.', '20% OFF', ends, now, now).run();
}

let initPromise = null;
async function initDb(env) {
  if (!initPromise) {
    initPromise = (async () => {
      for (const stmt of SCHEMA) await env.DB.prepare(stmt).run();
      const claim = await env.DB.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('seed_v1', '1')").run();
      if (claim.meta && claim.meta.changes === 1) await seedDatabase(env);
      let hash = await getMeta(env, 'admin_password_hash');
      if (!hash) {
        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const h = await derivePassword('Editor@123', salt);
        const saltClaim = await env.DB.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('admin_password_salt', ?)").bind(salt).run();
        if (saltClaim.meta && saltClaim.meta.changes === 1) {
          hash = h;
          await setMeta(env, 'admin_password_hash', h);
        }
      }
      if (!(await getMeta(env, 'auth_secret'))) await setMeta(env, 'auth_secret', bytesToHex(crypto.getRandomValues(new Uint8Array(32))));
    })().catch((err) => { initPromise = null; throw err; });
  }
  return initPromise;
}

/* -------------------------------------------------------------------------- */
/*                                auth tokens                                 */
/* -------------------------------------------------------------------------- */
async function signToken(env) {
  const secret = await getMeta(env, 'auth_secret');
  const payload = { sub: 'admin', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60 };
  const data = b64url(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return { token: `${data}.${b64url(sig)}`, expiresAt: new Date(payload.exp * 1000).toISOString() };
}
async function verifyToken(token, env) {
  try {
    const [data, sig] = String(token || '').split('.');
    if (!data || !sig) return null;
    const secret = await getMeta(env, 'auth_secret');
    if (!secret) return null;
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const expected = b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
    if (!timingSafeEqual(expected, sig)) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(data)));
    if (payload.sub !== 'admin' || !payload.exp || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch { return null; }
}
async function requireAdmin(request, env) {
  const h = request.headers.get('authorization') || '';
  if (!h.startsWith('Bearer ')) return null;
  return verifyToken(h.slice(7), env);
}

/* -------------------------------------------------------------------------- */
/*                             settings handling                              */
/* -------------------------------------------------------------------------- */
function mergeKnown(base, patch) {
  const out = clone(base);
  if (!patch || typeof patch !== 'object') return out;
  for (const k of Object.keys(base)) {
    if (!(k in patch)) continue;
    if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      if (patch[k] && typeof patch[k] === 'object' && !Array.isArray(patch[k])) {
        for (const sk of Object.keys(base[k])) if (sk in patch[k]) out[k][sk] = patch[k][sk];
      }
    } else out[k] = patch[k];
  }
  return out;
}

function normalizeSettings(raw, base = defaultSettings()) {
  const x = mergeKnown(base, raw || {});
  const strKeys = { siteName: 80, logoMark: 4, logoImage: 1200, heroKicker: 180, pitch: 260, heroSub: 700, aboutTitle: 140, aboutText: 5000, availability: 140, limitedSlotsText: 180, limitedSlotsSub: 400, replyPromise: 260, contactEmail: 160, whatsappNumber: 40, whatsappMessage: 600, footerText: 500, footerNote: 300 };
  for (const [k, max] of Object.entries(strKeys)) x[k] = String(x[k] ?? '').replace(/\u0000/g, '').trim().slice(0, max);
  if (!x.siteName) x.siteName = 'ZAINVERSE EDITS';
  if (!x.logoMark) x.logoMark = x.siteName.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const subStrings = {
    stats: { videos: 20, views: 20, clients: 20 },
    buttons: { hireMe: 40, bookSlot: 40, watchShowreel: 40, viewWork: 40, sendBrief: 40, bookThis: 40, subscribe: 40, claimOffer: 40, watchNow: 40, downloadPack: 50, backToTop: 40, viewAll: 40 },
    sectionText: { workKicker: 80, workTitle: 180, workSub: 600, showreelKicker: 80, showreelTitle: 180, showreelSub: 500, servicesKicker: 80, servicesTitle: 180, servicesSub: 400, pricingKicker: 80, pricingTitle: 180, pricingSub: 400, processKicker: 80, processTitle: 180, processSub: 400, reviewsKicker: 80, reviewsTitle: 180, reviewsSub: 400, faqKicker: 80, faqTitle: 180, faqSub: 400, contactKicker: 80, contactTitle: 180, contactSub: 600 },
    socials: { youtube: 500, instagram: 500, x: 500, linkedin: 500 },
    reel: { source: 8, url: 1200, fileUrl: 1200, fileKey: 300, poster: 1200, title: 140, subtitle: 400, duration: 20 },
    seo: { title: 90, description: 220, ogImageUrl: 1200 },
    cursor: { style: 16, imageUrl: 1200 },
    scrollbar: { style: 16, imageUrl: 1200 }
  };
  for (const [group, fields] of Object.entries(subStrings)) {
    x[group] = x[group] && typeof x[group] === 'object' ? x[group] : {};
    for (const [k, max] of Object.entries(fields)) x[group][k] = String(x[group][k] ?? '').replace(/\u0000/g, '').trim().slice(0, max);
  }
  const hex = (v, fallback) => /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v).toUpperCase() : fallback;
  x.colors = { accent: hex(x.colors?.accent, '#FF4A1C'), highlight: hex(x.colors?.highlight, '#D7FF3F'), paper: hex(x.colors?.paper, '#F2EEE4'), ink: hex(x.colors?.ink, '#11100D') };
  x.fontStyle = ['poster', 'grotesk', 'editorial'].includes(x.fontStyle) ? x.fontStyle : 'poster';
  for (const k of Object.keys(defaultSettings().toggles)) x.toggles[k] = x.toggles[k] === true || x.toggles[k] === 1 || x.toggles[k] === '1' || x.toggles[k] === 'true' || x.toggles[k] === 'on';
  if (!['file', 'link'].includes(x.reel.source)) x.reel.source = 'file';
  if (!['default', 'cut', 'play', 'crosshair', 'logo', 'custom'].includes(x.cursor.style)) x.cursor.style = 'default';
  if (!['default', 'cutmark', 'track', 'film', 'custom'].includes(x.scrollbar.style)) x.scrollbar.style = 'default';
  return x;
}

async function getSettings(env) {
  const row = await env.DB.prepare('SELECT data FROM settings WHERE id = 1').first();
  let parsed = {}; try { parsed = JSON.parse(row?.data || '{}'); } catch {}
  return normalizeSettings(parsed);
}
async function saveSettings(env, raw, base) { const s = normalizeSettings(raw, base || defaultSettings()); await env.DB.prepare('UPDATE settings SET data = ?, updated_at = ? WHERE id = 1').bind(JSON.stringify(s), nowIso()).run(); return s; }

/* -------------------------------------------------------------------------- */
/*                             row output helpers                             */
/* -------------------------------------------------------------------------- */
function outProject(r) { return { id: r.id, title: r.title, description: r.description || '', category: r.category || 'Reels', tools: parseArr(r.tools), result: r.result || '', price: r.price || '', videoUrl: r.video_url || '', watchUrl: r.watch_url || '', thumbUrl: r.thumb_url || '', downloadUrl: r.download_url || '', featured: !!r.featured, visible: !!r.visible, sortOrder: r.sort_order || 0, createdAt: r.created_at, updatedAt: r.updated_at }; }
function outService(r) { return { id: r.id, title: r.title, description: r.description || '', price: r.price || '', icon: r.icon || '', features: parseArr(r.features), visible: !!r.visible, sortOrder: r.sort_order || 0 }; }
function outPricing(r) { return { id: r.id, name: r.name, price: r.price || '', period: r.period || '', description: r.description || '', features: parseArr(r.features), delivery: r.delivery || '', badge: r.badge || '', featured: !!r.featured, visible: !!r.visible, sortOrder: r.sort_order || 0 }; }
function outProcess(r) { return { id: r.id, title: r.title, description: r.description || '', sortOrder: r.sort_order || 0 }; }
function outReview(r) { return { id: r.id, name: r.name, role: r.role || '', company: r.company || '', quote: r.quote || '', rating: r.rating || 5, visible: !!r.visible, sortOrder: r.sort_order || 0 }; }
function outFaq(r) { return { id: r.id, question: r.question, answer: r.answer || '', sortOrder: r.sort_order || 0 }; }
function outOffer(r) { const expired = !!(r.ends_at && new Date(r.ends_at).getTime() <= Date.now()); return { id: r.id, title: r.title, text: r.text || '', discount: r.discount || '', endsAt: r.ends_at || '', active: !!r.active, expired, live: !!r.active && !expired, createdAt: r.created_at, updatedAt: r.updated_at }; }
function outMessage(r) { return { id: r.id, name: r.name, email: r.email, need: r.need, budget: r.budget || '', status: r.status || 'new', createdAt: r.created_at }; }

/* -------------------------------------------------------------------------- */
/*                         collection CRUD (admin + AI)                       */
/* -------------------------------------------------------------------------- */
const COLLECTIONS = {
  projects: {
    table: 'projects', label: 'Project', out: outProject, sort: true, search: 'title',
    fields: {
      title: { col: 'title', type: 'str', max: 140, req: true }, description: { col: 'description', type: 'text', max: 4000, def: '' }, category: { col: 'category', type: 'str', max: 40, def: 'Reels' }, tools: { col: 'tools', type: 'list', def: [] }, result: { col: 'result', type: 'str', max: 220, def: '' }, price: { col: 'price', type: 'str', max: 40, def: '' }, videoUrl: { col: 'video_url', type: 'str', max: 1200, def: '' }, watchUrl: { col: 'watch_url', type: 'str', max: 1200, def: '' }, thumbUrl: { col: 'thumb_url', type: 'str', max: 1200, def: '' }, downloadUrl: { col: 'download_url', type: 'str', max: 1200, def: '' }, featured: { col: 'featured', type: 'bool', def: 0 }, visible: { col: 'visible', type: 'bool', def: 1 }, sortOrder: { col: 'sort_order', type: 'int', def: 0 }
    }
  },
  services: {
    table: 'services', label: 'Service', out: outService, sort: true, search: 'title',
    fields: { title: { col: 'title', type: 'str', max: 120, req: true }, description: { col: 'description', type: 'text', max: 1500, def: '' }, price: { col: 'price', type: 'str', max: 40, def: '' }, icon: { col: 'icon', type: 'str', max: 12, def: '' }, features: { col: 'features', type: 'list', def: [] }, visible: { col: 'visible', type: 'bool', def: 1 }, sortOrder: { col: 'sort_order', type: 'int', def: 0 } }
  },
  pricing: {
    table: 'pricing', label: 'Package', out: outPricing, sort: true, search: 'name',
    fields: { name: { col: 'name', type: 'str', max: 80, req: true }, price: { col: 'price', type: 'str', max: 40, def: '' }, period: { col: 'period', type: 'str', max: 40, def: '' }, description: { col: 'description', type: 'text', max: 1000, def: '' }, features: { col: 'features', type: 'list', def: [] }, delivery: { col: 'delivery', type: 'str', max: 160, def: '' }, badge: { col: 'badge', type: 'str', max: 40, def: '' }, featured: { col: 'featured', type: 'bool', def: 0 }, visible: { col: 'visible', type: 'bool', def: 1 }, sortOrder: { col: 'sort_order', type: 'int', def: 0 } }
  },
  process: {
    table: 'process_steps', label: 'Step', out: outProcess, sort: true, search: 'title',
    fields: { title: { col: 'title', type: 'str', max: 100, req: true }, description: { col: 'description', type: 'text', max: 1200, def: '' }, sortOrder: { col: 'sort_order', type: 'int', def: 0 } }
  },
  reviews: {
    table: 'reviews', label: 'Review', out: outReview, sort: true, search: 'name',
    fields: { name: { col: 'name', type: 'str', max: 80, req: true }, role: { col: 'role', type: 'str', max: 120, def: '' }, company: { col: 'company', type: 'str', max: 100, def: '' }, quote: { col: 'quote', type: 'text', max: 1500, req: true }, rating: { col: 'rating', type: 'int', def: 5, min: 1, max: 5 }, visible: { col: 'visible', type: 'bool', def: 1 }, sortOrder: { col: 'sort_order', type: 'int', def: 0 } }
  },
  faqs: {
    table: 'faqs', label: 'FAQ', out: outFaq, sort: true, search: 'question',
    fields: { question: { col: 'question', type: 'str', max: 240, req: true }, answer: { col: 'answer', type: 'text', max: 2000, def: '' }, sortOrder: { col: 'sort_order', type: 'int', def: 0 } }
  },
  offers: {
    table: 'offers', label: 'Offer', out: outOffer, sort: false, search: 'title',
    fields: { title: { col: 'title', type: 'str', max: 90, req: true }, text: { col: 'text', type: 'text', max: 700, def: '' }, discount: { col: 'discount', type: 'str', max: 24, def: '' }, endsAt: { col: 'ends_at', type: 'str', max: 40, def: '' }, active: { col: 'active', type: 'bool', def: 0 } }
  }
};

function cleanField(def, val) {
  let out;
  if (def.type === 'bool') out = (val === true || val === 1 || val === '1' || val === 'true' || val === 'on') ? 1 : 0;
  else if (def.type === 'int') { out = toInt(val); if (def.min != null) out = Math.max(def.min, out); if (def.max != null) out = Math.min(def.max, out); }
  else if (def.type === 'list') { let arr = Array.isArray(val) ? val : String(val ?? '').split(/[\n,]+/); out = JSON.stringify(arr.map((x) => String(x).trim()).filter(Boolean).slice(0, 30).map((x) => x.slice(0, 140))); }
  else { out = String(val ?? '').replace(/\u0000/g, ''); out = def.type === 'text' ? out.replace(/\r\n/g, '\n').trim().slice(0, def.max || 4000) : out.trim().slice(0, def.max || 500); }
  if (def.req && (out === '' || out === '[]')) { const e = new Error(`${def.label || 'This field'} is required.`); e.status = 400; throw e; }
  return out;
}
function itemToDb(cfg, item) { const o = {}; for (const [k, def] of Object.entries(cfg.fields)) o[k] = item[k]; return o; }
async function getRow(env, cfg, id) { const row = await env.DB.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).bind(id).first(); return row ? cfg.out(row) : null; }
async function listCollection(env, name, where = '') { const cfg = COLLECTIONS[name]; const order = cfg.sort ? ' ORDER BY sort_order ASC, id ASC' : ' ORDER BY id DESC'; const res = await env.DB.prepare(`SELECT * FROM ${cfg.table}${where}${order}`).all(); return (res.results || []).map(cfg.out); }

async function nextSort(env, cfg) { const row = await env.DB.prepare(`SELECT COALESCE(MAX(sort_order), 0) AS m FROM ${cfg.table}`).first(); return (row?.m || 0) + 1; }
async function createItem(env, name, body) {
  const cfg = COLLECTIONS[name]; if (!cfg) throw Object.assign(new Error('Unknown collection.'), { status: 404 });
  const now = nowIso(); const vals = {}; const cols = []; const params = [];
  for (const [k, def] of Object.entries(cfg.fields)) {
    if (k === 'sortOrder' && cfg.sort) { vals[k] = (body && Object.prototype.hasOwnProperty.call(body, k) && toInt(body[k]) > 0) ? toInt(body[k]) : await nextSort(env, cfg); }
    else { const raw = (body && Object.prototype.hasOwnProperty.call(body, k)) ? body[k] : def.def; try { vals[k] = def.req && def.label === undefined ? (() => { const v = cleanField({ ...def, label: k }, raw); if (v === '' || v === '[]') { const e = new Error(`${cfg.label} needs a ${k === 'name' || k === 'question' ? k : 'title'}.`); e.status = 400; throw e; } return v; })() : cleanField(def, raw); } catch (e) { if (e.status === 400 && def.req) e.message = `${cfg.label} needs a ${k === 'name' || k === 'question' ? k : 'title'}.`; throw e; } }
    cols.push(def.col); params.push(vals[k]);
  }
  cols.push('created_at', 'updated_at'); params.push(now, now);
  if (name === 'offers' && vals.active) await env.DB.prepare('UPDATE offers SET active = 0, updated_at = ? WHERE active = 1').bind(now).run();
  const sql = `INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
  const result = await env.DB.prepare(sql).bind(...params).run();
  return getRow(env, cfg, result.meta.last_row_id);
}
function itemFromRow(cfg, row) { const o = {}; for (const [k, def] of Object.entries(cfg.fields)) { const v = row[def.col]; if (def.type === 'list') o[k] = parseArr(v); else if (def.type === 'bool') o[k] = !!v; else o[k] = v ?? def.def ?? ''; } return o; }
async function updateItem(env, name, id, body) {
  const cfg = COLLECTIONS[name]; if (!cfg) throw Object.assign(new Error('Unknown collection.'), { status: 404 });
  const row = await env.DB.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).bind(id).first();
  if (!row) throw Object.assign(new Error(`${cfg.label} not found.`), { status: 404 });
  const cur = itemFromRow(cfg, row); const now = nowIso(); const sets = []; const params = [];
  for (const [k, def] of Object.entries(cfg.fields)) {
    if (body && Object.prototype.hasOwnProperty.call(body, k)) {
      let v; try { v = cleanField(def, body[k]); } catch (e) { if (e.status === 400 && def.req) e.message = `${cfg.label} needs a ${k === 'name' || k === 'question' ? k : 'title'}.`; throw e; }
      sets.push(`${def.col} = ?`); params.push(v); cur[k] = v;
    }
  }
  if (!sets.length) return cfg.out(row);
  if (name === 'offers' && cur.active) await env.DB.prepare('UPDATE offers SET active = 0, updated_at = ? WHERE active = 1 AND id != ?').bind(now, id).run();
  sets.push('updated_at = ?'); params.push(now, id);
  await env.DB.prepare(`UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = ?`).bind(...params).run();
  return getRow(env, cfg, id);
}
async function deleteItem(env, name, id) { const cfg = COLLECTIONS[name]; if (!cfg) throw Object.assign(new Error('Unknown collection.'), { status: 404 }); await env.DB.prepare(`DELETE FROM ${cfg.table} WHERE id = ?`).bind(id).run(); return { ok: true, id }; }
async function reorderItems(env, name, ids) {
  const cfg = COLLECTIONS[name]; if (!cfg || !cfg.sort || !Array.isArray(ids)) throw Object.assign(new Error('Cannot reorder this list.'), { status: 400 });
  const stmts = ids.map((id, i) => env.DB.prepare(`UPDATE ${cfg.table} SET sort_order = ?, updated_at = ? WHERE id = ?`).bind(i + 1, nowIso(), toInt(id)));
  if (stmts.length) await env.DB.batch(stmts);
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/*                                    email                                   */
/* -------------------------------------------------------------------------- */
async function sendEmail(env, { to, subject, text }) {
  if (!env.RESEND_API_KEY) return { ok: false, error: 'Email delivery is not set up. Add RESEND_API_KEY as a Worker secret, then try again.' };
  const from = env.EMAIL_FROM || 'Zainverse Edits <onboarding@resend.dev>';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text, html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#11100d;max-width:640px"><pre style="white-space:pre-wrap;font-family:inherit;margin:0">${escapeHtml(text)}</pre></div>` }),
      signal: AbortSignal.timeout(9000)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.message || data.error?.message || `Email service returned ${res.status}.` };
    return { ok: true, id: data.id || '' };
  } catch (e) { return { ok: false, error: e?.message || 'Email service did not respond.' }; }
}

/* -------------------------------------------------------------------------- */
/*                              offline Ask AI                                */
/* -------------------------------------------------------------------------- */
const COLOR_NAMES = { 'dark blue': '#173B8F', navy: '#17223B', orange: '#FF4A1C', red: '#E5322D', crimson: '#C81D3A', blue: '#1F5EFF', sky: '#5BB8FF', green: '#18A35B', lime: '#D7FF3F', yellow: '#FFD21F', gold: '#F2B705', purple: '#7A4DFF', violet: '#8B5CF6', pink: '#FF4FA3', magenta: '#E638A7', teal: '#00A99D', cyan: '#22D3EE', brown: '#8B5A2B', black: '#11100D', white: '#F2EEE4', cream: '#F2EEE4', grey: '#8B8880', gray: '#8B8880' };
const titleCase = (s) => String(s || '').trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const stripQuotes = (s) => String(s || '').trim().replace(/^["'“”`]+|["'“”`]+$/g, '').trim();
const stripEnd = (s) => stripQuotes(s).replace(/[.!]+$/g, '').trim();
function parsePriceString(s) { const m = String(s || '').match(/(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)/i); return m ? m[1].replace(/,/g, '') : ''; }
function prettyPrice(s) { const raw = String(s || '').trim(); if (!raw) return ''; if (/^(₹|rs\.?|inr|\$|€|£)/i.test(raw)) return raw; const n = raw.replace(/,/g, ''); return /^\d+(\.\d+)?$/.test(n) ? `₹${Number(n).toLocaleString('en-IN')}` : raw; }
function splitCommands(text) { return String(text || '').split(/\r?\n|;/).map((s) => s.trim()).filter(Boolean); }

async function runAi(env, rawText) {
  const commands = splitCommands(rawText);
  if (!commands.length) throw Object.assign(new Error('Type at least one order.'), { status: 400 });
  let settings = await getSettings(env); let dirty = false;
  const results = [];
  const commit = async () => { if (dirty) { settings = await saveSettings(env, settings, settings); dirty = false; } };
  const fail = (m) => { const e = new Error(m); e.isAi = true; throw e; };

  for (const cmd of commands.slice(0, 25)) {
    try {
      let m, msg = null;
      const low = cmd.toLowerCase();

      /* ---- colors ---- */
      const colorTarget = low.match(/\b(accent|highlight|secondary|paper|background|ink|text)\b/);
      const hexM = cmd.match(/#[0-9a-fA-F]{6}\b/);
      let colorName = null, colorHex = null;
      if (hexM) colorHex = hexM[0].toUpperCase();
      if (!colorHex) { for (const [name, value] of Object.entries(COLOR_NAMES)) { if (new RegExp(`\\b${name}\\b`).test(low)) { colorName = name; colorHex = value; break; } } }
      if (colorTarget && colorHex && (/color|colour|make|set|change|theme/.test(low)) && !/offer|review|project|faq|name|pitch/.test(low.replace(/accent|highlight|paper|background|ink/g, ''))) {
        const key = { accent: 'accent', highlight: 'highlight', secondary: 'highlight', paper: 'paper', background: 'paper', ink: 'ink', text: 'ink' }[colorTarget[1]];
        settings.colors[key] = colorHex; dirty = true;
        results.push({ command: cmd, ok: true, message: `${key === 'accent' ? 'Accent' : key === 'highlight' ? 'Highlight' : key === 'paper' ? 'Paper background' : 'Ink text'} color set to ${colorHex}.` });
        await commit(); continue;
      }

      /* ---- typography ---- */
      if ((m = cmd.match(/\b(?:font(?:\s+style)?|typeface|typography)\b.*?\b(?:to|as)?\s*(poster|grotesk|editorial|condensed|serif)\b/i))) {
        const map = { poster: 'poster', condensed: 'poster', grotesk: 'grotesk', editorial: 'editorial', serif: 'editorial' };
        settings.fontStyle = map[m[1].toLowerCase()]; dirty = true;
        results.push({ command: cmd, ok: true, message: `Font style set to ${settings.fontStyle}.` }); await commit(); continue;
      }

      /* ---- toggles ---- */
      const toggleDefs = [
        [/offer popup|popup offer|offer modal|discount popup|offer popup/i, 'offerPopup', 'Offer popup'],
        [/offer bar|announcement bar|top offer bar/i, 'offerBar', 'Offer bar'],
        [/limited slots?|slots banner|slots strip|slot banner/i, 'limitedSlots', 'Limited-slots banner'],
        [/intro animation|timeline intro|\bintro\b/i, 'introAnimation', 'Intro animation'],
        [/page transitions?|smooth scroll|scroll transitions/i, 'pageTransitions', 'Page transitions'],
        [/film grain|grain/i, 'filmGrain', 'Film grain'],
        [/low[- ]effects?(?: mode)?|reduced effects/i, 'lowEffects', 'Low-effects mode']
      ];
      let matchedToggle = false;
      if (/\b(hide|turn off|disable|remove|switch off|deactivate|stop)\b|\b(show|turn on|enable|switch on|activate|put on)\b/.test(low)) {
        for (const [re, key, label] of toggleDefs) {
          if (re.test(low)) {
            const on = /\b(show|turn on|enable|switch on|activate|put on)\b/.test(low) && !/\b(hide|turn off|disable|remove|switch off|deactivate)\b/.test(low);
            settings.toggles[key] = on; dirty = true; matchedToggle = true;
            results.push({ command: cmd, ok: true, message: `${label} is now ${on ? 'ON' : 'OFF'}.` }); await commit(); break;
          }
        }
      }
      if (matchedToggle) continue;

      /* ---- offers ---- */
      if (/\b(stop|turn off|end|cancel|deactivate|kill)\b.*\ball offers\b|\ball offers\b.*\b(off|stop|end)\b/.test(low)) {
        await env.DB.prepare('UPDATE offers SET active = 0, updated_at = ? WHERE active = 1').bind(nowIso()).run();
        results.push({ command: cmd, ok: true, message: 'All offers are now stopped. The offer bar and popup will hide.' }); continue;
      }
      const pct = cmd.match(/(\d+)\s*%\s*off/i);
      if (pct && /\b(offer|sale|discount|deal)\b/.test(low) && !/\b(turn off|stop|end|cancel|deactivate|hide)\b/.test(low)) {
        const disc = `${pct[1]}% OFF`;
        let nameM = cmd.match(/%\s*off\s+(?:the\s+)?(.+?)\s+(?:offer|sale|deal)\b/i) || cmd.match(/\b(?:start|launch|run|create|add|put)\s+(?:on\s+)?(?:a\s+|the\s+)?(.+?)\s+(?:offer|sale|deal)\b/i);
        let rawName = nameM ? stripEnd(nameM[1]).replace(/^(?:a|an|the)\s+/i, '') : 'Special';
        if (/^(special|new|limited|big)$/i.test(rawName)) rawName = 'Special';
        let title = titleCase(rawName); if (!/\b(offer|sale|deal|edit|drop|festival)\b/i.test(title)) title += ' Offer'; if (/^Festival$/i.test(title)) title = 'Festival Offer';
        const existing = (await listCollection(env, 'offers')).find((o) => o.title.toLowerCase() === title.toLowerCase() || o.title.toLowerCase().includes(rawName.toLowerCase()));
        let days = 7; const dur = low.match(/for\s+(\d+)\s*(day|days|hour|hours)/); if (dur) days = dur[2].startsWith('hour') ? Number(dur[1]) / 24 : Number(dur[1]);
        const endsAt = existing && existing.endsAt && new Date(existing.endsAt).getTime() > Date.now() ? existing.endsAt : new Date(Date.now() + Math.max(days, 0.04) * 86400000).toISOString();
        const text = `${disc.slice(0, -4)} off every editing package. New projects only. Lock your slot before the timer runs out.`;
        let offer;
        if (existing) offer = await updateItem(env, 'offers', existing.id, { title, discount: disc, text, endsAt, active: true });
        else offer = await createItem(env, 'offers', { title, discount: disc, text, endsAt, active: true });
        settings.toggles.offerBar = true; if (/\bpopup\b/.test(low)) settings.toggles.offerPopup = true; dirty = true; await commit();
        results.push({ command: cmd, ok: true, message: `${offer.title} is ON — ${disc}, ends ${new Date(endsAt).toUTCString()}. Offer bar is ON.` }); continue;
      }
      if ((!(/popup|bar|banner/.test(low))) && (m = cmd.match(/^(?:turn off|stop|end|cancel|deactivate|hide|remove)\s+(?:the\s+)?(.+?)\s+(?:offer|sale)$/i))) {
        const target = m[1].trim().toLowerCase(); const offers = await listCollection(env, 'offers');
        let hit = offers.filter((o) => o.title.toLowerCase().includes(target) || (target === 'current' || target === 'active' ? o.active : false));
        if (!hit.length) fail(`No offer called "${m[1].trim()}" was found.`);
        for (const o of hit) await updateItem(env, 'offers', o.id, { active: false });
        results.push({ command: cmd, ok: true, message: `Turned off: ${hit.map(o => o.title).join(', ')}.` }); continue;
      }
      if ((!(/popup|bar|banner/.test(low))) && (m = cmd.match(/^(?:turn on|start|activate|show|enable|run)\s+(?:the\s+)?(.+?)\s+(?:offer|sale)$/i))) {
        const target = m[1].trim().toLowerCase(); const offers = await listCollection(env, 'offers');
        let hit = offers.find((o) => o.title.toLowerCase().includes(target));
        if (hit) { hit = await updateItem(env, 'offers', hit.id, { active: true, endsAt: hit.expired ? new Date(Date.now() + 7 * 86400000).toISOString() : hit.endsAt }); }
        else hit = await createItem(env, 'offers', { title: titleCase(target) + (/offer|sale/i.test(target) ? '' : ' Offer'), text: 'Limited-time offer. Message me for the details before the timer runs out.', discount: '', endsAt: new Date(Date.now() + 7 * 86400000).toISOString(), active: true });
        settings.toggles.offerBar = true; dirty = true; await commit();
        results.push({ command: cmd, ok: true, message: `${hit.title} is ON. Offer bar is ON.` }); continue;
      }
      if (/^list\s+offers?\b/.test(low)) {
        const offers = await listCollection(env, 'offers');
        msg = offers.length ? offers.map((o, i) => `${i + 1}. ${o.title}${o.discount ? ` — ${o.discount}` : ''} — ${o.live ? 'LIVE' : o.expired ? 'expired' : o.active ? 'active' : 'paused'}${o.endsAt ? ` (ends ${new Date(o.endsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })})` : ''}`).join('\n') : 'There are no offers yet.';
        if (msg) { results.push({ command: cmd, ok: true, message: msg, list: true }); continue; }
      }

      /* ---- name, text, contact, socials ---- */
      if ((m = cmd.match(/^(?:change|set|update|edit|rename)\s+(?:my\s+|the\s+|site\s+|brand\s+)?(?:name|site name|brand name)\s+(?:to|as)\s+(.+)$/i)) || (m = cmd.match(/^rename\s+(?:the\s+)?(?:site|brand|it)\s+(?:to|as)\s+(.+)$/i))) {
        const old = settings.siteName; const nn = stripEnd(m[1]); if (!nn) fail('Tell me the new name.');
        settings.siteName = nn.slice(0, 80);
        if (!settings.seo.title || settings.seo.title.includes(old)) settings.seo.title = `${settings.siteName} — Video Editor`.slice(0, 90);
        settings.logoMark = settings.siteName.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(); dirty = true; await commit();
        results.push({ command: cmd, ok: true, message: `Name changed to "${settings.siteName}". Tip: regenerate the link-preview image in Link Preview so the share card shows the new name.` }); continue;
      }
      if ((m = cmd.match(/^(?:change|set|update|edit)\s+(?:my\s+|the\s+)?(?:hero\s+)?(?:pitch|tagline|headline|one-?liner)\s+(?:to|as)\s+(.+)$/i))) { settings.pitch = stripQuotes(m[1]).slice(0, 260); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Hero pitch updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(?:hero\s+)?(?:subline|subtitle|subheadline|hero sub)\s+(?:to|as)\s+(.+)$/i))) { settings.heroSub = stripQuotes(m[1]).slice(0, 700); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Hero subline updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(?:hero\s+)?kicker\s+(?:to|as)\s+(.+)$/i))) { settings.heroKicker = stripQuotes(m[1]).slice(0, 180); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Hero kicker updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?about(?:\s+us)?\s+(?:text|paragraph|story|section)\s+(?:to|as)\s+(.+)$/i))) { settings.aboutText = stripQuotes(m[1]).slice(0, 5000); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'About text updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?about\s+(?:title|heading|headline)\s+(?:to|as)\s+(.+)$/i))) { settings.aboutTitle = stripQuotes(m[1]).slice(0, 140); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'About heading updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(?:contact\s+)?(?:heading|title)\s+(?:to|as)\s+(.+)$/i))) { settings.sectionText.contactTitle = stripQuotes(m[1]).slice(0, 180); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Contact heading updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?contact\s+(?:text|sub|subtitle|paragraph)\s+(?:to|as)\s+(.+)$/i))) { settings.sectionText.contactSub = stripQuotes(m[1]).slice(0, 600); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Contact text updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?footer\s+(?:text|tagline)\s+(?:to|as)\s+(.+)$/i))) { settings.footerText = stripQuotes(m[1]).slice(0, 500); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Footer text updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?footer\s+note\s+(?:to|as)\s+(.+)$/i))) { settings.footerNote = stripQuotes(m[1]).slice(0, 300); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Footer note updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(?:limited\s+slots?|slots?)\s+(?:text|banner|heading)\s+(?:to|as)\s+(.+)$/i))) { settings.limitedSlotsText = stripQuotes(m[1]).slice(0, 180); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Slots banner text updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:my\s+|the\s+)?(?:contact\s+|notification\s+)?email(?:\s+address)?\s+(?:to|as)\s+([^\s]+)$/i))) {
        const email = m[1].trim(); if (!isEmail(email)) fail(`"${email}" does not look like an email address.`);
        settings.contactEmail = email.slice(0, 160); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: `Contact email set to ${email}.` }); continue;
      }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:my\s+|the\s+)?whatsapp(?:\s+number)?\s+(?:to|as)\s+(.+)$/i))) {
        const digits = m[1].replace(/[^\d]/g, ''); if (digits.length < 8) fail('Give me a full WhatsApp number with country code, for example +91 98765 43210.');
        settings.whatsappNumber = digits.slice(0, 20); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: `WhatsApp number set to +${settings.whatsappNumber}.` }); continue;
      }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:my\s+|the\s+)?(youtube|instagram|insta|x|twitter|linkedin)(?:\s+(?:link|url|profile))?\s+(?:to|as)\s+(https?:\/\/\S+)$/i))) {
        const key = m[1].toLowerCase().replace('insta', 'instagram').replace('twitter', 'x'); settings.socials[key] = m[2].replace(/[),.]+$/, '').slice(0, 500); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: `${titleCase(key)} link updated.` }); continue;
      }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?show\s?reel(?:\s+(?:link|url))?\s+(?:to|as)\s+(https?:\/\/\S+)$/i))) { settings.reel.url = m[1].replace(/[),.]+$/, '').slice(0, 1200); settings.reel.source = 'link'; dirty = true; await commit(); results.push({ command: cmd, ok: true, message: 'Showreel link updated.' }); continue; }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(.+?)\s+(?:section\s+)?(?:title|heading|headline)\s+(?:to|as)\s+(.+)$/i))) {
        const map = { work: 'workTitle', 'selected work': 'workTitle', showreel: 'showreelTitle', 'show reel': 'showreelTitle', services: 'servicesTitle', pricing: 'pricingTitle', packages: 'pricingTitle', process: 'processTitle', reviews: 'reviewsTitle', 'client reviews': 'reviewsTitle', faq: 'faqTitle', contact: 'contactTitle' };
        const key = map[m[1].trim().toLowerCase()];
        if (key) { settings.sectionText[key] = stripQuotes(m[2]).slice(0, 180); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: `${titleCase(m[1])} heading updated.` }); continue; }
      }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(.+?)\s+button(?:\s+(?:text|label))?\s+(?:to|as)\s+(.+)$/i))) {
        const map = { 'hire me': 'hireMe', hire: 'hireMe', 'book a slot': 'bookSlot', book: 'bookSlot', 'send brief': 'sendBrief', 'send project brief': 'sendBrief', 'book this': 'bookThis', subscribe: 'subscribe', 'claim offer': 'claimOffer', 'watch now': 'watchNow' };
        const key = map[m[1].trim().toLowerCase()];
        if (key) { settings.buttons[key] = stripQuotes(m[2]).slice(0, 40); dirty = true; await commit(); results.push({ command: cmd, ok: true, message: `"${titleCase(m[1])}" button label updated.` }); continue; }
      }

      /* ---- listings ---- */
      if (/^(?:list|show|what(?:'s| are)?(?: my| the)?)\s+projects?\b/.test(low)) {
        const items = await listCollection(env, 'projects');
        results.push({ command: cmd, ok: true, list: true, message: items.length ? items.map((p, i) => `${i + 1}. ${p.title} — ${p.category}${p.price ? ` — from ${p.price}` : ''} — ${p.visible ? 'visible' : 'hidden'}${p.featured ? ' · featured' : ''}`).join('\n') : 'No projects yet.' }); continue;
      }
      if (/^(?:list|show|what(?:'s| are)?(?: my| the)?)\s+services?\b/.test(low)) {
        const items = await listCollection(env, 'services');
        results.push({ command: cmd, ok: true, list: true, message: items.length ? items.map((p, i) => `${i + 1}. ${p.title}${p.price ? ` — from ${p.price}` : ''} — ${p.visible ? 'visible' : 'hidden'}`).join('\n') : 'No services yet.' }); continue;
      }
      if (/^(?:list|show)\s+(?:pricing|packages?|tiers?|plans?)\b/.test(low)) {
        const items = await listCollection(env, 'pricing');
        results.push({ command: cmd, ok: true, list: true, message: items.length ? items.map((p, i) => `${i + 1}. ${p.name} — ${p.price}${p.period ? ' ' + p.period : ''} — ${p.visible ? 'visible' : 'hidden'}`).join('\n') : 'No pricing packages yet.' }); continue;
      }
      if (/^(?:list|show)\s+(?:reviews?|testimonials?)\b/.test(low)) {
        const items = await listCollection(env, 'reviews');
        results.push({ command: cmd, ok: true, list: true, message: items.length ? items.map((p, i) => `${i + 1}. ${p.name} — ${p.rating}★ — ${p.visible ? 'visible' : 'hidden'}`).join('\n') : 'No reviews yet.' }); continue;
      }
      if (/^(?:list|show)\s+faqs?\b/.test(low)) {
        const items = await listCollection(env, 'faqs');
        results.push({ command: cmd, ok: true, list: true, message: items.length ? items.map((p, i) => `${i + 1}. ${p.question}`).join('\n') : 'No FAQs yet.' }); continue;
      }

      /* ---- projects ---- */
      if ((m = cmd.match(/^(?:add|create|new)\s+(?:a\s+|new\s+)?project(?:\s+(?:called|named|titled))?\s*[:\-]?\s*(.+)$/i))) {
        let rest = stripQuotes(m[1]); let price = '';
        const pm = rest.match(/\b(?:with\s+)?price\s*(?:of\s*)?(₹|rs\.?|inr|\$)?\s*([\d,]+(?:\.\d+)?)/i) || rest.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i);
        if (pm) { price = prettyPrice((pm[1] && /[₹$]|rs|inr/i.test(pm[1]) ? pm[1] : '') + pm[2]); rest = rest.replace(pm[0], ' ').replace(/\s+/g, ' ').trim(); }
        let category = 'Reels'; const cm = rest.match(/\b(?:in|under|category)\s+(?:category\s+)?["']?(Reels?|YouTube|Shorts?|Ads?|TikTok)["']?/i);
        if (cm) { category = titleCase(cm[1]).replace(/s$/i, (x) => x); if (/^short$/i.test(category)) category = 'Shorts'; if (/^ad$/i.test(category)) category = 'Ads'; if (/^reel$/i.test(category)) category = 'Reels'; rest = rest.replace(cm[0], ' ').replace(/\s+/g, ' ').trim(); }
        let description = 'New project added from Ask AI. Add the full case study in the Projects tab.'; const dm = rest.match(/\bwith\s+description\s+["“]?(.+?)["”]?$/i); if (dm) { description = stripQuotes(dm[1]); rest = rest.replace(dm[0], ' ').trim(); }
        const title = stripEnd(rest.replace(/\b(?:with|and)\s*$/i, '').replace(/\s+/g, ' ')); if (!title) fail('Tell me what the project is called.');
        const item = await createItem(env, 'projects', { title, description, category, price, tools: [], result: 'New project — add the result in the Projects tab.', thumbUrl: '/assets/work-hook.png', featured: false, visible: true });
        results.push({ command: cmd, ok: true, message: `Added project "${item.title}"${price ? ` with price ${price}` : ''} in ${category}. It is live in the Work section.` }); continue;
      }
      if ((m = cmd.match(/^(?:delete|remove)\s+(?:the\s+)?project\s+(?:called\s+|named\s+)?(.+)$/i))) {
        const target = stripQuotes(m[1]).toLowerCase(); const items = await listCollection(env, 'projects'); const hit = items.find((p) => p.title.toLowerCase() === target) || items.find((p) => p.title.toLowerCase().includes(target));
        if (!hit) fail(`No project called "${stripQuotes(m[1])}" was found.`);
        await deleteItem(env, 'projects', hit.id); results.push({ command: cmd, ok: true, message: `Deleted project "${hit.title}".` }); continue;
      }
      if ((m = cmd.match(/^(hide|unhide|show|publish|unpublish|feature|unfeature)\s+(?:the\s+)?project\s+(.+)$/i))) {
        const verb = m[1].toLowerCase(), target = stripQuotes(m[2]).toLowerCase(); const items = await listCollection(env, 'projects'); const hit = items.find((p) => p.title.toLowerCase() === target) || items.find((p) => p.title.toLowerCase().includes(target));
        if (!hit) fail(`No project called "${stripQuotes(m[2])}" was found.`);
        let patch, note;
        if (verb === 'feature' || verb === 'unfeature') { patch = { featured: verb === 'feature' }; note = `"${hit.title}" is ${verb === 'feature' ? 'now featured' : 'no longer featured'}.`; }
        else { const vis = verb === 'hide' || verb === 'unpublish' ? false : true; patch = { visible: vis }; note = `"${hit.title}" is now ${vis ? 'visible' : 'hidden'}.`; }
        await updateItem(env, 'projects', hit.id, patch); results.push({ command: cmd, ok: true, message: note }); continue;
      }
      if ((m = cmd.match(/^(?:change|set|update)\s+(?:the\s+)?(?:price\s+of\s+)?(?:project\s+)?(.+?)\s+price\s+(?:to|as)\s+(.+)$/i)) && /project/.test(low)) {
        const target = stripQuotes(m[1]).replace(/\bproject\b/i, '').trim().toLowerCase(); const price = prettyPrice(parsePriceString(m[2])); const items = await listCollection(env, 'projects'); const hit = items.find((p) => p.title.toLowerCase() === target) || items.find((p) => p.title.toLowerCase().includes(target));
        if (!hit) fail(`No project called "${stripQuotes(m[1])}" was found.`); if (!price) fail('Give me a price, for example 499.');
        await updateItem(env, 'projects', hit.id, { price }); results.push({ command: cmd, ok: true, message: `"${hit.title}" price set to ${price}.` }); continue;
      }

      /* ---- services ---- */
      if ((m = cmd.match(/^(?:add|create|new)\s+(?:a\s+|new\s+)?service(?:\s+(?:called|named|titled))?\s*[:\-]?\s*(.+)$/i))) {
        let rest = stripQuotes(m[1]); let price = ''; const pm = rest.match(/\b(?:with\s+)?price\s*(?:of\s*)?(₹|rs\.?|inr|\$)?\s*([\d,]+(?:\.\d+)?)/i) || rest.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i);
        if (pm) { price = prettyPrice((pm[1] && /[₹$]|rs|inr/i.test(pm[1]) ? pm[1] : '') + pm[2]); rest = rest.replace(pm[0], ' ').replace(/\s+/g, ' ').trim(); }
        const title = stripEnd(rest); if (!title) fail('Tell me what the service is called.');
        const item = await createItem(env, 'services', { title, description: 'New service added from Ask AI. Add the details in Services & Pricing.', price, icon: String(((await listCollection(env, 'services')).length + 1)).padStart(2, '0'), features: [], visible: true });
        results.push({ command: cmd, ok: true, message: `Added service "${item.title}"${price ? ` from ${price}` : ''}. It is live on the site.` }); continue;
      }
      if ((m = cmd.match(/^(?:delete|remove)\s+(?:the\s+)?service\s+(?:called\s+|named\s+)?(.+)$/i))) {
        const target = stripQuotes(m[1]).toLowerCase(); const items = await listCollection(env, 'services'); const hit = items.find((p) => p.title.toLowerCase().includes(target)); if (!hit) fail(`No service called "${stripQuotes(m[1])}" was found.`);
        await deleteItem(env, 'services', hit.id); results.push({ command: cmd, ok: true, message: `Deleted service "${hit.title}".` }); continue;
      }

      /* ---- pricing ---- */
      if ((m = cmd.match(/^(?:add|create|new)\s+(?:a\s+|new\s+)?(?:pricing\s+)?(?:package|tier|plan)(?:\s+(?:called|named|titled))?\s*[:\-]?\s*(.+)$/i))) {
        let rest = stripQuotes(m[1]); let price = ''; const pm = rest.match(/\b(?:with\s+)?price\s*(?:of\s*)?(₹|rs\.?|inr|\$)?\s*([\d,]+(?:\.\d+)?)/i) || rest.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i);
        if (pm) { price = prettyPrice((pm[1] && /[₹$]|rs|inr/i.test(pm[1]) ? pm[1] : '') + pm[2]); rest = rest.replace(pm[0], ' ').replace(/\s+/g, ' ').trim(); }
        const name = stripEnd(rest).toUpperCase(); if (!name) fail('Tell me what the package is called.');
        const item = await createItem(env, 'pricing', { name, price, period: '/ project', description: 'New package added from Ask AI. Edit the features and delivery time in Services & Pricing.', features: ['2 revision rounds', 'Delivery in 3–5 days'], delivery: 'Delivery in 3–5 working days', visible: true });
        results.push({ command: cmd, ok: true, message: `Added package "${item.name}"${price ? ` at ${price}` : ''}. It is live in Pricing.` }); continue;
      }
      if ((m = cmd.match(/^(?:delete|remove)\s+(?:the\s+)?(?:package|tier|plan)\s+(?:called\s+|named\s+)?(.+)$/i))) {
        const target = stripQuotes(m[1]).toLowerCase(); const items = await listCollection(env, 'pricing'); const hit = items.find((p) => p.name.toLowerCase().includes(target)); if (!hit) fail(`No package called "${stripQuotes(m[1])}" was found.`);
        await deleteItem(env, 'pricing', hit.id); results.push({ command: cmd, ok: true, message: `Deleted package "${hit.name}".` }); continue;
      }

      /* ---- reviews ---- */
      if ((m = cmd.match(/^(hide|unpublish|show|publish|unhide|delete|remove)\s+(?:the\s+)?review\s+(?:from|by)\s+(.+)$/i))) {
        const verb = m[1].toLowerCase(), target = stripQuotes(m[2]).toLowerCase(); const items = await listCollection(env, 'reviews'); const hit = items.find((r) => r.name.toLowerCase() === target) || items.find((r) => r.name.toLowerCase().includes(target));
        if (!hit) fail(`No review from "${stripQuotes(m[2])}" was found.`);
        if (verb === 'delete' || verb === 'remove') { await deleteItem(env, 'reviews', hit.id); results.push({ command: cmd, ok: true, message: `Deleted the review from ${hit.name}.` }); }
        else { const vis = verb === 'show' || verb === 'publish' || verb === 'unhide'; await updateItem(env, 'reviews', hit.id, { visible: vis }); results.push({ command: cmd, ok: true, message: `The review from ${hit.name} is now ${vis ? 'visible' : 'hidden'}.` }); }
        continue;
      }
      if ((m = cmd.match(/^add\s+(?:a\s+)?review\s+from\s+(.+?)(?::|\s+saying\s+)\s*(.+)$/i))) {
        const name = stripEnd(m[1]); const quote = stripQuotes(m[2]).slice(0, 1500); if (!name || !quote) fail('Use: add review from Name: quote');
        const item = await createItem(env, 'reviews', { name, role: 'Client', company: '', quote, rating: 5, visible: true });
        results.push({ command: cmd, ok: true, message: `Added a 5★ review from ${item.name}.` }); continue;
      }

      /* ---- FAQ ---- */
      if ((m = cmd.match(/^add\s+(?:a\s+|new\s+)?faq(?:\s+(?:about|for))?\s*[:\-]\s*(.+)$/i))) {
        const body = m[1].trim(); let q = '', a = ''; const qi = body.indexOf('?');
        if (qi !== -1) { q = body.slice(0, qi + 1).trim(); a = body.slice(qi + 1).trim(); }
        else if (body.includes('|')) { const p = body.split('|'); q = p[0].trim() + (p[0].trim().endsWith('?') ? '' : '?'); a = p.slice(1).join('|').trim(); }
        else { q = body.trim() + (body.trim().endsWith('?') ? '' : '?'); a = ''; }
        if (!a) a = 'Yes — message me and I’ll share the details.';
        const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const existingFaq = (await listCollection(env, 'faqs')).find((f) => norm(f.question) === norm(q));
        if (existingFaq) { await updateItem(env, 'faqs', existingFaq.id, { question: q.slice(0, 240), answer: a.slice(0, 2000) }); results.push({ command: cmd, ok: true, message: `Updated the existing FAQ: “${q.slice(0, 240)}”` }); continue; }
        const item = await createItem(env, 'faqs', { question: q.slice(0, 240), answer: a.slice(0, 2000) });
        results.push({ command: cmd, ok: true, message: `Added FAQ: “${item.question}”` }); continue;
      }
      if ((m = cmd.match(/^(?:delete|remove)\s+(?:the\s+)?faq\s+(?:about\s+|for\s+|called\s+)?(.+)$/i))) {
        const target = stripQuotes(m[1]).toLowerCase().replace(/\?+$/, ''); const items = await listCollection(env, 'faqs'); const hit = items.find((f) => f.question.toLowerCase().includes(target) || f.answer.toLowerCase().includes(target));
        if (!hit) fail(`No FAQ about "${stripQuotes(m[1])}" was found.`); await deleteItem(env, 'faqs', hit.id); results.push({ command: cmd, ok: true, message: `Deleted FAQ: “${hit.question}”` }); continue;
      }

      /* ---- fallback ---- */
      results.push({ command: cmd, ok: false, message: `I can’t do that order yet: “${cmd}”. Try things like “change my name to …”, “make the accent color orange”, “hide the offer bar”, “add a project called Reel Pack with price 499”, “put 20% off festival offer on”, “hide the review from Rahul”, “add FAQ: Do you edit 4K videos? Yes”, “list projects” or “list offers”.` });
    } catch (e) {
      results.push({ command: cmd, ok: false, message: e?.isAi ? e.message : (e?.message || 'That order failed.') });
    }
  }
  await commit();
  const okCount = results.filter((r) => r.ok).length;
  const status = okCount === results.length ? 'ok' : okCount ? 'partial' : 'error';
  const at = nowIso();
  await env.DB.prepare('INSERT INTO ai_logs (command, result, status, created_at) VALUES (?, ?, ?, ?)').bind(rawText.slice(0, 2000), JSON.stringify(results).slice(0, 9000), status, at).run();
  return { results, status, at };
}

/* -------------------------------------------------------------------------- */
/*                                 admin data                                 */
/* -------------------------------------------------------------------------- */
async function getAdminData(env) {
  const [settings, projects, services, pricing, process, reviews, faqs, offers, messages, subscribers, broadcasts, aiLogs, files] = await Promise.all([
    getSettings(env), listCollection(env, 'projects'), listCollection(env, 'services'), listCollection(env, 'pricing'), listCollection(env, 'process'), listCollection(env, 'reviews'), listCollection(env, 'faqs'), listCollection(env, 'offers'),
    env.DB.prepare('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 500').all().then((r) => (r.results || []).map(outMessage)),
    env.DB.prepare('SELECT id, email, created_at AS createdAt FROM subscribers ORDER BY created_at DESC, id DESC LIMIT 1000').all().then((r) => r.results || []),
    env.DB.prepare('SELECT id, subject, body, recipients, sent, failed, error, created_at AS createdAt FROM broadcasts ORDER BY id DESC LIMIT 20').all().then((r) => r.results || []),
    env.DB.prepare('SELECT id, command, result, status, created_at AS createdAt FROM ai_logs ORDER BY id DESC LIMIT 30').all().then((r) => (r.results || []).map((l) => ({ ...l, result: parseArr(l.result) }))),
    env.DB.prepare('SELECT id, key, name, mime, size, kind, created_at AS createdAt FROM files ORDER BY id DESC LIMIT 100').all().then((r) => r.results || [])
  ]);
  return { settings, projects, services, pricing, process, reviews, faqs, offers, messages, subscribers, broadcasts, aiLogs, files, emailConfigured: !!env.RESEND_API_KEY, updatedAt: nowIso() };
}

/* -------------------------------------------------------------------------- */
/*                                   uploads                                  */
/* -------------------------------------------------------------------------- */
const MAX_UPLOAD = 50 * 1024 * 1024;
const UPLOAD_RULES = {
  thumbnail: { label: 'thumbnail', mimes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'], ext: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif'] },
  poster: { label: 'poster', mimes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'], ext: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif'] },
  og: { label: 'link preview image', mimes: ['image/png', 'image/jpeg', 'image/webp'], ext: ['png', 'jpg', 'jpeg', 'webp'] },
  logo: { label: 'logo', mimes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif'], ext: ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'] },
  pointer: { label: 'pointer image', mimes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif'], ext: ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'] },
  scrollbar: { label: 'scrollbar icon', mimes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif'], ext: ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'] },
  reel: { label: 'reel video', mimes: ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'], ext: ['mp4', 'webm', 'mov', 'ogv'] },
  pack: { label: 'project pack', mimes: null, ext: ['zip', 'pdf', 'rar', '7z', 'tar', 'gz', 'mp4', 'mov', 'png', 'jpg', 'jpeg', 'webp', 'docx', 'xlsx', 'pptx', 'txt', 'psd', 'aep', 'prproj', 'drp'] }
};
const MIME_BY_EXT = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', ogv: 'video/ogg', pdf: 'application/pdf', zip: 'application/zip', txt: 'text/plain; charset=utf-8' };

async function handleUpload(request, env, url) {
  const kind = String(url.searchParams.get('kind') || 'pack').toLowerCase(); const rule = UPLOAD_RULES[kind];
  if (!rule) return bad('Unknown upload type.');
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_UPLOAD) return bad('File is too large. The limit is 50 MB per file.', 413);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength) return bad('Choose a file to upload.');
  if (buf.byteLength > MAX_UPLOAD) return bad('File is too large. The limit is 50 MB per file.', 413);
  const rawName = String(url.searchParams.get('name') || request.headers.get('x-file-name') || 'file').replace(/[\\/:*?"<>|]/g, '-').slice(0, 160);
  let ext = (rawName.includes('.') ? rawName.split('.').pop() : '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  let mime = String(request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!rule.ext.includes(ext)) { if (mime && mime !== 'application/octet-stream' && (rule.mimes ? rule.mimes.includes(mime) : true)) { ext = rule.mimes ? rule.ext[rule.mimes.indexOf(mime)] : 'bin'; if (!ext) return bad(`Unsupported file type. Use ${rule.ext.slice(0, 6).join(', ')}.`); } else return bad(`Unsupported file type. Use ${rule.ext.slice(0, 6).join(', ')}.`); }
  if (rule.mimes && !rule.mimes.includes(mime)) mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  if (kind === 'pack' && /text\/html|svg|javascript/i.test(mime)) return bad('HTML, SVG and JavaScript files are not allowed as project packs.');
  if (!mime) mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  const key = `uploads/${kind}-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  await env.FILES.put(key, buf, { httpMetadata: { contentType: mime, cacheControl: 'public, max-age=31536000, immutable' } });
  await env.DB.prepare('INSERT INTO files (key, name, mime, size, kind, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(key, rawName, mime, buf.byteLength, kind, nowIso()).run();
  return json({ ok: true, url: `/files/${key}`, key, name: rawName, mime, size: buf.byteLength });
}

function contentDisposition(type, name) {
  const ascii = String(name || 'download').replace(/[^\w.\- ]/g, '_').slice(0, 120) || 'download';
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name || 'download')}`;
}
async function handleFile(request, env, url) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  let key;
  try { key = decodeURIComponent(url.pathname.slice('/files/'.length)); } catch { return new Response('Not found', { status: 404 }); }
  if (!/^uploads\/[A-Za-z0-9._\/-]+$/.test(key) || key.includes('..') || key.includes('//')) return new Response('Not found', { status: 404 });
  const head = await env.FILES.head(key);
  if (!head) return new Response('File not found', { status: 404 });
  const rec = await env.DB.prepare('SELECT name, mime FROM files WHERE key = ?').bind(key).first();
  const mime = rec?.mime || head.httpMetadata?.contentType || 'application/octet-stream';
  const total = head.size;
  const rangeHeader = request.headers.get('range');
  let start = 0, end = total - 1, status = 200;
  if (rangeHeader) {
    const rm = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!rm || (rm[1] === '' && rm[2] === '')) return new Response('Range not satisfiable', { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
    if (rm[1] === '') { const suffix = Number(rm[2]); start = Math.max(0, total - suffix); end = total - 1; }
    else { start = Number(rm[1]); end = rm[2] === '' ? total - 1 : Math.min(Number(rm[2]), total - 1); }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) return new Response('Range not satisfiable', { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
    status = 206;
  }
  const headers = new Headers();
  headers.set('Content-Type', mime); headers.set('Accept-Ranges', 'bytes'); headers.set('Cache-Control', 'public, max-age=31536000, immutable'); headers.set('X-Content-Type-Options', 'nosniff'); if (head.httpEtag) headers.set('ETag', head.httpEtag);
  const isInline = /^(image|video|audio)\//.test(mime) || mime === 'application/pdf';
  const forceDownload = url.searchParams.get('download') === '1' || !isInline;
  headers.set('Content-Disposition', contentDisposition(forceDownload ? 'attachment' : 'inline', rec?.name || key.split('/').pop()));
  if (status === 206) { headers.set('Content-Range', `bytes ${start}-${end}/${total}`); headers.set('Content-Length', String(end - start + 1)); }
  else headers.set('Content-Length', String(total));
  if (request.method === 'HEAD') return new Response(null, { status, headers });
  const obj = status === 206 ? await env.FILES.get(key, { range: { offset: start, length: end - start + 1 } }) : await env.FILES.get(key);
  if (!obj) return new Response('File not found', { status: 404 });
  return new Response(obj.body, { status, headers });
}

/* -------------------------------------------------------------------------- */
/*                                 API routes                                 */
/* -------------------------------------------------------------------------- */
async function handleApi(request, env, ctx, url) {
  const path = url.pathname; const method = request.method.toUpperCase();
  await initDb(env);

  if (path === '/api/health' && method === 'GET') return json({ ok: true, time: nowIso() });

  if (path === '/api/site' && method === 'GET') {
    const settings = await getSettings(env);
    const [projects, services, pricing, process, reviews, faqs, allOffers] = await Promise.all([
      listCollection(env, 'projects', ' WHERE visible = 1'), listCollection(env, 'services', ' WHERE visible = 1'), listCollection(env, 'pricing', ' WHERE visible = 1'), listCollection(env, 'process'), listCollection(env, 'reviews', ' WHERE visible = 1'), listCollection(env, 'faqs'), listCollection(env, 'offers')
    ]);
    const liveOffers = allOffers.filter((o) => o.live);
    return json({ settings, projects, services, pricing, process, reviews, faqs, offer: liveOffers[0] || null, updatedAt: nowIso() });
  }

  if (path === '/api/contact' && method === 'POST') {
    let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
    if (body.website) return json({ ok: true, notified: false });
    const name = String(body.name || '').trim().slice(0, 100), email = String(body.email || '').trim().slice(0, 160), need = String(body.need || '').trim().slice(0, 2500), budget = String(body.budget || '').trim().slice(0, 80);
    if (name.length < 2) return bad('Please enter your name.');
    if (!isEmail(email)) return bad('Please enter a valid email address.');
    if (need.length < 5) return bad('Tell me a little about what you need (at least 5 characters).');
    if (!budget) return bad('Please choose a budget range.');
    const created = nowIso();
    const res = await env.DB.prepare('INSERT INTO messages (name, email, need, budget, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(name, email, need, budget, 'new', created).run();
    let notified = false, notifyError = '';
    try {
      const settings = await getSettings(env);
      if (settings.contactEmail && isEmail(settings.contactEmail)) {
        const text = `New project brief from your website\n\nName: ${name}\nEmail: ${email}\nBudget: ${budget}\n\nWhat they need:\n${need}\n\nReply directly to ${email}.\n— Zainverse Edits website`;
        const notify = await Promise.race([sendEmail(env, { to: settings.contactEmail, subject: `New project brief — ${name}`, text }), new Promise((r) => setTimeout(() => r({ ok: false, error: 'Email service timed out.' }), 9500))]);
        notified = !!notify.ok; notifyError = notify.error || '';
      }
    } catch (e) { notifyError = e?.message || ''; }
    return json({ ok: true, id: res.meta.last_row_id, notified, notifyError: notified ? '' : notifyError });
  }

  if (path === '/api/subscribe' && method === 'POST') {
    let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
    if (body.website) return json({ ok: true });
    const email = String(body.email || '').trim().toLowerCase().slice(0, 180);
    if (!isEmail(email)) return bad('Please enter a valid email address.');
    const r = await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)').bind(email, nowIso()).run();
    return json({ ok: true, added: !!(r.meta && r.meta.changes) });
  }

  if (path === '/api/admin/login' && method === 'POST') {
    let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
    const password = String(body.password || '');
    const hash = await getMeta(env, 'admin_password_hash'); const salt = await getMeta(env, 'admin_password_salt');
    if (!hash || !salt) return bad('Admin account is not ready.', 500);
    const candidate = await derivePassword(password, salt);
    if (!timingSafeEqual(candidate, hash)) { await new Promise((r) => setTimeout(r, 350)); return bad('Wrong password. Try again.', 401); }
    const { token, expiresAt } = await signToken(env);
    return json({ ok: true, token, expiresAt });
  }

  if (path.startsWith('/api/admin/')) {
    const admin = await requireAdmin(request, env);
    if (!admin) return bad('Your session expired. Please log in again.', 401);

    if (path === '/api/admin/data' && method === 'GET') return json(await getAdminData(env));

    if (path === '/api/admin/settings' && method === 'PUT') {
      let body; try { body = await request.json(); } catch { return bad('Invalid settings data.'); }
      const current = await getSettings(env); const saved = await saveSettings(env, body, current); return json({ ok: true, settings: saved });
    }

    if (path === '/api/admin/password' && method === 'POST') {
      let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
      const current = String(body.currentPassword || ''), next = String(body.newPassword || '');
      const hash = await getMeta(env, 'admin_password_hash'), salt = await getMeta(env, 'admin_password_salt');
      if (!timingSafeEqual(await derivePassword(current, salt), hash)) return bad('Current password is wrong.', 400);
      if (next.length < 8) return bad('New password must be at least 8 characters.', 400);
      const newSalt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
      await setMeta(env, 'admin_password_salt', newSalt); await setMeta(env, 'admin_password_hash', await derivePassword(next, newSalt));
      return json({ ok: true });
    }

    if (path === '/api/admin/upload' && method === 'POST') return handleUpload(request, env, url);

    if (path === '/api/admin/ai' && method === 'POST') {
      let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
      try { const out = await runAi(env, body.text || ''); return json({ ok: true, ...out }); } catch (e) { return bad(e.message || 'Order failed.', e.status || 400); }
    }

    if (path === '/api/admin/broadcast' && method === 'POST') {
      let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
      const subject = String(body.subject || '').trim().slice(0, 160), message = String(body.message || '').trim().slice(0, 8000);
      if (subject.length < 2) return bad('Add a subject for the email.');
      if (message.length < 5) return bad('Write a short message for your subscribers.');
      if (!env.RESEND_API_KEY) return json({ error: 'Email delivery is not set up. Add RESEND_API_KEY as a Worker secret, then try again.' }, 503);
      const subs = (await env.DB.prepare('SELECT email FROM subscribers ORDER BY id ASC').all()).results || [];
      if (!subs.length) return bad('No subscribers yet. Share your site to collect emails first.');
      let sent = 0, failed = 0, firstError = '';
      for (let i = 0; i < subs.length; i += 8) {
        const batch = subs.slice(i, i + 8);
        const settled = await Promise.all(batch.map((s) => sendEmail(env, { to: s.email, subject, text: message })));
        settled.forEach((r) => { if (r.ok) sent++; else { failed++; if (!firstError) firstError = r.error || 'Send failed.'; } });
      }
      const err = failed ? (sent ? `${failed} of ${subs.length} emails failed. ${firstError}` : firstError) : '';
      await env.DB.prepare('INSERT INTO broadcasts (subject, body, recipients, sent, failed, error, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(subject, message, subs.length, sent, failed, err, nowIso()).run();
      return json({ ok: failed === 0, sent, failed, recipients: subs.length, error: err });
    }

    if (path === '/api/admin/offers/stop-all' && method === 'POST') {
      await env.DB.prepare('UPDATE offers SET active = 0, updated_at = ? WHERE active = 1').bind(nowIso()).run(); return json({ ok: true });
    }

    if (path === '/api/admin/messages' && method === 'GET') return json({ messages: (await env.DB.prepare('SELECT * FROM messages ORDER BY created_at DESC, id DESC').all()).results.map(outMessage) });

    let m;
    if ((m = path.match(/^\/api\/admin\/messages\/(\d+)$/)) && (method === 'PUT' || method === 'DELETE')) {
      const id = toInt(m[1]);
      if (method === 'DELETE') { await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run(); return json({ ok: true }); }
      let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
      const status = String(body.status || 'new'); if (!['new', 'read', 'client'].includes(status)) return bad('Invalid message status.');
      await env.DB.prepare('UPDATE messages SET status = ? WHERE id = ?').bind(status, id).run(); return json({ ok: true, id, status });
    }
    if ((m = path.match(/^\/api\/admin\/subscribers\/(\d+)$/)) && method === 'DELETE') { await env.DB.prepare('DELETE FROM subscribers WHERE id = ?').bind(toInt(m[1])).run(); return json({ ok: true }); }

    if ((m = path.match(/^\/api\/admin\/(projects|services|pricing|process|reviews|faqs|offers)(?:\/(\d+))?$/)) && ['POST', 'PUT', 'DELETE'].includes(method)) {
      const name = m[1], id = m[2] ? toInt(m[2]) : null;
      try {
        if (method === 'POST' && !id) { let body; try { body = await request.json(); } catch { return bad('Invalid request data.'); } return json({ ok: true, item: await createItem(env, name, body), collection: name }, 201); }
        if (method === 'PUT' && id) { let body; try { body = await request.json(); } catch { return bad('Invalid request data.'); } return json({ ok: true, item: await updateItem(env, name, id, body), collection: name }); }
        if (method === 'DELETE' && id) return json(await deleteItem(env, name, id));
        return bad('Invalid request.', 405);
      } catch (e) { return bad(e.message || 'Could not save changes.', e.status || 400); }
    }
    if ((m = path.match(/^\/api\/admin\/(projects|services|pricing|process|reviews|faqs)\/reorder$/)) && method === 'POST') {
      let body; try { body = await request.json(); } catch { return bad('Invalid request.'); }
      try { return json(await reorderItems(env, m[1], body.ids)); } catch (e) { return bad(e.message || 'Could not reorder.', e.status || 400); }
    }
  }

  return bad('Not found.', 404);
}

/* -------------------------------------------------------------------------- */
/*                         HTML shell + link preview tags                     */
/* -------------------------------------------------------------------------- */
function absoluteUrl(value, origin) { if (!value) return ''; if (/^https?:\/\//i.test(value)) return value; return origin + (value.startsWith('/') ? value : '/' + value); }
function renderMeta(settings, origin, pathname) {
  const title = settings.seo.title || `${settings.siteName} — Video Editor`;
  const desc = settings.seo.description || settings.pitch;
  const imgPath = settings.seo.ogImageUrl || '/og-image.png';
  const img = absoluteUrl(imgPath, origin);
  const url = origin + (pathname === '/index.html' ? '/' : pathname);
  const alt = `${settings.siteName} — Video Editor`;
  const t = escapeHtml(title), d = escapeHtml(desc), i = escapeHtml(img), u = escapeHtml(url), a = escapeHtml(alt), n = escapeHtml(settings.siteName), c = escapeHtml(settings.colors.accent);
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}">`,
    `<meta name="theme-color" content="${c}">`,
    `<link rel="canonical" href="${u}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${n}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:url" content="${u}">`,
    `<meta property="og:image" content="${i}">`,
    `<meta property="og:image:secure_url" content="${i}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${a}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${t}">`,
    `<meta name="twitter:description" content="${d}">`,
    `<meta name="twitter:image" content="${i}">`,
    `<meta name="twitter:image:alt" content="${a}">`,
    `<meta name="twitter:url" content="${u}">`
  ].join('\n    ');
}

async function handleDocument(request, env, url) {
  const assetRes = await env.ASSETS.fetch(new Request(new URL('/index.html', url.origin).toString(), { method: 'GET', headers: { Accept: 'text/html' } }));
  let html = await assetRes.text();
  let settings = defaultSettings();
  try { settings = await getSettings(env); } catch (e) { console.error('settings for meta failed', e); }
  const origin = url.origin;
  html = html.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
  html = html.replace('<!--OG_META-->', renderMeta(settings, origin, url.pathname));
  const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache, no-store, must-revalidate', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers });
}

/* -------------------------------------------------------------------------- */
/*                                   fetch                                    */
/* -------------------------------------------------------------------------- */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) return await handleApi(request, env, ctx, url);
      if (url.pathname.startsWith('/files/')) return await handleFile(request, env, url);
      const isDoc = request.method === 'GET' || request.method === 'HEAD' ? (url.pathname === '/' || url.pathname === '/index.html' || !/\.[a-zA-Z0-9]+$/.test(url.pathname)) : false;
      if (isDoc) return await handleDocument(request, env, url);
      return await env.ASSETS.fetch(request);
    } catch (err) {
      console.error('Worker error', err);
      if (url.pathname.startsWith('/api/')) return json({ error: 'Something went wrong on the server. Please try again.' }, 500);
      return new Response('Something went wrong. Please try again.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  }
};
