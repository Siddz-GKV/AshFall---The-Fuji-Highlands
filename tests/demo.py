from playwright.sync_api import sync_playwright
import json

# Walk traversable cells, aim and fire, and operate every objective through its normal handler.
drive = """key => {
 const dest=loc[key],cell=(x,y)=>Math.floor(y)*W+Math.floor(x),start=cell(s.x,s.y),end=cell(...dest);
 const q=[start],from=new Map([[start,null]]);
 for(let n=0;n<q.length&&!from.has(end);n++)for(const v of [q[n]+1,q[n]-1,q[n]+W,q[n]-W]){
   if(!from.has(v)&&!solid(s,v%W+.5,Math.floor(v/W)+.5)){from.set(v,q[n]);q.push(v)}}
 if(!from.has(end))throw Error('Unreachable '+key);
 const path=[];for(let v=end;v!==start;v=from.get(v))path.unshift([v%W+.5,Math.floor(v/W)+.5]);
 function tick(){const e=s.enemies.filter(e=>e.hp>0&&visible(s,s.x,s.y,e.x,e.y)).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
 if(e&&Math.hypot(s.x-e.x,s.y-e.y)<18){const heading=s.a;s.a=Math.atan2(e.y-s.y,e.x-s.x);fire();s.a=heading}
 update(.05);if(s.hp<=0)throw Error('Death near '+key)}
 for(const [x,y] of path){let count=0;while(Math.hypot(x-s.x,y-s.y)>.08){if(++count>100)throw Error('Blocked');s.a=Math.atan2(y-s.y,x-s.x);keys.add('w');tick();keys.delete('w')}}
 interact();while(s.trial&&!s.trial.needsReset)tick();render()
}"""
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for leave in [False, True]:
        page=browser.new_page(viewport={'width':850,'height':450},has_touch=leave,is_mobile=leave)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:3000')
        page.locator('#play').click()
        page.get_by_role('button',name='Riverglass ·',exact=False).click()
        page.get_by_role('button',name='Enter the Reach',exact=True).click()
        page.keyboard.press('q')
        if leave:
            cdp=page.context.new_cdp_session(page)
            r=page.locator('#stick').bounding_box()
            x,y=r['x']+48,r['y']+48
            def touch(kind,points):
                cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':a,'y':b,'id':i} for i,a,b in points]})
            old=page.evaluate('[s.x,s.a,s.ammo[0]]')
            touch('touchStart',[(1,x,y)])
            touch('touchMove',[(1,x,y-32)])
            touch('touchStart',[(1,x,y-32),(2,370,170)])
            touch('touchMove',[(1,x,y-32),(2,400,170)])
            page.wait_for_timeout(350)
            touch('touchEnd',[])
            assert page.evaluate('s.x')>old[0] and page.evaluate('s.a')>old[1]
            page.locator('#blast').tap()
            assert page.evaluate('s.ammo[0]')<old[2]
            page.locator('#switch').tap()
            assert page.evaluate('s.weapon')==1
            page.locator('#switch').tap()
            page.locator('#fieldmap').tap()
            assert page.locator('#map').is_visible()
            page.locator('#close').tap()
        else:
            page.keyboard.down('w');page.wait_for_timeout(200);page.keyboard.up('w')
            assert page.evaluate('s.x>4.5')
            page.keyboard.press('m');assert page.locator('#map').is_visible();page.keyboard.press('Escape')
        while not page.evaluate('s.ending'):
            target=page.evaluate('nearest()')
            page.evaluate(drive,target)
            if target=='engineer':
                page.locator('.option').nth(int(leave)).click()
                snapshot=page.evaluate('JSON.stringify(saved().history)')
                page.reload();page.locator('#play').click()
                assert page.evaluate('JSON.stringify(s.history)')==snapshot
                assert page.evaluate('solid(s,18.5,20.5)')==leave
            if target in ['winch','bridge']:
                assert page.evaluate('s.weather')*(-1 if leave else 1)>.7
                assert ('STORM' if leave else 'SUNBREAK') in page.locator('#weatherTag').inner_text()
        expected='A voice from the quarry' if leave else 'A bridge for the next crew'
        assert page.locator('#pt').inner_text()==expected
        assert page.evaluate('saved().ending')==expected
        result=page.evaluate('({seconds:Math.round(s.elapsed),done:s.done,route:s.history.filter(e=>e.type==="route").map(e=>e.id),choices:s.history.filter(e=>e.type==="decision").length})')
        assert result['choices']==1 and ('fuse' in result['done'])==leave
        assert ('Northern Quarry' if leave else 'Foundry Causeway') in result['route']
        print(expected,result,flush=True)
        page.get_by_text('Try the other route').click()
        page.get_by_text('Restart from landing zone').click()
        assert page.evaluate('!decision(s)&&s.history.length===0&&!s.ending')
        assert not errors,errors
        page.close()
    browser.close()
