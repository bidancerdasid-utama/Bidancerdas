'use strict';
const nifas=(()=>{
    const root=el('nf-body'),nav=el('nf-nav'),dialog=el('nf-dialog'),status=el('nf-status');
    const tabs=['Ringkasan','Pemulihan','Menyusui','ASI perah','Kontrol','Jurnal'];
    const headings=['Waktu untuk Ibu','Pemulihan Ibu','Sesi menyusui','Persediaan ASI','Kunjungan nifas','Jurnal Ibu'];
    const fields={
        recovery:{delivery:'Jenis persalinan',bleeding:'Catatan perdarahan',body:'Kondisi tubuh',wound:'Kondisi luka, jika ada',symptoms:'Keluhan',exam:'Catatan pemeriksaan'},
        visit:{result:'Hasil pemeriksaan',question:'Pertanyaan untuk bidan atau dokter'},
        journal:{mood:'Perasaan hari ini',rest:'Istirahat',support:'Dukungan keluarga',note:'Catatan pribadi'}
    };
    const contacts={midwife:'Bidan atau dokter',hospital:'IGD rumah sakit',family:'Pendamping'};
    const today=()=>dateKey(new Date());
    const long=d=>new Date(d+'T12:00:00').toLocaleDateString('id-ID',{dateStyle:'long'});
    const time=t=>new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
    const duration=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
    const newKey=kind=>'nf-'+kind+'-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
    let items={},visits=[],tab=0,busy=false,dirty=false,session=null,timer,month='',selected='';
    const value=k=>items[k]?.value;
    const rows=kind=>Object.keys(items).filter(k=>k.startsWith('nf-'+kind+'-')).sort((a,b)=>value(b).start-value(a).start||b.localeCompare(a));
    const remaining=v=>v.ml-v.used.reduce((s,u)=>s+u.ml,0);
    function add(parent,tag,text='',cls=''){
        const n=node(tag,text,cls);parent.append(n);return n;
    }
    const note=(p,t)=>add(p,'p',t);
    function button(p,t,fn,cls=''){
        const b=add(p,'button',t,cls);b.type='button';b.onclick=fn;return b;
    }
    function card(p,title,cls=''){
        const c=add(p,'section','','nf-card '+cls);add(c,'h3',title);return c;
    }
    function line(p,label,text){
        const r=add(p,'div','','nf-line');add(r,'span',label);add(r,'strong',text);
    }
    function modal(title){
        dirty=false;dialog.replaceChildren();
        const h=add(dialog,'div','','nf-row');add(h,'h3',title);
        button(h,'Tutup',()=>{if(!dirty||confirm('Tutup tanpa menyimpan?'))dialog.close()});
        if(!dialog.open)dialog.showModal();
        dialog.scrollTop=0;
    }
    dialog.oninput=()=>dirty=true;
    dialog.oncancel=e=>{if(busy||dirty&&!confirm('Tutup tanpa menyimpan?'))e.preventDefault()};
    window.addEventListener('beforeunload',e=>{
        if((session&&!recoverable)||busy||dirty&&dialog.open){e.preventDefault();e.returnValue=true}
    });
    function form(title,saveLabel,submit){
        modal(title);
        const f=add(dialog,'form');
        f.onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(f)))};
        const b=add(f,'button',saveLabel,'nf-main');b.type='submit';return f;
    }
    function field(f,name,label,type='textarea',initial='',options={}){
        const l=node('label',label);
        const x=add(l,Array.isArray(type)?'select':type==='textarea'?'textarea':'input');
        if(Array.isArray(type))for(const v of type)x.add(new Option(v||'Lewati',v));
        else if(type!=='textarea')x.type=type;
        else x.maxLength=500;
        x.name=name;x.value=initial;Object.assign(x,options);f.lastChild.before(l);return x;
    }
    function dateField(f,day,max=today()){
        return field(f,'day','Tanggal','date',day,{min:'2000-01-01',max,required:true});
    }
    // Store only timer state in this tab. A new login gets a new scope.
    let scope='',feedKey='',recoverable=false;
    const draft='bc.nifas.timer';
    function remember(){
        recoverable=false;
        try{
            if(session&&scope){
                sessionStorage.setItem(draft,JSON.stringify({scope,feedKey,session}));
                recoverable=true;
            }else sessionStorage.removeItem(draft);
        }catch{}
    }
    function restore(next){
        if(scope&&scope!==next){session=null;recoverable=false}
        scope=next;
        if(session&&items[feedKey]){session=null;remember()}
        if(session||!scope)return;
        try{
            const saved=JSON.parse(sessionStorage.getItem(draft));
            if(!saved)return;
            const v=saved.session;
            if(saved.scope!==scope||!/^nf-feed-[a-f0-9]{24}$/.test(saved.feedKey)||items[saved.feedKey]||
                !v||!['Kiri','Kanan'].includes(v.side)||!Number.isSafeInteger(v.start)||v.start>Date.now()||
                Date.now()-v.start>86400000||(v.end!==undefined&&(!Number.isSafeInteger(v.end)||v.end<=v.start||v.end>Date.now()))){
                sessionStorage.removeItem(draft);return;
            }
            feedKey=saved.feedKey;session=v;recoverable=true;
        }catch{}
    }
    let archiveRev='';
    async function load(){
        const data=await api('nifas');
        archiveRev=data.archiveRev;items=data.items;visits=data.visits;restore(data.timerScope);
    }
    async function change(fn){
        if(busy)return;
        busy=true;root.inert=nav.inert=dialog.inert=true;status.textContent='Menyimpan…';
        try{
            await fn();dirty=false;dialog.close();render();status.textContent='Perubahan tersimpan.';
        }catch(e){status.textContent=e.message;report(e)}
        finally{busy=false;root.inert=nav.inert=dialog.inert=false}
    }
    function save(key,v,after=()=>{}){
        return change(async()=>{
            const birth=key==='nf-birth';
            const r=await api('nifas',{op:v?'save':'delete',key,value:v,rev:items[key]?.rev||'',confirmed:birth,archiveRev});
            if(v)items[key]={value:v,rev:r.rev};else delete items[key];
            if(birth){
                user.audience='Nifas dan Menyusui';
                for(const id of ['pm-summary','pg-summary'])if(el(id))el(id).hidden=true;
                personalize();
            }
            after();
        });
    }
    function remove(p,k){
        button(p,'Hapus',()=>{if(confirm('Hapus catatan ini beserta rinciannya?'))save(k,null)},'nf-delete');
    }
    function birth(){
        const f=form('Tanggal persalinan','Konfirmasi kelahiran',({day})=>{
            if(confirm('Konfirmasi persalinan pada '+long(day)+' dan ubah fase Beranda menjadi Nifas dan Menyusui? Kehamilan aktif akan diarsipkan dan pengingat ANC mulai hari ini dijeda.')){
                save('nf-birth',{day});
            }
        });
        dateField(f,value('nf-birth')?.day||'');
        note(dialog,'Gunakan tanggal persalinan sebenarnya. Koreksi tanggal hanya mengubah perhitungan hari, bukan tanggal catatan.');
    }
    function emergency(){
        if(busy)return;
        const v=value('nf-contacts')||{};
        const f=form('Kontak darurat','Simpan kontak',data=>{
            for(const k in data){
                data[k]=data[k].replace(/[\s()-]/g,'');
                if(data[k]&&!/^\+?\d{3,16}$/.test(data[k]))return report(new Error('Periksa nomor '+contacts[k]+'.'));
            }
            save('nf-contacts',data);
        });
        for(const [k,label] of Object.entries(contacts)){
            field(f,k,label,'tel',v[k]||'',{maxLength:24});
            if(v[k]&&/^\+?\d{3,16}$/.test(v[k])){
                const a=node('a','Telepon '+label+' · '+v[k],'nf-call');a.href='tel:'+v[k];f.before(a);
            }
        }
        note(dialog,'Jika tidak ada kontak tersimpan, segera cari bantuan langsung di IGD terdekat.');
    }
    el('nf-phone').prepend(portalSymbol('phone'));
    el('nf-phone').onclick=emergency;
    function overview(){
        const day=value('nf-birth')?.day;
        const age=day?Math.round((Date.parse(today())-Date.parse(day))/86400000):null;
        const c=card(root,day?'Perjalanan Ibu':'Mulai dari tanggal persalinan','nf-soft');
        if(day&&age>=0){
            button(c,'Buka Ruang Si Kecil',()=>kids.open());
            button(c,'Buat profil anak dari tanggal ini',()=>kids.open('new',day));
            line(c,'Persalinan',long(day));line(c,'Hari nifas','Hari ke-'+(age+1));
            line(c,'Usia bayi',age+' hari');
            const progress=add(c,'progress');progress.max=42;progress.value=Math.min(age+1,42);
            progress.setAttribute('aria-label','Perjalanan 42 hari pertama');
            note(c,age<42?'Hari '+(age+1)+' dari 42 hari pertama':'42 hari pertama sudah berlalu. Catatan tetap tersedia.');
        }else note(c,'Isi tanggal untuk melihat hitungan hari dan usia bayi. Fitur catatan tetap bisa digunakan.');
        button(c,day?'Ubah tanggal persalinan':'Saya sudah melahirkan',birth,'nf-main');
        if(el('tab-pregnancy'))button(c,'Lihat riwayat kehamilan',openPregnancy);
        const next=visits.find(x=>!+x.completed&&x.day_date>=today());
        const daily=card(root,'Hari ini','nf-daily');
        const tiles=add(daily,'div','','nf-tiles');
        const [nursing,stock,recovery,control]=['Menyusui','ASI perah','Pemulihan','Kontrol'].map(t=>{
            const tile=add(tiles,'div');add(tile,'strong',t);return tile;
        });
        add(control,'span',next?long(next.day_date):'Belum dijadwalkan');
        const feeds=rows('feed').filter(k=>dateKey(new Date(value(k).start))===today());
        add(nursing,'span',feeds.length+' sesi hari ini');
        button(nursing,'Buka sesi',()=>select(2));
        add(recovery,'span',rows('recovery').some(k=>value(k).day===today())?'Tercatat hari ini':'Belum dicatat hari ini');
        feedStats(daily);
        if(session)button(daily,'Buka sesi belum tersimpan',()=>select(2),'nf-main');
        button(stock,'Catat ASI',()=>select(3));
        add(stock,'span',rows('milk').reduce((n,k)=>n+remaining(value(k)),0)+' ml');
        button(recovery,'Catat pemulihan',()=>entry('recovery'));
        button(control,'Atur kontrol',()=>select(4));
        const tips=card(root,'Bacaan untuk Ibu','nf-wide');
        const stages=[
            ['Hari pertama','Catat siapa yang bisa membantu di rumah dan simpan nomor fasilitas kesehatan.'],
            ['Minggu pertama','Tuliskan perubahan tubuh atau kesulitan menyusui untuk dibahas dengan bidan.'],
            ['Minggu kedua','Catat waktu istirahat, perasaan dan bantuan yang Ibu perlukan.'],
            ['Persiapan kontrol','Bawa catatan pemulihan, kondisi luka dan pertanyaan saat kontrol.'],
            ['Setelah enam minggu','Diskusikan pemulihan fisik dan suasana hati dengan tenaga kesehatan, termasuk keluhan yang masih terasa.']
        ];
        const stage=age===null||age<0?0:age===0?0:age<7?1:age<14?2:age<42?3:4;
        if(age!==null&&age>=0)add(tips,'strong',stages[stage][0]);
        note(tips,stages[stage][1]);
        const match=[/nifas/i,/payudara|pelekatan/i,/baby blues/i,/nifas/i,/setelah melahirkan|menyusui/i][stage];
        const article=catalog.articles.find(x=>match.test(x.title));
        if(article)button(tips,article.title,()=>read(article.title,article.content));
    }
    function entry(kind,day=today(),locked=false){
        const labels=fields[kind],k='nf-'+kind+'-'+day;
        const f=form({journal:'Jurnal Ibu',visit:'Hasil kontrol',recovery:'Catatan pemulihan'}[kind],'Simpan catatan',data=>{
            const key='nf-'+kind+'-'+data.day;delete data.day;save(key,data);
        });
        const input=dateField(f,day);input.readOnly=locked;
        for(const [key,label] of Object.entries(labels))
            field(f,key,label,key==='delivery'?['','Pervaginam','Operasi sesar','Lainnya']:key==='mood'?['','Tenang','Senang','Cemas','Sedih','Lelah']:'textarea',value(k)?.[key]||'');
        if(kind==='journal'){
            const mood=f.elements.mood;
            const group=node('div','','nf-moods');mood.parentElement.after(group);
            const sync=()=>[...group.children].forEach(b=>b.setAttribute('aria-pressed',String(mood.value===b.title)));
            for(const label of ['Tenang','Senang','Cemas','Sedih','Lelah']){
                const b=button(group,label,()=>{mood.value=mood.value===label?'':label;dirty=true;sync()});
                b.title=label;
                const face=portalSymbol('favorites');
                const mouth={Senang:'M7 13Q12 22 17 13Z',Tenang:'M8 15Q12 18 16 15',Cemas:'M7 16l3-2 3 2 3-2',Sedih:'M8 17Q12 12 16 17',Lelah:'M9 16h6'};
                face.firstChild.setAttribute('d','M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 '+(label==='Lelah'?'M7 10h3m4 0h3':'M8 9v1m8-1v1')+mouth[label]);
                b.prepend(face);
            }
            mood.onchange=sync;sync();mood.hidden=true;
        }
        input.onchange=()=>{
            if(!input.value||!input.validity.valid)return;
            const saved=value('nf-'+kind+'-'+input.value);
            if(saved){
                if(!confirm('Ada catatan di tanggal ini. Buka catatan itu dan tinggalkan isian saat ini?')){input.value=day;return}
                entry(kind,input.value,true);
            }
        };
        note(dialog,'Satu catatan per tanggal. Gunakan Ubah untuk memperbarui catatan.');
    }
    function history(kind){
        const c=card(root,{journal:'Riwayat jurnal',visit:'Hasil & pertanyaan',recovery:'Riwayat pemulihan'}[kind],'nf-wide');
        button(c,kind==='visit'?'Tulis hasil kontrol':kind==='journal'?'Isi jurnal hari ini':'Catat kondisi hari ini',()=>entry(kind),'nf-main');
        const keys=rows(kind);
        if(kind==='visit')note(c,'Satu catatan per tanggal. Jika Ibu dan bayi kontrol bersama, tulis hasil keduanya di catatan yang sama.');
        if(!keys.length)note(c,'Pilih tanggal dan isi bagian yang ingin Ibu catat.');
        for(const k of keys){
            const day=k.slice(-10),row=add(c,'article');
            add(row,'strong',long(day));describe(row,k);
            button(row,'Ubah',()=>entry(kind,day,true));remove(row,k);
        }
    }
    function feedStats(c){
        const all=rows('feed').map(value);
        if(all.length)line(c,'Sesi terakhir',all[0].side+' · '+time(all[0].start));
        const total=all.filter(v=>dateKey(new Date(v.start))===today()).reduce((sum,v)=>sum+v.end-v.start,0);
        line(c,'Durasi sesi dimulai hari ini',duration(total));
    }
    function feeding(){
        const c=card(root,'Timer menyusui','nf-soft');
        const counter=add(c,'strong','','nf-clock');
        function tick(){counter.textContent=duration(session?(session.end||Date.now())-session.start:0)}
        tick();
        if(!session){
            note(c,'Pilih sisi untuk memulai. Simpan setiap sisi sebagai sesi terpisah.');
            for(const side of ['Kiri','Kanan'])button(c,'Mulai '+side.toLowerCase(),()=>{
                feedKey=newKey('feed');session={start:Date.now(),side};remember();render();
            },'nf-main');
        }else{
            note(c,session.side+' · '+time(session.start));
            if(!session.end){
                timer=setInterval(tick,1000);
                button(c,'Selesai',()=>{session.end=Math.max(Date.now(),session.start+1);remember();render()},'nf-main');
            }else button(c,'Simpan sesi',()=>save(feedKey,session,()=>{session=null;remember()}),'nf-main');
            button(c,'Buang sesi',()=>{if(confirm('Buang sesi ini?')){session=null;remember();render()}});
            note(c,recoverable?'Timer dapat dipulihkan di tab ini selama sesi login masih aktif, maksimal 24 jam. Simpan sebelum keluar.':'Simpan sebelum menutup atau memuat ulang halaman.');
        }
        feedStats(c);records('feed','Sesi tersimpan');
    }
    function pump(){
        const f=form('Catat ASI perah','Simpan ASI',data=>{
            save(newKey('milk'),{start:new Date(data.start).getTime(),ml:+data.ml,place:data.place,used:[]});
        });
        const now=new Date(),local=today()+'T'+now.toTimeString().slice(0,5);
        field(f,'start','Waktu memerah','datetime-local',local,{max:local,required:true});
        field(f,'ml','Volume (ml)','number','',{min:1,max:10000,required:true});
        field(f,'place','Penyimpanan',['Kulkas','Freezer','Tas pendingin','Lainnya'],'Kulkas',{required:true});
    }
    function useMilk(k){
        const v=value(k);
        const f=form('Gunakan ASI','Catat penggunaan',data=>{
            save(k,{...v,used:[...v.used,{at:Date.now(),ml:+data.ml}]});
        });
        field(f,'ml','Volume yang digunakan (ml)','number','',{min:1,max:remaining(v),required:true});
        note(dialog,'Tersisa '+remaining(v)+' ml · '+v.place);
    }
    function milk(){
        const c=card(root,'Stok ASI perah','nf-soft');
        const batches=rows('milk').map(value);
        add(c,'strong',batches.reduce((n,v)=>n+remaining(v),0)+' ml','nf-clock');
        for(const place of new Set(batches.map(v=>v.place)))
            line(c,place,batches.filter(v=>v.place===place).reduce((n,v)=>n+remaining(v),0)+' ml');
        button(c,'Catat ASI perah',pump,'nf-main');
        note(c,'Stok berdasarkan catatan Ibu. Aplikasi tidak menilai kelayakan ASI.');
        records('milk','Riwayat perah & penggunaan');
    }
    function records(kind,title){
        const c=card(root,title),keys=rows(kind);
        if(!keys.length)note(c,'Catatan pertama akan muncul setelah disimpan.');
        if(kind==='milk'){
            keys.sort((a,b)=>Number(!remaining(value(a)))-Number(!remaining(value(b)))||value(a).start-value(b).start);
            note(c,'Satu catatan per wadah. Stok tersisa diurutkan dari waktu perah paling awal.');
        }
        for(const k of keys){
            const r=add(c,'article');add(r,'strong',time(value(k).start));describe(r,k);
            if(kind==='milk'&&remaining(value(k)))button(r,'Gunakan ASI',()=>useMilk(k));
            remove(r,k);
        }
    }
    function describe(parent,k){
        const v=value(k),kind=k.split('-')[1];
        if(kind==='feed')note(parent,v.side+' · '+duration(v.end-v.start));
        else if(kind==='milk'){
            note(parent,v.place+' · '+v.ml+' ml · Sisa '+remaining(v)+' ml');
            for(const u of v.used)note(parent,time(u.at)+' · Digunakan '+u.ml+' ml');
        }else for(const [f,label] of Object.entries(fields[kind]))if(v[f])note(parent,label+' · '+v[f]);
    }
    function appointments(){
        const c=card(root,'Kalender kontrol'),bar=add(c,'div','','nf-row');
        const date=new Date(month+'-01T12:00:00');
        for(const offset of [-1,1]){
            const b=button(bar,offset<0?'‹':'›',()=>{
                date.setMonth(date.getMonth()+offset);month=dateKey(date).slice(0,7);selected=month+'-01';render();
            });
            b.setAttribute('aria-label',offset<0?'Bulan sebelumnya':'Bulan berikutnya');
            if(offset<0)add(bar,'strong',date.toLocaleDateString('id-ID',{month:'long',year:'numeric'}));
        }
        const grid=add(c,'div','','nf-grid');
        for(const name of ['Sen','Sel','Rab','Kam','Jum','Sab','Min'])add(grid,'span',name);
        for(let i=(date.getDay()+6)%7;i;i--)add(grid,'span');
        while(dateKey(date).startsWith(month)){
            const d=dateKey(date),scheduled=visits.some(v=>v.day_date===d);
            const b=button(grid,String(date.getDate()),()=>{selected=d;render()},scheduled?'nf-mark':'');
            b.setAttribute('aria-pressed',String(selected===d));
            b.setAttribute('aria-label',long(d)+(scheduled?', ada jadwal':''));
            date.setDate(date.getDate()+1);
        }
        note(c,'Garis merah muda menandai jadwal di Agenda.');
        note(c,long(selected));
        async function schedule(data){
            await api('agenda',data);loadDay(new Date());await load();
        }
        button(c,'Tambah jadwal',()=>{
            const f=form('Kontrol nifas','Simpan jadwal',data=>change(async()=>{
                await schedule({op:'add',day:data.day,title:'Nifas · '+data.person+' · '+(data.title.trim()||'Kontrol')});
                selected=data.day;month=selected.slice(0,7);
            }));
            dateField(f,selected,'2099-12-31');
            field(f,'person','Untuk',['Ibu','Bayi'],'Ibu');
            field(f,'title','Keperluan','text','Kontrol',{maxLength:82});
        },'nf-main');
        if(selected<=today())button(c,'Catat hasil tanggal ini',()=>entry('visit',selected,true));
        const list=card(root,'Agenda nifas');
        if(!visits.length)note(list,'Jadwal Ibu akan muncul di sini dan di Agenda saya.');
        for(const x of visits){
            const row=add(list,'article');
            add(row,'strong',long(x.day_date));note(row,x.title);
            const update=op=>change(()=>schedule({op,task:+x.id,day:x.day_date,completed:!+x.completed}));
            button(row,+x.completed?'Selesai · Batalkan':'Tandai selesai',()=>update('set'));
            button(row,'Hapus',()=>{if(confirm('Hapus jadwal dari Agenda? Hasil kontrol tetap tersimpan.'))update('remove')},'nf-delete');
        }
        history('visit');
    }
    function consultation(){
        modal('Laporan konsultasi');
        note(dialog,'Pilih isi laporan. Nomor kontak dan kolom Catatan pribadi tidak dicetak. Periksa isi sebelum berbagi.');
        const choices=add(dialog,'div'),paper=add(dialog,'div');
        const print=button(dialog,'Cetak / Simpan PDF',()=>{
            const copy=paper.cloneNode(true);copy.id='nf-paper';
            dialog.close();document.body.append(copy);
            try{window.print()}finally{copy.remove()}
        },'nf-main');
        function preview(){
            dirty=false;paper.replaceChildren();print.disabled=true;
            add(paper,'h2','Nifas & Menyusui · '+long(today()));
            for(const input of choices.querySelectorAll('input:checked')){
                const kind=input.value;
                if(kind==='birth'){
                    line(paper,'Persalinan',long(value('nf-birth').day));print.disabled=false;continue;
                }
                for(const k of rows(kind)){
                    const v=value(k);
                    if(kind==='journal'&&!v.mood&&!v.rest&&!v.support)continue;
                    print.disabled=false;
                    const r=add(paper,'article');add(r,'strong',input.parentNode.textContent+' · '+(v.start?time(v.start):long(k.slice(-10))));
                    if(kind==='journal'){
                        for(const f of ['mood','rest','support'])if(v[f])note(r,fields.journal[f]+' · '+v[f]);
                    }else describe(r,k);
                }
            }
            if(print.disabled)note(paper,'Belum ada catatan untuk dicetak.');
        }
        for(const [kind,label] of Object.entries({birth:'Tanggal persalinan',recovery:'Pemulihan',visit:'Hasil kontrol',feed:'Menyusui',milk:'ASI perah',journal:'Perasaan, istirahat dan dukungan'})){
            if(kind==='birth'&&!value('nf-birth'))continue;
            const l=add(choices,'label',label),x=node('input','');l.prepend(x);
            x.type='checkbox';x.value=kind;x.onchange=preview;
        }
        preview();
    }
    function select(i){portalBack.visit('nifas',i);tab=i;status.textContent='';render()}
    function render(){

        clearInterval(timer);root.replaceChildren();nav.replaceChildren();
        el('nf-title').textContent=headings[tab];
        el('nf-sub').textContent=['Pantau pemulihan dan rencanakan kontrol.','Catat perubahan yang Ibu rasakan.','Catat waktu dan sisi menyusui.','Pantau hasil perah dan penggunaan.','Simpan jadwal dan hasil pemeriksaan.','Bagaimana hari Ibu?'][tab];
        tabs.forEach((name,i)=>{
            const b=button(nav,name,()=>select(i));
            b.prepend(portalSymbol(['favorites','pregnancy','nifas','products','agenda','ebooks'][i]));
            b.setAttribute('aria-pressed',String(i===tab));
        });
        [overview,()=>history('recovery'),feeding,milk,appointments,()=>history('journal')][tab]();
        button(root,'Laporan konsultasi / PDF',consultation,'nf-wide');
    }
    return {async open(i=0,quick=false){
        if(busy)return;
        switchTab('nifas',i);el('page-title').textContent='Ruang Nifas & Menyusui';
        selected=today();month=selected.slice(0,7);busy=true;status.textContent='Memuat…';
        root.replaceChildren();nav.replaceChildren();clearInterval(timer);
        try{
            await load();select(i);
            if(quick&&!el('tab-nifas').classList.contains('hidden')){
                if(i===0)birth();
                if(i===1)entry('recovery');
                if(i===3)pump();
                if(i===5)entry('journal');
            }
        }catch(e){status.textContent=e.message;report(e)}finally{busy=false}
    }};
})();
