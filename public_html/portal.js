'use strict';
const el=id=>document.getElementById(id);
const catalog=JSON.parse(el('catalog').textContent);
const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s+'T00:00:00')<=new Date();
const showToast=msg=>alert(msg);
let selectedArticleCategory='Semua',selectedEbookFilter='all',user,mode,started,interval;
async function api(action,data={}){
    const response=await fetch('api.php?action='+action,{method:'POST',headers:{'Content-Type':'application/json','X-Portal':'1'},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok){
        if(response.status===401 && !['login','me'].includes(action)) location.reload();
        throw Error(result.error||'Masuk kembali');
    }
    return result;
}
function report(err){showToast(err.message||'Gagal memuat data')}
function openAuthModal(action){
    mode=action;
    el('mode').textContent='Masuk';
    el('hint').textContent='Gunakan email pembelian atau nama pengguna lama.';
    el('entry').reset();
    el('auth').showModal();
}
async function logoutUser(){
    try{await api('logout');try{sessionStorage.removeItem('bc.nifas.timer')}catch{}location.reload()}catch(e){report(e)}
}
function changeDialog(){
    el('cancel').textContent=user.change?'Keluar':'Batal';
    el('cancel').onclick=()=>user.change?logoutUser():el('change').close();
    el('change').oncancel=e=>{if(user.change)e.preventDefault()};
    el('change').showModal();
}
for(const id of ['entry','replace']) el(id).onsubmit=async event=>{
    event.preventDefault();
    const form=event.target;
    try{
        if(id==='entry'){
            user=await api(mode,Object.fromEntries(new FormData(form)));
            el('auth').close();
            location.reload();
        }else{
            await api('password',Object.fromEntries(new FormData(form)));
            location.reload();
        }
        form.reset();
    }catch(e){report(e)}
};
function dashboard(){
    if(user.guest)return;
    if(user.change)return changeDialog();
    if(user.locked){
        el('locked').hidden=false;
        el('locked').scrollIntoView();
        return;
    }
    if(!el('dashboard-view'))return location.reload();
    const topics={'Ibu dengan Bayi':/bayi|imunisasi|menyusui|mpasi/i,'Ibu dengan Balita':/balita|tumbuh kembang|anak|mpasi/i,'Nifas dan Menyusui':/nifas|menyusui|\basi\b/i,'Pasangan atau Pendamping':/pasangan|keluarga|persalinan/i,'Program Hamil':/hamil|promil|subur/i,'Ibu Hamil':/hamil|persalinan/i,'Ibu dengan Bayi dan Balita':/bayi|balita|anak/i,'Pasangan Muda':/persiapan|pasangan|keluarga/i,'Bidan dan Tenaga Kesehatan':/persalinan|imunisasi/i};
    const score=x=>!user.audience?0:x.audience===user.audience?2:!x.audience&&topics[user.audience]?.test(x.category+' '+(x.title||x.name))?1:0;
    for(const rows of Object.values(catalog))rows.sort((a,b)=>score(b)-score(a));
    el('landing-view').classList.add('hidden');
    el('dashboard-view').classList.remove('hidden');
    for(const id of ['sidebar-user-name','welcome-user-name'])el(id).textContent=user.name||user.login.split('@')[0];
    el('sidebar-user-wa').textContent='Aktif';
    el('account').textContent=user.login+' · Aktif hingga '+user.until+' UTC';
    updateFetusGrowth(24);
    renderArticles();
    renderProducts();
    historyView();
    switchTab('home');
    renderFavorites();
    personalize();
    if(!user.name&&!user.audience)editProfile();
}
function editProfile(phase=user.audience){
    const form=el('personalForm');
    form.elements.name.value=user.name;
    form.elements.audience.value=phase;
    form.onsubmit=async e=>{
        e.preventDefault();
        try{await api('profile',Object.fromEntries(new FormData(form)));location.reload()}catch(e){report(e)}
    };
    el('personal').showModal();
}
const links=new Map();
function renderFavorites(){
    const list=el('saved-items');
    list.replaceChildren();
    for(const key of user.favorites){
        if(!links.has(key))continue;
        card('saved-items',...links.get(key));
    }
    if(!list.childElementCount)list.textContent='Tandai artikel, buku atau produk untuk menyimpannya di sini.';
    document.querySelectorAll('[data-fav]').forEach(btn=>btn.textContent=user.favorites.includes(btn.dataset.fav)?'Hapus favorit':'Favorit');
}
function node(tag,text,cls=''){
    const n=document.createElement(tag);
    n.className=cls;n.textContent=text;
    return n;
}
function card(target,title,desc,label,click,image,key){
    if(key)links.set(key,[title,desc,label,click,image,key]);
    const box=node('article','','panel');
    if(image){
        const img=node('img',''); img.loading='lazy';img.alt='';img.src=image;
        box.append(img);
    }
    const button=node('button',label,'cta');
    button.onclick=click;
    box.append(node('h3',title,'font-bold'),node('p',desc,'text-sm text-slate-600 mt-2'),button);
    if(key){
        const fav=node('button',user.favorites.includes(key)?'Hapus favorit':'Favorit','text-sm text-tosca-600');
        fav.dataset.fav=key;
        fav.onclick=async()=>{
            const items=user.favorites.includes(key)?user.favorites.filter(i=>i!==key):[...user.favorites,key];
            try{await api('favorites',{items});user.favorites=items;renderFavorites()}catch(e){report(e)}
        };
        box.append(fav);
    }
    el(target).append(box);
}
function read(title,text){
    el('title').textContent=title;
    el('bodyText').textContent=text;
    el('bookmark').hidden=true;
    el('reader').showModal();
    el('bodyText').scrollTop=0;
}
function filterArticles(){renderArticles()}
function renderArticles(){
    const search=el('article-search').value.toLowerCase();
    el('articles-grid').replaceChildren();
    el('home-featured-articles').replaceChildren();
    catalog.articles.forEach((x,i)=>{
        const args=[x.title,x.excerpt,'Baca artikel',()=>read(x.title,x.content),x.img,'articles:'+x.id];
        if(i<3)card('home-featured-articles',...args);
        if((selectedArticleCategory==='Semua'||selectedArticleCategory===x.category)&&(x.title+x.excerpt).toLowerCase().includes(search))card('articles-grid',...args);
    });
    if(!el('articles-grid').childElementCount)el('articles-grid').textContent='Artikel belum ditemukan.';
}
function renderProducts(){
    el('products-grid').replaceChildren();
    for(const x of catalog.products)card('products-grid',x.name,[x.category,x.price].filter(Boolean).join(' · '),x.link?'Lihat produk':'Tanya produk',()=>{
        if(x.link){location.href=x.link;return}
        location.href=document.querySelector('a[href^="https://wa.me/"]').href+'?text='+encodeURIComponent('Saya mau tanya tentang '+x.name);
    },x.img,'products:'+x.id);
}
function renderEbooks(){
    el('ebooks-grid').replaceChildren();
    for(const x of catalog.ebooks){
        if(selectedEbookFilter!=='all'&&selectedEbookFilter!==x.type)continue;
        const locked=x.type==='paid'&&!user.premium;
        const unavailable=x.type==='paid'&&!x.full;
        const pct=user.progress[x.id]||0;
        card('ebooks-grid',x.title,(x.pdf?'PDF':x.type==='paid'?'Premium':'Ringkasan')+' · '+pct+'% · '+x.desc,
            unavailable?'Naskah belum tersedia':locked?'Lihat harga':x.full?'Baca':'Baca ringkasan',async()=>{
                if(unavailable)return showToast('Judul ini belum bisa dibaca.');
                if(locked)return switchTab('profile');
                try{
                    const book=await api('book',{id:x.id});
                    read(x.title,book.text);
                    if(x.pdf){
                        const link=node('a','Unduh PDF','cta');
                        link.href='media.php?id='+x.pdf;
                        el('bodyText').prepend(link);
                    }
                    el('bookmark').hidden=false;
                    el('pct').value=pct;
                    el('mark').onclick=async()=>{
                        if(el('pct').value===''||!el('pct').checkValidity())return showToast('Isi angka 0 sampai 100');
                        if(await save('baca',{book:x.id,percent:Number(el('pct').value)}))el('reader').close();
                    };
                }catch(e){report(e)}
            },x.coverImg,'ebooks:'+x.id);
    }
}
async function save(kind,data){
    try{await api('save',{kind,data});user=await api('me');historyView();return true}
    catch(e){report(e);return false}
}
function historyView(){
    renderEbooks();
    const records=[];
    for(const [kind,rows] of Object.entries(user.history))for(const {time,data} of rows){
        const info=kind==='baca'?catalog.ebooks.find(x=>x.id===data.book)?.title+' '+data.percent+'%':
            kind==='kontraksi'?formatSecondsMMSS(data.seconds):data.summary;
        records.push({kind,time,text:new Date(time.replace(' ','T')+'Z').toLocaleString('id-ID')+' · '+kind+' · '+info});
    }
    records.sort((a,b)=>b.time.localeCompare(a.time));
    el('records').replaceChildren(...records.map(x=>node('p',x.text)));
    if(!records.length)el('records').textContent='Catatan dari tools dan bacaan akan muncul di sini.';
    const last=user.history.baca[0]?.data;
    const book=catalog.ebooks.find(x=>x.id===last?.book);
    el('reading').textContent=book?book.title+' · '+last.percent+'%':'Pilih buku dan simpan progres bacamu.';
    el('latest').textContent=records.find(x=>x.kind!=='baca')?.text||'Hasil perhitungan akan tampil di sini.';
    const logs=user.history.kontraksi.map(x=>x.data).sort((a,b)=>b.start-a.start);
    el('contraction-count-badge').textContent=logs.length+' catatan';
    el('contraction-history-list').replaceChildren(...logs.map(x=>node('p',new Date(x.start).toLocaleString('id-ID')+' · '+formatSecondsMMSS(x.seconds))));
    el('avg-contraction-duration').textContent=logs.length?formatSecondsMMSS(Math.round(logs.reduce((s,x)=>s+x.seconds,0)/logs.length)):'-';
    el('avg-contraction-interval').textContent=logs.length>1?formatSecondsMMSS(Math.round((logs[0].start-logs.at(-1).start)/1000/(logs.length-1))):'-';
}
async function toggleContractionTimer(){
    const btn=el('contraction-toggle-btn');
    const elapsed=()=>Math.floor((Date.now()-started)/1000);
    if(!started){
        started=Date.now();
        el('contraction-status-badge').textContent='Sedang mencatat';
        btn.textContent='Selesai';
        interval=setInterval(()=>el('contraction-timer-display').textContent=formatSecondsMMSS(elapsed()),250);
    }else{
        clearInterval(interval);
        const log={start:started,seconds:Math.max(1,elapsed())};
        started=null;
        btn.disabled=true;
        const ok=await save('kontraksi',log);
        el('contraction-status-badge').textContent=ok?'Tersimpan':'Tidak tersimpan';
        btn.textContent='Mulai kontraksi';
        btn.disabled=false;
        el('contraction-timer-display').textContent='00:00';
    }
}
async function resetContractionHistory(){
    if(started||!confirm('Hapus semua catatan kontraksi akun ini?'))return;
    try{await api('reset');user=await api('me');historyView()}catch(e){report(e)}
}
api('me').then(result=>{user=result;dashboard();if(user.history)document.dispatchEvent(new Event('member-ready'))}).catch(e=>{
    if(el('dashboard-view'))location.reload();else report(e)
});
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});

