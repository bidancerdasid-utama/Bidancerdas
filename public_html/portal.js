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
    try{await api('logout');location.reload()}catch(e){report(e)}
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
    const topics={'Nifas dan Menyusui':/nifas|menyusui|\basi\b/i,'Pasangan atau Pendamping':/pasangan|keluarga|persalinan/i,'Program Hamil':/hamil|promil|subur/i,'Ibu Hamil':/hamil|persalinan/i,'Ibu dengan Bayi dan Balita':/bayi|balita|anak/i,'Pasangan Muda':/persiapan|pasangan|keluarga/i,'Bidan dan Tenaga Kesehatan':/persalinan|imunisasi/i};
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
function editProfile(){
    const form=el('personalForm');
    form.elements.name.value=user.name;
    form.elements.audience.value=user.audience;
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

function personalize(){
    const options={
        'Program Hamil':['Siapkan pertanyaan dan catat jadwal konsultasi promil.','Bacaan promil','articles'],
        'Ibu Hamil':['Hitung perkiraan lahir atau siapkan jadwal kontrol berikutnya.','Buka tools kehamilan','tools'],
        'Pasangan Muda':['Susun rencana persiapan kehamilan bersama pasangan.','Tambah rencana'],
        'Nifas dan Menyusui':['Atur kunjungan nifas dan temukan bacaan seputar menyusui.','Bacaan untuk ibu','articles'],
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
        switchTab(tab);
        if(tab==='tools'){
            const field=el(user.audience==='Ibu Hamil'?'hpht-input':'baby-dob');
            if(field?.offsetWidth)field.scrollIntoView({block:'center'});
        }
    };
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
                try{await api('agenda',{op,task:Number(item.id),day,completed:input.checked})}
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
