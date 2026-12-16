// Builds the custom poster artwork, link-preview image and motion-video frames.
// Run: npm run art
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public/assets');
const FRAMES = path.join(ROOT, '.cache/frames');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });

const FONTS = ['Anton-Regular.ttf', 'ArchivoBlack-Regular.ttf', 'DMSans.ttf', 'JetBrainsMono.ttf'].map(f => path.join(ROOT, 'scripts/fonts', f));
const C = { ink: '#11100D', paper: '#F2EEE4', accent: '#FF4A1C', lime: '#D7FF3F', blue: '#1D2B4F', white: '#FFFFFF' };

function render(svg, outFile, width) {
  const resvg = new Resvg(svg, {
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'DM Sans' },
  });
  fs.writeFileSync(outFile, resvg.render().asPng());
  console.log('art ->', path.relative(ROOT, outFile));
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${o.f || 'Anton'}" font-size="${o.s || 64}" font-weight="${o.w || 400}" fill="${o.fill || C.ink}" ${o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw || 6}" paint-order="stroke" stroke-linejoin="round"` : ''} letter-spacing="${o.ls || 0}" text-anchor="${o.anchor || 'start'}" ${o.opacity ? `opacity="${o.opacity}"` : ''}>${esc(s)}</text>`;
const mono = (x, y, s, o = {}) => txt(x, y, s, { f: 'JetBrains Mono', s: 22, w: 500, ls: 2, ...o });
const grid = (w, h, color = C.ink, op = 0.1, step = 80) => {
  let s = '';
  for (let x = step; x < w; x += step) s += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${color}" stroke-width="1.5" opacity="${op}"/>`;
  for (let y = step; y < h; y += step) s += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${color}" stroke-width="1.5" opacity="${op}"/>`;
  return s;
};
const base = (w, h, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>`;
const chip = (x, y, label, bg, fg, o = {}) => {
  const w = label.length * 14 + 36;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="44" rx="22" fill="${bg}" stroke="${C.ink}" stroke-width="4"/>${mono(x + 18, y + 29, label, { s: 18, fill: fg, ls: 1.2 })}</g>`;
};

