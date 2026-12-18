'use strict';
const kids=(()=>{
 const root=el('kid-space'),dialog=el('kid-dialog');
 const today=()=>dateKey(new Date()),date=d=>new Date(d+'T12:00:00');
 const plus=(d,n)=>{const a=date(d);a.setDate(a.getDate()+n);return dateKey(a)};
 const uid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
 const names={growth:'Pertumbuhan',skill:'Perkembangan',shot:'Imunisasi',meal:'MPASI',sleep:'Tidur',journal:'Jurnal anak',moment:'Momen pertama',play:'Stimulasi',report:'Laporan PDF'};
 const labels={name:'Nama panggilan',day:'Tanggal',sex:'Jenis kelamin',weeks:'Usia kehamilan saat lahir (minggu penuh)',weight:'Berat (kg)',height:'Panjang / tinggi (cm)',head:'Lingkar kepala (cm)',note:'Catatan',title:'Judul',texture:'Tekstur',portion:'Porsi',response:'Respons anak',status:'Status',ingredients:'Bahan',reaction:'Reaksi',place:'Fasilitas',batch:'Nomor batch',awakenings:'Terbangun',start:'Mulai',end:'Bangun'};
 const avatarNames=['','Bola','Balok','Percakapan','Puzzle','Perasaan','Pilihan'];
 const measures=['weight','height','head'];
 let data={},appointments={},child='',page='',group=null,category='',equipment='',favorite=false,visibleGames=6,clock,busy=false,ticket=0;
 const base=()=> 'kd-'+child+'-',val=k=>data[k]?.value,profile=()=>val(base()+'profile');
 const profiles=()=>Object.keys(data).filter(k=>k.endsWith('-profile')).sort();
 const keys=k=>Object.keys(data).filter(x=>x.startsWith(base()+k+'-')).sort((a,b)=>val(b).day.localeCompare(val(a).day)||b.localeCompare(a));
 const add=(p,t,s='',c='')=>{const a=node(t,s,c);p.append(a);return a};
 const row=p=>add(p,'div','','kd-row');
 const btn=(p,t,fn,main=false)=>{const b=homeButton(p,t,fn);if(main)b.className='primary';return b};
 function card(p,t){const a=add(p,'section','','kd-card');if(t)add(a,'h3',t);return a}
 function months(start,end=today()){
    const a=date(start),b=date(end);
    return 12*(b.getFullYear()-a.getFullYear())+b.getMonth()-a.getMonth()-(b.getDate()<Math.min(a.getDate(),new Date(b.getFullYear(),b.getMonth()+1,0).getDate())?1:0);
 }
 function age(p){
    const m=months(p.day);
    const a=date(p.day),day=a.getDate();
    a.setDate(1);a.setMonth(a.getMonth()+m);
    a.setDate(Math.min(day,new Date(a.getFullYear(),a.getMonth()+1,0).getDate()));
    const days=(Date.parse(today())-Date.parse(dateKey(a)))/86400000;
    return [m>=12?Math.floor(m/12)+' tahun':'',m%12?m%12+' bulan':'',days||!m?days+' hari':''].filter(Boolean).join(' ');
 }
 function adjusted(p){return p.weeks&&+p.weeks<37&&months(p.day)<24?plus(p.day,(40-p.weeks)*7):p.day}
 function focus(){
    if(!user.audience.startsWith('Ibu dengan')||!profile())return;
    journey('Ruang Si Kecil',profile().name+' · '+age(profile()),'Pilih aktivitas atau lihat catatan hari ini.');
    dailyActions([['Stimulasi hari ini',()=>open('play'),keys('play').some(k=>val(k).day===today())],['Jurnal anak',()=>open('journal'),keys('journal').some(k=>val(k).day===today())]]);
 }
 async function load(){
    const n=++ticket,r=await api('children');
    if(ticket!==n)return false;
    data=r.items;appointments=r.appointments||{};child=r.selected||child;
    if(!profile())child=profiles()[0]?.split('-')[1]||'';
    focus();return true;
 }
 document.addEventListener('member-ready',()=>{if(user.audience.startsWith('Ibu dengan'))load().catch(report)});
 async function open(k='',birth='',quick=false){
    if(busy)return;
    try{
        switchTab('children',k==='new'?'':k);root.replaceChildren();add(root,'p','Memuat…');
        if(!await load())return;
        page=k==='new'?'':k;resetPlay();render();
        if(k==='new')edit('profile','',{day:birth});
        else if(quick&&profile()&&['growth','meal','journal'].includes(k))edit(k);
    }catch(e){root.textContent='Data belum dapat dimuat.';btn(root,'Coba lagi',()=>open(k,birth,quick));report(e)}
 }
 function resetPlay(){
    category=equipment='';favorite=false;visibleGames=6;group=suggestedBand(profile());
 }
 function suggestedBand(p){
    if(!p)return null;
    const m=months(adjusted(p));
    return m>=0&&m<=36?Math.min(11,Math.floor(m/3)):null;
 }
 function gamesFor(band){return childGames.filter(g=>g.band===band)}
 function art(g){return node('span','','play-art play-area-'+(g.id%6))}
 function development(c,p){
    const band=suggestedBand(p);
    add(c,'p','Catat apa yang anak lakukan sendiri, kapan ia meminta bantuan dan perubahan sejak terakhir bermain. Jika ada kemampuan yang hilang atau Ibu khawatir, segera konsultasikan dengan tenaga kesehatan.');
    if(band===null)return;
    add(c,'small','Pilih hal yang ingin diamati. Ini contoh untuk mengobrol dengan tenaga kesehatan, bukan tes atau daftar kelulusan.');
    const prompts=[
        'Ke arah mana ia menoleh atau menggerakkan tangan saat disapa?',
        'Apa yang ia lakukan saat mainan didekatkan ke tangannya?',
        'Bagaimana ia membalas suara atau mengikuti benda yang bergerak?',
        'Bagaimana ia mencari mainan atau mengajak bermain lagi?',
        'Bagaimana ia memberi tahu Ibu tentang benda yang diinginkan?',
        'Gerakan atau bunyi apa yang ia tiru dari orang di rumah?',
        'Apa yang ia lakukan saat diajak mengikuti arahan sederhana?',
        'Bagaimana ia menggunakan isyarat atau kata saat memilih permainan?',
        'Bagaimana ia bermain pura-pura dan menyampaikan keinginannya?',
        'Bagaimana ia bergantian atau menyelesaikan masalah kecil?',
        'Apa yang ia ceritakan saat melihat gambar bersama?',
        'Bagaimana ia mengurutkan kegiatan dan mengajak orang lain bermain?'
    ];
    const prompt=add(c,'strong','Pilih kategori untuk melihat contoh.');
    const grid=add(c,'div','','kd-grid');
    for(const game of gamesFor(band).slice(0,6)){
        const b=btn(grid,game.area,()=>{
            prompt.textContent=game.area+' · '+prompts[band];
            modal(game.area);
            add(dialog,'p',game.steps);add(dialog,'small',prompts[band]);
            btn(dialog,'Catat pengamatan',()=>edit('skill','',{title:game.area,note:''}),true);
            btn(dialog,'Lihat stimulasi terkait',()=>{dialog.close();resetPlay();category=game.area;go('play')});
        });
        b.prepend(art(game));
    }
 }
 function meals(c,p){
    const m=months(p.day);
    const [heading,text]=p.weeks&&+p.weeks<37&&m<24?
      ['Riwayat lahir prematur','Bahas kesiapan, waktu mulai dan tekstur MPASI bersama dokter anak. Usia kalender saja belum cukup untuk menentukan kesiapan.']:
      m<6?['Persiapan MPASI','MPASI umumnya dimulai sekitar usia 6 bulan. Gunakan waktu ini untuk menyiapkan alat makan dan berdiskusi dengan tenaga kesehatan.']:
      m<9?['6 sampai 8 bulan','Mulai dengan sedikit makanan lumat kental. Tingkatkan tekstur bertahap sesuai kemampuan. Tawarkan makan utama 2 sampai 3 kali sehari.']:
      m<12?['9 sampai 11 bulan','Coba makanan lembut yang dicincang halus dan tingkatkan tekstur sesuai kemampuan. Tawarkan makan utama 3 sampai 4 kali sehari.']:
      m<24?['12 sampai 23 bulan','Sesuaikan tekstur dan potongan makanan keluarga agar mudah dikunyah. Tawarkan makan utama 3 sampai 4 kali sehari.']:
      ['Makan bersama keluarga','Ajak anak ikut makan bersama dan catat makanan yang mulai disukai serta tekstur yang masih sulit.'];
    add(c,'strong',heading);add(c,'p',text);
    if(m>=6&&m<24)add(c,'p','Lanjutkan ASI bila menyusui. Tawarkan makanan beragam, termasuk sumber protein seperti telur matang atau ikan tanpa duri. Ikuti tanda lapar dan kenyang, hindari memaksa.');
    const help=add(c,'details');add(help,'summary','Cara menyajikan dengan aman');
    add(help,'p','Cuci tangan dan alat makan. Dampingi anak duduk tegak saat makan. Sesuaikan ukuran, bentuk dan kelembutan makanan. Hindari kacang utuh, anggur utuh dan potongan keras atau lengket.');
    add(help,'small','Acuan: Kemenkes RI, Juknis Pemantauan Praktik MP-ASI Anak 6 sampai 23 Bulan, WHO Infant and young child feeding, CDC Choking Hazards.');
    btn(c,'Rencanakan menu di Agenda',()=>plan('MPASI'));
 }
 function go(k){portalBack.visit('children',k);page=k;render();window.scrollTo({top:0,behavior:'instant'})}
 async function change(fn){
    if(busy)return;
    busy=root.inert=dialog.inert=true;
    try{await fn();dialog.close();focus();render()}
    catch(e){report(e)}finally{busy=root.inert=dialog.inert=false}
 }
 async function write(key,value){
    const r=await api('children',{op:value?'save':'delete',key,rev:data[key]?.rev||'',value});
    if(value)data[key]={value,rev:r.rev};else delete data[key];
 }
 function field(p,k,t,type='text',v='',required=false){
    const l=add(p,'label',t+(required?' *':''));
    const a=add(l,Array.isArray(type)?'select':type==='textarea'?'textarea':'input');a.name=k;
    if(Array.isArray(type))for(const o of type)add(a,'option',o||'Belum dipilih').value=o;
    else if(type!=='textarea')a.type=type;
    if(type==='date'){a.min='2000-01-01';a.max=today()}
    if(type==='number'){a.step=k==='weeks'?'1':'0.001';a.min=k==='weeks'?20:0.001;a.max=k==='weeks'?45:k==='head'?100:250}
    if(['text','textarea'].includes(type))a.maxLength=k==='name'?40:k==='title'?100:500;
    a.value=v;a.required=required;return a;
 }
 let edited=false;
 function mayClose(){return !busy&&(!edited||confirm('Tutup tanpa menyimpan catatan anak?'))}
 window.addEventListener('beforeunload',e=>{
    if(busy||(edited&&dialog.open)){e.preventDefault();e.returnValue=''}
 });
 function modal(title){
    edited=false;delete dialog.dataset.game;
    dialog.replaceChildren();const h=row(dialog);add(h,'h2',title);btn(h,'Tutup',()=>{if(mayClose())dialog.close()});
    dialog.showModal();dialog.scrollTop=0;
 }
 dialog.oncancel=e=>{if(!mayClose())e.preventDefault()};
 function edit(k,key='',seed={}){
    const v=val(key)||seed,isProfile=k==='profile';
    modal(isProfile?(key?'Ubah profil':'Tambah anak'):names[k]+' · '+profile().name);
    const f=add(dialog,'form');
    f.oninput=()=>{edited=true};
    if(isProfile)field(f,'name',labels.name,'text',v.name,true);
    const day=field(f,'day',isProfile?'Tanggal lahir':'Tanggal','date',v.day||(isProfile?'':today()),true);
    if(!isProfile)day.min=profile().day;
    if(isProfile){
        field(f,'avatar','Avatar (opsional)',avatarNames,v.avatar);
        const more=add(f,'details');add(more,'summary','Data lahir dan kesehatan (opsional)');
        const sex=field(more,'sex',labels.sex,['','P','L'],v.sex);
        sex.options[1].text='Perempuan';sex.options[2].text='Laki-laki';
        field(more,'weeks',labels.weeks,'number',v.weeks);
        for(const x of measures)field(more,x,labels[x]+' saat lahir','number',v[x]);
        field(more,'note','Riwayat kesehatan','textarea',v.note);
        more.addEventListener('invalid',()=>more.open=true,true);
    }else{
        if(k==='growth'){
            for(const x of measures)field(f,x,labels[x],'number',v[x]);
            const unit=field(f,'unit','Satuan berat',['kg','gram']);unit.value='kg';
            const weight=f.elements.weight;
            weight.parentNode.before(unit.parentNode);
            unit.onchange=()=>{
                weight.max=unit.value==='gram'?250000:250;
                weight.parentNode.firstChild.textContent='Berat ('+unit.value+')';
                if(weight.value)weight.value=String(Number((+weight.value*(unit.value==='gram'?1000:.001)).toFixed(6)));
            };
        }
        else if(k==='sleep'){
            day.hidden=true;day.parentElement.hidden=true;
            for(const x of ['start','end']){
                const d=new Date(+(v[x]||Date.now()));
                field(f,x,labels[x],'datetime-local',new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,19),true).step=1;
            }
        }else{
            const t=field(f,'title',({shot:'Nama vaksin dan dosis',meal:'Menu',skill:'Kemampuan yang diamati',play:'Permainan',moment:'Momen',journal:'Kondisi hari ini'})[k],'text',v.title,true);
            if(k==='play')t.readOnly=true;
            if(k==='meal')for(const x of ['texture','portion','response'])field(f,x,labels[x],'text',v[x]);
            if(k==='shot')field(f,'status','Status',['Sudah diberikan'],v.status||'Sudah diberikan');
            if(k==='play')field(f,'response',labels.response,['Sudah dicoba','Anak menyukainya','Belum tertarik','Coba lagi nanti'],v.response||'Sudah dicoba');
        }
        if(k==='meal'){
            choices(f,f.elements.response,['Lahap','Makan sebagian','Mencoba sedikit','Menolak','Ada keluhan']);
            field(f,'ingredients','Bahan makanan','text',v.ingredients);
            field(f,'reaction','Reaksi yang diamati','text',v.reaction);
        }
        if(k==='shot'){
            field(f,'place','Lokasi pelayanan','text',v.place);
            field(f,'batch','Nomor batch vaksin','text',v.batch);
        }
        if(k==='sleep')field(f,'awakenings','Catatan terbangun','text',v.awakenings);
        if(k==='moment')choices(f,f.elements.title,['Senyum pertama','Tertawa pertama','Tengkurap pertama','Gigi pertama','MPASI pertama','Duduk pertama','Langkah pertama','Kata pertama','Ulang tahun pertama']);
        if(k==='journal')choices(f,f.elements.title,['Ceria','Tenang','Rewel','Mengantuk','Kurang nyaman']);
        const note=field(f,'note','Catatan (opsional)','textarea',v.note);
        if(k==='journal')choices(f,note,['Nafsu makan','Aktivitas','BAB dan BAK','Keluhan','Kebiasaan baru','Cerita hari ini'],true);
        if(k==='skill')choices(f,note,['Sudah pernah terlihat','Sedang mencoba','Belum teramati','Minta bantuan'],true);
    }
    add(f,'button','Simpan','primary').type='submit';
    f.onsubmit=e=>{
        e.preventDefault();const obj=Object.fromEntries(new FormData(f));
        if(k==='growth'||isProfile){
            if(obj.unit==='gram'&&obj.weight)obj.weight=String(+obj.weight/1000);
            delete obj.unit;
            const p=isProfile?obj:profile(),i=months(p.day,obj.day);
            const suspect=measures.filter(x=>{
                if(!obj[x])return false;
                const bounds=(p.sex?[p.sex]:['L','P']).map(s=>childBounds[s][x][i]).filter(Boolean);
                return bounds.length&&bounds.every(b=>+obj[x]<b[0]||+obj[x]>b[3]);
            });
            if(suspect.length&&!confirm('Periksa angka dan satuan sebelum menyimpan. Jauh dari acuan bulanan WHO ('+suspect.map(x=>labels[x]+' '+obj[x]).join(', ')+'). Ini hanya pemeriksaan input. Tetap simpan?'))return;
        }
        change(async()=>{
            const id=isProfile&&!key?uid(8):child;
            if(k==='sleep'){
                obj.day=obj.start.slice(0,10);
                for(const x of ['start','end'])obj[x]=String(Date.parse(obj[x]));
            }
            await write(key||'kd-'+id+'-'+k+(isProfile?'':'-'+uid(6)),obj);
            if(isProfile){child=id;resetPlay()}
        });
    };
 }
 function describe(v){
    return Object.entries(v).filter(([k,x])=>x&&k!=='day').map(([k,x])=>labels[k]+': '+(['start','end'].includes(k)?new Date(+x).toLocaleString('id-ID'):x)).join(' · ')+(v.end?' · '+Math.round((v.end-v.start)/60000)+' menit':'');
 }
 function history(k){
    const c=card(root,'Riwayat '+names[k].toLowerCase());
    if(!keys(k).length)add(c,'p','Belum ada catatan.');
    for(const key of keys(k)){
        const a=add(c,'article'),v=val(key);a.dataset.day=v.day;add(a,'strong',wellness.long(v.day));add(a,'p',describe(v));
        const r=row(a);btn(r,'Ubah',()=>edit(k,key));btn(r,'Hapus',()=>{if(confirm('Hapus catatan ini?'))change(()=>write(key,null))});
    }
 }
 function render(){
    clearInterval(clock);root.replaceChildren();
    markDestination(page==='play'?'play':'children');
    el('page-title').textContent=page==='play'?'Stimulasi Anak':'Ruang Si Kecil';
    const p=profile(),hero=add(root,'div','','kd-banner'),copy=add(hero,'div');
    add(copy,'small',names[page]||'RUANG SI KECIL');add(copy,'h2',p?p.name+' · '+age(p):'Temani si kecil tumbuh');
    if(p&&adjusted(p)!==p.day)add(copy,'p',adjusted(p)>today()?'Usia koreksi belum mencapai nol. Diskusikan aktivitas dengan dokter.':'Perkiraan usia koreksi untuk bermain · '+age({day:adjusted(p)}));
    if(page)add(hero,'span','','kd-icon kd-'+page);
    else if(p?.avatar)add(hero,'span','','play-art play-area-'+(avatarNames.indexOf(p.avatar)-1));
    else add(hero,'span','','kd-art'+(p&&months(p.day)>=12?' big':''));
    const bar=row(root);
    if(!page&&p)add(copy,'small','Lahir '+wellness.long(p.day));
    if(page)hero.classList.add('kd-compact');
    if(page)btn(bar,'‹ Ringkasan',()=>go(''));
    const manage=p?add(bar,'details','','kd-manage'):bar;
    if(p)add(manage,'summary',profiles().length>1?'Ganti anak / Kelola profil':'Kelola profil');
    if(p){
        const s=add(manage,'select');s.setAttribute('aria-label','Pilih anak');
        for(const key of profiles())add(s,'option',val(key).name+' · '+wellness.long(val(key).day)).value=key.split('-')[1];
        s.hidden=profiles().length===1;s.value=child;s.onchange=()=>change(async()=>{
            const next=s.value;s.value=child;
            await api('children',{op:'focus',child:next});
            child=next;resetPlay();
        });
        btn(manage,'Ubah profil',()=>edit('profile',base()+'profile'));
    }
    btn(manage,'+ Tambah anak',()=>edit('profile'),!p);
    if(!p&&page!=='play'){
        add(card(root,'Mulai dari sini'),'p','Cukup nama panggilan dan tanggal lahir. Ibu juga bisa memilih permainan tanpa profil.');
        btn(root,'Coba stimulasi',()=>go('play'));
        add(root,'small','Pilih Stimulasi untuk bermain tanpa profil. Menu pencatatan akan membuka formulir profil.');
        overview(null);return;
    }
    if(!page)return overview(p);
    if(page==='report')return printView();
    if(page==='play'){games();if(p)history('play');return}
    const c=card(root,'');
    if(page==='growth'||page==='meal')btn(c,'Tambah catatan',()=>edit(page),true);
    if(page==='growth')charts(c,p);
    if(page==='skill')development(c,p);
    if(page==='shot'){
        add(c,'p','Gunakan jadwal dari Buku KIA atau petugas imunisasi. Pengingat tampil di Agenda.');
        btn(c,'Jadwalkan imunisasi',()=>{
            modal('Jadwal imunisasi');
            const f=add(dialog,'form');
            f.oninput=()=>edited=true;
            field(f,'day','Tanggal','date',today(),true).max='2099-12-31';
            f.elements.day.min=today();
            field(f,'vaccine','Vaksin dan dosis','text','',true).maxLength=40;
            add(f,'button','Simpan ke Agenda','primary').type='submit';
            f.onsubmit=e=>{
                e.preventDefault();
                change(async()=>{
                    const {day,vaccine}=Object.fromEntries(new FormData(f));
                    await api('children',{op:'appointment',child,day,vaccine});
                    const list=appointments[child]??=[];
                    list.push({day_date:day,title:'Imunisasi · '+p.name+' · '+vaccine,completed:0});
                    list.sort((a,b)=>a.day_date.localeCompare(b.day_date));
                });
            };
        });
        add(c,'strong','Jadwal di Agenda');
        const list=appointments[child]||[];
        if(!list.length)add(c,'small','Belum ada jadwal yang ditautkan ke profil ini. Periksa Agenda untuk jadwal lama.');
        for(const a of list){
            const state=+a.completed?'Agenda selesai':a.day_date<today()?'Perlu dikonfirmasi':'Terjadwal';
            const b=btn(c,wellness.long(a.day_date)+' · '+a.title+' · '+state,()=>showAgenda(date(a.day_date)));
            b.classList.add(+a.completed?'kd-done':a.day_date<today()?'kd-check':'kd-next');
        }
        add(c,'small','Jadwal dan riwayat pemberian dicatat terpisah. Tambahkan catatan setelah vaksin diberikan.');
        if(!el('baby-dob').closest('[hidden]'))btn(c,'Lihat acuan jadwal',()=>{switchTab('tools');el('baby-dob').value=p.day;el('baby-dob').dispatchEvent(new Event('input'));el('baby-dob').scrollIntoView({block:'center'})});
    }
    if(page==='meal'){
        add(c,'small',keys('meal').filter(k=>val(k).day===today()).length+' catatan makan hari ini');
        planner(c);meals(c,p);
        const log=add(c,'details');add(log,'summary','Bahan dan riwayat reaksi');
        const seen=keys('meal').map(val).filter(v=>v.ingredients||v.reaction);
        if(!seen.length)add(log,'p','Belum ada catatan bahan atau reaksi.');
        for(const v of seen)add(log,'p',[v.day,v.title,v.ingredients,v.reaction].filter(Boolean).join(' · '));
    }
    if(page==='sleep')sleep(c);
    if(page==='moment'){
        add(c,'p','Foto tersimpan terenkripsi hanya di browser ini. Simpan foto asli dan ingat sandi album.');
        btn(c,'Album foto',()=>{modal('Album '+p.name);openBumpAlbum(dialog,user.login+'/child/'+child,()=>null,p.day).catch(report)});
    }
    if(!['growth','meal'].includes(page))btn(c,'Tambah catatan',()=>edit(page,'',page==='journal'?{day:c.querySelector('[name=journalDay]').value||today()}:{}),page!=='sleep');
    if(page==='sleep')sleepGraph(c);
    if(page==='journal'){
        const calendar=field(c,'journalDay','Jurnal tanggal','date');
        calendar.min=p.day;
        const message=add(c,'small');
        calendar.oninput=()=>{
            const records=Array.from(root.querySelectorAll('article'));
            for(const a of records)a.hidden=!!calendar.value&&a.dataset.day!==calendar.value;
            message.textContent=calendar.value&&!records.some(a=>!a.hidden)?'Belum ada jurnal pada tanggal ini.':'';
        };
    }
    history(page);
 }
 function plan(t){openTask(true);el('task-form').elements.title.value=t+' · '+profile().name+' · '}
 function sleep(c){
    const key=base()+'timer',v=val(key);
    const [m,n,daytime]=minutes(today());add(c,'p',n?m+' menit · '+n+' sesi tersimpan hari ini':'Belum ada sesi tersimpan hari ini');
    if(n)add(c,'small','Siang (06.00 sampai 18.00) · '+daytime+' menit. Malam · '+(m-daytime)+' menit.');
    if(!v){btn(c,'Mulai tidur',()=>change(()=>write(key,{day:today(),start:String(Date.now())})),true);return}
    const label=add(c,'strong');
    const tick=()=>label.textContent='Tidur · '+Math.floor((Date.now()-v.start)/60000)+' menit';
    tick();clock=setInterval(tick,1000);
    btn(c,'Bangun dan simpan',()=>change(async()=>{
        const recordKey=base()+'sleep-'+uid(6);
        const value={...v,end:String(Date.now()),note:''};
        const r=await api('children',{op:'save',key:recordKey,rev:'',value,stopTimer:data[key].rev});
        data[recordKey]={value,rev:r.rev};delete data[key];
    }));
    btn(c,'Batalkan timer',()=>{if(confirm('Batalkan timer tidur?'))change(()=>write(key,null))});
 }
 function choices(parent,input,options,append=false){
    const group=row(parent);
    for(const text of options)btn(group,text,()=>{
        const next=append?input.value+(input.value?'\n':'')+text+': ':text;
        if(next.length>input.maxLength)return showToast('Catatan sudah penuh.');
        input.value=next;
        input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
    });
 }
 const plannerStart={};
 function planner(c){
    const section=add(c,'details');add(section,'summary','Planner 7 hari dan daftar belanja');
    section.open=!!plannerStart[child];
    const plans=keys('menu'),basket=new Set();
    const start=field(section,'weekStart','Mulai tanggal','date',plannerStart[child]||today());start.min=profile().day;start.max='2099-12-25';
    const days=add(section,'div','','menu-days');
    function show(){
        days.replaceChildren();basket.clear();
        if(!start.value||!start.validity.valid)return;
        for(let i=0;i<7;i++){
            const day=plus(start.value,i),entry=add(days,'section');
            add(entry,'strong',wellness.long(day));
            for(const key of plans.filter(k=>val(k).day===day)){
                const v=val(key);
                add(entry,'p',v.title);
                v.ingredients.split(/[,\n]/).map(x=>x.trim()).filter(Boolean).forEach(x=>basket.add(x));
                const r=row(entry);
                btn(r,'Ubah',()=>menuForm(day,key));
                btn(r,'Hapus',()=>{if(confirm('Hapus rencana menu ini?'))change(()=>write(key,null))});
                if(day<=today())btn(r,'Catat makan',()=>edit('meal','',{...v,title:v.title.slice(0,100)}));
                btn(r,'Ke Agenda',()=>{plan('MPASI');const f=el('task-form').elements;f.day.value=day;f.title.value=(f.title.value+v.title).slice(0,100)});
            }
            btn(entry,'+ Menu',()=>menuForm(day));
        }
        add(days,'h4','Daftar belanja');
        if(!basket.size)add(days,'p','Tambahkan bahan pada rencana menu.');
        for(const item of basket){const l=add(days,'label');add(l,'input').type='checkbox';l.append(' '+item)}
    }
    start.onchange=()=>{if(start.validity.valid)plannerStart[child]=start.value;show()};show();
    function menuForm(day,key=''){
        plannerStart[child]=start.value;modal('Menu · '+wellness.long(day));
        const f=add(dialog,'form'),v=val(key)||{};
        f.oninput=()=>edited=true;
        field(f,'title','Waktu dan menu','text',v.title,true);
        field(f,'ingredients','Bahan, pisahkan dengan koma','textarea',v.ingredients);
        const ideas=[...new Set(keys('meal').map(k=>val(k).title))].slice(0,6);
        if(ideas.length){add(f,'small','Ide dari riwayat makan');choices(f,f.elements.title,ideas)}
        add(f,'button','Simpan','primary').type='submit';
        f.onsubmit=e=>{e.preventDefault();change(()=>write(key||base()+'menu-'+uid(6),{day,...Object.fromEntries(new FormData(f))}))};
    }
 }
 function minutes(day){
    const lo=+new Date(day+'T00:00:00'),hi=+new Date(plus(day,1)+'T00:00:00');
    const intervals=keys('sleep').map(val).map(v=>[Math.max(lo,+v.start),Math.min(hi,+v.end)]).filter(([a,b])=>a<b).sort((a,b)=>a[0]-b[0]);
    let end=lo,total=0,daytime=0;
    const morning=+new Date(day+'T06:00:00'),evening=+new Date(day+'T18:00:00');
    for(const [a,b] of intervals){
        total+=Math.max(0,b-Math.max(a,end));
        daytime+=Math.max(0,Math.min(b,evening)-Math.max(a,end,morning));
        end=Math.max(end,b);
    }
    return [Math.round(total/60000),intervals.length,Math.round(daytime/60000)];
 }
 function sleepGraph(c){
    const d=add(c,'details');add(d,'summary','Tidur selama 7 hari');
    const values=Array.from({length:7},(_,i)=>plus(today(),i-6)).map(day=>[day,...minutes(day)]);
    for(const [day,m,count] of values){
        const line=add(d,'div','','sleep-bar');add(line,'span',day.slice(5));
        const bar=add(line,'progress');bar.max=Math.max(1,...values.map(v=>v[1]));bar.value=m;bar.setAttribute('aria-label',day);
        add(line,'span',count?m+' mnt · '+count+' sesi':'Belum dicatat');
    }
    const last=keys('sleep').map(val).sort((a,b)=>b.end-a.end)[0];
    if(last)add(c,'small','Terakhir bangun '+new Date(+last.end).toLocaleString('id-ID')+' · '+Math.round((last.end-last.start)/60000)+' menit tidur');
 }
 function overview(p){
    const grid=add(root,'div','','kd-grid kd-menu');
    for(const [k,t] of Object.entries(names)){
        const b=btn(grid,t,()=>p||k==='play'?go(k):edit('profile'));
        b.prepend(node('span','','kd-icon kd-'+k));
        if(p&&k==='sleep'&&val(base()+'timer'))add(b,'small','Timer aktif');
    }
    if(!p)return;
    const c=card(root,'Hari ini bersama '+p.name),r=add(c,'div','','kd-grid');
    const last=val(keys('growth')[0]),[duration,count]=minutes(today());
    const band=suggestedBand(p),game=band===null?null:gamesFor(band)[Math.floor(Date.parse(today())/86400000)%30];
    for(const [label,value,fn] of [
        ['Pengukuran',last?wellness.long(last.day):'Catat pertama kali',()=>edit('growth')],
        ['Tidur',count?duration+' menit':'Buka timer',()=>go('sleep')],
        ['Makan',keys('meal').filter(k=>val(k).day===today()).length+' catatan',()=>edit('meal')],
        ['Bermain',game?.title||'Pilih usia',()=>go('play')]
    ])add(btn(r,label,fn),'small',value);
    const next=appointments[child]?.find(a=>!+a.completed&&a.day_date>=today());
    if(next)btn(c,'Imunisasi · '+wellness.long(next.day_date),()=>go('shot'));
    for(const k of keys('menu').filter(k=>val(k).day===today()))add(c,'p','Rencana makan · '+val(k).title);
    if(!user.audience.startsWith('Ibu dengan')&&!deferChild&&!localStorage.getItem('skipFocus.'+child)){
        const offer=card(root,'Tampilkan aktivitas anak di Beranda?');grid.after(offer);offer.classList.add('focus-offer');
        add(offer,'small','Riwayat Ibu tetap tersimpan. Pilih fase dan simpan untuk mengubah Beranda.');
        btn(offer,'Sesuaikan Beranda',()=>editProfile(months(p.day)<12?'Ibu dengan Bayi':'Ibu dengan Balita'));
        btn(offer,'Nanti saja',()=>{deferChild=true;localStorage.setItem('skipFocus.'+child,'1');offer.remove()});
    }
 }
 let deferChild=false;
 function printView(){
    const c=card(root,'Pilih isi laporan'),checks=[];
    const period=field(c,'period','Periode',['Semua','7 hari','30 hari','3 bulan','Pilih tanggal'],'Semua');
    const dates=row(c),from=field(dates,'from','Dari','date',profile().day,true),to=field(dates,'to','Sampai','date',today(),true);
    const all=btn(c,'Pilih semua yang tersedia',()=>{
        const on=checks.some(a=>!a.disabled&&!a.checked);
        for(const a of checks)a.checked=!a.disabled&&on;
        refresh();
    });
    for(const [k,t] of Object.entries(names))if(k!=='report'){
        const l=add(c,'label'),a=add(l,'input');a.type='checkbox';a.value=k;checks.push(a);add(l,'span',t);
    }
    const question=field(c,'question','Pertanyaan untuk konsultasi','textarea');
    const preview=add(c,'div','','kid-preview');
    function selected(k){return keys(k).filter(id=>val(id).day>=from.value&&val(id).day<=to.value)}
    function refresh(){
        const ok=from.value&&to.value&&from.value<=to.value&&to.value<=today();
        for(const a of checks){
            const n=ok?selected(a.value).length:0;
            a.disabled=!n;if(!n)a.checked=false;
            a.nextSibling.textContent=' '+names[a.value]+(n?' ('+n+')':' · Belum ada data');
        }
        all.disabled=checks.every(a=>a.disabled);
        print.disabled=!checks.some(a=>a.checked);
        preview.textContent=!ok?'Periksa rentang tanggal.':all.disabled?'Belum ada catatan dalam periode ini.':'';
        if(print.disabled)return;
        add(preview,'h3',profile().name+' · '+age(profile())+' · Lahir '+profile().day);
        add(preview,'small',from.value+' sampai '+to.value);
        if(question.value)add(preview,'p','Pertanyaan · '+question.value);
        for(const a of checks)if(a.checked){
            add(preview,'h3',names[a.value]);
            if(a.value==='growth')charts(preview,profile(),selected('growth'));
            for(const key of selected(a.value))add(preview,'article',val(key).day+' · '+describe(val(key)));
        }
    }
    function range(){
        dates.hidden=period.value!=='Pilih tanggal';
        if(dates.hidden){
            const d=date(today()),target=d.getMonth()-3;
            d.setDate(1);d.setMonth(target);d.setDate(Math.min(date(today()).getDate(),new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
            from.value=period.value==='Semua'?profile().day:period.value==='3 bulan'?dateKey(d):plus(today(),1-parseInt(period.value));
            to.value=today();
        }
        refresh();
    }
    const print=btn(c,'Cetak / Simpan PDF',()=>{
        const paper=preview.cloneNode(true);paper.id='kid-paper';document.body.append(paper);
        try{window.print()}finally{paper.remove()}
    },true);
    period.onchange=range;
    for(const control of [from,to,question,...checks])control.oninput=refresh;
    range();
 }
 function charts(c,p,subset){
    if(!subset){
        if(!p.sex)btn(c,'Lengkapi jenis kelamin',()=>edit('profile',base()+'profile'));
        btn(c,'Pengingat pengukuran bulan depan',()=>{
            plan('Pengukuran');const d=date(today()),day=d.getDate();
            d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
            el('task-form').elements.day.value=dateKey(d);
        });
    }
    add(c,'p','Biru menunjukkan pengukuran anak berdasarkan usia kalender. '+(!p.sex?'Lengkapi jenis kelamin di profil untuk melihat median WHO.':adjusted(p)!==p.day?'Untuk bayi prematur, bahas grafik dengan dokter. Median disembunyikan.':'Hijau menunjukkan median WHO, garis putus-putus menunjukkan −2 dan +2 SD hingga 60 bulan. Acuan ini tidak menentukan diagnosis.'));
    add(c,'small','Catat panjang berbaring sebelum 24 bulan dan tinggi berdiri mulai 24 bulan.');
    for(const field of measures){
        const points=(subset?subset.slice().reverse().map(val):[p,...keys('growth').reverse().map(val)]).filter(v=>v[field]).sort((a,b)=>a.day.localeCompare(b.day)).map(v=>[(Date.parse(v.day)-Date.parse(p.day))/2629800000,+v[field]]);
        if(!points.length){if(!subset)add(c,'small',labels[field]+' · Belum dicatat');continue}
        add(c,'h3',labels[field]+' · '+points.at(-1)[1]);
        const end=Math.max(3,Math.ceil(points.at(-1)[0]));
        const ref=(p.sex&&adjusted(p)===p.day?childMedian[p.sex][field]:[]).slice(0,end+1).map((y,x)=>[x,y]);
        const guides=[1,2].map(j=>ref.map(([x])=>[x,childBounds[p.sex][field][x][j]]));
        const ys=points.concat(ref,...guides).map(a=>a[1]),min=Math.max(0,Math.floor(Math.min(...ys))-1),max=Math.ceil(Math.max(...ys))+1;
        const x=i=>36+244*i/end,y=v=>112-(v-min)*96/(max-min);
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 306 144');svg.setAttribute('class','kd-chart');svg.setAttribute('role','img');svg.setAttribute('aria-label',labels[field]+' menurut usia dalam bulan');
        function draw(t,attrs,text=''){const a=document.createElementNS(svg.namespaceURI,t);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);a.textContent=text;svg.append(a)}
        for(const v of [min,(min+max)/2,max]){
            draw('path',{d:'M36 '+y(v)+'h244',stroke:'#d2e2e8'});draw('text',{x:1,y:y(v)+4,'font-size':12},v);
        }
        draw('text',{x:35,y:134,'font-size':12},'0 bulan');draw('text',{x:297,y:134,'font-size':12,'text-anchor':'end'},end+' bulan');
        for(const line of guides)if(line.length)draw('polyline',{points:line.map(([i,v])=>x(i)+','+y(v)).join(' '),stroke:'#976234','stroke-dasharray':'4 3',fill:'none'});
        for(const line of [ref,points])if(line.length)draw('polyline',{points:line.map(([i,v])=>x(i)+','+y(v)).join(' '),fill:'none',stroke:line===ref?'#008471':'#2555ad','stroke-width':2});
        for(const [i,v] of points)draw('circle',{cx:x(i),cy:y(v),r:3.5,fill:'#2555ad'});
        if(points.length>1)add(c,'small','Perubahan dari catatan sebelumnya · '+Number((points.at(-1)[1]-points.at(-2)[1]).toFixed(3))+(field==='weight'?' kg':' cm'));
        if(!subset&&points.length===1){
            add(c,'small','Baru satu pengukuran. Tren akan terlihat setelah pengukuran berikutnya.');
            const toggle=add(c,'details');add(toggle,'summary','Lihat grafik');toggle.append(svg);
        }else c.append(svg);
        if(!subset)btn(c,'Perbesar grafik',()=>{modal(labels[field]);dialog.append(svg.cloneNode(true))});
    }
 }
 function games(){
    const p=profile(),filter=card(root,'Bermain bersama'),favorites=val(base()+'fav')?.ids||[];
    const ages=field(filter,'age','Usia permainan',['',...Array.from({length:12},(_,i)=>i*3+' sampai '+(i===11?'36':'sebelum '+(i+1)*3)+' bulan')]);
    ages.selectedIndex=group===null?0:group+1;
    ages.onchange=()=>{group=ages.selectedIndex?ages.selectedIndex-1:null;category=equipment='';favorite=false;visibleGames=6;go('play')};
    add(filter,'small','Dampingi selama bermain. Gunakan benda besar, bersih, utuh, tanpa bagian kecil. Ikuti respons anak, berhenti jika lelah atau tidak nyaman. Tidak ada target yang harus dicapai.');
    if(p&&group!==null&&group!==suggestedBand(p))add(filter,'strong','Menjelajahi usia lain. Sesuaikan dengan kesiapan anak.');
    if(group===null){add(filter,'p','Pilih usia untuk menjelajah kegiatan dari lahir hingga 36 bulan.');return}
    const list=gamesFor(group);
    const n=Math.floor(Date.parse(today())/86400000);
    const all=card(root,'Pilihan hari ini');
    let pickIndex=n%list.length;
    const chosen=add(all,'div');
    function recommend(){
        const pick=list[pickIndex];chosen.replaceChildren();
        const start=btn(chosen,pick.title,()=>detail(pick),true);
        start.prepend(art(pick));start.classList.add('play-start');
        add(chosen,'small',pick.area+' · '+pick.tool);
    }
    recommend();
    btn(all,'Pilih permainan lain',()=>{pickIndex=(pickIndex+1)%list.length;recommend()});
    const week=add(all,'details');add(week,'summary','7 hari bermain');
    for(let i=0;i<7;i++){
        const d=plus(today(),i),game=list[(n+i)%list.length];
        btn(week,wellness.long(d)+' · '+game.title,()=>detail(game));
    }
    const selectors=card(root,'Pilih permainan');
    const filters=add(selectors,'div','','play-filters');
    const area=field(filters,'area','Kemampuan',['',...new Set(list.map(g=>g.area))],category);
    const tool=field(filters,'equipment','Alat',['',...new Set(list.map(g=>g.tool))],equipment);
    area.options[0].text='Semua kemampuan';tool.options[0].text='Semua alat';
    const fav=p?btn(selectors,favorite?'Lihat semua':'Favorit saja',()=>{
        favorite=!favorite;fav.textContent=favorite?'Lihat semua':'Favorit saja';draw();
    }):null;
    const played=new Set(keys('play').map(k=>val(k).title));
    let fresh=false;
    if(p){const toggle=btn(selectors,'Belum dicoba',()=>{fresh=!fresh;toggle.setAttribute('aria-pressed',String(fresh));draw()})}
    const count=add(selectors,'small');count.setAttribute('role','status');
    const grid=add(root,'div','','kd-list');
    const more=btn(root,'Lihat permainan lainnya',()=>draw(grid.children.length));
    area.onchange=()=>{category=area.value;draw()};
    tool.onchange=()=>{equipment=tool.value;draw()};
    function draw(offset=0,limit=6){
        visibleGames=offset+limit;
        if(!offset)grid.replaceChildren();
        const matches=list.filter(g=>(!fresh||!played.has(g.title))&&(!category||category===g.area)&&(!equipment||equipment===g.tool)&&(!favorite||favorites.includes(g.id)));
        count.textContent=matches.length+' dari '+list.length+' permainan untuk kelompok usia ini';
        for(const g of matches.slice(offset,visibleGames)){
            const a=card(grid,g.title);
            a.classList.add('play-item');a.prepend(art(g));
            add(a,'small',g.area+' · '+g.tool);
            btn(a,'Cara bermain',()=>detail(g));
        }
        more.hidden=grid.children.length>=matches.length;
        if(!matches.length)add(grid,'p','Belum ada permainan dengan pilihan ini. Coba ubah filter.');
    }
    draw(0,visibleGames);
    add(root,'small','Acuan umum untuk bermain bersama: Buku KIA 2024 dan UNICEF Parenting. Pilih sesuai kesiapan anak.');
    function detail(g){
        modal(g.title);portalBack.game(()=>detail(g),dialog);
        const a=card(dialog,g.area+' · '+g.tool);
        a.prepend(art(g));add(a,'p',g.steps);
        add(a,'small','Jika anak kurang tertarik, jeda atau pilih permainan lain.');
        add(a,'strong','Apa yang bisa diamati?');
        add(a,'p',[
            'Gerakan apa yang ia mulai sendiri? Beri ruang untuk bergerak tanpa menarik atau memaksa.',
            'Bagaimana ia memakai jari atau telapak tangannya? Tunggu sebelum menawarkan bantuan.',
            'Apakah ia membalas dengan tatapan, suara, isyarat atau kata? Beri waktu untuk merespons.',
            'Apa yang membuatnya penasaran? Amati saat ia mencoba lagi atau memilih cara lain.',
            'Ekspresi apa yang muncul saat bergiliran? Berhenti sejenak bila ia berpaling.',
            'Bagaimana ia menunjukkan pilihan atau meminta bantuan? Hormati jika ia ingin berhenti.'
        ][g.id%6]);
        if(!p){btn(a,'Tambah profil untuk menyimpan',()=>{dialog.close();edit('profile')});return}
        const saved=favorites.includes(g.id);
        btn(a,saved?'Hapus dari favorit':'Simpan favorit',()=>change(()=>write(base()+'fav',{ids:saved?favorites.filter(i=>i!==g.id):[...favorites,g.id]})));
        btn(a,'Catat respons',()=>{dialog.close();edit('play','',{title:g.title})},true);
    }
 }
 document.addEventListener('portal-tab',e=>{if(e.detail!=='children'){clearInterval(clock);ticket++}});
 return {open,resume(k){
    if(page!==k||k==='sleep'){page=k;render()}
    el('page-title').textContent=names[k]||'Ruang Si Kecil';
 }};
})();