function openGrowth(){
    switchTab('tools');switchGrowthMode('baby');
    el('growth-tab-baby').scrollIntoView({block:'center'});
}
function phaseSuggestion(hasDate){
    const panel=el('phase-suggestion');
    panel.replaceChildren();panel.hidden=true;
    if(!hasDate||!el('pg-summary')||!['Program Hamil','Pasangan Muda',''].includes(user.audience))return;
    panel.hidden=false;
    const action=node('button','Atur Beranda Ibu Hamil');
    action.onclick=()=>editProfile('Ibu Hamil');
    const later=node('button','Nanti');
    later.onclick=()=>panel.hidden=true;
    panel.append(node('strong','Tanggal kehamilan sudah tersimpan'),node('p','Ingin melihat usia kehamilan dan jadwal kontrol di Beranda?'),action,later);
}
function phaseCards(){
    phaseSuggestion(user.hasPregnancyDate);
    const panel=el('phase-cards'),phase=user.audience;
    panel.replaceChildren();panel.hidden=true;
    const baby=phase==='Ibu dengan Bayi',toddler=phase==='Ibu dengan Balita';
    const postpartum=phase==='Nifas dan Menyusui';
    if(!baby&&!toddler&&!postpartum&&phase!=='Ibu dengan Bayi dan Balita')return;
    panel.hidden=false;
    panel.append(node('h2',postpartum?'Pemulihan dan menyusui':toddler?'Aktivitas balita':'Perkembangan si kecil'));
    const links=node('div','','phase-links');panel.append(links);
    function link(label,action){
        const b=node('button',label);b.onclick=action;links.append(b);
    }
    function reading(label,pattern){
        const article=catalog.articles.find(x=>pattern.test(x.title));
        if(article)link(label,()=>read(article.title,article.content));
    }
    if(postpartum){
        reading('Pemulihan ibu',/nifas|baby blues|pemulihan/i);
        reading('Menyusui',/payudara|pelekatan|produksi asi|teknik menyusui/i);
        link('Jadwalkan kontrol nifas',()=>{if(el('tab-nifas'))return nifas.open(4);openTask(true);el('task-form').elements.title.value='Kontrol nifas'});
    }else{
        if(!toddler)link('Perkembangan bayi',openGrowth);
        if(!el('baby-dob').closest('[hidden]'))link('Jadwal imunisasi',()=>{
            switchTab('tools');el('baby-dob').scrollIntoView({block:'center'});
        });
        reading('Tumbuh kembang',/tumbuh kembang|perkembangan anak|stimulasi bicara|stunting/i);
        reading('MPASI',/mpasi/i);
        link(toddler?'Tambah aktivitas':'Catat kunjungan',()=>openTask(true));
        const label=node('label','Tanggal lahir anak'),date=node('input',''),result=node('p','');
        date.type='date';date.max=dateKey(new Date());date.min='2000-01-01';
        result.setAttribute('role','status');
        date.onchange=()=>{
            result.textContent='';
            if(!date.value||!date.reportValidity())return;
            const start=new Date(date.value+'T12:00:00'),now=new Date();
            let months=(now.getFullYear()-start.getFullYear())*12+now.getMonth()-start.getMonth();
            const end=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
            if(now.getDate()<Math.min(start.getDate(),end))months--;
            result.textContent='Usia si kecil hari ini · '+(months?((months>=12?Math.floor(months/12)+' tahun ':'')+months%12+' bulan'):'Belum satu bulan');
        };
        label.append(date);panel.append(label,result,node('small','Tanggal ini hanya untuk menghitung usia, tidak disimpan.'));
    }
    link('Lihat agenda',()=>showAgenda());
}
function phaseNavigation(){
    const bar=document.querySelector('.day-nav');
    if(!bar)return;
    const phase=user.audience||"";
    const choices={
        'Program Hamil':[['promil','Promil',()=>goPromil()],['journal','Jurnal',()=>goPromil(1),'ebooks']],
        'Ibu Hamil':[['pregnancy','Kehamilan',openPregnancy],['moves','Gerakan',()=>openPregnancyTab(3),'pregnancy']],
        'Nifas dan Menyusui':[['nifas','Nifas',()=>nifas.open()],['feed','Menyusui',()=>nifas.open(2),'favorites']]
    };
    document.querySelector('.sunrise').dataset.phase=phase;
    const child=phase.startsWith('Ibu dengan ');
    let links=choices[phase];
    if(child){
        const toddler=phase==='Ibu dengan Balita';
        links=[['child',toddler?'Balita':phase==='Ibu dengan Bayi'?'Bayi':'Anak',()=>{
            switchTab('home');phaseShortcut('home','child');el('phase-cards').scrollIntoView({block:'center'});
        },'nifas'],toddler?['activity','Aktivitas',()=>openTask(true),'records']:['growth','Tumbuh',()=>{openGrowth();phaseShortcut('tools','growth')},'pregnancy']];
    }
    if(!links||(!child&&!el('tab-'+links[0][0])))return;
    bar.querySelectorAll('button:not([data-tab=home],[data-tab=agenda],#all-menu)').forEach(b=>b.remove());
    for(const [key,label,action,symbol] of links){
        const b=node('button',label,'mobile-nav-item');
        b.dataset.tab=key;b.prepend(portalSymbol(symbol||key));b.onclick=action;
        bar.querySelector('[data-tab=agenda]').before(b);
    }
    document.dispatchEvent(new CustomEvent('portal-tab',{detail:document.querySelector('.dashboard-tab:not(.hidden)')?.id.slice(4)||'home'}));
}
function phaseShortcut(room,key){
    if(!el('tab-'+room)?.classList.contains('hidden')){
        document.dispatchEvent(new CustomEvent('phase-shortcut',{detail:{room,key}}));
    }
}

