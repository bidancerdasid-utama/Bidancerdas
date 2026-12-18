"""Only run against isolated, disposable shop1 and shop2 with dummy keys."""
import httpx as requests,os,hashlib,hmac,time,secrets,subprocess,json
base='http://127.0.0.1:1823'
s=requests.Client(trust_env=False)
def call(action,data={},status=200,n=1,session=None):
    origin=base+str(n)
    r=(session or s).post(origin+'/api.php?action='+action,json=data,headers={'Origin':origin,'X-Portal':'1'})
    assert r.status_code==status,(action,r.status_code)
    return r.json()
pw=os.environ["LOGIN"]
account=dict(login='tester',password=pw)
call("register",account,403)
call("login",account)
call('save',dict(kind='hpl',data=dict(summary='private')))
assert call("book",dict(id=5))["text"]
assert call('book',dict(id=1))['text']
assert call('me')['history']['hpl']
assert call('me',n=2)['guest']
call("login",dict(account,password=os.environ["FIXTURE"]),n=2)
assert not call('me',n=2)['history']['hpl']
other=requests.Client(trust_env=False)
call("login",dict(account,login='other'),session=other)
assert not call('me',session=other)['history']['hpl']
prefix='kd-'+'a'*16+'-'
newchild=dict(op='save',key=prefix+'profile',rev='',value=dict(name='Aira',day='2024-02-29',sex='',weeks='',weight='',height='',head='',note=''))
call('children',dict(newchild,value=dict(newchild['value'],day='2025-02-29')),422)
childrev=call('children',newchild)['rev']
call('children',newchild,409)
assert not call('children',session=other)['items']
assert newchild['key'] not in call('promil')['items']
call('promil',dict(newchild,rev=childrev,op='delete'),422)
call('children',dict(newchild,rev=childrev,op='delete'),422)
entry=dict(op='save',key=prefix+'journal-'+'b'*12,rev='',value=dict(day='2024-02-29',title='test',note=''))
call('children',entry,404,session=other)
call('children',dict(entry,value=dict(entry['value'],day='2024-01-01')),422)
call('children',entry)
mealplan=dict(op='save',key=prefix+'menu-'+'c'*12,rev='',value=dict(day='2028-02-29',title='Lunch',ingredients='test'))
call('children',mealplan,404,session=other)
call('children',dict(mealplan,value=dict(mealplan['value'],day='2027-02-29')),422)
call('children',mealplan)
call('children',mealplan,409)
visit=dict(op='appointment',child='a'*16,day='2028-02-29',vaccine='Demo')
call('children',visit,404,session=other)
call('children',visit)
assert len(call('children')['appointments']['a'*16])==1
assert not call('children',session=other)['appointments']
task=call('agenda',dict(day=visit['day']))['items'][0]
call('agenda',dict(op='remove',day=visit['day'],task=int(task['id'])))
assert not call('children')['appointments']
print('PASS child validation, revision guards, account and module isolation')
call('nifas',dict(op='save',key='nf-birth',value=dict(day='2024-01-01'),rev=''),422)
milk=dict(op='save',key='nf-milk-'+'a'*24,rev='',value=dict(start=1700000000000,ml=100,place='Kulkas',used=[]))
rev=call('nifas',milk)['rev']
assert milk['key'] not in call('nifas',session=other)['items']
assert milk['key'] not in call('promil')['items']
call('promil',dict(milk,op='delete',rev=rev),422)
call('nifas',milk,409)
milk['value']['used']=[dict(at=1700000010000,ml=101)]
call('nifas',dict(milk,rev=rev),422)
call('nifas',dict(milk,op='delete',rev=rev))
entry=dict(key='period-2024-02-29',rev='',value={'end':'2024-03-01'},op='save')
profile=dict(entry,key='pg-profile',value=dict(date='2024-02-29',basis='hpht'))
diary=dict(profile,key='pg-diary-2024-02-29',value=dict(symptoms='',vitamin='',activity='',food='',letter='private',water=0,mood=1,sleep=3,nausea=0,appetite=5))
revDiary=call('pregnancy',diary)['rev']
assert 'pg-diary-2024-02-29' not in call('pregnancy',session=other)['items']
assert 'pg-diary-2024-02-29' not in call('promil')['items']
call('pregnancy',diary,409)
call('pregnancy',dict(diary,op='delete',rev=revDiary),409,session=other)
call('pregnancy',dict(diary,value=dict(diary['value'],water=-1)),422)
call('pregnancy',dict(diary,value=dict(diary['value'],letter='x'*501)),422)
call('pregnancy',dict(profile,key='pg-bag',value=[42]),422)
call('pregnancy',dict(profile,key='pg-extra',value=[dict(title='x',ready='no')]),422)
call('pregnancy',dict(profile,key='pg-body',value=dict(cm=0,kg=60)),422)
call('pregnancy',dict(profile,key='pg-move-1700000002000',value=dict(day='2023-11-14',count=2,start=1700000000000,minutes=1,taps=[1700000000002,1700000000001],note='')),422)
call('pregnancy',dict(diary,op='delete',rev=revDiary))
pgrev=call('pregnancy',profile)['rev']
assert call('me')['hasPregnancyDate'] is True
assert call('me',session=other)['hasPregnancyDate'] is False
call('profile',dict(audience='invalid-phase'),422)
assert call('pregnancy',session=other)['items']=={}
assert 'pg-profile' not in call('promil')['items']
call('promil',profile,422)
call('pregnancy',entry,422)
call('pregnancy',dict(profile,op='delete',rev=pgrev),409,session=other)
anc=dict(day='2030-01-01')
appointment=call('agenda',dict(anc,op='add',title='ANC · Kontrol'))['items'][0]
change=dict(audience='Program Hamil')
call('profile',change,409)
call('profile',dict(change,archiveRev=pgrev))
archive=call('pregnancy')['archives'][0]
assert not call('pregnancy')['items'] and not call('agenda',anc)['items']
assert not call('pregnancy',session=other)['archives']
restore=dict(op='restore',prefix=archive['prefix'])
call('pregnancy',restore,409,session=other)
call('promil',dict(op='delete',key=archive['prefix']+'meta',rev=pgrev),422)
newrev=call('pregnancy',profile)['rev']
call('pregnancy',restore,409)
call('pregnancy',dict(profile,op='delete',rev=newrev))
call('pregnancy',restore)
assert call('agenda',anc)['items']==[appointment]
call('agenda',dict(anc,op='remove',task=appointment['id']))
pgrev=call('pregnancy')['items']['pg-profile']['rev']
print('PASS archive, restore, collision guards, isolation and ANC pause')
call('pregnancy',dict(profile,op='delete',rev=pgrev))
call('profile',change)
assert call('me')['hasPregnancyDate'] is False
call('pregnancy',dict(profile,value=dict(date='2025-02-29',basis='hpl')),422)
call('pregnancy',dict(profile,key='pg-weight-2024-01-01',value=dict(kg=-1)),422)
call('pregnancy',dict(profile,key='pg-bag',value=[1,1]),422)
call('pregnancy',dict(profile,key='pg-move-1234567890123',value=dict(day='2024-01-01',count=0)),422)
rev=call('promil',entry)['rev']
assert call('promil',session=other)['items']=={}
call('promil',dict(entry,op='delete',rev=rev),409,session=other)
call('promil',entry,409)
call('promil',dict(entry,key='period-2025-02-29'),422)
call('promil',dict(entry,value={'end':'2024-02-28'}),422)
call('promil',dict(entry,key='checks',value=[20]),422)
assert call('promil')['items'][entry['key']]['rev']==rev
call('promil',dict(entry,op='delete',rev=rev))
day=dict(day='2026-12-17')
task=call('agenda',dict(day,op='add',title='private'))['items'][0]
assert not call('agenda',dict(day,op='upcoming'),session=other)['items']
assert call('agenda',dict(day,op='upcoming'))['items'][0]['title']=='private'
call('agenda',dict(day,op='remove',task=task['id']),session=other)
assert not call('agenda',day,session=other)['items']
assert call('agenda',day)['items']==[task]
assert not call('agenda',dict(day,op='remove',task=task['id']))['items']
call('agenda',dict(day='2026-02-30'),422)
plan={'target':200,'saved':20,'consult':80,'lab':70,'vitamin':10,'other':23,'care':5,'transport':11}
pr=call('promil',dict(entry,key='plan',value=plan))['rev']
edit=dict(op='balance',key='plan',rev=pr,value=dict(target=300,saved=100))
assert call('pregnancy')['planRev']==pr
call('pregnancy',edit,409,session=other)
call('pregnancy',dict(edit,value=dict(target=1,saved=-1)),422)
call('pregnancy',dict(edit,value=dict(target=1,saved=1,consult=100)),422)
nr=call('pregnancy',edit)['rev']
call('pregnancy',edit,409)
assert call('promil')['items']['plan']['value']==dict(plan,target=300,saved=100)
call('promil',dict(op='delete',key='plan',rev=nr))
contacts={k:dict(label='',phone='') for k in ['provider','hospital','partner','family','ride']}
contacts['family']['phone']='tel:123'
call('pregnancy',dict(entry,key='pg-contacts',value=contacts),422)
call('pregnancy',dict(diary,value=dict(diary['value'],hours=25,taken=True)),422)
anc=call('agenda',dict(day='2025-01-01',op='add',title='ANC · Kontrol'))['items'][0]
update=dict(op='edit-anc',title='USG',oldTitle=anc['title'],oldDay='2025-01-01',day='2025-01-02',task=anc['id'])
call('agenda',update,409,session=other)
assert call('agenda',update)['items'][0]['title']=='ANC · USG'
call('agenda',update,409)
call('agenda',dict(op='remove',day='2025-01-02',task=anc['id']))
call('agenda',dict(day,op='add',title='  '),422)
call('logout')
call('save',dict(kind='gizi'),401)
print('PASS closed registration, separate users, two databases, premium gate, logout')
def pay(provider,ref,expected=200,amount=69000):
    payload=dict(reference=ref,email='paid@example.invalid',wa='081234567890',amount=amount,sku='annual',currency='IDR',status='paid')
    raw=json.dumps(payload)
    stamp=str(int(time.time()))
    key=os.environ['TESTKEY'].encode()
    if provider=='lynk':key=hashlib.sha256(key).hexdigest().encode()
    sig=hmac.new(key,f'{provider}.{stamp}.{raw}'.encode(),'sha256').hexdigest()
    r=requests.post(base+'3/api.php?action='+provider,content=raw,trust_env=False,headers={'X-BC-Time':stamp,'X-BC-Signature':sig})
    assert r.status_code==expected,(provider,r.status_code)
    return r.json()
