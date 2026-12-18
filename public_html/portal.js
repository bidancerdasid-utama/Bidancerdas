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
    try{await api('logout');try{sessionStorage.removeItem('bc.nifas.timer')}catch{}location.replace('./')}catch(e){report(e)}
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
            location.replace('./');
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
    el('account').textContent=user.name||user.login;
    el('initial').textContent=Array.from(user.name||user.login)[0].toUpperCase();
    el('account-phase').textContent=user.audience||'Pilih fokus Beranda';
    const end=new Date(user.until.replace(' ','T')+'Z'),days=Math.max(0,Math.ceil((end-Date.now())/86400000));
    el('expiry').textContent='Aktif hingga '+end.toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'long'});
    el('remaining').textContent='Sisa '+days+' hari · berakhir pukul '+end.toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',timeStyle:'short'})+' WIB';
    el('access-left').value=Math.min(days,365);
    updateFetusGrowth(24);
    renderArticles();
    renderProducts();
    historyView();
    renderFavorites();
    personalize();
    switchTab('home');
    for(const shelf of document.querySelectorAll('.shelf'))shelf.hidden=!shelf.lastElementChild.childElementCount;
    if(!user.name&&!user.audience)editProfile();
}
function editProfile(phase=user.audience){
    const form=el('personalForm');
    form.elements.name.value=user.name;
    form.elements.audience.value=phase;
    form.onsubmit=async e=>{
        e.preventDefault();
        const data=Object.fromEntries(new FormData(form));
        const submit=async()=>{
            try{await api('profile',data);location.reload()}catch(err){report(err)}
        };
        if(['Program Hamil','Pasangan Muda'].includes(data.audience)&&el('tab-pregnancy')){
            try{data.archiveRev=(await api('pregnancy')).items['pg-profile']?.rev||''}
            catch(err){report(err);return}
            if(data.archiveRev){
                const choice=node('dialog','','phase-decision');
                document.body.append(choice);
                choice.onclose=()=>choice.remove();
                choice.append(node('h2','Masih ada kehamilan aktif'),
                    node('p','Jika kehamilan sudah berakhir, Ibu bisa mengarsipkannya tanpa mengisi alasan. Usia kehamilan dan HPL akan disembunyikan. Pengingat ANC mulai hari ini akan dijeda. Riwayat bisa dipulihkan di Ruang Kehamilan.'));
                const option=(label,fn)=>{
                    const b=node('button',label);
                    b.onclick=()=>{choice.close();if(fn){el('personal').close();fn()}};
                    choice.append(b);
                };
                option('Arsipkan dan lanjutkan',submit);
                if(el('tab-nifas'))option('Saya sudah melahirkan',()=>nifas.open(0,true));
                option('Koreksi tanggal',()=>openPregnancyTab(0,true));
                if(el('tab-promil'))option('Hanya lihat Promil',()=>goPromil());
                option('Batal');
                choice.showModal();return;
            }
        }
        await submit();
    };
    const select=form.elements.audience;
    const options=node('div','','phase-picker');
    form.querySelectorAll('.phase-picker,details').forEach(n=>n.remove());select.parentElement.before(options);
    const main=['Program Hamil','Ibu Hamil','Nifas dan Menyusui','Ibu dengan Bayi','Ibu dengan Balita','Jelajahi Aplikasi'];
    const more=node('details','');
    more.append(node('summary','Pilihan lainnya'));
    options.after(more);
    const extra=node('div','','phase-extra');
    more.append(extra);
    for(const title of [...main,...Array.from(select.options,o=>o.value).filter(t=>t&&!main.includes(t))]){
        const b=homeButton(main.includes(title)?options:extra,title,()=>{select.value=title;select.onchange()});
        b.dataset.phase=title;
    }
    select.onchange=()=>{
        for(const b of form.querySelectorAll('[data-phase]'))b.setAttribute('aria-pressed',String(b.dataset.phase===select.value));
        more.open=!!select.value&&!main.includes(select.value);
    };
    select.onchange();
    el('personal').showModal();
    el('personal').scrollTop=0;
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
    let fileButton;
    if(key?.startsWith('ebooks:')){
        const book=catalog.ebooks.find(b=>String(b.id)===key.split(':')[1]);
        if(book){
            const download=node('button',book.pdf?'Download sekarang':'Segera tersedia','cta');
            download.disabled=!book.pdf;
            download.onclick=()=>location.assign('media.php?id='+Number(book.pdf));
            fileButton=download;
            button.hidden=!book.full||!!book.pdf;
            button.className='read-preview';button.textContent='Pratinjau teks';
        }
    }
    box.append(node('h3',title,'font-bold'),node('p',desc,'text-sm text-slate-600 mt-2'),button);
    if(fileButton)button.before(fileButton);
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
    if(key&&['ebooks-grid','products-grid'].includes(target)){
        const rail=el('home-featured-'+target.split('-')[0]);
        if(rail.childElementCount<5)card(rail.id,title,desc,label,click,image,key);
    }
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
    el('home-featured-products').replaceChildren();el('products-grid').replaceChildren();
    for(const x of catalog.products)card('products-grid',x.name,[x.category,x.price].filter(Boolean).join(' · '),x.link?'Lihat produk':'Tanya produk',()=>{
        if(x.link){location.href=x.link;return}
        location.href=document.querySelector('a[href^="https://wa.me/"]').href+'?text='+encodeURIComponent('Saya mau tanya tentang '+x.name);
    },x.img,'products:'+x.id);
}
function renderEbooks(){
    el('home-featured-ebooks').replaceChildren();el('ebooks-grid').replaceChildren();
    for(const x of catalog.ebooks){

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
        if(selectedEbookFilter!=='all'&&selectedEbookFilter!==x.type)el('ebooks-grid').lastChild.remove();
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
let deferPhase=false;
function phaseSuggestion(hasDate){
    const panel=el('phase-suggestion');
    panel.replaceChildren();panel.hidden=true;
    if(deferPhase||!hasDate||!el('pg-summary')||!['Program Hamil','Pasangan Muda',''].includes(user.audience))return;
    panel.hidden=false;
    const action=node('button','Atur Beranda Ibu Hamil');
    action.onclick=()=>editProfile('Ibu Hamil');
    const archive=node('button','Tinjau dan arsipkan');
    archive.onclick=()=>editProfile(user.audience||'Program Hamil');
    const later=node('button','Nanti');
    later.onclick=()=>{panel.hidden=true;deferPhase=true};
    panel.append(node('strong','Tanggal kehamilan sudah tersimpan'),node('p','Ingin melihat usia kehamilan dan jadwal kontrol di Beranda?'),action,archive,later);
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
        link('Catatan perkembangan',()=>kids.open('skill'));
        link('Imunisasi',()=>kids.open('shot'));
        link('Jurnal MPASI',()=>kids.open('meal'));
        reading('Tumbuh kembang',/tumbuh kembang|perkembangan anak|stimulasi bicara|stunting/i);
        reading('MPASI',/mpasi/i);
        link(toddler?'Tambah aktivitas':'Catat kunjungan',()=>openTask(true));
    }
    link('Lihat agenda',()=>showAgenda());
}
function homeButton(parent,label,action){
    const b=node('button',label);b.type='button';b.onclick=action;parent.append(b);return b;
}
function journey(title,stat,copy,pct){
    el('journey').textContent=title;
    el('journey-stat').textContent=stat;
    el('focus-copy').textContent=copy;
    const meter=el('journey-progress');
    meter.hidden=!Number.isFinite(pct);
    if(!meter.hidden){
        const v=Math.min(100,Math.max(0,Math.floor(pct)));
        meter.firstChild.value=v;meter.firstChild.setAttribute('aria-label',title);
        meter.lastChild.textContent=v+'%';
    }
}
function dailyActions(rows){
    const list=el('today-list');list.replaceChildren();
    for(const [title,action,done] of rows){
        const b=homeButton(list,title,action);
        b.prepend(portalSymbol(done?'checklist':({'Suhu basal':'temperature','Vitamin':'capsule','Tambah agenda':'agenda','Stimulasi hari ini':'favorites','Catat pertumbuhan':'weight-scale'}[title]||'ebooks')));
        b.append(node('small',done?'Tercatat ›':'Buka ›'));
    }
}
function phaseNavigation(){
    const phase=user.audience||'';
    const hour=new Date().getHours();
    el('hello').textContent='Selamat '+(hour<4||hour>=18?'malam':hour<11?'pagi':hour<15?'siang':'sore');
    document.querySelector('.sunrise').dataset.phase=phase;
    journey(phase||'Perjalanan Ibu','',el('focus-copy').textContent);
    dailyActions([['Tambah agenda',()=>openTask(true)]]);

    const grid=el('home-grid');grid.replaceChildren();
    const menu=el('member-menu');menu.replaceChildren();
    const shortcuts=['promil','pregnancy','nifas','children','play','tools','articles','ebooks','features'];
    const labels=['Promil','Kehamilan','Nifas & ASI','Si Kecil','Stimulasi','Alat Ibu','Artikel','E-Book','Semua Fitur'];
    const source=tab=>document.querySelector('#desktop-nav [data-tab="'+tab+'"]');
    const desktop=el('desktop-nav');
    desktop.querySelectorAll('.nav-group').forEach(n=>n.remove());
    for(const item of desktop.querySelectorAll('[data-tab]')){
        if(item.querySelector('.portal-symbol'))continue;
        item.querySelector('i')?.remove();
        item.prepend(portalSymbol(item.dataset.tab));
    }
    for(const [i,tab] of shortcuts.entries()){
        const link=source(tab);
        if(tab!=='features'&&(!link||link.hidden||link.classList.contains('hidden')))continue;
        const b=homeButton(grid,labels[i],()=>link?link.click():switchTab('features'));
        b.dataset.tab=tab;
        b.prepend(node('span','','home-icon icon-'+[0,1,2,'baby','play',3,4,5,8][i]));
    }
    for(const [title,tabs] of [
        ['Perjalanan Ibu',['promil','pregnancy','nifas']],['Si Kecil',['children','play']],['Edukasi',['tools','articles','ebooks']],
        ['Rekomendasi',['products']],['Aktivitas Saya',['agenda','records','favorites']],['Akun',['profile','help']]
    ]){
        const section=node('section','');section.append(node('h3',title));
        for(const tab of tabs){
            const link=source(tab);
            if(!link||link.hidden||link.classList.contains('hidden'))continue;
            if(section.childElementCount===1)link.before(node('h3',title,'nav-group'));
            const b=homeButton(section,link.textContent.trim(),()=>link.click());
            b.dataset.tab=tab;b.prepend(portalSymbol(tab));
        }
        if(section.childElementCount>1)menu.append(section);
    }
}
let nursingTicket=0;
async function refreshNursing(){
    const ticket=++nursingTicket;
    try{
        const {items}=await api('nifas');
        if(ticket!==nursingTicket||user.audience!=='Nifas dan Menyusui')return;
        const today=dateKey(new Date()),day=items['nf-birth']?.value.day;
        const age=(Date.parse(today)-Date.parse(day))/86400000;
        if(age>=0)journey('Perjalanan nifas',age<42?'Hari ke-'+(age+1)+' dari 42':'Setelah 42 hari','Usia bayi '+age+' hari',age<42?(age+1)*100/42:null);
        else journey('Perjalanan nifas','Mulai dari tanggal persalinan','Buka Ringkasan untuk mengisinya.');
        dailyActions([['Catat pemulihan',()=>nifas.open(1),!!items['nf-recovery-'+today]],
            ['Menyusui',()=>nifas.open(2),Object.keys(items).some(k=>k.startsWith('nf-feed-')&&dateKey(new Date(items[k].value.start))===today)],
            ['Jurnal Ibu',()=>nifas.open(5),!!items['nf-journal-'+today]]]);
    }catch{if(ticket===nursingTicket)el('focus-copy').textContent='Buka Ruang Nifas untuk memuat ulang catatan.'}
}
function quickNote(){
    const dialog=el('quick-note'),options=el('quick-options');
    options.replaceChildren();
    function add(label,fn){
        homeButton(options,label,()=>{dialog.close();fn()});
    }
    if(['Program Hamil','Pasangan Muda'].includes(user.audience)&&el('tab-promil')){
        for(const [key,label] of [['period','Catat haid'],['journal','Isi jurnal'],['temp','Suhu basal'],['vitamin','Vitamin']])
            add(label,()=>promil.quick(key));
    }else if(user.audience==='Ibu Hamil'&&el('tab-pregnancy')){
        for(const [i,title] of [[2,'Berat badan'],[3,'Gerakan bayi'],[5,'Jurnal kehamilan'],[1,'Jadwal kontrol']])
            add(title,()=>openPregnancyTab(i));
        if(!el('contraction-toggle-btn').closest('[hidden]'))add('Timer kontraksi',()=>{
            switchTab('tools');el('contraction-toggle-btn').scrollIntoView({block:'center'});
        });
    }else if(user.audience==='Nifas dan Menyusui'&&el('tab-nifas')){
        for(const [i,label] of [[2,'Mulai menyusui'],[3,'Catat ASI perah'],[1,'Catat pemulihan'],[5,'Isi jurnal'],[4,'Jadwal kontrol']])
            add(label,()=>nifas.open(i,true));
    }
    if(user.audience.startsWith('Ibu dengan')||!el('tab-children').classList.contains('hidden')){
        options.append(node('h3','Catatan anak'));
        for(const [k,t] of [['growth','Pertumbuhan'],['meal','MPASI'],['sleep','Tidur'],['journal','Jurnal anak']])add(t,()=>kids.open(k,'',true));
    }
    if(!options.childElementCount){
        add('Pilih fokus Beranda',()=>editProfile());
        add('Lihat semua fitur',()=>switchTab('features'));
    }
    add('Tambah kegiatan',()=>openTask(true));
    dialog.showModal();dialog.scrollTop=0;
}
let agendaTicket=0;
async function upcomingHome(){
    const target=el('upcoming'),ticket=++agendaTicket;
    try{
        const {items}=await api('agenda',{op:'upcoming',day:dateKey(new Date())});
        if(ticket!==agendaTicket)return;
        target.replaceChildren();
        for(const item of items){
            const date=new Date(item.day_date+'T12:00:00');
            homeButton(target,item.title,()=>showAgenda(date)).prepend(node('b',date.toLocaleDateString('id-ID',{day:'numeric',month:'short'})));
        }
        if(!items.length){
            target.append(node('p','Belum ada agenda mendatang.'));
            homeButton(target,'+ Tambah agenda',()=>openTask(true));
        }
    }catch{if(ticket===agendaTicket)target.textContent='Agenda belum bisa dimuat.'}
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
    document.querySelector('.home-avatar').textContent=el('sidebar-avatar').textContent;
    el('phase').textContent=user.audience?user.audience+' · Ubah':'Pilih fokus Beranda';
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
    if(user.audience.startsWith('Ibu dengan')){
        journey('Ruang Si Kecil','Temani tumbuhnya','Tambah profil atau langsung pilih permainan.');
        el('focus-link').textContent='Buka Ruang Si Kecil';
        el('focus-link').onclick=()=>kids.open();
        dailyActions([['Stimulasi hari ini',()=>kids.open('play')],['Catat pertumbuhan',()=>kids.open('growth')]]);

    }
    if(user.audience==='Nifas dan Menyusui'&&el('tab-nifas')){
        el('focus-copy').textContent='Catat pemulihan, sesi menyusui dan jadwal kontrol Ibu.';
        el('focus-link').textContent='Buka Ruang Nifas';
        el('focus-link').onclick=()=>nifas.open();
    }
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
    switchTab('agenda');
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

function markDestination(tab){
    const main=['home','profile','agenda'].includes(tab)?tab:'features';
    for(const b of document.querySelectorAll('.day-nav [data-tab],#desktop-nav [data-tab]')){
        if(b.dataset.tab===(b.closest('.day-nav')?main:tab))b.setAttribute('aria-current','page');
        else b.removeAttribute('aria-current');
    }
}
// Mobile navigation uses the same destinations and permissions as the sidebar.
if(el('member-menu')){
    for(const b of document.querySelectorAll('.day-nav [data-tab]'))b.prepend(portalSymbol(b.dataset.tab==='features'?'menu':b.dataset.tab));
    document.addEventListener('portal-tab',e=>{
        const tab=e.detail;
        markDestination(tab);
        if(tab==='home'&&user?.history){
            upcomingHome();
            if(user.audience==='Nifas dan Menyusui'&&el('tab-nifas'))refreshNursing();
        }
    });
}

// Keep core navigation readable when the external icon font is unavailable.
function portalSymbol(name){
    const paths={
        temperature:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0M12 9v9m5-12h3m-3 4h2',
        capsule:'M4 13 13 4a5 5 0 0 1 7 7l-9 9a5 5 0 0 1-7-7ZM8.5 8.5l7 7',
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
    const alias={children:'nifas',play:'favorites','calendar-days':'agenda',heart:'favorites','book-open':'ebooks'};
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','portal-symbol');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[alias[name]||name]);svg.append(path);
    return svg;
}
