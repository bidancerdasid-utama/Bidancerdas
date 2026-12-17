from playwright.sync_api import sync_playwright
import os,secrets
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    p=b.new_page(viewport={'width':390,'height':844})
    p.set_default_timeout(3200)
    p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:18231/') else r.abort())
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
    p.goto('http://127.0.0.1:18231/',wait_until='networkidle')
    assert 'Rp 49.000' in p.inner_text('body')
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.locator('[onclick*="login"]').first.click()
    p.fill('#entry [name=login]','reader')
    p.fill('#entry [name=password]',os.environ['LOGIN'])
    p.click('#entry button.cta')
    p.wait_for_selector('#tab-home')
    p.fill('#personalForm [name=name]','Rani')
    p.select_option('#personalForm select',label='Ibu Hamil')
    p.click('#personalForm .cta')
    p.get_by_text('Rani',exact=True).first.wait_for(state='attached')
    assert p.inner_text("#sidebar-avatar")=="R"
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.click(".add-day")
    p.fill("#task-form [name=title]","Rencana kontrol")
    p.click("#task-form .cta")
    p.check("#tasks input")
    p.locator("#ring",has_text="100%").wait_for()
    p.reload(wait_until="networkidle")
    assert p.is_checked("#tasks input")
    p.click("#week button[aria-pressed=false]")
    p.locator("#day-status",has_text="Belum ada").wait_for()
    p.click("#planner button:text-is('Hari ini')")
    p.wait_for_selector("#tasks input")
    p.screenshot(path=os.environ["SHOP"]+"/mobile.png")
    assert p.locator('#articles-grid article').count()==36
    assert p.locator('#products-grid article').count()==9
    p.click('.mobile-nav-item[data-tab=tools]')
    for sel,value in [('hpht-input','2026-01-01'),('diet-weight','55'),('diet-height','160'),('baby-dob','2024-01-31')]:
        p.fill('#'+sel,value)
    for fn in ['calculateHPL','calculateDiet','generateImmunization']:
        p.locator('[onclick="'+fn+'()"]').evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        p.click('[onclick="'+fn+'()"]')
        p.wait_for_load_state('networkidle')
    assert '8 Oktober 2026' in p.inner_text('#res-hpl-date')
    assert '29 Feb 2024' in p.inner_text('#immunization-result')
    p.click('#contraction-toggle-btn')
    p.wait_for_timeout(1100)
    p.click('#contraction-toggle-btn')
    p.locator("#contraction-count-badge",has_text="1 catatan").wait_for()
    p.click(".mobile-nav-item[data-tab=home]")
    p.click('#tab-home .shortcuts button:nth-child(3)')
    p.locator('#ebooks-grid button').first.click()
    p.fill('#pct','55')
    p.click('#mark')
    p.wait_for_selector('#reader',state='hidden')
    p.reload(wait_until='networkidle')
    p.set_viewport_size({'width':1366,'height':820})
    p.screenshot(path=os.environ["SHOP"]+"/desktop.png")
    p.click('#desktop-nav [data-tab=records]')
    assert p.locator("#tab-records").bounding_box()["width"]>800
    assert p.locator('#records p').count()==5
    assert '55%' in p.inner_text('#records')
    p.click('#desktop-nav [data-tab=profile]')
    p.get_by_text('Perpanjang langganan',exact=True).click()
    assert p.locator('#renew #checkout').get_attribute('href')=='https://ruangbunda.myscalev.com/aplikasi-bidan-cerdas'
    assert p.locator('a[href*="myscalev.com"]').count()==1
    assert p.locator('a[href*="lynk.id"]').count()==0
    p.locator('#renew button').click()
    p.click('#desktop-nav [data-tab=articles]')
    p.locator('#articles-grid [data-fav]').first.click()
    p.locator('#articles-grid [data-fav]',has_text='Hapus favorit').first.wait_for()
    p.click('#desktop-nav [data-tab=favorites]')
    assert p.locator('#saved-items article').count()==1
    assert not errors,errors
    import subprocess
    pw=subprocess.check_output([os.environ['PHP'],'init-admin.php','supertest','owner'],cwd=os.environ['SHOP']).decode().splitlines()[-1]
    p.goto('http://127.0.0.1:18231/admin.php')
    p.fill('[name=login]','supertest')
    p.fill('[name=password]',pw)
    p.click('button')
    p.wait_for_load_state('networkidle')
    if not p.locator('nav').count():print(p.inner_text('body')[:115])
    p.locator('a[href="?p=pricing"]').click()
    assert p.input_value('[name=scalev]')=='https://ruangbunda.myscalev.com/aplikasi-bidan-cerdas'
    assert p.input_value('[name=lynk]')=='https://lynk.id/bidancerdas/ey9er813zezd/checkout'
    p.locator('main button').click()
    p.locator('[role=status]').wait_for()
    assert not errors,errors
    print('PASS Chromium mobile and desktop, dashboard, four tools, progress and history after reload')
