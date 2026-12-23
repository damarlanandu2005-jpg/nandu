js=open('bundle.js').read().replace('</script','<\\/script')
page='''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>City speed test</title>
<style>body{margin:0;padding:14px;background:#15161c;color:#eee;font:16px sans-serif}button{width:100%;padding:16px;margin:6px 0;font-size:17px;border:0;border-radius:10px;background:#e8bc30;color:#222}button:disabled{opacity:.4}pre{white-space:pre-wrap}</style>
<h3>City speed test</h3><button id="b1">1. Light test</button><button id="b2">2. Full quality test</button><pre id="log">Loading... if this stays, the file is not running here. Open it in Chrome.
</pre><div id="view"></div>
<script type="module">document.getElementById('log').textContent='';
'''+js+'\n</script>\n'
open('city.html','w').write(page)
