# usage: python3 voicetimes.py voice.mp3 [min_gap_s=0.35] [noise_db=-35]  -> JSON list of spoken stretches [{t0, t1}] (seconds), from the gaps of silence.
# Use them to set shot start times: each shot starts when its line starts. Check the count against the number of lines in the script.
import subprocess, sys, re, json
f = sys.argv[1]; gap = sys.argv[2] if len(sys.argv) > 2 else '0.35'; db = sys.argv[3] if len(sys.argv) > 3 else '-35'
err = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', f'silencedetect=noise={db}dB:d={gap}', '-f', 'null', '-'], capture_output=True, text=True).stderr
dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).expand(r'\1,\2,\3').split(',')[0]) * 3600 + float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).group(2)) * 60 + float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).group(3))
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
segs = []; cur = 0.0
for i, s in enumerate(st):
    if s - cur > 0.05: segs.append({'t0': round(cur, 2), 't1': round(s, 2)})
    cur = en[i] if i < len(en) else dur
if dur - cur > 0.05: segs.append({'t0': round(cur, 2), 't1': round(dur, 2)})
print(json.dumps({'duration': round(dur, 2), 'lines': segs}))
