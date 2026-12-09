"""Browser workflow test. Browser must already be installed."""
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
import csv
import os
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 origin=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as run:
  env=os.environ.get('CHROMIUM_EXECUTABLE')
  browser=run.chromium.launch(executable_path=env,headless=True)
  for size in (390,1280):
   page=browser.new_page(viewport={'width':size,'height':844});errors=[];requests=[]
   page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda request:requests.append(request.url))
   page.goto(origin);expect(page.get_by_role('heading',name='EcoMonitor',exact=True)).to_be_visible()
   assert page.locator('#table-body tr').count()>3
   assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
   with page.expect_download() as d:page.locator('#export').click()
   assert d.value.suggested_filename=='ecomonitor-sample.csv'
   with open(d.value.path(),encoding='utf-8',newline='') as f: actual=list(csv.reader(f))
   assert actual[0]==['Date', 'Location', 'Measurement', 'Demo flag'] and actual[1]==['2026-05-01', 'Riverside', '18', 'At or below threshold'],actual[:2]
   page.locator('#location').select_option('Riverside')
   expect(page.locator('#metric-0')).to_have_text('22.8 µg/m³')
   page.locator('#pollutant').select_option('no2')
   expect(page.locator('#metric-0')).to_have_text('15.5 µg/m³')
   page.locator('#threshold').fill('10')
   expect(page.locator('#metric-2')).to_have_text('4')
   expect(page.locator('#status')).to_contain_text('not health advice')
   assert not errors,errors
   assert all(urlsplit(v).hostname=='127.0.0.1' for v in requests),requests
   print(f'EcoMonitor {size}: verified CSV, filters, known output, responsive layout and no external requests')
   page.close()
  browser.close()
 server.shutdown()
