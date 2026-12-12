from playwright.sync_api import sync_playwright

with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mobile in (False, True):
  page=b.new_page(viewport={'width':844 if mobile else 1280,'height':390 if mobile else 720},is_mobile=mobile,has_touch=mobile)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:3000');page.locator('#valleyPlay').click()
  page.get_by_role('button',name='Riverglass ·',exact=False).click()
  page.get_by_text('Enter the highlands',exact=True).click()
  assert page.evaluate('s.valley.wins===0 && !solid(s,18.5,20.5)')
  if mobile:
   page.locator('#fieldmap').tap();assert page.locator('#map').is_visible();page.locator('#close').tap()
   rect=page.locator('#stick').bounding_box();x,y=rect['x']+48,rect['y']+48
   cdp=page.context.new_cdp_session(page)
   for event,points in [('touchStart',[(x,y)]),('touchMove',[(x,y-30)])]:
    cdp.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[{'x':a,'y':c} for a,c in points]})
   page.wait_for_timeout(330);cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  else:
   page.keyboard.down('w');page.wait_for_timeout(300);page.keyboard.up('w')
  assert page.evaluate('s.x>26.1')
  for i in range(5):
   page.evaluate("""()=>{const p=sites[s.valley.wins];for(let k=0;k<5000&&Math.hypot(s.x-p.x,s.y-p.y)>3;k++){s.a=Math.atan2(p.y-s.y,p.x-s.x);followCamera().a=s.a;keys.add('w');update(.05)}keys.clear();render()}""")
   if mobile:page.locator('#use').tap();page.locator('#focus').tap()
   else:page.keyboard.press('e');page.keyboard.press('r')
   assert page.evaluate('s.enemies.length===3 && !!lockTarget')
   if i==4:
    page.wait_for_timeout(60);assert 'ECLIPSE' in page.locator('#weatherTag').inner_text();page.screenshot(path='/tmp/fuji-eclipse-'+str(mobile)+'.png')
   elif i==0: page.screenshot(path='/tmp/fuji-field-'+str(mobile)+'.png')
   page.evaluate("""()=>{for(let k=0;k<10000&&s.enemies.length;k++){const e=s.enemies.find(e=>e.hp>0);lockTarget=e;const d=Math.hypot(e.x-s.x,e.y-s.y);s.a=Math.atan2(e.y-s.y,e.x-s.x);keys.clear();if(d>2.0)keys.add('w');if(e.windup>0&&e.windup<.22){if(e.heavy)dodge();else keys.add('g')}else if(d<3.6&&!s.cooldown)breathe();if(d<2.65)fire();update(.05);if(s.hp<=0)throw Error('Duel lost')}keys.clear()}""")
   assert page.evaluate('s.valley.wins')==i+1
   page.get_by_text('Explore the highlands',exact=True).click()
   if i==2:
    page.reload();page.locator('#valleyPlay').click();assert page.evaluate('s.valley.wins===3&&s.form==="Riverglass"')
  page.locator('#fieldmap').click();assert page.get_by_text('The silent bell ·',exact=False).is_visible()
  assert not errors,errors
  print('Touch' if mobile else 'Desktop','controls, five duels, river crossing, rewards, checkpoint reload, eclipse and free exploration passed.',flush=True)
  page.close()
 b.close()
