# usage: python3 finish.py --video film.mp4 --audio mix.m4a --out final.mp4 [--logo logo.png] [--width 0.115] [--text NANDUTALKS] [--textopacity 0.45] [--textwidth 0.16]
# Joins the silent film, the mixed sound and the channel marks, as in the owner's sample: the round channel logo small and clear in the TOP-LEFT corner,
# and the channel name as VERY SMALL white text in the BOTTOM-RIGHT corner (16% of the width, 45% strength; never in the centre). --text "" turns the text off.
# The logo and the voice are never in git. Prints what it checked. If the sound is longer or shorter than the picture by more than 0.3 s it says so.
import argparse, json, subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k) for k in ('video', 'audio', 'logo', 'out', 'width', 'text', 'textopacity', 'textwidth')]; a = ap.parse_args()
dur = lambda f, s: float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', 'stream=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.replace(',', ' ').split()[0])
vd, ad = dur(a.video, 'v:0'), dur(a.audio, 'a:0'); wd = float(a.width or 0.115); txt = 'NANDUTALKS' if a.text is None else a.text; to = float(a.textopacity or 0.45); tw = float(a.textwidth or 0.16)
tmp = None
if txt:                                                       # white channel name, drawn once as a transparent picture
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 150); bb = f.getbbox(txt); im = Image.new('RGBA', (bb[2] + 20, bb[3] + 20), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10, 10), txt, font=f, fill=(255, 255, 255, int(255 * to))); tmp = os.path.join(tempfile.gettempdir(), '_chtext.png'); im.save(tmp)
cmd = ['ffmpeg', '-y', '-v', 'error', '-i', a.video]; n = 1; ins = {}
for k, p in (('logo', a.logo), ('text', tmp)):
    if p: cmd += ['-i', p]; ins[k] = n; n += 1
cmd += ['-i', a.audio]; ai = n; fg = []; cur = '[0:v]'
if 'text' in ins: fg.append(f'[{ins["text"]}:v][0:v]scale2ref=w=main_w*{tw}:h=ow/mdar[tx][bg];[bg][tx]overlay=W-w-W*0.03:H*0.945-h[v1]'); cur = '[v1]'
if 'logo' in ins: fg.append(f'[{ins["logo"]}:v]format=rgba[lg0];[lg0]{cur}scale2ref=w=main_w*{wd}:h=ow/mdar[lg][bg2];[bg2][lg]overlay=W*0.03:H*0.02[v]'); cur = '[v]'
if fg: cmd += ['-filter_complex', ';'.join(fg), '-map', cur, '-map', f'{ai}:a']
else: cmd += ['-map', '0:v', '-map', f'{ai}:a']
cmd += ['-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', a.out]; subprocess.run(cmd, check=True)
w = dur(a.out, 'v:0'), dur(a.out, 'a:0')
print(json.dumps({'video_s': round(vd, 2), 'audio_s': round(ad, 2), 'out_video_s': round(w[0], 2), 'out_audio_s': round(w[1], 2), 'logo': bool(a.logo), 'text': txt, 'warning': 'sound and picture differ by more than 0.3 s: retime the film or the sound' if abs(vd - ad) > 0.3 else None}))
