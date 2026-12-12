from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mobile in (False,True):
  page=b.new_page(viewport={'width':844 if mobile else 1280,'height':390 if mobile else 720},is_mobile=mobile,has_touch=mobile)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:3000');page.locator('#valleyPlay').click();page.get_by_role('button',name='Riverglass ·',exact=False).click();page.get_by_text('Enter the highlands',exact=True).click()
  page.evaluate('followCamera();window.originalFacing=s.a')
  if mobile:
   cdp=page.context.new_cdp_session(page)
   cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':360,'y':120}]})
   cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':710,'y':145}]})
   cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  else:
   page.keyboard.down('ArrowRight');page.wait_for_timeout(1650);page.keyboard.up('ArrowRight')
  assert page.evaluate('Math.cos(s.a-followCamera().a)<-.9 && s.a===originalFacing')
  page.screenshot(path='/tmp/ashfall-orbit-'+str(mobile)+'.png')
  page.evaluate('window.before={x:s.x,y:s.y,a:followCamera().a}')
  page.keyboard.down('w');page.wait_for_timeout(200);page.keyboard.up('w')
  assert page.evaluate('(s.x-before.x)*Math.cos(before.a)+(s.y-before.y)*Math.sin(before.a)>.1')
  page.evaluate("s.x=sites[0].x-3;s.y=sites[0].y;valleyUse();toggleFocus();update(.05)")
  assert page.evaluate('!!lockTarget && s.enemies.length===3')
  page.evaluate('s.enemies[0].hp=0;valleyTick(.05)')
  assert page.evaluate('s.valley.wins===0'), 'Guards must be defeated too'
  page.evaluate('s.enemies.forEach(e=>e.hp=0);valleyTick(.05)')
  assert page.evaluate('s.valley.wins===1')
  assert not errors,errors
  print(('Touch' if mobile else 'Desktop')+' orbit, face view, camera-relative movement, lock and guard reward gate passed')
  page.close()
 b.close()