/* ---------------------------------- posters --------------------------------- */
function posterHook() {
  const w = 1200, h = 800;
  let s = base(w, h, C.accent) + grid(w, h, C.ink, .1, 100);
  s += `<circle cx="910" cy="300" r="270" fill="${C.ink}"/>`;
  s += `<path d="M1010 118 C1170 190 1120 420 900 430" fill="none" stroke="${C.paper}" stroke-width="34" stroke-linecap="round"/>`;
  s += `<path d="M900 430 l-34 -62 M900 430 l62 -28" stroke="${C.paper}" stroke-width="30" stroke-linecap="round"/>`;
  s += `<path d="M900 196 L1062 300 L900 404 Z" fill="${C.lime}"/>`;
  s += txt(520, 665, '7', { s: 620, fill: C.lime, stroke: C.ink, sw: 16 });
  s += `<path d="M55 630 H420 M55 670 H360" stroke="${C.paper}" stroke-width="14"/>`;
  s += mono(56, 66, '(CASE 01 / REELS)', { s: 22, fill: C.ink });
  s += chip(940, 48, '00:00:38', C.paper, C.ink);
  s += txt(56, 520, 'THE 7-SECOND', { s: 108, fill: C.ink });
  s += txt(48, 735, 'HOOK.', { s: 190, fill: C.paper, stroke: C.ink, sw: 14 });
  s += mono(878, 760, 'PREMIERE PRO / AE', { s: 17, fill: C.ink });
  return s + '</svg>';
}
function posterFounder() {
  const w = 1200, h = 800;
  let s = base(w, h, C.paper) + grid(w, h, C.ink, .085, 100);
  s += `<rect x="0" y="0" width="16" height="${h}" fill="${C.accent}"/>`;
  s += mono(56, 64, '(CASE 02 / YOUTUBE)', { s: 22 });
  s += chip(956, 42, '08:42', C.ink, C.paper);
  s += `<g transform="rotate(-5 890 310)">`;
  s += `<circle cx="890" cy="310" r="152" fill="none" stroke="${C.ink}" stroke-opacity=".12" stroke-width="46"/>`;
  s += `<circle cx="890" cy="310" r="152" fill="none" stroke="${C.accent}" stroke-width="46" stroke-dasharray="649 955" transform="rotate(-90 890 310)"/>`;
  s += txt(890, 330, '68%', { s: 104, anchor: 'middle' });
  s += mono(890, 370, 'AVG. VIEW', { s: 17, anchor: 'middle' });
  s += `</g>`;
  s += `<rect x="690" y="500" width="62" height="124" fill="${C.ink}"/><rect x="770" y="450" width="62" height="174" fill="${C.ink}"/><rect x="850" y="392" width="62" height="232" fill="${C.accent}" stroke="${C.ink}" stroke-width="5"/><rect x="930" y="464" width="62" height="160" fill="${C.lime}" stroke="${C.ink}" stroke-width="5"/>`;
  s += `<path d="M690 630 H1120" stroke="${C.ink}" stroke-width="5"/>`;
  s += txt(48, 270, 'FOUNDER', { s: 178 });
  s += txt(48, 432, 'MODE,', { s: 178, fill: C.accent, stroke: C.ink, sw: 8 });
  s += txt(52, 560, 'EXPLAINED', { s: 102 });
  s += `<rect x="50" y="586" width="468" height="20" fill="${C.lime}" stroke="${C.ink}" stroke-width="4"/>`;
  s += mono(54, 756, 'RETENTION EDIT / 412K VIEWS', { s: 20 });
  s += `<path d="M760 756 H1140" stroke="${C.ink}" stroke-width="4"/><circle cx="760" cy="756" r="10" fill="${C.accent}"/>`;
  return s + '</svg>';
}
function posterAudio() {
  const w = 1200, h = 800;
  let s = base(w, h, C.ink) + grid(w, h, C.paper, .055, 100);
  s += `<circle cx="880" cy="305" r="252" fill="${C.accent}"/>`;
  s += `<circle cx="880" cy="305" r="290" fill="none" stroke="${C.paper}" stroke-width="4" stroke-dasharray="4 18"/>`;
  s += `<path d="M720 370 C720 100 1040 100 1040 370" fill="none" stroke="${C.paper}" stroke-width="48" stroke-linecap="round"/>`;
  s += `<path d="M745 320 C758 168 1002 168 1015 320" fill="none" stroke="${C.lime}" stroke-width="12" stroke-linecap="round"/>`;
  s += `<rect x="674" y="330" width="112" height="200" rx="52" fill="${C.paper}" stroke="${C.ink}" stroke-width="10"/><rect x="704" y="372" width="52" height="116" rx="26" fill="${C.ink}"/>`;
  s += `<rect x="974" y="330" width="112" height="200" rx="52" fill="${C.paper}" stroke="${C.ink}" stroke-width="10"/><rect x="1004" y="372" width="52" height="116" rx="26" fill="${C.ink}"/>`;
  s += `<path d="M590 300 q-34 70 0 140 M556 265 q-60 110 0 220" fill="none" stroke="${C.lime}" stroke-width="14" stroke-linecap="round"/>`;
  s += `<path d="M1170 300 q34 70 0 140 M1204 265 q60 110 0 220" fill="none" stroke="${C.lime}" stroke-width="14" stroke-linecap="round"/>`;
  s += mono(56, 64, '(CASE 03 / PAID ADS)', { s: 22, fill: C.paper });
  s += chip(940, 44, '00:00:30', C.lime, C.ink);
  s += txt(52, 258, 'NOISE', { s: 180, fill: C.paper });
  s += txt(54, 378, 'CANCELLING,', { s: 92, fill: C.lime });
  s += txt(48, 566, 'PROVEN.', { s: 182, fill: C.accent, stroke: C.paper, sw: 5 });
  s += `<rect x="56" y="620" width="360" height="64" fill="${C.paper}"/>` + mono(76, 662, '3.1× ROAS / 1.8M VIEWS', { s: 20, fill: C.ink });
  s += mono(56, 754, '30s MASTER + 15s / 10s / 6s CUTDOWNS', { s: 17, fill: C.paper, opacity: .75 });
  return s + '</svg>';
}
function posterStreak() {
  const w = 1200, h = 800;
  let s = base(w, h, C.lime) + grid(w, h, C.ink, .09, 100);
  s += `<g transform="rotate(7 940 390)">`;
  s += `<rect x="782" y="100" width="322" height="604" rx="48" fill="${C.ink}"/>`;
  s += `<rect x="798" y="116" width="290" height="572" rx="36" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>`;
  s += `<rect x="884" y="130" width="118" height="20" rx="10" fill="${C.ink}"/>`;
  s += mono(826, 196, 'DAY STREAK', { s: 16 });
  s += txt(944, 300, '21', { s: 132, anchor: 'middle' });
  const days = ['M','T','W','T','F','S','S'];
  days.forEach((d, i) => { const x = 828 + (i % 4) * 62, y = 344 + Math.floor(i / 4) * 64; s += `<rect x="${x}" y="${y}" width="48" height="48" rx="10" fill="${i < 6 ? C.accent : C.paper}" stroke="${C.ink}" stroke-width="5"/>` + mono(x + 18, y + 31, d, { s: 16, fill: i < 6 ? C.ink : C.ink }); });
  s += `<path d="M960 454 L908 544 H950 L922 624 L1014 516 H968 L998 454 Z" fill="${C.lime}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<rect x="826" y="640" width="234" height="28" rx="14" fill="${C.ink}"/>`;
  s += `</g>`;
  s += mono(56, 64, '(CASE 04 / SHORTS)', { s: 22 });
  s += chip(60, 86, '00:00:45', C.paper, C.ink);
  s += txt(48, 304, 'STREAK', { s: 190 });
  s += txt(48, 456, 'STARTS', { s: 172 });
  s += txt(48, 630, 'HERE.', { s: 172, fill: C.accent, stroke: C.ink, sw: 9 });
  s += mono(56, 752, '890K VIEWS / 14K SAVES', { s: 20 });
  s += `<path d="M430 680 l24 24 M470 650 l20 20 M410 716 l16 16" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
  return s + '</svg>';
}
function posterFood() {
  const w = 1200, h = 800;
  let s = base(w, h, C.paper) + grid(w, h, C.ink, .07, 100);
  s += `<rect x="0" y="0" width="${w}" height="16" fill="${C.accent}"/>`;
  s += mono(56, 68, '(CASE 05 / REELS SERIES)', { s: 22 });
  s += chip(944, 46, '00:00:52', C.ink, C.paper);
  s += `<circle cx="850" cy="345" r="255" fill="${C.accent}" stroke="${C.ink}" stroke-width="12"/>`;
  s += `<circle cx="850" cy="345" r="198" fill="${C.ink}"/>`;
  s += `<g fill="none" stroke-linecap="round">`;
  s += `<path d="M700 300 C760 210 900 420 1010 300" stroke="${C.paper}" stroke-width="20"/><path d="M680 370 C780 280 900 480 1030 365" stroke="${C.lime}" stroke-width="18"/><path d="M715 430 C800 350 930 510 1000 425" stroke="${C.paper}" stroke-width="20"/><path d="M760 250 C840 210 930 260 970 230" stroke="${C.paper}" stroke-width="14"/><path d="M750 470 C820 450 890 490 950 460" stroke="${C.lime}" stroke-width="14"/>`;
  s += `</g>`;
  s += `<rect x="1046" y="318" width="190" height="54" rx="27" fill="${C.ink}" transform="rotate(-10 1046 318)"/>`;
  s += `<path d="M728 202 q-26 -44 8 -86 M800 176 q-24 -40 6 -78 M880 170 q-22 -38 4 -74" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" opacity=".8"/>`;
  s += txt(48, 274, 'ONE PAN.', { s: 142 });
  s += txt(48, 444, 'FIVE', { s: 194, fill: C.accent, stroke: C.ink, sw: 9 });
  s += txt(48, 614, 'NIGHTS.', { s: 152 });
  s += `<rect x="52" y="646" width="346" height="54" fill="${C.ink}"/>` + mono(72, 682, '+63K FOLLOWERS / 30 DAYS', { s: 17, fill: C.lime });
  s += mono(56, 756, 'WARM GRADE / SOUND DESIGN / MOTION', { s: 17 });
  return s + '</svg>';
}
function posterMorning() {
  const w = 1200, h = 800;
  let s = base(w, h, C.ink) + grid(w, h, '#F2EEE4', .055, 100);
  s += `<circle cx="880" cy="520" r="296" fill="${C.accent}"/><circle cx="880" cy="520" r="222" fill="${C.paper}"/><circle cx="880" cy="520" r="148" fill="${C.accent}"/><circle cx="880" cy="520" r="78" fill="${C.lime}"/>`;
  s += `<rect x="0" y="520" width="${w}" height="280" fill="${C.ink}" opacity=".35"/>`;
  for (let i = 0; i < 9; i++) s += `<circle cx="${80 + i * 135}" cy="${86 + (i % 3) * 36}" r="${2 + (i % 2)}" fill="${C.paper}" opacity=".6"/>`;
  s += `<path d="M600 552 H1200" stroke="${C.ink}" stroke-width="14"/><path d="M680 552 V620 M800 552 V620 M920 552 V620 M1040 552 V620 M1160 552 V620" stroke="${C.ink}" stroke-width="8"/>`;
  s += `<g fill="${C.ink}"><circle cx="860" cy="456" r="20"/><path d="M846 480 L884 478 L900 548 L884 604 L874 604 L880 552 L862 552 L850 602 L838 600 L848 544 Z"/><path d="M848 492 L816 528 L800 514 L832 476 Z"/><path d="M882 488 L912 520 L934 502 L920 480 L898 470 Z"/></g>`;
  s += mono(56, 64, '(CASE 06 / YOUTUBE DOC)', { s: 22, fill: C.paper });
  s += chip(958, 44, '12:18', C.lime, C.ink);
  s += txt(48, 250, 'THE 4AM', { s: 188, fill: C.paper });
  s += txt(48, 410, 'ADVANTAGE', { s: 132, fill: C.lime, stroke: C.ink, sw: 5 });
  s += `<rect x="52" y="640" width="380" height="62" fill="${C.accent}"/>` + mono(74, 681, '1.1M VIEWS / 48K NEW SUBS', { s: 19, fill: C.ink });
  s += mono(56, 756, 'DOCUMENTARY EDIT / CINEMATIC GRADE', { s: 17, fill: C.paper, opacity: .72 });
  return s + '</svg>';
}

