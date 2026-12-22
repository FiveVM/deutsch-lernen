from pathlib import Path
import hashlib,json,re
root=Path(__file__).resolve().parents[1]
s=(root/'sw.js').read_text()
m=re.search(r'const checks=(\{[\s\S]*?\});',s)
assert m
keys=json.loads(m[1])
keys={k.replace('?v=14','?v=15').replace('start-v14.html','start-v15.html'):v for k,v in keys.items()}
(root/'start-v15.html').write_bytes((root/'index.html').read_bytes())
for k in keys:keys[k]=hashlib.sha256((root/k.split('?')[0]).read_bytes()).hexdigest()
s=s[:m.start(1)]+json.dumps(keys,indent=1)+s[m.end(1):]
s=s.replace("v14-modal-class","v15-perfekt-icons").replace('const release=14','const release=15').replace('|12|13)$','|12|13|14)$')
(root/'sw.js').write_text(s)
