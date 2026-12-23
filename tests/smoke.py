from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.set_default_timeout(3000)
 for w in [1366,375]:
  p.set_viewport_size(dict(width=w,height=900))
  p.goto('http://127.0.0.1:4173')
  # Check layout before interacting.
  assert p.evaluate('document.body.scrollWidth<=innerWidth')
  click=lambda s:p.get_by_text(s,exact=True).first.click()
  click('Add task');p.fill('[name=title]','Exam');click('Save');click('Exam');p.keyboard.press('Escape')
  click('Start focus');p.reload();click('Pause')
  click('Study');click('+ New card');p.fill('[name=q]','Q');p.fill('[name=a]','A');click('Save');click('Reveal answer');click('Remembered')
  click('Journal');p.locator('textarea').first.fill('hello')
  click('Progress');click('Today')
  p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
  p.context.set_offline(True);p.reload();click('Journal');assert p.locator('textarea').first.input_value()=='hello'
  p.context.set_offline(False);p.evaluate('localStorage.clear()')
  print(w,'passed')
