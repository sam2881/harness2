"""Long browser matrix (about 5 minutes): every project incl. the shape fixture × tab × view × plane × overlay,
every capability × scenario run to completion, step-through, run-to, compare, exports. Exits 1 on any issue.
Run after python build.py:  python tests/browser_matrix.py"""
import shutil,re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];VAR=(ROOT/'tests/fixtures/bpmn-variants.yaml').read_text()
issues=[];counts={}
def note(k):counts[k]=counts.get(k,0)+1
import atexit
import sys
atexit.register(lambda:(print('COUNTS',counts),print('ISSUES',len(issues)),[print(' -',i) for i in issues[:80]],sys.stdout.flush(),issues and __import__('os')._exit(1)))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1500,'height':950},accept_downloads=True)
 errs=[];page.on('pageerror',lambda e:errs.append('pageerror: '+str(e)));page.on('console',lambda m:errs.append('console: '+m.text) if m.type=='error' else None);page.on('dialog',lambda d:d.accept())
 page.set_content((ROOT/'dist/index.html').read_text(),wait_until='load');page.wait_for_selector('#activeSel');page.set_default_timeout(6000)
 page.evaluate("document.addEventListener('DOMNodeInserted',()=>{},{once:true})")

 def run_all(reject=False):
  first=True
  for k in range(12):
   if page.locator('.status').count():return
   if page.locator('[data-dec="approve"]').count():
    page.click('[data-dec="reject"]' if reject and first else '[data-dec="approve"]');first=False;page.wait_for_timeout(60);continue
   if page.locator('#p-end').is_enabled():page.click('#p-end');page.wait_for_timeout(60);continue
   return
 def go(h):page.evaluate('(n)=>location.hash=n',h);page.wait_for_timeout(120)
 def check(ctx):
  bad=page.evaluate("()=>[...document.querySelectorAll('svg')].filter(s=>/NaN|undefined/.test(s.outerHTML)).length")
  if bad:issues.append(f'{ctx}: {bad} svg with NaN/undefined')
  if errs:issues.append(f'{ctx}: '+' | '.join(errs[:3]));errs.clear()
  txt=page.evaluate("()=>document.querySelector('#view')?.innerText||''")
  if re.search(r'\bundefined\b|\bNaN\b|\[object Object\]',txt):issues.append(f'{ctx}: text shows undefined/NaN/[object Object]')
  note('checks')
 # onboard the variant project through the wizard
 go('projects');page.click('#onboard');page.wait_for_selector('#wzText');page.fill('#wzText',VAR);page.click('#wzNext');page.wait_for_timeout(200)
 for _ in range(3):
  if page.locator('#wzNext').count() and page.locator('#wzNext').is_visible():page.click('#wzNext');page.wait_for_timeout(200)
 page.evaluate("document.querySelector('.modal-bg')?.remove()");check('onboard variant')
 projects=page.eval_on_selector_all('#activeSel option','o=>o.map(x=>x.value)');print('projects',projects)
 for pid in projects:
  page.select_option('#activeSel',pid);page.wait_for_timeout(150)
  for v in ['overview','harness','projects','governance','exports','help']:go(v);check(f'{pid}/{v}')
  # harness: lens x plane x overlay
  go('harness');views=page.eval_on_selector_all('#viewSel option','o=>o.map(x=>x.value)');planes=page.eval_on_selector_all('#planeSel option','o=>o.map(x=>x.value)')
  for ov in (False,True):
   if page.locator('#ov').is_checked()!=ov:page.click('#ov');page.wait_for_timeout(120)
   for lv in views:
    page.select_option('#viewSel',lv);page.wait_for_timeout(60)
    for pl in planes:
     page.select_option('#planeSel',pl);page.wait_for_timeout(40)
     n=page.locator('svg.dg .node').count()
     if n==0:issues.append(f'{pid}/harness {lv}/{pl}/ov={ov}: empty canvas')
     check(f'{pid}/harness {lv}/{pl}/ov={ov}');note('harness combos')
   page.select_option('#planeSel','all')
  page.select_option('#viewSel','logical')
  # project detail tabs
  go('project/'+pid)
  for t in ['overview','fit','workflows','diagram','artifacts','manifest']:
   page.click(f'[data-tab="{t}"]');page.wait_for_timeout(120);check(f'{pid}/project/{t}');note('project tabs')
 # simulator: every project x capability x scenario, run to end with decisions
 for pid in projects:
  page.select_option('#activeSel',pid);go('simulator');page.wait_for_selector('#scap')
  caps=page.eval_on_selector_all('#scap option','o=>o.map(x=>x.value)')
  caps=sorted(caps,key=lambda c:0 if c=='build' else 1)
  for cap in caps:
   page.select_option('#scap',cap);page.wait_for_timeout(100)
   scs=page.eval_on_selector_all('#ssc option','o=>o.map(x=>x.value)')
   for sc in scs:
    page.select_option('#ssc',sc);page.wait_for_timeout(60)
    run_all(sc=='reject')
    st=page.locator('.status').inner_text() if page.locator('.status').count() else 'NO OUTCOME'
    verdict=page.locator('#sdet .chip').filter(has_text=re.compile('^(pass|FAIL|observed|not reached)$')).first.inner_text() if page.locator('#sdet').count() else '?'
    if 'NO OUTCOME' in st:issues.append(f'{pid}/{cap}/{sc}: no outcome after Run All')
    if verdict=='FAIL':issues.append(f'{pid}/{cap}/{sc}: verdict FAIL ({st})')
    if page.locator('svg.dg .node.active').count()==0:issues.append(f'{pid}/{cap}/{sc}: nothing highlighted at the last event')
    check(f'{pid}/{cap}/{sc}');note('sim scenarios')
   # happy path: every tab, lens and plane, plus tools
   page.select_option('#ssc','happy');page.wait_for_timeout(60)
   run_all()
   for tab in ['seq','wf','arch']:
    page.click(f'[data-ctab="{tab}"]');page.wait_for_timeout(100);check(f'{pid}/{cap}/tab {tab}');note('sim tabs')
   views=page.eval_on_selector_all('#viewSel option','o=>o.map(x=>x.value)');planes=page.eval_on_selector_all('#planeSel option','o=>o.map(x=>x.value)')
   for lv in views:
    page.select_option('#viewSel',lv);page.wait_for_timeout(50)
    for pl in planes[:6]:
     page.select_option('#planeSel',pl);page.wait_for_timeout(40);check(f'{pid}/{cap}/sim {lv}/{pl}');note('sim lens combos')
     if page.locator('svg.dg .node.active').count()==0:issues.append(f'{pid}/{cap}/sim {lv}/{pl}: current event not highlighted')
   page.select_option('#viewSel','logical');page.select_option('#planeSel','all')
   # back through the whole trace: every event lights something
   n=int(re.search(r'/ (\d+)',page.locator('#p-pos').inner_text()).group(1));page.click('#p-first')
   for i in range(n):
    if not page.locator('#p-next').is_enabled():break
    page.click('#p-next')
    if page.locator('svg.dg .node.active').count()==0:issues.append(f'{pid}/{cap}: event {i+1} lights nothing');break
    if page.locator('[data-dec="approve"]').count():page.click('[data-dec="approve"]')
   note('step-through')
   page.click('#p-first')
   for stop in page.eval_on_selector_all('#p-stop option','o=>o.map(x=>x.value)'):
    page.select_option('#p-stop',stop)
    if page.locator('[data-dec="approve"]').count():page.click('[data-dec="approve"]')
    if page.locator('#p-runto').is_enabled():page.click('#p-runto');page.wait_for_timeout(60);check(f'{pid}/{cap}/run-to {stop}');note('run-to')
   page.click('[data-tlf="all"]');page.click('[data-tlf="business"]')
   page.click('#compare');page.wait_for_selector('#cmpOut table');opts=page.eval_on_selector_all('#cmpB option','o=>o.map(x=>x.value)')
   for o in opts:page.select_option('#cmpB',o);page.wait_for_timeout(30)
   check(f'{pid}/{cap}/compare');page.evaluate("document.querySelector('.modal-bg')?.remove()");note('compare')
   for x in ['xotel','xraw']:
    page.click('.toolbar summary:has-text("Export trace")')
    with page.expect_download() as dl:page.click('#'+x)
    note('downloads')
   page.click('#runall');page.wait_for_selector('.modal table');fails=page.locator('.modal td .chip').filter(has_text=re.compile('^FAIL$')).count()
   if fails:issues.append(f'{pid}/{cap}: Test all scenarios shows {fails} FAIL')
   page.evaluate("document.querySelector('.modal-bg')?.remove()");check(f'{pid}/{cap}/test-all')
 # exports page downloads
 go('exports')
 for btn in page.locator('#view [data-zip],#view [data-hdl],#view [data-dl]').all()[:40]:
  try:
   with page.expect_download(timeout=4000) as dl:btn.click()
   note('export downloads')
  except Exception as e:issues.append('export button without download: '+btn.inner_text()[:40])
 check('exports downloads')
 b.close()
