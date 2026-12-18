# usage: python3 finish.py --video film.mp4 --audio mix.m4a --out final.mp4 [--logo logo.png] [--opacity 0.55] [--width 0.13] [--corner tl|tr|bl|br]
# Joins the silent film, the mixed sound and the channel logo (small, faint, placed clear of the Shorts buttons: nothing in the top 8%, bottom 20%, right 15%).
# The logo and the voice are never in git. Prints what it checked. If the sound is longer or shorter than the picture by more than 0.3 s it says so.
import argparse, json, subprocess
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k) for k in ('video', 'audio', 'logo', 'out', 'opacity', 'width', 'corner')]; a = ap.parse_args()
dur = lambda f, s: float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', 'stream=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.split()[0])
vd, ad = dur(a.video, 'v:0'), dur(a.audio, 'a:0'); op = float(a.opacity or 0.55); wd = float(a.width or 0.13); c = a.corner or 'tl'
x = {'tl': 'W*0.04', 'bl': 'W*0.04', 'tr': 'W*0.85-w', 'br': 'W*0.85-w'}[c]; y = {'tl': 'H*0.10', 'tr': 'H*0.10', 'bl': 'H*0.80-h', 'br': 'H*0.80-h'}[c]   # tr/br stay left of the right 15%; bl/br above the bottom 20%
cmd = ['ffmpeg', '-y', '-v', 'error', '-i', a.video] + (['-i', a.logo] if a.logo else []) + ['-i', a.audio]
if a.logo: cmd += ['-filter_complex', f'[1:v]format=rgba,colorchannelmixer=aa={op}[l0];[l0][0:v]scale2ref=w=main_w*{wd}:h=ow/mdar[lg][bg];[bg][lg]overlay={x}:{y}[v]', '-map', '[v]', '-map', '2:a']
else: cmd += ['-map', '0:v', '-map', '1:a']
cmd += ['-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', a.out]; subprocess.run(cmd, check=True)
w = dur(a.out, 'v:0'), dur(a.out, 'a:0')
print(json.dumps({'video_s': round(vd, 2), 'audio_s': round(ad, 2), 'out_video_s': round(w[0], 2), 'out_audio_s': round(w[1], 2), 'logo': bool(a.logo), 'warning': 'sound and picture differ by more than 0.3 s: retime the film or the sound' if abs(vd - ad) > 0.3 else None}))
