from pathlib import Path
import json,base64,mimetypes
root=Path(__file__).resolve().parents[1]
assets={}
for p in sorted((root/'dist').iterdir()):
 if p.is_file() and p.name!='_headers':
  assets['/'+p.name]=[mimetypes.guess_type(p.name)[0] or 'application/octet-stream',base64.b64encode(p.read_bytes()).decode()]
data="const assets="+json.dumps(assets,separators=(',',':'))+";\n"
data+=(root/'worker/handler.js').read_text()
(root/'dist/server').mkdir(exist_ok=True)
(root/'dist/server/index.js').write_text(data)
