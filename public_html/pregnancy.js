function openPregnancy(){
    switchTab('pregnancy');
    el('page-title').textContent='Ruang Kehamilan';
    pregnancy.open();
}
const pregnancy=(()=>{
    const {today,box,button,line,bar,metric,chart,long}=wellness;
    const root=el('pg-body'),nav=el('pg-nav'),status=el('pg-status');
    const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
    const tabs=['Ringkasan','Kontrol','Berat badan','Gerakan','Persalinan','Jurnal'];
    const bag=['Buku KIA','KTP dan kartu jaminan','Hasil pemeriksaan','Pakaian ibu','Pakaian dalam','Pembalut nifas','Perlengkapan mandi','Pakaian bayi','Popok bayi','Selimut bayi','Pengisi daya','Kontak pendamping dan transportasi'];
    let items,tab=0,busy=false,balance=null,timerId,session=null,weightRange=0,moveRange=7,birthPage=0;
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
        const turn=++pageLoad;
        try{
            const data=await api('pregnancy');
            if(turn!==pageLoad)return false;
            items=data.items;balance=data.balance;summary();return true;
        }catch(e){if(turn===pageLoad)status.textContent=e.message;return false}
    }
    async function change(fn){
        if(busy)return;
        busy=true;dialog.inert=root.inert=nav.inert=true;status.textContent='Menyimpan…';
        try{await fn();dialog.close();summary();render();status.textContent='Perubahan tersimpan.'}
        catch(e){status.textContent=e.message;report(e);if(!dialog.open)render()}
        finally{busy=false;dialog.inert=root.inert=nav.inert=false}
    }
    function save(key,value){
        return change(async()=>{
            const r=await api('pregnancy',{op:value===null?'delete':'save',key,value,rev:items[key]?.rev||''});
            if(value===null)delete items[key];
            else items[key]={value,rev:r.rev};
            if(key.startsWith('pg-move-')&&value)session=null;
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
    let pageLoad=0;
    const dialog=el('pg-dialog'),editor=el('pg-editor');
    const {fmt,donut}=wellness;
    const diff=(a,b)=>(Date.parse(a)-Date.parse(b))/86400000;
    const isoMonth=d=>d.slice(0,7);
    const money=x=>'Rp'+x.toLocaleString('id-ID');
    const clock=t=>new Date(t).toLocaleTimeString('id-ID',{hour12:false});
    const weeks=day=>age()?Math.floor((280+diff(day,age().hpl))/7):null;
    const trimester=w=>w===null||w<0||w>42?0:w<14?1:w<28?2:3;
    const titles=['Perjalanan kehamilan','Jadwal kontrol','Berat badan ibu','Gerakan si kecil','Rencana persalinan','Jurnal kehamilan'];
    const icons=['heart','calendar-days','weight-scale','shoe-prints','suitcase-medical','book-open'];
    const icon=name=>node('i','','fa-solid fa-'+name);
    const note=(p,t)=>p.append(node('p',t));
    const primary=(p,t,f)=>button(p,t,f,'pm-primary');
    const card=(p,title,cls='')=>box(p,'pm-card '+cls,title);
    let agendaMonth=isoMonth(today()),diaryMonth=agendaMonth;
    function popup(title){
        editor.replaceChildren();
        const row=box(editor,'pm-row');row.append(node('h3',title));
        button(row,'Tutup',()=>dialog.close());dialog.showModal();dialog.scrollTop=0;
        return editor;
    }
    function fields(labels){
        return Object.entries(labels).map(([k,v])=>'<label>'+v+'<textarea name="'+k+'" rows="2" maxlength="500"></textarea></label>').join('');
    }
    function prefill(f,v){
        for(const [k,x] of Object.entries(v||{}))if(f.namedItem(k))f.namedItem(k).value=x;
    }
    function chips(parent,names,selected,fn){
        const row=box(parent,'well-chips pg-chips');
        names.forEach((name,i)=>button(row,name,()=>fn(i)).setAttribute('aria-pressed',selected===i));
    }
    function checkRow(parent,label,checked,toggle){
        const l=node('label','','pm-tick'),c=node('input','');
        c.type='checkbox';c.checked=checked;c.onchange=()=>toggle(c.checked);
        l.append(c,node('span',label));parent.append(l);
    }
    function tick(parent,key,n,label){
        const list=val(key)||[];
        checkRow(parent,label,list.includes(n),on=>save(key,on?[...list,n]:list.filter(i=>i!==n)));
    }
    function calendar(parent,month,marked,pick,changeMonth,past=false){
        const area=box(parent,'pg-calendar');
        function draw(m){
            area.replaceChildren();
            const start=m+'-01',row=box(area,'pm-row');
            function move(n){
                const d=new Date(start+'T12:00:00');d.setMonth(d.getMonth()+n);
                const next=isoMonth(dateKey(d));
                changeMonth(next);draw(next);
            }
            button(row,'‹',()=>move(-1)).disabled=m==='2000-01';
            row.append(node('strong',fmt(start,{month:'long',year:'numeric'})));
            button(row,'›',()=>move(1)).disabled=m===(past?isoMonth(today()):'2099-12');
            const grid=box(area,'well-mini');
            for(const day of ['Sen','Sel','Rab','Kam','Jum','Sab','Min'])grid.append(node('small',day));
            for(let j=0;j<(new Date(start).getUTCDay()+6)%7;j++)grid.append(node('span',''));
            for(let j=0;j<31;j++){
                const d=shift(start,j);if(isoMonth(d)!==m)break;
                const on=marked.includes(d);
                const b=button(grid,String(j+1),()=>pick(d),on?'marked':'');
                b.disabled=past&&d>today();b.ariaLabel=long(d)+(on?', ada catatan':'');
                if(d===today())b.setAttribute('aria-current','date');
            }
        }
        draw(month);
    }
    function reading(parent,t){
        const pattern=[/hamil/i,/trimester (1|i\b)|mual|awal kehamilan/i,/trimester (2|ii\b)|gerakan|nutrisi/i,/trimester (3|iii\b)|persalinan|melahirkan/i][t];
        const choose=list=>list.find(x=>pattern.test(x.title))||list.find(x=>/hamil|persalinan/i.test(x.title));
        const article=choose(catalog.articles),book=choose(catalog.ebooks);
        const c=card(parent,'Bacaan untuk ibu','pg-read');
        if(article)button(c,article.title,()=>read(article.title,article.content)).prepend(icon('newspaper'));
        if(book)button(c,book.title,()=>{
            switchTab('ebooks');selectedEbookFilter='all';renderEbooks();
            el('ebooks-grid').children[ catalog.ebooks.indexOf(book) ]?.scrollIntoView({block:'center'});
        }).prepend(icon('book'));
        if(!article&&!book)button(c,'Buka perpustakaan',()=>switchTab('ebooks'));
    }
    async function nextVisit(parent){
        const c=card(parent,'Kontrol berikutnya','pg-next');
        try{
            const {items:tasks}=await api('agenda',{op:'anc'});
            const next=tasks.filter(x=>!Number(x.completed)&&x.day_date>=today()).pop();
            if(next){
                const days=diff(next.day_date,today());
                c.append(node('strong',days?days+' hari lagi':'Hari ini'));
                note(c,long(next.day_date)+' · '+next.title.slice(6));
            }else note(c,'Tambahkan tanggal yang disepakati dengan bidan atau dokter.');
            button(c,next?'Lihat jadwal':'Jadwalkan kontrol',()=>select(1));
        }catch(e){note(c,e.message)}
    }
    function overview(){
        const a=age(),t=trimester(a?.week??null),v=val('pg-profile');
        if(a){
            const stats=box(root,'well-stats three');
            metric(stats,'Usia kehamilan',a.label,'Estimasi hari ini','heart-pulse');
            metric(stats,'Perkiraan lahir',long(a.hpl),v.basis==='hpht'?'Dari HPHT':'Dari tenaga kesehatan','calendar');
            metric(stats,'Trimester',t?['','Pertama','Kedua','Ketiga'][t]:'Periksa tanggal',a.days>=280?'Hubungi bidan atau dokter':(280-a.days)+' hari menuju HPL','seedling');
        }
        const grid=box(root,'well-grid'),left=box(grid,'well-stack'),right=box(grid,'well-stack');
        nextVisit(right);
        const setup=card(t?right:left,'Tanggal acuan');
        const f=form(setup,'<label>Gunakan<select name="basis"><option value="hpht">Hari pertama haid terakhir (HPHT)</option><option value="hpl">HPL dari bidan atau dokter</option></select></label>'+dateField,'Simpan tanggal',({basis,day})=>save('pg-profile',{basis,date:day}));
        f.basis.value=v?.basis||'hpht';f.day.value=v?.date||'';
        f.basis.onchange=()=>f.day.max=shift(today(),f.basis.value==='hpht'?0:280);
        f.basis.onchange();
        if(v)del(setup,'pg-profile','Hapus tanggal');
        note(setup,'Perkiraan dari HPHT memakai 280 hari. Jika tanggalnya meragukan atau siklus tidak teratur, gunakan HPL dari tenaga kesehatan.');
        if(t){
            const c=card(left,'Minggu kehamilan '+a.week,'pg-week');
            const group=box(c,'well-lead'),pct=Math.min(100,Math.round(a.days/2.8));
            donut(group,pct+'%','menuju HPL','conic-gradient(#067f77 '+pct+'%,#d9e9e8 0)');
            const info=box(group,'pg-size');
            const m=Math.min(40,Math.floor(a.week/4)*4),data=FETUS_DATA[m];
            info.append(node('strong',data?data.fruit:'Fase awal'));
            note(info,data?'Pembanding ukuran minggu '+m+' · '+data.size+'. Ilustrasi, bukan hasil USG.':'Gunakan HPL yang dikonfirmasi saat kontrol.');
            const track=box(c,'pg-track');
            for(let i=1;i<=3;i++)track.append(node('span','Trimester '+i,i===t?'current':''));
            const facts=weekNotes(a.week);
            for(const [label,text] of [['Perkembangan si kecil',facts[0]],['Perubahan pada ibu',facts[1]]]){
                c.append(node('h4',label));note(c,text);
            }
            const browse=button(c,'Jelajahi minggu lain',()=>{
                const wrap=popup('Panduan mingguan');
                const slider=node('input','');slider.type='range';slider.min=4;slider.max=40;slider.value=Math.min(40,Math.max(4,a.week));slider.ariaLabel='Pilih minggu';
                const view=box(wrap,'pg-guide');
                wrap.append(slider);
                const controls=box(wrap,'pm-row');
                const prev=button(controls,'Sebelumnya',()=>{slider.stepDown();draw()});
                const next=button(controls,'Berikutnya',()=>{slider.stepUp();draw()});
                function draw(){
                    const w=+slider.value,text=weekNotes(w),art=node('div','','pg-illustration');
                    art.innerHTML=bumpArtwork(0,w);
                    view.replaceChildren(art,node('h3','Minggu '+w+' · Trimester '+trimester(w)));
                    if(FETUS_DATA[w])note(view,FETUS_DATA[w].fruit+' · '+FETUS_DATA[w].size);
                    note(view,text[0]);note(view,text[1]);prev.disabled=w===4;next.disabled=w===40;
                }
                slider.oninput=draw;draw();
                note(wrap,'Ilustrasi tahap perkembangan. Menggeser minggu tidak mengubah HPL kamu.');
            });
            browse.prepend(icon('calendar-days'));
            const actions=card(left,'Rencana minggu ini');
            const key='pg-week-'+shift(today(),-(a.days%7));
            ['Catat perubahan yang ingin dibahas','Periksa jadwal kontrol',['','Siapkan riwayat kesehatan','Susun pertanyaan untuk pemeriksaan berikut','Periksa tas dan rencana perjalanan'][t]].forEach((x,i)=>tick(actions,key,i,x));
            primary(actions,'Tulis jurnal hari ini',()=>select(5));
        }else{
            const first=card(left,'Mulai dari satu tanggal','pg-week');
            note(first,'Setelah tanggal tersimpan, usia kehamilan, progres trimester dan rencana mingguan muncul di sini.');
            button(first,'Tulis jurnal tanpa tanggal acuan',()=>select(5));
        }
        reading(right,t);
    }
    function schedule(data){
        return change(async()=>{await api('agenda',data);loadDay(new Date())});
    }
    const visitLabels={weight:'Berat badan (kg)',pressure:'Tekanan darah (mmHg)',height:'Tinggi fundus (cm)',pulse:'Denyut jantung janin (per menit)',hb:'Hb (g/dL)',scan:'Hasil USG',medicine:'Vitamin atau obat',remarks:'Catatan bidan atau dokter',questions:'Pertanyaan untuk kunjungan berikut'};
    function visit(day){
        const key='pg-visit-'+day;
        const p=popup('Catatan kontrol · '+long(day));
        note(p,'Opsional. Salin hasil dari tenaga kesehatan. Satu rangkuman per tanggal.');
        const f=form(p,fields(visitLabels)+'<label>Kontrol berikutnya<input type="date" name="next" min="'+shift(day,1)+'" max="2099-12-31"></label>','Simpan hasil',v=>{
            if(!Object.values(v).some(x=>x.trim()))return showToast('Isi setidaknya satu bidang.');
            save(key,v);
        });
        prefill(f,val(key));
        if(val(key))del(p,key,'Hapus hasil');
    }
    async function appointments(){
        const grid=box(root,'pm-pair'),left=box(grid,'well-stack'),right=box(grid,'well-stack');
        const add=card(right,'Jadwal pemeriksaan (ANC)');
        note(add,'Ikuti jadwal dari bidan atau dokter. Pengingat tampil di Agenda Saya dan Ringkasan.');
        const f=form(add,dateField+'<label>Keperluan<input name="visit" maxlength="94" required pattern=".*\\S.*" placeholder="Kontrol kehamilan"></label>','Tambah ke agenda',({day,visit})=>{
            agendaMonth=isoMonth(day);schedule({op:'add',day,title:'ANC · '+visit.trim()});
        });
        f.day.value=today();
        button(add,'Tulis hasil pemeriksaan',()=>{if(f.day.reportValidity()&&f.day.value<=today())visit(f.day.value);else showToast('Pilih tanggal pemeriksaan yang sudah berlangsung.')});
        const cal=card(left,'Kalender kontrol'),list=card(left,'Perjalanan kontrol');
        const history=card(right,'Hasil & pertanyaan');
        const visits=keys('pg-visit-').reverse();
        if(!visits.length)note(history,'Hasil pemeriksaan tetap tersimpan saat jadwal dihapus.');
        try{
            const {items:tasks}=await api('agenda',{op:'anc'});
            if(!list.isConnected)return;
            calendar(cal,agendaMonth,[...tasks.map(x=>x.day_date),...visits.map(k=>k.slice(9))],day=>{
                f.day.value=day;f.visit.focus();
            },m=>agendaMonth=m);
            note(cal,'Pilih tanggal untuk mengisi jadwal. Hijau menandai jadwal atau hasil.');
            const next=tasks.filter(x=>!Number(x.completed)&&x.day_date>=today()).pop();
            if(next)cal.prepend(node('strong','Kontrol terdekat · '+long(next.day_date)+' · '+diff(next.day_date,today())+' hari lagi','pg-badge'));
            if(!tasks.length)note(list,'Jadwal pertama akan muncul di sini.');
            for(const x of tasks.reverse()){
                const d=x.day_date,t=trimester(weeks(d)),row=box(list,'pg-event');
                row.append(node('strong',long(d)+(t?' · Trimester '+t:'')));note(row,x.title.slice(6));
                const done=!!Number(x.completed),args={day:d,task:Number(x.id)};
                button(row,done?'Selesai · Batalkan':'Tandai selesai',()=>schedule({...args,op:'set',completed:!done}));
                if(d<=today())button(row,'Catatan',()=>visit(d));
                button(row,'Hapus',()=>{if(confirm('Hapus juga dari Agenda Saya?'))schedule({...args,op:'remove'})},'pm-delete');
            }
            for(const key of visits){
                const v=val(key),d=key.slice(9),row=box(history,'well-entry',long(d));
                for(const [field,label] of Object.entries(visitLabels))if(v[field])line(row,label,v[field]);
                button(row,'Ubah',()=>visit(d));
                if(v.next){
                    note(row,'Kontrol berikutnya · '+long(v.next));
                    if(!tasks.some(x=>x.day_date===v.next))button(row,'Masukkan ke agenda',()=>schedule({op:'add',day:v.next,title:'ANC · Kontrol lanjutan'}));
                }
            }
        }catch(e){note(list,e.message)}
    }
    function weight(){
        const base=val('pg-body'),dates=keys('pg-weight-'),last=val(dates.at(-1))?.kg;
        const stats=box(root,'well-stats');
        metric(stats,'Sebelum hamil',base?base.kg+' kg':'Belum diisi',base?'IMT awal '+(base.kg/(base.cm/100)**2).toFixed(1):'Lengkapi data awal','person');
        metric(stats,'Berat terakhir',last?last+' kg':'Belum diisi',last?long(dates.at(-1).slice(10)):'Catat berat pertama','weight-scale');
        metric(stats,'Perubahan',base&&last?((last>base.kg?'+':'')+(last-base.kg).toFixed(1)+' kg'):'Belum lengkap','Sejak sebelum hamil','chart-line');
        metric(stats,'Usia kehamilan',age()?.label||'Belum diisi',long(today()),'calendar');
        const grid=box(root,'well-grid'),left=box(grid,'well-stack'),right=box(grid,'well-stack');
        const add=card(right,'Catat berat badan');
        const f=form(add,dateField+'<label>Berat (kg)<input name="kg" type="number" min="0.1" step="0.1" max="600" required></label>','Simpan berat',({day,kg})=>save('pg-weight-'+day,{kg:Number(kg)}));
        f.day.max=f.day.value=today();
        f.day.onchange=()=>f.kg.value=val('pg-weight-'+f.day.value)?.kg??'';
        f.day.onchange();note(add,'Satu catatan per tanggal. Pilih Ubah untuk memperbaruinya.');
        const plot=card(left,'Perjalanan berat badan · kg');
        const t=trimester(weeks(today()));
        chips(plot,['Semua','7 hari','30 hari','TM 1','TM 2','TM 3'],weightRange,i=>{weightRange=i;draw()});
        const graph=box(plot,'pg-plot');
        function draw(){
            graph.replaceChildren();
            plot.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',weightRange===i));
            const chosen=dates.filter(k=>{
                const d=k.slice(10);
                return !weightRange||(weightRange<3?diff(today(),d)<[0,7,30][weightRange]:trimester(weeks(d))===weightRange-2);
            });
            if(!chosen.length){
                const empty=box(graph,'pg-empty');
                empty.append(icon('weight-scale'));
                note(empty,weightRange>=3&&!t?'Lengkapi tanggal di Ringkasan untuk melihat trimester.':'Grafik akan muncul setelah ada pengukuran pada periode ini.');
                button(empty,dates.length?'Catat berat':'Catat berat badan pertamamu',()=>f.kg.focus());
            }else{
                chart(graph,chosen.map(k=>k.slice(10)),chosen.map(k=>val(k).kg),'kg');
                if(chosen.length<=14)graph.querySelector('svg').style.minWidth='0';
            }
        }
        draw();
        const c=card(right,'IMT sebelum hamil','well-group');
        const initial=form(c,'<label>Tinggi badan (cm)<input name="cm" type="number" min="1" max="300" step=".1" required></label><label>Berat awal (kg)<input name="kg" type="number" min=".1" max="600" step=".1" required></label>','Simpan data awal',v=>save('pg-body',{cm:+v.cm,kg:+v.kg}));
        prefill(initial,base);if(base)del(c,'pg-body');
        const list=card(left,'Riwayat pengukuran');
        button(list,'Catat pola makan di jurnal',()=>diaryEntry(today()));
        for(const k of dates.reverse()){
            const d=k.slice(10),row=line(list,long(d),val(k).kg+' kg');
            button(row,'Ubah',()=>{f.day.value=d;f.day.onchange();f.kg.focus()});del(row,k);
        }
        reading(left,t);
    }
    function movements(){
        const grid=box(root,'pm-pair'),left=box(grid,'well-stack'),right=box(grid,'well-stack');
        const c=card(left,'Sesi gerakan','pg-session');
        note(c,'Kenali pola si kecil. Tidak ada target angka di sini.');
        const plus=button(c,'',tap,'pg-tap');plus.ariaLabel='Tambah gerakan';
        const number=node('strong','0');number.ariaLive='polite';
        plus.append(icon('shoe-prints'),number,node('span','Ketuk saat bayi bergerak'));
        const time=node('strong','','pg-time');c.append(time);
        const start=button(c,'Mulai sesi',begin);
        const undo=button(c,'Batalkan ketukan',()=>{session.taps.pop();sync()});
        const input=node('textarea','');input.maxLength=500;input.placeholder='Kondisi ibu atau catatan sesi (opsional)';input.ariaLabel='Catatan sesi';
        input.value=session?.note||'';input.oninput=()=>{if(session)session.note=input.value};c.append(input);
        const finish=primary(c,'Simpan sesi',()=>{
            const d=new Date(session.start);
            save('pg-move-'+Date.now(),{...session,count:session.taps.length,day:dateKey(d),minutes:d.getHours()*60+d.getMinutes()});
        });
        button(c,'Buang sesi',()=>{if(session&&confirm('Buang sesi yang belum disimpan?')){session=null;render()}});
        note(c,'Simpan sebelum memuat ulang halaman. Sesi yang belum disimpan akan hilang.');
        const taps=node('p','','pg-taps');c.append(taps);
        function begin(){session={start:Date.now(),taps:[],note:input.value};sync()}
        function tap(){
            if(!session)begin();
            session.taps.push(Date.now());sync();
            if(!matchMedia('(prefers-reduced-motion: reduce)').matches)plus.animate([{transform:'scale(.96)'},{transform:'scale(1)'}],240);
        }
        function tickTime(){
            const secs=session?Math.max(0,Math.floor((Date.now()-session.start)/1000)):0;
            time.textContent=[Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,'0')).join(':');
        }
        function sync(){
            const n=session?.taps.length||0;
            number.textContent=n;start.hidden=!!session;finish.disabled=undo.disabled=!n;plus.disabled=n>=999;
            taps.textContent=session?.taps.map(clock).join(' · ')||'Ketukan pertama juga bisa memulai sesi.';
            tickTime();
        }
        sync();timerId=setInterval(tickTime,1000);
        const plot=card(right,'Riwayat gerakan');
        const sessions=keys('pg-move-').reverse();
        chips(plot,['7 hari','30 hari'],moveRange===7?0:1,i=>{moveRange=i?30:7;render()});
        const days=Array.from({length:moveRange},(_,i)=>shift(today(),i+1-moveRange));
        const counts=days.map(day=>sessions.filter(k=>val(k).day===day).reduce((s,k)=>s+val(k).count,0)||null);
        if(counts.some(Boolean))chart(plot,days,counts,'gerakan');
        note(plot,'Jumlah ketukan yang dicatat per hari. Hari tanpa sesi dibiarkan kosong. Durasi pengamatan bisa berbeda.');
        const history=card(right,'Sesi tersimpan');
        if(!sessions.length)note(history,'Setelah disimpan, waktu dan catatan tiap sesi muncul di sini.');
        for(const k of sessions){
            const v=val(k),end=Number(k.slice(8)),hour=v.start?Math.floor(v.minutes/60):new Date(end).getHours();
            const part=hour<5?'Dini hari':hour<11?'Pagi':hour<15?'Siang':hour<18?'Sore':'Malam';
            const row=box(history,'well-entry',long(v.day)+' · '+part);
            line(row,clock(v.start||end),v.count+' gerakan');
            if(v.taps){
                const details=node('details','');
                details.append(node('summary','Durasi '+Math.floor((end-v.start)/1000)+' detik · Lihat ketukan'),node('p',v.taps.map(clock).join(' · ')));row.append(details);
            }
            if(v.note)note(row,v.note);del(row,k);
        }
        button(history,'Cetak riwayat / PDF',()=>printSection(history,'Sesi gerakan bayi'));
    }
    const groups=[
        ['Ibu','person-dress',[3,4,5,6,'Baju menyusui','Bra menyusui','Sandal','Handuk']],
        ['Bayi','baby',[7,8,9,'Topi','Kain bedong','Baju pulang','Kain lap']],
        ['Dokumen','folder-open',[0,1,2,'Surat rujukan bila ada','Salinan kartu keluarga','Berkas pendaftaran']],
        ['Pendamping','people-group',[10,11,'Pakaian ganti','Dompet','Perlengkapan mandi','Botol minum','Alas kaki']],
        ['Kebersihan','droplet',['Tisu','Sabun','Sikat gigi','Pasta gigi','Kantong pakaian kotor','Sisir','Kantong sampah']],
        ['Tambahan','bag-shopping',['Tas kecil','Bantal','Kacamata bila perlu','Botol air','Pena','Buku catatan','Kabel cadangan']]
    ];
    const birthFields={place:'Tempat persalinan',provider:'Bidan atau dokter',partner:'Pendamping',ride:'Transportasi',phone:'Nomor kontak darurat',wishes:'Preferensi persalinan',feeding:'Rencana menyusui',questions:'Pertanyaan untuk tenaga kesehatan',cover:'Administrasi BPJS atau asuransi'};
    function birth(){
        const v=val('pg-birth'),extra=val('pg-extra')||[];
        const total=42+extra.length,ready=(val('pg-bag')||[]).length+extra.filter(x=>x.ready).length;
        const head=card(root,'Persiapan hari kelahiran','pg-birth');
        line(head,'Tas persalinan',ready+' dari '+total);
        bar(head,ready,total);
        const a=age();
        if(a)note(head,'HPL '+long(a.hpl)+(a.days<280?' · '+(280-a.days)+' hari lagi':' · Hubungi tenaga kesehatan'));
        if(v?.phone&&/^[+0-9 ()-]+$/.test(v.phone.trim())){
            const link=node('a','Telepon kontak darurat · '+v.phone,'pg-badge');link.href='tel:'+v.phone.replace(/[^0-9+]/g,'');head.append(link);
        }
        chips(head,['Isi tas','Rencana & biaya','Kontraksi'],birthPage,i=>{birthPage=i;render()});
        if(birthPage===1){
            const grid=box(root,'pm-pair'),plan=card(grid,'Pilihan keluarga'),fund=card(grid,'Dana persalinan','well-group');
            const input=(name,label)=>'<label>'+label+' (Rp)<input name="'+name+'" type="number" min="0" max="1000000000000" value="0" required></label>';
            const f=form(plan,fields(birthFields)+input('supplies','Anggaran perlengkapan')+input('reserve','Dana darurat'),'Simpan rencana',data=>{
                data.supplies=+data.supplies;data.reserve=+data.reserve;save('pg-birth',data);
            });
            prefill(f,v);if(v)del(plan,'pg-birth');
            if(balance){
                line(fund,'Target dari Promil',money(balance.target));line(fund,'Tabungan',money(balance.saved));
                line(fund,'Kekurangan target',money(Math.max(0,balance.target-balance.saved)));
                bar(fund,balance.saved,balance.target);
            }else note(fund,'Saldo muncul setelah anggaran di Ruang Promil diatur dan fitur aktif.');
            if(v){line(fund,'Perlengkapan',money(v.supplies));line(fund,'Dana darurat',money(v.reserve))}
            note(fund,'Anggaran tambahan ditampilkan terpisah. Saldo diperbarui saat Ruang Kehamilan dibuka.');
            if(typeof goPromil==='function')button(fund,'Atur tabungan di Promil',()=>goPromil(3));
            return;
        }
        if(birthPage===2){
            const c=card(root,'Menjelang persalinan');
            note(c,'Kontraksi yang makin panjang, kuat, dan sering bisa menandai awal persalinan. Hubungi bidan atau dokter jika ragu. Jika ketuban pecah, segera hubungi tenaga kesehatan.');
            const timer=el('contraction-toggle-btn');
            if(timer&&!timer.closest('[hidden]')){
                primary(c,'Buka timer kontraksi',()=>{switchTab('tools');timer.scrollIntoView({block:'center'})});
                for(const x of user.history.kontraksi)line(c,new Date(x.data.start).toLocaleString('id-ID'),formatSecondsMMSS(x.data.seconds));
            }else note(c,'Timer sedang dinonaktifkan.');
            return;
        }
        const grid=box(root,'pm-pair');let index=12;
        for(const [i,[title,name,labels]] of groups.entries()){
            const c=card(grid,title,'well-group pg-bag tone-'+i);c.firstChild.prepend(icon(name));
            const ids=labels.map(x=>typeof x==='number'?x:index++);
            bar(c,ids.filter(n=>val('pg-bag')?.includes(n)).length,ids.length);
            labels.forEach((x,j)=>tick(c,'pg-bag',ids[j],bag[ids[j]]||x));
        }
        const custom=card(root,'Tambahan pribadi');
        extra.forEach((x,i)=>{
            const row=box(custom,'pm-row');
            checkRow(row,x.title,x.ready,on=>save('pg-extra',extra.map((a,j)=>i===j?{...a,ready:on}:a)));
            button(row,'Hapus',()=>save('pg-extra',extra.filter((_,j)=>j!==i)),'pm-delete');
        });
        if(extra.length<50)form(custom,'<label>Nama barang<input required maxlength="70" name="title"></label>','Tambah barang',x=>{
            if(x.title.trim())save('pg-extra',[...extra,{title:x.title.trim(),ready:false}]);
        });
    }
    const scales={
        mood:['Suasana hati','Senang','Tenang','Cemas','Sedih','Lelah'],
        sleep:['Kualitas tidur','Nyenyak','Cukup','Sering terbangun','Sulit tidur','Kurang tidur'],
        nausea:['Mual atau muntah','Tidak ada','Mual','Muntah','Keduanya','Lainnya'],
        appetite:['Nafsu makan','Baik','Biasa','Menurun','Meningkat','Berubah-ubah']
    };
    const diaryFields={symptoms:'Keluhan fisik',vitamin:'Vitamin',activity:'Aktivitas fisik',food:'Pola makan',letter:'Pesan untuk si kecil'};
    function diaryEntry(day){
        const key='pg-diary-'+day,p=popup('Jurnal · '+long(day));
        const options=Object.entries(scales).map(([name,list])=>'<label>'+list[0]+'<select name="'+name+'">'+list.map((s,i)=>'<option value="'+i+'">'+(i?s:'Lewati')+'</option>').join('')+'</select></label>').join('');
        const f=form(p,options+'<label>Air putih (gelas)<input name="water" type="number" min="0" max="100"></label>'+fields(diaryFields),'Simpan jurnal',v=>{
            for(const k in scales)v[k]=+v[k];
            if(v.water!=='')v.water=+v.water;
            if(v.water===''&&!Object.values(v).some(Boolean))return showToast('Isi minimal satu bidang.');
            diaryMonth=isoMonth(day);save(key,v);
        });
        prefill(f,val(key));if(val(key))del(p,key);
    }
    function diary(){
        const grid=box(root,'pm-pair'),left=box(grid,'well-stack'),right=box(grid,'well-stack');
        const dates=keys('pg-diary-').map(k=>k.slice(9));
        const c=card(left,'Catatan harian','pg-journal');
        primary(c,'Isi jurnal hari ini',()=>diaryEntry(today()));
        calendar(c,diaryMonth,dates,diaryEntry,m=>diaryMonth=m,true);
        note(c,'Pilih tanggal untuk menambah atau mengubah catatan.');
        const summary=card(right,'7 hari terakhir');
        const days=Array.from({length:7},(_,i)=>shift(today(),i-6));
        const values=days.map(d=>val('pg-diary-'+d));
        line(summary,'Hari tercatat',values.filter(Boolean).length+' dari 7');
        for(const [field,label] of [['activity','Aktivitas'],['vitamin','Vitamin'],['sleep','Tidur'],['food','Pola makan']]){
            const r=box(summary,'pg-habit');r.append(node('span',label));
            values.forEach((v,i)=>{
                const dot=node('small',fmt(days[i],{day:'numeric'}),v?.[field]?'filled':'');
                dot.title=long(days[i])+(v?.[field]?' · tercatat':' · belum diisi');r.append(dot);
            });
        }
        note(summary,'Hijau berarti ada catatan pada tanggal tersebut.');
        const water=values.map(v=>v?.water);
        if(water.some(Number.isFinite)){summary.append(node('h4','Air putih · gelas'));chart(summary,days,water,'gelas')}
        const album=card(left,'Foto perjalanan','well-group');
        note(album,'Foto disimpan terenkripsi di browser perangkat ini saja. Simpan foto asli karena data hilang bila penyimpanan browser dihapus. Kunci album tidak dapat dipulihkan.');
        button(album,'Buka album pribadi',()=>openBumpAlbum(popup('Album pribadi'),user.login));
        const list=card(right,'Riwayat jurnal');
        if(!dates.length)note(list,'Mulai dengan suasana hati atau tulis pesan untuk si kecil.');
        for(const d of dates.reverse()){
            const v=val('pg-diary-'+d),row=node('details','');
            row.append(node('summary',long(d)+(v.mood?' · '+scales.mood[v.mood]:'')));
            for(const [k,a] of Object.entries(scales))if(v[k])line(row,a[0],a[v[k]]);
            if(v.water!=='')line(row,'Air putih',v.water+' gelas');
            for(const [k,label] of Object.entries(diaryFields))if(v[k])line(row,label,v[k]);
            button(row,'Ubah',()=>diaryEntry(d));list.append(row);
        }
    }
    function printSection(section,title){
        const out=popup('Pratinjau');
        const preview=box(out,'pg-print',title);
        for(const row of section.querySelectorAll('.well-entry')){
            const copy=row.cloneNode(true);
            copy.querySelectorAll('button').forEach(b=>b.remove());
            copy.querySelectorAll('details').forEach(d=>d.open=true);
            preview.append(copy);
        }
        if(preview.childElementCount===1)return note(preview,'Belum ada data untuk dicetak.');
        primary(out,'Cetak / Simpan PDF',()=>{
            const doc=preview.cloneNode(true);doc.id='pg-paper';document.body.append(doc);
            dialog.close();window.print();doc.remove();
        });
    }
    function reportPicker(){
        const p=popup('Laporan kehamilan');
        const month=node('input','');month.type='month';month.value=isoMonth(today());month.max=month.value;month.min='2000-01';month.ariaLabel='Bulan laporan';p.append(month);
        note(p,'Pilih data yang ingin dicetak. Foto dan pesan untuk si kecil tetap pribadi.');
        const selection=new Set();
        ['Hasil kontrol & pertanyaan','Berat badan','Gerakan & catatan sesi','Jurnal tanpa pesan pribadi'].forEach((label,i)=>checkRow(p,label,false,on=>on?selection.add(i):selection.delete(i)));
        primary(p,'Lihat pratinjau',()=>{
            if(!selection.size||!month.value||!month.reportValidity())return showToast('Pilih bulan dan isi laporan.');
            const section=node('div','');
            for(const i of selection)for(const k of keys(['pg-visit-','pg-weight-','pg-move-','pg-diary-'][i])){
                const v=val(k),d=i===2?v.day:k.slice(-10);
                if(isoMonth(d)!==month.value)continue;
                const row=box(section,'well-entry',['Kontrol','Berat badan','Gerakan','Jurnal'][i]+' · '+long(d));
                if(i===0)for(const [field,label] of Object.entries({...visitLabels,next:'Kontrol berikutnya'}))if(v[field])line(row,label,v[field]);
                if(i===1)line(row,'Berat',v.kg+' kg');
                if(i===2){line(row,clock(v.start||+k.slice(8)),v.count+' gerakan');if(v.note)note(row,v.note)}
                if(i===3){
                    for(const [key,options] of Object.entries(scales))if(v[key])line(row,options[0],options[v[key]]);
                    if(v.water!=='')line(row,'Air putih',v.water+' gelas');
                    for(const [key,label] of Object.entries(diaryFields))if(key!=='letter'&&v[key])line(row,label,v[key]);
                }
            }
            printSection(section,'Ruang Kehamilan · '+fmt(month.value+'-01',{month:'long',year:'numeric'}));
        });
    }
    function select(i){tab=i;status.textContent='';render()}
    function render(){
        clearInterval(timerId);
        nav.replaceChildren();root.replaceChildren();
        tabs.forEach((t,i)=>{
            const b=button(nav,t,()=>select(i));b.prepend(icon(icons[i]));b.setAttribute('aria-pressed',tab===i);
        });
        const a=age(),valid=trimester(a?.week??null);
        el('pg-kicker').textContent='RUANG KEHAMILAN  /  '+long(today());
        el('pg-title').textContent=tab===0&&valid?'Hai '+(user.name||'Ibu')+', usia kehamilanmu '+a.label:titles[tab];
        el('pg-sub').textContent=['Ikuti perkembangan si kecil, minggu demi minggu.','Simpan jadwal, hasil pemeriksaan, dan pertanyaan untuk bidan.','Lihat perubahan dari satu pengukuran ke pengukuran berikutnya.','Catat gerakan dan kenali pola si kecil.','Siapkan kebutuhan ibu, bayi, dan pendamping.','Bagaimana harimu, Bu?'][tab];
        el('pg-art').innerHTML=bumpArtwork(tab,valid?a.week:null);
        const alert=box(root,'pg-safety');
        const detail=node('details','');
        detail.append(node('summary','Tanda bahaya · Kapan harus segera mencari pertolongan?'));
        note(detail,'Jika terjadi perdarahan, ketuban keluar, nyeri perut hebat, kejang, sakit kepala berat atau gerakan bayi berubah, segera hubungi tenaga kesehatan atau ke IGD.');
        alert.append(detail);
        if(tab===3)alert.prepend(node('strong','Gerak bayi berkurang, berhenti atau berubah dari biasanya? Segera hubungi tenaga kesehatan atau ke IGD. Jangan menunggu hitungan selesai.'));
        [overview,appointments,weight,movements,birth,diary][tab]();
        const foot=box(root,'pm-row pg-footer');
        foot.append(node('small','Catatan pribadi untuk dibahas saat konsultasi. Gunakan perangkat tepercaya.'));
        button(foot,'Laporan bulanan / PDF',reportPicker).prepend(icon('file-pdf'));
    }
    const init=()=>{if(user?.history&&user.audience==='Ibu Hamil')load()};
    document.addEventListener('member-ready',init);init();
    return {async open(){if(busy)return;nav.replaceChildren();root.replaceChildren();status.textContent='Memuat…';if(await load())select(0)}};
})();
