function openPregnancy(){openPregnancyTab(0)}
async function openPregnancyTab(tab,editDate=false){
    switchTab('pregnancy',tab);
    el('page-title').textContent='Ruang Kehamilan';
    await pregnancy.open(tab);
    const setup=document.querySelector('#pg-body .date-setup');
    if(editDate&&setup){setup.open=true;setup.scrollIntoView();setup.querySelector('input').focus()}
}
const pregnancy=(()=>{
    const {today,box,button,line,bar,metric,chart,long}=wellness;
    const root=el('pg-body'),nav=el('pg-nav'),status=el('pg-status');
    const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
    const tabs=['Ringkasan','Kontrol','Berat badan','Gerakan','Persalinan','Jurnal'];
    const bag=['Buku KIA','KTP dan kartu jaminan','Hasil pemeriksaan','Pakaian ibu','Pakaian dalam','Pembalut nifas','Perlengkapan mandi','Pakaian bayi','Popok bayi','Selimut bayi','Pengisi daya','Kontak pendamping dan transportasi'];
    let archives=[],planRev,items,tab=0,busy=false,balance=null,timerId,session=null,weightRange=0,moveRange=7,birthPage=0;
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
        if(!home)return;
        if(user.audience!=='Ibu Hamil'){
            const hasDate=!!val('pg-profile');
            if(hasDate!==user.hasPregnancyDate)phaseSuggestion(hasDate);
            user.hasPregnancyDate=hasDate;return;
        }
        home.hidden=false;home.replaceChildren();
        const a=age();
        const tri=trimester(a?.week??null);
        journey('Kehamilanku',a?a.label:'Mulai perjalanan Ibu',tri?'Trimester '+tri+' · HPL '+long(a.hpl):'Periksa tanggal acuan kehamilan.',tri?a.days*100/280:null);
        el('focus-link').textContent=tri?'Lihat perkembangan ›':'Buka Ruang Kehamilan';
        el('focus-link').onclick=openPregnancy;
        dailyActions([['Jurnal hari ini',()=>openPregnancyTab(5),!!val('pg-diary-'+today())],
            ['Berat badan',()=>openPregnancyTab(2),!!val('pg-weight-'+today())]]);
        button(home,'Jadwal kontrol',()=>openPregnancyTab(1));
        const visit=node('p','Memuat jadwal kontrol…');home.append(visit);
        api('agenda',{op:'anc'}).then(({items:tasks})=>{
            const next=upcoming(tasks);
            visit.textContent=next?'Kontrol berikutnya · '+long(next.day_date):'Belum ada jadwal kontrol berikutnya.';
        }).catch(()=>visit.textContent='Jadwal belum dapat dimuat. Buka Kontrol untuk mencoba lagi.');
    }
    async function load(){
        const turn=++pageLoad;
        try{
            const data=await api('pregnancy');
            if(turn!==pageLoad)return false;
            archives=data.archives||[];items=data.items;balance=data.balance;planRev=data.planRev;summary();return true;
        }catch(e){if(turn===pageLoad)status.textContent=e.message;return false}
    }
    let submitting=null;
    root.addEventListener('input',event=>{
        const form=event.target.closest('form');
        if(form)form.dataset.dirty='1';
    });
    async function change(fn){
        if(busy)return;
        const other=Array.from(root.querySelectorAll('form[data-dirty]')).some(form=>form!==submitting);
        if(other&&!confirm('Ada perubahan di formulir lain yang belum disimpan. Lanjut dan buang perubahan itu?'))return;
        busy=true;dialog.inert=root.inert=nav.inert=true;status.textContent='Menyimpan…';
        try{await fn();dialog.close();summary();render();status.textContent='Perubahan tersimpan.';
            if(status.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)status.animate([{opacity:.3},{opacity:1}],260)}
        catch(e){status.textContent=e.message;report(e);if(!dialog.open&&!root.querySelector('form[data-dirty]'))render()}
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
        f.onsubmit=e=>{
            e.preventDefault();submitting=f;
            try{submit(Object.fromEntries(new FormData(f)))}finally{submitting=null}
        };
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
    let edited=false,moveNote='';
    const discard=()=>!edited||confirm('Tutup tanpa menyimpan perubahan?');
    dialog.addEventListener('input',e=>{if(e.target.closest('form')&&!e.target.closest('.pg-vault'))edited=true});
    dialog.addEventListener('cancel',e=>{if(busy||!discard())e.preventDefault()});
    window.addEventListener('beforeunload',e=>{
        if(busy||session||moveNote||dialog.open&&edited||root.querySelector('form[data-dirty]')){
            e.preventDefault();e.returnValue=true;
        }
    });
    function popup(title){
        edited=false;
        editor.replaceChildren();
        const row=box(editor,'pm-row');row.append(node('h3',title));
        button(row,'Tutup',()=>{if(discard())dialog.close()});dialog.showModal();dialog.scrollTop=0;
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
    function calendar(parent,month,marked,pick,changeMonth,past=false,state=()=>null){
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
                const badge=state(d);
                if(badge){b.dataset.status=badge;b.ariaLabel=long(d)+', '+badge}
                if(d===today())b.setAttribute('aria-current','date');
            }
        }
        draw(month);
    }
    function chooseReading(list,t){
        const phase=[/kehamilan/i,/mual|hamil muda|trimester (1|i\b|pertama)/i,/gerak(an)? (janin|bayi)|USG|trimester (2|ii\b|kedua)|anemia/i,/kontraksi|persalinan|melahirkan|trimester (3|iii\b|ketiga)/i][t];
        const allowed=list.filter(x=>{
            if(x.audience&&x.audience!=='Ibu Hamil')return false;
            const text=x.title+' '+(x.category||'');
            if(/MPASI|\bGTM\b|tutup mulut|balita|nifas|pasca persalinan|luka jahitan|promil|baby blues|menyapih/i.test(text))return false;
            const stage=/trimester (pertama|kedua|ketiga|iii|ii|i|[123])\b/i.exec(text);
            if(stage&&!/trimester 1 *[-–] *3/i.test(text)&&!phase.test(stage[0]))return false;
            return /kehamilan|ibu hamil|hamil (muda|tua)|janin|trimester|USG|persalinan|kontraksi/i.test(x.title);
        });
        return allowed.find(x=>phase.test(x.title))||allowed.find(x=>/kehamilan|ibu hamil|trimester 1 *[-–] *3/i.test(x.title));
    }
    // UNSW Embryology, Crown-Rump Length, gestational weeks 8 to 40.
    const lengths=[1.6,2.3,3.1,4.1,5.4,7.4,8.7,10.1,11.6,13,14.2,15.3,25.6,26.7,27.8,28.9,30,34.6,35.6,36.6,37.6,38.6,39.9,41.1,42.4,43.7,45,46.2,47.4,48.6,49.8,50.7,51.2];
    const grams=[1,2,4,7,14,23,43,70,100,140,190,240,300,360,430,501,600,660,760,875,1005,1153,1319,1502,1702,1918,2146,2383,2622,2859,3083,3288,3462];
    function fruit(parent,m){
        const shape=node('div','','gp-fruit');
        const [color,radius,rx,angle]=({
            4:['#735340',11,7,20],8:['#b93c62',25,20,0],12:['#92af36',24,21,20],
            16:['#618635',29,20,15],20:['#ffcc47',28,11,25],24:['#ffbd32',29,14,30],
            28:['#785390',30,15,28],32:['#d49428',25,18,15],36:['#e19945',31,18,30],40:['#329e70',22,28,18]
        })[m];
        const kernels=[24,32,8].includes(m)?Array.from({length:3},(_,i)=>'<path d="M'+(34+i*6)+' 23v36" stroke="#fff2ae" stroke-width="4" stroke-dasharray="2 4"/>').join(''):'';
        const body=m===20?'<path d="M21 16Q43 62 62 40Q40 89 21 16Z" fill="#f4bf32"/>':'<ellipse cx="40" cy="43" rx="'+rx+'" ry="'+radius+'" fill="'+color+'"/>'+kernels;
        shape.innerHTML='<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate('+angle+' 40 40)"><path fill="#328468" d="M40 22Q16 16 24 4Q37 4 40 18Q45 3 60 6Q56 23 40 22"/>'+body+'<ellipse cx="34" cy="34" rx="4" ry="8" fill="white" opacity=".28"/></g></svg>';
        shape.append(node('span',FETUS_DATA[m].fruit+' · minggu '+m));parent.append(shape);
    }
    function guide(parent,current,initial,onWeek=()=>{}){
        const rail=box(parent,'week-rail');
        let selected=initial,firstDraw=true;
        const before=button(rail,'‹',()=>draw(selected-1));
        before.ariaLabel='Mundur satu minggu';
        const strip=box(rail,'gp-strip'),panel=box(parent,'gp-view');
        const after=button(rail,'›',()=>draw(selected+1));
        after.ariaLabel='Maju satu minggu';
        const buttons=[];
        for(let w=1;w<=40;w++){
            const b=button(strip,String(w),()=>draw(w));
            b.ariaLabel='Minggu '+w;
            if(w===current)b.setAttribute('aria-current','date');
            buttons.push(b);
        }
        function draw(w){
            selected=w;before.disabled=w===1;after.disabled=w===40;onWeek(w);panel.replaceChildren();
            buttons.forEach((b,i)=>b.setAttribute('aria-pressed',w===i+1));
            const b=buttons[w-1];
            requestAnimationFrame(()=>{
                strip.scrollTo({left:b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2,behavior:firstDraw?'instant':'auto'});
                firstDraw=false;
            });
            const header=box(panel,'pm-row');
            if(parent.classList.contains('pg-week')){
                parent.querySelector('h3').textContent='Perkembangan minggu ke-'+w;
                parent.querySelectorAll('.pg-track span').forEach((x,i)=>x.classList.toggle('current',i+1===trimester(w)));
            }else header.append(node('h3','Minggu '+w+' · Trimester '+trimester(w)));
            if(w!==current&&current>0&&current<=40)button(header,'Kembali ke minggu ini',()=>draw(current));
            const hero=box(panel,'gp-stage'),art=box(hero,'pg-illustration');
            if(w>=4)art.innerHTML=bumpArtwork(0,w);else art.append(node('strong','Awal siklus'));
            const size=box(hero,'gp-measures');
            if(w>=8){
                for(const [title,n] of [['Panjang',lengths[w-8].toLocaleString('id-ID')+' cm'],['Berat',grams[w-8].toLocaleString('id-ID')+' g']]){
                    const block=box(size,'gp-value');block.append(node('small',title),node('strong',n));
                }
            }
            if(w>=4)fruit(size,Math.floor(w/4)*4);
            note(panel,'Ilustrasi tahap dan pembanding tiap 4 minggu. '+(w>=8?'Ukuran referensi dari kepala ke '+(w<20?'bokong':'tumit')+', bukan hasil USG pribadi.':''));
            const facts=weekNotes(w),cards=box(panel,'gp-facts');
            const food=['Tambahkan sayur dan buah yang sudah dicuci ke menu hari ini.','Pilih protein seperti tahu, tempe atau telur matang.','Coba sumber serat seperti oat atau roti gandum.','Siapkan camilan sederhana seperti buah dan yoghurt pasteurisasi.'];
            const prep=['Catat tanggal acuan dan riwayat kesehatan.','Siapkan pertanyaan untuk pemeriksaan berikut.','Periksa rencana perjalanan dan isi tas persalinan.'];
            [['Si kecil',facts[0]],['Tubuh ibu',facts[1]],['Ide nutrisi',food[(w-1)%4]],['Persiapan',prep[trimester(w)-1]]].forEach(([title,text])=>{
                const item=box(cards,'gp-fact');item.append(portalSymbol(['nifas','pregnancy','promil','checklist'][cards.children.length-1]),node('strong',title));note(item,text);
            });
        }
        draw(initial);return draw;
    }
    function nickname(){
        const p=popup('Nama panggilan bayi');
        const f=form(p,'<label>Nama panggilan<input name="baby" maxlength="40" required></label>','Simpan nama',v=>{
            if(v.baby.trim())save('pg-name',{baby:v.baby.trim()});
        });
        prefill(f,val('pg-name'));if(val('pg-name'))del(p,'pg-name');
    }
    function reading(parent,t){
        const article=chooseReading(catalog.articles,t),book=chooseReading(catalog.ebooks,t);
        const c=card(parent,'Bacaan untuk ibu','pg-read');
        if(article)button(c,article.title,()=>read(article.title,article.content)).prepend(icon('newspaper'));
        if(book)button(c,book.title,()=>{
            switchTab('ebooks');selectedEbookFilter='all';renderEbooks();
            el('ebooks-grid').children[ catalog.ebooks.indexOf(book) ]?.scrollIntoView({block:'center'});
        }).prepend(icon('book'));
        if(!article&&!book)button(c,'Buka perpustakaan',()=>switchTab('ebooks'));
    }
    function upcoming(tasks){
        return tasks.filter(x=>!Number(x.completed)&&x.day_date>=today()).pop();
    }
    async function nextVisit(parent){
        const c=card(parent,'Kontrol berikutnya','pg-next');
        try{
            const {items:tasks}=await api('agenda',{op:'anc'});
            const next=upcoming(tasks);
            if(next){
                const days=diff(next.day_date,today());
                c.append(node('strong',days?days+' hari lagi':'Hari ini'));
                note(c,long(next.day_date)+' · '+next.title.slice(6));
            }else note(c,'Tambahkan tanggal yang disepakati dengan bidan atau dokter.');
            button(c,next?'Lihat jadwal':'Jadwalkan kontrol',()=>select(1));
        }catch(e){note(c,e.message)}
    }
    function archiveSummary(records,title){
        const output=node('div','');
        const fields={weight:'Berat',kg:'Berat (kg)',pressure:'Tekanan darah',height:'Tinggi',pulse:'Nadi',hb:'Hb',scan:'USG',medicine:'Obat',remarks:'Catatan',questions:'Pertanyaan',symptoms:'Keluhan',vitamin:'Vitamin',count:'Jumlah gerakan'};
        const labels={weight:'Berat badan',visit:'Kontrol',diary:'Jurnal',move:'Gerakan'};
        for(const [key,v] of Object.entries(records)){
            const kind=key.split('-')[1];
            if(!labels[kind])continue;
            const rows=Object.entries(fields).filter(([k])=>v[k]!==undefined&&v[k]!=='');
            if(!rows.length)continue;
            const block=box(output,'well-entry',labels[kind]+' · '+long(v.day||key.slice(-10)));
            for(const [k,label] of rows)line(block,label,v[k]);
        }
        printSection(output,title);
    }
    function overview(){
        const a=age(),t=trimester(a?.week??null),v=val('pg-profile');
        let stats;
        if(a){
            stats=box(root,'well-stats three');
            metric(stats,'Usia kehamilan',a.label,'Estimasi hari ini','heart-pulse');
            metric(stats,'Perkiraan lahir',long(a.hpl),v.basis==='hpht'?'Dari HPHT':'Dari tenaga kesehatan','calendar');
            metric(stats,'Trimester',t?['','Pertama','Kedua','Ketiga'][t]:'Periksa tanggal',a.days>=280?'Hubungi bidan atau dokter':(280-a.days)+' hari menuju HPL','seedling');
        }
        const grid=box(root,'well-grid overview-grid'),left=box(grid,'well-stack'),right=box(grid,'well-stack');
        if(archives.length){
            const history=card(right,'Riwayat kehamilan','pg-archive');
            if(!v)note(history,'Belum ada kehamilan aktif. Mulai kehamilan baru dengan menyimpan tanggal acuan baru.');
            for(const {prefix,closed,records,agenda=[]} of archives.sort((a,b)=>b.closed.localeCompare(a.closed))){
                const entry=node('details',''),date=records['pg-profile'];
                entry.append(node('summary',date.basis.toUpperCase()+' '+long(date.date)+' · Diarsipkan '+long(closed)));
                history.append(entry);
                note(entry,(Object.keys(records).length-1)+' catatan tersimpan. '+agenda.length+' jadwal ANC dijeda.');
                for(const task of agenda)note(entry,long(task.day)+' · '+task.title);
                button(entry,'Pratinjau ringkasan arsip',()=>archiveSummary(records,'Arsip kehamilan · '+date.basis.toUpperCase()+' '+long(date.date)));
                if(!Object.keys(items).length)button(entry,'Pulihkan kehamilan',async()=>{
                    if(!confirm('Pulihkan kehamilan ini, aktifkan kembali jadwal ANC dan ubah Beranda menjadi Ibu Hamil?'))return;
                    try{await api('pregnancy',{op:'restore',prefix});location.reload()}catch(e){report(e)}
                });
                else note(entry,'Pemulihan hanya tersedia saat tidak ada catatan kehamilan aktif.');
            }
        }
        nextVisit(right);
        if(t&&['Program Hamil','Pasangan Muda',''].includes(user.audience)){
            const prompt=card(right,'Sesuaikan Beranda dengan kehamilan Ibu?','pg-offer');
            prompt.append(node('small','Tampilkan usia kehamilan dan jadwal kontrol. Riwayat promil tetap tersimpan.'));
            button(prompt,'Atur Beranda Ibu Hamil',()=>editProfile('Ibu Hamil'));
            button(prompt,'Nanti saja',()=>{deferPhase=true;prompt.remove();phaseSuggestion(false)});
            if(deferPhase)prompt.remove();
        }
        const setup=node('details','','pm-card date-setup');
        setup.open=!t&&!archives.length;setup.append(node('summary',v?'Ubah tanggal acuan':archives.length?'Mulai kehamilan baru':'Tanggal acuan'));
        (t?right:left).append(setup);
        const f=form(setup,'<label>Gunakan<select name="basis"><option value="hpht">Hari pertama haid terakhir (HPHT)</option><option value="hpl">HPL dari bidan atau dokter</option></select></label>'+dateField,'Simpan tanggal',({basis,day})=>save('pg-profile',{basis,date:day}));
        f.basis.value=v?.basis||'hpht';f.day.value=v?.date||'';
        f.basis.onchange=()=>f.day.max=shift(today(),f.basis.value==='hpht'?0:280);
        f.basis.onchange();
        if(v)del(setup,'pg-profile','Hapus tanggal');
        note(setup,'Perkiraan dari HPHT memakai 280 hari. Jika tanggalnya meragukan atau siklus tidak teratur, gunakan HPL dari tenaga kesehatan.');
        if(t){
            const c=card(left,'Perkembangan minggu ke-'+a.week,'pg-week');
            const track=box(c,'pg-track');
            for(let i=1;i<=3;i++)track.append(node('span','Trimester '+i,i===t?'current':''));
            const start=Math.min(40,Math.max(1,a.week));
            const top=box(c,'pm-row');
            button(top,val('pg-name')?'Ubah nama':'Beri nama panggilan',nickname);
            button(top,'Jelajahi minggu lain',()=>{
                const wrap=popup('Panduan mingguan');
                let w=start;
                const controls=box(wrap,'pm-row');
                button(controls,'Sebelumnya',()=>{if(w>1)draw(--w)});
                button(controls,'Berikutnya',()=>{if(w<40)draw(++w)});
                const draw=guide(wrap,a.week,start,x=>w=x);
                note(wrap,'Melihat minggu lain tidak mengubah HPL.');
            });
            if(a.week!==start)note(c,'Panduan tersedia untuk minggu 1 sampai 40. Tanggal acuan tetap sama.');
            if(a.days>=280)note(c,'HPL sudah tiba atau terlewati. Hubungi bidan atau dokter untuk rencana berikutnya.');
            guide(c,a.week,start);
            const pct=Math.min(100,Math.floor(a.days*100/280));
            donut(stats.lastChild,pct+'%','menuju HPL','conic-gradient(#067f77 '+pct+'%,#d9e9e8 0)');
            stats.lastChild.classList.add('gp-progress');
            const daily=card(right,'Hari ini untuk Ibu','today-card');
            button(daily,val('pg-diary-'+today())?'Lihat jurnal hari ini':'Isi jurnal hari ini',()=>diaryEntry(today())).prepend(icon('book-open'));
            button(daily,val('pg-weight-'+today())?'Lihat berat hari ini':'Catat berat badan',()=>select(2)).prepend(icon('weight-scale'));
            const actions=card(left,'Rencana minggu ini','weekly-plan');
            const key='pg-week-'+shift(today(),-(a.days%7));
            ['Catat perubahan yang ingin dibahas','Periksa jadwal kontrol',['','Siapkan riwayat kesehatan','Susun pertanyaan untuk pemeriksaan berikut','Periksa tas dan rencana perjalanan'][t]].forEach((x,i)=>tick(actions,key,i,x));
            primary(actions,'Tulis jurnal hari ini',()=>diaryEntry(today()));
        }else{
            const first=card(left,'Mulai dari satu tanggal','pg-week');
            note(first,'Setelah tanggal tersimpan, usia kehamilan, progres trimester dan rencana mingguan muncul di sini.');
            button(first,'Lihat panduan 40 minggu',()=>guide(popup('Panduan mingguan'),null,1));
            button(first,'Tulis jurnal tanpa tanggal acuan',()=>select(5));
        }
        reading(right,t);
        if(el('tab-nifas')){
            const transition=card(root,'Setelah persalinan','phase-transition');
            note(transition,'Riwayat kehamilan tetap tersimpan saat beralih fase.');
            (a&&a.days>=252?primary:button)(transition,'Buka Ruang Nifas',()=>nifas.open());
        }
    }
    function schedule(data){
        return change(async()=>{await api('agenda',data);loadDay(new Date())});
    }
    const visitLabels={weight:'Berat badan (kg)',pressure:'Tekanan darah (mmHg)',height:'Tinggi fundus (cm)',pulse:'Denyut jantung janin (per menit)',hb:'Hb (g/dL)',scan:'Hasil USG',medicine:'Vitamin atau obat',remarks:'Catatan bidan atau dokter',questions:'Pertanyaan untuk kunjungan berikut'};
    function visit(day){
        const key='pg-visit-'+day;
        const p=popup('Catatan kontrol · '+long(day));
        note(p,'Opsional. Salin hasil dari tenaga kesehatan. Satu rangkuman per tanggal.');
        const f=form(p,'<div class="gp-exam">'+fields(visitLabels)+'</div>'+'<label>Kontrol berikutnya<input type="date" name="next" min="'+shift(day,1)+'" max="2099-12-31"></label>','Simpan hasil',v=>{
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
        const quick=box(add,'gp-pills');
        for(const title of ['Kontrol rutin','USG','Laboratorium','Konsultasi'])button(quick,title,()=>{f.visit.value=title;f.visit.form.dataset.dirty='1'});
        const cal=card(left,'Kalender kontrol'),list=card(left,'Perjalanan kontrol');
        const history=card(right,'Hasil & pertanyaan');
        const visits=keys('pg-visit-').reverse();
        if(!visits.length){
            const empty=box(history,'soft-start');
            empty.append(icon('clipboard-list'),node('strong','Belum ada hasil pemeriksaan'));
            note(empty,'Catat hasil atau siapkan pertanyaan untuk konsultasi. Menghapus jadwal tidak menghapus hasil.');
            button(empty,'Buat catatan kontrol',()=>visit(today()));
        }
        try{
            const {items:tasks}=await api('agenda',{op:'anc'});
            if(!list.isConnected)return;
            calendar(cal,agendaMonth,[...tasks.map(x=>x.day_date),...visits.map(k=>k.slice(9))],day=>{
                f.day.value=day;f.visit.focus();
            },m=>agendaMonth=m,false,d=>{
                const entries=tasks.filter(x=>x.day_date===d);
                if(entries.some(x=>!+x.completed))return d<today()?'Terlewat':'Terjadwal';
                return entries.length||visits.includes('pg-visit-'+d)?'Selesai':null;
            });
            const legend=box(cal,'gp-legend');
            for(const title of ['Terjadwal','Selesai','Terlewat']){
                const tag=node('span',title);tag.dataset.status=title;legend.append(tag);
            }
            note(cal,'Pilih tanggal untuk mengisi jadwal. Terlewat berarti belum ditandai selesai.');
            const completed=new Set([...tasks.filter(x=>+x.completed).map(x=>x.day_date),...visits.map(k=>k.slice(9))]);
            if(trimester(weeks(today())))line(list,'Hari kontrol tercatat',[1,2,3].map(t=>'TM '+t+' · '+[...completed].filter(d=>trimester(weeks(d))===t).length).join(' / '));
            const next=upcoming(tasks);
            if(next)cal.prepend(node('strong','Kontrol terdekat · '+long(next.day_date)+' · '+diff(next.day_date,today())+' hari lagi','pg-badge'));
            if(!tasks.length)note(list,'Jadwal pertama akan muncul di sini.');
            for(const x of tasks.reverse()){
                const d=x.day_date,t=trimester(weeks(d)),row=box(list,'pg-event');
                row.append(node('strong',long(d)+(t?' · Trimester '+t:'')));note(row,x.title.slice(6));
                const done=!!Number(x.completed),args={day:d,task:Number(x.id)};
                button(row,done?'Selesai · Batalkan':'Tandai selesai',()=>schedule({...args,op:'set',completed:!done}));
                if(!done)button(row,'Ubah jadwal',()=>{
                    const p=popup('Ubah jadwal');
                    const edit=form(p,dateField+'<label>Keperluan<input name="visit" required maxlength="94"></label>','Simpan jadwal',data=>{
                        agendaMonth=isoMonth(data.day);
                        schedule({op:'edit-anc',task:+x.id,oldDay:d,oldTitle:x.title,day:data.day,title:data.visit.trim()});
                    });
                    edit.day.value=d;edit.visit.value=x.title.slice(6);
                });
                if(d<=today())button(row,'Catatan',()=>visit(d));
                button(row,'Hapus',()=>{if(confirm('Hapus juga dari Agenda Saya?'))schedule({...args,op:'remove'})},'pm-delete');
            }
            for(const key of visits){
                const v=val(key),d=key.slice(9),row=box(history,'well-entry pg-event',long(d));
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
                if(chosen.length===1){
                    const k=chosen[0],first=box(graph,'soft-start first-reading');
                    first.append(icon('weight-scale'),node('strong',val(k).kg+' kg · '+long(k.slice(10))));
                    note(first,'Satu pengukuran dalam periode ini. Grafik akan muncul setelah ada catatan kedua.');
                    return;
                }
                chart(graph,chosen.map(k=>k.slice(10)),chosen.map(k=>val(k).kg),'kg');
                if(chosen.length<=14)graph.querySelector('svg').style.minWidth='0';
            }
        }
        draw();
        const c=card(right,'IMT sebelum hamil','well-group');
        const initial=form(c,'<label>Tinggi badan (cm)<input name="cm" type="number" min="1" max="300" step=".1" required></label><label>Berat awal (kg)<input name="kg" type="number" min=".1" max="600" step=".1" required></label>','Simpan data awal',v=>save('pg-body',{cm:+v.cm,kg:+v.kg}));
        prefill(initial,base);if(base)del(c,'pg-body');
        const list=card(left,'Riwayat pengukuran');
        if(base){
            const bmi=base.kg/(base.cm/100)**2;
            const gauge=box(c,'gp-imt');
            gauge.style.setProperty('--point',Math.max(0,Math.min(100,(bmi-10)*100/40))+'%');
            note(c,'IMT awal '+bmi.toFixed(1)+' · Skala visual 10 sampai 50. Tanpa penilaian medis.');
        }
        if(dates.length>1){
            const prev=dates.at(-2),delta=last-val(prev).kg;
            line(plot,'Sejak '+long(prev.slice(10)),(delta>0?'+':'')+delta.toFixed(1)+' kg');
        }
        button(list,'Catat pola makan di jurnal',()=>diaryEntry(today()));
        const ranges=box(list,'range-summary');
        for(const [label,subset] of [
            ['7 hari terakhir',dates.filter(k=>diff(today(),k.slice(10))<7)],
            ...[1,2,3].map(n=>['Trimester '+n,dates.filter(k=>trimester(weeks(k.slice(10)))===n)])
        ]){
            if(subset.length<2)continue;
            const delta=val(subset.at(-1)).kg-val(subset[0]).kg;
            line(ranges,label+' · awal ke akhir',(delta>0?'+':'')+delta.toFixed(1)+' kg');
        }
        for(const k of [...dates].reverse()){
            const d=k.slice(10),w=weeks(d),ix=dates.indexOf(k),prev=dates[ix-1];
            const delta=prev?val(k).kg-val(prev).kg:0;
            const row=line(list,long(d)+(trimester(w)?' · Minggu '+w+' · TM '+trimester(w):''),val(k).kg+' kg'+(prev?' ('+(delta>0?'+':'')+delta.toFixed(1)+')':''));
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
        input.value=session?.note||moveNote;input.oninput=()=>{if(session)session.note=input.value;else moveNote=input.value};c.append(input);
        const finish=primary(c,'Simpan sesi',()=>{
            const d=new Date(session.start);
            save('pg-move-'+Date.now(),{...session,count:session.taps.length,day:dateKey(d),minutes:d.getHours()*60+d.getMinutes()});
        });
        button(c,'Buang sesi',()=>{if((session||moveNote)&&confirm('Buang sesi yang belum disimpan?')){session=null;moveNote='';render()}});
        note(c,'Simpan sebelum memuat ulang halaman. Sesi yang belum disimpan akan hilang.');
        const taps=node('p','','pg-taps');c.append(taps);
        const recent=node('p','');c.insertBefore(recent,input);
        if(typeof navigator.vibrate==='function')checkRow(c,'Getaran ringan',vibration,on=>vibration=on);
        function begin(){session={start:Date.now(),taps:[],note:input.value};moveNote='';sync()}
        function tap(){
            if(!session)begin();
            session.taps.push(Date.now());sync();
            if(vibration&&navigator.vibrate)navigator.vibrate(30);
            if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
                const step=icon('shoe-prints');step.classList.add('gp-step');plus.append(step);
                step.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-48px)',opacity:0}],550).finished.then(()=>step.remove());
            }
            if(!matchMedia('(prefers-reduced-motion: reduce)').matches)plus.animate([{transform:'scale(.96)'},{transform:'scale(1)'}],240);
        }
        function tickTime(){
            const secs=session?Math.max(0,Math.floor((Date.now()-session.start)/1000)):0;
            time.textContent=[Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,'0')).join(':');
        }
        function sync(){
            const n=session?.taps.length||0;
            number.textContent=n;start.hidden=!!session;finish.disabled=undo.disabled=!n;plus.disabled=n>=999;
            recent.textContent=n?'Ketukan terakhir · '+clock(session.taps.at(-1)):'';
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
        if(!counts.some(Boolean)){
            const empty=box(plot,'soft-start');
            empty.append(icon('shoe-prints'),node('strong','Belum ada sesi di periode ini'));
            note(empty,'Sesi yang disimpan akan muncul di sini beserta waktu ketukannya.');
        }
        note(plot,'Jumlah ketukan yang dicatat per hari. Hari tanpa sesi dibiarkan kosong. Durasi pengamatan bisa berbeda.');
        if(counts.some(Boolean)){
            const bins=[0,0,0,0];
            for(const k of sessions){
                const x=val(k);
                if(!x.taps||!days.includes(x.day))continue;
                for(const tap of x.taps){
                    const h=((x.minutes+Math.floor((tap-x.start)/60000))%1440)/60;
                    bins[h<5?0:h<11?1:h<15?2:3]++;
                }
            }
            const max=Math.max(1,...bins);
            plot.append(node('h4','Waktu ketukan per sesi'));
            bins.forEach((n,i)=>{const row=box(plot,'gp-bar');row.append(node('span',['Dini hari','Pagi','Siang','Sore / malam'][i]));bar(row,n,max);row.append(node('strong',n))});
            note(plot,'Hanya untuk sesi dengan waktu ketukan tersimpan.');
        }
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
            row.classList.add('pg-event');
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
    const contactLabels={provider:'Bidan atau dokter',hospital:'Rumah sakit',partner:'Pendamping',family:'Keluarga',ride:'Transportasi'};
    function emergency(){
        const p=popup('Kartu kontak darurat'),existing=val('pg-contacts'),v=val('pg-birth');
        note(p,'Gunakan nomor yang sudah kamu periksa. Ketuk nomor untuk membuka aplikasi telepon.');
        const links=box(p,'gp-phones');
        const f=form(p,Object.entries(contactLabels).map(([k,title])=>'<fieldset><legend>'+title+'</legend><div class="pm-pair"><label>Nama<input maxlength="80" name="'+k+'"></label><label>Telepon<input type="tel" maxlength="24" name="'+k+'Tel"></label></div></fieldset>').join(''),'Simpan kontak',data=>{
            const next={};
            for(const k in contactLabels){
                const phone=data[k+'Tel'].replace(/[\s()-]/g,'');
                if(phone&&!/^\+?\d{3,16}$/.test(phone))return showToast('Periksa nomor '+contactLabels[k]+'.');
                next[k]={label:data[k],phone};
            }
            save('pg-contacts',next);
        });
        for(const k in contactLabels){
            const entry=existing?.[k],phone=entry?.phone??(k==='partner'?v?.phone||'':'');
            f[k].value=entry?.label??(v?.[k]||'').slice(0,80);f[k+'Tel'].value=phone;
            const tel=phone.replace(/[\s()-]/g,'');
            if(/^\+?\d{3,16}$/.test(tel)){
                const link=node('a',contactLabels[k]+' · '+phone);link.href='tel:'+tel;links.append(link);
            }
        }
        if(existing)del(p,'pg-contacts','Hapus kartu kontak');
    }
    function savings(fund,v,input){
        if(planRev===null||planRev===undefined){note(fund,'Tabungan bersama tidak tersedia saat fitur Promil dinonaktifkan.');return}
        const current=balance||{saved:0,target:0};
        const pct=current.target?Math.min(100,Math.floor(current.saved*100/current.target)):0;
        donut(fund,pct+'%','terkumpul','conic-gradient(#147e71 '+pct+'%,#e0edeb 0)');
        const summary=box(fund,'gp-budget');
        line(fund,'Target tersimpan',money(current.target));line(fund,'Saldo tersimpan',money(current.saved));
        function simulate(target,saved,supplies,reserve){
            summary.replaceChildren();
            const gap=Math.max(0,target-saved);
            line(summary,'Kekurangan target',money(gap));
            line(summary,'Perlengkapan & cadangan',money(supplies+reserve));
            const days=age()?280-age().days:0;
            if(days>0){
                const n=Math.ceil(days/7);
                line(summary,'Per setoran · '+n+' kali',money(Math.ceil(gap/n)));
                note(summary,'Simulasi satu setoran hari ini lalu setiap 7 hari sebelum HPL. Perlengkapan dan cadangan tidak otomatis ditambahkan ke target.');
            }else note(summary,'Simulasi tersedia bila HPL masih di depan.');
        }
        const edit=form(fund,input('target','Target persalinan')+input('saved','Tabungan saat ini'),'Simpan tabungan',data=>{
            const value={target:+data.target,saved:+data.saved};
            change(async()=>{
                const result=await api('pregnancy',{op:'balance',key:'plan',value,rev:planRev});
                planRev=result.rev;balance=value;document.dispatchEvent(new Event('savings-updated'));
            });
        });
        prefill(edit,current);
        const preview=()=>simulate(+edit.target.value,+edit.saved.value,v?.supplies||0,v?.reserve||0);
        edit.target.oninput=edit.saved.oninput=preview;preview();
        note(fund,'Target dan saldo tersinkron dengan Ruang Promil. Simpan perubahan sebelum beralih bagian.');
    }
    const collapsed=new Set();
    let bagFilter=0,vibration=false;
    function birthPlan(v){
        const grid=box(root,'well-grid'),plan=card(grid,'Pilihan keluarga'),fund=card(grid,'Dana persalinan','well-group');
        const input=(name,label)=>'<label>'+label+' (Rp)<input name="'+name+'" type="number" min="0" max="1000000000000" value="0" required></label>';
        const parts=[['Tempat persalinan',['place','provider']],['Pendamping & transportasi',['partner','ride','phone']],['Preferensi',['wishes','feeding','questions']],['Administrasi & biaya',['cover']]];
        const html=parts.map(([title,ids],i)=>'<details class="gp-section" '+(i===0?'open':'')+'><summary>'+title+'</summary>'+fields(Object.fromEntries(ids.map(k=>[k,birthFields[k]])))+(i===3?input('supplies','Anggaran perlengkapan')+input('reserve','Dana darurat'):'')+'</details>').join('');
        const f=form(plan,html,'Simpan rencana',data=>{
            data.supplies=+data.supplies;data.reserve=+data.reserve;save('pg-birth',data);
        });
        prefill(f,v);if(v)del(plan,'pg-birth');
        f.supplies.required=f.reserve.required=false;
        for(const n of [f.supplies,f.reserve])n.oninvalid=()=>n.closest('details').open=true;
        note(plan,'Simpan rencana dan tabungan secara terpisah.');
        savings(fund,v,input);
        if(v){line(fund,'Perlengkapan',money(v.supplies));line(fund,'Dana darurat',money(v.reserve))}
    }
    function bagReport(){
        const content=node('div','');let n=12;
        groups.forEach(([title,,labels])=>{
            const r=box(content,'well-entry',title);
            for(const x of labels){
                const id=typeof x==='number'?x:n++;
                line(r,bag[id]||x,val('pg-bag')?.includes(id)?'Siap':'Belum');
            }
        });
        if(val('pg-extra')?.length){
            const r=box(content,'well-entry','Tambahan pribadi');
            for(const x of val('pg-extra'))line(r,x.title,x.ready?'Siap':'Belum');
        }
        printSection(content,'Tas persalinan');
    }
    function birth(){
        const v=val('pg-birth'),extra=val('pg-extra')||[];
        const total=42+extra.length,ready=(val('pg-bag')||[]).length+extra.filter(x=>x.ready).length;
        const head=card(root,'Persiapan hari kelahiran','pg-birth');
        line(head,'Tas persalinan',ready+' dari '+total);
        const pct=Math.floor(ready*100/total);
        donut(head,pct+'%','isi tas','conic-gradient(#148a80 '+pct+'%,#e4efeb 0)');
        note(head,ready===total?'Semua barang sudah siap':(total-ready)+' barang belum siap');
        const shortcuts=box(head,'birth-links');
        button(shortcuts,'Pendamping & fasilitas kesehatan',emergency).prepend(icon('phone'));
        if(birthPage!==1&&balance)line(head,'Tabungan persalinan',money(balance.saved)+' dari '+money(balance.target));
        const a=age();
        if(a)note(head,'HPL '+long(a.hpl)+(a.days<280?' · '+(280-a.days)+' hari lagi':' · Hubungi tenaga kesehatan'));
        if(v?.phone&&/^[+0-9 ()-]+$/.test(v.phone.trim())){
            const link=node('a','Telepon kontak darurat · '+v.phone,'pg-badge');link.href='tel:'+v.phone.replace(/[^0-9+]/g,'');head.append(link);
        }
        chips(head,['Isi tas','Rencana & biaya','Kontraksi'],birthPage,i=>{if(leaveDraft()){birthPage=i;render()}});
        if(birthPage===1)return birthPlan(v);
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

        chips(head,['Semua','Sudah siap','Belum siap'],bagFilter,i=>{if(leaveDraft()){bagFilter=i;render()}});
        button(head,'Cetak checklist / PDF',bagReport);
        const show=ready=>!bagFilter||(bagFilter===1?ready:!ready);
        const grid=box(root,'pm-pair');let index=12;
        for(const [i,[title,name,labels]] of groups.entries()){
            const ids=labels.map(x=>typeof x==='number'?x:index++);
            const has=n=>!!val('pg-bag')?.includes(n);
            if(!ids.some(n=>show(has(n))))continue;
            const c=node('details','','pm-card well-group pg-bag tone-'+i);
            c.open=!collapsed.has(i);c.ontoggle=()=>{if(c.isConnected)c.open?collapsed.delete(i):collapsed.add(i)};
            grid.append(c);
            const done=ids.filter(has).length;
            const h=node('summary',title+' · '+(ids.length-done)+' tersisa');h.prepend(icon(name));c.append(h);
            bar(c,done,ids.length);
            labels.forEach((x,j)=>{if(show(has(ids[j])))tick(c,'pg-bag',ids[j],bag[ids[j]]||x)});
        }
        if(!grid.childElementCount)note(grid,'Tidak ada barang standar untuk filter ini.');
        const custom=card(root,'Tambahan pribadi');
        extra.forEach((x,i)=>{
            if(!show(x.ready))return;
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
    function moodFace(i){
        const mouth=['M8 14Q12 20 16 14','M9 15Q12 17 15 15','M8 16l2-2 2 2 2-2 2 2','M8 17Q12 12 16 17','M10 16h4'][i];
        const eyes=['M6 10q2-3 4 0m4 0q2-3 4 0','M6 10q2 2 4 0m4 0q2 2 4 0','M8 9v2m8-2v2','M6 10l3-1m6 0 3 1','M6 10h4m4 0h4'][i];
        const face=document.createElementNS('http://www.w3.org/2000/svg','svg');
        face.setAttribute('viewBox','0 0 24 24');face.setAttribute('aria-hidden','true');
        face.append(document.createElementNS(face.namespaceURI,'path'));
        face.setAttribute('class','mood-face');
        face.firstChild.setAttribute('d','M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Z '+eyes+' '+mouth);
        return face;
    }
    function journalWidgets(f){
        function toolbar(field){
            const row=node('div','','gp-pills');row.addEventListener('click',()=>edited=true);
            field.parentElement.after(row);return row;
        }
        const moods=toolbar(f.mood),faces=scales.mood.slice(1);
        const moodButtons=faces.map((label,i)=>{
            const b=button(moods,label,()=>{f.mood.value=String(i+1);f.mood.onchange()});
            b.prepend(moodFace(i));return b;
        });
        f.mood.onchange=()=>moodButtons.forEach((b,i)=>b.setAttribute('aria-pressed',+f.mood.value===i+1));
        f.mood.onchange();
        const water=toolbar(f.water);
        function fill(){
            water.replaceChildren();
            const base=Math.max(0,Math.ceil((+f.water.value||1)/8)-1)*8;
            button(water,'−',()=>{f.water.value=Math.max(0,+f.water.value-1);fill()}).ariaLabel='Kurangi satu gelas';
            for(let i=base+1;i<=Math.min(100,base+8);i++){
                const b=button(water,'',()=>{f.water.value=i;fill()});
                b.append(icon('glass-water'),node('small',String(i)));b.ariaLabel=i+' gelas';b.setAttribute('aria-pressed',+f.water.value>=i);
            }
            button(water,'+',()=>{f.water.value=Math.min(100,+f.water.value+1);fill()}).ariaLabel='Tambah satu gelas';
        }
        f.water.oninput=fill;fill();
        for(const [k,choices] of [['symptoms',['Mual','Pegal','Kembung','Lelah']],['activity',['Jalan kaki','Peregangan','Istirahat']]]){
            const row=toolbar(f[k]);
            choices.forEach((label,i)=>{
                const b=button(row,label,()=>{
                    const list=f[k].value.split(', ').filter(Boolean);
                    const next=(list.includes(label)?list.filter(x=>x!==label):[...list,label]).join(', ');
                    if(next.length<=500)f[k].value=next;
                    f[k].oninput();
                });
                b.prepend(icon((k==='activity'?['person-walking','person','bed']:['face-dizzy','person','heart','moon'])[i]));
            });
            f[k].oninput=()=>Array.from(row.children).forEach((b,i)=>b.setAttribute('aria-pressed',f[k].value.split(', ').includes(choices[i])));
            f[k].oninput();
        }
    }
    function moodWeek(parent,values){
        const row=box(parent,'pg-habit');
        row.append(node('span','Mood'));
        for(const v of values){
            const text=v?.mood?scales.mood[v.mood]:'Belum diisi';
            const item=node('small',v?.mood?'':'·',v?.mood?'filled':'');
            item.title=text;item.ariaLabel=text;
            if(v?.mood)item.append(icon('face-'+['','smile','meh','grimace','sad-tear','tired'][v.mood]));
            row.append(item);
        }
        const totals=new Map();
        for(const v of values)if(v?.mood)totals.set(scales.mood[v.mood],(totals.get(scales.mood[v.mood])||0)+1);
        if(totals.size)note(parent,Array.from(totals,([k,n])=>k+' '+n+' hari').join(' · '));
        const sleep=values.filter(v=>Number.isFinite(v?.hours));
        if(sleep.length)line(parent,'Tidur · '+sleep.length+' hari tercatat',(sleep.reduce((s,v)=>s+v.hours,0)/sleep.length).toFixed(1)+' jam rata-rata');
        line(parent,'Vitamin ditandai diminum',values.filter(v=>v?.taken).length+' hari');
    }
    function personalReport(){
        const p=popup('Ringkasan pribadi pendamping Buku KIA');
        note(p,'Pilih data untuk konsultasi. Termasuk riwayat lintas bulan di akun ini. Periksa pratinjau sebelum mencetak. Foto, kontak dan pesan pribadi tidak disertakan.');
        const chosen=new Set();
        ['Identitas & tanggal acuan','Hasil kontrol dan obat','Berat badan','Keluhan dan vitamin','Persiapan persalinan'].forEach((x,i)=>checkRow(p,x,false,on=>on?chosen.add(i):chosen.delete(i)));
        primary(p,'Pratinjau ringkasan',()=>{
            const output=node('div',''),block=t=>box(output,'well-entry',t);
            if(chosen.has(0)){
                const r=block('Identitas · '+long(today()));
                line(r,'Nama',user.name||'Belum diisi');
                const a=age();
                if(a){
                    line(r,'Usia perkiraan',a.label);line(r,'HPL',long(a.hpl));
                    if(val('pg-profile').basis==='hpht')line(r,'HPHT',long(val('pg-profile').date));
                }
            }
            if(chosen.has(1))for(const k of keys('pg-visit-')){
                const x=val(k),r=block('Kontrol · '+long(k.slice(9)));
                for(const [field,label] of Object.entries({...visitLabels,next:'Kontrol berikutnya'}))if(x[field])line(r,label,x[field]);
            }
            if(chosen.has(2)){
                const dates=keys('pg-weight-'),r=block('Berat badan');
                if(val('pg-body'))line(r,'Sebelum hamil',val('pg-body').kg+' kg');
                if(dates.length)chart(r,dates.map(k=>k.slice(-10)),dates.map(k=>val(k).kg),'kg');
                for(const k of dates)line(r,long(k.slice(-10)),val(k).kg+' kg');
            }
            if(chosen.has(3))for(const k of keys('pg-diary-')){
                const v=val(k);
                if(!v.symptoms&&!v.vitamin&&!v.taken&&!v.nausea)continue;
                const r=block('Jurnal · '+long(k.slice(-10)));
                if(v.symptoms)line(r,'Keluhan',v.symptoms);
                if(v.nausea)line(r,'Mual atau muntah',scales.nausea[v.nausea]);
                if(v.vitamin||v.taken)line(r,'Vitamin',[v.vitamin,v.taken?'Ditandai diminum':''].filter(Boolean).join(' · '));
            }
            if(chosen.has(4)){
                const r=block('Persiapan persalinan'),v=val('pg-birth')||{},extra=val('pg-extra')||[];
                line(r,'Isi tas',(extra.filter(x=>x.ready).length+(val('pg-bag')||[]).length)+' dari '+(42+extra.length));
                for(const k of ['place','provider','wishes','feeding','questions'])if(v[k])line(r,birthFields[k],v[k]);
            }
            if(!output.childElementCount)return showToast('Pilih bagian yang sudah memiliki catatan.');
            printSection(output,'Catatan pribadi · Pelengkap Buku KIA');
        });
    }
    function diaryEntry(day,focusField='',mood=0){
        const key='pg-diary-'+day,p=popup('Jurnal · '+long(day));
        const options=Object.entries(scales).map(([name,list])=>'<label>'+list[0]+'<select name="'+name+'">'+list.map((s,i)=>'<option value="'+i+'">'+(i?s:'Lewati')+'</option>').join('')+'</select></label>').join('');
        const f=form(p,options+'<label>Air putih (gelas)<input name="water" type="number" min="0" max="100"></label><label>Durasi tidur (jam)<input name="hours" type="number" step=".1" min="0" max="24"></label><label class="pm-tick"><input type="checkbox" name="taken"><span>Vitamin sudah diminum</span></label>'+fields(diaryFields),'Simpan jurnal',v=>{
            for(const k in scales)v[k]=+v[k];
            v.taken=f.taken.checked;
            if(v.hours!=='')v.hours=Number(v.hours);
            if(v.water!=='')v.water=+v.water;
            if(v.water===''&&v.hours===''&&!Object.values(v).some(Boolean))return showToast('Isi minimal satu bidang.');
            diaryMonth=isoMonth(day);save(key,v);
        });
        prefill(f,val(key));f.taken.checked=!!val(key)?.taken;
        if(mood){f.mood.value=String(mood);edited=true}
        journalWidgets(f);if(val(key))del(p,key);
        if(focusField){
            const field=f.namedItem(focusField);
            field.focus({preventScroll:true});field.scrollIntoView({block:'center'});
        }
    }
    function diary(){
        const quick=card(root,'Bagaimana perasaan Ibu hari ini?','daily-check');
        const faces=box(quick,'daily-faces'),entry=val('pg-diary-'+today());
        scales.mood.slice(1).forEach((label,i)=>{
            const b=button(faces,label,()=>diaryEntry(today(),'',i+1));
            b.setAttribute('aria-pressed',entry?.mood===i+1);
            b.prepend(moodFace(i));
        });
        const links=box(quick,'daily-links');
        for(const [key,label,symbol] of [['water','Air putih','glass-water'],['vitamin','Vitamin','capsules'],['hours','Tidur','moon'],['activity','Aktivitas','person-walking'],['symptoms','Keluhan','heart-pulse'],['letter','Pesan bayi','envelope']]){
            button(links,label,()=>diaryEntry(today(),key)).prepend(icon(symbol));
        }
        note(quick,'Pilih untuk membuka jurnal hari ini. Simpan setelah selesai.');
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
        moodWeek(summary,values);
        const water=values.map(v=>v?.water);
        if(water.some(Number.isFinite)){summary.append(node('h4','Air putih · gelas'));chart(summary,days,water,'gelas')}
        const album=card(left,'Foto perjalanan','well-group');
        note(album,'Foto disimpan terenkripsi di browser perangkat ini saja. Simpan foto asli karena data hilang bila penyimpanan browser dihapus. Kunci album tidak dapat dipulihkan.');
        button(album,'Buka album pribadi',()=>openBumpAlbum(popup('Album pribadi'),user.login,weeks));
        const list=card(right,'Riwayat jurnal');
        if(!dates.length)note(list,'Mulai dengan suasana hati atau tulis pesan untuk si kecil.');
        for(const d of dates.reverse()){
            const v=val('pg-diary-'+d),row=node('details','');
            row.append(node('summary',long(d)+(v.mood?' · '+scales.mood[v.mood]:'')));
            for(const [k,a] of Object.entries(scales))if(v[k])line(row,a[0],a[v[k]]);
            if(Number.isFinite(v.hours))line(row,'Tidur',v.hours+' jam');
            if(v.taken)line(row,'Vitamin','Ditandai diminum');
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
            const doc=preview.cloneNode(true);doc.id='pg-paper';
            doc.prepend(node('strong',el('page-title').nextElementSibling.textContent+' · Ruang Kehamilan','report-brand'));document.body.append(doc);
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
                    if(Number.isFinite(v.hours))line(row,'Tidur',v.hours+' jam');
                    if(v.taken)line(row,'Vitamin','Ditandai diminum');
            if(v.water!=='')line(row,'Air putih',v.water+' gelas');
                    for(const [key,label] of Object.entries(diaryFields))if(key!=='letter'&&v[key])line(row,label,v[key]);
                }
            }
            printSection(section,'Ruang Kehamilan · '+fmt(month.value+'-01',{month:'long',year:'numeric'}));
        });
    }
    function leaveDraft(){
        return !root.querySelector('form[data-dirty]')||confirm('Pindah dan buang perubahan yang belum disimpan?');
    }
    function select(i){
        if(!leaveDraft())return;
        portalBack.visit('pregnancy',i);tab=i;status.textContent='';render();
        if(nav.getBoundingClientRect().top<0)el('tab-pregnancy').scrollIntoView({block:'start'});
    }
    function render(){

        clearInterval(timerId);
        nav.replaceChildren();root.replaceChildren();
        tabs.forEach((t,i)=>{
            const b=button(nav,t,()=>select(i));b.prepend(portalSymbol(icons[i]));b.setAttribute('aria-pressed',tab===i);
        });
        const a=age(),valid=trimester(a?.week??null);
        el('pg-kicker').textContent='RUANG KEHAMILAN  /  '+long(today());
        el('pg-title').textContent=tab===0&&valid?'Hai '+(user.name||'Ibu')+(val('pg-name')?', bersama '+val('pg-name').baby:'')+' · '+a.label:titles[tab];
        el('pg-sub').textContent=['Ikuti perkembangan si kecil, minggu demi minggu.','Simpan jadwal, hasil pemeriksaan, dan pertanyaan untuk bidan.','Lihat perubahan dari satu pengukuran ke pengukuran berikutnya.','Catat gerakan dan kenali pola si kecil.','Siapkan kebutuhan ibu, bayi, dan pendamping.','Bagaimana harimu, Bu?'][tab];
        el('pg-art').innerHTML=bumpArtwork(tab,valid?a.week:null);
        const banner=el('pg-art').parentElement;
        banner.querySelector('.mobile-due')?.remove();
        banner.classList.toggle('has-due',!!(tab===0&&valid));
        if(tab===0&&valid){
            const due=box(banner,'mobile-due');
            const pct=Math.max(0,Math.min(100,Math.floor(a.days*100/280)));
            due.append(node('strong','HPL '+long(a.hpl)),node('span','Trimester '+valid+' · '+(a.days<280?(280-a.days)+' hari lagi':'HPL tiba atau terlewati')));
            bar(due,pct,100);due.append(node('strong',pct+'%'));
        }
        const alert=box(root,'pg-safety');
        const detail=node('details','');
        detail.append(node('summary','Tanda bahaya'));
        note(detail,'Kapan harus segera mencari pertolongan? Jika terjadi perdarahan, ketuban keluar, nyeri perut hebat, kejang, sakit kepala berat atau gerakan bayi berubah, segera hubungi tenaga kesehatan atau ke IGD.');
        alert.append(detail);
        button(alert,'Kontak darurat',emergency).prepend(portalSymbol('phone'));

        if(tab===3)alert.prepend(node('strong','Gerak bayi berkurang, berhenti atau berubah dari biasanya? Segera hubungi tenaga kesehatan atau ke IGD. Jangan menunggu hitungan selesai.'));
        [overview,appointments,weight,movements,birth,diary][tab]();
        const foot=box(root,'pm-row pg-footer');
        foot.append(node('small','Catatan pribadi untuk dibahas saat konsultasi. Gunakan perangkat tepercaya.'));
        button(foot,'Ringkasan pendamping Buku KIA',personalReport);
        button(foot,'Laporan bulanan / PDF',reportPicker).prepend(icon('file-pdf'));
    }
    const init=()=>{if(user?.history&&user.audience==='Ibu Hamil')load()};
    document.addEventListener('anc-changed',()=>{if(items)summary()});
    document.addEventListener('member-ready',init);init();
    return {async open(target=0){if(busy||root.querySelector('form[data-dirty]'))return;nav.replaceChildren();root.replaceChildren();status.textContent='Memuat…';if(await load())select(target)}};
})();
