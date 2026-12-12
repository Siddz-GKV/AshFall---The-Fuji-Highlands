from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for i,name in enumerate(['Stormstep','Riverglass','Cinderwheel','Sakura Veil']):
        mobile=i%2==1
        page=browser.new_page(viewport={'width':980,'height':550},is_mobile=mobile,has_touch=mobile)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:3000')
        page.locator('#play').click()
        page.get_by_role('button',name=name+' ·',exact=False).click()
        frame=page.locator('#ritual').screenshot()
        page.wait_for_timeout(660)
        assert page.locator('#ritual').screenshot()!=frame
        page.get_by_role('button',name='Enter the Reach',exact=True).click()
        page.evaluate('s.enemies=[mob(6,20)];s.hp=65;render()')
        before=page.evaluate('[s.x,s.hp,s.enemies[0].hp]')
        if mobile: page.locator('#breath').tap()
        else: page.keyboard.press('f')
        assert page.evaluate('s.cooldown>0 && formClock>0 && saved().form===s.form')
        if name=='Stormstep': assert page.evaluate('s.x')>before[0]+1
        if name=='Riverglass': assert page.evaluate('s.enemies[0].stun>0')
        if name=='Cinderwheel': assert page.evaluate('s.enemies[0].hp<=0')
        if name=='Sakura Veil': assert page.evaluate('s.ward>0 && s.hp>65')
        assert page.evaluate('chaseCamera(s).d>.1&&!solid(s,chaseCamera(s).x,chaseCamera(s).y)')
        if i==1: page.screenshot(path='/tmp/ashfall-third.png')
        page.reload();page.locator('#play').click()
        assert page.evaluate('s.form')==name and not page.locator('#panel').is_visible()
        assert not errors,errors
        print(name,'draw, combat, checkpoint passed',flush=True)
        page.close()
    browser.close()
