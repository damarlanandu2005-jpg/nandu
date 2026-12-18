# Fetch meme sounds from the owner's sites into a folder OUTSIDE git (default ../../_private/sounds). Keeps CATALOG.json (site, title, page, file, seconds).
#   python3 fetch_sounds.py telugu find <text> [--cat slug]      list matching sounds (title, plays, slug); --cat e.g. meme-god, sunil, venu-madhav
#   python3 fetch_sounds.py telugu top [N] [--cat slug]          the N most played (default 20)
#   python3 fetch_sounds.py telugu get <slug> [<slug>...]
#   python3 fetch_sounds.py instants find <text>                 search Myinstants (title, slug)
#   python3 fetch_sounds.py instants get <slug> [<slug>...]
# Pixabay blocks scripts (bot check): the owner downloads Pixabay files and attaches them; put them in <dir>/pixabay/ and add a line to CATALOG.json by hand.
# Never commit the folder. These sites mostly host film or show clips: tell the owner which ones are used (claim risk). The Telugu site's own copyright page says all clips belong to the actors and film houses.
import sys, os, re, json, subprocess, urllib.request, urllib.parse, datetime
ROOT = os.environ.get('SOUNDS', os.path.join(os.path.dirname(__file__), '..', '..', '_private', 'sounds')); ROOT = os.path.abspath(ROOT)
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) nandu-sound-fetch'}
def get(url, binary=False):
    d = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read(); return d if binary else d.decode('utf8', 'replace')
def secs(f):
    try: return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()), 2)
    except Exception: return None
def log(site, title, page, path):
    cf = os.path.join(ROOT, 'CATALOG.json'); cat = json.load(open(cf)) if os.path.exists(cf) else []
    cat = [c for c in cat if c['file'] != os.path.relpath(path, ROOT)] + [{'site': site, 'title': title, 'page': page, 'file': os.path.relpath(path, ROOT), 'seconds': secs(path), 'fetched': datetime.date.today().isoformat()}]
    json.dump(cat, open(cf, 'w'), indent=1, ensure_ascii=False)
def tel_all(cat=None):
    d = json.loads(get('https://api.telugumemesounds.com/api/audio' + (f'?category={cat}' if cat else '')))['data']
    return [x for x in d if not any('18' in c['slug'] for c in x.get('categories', []))]     # the 18+ category is left out on purpose
def main(a):
    site, cmd, rest = a[0], a[1], a[2:]; cat = rest[rest.index('--cat') + 1] if '--cat' in rest else None
    if '--cat' in rest: i = rest.index('--cat'); rest = rest[:i] + rest[i + 2:]
    if site == 'telugu':
        L = tel_all(cat)
        if cmd == 'find':
            q = ' '.join(rest).lower(); [print(f"{x['slug']:45} {x['title'][:50]:50} plays={x['playCount']}") for x in L if q in (x['title'] + ' ' + ' '.join(t['name'] for t in x.get('tags', []))).lower()]
        elif cmd == 'top':
            for x in sorted(L, key=lambda x: -x['playCount'])[:int(rest[0]) if rest else 20]: print(f"{x['slug']:45} {x['title'][:50]:50} plays={x['playCount']}")
        elif cmd == 'get':
            os.makedirs(os.path.join(ROOT, 'telugu'), exist_ok=True)
            for s in rest:
                x = next((y for y in L if y['slug'] == s), None)
                if not x: print('not found:', s); continue
                p = os.path.join(ROOT, 'telugu', s + '.mp3'); open(p, 'wb').write(get(x['audioUrl'], True)); log('telugumemesounds.com', x['title'], 'https://telugumemesounds.com/', p); print('saved', p, secs(p), 's')
    elif site == 'instants':
        if cmd == 'find':
            h = get('https://www.myinstants.com/en/search/?name=' + urllib.parse.quote(' '.join(rest))); seen = set()
            for m in re.finditer(r'href="/en/instant/([^/"]+)/"[^>]*>([^<]+)<', h):
                if m.group(1) not in seen: seen.add(m.group(1)); print(f'{m.group(1):45} {m.group(2).strip()[:50]}')
        elif cmd == 'get':
            os.makedirs(os.path.join(ROOT, 'instants'), exist_ok=True)
            for s in rest:
                page = f'https://www.myinstants.com/en/instant/{s}/'; h = get(page); m = re.search(r"play\('(/media/sounds/[^']+)'", h) or re.search(r'(/media/sounds/[^"\']+\.(?:mp3|wav|ogg))', h)
                if not m: print('no file on page:', s); continue
                t = re.search(r'<title>([^<]+)</title>', h); p = os.path.join(ROOT, 'instants', s + os.path.splitext(m.group(1))[1]); open(p, 'wb').write(get('https://www.myinstants.com' + m.group(1), True)); log('myinstants.com', (t.group(1) if t else s).split(' - ')[0].strip(), page, p); print('saved', p, secs(p), 's')
    else: print(__doc__)
main(sys.argv[1:]) if len(sys.argv) > 2 else print(__doc__)