function personalize(){
    const options={
        'Program Hamil':['Siapkan pertanyaan dan catat jadwal konsultasi promil.','Bacaan promil','articles'],
        'Ibu Hamil':['Hitung perkiraan lahir atau siapkan jadwal kontrol berikutnya.','Buka tools kehamilan','tools'],
        'Pasangan Muda':['Susun rencana persiapan kehamilan bersama pasangan.','Tambah rencana'],
        'Nifas dan Menyusui':['Atur kunjungan nifas dan temukan bacaan seputar menyusui.','Bacaan untuk ibu','articles'],
        'Ibu dengan Bayi':['Lihat perkembangan si kecil dan siapkan jadwal imunisasi.','Perkembangan bayi','baby'],
        'Ibu dengan Balita':['Temukan bacaan tentang pertumbuhan dan aktivitas si kecil.','Bacaan untuk balita','articles'],
        'Ibu dengan Bayi dan Balita':['Lihat jadwal imunisasi dan catat kunjungan si kecil.','Buka tools anak','tools'],
        'Pasangan atau Pendamping':['Catat hal yang bisa kamu bantu saat kunjungan berikutnya.','Tambah kegiatan'],
        'Bidan dan Tenaga Kesehatan':['Pilih bahan edukasi untuk sesi pendampingan berikutnya.','Buka perpustakaan','ebooks']
    };
    const [copy,label,tab]=options[user.audience]||['Susun agenda dan pilih bacaan untuk hari ini.','Tambah kegiatan'];
    el('sidebar-avatar').textContent=Array.from(el('welcome-user-name').textContent.trim())[0]?.toUpperCase()||'B';
    el('phase').textContent=(user.audience||'Pilih fase')+' · Ubah';
    el('focus-copy').textContent=copy;
    el('focus-link').textContent=label;
    el('focus-link').onclick=()=>{
        if(!tab)return openTask(true);
        if(tab==='baby')return openGrowth();
        switchTab(tab);
        if(tab==='tools'){
            const field=el(user.audience==='Ibu Hamil'?'hpht-input':'baby-dob');
            if(field?.offsetWidth)field.scrollIntoView({block:'center'});
        }
    };
    phaseCards();phaseNavigation();
    if(user.audience==='Nifas dan Menyusui'&&el('tab-nifas')){
        el('focus-copy').textContent='Catat pemulihan, sesi menyusui dan jadwal kontrol Ibu.';
        el('focus-link').textContent='Buka Ruang Nifas';
        el('focus-link').onclick=()=>nifas.open();
    }
    loadDay(new Date());
    el('agenda-date').onchange=e=>loadDay(e.target.value?new Date(e.target.value+'T12:00:00'):new Date());
    el('task-form').onsubmit=async e=>{
        e.preventDefault();
        const form=e.target;
        const data=Object.fromEntries(new FormData(form));
        const submit=form.querySelector('.cta');
        submit.disabled=true;
        try{
            await api('agenda',{op:'add',...data});
            if(data.title.trim().startsWith('ANC · '))document.dispatchEvent(new Event('anc-changed'));
            el('task-dialog').close();
            showAgenda(new Date(data.day+'T12:00:00'));
        }catch(err){report(err)}finally{submit.disabled=false}
    };
}
function dateKey(date){
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function showAgenda(date=new Date()){
    switchTab('home');
    document.dispatchEvent(new CustomEvent('portal-tab',{detail:'agenda'}));
    loadDay(date);
    el('planner').focus({preventScroll:true});
    el('planner').scrollIntoView({behavior:'instant'});
}
function openTask(today=false){
    const form=el('task-form');
    form.reset();
    form.elements.day.value=today?dateKey(new Date()):el('agenda-date').value;
    el('task-dialog').showModal();
    form.elements.title.focus();
}
let dayRequest=0;
async function loadDay(date){
    const day=dateKey(date);
    if(!/^20\d\d-/.test(day))return loadDay(new Date());
    const ticket=++dayRequest;
    el('agenda-date').value=day;
    el('pretty-day').textContent=date.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
    el('week').replaceChildren();
    for(let i=0;i<7;i++){
        const d=new Date(date);
        d.setDate(date.getDate()-(date.getDay()+6)%7+i);
        const button=node('button',d.toLocaleDateString('id-ID',{weekday:'short'}));
        button.append(node('strong',d.getDate()));
        button.setAttribute('aria-pressed',dateKey(d)===day);
        button.onclick=()=>loadDay(d);
        el('week').append(button);
    }
    el('tasks').replaceChildren();
    el('day-status').textContent='Memuat agenda…';
    drawProgress([]);
    try{
        const {items}=await api('agenda',{day});
        if(ticket!==dayRequest)return;
        drawProgress(items);
        el('day-status').textContent=items.length?'':'Belum ada kegiatan. Pilih Tambah untuk mulai.';
        for(const item of items){
            const row=node('div','','day-row task-row');
            const label=node('label','');
            const input=node('input','');
            input.type='checkbox';
            input.checked=!!Number(item.completed);
            label.append(input,node('span',item.title));
            const remove=node('button','Hapus');
            remove.setAttribute('aria-label','Hapus '+item.title);
            async function update(op){
                input.disabled=remove.disabled=true;
                try{
                    await api('agenda',{op,task:Number(item.id),day,completed:input.checked});
                    if(item.title.startsWith('ANC · '))document.dispatchEvent(new Event('anc-changed'));
                }
                catch(err){report(err)}
                if(el('agenda-date').value===day)loadDay(date);
            }
            input.onchange=()=>update('set');
            remove.onclick=()=>{if(confirm('Hapus kegiatan ini?'))update('remove')};
            row.append(label,remove);
            el('tasks').append(row);
        }
    }catch(err){if(ticket===dayRequest)el('day-status').textContent=err.message}
}
function drawProgress(items){
    const count=items.filter(x=>Number(x.completed)).length;
    const percent=items.length?Math.round(count/items.length*100):0;
    el('ring').textContent=percent+'%';
    el('ring').style.setProperty('--fill',percent+'%');
    el('day-count').textContent=items.length?count+' dari '+items.length+' selesai':'Belum ada kegiatan';
}

// Mobile navigation uses the same destinations and permissions as the sidebar.
if(el('member-menu')){
    const drawer=el('member-menu'),links=drawer.querySelector('nav');
    for(const b of document.querySelectorAll('.day-nav button'))b.querySelector('i').replaceWith(portalSymbol(b.dataset.tab||'menu'));
    const groups=[
        ['Utama',['home']],['Perjalanan Ibu',['promil','pregnancy','nifas']],
        ['Edukasi',['tools','articles','ebooks']],['Rekomendasi',['products']],
        ['Aktivitas Saya',['agenda','records','favorites']],['Akun',['profile','help']]
    ];
    let active='home';
    function mark(tab,key){
        active=tab;
        const quick=document.querySelector('.day-nav [data-tab="'+key+'"]')||document.querySelector('.day-nav [data-tab="'+tab+'"]');
        for(const b of document.querySelectorAll('.day-nav button,#member-menu [data-tab]')){
            if(b===quick||(drawer.contains(b)&&b.dataset.tab===tab)||(!quick&&b.id==='all-menu'))b.setAttribute('aria-current','page');
            else b.removeAttribute('aria-current');
        }
    }
    document.addEventListener('phase-shortcut',e=>mark(e.detail.room,e.detail.key));
    function openMenu(){
        drawer.querySelector('.menu-account small').textContent=[el('sidebar-user-wa').textContent.trim(),user.audience].filter(Boolean).join(' · ');
        for(const [tag,id] of [['b','sidebar-avatar'],['strong','sidebar-user-name']])
            drawer.querySelector('.menu-account '+tag).textContent=el(id).textContent.trim();
        links.replaceChildren();
        for(const [title,tabs] of groups){
            const section=document.createElement('section'),heading=document.createElement('h3');
            heading.textContent=title;section.append(heading);
            for(const tab of tabs){
                const source=document.querySelector('#desktop-nav '+(tab==='agenda'?'[onclick="showAgenda()"]':'[data-tab="'+tab+'"]'));
                if(!source||source.hidden||source.classList.contains('hidden'))continue;
                const b=document.createElement('button');
                b.dataset.tab=tab;b.append(portalSymbol(tab),source.textContent.trim());
                b.onclick=()=>{drawer.close();source.click()};
                section.append(b);
            }
            if(section.childElementCount>1)links.append(section);
        }
        mark(active,document.querySelector('.day-nav [aria-current]')?.dataset.tab);drawer.showModal();drawer.scrollTop=0;
    }
    el('open-menu').onclick=el('all-menu').onclick=openMenu;
    drawer.querySelector('.menu-top button').onclick=()=>drawer.close();
    drawer.onclick=e=>{if(e.target===drawer&&e.clientX>drawer.getBoundingClientRect().right)drawer.close()};
    matchMedia('(min-width:1024px)').addEventListener('change',e=>{if(e.matches)drawer.close()});
    document.addEventListener('portal-tab',e=>mark(e.detail));
    mark(document.querySelector('.dashboard-tab:not(.hidden)')?.id.slice(4)||'home');
}

// Keep core navigation readable when the external icon font is unavailable.
function portalSymbol(name){
    const paths={
        nifas:'M3 12q1 9 10 9 8-1 8-10M4 9a4 4 0 1 0 8 0 4 4 0 1 0-8 0M14 14a3 3 0 1 0 6 0 3 3 0 1 0-6 0M4 15q5-4 9 2',
        wallet:'M21 7H5a2 2 0 0 1 0-4h13v4M3 5v14h18V7M21 11h-6v4h6',
        checklist:'M3 6l2 2 4-5M12 6h9M3 16l2 2 4-5M12 16h9',
        home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
        promil:'M12 21v-9Q3 12 3 4q9 0 9 8Zm0 5q0-9 9-9 0 9-9 9Z',
        pregnancy:'M3 11C0 4 8 1 12 6c4-5 12-2 9 5M5 15l7 6 7-6M2 12h6l2-3 3 6 2-3h7',
        agenda:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
        phone:'M5 3h4l1 5-2 2q2 4 6 6l2-2 5 1v4q0 3-4 2A20 20 0 0 1 3 7q-1-4 2-4Z',
        menu:'M3 5h18M3 12h18M3 19h18',
        tools:'M5 3h14v18H5ZM8 7h8M9 12h.1m5.9 0h.1M9 16h.1m5.9 0h.1',
        articles:'M4 3h16v18H4ZM8 7h8M8 11h8M8 15h4',
        ebooks:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
        products:'M4 8h16l1 13H3ZM9 10V6a3 3 0 0 1 6 0v4',
        records:'M3 5v5h5M3 10a9 9 0 1 1 1 7m8-10v5l3 2',
        favorites:'M12 21 4 13C-2 6 7 0 12 6c5-6 14 0 8 7Z',
        profile:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21a8 7 0 0 1 16 0Z',
        help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0ZM9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.1',
        'weight-scale':'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7 9q5-5 10 0M12 12l2-4',
        'shoe-prints':'M5 5c-2 2-2 6 0 8h4V7Q8 2 5 5Zm0 11h4v3H5Zm10-5h4q4-8-1-9-4 0-3 9Zm0 3h4v3h-4Z',
        'suitcase-medical':'M3 7h18v14H3ZM9 7V3h6v4m-3 4v6m-3-3h6'
    };
    const alias={'calendar-days':'agenda',heart:'favorites','book-open':'ebooks'};
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','portal-symbol');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[alias[name]||name]);svg.append(path);
    return svg;
}
