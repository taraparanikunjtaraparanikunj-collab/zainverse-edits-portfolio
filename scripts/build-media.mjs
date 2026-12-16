// Builds the self-hosted motion clips from the generated poster frames and a synthesised beat.
// Run: npm run build:media
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';

const ROOT = process.cwd();
const FRAMES = path.join(ROOT, '.cache/frames');
const MEDIA = path.join(ROOT, 'public/media');
const CACHE = path.join(ROOT, '.cache');
fs.mkdirSync(MEDIA, { recursive: true });

/* ------------------------------- music synth -------------------------------- */
function synthWav(file, seconds, variant = 0) {
  const sr = 44100, n = Math.floor(sr * seconds);
  const L = new Float32Array(n), R = new Float32Array(n);
  let seed = 20261215 + variant * 97;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
  const add = (t, dur, fn, pan = 0) => {
    const start = Math.floor(t * sr), len = Math.floor(dur * sr);
    for (let i = 0; i < len && start + i < n; i++) {
      if (start + i < 0) continue;
      const v = fn(i / sr, dur);
      L[start + i] += v * (1 - Math.max(0, pan));
      R[start + i] += v * (1 + Math.min(0, pan));
    }
  };
  const step = 0.5; // 120 BPM
  const bars = Math.ceil(seconds / 2);
  const bassSeq = [65.41, 65.41, 77.78, 58.27, 65.41, 65.41, 87.31, 77.78];
  const arp = [261.63, 311.13, 392.0, 466.16, 523.25, 466.16, 392.0, 311.13, 261.63, 311.13, 392.0, 622.25, 523.25, 466.16, 392.0, 311.13];
  const introBeats = 2; // 1 second of hats before the kick drops
  for (let b = 0; b < Math.floor(seconds / step); b++) {
    const t = b * step;
    // hats every eighth
    for (let e = 0; e < 2; e++) add(t + e * 0.25, 0.06, (x) => rnd() * Math.exp(-x * 90) * (e ? 0.11 : 0.06), e ? 0.2 : -0.2);
    if (b < introBeats) continue;
    // kick (four on the floor, softer on off beat)
    add(t, 0.28, (x) => { const f = 48 + 90 * Math.exp(-x * 34); return Math.sin(2 * Math.PI * f * x) * Math.exp(-x * 15) * 0.72; });
    // clap/snare on 2 + 4
    if (b % 2 === 1) add(t, 0.22, (x) => (rnd() * 0.45 + Math.sin(2 * Math.PI * 190 * x) * 0.25) * Math.exp(-x * 24), 0.05);
    // bass (8th notes)
    const root = bassSeq[Math.floor(b / 2) % bassSeq.length];
    add(t, 0.22, (x) => { const ph = 2 * Math.PI * root * x; return (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph)) * Math.exp(-x * 5) * 0.26; });
    add(t + 0.25, 0.2, (x) => Math.sin(2 * Math.PI * root * 2 * x) * Math.exp(-x * 8) * 0.11);
    // arp / pluck
    const a = arp[b % arp.length] * (Math.floor(b / 8) % 2 === 1 ? 2 : 1);
    add(t + 0.125, 0.19, (x) => (Math.sin(2 * Math.PI * a * x) + 0.3 * Math.sin(2 * Math.PI * a * 2 * x)) * Math.exp(-x * 17) * 0.12, b % 2 ? 0.35 : -0.35);
    add(t + 0.375, 0.15, (x) => Math.sin(2 * Math.PI * a * 1.5 * x) * Math.exp(-x * 21) * 0.075, b % 2 ? -0.35 : 0.35);
  }
  // gentle fade in/out and soft-clip
  const fadeIn = 0.02 * sr, fadeOut = Math.min(0.7 * sr, n * 0.1);
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    let g = 1; if (i < fadeIn) g = i / fadeIn; if (i > n - fadeOut) g = (n - i) / fadeOut;
    const l = Math.tanh(L[i] * 1.05) * 0.84 * g, r = Math.tanh(R[i] * 1.05) * 0.84 * g;
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}
const beat8 = path.join(CACHE, 'beat8.wav'), beat32 = path.join(CACHE, 'beat32.wav');
synthWav(beat8, 8, 1); synthWav(beat32, 32, 2);
console.log('audio -> .cache/beat8.wav, .cache/beat32.wav');

/* ---------------------------------- videos ---------------------------------- */
const run = (args) => execFileSync(ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'] });
const slugs = ['hook', 'founder', 'audio', 'streak', 'food', '4am'];
for (const slug of slugs) {
  const f = (i) => path.join(FRAMES, `${slug}-${i}.png`);
  const fc = [
    `[0:v]scale=960:540,zoompan=z='min(zoom+0.0011,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=70:s=960x540:fps=24,setsar=1[v0]`,
    `[1:v]scale=960:540,zoompan=z='if(eq(on,0),1.10,max(zoom-0.0011,1.0))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=66:s=960x540:fps=24,setsar=1[v1]`,
    `[2:v]scale=960:540,zoompan=z='min(zoom+0.0010,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=56:s=960x540:fps=24,setsar=1[v2]`,
    `[v0][v1][v2]concat=n=3:v=1:a=0,fade=t=in:st=0:d=0.12,fade=t=out:st=7.75:d=0.25,format=yuv420p[v]`,
  ].join(';');
  const out = path.join(MEDIA, `project-${slug}.mp4`);
  run(['-y', '-i', f(0), '-i', f(1), '-i', f(2), '-i', beat8, '-filter_complex', fc, '-map', '[v]', '-map', '3:a', '-t', '8', '-r', '24', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', out]);
  console.log('video ->', path.relative(ROOT, out), `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}

// Showreel: 16 scenes x 2 seconds = 32 seconds.
{
  const inputs = [], fc = [];
  for (let i = 0; i < 16; i++) {
    inputs.push('-i', path.join(FRAMES, `reel-${String(i).padStart(2, '0')}.png`));
    const zoom = i % 2 === 0 ? `z='min(zoom+0.0012,1.08)'` : `z='if(eq(on,0),1.08,max(zoom-0.0012,1.0))'`;
    fc.push(`[${i}:v]scale=1280:720,zoompan=${zoom}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=48:s=1280x720:fps=24,setsar=1[v${i}]`);
  }
  fc.push([...Array(16).keys()].map(i => `[v${i}]`).join('') + `concat=n=16:v=1:a=0,fade=t=in:st=0:d=0.15,fade=t=out:st=31.5:d=0.5,format=yuv420p[v]`);
  const out = path.join(MEDIA, 'showreel.mp4');
  run(['-y', ...inputs, '-i', beat32, '-filter_complex', fc.join(';'), '-map', '[v]', '-map', '16:a', '-t', '32', '-r', '24', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
  console.log('video ->', path.relative(ROOT, out), `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}
console.log('Media build complete.');
