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
    const today=()=>dateKey(new Date());
    const date=s=>new Date(s+'T12:00:00');
    const fmt=(s,opts={day:'numeric',month:'short'})=>date(s).toLocaleDateString('id-ID',opts);
    const long=s=>fmt(s,{day:'numeric',month:'long',year:'numeric'});
    const money=x=>'Rp'+x.toLocaleString('id-ID');
    const tabs=['Siklus','Jurnal','Persiapan','Keuangan'];
    const intros=['Pilih tanggal untuk mencatat haid atau mengisi jurnal.','Lihat perubahan dari hari ke hari.','Tandai langkah yang sudah kamu bahas atau lakukan.','Pisahkan biaya promil dari tabungan persalinan.'];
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
    const cats={consult:'Konsultasi',lab:'Laboratorium',vitamin:'Vitamin'};
    let items,loading,busy=false,tab=0,selected,month;
    const val=k=>items[k]?.value;
    const entries=prefix=>Object.keys(items).filter(k=>k.startsWith(prefix)).sort().reverse();
    const root=()=>el('pm-content');
    function box(parent,cls='pm-card',title){
        const n=node('div','',cls);
        if(title)n.append(node('h3',title));
        parent.append(n);
        return n;
    }
    function button(parent,title,fn,cls=''){
        const b=node('button',title,cls);
        b.type='button';b.onclick=fn;parent.append(b);return b;
    }
    function line(parent,title,value){
        const r=box(parent,'pm-line');
        r.append(node('span',title),node('strong',value));
        return r;
    }
    function bar(parent,x,total){
        const p=node('progress','');
        p.max=total||1;p.value=x;p.setAttribute('aria-label',x+' dari '+total);
        parent.append(p);
    }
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
        button(r,'Catat hari ini',()=>goPromil(1),'pm-primary');
        const cards=box(home,'pm-tiles');
        for(const [i,label,info] of [
            [0,'Hari siklus',c.day?'Hari '+c.day:'Catat haid'],
            [0,'Perkiraan subur',c.ov?fmt(c.first)+' sampai '+fmt(c.ov):'Lihat kalender'],
            [2,'Persiapan',(val('checks')||[]).length+' dari 16'],
            [3,'Keuangan','Buka anggaran']
        ])button(cards,label,()=>goPromil(i)).append(node('strong',info));
        if(c.ov)home.append(node('p','Est. haid berikutnya '+long(c.next)+'. Kalender tidak memastikan ovulasi. Jangan gunakan untuk kontrasepsi.'));
        const logs=entries('log-').filter(k=>val(k).temp);
        if(logs.length)button(home,'Suhu terakhir · '+val(logs[0]).temp+' °C · '+fmt(logs[0].slice(4))+' · Lihat grafik',()=>goPromil(1));
        el('focus-copy').textContent='Pantau siklus, isi jurnal, dan siapkan rencana bersama pasangan.';
        el('focus-link').textContent='Buka Ruang Promil';
        el('focus-link').onclick=()=>goPromil();
    }
    function render(){
        root().replaceChildren();
        el('pm-heading').textContent=['Kalender siklus','Jurnal harian','Persiapan kehamilan','Keuangan keluarga'][tab];
        el('pm-intro').textContent=intros[tab];
        const nav=el('pm-nav');nav.replaceChildren();
        tabs.forEach((title,i)=>button(nav,title,()=>open(i)).setAttribute('aria-pressed',tab===i));
        [calendar,journal,checklist,finance][tab]();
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
            '</fieldset><label>Catatan pribadi<textarea name="note" maxlength="500"></textarea></label>',(data,f)=>{
                const record={temp:data.temp===''?'':Number(data.temp),note:data.note.trim(),symptoms:new FormData(f).getAll('symptoms').map(Number)};
                for(const key in fields)record[key]=Number(data[key]);
                if(!Object.values(record).some(v=>Array.isArray(v)?v.length:v))return showToast('Isi minimal satu catatan.');
                store('log-'+day,record);
            });
        const existing=val('log-'+day);
        if(existing){
            for(const [k,v] of Object.entries(existing))if(k!=='symptoms')form.elements[k].value=v;
            for(const input of form.querySelectorAll('[name=symptoms]'))input.checked=existing.symptoms.includes(Number(input.value));
        }
    }
    function journal(){
        const card=box(root(),'pm-card');
        const row=box(card,'pm-row');
        const pick=node('input','');pick.type='date';pick.max=today();pick.min='2000-01-01';pick.value=today();pick.ariaLabel='Tanggal jurnal';
        row.append(pick);
        button(row,'Isi jurnal',()=>pick.value&&pick.checkValidity()?logDay(pick.value):pick.reportValidity(),'pm-primary');
        const logs=entries('log-');
        card.append(node('h3','Suhu basal · 14 hari terakhir'));
        const dates=Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-13);return dateKey(d)});
        const temps=dates.map(s=>val('log-'+s)?.temp||null);
        const values=temps.filter(Boolean);
        if(values.length){
            const lo=Math.min(...values)-0.1,hi=Math.max(...values)+0.1;
            const chart=box(card,'pm-chart');
            const point=box(card,'pm-hint');
            const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
            svg.setAttribute('viewBox','0 0 560 145');
            svg.setAttribute('aria-label','Grafik suhu harian dalam derajat Celsius');
            chart.append(svg);
            function shape(tag,attrs){
                const n=document.createElementNS(svg.namespaceURI,tag);
                for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
                svg.append(n);return n;
            }
            let lastY;
            dates.forEach((s,i)=>{
                const x=i*40+20,t=temps[i],y=110-(t-lo)/(hi-lo)*96;
                shape('text',{x,y:140,'text-anchor':'middle','font-size':17,fill:'#44617a'}).textContent=s.slice(8);
                if(t){
                    if(temps[i-1])shape('line',{x1:x-40,y1:lastY,x2:x,y2:y,stroke:'#117d78','stroke-width':4});
                    const dot=shape('circle',{cx:x,cy:y,r:9,fill:'#bd3964',tabindex:0,role:'button','aria-label':long(s)+' '+t+' °C'});
                    dot.onclick=dot.onfocus=()=>point.textContent=long(s)+' · '+t.toFixed(2)+' °C';
                    dot.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')dot.onclick()};
                    dot.onclick();lastY=y;
                }
            });
        }else card.append(node('p','Isi suhu basal untuk mulai melihat grafik.'));
        card.append(node('p','Pilih titik untuk melihat suhu. Hari tanpa pengukuran dibiarkan kosong. Grafik ini tidak memastikan ovulasi.','pm-muted'));
        const list=box(root(),'pm-card','Catatan harian');
        if(!logs.length)list.append(node('p','Belum ada jurnal tersimpan.'));
        logs.forEach(k=>{
            const d=k.slice(4),v=val(k),entry=node('details','');
            entry.append(node('summary',long(d)+(v.temp?' · '+v.temp+' °C':'')));
            for(const [key,options] of Object.entries(fields))if(v[key])line(entry,options[0],options[v[key]]);
            if(v.symptoms.length)entry.append(node('p',v.symptoms.map(n=>symptoms[n]).join(', ')));
            if(v.note)entry.append(node('p',v.note));
            button(entry,'Ubah',()=>logDay(d));button(entry,'Hapus',()=>remove(k),'pm-delete');list.append(entry);
        });
    }
    function checklist(){
        const checked=val('checks')||[];
        const lead=box(root(),'pm-card','Langkah persiapan');
        line(lead,checked.length+' dari 16 langkah',Math.round(checked.length/16*100)+'%');
        bar(lead,checked.length,16);
        lead.append(node('p','Gunakan daftar ini sebagai bahan diskusi. Tidak semua tes atau vaksin diperlukan. Progres menunjukkan langkah yang dicentang, bukan penilaian kesiapan medis.'));
        button(lead,'Tambah agenda',()=>openTask(true));
        button(lead,'Buka artikel',()=>switchTab('articles'));
        const grid=box(root(),'pm-pair');
        groups.forEach(([title,...steps],i)=>{
            const section=box(grid,'pm-card',title);
            steps.forEach((step,j)=>{
                const n=i*2+j;
                const label=node('label','','pm-tick'),input=node('input','');
                input.type='checkbox';input.checked=checked.includes(n);
                input.onchange=()=>store('checks',input.checked?[...checked,n]:checked.filter(x=>x!==n));
                label.append(input,node('span',step));section.append(label);
            });
        });
    }
    function finance(){
        const plan=val('plan')||{};
        const costs=entries('cost-').sort((a,b)=>val(b).date.localeCompare(val(a).date));
        const grid=box(root(),'pm-pair');
        const budget=box(grid,'pm-card','Anggaran promil');
        const input=(name,label)=>'<label>'+label+' (Rp)<input type="number" required min="0" max="1000000000000" step="1" name="'+name+'"></label>';
        const labels={...cats,target:'Target persalinan',saved:'Tabungan saat ini'};
        let total=0,spent=0;
        for(const [key,title] of Object.entries(cats)){
            const used=costs.reduce((a,k)=>a+(val(k).category===key?val(k).amount:0),0);
            const cap=plan[key]||0;
            line(budget,title,money(used)+' / '+money(cap));bar(budget,used,cap);
            spent+=used;total+=cap;
        }
        line(budget,'Total pengeluaran',money(spent));
        line(budget,total>=spent?'Sisa anggaran':'Melebihi anggaran',money(Math.abs(total-spent)));
        button(budget,'Atur anggaran',()=>{
            const f=modal('Anggaran & tabungan',Object.entries(labels).map(([k,v])=>input(k,v)).join(''),data=>{
                for(const k in data)data[k]=Number(data[k]);
                store('plan',data);
            });
            for(const k in labels)f.elements[k].value=plan[k]||0;
        },'pm-primary');
        const savings=box(grid,'pm-card','Tabungan persalinan');
        const target=plan.target||0,saved=plan.saved||0;
        line(savings,'Terkumpul',money(saved));line(savings,'Target',money(target));
        if(target){bar(savings,saved,target);line(savings,'Masih dibutuhkan',money(Math.max(0,target-saved)))}
        savings.append(node('p','Perbarui saldo lewat Atur anggaran. Biaya promil tidak memotong saldo tabungan.','pm-muted'));
        const list=box(root(),'pm-card','Pengeluaran');
        button(list,'Tambah pengeluaran',()=>{
            const f=modal('Pengeluaran baru',dateInput('date','Tanggal')+'<label>Kategori<select name="category">'+Object.entries(cats).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label>Keterangan<input name="name" maxlength="70"></label>'+input('amount','Nominal'),data=>{
                data.amount=Number(data.amount);
                const key=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
                store('cost-'+key,data);
            });
            f.elements.date.value=today();f.elements.amount.min=1;
        },'pm-primary');
        costs.forEach(k=>{
            const x=val(k);
            const r=line(list,long(x.date)+' · '+cats[x.category]+' '+x.name,money(x.amount));
            button(r,'Hapus',()=>remove(k),'pm-delete');
        });
    }
    function init(){
        if(user?.history&&['Program Hamil','Pasangan Muda'].includes(user.audience))load();
    }
    document.addEventListener('member-ready',init);
    init();
    return {open};
})();
