import sys,json,subprocess as sp,datetime as dt,traceback,importlib.metadata,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf8')
# Independent integration: midpoint, dt 1/4800, signed distance crossing.
from math import sin,cos,radians,hypot
def oracle(w,k=.014,s=0):
 h=1/4800
 p=[0,0,0,20*cos(radians(30)),0,10]
 for i in range(16000):
  wind=w[0 if i<2400 else 1 if i<4800 else 2]
  def slope(r):
   u,v,z=r[3:]
   c=k*hypot(u,v-wind,z)
   return [u,v,z,-u*c,(wind-v)*c,-10-z*c]
  mid=[a+h*b/2 for a,b in zip(p,slope(p))]
  q=[a+h*b for a,b in zip(p,slope(mid))]
  d=p[2]-s*p[0]; e=q[2]-s*q[0]
  if e<=0:
   f=d/(d-e)
   return [(i+f)*h]+[a+f*(b-a) for a,b in zip(p,q)]
  p=q
 raise ValueError('no impact')
def test(page,log,shot):
 click=lambda x:page.click('#'+x)
 read=lambda:page.evaluate('()=>traces.map(t=>[t.time,...t.end])')
 click('base');shot('start')
 assert page.inner_text('#clock')=='0.00000 s'
 click('step');assert page.input_value('#seek')=='1'
 click('play');page.wait_for_function('Number(document.querySelector("#seek").value)>10')
 click('play');t=page.input_value('#seek');page.wait_for_timeout(120);assert page.input_value('#seek')==t
 page.locator('#seek').focus();page.keyboard.press('Home');assert page.input_value('#seek')=='0'
 click('step');click('reset');assert page.input_value('#seek')=='0'
 click('end');assert '已触地' in page.inner_text('#clock')
 log('controls','step, run, pause, reset, land, PASS')
 data={}
 for case,winds,k,s in [('base',[[0]*3]*2,0,0),('pair',[[5]*3,[-5]*3],.014,0),('layers',[[7,-4,5],[-6,3,-8]],.014,.055)]:
  click(case);click('end');values=read();data[case]=values
  shot(case)
  for j,x in enumerate(values):
   alt=oracle(winds[j],k,s)
   delta=max(abs(a-b) for a,b in zip(x,alt))
   panel=page.inner_text(['#ra','#rb'][j])
   log(case,dict(wind=winds[j],observed=x,independent=alt,maxDiff=delta,display=panel))
   assert delta<.0001 and abs(x[3]-s*x[1])<1e-9
   assert all(format(x[i],f'.{n}f') in panel for i,n in enumerate([5,3,4]))
 assert abs(data['base'][0][0]-2)<.01
 assert data['pair'][0][2]>0>data['pair'][1][2] and abs(data['pair'][0][2]+data['pair'][1][2])<1e-8
 page.fill('#v','0');click('apply');assert '5 至 45' in page.inner_text('#notice') and read()==values;shot('invalid')
 page.fill('#v','24');click('apply');assert read()!=values and page.input_value('#seek')=='0'
 click('pair');click('play');page.wait_for_function('document.querySelector("#clock").textContent.includes("已触地")')
 assert read()==data['pair']
 log('recovery','invalid input protected, edit, full run PASS')
 return data
root=Path(__file__).resolve().parent
out=root/('run-'+dt.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
out.mkdir()

def log(tag,value):
 line=tag+' '+json.dumps(value,ensure_ascii=False,allow_nan=False)
 with (out/'trace.log').open('a',encoding='utf8') as f:print(line,file=f)
 print(line[:160],flush=True)
rc=1
try:
 
 log('environment',[dt.datetime.now().astimezone().isoformat(),sp.check_output(['node','-v']).decode().strip(),sys.version.split()[0],importlib.metadata.version('playwright')])
 for file in sorted((root/'reference').iterdir()):
  log(file.name,hashlib.sha256(file.read_bytes()).hexdigest())
 proc=sp.Popen(['node','serve.mjs'],cwd=root/'reference',stdout=sp.PIPE,text=True)
 try:
  url=proc.stdout.readline().strip();assert url.startswith('http://127.0.0.1:')
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else None,args=['--renderer-process-limit=1','--disable-background-networking','--disable-gpu'])
   log('Chromium',b.version)
   pg=b.new_page(viewport={'width':1440,'height':960},service_workers='block')
   errors=[];blocked=[];urls=[]
   def route(r):
    if r.request.url.startswith(url):
     urls.append(r.request.url[len(url):]);r.continue_()
    else:blocked.append(r.request.url);r.abort()
   pg.route('**/*',route);pg.on('pageerror',lambda e:errors.append(str(e)))
   pg.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
   pg.set_default_timeout(10000)
   pg.goto(url)
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
   pg.context.set_offline(True)
   log('offline',pg.evaluate('!navigator.onLine'))
   def shot(tag):
    pg.screenshot(path=out/(tag+'.png'),full_page=True)
   data=test(pg,log,shot)
   (out/'observed.json').write_text(json.dumps(data,indent=2),encoding='utf8')
   pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(200);shot('mobile')
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
   log('runtime',dict(local=urls,external=blocked,errors=errors))
   assert not blocked and not errors
   pg.context.set_offline(False)
   preview=b.new_page()
   preview.on('pageerror',lambda e:errors.append(str(e)))
   preview.context.set_offline(True)
   preview.goto((root/'preview.html').as_uri())
   preview.click('#step')
   assert preview.input_value('#seek')=='1' and not errors
   log('preview','file offline step PASS')
   b.close()
  rc=0
 finally:
  proc.terminate();proc.wait(timeout=5)
except Exception:traceback.print_exc()
finally:log('test_exit',rc)
sys.exit(rc)