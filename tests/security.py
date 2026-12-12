from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
from pathlib import Path
import re
public=Path(__file__).resolve().parents[1] / 'dist'
assert {p.name for p in public.iterdir()}=={'index.html','world.js','game.js','style.css','atmosphere.js','forms.js','chapter.js','combat.js','highlands.js','fuji.webp','ashlands.webp','_headers'}
for p in public.iterdir():
 if p.suffix in ['.js','.css','.html']:
  assert not re.search(r'BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}',p.read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page()
 urls=[];err=[]
 page.on('request',lambda req:urls.append(req.url))
 page.on('pageerror',lambda e:err.append(str(e)))
 response=page.goto('http://127.0.0.1:3000/')
 print('Local preview response',response.status,response.headers)
 page.evaluate("""()=>{localStorage.setItem(saveKey,JSON.stringify({version:2,history:[]}))}""")
 page.reload();page.locator('#play').click();assert page.evaluate('s.hp===100&&s.history.length===0')
 page.evaluate("""()=>{record(s,'route','<i>Quarry</i>','crossed');checkpoint();journal()}""")
 assert '<i>Quarry</i>' in page.locator('#body').inner_text() and page.locator('#body i').count()==0
 assert all(urlparse(u).hostname=='127.0.0.1' for u in urls)
 page.evaluate("saveKey=chapterKey")
 for ch in [{'stage':'training','rite':0,'lesson':99},{'stage':'memorial','rite':9},{'stage':'duel','rite':0}]:
  assert page.evaluate("ch=>{const v=fresh();v.chapter=ch;v.enemies=[];return !validCheckpoint(v)}",ch)
 assert not err
 print('Malformed save recovery, literal journal text, same-origin asset inventory, common secret signatures passed.')
 b.close()