/* ------------------------------- showreel poster ----------------------------- */
function posterReel() {
  const w = 1600, h = 900;
  let s = base(w, h, C.ink) + grid(w, h, C.paper, .06, 100);
  // top film sprocket band
  for (let x = 24; x < w; x += 84) s += `<rect x="${x}" y="24" width="44" height="26" rx="6" fill="${C.paper}" opacity=".9"/>`;
  s += mono(56, 108, 'ZAINVERSE EDITS / SHOWREEL 2026', { s: 24, fill: C.paper, ls: 3 });
  s += chip(1364, 74, '00:00:32', C.lime, C.ink);
  s += `<circle cx="1190" cy="405" r="242" fill="${C.accent}"/>`;
  s += `<circle cx="1190" cy="405" r="270" fill="none" stroke="${C.paper}" stroke-width="3" stroke-dasharray="4 18"/>`;
  s += `<path d="M1138 274 L1330 405 L1138 536 Z" fill="${C.ink}"/>`;
  s += txt(48, 365, 'SHOW', { s: 300, fill: C.paper });
  s += txt(48, 642, 'REEL', { s: 300, fill: C.lime, stroke: C.paper, sw: 5 });
  s += txt(790, 600, '32', { s: 170, fill: C.accent });
  s += mono(794, 644, 'SECONDS / 6 PROJECTS', { s: 19, fill: C.paper });
  // timeline strip
  const ty = 742;
  s += `<rect x="48" y="${ty}" width="1504" height="104" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>`;
  s += `<rect x="70" y="${ty + 18}" width="380" height="24" fill="${C.accent}"/><rect x="454" y="${ty + 18}" width="260" height="24" fill="${C.ink}"/><rect x="718" y="${ty + 18}" width="420" height="24" fill="${C.lime}" stroke="${C.ink}" stroke-width="4"/><rect x="1142" y="${ty + 18}" width="380" height="24" fill="${C.accent}"/>`;
  s += `<rect x="70" y="${ty + 56}" width="540" height="14" fill="${C.ink}" opacity=".2"/><rect x="70" y="${ty + 56}" width="310" height="14" fill="${C.ink}"/><rect x="640" y="${ty + 56}" width="360" height="14" fill="${C.ink}" opacity=".2"/><rect x="640" y="${ty + 56}" width="250" height="14" fill="${C.accent}"/><rect x="1030" y="${ty + 56}" width="492" height="14" fill="${C.ink}" opacity=".2"/><rect x="1030" y="${ty + 56}" width="390" height="14" fill="${C.lime}" stroke="${C.ink}" stroke-width="3"/>`;
  s += `<rect x="742" y="${ty - 16}" width="8" height="136" fill="${C.accent}" stroke="${C.ink}" stroke-width="3"/>`;
  return s + '</svg>';
}

