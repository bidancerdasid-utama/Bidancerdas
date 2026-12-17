'use strict';
// Dates represent local calendar days. UTC arithmetic avoids daylight-saving shifts.
function pmCycle(starts,today,irregular,manual=null){
    const stamp=s=>Date.parse(s+'T00:00:00Z')/86400000;
    const plus=(s,n)=>new Date((stamp(s)+n)*86400000).toISOString().slice(0,10);
    const recent=starts.filter(s=>s<=today).sort().slice(-7);
    const last=recent.at(-1);
    const lengths=recent.slice(1).map((s,i)=>stamp(s)-stamp(recent[i]));
    const mean=lengths.length?Math.round(lengths.reduce((a,b)=>a+b)/lengths.length):manual;
    const result={day:last?stamp(today)-stamp(last)+1:null,mean};
    if(irregular||lengths.some(n=>n<26||n>32))
        return {...result,blocked:true,reason:'Mode catatan. Estimasi disembunyikan untuk siklus tidak teratur atau di luar rentang fitur.'};
    if(lengths.length<3&&(!last||!Number.isInteger(manual)||manual<26||manual>32))return {...result,reason:'Hitung sekarang jika panjang siklus diketahui. Estimasi otomatis tersedia setelah empat tanggal mulai haid.'};
    if(result.day>mean)return {...result,reason:'Siklus perkiraan sudah lewat. Gunakan tanggal mulai haid terbaru jika sudah terjadi.'};
    // Cycle day 1 is the start date. Calendar assumption: ovulation on cycle day length minus 14.
    return {...result,next:plus(last,mean),ov:plus(last,mean-15),first:plus(last,mean-20)};
}

