# usage: python3 finish.py --video film.mp4 --audio mix.m4a --out final.mp4 [--logo logo.png] [--opacity 0.9] [--width 0.11] [--corner tl|tr|bl|br|brl] [--mark 0.07]  (brl = bottom-right, about two fingers above the bottom edge; the big faint copy is OFF unless --mark is set)
# Joins the silent film, the mixed sound and the channel logo: ONE small clear logo (with its NANDUTALKS text) at the bottom-right, about two fingers above the bottom edge. No big watermark unless --mark is given.
# 90% strength, top-left) and one very faint big copy of it across the lower middle (70% of the width, 7% strength; --mark 0 turns it off).
# The logo and the voice are never in git. Prints what it checked. If the sound is longer or shorter than the picture by more than 0.3 s it says so.
import argparse, json, subprocess
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k) for k in ('video', 'audio', 'logo', 'out', 'opacity', 'width', 'corner', 'mark')]; a = ap.parse_args()
dur = lambda f, s: float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', 'stream=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.replace(',', ' ').split()[0])
vd, ad = dur(a.video, 'v:0'), dur(a.audio, 'a:0'); op = float(a.opacity or 0.9); wd = float(a.width or 0.11); mk = float(a.mark if a.mark is not None else 0); c = a.corner or 'brl'
x = {'tl': 'W*0.03', 'bl': 'W*0.03', 'tr': 'W*0.85-w', 'br': 'W*0.85-w', 'brl': 'W*0.97-w'}[c]; y = {'tl': 'H*0.06', 'tr': 'H*0.06', 'bl': 'H*0.80-h', 'br': 'H*0.80-h', 'brl': 'H*0.915-h'}[c]   # tr/br stay left of the right 15%; bl/br above the bottom 20%
cmd = ['ffmpeg', '-y', '-v', 'error', '-i', a.video] + (['-i', a.logo] if a.logo else []) + ['-i', a.audio]
if a.logo: cmd += ['-filter_complex', f'[1:v]format=rgba,split[a][b];[a]colorchannelmixer=aa={op}[l0];[b]colorchannelmixer=aa={mk}[m0];[l0][0:v]scale2ref=w=main_w*{wd}:h=ow/mdar[lg][bg];[m0][bg]scale2ref=w=main_w*0.7:h=ow/mdar[mk][bg2];[bg2][mk]overlay=(W-w)/2:H*0.62-h/2[v1];[v1][lg]overlay={x}:{y}[v]', '-map', '[v]', '-map', '2:a']
else: cmd += ['-map', '0:v', '-map', '1:a']
cmd += ['-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', a.out]; subprocess.run(cmd, check=True)
w = dur(a.out, 'v:0'), dur(a.out, 'a:0')
print(json.dumps({'video_s': round(vd, 2), 'audio_s': round(ad, 2), 'out_video_s': round(w[0], 2), 'out_audio_s': round(w[1], 2), 'logo': bool(a.logo), 'warning': 'sound and picture differ by more than 0.3 s: retime the film or the sound' if abs(vd - ad) > 0.3 else None}))