/* -------------------------------- OG image ---------------------------------- */
function ogImage() {
  const w = 1200, h = 630;
  let s = base(w, h, C.paper) + grid(w, h, C.ink, .075, 70);
  s += `<rect x="0" y="0" width="${w}" height="16" fill="${C.ink}"/><rect x="0" y="614" width="${w}" height="16" fill="${C.accent}"/>`;
  s += `<rect x="48" y="48" width="96" height="96" fill="${C.ink}"/>` + txt(96, 120, 'ZV', { s: 58, fill: C.lime, anchor: 'middle' });
  s += mono(166, 88, 'ZAINVERSE EDITS', { s: 24, fill: C.ink, ls: 2.5 });
  s += mono(166, 122, 'PREMIUM VIDEO EDITING / EST. 2018', { s: 15, fill: C.ink, ls: 1.2, opacity: .7 });
  s += `<rect x="906" y="62" width="246" height="58" fill="${C.accent}" stroke="${C.ink}" stroke-width="5"/>` + mono(1029, 99, 'VIDEO EDITOR', { s: 24, fill: C.ink, anchor: 'middle', ls: 2, w: 700 });
  s += `<circle cx="980" cy="360" r="184" fill="${C.accent}" stroke="${C.ink}" stroke-width="8"/>`;
  s += `<path d="M940 262 L1088 360 L940 458 Z" fill="${C.lime}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<path d="M742 186 C842 120 1010 130 1120 214" fill="none" stroke="${C.ink}" stroke-width="6" stroke-dasharray="3 14"/>`;
  s += txt(42, 342, 'ZAINVERSE', { s: 190 });
  s += txt(42, 506, 'EDITS', { s: 190, fill: C.accent, stroke: C.ink, sw: 9 });
  s += `<path d="M540 512 H1120" stroke="${C.ink}" stroke-width="6"/>`;
  s += mono(48, 570, 'SHORT-FORM EDITING FOR YOUTUBE / REELS / SHORTS / ADS', { s: 20, fill: C.ink, ls: 1.2, w: 700 });
  s += `<rect x="760" y="534" width="420" height="58" fill="${C.ink}"/>` + mono(970, 571, 'TURN RAW FOOTAGE INTO ATTENTION', { s: 16, fill: C.lime, anchor: 'middle', ls: 1 });
  return s + '</svg>';
}

