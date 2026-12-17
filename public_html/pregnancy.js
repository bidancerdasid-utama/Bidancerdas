function openPregnancy(){
    switchTab('pregnancy');
    el('page-title').textContent='Ruang Kehamilan';
    pregnancy.open();
}
const pregnancy=(()=>{
    const {today,box,button,line,bar,metric,chart,long}=wellness;
    const root=el('pg-body'),nav=el('pg-nav'),status=el('pg-status');
    const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
    const tabs=['Ringkasan','Kontrol','Berat badan','Gerakan','Persalinan'];
    const bag=['Buku KIA','KTP dan kartu jaminan','Hasil pemeriksaan','Pakaian ibu','Pakaian dalam','Pembalut nifas','Perlengkapan mandi','Pakaian bayi','Popok bayi','Selimut bayi','Pengisi daya','Kontak pendamping dan transportasi'];
    let items,loading,tab=0,count=0,busy=false,agendaVersion=0;
    const val=k=>items[k]?.value;
    const keys=prefix=>Object.keys(items).filter(k=>k.startsWith(prefix)).sort();
    function age(){
        const profile=val('pg-profile');
        if(!profile)return null;
        const hpl=profile.basis==='hpht'?shift(profile.date,280):profile.date;
        const days=280+(Date.parse(today())-Date.parse(hpl))/86400000;
        const week=Math.floor(days/7);
        const label=days<0||week>42?'Periksa tanggal':week+' minggu '+days%7+' hari';
        return {hpl,days,week,label};
    }
    function summary(){
        const home=el('pg-summary');
        if(!home||user.audience!=='Ibu Hamil')return;
        home.hidden=false;home.replaceChildren();
        const a=age();
        home.append(node('h2','Ruang Kehamilan'),node('p',a?a.label+' · Perkiraan lahir '+long(a.hpl):'Lengkapi tanggal untuk melihat usia kehamilan.'));
        button(home,'Buka Ruang Kehamilan',openPregnancy,'pm-primary');
    }
    async function load(){
        loading??=api('pregnancy').then(data=>{items=data.items;summary()});
        try{await loading;return true}
        catch(e){loading=null;status.textContent=e.message;return false}
    }
    async function change(fn){
        if(busy)return;
        busy=true;root.inert=nav.inert=true;status.textContent='Menyimpan…';
        try{await fn();summary();render();status.textContent='Perubahan tersimpan.'}
        catch(e){status.textContent=e.message;report(e);render()}
        finally{busy=false;root.inert=nav.inert=false}
    }
    function save(key,value){
        return change(async()=>{
            const r=await api('pregnancy',{op:value===null?'delete':'save',key,value,rev:items[key]?.rev||''});
            if(value===null)delete items[key];
            else items[key]={value,rev:r.rev};
            if(key.startsWith('pg-move-')&&value)count=0;
        });
    }
    function del(parent,key,label='Hapus'){
        button(parent,label,()=>{if(confirm('Hapus catatan ini saja? Catatan lainnya tetap tersimpan.'))save(key,null)},'pm-delete');
    }
    function form(parent,html,cta,submit){
        const f=node('form','');
        f.innerHTML=html;
        f.append(node('button',cta,'pm-primary'));
        f.onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(f)))};
        parent.append(f);return f.elements;
    }
    const dateField='<label>Tanggal<input type="date" name="day" required min="2000-01-01" max="2099-12-31"></label>';
    function overview(){
        const a=age(),v=val('pg-profile');
        if(a){
            const stats=box(root,'well-stats three');
            metric(stats,'Usia kehamilan',a.label,'Estimasi hari ini','heart-pulse');
            metric(stats,'Perkiraan lahir',long(a.hpl),v.basis==='hpht'?'Dari HPHT':'Dari tenaga kesehatan','calendar');
            metric(stats,'Trimester',a.week<0||a.week>42?'Periksa tanggal':a.week<14?'Pertama':a.week<28?'Kedua':'Ketiga',a.days>=280?'Hubungi bidan atau dokter':(280-a.days)+' hari menuju HPL','seedling');
        }
        const grid=box(root,'pm-pair');
        const card=box(grid,'pm-card','Tanggal acuan');
        const fields=form(card,'<label>Gunakan<select name="basis"><option value="hpht">Hari pertama haid terakhir (HPHT)</option><option value="hpl">HPL dari bidan atau dokter</option></select></label>'+dateField,'Simpan tanggal',({basis,day})=>save('pg-profile',{basis,date:day}));
        fields.basis.value=v?.basis||'hpht';fields.day.value=v?.date||'';
        fields.basis.onchange=()=>fields.day.max=shift(today(),fields.basis.value==='hpht'?0:280);
        fields.basis.onchange();
        if(v)del(card,'pg-profile','Hapus tanggal');
        card.append(node('p','Perkiraan dari HPHT memakai 280 hari. Bila siklus tidak teratur atau tanggalnya meragukan, gunakan HPL yang ditentukan tenaga kesehatan.'));
        const week=box(grid,'pm-card well-group','Minggu ini');
        if(a&&a.week>=0&&a.week<=42){
            bar(week,Math.min(a.days,280),280);
            const milestone=Math.min(40,Math.floor(a.week/4)*4);
            const data=FETUS_DATA[milestone];
            if(data)line(week,'Gambaran ukuran pada minggu '+milestone,data.fruit+' · '+data.size);
            week.append(node('p',a.days>=280?'HPL sudah tiba atau terlewati. Hubungi tenaga kesehatan untuk rencana berikutnya.':a.week<14?'Catat pertanyaan untuk kunjungan pertama dan bawa riwayat kesehatan.':a.week<28?'Bahas hasil pemeriksaan dan rencana kontrol berikutnya.':'Siapkan pendamping, transportasi dan tas persalinan.'));
        }else week.append(node('p','Masukkan atau periksa tanggal kehamilan saat ini.'));
        button(week,'Rencanakan kontrol',()=>select(1),'pm-primary');
    }
    async function appointments(){
        const version=++agendaVersion;
        const grid=box(root,'pm-pair');
        const add=box(grid,'pm-card','Jadwal pemeriksaan (ANC)');
        add.append(node('p','Ikuti jadwal dari bidan atau dokter. Kegiatan ini juga muncul di Agenda saya.'));
        function update(data){
            change(async()=>{await api('agenda',data);loadDay(new Date())});
        }
        const fields=form(add,dateField+'<label>Keperluan<input name="visit" maxlength="94" required pattern=".*\\S.*" placeholder="Kontrol kehamilan"></label>','Tambah ke agenda',({day,visit})=>update({op:'add',day,title:'ANC · '+visit.trim()}));
        fields.day.value=today();
        const list=box(grid,'pm-card','Daftar kontrol');
        try{
            const {items:tasks}=await api('agenda',{op:'anc'});
            if(version!==agendaVersion||!list.isConnected)return;
            if(!tasks.length)list.append(node('p','Belum ada jadwal kontrol.'));
            for(const t of tasks){
                const row=box(list,'well-entry');
                row.append(node('strong',long(t.day_date)),node('span',t.title.slice(6)));
                const data={day:t.day_date,task:Number(t.id)};
                const done=Boolean(Number(t.completed));
                button(row,done?'Selesai · Batalkan':'Tandai selesai',()=>update({...data,op:'set',completed:!done}));
                button(row,'Hapus',()=>{if(confirm('Hapus juga dari Agenda saya?'))update({...data,op:'remove'})},'pm-delete');
            }
        }catch(e){list.append(node('p',e.message))}
    }
    function weight(){
        const grid=box(root,'well-grid'),list=box(grid,'pm-card','Riwayat berat badan · kg');
        const dates=keys('pg-weight-');
        chart(list,dates.map(k=>k.slice(10)),dates.map(k=>val(k).kg),'kg');
        const add=box(grid,'pm-card','Catat berat badan');
        const fields=form(add,dateField+'<label>Berat (kg)<input name="kg" type="number" min="0.1" step="0.1" max="600" required></label>','Simpan berat',({day,kg})=>save('pg-weight-'+day,{kg:Number(kg)}));
        fields.day.max=fields.day.value=today();
        fields.day.onchange=()=>fields.kg.value=val('pg-weight-'+fields.day.value)?.kg??'';
        fields.day.onchange();
        add.append(node('p','Satu catatan per tanggal. Pilih tanggal sebelumnya untuk memperbarui pengukuran.'));
        for(const k of dates.reverse())del(line(list,long(k.slice(10)),val(k).kg+' kg'),k);
    }
    function movements(){
        const grid=box(root,'pm-pair');
        const card=box(grid,'pm-card','Catatan gerakan bayi');
        card.append(node('p','Kenali pola gerak bayi. Tidak ada target angka di sini. Catatan ini tidak menilai kondisi bayi.'));
        const counter=line(card,'Sesi ini',count+' gerakan');
        const plus=button(card,'Tambah gerakan',()=>{if(count<999){count++;sync()}},'pm-primary');
        const undo=button(card,'Kurangi',()=>{if(count){count--;sync()}});
        const submit=button(card,'Simpan sesi',()=>save('pg-move-'+Date.now(),{day:today(),count}),'pm-primary');
        function sync(){
            counter.lastChild.textContent=count+' gerakan';
            plus.disabled=count===999;undo.disabled=submit.disabled=!count;
        }
        sync();
        const list=box(grid,'pm-card','Sesi tersimpan');
        const sessions=keys('pg-move-').reverse();
        if(!sessions.length)list.append(node('p','Belum ada sesi tersimpan.'));
        for(const k of sessions)del(line(list,long(val(k).day)+' · '+new Date(Number(k.slice(8))).toLocaleTimeString('id-ID'),val(k).count+' gerakan'),k);
    }
    function birth(){
        const checked=val('pg-bag')||[];
        const head=box(root,'pm-card','Tas persalinan');
        line(head,'Sudah disiapkan',checked.length+' dari '+bag.length);
        bar(head,checked.length,bag.length);
        const timer=el('contraction-toggle-btn');
        if(timer&&!timer.closest('[hidden]'))button(head,'Buka timer kontraksi',()=>{switchTab('tools');timer.scrollIntoView({block:'center'})},'pm-primary');
        const grid=box(root,'pm-pair');
        for(const [i,title] of ['Dokumen & ibu','Bayi & pendamping'].entries()){
            const card=box(grid,'pm-card well-group tone-'+i,title);
            bag.slice(i*6,i*6+6).forEach((name,j)=>{
                const n=i*6+j,l=node('label','','pm-tick'),c=node('input','');
                c.type='checkbox';c.checked=checked.includes(n);
                c.onchange=()=>save('pg-bag',c.checked?[...checked,n]:checked.filter(x=>x!==n));
                l.append(c,node('span',name));card.append(l);
            });
        }
    }
    function select(i){tab=i;status.textContent='';render()}
    function render(){
        nav.replaceChildren();root.replaceChildren();
        tabs.forEach((t,i)=>button(nav,t,()=>select(i)).setAttribute('aria-pressed',tab===i));
        el('pg-sub').textContent=tabs[tab]+' · '+long(today());
        const warning=box(root,'pm-card well-alert','Kapan perlu segera mencari pertolongan?');
        warning.append(node('p','Jika ada perdarahan, air ketuban keluar, nyeri perut hebat, kejang, sakit kepala berat, atau gerak bayi berkurang, berhenti atau berubah dari biasanya, segera hubungi tenaga kesehatan atau ke IGD. Jangan menunggu hitungan gerakan.'));
        [overview,appointments,weight,movements,birth][tab]();
    }
    const init=()=>{if(user?.history&&user.audience==='Ibu Hamil')load()};
    document.addEventListener('member-ready',init);init();
    return {async open(){if(await load())select(0)}};
})();