function goPromil(tab=0){
    switchTab('promil');
    el('page-title').textContent='Ruang Promil';
    promil.open(tab);
}
const promil=(()=>{
    const {today,date,fmt,long,box,button,line,bar,colors,metric,donut,chart}=wellness;
    const money=x=>'Rp'+x.toLocaleString('id-ID');
    const tabs=['Siklus','Jurnal','Persiapan','Keuangan','Laporan'];
    const intros=['Pilih tanggal untuk mencatat haid atau mengisi jurnal.','Lihat perubahan dari hari ke hari.','Tandai langkah yang sudah kamu bahas atau lakukan.','Pisahkan biaya promil dari tabungan persalinan.','Pilih isi yang ingin kamu bawa ke sesi konsultasi.'];
    const fields={
        mucus:['Lendir serviks','Kering','Lengket','Seperti krim','Encer','Seperti putih telur'],
        lh:['Tes ovulasi','Positif','Negatif','Belum tes'],
        test:['Testpack','Positif','Negatif','Samar','Belum tes'],
        intimacy:['Hubungan intim (opsional)','Ya','Tidak'],
        mood:['Suasana hati','Senang','Tenang','Cemas','Sedih','Lelah']
    };
    const symptoms=['Kram','Kembung','Sakit kepala','Mual','Payudara sensitif','Mudah lelah'];
    const groups=[
        ['Kesehatan calon ibu','Siapkan riwayat kesehatan','Bahas obat dan suplemen dengan tenaga kesehatan'],
        ['Kesehatan pasangan','Catat riwayat kesehatan pasangan','Diskusikan kebiasaan merokok dan alkohol'],
        ['Pemeriksaan','Tanyakan kebutuhan cek Hb, golongan darah dan rhesus','Bahas risiko infeksi dan kebutuhan tes, termasuk TORCH bila ada indikasi'],
        ['Vaksin & suplemen','Bawa riwayat imunisasi dan tanyakan kebutuhan vaksin tetanus','Diskusikan asam folat sebelum hamil'],
        ['Kebiasaan harian','Rencanakan menu keluarga','Atur waktu tidur dan aktivitas fisik'],
        ['Kesiapan emosional','Bicarakan harapan bersama pasangan','Tentukan orang yang bisa dihubungi untuk dukungan'],
        ['Biaya','Susun anggaran konsultasi dan tes','Tentukan target tabungan persalinan'],
        ['Kunjungan','Tulis pertanyaan untuk bidan atau dokter','Catat tanggal konsultasi di agenda']
    ];
    const cats={consult:'Konsultasi',lab:'Laboratorium',vitamin:'Vitamin',transport:'Transportasi',care:'Perawatan',other:'Lainnya'};
    let items,loading,busy=false,tab=0,selected,month;
    const val=k=>items[k]?.value;
    const entries=prefix=>Object.keys(items).filter(k=>k.startsWith(prefix)).sort().reverse();
    const root=()=>el('pm-content');
    async function load(){
        if(!loading)loading=api('promil').then(r=>{items=r.items;summary()}).catch(err=>{
            loading=null;el('pm-status').textContent=err.message+' Buka lagi Ruang Promil untuk mencoba ulang.';
        });
        await loading;
    }
    async function store(key,value){
        if(busy)return;
        busy=true;
        const dialog=el('pm-modal');
        const rev=items[key]?.rev||'';
        el('pm-status').textContent='Menyimpan…';
        el('pm-form').inert=true;
        root().inert=true;
        try{
            const r=await api('promil',{op:value===null?'delete':'save',key,rev,value});
            if(key==='irregular'||key.startsWith('period-')){preview=null;highlight=''}
            if(value===null)delete items[key];
            else items[key]={value,rev:r.rev};
            if(key.startsWith('log-'))drafts.delete(key.slice(4));
            if(dialog.open)dialog.close();
            el('pm-status').textContent=value===null?'Catatan dihapus.':preview?'Catatan tersimpan. Simulasi tetap sementara.':'Tersimpan.';
            summary();render();
        }catch(err){
            el('pm-status').textContent=err.message;
            if(dialog.open)report(err);else render();
        }finally{busy=false;root().inert=false;el('pm-form').inert=false}
    }
    function remove(key){
        if(confirm('Hapus catatan ini dari akunmu?'))store(key,null);
    }
    function cycle(){
        return pmCycle(entries('period-').map(k=>k.slice(7)),today(),val('irregular')?.on);
    }
    function summary(){
        const home=el('pm-summary');
        if(!['Program Hamil','Pasangan Muda'].includes(user.audience))return;
        home.hidden=false;home.replaceChildren();
        const c=cycle();
        const r=box(home,'pm-row');
        r.append(node('h2','Ruang Promil'));
        button(r,'Catat hari ini',()=>{journalDay=today();goPromil(1)},'pm-primary');
        const cards=box(home,'pm-tiles');
        for(const [i,label,info] of [
            [0,'Hari siklus',c.day?'Hari '+c.day:'Catat haid'],
            [0,'Perkiraan subur',c.ov?fmt(c.first)+' sampai '+fmt(c.ov):'Lihat kalender'],
            [2,'Persiapan',(val('checks')||[]).length+' dari 16'],
            [3,'Keuangan','Buka anggaran']
        ])button(cards,label,()=>goPromil(i)).append(node('strong',info));
        if(c.ov)home.append(node('p','Est. haid berikutnya '+long(c.next)+'. Kalender tidak memastikan ovulasi. Jangan gunakan untuk kontrasepsi.'));
        home.append(node('p',val('log-'+today())?'Jurnal hari ini sudah terisi':'Jurnal hari ini belum diisi'));
        const logs=entries('log-').filter(k=>val(k).temp);
        if(logs.length)button(home,'Suhu terakhir · '+val(logs[0]).temp+' °C · '+fmt(logs[0].slice(4))+' · Lihat grafik',()=>goPromil(1));
        el('focus-copy').textContent='Pantau siklus, isi jurnal, dan siapkan rencana bersama pasangan.';
        el('focus-link').textContent='Buka Ruang Promil';
        el('focus-link').onclick=()=>goPromil();
    }
    function render(){
        phaseShortcut('promil',tab===1?'journal':'promil');
        root().replaceChildren();
        el('pm-heading').textContent=['Kalender siklus','Jurnal harian','Persiapan kehamilan','Keuangan keluarga','Laporan bulanan'][tab];
        el('pm-intro').textContent=intros[tab];
        const nav=el('pm-nav');nav.replaceChildren();
        tabs.forEach((title,i)=>{
            const b=button(nav,title,()=>open(i));
            b.prepend(portalSymbol(['agenda','ebooks','checklist','wallet','articles'][i]));
            b.setAttribute('aria-pressed',tab===i);
        });
        [calendar,journal,checklist,finance,monthly][tab]();
    }
    async function open(i){
        tab=i;el('pm-status').textContent='';
        if(!selected){selected=today();month=selected.slice(0,7)}
        await load();if(items)render();
    }
    function modal(title,html,submit){
        const form=el('pm-form');
        // Templates contain only fixed labels. User values are assigned through DOM properties.
        form.innerHTML='<h2>'+title+'</h2>'+html+'<button class="pm-primary">Simpan</button>';
        button(form,'Batal',()=>el('pm-modal').close());
        form.onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(form)),form)};
        el('pm-modal').showModal();
        return form;
    }
    function dateInput(name,label){
        return '<label>'+label+'<input type="date" name="'+name+'" min="2000-01-01" max="'+today()+'" '+(name==='end'?'':'required')+'></label>';
    }
    function period(start){
        const form=modal('Catat haid',dateInput('start','Hari pertama')+dateInput('end','Hari terakhir (opsional)'),({start,end})=>{
            if(end&&end<start)return showToast('Tanggal selesai mendahului hari pertama.');
            const key='period-'+start;
            if(!form.elements.start.readOnly&&val(key))return showToast('Tanggal ini sudah ada. Pilih Ubah di riwayat.');
            if(entries('period-').some(k=>k!==key&&k.slice(7)<=(end||start)&&(val(k).end||k.slice(7))>=start))
                return showToast('Tanggal bertumpuk dengan riwayat haid lain.');
            selected=start;month=start.slice(0,7);store(key,{end});
        });
        form.elements.start.value=start||selected;
        form.elements.start.readOnly=!!start;
        form.elements.end.value=val('period-'+start)?.end||'';
    }
    // Quick estimates stay in memory and never create period records.
    let preview=null,highlight='';
    function focusAt(target){
        target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'center',behavior:'instant'});
    }
    function jumpTo(day,key){
        selected=day;month=day.slice(0,7);highlight=key;
        render();
        focusAt(el('pm-result'));
    }
    function calculate(){
        const latest=entries('period-')[0];
        const start=preview?.start||latest?.slice(7)||'';
        const end=latest&&val(latest).end;
        const form=modal('Hitung masa subur',
            '<p>Hitungan sementara. Riwayat haid tidak berubah.</p>'+
            dateInput('start','Hari pertama haid terakhir')+
            '<div class="pm-pair"><label>Lama haid (hari)<input name="bleed" type="number" min="1" max="32" required></label>'+
            '<label>Panjang siklus (hari)<input name="lengthDays" type="number" min="1" placeholder="Jika tahu"></label></div>'+
            '<p>Hitung dari hari pertama haid sampai sehari sebelum haid berikutnya. Kosongkan jika belum tahu.</p>'+
            '<label>Pola siklus<select name="pattern" required><option value="">Pilih kondisi</option><option value="yes">Teratur</option><option value="no">Tidak teratur</option><option value="unknown">Belum tahu</option></select></label>'+
            '<p id="pm-warning" role="alert"></p>',data=>{
                const warn=msg=>{el('pm-warning').textContent=msg};
                const n=Number(data.lengthDays),bleed=Number(data.bleed);
                if(data.pattern!=='yes'||!n){
                    preview=null;el('pm-status').textContent='';render();
                    return warn('Estimasi perlu siklus teratur dan panjang siklus yang diketahui. Gunakan jurnal untuk mencatat perubahan.');
                }
                if(!Number.isInteger(n)||n<26||n>32)return warn('Kalkulator ini hanya menampilkan estimasi untuk siklus 26 sampai 32 hari.');
                const current=cycle();
                if(current.blocked||current.ov)return warn('Gunakan ringkasan dari riwayat atau periksa pengaturan siklus.');
                if(latest&&data.start<latest.slice(7))return warn('Ada catatan haid yang lebih baru. Gunakan tanggal terakhir.');
                const result=pmCycle([data.start],today(),false,n);
                if(!result.ov)return warn(result.reason);
                if(bleed>result.day)return warn('Isi jumlah hari haid yang sudah berlangsung hingga hari ini.');
                if(bleed>=n-19)return warn('Durasi haid bertumpuk dengan rentang perkiraan. Periksa kembali data atau konsultasikan dengan tenaga kesehatan.');
                preview={...result,start:data.start,bleed};
                el('pm-status').textContent='Simulasi ini tidak disimpan ke riwayat.';
                el('pm-modal').close();
                jumpTo(result.first,'subur');
            });
        form.querySelector('.pm-primary').textContent='Hitung masa subur';
        form.elements.start.value=start;
        form.elements.bleed.value=preview?.bleed||(end?Math.round((date(end)-date(start))/86400000)+1:'');
        form.elements.lengthDays.value=preview?.mean||'';
        if(preview)form.elements.pattern.value='yes';
        form.elements.start.onchange=()=>{form.elements.bleed.value=''};
    }
    function showMarker(key,c){
        if(key==='haid')return focusAt(el('pm-periods'));
        if(key==='dot')return goPromil(1);
        if(key==='current'){
            selected=today();month=selected.slice(0,7);highlight='';render();
            return focusAt(root().querySelector('[aria-current=date]'));
        }
        if(!c.ov){
            if(c.blocked)return focusAt(el('pm-reason'));
            return calculate();
        }
        jumpTo(({subur:c.first,ov:c.ov,next:c.next})[key],key);
    }
    function forecast(c){
        const panel=box(root(),'pm-card pm-result');
        panel.id='pm-result';
        const head=box(panel,'pm-row');
        head.append(node('h3',preview?'Estimasi sementara':'Estimasi dari riwayat'));
        if(preview){
            button(head,'Ubah hitungan',calculate);
            button(head,'Tutup simulasi',()=>{preview=null;highlight='';el('pm-status').textContent='';selected=today();month=selected.slice(0,7);render()});
        }
        const tiles=box(panel,'pm-estimates');
        for(const [kind,label,info] of [
            ['subur','Perkiraan masa subur',long(c.first)+' sampai '+long(c.ov)],
            ['ov','Est. ovulasi',long(c.ov)],
            ['next','Est. haid berikutnya',long(c.next)]
        ]){
            const tile=button(tiles,label,()=>showMarker(kind,c),kind);
            tile.append(node('strong',info));tile.setAttribute('aria-pressed',highlight===kind);
        }
        panel.append(node('p',(c.ov<today()?'Rentang subur perkiraan sudah lewat. ':'')+
            'Estimasi tidak memastikan ovulasi. Jangan gunakan untuk kontrasepsi.'));
    }
    function ring(side,c){
        const latest=entries('period-')[0];
        const bleed=preview?.bleed||(latest&&val(latest).end?Math.round((date(val(latest).end)-date(latest.slice(7)))/86400000)+1:1);
        const dial=box(side,'pm-dial');
        const day=button(dial,'Hari siklus',()=>showMarker('current',c),'pm-center');
        day.append(node('strong',c.day));day.ariaLabel='Hari siklus '+c.day+', lihat hari ini';
        for(let i=1;i<=c.mean;i++){
            const kind=i<=bleed?'haid':i===c.mean-14?'ov':i>=c.mean-19&&i<c.mean-14?'subur':'';
            const start=preview?.start||latest.slice(7);
            const d=date(start);d.setDate(d.getDate()+i-1);
            const tick=button(dial,'',()=>{
                selected=dateKey(d);month=selected.slice(0,7);render();
                focusAt(root().querySelector('.pm-days [aria-pressed=true]'));
            },'pm-tick-day '+kind);
            tick.ariaLabel='Hari ke-'+i+', '+long(dateKey(d));
            tick.style.setProperty('--angle',(i-1)*360/c.mean+'deg');
            if(i===c.day)tick.classList.add('pm-now');
            dial.append(tick);
        }
        const nav=box(side,'pm-legend');
        for(const [kind,label] of [['subur','Masa subur'],['ov','Ovulasi'],['next','Haid berikutnya']])
            button(nav,label,()=>showMarker(kind,c),kind);
        line(side,preview?'Panjang siklus input':'Rata-rata siklus',c.mean+' hari');
        if(preview)line(side,'Lama haid',bleed+' hari');
    }
    function calendar(){
        const actual=cycle();
        if(actual.blocked||actual.ov||preview?.next<=today())preview=null;
        const c=preview||actual;
        if(c.ov)forecast(c);
        else{
            const intro=box(root(),'pm-card pm-intro');
            intro.id='pm-reason';
            intro.append(node('h3',c.blocked?'Prediksi disembunyikan':'Kapan perkiraan masa suburku?'),node('p',c.reason));
            if(!c.blocked)button(intro,'Hitung masa subur',calculate,'pm-primary');
            else intro.classList.add('pm-note');
        }
        const periods=entries('period-');
        const grid=box(root(),'pm-grid');
        const card=box(grid);
        const head=box(card,'pm-row');
        function shift(n){
            const d=date(month+'-01');d.setMonth(d.getMonth()+n);
            if(d.getFullYear()<2000||d.getFullYear()>2099)return;
            month=dateKey(d).slice(0,7);selected=month===today().slice(0,7)?today():month+'-01';render();
        }
        button(head,'‹',()=>shift(-1)).ariaLabel='Bulan sebelumnya';
        const pick=box(head,'pm-month');
        pick.append(node('h3',fmt(month+'-01',{month:'long',year:'numeric'})));
        const jump=node('input','');
        jump.type='month';jump.min='2000-01';jump.max='2099-12';jump.value=month;
        jump.ariaLabel='Pilih bulan kalender';
        jump.onchange=()=>{
            if(!/^20\d\d-(0[1-9]|1[012])$/.test(jump.value))return;
            month=jump.value;shift(0);
        };
        pick.append(jump);
        button(head,'›',()=>shift(1)).ariaLabel='Bulan berikutnya';
        const days=box(card,'pm-days');
        for(const day of ['Sen','Sel','Rab','Kam','Jum','Sab','Min'])days.append(node('span',day));
        const first=date(month+'-01');
        for(let i=0;i<(first.getDay()+6)%7;i++)days.append(node('span',''));
        for(let i=1;i<=31;i++){
            const d=month+'-'+String(i).padStart(2,'0');
            if(dateKey(date(d))!==d)break;
            const simulated=preview&&d>=preview.start&&Math.round((date(d)-date(preview.start))/86400000)<preview.bleed;
            const kind=simulated||periods.some(k=>k.slice(7)!==preview?.start&&k.slice(7)<=d&&d<=(val(k).end||k.slice(7)))?'haid':
                d===c.next?'next':d===c.ov?'ov':d>=c.first&&d<c.ov?'subur':'';
            const cell=button(days,i,()=>{selected=d;render()},kind);
            cell.setAttribute('aria-pressed',selected===d);
            if(d===today())cell.setAttribute('aria-current','date');
            if(val('log-'+d))cell.classList.add('logged');
            cell.ariaLabel=long(d)+' '+({haid:'haid',next:'estimasi haid',ov:'estimasi ovulasi',subur:'estimasi subur'}[kind]||'')+(val('log-'+d)?' jurnal':'');
        }
        const legend=box(card,'pm-legend');
        for(const [key,label] of Object.entries({haid:'Haid',subur:'Est. subur',ov:'Est. ovulasi',next:'Est. haid',current:'Hari ini',dot:'Jurnal'}))button(legend,label,()=>showMarker(key,c),key);
        const actions=box(card,'pm-row');
        actions.append(node('strong',long(selected)));
        button(actions,'Hari ini',()=>{selected=today();month=selected.slice(0,7);render()});
        if(selected<=today()){
            const existing=val('period-'+selected);
            button(card,existing?'Ubah haid':'Catat haid',()=>period(existing?selected:undefined),'pm-primary');
            button(card,'Isi jurnal',()=>logDay(selected));
        }else card.append(node('p','Pilih hari ini atau tanggal sebelumnya untuk mencatat.'));
        const side=box(grid,'pm-card','Ringkasan siklus');
        if(c.ov)ring(side,c);
        else{
            line(side,'Hari siklus',c.day||'Belum ada');
            line(side,'Rata-rata',c.mean?c.mean+' hari':'Belum ada');
            if(c.blocked)side.append(node('p',c.reason,'pm-hint'));
        }
        const label=node('label','', 'pm-tick'),toggle=node('input','');
        toggle.type='checkbox';toggle.checked=!!val('irregular')?.on;
        toggle.onchange=()=>store('irregular',{on:toggle.checked});
        label.append(toggle,'Siklus tidak teratur / sembunyikan prediksi');side.append(label);
        side.append(node('p','Estimasi memakai input sementara atau 3 sampai 6 siklus lengkap terakhir (26 sampai 32 hari). Asumsi hari ovulasi = rata-rata panjang siklus dikurangi 14 hari. Jendela mencakup lima hari sebelumnya dan hari estimasi.','pm-muted'),
            node('p','Kalender tidak memastikan ovulasi. Jangan gunakan untuk kontrasepsi.','pm-hint'));
        button(side,'Jadwalkan konsultasi',()=>openTask(true));
        const list=box(root(),'pm-card','Riwayat haid');
        list.id='pm-periods';
        if(!periods.length)list.append(node('p','Mulai dari hari pertama haid terakhir yang kamu ingat.'));
        periods.forEach((k,i)=>{
            const s=k.slice(7),end=val(k).end;
            const duration=i?Math.round((date(periods[i-1].slice(7))-date(s))/86400000):null;
            const row=box(list,'pm-row');
            row.append(node('span',long(s)+(end?' sampai '+long(end):'')+(duration?' · '+duration+' hari per siklus':'')));
            button(row,'Ubah',()=>period(s));button(row,'Hapus',()=>remove(k),'pm-delete');
        });
    }
    function logDay(day){
        const fieldHtml=Object.entries(fields).map(([key,choices])=>'<label>'+choices[0]+'<select name="'+key+'"><option value="0">Tidak diisi</option>'+choices.slice(1).map((x,i)=>'<option value="'+(i+1)+'">'+x+'</option>').join('')+'</select></label>').join('');
        const form=modal('Jurnal · '+long(day),'<label>Suhu basal (°C)<input type="number" step="0.01" min="30" max="45" name="temp" placeholder="36,50"></label>'+
            '<div class="pm-pair">'+fieldHtml+'</div><fieldset><legend>Gejala</legend>'+symptoms.map((x,i)=>'<label class="pm-tick"><input type="checkbox" name="symptoms" value="'+i+'">'+x+'</label>').join('')+
            '</fieldset><label>Catatan pribadi<textarea name="note" maxlength="500"></textarea></label>',(_,f)=>saveLog(day,f));
        const existing=drafts.get(day)||val('log-'+day);
        if(existing){
            for(const [k,v] of Object.entries(existing))if(k!=='symptoms')form.elements[k].value=v;
            for(const input of form.querySelectorAll('[name=symptoms]'))input.checked=existing.symptoms.includes(Number(input.value));
        }
    }
    const drafts=new Map();
    let range=14, journalDay=today(), logFilter='', pendingOnly=false, costMonth='', months=6;
    const offset=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return dateKey(d)};
    function journal(){
        const logs=entries('log-');
        const latest=logs.find(k=>val(k).temp),mood=logs.find(k=>val(k).mood);
        const stats=box(root(),'well-stats');
        const days=Array.from({length:range},(_,i)=>offset(today(),i-range+1));
        metric(stats,'Suhu terakhir',latest?val(latest).temp+' °C':'Belum diisi',latest?long(latest.slice(4)):'Isi jurnal untuk mulai','temperature-half');
        metric(stats,'Suasana hati',mood?fields.mood[val(mood).mood]:'Belum diisi',mood?long(mood.slice(4)):'Opsional','face-smile');
        metric(stats,'Hari tercatat',days.filter(d=>val('log-'+d)).length+' hari','Dalam '+range+' hari terakhir','calendar-check');
        metric(stats,'Hari siklus',cycle().day||'Belum ada',long(today()),'seedling');
        const grid=box(root(),'well-grid');
        const left=box(grid,'well-stack');
        const card=box(left,'pm-card');
        const head=box(card,'pm-row');
        head.append(node('h3','Suhu basal · °C'));
        const chips=box(head,'well-chips');
        for(const n of [7,14,30,90])button(chips,n+' hari',()=>{range=n;render()}).setAttribute('aria-pressed',range===n);
        chart(card,days,days.map(s=>val('log-'+s)?.temp),'°C');
        if(latest&&latest.slice(4)<days[0])button(card,'Lihat suhu terakhir',()=>logDay(latest.slice(4)));
        card.append(node('p','Pilih titik untuk melihat tanggal dan suhu. Jeda berarti tidak ada data. Grafik tidak memastikan ovulasi.'));
        const monthCard=box(left,'pm-card');
        const row=box(monthCard,'pm-row');row.append(node('h3','Aktivitas jurnal'));
        const picker=node('input','');picker.type='month';picker.ariaLabel='Bulan aktivitas';picker.min='2000-01';picker.max=today().slice(0,7);
        picker.value=journalDay.slice(0,7);
        picker.onchange=()=>{if(picker.value&&picker.checkValidity()){journalDay=picker.value+'-01';render()}};
        row.append(picker);
        const mini=box(monthCard,'well-mini');
        const start=journalDay.slice(0,8)+'01';
        for(const label of ['Sen','Sel','Rab','Kam','Jum','Sab','Min'])mini.append(node('small',label));
        for(let i=0;i<(date(start).getDay()+6)%7;i++)mini.append(node('span',''));
        for(let i=0;i<31;i++){
            const day=offset(start,i);
            if(day.slice(0,7)!==start.slice(0,7))break;
            const logged=!!val('log-'+day);
            const d=button(mini,i+1,()=>logDay(day),logged?'is-logged':'');
            d.disabled=day>today();d.ariaLabel=long(day)+(logged?', ada catatan':'');
        }
        monthCard.append(node('p','Hijau menandai hari dengan catatan. Pilih tanggal untuk melihat atau mengubah isinya.'));
        const history=box(left,'pm-card','Riwayat jurnal');
        const filters=box(history,'well-chips');
        for(const [key,text] of Object.entries({'':'Semua',temp:'Suhu',mood:'Suasana hati',symptoms:'Gejala',lh:'Tes LH'}))
            button(filters,text,()=>{logFilter=key;render()}).setAttribute('aria-pressed',logFilter===key);
        const match=logs.filter(k=>!logFilter||(logFilter==='symptoms'?val(k).symptoms.length:val(k)[logFilter]));
        if(!match.length)history.append(node('p','Belum ada catatan yang sesuai.'));
        match.forEach(k=>{
            const d=k.slice(4),v=val(k),entry=box(history,'well-entry');
            entry.append(node('strong',long(d)));
            const chips=box(entry,'well-tags');
            if(v.temp)chips.append(node('span',v.temp+' °C'));
            for(const [key,options] of Object.entries(fields))if(v[key])chips.append(node('span',options[0]+' · '+options[v[key]]));
            for(const n of v.symptoms)chips.append(node('span',symptoms[n]));
            if(v.note)entry.append(node('p',v.note));
            button(entry,'Ubah',()=>logDay(d));button(entry,'Hapus',()=>remove(k),'pm-delete');
        });
        const right=box(grid,'well-stack well-right');
        const editor=box(right,'pm-card','Jurnal harian');
        const shortcut=button(root(),'Catat kondisi hari ini',()=>{
            if(journalDay!==today()){journalDay=today();render()}
            root().querySelector('.well-right').scrollIntoView({block:'start'});
        },'pm-primary well-jump');
        grid.before(shortcut);
        const pick=node('input','');pick.type='date';pick.value=journalDay;pick.min='2000-01-01';pick.max=today();pick.ariaLabel='Tanggal jurnal';
        editor.append(pick);
        const form=node('form','','well-form');editor.append(form);
        function fill(){
            const v=drafts.get(journalDay)||val('log-'+journalDay)||{};
            form.replaceChildren();
            const label=node('label','Suhu basal (°C)'),temp=node('input','');
            temp.type='number';temp.step='0.01';temp.min=30;temp.max=45;temp.name='temp';temp.placeholder='Misalnya 36,50';temp.value=v.temp||'';
            label.append(temp);form.append(label);
            for(const [k,choices] of Object.entries({...fields,symptoms:['Gejala',...symptoms]})){
                const group=node('fieldset','','well-options');group.append(node('legend',choices[0]));
                const multi=k==='symptoms';
                choices.forEach((text,i)=>{
                    if(!i&&multi)return;
                    const option=node('label',''),input=node('input','');
                    input.type=multi?'checkbox':'radio';input.name=k;input.value=multi?i-1:i;
                    input.checked=multi?(v.symptoms||[]).includes(i-1):(v[k]||0)===i;
                    const chip=node('span',i?text:'Lewati');
                    if(k==='mood'&&i)chip.prepend(node('i','','fa-solid fa-face-'+['','smile','meh','grimace','sad-tear','tired'][i]));
                    option.append(input,chip);group.append(option);
                });
                form.append(group);
            }
            if(drafts.has(journalDay))form.append(node('p','Draf belum tersimpan. Simpan sebelum memuat ulang halaman.'));
            const note=node('textarea','');note.maxLength=500;note.name='note';note.value=v.note||'';note.placeholder='Catatan pribadi (opsional)';note.ariaLabel='Catatan pribadi';
            form.append(note,node('button',v.note!==undefined?'Perbarui jurnal':'Simpan jurnal','pm-primary'));
            form.oninput=()=>drafts.set(journalDay,readLog(form));
            form.onsubmit=e=>{e.preventDefault();if(!pick.reportValidity())return;saveLog(journalDay,form)};
        }
        pick.required=true;
        pick.onchange=()=>{if(pick.checkValidity()){journalDay=pick.value;render()}};
        fill();
        button(right,'Buka laporan bulanan',()=>goPromil(4),'pm-primary');
    }
    function readLog(form){
        const fd=new FormData(form),data=Object.fromEntries(fd);
        const record={temp:data.temp===''?'':Number(data.temp),note:data.note,symptoms:fd.getAll('symptoms').map(Number)};
        for(const key in fields)record[key]=Number(data[key]);
        return record;
    }
    function saveLog(day,form){
        const record=readLog(form);record.note=record.note.trim();
        if(!Object.values(record).some(v=>Array.isArray(v)?v.length:v))return showToast('Isi minimal satu catatan.');
        journalDay=day;store('log-'+day,record);
    }
    function checklist(){
        const checked=val('checks')||[];
        const lead=box(root(),'pm-card well-lead');
        const percent=Math.round(checked.length/16*100);
        donut(lead,percent+'%','selesai','conic-gradient(#087c76 '+percent+'%,#dceeea 0)');
        const info=box(lead,'','Langkah persiapan');
        info.append(node('strong',checked.length+' dari 16 langkah'),node('p','Gunakan daftar ini untuk diskusi. Tidak semua pemeriksaan diperlukan. Progres menunjukkan langkah yang dicentang, bukan penilaian medis.'));
        button(info,pendingOnly?'Tampilkan semua':'Belum selesai',()=>{pendingOnly=!pendingOnly;render()},'pm-primary');
        button(info,'Tambah agenda',()=>openTask(true));
        const grid=box(root(),'pm-pair');
        const icons=['heart-pulse','people-arrows','stethoscope','syringe','leaf','spa','wallet','calendar-check'];
        const patterns=[/kesehatan mental/i,/komunikasi/i,/pemeriksaan/i,/vaksin|imunisasi/i,/makanan/i,/mental/i,/administrasi|biaya/i,/USG/i];
        groups.forEach(([title,...steps],i)=>{
            const count=steps.filter((_,j)=>checked.includes(i*2+j)).length;
            if(count===steps.length&&pendingOnly)return;
            const section=box(grid,'pm-card well-group tone-'+i);
            const row=box(section,'pm-row');
            const h=node('h3',title);h.prepend(node('i','','fa-solid fa-'+icons[i]));
            row.append(h,node('strong',count+' / '+steps.length));bar(section,count,steps.length);
            steps.forEach((step,j)=>{
                const n=i*2+j;
                if(pendingOnly&&checked.includes(n))return;
                const label=node('label','','pm-tick'),input=node('input','');
                input.type='checkbox';input.checked=checked.includes(n);
                input.onchange=()=>store('checks',input.checked?[...checked,n]:checked.filter(x=>x!==n));
                label.append(input,node('span',step));section.append(label);
            });
            const article=catalog.articles.find(x=>patterns[i].test(x.title));
            if(article)button(section,'Baca · '+article.title,()=>read(article.title,article.content),'well-read');
        });
        if(!grid.childElementCount)grid.append(node('p','Semua langkah sudah dicentang.'));
    }
    function costsFor(period){
        return entries('cost-').filter(k=>val(k).date.startsWith(period)).sort((a,b)=>val(b).date.localeCompare(val(a).date));
    }
    function finance(){
        const plan=val('plan')||{},all=costsFor(''),costs=costsFor(costMonth);
        const keys=Object.keys(cats);
        const total=keys.reduce((sum,k)=>sum+(plan[k]||0),0);
        const spent=all.reduce((sum,k)=>sum+val(k).amount,0);
        const filtered=costs.reduce((sum,k)=>sum+val(k).amount,0);
        const stats=box(root(),'well-stats three');
        metric(stats,'Anggaran promil',money(total),'Semua periode','wallet');
        metric(stats,'Total pengeluaran',money(spent),all.length+' transaksi','receipt');
        metric(stats,total>=spent?'Sisa anggaran':'Melebihi anggaran',money(Math.abs(total-spent)),total<spent?'Periksa kembali anggaran':'Semua periode','coins');
        if(total<spent)stats.lastChild.classList.add('well-alert');
        const grid=box(root(),'pm-pair');
        const budget=box(grid,'pm-card','Anggaran per kategori');
        const input=(name,label)=>'<label>'+label+' (Rp)<input type="number" required min="0" max="1000000000000" step="1" name="'+name+'"></label>';
        const labels={...cats,target:'Target persalinan',saved:'Tabungan saat ini'};
        keys.forEach((key,i)=>{
            const used=all.reduce((a,k)=>a+(val(k).category===key?val(k).amount:0),0);
            const cap=plan[key]||0;
            const r=line(budget,cats[key],money(used)+' / '+money(cap));
            if(used>cap)r.classList.add('well-alert');
            bar(budget,used,cap);budget.lastChild.style.setProperty('--accent',colors[i]);
        });
        button(budget,'Atur anggaran',()=>{
            const f=modal('Anggaran & tabungan',Object.entries(labels).map(([k,v])=>input(k,v)).join(''),data=>{
                for(const k in data)data[k]=Number(data[k]);
                store('plan',data);
            });
            for(const k in labels)f.elements[k].value=plan[k]||0;
        },'pm-primary');
        const savings=box(grid,'pm-card','Tabungan persalinan');
        const target=plan.target||0,saved=plan.saved||0,need=Math.max(0,target-saved);
        const pct=target?Math.min(100,Math.floor(saved*100/target)):0;
        donut(savings,pct+'%','terkumpul','conic-gradient(#da6087 '+pct+'%,#fce2ea 0)');
        line(savings,'Terkumpul',money(saved));line(savings,'Target',money(target));
        bar(savings,saved,target);line(savings,'Masih dibutuhkan',money(need));
        const label=node('label','Sisa waktu menabung (bulan)'),term=node('input','');
        term.type='number';term.min=1;term.max=600;term.value=months;term.required=true;
        label.append(term);savings.append(label);
        const answer=line(savings,'Target per bulan','').lastChild;
        term.oninput=()=>{
            if(term.checkValidity())months=Number(term.value);
            answer.textContent=term.checkValidity()?money(Math.ceil(need/months)):'Masukkan 1 sampai 600 bulan';
        };
        term.oninput();
        savings.append(node('p','Simulasi bulanan. Biaya promil tidak mengurangi tabungan. Perbarui saldo lewat Atur anggaran.'));
        const list=box(root(),'pm-card');
        const row=box(list,'pm-row');row.append(node('h3','Pengeluaran'));
        const filter=node('select','');filter.ariaLabel='Periode pengeluaran';
        filter.append(new Option('Semua bulan',''));
        for(const m of new Set(all.map(k=>val(k).date.slice(0,7)).concat(costMonth||[])))
            filter.append(new Option(fmt(m+'-01',{month:'long',year:'numeric'}),m));
        filter.value=costMonth;filter.onchange=()=>{costMonth=filter.value;render()};row.append(filter);
        function expense(key){
            const f=modal(key?'Ubah pengeluaran':'Pengeluaran baru',dateInput('date','Tanggal')+'<label>Kategori<select name="category">'+Object.entries(cats).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label>Keterangan<input name="name" maxlength="70"></label>'+input('amount','Nominal'),data=>{
                data.amount=Number(data.amount);
                const id=key||'cost-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
                if(costMonth)costMonth=data.date.slice(0,7);
                store(id,data);
            });
            f.elements.date.value=today();f.elements.amount.min=1;
            if(key)for(const [k,v] of Object.entries(val(key)))f.elements[k].value=v;
        }
        button(row,'Tambah pengeluaran',()=>expense(),'pm-primary');
        const parts=box(list,'well-lead'),legend=box(parts,'well-stack');
        let angle=0;
        const stops=keys.map((k,i)=>{
            const amount=costs.filter(id=>val(id).category===k).reduce((a,id)=>a+val(id).amount,0);
            const start=angle;angle+=filtered?amount/filtered*360:0;
            const tag=node('span',cats[k]+' · '+money(amount));
            tag.style.borderLeft='6px solid '+colors[i];tag.style.paddingLeft='10px';legend.append(tag);
            return colors[i]+' '+start+'deg '+angle+'deg';
        });
        donut(parts,costs.length,'transaksi',filtered?'conic-gradient('+stops.join(',')+')':'#deebef');
        line(list,'Total periode dipilih',money(filtered));
        costs.forEach(k=>{
            const x=val(k);
            const r=line(list,long(x.date)+' · '+cats[x.category]+' '+x.name,money(x.amount));
            r.firstChild.prepend(node('i','','fa-solid fa-'+['stethoscope','flask','capsules','car','heart','tag'][keys.indexOf(x.category)]));
            button(r,'Ubah',()=>expense(k));button(r,'Hapus',()=>remove(k),'pm-delete');
        });
    }
    let reportMonth=today().slice(0,7);
    const chosen=new Set();
    function monthly(){
        const head=box(root(),'pm-card','Ringkasan perjalanan promil');
        head.append(node('p','Pilih bulan dan informasi yang ingin kamu bagikan. Periksa pratinjau sebelum mencetak. Tidak ada data yang dikirim otomatis.'));
        const picker=node('input','');picker.type='month';picker.value=reportMonth;picker.ariaLabel='Bulan laporan';picker.min='2000-01';picker.max=today().slice(0,7);
        picker.onchange=()=>{if(picker.value&&picker.checkValidity()){reportMonth=picker.value;render()}};
        head.append(picker);
        const options=box(head,'well-options');
        const preview=box(root(),'pm-card');preview.id='well-report';
        const print=button(head,'Cetak / Simpan PDF',()=>window.print(),'pm-primary');
        const titles=['Siklus','Suhu basal','Tes LH & testpack','Gejala & catatan','Persiapan','Pengeluaran'];
        function refresh(){
            print.disabled=!chosen.size;preview.replaceChildren();
            preview.append(node('h2','Perjalanan promil · '+fmt(reportMonth+'-01',{month:'long',year:'numeric'})));
            if(!chosen.size)preview.append(node('p','Pilih bagian laporan di atas untuk melihat pratinjau.'));
            const days=[];
            for(let d=reportMonth+'-01';d.startsWith(reportMonth)&&d<=today();d=offset(d,1))days.push(d);
            const logs=days.filter(d=>val('log-'+d));
            titles.forEach((title,i)=>{
                if(!chosen.has(i))return;
                const section=box(preview,'well-entry',title);
                if(i===0){
                    const periods=entries('period-').filter(k=>k.slice(7)<=days.at(-1)).reverse();
                    const mean=pmCycle(periods.map(k=>k.slice(7)),days.at(-1),true).mean;
                    line(section,'Rata-rata hingga akhir periode (maks. 6 siklus)',mean?mean+' hari':'Data belum cukup');
                    const relevant=periods.filter(k=>(val(k).end||k.slice(7))>=days[0]);
                    if(!relevant.length)section.append(node('p','Tidak ada haid tercatat bulan ini.'));
                    relevant.forEach(k=>line(section,long(k.slice(7)),val(k).end?long(val(k).end):'Tanpa tanggal akhir'));
                }
                if(i===1){
                    chart(section,days,days.map(d=>val('log-'+d)?.temp),'°C');
                    for(const d of logs)if(val('log-'+d).temp)line(section,fmt(d),val('log-'+d).temp+' °C');
                }
                if(i===2||i===3)for(const d of logs){
                    const v=val('log-'+d);
                    const detail=i===2?['lh','test'].filter(k=>v[k]).map(k=>fields[k][0]+' · '+fields[k][v[k]]):[...v.symptoms.map(n=>symptoms[n]),v.note];
                    const text=detail.filter(Boolean).join(', ');
                    if(text)line(section,fmt(d),text);
                }
                if(i===4)line(section,'Progres saat ini (bukan riwayat bulanan)',(val('checks')||[]).length+' dari 16');
                if(i===5)line(section,'Total bulan ini',money(costsFor(reportMonth).reduce((a,k)=>a+val(k).amount,0)));
                if(section.childElementCount===1)section.append(node('p','Tidak ada data bulan ini.'));
            });
        }
        titles.forEach((title,i)=>{
            const l=node('label',''),cb=node('input','');cb.type='checkbox';cb.checked=chosen.has(i);
            cb.onchange=()=>{if(cb.checked)chosen.add(i);else chosen.delete(i);refresh()};
            l.append(cb,node('span',title));options.append(l);
        });
        refresh();
    }
    function init(){
        if(user?.history&&['Program Hamil','Pasangan Muda'].includes(user.audience))load();
    }
    document.addEventListener('member-ready',init);
    init();
    document.addEventListener('savings-updated',()=>{loading=null;items=null});
    return {open};
})();