/* ---------------------------- video scene cards ----------------------------- */
const PROJECTS = [
  { slug: 'hook', n: '01', cat: 'REELS', title: 'THE 7-SECOND HOOK', metric: '2.4M', metricLabel: 'VIEWS IN 14 DAYS', tools: ['PREMIERE PRO', 'AFTER EFFECTS', 'SOUND DESIGN'], color: C.accent, fg: C.ink, accent: C.lime },
  { slug: 'founder', n: '02', cat: 'YOUTUBE', title: 'FOUNDER MODE, EXPLAINED', metric: '68%', metricLabel: 'AVERAGE VIEW DURATION', tools: ['PREMIERE PRO', 'DAVINCI RESOLVE', 'MOTION GFX'], color: C.paper, fg: C.ink, accent: C.accent },
  { slug: 'audio', n: '03', cat: 'PAID ADS', title: 'NOISE CANCELLING, PROVEN', metric: '3.1×', metricLabel: 'RETURN ON AD SPEND', tools: ['PREMIERE PRO', 'AFTER EFFECTS', 'META ADS'], color: C.ink, fg: C.paper, accent: C.lime },
  { slug: 'streak', n: '04', cat: 'SHORTS', title: 'STREAK STARTS HERE', metric: '14K', metricLabel: 'SAVES ON ONE SHORT', tools: ['CAPCUT', 'PREMIERE PRO', 'CAPTIONS'], color: C.lime, fg: C.ink, accent: C.accent },
  { slug: 'food', n: '05', cat: 'REELS SERIES', title: 'ONE PAN, FIVE NIGHTS', metric: '+63K', metricLabel: 'FOLLOWERS IN 30 DAYS', tools: ['PREMIERE PRO', 'AFTER EFFECTS', 'COLOR'], color: C.paper, fg: C.ink, accent: C.accent },
  { slug: '4am', n: '06', cat: 'YOUTUBE DOC', title: 'THE 4AM ADVANTAGE', metric: '1.1M', metricLabel: 'VIEWS / 48K NEW SUBS', tools: ['DAVINCI RESOLVE', 'PREMIERE PRO', 'SOUND DESIGN'], color: C.ink, fg: C.paper, accent: C.lime },
];
function sceneCard(p, kind, w = 1280, h = 720) {
  let s = base(w, h, p.color) + grid(w, h, p.fg, p.fg === C.paper ? .055 : .085, 80);
  s += mono(54, 66, `CASE ${p.n} / ${p.cat}`, { s: 21, fill: p.fg });
  s += chip(w - 210, 42, kind === 1 ? '00:00:08' : kind === 2 ? '00:00:05' : '00:00:02', p.accent, C.ink);
  if (kind === 1) {
    // Title scene: main poster art is shown full-frame, no extra overlay.
    return s + '</svg>';
  }
  if (kind === 2) {
    s += `<rect x="54" y="150" width="${w - 108}" height="4" fill="${p.fg}" opacity=".5"/>`;
    s += mono(56, 136, 'THE RESULT', { s: 22, fill: p.fg, w: 700 });
    s += txt(44, 438, p.metric, { s: 320, fill: p.accent, stroke: C.ink, sw: 10 });
    s += txt(58, 542, p.metricLabel, { s: 62, fill: p.fg });
    s += `<rect x="56" y="594" width="${w - 112}" height="66" fill="${C.ink}"/>` + mono(76, 636, 'HOOK-FIRST EDIT / CLEAN SOUND / SHARP PACING', { s: 21, fill: C.paper });
    return s + '</svg>';
  }
  // kind 3: tools / CTA card
  s += mono(56, 160, 'THE EDIT', { s: 22, fill: p.fg, w: 700 });
  const words = p.title.split(' ');
  let line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
  let line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
  s += txt(48, 320, line1, { s: line1.length > 12 ? 100 : 126, fill: p.fg });
  s += txt(48, 446, line2, { s: line2.length > 12 ? 100 : 126, fill: p.accent, stroke: C.ink, sw: 6 });
  s += `<path d="M56 492 H${w - 56}" stroke="${p.fg}" stroke-width="4" opacity=".5"/>`;
  p.tools.forEach((t, i) => {
    const x = 56 + i * 388;
    s += `<rect x="${x}" y="530" width="356" height="58" fill="none" stroke="${p.fg}" stroke-width="4"/>` + mono(x + 22, 566, t, { s: 19, fill: p.fg, w: 700 });
  });
  s += mono(56, 668, `ZAINVERSE EDITS / CASE ${p.n}`, { s: 18, fill: p.fg, opacity: .85 });
  s += txt(w - 56, 668, 'WATCH FULL CASE ↗', { f: 'JetBrains Mono', s: 18, w: 700, fill: p.fg, anchor: 'end' });
  return s + '</svg>';
}

