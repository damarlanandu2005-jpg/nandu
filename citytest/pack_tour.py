js=open('tour_bundle.js').read().replace('</script','<\\/script')
open('tour.html','w').write('<!doctype html><meta charset="utf-8"><body style="margin:0"><script type="module">'+js+'\n</script>\n')
