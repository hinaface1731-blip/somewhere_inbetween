"""Capture two angles per level or refresh the seven images used in README."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

docs = ['offices','mall','pools','park','yard','school','sanatorium']
readme = '--readme' in sys.argv
output = Path('docs' if readme else 'screenshots')
output.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':1080,'height':608})
    page.on('pageerror', lambda e: print(e))
    page.goto(os.getenv('GAME_URL','http://localhost:3000/'))
    page.evaluate("async()=>{window.capture=await (await import('/tests/capture.ts')).setup()}")
    for i in range(len(docs) if readme else 19):
        for r in ([int(i==1)] if readme else [0,1]):
            print(i, page.evaluate('([a,b])=>capture(a,b)',[i,r]), flush=True)
            name = docs[i] if readme else f'{i:02}-{r}'
            page.screenshot(path=output/(name+'.jpg'),quality=92)
    browser.close()
