"""Run from the project root. No external network or mail client required."""
import sys, json, subprocess, threading, traceback, hashlib, re
from itertools import product
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timedelta, timezone
from contextlib import contextmanager

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'.qa'))
from playwright.sync_api import sync_playwright
from PIL import Image
pages = 'index about services hair-studio skin-beauty nail-studio mens-grooming bridal-studio gallery packages budget-estimator appointment'.split()
widths = [320,375,425,768,1024,1440,1920]
s, packs, plans, team = [json.loads((root/f'assets/data/{name}.json').read_text('utf8')) for name in ['services','packages','memberships','stylists']]
lookup = {i['id']:i for i in s}
cats = list(dict.fromkeys(i['category'] for i in s))
passed, failed, skipped = [], [], []
@contextmanager
def check(label):
    try:
        yield
        passed.append(label)
    except Exception as exc:
        failed.append(label)
        print('FAIL', label, str(exc)[:450], traceback.format_exc()[-400:], flush=True)

class Server(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if not self.path.startswith('/SaurabhSalon/'):
            return self.send_error(404)
        self.path=self.path[len('/SaurabhSalon'):]
        super().do_GET()

with check('HTML shells and paths'):
    assert {f.stem for f in root.glob('*.html')}==set(pages)
    for j,name in enumerate(pages):
        source=(root/(name+'.html')).read_text('utf8')
        assert f'data-page="{j}"' in source and source.strip().endswith('</html>')
        assert all((root/path).is_file() for path in re.findall(r'(?:href|src)="([^"#]+)"',source))
with check('JS syntax'):
    for f in (root/'assets/js').glob('*.js'):
        subprocess.run(['node','--check',str(f)],check=True)
with check('service dataset'):
    assert len(s)==len(lookup)==len(set(i['name'] for i in s))==60 and len(cats)==5
    for cat in cats: assert sum(i['category']==cat for i in s)==12
    for i in s:
        assert all(i[k] for k in 'id name category short description audience inclusions addons max'.split())
        assert i['price']>0 and i['duration']>0 and isinstance(i['featured'],bool)
        assert len(i['addons'])==1 and i['addons'][0]['price']>=0
with check('package arithmetic and references'):
    assert len(packs)==20 and len({i['id'] for i in packs+s})==80
    for cat in cats:
        assert {p['tier'] for p in packs if p['category']==cat}=={'Essential','Premium','Luxury','Signature'}
    for p in packs:
        parts=[lookup[k] for k in p['ids']]
        assert len(set(p['ids']))==len(parts) and all(i['category']==p['category'] for i in parts)
        assert sum(i['price'] for i in parts)==p['total']==p['price']+p['savings']
        assert 0<p['price']<p['total'] and sum(i['duration'] for i in parts)==p['duration']
        assert p['inclusions']==[i['name'] for i in parts] and p['exclusions']
with check('plans and stylist coverage'):
    assert [i['name'] for i in plans]==['Silver','Gold','Platinum']
    assert len(team)==6 and {c for t in team for c in t['categories']}==set(cats)
    for i in plans+team: assert set(i['categories'])<=set(cats)
    for i in plans: assert 0<i['discount']<100 and i['months']>0 and i['fee']>0
with check('photo decoding, uniqueness, references, credits'):
    images=root/'assets/images'
    credits=(root/'IMAGE_CREDITS.md').read_text('utf8').splitlines()
    assert len(list(images.glob('*.webp')))==61
    hashes=set()
    for j in range(61):
        im=Image.open(images/f'{j}.webp')
        hashes.add(hashlib.sha256(im.tobytes()).digest())
        assert im.format=='WEBP' and any(line.startswith(f'{j}.webp |') for line in credits)
    assert len(hashes)==61 and all(i['image'] in range(61) for i in s+packs+team)
    for path in images.glob('*.webp'):
        with Image.open(path) as image:
            assert not image.getexif() and not image.info.get('xmp'),path.name
    with Image.open(root/'docs/home.jpg') as image:
        assert not image.getexif()
with check('runtime exposure patterns and local URLs'):
    files=list(root.glob('*.html'))+[p for p in (root/'assets').rglob('*') if p.is_file()]
    for path in files:
        assert path.suffix in {'.html','.js','.css','.svg','.json','.webp'}
        if path.suffix=='.webp': continue
        data=path.read_text('utf8')
        assert not re.search(r'-----BEGIN .*PRIVATE KEY|AKIA[A-Z0-9]{16}|gh[pousr]_[\w]{30,}|sk-[\w-]{30,}|(?:password|api[_-]?key|secret|token)\s*["\x27]?\s*[:=]\s*["\x27][^"\x27]{6,}',data,re.I),path
        assert not re.search(r'(?<!\d)[6-9]\d{9}(?!\d)',data),path
        assert set(re.findall(r'[\w.+-]+@[\w.-]+\.\w+',data))<={'studio@saurabh.example'},path
        assert 'http://' not in data.replace('http://www.w3.org/2000/svg','') and 'https://' not in data,path

def exercise(browser, name, scan):
    errors=[]
    ctx=browser.new_context(has_touch=True,timezone_id='America/New_York')
    ctx.set_default_timeout(4500)
    def observe(t):
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        t.on('response',lambda r:errors.append(r.url) if r.status>=400 or not r.url.startswith(base) else None)
    ctx.on('page',observe)
    t=ctx.new_page()
    L=t.locator
    def goto(n,suffix=''):
        t.goto(base+pages[n]+'.html'+suffix,timeout=15000)
        t.wait_for_selector('header .logo')
    def click(action,scope=''):
        L(scope+' [data-action="'+action+'"]').first.click()
    def state():
        return t.evaluate("JSON.parse(localStorage.getItem('saurabh.salon.v1'))")
    def select(id,value):
        L('#'+id).select_option(str(value))
    axe=root/'.qa/node_modules/axe-core/axe.min.js'
    if scan and not axe.exists(): skipped.append('axe-core')
    for n,page in enumerate(pages):
        with check(name+' layout and navigation '+page):
            goto(n)
            assert L('main h1').count()==1 and L('footer nav a').count()==12
            assert set(L('footer nav a').evaluate_all('els=>els.map(e=>e.href)'))=={base+p+'.html' for p in pages}
            assert t.evaluate("Array.from(document.links).every(a=>a.href.startsWith(location.origin+'/SaurabhSalon/'))")
            for width in widths:
                t.set_viewport_size(dict(width=width,height=840))
                assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
                assert L('header nav').is_visible() or L('.mobile').is_visible()
                if width==320 and n==0:
                    click('menu')
                    assert L('dialog nav a').count()==12
                    t.keyboard.press('Escape')
            if 3<=n<=7:
                assert '12 services' in L('#count').inner_text()
                for k in range(2):
                    assert all(lookup[id]['category']==cats[n-3] for id in L('#results [data-action=add]').evaluate_all('els=>els.map(e=>e.dataset.id)'))
                    if k==0: click('next')
            t.set_viewport_size(dict(width=1440,height=900))
            t.evaluate("Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()}))")
        if scan and axe.exists():
            with check('axe '+page):
                t.add_script_tag(path=str(axe))
                for width in (320,1440):
                    t.set_viewport_size(dict(width=width,height=900))
                    violations=t.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
                    assert not violations,(width,violations)
        if scan and n==0:
            (root/'docs').mkdir(exist_ok=True)
            t.screenshot(path=str(root/'docs/home.jpg'))
    print(name,'viewport loop complete',flush=True)
    with check(name+' ordered item pairs and plan eligibility'):
        results=t.evaluate("""async()=>{
          const m=await import('./assets/js/pricing.js')
          const pairs=m.items.flatMap(a=>m.items.map(b=>m.calculate({cart:[a,b].map(i=>({id:i.id,q:1}))}).total))
          const rates=m.plans.flatMap(p=>m.items.map(i=>{
            const r=m.calculate({cart:[{id:i.id,q:i.max,extra:true}],plan:p.name,buy:true})
            return [r.total,r.minutes,r.discount,r.saved]
          }))
          return {pairs,rates,tie:m.savings(m.plans[0],0.70,1).gross}
        }""")
        assert results['tie']==0.11
        for (a,b),cost in zip(product(s+packs,repeat=2),results['pairs'],strict=True):
            overlap=set(a.get('ids',[a['id']])) & set(b.get('ids',[b['id']]))
            assert cost==a['price']+(0 if overlap else b['price']),(a['id'],b['id'])
        for (p,i),actual in zip(product(plans,s+packs),results['rates'],strict=True):
            q=i['max']
            extra=i.get('addons',[dict(price=0,duration=0)])[0]
            reduction=i['price']*q*p['discount']/100 if 'ids' not in i and i['category'] in p['categories'] else 0
            assert actual==[(i['price']+extra['price'])*q+p['fee']-reduction,
                            (i['duration']+extra['duration'])*q,reduction,i.get('savings',0)],(p['name'],i['id'])
    with check(name+' URL filters, pagination, sorting'):
        goto(2,'?sort=bad&min=-5&page=999&category=99')
        assert '?' not in t.url and '60 services' in L('#count').inner_text()
        click('next')
        assert 'page=2' in t.url
        click('prev')
        L('#q').fill('<img onerror=x>')
        assert not L('article').count()
        L('#q').fill('balayage')
        assert L('article').count()==1
        L('button[type=reset]').click()
        t.wait_for_selector('#results article:nth-child(9)')
        for k in range(1,6):
            select('category',k)
            assert '12 services' in L('#count').inner_text()
        select('category',0)
        for k,a in enumerate(['Everyone','Women','Men'],1):
            select('audience',k)
            assert L('#count').inner_text().startswith(str(sum(i['audience']==a for i in s))+' ')
        select('audience',0)
        L('#min').fill('400')
        L('#max').fill('1200')
        for k in range(1,5):
            select('duration',k)
            expected=[i for i in s if 400<=i['price']<=1200 and (i['duration']<=30*k if k<4 else i['duration']>90)]
            assert L('#count').inner_text().startswith(str(len(expected))+' ')
        goto(2)
        for k,field in enumerate(['featured','price','price','duration','duration','name']):
            select('sort',k)
            ids=L('#results [data-action=add]').evaluate_all('els=>els.map(e=>e.dataset.id)')
            assert [lookup[id][field] for id in ids]==sorted([i[field] for i in s],reverse=k in (0,2,4))[:9]
    with check(name+' corrupt storage, favourites, cart and tabs'):
        t.evaluate("localStorage.setItem('saurabh.salon.v1','{')")
        goto(2)
        other=ctx.new_page()
        other.goto(base+'index.html')
        other.wait_for_selector('header .logo')
        click('details')
        assert 'Classic haircut' in L('dialog').inner_text()
        click('add','dialog')
        t.keyboard.press('Escape')
        click('add')
        click('fav')
        other.wait_for_function("document.querySelector('[data-action=saved]').textContent.includes('1') && document.querySelector('[data-action=cart]').textContent.includes('1')")
        other.close()
        goto(1)
        click('saved')
        click('fav','dialog')
        assert 'No saved' in L('dialog').inner_text() and t.evaluate("document.activeElement.dataset.action")=='close'
        t.keyboard.press('Escape')
        click('cart')
        L('dialog [data-qty]').select_option('2')
        L('dialog [data-extra]').check()
        assert state()['cart']==[dict(id='S1',q=2,extra=True)]
        t.keyboard.press('Escape')
        assert t.evaluate("""async()=>{let m=await import('./assets/js/pricing.js');return m.normalize({cart:[null,{id:'S1',q:-1},{id:'S1'},{id:'P1'},{id:'bad'}]}).cart}""")==[dict(id='S1',q=1,extra=False)]
    with check(name+' packages and comparison'):
        goto(9)
        select('category',2)
        assert L('#offers article').count()==4
        select('category',0)
        for j in range(4): L('#offers [data-action=compare]').nth(j).click()
        assert L('#compare article').count()==3
        click('clearCompare')
        assert not L('#compare article').count()
        click('add','#offers')
        assert len(state()['cart'])==1
        L('#offers [data-action=add]').nth(4).click()
        assert len(state()['cart'])==2
    with check(name+' all membership calculations'):
        L('#spend').fill('100')
        for k,p in enumerate(plans):
            select('member',k)
            select('term',2)
            net=L('#net').inner_text()
            fee=p['fee']*2
            for amount in [fee,p['months']*200,p['months']*2*p['discount'],p['months']*2*p['discount']-fee,fee*100/p['discount']]:
                assert f'{abs(amount):,.2f}' in net,net
            assert '-₹' in net
    with check(name+' estimate and print'):
        goto(10)
        L('[data-plan]').select_option('Silver')
        L('[data-buy]').check()
        expected=2*(650+150)-65+499+packs[4]['price']
        bill=L('.bill').inner_text()
        assert f'₹{expected:,.2f}' in bill and f"{100+packs[4]['duration']} min" in bill,bill
        assert '₹65.00' in bill
        t.evaluate('window.print=()=>window.printed=true')
        click('print')
        assert t.evaluate('window.printed')
        if name in ('chrome','msedge'):
            assert len(t.pdf())>1000
        assert t.evaluate("""async()=>{const m=await import('./assets/js/pricing.js');return m.calculate(m.normalize({cart:[{id:'S49'}],plan:'Silver'})).discount}""")==0

    with check(name+' appointment rules and mail encoding'):
        t.clock.set_fixed_time(datetime(2031,2,10,9,30,tzinfo=timezone.utc))
        goto(11)
        assert float(L('#budget').input_value())==expected
        submit=L('#request button')
        submit.click()
        assert L('#error').inner_text()
        today=datetime(2031,2,10).date()
        for id,value in [('person','Test & Demo'),('email','bad'),('phone','1234567890'),('date',str(today-timedelta(days=1))),('time','09:00'),('notes','A&B #1 <test>')]:
            L('#'+id).fill(value)
        for id,value in [('email','demo+tag@example.com'),('phone','9876543210'),('date',str(today+timedelta(days=1))),('time','20:00'),('time','12:00')]:
            submit.click()
            assert t.evaluate('document.activeElement.id')==id
            L('#'+id).fill(value)
        L('#date').fill(str(today))
        submit.click()
        assert 'future' in L('#error').inner_text()
        L('#time').fill('15:01')
        select('stylist',1)
        submit.click()
        assert 'compatible' in L('#error').inner_text()
        select('stylist',0)
        submit.click()
        url=L('#draft a').get_attribute('href')
        body=parse_qs(urlsplit(url).query)['body'][0]
        assert 'A&B #1 <test>' in body and 'demo+tag@example.com' in body and packs[4]['name'] in body
        assert '9876543210' not in str(state())
        L('#budget').fill('2345.50')
        t.evaluate("""()=>{const k='saurabh.salon.v1',x=JSON.parse(localStorage.getItem(k));
            x.fav=['S5']; localStorage.setItem(k,JSON.stringify(x));window.dispatchEvent(new StorageEvent('storage',{key:k}))}""")
        assert L('#budget').input_value()=='2345.50'
        L('#date').fill(str(today+timedelta(days=1)))
        for value,valid in [('09:59',False),('10:00',True),('19:59',True),('20:00',False)]:
            L('#time').fill(value)
            submit.click()
            assert bool(L('#draft a').count())==valid
        L('#date').fill(str(today))
        L('#time').fill('15:00')
        submit.click()
        assert not L('#draft a').count()
        assert set(state())=={'cart','fav','plan','buy'}
        t.clock.set_fixed_time(datetime.now(timezone.utc))
        t.once('dialog',lambda d:d.accept())
        click('reset')
        assert not state()['cart']
        goto(9)
        click('enquire','#offers')
        t.wait_for_selector('#request')
        assert packs[0]['name'] in L('#summary').inner_text()
    with check(name+' gallery and sliders'):
        goto(8)
        select('collection',3)
        assert L('.masonry button').count()==7
        click('zoom')
        t.keyboard.press('Shift+Tab')
        assert t.evaluate('document.activeElement.dataset.action')=='forward'
        t.keyboard.press('Tab')
        assert t.evaluate('document.activeElement.dataset.action')=='close'
        t.keyboard.press('ArrowRight')
        assert '2 / 7' in L('#heading').inner_text()
        t.evaluate("""()=>{const d=document.querySelector('dialog');for(let [type,x] of [['touchstart',180],['touchend',50]]){const p=new Touch({identifier:1,target:d,clientX:x}); d.dispatchEvent(new TouchEvent(type,{touches:[p],changedTouches:[p]}))}}""")
        assert '3 / 7' in L('#heading').inner_text()
        click('back')
        t.keyboard.press('Escape')
        assert t.evaluate("document.activeElement.dataset.action")=='zoom'
        assert L('.slider input').count()==6
        assert L('.slider img').evaluate_all('els=>els.map(e=>e.getAttribute("src"))')==[f'assets/images/{j}.webp' for j in range(33,45)]
        for slider in L('.slider input').all():
            slider.press('ArrowRight')
            assert slider.input_value()=='51'
            slider.click(position={'x':60,'y':80})
            assert int(slider.input_value())<40
            slider.tap(position={'x':120,'y':80})
            assert int(slider.input_value())>10
    with check(name+' console, assets and subdirectory'):
        assert not errors,errors[:4]
    ctx.close()

server=ThreadingHTTPServer(('127.0.0.1',0),Server)
base=f'http://127.0.0.1:{server.server_port}/SaurabhSalon/'
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    first=True
    for name,engine in [('chrome',pw.chromium),('msedge',pw.chromium),('firefox',pw.firefox),('webkit',pw.webkit)]:
        if name in ('firefox','webkit') and not Path(engine.executable_path).exists():
            skipped.append(name+' Playwright binary unavailable')
            continue
        try:
            browser=engine.launch(**({'channel':name} if engine==pw.chromium else {}))
        except Exception as e:
            if 'not found' in str(e) or 'doesn\'t exist' in str(e):
                skipped.append(name+' unavailable')
            else:
                failed.append(name+' launch')
                print(str(e)[:400])
            continue
        print(name,browser.version,flush=True)
        exercise(browser,name,first)
        first=False
        browser.close()
server.shutdown()
print('Passed',len(passed),'Failed',len(failed),failed,'Skipped',len(skipped),skipped)
sys.exit(bool(failed or first))
