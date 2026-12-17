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
    p.click('#desktop-nav [data-tab=promil]')
    p.wait_for_selector('.pm-days')
    starts=['2024-01-01','2024-01-29','2024-02-26','2024-03-25']
    def cycle(dates,irregular=False):
        return p.evaluate("args=>pmCycle(args[0],'2024-03-28',args[1])",[dates,irregular])
    assert cycle(starts)['ov']=='2024-04-07' and cycle(starts)['first']=='2024-04-02'
    assert 'ov' not in cycle(starts,True) and 'ov' not in cycle(starts[1:])
    assert 'ov' not in cycle(starts[:3]+['2024-03-14'])
    def press(name):
        p.locator('#tab-promil').get_by_role('button',name=name,exact=True).first.click()
    def save_pm():
        press('Simpan')
        p.wait_for_selector('#pm-modal',state='hidden')
    press('Catat haid')
    save_pm()
    p.wait_for_selector('.pm-days .haid')
    p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    p.screenshot(path=os.environ['SHOP']+'/pm.png')
    p.set_viewport_size({'width':390,'height':844})
    p.screenshot(path=os.environ['SHOP']+'/pm-mobile.png')
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    def instant(start,now,n):
        return p.evaluate('a=>pmCycle([a[0]],a[1],false,a[2])',[start,now,n])
    assert instant('2026-09-01','2026-12-17',28)['day']==108
    assert 'ov' not in instant('2026-09-01','2026-12-17',28)
    assert 'ov' not in instant('2026-12-01','2026-12-17',25)
    assert instant('2026-11-29','2026-12-17',28)['first']=='2026-12-07'
    assert instant('2026-11-29','2026-12-17',28)['ov']=='2026-12-12'
    assert instant('2026-12-25','2026-12-28',28)['next']=='2027-01-22'
    p.click('.pm-legend .subur')
    p.fill('#pm-form [name=bleed]','1')
    p.select_option('#pm-form [name=pattern]','yes')
    p.click('#pm-form .pm-primary')
    assert 'panjang siklus' in p.inner_text('#pm-warning')
    p.fill('#pm-form [name=lengthDays]','28')
    p.select_option('#pm-form [name=pattern]','no')
    p.click('#pm-form .pm-primary')
    assert not p.locator('#pm-result').count()
    p.select_option('#pm-form [name=pattern]','yes')
    p.click('#pm-form .pm-primary')
    p.wait_for_selector('.pm-estimates')
    assert p.locator('.pm-dial .pm-tick-day').count()==28
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.screenshot(path=os.environ['SHOP']+'/instant.png')
    p.click('.pm-legend .ov')
    assert p.locator('.pm-days .ov[aria-pressed=true]').count()==1
    p.click('.pm-legend .next')
    assert p.locator('.pm-days .next[aria-pressed=true]').count()==1
    p.click('.pm-legend .current')
    assert p.locator('.pm-days [aria-current=date][aria-pressed=true]').count()==1
    p.click('.pm-legend .haid')
    assert p.evaluate("document.activeElement.id")=='pm-periods'
    p.locator('.pm-tick-day').nth(12).click()
    assert p.locator('.pm-days [aria-pressed=true]').count()==1
    press('Tutup simulasi')
    assert not p.locator('#pm-result').count()
    p.check('.pm-tick input')
    p.get_by_text('Prediksi disembunyikan',exact=True).wait_for()
    p.click('.pm-legend .subur')
    assert not p.locator('#pm-modal[open]').count()
    p.uncheck('.pm-tick input')
    p.wait_for_selector('#pm-reason .pm-primary')
    p.click('.pm-legend .dot')
    p.wait_for_selector('#pm-content input[type=date]')

    press('Isi jurnal')
    p.fill('#pm-form [name=temp]','36.51')
    p.fill('#pm-form textarea','<b>private</b>')
    save_pm()
    p.wait_for_selector('.pm-chart circle')
    press('Persiapan')
    p.locator('#pm-content input').first.check()
    p.get_by_text('1 dari 16 langkah').wait_for()
    press('Keuangan')
    press('Atur anggaran')
    p.fill('#pm-form [name=consult]','200000')
    save_pm()
    press('Tambah pengeluaran')
    p.fill('#pm-form [name=amount]','75000')
    save_pm()
    p.get_by_text('Rp125.000',exact=True).wait_for()
    p.reload(wait_until='networkidle')
    p.click('.mobile-nav-item[data-tab=tools]')
    p.click('#tab-tools [onclick="goPromil()"]')
    press('Jurnal')
    assert '36.51' in p.inner_text('#pm-content')
    p.set_viewport_size({'width':1366,'height':820})
    p.click('#desktop-nav [data-tab=home]')
    p.click('#phase')
    p.select_option('#personalForm select',label='Program Hamil')
    p.click('#personalForm .cta')
    p.wait_for_selector('#pm-summary strong')
    assert '36.51' in p.inner_text('#pm-summary') and '1 dari 16' in p.inner_text('#pm-summary')
    p.click('#focus-link')
    p.wait_for_selector('.pm-days')
    p.fill('.pm-month input','2024-02')
    p.wait_for_selector('.pm-days button:nth-of-type(29)')
    assert p.locator('.pm-days button').count()==29
    p.evaluate('''async ()=>{
        const data=await api('promil');
        const keys=Object.keys(data.items).filter(k=>k.startsWith('period-'));
        if(keys.length!==1)throw Error('simulation persisted');
        for(const n of [28,56,84]){
            const d=new Date();d.setDate(d.getDate()-n);
            await api('promil',{op:'save',key:'period-'+dateKey(d),rev:'',value:{end:''}});
        }
    }''')
    p.reload(wait_until='networkidle')
    p.click('#focus-link')
    p.wait_for_selector('#pm-result')
    assert 'Estimasi dari riwayat' in p.inner_text('#pm-result')
    assert p.locator('.pm-dial .pm-tick-day').count()==28
    p.screenshot(path=os.environ['SHOP']+'/auto.png')
    print('PASS instant calculator, interactive legend, history fallback, cycle dial')
    print('PASS Promil cycles, diary, checklist, budgeting and mobile navigation')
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