/* ---------------------------------- write ----------------------------------- */
const posters = { 'work-hook.png': [posterHook, 1200], 'work-founder.png': [posterFounder, 1200], 'work-audio.png': [posterAudio, 1200], 'work-streak.png': [posterStreak, 1200], 'work-food.png': [posterFood, 1200], 'work-4am.png': [posterMorning, 1200], 'hero-reel.png': [posterReel, 1600] };
for (const [file, [fn, width]] of Object.entries(posters)) render(fn(), path.join(OUT, file), width);
render(ogImage(), path.join(OUT, 'og-image.png'), 1200);
fs.copyFileSync(path.join(OUT, 'og-image.png'), path.join(ROOT, 'public/og-image.png')); // default share image used by the Worker

// Scene frames used by the media builder: 0 = raw poster, 1 = metric card, 2 = tools card.
for (const p of PROJECTS) {
  const posterFn = { hook: posterHook, founder: posterFounder, audio: posterAudio, streak: posterStreak, food: posterFood, '4am': posterMorning }[p.slug];
  render(posterFn(), path.join(FRAMES, `${p.slug}-0.png`), 1280);
  render(sceneCard(p, 2, 1280, 720), path.join(FRAMES, `${p.slug}-1.png`), 1280);
  render(sceneCard(p, 3, 1280, 720), path.join(FRAMES, `${p.slug}-2.png`), 1280);
}

