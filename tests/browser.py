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
    p.locator('[onclick*="register"]').first.click()
    p.fill('#entry [name=login]','reader')
    p.fill('#entry [name=password]',secrets.token_hex(12))
    p.click('#entry button.cta')
    p.wait_for_selector('#tab-home')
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
    p.click('.mobile-nav-item[data-tab=ebooks]')
    p.locator('#ebooks-grid button').first.click()
    p.fill('#pct','55')
    p.click('#mark')
    p.wait_for_selector('#reader',state='hidden')
    p.reload(wait_until='networkidle')
    p.set_viewport_size({'width':1366,'height':820})
    p.click('#desktop-nav [data-tab=profile]')
    assert p.locator('#records p').count()==5
    assert '55%' in p.inner_text('#records')
    assert not errors,errors
    print('PASS Chromium mobile and desktop, dashboard, four tools, progress and history after reload')
