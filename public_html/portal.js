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
        if(response.status===401 && action!=='login') location.reload();
        throw Error(result.error||'Masuk kembali');
    }
    return result;
}
function report(err){showToast(err.message||'Gagal memuat data')}
function openAuthModal(action){
    mode=action;
    const reg=mode==='register';
    el('mode').textContent=reg?'Daftar gratis':'Masuk';
    el('hint').textContent=reg?'Pilih nama pengguna tanpa @ dan sandi minimal 12 karakter. Pembelian memakai akun email terpisah.':'Pembeli memakai email dari checkout. Akun gratis memakai nama pengguna.';
    el('entry').reset();
    el('entry').elements.password.autocomplete=reg?'new-password':'current-password';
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
            dashboard();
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
    el('landing-view').classList.add('hidden');
    el('dashboard-view').classList.remove('hidden');
    for(const id of ['sidebar-user-name','welcome-user-name'])el(id).textContent=user.login.split('@')[0];
    el('sidebar-user-wa').textContent=user.premium?'Premium':'Gratis';
    el('account').textContent=user.login+(user.premium?' · Premium hingga '+user.until+' UTC':' · Gratis');
    updateFetusGrowth(24);
    renderArticles();
    renderProducts();
    historyView();
    switchTab('home');
}
function node(tag,text,cls=''){
    const n=document.createElement(tag);
    n.className=cls;n.textContent=text;
    return n;
}
function card(target,title,desc,label,click,image){
    const box=node('article','','panel');
    if(image){
        const img=node('img',''); img.loading='lazy';img.alt='';img.src=image;
        box.append(img);
    }
    const button=node('button',label,'cta');
    button.onclick=click;
    box.append(node('h3',title,'font-bold'),node('p',desc,'text-sm text-slate-600 mt-2'),button);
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
        const args=[x.title,x.excerpt,'Baca artikel',()=>read(x.title,x.content)];
        if(i<3)card('home-featured-articles',...args);
        if((selectedArticleCategory==='Semua'||selectedArticleCategory===x.category)&&(x.title+x.excerpt).toLowerCase().includes(search))card('articles-grid',...args);
    });
    if(!el('articles-grid').childElementCount)el('articles-grid').textContent='Artikel belum ditemukan.';
}
function renderProducts(){
    el('products-grid').replaceChildren();
    for(const x of catalog.products)card('products-grid',x.name,x.category,'Tanya produk',()=>{
        location.href=document.querySelector('a[href^="https://wa.me/"]').href+'?text='+encodeURIComponent('Saya mau tanya tentang '+x.name);
    },x.img);
}
function renderEbooks(){
    el('ebooks-grid').replaceChildren();
    for(const x of catalog.ebooks){
        if(selectedEbookFilter!=='all'&&selectedEbookFilter!==x.type)continue;
        const locked=x.type==='paid'&&!user.premium;
        const unavailable=x.type==='paid'&&!x.full;
        const pct=user.progress[x.id]||0;
        card('ebooks-grid',x.title,(x.type==='paid'?'Premium':'Gratis')+' · '+pct+'% · '+x.desc,
            unavailable?'Naskah belum tersedia':locked?'Lihat harga':x.full?'Baca':'Baca ringkasan',async()=>{
                if(unavailable)return showToast('Judul ini belum bisa dibaca.');
                if(locked)return switchTab('profile');
                try{
                    const book=await api('book',{id:x.id});
                    read(x.title,book.text);
                    el('bookmark').hidden=false;
                    el('pct').value=pct;
                    el('mark').onclick=async()=>{
                        if(el('pct').value===''||!el('pct').checkValidity())return showToast('Isi angka 0 sampai 100');
                        if(await save('baca',{book:x.id,percent:Number(el('pct').value)}))el('reader').close();
                    };
                }catch(e){report(e)}
            },x.coverImg);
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
        records.push({time,text:new Date(time.replace(' ','T')+'Z').toLocaleString('id-ID')+' · '+kind+' · '+info});
    }
    records.sort((a,b)=>b.time.localeCompare(a.time));
    el('records').replaceChildren(...records.map(x=>node('p',x.text)));
    el('latest').textContent=records[0]?.text||'Hasil perhitungan akan tampil di sini.';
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
api('me').then(result=>{user=result;dashboard()}).catch(report);
