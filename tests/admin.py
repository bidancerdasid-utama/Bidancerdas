"""Use only with tests/run.sh in the isolated fixture."""
import httpx,os,subprocess,re,secrets,io
from PIL import Image
url='http://127.0.0.1:18231'
client=httpx.Client(base_url=url,trust_env=False)
def cli(*args):
    return subprocess.check_output([os.environ['PHP'],*args],cwd=os.environ['SHOP']).decode()
def panel(name):
    return client.get('/admin.php?p='+name)
def post(page,op,files=None,**fields):
    token=re.search('name="csrf" value="([^"]+)"',panel(page).text)[1]
    return client.post('/admin.php?p='+page,headers={'Origin':url},data=dict(fields,op=op,csrf=token),files=files)
def login(role):
    pw=cli('init-admin.php',role,role).splitlines()[-1]
    assert post('home','login',login=role,password=pw).status_code==303
    assert 'Aktivasi pesanan' in panel('home').text
def api(action,**fields):
    return client.post('/api.php?action='+action,headers={'Origin':url,'X-Portal':'1'},json=fields)
landing=client.get('/').text
assert 'Daftar Sekarang' in landing and 'Buka Akses 1 Tahun' in landing and '69.000' in landing
assert landing.count('https://ruangbunda.myscalev.com/aplikasi-bidan-cerdas')==1 and 'lynk.id' not in landing
assert 'Daftar Gratis' not in landing and 'tab-tools' not in landing.split('<body')[-1] and 'Baby blues' not in landing
assert client.get('/media.php?id=1').status_code==403
assert 'Masuk ke panel admin' in panel('members').text
login('clinic')
assert panel('licenses').status_code==403
assert post('home','logout').status_code==303
login('owner')
for name in 'members payments articles ebooks products tools landing pricing brand messages licenses reports security backup'.split():
    assert panel(name).status_code==200 and 'Masuk ke panel' not in panel(name).text,name
assert client.post('/admin.php?p=members',headers={'Origin':url},data={'op':'create'}).status_code==403
assert post('licenses','save',domain='test.example.org',client='Bidan',expires='2028-01-01',active=1).status_code==303
res=post('members','create',login='new@example.org',reference='manual1',amount=69000)
temp=re.search('identitas dikonfirmasi. ([0-9a-f]{20})',res.text)[1]
id=re.search('untuk akun #([0-9]+)',res.text)[1]
assert api('login',login='new@example.org',password=temp).json()['change']
assert api('password',old=temp,password=secrets.token_hex(12)).status_code==200
until=api('me').json()['until']
assert 'sudah tercatat' in post('members','grant',id=id,reference='manual1',amount=69000).text
assert api('me').json()['until']==until
assert post('members','grant',id=id,reference='manual2',amount=69000).status_code==303
assert api('me').json()['until']>until
assert post('tools','save',imunisasi=1).status_code==303
assert api('pregnancy').status_code==403 and api('promil').status_code==403
assert api('nifas').status_code==403
assert post('tools','save',imunisasi=1,pregnancy=1).status_code==303
assert api('pregnancy').status_code==200 and api('promil').status_code==403
assert api('save',kind='gizi',data=dict(summary='abc')).status_code==403
assert post('tools','save',hpl=1,gizi=1,imunisasi=1,kontraksi=1).status_code==303
assert api('favorites',items=['articles:101']).status_code==200
assert api('me').json()['favorites']==['articles:101']
assert post('articles','save',title='Demo',content='Isi',files={'image':('foo.jpg',b'bad')}).status_code==200
img=io.BytesIO()
Image.new('RGB',(20,20)).save(img,'PNG')
assert post('articles','save',title='Demo',content='Isi',files={'image':('foo.png',img.getvalue())}).status_code==303
assert client.get('/media.php?id=1').content==img.getvalue()
pdf=io.BytesIO()
Image.new('RGB',(20,20)).save(pdf,'PDF')
assert post('ebooks','save',title='Uji',files={'pdf':('test.pdf',pdf.getvalue())}).status_code==303
assert client.get('/media.php?id=2').content==pdf.getvalue()
book_id=re.search(r'id=([0-9]+)">Uji</a>',client.get('/admin.php?p=ebooks').text).group(1)
assert post('ebooks','save',id=book_id,title='Uji',hideBook='on').status_code==303
assert client.get('/media.php?id=2').status_code==404
assert client.get('/admin.php?p=ebooks&preview='+book_id).content==pdf.getvalue()
assert post('ebooks','save',id=book_id,title='Uji').status_code==303
assert 'attachment' in client.get('/media.php?id=2').headers['content-disposition']
assert post('ebooks','save',id=book_id,title='Uji',files={'pdf':('replacement.pdf',pdf.getvalue())}).status_code==303
assert client.get('/media.php?id=2').status_code==404
assert client.get('/media.php?id=3').content==pdf.getvalue()
assert post('members','pause',id=id).status_code==303
assert client.get('/media.php?id=2').status_code==403
assert api('me').status_code==401
assert 'manual1' in client.get('/admin.php?p=reports&csv=payments').text
assert post('pricing','save',normal=99000,promo=47000,cta='Pesan',scalev='https://ruangbunda.myscalev.com/aplikasi-bidan-cerdas',lynk='https://lynk.id/test').status_code==303
assert '47.000' in client.get('/').text
assert 'lynk.id' not in client.get('/').text
print('PASS Scalev only, roles, CSRF, manual purchase, renewal, content, media, favorites, tools, pause, reports, pricing')
