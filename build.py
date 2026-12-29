"""Build the standalone HTML from this directory. No network or packages."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text(encoding='utf-8')
app=json.loads(read('app.json'))
labels={}
for line in read('locale.txt').splitlines():
 if not line.strip():continue
 k,v=line.split('=',1)
 assert k not in labels and len(v.split('|'))==11 and all(v.split('|')),k
 labels[k]=v
def js(x):return json.dumps(x,ensure_ascii=False).replace('<','\\u003c')
script="'use strict';\nconst APP="+js(app)+",TEXT="+js(labels)+";\n"+'\n'.join(read(x) for x in ['common.js','core.js','ui.js'])+'\nstart()'
assert '</script' not in script.lower()
html=f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>{app['brand']}</title><style>:root{{--accent:{app['accent']}}}
{read('style.css')}</style></head><body><header></header><main></main><footer>{app['brand']} · v{app['version']} · MIT</footer><dialog></dialog><div id="toast" role="status"></div><script>
{script}
</script></body></html>"""
(root/'index.html').write_text(html,encoding='utf-8',newline='\n')