// Showreel scene cards (16 scenes for 32 seconds).
const REEL_SCENES = [
  { bg: C.ink, fg: C.paper, title: ['ZAINVERSE', 'EDITS'], sub: 'SHOWREEL / 2026', art: 'play' },
  { bg: C.accent, fg: C.ink, title: ['SHORT-FORM', 'THAT SELLS.'], sub: 'REELS / SHORTS / YOUTUBE / ADS', art: 'bars' },
  { bg: C.paper, fg: C.ink, title: ['HOOK.', 'HOLD.', 'PAYOFF.'], sub: 'THE EDITING RULE I CUT BY', art: 'rule' },
  { bg: C.lime, fg: C.ink, title: ['240+', 'VIDEOS CUT'], sub: '18M+ VIEWS / 42 CLIENTS', art: 'wave' },
  { bg: C.ink, fg: C.paper, title: ['CASE 01', 'THE 7-SECOND', 'HOOK.'], sub: '2.4M VIEWS / REELS', art: 'hook' },
  { bg: C.accent, fg: C.ink, title: ['2.4M', 'VIEWS.'], sub: 'IN 14 DAYS / ONE REEL', art: 'wave' },
  { bg: C.paper, fg: C.ink, title: ['CASE 02', 'FOUNDER', 'MODE.'], sub: '412K VIEWS / 68% AVD', art: 'retention' },
  { bg: C.lime, fg: C.ink, title: ['68%', 'WATCHED'], sub: 'YOUTUBE LONG-FORM', art: 'bars' },
  { bg: C.ink, fg: C.paper, title: ['CASE 03', 'NOISE', 'CANCELLING.'], sub: '3.1x ROAS / PAID ADS', art: 'hook' },
  { bg: C.accent, fg: C.ink, title: ['3.1×', 'ROAS.'], sub: '15s CUTDOWN / META ADS', art: 'rule' },
  { bg: C.paper, fg: C.ink, title: ['CASE 04', 'STREAK', 'STARTS HERE.'], sub: '890K VIEWS / 14K SAVES', art: 'retention' },
  { bg: C.ink, fg: C.paper, title: ['CASE 05', 'ONE PAN,', 'FIVE NIGHTS.'], sub: '+63K FOLLOWERS / 30 DAYS', art: 'bars' },
  { bg: C.lime, fg: C.ink, title: ['CASE 06', 'THE 4AM', 'ADVANTAGE.'], sub: '1.1M VIEWS / 48K NEW SUBS', art: 'hook' },
  { bg: C.accent, fg: C.ink, title: ['SOUND.', 'PACING.', 'MOTION.'], sub: 'EVERY FRAME HAS A JOB', art: 'wave' },
  { bg: C.paper, fg: C.ink, title: ['YOUR NEXT', 'VIDEO', 'STARTS HERE.'], sub: '2 SLOTS OPEN THIS MONTH', art: 'retention' },
  { bg: C.ink, fg: C.paper, title: ['HIRE ME.'], sub: 'ZAINVERSE EDITS / REPLY IN 2 HOURS', art: 'play' },
];
function reelScene(sc, i, w = 1280, h = 720) {
  let s = base(w, h, sc.bg) + grid(w, h, sc.fg, sc.fg === C.paper ? .055 : .075, 80);
  const accent = sc.bg === C.accent ? C.ink : sc.bg === C.lime ? C.accent : C.accent;
  s += mono(50, 60, `ZAINVERSE EDITS / REEL 2026`, { s: 19, fill: sc.fg, w: 700 });
  s += mono(w - 50, 60, `${String(i * 2).padStart(2, '0')}:00 / 00:32`, { s: 18, fill: sc.fg, anchor: 'end' });
  if (sc.art === 'play') {
    s += `<circle cx="${w - 290}" cy="330" r="188" fill="${accent}"/><path d="M${w - 328} 228 L${w - 154} 330 L${w - 328} 432 Z" fill="${sc.bg === C.ink ? C.ink : C.lime}" stroke="${C.ink}" stroke-width="8"/>`;
  } else if (sc.art === 'bars') {
    for (let b = 0; b < 7; b++) s += `<rect x="${w - 460 + b * 62}" y="${220 + (b % 3) * 38}" width="44" height="${220 - (b % 3) * 38}" fill="${b % 2 ? accent : sc.fg}" opacity="${b % 2 ? 1 : .9}"/>`;
  } else if (sc.art === 'rule') {
    s += `<circle cx="${w - 300}" cy="330" r="174" fill="none" stroke="${accent}" stroke-width="38"/><circle cx="${w - 300}" cy="330" r="174" fill="none" stroke="${sc.fg}" stroke-width="6" stroke-dasharray="6 16"/><circle cx="${w - 300}" cy="330" r="62" fill="${sc.fg}"/>`;
  } else if (sc.art === 'retention') {
    s += `<path d="M${w - 540} 470 L${w - 420} 360 L${w - 320} 390 L${w - 160} 220" fill="none" stroke="${accent}" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/><path d="M${w - 540} 520 H${w - 80}" stroke="${sc.fg}" stroke-width="5"/>`;
  } else {
    s += `<path d="M${w - 560} 360 q40 -180 80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="${accent}" stroke-width="22" stroke-linecap="round"/>`;
  }
  const n = sc.title.length;
  const sizes = { 1: 250, 2: 172, 3: 132, 4: 104 }[n] || 120;
  sc.title.forEach((line, k) => {
    const y = n === 1 ? 440 : 250 + k * (sizes * 0.92);
    const fill = (n === 1 || (n === 3 && k === 2) || (n === 2 && k === 1)) ? accent : sc.fg;
    s += txt(46, y, line, { s: sizes, fill, stroke: (fill === accent && sc.bg !== C.accent) ? C.ink : undefined, sw: 8 });
  });
  s += `<rect x="50" y="606" width="${Math.min(sc.sub.length * 14 + 44, w - 100)}" height="50" fill="${n === 1 ? accent : sc.fg}"/>` + mono(70, 638, sc.sub, { s: 19, fill: n === 1 ? C.ink : sc.bg, w: 700 });
  return s + '</svg>';
}
REEL_SCENES.forEach((sc, i) => render(reelScene(sc, i), path.join(FRAMES, `reel-${String(i).padStart(2, '0')}.png`), 1280));

// favicon
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="12" fill="#11100D"/><path d="M8 38 L30 8 H44 L22 38 Z" fill="#FF4A1C"/><text x="32" y="48" font-family="Anton, Arial Black, sans-serif" font-size="30" fill="#D7FF3F" text-anchor="middle">ZV</text></svg>`;
fs.writeFileSync(path.join(ROOT, 'public/favicon.svg'), fav);
console.log('Art build complete.');