call('scalev',{},403,3)
pay('scalev','bad',422,1)
assert pay('scalev','one')['accepted']
assert pay('scalev','one')['duplicate']
def php(code):
    return subprocess.check_output([os.environ['PHP'],'-r','require "common.php";'+code],cwd=os.environ['SHOP']).decode()
assert php("echo query('SELECT COUNT(*) FROM outbox')->fetchColumn();")=='2'
temp=php("""$s=query('SELECT sealed FROM outbox LIMIT 1')->fetchColumn();$t=json_decode(sodium_crypto_secretbox_open(substr($s,24),substr($s,0,24),queueKey()),true);echo explode("\\n",explode("sementara: ",$t['message'])[1])[0];""")
buyer=dict(login='paid@example.invalid',password=temp)
assert call('login',buyer)['change']
call("book",dict(id=5),403)
call('password',dict(old=temp,password=pw))
assert call('book',dict(id=5))['text'].strip()=='contoh premium'
call('save',dict(kind='baca',data=dict(book=5,percent=45)))
assert call('me')['progress']['5']==45
call('logout')
call('login',buyer,401)
until=call('login',dict(buyer,password=pw))['until']
pay('lynk','one')
assert int(call('me')['until'][:4])==int(until[:4])+1
assert php("echo query('SELECT COUNT(*) FROM payments')->fetchColumn();")=='2'
print('PASS signed adapters, invalid amount/signature, deduplication, encrypted queue, change, reading, renewal')
php("""query("UPDATE members SET paid_until=NOW()-INTERVAL 1 DAY WHERE login='paid@example.invalid'");""")
call("book",dict(id=5),403)
assert call("me")["locked"]
print('PASS expired subscription')
call('promil',{},403)
call('pregnancy',{},403)
