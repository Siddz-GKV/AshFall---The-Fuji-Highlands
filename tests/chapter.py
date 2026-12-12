from playwright.sync_api import sync_playwright
from time import monotonic
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':900,'height':520},has_touch=True,is_mobile=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:3000/')
    def until(expr):
        deadline=monotonic()+14
        while not page.evaluate(expr):
            assert monotonic()<deadline,(expr,page.locator("#hud").inner_text())
            page.wait_for_timeout(25)
    def click(name):page.get_by_role('button',name=name,exact=True).tap()
    page.locator('#chapterPlay').tap()
    assert page.locator('#pt').inner_text()=='Arai Haru · Age 10'
    first=page.locator('#memory').screenshot();page.wait_for_timeout(200)
    assert first!=page.locator('#memory').screenshot()
    click('Follow Renji to Fuji')
    page.get_by_role('button',name='Riverglass ·',exact=False).tap()
    click('Train with Renji')
    assert page.evaluate("practice() && lesson().action==='lock'")
    click('LOCK')
    assert page.evaluate("lesson().action==='block' && !!lockTarget")
    btn=page.locator('#guard').bounding_box()
    cdp=page.context.new_cdp_session(page)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':btn['x']+15,'y':btn['y']+15}]})
    until("lesson().action==='dodge'")
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.reload();page.locator('#chapterPlay').tap()
    assert page.evaluate("lesson().action==='dodge'")
    page.keyboard.press('r')
    for _ in range(2):
        until('s.enemies[0].windup>.08 && s.enemies[0].windup<.29')
        click('DODGE')
        page.wait_for_timeout(450)
    assert page.evaluate("lesson().action==='strike'")
    page.keyboard.down('w')
    until("Math.hypot(s.x-s.enemies[0].x,s.y-s.enemies[0].y)<2.3")
    page.keyboard.up('w')
    for _ in range(2):
        page.locator('#blast').tap();page.wait_for_timeout(480)
    assert page.evaluate("lesson().action==='form'")
    click('FORM');click('Descend to the pass')
    assert page.evaluate("s.chapter.stage==='duel'&&s.enemies[0].hp===46")
    # Exercise movement, form and normal blade hit/recovery against the actual boss AI.
    page.evaluate("""()=>{for(let i=0;i<2400&&s.chapter.stage==='duel';i++){const e=s.enemies[0];s.a=Math.atan2(e.y-s.y,e.x-s.x);followCamera().a=s.a;const d=Math.hypot(e.x-s.x,e.y-s.y);keys.clear();if(d>1.9)keys.add('w');if(d<3.6&&!s.cooldown)breathe();if(d<2.6)fire();update(.05);if(s.hp<=0)throw Error('Lost duel')}keys.clear()}""")
    assert page.evaluate("s.chapter.stage==='ascent'")
    def walk_to_mark():
        page.evaluate("""()=>{const [x,y]=travelMarks[s.chapter.stage];for(let i=0;i<500&&Math.hypot(x-s.x,y-s.y)>1.5;i++){s.a=Math.atan2(y-s.y,x-s.x);followCamera().a=s.a;keys.add('w');update(.05)}keys.clear()}""")
        page.locator('#use').tap()
    walk_to_mark();click('Stay with Renji and Sumi')
    for i in range(9):
        if i==4:
            page.reload();page.locator('#chapterPlay').tap()
            assert page.evaluate('s.chapter.rite===4')
        label=page.evaluate('rites[s.chapter.rite][0]');click(label)
        page.wait_for_function('(n)=>s.chapter.rite>n',arg=i)
    click('Meet the courier');walk_to_mark()
    assert page.locator('#pt').inner_text()=='Chapter One complete · Age 23'
    assert page.evaluate("saved().chapter.stage==='complete'&&saved().form==='Riverglass'")
    assert not errors,errors
    print('Passed animated origin, training, boss combat, return, nine player-operated rites, reload, courier and age-23 chapter completion.')
    b.close()
