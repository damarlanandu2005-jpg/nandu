// Mani Untold overlay: node brand_overlay.mjs "<title>" overlay.png   -> 1080x1920 transparent PNG (round logo top-left, white title card, faint watermark right).
// Then: ffmpeg -i film.mp4 -i overlay.png -i mix.m4a -filter_complex "[0][1]overlay=0:0" -map "[v]" ... (see brand_finish.sh)
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import path from 'node:path';
const title = process.argv[2], out = process.argv[3] || 'overlay.png';
const font = readFileSync(path.resolve('node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2')).toString('base64');
const logo = readFileSync(path.resolve('../brand/logo_maniuntold.png')).toString('base64');
const html = `<style>@font-face{font-family:NT;font-weight:800;src:url(data:font/woff2;base64,${font})}
html,body{margin:0;background:transparent}#v{position:relative;width:1080px;height:1920px}
#logo{position:absolute;left:12px;top:38px;width:112px;height:112px;border-radius:50%}
#card{position:absolute;left:122px;width:836px;top:165px;height:92px;background:#fff;border-radius:18px;display:flex;align-items:center;justify-content:center;font:800 46px NT,sans-serif;color:#222;box-shadow:0 2px 6px rgba(0,0,0,.25)}
#wm{position:absolute;right:-6px;top:1245px;font:700 76px 'DejaVu Sans',sans-serif;letter-spacing:1px;color:rgba(255,255,255,.14);white-space:nowrap}</style>
<div id=v><img id=logo src="data:image/png;base64,${logo}"><div id=card>${title}</div><div id=wm>MANI UNTOLD</div></div>`;
const b = await chromium.launch({executablePath: process.env.CHROME, args: ['--no-sandbox']}); const p = await b.newPage({viewport: {width: 1080, height: 1920}});
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({path: out, omitBackground: true}); await b.close(); console.log('wrote', out);
