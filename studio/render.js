// node render.js <timing.json> <mix.wav> <out.mp4> | node render.js --art <dir> | node render.js --still <timing.json> <dir> t1 t2 ...
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const FF = process.env.FFMPEG || 'ffmpeg', W = +process.env.WORKERS || 4;
const open = async b => { const p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto('file://' + path.join(__dirname, 'scene.html')); await p.evaluate(() => Promise.all([document.fonts.load('800 50px B', 'حكاية'), document.fonts.load('800 50px B', '!')])); return p; };
const shot = async (p, q) => Buffer.from((await p.evaluate(q => document.getElementById('c').toDataURL('image/' + q, .95), q)).split(',')[1], 'base64');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), a = process.argv.slice(2);
  if (a[0] == '--art') { for (const k of ['logo', 'banner', 'thumb', 'thumb2', 'thumb3', 'thumb4']) { const p = await open(b); await p.evaluate(k => art[k](), k); fs.writeFileSync(path.join(a[1], { logo: 'logo.png', banner: 'banner.png', thumb: 'thumbnail-01.png', thumb2: 'thumbnail-02.png', thumb3: 'thumbnail-03.png', thumb4: 'thumbnail-04.png' }[k]), await shot(p, 'png')); } return b.close(); }
  if (a[0] == '--still') { const J = JSON.parse(fs.readFileSync(a[1])), p = await open(b); for (const t of a.slice(3)) { await p.evaluate(([t, J]) => draw(t, J), [+t, J]); fs.writeFileSync(path.join(a[2], `s${String(t).padStart(6, '0')}.jpg`), await shot(p, 'jpeg')); } return b.close(); }
  const [tj, wav, out] = a, J = JSON.parse(fs.readFileSync(tj)), n = J.frames, parts = [];
  await Promise.all([...Array(W).keys()].map(async w => {
    const s = Math.floor(n * w / W), e = Math.floor(n * (w + 1) / W), f = `${out}.part${w}.mp4`; parts[w] = f;
    const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', J.fps, '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    const p = await open(b); await p.evaluate(J => { window.J = J; }, J);
    for (let i = s; i < e; i++) { await p.evaluate(t => draw(t, J), i / J.fps); if (!ff.stdin.write(await shot(p, 'jpeg'))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  await b.close(); fs.writeFileSync(out + '.txt', parts.map(p => `file '${path.resolve(p)}'`).join('\n'));
  execFileSync(FF, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', out + '.txt', '-i', wav, '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
  [...parts, out + '.txt'].forEach(f => fs.unlinkSync(f));
})();
